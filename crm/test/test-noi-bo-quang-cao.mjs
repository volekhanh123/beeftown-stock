/**
 * BEEFTOWN — HIỆU SUẤT QUẢNG CÁO (/noi-bo/quang-cao)
 * ==================================================
 *
 *     node test/test-noi-bo-quang-cao.mjs
 *
 * Khánh 23/12/2026: "thêm 1 trang hiệu suất ads nhanh nữa nhé". Bất biến:
 *   1. Chỉ chủ xem: vai của trang = vai của mục menu = ['chu_so_huu'], trang chặn trước khi đọc số nào.
 *   2. Không đọc được khác với số 0: thiếu binding, hết giờ, Worker kia ném lỗi, sai khoảng ngày, một con số sai dạng
 *      → ok: false, không ném, không thành 0. Một mạng hỏng không kéo mạng kia hỏng theo.
 *   3. Phép tính: tổng chỉ cộng mạng đọc được; lượt chỉ đường null khi không đọc được Google; chưa có lượt thì không chia.
 *   4. Khách tự đặt bàn: theo ngày GỬI giờ Việt Nam; bỏ bàn đã hủy, bàn nhân viên nhập; lỗi thì ném.
 *   5. Trang chỉ xem: không POST, không JavaScript, không khóa hay địa chỉ API quảng cáo nào trong web; wrangler.toml
 *      gọi đúng Worker, đúng entrypoint.
 *   6. Đủ ba thứ tiếng.
 * Số trong file này là số thử, không phải số của quán.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';
import {
  VAI_XEM_QUANG_CAO, DUONG_QUANG_CAO, cacNgayBang, chuSo, chuTien, docDatBan, docQuangCao, linkNgayQc, moiLuot,
  ngayFacebook, ngayGoogle, tongNgayQuangCao,
} from '../../web/src/lib/quang-cao.ts';
import { MUC_NOI_BO } from '../../web/src/lib/dieu-huong-noi-bo.ts';
import { TRANG_BA_TIENG } from '../../web/src/lib/ngon-ngu-noi-bo.ts';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web');
const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — HIỆU SUẤT QUẢNG CÁO');
const trang = readFileSync(join(WEB, 'src', 'pages', 'noi-bo', 'quang-cao.astro'), 'utf8');

const TU = '2026-12-04', DEN = '2026-12-10', LUC = '2026-12-10T05:00:00.000Z';
const gg = (ngay, them = {}) => ({ ngay, chi: 200000, hien: 4000, bam: 50, bam_chi_duong: 8, bam_goi: 1, chi_duong_ghi_nhan: 9, dat_ban_ghi_nhan: 0, ...them });
const fb = (ngay, them = {}) => ({ ngay, chi: 90000, hien: 1500, bam: 12, tin_nhan: 3, ...them });
const tra = (them = {}) => ({
  tu: TU, den: DEN,
  google: { ok: true, dang_bat: 1, ngan_sach_ngay: 250000, theo_ngay: [gg('2026-12-09'), gg(DEN, { chi: 100000, bam: 0, bam_chi_duong: 0 })], luc: LUC },
  facebook: { ok: true, dang_bat: 0, ngan_sach_ngay: null, theo_ngay: [fb('2026-12-09')], luc: LUC }, ...them,
});
const noi = kq => ({ xem: async () => (typeof kq === 'function' ? kq() : kq) });
/** docQuangCao ghi console.error khi hỏng (nhật ký Cloudflare): ở đây là hỏng cố ý, không in ra. */
const im = async viec => { const cu = console.error; console.error = () => {}; try { return await viec(); } finally { console.error = cu; } };
const hongHet = s => s.google.ok === false && s.facebook.ok === false && ngayGoogle(s.google, DEN) === null && tongNgayQuangCao(s, DEN) === null;

await nhom('1 · CHỈ CHỦ XEM', async () => {
  const muc = MUC_NOI_BO.find(m => m.link === DUONG_QUANG_CAO);
  ok('Mục menu có thật, vai = VAI_XEM_QUANG_CAO = chủ', JSON.stringify(muc?.vai) === '["chu_so_huu"]' && JSON.stringify(VAI_XEM_QUANG_CAO) === '["chu_so_huu"]');
  const chan = trang.indexOf("if (!VAI_XEM_QUANG_CAO.includes(nhanSu.vai_tro)) return Astro.redirect('/noi-bo', 302);");
  ok('Trang đưa vai khác về /noi-bo TRƯỚC khi đọc số quảng cáo và đặt bàn',
    chan > 0 && chan < trang.indexOf('docQuangCao(env') && chan < trang.indexOf('docDatBan(client'));
});

await nhom('2 · KHÔNG ĐỌC ĐƯỢC KHÁC VỚI SỐ 0', async () => {
  const tot = await docQuangCao(noi(tra()), TU, DEN);
  ok('Đủ hai mạng: đọc được', tot.google.ok && tot.facebook.ok && ngayGoogle(tot.google, '2026-12-09').bam_chi_duong === 8);
  ok('Đọc được mà ngày không có dòng: số 0 thật', ngayGoogle(tot.google, '2026-12-05').chi === 0 && ngayFacebook(tot.facebook, DEN).chi === 0);
  let hoi = null;
  await docQuangCao({ xem: async k => { hoi = k; return tra(); } }, TU, DEN);
  ok('Hỏi đúng khoảng ngày', JSON.stringify(hoi) === JSON.stringify({ tu: TU, den: DEN }), JSON.stringify(hoi));
  for (const [ten, n] of [
    ['thiếu binding (undefined)', undefined], ['binding không có hàm xem', {}],
    ['Worker kia ném lỗi', noi(() => { throw new Error('boom'); })], ['trả null', noi(null)],
    ['trả số của khoảng ngày khác', noi(tra({ den: '2026-12-09' }))], ['treo quá hạn', { xem: () => new Promise(() => {}) }],
  ]) ok(`${ten} → cả hai mạng "chưa đọc được", không ném, không số nào`, hongHet(await im(() => docQuangCao(n, TU, DEN, 30))));
  for (const [ten, dong] of [
    ['chi là chữ', gg(DEN, { chi: '100000' })], ['chi âm', gg(DEN, { chi: -1 })], ['NaN', gg(DEN, { bam: NaN })],
    ['thiếu một cột', (({ bam_goi, ...d }) => d)(gg(DEN))], ['ngày sai dạng', gg('10/12/2026')], ['dòng null', null],
  ]) {
    const s = await docQuangCao(noi(tra({ google: { ...tra().google, theo_ngay: [dong] } })), TU, DEN);
    ok(`Google có dòng sai dạng (${ten}) → Google "chưa đọc được", Facebook vẫn đọc được`, s.google.ok === false && s.google.ly_do === 'loi' && s.facebook.ok === true);
  }
  for (const ly_do of ['chua_noi', 'het_quyen', 'loi']) {
    const s = await docQuangCao(noi(tra({ facebook: { ok: false, ly_do } })), TU, DEN);
    ok(`Facebook ${ly_do}: giữ đúng lý do, Google vẫn có số`, s.facebook.ly_do === ly_do && s.google.ok);
  }
  ok('Lý do lạ thành "loi"', (await docQuangCao(noi(tra({ facebook: { ok: false, ly_do: 'xyz' } })), TU, DEN)).facebook.ly_do === 'loi');
});

await nhom('3 · PHÉP TÍNH', async () => {
  const du = await docQuangCao(noi(tra()), TU, DEN);
  const t = tongNgayQuangCao(du, '2026-12-09');
  ok('Tổng ngày = Google + Facebook; chỉ đường chỉ của Google', t.chi === 290000 && t.bam === 62 && t.chi_duong === 8, JSON.stringify(t));
  const chiFb = await docQuangCao(noi(tra({ google: { ok: false, ly_do: 'loi' } })), TU, DEN);
  const f = tongNgayQuangCao(chiFb, '2026-12-09');
  ok('Không đọc được Google: tổng chỉ gồm Facebook, chỉ đường null chứ không 0', f.chi === 90000 && f.chi_duong === null, JSON.stringify(f));
  ok('Tiền mỗi lượt làm tròn đồng; 0 lượt hay null → null', moiLuot(100000, 3) === 33333 && moiLuot(100000, 0) === null && moiLuot(100000, null) === null);
  ok('Bảng 7 ngày, ngày đang xem trước, qua đầu tháng vẫn đúng',
    cacNgayBang('2026-12-03').join() === '2026-12-03,2026-12-02,2026-12-01,2026-11-30,2026-11-29,2026-11-28,2026-11-27');
  ok('Link hôm nay gọn, ngày khác có ?ngay=', linkNgayQc(DEN, DEN) === DUONG_QUANG_CAO && linkNgayQc('2026-12-09', DEN) === `${DUONG_QUANG_CAO}?ngay=2026-12-09`);
  ok('Tiền: 361.897 đ · 361,897 ₫', chuTien(361897, 'vi') === '361.897 đ' && chuTien(361897, 'en') === '361,897 ₫' && chuTien(361897, 'ko') === '361,897 ₫' && chuSo(1234.6, 'vi') === '1.235');
});

await nhom('4 · KHÁCH TỰ ĐẶT BÀN', async () => {
  const goi = [];
  const client = kq => {
    const b = { select: c => (goi.push(['select', c]), b), gte: (c, v) => (goi.push(['gte', c, v]), b), lt: (c, v) => (goi.push(['lt', c, v]), b), limit: async n => (goi.push(['limit', n]), kq) };
    return { from: ten => (goi.push(['from', ten]), b) };
  };
  const dat = (created_at, them = {}) => ({ created_at, trang_thai: 'cho_xac_nhan', nguoi_tao: null, utm_source: null, utm_medium: null, utm_campaign: null, ...them });
  const kq = await docDatBan(client({ error: null, data: [
    dat('2026-12-09T16:59:00+00:00', { utm_source: 'google', utm_medium: 'maps' }),   // 23:59 ngày 09 giờ Việt Nam
    dat('2026-12-09T17:01:00+00:00'),                                                  // 00:01 ngày 10
    dat('2026-12-10T03:00:00+00:00', { utm_source: 'Facebook' }), dat('2026-12-10T04:00:00+00:00', { utm_source: 'facebook' }),
    dat('2026-12-10T05:00:00+00:00', { trang_thai: 'da_huy' }), dat('2026-12-10T06:00:00+00:00', { nguoi_tao: 'nhan-vien' }),
  ] }), TU, DEN);
  ok('Ngày gửi theo giờ Việt Nam: 23:59 và 00:01 hai ngày khác nhau', kq.get('2026-12-09')?.so === 1 && kq.get(DEN)?.so === 3, JSON.stringify([...kq]));
  ok('Bỏ bàn đã hủy và bàn nhân viên nhập; gom nguồn không phân biệt hoa thường, không rõ nguồn cuối',
    JSON.stringify(kq.get(DEN)?.nguon) === JSON.stringify([{ ten: 'Facebook', so: 2 }, { ten: null, so: 1 }]), JSON.stringify(kq.get(DEN)));
  ok('Google Maps có tên riêng', kq.get('2026-12-09')?.nguon[0]?.ten === 'Google Maps');
  ok('Lọc đúng khoảng giờ Việt Nam', goi.some(g => g[0] === 'gte' && g[2] === `${TU}T00:00:00+07:00`) && goi.some(g => g[0] === 'lt' && g[2] === '2026-12-11T00:00:00+07:00'), JSON.stringify(goi));
  ok('Không lấy tên, số điện thoại khách', !/ho_ten|sdt|email|ghi_chu/.test(goi.find(g => g[0] === 'select')[1]));
  for (const [ten, tl] of [['database lỗi', { error: { message: 'x' }, data: null }], ['trả null', { error: null, data: null }], ['chạm trần số dòng', { error: null, data: Array.from({ length: 1000 }, () => dat(LUC)) }]]) {
    let nem = false;
    await docDatBan(client(tl), TU, DEN).catch(() => { nem = true; });
    ok(`${ten} → ném lỗi, không thành 0`, nem);
  }
});

await nhom('5 · TRANG CHỈ XEM, KHÔNG KHÓA NÀO Ở WEB', async () => {
  ok('Không form POST, không JavaScript', !/method="POST"|<script|client:/.test(trang));
  const toml = readFileSync(join(WEB, 'wrangler.toml'), 'utf8');
  ok('wrangler.toml: SO_QUANG_CAO → beeftown-google-ads, entrypoint SoQuangCao',
    /\[\[services\]\]\s+binding = "SO_QUANG_CAO"\s+service = "beeftown-google-ads"\s+entrypoint = "SoQuangCao"/.test(toml));
  const moiFile = d => readdirSync(d).flatMap(t => { const p = join(d, t); return statSync(p).isDirectory() ? moiFile(p) : [p]; });
  const lo = moiFile(join(WEB, 'src')).filter(p => /\.(ts|js|mjs|astro)$/.test(p) && /googleads\.googleapis\.com|developer-token|ads_read/.test(readFileSync(p, 'utf8')));
  ok('Không file nào trong web/src gọi thẳng API quảng cáo hay nhắc khóa của nó', lo.length === 0, lo.join(', '));
});

await nhom('6 · BA THỨ TIẾNG', async () => {
  ok('Trang nằm trong TRANG_BA_TIENG', TRANG_BA_TIENG.includes(DUONG_QUANG_CAO));
  const bang = trang.slice(trang.indexOf('const t = dich(nn, {'), trang.indexOf('\n});', trang.indexOf('const t = dich(nn, {')));
  const dem = n => [...bang.matchAll(new RegExp(`[{\\s]${n}: [\`'(]`, 'g'))].length;
  ok('Mỗi chuỗi có đủ vi, en, ko', dem('vi') > 30 && dem('vi') === dem('en') && dem('vi') === dem('ko'), `${dem('vi')} · ${dem('en')} · ${dem('ko')}`);
  ok('Không còn chữ có dấu nào nằm ngoài bảng chuỗi (phần dựng trang)', !/>[^<{]*[ạảãâấầậăắặđêếệôốộơớợưứựỉịọủụ][^<{]*</i.test(trang.slice(trang.indexOf('<NoiBo'), trang.indexOf('<style>'))));
});

process.exit(ketThuc('HIỆU SUẤT QUẢNG CÁO'));
