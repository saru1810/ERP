import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  Archive,
  Award,
  BookOpen,
  ClipboardList,
  Download,
  FolderOpen,
  GraduationCap,
  IndianRupee,
  SearchX,
  TrendingUp,
} from "lucide-react";

import { DocumentsView } from "@/components/portal/student/documents-view";
import { SectionCard } from "@/components/portal/section-card";
import {
  ActivitiesView,
  type ActivityRecord,
} from "@/components/portal/student/activities-view";
import { AcademicView } from "@/components/portal/student/academic-view";
import { BasicView } from "@/components/portal/student/basic-view";
import { FeesView } from "@/components/portal/student/fees-view";
import {
  PerformanceView,
  type SemesterData,
} from "@/components/portal/student/performance-view";
import {
  StudentTabs,
  parseTab,
  type TabKey,
} from "@/components/portal/student-tabs";

import {
  getDocuments,
  hasDocument,
} from "@/lib/data/documents";
import { outlineButtonClass } from "@/lib/utils";
import { requirePage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { PhotoCard } from "@/components/portal/student/photo-card";
import {
  getDepartmentByCode,
  getStudentByRegisterNo,
} from "@/lib/data/students";
import {
  getAcademicInfo,
  getAchievements,
  getFeeRecord,
  getSemesterResults,
} from "@/lib/data/tabs";
import {
  batchLabel,
  parseRegisterNumber,
} from "@/lib/register-number";

type Props = {
  params: Promise<{ registerNo: string }>;
  searchParams: Promise<{ tab?: string }>;
};

type StudentRow = NonNullable<
  Awaited<ReturnType<typeof getStudentByRegisterNo>>
>;

type DepartmentRow = NonNullable<
  Awaited<ReturnType<typeof getDepartmentByCode>>
>;

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-6 w-56 animate-pulse rounded bg-slate-200" />
      <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

// Database rows -> serialisable props

function toBasic(s: StudentRow) {
  return {
    name: s.name,
    dob: iso(s.dob),
    gender: s.gender,
    bloodGroup: s.bloodGroup,
    fatherName: s.fatherName,
    motherName: s.motherName,
    address: s.address,
    mobileStudent: s.mobileStudent,
    mobileParent: s.mobileParent,
    email: s.email,
    community: s.community,
    religion: s.religion,
  };
}

function toAcademic(
  info: NonNullable<Awaited<ReturnType<typeof getAcademicInfo>>>
) {
  return {
    academicYear: info.academicYear,
    currentSemester: info.currentSemester,
    regulation: info.regulation,
    admissionType: info.admissionType,
    firstGraduate: info.firstGraduate,
    currentStatus: info.currentStatus,
    totalWorkingDays: info.totalWorkingDays,
    daysPresent: info.daysPresent,
    school10Name: info.school10Name,
    school10Pct: info.school10Pct,
    school12Name: info.school12Name,
    school12Pct: info.school12Pct,
    ugCollegeName: info.ugCollegeName,
    ugPct: info.ugPct,
  };
}

function toSemesters(
  rows: Awaited<ReturnType<typeof getSemesterResults>>
): SemesterData[] {
  return rows.map((r) => ({
    semester: r.semester,
    gpa: r.gpa,
    cgpa: r.cgpa,
    subjects: r.subjects,
  }));
}

function toFees(
  fee: NonNullable<Awaited<ReturnType<typeof getFeeRecord>>>
) {
  return {
    tuition: fee.tuition,
    hostel: fee.hostel,
    breakage: fee.breakage,
    scholarship: fee.scholarship,
    amountPaid: fee.amountPaid,
    busFee: fee.busFee,
    busRoute: fee.busRoute,
    boardingPoint: fee.boardingPoint,
    busPaid: fee.busPaid,
  };
}

function toActivities(
  rows: Awaited<ReturnType<typeof getAchievements>>
): ActivityRecord[] {
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    title: r.title,
    result: r.result,
    eventDate: r.eventDate ? iso(r.eventDate) : "",
  }));
}

async function TabContent({
  tab,
  student,
  department,
  batch,
  isAdmin,
}: {
  tab: TabKey;
  student: StudentRow;
  department: DepartmentRow;
  batch: string;
  isAdmin: boolean;
}) {
  switch (tab) {
    case "basic": {
      const hasPhoto = await hasDocument(student.id, "PHOTO");

      return (
        <SectionCard title="Basic Information" icon={GraduationCap}>
          <div className="flex flex-col-reverse gap-6 sm:flex-row-reverse sm:items-start">
            <PhotoCard
              registerNo={student.registerNo}
              name={student.name}
              hasPhoto={hasPhoto}
            />

            <div className="min-w-0 flex-1">
              <BasicView
                registerNo={student.registerNo}
                departmentName={department.name}
                batch={batch}
                data={toBasic(student)}
              />
            </div>
          </div>
        </SectionCard>
      );
    }

    case "academic": {
      const info = await getAcademicInfo(student.id);

      return (
        <SectionCard title="Academic Information" icon={BookOpen}>
          <AcademicView
            programme={department.programme}
            department={{
              name: department.name,
              degree: department.degree,
              branch: department.branch,
            }}
            batch={batch}
            data={info ? toAcademic(info) : null}
          />
        </SectionCard>
      );
    }

    case "performance": {
      const rows = await getSemesterResults(student.id);

      return (
        <SectionCard title="Academic Performance" icon={TrendingUp}>
          <PerformanceView semesters={toSemesters(rows)} />
        </SectionCard>
      );
    }

    case "fees": {
      if (!isAdmin) return null;

      const fee = await getFeeRecord(student.id);

      return (
        <SectionCard title="Fee Payment Information" icon={IndianRupee}>
          <FeesView data={fee ? toFees(fee) : null} />
        </SectionCard>
      );
    }

    case "activities": {
      const rows = await getAchievements(student.id);

      return (
        <SectionCard
          title="Activities and Achievements"
          icon={Award}
        >
          <ActivitiesView records={toActivities(rows)} />
        </SectionCard>
      );
    }

    case "report": {
      const [info, semesters, fee, activities] = await Promise.all([
        getAcademicInfo(student.id),
        getSemesterResults(student.id),
        isAdmin ? getFeeRecord(student.id) : Promise.resolve(null),
        getAchievements(student.id),
      ]);

      return (
        <SectionCard
          title="Cumulative Report"
          icon={ClipboardList}
          action={
            <a
              href={`/api/students/${student.registerNo}/report`}
              download
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-navy hover:bg-slate-100"
            >
              <Download className="size-4" aria-hidden="true" />
              Download full report (PDF)
            </a>
          }
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-base font-semibold text-navy">
                Academic Information
              </h3>

              <AcademicView
                programme={department.programme}
                department={{
                  name: department.name,
                  degree: department.degree,
                  branch: department.branch,
                }}
                batch={batch}
                data={info ? toAcademic(info) : null}
              />
            </div>

            <div>
              <h3 className="mb-3 text-base font-semibold text-navy">
                Academic Performance
              </h3>

              <PerformanceView
                semesters={toSemesters(semesters)}
              />
            </div>

            {isAdmin && (
              <div>
                <h3 className="mb-3 text-base font-semibold text-navy">
                  Fee Payment Information
                </h3>

                <FeesView data={fee ? toFees(fee) : null} />
              </div>
            )}

            <div>
              <h3 className="mb-3 text-base font-semibold text-navy">
                Activities and Achievements
              </h3>

              <ActivitiesView
                records={toActivities(activities)}
              />
            </div>
          </div>
        </SectionCard>
      );
    }

    case "documents": {
      const docs = await getDocuments(student.id, isAdmin);

      return (
        <SectionCard
          title="Documents"
          icon={FolderOpen}
          action={
            docs.length > 0 ? (
              <a
                href={`/api/students/${student.registerNo}/documents/zip`}
                download
                className={outlineButtonClass}
              >
                <Archive className="size-4" aria-hidden />
                Download all documents ({docs.length})
              </a>
            ) : null
          }
        >
          <DocumentsView
            registerNo={student.registerNo}
            docs={docs}
            isAdmin={isAdmin}
          />
        </SectionCard>
      );
    }

    default:
      return null;
  }
}

async function StudentContent({
  params,
  searchParams,
}: Props) {
  const { registerNo } = await params;
  const { tab: tabParam } = await searchParams;

  const session = await requirePage(
    "/portal/students/[registerNo]"
  );

  // Validate register number
  const parsed = parseRegisterNumber(registerNo);

  if (!parsed.ok) notFound();

  const department = await getDepartmentByCode(
    parsed.value.deptCode
  );

  if (!department) notFound();

  const batch = batchLabel(
    parsed.value.joiningYear,
    department.durationYears
  );

  const student = await getStudentByRegisterNo(
    parsed.value.registerNo
  );

  const backLink = (
    <Link
      href="/portal/students"
      className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      New search
    </Link>
  );

  // Missing or removed student record
  if (!student || student.deletedAt) {
    return (
      <div className="space-y-4">
        {backLink}

        <SectionCard title="No record found" icon={SearchX}>
          <p className="text-slate-700">
            No student record exists for register number{" "}
            <strong>{parsed.value.registerNo}</strong>.
          </p>
        </SectionCard>
      </div>
    );
  }

  const isAdmin = can(
    session.user.role,
    "fees.access"
  );

  let tab = parseTab(tabParam);

  if (tab === "fees" && !isAdmin) {
    tab = "basic";
  }

  return (
    <div className="space-y-4">
      {backLink}

      {/* Student header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy">
            {student.name}
          </h2>

          <p className="text-sm text-slate-600">
            {student.registerNo} &middot; {department.name} &middot; Batch {batch}
          </p>
        </div>
      </div>

      <StudentTabs
        registerNo={student.registerNo}
        active={tab}
        isAdmin={isAdmin}
      />

      <Suspense key={tab} fallback={<Skeleton />}>
        <TabContent
          tab={tab}
          student={student}
          department={department}
          batch={batch}
          isAdmin={isAdmin}
        />
      </Suspense>
    </div>
  );
}

export default function StudentPage(props: Props) {
  return (
    <Suspense fallback={<Skeleton />}>
      <StudentContent {...props} />
    </Suspense>
  );
}