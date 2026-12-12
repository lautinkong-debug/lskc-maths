import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { getApp } from "@/apps/registry";

const require = createRequire(import.meta.url);
const { buildHtml, OUT } = require("../../games/maths-rally/build.cjs") as {
  buildHtml: () => string;
  OUT: string;
};

describe("Maths Rally", () => {
  it("serves the page built from games/maths-rally (run its build.cjs after editing)", () => {
    expect(readFileSync(OUT, "utf8")).toBe(buildHtml());
  });

  it("loads nothing but its fonts from outside the page", () => {
    const html = readFileSync(OUT, "utf8");
    expect(html).not.toMatch(/<script[^>]+src=/);
    const hosts = new Set(
      [...html.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]),
    );
    for (const host of hosts) {
      expect([
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "www.w3.org",
      ]).toContain(host);
    }
  });

  it.each(["test-engine.cjs", "test-hcf.cjs", "test-pri.cjs"])(
    "passes %s: every answer worked out again from the question text",
    (file) => {
      expect(() =>
        execFileSync(process.execPath, [`games/maths-rally/${file}`], {
          stdio: "pipe",
        }),
      ).not.toThrow();
    },
    60_000,
  );

  it("is listed for F1 with its three textbook chapters", () => {
    expect(getApp("maths-rally")).toMatchObject({
      levels: ["F1"],
      topicCodes: ["1A00", "1A01", "1A02"],
    });
  });
});
