/**
 * BEEFTOWN — THỊT BÁN MỖI NGÀY (/noi-bo/thit-ban, migration 0137)
 * ===============================================================
 *
 *     node test/test-kho-thit-ban-ngay.mjs
 *
 * Khánh 23/12/2026: "viết 1 website nhỏ cho team biết là hôm nay bán được mỗi loại thịt bao nhiêu miếng và gram nào nhé
 * (mỗi ngày ấy)". Bất biến:
 *   1. Quyền: bảy vai người đang làm của ĐÚNG chi nhánh (chủ: mọi chi nhánh) đọc được; anon, người đã nghỉ, học viên,
 *      tài khoản máy, tài khoản không có nhan_su, chi nhánh khác: không. Kết quả không có tiền, không mã hóa đơn —
 *      vai không xem giá vẫn không đọc được bảng dòng bán.
 *   2. Đếm: dòng KG = một miếng, dù kho suy so_goi khác 1; cùng loại thịt nhiều cách viết tên gom một; hóa đơn hủy, món
 *      nấu, phí tẩm ướp không tính; miếng 0 đồng vẫn tính; món cân chưa ghép kho vẫn hiện; gói chưa có kg: "chưa rõ".
 *   3. Giờ Việt Nam: 23:50 và 00:10 thuộc hai ngày khác nhau; ngày không có thật, ngày mai → hôm nay.
 *   4. Mất mạng, chưa chạy 0137, lỗi 500: ném lỗi — trang nói "chưa đọc được", không bao giờ in số 0.
 *   5. Trang: chỉ xem (không POST), không tiền, câu đủ hai thứ tiếng, không JavaScript.
 */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, taoClientPg, UID, UID_MAY_IPOS, themMayIpos, datGioDatabase, traGioDatabase } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(GOC, 'web', 'src');
const TB = await import(pathToFileURL(join(SRC, 'lib', 'thit-ban.ts')).href);
const { VAI_NGUOI } = await import(pathToFileURL(join(SRC, 'lib', 'dieu-huong-noi-bo.ts')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — THỊT BÁN MỖI NGÀY (0137)');
const { db, cnA, cnB, duoi, duoiAnon } = await dungDatabase();
await themMayIpos(db, cnA, cnB);
const clientCua = await taoClientPg({ db, duoi, duoiAnon });

const UID_LA = '00000000-0000-4000-8000-0000000000aa';
const UID_HOC_VIEN = '00000000-0000-4000-8000-0000000000c9';
await db.query(`insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro, dang_lam) values ($1, $2, 'Học viên', 'hoc_vien', true)`,
  [UID_HOC_VIEN, cnA.id]);

const matHang = async (ma, ten, maCan) => (await db.query(
  `insert into kho_mat_hang (ma, ten, loai, dem_goi, don_vi_goi, ma_can) values ($1, $2, 'phan_cat', true, 'gói', $3) returning id`,
  [ma, ten, maCan])).rows[0].id;
const DE_SUON = await matHang('TB-DE-SUON', 'Dẻ sườn bò (Finger Ribs)', '1918');
const RIBEYE = await matHang('TB-RIBEYE', 'Đầu thăn ngoại (Ribeye)', '1911');

/** Một hóa đơn; dong: { ma, ten, dv, kg?, goi?, sl?, mh?, tt?, tien? } — raw giữ đơn vị như iPOS DW gửi. */
let soHd = 0;
async function hoaDon(luc, dong, { cn = cnA.id, huy = false } = {}) {
  const ma = `HD-TB-${++soHd}`;
  const raw = { sale_id: ma, sale_detail: dong.map((d, i) => ({ sale_detail_id: `${ma}-${i}`, item_id: d.ma, ...(d.dv ? { unit_id: d.dv } : {}) })) };
  const { rows: [h] } = await db.query(
    `insert into kho_ipos_hoa_don (chi_nhanh_id, ma_hd, bam, thoi_diem_ban, da_huy, raw) values ($1, $2, md5($2), $3::timestamptz, $4, $5::jsonb) returning id`,
    [cn, ma, luc, huy, JSON.stringify(raw)]);
  for (const [i, d] of dong.entries()) {
    await db.query(
      `insert into kho_ipos_dong (hoa_don_id, chi_nhanh_id, khoa_dong, thoi_diem_ban, ma_ipos, ten_ipos, so_kg, so_goi, so_luong, thanh_tien, mat_hang_id, trang_thai)
       values ($1, $2, $3, $4::timestamptz, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [h.id, cn, `${ma}-${i}`, luc, d.ma, d.ten, d.kg ?? null, d.goi ?? null, d.sl ?? d.kg ?? 1, d.tien ?? 100000, d.mh ?? null,
       d.tt ?? (d.mh ? 'thieu_hang' : 'chua_khop')]);
  }
}
const suon = (kg, them = {}) => ({ ma: '01918', ten: 'Dẻ sườn bò', dv: 'KG', kg, goi: 1, mh: DE_SUON, ...them });
const rib = (kg, them = {}) => ({ ma: '01911', ten: 'Đầu thăn ngoại (Ribeye)', dv: 'KG', kg, goi: 1, mh: RIBEYE, ...them });

await hoaDon('2026-12-22T20:17:00+07:00', [
  suon(0.11), suon(0.1), suon(0.11, { ten: 'Dẻ sườn bò (Finger Ribs) (beef ribs)', tien: 0 }), rib(0.12),
  { ma: 'ITEM-TAR', ten: 'Tartare bò hoa tuyết', dv: 'MON', tt: 'bo_qua' },
  { ma: 'ITEM-UOP', ten: 'Tẩm ướp sốt (Marinade)', dv: 'MON', sl: 0.18, tt: 'bo_qua' },
]);
// Kho suy 0,32 kg là hai gói theo kg trung bình — trên quầy vẫn là một miếng.
await hoaDon('2026-12-22T21:05:00+07:00', [rib(0.32, { goi: 2, tt: 'da_ghi' })]);
await hoaDon('2026-12-22T21:30:00+07:00', [suon(0.5), rib(0.5)], { huy: true });
await hoaDon('2026-12-22T19:00:00+07:00', [suon(0.7)], { cn: cnB.id });

const goi = (uid, cn, ngay) => duoi(uid, `select kho_thit_ban_ngay($1, $2::date) as kq`, [cn, ngay]);
const mon = (kq, ten) => kq?.mon?.find(m => m.ten === ten);
const gamCua = m => (m?.gam ?? []).map(g => `${g.gam}x${g.so_mieng}`).join(' ');

// ===========================================================================
await nhom('1 · QUYỀN — BẢY VAI NGƯỜI CỦA CHI NHÁNH, KHÔNG TIỀN', async () => {
  for (const [ten, uid] of [['Chủ', UID.chu], ['Quản lý', UID.qlA], ['Thu ngân', UID.thuNganA], ['Marketing', UID.mktA],
    ['Thủ kho', UID.thuKhoA], ['NV quầy', UID.nvQuayA], ['Kế toán', UID.keToanA]]) {
    const r = await goi(uid, cnA.id, '2026-12-22');
    ok(`${ten}: đọc được, đúng 5 miếng`, r.loi === null && r.rows[0].kq.mon.reduce((c, m) => c + m.so_mieng, 0) === 5, r.loi ?? JSON.stringify(r.rows[0].kq.mon));
  }
  for (const [ten, uid, cn] of [['Quản lý chi nhánh khác', UID.qlB, cnA.id], ['Thu ngân Q1 hỏi số của Q7', UID.thuNganA, cnB.id],
    ['Người đã nghỉ', UID.nghiViec, cnA.id], ['Không có nhan_su', UID_LA, cnA.id], ['Học viên', UID_HOC_VIEN, cnA.id],
    ['Máy iPOS', UID_MAY_IPOS.mayIposA, cnA.id], ['Không gửi chi nhánh', UID.chu, null]]) {
    const r = await goi(uid, cn, '2026-12-22');
    ok(`${ten}: bị từ chối`, /Không có quyền xem số thịt bán/.test(r.loi ?? ''), r.loi ?? JSON.stringify(r.rows));
  }
  const an = await duoiAnon(`select kho_thit_ban_ngay($1, '2026-12-22')`, [cnA.id]);
  ok('anon: không gọi được hàm', /permission denied/.test(an.loi ?? ''), an.loi ?? '');
  const chu = JSON.stringify((await goi(UID.chu, cnA.id, '2026-12-22')).rows[0].kq);
  ok('Kết quả không có tiền, không mã hóa đơn', !/tien|gia|HD-TB|ma_hd|100000/.test(chu), chu);
  const bang = await duoi(UID.nvQuayA, `select count(*)::int as n from kho_v_ipos_dong`);
  ok('NV quầy vẫn không đọc được dòng bán có tiền (RLS xem_gia không đổi)', bang.loi !== null || bang.rows[0].n === 0, JSON.stringify(bang));
});

// ===========================================================================
await nhom('2 · ĐẾM ĐÚNG MIẾNG, ĐÚNG GRAM', async () => {
  const kq = (await goi(UID.nvQuayA, cnA.id, '2026-12-22')).rows[0].kq;
  ok('Dẻ sườn: 3 miếng, 0,32 kg, 100 g × 1 và 110 g × 2 — hai cách viết tên gom một, miếng 0 đồng vẫn tính',
    mon(kq, 'Dẻ sườn bò (Finger Ribs)')?.so_mieng === 3 && Number(mon(kq, 'Dẻ sườn bò (Finger Ribs)').tong_kg) === 0.32
    && gamCua(mon(kq, 'Dẻ sườn bò (Finger Ribs)')) === '100x1 110x2', JSON.stringify(kq.mon));
  ok('Ribeye 320 g là MỘT miếng dù kho suy so_goi = 2', gamCua(mon(kq, 'Đầu thăn ngoại (Ribeye)')) === '120x1 320x1', gamCua(mon(kq, 'Đầu thăn ngoại (Ribeye)')));
  ok('Món nấu và phí tẩm ướp không tính; loại nhiều miếng đứng trước', kq.mon.map(m => m.ten).join('|') === 'Dẻ sườn bò (Finger Ribs)|Đầu thăn ngoại (Ribeye)', kq.mon.map(m => m.ten).join('|'));
  ok('Hóa đơn hủy không tính: 2 hóa đơn, cuối lúc 21:05', kq.so_hoa_don === 2 && Date.parse(kq.hoa_don_cuoi) === Date.parse('2026-12-22T21:05:00+07:00'), JSON.stringify([kq.so_hoa_don, kq.hoa_don_cuoi]));

  await hoaDon('2026-12-20T20:00:00+07:00', [
    { ma: '01999', ten: 'Wagyu A5', dv: 'KG', sl: 0.15 },                                      // món cân mới, chưa ghép
    { ma: '01998', ten: 'Hàng cân không phải thịt', dv: 'KG', sl: 0.2, tt: 'bo_qua' },          // đã đánh dấu không phải hàng kho
    { ma: 'ITEM-GOI', ten: 'Ribeye gói', dv: 'GOI', sl: 2, goi: 2, mh: RIBEYE },                // bán theo gói, chưa có kg
    { ma: 'ITEM-GOI', ten: 'Ribeye gói', dv: 'GOI', sl: 2, goi: 2, kg: 0.5, mh: RIBEYE, tt: 'da_ghi' },
    { ma: 'ITEM-KHAN', ten: 'Khăn lạnh', dv: 'CAI', sl: 3 },
    { ma: '01918', ten: 'Dẻ sườn bò', kg: 0.13, goi: 1, mh: DE_SUON },                          // raw không có đơn vị
  ]);
  const k2 = (await goi(UID.qlA, cnA.id, '2026-12-20')).rows[0].kq;
  ok('Món cân kho chưa ghép vẫn hiện, bằng tên iPOS: Wagyu A5 150 g', gamCua(mon(k2, 'Wagyu A5')) === '150x1', JSON.stringify(k2.mon));
  ok('Món cân đã đánh dấu "Không phải hàng kho", khăn lạnh: không hiện', k2.mon.length === 3, k2.mon.map(m => m.ten).join('|'));
  ok('Bán theo gói: 2 gói 250 g, 2 gói chưa có kg → "chưa rõ" (null) xếp cuối, không đoán', gamCua(mon(k2, 'Đầu thăn ngoại (Ribeye)')) === '250x2 nullx2', gamCua(mon(k2, 'Đầu thăn ngoại (Ribeye)')));
  ok('Dòng có kg mà raw thiếu đơn vị: vẫn là một miếng cân', gamCua(mon(k2, 'Dẻ sườn bò (Finger Ribs)')) === '130x1', gamCua(mon(k2, 'Dẻ sườn bò (Finger Ribs)')));

  const t = TB.tongNgay([{ ten: 'a', so_mieng: 1, tong_kg: 0.1, gam: [] }, { ten: 'b', so_mieng: 2, tong_kg: 0.2, gam: [] }]);
  ok('Cộng cả ngày: 0,1 + 0,2 = 0,3 kg đúng', t.soMieng === 3 && t.kg === 0.3, JSON.stringify(t));
  const { rows: soat } = await db.query(`select * from kho_doi_soat_ton()`);
  ok('kho_doi_soat_ton() rỗng', soat.length === 0, JSON.stringify(soat));
});

// ===========================================================================
await nhom('3 · GIỜ VIỆT NAM VÀ Ô CHỌN NGÀY', async () => {
  await hoaDon('2026-12-10T23:50:00+07:00', [suon(0.15)]);
  await hoaDon('2026-12-11T00:10:00+07:00', [suon(0.16)]);
  const a = (await goi(UID.qlA, cnA.id, '2026-12-10')).rows[0].kq, b = (await goi(UID.qlA, cnA.id, '2026-12-11')).rows[0].kq;
  ok('23:50 ngày 10 thuộc ngày 10, 00:10 thuộc ngày 11', gamCua(a.mon[0]) === '150x1' && gamCua(b.mon[0]) === '160x1', JSON.stringify([a.mon, b.mon]));
  await datGioDatabase(db, '2026-12-11T00:10:00+07:00');
  const hn = await duoi(UID.qlA, `select kho_thit_ban_ngay($1) as kq`, [cnA.id]);
  await traGioDatabase(db);
  ok('Không gửi ngày lúc 00:10 → ngày Việt Nam đang chạy (11/12), không phải ngày UTC', hn.rows?.[0].kq.ngay === '2026-12-11', JSON.stringify(hn));
  const rong = (await goi(UID.qlA, cnA.id, '2026-11-30')).rows[0].kq;
  ok('Ngày không có hóa đơn: mon rỗng, 0 hóa đơn, không có giờ cuối', rong.mon.length === 0 && rong.so_hoa_don === 0 && rong.hoa_don_cuoi === null, JSON.stringify(rong));

  const H = '2026-12-23';
  for (const [v, ra] of [['2026-12-22', '2026-12-22'], [null, H], ['', H], ['2026-02-31', H], ['22/12/2026', H], ['2026-12-24', H], ['2026-12-22T10:00', H], ["2026-12-22' or 1=1", H]]) {
    ok(`docNgayXem(${JSON.stringify(v)}) = ${ra}`, TB.docNgayXem(v, H) === ra, TB.docNgayXem(v, H));
  }
  ok('Hôm nay: không có nút ngày sau; qua tháng đúng', TB.ngayHaiBen(H, H).sau === null && TB.ngayHaiBen('2026-12-01', H).truoc === '2026-11-30' && TB.ngayHaiBen('2026-12-22', H).sau === H);
  ok('Hôm nay là đường dẫn gọn (lưu lại thì ngày nào mở cũng ra ngày đó)', TB.linkNgay(H, H) === '/noi-bo/thit-ban' && TB.linkNgay('2026-12-22', H) === '/noi-bo/thit-ban?ngay=2026-12-22');
  ok('Thứ trong tuần: 23/12/2026 là thứ tư, 20/12/2026 là Chủ nhật', TB.thuTrongTuan(H) === 3 && TB.thuTrongTuan('2026-12-20') === 0);
});

// ===========================================================================
await nhom('4 · ĐỌC QUA THƯ VIỆN WEB, MẤT MẠNG KHÔNG THÀNH SỐ 0', async () => {
  const a = await TB.docThitBan(clientCua(UID.thuNganA), cnA.id, '2026-12-22');
  ok('Thu ngân đọc qua docThitBan: 5 miếng, 0,76 kg', TB.tongNgay(a.mon).soMieng === 5 && TB.tongNgay(a.mon).kg === 0.76, JSON.stringify(TB.tongNgay(a.mon)));
  const c = await TB.docThitBan(clientCua(UID.chu), null, '2026-12-22');
  ok('Chủ (không gắn chi nhánh): chi nhánh đầu tiên', TB.tongNgay(c.mon).soMieng === 5);
  const nem = async f => { try { await f(); return null; } catch (e) { return e?.message ?? String(e); } };
  const gia = kq => ({ rpc: async () => kq });
  ok('Chưa chạy 0137 (PGRST202): ném lỗi', await nem(() => TB.docThitBan(gia({ data: null, error: { message: 'Could not find the function', code: 'PGRST202' } }), 'x', '2026-12-22')) !== null);
  ok('Mất mạng (fetch ném): ném lỗi', await nem(() => TB.docThitBan({ rpc: async () => { throw new Error('fetch failed'); } }, 'x', '2026-12-22')) === 'fetch failed');
  ok('Trả lời rỗng hay sai ngày: ném lỗi, không thành "0 miếng"',
    await nem(() => TB.docThitBan(gia({ data: null, error: null }), 'x', '2026-12-22')) !== null
    && await nem(() => TB.docThitBan(gia({ data: { ngay: '2026-12-21', mon: [] }, error: null }), 'x', '2026-12-22')) !== null);
});

// ===========================================================================
await nhom('5 · BA THỨ TIẾNG: TÊN LOẠI THỊT, NGÀY, NÚT CHỌN TIẾNG', async () => {
  const { tenLoai, chuNgay } = await import('../../web/src/lib/thit-ban.ts');
  const { TRANG_BA_TIENG, chonTiengHan, laNgonNguNB, linkBaTieng, nnBaTiengCua } = await import('../../web/src/lib/ngon-ngu-noi-bo.ts');
  // Tên đúng như danh mục kho production (23/12/2026).
  for (const [ten, en, ko] of [
    ['Dẻ sườn bò (Finger Ribs)', 'Finger Ribs', '갈비살 (Finger Ribs)'],
    ['Đầu thăn ngoại (Ribeye)', 'Ribeye', '꽃등심 (Ribeye)'],
    ['Diềm thăn bò (Outside Skirt)', 'Outside Skirt', '안창살 (Outside Skirt)'],
    ['Nạc vai bò (Chuck Eye Roll)', 'Chuck Eye Roll', '윗등심 (Chuck Eye Roll)'],
    ['Lõi vai bò nguyên gân (Oyster Blade)', 'Oyster Blade', '부채살 (Oyster Blade)'],
    ['Lõi vai bò (Flat Iron)', 'Flat Iron', '플랫아이언 (Flat Iron)'],
  ]) ok(`${ten} → ${en} · ${ko}`, tenLoai(ten, 'vi') === ten && tenLoai(ten, 'en') === en && tenLoai(ten, 'ko') === ko, `${tenLoai(ten, 'en')} · ${tenLoai(ten, 'ko')}`);
  ok('Tên không có trong bảng: giữ nguyên, không đoán', ['en', 'ko'].every(n => tenLoai('Wagyu A5', n) === 'Wagyu A5') && tenLoai('Bò vụn xay (Ground Beef)', 'ko') === 'Bò vụn xay (Ground Beef)');
  const ngay = n => Object.values(chuNgay('2026-05-03', n)).join(' · ');
  ok('Ngày: 03/05/2026 · 3 May 2026 · 2026년 5월 3일', ngay('vi') === '03/05 · 03/05/2026' && ngay('en') === '3 May · 3 May 2026' && ngay('ko') === '5월 3일 · 2026년 5월 3일', [ngay('vi'), ngay('en'), ngay('ko')].join(' | '));
  ok('?nn=ko chỉ nhận ở trang có đủ ba thứ tiếng; các màn khác vẫn hai thứ tiếng',
    TRANG_BA_TIENG.includes('/noi-bo/thit-ban') && chonTiengHan('ko', '/noi-bo/thit-ban') && !chonTiengHan('ko', '/noi-bo/kho') && !chonTiengHan('en', '/noi-bo/thit-ban') && !laNgonNguNB('ko'));
  const nut = linkBaTieng(new URL('https://x.test/noi-bo/thit-ban?ngay=2026-12-22'));
  ok('Ba nút giữ nguyên ngày đang xem', nut.map(m => m.link).join() === ['vi', 'en', 'ko'].map(n => `/noi-bo/thit-ban?ngay=2026-12-22&nn=${n}`).join(), nut.map(m => m.link).join());
  const xem = (han, nn) => nnBaTiengCua({ locals: { nn }, cookies: { get: k => (k === 'nb_tieng_han' && han ? { value: han } : undefined) } });
  ok('Điện thoại nhớ tiếng Hàn; chưa chọn thì theo tiếng của khu nội bộ', xem('1', 'en') === 'ko' && xem(null, 'en') === 'en' && xem(null, undefined) === 'vi' && xem('la', 'vi') === 'vi');
});

await nhom('6 · TRANG CHỈ XEM', async () => {
  const s = readFileSync(join(SRC, 'pages', 'noi-bo', 'thit-ban.astro'), 'utf8');
  ok('Không form POST, không JavaScript', !/method="POST"|<script|client:/.test(s));
  ok('Không đọc tiền', !/thanh_tien|dinhDangTien/.test(s));
  ok('Lỗi đọc đi nhánh "chưa đọc được" TRƯỚC nhánh "chưa có hóa đơn"', s.indexOf('{!so ? (') > 0 && s.indexOf('{t.khongDoc}') < s.indexOf('so.mon.length === 0'));
  ok('Chỉ tự tải lại khi đang xem hôm nay', /\{laHomNay && <meta slot="dau" http-equiv="refresh"/.test(s));
  const { rows: vai } = await db.query(`select unnest(enum_range(null::vai_tro))::text as v`);
  const dung = [];
  for (const { v } of vai) {
    const uid = crypto.randomUUID();
    await db.query(`insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro, dang_lam) values ($1, $2, 'Thử vai', $3::vai_tro, true)`, [uid, v === 'chu_so_huu' ? null : cnA.id, v]);
    if ((await goi(uid, cnA.id, '2026-12-22')).loi === null) dung.push(v);
  }
  ok('Vai của menu = đúng các vai database cho đọc', JSON.stringify(dung.sort()) === JSON.stringify([...VAI_NGUOI].sort()), dung.join(', '));
});

process.exit(ketThuc('THỊT BÁN MỖI NGÀY'));
