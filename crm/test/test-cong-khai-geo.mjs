/**
 * BEEFTOWN — TÍN HIỆU CHO MÁY TÌM KIẾM VÀ TRỢ LÝ AI (GEO 18/12/2026)
 * ===================================================================
 *
 *     node test/test-cong-khai-geo.mjs
 *
 * Rà GEO ngày 18/12/2026 (07_Marketing_TaiLieu\00_SEO_Beeftown_2026-11-23\10_GEO_2026-12-18) thêm bốn thứ. Bất biến:
 *
 *   1. sameAs của JSON-LD Restaurant (layouts/Trang.astro) có trang Tripadvisor đã nhận quyền (lib/chu.ts
 *      TRIPADVISOR_URL), đường dẫn https của tripadvisor.com, đúng ID 34877444, không tham số.
 *   2. Trang Các phần thịt bò có ngày sửa (lib/phan-bo.ts NGAY_SUA_PHAN_BO): ngày có thật dạng YYYY-MM-DD, không ở
 *      tương lai; trang in ngày đó trong <time datetime> và in khối JSON-LD WebPage có dateModified đúng ngày đó.
 *      Nhãn "Cập nhật" đủ vi / en / ko.
 *   3. Hỏi đáp trang chủ (components/CauHoi.astro) có câu giá mỗi người, CHỮ Y HỆT câu đã duyệt của trang Đến
 *      Beeftown (hdGiaH / hdGiaD) ở cả ba thứ tiếng: sửa một bên mà quên bên kia thì đỏ.
 *   4. IndexNow: file khóa public/<khóa>.txt có nội dung đúng bằng khóa trong web/cong-cu/indexnow.mjs, khóa là
 *      8 đến 128 ký tự [a-zA-Z0-9-], gitignore mở đúng file đó, và "npm run deploy" gọi script SAU wrangler deploy.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC_REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC_REPO, 'web');
const SRC = join(WEB, 'src');
const doc = (...p) => readFileSync(join(...p), 'utf8');
const nap = f => import(pathToFileURL(join(SRC, 'lib', f)).href);
const { TRIPADVISOR_URL } = await nap('chu.ts');
const { NGAY_SUA_PHAN_BO, CHU_PHAN_BO } = await nap('phan-bo.ts');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TÍN HIỆU GEO');

await nhom('1. Tripadvisor trong sameAs', () => {
  ok('TRIPADVISOR_URL là https tripadvisor.com, ID 34877444, không tham số',
    /^https:\/\/www\.tripadvisor\.com\/Restaurant_Review-g293925-d34877444-Reviews-[A-Za-z0-9_-]+\.html$/.test(TRIPADVISOR_URL ?? ''),
    TRIPADVISOR_URL);
  const trang = doc(SRC, 'layouts', 'Trang.astro');
  const dong = trang.split('\n').find(l => /^const sameAs\s*=/.test(l)) ?? '';
  ok('Trang.astro: sameAs có TRIPADVISOR_URL', /TRIPADVISOR_URL/.test(dong), dong);
  ok('Trang.astro: nhập TRIPADVISOR_URL từ lib/chu', /import \{[^}]*\bTRIPADVISOR_URL\b[^}]*\} from '\.\.\/lib\/chu'/.test(trang));
});

await nhom('2. Ngày sửa của Các phần thịt bò', () => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(NGAY_SUA_PHAN_BO ?? '');
  ok('NGAY_SUA_PHAN_BO dạng YYYY-MM-DD', !!m, NGAY_SUA_PHAN_BO);
  if (m) {
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    ok('NGAY_SUA_PHAN_BO là ngày có thật', d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]);
    ok('NGAY_SUA_PHAN_BO không ở tương lai (giờ VN)', NGAY_SUA_PHAN_BO <= new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
  }
  for (const ng of ['vi', 'en', 'ko']) ok(`CHU_PHAN_BO.capNhat có bản ${ng}`, !!CHU_PHAN_BO.capNhat?.[ng]?.trim());
  const pb = doc(SRC, 'components', 'TrangPhanBo.astro');
  ok('TrangPhanBo in <time datetime={NGAY_SUA_PHAN_BO}>', /<time datetime=\{NGAY_SUA_PHAN_BO\}>/.test(pb));
  ok('TrangPhanBo có khối JSON-LD WebPage', /'@type': 'WebPage'/.test(pb) && /application\/ld\+json/.test(pb));
  ok('WebPage.dateModified = NGAY_SUA_PHAN_BO', /dateModified: NGAY_SUA_PHAN_BO/.test(pb));
  ok('WebPage trỏ về @id nhà hàng và @id WebSite', /#nha-hang/.test(pb) && /#trang-web/.test(pb));
});

await nhom('3. Giá mỗi người ở hỏi đáp trang chủ = câu đã duyệt của Đến Beeftown', () => {
  const lay = (nguon, khoa) => {
    const m = new RegExp(`\\b${khoa}: \\{([\\s\\S]*?)\\}`).exec(nguon);
    if (!m) return null;
    const ra = {};
    for (const [, ng, chu] of m[1].matchAll(/\b(vi|en|ko): '([^']*)'/g)) ra[ng] = chu;
    return ra;
  };
  const ch = doc(SRC, 'components', 'CauHoi.astro');
  const db = doc(SRC, 'components', 'TrangDenBeeftown.astro');
  for (const [a, b] of [['hGia', 'hdGiaH'], ['dGia', 'hdGiaD']]) {
    const x = lay(ch, a), y = lay(db, b);
    ok(`CauHoi.${a} có đủ vi / en / ko`, !!x && ['vi', 'en', 'ko'].every(n => x[n]?.trim()), JSON.stringify(x));
    for (const n of ['vi', 'en', 'ko']) ok(`CauHoi.${a}.${n} y hệt TrangDenBeeftown.${b}.${n}`, !!x && !!y && x[n] === y[n], `${x?.[n]} ≠ ${y?.[n]}`);
  }
  ok('CauHoi in câu giá (t.hGia, t.dGia)', /\{t\.hGia\}/.test(ch) && /\{t\.dGia\}/.test(ch));
});

await nhom('4. IndexNow', () => {
  const sc = doc(WEB, 'cong-cu', 'indexnow.mjs');
  const khoa = /const KHOA = '([^']+)'/.exec(sc)?.[1] ?? '';
  ok('khóa 8 đến 128 ký tự [a-zA-Z0-9-]', /^[a-zA-Z0-9-]{8,128}$/.test(khoa), khoa);
  const file = join(WEB, 'public', `${khoa}.txt`);
  ok('có file public/<khóa>.txt', existsSync(file));
  ok('nội dung file khóa = khóa', existsSync(file) && readFileSync(file, 'utf8').trim() === khoa);
  ok('.gitignore mở file khóa', doc(GOC_REPO, '.gitignore').split('\n').some(l => l.trim() === `!/web/public/${khoa}.txt`));
  ok('script gửi tới api.indexnow.org với keyLocation đúng file', /api\.indexnow\.org\/indexnow/.test(sc) && /keyLocation: `\$\{GOC\}\/\$\{KHOA\}\.txt`/.test(sc));
  ok('script không bao giờ thoát với mã lỗi (không process.exit, có catch)', !/process\.exit/.test(sc) && /catch \(e\)/.test(sc));
  const goi = JSON.parse(doc(WEB, 'package.json')).scripts;
  for (const ten of ['deploy', 'deploy:khan-cap'])
    ok(`npm run ${ten}: indexnow chạy sau wrangler deploy`, /wrangler deploy && node cong-cu\/indexnow\.mjs$/.test(goi[ten] ?? ''), goi[ten]);
});

process.exit(ketThuc('TÍN HIỆU GEO'));
