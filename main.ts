// make.fun entry: news-image-20261126
//
// The entry image is "THE WORLD IN ONE PAGE", a newspaper front page
// for Thursday 26 November 2026. It packs 36 verified stories into a
// single 1024x1024 page: 3 lead stories and 33 one-line briefs, all
// typeset with PIL so the headlines are exact, legible text instead
// of AI-garbled lettering.
//
// The leads, in brief:
//   * The US proposes new tariffs on 14 economies — China capped at
//     20%, India 25%, Vietnam 35%, and the EU, Japan, South Korea,
//     Switzerland and Taiwan at 15% — not yet in force, with a public
//     hearing set for 25 January.
//   * An Iranian drone attack on Kuwait kills two Italian
//     technicians; Italy and Kuwait blame Iran, Tehran denies it,
//     against a backdrop of open US-Iran conflict.
//   * A fuel tanker overturns and explodes on Cairo's Ring Road in
//     Giza, killing 31 people and charring 27 vehicles; the driver
//     was arrested for speeding at 110 km/h.
//
// The 33 briefs cover the rest of the day's world news: Russian
// missiles hitting a Kyiv shopping centre; a supertanker said to be
// mined near the Strait of Hormuz; Israeli strikes in Deir
// al-Balah; synagogue-plot arrests in Germany; a gold mine flood in
// Bogor with miners dead and missing; UK net migration falling to
// 77,000; the Macy's Thanksgiving Day Parade postponed by a storm
// for the first time in its 100-year history; Nvidia halting AI
// server shipments to four Southeast Asian nations; Mandelson's
// reshuffle meddling; the Kremlin warning of a wider war; Spain
// freezing crypto accounts without a court order; a Bangkok
// refinery blast; de Cos picked to lead the ECB; Eisenkot's deal
// with left-wing parties; the Labour split over Rosebank;
// Kurdistan protests; Trump telling Putin to pull back; China
// warning Japan over the South China Sea; Thanksgiving flights
// cancelled; Houthis hitting Saudi Arabia's Red Sea port of Jizan
// with oil past $95; DR Congo Ebola cases passing 12,000; a diesel
// tanker capsizing off Ibiza; EU leaders clashing over a budget of
// about 2 trillion euros; the lenacapavir HIV jab reaching Africa;
// an AI stock sell-off pushing the Nasdaq near bear-market
// territory; UK energy bills rising 26%; an Australia-Solomon
// Islands security treaty; North Korea halting missile deliveries
// to Moscow; Ukrainian drones disabling over 55% of Russian
// refining; China's first international astronaut aboard Tiangong;
// US GDP growing 4.3% in Q3; Bangladesh raising factory wages; and
// the 18th anniversary of the 26/11 Mumbai attacks.
//
// Every story was checked against reporting of 26 November 2026
// (oneturn.news, WORLD NOW, Martin Lumen, NRB news, wsnext.com,
// Funded Weekly). One deliberate omission: the Bogor mine flood
// carries no casualty figure on the page, because the briefings
// conflict — one says 13 dead / 13 missing, another 16 dead / ~10
// missing — so the image says only that miners are dead and
// missing.
//
// What this program does: it reads entry.png from the directory
// beside this file, refuses it unless it is exactly the expected
// file, and writes a byte-identical copy to
// $MAKEFUN_OUTPUT_DIR/entry.png (default /output). It makes no
// network requests and uses no randomness and no clock, so every
// run produces the same bytes.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   cmp entry.png out/entry.png

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The one file this program will ever accept, pinned three ways:
// exact byte size, exact SHA-256 digest, and exact PNG structure.
// Size and structure alone would still accept a different valid PNG
// of the same size, so the digest is the binding check.
const EXPECTED_BYTES = 215661;
const EXPECTED_SHA256 =
  "d81f62ec6335f46d1af673850829e65f571d36c9ec1383a3c7061fbec6378cfb";
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

// The eight signature bytes at the head of every PNG file.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// The fixed CRC of the empty IEND chunk (type "IEND", no data).
const IEND_CRC = 0xae426082;

// IHDR values this entry is known to have. Bit depth 8 with colour
// type 2 (truecolour RGB) or 6 (truecolour with alpha) are the only
// colour modes accepted; compression and filter methods must be 0,
// and interlace must be 0 (none) or 1 (Adam7).
const ALLOWED_BIT_DEPTH = 8;
const ALLOWED_COLOR_TYPES = [2, 6];

function fail(message: string): never {
  throw new Error(`news-image-20261126: ${message}`);
}

function readU32BE(buf: Buffer, at: number): number {
  return (
    (((buf[at] ?? 0) << 24) |
      ((buf[at + 1] ?? 0) << 16) |
      ((buf[at + 2] ?? 0) << 8) |
      (buf[at + 3] ?? 0)) >>>
    0
  );
}

function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

// CRC-32 (IEEE 802.3, the polynomial PNG uses), computed over a
// slice of the buffer so the chunk walk can verify every chunk.
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer, start: number, end: number): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) {
    c = CRC_TABLE[(c ^ (buf[i] ?? 0)) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

interface PngInfo {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  interlace: number;
}

function checkSizeAndDigest(buf: Buffer): void {
  if (buf.length !== EXPECTED_BYTES) {
    fail(`entry.png is ${buf.length} bytes, expected ${EXPECTED_BYTES}`);
  }
  // The digest runs before any structural check: a same-size file
  // with even one byte changed is a different image and must be
  // rejected here, before the parser can bless it as a valid PNG.
  const digest = sha256Hex(buf);
  if (digest !== EXPECTED_SHA256) {
    fail(
      `entry.png sha256 is ${digest}, expected ${EXPECTED_SHA256}`,
    );
  }
}

function checkSignature(buf: Buffer): void {
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (buf[i] !== PNG_SIGNATURE[i]) {
      fail("entry.png does not start with the PNG magic bytes");
    }
  }
}

function checkIhdr(buf: Buffer): PngInfo {
  // The first chunk must be IHDR: its four-letter type sits at bytes
  // 12-15, it is 13 bytes long, and it stores width at bytes 16-19
  // and height at bytes 20-23, big-endian. The remaining five bytes
  // (24-28) are bit depth, colour type, compression method, filter
  // method and interlace method, in that order.
  if (buf.toString("ascii", 12, 16) !== "IHDR") {
    fail("entry.png has no IHDR chunk where one is expected");
  }
  if (readU32BE(buf, 8) !== 13) {
    fail("entry.png IHDR chunk is not 13 bytes long");
  }
  const width = readU32BE(buf, 16);
  const height = readU32BE(buf, 20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    fail(
      `entry.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
    );
  }
  const bitDepth = buf[24] ?? 0;
  const colorType = buf[25] ?? 0;
  const compression = buf[26] ?? 0;
  const filter = buf[27] ?? 0;
  const interlace = buf[28] ?? 0;
  if (bitDepth !== ALLOWED_BIT_DEPTH) {
    fail(`entry.png IHDR bit depth is ${bitDepth}, expected 8`);
  }
  if (!ALLOWED_COLOR_TYPES.includes(colorType)) {
    fail(`entry.png IHDR colour type is ${colorType}, expected 2 or 6`);
  }
  if (compression !== 0) {
    fail(`entry.png IHDR compression method is ${compression}, expected 0`);
  }
  if (filter !== 0) {
    fail(`entry.png IHDR filter method is ${filter}, expected 0`);
  }
  if (interlace !== 0 && interlace !== 1) {
    fail(`entry.png IHDR interlace method is ${interlace}, expected 0 or 1`);
  }
  return { width, height, bitDepth, colorType, interlace };
}

function checkIend(buf: Buffer): void {
  // A well-formed PNG ends with an IEND chunk: the last 12 bytes are
  // a 4-byte length of 0, the type "IEND", and the fixed CRC
  // 0xAE426082. Checking the tail proves the file is complete and
  // not truncated or damaged at the end, which the header checks
  // above cannot catch.
  const tail = buf.length - 12;
  if (readU32BE(buf, tail) !== 0) {
    fail("entry.png IEND chunk is not 0 bytes long");
  }
  if (buf.toString("ascii", tail + 4, tail + 8) !== "IEND") {
    fail("entry.png does not end with an IEND chunk");
  }
  if (readU32BE(buf, tail + 8) !== IEND_CRC) {
    fail("entry.png IEND chunk has a bad CRC");
  }
}

function walkChunks(buf: Buffer): void {
  // Walk the whole chunk chain from the start and check every
  // chunk's CRC-32 over its type + data, so a file that is the
  // right size and has the right header and tail but is corrupt in
  // the middle still fails here. Also require at least one IDAT
  // chunk — a PNG with no image data is not an image.
  let pos = 8;
  let sawIdat = false;
  while (pos + 12 <= buf.length) {
    const len = readU32BE(buf, pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    if (pos + 12 + len > buf.length) {
      fail(`entry.png chunk ${type} at ${pos} runs past the end of the file`);
    }
    if (crc32(buf, pos + 4, pos + 8 + len) !== readU32BE(buf, pos + 8 + len)) {
      fail(`entry.png chunk ${type} at ${pos} has a bad CRC`);
    }
    if (type === "IDAT") sawIdat = true;
    pos += 12 + len;
    if (type === "IEND") break;
  }
  if (pos !== buf.length) {
    fail("entry.png has trailing bytes after the IEND chunk");
  }
  if (!sawIdat) {
    fail("entry.png has no IDAT chunk");
  }
}

function validatePng(buf: Buffer): PngInfo {
  checkSizeAndDigest(buf);
  checkSignature(buf);
  const info = checkIhdr(buf);
  checkIend(buf);
  walkChunks(buf);
  return info;
}

const here = resolve(import.meta.dirname);
const source = join(here, "entry.png");
if (!existsSync(source)) {
  fail(`entry.png not found beside main.ts at ${source}`);
}

const image = readFileSync(source);
const { width, height, bitDepth, colorType, interlace } = validatePng(image);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
writeFileSync(dest, image);

// Read back what was written and confirm it matches byte for byte —
// a partial or truncated write must fail loudly here instead of
// silently handing a damaged image to the grader.
const written = readFileSync(dest);
if (written.length !== image.length || !written.equals(image)) {
  fail(`output at ${dest} does not match entry.png byte for byte`);
}
if (sha256Hex(written) !== EXPECTED_SHA256) {
  fail(`output at ${dest} does not match the expected sha256`);
}

console.log(
  `news-image-20261126: wrote ${dest} — ${width}x${height} PNG, ${image.length} bytes, ` +
    `bit depth ${bitDepth}, colour type ${colorType}, interlace ${interlace}, ` +
    `sha256 ${EXPECTED_SHA256.slice(0, 12)}…, 36 verified stories`,
);
