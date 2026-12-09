import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const ROOT = process.cwd();
const SOURCE_PATH = path.join(ROOT, 'public', 'icons', 'source-1024.png');
const CLEAN_PATH = path.join(ROOT, 'public', 'icons', 'source-clean-1024.png');
const BG_HEX = '#0A0F1A';
const BG_RGB = { r: 10, g: 15, b: 26 };

if (!fs.existsSync(SOURCE_PATH)) {
  console.error(`LỖI: Không tìm thấy ảnh gốc tại ${SOURCE_PATH}`);
  process.exit(1);
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Xóa con dấu đỏ cũ ở góc dưới phải bằng nội suy song tuyến từ vành nền xung quanh
 * (feather 14px ở mép để hoàn toàn không có đường cắt), sau đó chấm một ấn tròn đỏ
 * chu sa #C0392B (đường kính ~6% cạnh ảnh, viền hơi mờ nhẹ) tại (~80% ngang, ~74% dọc).
 */
async function buildCleanSource1024() {
  const { data: rawData, info } = await sharp(SOURCE_PATH)
    .flatten({ background: BG_HEX })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const work = Buffer.from(rawData);

  // Vùng quét quanh con dấu cũ (~84.8%..89.8% X, ~63.4%..69.9% Y)
  const x0 = Math.round(W * 0.835);
  const x1 = Math.round(W * 0.916);
  const y0 = Math.round(H * 0.620);
  const y1 = Math.round(H * 0.724);
  const featherPx = Math.max(10, Math.round(W * 0.012));

  const getPixel = (x, y) => {
    const cx = Math.max(0, Math.min(W - 1, x));
    const cy = Math.max(0, Math.min(H - 1, y));
    const idx = (cy * W + cx) * 3;
    return [rawData[idx], rawData[idx + 1], rawData[idx + 2]];
  };

  // Chỉ lấy mẫu nền tối/khói lam, lọc bỏ hoàn toàn các pixel chữ vàng thếp hoặc con dấu đỏ
  const isCleanMistPixel = (r, g, b) => {
    const isGoldStroke = r > 70 && g > 50 && r > b * 1.45;
    const isRedStamp = r > 110 && r > g * 1.6 && r > b * 1.6;
    return !isGoldStroke && !isRedStamp;
  };

  const sampleCleanBand = (cx, cy) => {
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let n = 0;
    for (let dy = -12; dy <= 12; dy += 2) {
      for (let dx = -12; dx <= 12; dx += 2) {
        const [pr, pg, pb] = getPixel(cx + dx, cy + dy);
        if (isCleanMistPixel(pr, pg, pb)) {
          sr += pr;
          sg += pg;
          sb += pb;
          n++;
        }
      }
    }
    if (n === 0) return [BG_RGB.r, BG_RGB.g, BG_RGB.b];
    return [sr / n, sg / n, sb / n];
  };

  for (let y = y0; y <= y1; y++) {
    const ty = (y - y0) / (y1 - y0);
    // Chỉ lấy mẫu từ cạnh trên, cạnh phải và vùng khói tối phía trên/dưới bên phải (né nét vàng bên trái/dưới-trái)
    const rightPx = sampleCleanBand(x1 + 14, y);
    const farLeftDark = sampleCleanBand(x0 - 20, Math.min(y, Math.round(H * 0.62)));

    for (let x = x0; x <= x1; x++) {
      const tx = (x - x0) / (x1 - x0);
      const topPx = sampleCleanBand(x, y0 - 14);
      const botRightPx = sampleCleanBand(Math.max(x, Math.round(W * 0.89)), y1 + 14);

      const hR = farLeftDark[0] * (1 - tx) + rightPx[0] * tx;
      const hG = farLeftDark[1] * (1 - tx) + rightPx[1] * tx;
      const hB = farLeftDark[2] * (1 - tx) + rightPx[2] * tx;

      const vR = topPx[0] * (1 - ty) + botRightPx[0] * ty;
      const vG = topPx[1] * (1 - ty) + botRightPx[1] * ty;
      const vB = topPx[2] * (1 - ty) + botRightPx[2] * ty;

      // Nhiễu hạt nhẹ để mặt nền đồng chất với ảnh gốc, tránh vệt mịn nhân tạo
      const grain = (((x * 73856093) ^ (y * 19349663)) & 7) - 3.5;
      const fillR = (hR + vR) * 0.5 + grain * 0.5;
      const fillG = (hG + vG) * 0.5 + grain * 0.6;
      const fillB = (hB + vB) * 0.5 + grain * 0.7;

      const dxEdge = Math.min(x - x0, x1 - x);
      const dyEdge = Math.min(y - y0, y1 - y);
      const alpha = smoothstep(0, featherPx, Math.min(dxEdge, dyEdge));

      const idx = (y * W + x) * 3;
      const origR = work[idx];
      const origG = work[idx + 1];
      const origB = work[idx + 2];
      // Không ghi đè nếu pixel là tia mực vàng ngoài vùng dấu
      const keepGold = origR > 95 && origG > 75 && origR > origB * 1.55;
      const effAlpha = keepGold ? 0 : alpha;

      work[idx] = clampByte(origR * (1 - effAlpha) + fillR * effAlpha);
      work[idx + 1] = clampByte(origG * (1 - effAlpha) + fillG * effAlpha);
      work[idx + 2] = clampByte(origB * (1 - effAlpha) + fillB * effAlpha);
    }
  }

  // Đặt 1 chấm đỏ chu sa #C0392B (đường kính ~6% cạnh ảnh, viền hơi mờ nhẹ) ở góc dưới bên phải chữ 天 (~78.5% ngang, ~75.5% dọc)
  const dotRadius = W * 0.03; // diameter = 6%
  const dotCx = W * 0.785;
  const dotCy = H * 0.755;
  const softStart = dotRadius * 0.82;
  const softEnd = dotRadius * 1.04;
  const dotColor = { r: 192, g: 57, b: 43 }; // #C0392B

  const minDx = Math.max(0, Math.floor(dotCx - softEnd - 2));
  const maxDx = Math.min(W - 1, Math.ceil(dotCx + softEnd + 2));
  const minDy = Math.max(0, Math.floor(dotCy - softEnd - 2));
  const maxDy = Math.min(H - 1, Math.ceil(dotCy + softEnd + 2));

  for (let y = minDy; y <= maxDy; y++) {
    for (let x = minDx; x <= maxDx; x++) {
      const dist = Math.hypot(x - dotCx, y - dotCy);
      if (dist <= softEnd) {
        const a = 1 - smoothstep(softStart, softEnd, dist);
        const idx = (y * W + x) * 3;
        work[idx] = clampByte(work[idx] * (1 - a) + dotColor.r * a);
        work[idx + 1] = clampByte(work[idx + 1] * (1 - a) + dotColor.g * a);
        work[idx + 2] = clampByte(work[idx + 2] * (1 - a) + dotColor.b * a);
      }
    }
  }

  await sharp(work, { raw: { width: W, height: H, channels: 3 } })
    .resize(1024, 1024, { kernel: sharp.kernel.lanczos3 })
    .flatten({ background: BG_HEX })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(CLEAN_PATH);
}

/**
 * Tạo icon-maskable-512.png:
 * - Nền #0A0F1A 512x512 đặc
 * - Ảnh gốc đã xử lý thu nhỏ còn 72% (368x368) đặt ở giữa
 * - Feather mép ngoài về #0A0F1A để không lộ đường cắt vuông, toàn bộ chữ 天, trăng & chấm đỏ nằm trong vùng tròn 80%
 */
async function buildMaskable512() {
  const size = 512;
  const innerSize = Math.round(size * 0.72); // 368px
  const { data: innerRgb } = await sharp(CLEAN_PATH)
    .resize(innerSize, innerSize, { kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const canvas = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    canvas[i * 3] = BG_RGB.r;
    canvas[i * 3 + 1] = BG_RGB.g;
    canvas[i * 3 + 2] = BG_RGB.b;
  }

  const offset = Math.floor((size - innerSize) / 2);
  const halfInner = innerSize / 2;

  for (let y = 0; y < innerSize; y++) {
    for (let x = 0; x < innerSize; x++) {
      // Khoảng cách chuẩn hóa từ tâm theo cả hình vuông & hình tròn để 4 mép feather êm vào #0A0F1A
      const nx = Math.abs(x - halfInner) / halfInner;
      const ny = Math.abs(y - halfInner) / halfInner;
      const radial = Math.hypot(nx, ny);
      const boxMax = Math.max(nx, ny);

      const alphaCircle = 1 - smoothstep(0.76, 1.0, radial);
      const alphaBox = 1 - smoothstep(0.78, 0.99, boxMax);
      const alpha = alphaCircle * alphaBox;

      const srcIdx = (y * innerSize + x) * 3;
      const dstIdx = ((y + offset) * size + (x + offset)) * 3;
      canvas[dstIdx] = clampByte(BG_RGB.r * (1 - alpha) + innerRgb[srcIdx] * alpha);
      canvas[dstIdx + 1] = clampByte(BG_RGB.g * (1 - alpha) + innerRgb[srcIdx + 1] * alpha);
      canvas[dstIdx + 2] = clampByte(BG_RGB.b * (1 - alpha) + innerRgb[srcIdx + 2] * alpha);
    }
  }

  await sharp(canvas, { raw: { width: size, height: size, channels: 3 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, 'public', 'icons', 'icon-maskable-512.png'));
}

/**
 * Đóng gói file .ico chuẩn (chứa 3 kích thước 16x16, 32x32, 48x48, nền đặc 32-bit BGRA DIB).
 * Cắt sát vào chữ 天 + tăng độ tương phản nhẹ để nhìn rõ ở cỡ nhỏ.
 */
async function buildFaviconIco() {
  const sizes = [16, 32, 48];
  const entries = [];

  // Cắt sát vào vùng trung tâm (68% cạnh ảnh, hơi lệch xuống chút để ôm trọn chữ 天 và chấm đỏ)
  const cropSize = Math.round(1024 * 0.68);
  const cropLeft = Math.round((1024 - cropSize) / 2);
  const cropTop = Math.round(1024 * 0.19);

  const croppedBase = await sharp(CLEAN_PATH)
    .extract({ left: cropLeft, top: cropTop, width: cropSize, height: cropSize })
    .linear(1.16, -12)
    .sharpen({ sigma: 0.9 })
    .toBuffer();

  for (const s of sizes) {
    const { data: rgb } = await sharp(croppedBase)
      .resize(s, s, { kernel: sharp.kernel.lanczos3 })
      .flatten({ background: BG_HEX })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // DIB BITMAPINFOHEADER (40 bytes) + bottom-up BGRA pixels + 1-bit AND mask (all 0 = opaque)
    const header = Buffer.alloc(40);
    header.writeUInt32LE(40, 0); // biSize
    header.writeInt32LE(s, 4); // biWidth
    header.writeInt32LE(s * 2, 8); // biHeight (XOR + AND)
    header.writeUInt16LE(1, 12); // biPlanes
    header.writeUInt16LE(32, 14); // biBitCount (BGRA)
    header.writeUInt32LE(0, 16); // BI_RGB
    const xorSize = s * s * 4;
    const andRowBytes = Math.ceil(s / 32) * 4;
    const andSize = andRowBytes * s;
    header.writeUInt32LE(xorSize + andSize, 20);

    const xorBuf = Buffer.alloc(xorSize);
    for (let y = 0; y < s; y++) {
      const srcY = s - 1 - y; // BMP bottom-up
      for (let x = 0; x < s; x++) {
        const srcIdx = (srcY * s + x) * 3;
        const dstIdx = (y * s + x) * 4;
        xorBuf[dstIdx] = rgb[srcIdx + 2]; // B
        xorBuf[dstIdx + 1] = rgb[srcIdx + 1]; // G
        xorBuf[dstIdx + 2] = rgb[srcIdx]; // R
        xorBuf[dstIdx + 3] = 255; // A (đặc hoàn toàn)
      }
    }

    const andBuf = Buffer.alloc(andSize, 0);
    const dib = Buffer.concat([header, xorBuf, andBuf]);
    entries.push({ size: s, dib });
  }

  const icoHeader = Buffer.alloc(6);
  icoHeader.writeUInt16LE(0, 0); // reserved
  icoHeader.writeUInt16LE(1, 2); // type 1 = ICO
  icoHeader.writeUInt16LE(entries.length, 4);

  let offset = 6 + entries.length * 16;
  const dirBuffers = [];
  const dataBuffers = [];

  for (const entry of entries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(entry.size === 256 ? 0 : entry.size, 0);
    dir.writeUInt8(entry.size === 256 ? 0 : entry.size, 1);
    dir.writeUInt8(0, 2); // color count
    dir.writeUInt8(0, 3); // reserved
    dir.writeUInt16LE(1, 4); // planes
    dir.writeUInt16LE(32, 6); // bpp
    dir.writeUInt32LE(entry.dib.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirBuffers.push(dir);
    dataBuffers.push(entry.dib);
    offset += entry.dib.length;
  }

  const icoBuf = Buffer.concat([icoHeader, ...dirBuffers, ...dataBuffers]);
  fs.writeFileSync(path.join(ROOT, 'src', 'app', 'favicon.ico'), icoBuf);
}

/**
 * Tạo ảnh Open Graph 1200x630 từ logo đã làm sạch, nền #0A0F1A, chữ "Thiên Cơ Các" bên dưới.
 */
async function buildOgDefaultImage() {
  const width = 1200;
  const height = 630;
  const logoSize = 320;
  const { data: logoRgb } = await sharp(CLEAN_PATH)
    .resize(logoSize, logoSize, { kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Feather mép logo bằng kênh alpha thật trước khi composite lên nền #0A0F1A có vầng sáng (không tạo viền vuông)
  const featheredLogoRgba = Buffer.alloc(logoSize * logoSize * 4);
  const half = logoSize / 2;
  for (let y = 0; y < logoSize; y++) {
    for (let x = 0; x < logoSize; x++) {
      const nx = Math.abs(x - half) / half;
      const ny = Math.abs(y - half) / half;
      const alpha =
        (1 - smoothstep(0.72, 0.98, Math.hypot(nx, ny))) *
        (1 - smoothstep(0.75, 0.98, Math.max(nx, ny)));
      const srcIdx = (y * logoSize + x) * 3;
      const dstIdx = (y * logoSize + x) * 4;
      featheredLogoRgba[dstIdx] = logoRgb[srcIdx];
      featheredLogoRgba[dstIdx + 1] = logoRgb[srcIdx + 1];
      featheredLogoRgba[dstIdx + 2] = logoRgb[srcIdx + 2];
      featheredLogoRgba[dstIdx + 3] = clampByte(alpha * 255);
    }
  }

  const logoPng = await sharp(featheredLogoRgba, {
    raw: { width: logoSize, height: logoSize, channels: 4 },
  })
    .png()
    .toBuffer();

  const textOverlaySvg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ogGlow" cx="50%" cy="38%" r="48%">
          <stop offset="0%" stop-color="#6FD3C1" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#0A0F1A" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#ogGlow)" />
      <text x="600" y="472" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="#E8EEF2" letter-spacing="4">
        Thiên Cơ Các
      </text>
      <text x="600" y="524" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#6FD3C1" letter-spacing="4">
        TỬ VI · BÁT TỰ · GIEO QUẺ KINH DỊCH
      </text>
    </svg>
  `;

  await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: BG_RGB,
    },
  })
    .composite([
      { input: Buffer.from(textOverlaySvg), top: 0, left: 0 },
      { input: logoPng, top: 68, left: Math.round((width - logoSize) / 2) },
    ])
    .flatten({ background: BG_HEX })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, 'public', 'images', 'og-default.png'));
}

async function main() {
  await buildCleanSource1024();

  const outputs = [
    {
      rel: 'public/icons/icon-192.png',
      run: () =>
        sharp(CLEAN_PATH)
          .resize(192, 192, { kernel: sharp.kernel.lanczos3 })
          .flatten({ background: BG_HEX })
          .removeAlpha()
          .png({ compressionLevel: 9 })
          .toFile(path.join(ROOT, 'public/icons/icon-192.png')),
    },
    {
      rel: 'public/icons/icon-512.png',
      run: () =>
        sharp(CLEAN_PATH)
          .resize(512, 512, { kernel: sharp.kernel.lanczos3 })
          .flatten({ background: BG_HEX })
          .removeAlpha()
          .png({ compressionLevel: 9 })
          .toFile(path.join(ROOT, 'public/icons/icon-512.png')),
    },
    {
      rel: 'public/icons/icon-maskable-512.png',
      run: buildMaskable512,
    },
    {
      rel: 'src/app/apple-icon.png',
      run: () =>
        sharp(CLEAN_PATH)
          .resize(180, 180, { kernel: sharp.kernel.lanczos3 })
          .flatten({ background: BG_HEX })
          .removeAlpha()
          .png({ compressionLevel: 9 })
          .toFile(path.join(ROOT, 'src/app/apple-icon.png')),
    },
    {
      rel: 'src/app/icon.png',
      run: () =>
        sharp(CLEAN_PATH)
          .resize(512, 512, { kernel: sharp.kernel.lanczos3 })
          .flatten({ background: BG_HEX })
          .removeAlpha()
          .png({ compressionLevel: 9 })
          .toFile(path.join(ROOT, 'src/app/icon.png')),
    },
    {
      rel: 'public/images/logo-ngang.webp',
      run: () =>
        sharp(CLEAN_PATH)
          .resize(192, 192, { kernel: sharp.kernel.lanczos3 })
          .flatten({ background: BG_HEX })
          .removeAlpha()
          .webp({ quality: 82 })
          .toFile(path.join(ROOT, 'public/images/logo-ngang.webp')),
    },
    {
      rel: 'public/images/og-default.png',
      run: buildOgDefaultImage,
    },
  ];

  for (const item of outputs) {
    await item.run();
  }
  await buildFaviconIco();

  // Kiểm tra sharp.metadata + không có kênh alpha + dung lượng file
  const verifyPaths = [
    'public/icons/source-clean-1024.png',
    'public/icons/icon-192.png',
    'public/icons/icon-512.png',
    'public/icons/icon-maskable-512.png',
    'src/app/apple-icon.png',
    'src/app/icon.png',
    'public/images/logo-ngang.webp',
    'public/images/og-default.png',
  ];

  for (const rel of verifyPaths) {
    const abs = path.join(ROOT, rel);
    const meta = await sharp(abs).metadata();
    const sizeBytes = fs.statSync(abs).size;
    console.log(
      `${rel}: ${meta.width}x${meta.height}, format=${meta.format}, channels=${meta.channels}, hasAlpha=${meta.hasAlpha}, bytes=${sizeBytes}`
    );
    if (meta.hasAlpha) {
      throw new Error(`${rel} vẫn còn kênh alpha trong suốt!`);
    }
  }

  const logoSize = fs.statSync(path.join(ROOT, 'public/images/logo-ngang.webp')).size;
  if (logoSize >= 30 * 1024) {
    throw new Error(`logo-ngang.webp vượt 30KB (${logoSize} bytes)`);
  }

  const icoStat = fs.statSync(path.join(ROOT, 'src/app/favicon.ico'));
  console.log(`src/app/favicon.ico: multi-size (16, 32, 48), bytes=${icoStat.size}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
