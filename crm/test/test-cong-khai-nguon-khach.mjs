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
 */

import { dungDatabase, taoBoDem, taoClientPg } from './kho-chung.mjs';
import { chuNguon, nguonTuDiaChi, guiYeuCauDatBan, KHOA_NGUON, NGUON_TOI_DA } from '../../web/src/lib/dat-ban.ts';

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

process.exit(ketThuc('Nguồn khách đi từ địa chỉ trang tới dat_ban.utm_*'));
