/**
 * BEEFTOWN — HỎI ĐÁP "BUFFET HAY GỌI MÓN" VÀ CÂU GỬI XE (GEO Phase 2, 18/12/2026)
 * ================================================================================
 *
 *     node test/test-cong-khai-hoi-dap-buffet.mjs
 *
 * Khánh duyệt 18/12/2026 (kế hoạch GEO Phase 2, 07_Marketing_TaiLieu\00_SEO_Beeftown_2026-11-23\GEO_TRACKING\
 * DE_XUAT_PHASE2_2026-12-18). Bất biến:
 *
 *   1. Hỏi đáp trang chủ (components/CauHoi.astro) có câu "Beeftown phục vụ buffet hay gọi món?", câu tiếng Việt
 *      NGUYÊN VĂN lời Khánh, đủ en / ko, đứng ngay sau câu "Ăn ở Beeftown thế nào?" (t.h1), là <details> đóng sẵn.
 *   2. Câu trả lời nói "chọn từng khay" (khay đã cân sẵn), không có con số nào: bò không niêm yết giá trên web
 *      (THUC-DON.md, migration 0011). Bản tiếng Việt không dấu gạch ngang.
 *   3. Hỏi đáp gửi xe trang Đến Beeftown (hdXeD) đúng lời Khánh 18/12/2026, đủ en / ko.
 */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src');
const doc = (...p) => readFileSync(join(SRC, ...p), 'utf8');
const lay = (nguon, khoa) => {
  const m = new RegExp(`\\b${khoa}: \\{([\\s\\S]*?)\\}`).exec(nguon);
  if (!m) return null;
  const ra = {};
  for (const [, ng, chu] of m[1].matchAll(/\b(vi|en|ko): '([^']*)'/g)) ra[ng] = chu;
  return ra;
};

const HOI_VI = 'Beeftown phục vụ buffet hay gọi món?';
const DAP_VI = 'Beeftown phục vụ theo hình thức gọi món riêng (à la carte). Bạn có thể tự chọn từng khay thịt bò tại quầy, '
  + 'với trọng lượng và giá được ghi rõ trên mỗi khay, sau đó gọi thêm các món ăn và thức uống theo thực đơn. '
  + 'Beeftown không phục vụ buffet.';
const XE_VI = 'Beeftown có chỗ gửi xe miễn phí ngay trước nhà hàng. Do số lượng chỗ có hạn, khi hết chỗ, bạn có thể gửi xe '
  + 'tại bãi bên cạnh có tính phí.';

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — HỎI ĐÁP BUFFET VÀ GỬI XE');
const ch = doc('components', 'CauHoi.astro');
const db = doc('components', 'TrangDenBeeftown.astro');

await nhom('1. Câu "buffet hay gọi món" ở hỏi đáp trang chủ', () => {
  const h = lay(ch, 'hBuffet'), d = lay(ch, 'dBuffet');
  ok('hBuffet.vi nguyên văn lời Khánh', h?.vi === HOI_VI, h?.vi);
  ok('dBuffet.vi nguyên văn lời Khánh', d?.vi === DAP_VI, d?.vi);
  ok('hBuffet, dBuffet đủ en / ko', !!h && !!d && ['en', 'ko'].every(n => h[n]?.trim() && d[n]?.trim()), JSON.stringify({ h, d }));
  ok('en nói rõ không phải buffet, có à la carte', /à la carte/.test(d?.en ?? '') && /does not serve a buffet/.test(d?.en ?? ''), d?.en);
  ok('ko nói rõ không phải buffet (뷔페), viết tên Beeftown chữ Latin', /뷔페/.test(d?.ko ?? '') && /^Beeftown/.test(d?.ko ?? '') && !/비프타운/.test(`${h?.ko}${d?.ko}`), d?.ko);
  const tpl = ch.slice(ch.lastIndexOf('---') + 3);
  const iH1 = tpl.indexOf('<summary>{t.h1}<'), iB = tpl.indexOf('<summary>{t.hBuffet}<'), iH2 = tpl.indexOf('<summary>{t.h2}<');
  ok('Câu buffet đứng ngay sau "Ăn ở Beeftown thế nào?" và trước "Giá bò tính thế nào?"', iH1 >= 0 && iB > iH1 && iH2 > iB, `${iH1} ${iB} ${iH2}`);
  ok('Câu buffet in t.dBuffet trong <details> đóng sẵn',
    /<details>\s*<summary>\{t\.hBuffet\}<[^\n]*<\/summary>\s*<div class="tra-loi"><p>\{t\.dBuffet\}<\/p><\/div>\s*<\/details>/.test(tpl));
});

await nhom('2. Không giá trên web, không dấu gạch', () => {
  const d = lay(ch, 'dBuffet') ?? {};
  for (const n of ['vi', 'en', 'ko']) ok(`dBuffet.${n} không có con số (bò không niêm yết giá trên web)`, !/\d/.test(d[n] ?? '0'), d[n]);
  ok('dBuffet.vi nói chọn theo khay, không nói chọn số gam tùy ý', /từng khay/.test(d.vi ?? '') && !/\bgam\b|\bgram\b/i.test(d.vi ?? ''), d.vi);
  ok('Bản tiếng Việt không dấu gạch ngang', !/[-–—]/.test(`${HOI_VI}${d.vi ?? '-'}`));
});

await nhom('3. Câu gửi xe trang Đến Beeftown (lời Khánh 18/12/2026)', () => {
  const x = lay(db, 'hdXeD');
  ok('hdXeD.vi nguyên văn lời Khánh', x?.vi === XE_VI, x?.vi);
  ok('hdXeD đủ en / ko, nói miễn phí và bãi bên cạnh có phí',
    /free parking/.test(x?.en ?? '') && /paid lot next door/.test(x?.en ?? '') && /무료/.test(x?.ko ?? '') && /유료/.test(x?.ko ?? ''), JSON.stringify(x));
  ok('Câu cũ "Có chỗ gửi xe ngay trước nhà hàng." không còn', !db.includes("'Có chỗ gửi xe ngay trước nhà hàng.'"));
  ok('Bản tiếng Việt không dấu gạch ngang', !/[-–—]/.test(x?.vi ?? '-'));
});

process.exit(ketThuc('HỎI ĐÁP BUFFET VÀ GỬI XE'));
