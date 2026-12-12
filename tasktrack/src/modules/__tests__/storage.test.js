import { describe, expect, it, vi } from "vitest";
import { STORAGE_KEY, getAssignments, saveAssignments } from "../storage";

describe("storage module", () => {
  it("returns an empty array when localStorage has no saved assignments", () => {
    expect(getAssignments()).toEqual([]);
  });

  it("saves and retrieves valid assignments", () => {
    const sample = [
      {
        id: "1",
        title: "Research Paper",
        course: "IS312",
        dueDate: "2026-12-20",
        priority: "High",
        completed: false,
      },
    ];

    expect(saveAssignments(sample)).toBe(true);
    expect(getAssignments()).toEqual(sample);
  });

  it("returns an empty array when localStorage contains malformed JSON", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem(STORAGE_KEY, "{not-valid-json");

    expect(getAssignments()).toEqual([]);
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it("returns an empty array when stored JSON is not an array", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ title: "Not a list" }));

    expect(getAssignments()).toEqual([]);
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  it("filters malformed entries and normalizes valid ones", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        null,
        { id: "bad-1", title: "Missing course" },
        {
          id: "good-1",
          title: "  Lab 3  ",
          course: "  Web Dev  ",
          dueDate: " 2026-12-15 ",
          priority: "Urgent",
          completed: 1,
        },
      ])
    );

    expect(getAssignments()).toEqual([
      {
        id: "good-1",
        title: "Lab 3",
        course: "Web Dev",
        dueDate: "2026-12-15",
        priority: "Medium",
        completed: true,
      },
    ]);
  });

  it("returns false gracefully when localStorage.setItem throws", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

    expect(saveAssignments([])).toBe(false);
    expect(errorSpy).toHaveBeenCalled();

    setItemSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("returns an empty array gracefully when localStorage.getItem throws", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const getItemSpy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("SecurityError");
      });

    expect(getAssignments()).toEqual([]);
    expect(errorSpy).toHaveBeenCalled();

    getItemSpy.mockRestore();
    errorSpy.mockRestore();
  });
});
