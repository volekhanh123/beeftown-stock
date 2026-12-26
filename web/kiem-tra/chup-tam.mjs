// NHÁNH TẠM: chụp ảnh các trang đổi, trạng thái như trang thật (đã nối database giả, giá thật đang bán, VNPay đã cài).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import * as gia from './gia-supabase.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEN = process.argv[2];
const RA = join(WEB, 'kiem-tra', 'anh-chup', 'tam');
mkdirSync(RA, { recursive: true });
const { chromium } = createRequire(join(WEB, 'package.json'))('playwright');
const ba = (vi, en, ko) => ({ vi, en, ko });

// Năm phần đang bán trên web, giá gói đang bán (26/12/2026).
const GOI = (a, b) => [{ soGam: 150, gia: a }, { soGam: 250, gia: b }];
const MENU = [
  ['ribeye-with-cap', ba('Ribeye with Cap', 'Ribeye with Cap', '립아이 캡'), 'Ribeye còn giữ phần nắp mỡ bên ngoài, thớ mềm, nhiều vân mỡ. Đóng skin-pack trên khay đen.', 'Nướng trên vỉ nóng vừa, ăn ở độ tái vừa đến chín vừa. Bảo quản ngăn mát tủ lạnh.', GOI(373500, 622500)],
  ['outside-skirt', ba('Outside Skirt', 'Outside Skirt', '안창살'), 'Diềm thăn bò có thớ dài, vị bò đậm. Đóng skin-pack trên khay đen.', 'Nướng trên vỉ thật nóng, ăn ở độ chín vừa. Bảo quản ngăn mát tủ lạnh.', GOI(298500, 497500)],
  ['top-blade', ba('Top Blade', 'Top Blade', '부채살'), 'Phần lõi vai, có một đường gân chạy giữa miếng: quầy giữ lại có chủ ý, không phải lỗi cắt. Đóng skin-pack trên khay đen.', 'Nướng trên vỉ nóng vừa, cắt lát ngang đường gân khi ăn. Bảo quản ngăn mát tủ lạnh.', GOI(253500, 422500)],
  ['galbisal', ba('Galbisal', 'Galbisal', '갈비살'), 'Dẻ sườn bò có mỡ xen kẽ. Đóng skin-pack trên khay đen.', 'Nướng trên vỉ nóng vừa đến nóng, ăn ở độ chín vừa trở lên. Bảo quản ngăn mát tủ lạnh.', GOI(208500, 347500)],
  ['chuck-eye-roll', ba('Chuck Eye Roll', 'Chuck Eye Roll', '윗등심'), 'Nạc vai bò có hương thịt bò đậm, mọng nước, có vân mỡ. Đóng skin-pack trên khay đen.', 'Nướng ở độ tái vừa hoặc chín vừa; thịt chín thì chuyển ra rìa vỉ. Bảo quản ngăn mát tủ lạnh.', GOI(373500, 622500)],
].map(([ma, ten, moTa, cach, goi]) => ({ ma, loai: 'thit', donVi: 'goi', baoQuan: 'mat', ten, moTa: ba(moTa, moTa, moTa), cachDung: ba(cach, cach, cach), goi }));
gia.MENU_NAM_GOI.splice(0, gia.MENU_NAM_GOI.length, ...MENU);
if (gia.GIA_BO_THU) gia.GIA_BO_THU.splice(0, gia.GIA_BO_THU.length,
  { ma_can: '1011', gia_100g: 249000 }, { ma_can: '1016', gia_100g: 199000 }, { ma_can: '1017', gia_100g: 179000 },
  { ma_can: '1018', gia_100g: 139000 }, { ma_can: '1019', gia_100g: 249000 }, { ma_can: '1020', gia_100g: 169000 });

const CONG = 4377;
const goc = `http://127.0.0.1:${CONG}`;
const cho = ms => new Promise(r => setTimeout(r, ms));
const may = await gia.batMayGia({ cong: 54377, kichBan: 'day-du', im: true });
const thuMuc = mkdtempSync(join(tmpdir(), 'chup-'));
const tep = join(thuMuc, 'astro.config.mjs');
writeFileSync(tep, `import goc from ${JSON.stringify(pathToFileURL(join(WEB, 'astro.config.mjs')).href)};
export default { ...goc, devToolbar: { enabled: false } };\n`);
// Worker đọc biến ở .dev.vars. Giá trị giả, chỉ để trang vẽ trạng thái "đã cài VNPay" như trang thật; không lượt trả tiền nào mở.
if (TEN !== 'thu') writeFileSync(join(WEB, '.dev.vars'), ['VNPAY_MA_TMN=THUANH01', 'VNPAY_KHOA_BI_MAT=gia-tri-gia-chi-de-chup-anh', 'VNPAY_MAY_EMAIL=gia@example.com', 'VNPAY_MAY_MAT_KHAU=gia', 'VNPAY_MOI_TRUONG=that', ''].join('\n'));
const p = spawn(process.execPath, [join(WEB, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'dev', '--port', String(CONG), '--host', '127.0.0.1', '--ignore-lock', '--config', relative(WEB, tep)], {
  cwd: WEB, stdio: 'inherit', detached: true,
  // Giá trị giả, chỉ để trang vẽ trạng thái "đã cài VNPay"; không lượt trả tiền nào được mở.
  env: { ...process.env, PUBLIC_SUPABASE_URL: may.goc, PUBLIC_SUPABASE_ANON_KEY: 'khoa-thu',
    VNPAY_MA_TMN: 'THUANH01', VNPAY_KHOA_BI_MAT: 'gia-tri-gia-chi-de-chup-anh', VNPAY_MAY_EMAIL: 'gia@example.com', VNPAY_MAY_MAT_KHAU: 'gia', VNPAY_MOI_TRUONG: 'that' },
});
const song = async u => { try { return (await fetch(u, { signal: AbortSignal.timeout(8000) })).ok; } catch { return false; } };
for (let i = 0; i < 90 && !(await song(goc)); i++) await cho(1000);

const HO_SO = ['/dieu-khoan', '/chinh-sach-gia', '/thanh-toan', '/giao-hang', '/doi-tra-hoan-tien', '/khieu-nai', '/dieu-kien-ban', '/quyen-rieng-tu', '/xoa-du-lieu'];
const coHoSo = TEN !== 'sau-thuc-don', coThucDon = TEN !== 'sau-ho-so';
const trinhDuyet = await chromium.launch();
const tenTep = d => d.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-') || 'trang-chu';
let hong = 0;
const mo = async (pg, duong) => {
  for (let i = 0; i < 5 && !(await song(goc + duong)); i++) await cho(1500);
  await pg.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
  await pg.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); }
    scrollTo(0, 0); await document.fonts.ready;
  });
  await pg.waitForLoadState('networkidle').catch(() => {});
};
const thu = async (ten, fn) => { try { await fn(); console.log('✓', ten); } catch (e) { hong++; console.log('✗', ten, e.message); } };
const dinhLai = pg => pg.addStyleTag({ content: 'nav.dieu-huong-day{display:none!important} header.dau-trang,nav.td-chip,.mtv-nut-dat,.mtv-thanh{position:static!important}' });

for (const [rong, cao] of [[390, 844], [1280, 900]]) {
  const c = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: rong === 390 ? 1.5 : 1 });
  const pg = await c.newPage();
  if (coHoSo) {
    may.datKichBan('mua-thit-nam-goi');
    for (const d of rong === 390 ? HO_SO : []) await thu(`${d} ${rong}`, async () => { await mo(pg, d); await dinhLai(pg); await pg.screenshot({ path: join(RA, `${tenTep(d)}-${rong}.jpg`), type: 'jpeg', quality: 74, fullPage: true }); });
    await thu(`mua thịt về ${rong}`, async () => {
      await mo(pg, '/mua-thit-ve');
      await pg.screenshot({ path: join(RA, `mua-thit-ve-man-dau-${rong}.jpg`), type: 'jpeg', quality: 74 });
      // Mở hộp gói đầu tiên, chọn một gói, chụp hộp.
      await pg.locator('[data-mtv-mo-chi-tiet]').first().click();
      await cho(600);
      await pg.locator('[data-mtv-hop]:popover-open .mtv-buoc[data-mtv-buoc="1"]').first().click({ timeout: 5000 }).catch(() => {});
      await cho(300);
      const hop = pg.locator('[popover]:popover-open').first();
      await hop.evaluate(e => { e.style.maxHeight = 'none'; e.scrollTop = 0; });
      await hop.screenshot({ path: join(RA, `mua-thit-ve-hop-goi-${rong}.jpg`), type: 'jpeg', quality: 74 });
      await pg.keyboard.press('Escape');
      const don = pg.locator('.mtv-don').first(); if (await don.count()) { await dinhLai(pg); await don.screenshot({ path: join(RA, `mua-thit-ve-don-${rong}.jpg`), type: 'jpeg', quality: 74 }).catch(e => console.log('không chụp được đơn', e.message)); }
      await cho(400);
      await dinhLai(pg);
      const dien = pg.locator('.mtv-dien').first();
      await dien.scrollIntoViewIfNeeded();
      await dien.screenshot({ path: join(RA, `mua-thit-ve-dat-hang-${rong}.jpg`), type: 'jpeg', quality: 74 });
    });
    for (const d of rong === 390 ? ['/en/terms', '/ko/terms'] : []) await thu(`${d} ${rong}`, async () => { await mo(pg, d); await dinhLai(pg); await pg.screenshot({ path: join(RA, `${tenTep(d)}-${rong}.jpg`), type: 'jpeg', quality: 74, fullPage: true }); });
    await thu(`trang chủ, khối mua thịt ${rong}`, async () => { await mo(pg, '/'); await dinhLai(pg); await pg.locator('[data-mtt]').first().screenshot({ path: join(RA, `trang-chu-khoi-mua-thit-${rong}.jpg`), type: 'jpeg', quality: 74 }); });
  }
  if (coThucDon) {
    may.datKichBan(TEN === 'sau-thuc-don' ? 'thuc-don-gia-bo' : 'day-du');
    for (const d of ['/thuc-don', '/en/menu', '/ko/menu']) await thu(`${d} ${rong}`, async () => {
      await mo(pg, d);
      await pg.screenshot({ path: join(RA, `${tenTep(d)}-man-dau-${rong}.jpg`), type: 'jpeg', quality: 74 });
      await dinhLai(pg);
      await pg.screenshot({ path: join(RA, `${tenTep(d)}-${rong}.jpg`), type: 'jpeg', quality: 74, fullPage: true });
    });
  }
  await c.close();
}
await trinhDuyet.close();
try { process.kill(-p.pid, 'SIGTERM'); } catch { /* đã tắt */ }
await may.dong();
console.log(hong ? `${hong} ảnh hỏng` : 'đủ ảnh');
// In ảnh ra nhật ký (base64) để đọc lại qua API của GitHub.
for (const f of readdirSync(RA)) {
  const b = readFileSync(join(RA, f)).toString('base64');
  const n = Math.ceil(b.length / 8000);
  for (let i = 0; i < n; i++) console.log(`@@ANH ${f} ${i + 1}/${n} ${b.slice(i * 8000, (i + 1) * 8000)}`);
  await cho(20);
}
await new Promise(r => process.stdout.write('', r));
process.exit(0);
