// Makes the web copies of the spot photos.
//
//   node tools/make-spot-photos.mjs
//
// For each photo listed in images/CREDITS.md with its permission filled
// in, it reads the original from images/spots/ and writes two WebP
// copies to images/spots/web/: <name>-1600.webp and <name>-800.webp.
// Photos with no recorded permission are skipped. The copies keep no
// camera details or GPS position from the original.
//
// Needs the "sharp" image library: npm install --save-dev sharp

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CREDITS = join(root, "images", "CREDITS.md");
const ORIGINALS = join(root, "images", "spots");
const OUTPUT = join(ORIGINALS, "web");
const SIZES = [1600, 800];
const QUALITY = 78;

let sharp;
try {
  ({ default: sharp } = await import("sharp"));
} catch {
  console.error('The "sharp" image library is missing. Install it with: npm install --save-dev sharp');
  process.exit(1);
}

// The rows of the "Photos" table, as objects keyed by column name.
function readCredits() {
  const lines = readFileSync(CREDITS, "utf8").split(/\r?\n/).filter((line) => line.trim().startsWith("|"));
  const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
  const [header, , ...rows] = lines;
  if (!header) return [];
  const columns = cells(header);
  return rows.map((row) => Object.fromEntries(cells(row).map((cell, index) => [columns[index], cell])));
}

const slug = (file) => basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const rows = readCredits().filter((row) => row["Original file"]);
if (!rows.length) {
  console.log("No photos are listed in images/CREDITS.md yet. Add a row for each photo first.");
  process.exit(0);
}

mkdirSync(OUTPUT, { recursive: true });
const entries = [];
let problems = 0;

for (const row of rows) {
  const file = row["Original file"].replace(/`/g, "");
  const allowed = row["Allowed by"] && row["Date allowed"] && !/withdrawn/i.test(row["Date allowed"]);
  if (!allowed) {
    console.warn(`Skipped ${file}: "Allowed by" and "Date allowed" must be filled in before it can be used.`);
    problems += 1;
    continue;
  }
  if (!row["Credit shown"]) {
    console.warn(`Skipped ${file}: "Credit shown" is empty.`);
    problems += 1;
    continue;
  }
  const source = join(ORIGINALS, file);
  if (!existsSync(source)) {
    console.warn(`Skipped ${file}: it is not in images/spots/.`);
    problems += 1;
    continue;
  }

  const name = slug(file);
  // .rotate() turns the photo the way the camera held it; the copies are
  // written without the original's metadata.
  const { width } = await sharp(source).rotate().metadata();
  if (width < 1600) console.warn(`${file} is only ${width} px wide; the large copy stays at that size. A bigger original would look sharper.`);
  for (const size of SIZES) {
    await sharp(source)
      .rotate()
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(join(OUTPUT, `${name}-${size}.webp`));
  }
  console.log(`Made images/spots/web/${name}-1600.webp and ${name}-800.webp (${row.Spot}).`);
  entries.push({
    src: `images/spots/web/${name}-1600.webp`,
    small: `images/spots/web/${name}-800.webp`,
    alt: "Describe the photo here",
    credit: row["Credit shown"]
  });
}

if (entries.length) {
  console.log("\nPaste these into the spot's \"photos\" list in data/spots.json, then write each alt text:\n");
  console.log(entries.map((entry) => JSON.stringify(entry)).join(",\n"));
}
if (problems) process.exitCode = 1;
