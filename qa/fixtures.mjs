/** Generates the test files (images, audio, oversize file, malicious files) into .fixtures/. */
import { mkdirSync, writeFileSync, existsSync, openSync, ftruncateSync, closeSync } from "node:fs";
import { createRequire } from "node:module";
import zlib from "node:zlib";
import { FIXTURES, fixture } from "./lib.mjs";

mkdirSync(FIXTURES, { recursive: true });

// small PNG
function png(w, h, [r, g, b]) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [r, g, b]).flat())]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
writeFileSync(fixture("red.png"), png(60, 40, [200, 60, 60]));

// phone-style JPEG with GPS EXIF data (uses the server's image library)
const sharp = createRequire(new URL("../server/package.json", import.meta.url))("sharp");
await sharp({ create: { width: 2400, height: 1600, channels: 3, background: "#b48c64" } })
  .jpeg()
  .withExif({ IFD0: { Make: "TestPhone" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "9/1 2/1 0/1", GPSLongitudeRef: "E", GPSLongitude: "38/1 44/1 0/1" } })
  .toFile(fixture("phone.jpg"));

// 3-second 440 Hz WAV
const rate = 8000, n = rate * 3, wav = Buffer.alloc(44 + n * 2);
wav.write("RIFF", 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 440 * i) / rate)), 44 + i * 2);
writeFileSync(fixture("tone.wav"), wav);

// malicious / oversize files for the security suite
writeFileSync(fixture("evil.svg"), '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
writeFileSync(fixture("evil.png"), "<html><script>alert(document.cookie)</script></html>");
if (!existsSync(fixture("big.jpg"))) { const fd = openSync(fixture("big.jpg"), "w"); ftruncateSync(fd, 101 * 1024 * 1024); closeSync(fd); }

console.log("fixtures ready in", FIXTURES);
