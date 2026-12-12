import { describe, expect, it } from "vitest";
import {
  getTodayDateString,
  isAssignmentOverdue,
  isValidDateString,
} from "../dates";

describe("dates module", () => {
  it("formats a date as local YYYY-MM-DD with zero padding", () => {
    const date = new Date(2026, 2, 5);
    expect(getTodayDateString(date)).toBe("2026-03-05");
  });

  it("validates real YYYY-MM-DD dates and rejects invalid ones", () => {
    expect(isValidDateString("2026-12-15")).toBe(true);
    expect(isValidDateString("2024-02-29")).toBe(true);
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("2026-13-01")).toBe(false);
    expect(isValidDateString("12/15/2026")).toBe(false);
    expect(isValidDateString("")).toBe(false);
  });

  it("identifies overdue assignments accurately", () => {
    const today = "2026-12-11";

    expect(
      isAssignmentOverdue({ completed: false, dueDate: "2026-12-10" }, today)
    ).toBe(true);
    expect(
      isAssignmentOverdue({ completed: false, dueDate: "2026-12-11" }, today)
    ).toBe(false);
    expect(
      isAssignmentOverdue({ completed: false, dueDate: "2026-12-12" }, today)
    ).toBe(false);
    expect(
      isAssignmentOverdue({ completed: true, dueDate: "2026-12-01" }, today)
    ).toBe(false);
  });
});
