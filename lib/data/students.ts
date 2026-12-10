import "server-only";
import { prisma } from "@/lib/prisma";

export function getDepartmentByCode(code: string) {
  return prisma.department.findUnique({ where: { code } });
}

/** Explicit select list: Aadhaar columns are deliberately NOT included. */
export function getStudentByRegisterNo(registerNo: string) {
  return prisma.student.findUnique({
    where: { registerNo },
    select: {
      id: true,
      registerNo: true,
      name: true,
      dob: true,
      gender: true,
      bloodGroup: true,
      fatherName: true,
      motherName: true,
      address: true,
      mobileStudent: true,
      mobileParent: true,
      email: true,
      community: true,
      religion: true,
      deletedAt: true,
    },
  });
}
