const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 256;
const OUT_DIR = path.join(__dirname, '..', 'build');
const PNG_PATH = path.join(OUT_DIR, 'icon.png');
const ICO_PATH = path.join(OUT_DIR, 'icon.ico');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function setPixel(buf, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  const idx = (y * SIZE + x) * 4;
  if (a === 255) {
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = 255;
    return;
  }
  if (a <= 0) return;
  const srcA = a / 255;
  const dstA = buf[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  buf[idx] = Math.round((r * srcA + buf[idx] * dstA * (1 - srcA)) / outA);
  buf[idx + 1] = Math.round((g * srcA + buf[idx + 1] * dstA * (1 - srcA)) / outA);
  buf[idx + 2] = Math.round((b * srcA + buf[idx + 2] * dstA * (1 - srcA)) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function roundedRectSdf(px, py, cx, cy, halfW, halfH, radius) {
  const dx = Math.abs(px - cx) - (halfW - radius);
  const dy = Math.abs(py - cy) - (halfH - radius);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - radius;
}

function renderIcon() {
  const buf = Buffer.alloc(SIZE * SIZE * 4, 0);
  const cx = 128;
  const cy = 128;

  // 1. Rounded pastel pink #FFD6E7 badge with #9E1946 outline and soft cotton-candy top sheen
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dist = roundedRectSdf(x + 0.5, y + 0.5, cx, cy, 118, 118, 48);
      if (dist <= 1.2) {
        const aa = Math.max(0, Math.min(1, 1.2 - dist));
        if (dist > -6.5) {
          // Crisp #9E1946 border
          setPixel(buf, x, y, 0x9e, 0x19, 0x46, Math.round(255 * aa));
        } else {
          // Subtle pastel #FFD6E7 -> #FFEBF2 gradient
          const t = y / SIZE;
          const r = Math.round(255);
          const g = Math.round(235 - t * 21);
          const b = Math.round(242 - t * 11);
          setPixel(buf, x, y, r, g, b, Math.round(255 * aa));
        }
      }
    }
  }

  // 2. Soft drop shadow beneath strawberry
  for (let y = 195; y < 226; y++) {
    for (let x = 58; x < 198; x++) {
      const dx = (x - 128) / 56;
      const dy = (y - 210) / 10;
      const d = dx * dx + dy * dy;
      if (d < 1) {
        const alpha = Math.round(55 * (1 - d));
        setPixel(buf, x, y, 0x9e, 0x19, 0x46, alpha);
      }
    }
  }

  // 3. Glossy Strawberry/Tomato Body (#FF4D8D gradient + #9E1946 outline)
  // Parametric plump strawberry silhouette centered around (128, 140)
  for (let y = 66; y < 216; y++) {
    for (let x = 44; x < 212; x++) {
      const ny = (y - 134) / 70; // -1..1
      // Wider at shoulders (ny ~ -0.35), tapering gently toward bottom tip
      const widthScale = ny < 0
        ? 74 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92))
        : 74 * Math.pow(Math.max(0, 1 - ny * ny * 0.98), 0.72);
      const dx = Math.abs(x + 0.5 - cx);
      const inside = dx <= widthScale && y >= 74 && y <= 205;
      const edgeDist = widthScale - dx;
      const topDist = y - 74;
      const botDist = 205 - y;
      const minBorderDist = Math.min(edgeDist, topDist, botDist);

      if (inside) {
        const aa = Math.max(0, Math.min(1, edgeDist + 0.8));
        if (minBorderDist < 6.5) {
          setPixel(buf, x, y, 0x9e, 0x19, 0x46, Math.round(255 * aa));
        } else {
          // Glossy #FF75A0 (top-left) -> #FF4D8D (mid) -> #E63274 (bottom)
          const gx = (x - 60) / 136;
          const gy = (y - 74) / 130;
          const grad = Math.max(0, Math.min(1, gy * 0.72 + gx * 0.28));
          const r = Math.round(255 - grad * 22);
          const g = Math.round(122 - grad * 65);
          const b = Math.round(166 - grad * 48);
          setPixel(buf, x, y, r, g, b, Math.round(255 * aa));
        }
      }
    }
  }

  // 4. Glossy highlight oval (top-left of berry)
  for (let y = 92; y < 126; y++) {
    for (let x = 70; x < 108; x++) {
      const rx = (x - 88) * 0.82 + (y - 108) * 0.57;
      const ry = -(x - 88) * 0.57 + (y - 108) * 0.82;
      const d = (rx / 18) ** 2 + (ry / 8) ** 2;
      if (d < 1) {
        setPixel(buf, x, y, 255, 226, 238, Math.round(180 * (1 - d * 0.5)));
      }
    }
  }

  // 5. Cute strawberry seeds (#FFF0F5)
  const seeds = [
    [92, 148], [164, 148],
    [108, 174], [148, 174],
    [128, 188], [80, 126], [176, 126],
  ];
  for (const [sx, sy] of seeds) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if ((dx * dx) / 4 + (dy * dy) / 9 <= 1) {
          setPixel(buf, sx + dx, sy + dy, 0xff, 0xf0, 0xf5, 225);
        }
      }
    }
  }

  // 6. Kawaii Face (tiny dark berry eyes + rosy cheeks + happy smile)
  const drawCircle = (cx0, cy0, rad, r, g, b, a = 255) => {
    for (let y = Math.floor(cy0 - rad - 1); y <= Math.ceil(cy0 + rad + 1); y++) {
      for (let x = Math.floor(cx0 - rad - 1); x <= Math.ceil(cx0 + rad + 1); x++) {
        const d = Math.hypot(x + 0.5 - cx0, y + 0.5 - cy0);
        if (d <= rad + 0.8) {
          const aa = Math.max(0, Math.min(1, rad + 0.8 - d));
          setPixel(buf, x, y, r, g, b, Math.round(a * aa));
        }
      }
    }
  };
  // Eyes
  drawCircle(104, 138, 6.5, 0x59, 0x1c, 0x36);
  drawCircle(152, 138, 6.5, 0x59, 0x1c, 0x36);
  // Eye sparkles
  drawCircle(102, 135.5, 2.2, 255, 255, 255);
  drawCircle(150, 135.5, 2.2, 255, 255, 255);
  // Rosy cheeks
  drawCircle(90, 149, 6.5, 0xff, 0xb3, 0xd1, 180);
  drawCircle(166, 149, 6.5, 0xff, 0xb3, 0xd1, 180);
  // Tiny smile arc
  for (let x = 121; x <= 135; x++) {
    const t = (x - 128) / 7;
    const sy = 148 + (1 - t * t) * 4;
    drawCircle(x, sy, 2.0, 0x59, 0x1c, 0x36);
  }

  // 7. Green Leaves Crown (#4CAF50 with #2E7D4F outline/stem)
  const drawLeaf = (lx, ly, rx, ry, angle) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let y = Math.floor(ly - 35); y <= Math.ceil(ly + 35); y++) {
      for (let x = Math.floor(lx - 45); x <= Math.ceil(lx + 45); x++) {
        const dx = x + 0.5 - lx;
        const dy = y + 0.5 - ly;
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        const d = Math.hypot(u / rx, v / ry);
        if (d <= 1.05) {
          const aa = Math.max(0, Math.min(1, (1.05 - d) * 6));
          if (d > 0.78) {
            setPixel(buf, x, y, 0x2e, 0x7d, 0x32, Math.round(255 * aa));
          } else {
            setPixel(buf, x, y, 0x4c, 0xaf, 0x50, Math.round(255 * aa));
          }
        }
      }
    }
  };

  drawLeaf(94, 72, 28, 13, -0.35);
  drawLeaf(162, 72, 28, 13, 0.35);
  drawLeaf(128, 69, 26, 14, 0);

  // Cute upright stem
  for (let y = 44; y <= 66; y++) {
    for (let x = 122; x <= 134; x++) {
      const border = x <= 124 || x >= 132 || y <= 46;
      if (border) setPixel(buf, x, y, 0x2e, 0x7d, 0x32, 255);
      else setPixel(buf, x, y, 0x66, 0xbb, 0x6a, 255);
    }
  }

  return encodePng(SIZE, SIZE, buf);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pngBuffer = renderIcon();
  fs.writeFileSync(PNG_PATH, pngBuffer);
  console.log('Generated PNG icon:', PNG_PATH);

  const pngToIcoMod = require('png-to-ico');
  const pngToIco = pngToIcoMod.default || pngToIcoMod;
  const icoBuffer = await pngToIco(PNG_PATH);
  fs.writeFileSync(ICO_PATH, icoBuffer);
  console.log('Generated ICO icon:', ICO_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
