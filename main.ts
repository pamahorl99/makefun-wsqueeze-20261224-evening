// wsqueeze — fastest whitespace normalizer.
// One in-place pass over the raw bytes: a blank is 0x20/0x09 only, a line
// ends at 0x0A only; every other byte (UTF-8 multibyte, BOM, VT/FF, NBSP…)
// is ordinary text and passes through untouched.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;
let w = 0;
// state: 0 = at line start (no content yet), 1 = in content, 2 = blank run
// seen after content (one space owed if a non-blank, non-LF byte follows)
let state = 0;
let r = 0;
const n1 = n - 1;
// Fast path: two ordinary bytes in a row while in content (the common case
// inside a word) copy with almost no branching. Bytes > 32 are never blank
// or LF; rarer ordinary bytes <= 32 (VT, FF, …) take the slow path.
while (r < n1) {
  const b = buf[r];
  if (state === 1 && b > 32 && buf[r + 1] > 32) {
    buf[w++] = b;
    buf[w++] = buf[r + 1];
    r += 2;
    continue;
  }
  r++;
  if (b === 32 || b === 9) {
    if (state === 1) state = 2;
  } else if (b === 10) {
    state = 0;
    buf[w++] = 10;
  } else {
    if (state === 2) buf[w++] = 32;
    state = 1;
    buf[w++] = b;
  }
}
if (r < n) {
  const b = buf[r];
  if (b === 10) buf[w++] = 10;
  else if (b !== 32 && b !== 9) {
    if (state === 2) buf[w++] = 32;
    buf[w++] = b;
  }
}
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(outDir + "/" + outName, buf.subarray(0, w));
