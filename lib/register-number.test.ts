import { describe, expect, it } from "vitest";
import { batchLabel, parseRegisterNumber } from "./register-number";

describe("parseRegisterNumber", () => {
  it("splits a valid number into its parts", () => {
    const result = parseRegisterNumber("421322104001");
    expect(result).toEqual({
      ok: true,
      value: { registerNo: "421322104001", collegeCode: "4213", joiningYear: 2022, deptCode: "104", rollNo: "001" },
    });
  });

  it("ignores surrounding spaces", () => {
    expect(parseRegisterNumber("  421322104001  ").ok).toBe(true);
  });

  it("rejects wrong lengths and non-digits", () => {
    expect(parseRegisterNumber("42132210400").ok).toBe(false);
    expect(parseRegisterNumber("4213221040011").ok).toBe(false);
    expect(parseRegisterNumber("42132210400a").ok).toBe(false);
    expect(parseRegisterNumber("").ok).toBe(false);
  });

  it("rejects another college's code", () => {
    expect(parseRegisterNumber("999922104001").ok).toBe(false);
  });

  it("rejects roll number 000", () => {
    expect(parseRegisterNumber("421322104000").ok).toBe(false);
  });
});

describe("batchLabel", () => {
  it("adds the programme duration", () => {
    expect(batchLabel(2026, 4)).toBe("2026\u20132030");
    expect(batchLabel(2025, 2)).toBe("2025\u20132027");
  });
});
