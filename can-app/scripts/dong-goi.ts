/**
 * Đóng gói Beeftown Cân thành file .exe cho Windows 64-bit:
 *
 *     cd can-app && npm ci && npx bun scripts/dong-goi.ts
 *
 * Ra hai file trong dist/ (~90 MB mỗi file: có sẵn bộ chạy Bun bên trong, máy quán không phải cài gì):
 *   · BeeftownCan.exe       — Beeftown Cân, chương trình đầy đủ của máy quầy (src/main.ts);
 *   · BeeftownDongBoCan.exe — 2.19: Beeftown Đồng bộ cân, chương trình một nút để đưa cho người khác (src/mot-nut.ts),
 *                             mang cùng phiên bản với Beeftown Cân (PHIEN_BAN của main.ts, gắn vào lúc đóng gói).
 * Chạy được trên Linux/Mac — Bun tự tải bản Windows để đóng gói. File .exe không ký số: lần đầu mở, Windows có thể báo
 * "Windows protected your PC" → More info → Run anyway.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

const goc = path.resolve(import.meta.dir, '..');
const dist = path.join(goc, 'dist');
fs.mkdirSync(dist, { recursive: true });

// Phiên bản của chương trình một nút = PHIEN_BAN của main.ts (đúng dòng workflow đóng gói đọc).
const phienBan = fs.readFileSync(path.join(goc, 'src', 'main.ts'), 'utf8').match(/^const PHIEN_BAN = '(\d+\.\d+\.\d+)';/m)?.[1];
if (!phienBan) { console.error('Không đọc được PHIEN_BAN trong src/main.ts'); process.exit(1); }

// Biểu tượng: bọc ảnh PNG 192×192 của kho vào file .ico (Windows đọc được ICO chứa PNG).
const png = fs.readFileSync(path.join(goc, '..', 'web', 'public', 'kho', 'bieu-tuong-192.png'));
const dau = Buffer.alloc(22);
dau.writeUInt16LE(0, 0); dau.writeUInt16LE(1, 2); dau.writeUInt16LE(1, 4);   // ICONDIR: 1 ảnh
dau.writeUInt8(192, 6); dau.writeUInt8(192, 7); dau.writeUInt8(0, 8); dau.writeUInt8(0, 9);
dau.writeUInt16LE(1, 10); dau.writeUInt16LE(32, 12);
dau.writeUInt32LE(png.length, 14); dau.writeUInt32LE(22, 18);
const ico = path.join(dist, 'bieu-tuong.ico');
fs.writeFileSync(ico, Buffer.concat([dau, png]));

function dongGoi(vao: string, tenFile: string, tieuDe: string, them: string[] = []) {
  const ra = path.join(dist, tenFile);
  const kq = Bun.spawnSync([
    process.execPath, 'build', path.join(goc, 'src', vao),
    '--compile', '--target=bun-windows-x64', '--minify',
    '--windows-hide-console',
    // Bun chỉ gắn biểu tượng và tên sản phẩm khi đóng gói TRÊN Windows.
    ...(process.platform === 'win32' ? [`--windows-icon=${ico}`, `--windows-title=${tieuDe}`] : []),
    ...them,
    '--outfile', ra,
  ], { cwd: goc, stdout: 'inherit', stderr: 'inherit' });
  if (kq.exitCode !== 0) process.exit(kq.exitCode ?? 1);
  console.log(`Xong: ${ra} (${(fs.statSync(ra).size / 1e6).toFixed(1)} MB)`);
}

dongGoi('main.ts', 'BeeftownCan.exe', 'Beeftown Can');
dongGoi('mot-nut.ts', 'BeeftownDongBoCan.exe', 'Beeftown Dong Bo Can',
  [`--define`, `process.env.BEEFTOWN_PHIEN_BAN_DONG_GOI=${JSON.stringify(phienBan)}`]);
