import "server-only";
import { prisma } from "@/lib/prisma";

// Each tab loads only its own data.

export function getAcademicInfo(studentId: string) {
  return prisma.academicInfo.findUnique({ where: { studentId } });
}

export function getSemesterResults(studentId: string) {
  return prisma.semesterResult.findMany({
    where: { studentId },
    select: {
      semester: true,
      gpa: true,
      cgpa: true,
      subjects: { select: { code: true, name: true, monthYear: true, grade: true }, orderBy: { code: "asc" } },
    },
    orderBy: { semester: "asc" },
  });
}

export function getFeeRecord(studentId: string) {
  return prisma.feeRecord.findUnique({ where: { studentId } });
}

export function getAchievements(studentId: string) {
  return prisma.achievement.findMany({
    where: { studentId },
    select: { id: true, category: true, title: true, result: true, eventDate: true },
    orderBy: { createdAt: "desc" },
  });
}