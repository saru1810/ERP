import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

config({ path: ".env.local" });

// SAMPLE DATA ONLY: invented names and obviously fake phone numbers. Never run against production.
type Gender = "MALE" | "FEMALE";
type Person = {
  year: number; // joining year, e.g. 2022
  dept: string; // department code
  roll: string;
  name: string;
  gender: Gender;
  father: string;
  mother: string;
  blood: "A_POS" | "B_POS" | "O_POS" | "AB_POS" | "O_NEG";
  community: "OC" | "BC" | "MBC" | "SC";
  religion: "HINDU" | "MUSLIM" | "CHRISTIAN";
  dob: string;
  semester: number; // current semester
};

const PEOPLE: Person[] = [
  { year: 2022, dept: "104", roll: "001", name: "Arun Kumar", gender: "MALE", father: "Ravi Kumar", mother: "Lakshmi Ravi", blood: "O_POS", community: "BC", religion: "HINDU", dob: "2004-03-12", semester: 7 },
  { year: 2022, dept: "104", roll: "002", name: "Divya Bharathi", gender: "FEMALE", father: "Murugan S", mother: "Kavitha M", blood: "A_POS", community: "MBC", religion: "HINDU", dob: "2004-07-25", semester: 7 },
  { year: 2022, dept: "104", roll: "003", name: "Mohamed Faizal", gender: "MALE", father: "Abdul Rahman", mother: "Nasreen Banu", blood: "B_POS", community: "BC", religion: "MUSLIM", dob: "2004-01-08", semester: 7 },
  { year: 2022, dept: "104", roll: "004", name: "Priya Dharshini", gender: "FEMALE", father: "Selvam K", mother: "Malathi S", blood: "AB_POS", community: "SC", religion: "HINDU", dob: "2004-11-30", semester: 7 },
  { year: 2023, dept: "205", roll: "001", name: "Karthik Raja", gender: "MALE", father: "Rajendran P", mother: "Sumathi R", blood: "O_POS", community: "OC", religion: "HINDU", dob: "2005-05-17", semester: 5 },
  { year: 2023, dept: "205", roll: "002", name: "Jenifer Mary", gender: "FEMALE", father: "Joseph A", mother: "Mary Joseph", blood: "O_NEG", community: "BC", religion: "CHRISTIAN", dob: "2005-09-02", semester: 5 },
  { year: 2024, dept: "106", roll: "001", name: "Naveen Prasad", gender: "MALE", father: "Prasad V", mother: "Geetha P", blood: "B_POS", community: "MBC", religion: "HINDU", dob: "2006-02-14", semester: 3 },
  { year: 2024, dept: "106", roll: "002", name: "Sangeetha Devi", gender: "FEMALE", father: "Palani T", mother: "Valli P", blood: "A_POS", community: "BC", religion: "HINDU", dob: "2006-06-21", semester: 3 },
  { year: 2025, dept: "243", roll: "001", name: "Harini Priya", gender: "FEMALE", father: "Sekar M", mother: "Revathi S", blood: "AB_POS", community: "OC", religion: "HINDU", dob: "2007-04-09", semester: 1 },
  { year: 2025, dept: "622", roll: "001", name: "Vignesh Waran", gender: "MALE", father: "Waran K", mother: "Uma W", blood: "O_POS", community: "BC", religion: "HINDU", dob: "2002-12-05", semester: 3 },
];

const GRADE_CYCLE = ["O", "A+", "A", "B+", "B", "A"] as const;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing from .env.local");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    for (const [i, p] of PEOPLE.entries()) {
      const registerNo = `4213${pad(p.year % 100)}${p.dept}${p.roll}`;

      const department = await prisma.department.findUnique({ where: { code: p.dept } });
      if (!department) throw new Error(`Department ${p.dept} missing. Run pnpm db:seed-departments first.`);
      const isPG = department.programme === "PG";

      const student = await prisma.student.upsert({
        where: { registerNo },
        update: {},
        create: {
          registerNo,
          departmentId: department.id,
          joiningYear: p.year,
          name: p.name,
          gender: p.gender,
          bloodGroup: p.blood,
          dob: new Date(`${p.dob}T00:00:00.000Z`),
          fatherName: p.father,
          motherName: p.mother,
          address: `${12 + i}, Sample Street, Kallakurichi, Tamil Nadu 606202`,
          mobileStudent: `90000000${pad(i + 1)}`,
          mobileParent: `80000000${pad(i + 1)}`,
          email: i % 2 === 0 ? `student${i + 1}@example.com` : null,
          community: p.community,
          religion: p.religion,
        },
      });

      // Attendance varies so both "Eligible" and "Not Eligible" show up.
      const totalWorkingDays = 100;
      const daysPresent = [92, 88, 70, 81, 95, 73, 85, 90, 78, 60][i];

      await prisma.academicInfo.upsert({
        where: { studentId: student.id },
        update: {},
        create: {
          studentId: student.id,
          academicYear: "2026 - 2027",
          currentSemester: p.semester,
          regulation: "2021",
          admissionType: i % 3 === 0 ? "MANAGEMENT" : "COUNSELLING",
          firstGraduate: i % 2 === 0,
          currentStatus: "STUDYING",
          totalWorkingDays,
          daysPresent,
          school10Name: "Sample Govt Hr Sec School",
          school10Pct: 80 + i,
          school12Name: "Sample Matric Hr Sec School",
          school12Pct: 78 + i,
          ugCollegeName: isPG ? "Sample Arts and Science College" : null,
          ugPct: isPG ? 72.5 : null,
        },
      });

      // Results for every completed semester. Student 4 gets one arrear (RA) in semester 1.
      for (let sem = 1; sem < p.semester; sem++) {
        const result = await prisma.semesterResult.upsert({
          where: { studentId_semester: { studentId: student.id, semester: sem } },
          update: {},
          create: { studentId: student.id, semester: sem, gpa: 7.5 + (sem % 3) * 0.4, cgpa: 7.6 + (sem % 3) * 0.3 },
          select: { id: true },
        });
        await prisma.subjectGrade.deleteMany({ where: { semesterResultId: result.id } });
        await prisma.subjectGrade.createMany({
          data: [1, 2, 3, 4].map((n) => ({
            semesterResultId: result.id,
            code: `CS${sem}${pad(n)}`,
            name: `Sample Subject ${sem}-${n}`,
            monthYear: `${p.year + Math.ceil(sem / 2) - 1}-${sem % 2 === 1 ? "12" : "05"}`,
            grade: i === 3 && sem === 1 && n === 1 ? "RA" : GRADE_CYCLE[(i + n + sem) % GRADE_CYCLE.length],
          })),
        });
      }

      await prisma.feeRecord.upsert({
        where: { studentId: student.id },
        update: {},
        create: {
          studentId: student.id,
          tuition: 60000,
          hostel: i % 2 === 0 ? 40000 : 0,
          breakage: 0,
          scholarship: i % 4 === 0 ? 20000 : 0,
          amountPaid: i % 3 === 0 ? 100000 : 40000,
          busRoute: i % 2 === 1 ? "Route 7" : null,
          boardingPoint: i % 2 === 1 ? "Main Bus Stand" : null,
          busFee: i % 2 === 1 ? 12000 : 0,
          busPaid: i % 4 === 1,
        },
      });

      await prisma.achievement.deleteMany({ where: { studentId: student.id } });
      await prisma.achievement.createMany({
        data: [
          { studentId: student.id, category: "SPORTS", title: "Inter-college Kabaddi", result: i % 2 === 0 ? "WINNER" : "PARTICIPATION", eventDate: new Date("2025-02-14T00:00:00.000Z") },
          { studentId: student.id, category: "PROJECT", title: "Sample Mini Project", result: "PARTICIPATION", eventDate: null },
        ],
      });

      console.log(`OK  ${registerNo}  ${p.name}`);
    }
    console.log(`\nSeeded ${PEOPLE.length} sample students.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Seeding failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});