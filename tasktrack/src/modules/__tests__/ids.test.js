import { describe, expect, it, vi } from "vitest";
import { createAssignmentId } from "../ids";

describe("ids module", () => {
  it("generates distinct non-empty IDs", () => {
    const first = createAssignmentId();
    const second = createAssignmentId();

    expect(typeof first).toBe("string");
    expect(first.length).toBeGreaterThan(0);
    expect(first).not.toBe(second);
  });

  it("falls back cleanly when crypto.randomUUID is unavailable", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: (arr) => {
        for (let i = 0; i < arr.length; i += 1) {
          arr[i] = i + 1;
        }
        return arr;
      },
    });

    const fallbackId = createAssignmentId();
    expect(fallbackId).toBe("0102030405060708090a0b0c0d0e0f10");

    vi.unstubAllGlobals();
  });
});
