import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

config({ path: ".env.local" });

// From the brief, section 7. Confirm "ME EST" and the short names with the college.
const DEPARTMENTS = [
  { code: "103", name: "Civil Engineering", shortName: "CIVIL", programme: "UG", degree: "B.E.", durationYears: 4 },
  { code: "104", name: "Computer Science and Engineering", shortName: "CSE", programme: "UG", degree: "B.E.", durationYears: 4 },
  { code: "105", name: "Electrical and Electronics Engineering", shortName: "EEE", programme: "UG", degree: "B.E.", durationYears: 4 },
  { code: "106", name: "Electronics and Communication Engineering", shortName: "ECE", programme: "UG", degree: "B.E.", durationYears: 4 },
  { code: "114", name: "Mechanical Engineering", shortName: "MECH", programme: "UG", degree: "B.E.", durationYears: 4 },
  { code: "205", name: "Information Technology", shortName: "IT", programme: "UG", degree: "B.Tech.", durationYears: 4 },
  { code: "243", name: "AI & DS", shortName: "AI&DS", programme: "UG", degree: "B.Tech.", durationYears: 4 },
  { code: "405", name: "ME CSE", shortName: "ME CSE", programme: "PG", degree: "M.E.", durationYears: 2 },
  { code: "431", name: "ME EST", shortName: "ME EST", programme: "PG", degree: "M.E.", durationYears: 2 },
  { code: "622", name: "MCA", shortName: "MCA", programme: "PG", degree: "MCA", durationYears: 2 },
] as const;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing from .env.local");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    for (const d of DEPARTMENTS) {
      // Safe to run again: it updates existing rows instead of duplicating them.
      await prisma.department.upsert({
        where: { code: d.code },
        update: { name: d.name, shortName: d.shortName, programme: d.programme, degree: d.degree, branch: d.name, durationYears: d.durationYears },
        create: { code: d.code, name: d.name, shortName: d.shortName, programme: d.programme, degree: d.degree, branch: d.name, durationYears: d.durationYears },
      });
    }
    console.log(`Seeded ${DEPARTMENTS.length} departments.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Seeding failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
