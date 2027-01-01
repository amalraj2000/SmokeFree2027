// Regenerates the app icons (a leaf inside a ring). Run: node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const BG = [6, 20, 15];
const RING = [52, 211, 153];
const LEAF = [236, 253, 245];

// Colour at a point, with coordinates running from -0.5 to 0.5.
function colorAt(x, y, scale) {
  x /= scale;
  y /= scale;
  const r = Math.hypot(x, y);
  if (r > 0.31 && r < 0.38) return RING;
  // Leaf: overlap of two circles, tilted 45 degrees.
  const u = (x - y) / Math.SQRT2;
  const v = (x + y) / Math.SQRT2;
  const inLeaf = Math.hypot(u, v - 0.14) < 0.23 && Math.hypot(u, v + 0.14) < 0.23;
  if (inLeaf) return Math.abs(v) < 0.009 && u < 0.11 ? BG : LEAF;
  if (u <= -0.17 && u > -0.24 && Math.abs(v) < 0.012) return LEAF;
  return BG;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), out.length - 4);
  return out;
}

function png(size, scale) {
  const rows = Buffer.alloc(size * (size * 3 + 1));
  const N = 3; // 3x3 supersampling for smooth edges
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0];
      for (let i = 0; i < N * N; i++) {
        const c = colorAt((x + ((i % N) + 0.5) / N) / size - 0.5, (y + (Math.floor(i / N) + 0.5) / N) / size - 0.5, scale);
        c.forEach((v, k) => (sum[k] += v));
      }
      sum.forEach((v, k) => (rows[y * (size * 3 + 1) + 1 + x * 3 + k] = Math.round(v / (N * N))));
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB, opaque (iOS dislikes transparency)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const dir = new URL("../public/icons/", import.meta.url);
mkdirSync(dir, { recursive: true });
for (const [name, size, scale] of [
  ["icon-192.png", 192, 1.1],
  ["icon-512.png", 512, 1.1],
  ["maskable-512.png", 512, 0.9], // stays inside Android's safe zone
  ["apple-touch-icon.png", 180, 1.1],
]) {
  writeFileSync(new URL(name, dir), png(size, scale));
}
console.log("Icons written to public/icons");
