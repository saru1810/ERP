import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

config({ path: ".env.local" });

// SAMPLE FILES ONLY. Every generated page is watermarked "SAMPLE DOCUMENT".
const SAMPLE_DIR = path.join(__dirname, "sample-files");

type DocType =
  | "PHOTO" | "MARKSHEET_10" | "MARKSHEET_12" | "DEGREE_CERTIFICATE"
  | "TRANSFER_CERTIFICATE" | "COMMUNITY_CERTIFICATE" | "AADHAAR_DOCUMENT";

const PLAN: { type: DocType; mime: string; ext: string }[] = [
  { type: "PHOTO", mime: "image/png", ext: "png" },
  { type: "MARKSHEET_10", mime: "application/pdf", ext: "pdf" },
  { type: "MARKSHEET_12", mime: "application/pdf", ext: "pdf" },
  { type: "DEGREE_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "TRANSFER_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "COMMUNITY_CERTIFICATE", mime: "application/pdf", ext: "pdf" },
  { type: "AADHAAR_DOCUMENT", mime: "application/pdf", ext: "pdf" },
];

type S = {
  id: string; registerNo: string; name: string; fatherName: string; motherName: string;
  dob: Date; gender: string; community: string; religion: string; address: string; joiningYear: number;
  department: { name: string; degree: string };
};

const seedOf = (s: S) => [...s.registerNo].reduce((a, c) => a + c.charCodeAt(0), 0);
const fmtDate = (d: Date) => d.toISOString().slice(0, 10).split("-").reverse().join("-");
const cap = (v: string) => v.charAt(0) + v.slice(1).toLowerCase();

// ---------- PDF builder ----------
async function makePdf(title: string, subtitle: string, rows: [string, string][], table?: string[][], closing?: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  const navy = rgb(0.04, 0.145, 0.25);

  page.drawRectangle({ x: 24, y: 24, width: 547, height: 794, borderColor: navy, borderWidth: 1.5 });
  page.drawRectangle({ x: 24, y: 730, width: 547, height: 88, color: navy });
  page.drawText("SAMPLE COLLEGE OF ENGINEERING", { x: 48, y: 782, size: 16, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Kallakurichi, Tamil Nadu 606202", { x: 48, y: 764, size: 9, font, color: rgb(0.85, 0.9, 0.95) });
  page.drawText(title, { x: 48, y: 744, size: 12, font: bold, color: rgb(1, 1, 1) });
  page.drawText(subtitle, { x: 48, y: 700, size: 10, font, color: rgb(0.35, 0.35, 0.35) });

  page.drawText("SAMPLE DOCUMENT", {
    x: 110, y: 280, size: 62, font: bold, color: rgb(0.88, 0.9, 0.93), rotate: degrees(40),
  });

  let y = 660;
  for (const [k, v] of rows) {
    page.drawText(k, { x: 48, y, size: 10.5, font: bold });
    page.drawText(v.slice(0, 70), { x: 220, y, size: 10.5, font });
    y -= 22;
  }

  if (table) {
    y -= 10;
    const xs = [48, 120, 340, 430, 500];
    table.forEach((r, i) => {
      if (i === 0) page.drawRectangle({ x: 44, y: y - 5, width: 507, height: 18, color: rgb(0.93, 0.95, 0.98) });
      r.forEach((c, j) => page.drawText(c, { x: xs[j], y, size: 10, font: i === 0 || i === table.length - 1 ? bold : font }));
      y -= 20;
    });
  }

  if (closing) page.drawText(closing, { x: 48, y: y - 20, size: 10, font, color: rgb(0.2, 0.2, 0.2), maxWidth: 480, lineHeight: 14 });

  page.drawText("Principal", { x: 450, y: 70, size: 10, font: bold });
  page.drawText("Generated sample - not a real document.", { x: 48, y: 50, size: 8, font, color: rgb(0.5, 0.5, 0.5) });
  return Buffer.from(await doc.save());
}

function marksheet(s: S, level: 10 | 12) {
  const subjects = level === 10
    ? ["Tamil", "English", "Mathematics", "Science", "Social Science"]
    : ["Tamil", "English", "Mathematics", "Physics", "Chemistry", "Computer Science"];
  const seed = seedOf(s);
  const marks = subjects.map((_, n) => 72 + ((seed + n * 7 + level) % 26));
  const total = marks.reduce((a, b) => a + b, 0);
  const pct = (total / (subjects.length * 100)) * 100;
  const year = s.joiningYear - (level === 10 ? 4 : 2);
  const table = [
    ["No.", "Subject", "Max", "Marks", "Result"],
    ...subjects.map((sub, n) => [String(n + 1), sub, "100", String(marks[n]), "Pass"]),
    ["", "Total / Percentage", String(subjects.length * 100), String(total), `${pct.toFixed(1)} %`],
  ];
  return makePdf(
    level === 10 ? "SECONDARY SCHOOL LEAVING CERTIFICATE (SSLC) - MARK STATEMENT" : "HIGHER SECONDARY (HSC) - MARK STATEMENT",
    `Examination held in March ${year}`,
    [["Name of Candidate", s.name], ["Register Number", s.registerNo], ["Father's Name", s.fatherName], ["Date of Birth", fmtDate(s.dob)]],
    table,
  );
}

function degree(s: S) {
  return makePdf("PROVISIONAL DEGREE CERTIFICATE", "Issued on completion of the programme",
    [["Name", s.name], ["Register Number", s.registerNo], ["Degree", s.department.degree], ["Branch", s.department.name], ["Year of Admission", String(s.joiningYear)], ["Class Awarded", "First Class"]],
    undefined,
    `This is to certify that ${s.name}, Register Number ${s.registerNo}, has fulfilled the requirements for the degree of ${s.department.degree} in ${s.department.name}.`);
}

function transfer(s: S) {
  return makePdf("TRANSFER CERTIFICATE", "Issued by the previous institution",
    [["Name of Student", s.name], ["Father's Name", s.fatherName], ["Mother's Name", s.motherName], ["Date of Birth", fmtDate(s.dob)], ["Community", s.community], ["Religion", cap(s.religion)], ["Date of Admission", `June ${s.joiningYear - 2}`], ["Conduct and Character", "Good"], ["Reason for Leaving", "Completion of Higher Secondary"]]);
}

function community(s: S) {
  return makePdf("COMMUNITY CERTIFICATE", "Issued by the Revenue Department, Tamil Nadu",
    [["Name", s.name], ["Father's Name", s.fatherName], ["Community", s.community], ["Religion", cap(s.religion)], ["Address", s.address.slice(0, 52)], ["Issuing Authority", "Tahsildar, Kallakurichi"]],
    undefined,
    `This is to certify that ${s.name}, son/daughter of ${s.fatherName}, belongs to the ${s.community} community.`);
}

function aadhaar(s: S) {
  return makePdf("AADHAAR (SAMPLE COPY)", "Masked sample - contains no real number",
    [["Name", s.name], ["Date of Birth", fmtDate(s.dob)], ["Gender", cap(s.gender)], ["Aadhaar Number", "XXXX XXXX 0000"], ["Address", s.address.slice(0, 52)]]);
}

// ---------- Photo ----------
const COLORS = ["#2f6f9f", "#6b8e5a", "#a0617a", "#c08a3e", "#5f6caf"];
async function photo(s: S, i: number) {
  const bg = COLORS[i % COLORS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
    <rect width="400" height="500" fill="${bg}"/>
    <rect y="300" width="400" height="200" fill="#000" opacity="0.12"/>
    <circle cx="200" cy="190" r="82" fill="#f1f5f9"/>
    <ellipse cx="200" cy="470" rx="155" ry="135" fill="#f1f5f9"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

// Optional: put your own files in prisma/sample-files/ named photo.jpg, marksheet_10.pdf, aadhaar_document.pdf ...
function override(type: DocType): { body: Buffer; mime: string; ext: string } | null {
  for (const [ext, mime] of [["png", "image/png"], ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"], ["pdf", "application/pdf"]] as const) {
    const f = path.join(SAMPLE_DIR, `${type.toLowerCase()}.${ext}`);
    if (existsSync(f)) return { body: readFileSync(f), mime, ext: ext === "jpeg" ? "jpg" : ext };
  }
  return null;
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.STORAGE_BUCKET;
  if (!dbUrl || !url || !key || !bucket) throw new Error("DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and STORAGE_BUCKET are required");
  const auth = { apikey: key, Authorization: `Bearer ${key}` };

  await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ id: bucket, name: bucket, public: false }),
  });

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: dbUrl }) });
  try {
    const students = (await prisma.student.findMany({
      where: { deletedAt: null },
      orderBy: { registerNo: "asc" },
      select: {
        id: true, registerNo: true, name: true, fatherName: true, motherName: true, dob: true, gender: true,
        community: true, religion: true, address: true, joiningYear: true,
        department: { select: { name: true, degree: true } },
      },
    })) as S[];

    for (const [i, s] of students.entries()) {
      // Replace anything uploaded before (the old blank samples).
      const old = await prisma.document.findMany({ where: { studentId: s.id }, select: { objectKey: true } });
      for (const o of old) {
        await fetch(`${url}/storage/v1/object/${bucket}/${o.objectKey}`, { method: "DELETE", headers: auth });
      }
      await prisma.document.deleteMany({ where: { studentId: s.id } });

      for (const p of PLAN) {
        let body: Buffer, mime = p.mime, ext = p.ext;
        const custom = override(p.type);
        if (custom) ({ body, mime, ext } = custom);
        else if (p.type === "PHOTO") body = await photo(s, i);
        else if (p.type === "MARKSHEET_10") body = await marksheet(s, 10);
        else if (p.type === "MARKSHEET_12") body = await marksheet(s, 12);
        else if (p.type === "DEGREE_CERTIFICATE") body = await degree(s);
        else if (p.type === "TRANSFER_CERTIFICATE") body = await transfer(s);
        else if (p.type === "COMMUNITY_CERTIFICATE") body = await community(s);
        else body = await aadhaar(s);

        const objectKey = `students/${s.id}/${p.type}/${randomUUID()}`;
        const res = await fetch(`${url}/storage/v1/object/${bucket}/${objectKey}`, {
          method: "POST",
          headers: { ...auth, "Content-Type": mime },
          body: new Uint8Array(body),
        });
        if (!res.ok) throw new Error(`Upload failed (${res.status}): ${await res.text()}`);
        await prisma.document.create({
          data: { studentId: s.id, type: p.type, objectKey, fileName: `${p.type.toLowerCase()}.${ext}`, mimeType: mime, sizeBytes: body.length },
        });
      }
      console.log(`OK  ${s.registerNo}  ${s.name}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Seeding failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});