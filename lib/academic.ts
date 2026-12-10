const ROMAN = ["I", "II", "III", "IV"] as const;

/** Year of study is derived from the semester and never stored: ceil(semester / 2). */
export function yearOfStudy(semester: number): number {
  return Math.ceil(semester / 2);
}

export function yearLabel(semester: number): string {
  return ROMAN[yearOfStudy(semester) - 1] ?? "-";
}