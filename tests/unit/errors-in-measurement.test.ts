import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getApp } from "@/apps/registry";
import { appTitles } from "@/apps/appRoutes";

const PAGE = "public/studios/errors-in-measurement/index.html";

describe("Errors in Measurement studio", () => {
  it("is one self-contained page that loads nothing from other sites", () => {
    const html = readFileSync(PAGE, "utf8");
    expect(html).not.toMatch(/<script[^>]+src=/);
    expect(html).not.toMatch(/<link[^>]+rel="stylesheet"/);
    expect(html).not.toMatch(/\bfetch\(|XMLHttpRequest|localStorage/);
    const hosts = new Set(
      [...html.matchAll(/https?:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]),
    );
    expect([...hosts]).toEqual(["www.w3.org"]);
  });

  it("is listed for F2 under Book 2A Chapter 1", () => {
    expect(getApp("errors-in-measurement")).toMatchObject({
      levels: ["F2"],
      topicCodes: ["2A01"],
      strand: "measures-shape-space",
    });
    expect(appTitles["errors-in-measurement"]).toBe("Errors in Measurement");
  });
});
