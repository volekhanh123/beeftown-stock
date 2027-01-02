/**
 * BEEFTOWN — MUA THỊT VỀ: CỘNG VAT VÀO TỔNG TIỀN (0141)
 * =====================================================
 *
 *     node test/test-mua-thit-vat.mjs
 *
 * Giá gói chưa gồm VAT; trước 0141 trang chuyển khách sang VNPay với đúng tạm tính. Giữ một điều: số khách thấy trên
 * trang (vi, en, ko) = số lưu trong đơn = số mở VNPay = số hộp thư ghi. Theo 9 mục "xong":
 *
 *   1. quyen — anon gọi được mua_thit_thue_suat và tao_don_mua_thit; authenticated không; ràng buộc chặn tiền thuế sai.
 *   2. bam-hai-lan — gửi lại cùng mã → đơn cũ, cùng tiền thuế; trả đủ tổng → không mở lần trả mới; trả đúng tạm tính
 *      (thiếu thuế) → vẫn mở được.
 *   3. gio-vn — thuế suất đổi đúng ngày 01/01/2027 theo ngày Việt Nam.
 *   4. chu-va-so — phép làm tròn của database và của web cho cùng số đồng; số nguyên đồng.
 *   5. mat-mang — đọc thuế suất lỗi → menu 'loi' (không bán thiếu thuế); database chưa có hàm → null, như trước 0141.
 *   6. ton-kho — không đụng kho.
 *   7. cau-chu — không câu raise mới (dùng lại "Giá vừa đổi…"); tên tiếng Hàn mới đi qua được bộ chặn chữ của trang.
 *   8. migration — không câu delete; đơn đặt kiểu cũ (không tham số thuế) vẫn ghi được, tiền thuế 0.
 *   9. dich-vu-ngoai — IPN của VNPay so với tổng đã có VAT: đúng tổng → 00, đúng tạm tính → 04.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dungDatabase, taoBoDem, maGui, UID } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIB = join(GOC, 'web', 'src', 'lib');
const SQL_0141 = readFileSync(join(GOC, 'crm', 'supabase', 'migrations', '0141_mua_thit_vat.sql'), 'utf8');
const DON = await import(join(LIB, 'don-mua-thit.ts'));
const MTV = await import(join(LIB, 'mua-thit-ve.ts'));
const DH = await import(join(LIB, 'dat-hang-mua-thit.ts'));
const TLT = await import(join(LIB, 'tro-ly-trang.ts'));
const { CHO_TRONG } = await import(join(LIB, 'cho-trong.ts'));
const { CHINH_SACH } = await import(join(LIB, 'chinh-sach.ts'));

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — MUA THỊT VỀ: CỘNG VAT (0141)');
const { db, cnA, duoi, duoiAnon } = await dungDatabase();
const BA = ['vi', 'en', 'ko'];
const mot = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const goi = async (uid, sql, p = []) => {
  const r = await (uid === 'anon' ? duoiAnon(sql, p) : duoi(uid, sql, p));
  return { ...r, kq: r.rows?.[0]?.r };
};
const vi = r => (r.loi ? `${r.ma}: ${r.loi}` : JSON.stringify(r.kq ?? r.rows)?.slice(0, 300));
const nghi = () => new Promise(xong => setTimeout(xong, 3));

const UID_MAY = '00000000-0000-4000-8000-0000000000e1';
await db.query(`insert into nhan_su (auth_uid, chi_nhanh_id, ho_ten, vai_tro, dang_lam) values ($1, $2, 'Máy VNPay', 'may_vnpay', true)`, [UID_MAY, cnA.id]);

/** client giả của supabase-js chạy thẳng vào database thử dưới vai anon (khuôn test-mua-thit-khong-giao-dong-lanh). */
const goiDb = [];
const anon = {
  rpc: async (ham, ts = {}) => {
    goiDb.push({ ham, ts });
    const ten = Object.keys(ts);
    const bang = ham === 'mua_thit_ve_cong_khai';
    const r = await duoiAnon(`select ${bang ? '*' : `${ham}(${ten.map((t, i) => `${t} := $${i + 1}`).join(', ')}) as r`}`
      + (bang ? ` from ${ham}(${ten.map((t, i) => `${t} := $${i + 1}`).join(', ')})` : ''),
      ten.map(t => (ts[t] && typeof ts[t] === 'object' ? JSON.stringify(ts[t]) : ts[t])));
    if (r.loi) return { data: null, error: { code: r.ma ?? 'P0001', message: r.loi } };
    return { data: bang ? r.rows : r.rows[0].r, error: null };
  },
};

let MENU, SUAT;
await nhom('0 · TIỀN ĐỀ — hai sản phẩm giá 373.500 và 208.500 đ, kênh mở', async () => {
  for (const [ma, ten, gia] of [['chuck-eye-roll', 'Chuck Eye Roll', 373500], ['rib-finger', 'Rib Finger', 208500]]) {
    const mh = await mot(`insert into kho_mat_hang (ma, ten, loai, dem_goi, gia_ban_kg) values ($1, $1, 'phan_cat', false, $2) returning id`, [ma.toUpperCase(), 2_490_000]);
    const sp = (await goi(UID.chu, `select ban_le_tao_san_pham($1, $2, $3, 'thit', 'theo_can') as r`, [maGui(), ma, ten])).kq?.id;
    const doc = async () => { await nghi(); return (await goi(UID.chu, `select ban_le_danh_sach(null, $1) as r`, [sp])).kq?.[0]; };
    let x = await doc();
    const l = await goi(UID.chu, `select ban_le_luu_san_pham($1, $2::timestamptz, $3::jsonb) as r`, [sp, x.updated_at, JSON.stringify({
      mat_hang_id: mh.id, trang_thai: 'dang_ban', bao_quan: 'mat', goi: [{ so_gam: 150, gia_rieng: gia }] })]);
    x = await doc();
    const c = await goi(UID.chu, `select ban_le_chot_gia($1, $2::timestamptz, $3::jsonb) as r`, [sp, x.updated_at, JSON.stringify(x.gia_de_chot)]);
    if (l.kq?.ok !== true || c.kq?.ok !== true) ok(`Dựng ${ma}`, false, `${vi(l)} · ${vi(c)}`);
  }
  await db.query(`update ban_le_san_pham set mo_ta_vi = 'Thịt đậm vị.', ten_ko = '윗등심', mo_ta_ko = '소고기 향이 진하고 마블링이 있는 윗등심이에요.' where ma = 'chuck-eye-roll'`);
  await goi(UID.chu, `select dat_noi_dung('hien_mua_thit_ve', p_bool := true, p_cong_bo := true) as r`);
  MENU = await MTV.docMuaThitVeCoThue('vi', anon);
  SUAT = (await mot(`select mua_thit_thue_suat() as n`)).n;
  ok('Menu đọc được hai sản phẩm kèm thuế suất hôm nay', MENU.tinhTrang === 'co' && MENU.sanPham.length === 2 && MENU.thuePhanTram === SUAT, JSON.stringify(MENU).slice(0, 300));
});

await nhom('1 · THUẾ SUẤT (gio-vn, quyen)', async () => {
  const s = await mot(`select mua_thit_thue_suat('2026-12-29') a, mua_thit_thue_suat('2026-12-31') b, mua_thit_thue_suat('2027-01-01') c, mua_thit_thue_suat('2027-06-30') d`);
  ok('8% tới hết 31/12/2026, 10% từ 01/01/2027', JSON.stringify(s) === JSON.stringify({ a: 8, b: 8, c: 10, d: 10 }), JSON.stringify(s));
  ok('Không tham số = ngày hôm nay ở Việt Nam', (await mot(`select mua_thit_thue_suat() = mua_thit_thue_suat(hom_nay_vn()) as x`)).x === true && /coalesce\(p_ngay, hom_nay_vn\(\)\)/.test(SQL_0141));
  const q = await mot(`select has_function_privilege('anon','mua_thit_thue_suat(date)','execute') a, has_function_privilege('authenticated','mua_thit_thue_suat(date)','execute') b`);
  ok('anon gọi được, authenticated không', q.a === true && q.b === false, JSON.stringify(q));
});

await nhom('2 · MỘT SỐ TIỀN Ở MỌI NƠI, BA THỨ TIẾNG', async () => {
  let ip = 10;
  for (const nn of BA) {
    const menu = await MTV.docMuaThitVeCoThue(nn, anon);
    const { gio } = DON.docGio([['chuck-eye-roll_150', '2'], ['rib-finger_150', '3']], menu.sanPham);
    const don = DON.tinhDon(gio, menu.sanPham, 0, menu.thuePhanTram);
    const f = new FormData();
    const ma = maGui();
    for (const [k, v] of [['ma_gui', ma], ['ho_ten', 'Khách Thử'], ['sdt', `091200000${++ip % 10}`], ['dia_chi', '45 Lê Lợi, Quận 1'],
      ['chuck-eye-roll_150', '2'], ['gia_chuck-eye-roll_150', '373500'], ['rib-finger_150', '3'], ['gia_rib-finger_150', '208500'],
      ['thue_phan_tram', String(menu.thuePhanTram)], ['dong_y', 'co']]) f.set(k, v);
    const kq = await DH.guiDonMuaThit(anon, DH.docDonGui(f), `198.51.100.${ip}`, nn);
    const luu = await mot(`select tam_tinh, tien_thue, thue_phan_tram, ngon_ngu from don_mua_thit where ma_gui = $1`, [ma]);
    const vnpay = await DH.moTraTienVnpay(anon, ma, nn);
    const hop = (await duoi(UID.chu, `select * from don_mua_thit_danh_sach('cho') where ma_don = $1`, [kq.ma])).rows?.[0];
    const the = TLT.theDon([{ khoa: 'chuck-eye-roll_150', so_goi: 2, ten: '' }, { khoa: 'rib-finger_150', so_goi: 3, ten: '' }], menu.sanPham, nn, menu.thuePhanTram);
    ok(`${nn}: 2 × 373.500 + 3 × 208.500 = ${DON.dinhDangTien(don.tamTinh)}, VAT ${SUAT}% ${DON.dinhDangTien(don.tienThue)}, tổng ${DON.dinhDangTien(don.tong)} — trang = đơn lưu = VNPay = hộp thư = thẻ trong khung chat`,
       kq.ok === true && don.tamTinh === 1372500 && don.tienThue === 1372500 * SUAT / 100 && don.tong === don.tamTinh + don.tienThue
         && luu.tam_tinh === don.tamTinh && luu.tien_thue === don.tienThue && luu.thue_phan_tram === SUAT && luu.ngon_ngu === nn
         && vnpay.ok === true && vnpay.soTien === don.tong && Number(hop?.tam_tinh) + Number(hop?.tien_thue) === don.tong && the.tong === don.tong,
       JSON.stringify({ kq, don: [don.tamTinh, don.tienThue, don.tong], luu, vnpay, hop: [hop?.tam_tinh, hop?.tien_thue], the: the.tong }));
  }
  const le = [];
  for (const pt of [0, 5, 8, 10]) for (const t of [1, 6, 7, 13, 105, 119, 373500, 208500, 1369500, 99999999]) {
    const { r } = await mot(`select round($1::bigint * $2::int / 100.0)::bigint as r`, [t, pt]);
    if (r !== DON.tinhThue(t, pt)) le.push([t, pt, r]);
  }
  ok('Web và database làm tròn như nhau (cả số lẻ, 0%, 5%, 8%, 10%)', le.length === 0, JSON.stringify(le));
});

await nhom('3 · TỪ CHỐI, GỬI LẠI, ĐƠN KIỂU CŨ (bam-hai-lan, migration)', async () => {
  const SQL = `select tao_don_mua_thit($1::uuid, 'q1', 'Khách Thử', $2, '45 Lê Lợi, Quận 1', null, '{"chuck-eye-roll_150": 2}', '{"chuck-eye-roll_150": 373500}', 'ko', $3::inet, null, $4::int) as r`;
  const sai = await goi('anon', SQL, [maGui(), '0913000001', '203.0.113.1', SUAT === 8 ? 10 : 8]);
  ok('Thuế suất khách đã thấy khác hôm nay (trang mở qua nửa đêm 31/12) → "Giá vừa đổi, vui lòng tải lại trang…", không ghi đơn',
     /^Giá vừa đổi, vui lòng tải lại trang/.test(sai.loi ?? '') && !/raise exception 'Thuế/.test(SQL_0141), vi(sai));
  const g = maGui();
  const a = await goi('anon', SQL, [g, '0913000002', '203.0.113.2', SUAT]);
  const b = await goi('anon', SQL, [g, '0913000002', '203.0.113.2', SUAT]);
  ok('Gửi lại cùng mã → đơn cũ, cùng tạm tính và tiền thuế', a.kq?.da_co === false && b.kq?.da_co === true && b.kq.ma_don === a.kq.ma_don
     && b.kq.tam_tinh === 747000 && b.kq.tien_thue === 747000 * SUAT / 100 && a.kq.tien_thue === b.kq.tien_thue, `${vi(a)} · ${vi(b)}`);

  const TONG = 747000 + 747000 * SUAT / 100;
  const m1 = await goi('anon', `select mua_thit_mo_vnpay($1::uuid) as r`, [g]);
  const ipn = (ma, tien) => goi(UID_MAY, `select vnpay_ghi_ipn($1, $2::bigint, '00', '00', '14151617', 'NCB', '2026-12-29T10:15:30+07:00'::timestamptz) as r`, [ma, tien]);
  const thieu = await ipn(m1.kq?.ma_giao_dich, 747000);
  ok('IPN báo đúng tạm tính (thiếu thuế) → sai số tiền, đơn chưa tính là đã trả', JSON.stringify(thieu.kq ?? '').includes('sai_tien') || /04/.test(JSON.stringify(thieu.kq ?? '')), vi(thieu));
  const du = await ipn(m1.kq?.ma_giao_dich, TONG);
  const m2 = await goi('anon', `select mua_thit_mo_vnpay($1::uuid) as r`, [g]);
  ok(`IPN đủ ${DON.dinhDangTien(TONG)} → đã trả; mở lại không ra lần trả mới`, m1.kq?.so_tien === TONG && !du.loi && m2.kq?.da_tra === true && m2.kq?.so_tien === TONG, `${vi(du)} · ${vi(m2)}`);
  const ve = await goi(UID_MAY, `select vnpay_ghi_ve($1, '00') as r`, [m1.kq?.ma_giao_dich]);
  ok('Khách về trang kết quả: đơn đã trả đủ', ve.kq?.don_da_tra === true, vi(ve));

  const cu = maGui();
  const c = await goi('anon', `select tao_don_mua_thit($1::uuid, 'q1', 'Khách Thử', '0913000003', '45 Lê Lợi, Quận 1', null, '{"chuck-eye-roll_150": 1}', '{"chuck-eye-roll_150": 373500}', 'vi', '203.0.113.3'::inet) as r`, [cu]);
  const cl = await mot(`select thue_phan_tram, tien_thue from don_mua_thit where ma_gui = $1`, [cu]);
  const cm = await goi('anon', `select mua_thit_mo_vnpay($1::uuid) as r`, [cu]);
  ok('Bản web cũ (không gửi thuế suất): đơn vẫn ghi, thuế null và 0, VNPay mở đúng tạm tính', c.loi === null && cl.thue_phan_tram === null && cl.tien_thue === 0 && cm.kq?.so_tien === 373500, `${vi(c)} · ${JSON.stringify(cl)} · ${vi(cm)}`);
  let loi = null;
  try { await db.query(`update don_mua_thit set tien_thue = 1 where ma_gui = $1`, [cu]); } catch (e) { loi = e.message; }
  ok('Ràng buộc don_mua_thit_thue chặn tiền thuế không khớp thuế suất', /don_mua_thit_thue/.test(loi ?? ''), String(loi));
  ok('0141 không có câu delete', !/\bdelete\s+from\b/i.test(SQL_0141.replace(/--[^\n]*/g, '')));
});

await nhom('4 · ĐỌC THUẾ SUẤT LỖI HAY CHƯA CÓ (mat-mang)', async () => {
  const dong = (await duoiAnon(`select * from mua_thit_ve_cong_khai('vi', 'q1')`)).rows;
  const voi = thue => ({ rpc: async ham => (ham === 'mua_thit_ve_cong_khai' ? { data: dong, error: null } : thue()) });
  const goc = console.error; const log = []; console.error = (...a) => log.push(a.join(' '));
  try {
    const cu = await MTV.docMuaThitVeCoThue('vi', voi(async () => ({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } })));
    ok('Database chưa chạy 0141 (PGRST202) → menu vẫn có, thuế suất null, không log lỗi', cu.tinhTrang === 'co' && cu.thuePhanTram === null && log.length === 0, JSON.stringify([cu.tinhTrang, cu.thuePhanTram, log]));
    const xau = [];
    for (const [ten, f] of [['lỗi 500', async () => ({ data: null, error: { code: 'XX000', message: 'lỗi' } })], ['ném', async () => { throw new Error('fetch failed'); }],
      ['trả chữ', async () => ({ data: 'tám', error: null })], ['trả 80', async () => ({ data: 80, error: null })], ['trả null', async () => ({ data: null, error: null })]]) {
      const m = await MTV.docMuaThitVeCoThue('vi', voi(f));
      if (m.tinhTrang !== 'loi' || MTV.trangThaiMuaThit(true, m) !== 'loi') xau.push(ten);
    }
    const treo = await MTV.docMuaThitVeCoThue('vi', voi(() => new Promise(() => {})), 50);
    ok('Lỗi, ném, số lạ, im lặng → trang "chưa tải được", không bán với tổng thiếu thuế', xau.length === 0 && treo.tinhTrang === 'loi' && log.length === 6, JSON.stringify([xau, treo.tinhTrang, log.length]));
  } finally { console.error = goc; }
  const d = DH.docDonGui(new FormData());
  ok('Form không có ô thuế suất → null (không gửi tham số mới); ô bị sửa thành 80, -1, "8.0" → null', d.thuePhanTram === null
     && ['80', '-1', '8.0', '', '08'].every(v => DON.docThuePhanTram(v) === null) && DON.docThuePhanTram('8') === 8 && DON.docThuePhanTram('10') === 10);
});

await nhom('5 · TÊN TIẾNG HÀN VÀ LỊCH GIAO (cau-chu)', async () => {
  // Chạy lại đúng hai câu update của 0141 trên dòng đang mang chữ cũ (database thử trống lúc nạp migration).
  const capNhat = SQL_0141.match(/update ban_le_san_pham[\s\S]*?;/g) ?? [];
  for (const c of capNhat) await db.exec(c);
  const ko = await MTV.docMuaThitVe('ko', anon), viM = await MTV.docMuaThitVe('vi', anon);
  const sp = ko.sanPham.find(s => s.ma === 'chuck-eye-roll');
  ok('Nạc vai bò ở trang tiếng Hàn: tên và mô tả ghi đủ "호주산 와규", không bị bộ chặn chữ bỏ; tên tiếng Việt, giá không đổi',
     capNhat.length === 2 && sp?.ten === '호주산 와규 윗등심' && /호주산 와규 윗등심이에요/.test(sp?.moTa ?? '') && sp.goi[0].gia === 373500
       && viM.sanPham.find(s => s.ma === 'chuck-eye-roll')?.ten === 'Chuck Eye Roll', JSON.stringify(sp));
  for (const c of capNhat) await db.exec(c);
  ok('Chạy lại không đổi thêm chữ nào', (await mot(`select ten_ko from ban_le_san_pham where ma = 'chuck-eye-roll'`)).ten_ko === '호주산 와규 윗등심');
  ok('Trang Giao hàng ghi cùng lịch với trang Mua thịt về, ba thứ tiếng', BA.every(nn => JSON.stringify(CHINH_SACH.giaoHang).includes(CHO_TRONG.GIO_GIAO[nn])));
});

process.exit(ketThuc('MUA THỊT VỀ — CỘNG VAT'));
