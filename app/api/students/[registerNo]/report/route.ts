import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { authorizeRoute } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { attendancePct, hallTicket } from "@/lib/attendance";
import { yearLabel } from "@/lib/academic";
import { getDepartmentByCode, getStudentByRegisterNo } from "@/lib/data/students";
import { getAcademicInfo, getAchievements, getFeeRecord, getSemesterResults } from "@/lib/data/tabs";
import { getDocuments } from "@/lib/data/documents";
import { DOCUMENT_LABELS, DOCUMENT_TYPES } from "@/lib/document-types";
import { feeSummary } from "@/lib/fees";
import { semesterArrears } from "@/lib/grades";
import {
  ADMISSION_TYPE_OPTIONS, BLOOD_GROUP_OPTIONS, CATEGORY_OPTIONS, COMMUNITY_OPTIONS,
  GENDER_OPTIONS, RELIGION_OPTIONS, STATUS_OPTIONS, RESULT_OPTIONS,
} from "@/lib/labels";
import { optionLabel } from "@/components/portal/read-field";
import { ReportWriter } from "@/lib/report-pdf";
import { batchLabel, parseRegisterNumber } from "@/lib/register-number";
import { getObject } from "@/lib/storage";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function GET(_req: Request, { params }: { params: Promise<{ registerNo: string }> }) {
  const auth = await authorizeRoute(["ADMIN", "USER"]);
  if (!auth.ok) return auth.response;

  const { registerNo } = await params;
  const parsed = parseRegisterNumber(registerNo);
  if (!parsed.ok) return notFound();

  const department = await getDepartmentByCode(parsed.value.deptCode);
  const student = await getStudentByRegisterNo(parsed.value.registerNo);
  if (!department || !student || student.deletedAt) return notFound();

  const isAdmin = can(auth.session.user.role, "fees.access");
  const batch = batchLabel(parsed.value.joiningYear, department.durationYears);

  const [info, semesters, fee, achievements, docs] = await Promise.all([
    getAcademicInfo(student.id),
    getSemesterResults(student.id),
    isAdmin ? getFeeRecord(student.id) : Promise.resolve(null),
    getAchievements(student.id),
    getDocuments(student.id, isAdmin), // Aadhaar document only for ADMIN
  ]);

  // Fetch every stored file once.
  const files = new Map<string, { bytes: Uint8Array; mime: string }>();
  await Promise.all(
    docs.map(async (d) => {
      const full = await import("@/lib/prisma").then((m) =>
        m.prisma.document.findUnique({
          where: { studentId_type: { studentId: student.id, type: d.type } },
          select: { objectKey: true },
        }),
      );
      if (!full) return;
      const obj = await getObject(full.objectKey);
      if (obj) files.set(d.type, { bytes: new Uint8Array(await obj.arrayBuffer()), mime: d.mimeType });
    }),
  );

  const r = await ReportWriter.create();
  r.title("STUDENT PROFILE - CUMULATIVE REPORT", `${student.name}  |  ${student.registerNo}  |  ${department.name}  |  Batch ${batch}`);
  const photo = files.get("PHOTO");
  if (photo) {
    try { await r.photo(photo.bytes, photo.mime); } catch { /* skip a bad image */ }
  }

  r.heading("1. Basic Information");
  r.field("Register Number", student.registerNo);
  r.field("Student Name", student.name);
  r.field("Department", department.name);
  r.field("Batch", batch);
  r.field("Date of Birth", iso(student.dob));
  r.field("Gender", optionLabel(GENDER_OPTIONS, student.gender));
  r.field("Blood Group", optionLabel(BLOOD_GROUP_OPTIONS, student.bloodGroup));
  r.field("Community", optionLabel(COMMUNITY_OPTIONS, student.community));
  r.field("Religion", optionLabel(RELIGION_OPTIONS, student.religion));
  r.field("Father Name", student.fatherName);
  r.field("Mother Name", student.motherName);
  r.field("Mobile (Student)", student.mobileStudent);
  r.field("Mobile (Parent)", student.mobileParent);
  r.field("Email ID", student.email);
  r.field("Address", student.address);

  r.heading("2. Academic Information");
  if (!info) r.note("No academic information recorded.");
  else {
    const pct = attendancePct(info.totalWorkingDays, info.daysPresent);
    r.field("Programme / Degree", `${department.programme} / ${department.degree}`);
    r.field("Branch", department.branch);
    r.field("Academic Year", info.academicYear);
    r.field("Current Semester / Year", `${info.currentSemester} / ${yearLabel(info.currentSemester)}`);
    r.field("Regulation", info.regulation);
    r.field("Admission Type", optionLabel(ADMISSION_TYPE_OPTIONS, info.admissionType));
    r.field("First Graduate", info.firstGraduate ? "Yes" : "No");
    r.field("Current Status", optionLabel(STATUS_OPTIONS, info.currentStatus));
    r.field("Attendance", `${info.daysPresent} / ${info.totalWorkingDays} days (${pct.toFixed(2)} %)`);
    r.field("Hall Ticket", hallTicket(pct));
    r.field("10th School", `${info.school10Name} (${info.school10Pct} %)`);
    r.field("12th School", `${info.school12Name} (${info.school12Pct} %)`);
    if (department.programme === "PG") r.field("UG College", `${info.ugCollegeName ?? "-"} (${info.ugPct ?? "-"} %)`);
  }

  r.heading("3. Academic Performance");
  if (semesters.length === 0) r.note("No semester results recorded.");
  const xs = [0, 70, 330, 410];
  for (const s of semesters) {
    const arrears = semesterArrears(s.subjects);
    r.note(`Semester ${s.semester}  |  GPA ${s.gpa?.toFixed(2) ?? "-"}  |  CGPA ${s.cgpa?.toFixed(2) ?? "-"}  |  ${arrears === 0 ? "Pass" : `${arrears} arrear(s)`}`);
    r.row(["Code", "Subject", "Month/Year", "Grade"], xs, true);
    s.subjects.forEach((sub) => r.row([sub.code, sub.name, sub.monthYear, sub.grade], xs));
  }

  if (isAdmin) {
    r.heading("4. Fee Payment Information");
    if (!fee) r.note("No fee details recorded.");
    else {
      const t = feeSummary({ tuition: fee.tuition, bus: fee.busFee, breakage: fee.breakage, hostel: fee.hostel, scholarship: fee.scholarship, paid: fee.amountPaid });
      r.field("Tuition Fee", `Rs. ${fee.tuition}`);
      r.field("Hostel Fee", `Rs. ${fee.hostel}`);
      r.field("Breakage Amount", `Rs. ${fee.breakage}`);
      r.field("Scholarship Amount", `Rs. ${fee.scholarship}`);
      r.field("Amount Paid", `Rs. ${fee.amountPaid}`);
      r.field("Bus Route / Boarding Point", `${fee.busRoute ?? "-"} / ${fee.boardingPoint ?? "-"}`);
      r.field("Bus Fee / Paid", `Rs. ${fee.busFee} / ${fee.busPaid ? "Yes" : "No"}`);
      r.field("Total Fee", `Rs. ${t.total}`);
      r.field("Balance", `Rs. ${t.balance}`);
      r.field("Status", t.status);
    }
  }

  r.heading("5. Activities and Achievements");
  if (achievements.length === 0) r.note("No activities or achievements recorded.");
  for (const a of achievements) {
    r.field(
      optionLabel(CATEGORY_OPTIONS, a.category),
      `${a.title}${a.category !== "PROJECT" ? ` - ${optionLabel(RESULT_OPTIONS, a.result)}` : ""}${a.eventDate ? ` (${iso(a.eventDate)})` : ""}`,
    );
  }

  r.heading("6. Documents (attached on the following pages)");
  for (const type of DOCUMENT_TYPES) {
    if (!isAdmin && type === "AADHAAR_DOCUMENT") continue;
    r.field(DOCUMENT_LABELS[type], files.has(type) ? "Attached" : "Not uploaded");
  }

  for (const type of DOCUMENT_TYPES) {
    const f = files.get(type);
    if (!f) continue;
    try { await r.appendDocument(DOCUMENT_LABELS[type], f.bytes, f.mime); } catch { /* skip an unreadable file */ }
  }

  await writeAudit({
    action: "REPORT_DOWNLOADED",
    entity: "Student",
    entityId: student.id,
    actorId: auth.session.user.id,
    details: { documents: files.size },
  });

  const pdf = await r.save();
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${student.registerNo}_report.pdf"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}