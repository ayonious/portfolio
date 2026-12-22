/** @jest-environment node */

// Why: this site ships its production packages to visitors' browsers, which counts as
// distributing them. A copyleft license (e.g. GPL) could oblige us to publish our own code.
// Checks every installed production package; the Dependency Review workflow covers PR changes.

import { describe, expect, it } from "@jest/globals";
import { execFileSync } from "child_process";
import { join } from "path";

const root = join(__dirname, "..");

// Permissive licenses that allow shipping the code to visitors' browsers.
const allowedLicenses = new Set([
  "MIT",
  "ISC",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "Apache-2.0",
  "CC0-1.0",
  "0BSD",
]);

// Reviewed packages with other licenses. Matched by name prefix because
// platform-specific builds differ between macOS and the Linux CI runner.
const reviewedExceptions: { prefix: string; reason: string }[] = [
  {
    prefix: "@img/sharp-",
    reason: "LGPL libvips used by Next.js image optimization on the server only; never sent to browsers.",
  },
  {
    prefix: "caniuse-lite",
    reason: "CC-BY-4.0 browser data read at build time only; never sent to browsers.",
  },
];

function productionPackages(): { name: string; license: string }[] {
  const output = execFileSync("yarn", ["licenses", "list", "--production", "--json", "--no-progress"], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const table = output
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .find((entry) => entry.type === "table");
  return table.data.body.map(([name, , license]: string[]) => ({ name, license }));
}

describe("package licenses", () => {
  it("uses only permissive or reviewed licenses in production packages", () => {
    const packages = productionPackages();
    expect(packages.length).toBeGreaterThan(0);

    const unreviewed = packages
      .filter(({ license }) => !allowedLicenses.has(license))
      .filter(({ name }) => !reviewedExceptions.some(({ prefix }) => name.startsWith(prefix)))
      .map(({ name, license }) => `${name}: ${license}`);

    expect(unreviewed).toEqual([]);
  });
});
