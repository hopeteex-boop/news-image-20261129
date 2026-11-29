// Entry program for the make.fun news-image bounty
// (competition news-image-20261129).
//
// The artwork itself is entry.png, which sits next to this file.
// All this program does is check the image against the competition
// gate limits and copy it, byte for byte, into the output directory.
// The copy is exact and deterministic: run it twice and the output
// is identical both times.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Where the finished image goes. The harness sets this; fall back
// to /output when it is not set.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
// Resolve the image relative to this program's own location, not
// the working directory: the grader runs from / so a bare
// "entry.png" would not be found.
const source = fileURLToPath(new URL("./entry.png", import.meta.url));
const target = join(outDir, "entry.png");

// Competition gate limits for the image.
const MAX_BYTES = 1_048_576; // 1 MiB
const MAX_WIDTH = 1024; // pixels
const MAX_HEIGHT = 1024; // pixels

// PNG files always begin with the same eight bytes.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const data = readFileSync(source);

// --- validation: report every problem on stderr, but keep going ---
// The gate decides whether the image is accepted, so warnings here
// never stop the copy; the program still exits 0 on a good copy.
if (!data.subarray(0, 8).equals(PNG_MAGIC)) {
  console.error(`error: ${source} is not a PNG file (bad signature)`);
} else {
  // The IHDR chunk starts right after the signature. Its data holds
  // width (4 bytes) then height (4 bytes), both big-endian.
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);

  if (data.length > MAX_BYTES) {
    console.error(
      `warning: ${source} is ${data.length} bytes, over the ${MAX_BYTES} byte limit`,
    );
  }
  if (width > MAX_WIDTH) {
    console.error(
      `warning: image width is ${width}px, over the ${MAX_WIDTH}px limit`,
    );
  }
  if (height > MAX_HEIGHT) {
    console.error(
      `warning: image height is ${height}px, over the ${MAX_HEIGHT}px limit`,
    );
  }
}

// --- copy ---
if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
copyFileSync(source, target);
