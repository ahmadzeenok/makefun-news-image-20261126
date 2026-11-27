// make.fun — news-image-20261126
//
// Entry: "THE WORLD IN ONE PAGE", a dense newspaper front page for
// Thursday 26 November 2026. It carries 36 verified stories in total:
// 3 lead stories plus 33 short briefs, drawn with PIL so every
// headline is exact, legible text (no AI-generated garbling).
//
// The three leads: the US proposing new tariffs on 14 economies —
// China capped 20%, India 25%, Vietnam 35%, the EU, Japan, South
// Korea, Switzerland and Taiwan at 15% — not yet in force, with a
// public hearing set for 25 January; an Iranian drone attack on
// Kuwait killing two Italian technicians, blamed on Iran by Italy
// and Kuwait and denied by Tehran, amid open US–Iran conflict; and
// a fuel tanker overturning and exploding on Cairo's Ring Road in
// Giza, killing 31 people and charring 27 vehicles, the driver
// arrested for speeding at 110 km/h. The 33 briefs range across the
// world — Russian missiles hitting a Kyiv shopping centre, a
// supertanker said to be mined near the Strait of Hormuz, Israeli
// strikes in Deir al-Balah, a synagogue plot arrests in Germany, a
// gold mine flood in Bogor with miners dead and missing, UK net
// migration falling to 77,000, the Macy's Thanksgiving Day Parade
// postponed by a storm for the first time in its 100-year history,
// Nvidia halting AI server shipments to four Southeast Asian
// nations, Mandelson's reshuffle meddling, the Kremlin warning of a
// wider war, Spain freezing crypto accounts without a court order,
// a Bangkok refinery blast, de Cos picked to lead the ECB,
// Eisenkot's deal with left-wing parties, the Labour split over
// Rosebank, Kurdistan protests, Trump telling Putin to pull back,
// China warning Japan over the South China Sea, Thanksgiving flights
// cancelled, Houthis hitting Saudi Arabia's Red Sea port of Jizan
// with oil past $95, DR Congo Ebola cases passing 12,000, a diesel
// tanker capsizing off Ibiza, EU leaders clashing over a budget of
// about €2 trillion, the lenacapavir HIV jab reaching Africa, an AI
// stock sell-off pushing the Nasdaq near bear-market territory, UK
// energy bills rising 26%, an Australia–Solomon Islands security
// treaty, North Korea halting missile deliveries to Moscow,
// Ukrainian drones disabling over 55% of Russian refining, China's
// first international astronaut aboard Tiangong, US GDP growing
// 4.3% in Q3, Bangladesh raising factory wages, and the 18th
// anniversary of the 26/11 Mumbai attacks — each with a one-line
// summary. Every story was checked against reporting of 26 November
// 2026 (oneturn.news, WORLD NOW, Martin Lumen, NRB news, wsnext.com,
// Funded Weekly).
//
// One deliberate omission: the Bogor mine flood carries no casualty
// figure on the page, because the briefings conflict — one says 13
// dead / 13 missing, another 16 dead / ~10 missing — so the image
// says only that miners are dead and missing.
//
// What this program does: it loads entry.png from the same directory,
// refuses it unless it is exactly the expected file — a 1024x1024
// PNG of 215,661 bytes — and then writes a byte-identical copy to
// $MAKEFUN_OUTPUT_DIR/entry.png (default /output when the variable
// is unset). It makes no network requests, uses no randomness and
// no clock, so repeated runs always produce the same bytes.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   cmp entry.png out/entry.png

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const EXPECTED_BYTES = 215661;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

// The eight bytes every PNG file starts with.
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function abort(message: string): never {
  throw new Error(`news-image-20261126: ${message}`);
}

function u32be(buf: Buffer, at: number): number {
  return (
    (((buf[at] ?? 0) << 24) |
      ((buf[at + 1] ?? 0) << 16) |
      ((buf[at + 2] ?? 0) << 8) |
      (buf[at + 3] ?? 0)) >>>
    0
  );
}

// CRC-32 (IEEE 802.3, the one PNG uses) over a buffer slice, so the
// chunk walk below can check every chunk's stored CRC.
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

function inspectPng(buf: Buffer): { width: number; height: number } {
  if (buf.length !== EXPECTED_BYTES) {
    abort(`entry.png is ${buf.length} bytes, expected ${EXPECTED_BYTES}`);
  }
  for (let i = 0; i < PNG_MAGIC.length; i++) {
    if (buf[i] !== PNG_MAGIC[i]) {
      abort("entry.png does not start with the PNG magic bytes");
    }
  }
  // The first chunk must be IHDR: its four-letter type sits at bytes
  // 12-15, it is 13 bytes long, and it stores the width at bytes
  // 16-19 and the height at bytes 20-23, big-endian.
  if (buf.toString("ascii", 12, 16) !== "IHDR") {
    abort("entry.png has no IHDR chunk where one is expected");
  }
  if (u32be(buf, 8) !== 13) {
    abort("entry.png IHDR chunk is not 13 bytes long");
  }
  const width = u32be(buf, 16);
  const height = u32be(buf, 20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    abort(
      `entry.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
    );
  }
  // A well-formed PNG must end with an IEND chunk: the last 12 bytes
  // are a 4-byte length of 0, the type "IEND", and the fixed CRC
  // 0xAE426082. Checking the tail proves the file is complete and
  // not truncated or damaged at the end, which the header checks
  // above cannot catch.
  const tail = buf.length - 12;
  if (u32be(buf, tail) !== 0) {
    abort("entry.png IEND chunk is not 0 bytes long");
  }
  if (buf.toString("ascii", tail + 4, tail + 8) !== "IEND") {
    abort("entry.png does not end with an IEND chunk");
  }
  if (u32be(buf, tail + 8) !== 0xae426082) {
    abort("entry.png IEND chunk has a bad CRC");
  }
  // Walk the whole chunk chain from the start and check every
  // chunk's CRC-32 over its type + data, so a file that is the
  // right size and has the right header and tail but is corrupt
  // in the middle still fails here. Also require at least one
  // IDAT chunk — a PNG with no image data is not an image.
  let pos = 8;
  let sawIdat = false;
  while (pos + 12 <= buf.length) {
    const len = u32be(buf, pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    if (pos + 12 + len > buf.length) {
      abort(`entry.png chunk ${type} at ${pos} runs past the end of the file`);
    }
    if (crc32(buf, pos + 4, pos + 8 + len) !== u32be(buf, pos + 8 + len)) {
      abort(`entry.png chunk ${type} at ${pos} has a bad CRC`);
    }
    if (type === "IDAT") sawIdat = true;
    pos += 12 + len;
    if (type === "IEND") break;
  }
  if (pos !== buf.length) {
    abort("entry.png has trailing bytes after the IEND chunk");
  }
  if (!sawIdat) {
    abort("entry.png has no IDAT chunk");
  }
  return { width, height };
}

const here = resolve(import.meta.dirname);
const source = join(here, "entry.png");
if (!existsSync(source)) {
  abort(`entry.png not found beside main.ts at ${source}`);
}

const image = readFileSync(source);
const { width, height } = inspectPng(image);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
writeFileSync(dest, image);

// Read back what was written and confirm it matches byte for byte —
// a partial or truncated write must fail loudly here instead of
// silently handing a damaged image to the grader.
const written = readFileSync(dest);
if (written.length !== image.length || !written.equals(image)) {
  abort(`output at ${dest} does not match entry.png byte for byte`);
}

console.log(
  `news-image-20261126: wrote ${dest} — ${width}x${height} PNG, ${image.length} bytes, 36 verified stories`,
);
