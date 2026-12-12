import { describe, expect, it } from "vitest";
import { hasValidationErrors, validateAssignment } from "../validation";

describe("validation module", () => {
  it("passes valid assignments including past due dates", () => {
    const errors = validateAssignment({
      title: "Final Project",
      course: "IS312",
      dueDate: "2025-01-15",
    });

    expect(errors).toEqual({});
    expect(hasValidationErrors(errors)).toBe(false);
  });

  it("rejects empty or whitespace-only fields", () => {
    const errors = validateAssignment({
      title: "   ",
      course: "\t",
      dueDate: "",
    });

    expect(errors).toEqual({
      title: "Please enter an assignment title.",
      course: "Please enter a course name.",
      dueDate: "Please select a due date.",
    });
    expect(hasValidationErrors(errors)).toBe(true);
  });

  it("rejects invalid calendar dates", () => {
    const errors = validateAssignment({
      title: "Quiz 2",
      course: "Math",
      dueDate: "2026-02-31",
    });

    expect(errors).toEqual({
      dueDate: "Please enter a valid due date.",
    });
  });
});
