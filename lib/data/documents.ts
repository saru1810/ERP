import "server-only";
import { prisma } from "@/lib/prisma";

const scope = (studentId: string, includeAadhaar: boolean) => ({
  studentId,
  ...(includeAadhaar ? {} : { type: { not: "AADHAAR_DOCUMENT" as const } }),
});

export function getDocuments(studentId: string, includeAadhaar: boolean) {
  return prisma.document.findMany({
    where: scope(studentId, includeAadhaar),
    select: { type: true, fileName: true, mimeType: true, sizeBytes: true },
  });
}

export function countDocuments(studentId: string, includeAadhaar: boolean) {
  return prisma.document.count({ where: scope(studentId, includeAadhaar) });
}