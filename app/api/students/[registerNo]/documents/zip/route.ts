import { zipSync } from "fflate";
import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { authorizeRoute } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { extensionFor } from "@/lib/document-types";
import { prisma } from "@/lib/prisma";
import { parseRegisterNumber } from "@/lib/register-number";
import { getObject } from "@/lib/storage";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function GET(_request: Request, { params }: { params: Promise<{ registerNo: string }> }) {
  const auth = await authorizeRoute(["ADMIN", "USER"]);
  if (!auth.ok) return auth.response;

  const { registerNo } = await params;
  const parsed = parseRegisterNumber(registerNo);
  if (!parsed.ok) return notFound();

  const student = await prisma.student.findUnique({
    where: { registerNo: parsed.value.registerNo },
    select: { id: true, deletedAt: true },
  });
  if (!student || student.deletedAt) return notFound();

  // A USER's zip never contains the Aadhaar document.
  const includeAadhaar = can(auth.session.user.role, "aadhaar.reveal");
  const docs = await prisma.document.findMany({
    where: { studentId: student.id, ...(includeAadhaar ? {} : { type: { not: "AADHAAR_DOCUMENT" } }) },
    select: { type: true, objectKey: true, mimeType: true },
  });

  const files: Record<string, Uint8Array> = {};
  await Promise.all(
    docs.map(async (d) => {
      const object = await getObject(d.objectKey);
      if (!object) return;
      files[`${d.type.toLowerCase()}.${extensionFor(d.mimeType)}`] = new Uint8Array(await object.arrayBuffer());
    }),
  );
  if (Object.keys(files).length === 0) return notFound();

  await writeAudit({
    action: "DOCUMENTS_ZIP_DOWNLOADED",
    entity: "Document",
    entityId: student.id,
    actorId: auth.session.user.id,
    details: { count: Object.keys(files).length },
  });

  const zip = zipSync(files, { level: 0 }); // PDFs and JPG/PNG are already compressed
  return new Response(new Uint8Array(zip), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${parsed.value.registerNo}_documents.zip"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}