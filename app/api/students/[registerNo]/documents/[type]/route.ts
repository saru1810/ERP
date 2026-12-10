import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { authorizeRoute } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { extensionFor, isDocType } from "@/lib/document-types";
import { prisma } from "@/lib/prisma";
import { parseRegisterNumber } from "@/lib/register-number";
import { getObject } from "@/lib/storage";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function GET(
  request: Request,
  { params }: { params: Promise<{ registerNo: string; type: string }> },
) {
  const auth = await authorizeRoute(["ADMIN", "USER"]);
  if (!auth.ok) return auth.response;

  const { registerNo, type } = await params;
  const parsed = parseRegisterNumber(registerNo);
  if (!parsed.ok || !isDocType(type)) return notFound();

  // The Aadhaar document is ADMIN only, enforced here, not in the UI.
  if (type === "AADHAAR_DOCUMENT" && !can(auth.session.user.role, "aadhaar.reveal")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const student = await prisma.student.findUnique({
    where: { registerNo: parsed.value.registerNo },
    select: { id: true, deletedAt: true },
  });
  if (!student || student.deletedAt) return notFound();

  const doc = await prisma.document.findUnique({
    where: { studentId_type: { studentId: student.id, type } },
    select: { objectKey: true, mimeType: true },
  });
  if (!doc) return notFound();

  const object = await getObject(doc.objectKey);
  if (!object) return notFound();

  const inline = new URL(request.url).searchParams.get("inline") === "1";
  if (!inline) {
    // Previews are not audited (they would flood the log); explicit downloads are.
    await writeAudit({
      action: "DOCUMENT_DOWNLOADED",
      entity: "Document",
      entityId: student.id,
      actorId: auth.session.user.id,
      details: { type },
    });
  }

  const fileName = `${parsed.value.registerNo}_${type.toLowerCase()}.${extensionFor(doc.mimeType)}`;
  return new Response(object.body, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${fileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}