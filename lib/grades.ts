// The ONE editable list of grades. Grades in FAIL_GRADES count as arrears.
export const GRADES = ["O", "A+", "A", "B+", "B", "C", "U", "RA", "SA", "W"] as const;
export type Grade = (typeof GRADES)[number];

export const FAIL_GRADES: readonly Grade[] = ["U", "RA", "SA", "W"];

export function isFailGrade(grade: string): boolean {
  return (FAIL_GRADES as readonly string[]).includes(grade);
}

/** Arrears are derived from the grades. They are never typed in. */
export function semesterArrears(subjects: { grade: string }[]): number {
  return subjects.filter((s) => isFailGrade(s.grade)).length;
}

export function semesterResult(arrears: number): "Pass" | "Fail" {
  return arrears === 0 ? "Pass" : "Fail";
}