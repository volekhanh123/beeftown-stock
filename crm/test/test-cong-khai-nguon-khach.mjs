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
 *
 * Sổ nguồn của thẻ trình duyệt (Khánh 18/12/2026 "Duyệt, làm PR", đề xuất A của audit giữ nguồn; migration 0135,
 * lib/so-nguon.ts): khách vào trang chủ, thực đơn, bài viết trước rồi mới đặt bàn, hay đổi ngôn ngữ, vẫn giữ nguồn.
 *
 *   8. Hàm thuần của sổ: lượt vào có utm → nguồn đó; không utm mà có trang NGOÀI dẫn tới → tên miền trang đó (cách
 *      "referrer"); trực tiếp, trang trong beeftown.vn → không ghi. Nguồn đầu tiên ghi một lần, nguồn gần nhất là lượt
 *      có nguồn mới nhất; sổ hỏng hay bị sửa tay được làm sạch; ô ẩn của form lúc gửi.
 *   9. tao_dat_ban() 0135 qua guiYeuCauDatBan (vai anon): lưu nguon_cach, nguon_dau_*, trang_gioi_thieu; lib và database
 *      cùng lọc (cách lạ → null, cách mà không có nguồn → null, 100 ký tự, chỉ tên miền); lời gọi 14 tham số cũ vẫn chạy.
 *  10. Database chưa chạy 0135 (PGRST202): lib gọi lại đúng lời gọi cũ, yêu cầu vẫn được nhận.
 *  11. Trigger dat_ban_khoa_nguon_dau: nhân viên đăng nhập không sửa được năm cột mới (như utm_* ở 0069), vẫn đổi được
 *      trạng thái; nhân viên chi nhánh đọc được năm cột.
 *  12. Hộp thư /noi-bo/dat-ban: tên miền ra tên quen (ChatGPT, Google, Tripadvisor…), "theo trang dẫn tới", nguồn đầu
 *      tiên khi khác nguồn gần nhất; select có năm cột, đọc lại bằng cột cũ khi 42703.
 *  13. Gắn vào trang: layouts/Trang.astro ghi lượt vào; form hỏi bàn có sáu ô ẩn mới, điền lúc gửi; sổ chỉ dùng
 *      sessionStorage (không cookie, không gửi GA4 / Meta); trang Quyền riêng tư ba thứ tiếng nói đúng điều đó.
 *
 *  Đường trình duyệt (ChatGPT → trang chủ → Thực đơn → Đặt bàn, Tripadvisor, đổi ngôn ngữ, vào thẳng):
 *  web/kiem-tra/thu-day-du.mjs nhóm 19b.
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
import {
  nguonCuaLuotVao, ghiVaoSo, docSo, oNguonCuaForm, tenMien, chuTenMien, chuCach, tenNguon, SO_RONG, KHOA_SO_NGUON, O_NGUON_MOI,
} from '../../web/src/lib/so-nguon.ts';
import { nguonDauDatBan, cungNguonHien } from '../../web/src/lib/dat-ban.ts';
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
  // 0135: dòng in nguồn đi qua inNguon(n) (thêm "theo trang dẫn tới", nguồn đầu tiên).
  const dongNguon = trang.split('\n').filter(l => /nguon(\.ten|\.chienDich)|demTheoNguon\.map|inNguon\(/.test(l));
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

// ===========================================================================
await nhom('8 · Sổ nguồn của thẻ (lib/so-nguon.ts): lượt vào, nguồn đầu tiên / gần nhất, ô ẩn lúc gửi', async () => {
  const U = (s) => new URL(s, 'https://beeftown.vn');
  const bo = (n) => n && { source: n.source, medium: n.medium, campaign: n.campaign, cach: n.cach, ref: n.ref };
  ok('lượt vào có utm (ChatGPT tự gắn utm_source=chatgpt.com), trang dẫn tới chatgpt.com → cách "utm", ref chatgpt.com',
     giong(bo(nguonCuaLuotVao(U('/?utm_source=chatgpt.com'), 'https://chatgpt.com/')),
           { source: 'chatgpt.com', medium: null, campaign: null, cach: 'utm', ref: 'chatgpt.com' }));
  ok('không utm, trang ngoài https://www.Google.com.vn/search?q=bò+wagyu → chỉ tên miền google.com.vn, medium referral, cách "referrer"; không chuỗi tìm kiếm',
     giong(bo(nguonCuaLuotVao(U('/'), 'https://www.Google.com.vn/search?q=b%C3%B2+wagyu')),
           { source: 'google.com.vn', medium: 'referral', campaign: null, cach: 'referrer', ref: 'google.com.vn' }));
  ok('vào thẳng (referrer trống), trang trong beeftown.vn / www.beeftown.vn → null: không ghi, không đoán',
     nguonCuaLuotVao(U('/dat-ban'), '') === null && nguonCuaLuotVao(U('/dat-ban'), 'https://beeftown.vn/thuc-don') === null
       && nguonCuaLuotVao(U('/dat-ban'), 'https://www.beeftown.vn/') === null
       && nguonCuaLuotVao(new URL('https://www.beeftown.vn/dat-ban'), 'https://beeftown.vn/') === null);
  ok('về từ cổng thanh toán VNPay (pay.vnpay.vn, sandbox.vnpayment.vn) không utm → null: không phải nguồn khách',
     nguonCuaLuotVao(U('/mua-thit-ve/ket-qua?vnp_TxnRef=1'), 'https://pay.vnpay.vn/') === null
       && nguonCuaLuotVao(U('/mua-thit-ve/ket-qua'), 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html') === null
       && nguonCuaLuotVao(U('/'), 'https://notvnpay.vn/')?.source === 'notvnpay.vn');
  ok('referrer lạ (android-app://, chuỗi hỏng, ftp://) → null',
     ['android-app://com.google.android.gm/', 'không phải địa chỉ', 'ftp://x.com/', 'javascript:alert(1)']
       .every(r => nguonCuaLuotVao(U('/'), r) === null));
  ok('tenMien: "https://WWW.Tripadvisor.com.vn/Restaurant_Review" → tripadvisor.com.vn; cổng bỏ; tên miền có dấu → dạng punycode; trống → null',
     tenMien('https://WWW.Tripadvisor.com.vn/Restaurant_Review') === 'tripadvisor.com.vn' && tenMien('http://127.0.0.1:4321/') === '127.0.0.1'
       && tenMien('https://bò.vn/') === 'xn--b-tga.vn' && tenMien('') === null && tenMien(null) === null);
  ok('chuTenMien: tên miền trơn giữ; có đường dẫn, khoảng trắng giữa, chữ hoa, <script> → null',
     chuTenMien('chatgpt.com') === 'chatgpt.com' && chuTenMien(' perplexity.ai ') === 'perplexity.ai'
       && [ 'chatgpt.com/c/123', 'a b.com', 'ChatGPT.com', '<script>', '', null, 'x'.repeat(300) + '.com' ].every(x => chuTenMien(x) === null));
  ok('chuCach: chỉ "utm" và "referrer"; "UTM", "direct", "" → null', chuCach('utm') === 'utm' && chuCach('referrer') === 'referrer'
     && ['UTM', 'direct', '', null, 1].every(x => chuCach(x) === null));

  const a = nguonCuaLuotVao(U('/?utm_source=chatgpt.com'), 'https://chatgpt.com/', 1);
  const b = nguonCuaLuotVao(U('/en/menu'), 'https://www.tripadvisor.com/', 2);
  let so = ghiVaoSo(SO_RONG, a);
  ok('lượt đầu: đầu tiên = gần nhất = ChatGPT', so.dau === a && so.gan === a);
  const sau = ghiVaoSo(so, null);
  ok('lượt trực tiếp sau đó: sổ y nguyên (cùng object, không ghi sessionStorage)', sau === so);
  so = ghiVaoSo(so, b);
  ok('lượt từ Tripadvisor: đầu tiên vẫn ChatGPT, gần nhất là tripadvisor.com', so.dau === a && so.gan === b);
  const mangTiep = nguonCuaLuotVao(U('/dat-ban?utm_source=chatgpt.com'), 'https://beeftown.vn/', 3);
  const so2 = ghiVaoSo(ghiVaoSo(SO_RONG, a), mangTiep);
  ok('utm giống hệt được mang tiếp trong beeftown.vn (hỏi bàn nhanh màn đầu → /dat-ban?utm…) → giữ bản cũ, không mất ref chatgpt.com',
     so2.gan === a && so2.gan.ref === 'chatgpt.com');
  const khac = nguonCuaLuotVao(U('/dat-ban?utm_source=chatgpt.com'), 'https://chatgpt.com/', 4);
  ok('cùng utm nhưng vào lại từ trang ngoài (bấm lại link trong ChatGPT) → ghi lượt mới', ghiVaoSo(ghiVaoSo(SO_RONG, a), khac).gan === khac);

  ok('docSo: trống, JSON hỏng, mảng, số → sổ rỗng', [null, '', '{', '[]', '42', '{"dau":1}'].every(x => giong(docSo(x), SO_RONG)));
  const tay = docSo(JSON.stringify({
    dau: { source: ' <b>x</b>\n', medium: 'm'.repeat(300), cach: 'utm', ref: 'chatgpt.com/c/1', luc: 'hôm qua' },
    gan: { source: 'facebook.com', cach: 'direct' },
  }));
  ok('docSo: sổ bị sửa tay → chữ trơn 100 ký tự, ref sai dạng → null; mục có cách lạ bị bỏ, gần nhất lấy lại đầu tiên',
     tay.dau?.source === '<b>x</b>' && tay.dau.medium.length === 100 && tay.dau.ref === null && tay.dau.luc === 0 && tay.gan === tay.dau,
     JSON.stringify(tay));
  ok('khóa sessionStorage "bt-nguon"; sáu ô ẩn mới', KHOA_SO_NGUON === 'bt-nguon'
     && giong([...O_NGUON_MOI], ['nguon_cach', 'nguon_dau_source', 'nguon_dau_medium', 'nguon_dau_campaign', 'nguon_dau_cach', 'trang_gioi_thieu']));

  const SO = ghiVaoSo(ghiVaoSo(SO_RONG, a), b);
  const TRONG = { utm_source: '', utm_medium: '', utm_campaign: '' };
  ok('form trống (vào /dat-ban không utm) → utm_* = nguồn gần nhất tripadvisor.com / referral, cách "referrer", trang_gioi_thieu tripadvisor.com; đầu tiên chatgpt.com / utm',
     giong(oNguonCuaForm(SO, TRONG, false), {
       utm_source: 'tripadvisor.com', utm_medium: 'referral', utm_campaign: '', nguon_cach: 'referrer', trang_gioi_thieu: 'tripadvisor.com',
       nguon_dau_source: 'chatgpt.com', nguon_dau_medium: '', nguon_dau_campaign: '', nguon_dau_cach: 'utm' }),
     JSON.stringify(oNguonCuaForm(SO, TRONG, false)));
  ok('form đã có utm khớp nguồn gần nhất của sổ → giữ, cách và ref lấy từ sổ',
     giong(oNguonCuaForm(ghiVaoSo(SO_RONG, a), { utm_source: 'chatgpt.com', utm_medium: '', utm_campaign: '' }, true),
       { utm_source: 'chatgpt.com', utm_medium: '', utm_campaign: '', nguon_cach: 'utm', trang_gioi_thieu: 'chatgpt.com',
         nguon_dau_source: 'chatgpt.com', nguon_dau_medium: '', nguon_dau_campaign: '', nguon_dau_cach: 'utm' }));
  ok('form có utm KHÁC sổ (bản nháp, địa chỉ thắng sổ) → giữ utm của form; cách "utm" khi địa chỉ mang utm, trống khi không; không ref',
     oNguonCuaForm(SO, { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' }, true).nguon_cach === 'utm'
       && oNguonCuaForm(SO, { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' }, false).nguon_cach === ''
       && oNguonCuaForm(SO, { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' }, true).utm_source === 'tiktok'
       && oNguonCuaForm(SO, { utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' }, true).trang_gioi_thieu === '');
  ok('sổ rỗng (vào thẳng, chế độ riêng tư chặn bộ nhớ) → mọi ô trống: không đoán là kênh nào',
     Object.values(oNguonCuaForm(SO_RONG, TRONG, false)).every(v => v === ''));
});

// ===========================================================================
/** Form như trang dựng, thêm sáu ô ẩn mới với giá trị cho trước. */
function formSoNguon(diaChi, them) {
  const f = formCua(diaChi);
  for (const [k, v] of Object.entries(them)) f.set(k, v);
  return f;
}
async function nguonDaGhi(ma) {
  return (await db.query(
    `select d.utm_source, d.utm_medium, d.utm_campaign, d.nguon_cach, d.nguon_dau_source, d.nguon_dau_medium, d.nguon_dau_campaign,
            d.nguon_dau_cach, d.trang_gioi_thieu, k.nguon_utm_source as k_source
       from dat_ban d join khach_hang k on k.id = d.khach_hang_id where d.ma_dat_ban = $1`, [ma])).rows[0] ?? null;
}

await nhom('9 · tao_dat_ban() 0135: nguồn đầu tiên, cách biết nguồn, tên miền trang dẫn tới — lib và database cùng lọc', async () => {
  const kq = await guiYeuCauDatBan(anon, formSoNguon('/dat-ban', {
    utm_source: 'tripadvisor.com', utm_medium: 'referral', nguon_cach: 'referrer', trang_gioi_thieu: 'tripadvisor.com',
    nguon_dau_source: 'chatgpt.com', nguon_dau_cach: 'utm',
  }), null, 'vi');
  const r = kq.ok ? await nguonDaGhi(kq.ma) : null;
  ok('ChatGPT trước, Tripadvisor sau → gần nhất tripadvisor.com / referral (cách referrer, trang dẫn tới tripadvisor.com), đầu tiên chatgpt.com (cách utm)',
     kq.ok && r?.utm_source === 'tripadvisor.com' && r.utm_medium === 'referral' && r.utm_campaign === null && r.nguon_cach === 'referrer'
       && r.trang_gioi_thieu === 'tripadvisor.com' && r.nguon_dau_source === 'chatgpt.com' && r.nguon_dau_medium === null
       && r.nguon_dau_cach === 'utm', JSON.stringify(r));
  ok('khách mới: khach_hang.nguon_utm_source là nguồn GẦN NHẤT (như trước 0135)', r?.k_source === 'tripadvisor.com', JSON.stringify(r));

  const xau = await guiYeuCauDatBan(anon, formSoNguon('/dat-ban?utm_source=google', {
    nguon_cach: 'UTM', nguon_dau_source: '\u0007' + 'd'.repeat(300), nguon_dau_cach: 'direct', trang_gioi_thieu: 'chatgpt.com/c/abc?q=1',
  }), null, 'vi');
  const r2 = xau.ok ? await nguonDaGhi(xau.ma) : null;
  ok('thân POST tự viết: cách lạ ("UTM", "direct") → null; nguồn đầu 300 ký tự → 100 chữ trơn; trang dẫn tới có đường dẫn → null; yêu cầu vẫn nhận',
     xau.ok && r2?.utm_source === 'google' && r2.nguon_cach === null && r2.nguon_dau_cach === null
       && r2.nguon_dau_source === 'd'.repeat(100) && r2.trang_gioi_thieu === null, JSON.stringify(r2));

  // Gọi thẳng database (không qua lib), vai anon như website: database tự lọc.
  const thang = await moi.duoiAnon(
    `select ma_dat_ban from tao_dat_ban(p_chi_nhanh_ma => 'q1', p_sdt => '0907000135', p_ho_ten => 'Khách 0135', p_ngay => $1::date,
       p_gio => '19:00'::time, p_so_khach => 2::smallint, p_nguon_cach => 'referrer', p_nguon_dau_source => $2,
       p_nguon_dau_cach => 'abc', p_nguon_dau_medium => null)`, [NGAY, 'x'.repeat(300)]);
  const r3 = thang.rows?.[0] ? await nguonDaGhi(thang.rows[0].ma_dat_ban) : null;
  ok('database: cách "referrer" mà không utm nào → null; cách nguồn đầu "abc" → null; nguồn đầu 300 ký tự → 100',
     !thang.loi && r3?.nguon_cach === null && r3.nguon_dau_cach === null && r3.nguon_dau_source === 'x'.repeat(100),
     `${thang.loi ?? ''} ${JSON.stringify(r3)}`);
  const thang2 = await moi.duoiAnon(
    `select ma_dat_ban from tao_dat_ban(p_chi_nhanh_ma => 'q1', p_sdt => '0907000136', p_ho_ten => 'Khách 0135 b', p_ngay => $1::date,
       p_gio => '19:00'::time, p_so_khach => 2::smallint, p_nguon_dau_cach => 'utm')`, [NGAY]);
  const r4 = thang2.rows?.[0] ? await nguonDaGhi(thang2.rows[0].ma_dat_ban) : null;
  ok('database: cách nguồn đầu "utm" mà nguồn đầu trống → null (không cách nào khi không có nguồn)',
     !thang2.loi && r4?.nguon_dau_cach === null && r4.nguon_dau_source === null, `${thang2.loi ?? ''} ${JSON.stringify(r4)}`);

  const cu = await moi.duoiAnon(
    `select ma_dat_ban from tao_dat_ban('q1', '0907000137', 'Khách gọi kiểu cũ', $1::date, '19:00'::time, 2::smallint, null, null, false,
       'messenger', 'chatbot', null, null, null)`, [NGAY]);
  const r5 = cu.rows?.[0] ? await nguonDaGhi(cu.rows[0].ma_dat_ban) : null;
  ok('lời gọi 14 tham số theo vị trí (bot Messenger, lệnh cũ) vẫn chạy: utm ghi như cũ, năm cột mới để trống',
     !cu.loi && r5?.utm_source === 'messenger' && r5.nguon_cach === null && r5.nguon_dau_source === null && r5.nguon_dau_cach === null,
     `${cu.loi ?? ''} ${JSON.stringify(r5)}`);
  const { n } = (await db.query(`select count(*)::int as n from pg_proc where proname = 'tao_dat_ban'`)).rows[0];
  ok('tao_dat_ban() chỉ có MỘT bản (bản 14 tham số đã drop, không overload)', n === 1, String(n));
  const quyen = (await db.query(`select has_function_privilege('anon', 'tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text)', 'execute') as anon,
      has_function_privilege('authenticated', 'tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text)', 'execute') as auth`)).rows[0];
  ok('anon và authenticated vẫn gọi được bản mới', quyen.anon === true && quyen.auth === true, JSON.stringify(quyen));
});

// ===========================================================================
await nhom('10 · Database chưa chạy 0135 (PGRST202): lib gọi lại đúng lời gọi cũ, yêu cầu vẫn được nhận', async () => {
  const goi = [];
  const cu = {
    rpc(ten, thamSo) {
      goi.push(Object.keys(thamSo).sort());
      if ('p_nguon_cach' in thamSo) {
        return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'Could not find the function public.tao_dat_ban(...) in the schema cache' } });
      }
      return anon.rpc(ten, thamSo);
    },
  };
  const kq = await guiYeuCauDatBan(cu, formSoNguon('/dat-ban?utm_source=google&utm_medium=maps', {
    nguon_cach: 'utm', nguon_dau_source: 'chatgpt.com', nguon_dau_cach: 'utm', trang_gioi_thieu: 'google.com',
  }), null, 'vi');
  const r = kq.ok ? await nguonDaGhi(kq.ma) : null;
  ok('lần 1 có năm tham số mới → PGRST202; lần 2 đúng 14 tham số cũ → database nhận, utm và trang dẫn tới vẫn ghi',
     goi.length === 2 && goi[0].length === 19 && goi[1].length === 14 && !goi[1].some(k => k.startsWith('p_nguon_'))
       && kq.ok && r?.utm_source === 'google' && r.trang_gioi_thieu === 'google.com',
     JSON.stringify({ goi, kq, r }));
  const goi2 = [];
  const loiKhac = { rpc(ten, thamSo) { goi2.push(1); return Promise.resolve({ data: null, error: { code: '23514', message: 'Khung giờ 19:00 ngày x đã hết bàn' } }); } };
  const kq2 = await guiYeuCauDatBan(loiKhac, formSoNguon('/dat-ban', {}), null, 'vi');
  ok('lỗi khác (database từ chối) → không gọi lại, câu lỗi như trước', goi2.length === 1 && kq2.ok === false, JSON.stringify(kq2));
});

// ===========================================================================
await nhom('11 · Năm cột mới: nhân viên đọc được, không sửa được (trigger dat_ban_khoa_nguon_dau, như utm_* ở 0069)', async () => {
  const kq = await guiYeuCauDatBan(anon, formSoNguon('/dat-ban?utm_source=chatgpt.com', {
    nguon_cach: 'utm', nguon_dau_source: 'chatgpt.com', nguon_dau_cach: 'utm', trang_gioi_thieu: 'chatgpt.com',
  }), null, 'vi');
  ok('yêu cầu thử từ ChatGPT được ghi', kq.ok, JSON.stringify(kq));
  const doc = await moi.duoi(UID.thuNganA, `select nguon_cach, nguon_dau_source, nguon_dau_cach, trang_gioi_thieu from dat_ban where ma_dat_ban = $1`, [kq.ma]);
  ok('thu ngân Q1 đọc được năm cột mới', !doc.loi && giong(doc.rows?.[0], { nguon_cach: 'utm', nguon_dau_source: 'chatgpt.com', nguon_dau_cach: 'utm', trang_gioi_thieu: 'chatgpt.com' }),
     JSON.stringify(doc));
  for (const [cot, gt] of [['nguon_cach', 'referrer'], ['nguon_dau_source', 'google'], ['nguon_dau_medium', 'maps'], ['nguon_dau_campaign', 'x'], ['nguon_dau_cach', 'referrer']]) {
    const s = await moi.duoi(UID.qlA, `update dat_ban set ${cot} = $2 where ma_dat_ban = $1 returning id`, [kq.ma, gt]);
    ok(`quản lý Q1 sửa ${cot} → bị chặn, câu như 0069 (nhân viên đọc được bằng dichCau)`,
       !!s.loi && s.loi.includes('Không sửa được khách, chi nhánh, mã đặt bàn, đồng ý nhận tin hay nguồn của một đặt bàn'), JSON.stringify(s));
  }
  const tt = await moi.duoi(UID.qlA, `update dat_ban set trang_thai = 'da_xac_nhan' where ma_dat_ban = $1 returning trang_thai`, [kq.ma]);
  ok('quản lý Q1 vẫn xác nhận được yêu cầu (trigger chỉ khóa cột nguồn)', !tt.loi && tt.rows?.[0]?.trang_thai === 'da_xac_nhan', JSON.stringify(tt));
  const r = await nguonDaGhi(kq.ma);
  ok('năm cột vẫn y như lúc khách gửi', r?.nguon_cach === 'utm' && r.nguon_dau_source === 'chatgpt.com' && r.nguon_dau_medium === null, JSON.stringify(r));
  const loi = await (async () => { try { await db.query(`update dat_ban set nguon_cach = 'khac' where ma_dat_ban = $1`, [kq.ma]); return null; } catch (e) { return e.message; } })();
  ok('ràng buộc dat_ban_nguon_hop_le: cách ngoài "utm" / "referrer" bị từ chối cả với superuser', /dat_ban_nguon_hop_le/.test(loi ?? ''), loi ?? 'CHẠY ĐƯỢC');
});

// ===========================================================================
await nhom('12 · Hộp thư /noi-bo/dat-ban: tên miền ra tên quen, "theo trang dẫn tới", nguồn đầu tiên khi khác', async () => {
  const ten = (s) => nguonDatBan({ utm_source: s })?.ten;
  const DUNG = {
    'chatgpt.com': 'ChatGPT', 'chat.openai.com': 'ChatGPT', 'perplexity.ai': 'Perplexity', 'www.perplexity.ai': 'Perplexity',
    'gemini.google.com': 'Gemini', 'copilot.microsoft.com': 'Copilot', 'bing.com': 'Bing', 'google.com': 'Google',
    'google.com.vn': 'Google', 'm.facebook.com': 'Facebook', 'l.facebook.com': 'Facebook', 'l.instagram.com': 'Instagram',
    'tripadvisor.com': 'Tripadvisor', 'tripadvisor.com.vn': 'Tripadvisor', 'zalo.me': 'Zalo', 'tiktok.com': 'TikTok',
    'chatgpt': 'ChatGPT', 'tripadvisor': 'Tripadvisor',
  };
  const sai = Object.entries(DUNG).filter(([k, v]) => ten(k) !== v);
  ok('tên miền và khóa quen → tên quen (gemini.google.com là Gemini, không phải Google)', sai.length === 0, JSON.stringify(sai.map(([k]) => [k, ten(k)])));
  ok('tên miền lạ hiện nguyên (foody.vn → Foody đã có; ví dụ.vn, abc.xyz giữ chữ), không bao giờ tự gắn nhãn AI',
     ten('abc.xyz') === 'abc.xyz' && ten('notgoogle.com') === 'notgoogle.com' && ten('chatgpt.com.evil.io') === 'chatgpt.com.evil.io' && tenNguon('foody.vn') === 'Foody');
  ok('nguon_cach referrer → theoTrang; utm → không',
     nguonDatBan({ utm_source: 'tripadvisor.com', utm_medium: 'referral', nguon_cach: 'referrer' })?.theoTrang === true
       && nguonDatBan({ utm_source: 'tiktok', nguon_cach: 'utm' })?.theoTrang === undefined);
  const dau = nguonDauDatBan({ nguon_dau_source: 'chatgpt.com', nguon_dau_cach: 'utm' });
  ok('nguonDauDatBan đọc nguon_dau_*: ChatGPT; không có → null', dau?.ten === 'ChatGPT' && nguonDauDatBan({}) === null);
  ok('cungNguonHien: ChatGPT/ChatGPT → giống (không in lại); ChatGPT/Tripadvisor → khác; null/null → giống',
     cungNguonHien(dau, nguonDatBan({ utm_source: 'chatgpt.com' })) && !cungNguonHien(dau, nguonDatBan({ utm_source: 'tripadvisor.com' }))
       && cungNguonHien(null, null));
  ok('dòng đếm gộp tên miền và khóa: chatgpt.com + ChatGPT → ChatGPT 2',
     giong(demNguon([{ utm_source: 'chatgpt.com' }, { utm_source: 'chatgpt' }]), [{ ten: 'ChatGPT', so: 2 }]));

  const trang = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src', 'pages', 'noi-bo', 'dat-ban.astro'), 'utf8');
  const chon = [...trang.matchAll(/\.from\('dat_ban'\)\.select\('([^']*)'\)/g)].map(m => m[1].split(/,\s*/));
  const MOI = ['nguon_cach', 'nguon_dau_source', 'nguon_dau_medium', 'nguon_dau_campaign', 'nguon_dau_cach'];
  ok('hai select: bản đầu có năm cột mới + utm_*; bản đọc lại (42703) chỉ cột cũ',
     chon.length === 2 && MOI.every(c => chon[0].includes(c)) && KHOA_NGUON.every(c => chon[0].includes(c))
       && !MOI.some(c => chon[1].includes(c)) && KHOA_NGUON.every(c => chon[1].includes(c))
       && /error\?\.code === '42703'/.test(trang), JSON.stringify(chon));
  ok('nhãn "Nguồn đầu tiên" / "First source", "theo trang dẫn tới" / "from the referring site"',
     /nguonDau:\s*\{ vi: 'Nguồn đầu tiên', en: 'First source' \}/.test(trang)
       && /theoTrang:\s*\{ vi: 'theo trang dẫn tới', en: 'from the referring site' \}/.test(trang));
  ok('nguồn đầu tiên chỉ in khi khác nguồn gần nhất; in bằng chữ, không set:html',
     /nguonDau && !cungNguonHien\(nguon, nguonDau\)/.test(trang)
       && trang.split('\n').filter(l => /inNguon\(/.test(l)).every(l => !/set:html/.test(l)));
});

// ===========================================================================
await nhom('13 · Gắn vào trang: ghi lượt vào ở layout, sáu ô ẩn, chỉ sessionStorage, trang Quyền riêng tư nói đúng', async () => {
  const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src');
  const doc = (...p) => readFileSync(join(WEB, ...p), 'utf8');
  const layout = doc('layouts', 'Trang.astro');
  ok('layouts/Trang.astro: một <script> riêng import ghiLuotVao từ lib/so-nguon và gọi ngay',
     /<script>\s*(?:\/\/[^\n]*\n\s*)*import \{ ghiLuotVao \} from '\.\.\/lib\/so-nguon';\s*ghiLuotVao\(\);\s*<\/script>/.test(layout));
  const form = doc('components', 'TrangDatBan.astro');
  ok('TrangDatBan.astro: form hỏi bàn in sáu ô ẩn O_NGUON_MOI; nguon_cach = "utm" khi địa chỉ mang nguồn (tắt JavaScript)',
     /O_NGUON_MOI\.map\(k => <input type="hidden" name=\{k\}/.test(form) && /k === 'nguon_cach' && KHOA_NGUON\.some\(o => nguon\[o\]\) \? 'utm' : ''/.test(form));
  ok('TrangDatBan.astro: điền nguồn lúc gửi, trước khi lưu bản nháp', /dienNguonVaoForm\(form\);\s*ghiDaLuu\(/.test(form));
  const lib = readFileSync(join(WEB, 'lib', 'so-nguon.ts'), 'utf8').replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, '');
  ok('lib/so-nguon.ts: chỉ sessionStorage; không cookie, localStorage, fetch, gtag, fbq, dataLayer; không import gì',
     /sessionStorage/.test(lib) && !/document\.cookie|localStorage|fetch\(|gtag|fbq|dataLayer|sendBeacon/.test(lib) && !/^import /m.test(lib));

  for (const [tep, can] of [
    [['pages', 'quyen-rieng-tu.astro'], ['chatgpt.com hoặc google.com', 'không dùng cookie', 'không được gửi cho Meta hay Google', 'mất khi bạn đóng thẻ']],
    [['pages', 'en', 'privacy.astro'], ['chatgpt.com or google.com', 'no cookies are used', 'it is not sent to Meta or Google', 'disappears when you close it']],
    [['pages', 'ko', 'privacy.astro'], ['chatgpt.com 또는 google.com', '쿠키는 사용하지 않아요', 'Meta나 Google에 보내지 않아요', '탭을 닫으면 사라지고']],
  ]) {
    const chu = doc(...tep).replace(/\s+/g, ' ');
    const thieu = can.filter(c => !chu.includes(c));
    ok(`${tep.join('/')}: đoạn sổ nguồn có đủ ý (ví dụ tên miền, không cookie, không gửi Meta / Google, mất khi đóng thẻ)`, thieu.length === 0, JSON.stringify(thieu));
  }
});

process.exit(ketThuc('Nguồn khách đi từ địa chỉ trang và sổ nguồn của thẻ tới dat_ban, hộp thư đặt bàn và link ngắn'));
