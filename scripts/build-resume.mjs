// Rebuilds public/resume.pdf from src/app/resources/resume.ts, using Microsoft Edge to print it.
// Run with: npm run resume (needs Node 22.18 or newer, which can read the .ts files directly)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { resume } from "../src/app/resources/resume.ts";
import { profile } from "../src/app/resources/site.ts";

const portfolio = "https://port-folio-x-dtcx.vercel.app";
const edge = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!edge) throw new Error("Microsoft Edge was not found.");

const safe = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const list = (points) => `<ul>${points.map((point) => `<li>${safe(point)}</li>`).join("")}</ul>`;
const line = (left, right, tag) => `<p class="line"><${tag}>${safe(left)}</${tag}><span>${safe(right ?? "")}</span></p>`;
const entries = (items) =>
  items
    .map(
      ({ title, role, aside = [], points }) =>
        `<div class="entry">${line(title, aside[0], "b")}${role ? line(role, aside[1], "span") : ""}${list(points)}</div>`,
    )
    .join("");
const section = (name, body) => `<h2>${name}</h2>${body}`;

const [email, ...contact] = resume.contact.split(" | ");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${resume.name}, ${resume.role}</title><style>
@page { size: A4; margin: 8mm 15mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font: 9.2pt/1.23 Calibri, Carlito, "Segoe UI", sans-serif; color: #1c1c1c; }
h1, h2, .role { color: #1b2a49; }
h1 { font-size: 23pt; line-height: 1.05; text-align: center; text-transform: uppercase; }
.role { font-size: 15pt; font-weight: 700; line-height: 1.15; text-align: center; }
.contact { margin-top: 2pt; font-size: 10.4pt; text-align: center; }
a { color: inherit; }
h2 { display: flex; align-items: center; gap: 8pt; margin: 5pt 0 2pt; font-size: 10.6pt; text-transform: uppercase; }
h2::after { content: ""; flex: 1; border-top: 0.75pt solid #555; }
.entry { margin-bottom: 3pt; break-inside: avoid; }
.line { display: flex; justify-content: space-between; gap: 12pt; }
.line span { color: #4a4a4a; }
ul { list-style: none; }
li { position: relative; padding-left: 11pt; }
li::before { content: "•"; position: absolute; left: 3pt; }
.skill { display: grid; grid-template-columns: 96pt 1fr; }
</style></head><body>
<h1>${resume.name}</h1>
<p class="role">${resume.role}</p>
<p class="contact"><a href="mailto:${email}">${email}</a> | ${contact.join(" | ")} | <a href="${profile.linkedin}">LinkedIn</a> | <a href="${portfolio}">Portfolio</a></p>
${section("Summary", `<p>${safe(resume.summary)}</p>`)}
${section("Work experience", entries(resume.work))}
${section("Skills", resume.skills.map(([area, items]) => `<p class="skill"><b>${safe(area)}</b><span>${safe(items)}</span></p>`).join(""))}
${section("Projects", entries(resume.projects))}
${section("Education", entries(resume.education))}
${section("Certifications", list(resume.certifications))}
</body></html>`;

const work = mkdtempSync(path.join(tmpdir(), "resume-"));
const page = path.join(work, "resume.html");
const pdf = fileURLToPath(new URL("../public/resume.pdf", import.meta.url));
writeFileSync(page, html);
execFileSync(
  edge,
  [
    "--headless=new",
    `--user-data-dir=${path.join(work, "profile")}`,
    "--no-pdf-header-footer",
    `--print-to-pdf=${pdf}`,
    pathToFileURL(page).href,
  ],
  { stdio: "ignore", timeout: 60000 },
);
try {
  rmSync(work, { recursive: true, force: true });
} catch {
  // Edge can hold its profile for a moment; Windows clears the temp folder later.
}
console.log(`Wrote ${pdf}`);
