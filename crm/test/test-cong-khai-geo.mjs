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
 *
 * GEO giai đoạn 1 (18/12/2026, chiều) thêm ba thứ, không đổi chữ khách đọc:
 *   5. Product của trang Mua thịt về có `image` (Search Console 18/12 báo LỖI "Thiếu trường image" ở mục Thông tin người
 *      bán, cả năm gói): đúng ảnh thẻ gói đang hiện (anhGoi), bản webp 4:3 rộng nhất đã dựng, file có thật trong
 *      public/anh; CHỈ ảnh khay thật của quán (ANH_GOI_CUA_QUAN) — LA Galbi (ảnh Pixabay bỏ 21/12/2026), kim chi, gói không có ảnh:
 *      không image. Không truyền thông tin trang hay không biết tên miền: không image.
 *   6. Sitemap ghi <lastmod> chỉ cho trang có ngày sửa thật (lib/ngay-sua-trang.ts): khóa là đường dẫn tiếng Việt có
 *      trong CAP_DUONG_DAN, ngày có thật, không ở tương lai; /phan-thit-bo = NGAY_SUA_PHAN_BO; trang khác không lastmod.
 *   7. JSON-LD Restaurant: form đặt bàn mở → acceptsReservations là URL trang Đặt bàn cùng thứ tiếng (/dat-ban, /en/book,
 *      /ko/book); form chưa mở → false; không biết tên miền → true.
 *
 * GEO 23/12/2026 (hỏi thử ChatGPT, Gemini, Google, Perplexity):
 *   8. Khối "Thông tin nhanh" (lib/thong-tin-nhanh.ts) ở trang Đến Beeftown và Đặt bàn: đúng thứ tự, chưa công bố giờ thì không có
 *      dòng giờ, câu giá y hệt hdGiaD, đủ ba thứ tiếng, không chữ cấm, không loại xe hay số tiền gửi xe. Trang Thực đơn nói gọi món
 *      và khoảng giá đã duyệt. H1 trang Đến Beeftown có tên quán và địa chỉ.
 *   9. JSON-LD Restaurant: alternateName là tên trên Google và Tripadvisor; image có hai ảnh thật, file có trong bản build.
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

await nhom('4. IndexNow', async () => {
  const sc = doc(WEB, 'cong-cu', 'indexnow.mjs');
  const khoa = /const KHOA = '([^']+)'/.exec(sc)?.[1] ?? '';
  ok('khóa 8 đến 128 ký tự [a-zA-Z0-9-]', /^[a-zA-Z0-9-]{8,128}$/.test(khoa), khoa);
  const file = join(WEB, 'public', `${khoa}.txt`);
  ok('có file public/<khóa>.txt', existsSync(file));
  ok('nội dung file khóa = khóa', existsSync(file) && readFileSync(file, 'utf8').trim() === khoa);
  ok('.gitignore mở file khóa', doc(GOC_REPO, '.gitignore').split('\n').some(l => l.trim() === `!/web/public/${khoa}.txt`));
  ok('script gửi tới api.indexnow.org với keyLocation đúng file', /api\.indexnow\.org\/indexnow/.test(sc) && /keyLocation: `\$\{GOC\}\/\$\{KHOA\}\.txt`/.test(sc));
  ok('script không bao giờ thoát với mã lỗi (không process.exit, có catch)', !/process\.exit/.test(sc) && /catch \(e\)/.test(sc));
  // 22/12/2026: lượt deploy 21/12 báo "fetch failed" rồi bỏ. Mạng giả: đếm lượt gọi, không chờ thật.
  const { baoIndexNow } = await import(pathToFileURL(join(WEB, 'cong-cu', 'indexnow.mjs')).href);
  const SITEMAP = '<urlset><url><loc>https://beeftown.vn/</loc></url><url><loc>https://beeftown.vn/kien-thuc</loc></url></urlset>';
  const loiMang = () => Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error('getaddrinfo ENOTFOUND'), { code: 'ENOTFOUND', hostname: 'api.indexnow.org' }) });
  const chay = async traLoi => {
    const goi = [], cho = [];
    const kq = await baoIndexNow({
      cho: async ms => { cho.push(ms); },
      fetchDung: async (url, tc) => { goi.push({ url, body: tc?.body }); const r = traLoi(url, goi.filter(g => g.url === url).length); if (r instanceof Error) throw r; return new Response(r.chu ?? '', { status: r.ma }); },
    });
    return { kq, goi, cho };
  };
  const laSitemap = url => url.endsWith('/sitemap.xml');
  const binh = await chay(url => (laSitemap(url) ? { ma: 200, chu: SITEMAP } : { ma: 202 }));
  ok('mạng tốt: gửi đúng một lượt tới api.indexnow.org, đủ URL của sitemap, không chờ',
     binh.kq.nhan && binh.goi.length === 2 && binh.goi[1].url === 'https://api.indexnow.org/indexnow'
       && JSON.stringify(JSON.parse(binh.goi[1].body).urlList) === '["https://beeftown.vn/","https://beeftown.vn/kien-thuc"]' && binh.cho.length === 0, JSON.stringify(binh));
  const chap = await chay((url, lan) => (laSitemap(url) ? { ma: 200, chu: SITEMAP } : lan === 1 ? loiMang() : { ma: 200 }));
  ok('mất mạng một lượt: tự gửi lại sau 2 giây và được nhận', chap.kq.nhan && chap.goi.length === 3 && JSON.stringify(chap.cho) === '[2000]', JSON.stringify(chap));
  const sangBing = await chay(url => (laSitemap(url) ? { ma: 200, chu: SITEMAP } : url.includes('bing.com') ? { ma: 200 } : loiMang()));
  ok('api.indexnow.org hỏng cả ba lượt: gửi sang www.bing.com', sangBing.kq.nhan && /bing/.test(sangBing.kq.cau)
     && sangBing.goi.filter(g => g.url.includes('api.indexnow.org')).length === 3, sangBing.kq.cau);
  const hong = await chay(url => (laSitemap(url) ? { ma: 200, chu: SITEMAP } : loiMang()));
  ok('hỏng hẳn: không báo đã nhận, câu cảnh báo có nguyên nhân thật (ENOTFOUND api.indexnow.org)', !hong.kq.nhan && /ENOTFOUND api\.indexnow\.org/.test(hong.kq.cau) && !/đã nhận/.test(hong.kq.cau), hong.kq.cau);
  const tuChoi = await chay(url => (laSitemap(url) ? { ma: 200, chu: SITEMAP } : { ma: 403, chu: 'Key not valid' }));
  ok('bị từ chối (403): không gửi lại cùng nơi, không báo đã nhận', !tuChoi.kq.nhan && tuChoi.goi.length === 3 && /403/.test(tuChoi.kq.cau), tuChoi.kq.cau);
  const khongSitemap = await chay(() => ({ ma: 500 }));
  ok('sitemap trả 500 cả ba lượt: không gửi gì, nói rõ là hỏng ở sitemap', !khongSitemap.kq.nhan && khongSitemap.goi.length === 3 && /sitemap: trả 500/.test(khongSitemap.kq.cau), khongSitemap.kq.cau);
  const lenh = JSON.parse(doc(WEB, 'package.json')).scripts;
  for (const ten of ['deploy', 'deploy:khan-cap'])
    ok(`npm run ${ten}: indexnow chạy sau wrangler deploy`, /wrangler deploy && node cong-cu\/indexnow\.mjs$/.test(lenh[ten] ?? ''), lenh[ten]);
});

await nhom('5. Ảnh của Product (Mua thịt về): chỉ ảnh khay thật của quán', async () => {
  const { ANH_GOI, ANH_GOI_CUA_QUAN, anhGoi } = await nap('anh-goi.ts');
  const { DANH_MUC_ANH, coAnh } = await nap('anh.ts');
  const { nhomMuaThitVe, chiaNhom, sanPhamJsonLd } = await nap('mua-thit-ve.ts');
  ok('ANH_GOI_CUA_QUAN là tập con của ANH_GOI', [...ANH_GOI_CUA_QUAN].every(id => Object.values(ANH_GOI).includes(id)), [...ANH_GOI_CUA_QUAN].join());
  ok('ANH_GOI_CUA_QUAN không có ảnh Pixabay (phan-bo-loi-vai)', !ANH_GOI_CUA_QUAN.has('phan-bo-loi-vai'));
  // Ảnh LA Galbi (Pixabay) bỏ ngày 21/12/2026 cùng mục của nó (Khánh: "La GalBi không bán"): không còn trong bảng ảnh gói.
  ok('Không còn ảnh phan-bo-la-galbi: ANH_GOI không có dòng la galbi, danh mục ảnh không có id đó',
     !('la galbi' in ANH_GOI) && !Object.values(ANH_GOI).includes('phan-bo-la-galbi') && !('phan-bo-la-galbi' in DANH_MUC_ANH));
  ok('Mọi ảnh của quán là ảnh thật (minhHoa false) và có khung 4:3 đã dựng',
     [...ANH_GOI_CUA_QUAN].every(id => DANH_MUC_ANH[id]?.minhHoa === false && coAnh(id, '4x3')));
  const nguonAnh = readFileSync(join(WEB, 'cong-cu', 'anh', 'NGUON-ANH-PHAN-BO.md'), 'utf8');
  ok('NGUON-ANH-PHAN-BO.md: bảng "Ảnh đang dùng" không còn dòng phan-bo-la-galbi; ghi ảnh đó bỏ ngày 21/12/2026',
     !/^\| `phan-bo-la-galbi`/m.test(nguonAnh) && /LA Galbi[^\n]*\n?[^\n]*21\/12\/2026/.test(nguonAnh));

  const dong = (ma, ten, them = {}) => ({ san_pham_ma: ma, loai: 'thit', don_vi: 'goi', bao_quan: 'mat', ten, ten_vi: ten, mo_ta: null, cach_dung: null, so_gam: 150, gia: 300000, tam_het: false, ...them });
  const sp = nhomMuaThitVe([
    dong('ribeye-with-cap', 'Ribeye with Cap'), dong('outside-skirt', 'Outside Skirt'), dong('top-blade', 'Top Blade'),
    dong('galbisal', 'Galbisal'), dong('chuck-eye-roll', 'Chuck Eye Roll'), dong('la-galbi', 'LA Galbi'), dong('goi-moi', 'Gói mới chưa có ảnh'),
    dong('kim-chi', 'Kim chi', { loai: 'kim_chi', don_vi: 'hop' }),
  ]);
  const menu = { tinhTrang: 'co', sanPham: sp, nhom: chiaNhom(sp) };
  const GOC = 'https://beeftown.vn';
  for (const nn of ['vi', 'en', 'ko']) {
    const duong = { vi: '/mua-thit-ve', en: '/en/buy-meat', ko: '/ko/buy-meat' }[nn];
    const doiTra = { vi: '/doi-tra-hoan-tien', en: '/en/returns', ko: '/ko/returns' }[nn];
    const g = sanPhamJsonLd(menu, 'mo', 'Beeftown', nn, { goc: GOC, duongTrang: duong, duongDoiTra: doiTra, phiGiaoDaGom: true })['@graph'];
    const coAnhSku = g.filter(p => 'image' in p).map(p => p.sku).join();
    ok(`[${nn}] image ở đúng năm gói có ảnh khay của quán`, coAnhSku === 'ribeye-with-cap,outside-skirt,top-blade,galbisal,chuck-eye-roll', coAnhSku);
    for (const p of g.filter(x => 'image' in x)) {
      const goc = sp.find(s => s.ma === p.sku);
      const id = anhGoi(goc);
      const co = coAnh(id, '4x3');
      ok(`[${nn}] ${p.sku}: image = ảnh thẻ đang hiện (${id}), webp 4:3 rộng nhất (${co?.rong}px), đường dẫn tuyệt đối`,
         p.image === `${GOC}/anh/${id}-4x3-${co?.rong}.webp`, p.image);
      ok(`[${nn}] ${p.sku}: file ảnh có thật trong web/public/anh`, existsSync(join(WEB, 'public', 'anh', `${id}-4x3-${co?.rong}.webp`)));
    }
    ok(`[${nn}] LA Galbi (không còn ảnh từ 21/12/2026), gói chưa có ảnh, kim chi: không image`,
       ['la-galbi', 'goi-moi', 'kim-chi'].every(m => !('image' in (g.find(p => p.sku === m) ?? { image: 1 })))) ;
  }
  ok('Không truyền thông tin trang → không image', !JSON.stringify(sanPhamJsonLd(menu, 'mo', 'Beeftown', 'vi')).includes('"image"'));
  ok('Không biết tên miền (goc rỗng) → không image',
     !JSON.stringify(sanPhamJsonLd(menu, 'mo', 'Beeftown', 'vi', { goc: '', duongTrang: '/mua-thit-ve', duongDoiTra: '/doi-tra-hoan-tien', phiGiaoDaGom: true })).includes('"image"'));
  ok('Vẫn không đánh giá, không xếp hạng (không bịa review)',
     !/"(aggregateRating|review)"/.test(JSON.stringify(sanPhamJsonLd(menu, 'mo', 'Beeftown', 'vi', { goc: GOC, duongTrang: '/mua-thit-ve', duongDoiTra: '/doi-tra-hoan-tien', phiGiaoDaGom: true }))));
});

await nhom('6. Sitemap: lastmod chỉ cho trang có ngày sửa thật', async () => {
  const { NGAY_SUA_THEO_TRANG } = await nap('ngay-sua-trang.ts');
  const { CAP_DUONG_DAN } = await nap('chu.ts');
  const viCoThat = new Set(CAP_DUONG_DAN.map(([vi]) => vi));
  const homNay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  ok('NGAY_SUA_THEO_TRANG["/phan-thit-bo"] = NGAY_SUA_PHAN_BO', NGAY_SUA_THEO_TRANG['/phan-thit-bo'] === NGAY_SUA_PHAN_BO);
  for (const [duong, ngay] of Object.entries(NGAY_SUA_THEO_TRANG)) {
    ok(`${duong}: là đường dẫn tiếng Việt của CAP_DUONG_DAN`, viCoThat.has(duong));
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ngay);
    const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    ok(`${duong}: ngày ${ngay} có thật, không ở tương lai (giờ VN)`, !!d && d.getUTCDate() === +m[3] && d.getUTCMonth() === +m[2] - 1 && ngay <= homNay);
  }
  const sm = doc(SRC, 'pages', 'sitemap.xml.ts');
  ok('sitemap.xml.ts đọc NGAY_SUA_THEO_TRANG từ lib/ngay-sua-trang', /import \{ NGAY_SUA_THEO_TRANG \} from '\.\.\/lib\/ngay-sua-trang';/.test(sm));
  ok('sitemap.xml.ts in <lastmod> chỉ khi trang có ngày (không ngày build, không ngày hôm nay)',
     /const ngaySua = NGAY_SUA_THEO_TRANG\[vi\];/.test(sm) && /\(ngaySua \? `    <lastmod>\$\{ngaySua\}<\/lastmod>\\n` : ''\)/.test(sm)
       && !/new Date\(|homNayVn|Date\.now/.test(sm));
});

await nhom('7. acceptsReservations: URL trang Đặt bàn khi form mở', async () => {
  const { duongDanTuongUng } = await nap('chu.ts');
  ok('Đặt bàn ba thứ tiếng: /dat-ban, /en/book, /ko/book',
     duongDanTuongUng('/dat-ban', 'vi') === '/dat-ban' && duongDanTuongUng('/dat-ban', 'en') === '/en/book' && duongDanTuongUng('/dat-ban', 'ko') === '/ko/book');
  const trang = doc(SRC, 'layouts', 'Trang.astro');
  ok('Trang.astro: mở → goc + duongDanTuongUng(\'/dat-ban\', ngonNgu); không biết tên miền → true; chưa mở → false',
     trang.includes("acceptsReservations: nd.form_dat_ban_dang_mo === true ? (goc ? goc + duongDanTuongUng('/dat-ban', ngonNgu) : true) : false,"));
});

await nhom('8. Khối Thông tin nhanh', async () => {
  const { CHU_THONG_TIN, NHAN_THONG_TIN, dongThongTinNhanh } = await nap('thong-tin-nhanh.ts');
  const { timChuoiCam } = await nap('chuoi-cam.js');
  const { DIA_CHI_NHA_HANG } = await nap('chu.ts');
  const GIO = 'Mở cửa mỗi ngày: 11:00–14:00 và 17:00–23:00';
  const khoa = ds => ds.map(d => d.khoa).join(' ');
  for (const nn of ['vi', 'en', 'ko']) {
    const du = dongThongTinNhanh(nn, { gio: GIO, diaChi: DIA_CHI_NHA_HANG });
    ok(`[${nn}] đủ sáu dòng, đúng thứ tự`, khoa(du) === 'quan diaChi gio gia phucVu guiXe', khoa(du));
    ok(`[${nn}] chưa công bố giờ → không có dòng giờ, không giờ mặc định`, khoa(dongThongTinNhanh(nn, { gio: null, diaChi: DIA_CHI_NHA_HANG })) === 'quan diaChi gia phucVu guiXe');
    ok(`[${nn}] trang Đặt bàn (diaChi null) → không có dòng địa chỉ`, khoa(dongThongTinNhanh(nn, { gio: GIO, diaChi: null })) === 'quan gio gia phucVu guiXe');
    ok(`[${nn}] dòng địa chỉ: địa chỉ đầy đủ rồi khu vực`, du[1].diaChi === DIA_CHI_NHA_HANG && du[1].chu === CHU_THONG_TIN.khuVuc[nn]);
    ok(`[${nn}] địa chỉ công bố đã có "Quận 1 cũ" → không nhắc khu vực lần nữa`, dongThongTinNhanh(nn, { gio: null, diaChi: '63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM' })[1].chu === '');
    ok(`[${nn}] mọi dòng có nhãn và chữ, không chữ cấm, không gạch dài`, du.every(d => d.nhan.trim() && d.chu.trim() && timChuoiCam(`${d.nhan} ${d.chu}`).length === 0 && !d.chu.includes('—')), JSON.stringify(du));
    ok(`[${nn}] gửi xe: không loại xe, không con số`, !/xe máy|ô tô|motorbike|\bcars?\b|오토바이|자동차|\d/iu.test(CHU_THONG_TIN.guiXe[nn]), CHU_THONG_TIN.guiXe[nn]);
    ok(`[${nn}] nói rõ không phải buffet`, /không phải buffet|not a buffet|뷔페가 아니에요/.test(CHU_THONG_TIN.phucVu[nn]));
    ok(`[${nn}] tiêu đề khối có chữ`, !!NHAN_THONG_TIN.tieuDe[nn].trim());
  }
  const db = doc(SRC, 'components', 'TrangDenBeeftown.astro');
  const giaDb = Object.fromEntries([.../hdGiaD: \{([\s\S]*?)\}/.exec(db)[1].matchAll(/\b(vi|en|ko): '([^']*)'/g)].map(m => [m[1], m[2]]));
  for (const nn of ['vi', 'en', 'ko']) ok(`[${nn}] câu giá y hệt TrangDenBeeftown.hdGiaD`, CHU_THONG_TIN.gia[nn] === giaDb[nn], `${CHU_THONG_TIN.gia[nn]} ≠ ${giaDb[nn]}`);
  const h1 = Object.fromEntries([.../\btieuDe: \{([\s\S]*?)\}/.exec(db)[1].matchAll(/\b(vi|en|ko): '([^']*)'/g)].map(m => [m[1], m[2]]));
  for (const nn of ['vi', 'en', 'ko']) ok(`[${nn}] h1 trang Đến Beeftown có tên quán và "Hồ Tùng Mậu"`, h1[nn]?.includes('Beeftown') && h1[nn].includes('Hồ Tùng Mậu'), h1[nn]);
  ok('Trang Đến Beeftown in khối kèm địa chỉ', db.includes('<ThongTinNhanh ngonNgu={ngonNgu} noiDung={nd} />'));
  const hb = doc(SRC, 'components', 'TrangDatBan.astro');
  ok('Trang Đặt bàn in khối SAU form và ba bước, không kèm địa chỉ (khối tầng 3 đã in)',
    hb.includes('<ThongTinNhanh khongDiaChi ngonNgu={ngonNgu} noiDung={nd} />') && hb.indexOf('<ThongTinNhanh ') > hb.indexOf('<LenTang3 gon'));
  const kh = doc(SRC, 'components', 'ThongTinNhanh.astro');
  ok('Khối lấy giờ từ gio-mo-cua.ts, chữ hiện sẵn: không <details>, không script', /cauGioMoCua\(await docGioMoCuaTrongLuot\(Astro\.request, nd\), ngonNgu\)/.test(kh) && !/<details|<script/.test(kh));
  const td = doc(SRC, 'components', 'TrangThucDon.astro');
  const them = Object.fromEntries([.../\bphucVu: \{([\s\S]*?)\}/.exec(td)[1].matchAll(/\b(vi|en|ko): '([^']*)'/g)].map(m => [m[1], m[2]]));
  for (const nn of ['vi', 'en', 'ko'])
    ok(`[${nn}] Thực đơn: câu gọi món và khoảng giá đã duyệt, không chữ cấm`, /300[.,]000/.test(them[nn] ?? '') && /buffet|뷔페/.test(them[nn]) && timChuoiCam(them[nn]).length === 0, them[nn]);
  ok('Thực đơn in câu đó sau khối Bò tại quầy (đầu trang giữ chỗ cho hàng ảnh món trên điện thoại)', td.indexOf('<p class="td-phuc-vu">{c.phucVu}</p>') > td.indexOf('id="bo-tai-quay"'));
  const { NGAY_SUA_THEO_TRANG } = await nap('ngay-sua-trang.ts');
  ok('/thuc-don không có ngày viết tay (món và giá đổi trong database)', !('/thuc-don' in NGAY_SUA_THEO_TRANG));
});

await nhom('9. JSON-LD Restaurant: tên khác, ảnh thật', async () => {
  const { TEN_KHAC, THUONG_HIEU } = await nap('chu.ts');
  const { ANH_QUAN_JSON_LD } = await nap('trang-cong-khai.ts');
  const { DANH_MUC_ANH } = await nap('anh.ts');
  const trang = doc(SRC, 'layouts', 'Trang.astro');
  ok('TEN_KHAC: hai tên, khác tên chính, đều có Beeftown', TEN_KHAC.length === 2 && TEN_KHAC.every(t => /beeftown/i.test(t) && t !== THUONG_HIEU.ten), TEN_KHAC.join(' | '));
  ok('Trang.astro: alternateName: [...TEN_KHAC]', trang.includes('alternateName: [...TEN_KHAC],'));
  for (const a of ANH_QUAN_JSON_LD) {
    ok(`${a}: file có thật trong web/public`, existsSync(join(WEB, 'public', a)));
    const id = /^\/anh\/(.+)-\dx\d-\d+\.webp$/.exec(a)?.[1];
    ok(`${a}: ảnh chụp thật (minhHoa false)`, DANH_MUC_ANH[id]?.minhHoa === false, String(id));
  }
});

process.exit(ketThuc('TÍN HIỆU GEO'));
