import { describe, expect, it } from "vitest";
import { FOOTER, MORE_LINKS, NAV, NOT_FOUND_TITLE, PRODUCT, SCREEN_TITLES, documentTitle, screenTitle } from "../data/copy";

describe("screen titles", () => {
  it("names every screen the dial and More can reach", () => {
    for (const item of [...NAV, ...MORE_LINKS]) {
      expect(SCREEN_TITLES[item.to], item.to).toBeTruthy();
    }
  });

  it("falls back to a not-found title for unknown paths", () => {
    expect(screenTitle("/nope")).toBe(NOT_FOUND_TITLE);
  });

  it("builds a document title per screen", () => {
    expect(documentTitle()).toBe("PokeBot Field Guide");
    expect(documentTitle("/six")).toBe("Six - PokeBot Field Guide");
    expect(documentTitle("/nope")).toBe("Not found - PokeBot Field Guide");
  });
});

describe("public copy", () => {
  it("uses ASCII hyphens, never long dashes", () => {
    const blob = [
      FOOTER,
      ...Object.values(PRODUCT),
      ...Object.values(SCREEN_TITLES),
      ...NAV.flatMap((n) => [n.title, n.label]),
      ...MORE_LINKS.flatMap((n) => [n.title, n.label]),
    ].join(" ");
    expect(/[\u2013\u2014]/.test(blob)).toBe(false);
  });

  it("keeps the disclaimer intact", () => {
    expect(FOOTER).toContain("Not affiliated");
    expect(FOOTER).toContain("never clicks Add");
  });
});
