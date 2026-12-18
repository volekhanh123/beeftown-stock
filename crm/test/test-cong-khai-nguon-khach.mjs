/**
 * NGUỒN KHÁCH CỦA YÊU CẦU ĐẶT BÀN — utm_source, utm_medium, utm_campaign (07/12/2026)
 * ==================================================================================
 *
 * Link "Tìm bàn" của Google Business sẽ mở /dat-ban?utm_source=google&utm_medium=maps&utm_campaign=gbp. Trước PR
 * này form hỏi bàn không có ô nào mang ba khóa đó: lib/dat-ban.ts đọc chúng từ thân POST và chuyển cho tao_dat_ban(),
 * nhưng thân POST không bao giờ có, nên mọi yêu cầu được ghi KHÔNG nguồn. Nay TrangDatBan.astro chép ba khóa của địa
 * chỉ trang vào ô ẩn (nguonTuDiaChi). File này đi đúng đường đó với database thật (PGlite, vai anon như website):
 *
 *   1. chuNguon / nguonTuDiaChi: chữ trơn — bỏ ký tự điều khiển, cắt khoảng trắng hai đầu, tối đa 100 ký tự (database
 *      cắt cùng mức, 0121), không cắt đôi một emoji; trống thì null.
 *   2. Trang mở ở /dat-ban, /en/book, /ko/book CÓ ba khóa → yêu cầu được ghi với đúng ba giá trị ở dat_ban.utm_* (và
 *      hồ sơ khách mới ở khach_hang.nguon_utm_*); KHÔNG có → ba cột để trống như trước.
 *   3. Nguồn dài và có thẻ HTML: lưu đúng chữ trơn đã cắt, không lỗi, yêu cầu vẫn được nhận.
 *
 * Đường trình duyệt (đổi ngày giữa chừng, hỏi bàn nhanh của trang chủ, tắt JavaScript, gửi lại sau lỗi 500):
 * web/kiem-tra/thu-day-du.mjs nhóm 19.
 *
 * Hộp thư đặt bàn hiện nguồn (Khánh 12/12/2026: link đặt bàn của TikTok mang ?utm_source=tiktok…, nhưng
 * /noi-bo/dat-ban không hiện nguồn nên muốn đếm theo kênh phải chạy SQL):
 *
 *   4. nguonDatBan / demNguon: tên thương hiệu theo utm_source (Google + maps = "Google Maps"), nguồn lạ hiện nguyên
 *      chữ trơn, ba cột trống → null ("Website, không gắn nguồn"); đếm nhiều trước, nhóm không nguồn đứng cuối.
 *   5. Quyền: nhân viên chi nhánh của yêu cầu đọc được ba cột utm_*; chi nhánh khác, anon, nhân sự đã nghỉ, tài khoản
 *      không có dòng nhan_su thì không thấy dòng nào.
 *   6. Màn pages/noi-bo/dat-ban.astro đọc ba cột, in nguồn mỗi dòng và dòng đếm, đủ vi/en, không set:html.
 *
 * Link ngắn (Khánh 12/12/2026: link có utm "dài vậy nhìn chán lắm"), lib/link-ngan.ts:
 *
 *   7. beeftown.vn/tiktok trả 302 về /dat-ban?utm_source=tiktok&utm_medium=social&utm_campaign=bio (GET và HEAD),
 *      không lưu đệm, noindex; đích là trang có thật, nguồn đọc ra "TikTok · bio"; mỗi link là file .ts dưới pages
 *      (không .astro), không trùng đường dẫn trang nào, không vào sitemap. Từ 16/12/2026 thêm beeftown.vn/fb, /ig,
 *      /zalo (Khánh: "Gắn UTM cho link bio Facebook, Instagram, Zalo"): cùng đích, nguồn facebook / instagram / zalo,
 *      hộp thư hiện "Facebook · bio", "Instagram · bio", "Zalo · bio".
 */

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { dungDatabase, taoBoDem, taoClientPg, UID } from './kho-chung.mjs';
import {
  chuNguon, nguonTuDiaChi, guiYeuCauDatBan, KHOA_NGUON, NGUON_TOI_DA, nguonDatBan, demNguon,
} from '../../web/src/lib/dat-ban.ts';
import { TEN_LINK_NGAN, dichLinkNgan, traLinkNgan } from '../../web/src/lib/link-ngan.ts';
import { CAP_DUONG_DAN } from '../../web/src/lib/chu.ts';

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — NGUỒN KHÁCH (utm_*) CỦA YÊU CẦU ĐẶT BÀN');
const moi = await dungDatabase();
const { db } = moi;
const anon = (await taoClientPg(moi))('anon');
const NGAY = (await db.query(`select (hom_nay_vn() + 3)::text as d`)).rows[0].d;
const NGUON = { utm_source: 'google', utm_medium: 'maps', utm_campaign: 'gbp' };
const RONG = { utm_source: null, utm_medium: null, utm_campaign: null };
const QS = new URLSearchParams(NGUON).toString();

let soSdt = 500;
/** Thân POST của form hỏi bàn trên trang mở ở `diaChi`: các ô khách điền + ba ô ẩn nguồn như TrangDatBan.astro dựng. */
function formCua(diaChi) {
  const f = new FormData();
  const o = { ngay: NGAY, gio: '18:00', so_khach: '2', ho_ten: 'Khách Thử Nguồn', sdt: `09${String(++soSdt).padStart(8, '0')}` };
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  const nguon = nguonTuDiaChi(new URL(diaChi, 'https://beeftown.vn'));
  for (const k of KHOA_NGUON) f.set(k, nguon[k] ?? '');
  return f;
}
async function daGhi(ma) {
  const r = (await db.query(
    `select d.utm_source, d.utm_medium, d.utm_campaign,
            k.nguon_utm_source as k_source, k.nguon_utm_medium as k_medium, k.nguon_utm_campaign as k_campaign
       from dat_ban d join khach_hang k on k.id = d.khach_hang_id where d.ma_dat_ban = $1`, [ma])).rows[0] ?? null;
  return r && {
    datBan: { utm_source: r.utm_source, utm_medium: r.utm_medium, utm_campaign: r.utm_campaign },
    khach: { utm_source: r.k_source, utm_medium: r.k_medium, utm_campaign: r.k_campaign },
  };
}
const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ===========================================================================
await nhom('1 · chuNguon / nguonTuDiaChi: chữ trơn, tối đa 100 ký tự, trống thì null', async () => {
  ok('"  google  " → "google"; "", "   ", null, undefined → null',
     chuNguon('  google  ') === 'google' && [ '', '   ', null, undefined ].every(x => chuNguon(x) === null));
  ok('ký tự điều khiển (xuống dòng, tab, \\u0007, \\u0085) bị bỏ', chuNguon('go\nog\tle\u0007\u0085') === 'google', JSON.stringify(chuNguon('go\nog\tle\u0007\u0085')));
  const dai = chuNguon('g'.repeat(300));
  ok(`300 ký tự → đúng ${NGUON_TOI_DA} ký tự (database cắt cùng mức, 0121)`, NGUON_TOI_DA === 100 && dai?.length === 100);
  const emoji = chuNguon('a' + '🐮'.repeat(150));
  ok('cắt theo ký tự: 1 chữ + 99 emoji, không cắt đôi emoji cuối', [...emoji].length === 100 && emoji.endsWith('🐮'), `${[...emoji].length} ký tự`);
  ok('chữ có dấu và thẻ HTML giữ nguyên là chữ', chuNguon('Tết <b>2027</b>') === 'Tết <b>2027</b>');
  ok(`nguonTuDiaChi(/dat-ban?${QS}) → google / maps / gbp`, giong(nguonTuDiaChi(new URL(`https://beeftown.vn/dat-ban?${QS}`)), NGUON));
  ok('nguonTuDiaChi(/dat-ban?ngay=…&so_khach=4) → ba khóa null; khóa lạ (utm_term, fbclid) không lấy',
     giong(nguonTuDiaChi(new URL('https://beeftown.vn/dat-ban?ngay=2026-12-09&so_khach=4&utm_term=x&fbclid=y')), RONG));
  ok('ba khóa: utm_source, utm_medium, utm_campaign', giong(KHOA_NGUON, ['utm_source', 'utm_medium', 'utm_campaign']));
});

// ===========================================================================
await nhom('2 · Trang mở CÓ nguồn → yêu cầu ghi đủ ba giá trị; KHÔNG nguồn → ba cột trống (vi, en, ko)', async () => {
  for (const [duong, nn] of [['/dat-ban', 'vi'], ['/en/book', 'en'], ['/ko/book', 'ko']]) {
    const co = await guiYeuCauDatBan(anon, formCua(`${duong}?${QS}`), null, nn);
    const ghiCo = co.ok ? await daGhi(co.ma) : null;
    ok(`${duong}?${QS} → database nhận, dat_ban.utm_* = google / maps / gbp`,
       co.ok && !!co.ma && giong(ghiCo?.datBan, NGUON), `${JSON.stringify(co)} · ${JSON.stringify(ghiCo)}`);
    ok(`${duong}?${QS} → khách mới: khach_hang.nguon_utm_* cũng là google / maps / gbp`, giong(ghiCo?.khach, NGUON), JSON.stringify(ghiCo));

    const khong = await guiYeuCauDatBan(anon, formCua(duong), null, nn);
    const ghiKhong = khong.ok ? await daGhi(khong.ma) : null;
    ok(`${duong} (không nguồn) → database nhận, ba cột utm để trống như trước`,
       khong.ok && giong(ghiKhong?.datBan, RONG) && giong(ghiKhong?.khach, RONG), `${JSON.stringify(khong)} · ${JSON.stringify(ghiKhong)}`);
  }
});

// ===========================================================================
await nhom('3 · Nguồn dài có thẻ HTML, ký tự điều khiển: lưu chữ trơn đã cắt, yêu cầu vẫn được nhận', async () => {
  const xau = '<script>alert(1)</script>\u0007' + 'g'.repeat(300);
  const kq = await guiYeuCauDatBan(anon, formCua(`/dat-ban?${new URLSearchParams({ utm_source: xau, utm_medium: '\n maps \n' })}`), null, 'vi');
  const ghi = kq.ok ? await daGhi(kq.ma) : null;
  ok('utm_source lưu đúng 100 ký tự chữ trơn (thẻ HTML là chữ, không ký tự điều khiển); utm_medium "maps"; utm_campaign trống',
     kq.ok && ghi?.datBan.utm_source?.length === 100 && ghi.datBan.utm_source.startsWith('<script>alert(1)</script>g')
       && !/[\u0000-\u001f]/.test(ghi.datBan.utm_source) && ghi.datBan.utm_medium === 'maps' && ghi.datBan.utm_campaign === null,
     JSON.stringify(ghi));
  // Thân POST tự viết (không qua trang): lib làm sạch lại trước khi gọi database — \u0000 mà tới database thì Postgres
  // từ chối cả câu lệnh (text không chứa được ký tự 0).
  const f = formCua('/dat-ban');
  f.set('utm_source', ' x\u0000y ' + 'z'.repeat(500));
  const tuViet = await guiYeuCauDatBan(anon, f, null, 'vi');
  const ghi2 = tuViet.ok ? await daGhi(tuViet.ma) : null;
  ok('thân POST tự viết: utm_source được làm sạch ở lib (bỏ \\u0000, cắt 100 ký tự) trước khi tới database',
     tuViet.ok && ghi2?.datBan.utm_source === chuNguon(' x\u0000y ' + 'z'.repeat(500)) && ghi2.datBan.utm_source.startsWith('xy z')
       && ghi2.datBan.utm_source.length === 100,
     JSON.stringify(ghi2));
});

// ===========================================================================
await nhom('4 · nguonDatBan / demNguon: tên nguồn cho hộp thư đặt bàn', async () => {
  const nd = (source, medium = null, campaign = null) => nguonDatBan({ utm_source: source, utm_medium: medium, utm_campaign: campaign });
  ok('tiktok / social / bio → TikTok · bio', giong(nd('tiktok', 'social', 'bio'), { ten: 'TikTok', chienDich: 'bio' }), JSON.stringify(nd('tiktok', 'social', 'bio')));
  ok('google / maps / gbp → Google Maps · gbp (link "Tìm bàn" của Google Business)',
     giong(nd('google', 'maps', 'gbp'), { ten: 'Google Maps', chienDich: 'gbp' }));
  ok('Google / MAPS (hoa thường lẫn lộn) vẫn là Google Maps; google / cpc là Google',
     nd('Google', 'MAPS')?.ten === 'Google Maps' && nd('google', 'cpc')?.ten === 'Google');
  ok('messenger / chatbot (bot Messenger ghi, messenger-anon.ts) → Messenger, không chiến dịch',
     giong(nd('messenger', 'chatbot'), { ten: 'Messenger', chienDich: null }));
  ok('fb → Facebook, ig → Instagram, zalo → Zalo, TIKTOK → TikTok',
     nd('fb')?.ten === 'Facebook' && nd('ig')?.ten === 'Instagram' && nd('zalo')?.ten === 'Zalo' && nd('TIKTOK')?.ten === 'TikTok');
  ok('nguồn lạ hiện nguyên chữ trơn đã làm sạch: " Tờ rơi\\n" → "Tờ rơi"; thẻ HTML vẫn là chữ',
     nd(' Tờ rơi\n')?.ten === 'Tờ rơi' && nd('<b>x</b>')?.ten === '<b>x</b>');
  ok('nguồn dài 300 ký tự → tên tối đa 100 ký tự', [...(nd('x'.repeat(300))?.ten ?? '')].length === NGUON_TOI_DA);
  ok('ba cột trống, null, chỉ khoảng trắng → null (Website, không gắn nguồn)',
     nd(null) === null && nd('', '', '') === null && nd('  ', ' \t ') === null && nguonDatBan({}) === null);
  ok('chỉ có utm_medium → tên theo medium; chỉ có utm_campaign → tên theo chiến dịch',
     nd(null, 'email')?.ten === 'email' && giong(nd(null, null, 'tet'), { ten: 'tet', chienDich: null }));
  ok('chiến dịch trùng tên nguồn không lặp, không phân biệt hoa thường: tiktok / x / TikTok và tiktok / x / tiktok → TikTok',
     giong(nd('tiktok', 'x', 'TikTok'), { ten: 'TikTok', chienDich: null }) && giong(nd('tiktok', 'x', 'tiktok'), { ten: 'TikTok', chienDich: null }));
  ok('tên thành viên của Object.prototype (constructor, __proto__, toString) hiện nguyên chữ, không thành hàm hay object',
     ['constructor', '__proto__', 'toString', 'hasOwnProperty'].every(k => nd(k)?.ten === k),
     JSON.stringify(['constructor', '__proto__', 'toString'].map(k => typeof nd(k)?.ten)));

  const dem = demNguon([
    { utm_source: 'tiktok' }, { utm_source: null }, { utm_source: 'TikTok', utm_campaign: 'bio' },
    { utm_source: 'google', utm_medium: 'maps' }, {}, { utm_source: 'messenger' }, { utm_source: 'google', utm_medium: 'maps' },
    { utm_source: 'tiktok' },
  ]);
  ok('demNguon: TikTok 3, Google Maps 2, Messenger 1, không nguồn 2 đứng cuối',
     giong(dem, [{ ten: 'TikTok', so: 3 }, { ten: 'Google Maps', so: 2 }, { ten: 'Messenger', so: 1 }, { ten: null, so: 2 }]),
     JSON.stringify(dem));
  ok('demNguon([]) → []; chỉ dòng không nguồn → một nhóm null',
     giong(demNguon([]), []) && giong(demNguon([{}, { utm_source: '' }]), [{ ten: null, so: 2 }]));
  ok('demNguon: bằng số thì theo tên (Facebook trước Zalo), nhóm null vẫn cuối dù nhiều nhất',
     giong(demNguon([{ utm_source: 'zalo' }, {}, {}, {}, { utm_source: 'facebook' }]),
           [{ ten: 'Facebook', so: 1 }, { ten: 'Zalo', so: 1 }, { ten: null, so: 3 }]));
});

// ===========================================================================
await nhom('5 · quyen: nhân viên chi nhánh đọc được utm_*; chi nhánh khác, anon, đã nghỉ, không nhan_su thì không', async () => {
  const kq = await guiYeuCauDatBan(anon, formCua('/dat-ban?utm_source=tiktok&utm_medium=social&utm_campaign=bio'), null, 'vi');
  ok('yêu cầu thử từ link TikTok được ghi', kq.ok && !!kq.ma, JSON.stringify(kq));
  const SQL = `select utm_source, utm_medium, utm_campaign from dat_ban where ma_dat_ban = $1`;
  const DUNG = { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' };
  for (const [ten, uid] of [['chủ', UID.chu], ['quản lý Q1', UID.qlA], ['thu ngân Q1 (tài khoản quầy)', UID.thuNganA]]) {
    const r = await moi.duoi(uid, SQL, [kq.ma]);
    ok(`${ten} đọc được tiktok / social / bio`, !r.loi && r.rows?.length === 1 && giong(r.rows[0], DUNG), JSON.stringify(r));
  }
  for (const [ten, uid] of [['quản lý Q7 (chi nhánh khác)', UID.qlB], ['nhân sự đã nghỉ', UID.nghiViec], ['tài khoản không có nhan_su', randomUUID()]]) {
    const r = await moi.duoi(uid, SQL, [kq.ma]);
    ok(`${ten}: không thấy dòng nào`, !!r.loi || r.rows?.length === 0, JSON.stringify(r));
  }
  const a = await moi.duoiAnon(SQL, [kq.ma]);
  ok('anon (website): không đọc được dat_ban', !!a.loi || a.rows?.length === 0, JSON.stringify(a));
});

// ===========================================================================
await nhom('6 · Màn /noi-bo/dat-ban: đọc ba cột, in nguồn mỗi dòng và dòng đếm, đủ vi/en', async () => {
  const trang = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'pages', 'noi-bo', 'dat-ban.astro'), 'utf8');
  const chon = trang.match(/\.from\('dat_ban'\)\s*\.select\('([^']*)'\)/)?.[1] ?? '';
  ok('select của danh sách có utm_source, utm_medium, utm_campaign', KHOA_NGUON.every(k => chon.split(/,\s*/).includes(k)), chon);
  ok('mỗi dòng gọi nguonDatBan(d), dòng đếm gọi demNguon(ds)', /nguonDatBan\(d\)/.test(trang) && /demNguon\(ds\)/.test(trang));
  ok('nhãn "Nguồn" / "Source" và "Website, không gắn nguồn" / "Website, no source tag" (dichNB vi/en)',
     /nguon:\s*\{ vi: 'Nguồn', en: 'Source' \}/.test(trang)
       && /khongNguon:\s*\{ vi: 'Website, không gắn nguồn', en: 'Website, no source tag' \}/.test(trang));
  const dongNguon = trang.split('\n').filter(l => /nguon(\.ten|\.chienDich)|demTheoNguon\.map/.test(l));
  ok('nguồn in dạng chữ (dòng in nguồn và dòng đếm không dùng set:html): chữ khách tự gõ trên địa chỉ không thành HTML',
     dongNguon.length >= 2 && dongNguon.every(l => !/set:html/.test(l)), JSON.stringify(dongNguon));
});

// ===========================================================================
await nhom('7 · Link ngắn beeftown.vn/tiktok, /fb, /ig, /zalo: 302 về trang đặt bàn có utm', async () => {
  const PAGES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'pages');
  const DICH_TIKTOK = '/dat-ban?utm_source=tiktok&utm_medium=social&utm_campaign=bio';
  ok('TEN_LINK_NGAN có tiktok', TEN_LINK_NGAN.includes('tiktok'), JSON.stringify(TEN_LINK_NGAN));
  ok(`tiktok → ${DICH_TIKTOK} (đúng link đã kiểm 12/12 trên trang thật)`, dichLinkNgan('tiktok') === DICH_TIKTOK, dichLinkNgan('tiktok'));
  const nguon = nguonTuDiaChi(new URL(dichLinkNgan('tiktok'), 'https://beeftown.vn'));
  ok('trang đặt bàn đọc ra tiktok / social / bio, hộp thư hiện "TikTok · bio"',
     giong(nguon, { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' })
       && giong(nguonDatBan(nguon), { ten: 'TikTok', chienDich: 'bio' }), JSON.stringify(nguon));

  const trangCo = new Set(CAP_DUONG_DAN.flat());
  for (const ten of TEN_LINK_NGAN) {
    const dich = new URL(dichLinkNgan(ten), 'https://beeftown.vn');
    ok(`${ten}: đích ${dich.pathname} là trang có trong CAP_DUONG_DAN, cùng tên miền`,
       trangCo.has(dich.pathname) && dichLinkNgan(ten).startsWith('/') && !dichLinkNgan(ten).startsWith('//'));
    ok(`${ten}: /${ten} không trùng đường dẫn trang nào (nên không vào sitemap, không bị CAP_DUONG_DAN đòi ba thứ tiếng)`,
       !trangCo.has(`/${ten}`));
    const tep = join(PAGES, `${ten}.ts`);
    ok(`${ten}: có web/src/pages/${ten}.ts gọi traLinkNgan('${ten}'), không có ${ten}.astro hay thư mục ${ten}/`,
       existsSync(tep) && readFileSync(tep, 'utf8').includes(`traLinkNgan('${ten}')`)
         && !existsSync(join(PAGES, `${ten}.astro`)) && !existsSync(join(PAGES, ten)));
    ok(`${ten}: "beeftown.vn/${ten}" ngắn (≤ 20 ký tự) và chỉ chữ thường không dấu`,
       `beeftown.vn/${ten}`.length <= 20 && /^[a-z0-9-]+$/.test(ten));
  }

  const { GET, HEAD } = await import(pathToFileURL(join(PAGES, 'tiktok.ts')).href);
  for (const [cach, ham] of [['GET', GET], ['HEAD', HEAD]]) {
    const tl = await ham();
    ok(`${cach} /tiktok → 302, Location ${DICH_TIKTOK}, Cache-Control no-store, X-Robots-Tag noindex, không thân`,
       tl.status === 302 && tl.headers.get('location') === DICH_TIKTOK && tl.headers.get('cache-control') === 'no-store'
         && tl.headers.get('x-robots-tag') === 'noindex' && tl.body === null,
       `${tl.status} ${tl.headers.get('location')} ${tl.headers.get('cache-control')} ${tl.headers.get('x-robots-tag')}`);
  }
  const moi = traLinkNgan('tiktok');
  ok('mỗi lượt một Response mới (không dùng chung một đối tượng đã đọc)', moi !== traLinkNgan('tiktok') && moi.status === 302);

  // 16/12/2026: link bio Facebook, Instagram, Zalo OA. Đích chép tay, không suy từ bảng LINK_NGAN.
  const BIO = [
    ['fb', 'facebook', 'Facebook'],
    ['ig', 'instagram', 'Instagram'],
    ['zalo', 'zalo', 'Zalo'],
  ];
  ok('TEN_LINK_NGAN đúng bốn link: tiktok, fb, ig, zalo', giong([...TEN_LINK_NGAN].sort(), ['fb', 'ig', 'tiktok', 'zalo']),
     JSON.stringify(TEN_LINK_NGAN));
  for (const [ten, source, hien] of BIO) {
    const dich = `/dat-ban?utm_source=${source}&utm_medium=social&utm_campaign=bio`;
    ok(`${ten} → ${dich}`, dichLinkNgan(ten) === dich, dichLinkNgan(ten));
    const n = nguonTuDiaChi(new URL(dichLinkNgan(ten), 'https://beeftown.vn'));
    ok(`${ten}: trang đặt bàn đọc ra ${source} / social / bio, hộp thư hiện "${hien} · bio"`,
       giong(n, { utm_source: source, utm_medium: 'social', utm_campaign: 'bio' }) && giong(nguonDatBan(n), { ten: hien, chienDich: 'bio' }),
       JSON.stringify(n));
    const tep = await import(pathToFileURL(join(PAGES, `${ten}.ts`)).href);
    for (const cach of ['GET', 'HEAD']) {
      const tl = await tep[cach]();
      ok(`${cach} /${ten} → 302, Location ${dich}, Cache-Control no-store, X-Robots-Tag noindex, không thân`,
         tl.status === 302 && tl.headers.get('location') === dich && tl.headers.get('cache-control') === 'no-store'
           && tl.headers.get('x-robots-tag') === 'noindex' && tl.body === null,
         `${tl.status} ${tl.headers.get('location')} ${tl.headers.get('cache-control')} ${tl.headers.get('x-robots-tag')}`);
    }
  }
});

process.exit(ketThuc('Nguồn khách đi từ địa chỉ trang tới dat_ban.utm_*, hộp thư đặt bàn và link ngắn'));
