import { describe, expect, it } from "vitest";
import { experience, salary, safeUrl } from "../utils";
import { query } from "../api";
describe("job formatting", () => {
  it("preserves missing and partial experience", () => {
    expect(experience(null, null)).toBe("Not specified");
    expect(experience(0, 0)).toBe("0 yrs");
    expect(experience(5, null)).toBe("5+ yrs");
  });
  it("does not treat missing salary as zero", () => {
    expect(salary(null, null)).toBe("Not disclosed");
    expect(salary(4, 8)).toBe("₹4–8 LPA");
  });
  it("blocks unsafe external links", () => {
    expect(safeUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeUrl("https://example.com/job")).toBe("https://example.com/job");
  });
});
describe("query encoding", () => {
  it("omits empty filters but retains zero", () => {
    expect(query({ city: "", page: 0, role: "Data Analyst" })).toBe(
      "?page=0&role=Data+Analyst",
    );
  });
});
