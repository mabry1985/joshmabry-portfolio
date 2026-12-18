// Subset the Geist variable fonts from the `geist` package into public/fonts/,
// where src/fonts.css and the preload in index.html expect them. Run after
// bumping `geist`: pnpm fonts:sync.
//
// The subset is the Latin range (the same one Google Fonts ships as "latin",
// plus ⌘ for the palette hint). It keeps the weight axis, so one file still
// covers every weight, at about half the size: the preload competes with the
// app bundle on a slow connection, so the bytes matter. Any character outside
// the range falls back to the next face in --pl-font-sans / --pl-font-mono.
// LATIN is also the unicode-range in src/fonts.css; test/fonts.test.mjs keeps
// the two in step.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2190-2199, U+2212, U+2215, U+2318, U+FEFF, U+FFFD";

const FONTS = [
  ["node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2", "public/fonts/Geist-Variable.woff2"],
  ["node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2", "public/fonts/GeistMono-Variable.woff2"],
];

function charsIn(range) {
  let text = "";
  for (const part of range.split(",").map((p) => p.trim())) {
    const [a, b] = part.slice(2).split("-").map((h) => parseInt(h, 16));
    for (let c = a; c <= (b ?? a); c++) text += String.fromCodePoint(c);
  }
  return text;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir(resolve(root, "public/fonts"), { recursive: true });
  const text = charsIn(LATIN);
  for (const [from, to] of FONTS) {
    const src = await readFile(resolve(root, from));
    const out = await subsetFont(src, text, { targetFormat: "woff2" });
    await writeFile(resolve(root, to), out);
    console.log(`✓ ${to} (${src.length} → ${out.length} bytes)`);
  }
  await copyFile(resolve(root, "node_modules/geist/LICENSE.txt"), resolve(root, "public/fonts/OFL.txt"));
  console.log("✓ public/fonts/OFL.txt");
}
