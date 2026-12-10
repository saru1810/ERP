import { COLLEGE_CODE } from "@/lib/constants";

// Format (12 digits): college code (4) + year of joining (2) + department code (3) + roll no (3)
// Example: 421322104001 -> 4213 | 22 | 104 | 001

export type RegisterNumberParts = {
  registerNo: string;
  collegeCode: string;
  joiningYear: number;
  deptCode: string;
  rollNo: string;
};

export type ParseResult = { ok: true; value: RegisterNumberParts } | { ok: false; error: string };

export function parseRegisterNumber(input: string, expectedCollegeCode: string = COLLEGE_CODE): ParseResult {
  const registerNo = input.trim();

  if (!/^\d{12}$/.test(registerNo)) {
    return { ok: false, error: "Enter a 12-digit register number, for example 421322104001." };
  }

  const collegeCode = registerNo.slice(0, 4);
  if (collegeCode !== expectedCollegeCode) {
    return { ok: false, error: `This register number is not for this college (expected ${expectedCollegeCode}).` };
  }

  const rollNo = registerNo.slice(9, 12);
  if (rollNo === "000") {
    return { ok: false, error: "The roll number cannot be 000." };
  }

  return {
    ok: true,
    value: {
      registerNo,
      collegeCode,
      joiningYear: 2000 + Number(registerNo.slice(4, 6)),
      deptCode: registerNo.slice(6, 9),
      rollNo,
    },
  };
}

/** "2026–2030": joining year to joining year + programme duration. */
export function batchLabel(joiningYear: number, durationYears: number): string {
  return `${joiningYear}\u2013${joiningYear + durationYears}`;
}
