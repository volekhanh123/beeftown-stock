/**
 * CẤU HÌNH NỐI DATABASE — không deploy bản web thiếu địa chỉ hay khóa Supabase
 * ============================================================================
 *
 *     node kiem-tra/cau-hinh-database.mjs               TRƯỚC build: hai biến bắt buộc có giá trị chưa
 *     node kiem-tra/cau-hinh-database.mjs --ban-build   SAU build, trước wrangler deploy: hai giá trị đã nằm trong dist/ chưa
 *     … --thu-muc <dir>                                 xét thư mục web khác (kiểm thử dùng)
 *
 * Lỗi đã gặp (02/01/2027): deploy từ một thư mục sạch vừa lấy từ git. web/.env không nằm trong git nên thư mục đó không
 * có, mà thiếu hai biến này thì build vẫn xong, trang vẫn trả 200 (README.md, "Cấu hình"). Bản đó lên beeftown.vn
 * khoảng 9 phút: /noi-bo hiện "Chưa nối database", form đặt bàn và mua thịt biến mất. Từ nay cả `npm run deploy` và
 * `npm run deploy:khan-cap` dừng ở đây: khẩn cấp cũng không có lý do đưa lên một bản không nối database.
 *
 * Hai lần xét vì mỗi lần bắt một kiểu hỏng: trước build thì báo ngay, khỏi chờ; sau build thì xét đúng thứ sắp lên.
 * CHỈ in TÊN biến, không bao giờ in giá trị.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Thiếu một trong hai là taoClient() trả null (src/lib/phien.ts): cả web không đọc được database. */
export const BIEN_BAT_BUOC = ['PUBLIC_SUPABASE_URL', 'PUBLIC_SUPABASE_ANON_KEY'];

/** Các file Vite đọc khi build, file sau đè file trước; biến đặt sẵn trên máy đè tất cả. */
const FILE_ENV = ['.env', '.env.local', '.env.production', '.env.production.local'];

/** Giá trị của một biến trong chữ một file .env; không có dòng nào thì undefined. */
function docBien(chu, ten) {
  let v;
  for (const dong of chu.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/.exec(dong);
    if (!m || m[1] !== ten) continue;
    const ngoac = /^(["'`])(.*?)\1/.exec(m[2]);
    v = ngoac ? ngoac[2].trim() : m[2].replace(/#.*$/, '').trim();
  }
  return v;
}

/** { PUBLIC_SUPABASE_URL: '…' | '', PUBLIC_SUPABASE_ANON_KEY: '…' | '' } như lúc build sẽ thấy. */
export function docCauHinh(web, envMay = process.env) {
  const ra = Object.fromEntries(BIEN_BAT_BUOC.map(t => [t, '']));
  for (const f of FILE_ENV) {
    const duong = join(web, f);
    if (!existsSync(duong)) continue;
    const chu = readFileSync(duong, 'utf8').replace(/^\uFEFF/, '');
    for (const t of BIEN_BAT_BUOC) ra[t] = docBien(chu, t) ?? ra[t];
  }
  for (const t of BIEN_BAT_BUOC) if (typeof envMay[t] === 'string') ra[t] = envMay[t].trim();
  return ra;
}

/** Tên các biến còn thiếu, hay có mà không dùng được (địa chỉ không phải https://…). */
export function bienThieu(cauHinh) {
  return BIEN_BAT_BUOC.filter(t => !cauHinh[t] || (t === 'PUBLIC_SUPABASE_URL' && !/^https:\/\/[^\s/]+/.test(cauHinh[t])));
}

const moiFile = d => readdirSync(d, { withFileTypes: true })
  .flatMap(x => (x.isDirectory() ? moiFile(join(d, x.name)) : x.isFile() ? [join(d, x.name)] : []));

/** Tên các biến có giá trị mà giá trị đó KHÔNG nằm trong file mã nào của bản build. Chưa build thì thiếu hết. */
export function bienKhongVaoBanBuild(dist, cauHinh) {
  const con = new Set(BIEN_BAT_BUOC);
  if (!existsSync(dist)) return [...con];
  for (const f of moiFile(dist)) {
    if (!/\.(m?js|cjs)$/.test(f)) continue;
    const chu = readFileSync(f, 'utf8');
    for (const t of con) if (cauHinh[t] && chu.includes(cauHinh[t])) con.delete(t);
    if (con.size === 0) break;
  }
  return [...con];
}

function main() {
  const i = process.argv.indexOf('--thu-muc');
  const web = i > -1 ? process.argv[i + 1] : WEB;
  const sauBuild = process.argv.includes('--ban-build');
  const cauHinh = docCauHinh(web);
  const thieu = bienThieu(cauHinh);
  const hong = thieu.length ? thieu : sauBuild ? bienKhongVaoBanBuild(join(web, 'dist'), cauHinh) : [];
  if (hong.length === 0) {
    console.log(`\x1b[32m  ✓ Cấu hình nối database ${sauBuild ? 'đã nằm trong bản build' : 'đủ hai biến'}\x1b[0m`);
    return;
  }
  console.log('\x1b[31m\x1b[1m\nKHÔNG DEPLOY — bản web này sẽ không nối được database.\x1b[0m');
  console.log(`  ${thieu.length ? 'Thiếu' : 'Có trong web/.env nhưng chưa vào bản build'}: ${hong.join(', ')}`);
  console.log(thieu.length
    ? 'Thư mục vừa lấy từ git không có web/.env: chép web/.env từ thư mục đã deploy lần trước, rồi deploy lại.'
    : 'Chạy lại cả lệnh deploy để build lại. Vẫn báo thì xem web/README.md, mục "Cấu hình".');
  console.log('Lên như vậy thì /noi-bo không đăng nhập được, form đặt bàn và mua thịt biến mất, mà trang vẫn trả 200.');
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
