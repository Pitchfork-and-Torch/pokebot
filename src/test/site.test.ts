import { describe, expect, it } from "vitest";
import notFound from "../../404.html?raw";
import home from "../../index.html?raw";
import headers from "../../public/_headers?raw";
import manifest from "../../public/site.webmanifest?raw";
import version from "../../public/VERSION?raw";
import { FOOTER, PRODUCT, SOURCE_URL } from "../data/copy";

const ORIGIN = "https://pokebot.jonbailey.xyz";

function flat(html: string): string {
  return html.replace(/\s+/g, " ");
}

function csp(): Map<string, string[]> {
  const line = headers.split("\n").find((l) => l.trim().startsWith("Content-Security-Policy:")) ?? "";
  const out = new Map<string, string[]>();
  for (const part of line.replace(/^\s*Content-Security-Policy:/, "").split(";")) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name) out.set(name, values);
  }
  return out;
}

describe("site shell", () => {
  it("declares canonical and social metadata", () => {
    expect(home).toContain(`<link rel="canonical" href="${ORIGIN}/" />`);
    for (const key of ["og:title", "og:description", "og:image", "og:image:alt", "og:url", "og:site_name"]) {
      expect(home, key).toContain(`property="${key}"`);
    }
    expect(home).toContain('name="twitter:card" content="summary_large_image"');
    expect(home).toMatch(/<meta\s+name="description"\s+content="[^"]{50,170}"/);
  });

  it("ships valid structured data", () => {
    const block = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(home)?.[1] ?? "";
    const data = JSON.parse(block) as { "@graph": { "@type": string; softwareVersion?: string }[] };
    const app = data["@graph"].find((node) => node["@type"] === "SoftwareApplication");
    expect(`v${app?.softwareVersion}`).toBe(PRODUCT.version);
  });

  it("keeps one version everywhere", () => {
    expect(`v${version.trim()}`).toBe(PRODUCT.version);
    expect(home).toContain(`${PRODUCT.version} handheld`);
    expect(notFound).toContain(`${PRODUCT.version} handheld`);
  });

  it("keeps the disclaimer and a way back on the static screens", () => {
    expect(flat(home)).toContain(FOOTER);
    expect(flat(notFound)).toContain(FOOTER);
    expect(home).toContain(SOURCE_URL);
    expect(notFound).toContain('href="/#/guide"');
    expect(notFound).toContain('name="robots" content="noindex"');
  });

  it("uses ASCII hyphens in static copy", () => {
    expect(/[\u2013\u2014]/.test(home + notFound + manifest)).toBe(false);
  });

  it("has a parseable manifest", () => {
    const data = JSON.parse(manifest) as { name: string; start_url: string; icons: unknown[] };
    expect(data.name).toBe(`${PRODUCT.name} ${PRODUCT.title}`);
    expect(data.start_url).toBe("/");
    expect(data.icons.length).toBeGreaterThan(0);
  });
});

describe("security headers", () => {
  it("locks the content security policy down", () => {
    const policy = csp();
    expect(policy.get("default-src")).toEqual(["'self'"]);
    expect(policy.get("object-src")).toEqual(["'none'"]);
    expect(policy.get("frame-ancestors")).toEqual(["'none'"]);
    expect(policy.get("base-uri")).toEqual(["'self'"]);
    for (const values of policy.values()) {
      expect(values).not.toContain("'unsafe-inline'");
      expect(values).not.toContain("'unsafe-eval'");
      expect(values).not.toContain("*");
    }
  });

  it("allows only the scripts the page loads", () => {
    const external = [...home.matchAll(/<script[^>]+src="(https:\/\/[^"/]+)/g)].map((m) => m[1]);
    const allowed = csp().get("script-src") ?? [];
    for (const origin of external) expect(allowed).toContain(origin);
    expect(allowed.filter((v) => v.startsWith("http")).sort()).toEqual([...new Set(external)].sort());
  });

  it("sends the baseline hardening headers", () => {
    for (const name of ["X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy:", "Permissions-Policy:", "Cross-Origin-Opener-Policy:"]) {
      expect(headers, name).toContain(name);
    }
  });
});
