import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
// SAMPLE FILES ONLY: blank placeholder PDFs and a 1x1 PNG. Never use for real documents.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

function samplePdf(title: string): Buffer {
  const text = `BT /F1 18 Tf 72 720 Td (${title}) Tj ET`;
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

const PLAN = [
  { type: "PHOTO", mime: "image/png", ext: "png" },
  { type: "MARKSHEET_10", mime: "application/pdf", ext: "pdf" },
  { type: "MARKSHEET_12", mime: "application/pdf", ext: "pdf" },
  { type: "COMMUNITY_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "DEGREE_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "TRANSFER_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "AADHAAR_DOCUMENT", mime: "application/pdf", ext: "pdf" },
] as const;

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.STORAGE_BUCKET;
  if (!dbUrl || !url || !key || !bucket) throw new Error("DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and STORAGE_BUCKET are required");
  const auth = { apikey: key, Authorization: `Bearer ${key}` };

  // Private bucket. A 400 here just means it already exists.
  await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ id: bucket, name: bucket, public: false }),
  });

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: dbUrl }) });
  try {
    const students = await prisma.student.findMany({ where: { deletedAt: null }, select: { id: true, registerNo: true } });
    for (const s of students) {
      for (const p of PLAN) {
        const exists = await prisma.document.findUnique({ where: { studentId_type: { studentId: s.id, type: p.type } } });
        if (exists) continue;
        const body = p.mime === "image/png" ? PNG : samplePdf(`Sample ${p.type} for ${s.registerNo}`);
        const objectKey = `students/${s.id}/${p.type}/${randomUUID()}`;
        const res = await fetch(`${url}/storage/v1/object/${bucket}/${objectKey}`, {
          method: "POST",
          headers: { ...auth, "Content-Type": p.mime },
          body: new Uint8Array(body),
        });
        if (!res.ok) throw new Error(`Upload failed (${res.status}): ${await res.text()}`);
        await prisma.document.create({
          data: { studentId: s.id, type: p.type, objectKey, fileName: `${p.type.toLowerCase()}.${p.ext}`, mimeType: p.mime, sizeBytes: body.length },
        });
      }
      console.log(`OK  ${s.registerNo}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Seeding failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});