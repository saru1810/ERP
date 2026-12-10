import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, BookOpen, Construction, GraduationCap, IndianRupee, TrendingUp, UserPlus } from "lucide-react";
import { SectionCard } from "@/components/portal/section-card";
import { ActivitiesTab, type ActivityRecord } from "@/components/portal/student/activities-tab";
import { AcademicTab } from "@/components/portal/student/academic-tab";
import { BasicTab } from "@/components/portal/student/basic-tab";
import { FeesTab } from "@/components/portal/student/fees-tab";
import { PerformanceTab, type SemesterInitial } from "@/components/portal/student/performance-tab";
import { StudentTabs, parseTab, type TabKey } from "@/components/portal/student-tabs";
import { requirePage } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { getDepartmentByCode, getStudentByRegisterNo } from "@/lib/data/students";
import { getAcademicInfo, getAchievements, getFeeRecord, getSemesterResults } from "@/lib/data/tabs";
import type { Grade } from "@/lib/grades";
import { batchLabel, parseRegisterNumber } from "@/lib/register-number";

type Props = {
  params: Promise<{ registerNo: string }>;
  searchParams: Promise<{ tab?: string }>;
};

type StudentRow = NonNullable<Awaited<ReturnType<typeof getStudentByRegisterNo>>>;
type DepartmentRow = NonNullable<Awaited<ReturnType<typeof getDepartmentByCode>>>;

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-6 w-56 animate-pulse rounded bg-slate-200" />
      <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

async function TabContent({
  tab,
  student,
  department,
  batch,
}: {
  tab: TabKey;
  student: StudentRow;
  department: DepartmentRow;
  batch: string;
}) {
  const registerNo = student.registerNo;

  switch (tab) {
    case "basic":
      return (
        <SectionCard title="Basic Information" icon={GraduationCap}>
          <BasicTab
            registerNo={registerNo}
            mode="edit"
            departmentName={department.name}
            batch={batch}
            initial={{
              name: student.name,
              dob: iso(student.dob),
              gender: student.gender,
              bloodGroup: student.bloodGroup,
              fatherName: student.fatherName,
              motherName: student.motherName,
              address: student.address,
              mobileStudent: student.mobileStudent,
              mobileParent: student.mobileParent,
              email: student.email ?? "",
              community: student.community,
              religion: student.religion,
            }}
          />
        </SectionCard>
      );

    case "academic": {
      const info = await getAcademicInfo(student.id);
      return (
        <SectionCard title="Academic Information" icon={BookOpen}>
          <AcademicTab
            registerNo={registerNo}
            programme={department.programme}
            department={{ name: department.name, degree: department.degree, branch: department.branch }}
            batch={batch}
            initial={
              info
                ? {
                    academicYear: info.academicYear,
                    currentSemester: info.currentSemester,
                    regulation: info.regulation,
                    admissionType: info.admissionType,
                    firstGraduate: info.firstGraduate ? "YES" : "NO",
                    currentStatus: info.currentStatus,
                    totalWorkingDays: info.totalWorkingDays,
                    daysPresent: info.daysPresent,
                    school10Name: info.school10Name,
                    school10Pct: info.school10Pct,
                    school12Name: info.school12Name,
                    school12Pct: info.school12Pct,
                    ugCollegeName: info.ugCollegeName ?? undefined,
                    ugPct: info.ugPct ?? undefined,
                  }
                : undefined
            }
          />
        </SectionCard>
      );
    }

    case "performance": {
      const rows = await getSemesterResults(student.id);
      const results: Record<number, SemesterInitial> = {};
      for (const r of rows) {
        results[r.semester] = {
          gpa: r.gpa ?? undefined,
          cgpa: r.cgpa ?? undefined,
          subjects: r.subjects.map((s) => ({
            code: s.code,
            name: s.name,
            monthYear: s.monthYear,
            grade: s.grade as Grade,
          })),
        };
      }
      return (
        <SectionCard title="Academic Performance" icon={TrendingUp}>
          <PerformanceTab registerNo={registerNo} results={results} />
        </SectionCard>
      );
    }

    case "fees": {
      const fee = await getFeeRecord(student.id);
      return (
        <SectionCard title="Fee Payment Information" icon={IndianRupee}>
          <FeesTab
            registerNo={registerNo}
            initial={
              fee
                ? {
                    tuition: fee.tuition,
                    hostel: fee.hostel,
                    breakage: fee.breakage,
                    scholarship: fee.scholarship,
                    amountPaid: fee.amountPaid,
                    busFee: fee.busFee,
                    busRoute: fee.busRoute ?? "",
                    boardingPoint: fee.boardingPoint ?? "",
                    busPaid: fee.busPaid ? "YES" : "NO",
                  }
                : undefined
            }
          />
        </SectionCard>
      );
    }

    case "activities": {
      const rows = await getAchievements(student.id);
      const records: ActivityRecord[] = rows.map((r) => ({
        id: r.id,
        category: r.category,
        title: r.title,
        result: r.result,
        eventDate: r.eventDate ? iso(r.eventDate) : "",
      }));
      return (
        <SectionCard title="Activities and Achievements" icon={Award}>
          <ActivitiesTab registerNo={registerNo} records={records} />
        </SectionCard>
      );
    }

    default:
      return (
        <SectionCard title="Coming soon" icon={Construction}>
          <p className="text-slate-700">The Documents tab is built after file storage is set up.</p>
        </SectionCard>
      );
  }
}

async function StudentContent({ params, searchParams }: Props) {
  const { registerNo } = await params;
  const { tab: tabParam } = await searchParams;

  const session = await requirePage("/portal/students/[registerNo]");

  // Never trust the URL: validate before touching the database.
  const parsed = parseRegisterNumber(registerNo);
  if (!parsed.ok) notFound();
  const department = await getDepartmentByCode(parsed.value.deptCode);
  if (!department) notFound();

  const batch = batchLabel(parsed.value.joiningYear, department.durationYears);
  const student = await getStudentByRegisterNo(parsed.value.registerNo);

  const backLink = (
    <Link href="/portal/students" className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline">
      <ArrowLeft className="size-4" aria-hidden />
      New search
    </Link>
  );

  if (!student) {
    return (
      <div className="space-y-4">
        {backLink}
        <SectionCard title={`Create student ${parsed.value.registerNo}`} icon={UserPlus}>
          <p className="mb-5 text-sm text-slate-600">
            No record exists for this register number yet. Fill in the details to create it.
          </p>
          <BasicTab registerNo={parsed.value.registerNo} mode="create" departmentName={department.name} batch={batch} />
        </SectionCard>
      </div>
    );
  }

  if (student.deletedAt) {
    return (
      <div className="space-y-4">
        {backLink}
        <SectionCard title="Record removed" icon={GraduationCap}>
          <p className="text-slate-700">This student record has been removed. Ask an administrator.</p>
        </SectionCard>
      </div>
    );
  }

  const isAdmin = can(session.user.role, "fees.access");
  let tab = parseTab(tabParam);
  if (tab === "fees" && !isAdmin) tab = "basic"; // Fees is ADMIN only

  return (
    <div className="space-y-4">
      {backLink}
      <div>
        <h2 className="text-xl font-bold text-navy">{student.name}</h2>
        <p className="text-sm text-slate-600">
          {student.registerNo} &middot; {department.name} &middot; Batch {batch}
        </p>
      </div>

      <StudentTabs registerNo={student.registerNo} active={tab} isAdmin={isAdmin} />

      <Suspense key={tab} fallback={<Skeleton />}>
        <TabContent tab={tab} student={student} department={department} batch={batch} />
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