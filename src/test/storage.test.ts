import { afterEach, describe, expect, it, vi } from "vitest";
import { SAVE_KEY, blankSave, loadSave, persistSave } from "../lib/storage";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("save storage", () => {
  it("round-trips a save", () => {
    const save = { ...blankSave(), trainerName: "Ash of Nowhere" };
    persistSave(save);
    expect(loadSave().trainerName).toBe("Ash of Nowhere");
  });

  it("keeps running when the browser refuses the write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(() => persistSave(blankSave())).not.toThrow();
  });

  it("starts fresh when the stored save is not valid", () => {
    localStorage.setItem(SAVE_KEY, "{not json");
    expect(loadSave()).toEqual(blankSave());
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 9 }));
    expect(loadSave()).toEqual(blankSave());
  });
});
