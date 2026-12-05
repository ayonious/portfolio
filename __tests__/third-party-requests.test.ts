/** @jest-environment node */

// Why: every outside server the site contacts receives visitors' IP addresses. Under GDPR
// that needs a legal basis and a privacy-policy entry (LG München, 3 O 17493/20, Google Fonts).
// Fails when code adds an unlisted server, a banned tracking/font host, or an unnamed provider.

import { describe, expect, it } from "@jest/globals";
import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";

// Every external host the code talks to must be listed here, and the provider
// must be named in the privacy policy (GDPR: visitors' IPs reach these hosts).
// null = not a network request (e.g. the SVG XML namespace).
const allowedHosts: Record<string, string | null> = {
  "challenges.cloudflare.com": "Cloudflare",
  "api.resend.com": "Resend",
  "www.w3.org": null,
};

// Hosts that leak visitor IPs and have triggered German GDPR claims.
const bannedHosts = [
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "www.googletagmanager.com",
  "www.google-analytics.com",
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|css|mjs|js)$/.test(name) ? [path] : [];
  });
}

const root = join(__dirname, "..");
const read = (path: string) => readFileSync(path, "utf8");
const hostsIn = (text: string) =>
  [...text.matchAll(/https?:\/\/([a-zA-Z0-9.-]+)/g)].map((match) => match[1]);

describe("third-party requests", () => {
  // Content links live in config/, so any URL in app/ or components/ is code that fetches or loads it.
  it("only contacts allowed hosts from app and component code", () => {
    const unexpected = ["app", "components"]
      .flatMap((dir) => sourceFiles(join(root, dir)))
      .flatMap((file) => hostsIn(read(file)).map((host) => `${host} in ${file.replace(root, "")}`))
      .filter((entry) => !(entry.split(" ")[0] in allowedHosts));

    expect(unexpected).toEqual([]);
  });

  it("never loads banned tracking or font hosts", () => {
    const files = [...["app", "components", "config"].flatMap((dir) => sourceFiles(join(root, dir))), join(root, "package.json")];
    const found = files.flatMap((file) =>
      hostsIn(read(file)).filter((host) => bannedHosts.includes(host)).map((host) => `${host} in ${file.replace(root, "")}`),
    );

    expect(found).toEqual([]);
  });

  it("names every allowed provider in the privacy policy", () => {
    const privacy = read(join(root, "config/locales/en.ts"));
    const missing = Object.values(allowedHosts).filter(
      (provider): provider is string => provider !== null && !privacy.includes(provider),
    );

    expect(missing).toEqual([]);
  });
});
