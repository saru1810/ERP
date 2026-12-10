import { describe, expect, it } from "vitest";
import { yearLabel, yearOfStudy } from "./academic";
import { attendancePct, hallTicket } from "./attendance";
import { feeSummary } from "./fees";
import { semesterArrears, semesterResult } from "./grades";

describe("yearOfStudy", () => {
  it("is ceil(semester / 2)", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(yearOfStudy)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(yearLabel(5)).toBe("III");
  });
});

describe("attendance", () => {
  it("computes a percentage with 2 decimals", () => {
    expect(attendancePct(200, 150)).toBe(75);
    expect(attendancePct(3, 2)).toBe(66.67);
  });
  it("is 0 when there are no working days", () => {
    expect(attendancePct(0, 0)).toBe(0);
  });
  it("applies the threshold", () => {
    expect(hallTicket(75)).toBe("Eligible");
    expect(hallTicket(74.99)).toBe("Not Eligible");
    expect(hallTicket(60, 60)).toBe("Eligible");
  });
});

describe("semester grades", () => {
  it("counts only fail grades as arrears", () => {
    const subjects = [{ grade: "O" }, { grade: "U" }, { grade: "RA" }, { grade: "B+" }, { grade: "W" }, { grade: "SA" }];
    expect(semesterArrears(subjects)).toBe(4);
    expect(semesterArrears([])).toBe(0);
  });
  it("is Pass only with 0 arrears", () => {
    expect(semesterResult(0)).toBe("Pass");
    expect(semesterResult(1)).toBe("Fail");
  });
});

describe("feeSummary", () => {
  it("adds fees, subtracts scholarship and the amount paid", () => {
    expect(feeSummary({ tuition: 50000, bus: 10000, breakage: 500, hostel: 30000, scholarship: 20000, paid: 40000 })).toEqual({
      total: 70500,
      balance: 30500,
      status: "Not cleared",
    });
  });
  it("is cleared when fully paid, and balance never goes below 0", () => {
    expect(feeSummary({ tuition: 1000, bus: 0, breakage: 0, hostel: 0, scholarship: 0, paid: 1000 }).status).toBe("Cleared");
    expect(feeSummary({ tuition: 1000, bus: 0, breakage: 0, hostel: 0, scholarship: 0, paid: 5000 }).balance).toBe(0);
  });
  it("never lets the total go negative", () => {
    expect(feeSummary({ tuition: 1000, bus: 0, breakage: 0, hostel: 0, scholarship: 9000, paid: 0 }).total).toBe(0);
  });
});