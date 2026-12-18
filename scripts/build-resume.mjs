// Build an ATS-safe PDF résumé from docs/resume.md.
//
// ATS-safety choices (applicant-tracking parsers): single column, real selectable
// text (Chrome print-to-PDF, never rasterized), standard sans font, standard
// section headings, no tables-for-layout, no header/footer, generous margins.
//
// Usage: pnpm resume:pdf   →   public/josh-mabry-resume.pdf
import { existsSync } from "node:fs";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Optional CLI args: [srcMarkdown] [outPdf], relative to repo root.
const SRC = resolve(root, process.argv[2] || "docs/resume.md");
const OUT = resolve(root, process.argv[3] || "public/josh-mabry-resume.pdf");

// First installed Chrome/Chromium; override with CHROME_PATH.
const CHROME =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium-browser", "/usr/bin/chromium"].find(
    (p) => existsSync(p),
  );

const md = await readFile(SRC, "utf8");
const body = marked.parse(md, { mangle: false, headerIds: false });

// Plain, parseable HTML. System sans stack (Arial/Helvetica-class), single column.
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
  @page { size: Letter; margin: 0.6in 0.7in; }
  * { box-sizing: border-box; }
  body { font-family: Arial, "Helvetica Neue", Helvetica, "Liberation Sans", sans-serif;
         font-size: 10.5pt; line-height: 1.4; color: #111; margin: 0; }
  h1 { font-size: 20pt; margin: 0 0 2pt; letter-spacing: -0.2pt; }
  h1 + p { font-size: 11pt; font-weight: 700; margin: 0 0 2pt; }       /* tagline */
  h1 + p + p { color: #333; margin: 0 0 10pt; }                        /* contact line */
  h2 { font-size: 11.5pt; text-transform: uppercase; letter-spacing: 0.6pt;
       border-bottom: 1px solid #bbb; padding-bottom: 2pt; margin: 14pt 0 6pt; }
  h3 { font-size: 11pt; margin: 9pt 0 0; }
  h3 + p { color: #444; font-style: italic; margin: 1pt 0 4pt; }       /* role meta line */
  ul { margin: 4pt 0 0; padding-left: 16pt; }
  li { margin: 0 0 3pt; }
  p { margin: 4pt 0; }
  a { color: #111; text-decoration: none; }
  h3, li { break-inside: avoid; }
</style></head><body>${body}</body></html>`;

if (!CHROME) {
  console.error("No Chrome/Chromium found. Set CHROME_PATH to a browser binary.");
  process.exit(1);
}

await mkdir(dirname(OUT), { recursive: true });
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: OUT,
    format: "Letter",
    printBackground: false,
    displayHeaderFooter: false,
    margin: { top: "0.6in", bottom: "0.6in", left: "0.7in", right: "0.7in" },
  });
  console.log(`Wrote ${OUT}`);
} finally {
  await browser.close();
}
