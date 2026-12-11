/**
 * BEEFTOWN — BÁO ĐẶT BÀN VÀO NHÓM ZALO NHÂN VIÊN: DATABASE (0132) VÀ EDGE FUNCTION dat-ban-zalo
 * ===========================================================================================
 *
 *     node test/test-dat-ban-zalo.mjs
 *
 * Khánh 11/12/2026: khách gửi yêu cầu đặt bàn (website, Messenger) thì bot Zalo "Beeftown Đặt bàn" báo vào nhóm Zalo
 * nhân viên, đủ tên và số điện thoại; chưa ai bấm "Đã gọi xác nhận" sau 15 phút thì nhắc lại; nhắc thêm 1 tiếng trước
 * giờ hẹn. Zalo là giả (không mạng, không token thật). Theo 9 mục "xong":
 *
 *   1. quyen — bốn hàm chỉ service_role gọi được (anon, chủ, nhân viên: không); ba bảng không vai nào đọc / ghi thẳng;
 *      chỉ mã Zalo trong DAT_BAN_ZALO_CHU bật / tắt được nhóm; webhook sai bí mật → 403.
 *   2. bam-hai-lan — mỗi (yêu cầu, nhóm, loại) một dòng: lượt thứ hai không lấy lại tin đang gửi; ghi kết quả hai lần
 *      không đổi gì; bật lại nhóm đang bật giữ mốc cũ.
 *   3. gio-vn — tin nhắc 15 phút chỉ 08:00–23:00 giờ VN (07:59, 08:00, 22:59, 23:00); "Hôm nay / Ngày mai" theo ngày
 *      VN của database; giờ khách gửi in theo giờ VN.
 *   4. chu-va-so — lệnh "bật" / "tắt" / "thử" so theo từ có dấu ("tất cả" không phải "tắt"); số điện thoại in nguyên.
 *   5. mat-mang — Zalo hỏng từng kiểu (mạng, 401, 422, 423, 429, HTML lạ), database hỏng: không ném lỗi, thử lại đúng
 *      kiểu, token không lọt vào câu lỗi.
 *   6. ton-kho — không áp dụng: không đụng kho.
 *   7. cau-chu — không câu raise mới; tin nhóm chỉ tiếng Việt (nhóm nhân viên Việt; màn nội bộ vẫn hai thứ tiếng).
 *   8. migration — 0132 chạy sau 0126 (suc_khoe_so_lieu), 0069 (nguoi_tao), 0047 (zalo_luc_hen).
 *   9. dich-vu-ngoai — đèn "Báo đặt bàn cho nhân viên": số liệu suc_khoe_so_lieu() ở đây, màu và câu ở test-suc-khoe-web.mjs.
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, UID, datGioDatabase, traGioDatabase } from './kho-chung.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GOC = join(__dirname, '..', '..');
const nap = (...duong) => import(pathToFileURL(join(GOC, ...duong)).href);
const XL = await nap('crm', 'supabase', 'functions', 'dat-ban-zalo', 'xu-ly.ts');
const { xuLyYeuCau, chayLuot, taoGoiZalo, soanTin, docLenh, docMaChiNhanh, nhanNgay, gioVn, an, thuLaiDuoc, bimatWebhook,
        diaChiWebhook, API_ZALO, TRANG_DAT_BAN, HAN_LUOT_MS } = XL;

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — BÁO ĐẶT BÀN VÀO NHÓM ZALO (0132)');
const { db, cnA, cnB, nsId, duoi, duoiAnon } = await dungDatabase();

const HAM = [
  ['dat_ban_zalo_lay_viec', 'select dat_ban_zalo_lay_viec(5) as r'],
  ['dat_ban_zalo_ghi_ket_qua', `select dat_ban_zalo_ghi_ket_qua(gen_random_uuid(), true) as r`],
  ['dat_ban_zalo_ket_thuc_luot', `select dat_ban_zalo_ket_thuc_luot('x') as r`],
  ['dat_ban_zalo_dat_nhom', `select dat_ban_zalo_dat_nhom('nhom1', true, 'nguoi1', null, 'q1') as r`],
];
const BANG = ['dat_ban_zalo_cau_hinh', 'dat_ban_zalo_nhom', 'dat_ban_zalo_tin'];

/** Chạy dưới vai service_role — vai của Edge Function. */
async function dichVu(sql, p = []) {
  await db.exec('set role service_role');
  try { return { rows: (await db.query(sql, p)).rows, loi: null }; }
  catch (e) { return { rows: null, loi: e.message }; }
  finally { await db.exec('reset role'); }
}
/** rpc như PostgREST với khóa service_role: gọi đúng hàm, tham số theo tên. */
const rpc = async (ten, thamSo) => {
  const khoa = Object.keys(thamSo);
  const sql = `select ${ten}(${khoa.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`;
  const r = await dichVu(sql, khoa.map(k => thamSo[k]));
  return r.loi ? { data: null, error: { message: r.loi } } : { data: r.rows[0].r, error: null };
};
const layViec = async (n = 20) => (await rpc('dat_ban_zalo_lay_viec', { p_gioi_han: n })).data;
const ghi = async (id, okZalo, { ma = null, loi = null, thuLai = true } = {}) =>
  (await rpc('dat_ban_zalo_ghi_ket_qua', { p_id: id, p_ok: okZalo, p_ma_tin: ma, p_loi: loi, p_thu_lai: thuLai })).data;
const datNhom = async (chat, bat, nguoi = 'chu.zalo', ma = 'q1', ten = 'Khánh') =>
  (await rpc('dat_ban_zalo_dat_nhom', { p_chat_id: chat, p_bat: bat, p_nguoi_id: nguoi, p_nguoi_ten: ten, p_chi_nhanh_ma: ma })).data;
const ketThucLuot = async (loi = null, botId = null, botTen = null, webhook = null) =>
  (await rpc('dat_ban_zalo_ket_thuc_luot', { p_loi: loi, p_bot_id: botId, p_bot_ten: botTen, p_webhook_url: webhook })).data;
const tin = async (where = 'true', p = []) =>
  (await db.query(`select t.*, extract(epoch from (t.thu_lai_luc - now()))::int as giay_thu_lai, d.ma_dat_ban
                     from dat_ban_zalo_tin t join dat_ban d on d.id = t.dat_ban_id where ${where} order by t.created_at, t.loai`, p)).rows;
const cauHinh = async () => (await db.query(`select * from dat_ban_zalo_cau_hinh where id = 1`)).rows[0];
const oSucKhoe = async () => (await db.query(
  `select suc_khoe_so_lieu(array[$1::uuid, $2::uuid], '{}'::jsonb) -> 'dat_ban_zalo' as r`, [cnA.id, cnB.id])).rows[0].r;

// Một khách thật (tên, số) cho mọi yêu cầu.
const { rows: [khach] } = await db.query(`select * from tim_hoac_tao_khach('0912345678', 'Nguyễn Văn Khách')`);
let soMa = 0;
/** Yêu cầu đặt bàn, hẹn sau henSau (giờ VN, làm tròn phút), gửi trước lúc này taoTruoc. */
async function datBan({ cn = cnA, henSau = '3 hours', taoTruoc = '0 minutes', trangThai = 'cho_xac_nhan', nguoiTao = null,
                        utm = null, dip = null, ghiChu = null } = {}) {
  const ma = `BT-ZL-${String(++soMa).padStart(3, '0')}`;
  const { rows: [r] } = await db.query(
    `insert into dat_ban (chi_nhanh_id, khach_hang_id, ngay, gio, so_khach, trang_thai, ma_dat_ban, created_at, nguoi_tao,
                          utm_source, dip, ghi_chu)
     select $1, $2, x.v::date, date_trunc('minute', x.v)::time, 4, $3, $4, now() - $5::interval, $6, $7, $8, $9
       from (select (now() at time zone 'utc') + interval '7 hours' + $10::interval as v) x
     returning id, ma_dat_ban, nguoi_tao`,
    [cn.id, khach.id, trangThai, ma, taoTruoc, nguoiTao, utm, dip, ghiChu, henSau]);
  return r;
}
/** Dọn giữa các nhóm: không yêu cầu, không nhóm, không tin; nhịp tim về trống. */
async function donSach() {
  await db.query(`delete from dat_ban where ma_dat_ban like 'BT-ZL-%'`);
  await db.query(`delete from dat_ban_zalo_tin`);
  await db.query(`delete from dat_ban_zalo_nhom`);
  await db.query(`update dat_ban_zalo_cau_hinh set bot_id = null, bot_ten = null, webhook_url = null, webhook_luc = null,
                         lan_chay_cuoi = null, loi_cuoi = null, loi_luc = null where id = 1`);
}
/** Nhóm bật từ 2 giờ trước — báo được yêu cầu gửi trước lúc test chạy. */
async function nhomCu(chat = 'nhom.q1', ma = 'q1') {
  await datNhom(chat, true, 'chu.zalo', ma);
  await db.query(`update dat_ban_zalo_nhom set them_luc = now() - interval '2 hours' where chat_id = $1`, [chat]);
}
/** Ghi sẵn một tin đã tới nhóm cách đây phut phút. */
const daGui = (datBanId, loai, phut, chat = 'nhom.q1') => db.query(
  `insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, gui_luc, lay_luc, created_at)
   values ($1, $2, $3, 'da_gui', now() - make_interval(mins => $4), now() - make_interval(mins => $4), now() - make_interval(mins => $4))`,
  [datBanId, chat, loai, phut]);
/** gio_vn() của database = giờ VN này (now() vẫn là giờ thật — mọi mốc 15 phút, giờ hẹn tính theo now()). */
const gioDb = hhmm => {
  const [h, m] = hhmm.split(':').map(Number);
  return datGioDatabase(db, Date.UTC(2026, 11, 11, h - 7, m));     // giờ âm: Date.UTC lùi về hôm trước (vẫn 11/12 giờ VN)
};

// Giờ VN cố định 10:00 cho mọi nhóm (tin nhắc 15 phút chỉ 08:00–23:00) — trừ nhóm thử giờ.
await gioDb('10:00');

await nhom('1 · QUYỀN — bốn hàm chỉ service_role, ba bảng không ai đọc / ghi thẳng', async () => {
  for (const [ten, sql] of HAM) {
    const a = await duoiAnon(sql);
    ok(`anon không gọi được ${ten}`, a.loi !== null && /permission denied/i.test(a.loi), a.loi ?? 'chạy được');
    for (const uid of [UID.chu, UID.qlA, UID.nvQuayA]) {
      const r = await duoi(uid, sql);
      ok(`nhân sự ${uid.slice(-2)} không gọi được ${ten}`, r.loi !== null && /permission denied/i.test(r.loi), r.loi ?? 'chạy được');
    }
    const dv = await dichVu(sql);
    ok(`service_role gọi được ${ten}`, dv.loi === null, dv.loi ?? '');
  }
  for (const bang of BANG) {
    const a = await duoiAnon(`select * from ${bang}`);
    ok(`anon không đọc được ${bang}`, a.loi !== null, JSON.stringify(a.rows));
    const c = await duoi(UID.chu, `select * from ${bang}`);
    ok(`chủ không đọc thẳng được ${bang}`, c.loi !== null, JSON.stringify(c.rows));
    const g = await duoi(UID.chu, `delete from ${bang}`);
    ok(`chủ không xóa thẳng được ${bang}`, g.loi !== null, 'chạy được');
  }
  const { rows: dinh } = await db.query(
    `select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'dat_ban_zalo_%' order by 1`);
  ok('Bốn hàm dat_ban_zalo_* đều security definer, search_path = public',
    dinh.length === 4 && dinh.every(h => h.prosecdef && (h.proconfig ?? []).includes('search_path=public')), JSON.stringify(dinh));
  const { rows: rls } = await db.query(`select relname, relrowsecurity from pg_class where relname = any($1)`, [BANG]);
  ok('Ba bảng bật RLS', rls.length === 3 && rls.every(r => r.relrowsecurity), JSON.stringify(rls));
  await donSach();
  const sk = await duoi(UID.chu, `select suc_khoe_so_lieu(array[]::uuid[], '{}'::jsonb) as r`);
  ok('suc_khoe_so_lieu vẫn không cho nhân sự gọi thẳng (thay thân hàm không trả lại quyền)', sk.loi !== null, 'chạy được');
  const ht = await duoi(UID.chu, `select suc_khoe_he_thong() as r`);
  ok('suc_khoe_he_thong() của chủ có ô dat_ban_zalo', ht.loi === null && ht.rows?.[0]?.r?.dat_ban_zalo?.so_nhom === 0,
    ht.loi ?? JSON.stringify(ht.rows?.[0]?.r?.dat_ban_zalo));
});

await nhom('2 · BẬT / TẮT NHÓM', async () => {
  await donSach();
  let r = await datNhom('nhóm có dấu', true);
  ok('Mã nhóm lạ → ma_nhom', r?.ok === false && r.ly_do === 'ma_nhom', JSON.stringify(r));
  r = await datNhom('nhom.q1', true, '<script>');
  ok('Mã người lạ → ma_nguoi', r?.ok === false && r.ly_do === 'ma_nguoi', JSON.stringify(r));
  r = await datNhom('nhom.q1', true, 'chu.zalo', null);
  ok('Hai chi nhánh đang hoạt động, không ghi mã → can_ma kèm danh sách mã', r?.ok === false && r.ly_do === 'can_ma'
    && JSON.stringify(r.ds) === '["q1","q7"]', JSON.stringify(r));
  r = await datNhom('nhom.q1', true, 'chu.zalo', 'zz9');
  ok('Mã chi nhánh không có → sai_ma', r?.ok === false && r.ly_do === 'sai_ma', JSON.stringify(r));
  ok('Chưa bật được thì chưa có nhóm nào', (await db.query(`select count(*)::int as n from dat_ban_zalo_nhom`)).rows[0].n === 0);

  r = await datNhom('nhom.q1', true, 'chu.zalo', ' Q1 ', '  Khánh  ');
  const [n1] = (await db.query(`select * from dat_ban_zalo_nhom where chat_id = 'nhom.q1'`)).rows;
  ok('Bật bằng mã (không phân biệt hoa thường, bỏ khoảng trắng) → nhóm của Q1', r?.ok === true && r.chi_nhanh === cnA.ten
    && n1?.chi_nhanh_id === cnA.id && n1.dang_nhan && n1.them_boi === 'chu.zalo' && n1.them_boi_ten === 'Khánh', JSON.stringify(r));

  await db.query(`update dat_ban_zalo_nhom set them_luc = now() - interval '1 hour' where chat_id = 'nhom.q1'`);
  await datNhom('nhom.q1', true);
  const [n2] = (await db.query(`select them_luc < now() - interval '50 minutes' as giu from dat_ban_zalo_nhom where chat_id = 'nhom.q1'`)).rows;
  ok('Bật lại nhóm đang bật: giữ mốc cũ (không mất yêu cầu đang chờ)', n2?.giu === true);

  // Một tin đang chờ thử lại → tắt nhóm thì thôi gửi.
  const d = await datBan({ taoTruoc: '5 minutes' });
  await db.query(`insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, thu_lai_luc) values ($1, 'nhom.q1', 'moi', 'loi', now() + interval '1 minute')`, [d.id]);
  r = await datNhom('nhom.q1', false);
  const [n3] = (await db.query(`select * from dat_ban_zalo_nhom where chat_id = 'nhom.q1'`)).rows;
  const [t3] = await tin();
  ok('Tắt → dang_nhan false, có giờ tắt', r?.da_tat === true && n3.dang_nhan === false && n3.tat_luc !== null, JSON.stringify(r));
  ok('Tắt → tin chờ thử lại thành bỏ qua', t3?.ket_qua === 'bo_qua' && t3.thu_lai_luc === null, JSON.stringify(t3));
  r = await datNhom('nhom.q1', false);
  ok('Tắt lần hai: da_tat false, không lỗi', r?.ok === true && r.da_tat === false, JSON.stringify(r));
  r = await datNhom('nhom.khong.co', false);
  ok('Tắt nhóm chưa từng bật: ok, da_tat false', r?.ok === true && r.da_tat === false, JSON.stringify(r));

  await datNhom('nhom.q1', true, 'chu2.zalo', 'q7');
  const [n4] = (await db.query(`select *, them_luc > now() - interval '1 minute' as moi from dat_ban_zalo_nhom where chat_id = 'nhom.q1'`)).rows;
  ok('Bật lại nhóm đã tắt: mốc mới (không báo dồn yêu cầu lúc tắt), đổi chi nhánh, người bật mới',
    n4.dang_nhan && n4.moi && n4.chi_nhanh_id === cnB.id && n4.them_boi === 'chu2.zalo' && n4.tat_luc === null, JSON.stringify(n4));
});

await nhom('3 · TIN MỚI — chỉ yêu cầu khách tự gửi, sau lúc bật nhóm, còn chờ, chưa qua giờ hẹn', async () => {
  await donSach();
  const truoc = await datBan({ taoTruoc: '5 minutes' });          // gửi trước lúc bật nhóm
  await datNhom('nhom.q1', true);
  let v = await layViec();
  ok('Yêu cầu gửi trước lúc bật nhóm: không báo', v?.viec?.length === 0, JSON.stringify(v?.viec));

  const d = await datBan({ dip: 'Sinh nhật', ghiChu: 'Ghế\u0007 trẻ em' });
  await datBan({ nguoiTao: nsId[UID.qlA] });                        // nhân viên ghi hộ
  await datBan({ trangThai: 'da_xac_nhan' });                       // đã gọi
  await datBan({ henSau: '-10 minutes' });                          // giờ hẹn đã qua
  await datBan({ cn: cnB });                                        // chi nhánh không có nhóm
  v = await layViec();
  const w = v?.viec ?? [];
  ok('Đúng một tin: yêu cầu khách tự gửi, Q1, còn chờ, chưa qua giờ hẹn', w.length === 1 && w[0].ma === d.ma_dat_ban && w[0].loai === 'moi',
    JSON.stringify(w.map(x => x.ma)));
  const [x] = w;
  ok('Tin mang đủ chữ để soạn: tên, số, giờ HH:MM, số khách, dịp, ghi chú, nguồn web, chi nhánh',
    x?.ho_ten === 'Nguyễn Văn Khách' && x.sdt === '0912345678' && /^\d\d:\d\d$/.test(x.gio) && x.so_khach === 4
    && x.dip === 'Sinh nhật' && x.nguon === 'web' && x.chi_nhanh === cnA.ten && x.chat_id === 'nhom.q1' && x.lan_thu === 1
    && /^\d{4}-\d\d-\d\d$/.test(x.ngay), JSON.stringify(x));
  ok('hen_luc khớp ngày + giờ hẹn giờ VN', Math.abs(Date.parse(x?.hen_luc) - (Date.now() + 3 * 3_600_000)) < 120_000, x?.hen_luc);
  ok('Trả kèm đồng hồ database (luc, hom_nay) và cấu hình bot', typeof v.luc === 'string' && v.hom_nay === '2026-12-11'
    && v.gio_nhac === true && 'bot_id' in v.cau_hinh && 'webhook_url' in v.cau_hinh, JSON.stringify({ ...v, viec: undefined }));
  const [nt] = (await db.query(`select nguoi_tao from dat_ban where id = $1`, [d.id])).rows;
  ok('(dữ liệu thử đúng: yêu cầu của khách không có người tạo)', nt.nguoi_tao === null);

  v = await layViec();
  ok('Lượt thứ hai ngay sau: không lấy lại tin đang gửi', v?.viec?.length === 0, JSON.stringify(v?.viec));
  ok('Vẫn đúng một dòng tin', (await tin()).length === 1);

  const m = await datBan({ utm: 'messenger' });
  v = await layViec();
  ok('Yêu cầu từ Messenger → nguon messenger', v?.viec?.[0]?.ma === m.ma_dat_ban && v.viec[0].nguon === 'messenger', JSON.stringify(v?.viec));

  await datNhom('nhom.q1.bep', true);
  const hai = await datBan();
  v = await layViec();
  ok('Hai nhóm cùng chi nhánh: mỗi nhóm một tin', v?.viec?.length === 2 && new Set(v.viec.map(t => t.chat_id)).size === 2
    && v.viec.every(t => t.ma === hai.ma_dat_ban), JSON.stringify(v?.viec?.map(t => [t.ma, t.chat_id])));
  ok('Nhóm bật sau: không báo yêu cầu cũ của nhóm kia', !(await tin(`t.chat_id = 'nhom.q1.bep'`)).some(t => t.ma_dat_ban === d.ma_dat_ban));

  await db.query(`update dat_ban_zalo_nhom set them_luc = now() - interval '3 days' where chat_id = 'nhom.q1'`);
  await datBan({ taoTruoc: '25 hours' });
  v = await layViec();
  ok('Lùi mốc bật nhóm: yêu cầu 5 phút trước được báo, yêu cầu gửi quá 24 giờ thì không (đèn Đặt bàn lo)',
    v?.viec?.length === 1 && v.viec[0].ma === truoc.ma_dat_ban, JSON.stringify(v?.viec?.map(t => t.ma)));

  await datNhom('nhom.q1', false);
  await datNhom('nhom.q1.bep', false);
  await datBan();
  v = await layViec();
  ok('Mọi nhóm đã tắt: không báo', v?.viec?.length === 0, JSON.stringify(v?.viec));

  // Giới hạn mỗi lượt: 1 đến 50.
  await donSach();
  await nhomCu();
  for (let i = 0; i < 3; i++) await datBan();
  ok('p_gioi_han 0 → ít nhất 1', (await layViec(0))?.viec?.length === 1);
  ok('p_gioi_han 1 → 1', (await layViec(1))?.viec?.length === 1);
  ok('p_gioi_han 100 → phần còn lại (tối đa 50)', (await layViec(100))?.viec?.length === 1);
});

await nhom('4 · GHI KẾT QUẢ, THỬ LẠI, LƯỢT CHẾT GIỮA CHỪNG', async () => {
  await donSach();
  await nhomCu();
  await datBan();
  let [v] = (await layViec()).viec;
  let r = await ghi(v.id, true, { ma: 'zmsg-1' });
  let [t] = await tin();
  ok('Gửi được → da_gui, có giờ gửi, mã tin Zalo', r?.ket_qua === 'da_gui' && t.ket_qua === 'da_gui' && t.gui_luc !== null
    && t.ma_tin_zalo === 'zmsg-1', JSON.stringify(t));
  r = await ghi(v.id, true, { ma: 'zmsg-2' });
  ok('Ghi "đã gửi" lần hai: bỏ qua, giữ mã đầu', r?.bo_qua === true && (await tin())[0].ma_tin_zalo === 'zmsg-1', JSON.stringify(r));
  r = await ghi(v.id, false, { loi: 'muộn' });
  ok('Ghi hỏng cho tin đã gửi: bỏ qua', r?.bo_qua === true && (await tin())[0].ket_qua === 'da_gui', JSON.stringify(r));
  r = await ghi('00000000-0000-4000-8000-000000000999', true);
  ok('Tin không có → ok false', r?.ok === false, JSON.stringify(r));

  // Thử lại: 1, 2, 5 phút rồi 10 phút một lần, không giới hạn số lần.
  await donSach();
  await nhomCu();
  await datBan();
  [v] = (await layViec()).viec;
  const cho = [];
  for (let lan = 1; lan <= 7; lan++) {
    await ghi(v.id, false, { loi: `Zalo 503 — bảo trì (lần ${lan})` });
    [t] = await tin();
    cho.push([t.lan_thu, t.giay_thu_lai]);
    await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second' where id = $1`, [v.id]);
    const w = (await layViec()).viec;
    if (lan < 7) ok(`Lần ${lan} hỏng → lượt sau lấy lại, lan_thu ${lan + 1}`, w.length === 1 && w[0].id === v.id && w[0].lan_thu === lan + 1,
      JSON.stringify(w));
  }
  const mong = [60, 120, 300, 600, 600, 600, 600];
  ok('Chờ 1, 2, 5, 10, 10, 10, 10 phút', cho.every(([lan, giay], i) => lan === i + 1 && Math.abs(giay - mong[i]) <= 15), JSON.stringify(cho));
  ok('Câu lỗi của lần gần nhất được giữ', (await tin())[0].loi?.includes('lần 7'));

  // Lỗi không thử lại được (mã nhóm sai, bot bị mời ra).
  await donSach();
  await nhomCu();
  await datBan();
  [v] = (await layViec()).viec;
  r = await ghi(v.id, false, { loi: 'Zalo 422 — not allowed', thuLai: false });
  [t] = await tin();
  ok('p_thu_lai false → loi, thôi hẳn', r?.thu_lai === false && t.ket_qua === 'loi' && t.thu_lai_luc === null, JSON.stringify(t));
  ok('Lượt sau không lấy lại', (await layViec()).viec.length === 0);
  ok('Đèn đếm 1 tin hỏng hẳn', (await oSucKhoe())?.hong_24h === 1, JSON.stringify(await oSucKhoe()));
  r = await ghi(v.id, false, { loi: '' });
  ok('Ghi hỏng lần hai cho tin đã hỏng: bỏ qua', r?.bo_qua === true);

  // Câu lỗi rỗng, câu lỗi dài.
  await donSach();
  await nhomCu();
  await datBan();
  [v] = (await layViec()).viec;
  await ghi(v.id, false, { loi: '   ' });
  ok('Câu lỗi rỗng → "Lỗi không rõ"', (await tin())[0].loi === 'Lỗi không rõ');

  // Lượt chết giữa chừng: tin 'dang_gui' quá 5 phút → hỏng, lấy lại ngay.
  await donSach();
  await nhomCu();
  await datBan();
  [v] = (await layViec()).viec;
  await db.query(`update dat_ban_zalo_tin set lay_luc = now() - interval '4 minutes' where id = $1`, [v.id]);
  ok('dang_gui 4 phút: chưa coi là chết', (await layViec()).viec.length === 0);
  await db.query(`update dat_ban_zalo_tin set lay_luc = now() - interval '6 minutes' where id = $1`, [v.id]);
  let w = (await layViec()).viec;
  ok('dang_gui quá 5 phút: lượt sau lấy lại, lan_thu 2', w.length === 1 && w[0].id === v.id && w[0].lan_thu === 2, JSON.stringify(w));
  // Lượt cũ báo "đã gửi" muộn sau khi lượt mới đã lấy lại: sự thật thắng (có thể lặp một tin — chấp nhận).
  await db.query(`update dat_ban_zalo_tin set ket_qua = 'loi', thu_lai_luc = now() + interval '1 minute' where id = $1`, [v.id]);
  r = await ghi(v.id, true, { ma: 'muon' });
  ok('Tin đang "hỏng chờ thử lại" mà Zalo báo đã gửi → da_gui (sự thật thắng)', r?.ket_qua === 'da_gui'
    && (await tin())[0].ket_qua === 'da_gui' && (await tin())[0].thu_lai_luc === null, JSON.stringify(r));

  // Tin chờ thử lại mà không còn đúng lúc → bỏ qua.
  for (const [ten, doi] of [
    ['yêu cầu đã được gọi xác nhận', id => db.query(`update dat_ban set trang_thai = 'da_xac_nhan' where id = $1`, [id])],
    ['yêu cầu đã hủy', id => db.query(`update dat_ban set trang_thai = 'da_huy' where id = $1`, [id])],
    ['giờ hẹn đã qua', id => db.query(`update dat_ban set ngay = ngay - 1 where id = $1`, [id])],
  ]) {
    await donSach();
    await nhomCu();
    const y = await datBan();
    [v] = (await layViec()).viec;
    await ghi(v.id, false, { loi: 'Zalo 503' });
    await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second'`);
    await doi(y.id);
    w = (await layViec()).viec;
    [t] = await tin();
    ok(`Chờ thử lại mà ${ten} → bỏ qua, không gửi`, w.length === 0 && t.ket_qua === 'bo_qua' && t.thu_lai_luc === null, JSON.stringify(t));
  }
});

await nhom('5 · NHẮC 15 PHÚT — giờ VN 08:00 đến 23:00', async () => {
  const dung = async (gio, taoTruoc, guiTruoc) => {
    await donSach();
    await nhomCu();
    const y = await datBan({ taoTruoc });
    await daGui(y.id, 'moi', guiTruoc);
    await gioDb(gio);
    const w = (await layViec()).viec;
    return w.filter(x => x.loai === 'nhac_15').length;
  };
  ok('10:00, gửi 16 phút, tin mới tới nhóm 11 phút → nhắc', await dung('10:00', '16 minutes', 11) === 1);
  ok('10:00, gửi 14 phút → chưa nhắc', await dung('10:00', '14 minutes', 11) === 0);
  ok('10:00, gửi 16 phút nhưng tin mới mới tới 5 phút → chưa nhắc (không dồn)', await dung('10:00', '16 minutes', 5) === 0);
  ok('07:59 → không nhắc', await dung('07:59', '30 minutes', 20) === 0);
  ok('08:00 → nhắc', await dung('08:00', '30 minutes', 20) === 1);
  ok('22:59 → nhắc', await dung('22:59', '30 minutes', 20) === 1);
  ok('23:00 → không nhắc', await dung('23:00', '30 minutes', 20) === 0);

  // Đúng một lần.
  await gioDb('10:00');
  const w2 = (await layViec()).viec;
  ok('Yêu cầu chờ qua đêm: 23:00 không nhắc, 10:00 mới nhắc', w2.filter(x => x.loai === 'nhac_15').length === 1);
  const w3 = (await layViec()).viec;
  ok('Lượt sau: không thêm tin nhắc thứ hai', w3.length === 0 && (await tin(`t.loai = 'nhac_15'`)).length === 1);

  // Tin mới chưa tới nhóm (đang hỏng) → không nhắc trước.
  await donSach();
  await nhomCu();
  const y = await datBan({ taoTruoc: '20 minutes' });
  await db.query(`insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, thu_lai_luc, lay_luc) values ($1, 'nhom.q1', 'moi', 'loi', now() + interval '5 minutes', now() - interval '20 minutes')`, [y.id]);
  ok('Tin mới còn đang thử lại → chưa nhắc 15 phút', (await layViec()).viec.length === 0);

  // Tin nhắc hỏng lúc 22:59 → đêm không thử lại, 08:00 mới thử.
  await donSach();
  await nhomCu();
  const z = await datBan({ taoTruoc: '20 minutes', henSau: '20 hours' });
  await daGui(z.id, 'moi', 19);
  await gioDb('22:59');
  const [nh] = (await layViec()).viec;
  await ghi(nh.id, false, { loi: 'Zalo 429 — quota' });
  await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second' where id = $1`, [nh.id]);
  await gioDb('23:30');
  ok('23:30: tin nhắc chờ thử lại không đi', (await layViec()).viec.length === 0 && (await tin(`t.id = $1`, [nh.id]))[0].ket_qua === 'loi');
  await gioDb('07:59');
  ok('07:59: vẫn chờ', (await layViec()).viec.length === 0);
  await gioDb('08:00');
  const w4 = (await layViec()).viec;
  ok('08:00: thử lại tin nhắc', w4.length === 1 && w4[0].id === nh.id && w4[0].lan_thu === 2, JSON.stringify(w4));

  // Tin mới đi mọi giờ.
  await donSach();
  await nhomCu();
  await gioDb('02:30');
  await datBan();
  const w5 = (await layViec()).viec;
  ok('02:30: tin mới vẫn đi ngay', w5.length === 1 && w5[0].loai === 'moi');
  ok('02:30: gio_nhac false', (await layViec()).gio_nhac === false);
  await gioDb('10:00');
});

await nhom('6 · NHẮC TRƯỚC GIỜ HẸN — 60 phút cuối, cách tin trước 30 phút', async () => {
  const dung = async ({ henSau, taoTruoc = '40 minutes', moi = 39, nhac15 = null, gio = '10:00' }) => {
    await donSach();
    await nhomCu();
    const y = await datBan({ taoTruoc, henSau });
    await daGui(y.id, 'moi', moi);
    if (nhac15 !== null) await daGui(y.id, 'nhac_15', nhac15);
    await gioDb(gio);
    return (await layViec()).viec.map(x => x.loai).sort().join(',');
  };
  ok('Hẹn sau 50 phút, tin gần nhất 31 phút trước → nhắc giờ hẹn', await dung({ henSau: '50 minutes', nhac15: 31 }) === 'nhac_hen');
  ok('Hẹn sau 50 phút, tin gần nhất 20 phút trước → chưa', await dung({ henSau: '50 minutes', nhac15: 20 }) === '');
  ok('Hẹn sau 90 phút → chưa', await dung({ henSau: '90 minutes', nhac15: 31 }) === '');
  ok('Hẹn đã qua → không', await dung({ henSau: '-5 minutes', nhac15: 31 }) === '');
  ok('Hai tin nhắc cùng đến hạn → chỉ tin 15 phút', await dung({ henSau: '50 minutes' }) === 'nhac_15');
  {
    await donSach();
    await nhomCu();
    const y = await datBan({ taoTruoc: '40 minutes', henSau: '50 minutes' });
    await daGui(y.id, 'moi', 39);
    await db.query(`insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, thu_lai_luc, lay_luc, created_at)
                    values ($1, 'nhom.q1', 'nhac_15', 'loi', null, now() - interval '31 minutes', now() - interval '31 minutes')`, [y.id]);
    ok('Tin 15 phút bị Zalo từ chối hẳn → không chặn tin giờ hẹn', (await layViec()).viec.map(x => x.loai).join(',') === 'nhac_hen');
    await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() + interval '5 minutes' where loai = 'nhac_15'`);
    await db.query(`delete from dat_ban_zalo_tin where loai = 'nhac_hen'`);
    ok('Tin 15 phút còn đang chờ thử lại → tin giờ hẹn đợi', (await layViec()).viec.length === 0);
  }
  ok('Đêm (23:30), tin 15 phút không đến hạn → tin giờ hẹn vẫn đi', await dung({ henSau: '50 minutes', gio: '23:30' }) === 'nhac_hen');
  await gioDb('10:00');
  ok('Đã nhắc giờ hẹn: không nhắc lại', (await layViec()).viec.length === 0);

  // Yêu cầu gửi sát giờ hẹn: tin mới rồi tin 15 phút, không thêm tin giờ hẹn.
  await donSach();
  await nhomCu();
  const y = await datBan({ taoTruoc: '16 minutes', henSau: '20 minutes' });
  await daGui(y.id, 'moi', 15);
  ok('Gửi sát giờ hẹn: chỉ tin 15 phút', (await layViec()).viec.map(x => x.loai).join(',') === 'nhac_15');
});

await nhom('7 · NHỊP TIM VÀ Ô ĐÈN suc_khoe_so_lieu.dat_ban_zalo', async () => {
  await donSach();
  let o = await oSucKhoe();
  ok('Chưa gì: 0 nhóm, chưa chạy, không lỗi, không tin', o?.so_nhom === 0 && o.lan_chay_cuoi === null && o.loi_cuoi_luc === null
    && o.da_gui_24h === 0 && o.hong_24h === 0 && o.chua_bao === 0, JSON.stringify(o));

  await ketThucLuot(null, 'bot-1', 'Beeftown Đặt bàn', 'https://vi-du/functions/v1/dat-ban-zalo');
  let c = await cauHinh();
  ok('Kết thúc lượt: nhịp tim, mã và tên bot, webhook kèm giờ', c.lan_chay_cuoi !== null && c.bot_id === 'bot-1'
    && c.bot_ten === 'Beeftown Đặt bàn' && c.webhook_url?.endsWith('/dat-ban-zalo') && c.webhook_luc !== null, JSON.stringify(c));
  await ketThucLuot('Lỗi A');
  c = await cauHinh();
  const luc1 = c.loi_luc;
  ok('Lỗi lần đầu: ghi câu và mốc; bot, webhook giữ nguyên', c.loi_cuoi === 'Lỗi A' && luc1 !== null && c.bot_id === 'bot-1'
    && c.webhook_url !== null, JSON.stringify(c));
  await db.query(`update dat_ban_zalo_cau_hinh set loi_luc = loi_luc - interval '1 hour'`);
  await ketThucLuot('Lỗi B');
  c = await cauHinh();
  ok('Lỗi tiếp: câu mới, mốc giữ lúc bắt đầu chuỗi lỗi', c.loi_cuoi === 'Lỗi B' && +new Date(c.loi_luc) < +new Date(luc1) - 3_000_000, JSON.stringify(c));
  await ketThucLuot('   ');
  c = await cauHinh();
  ok('Lượt không lỗi (câu rỗng) → xóa lỗi và mốc', c.loi_cuoi === null && c.loi_luc === null, JSON.stringify(c));
  await ketThucLuot('x'.repeat(900));
  ok('Câu lỗi dài → cắt 500 ký tự', (await cauHinh()).loi_cuoi.length === 500);
  await ketThucLuot(null);

  // Lượt không việc giữa hai lần thử lại không xóa lỗi (đèn không xanh khi tin vẫn chưa tới nhóm).
  await nhomCu();
  const p = await datBan();
  await ketThucLuot('Gửi tin: Zalo 401');
  const lucLoi = (await cauHinh()).loi_luc;
  await db.query(`insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, thu_lai_luc) values ($1, 'nhom.q1', 'moi', 'loi', now() + interval '2 minutes')`, [p.id]);
  await ketThucLuot(null);
  c = await cauHinh();
  ok('Còn tin hỏng chờ thử lại: lượt không lỗi vẫn giữ lỗi và mốc', c.loi_cuoi === 'Gửi tin: Zalo 401' && +new Date(c.loi_luc) === +new Date(lucLoi), JSON.stringify(c));
  await db.query(`update dat_ban_zalo_tin set ket_qua = 'da_gui', gui_luc = now(), thu_lai_luc = null`);
  await ketThucLuot(null);
  c = await cauHinh();
  ok('Tin đã tới nhóm: lượt sau xóa lỗi', c.loi_cuoi === null && c.loi_luc === null, JSON.stringify(c));
  await db.query(`update dat_ban_zalo_tin set ket_qua = 'loi', gui_luc = null, thu_lai_luc = now() + interval '1 minute'`);
  await ketThucLuot(null);
  c = await cauHinh();
  ok('Chưa có lỗi nào mà có tin chờ thử lại (lượt hết giờ): không tự đặt lỗi', c.loi_cuoi === null && c.loi_luc === null, JSON.stringify(c));
  await donSach();
  await ketThucLuot(null);

  await nhomCu();
  await datNhom('nhom.q7', true, 'chu.zalo', 'q7');
  await datNhom('nhom.tat', true);
  await datNhom('nhom.tat', false);
  const a = await datBan({ taoTruoc: '11 minutes' });               // quá 10 phút chưa báo → chua_bao
  await datBan({ taoTruoc: '5 minutes' });                          // mới 5 phút → chưa tính
  await datBan({ taoTruoc: '11 minutes', nguoiTao: nsId[UID.qlA] }); // nhân viên ghi hộ → không tính
  await datBan({ taoTruoc: '11 minutes', trangThai: 'da_xac_nhan' });
  await db.query(`update dat_ban_zalo_nhom set them_luc = now() where chat_id = 'nhom.q7'`);
  await datBan({ cn: cnB, taoTruoc: '11 minutes' });                // gửi trước lúc nhóm Q7 bật → không tính
  o = await oSucKhoe();
  ok('so_nhom đếm nhóm đang nhận (2)', o?.so_nhom === 2, JSON.stringify(o));
  ok('chua_bao = 1: yêu cầu khách tự gửi quá 10 phút, nhóm đã bật, chưa tin mới nào tới', o?.chua_bao === 1, JSON.stringify(o));
  await daGui(a.id, 'moi', 1);
  o = await oSucKhoe();
  ok('Tin mới đã tới nhóm → chua_bao 0, da_gui_24h 1', o?.chua_bao === 0 && o.da_gui_24h === 1, JSON.stringify(o));
  await db.query(`update dat_ban_zalo_tin set gui_luc = now() - interval '25 hours'`);
  ok('Tin gửi quá 24 giờ: không đếm vào da_gui_24h', (await oSucKhoe())?.da_gui_24h === 0);
  ok('Nhịp tim lên ô', (await oSucKhoe())?.lan_chay_cuoi !== null);
});

await nhom('8 · PHẦN XỬ LÝ — chữ của tin, lệnh trong nhóm, che token', async () => {
  for (const [cau, mong] of [
    ['@Beeftown Đặt bàn bật', 'bat'], ['bật q1', 'bat'], ['BẬT', 'bat'], ['nhận đặt bàn nhé', 'bat'], ['nhận tin đặt bàn', 'bat'],
    ['@Beeftown Đặt bàn tắt', 'tat'], ['dừng lại', 'tat'], ['tắt đi bot', 'tat'],
    ['thử', 'thu'], ['@bot thử xem', 'thu'],
    ['tất cả', 'giup'], ['thứ hai', 'giup'], ['bật tắt', 'giup'], ['bậtlửa', 'giup'], ['', 'giup'], ['xin chào', 'giup'],
    ['ba\u0323\u0302t', 'bat'],          // "bật" gõ kiểu tổ hợp (NFD)
  ]) ok(`docLenh("${cau}") = ${mong}`, docLenh(cau) === mong, docLenh(cau));
  ok('docMaChiNhanh: "bật q1" → q1, "bật Q7 nhé" → q7, "bật" → null',
    docMaChiNhanh('bật q1') === 'q1' && docMaChiNhanh('bật Q7 nhé') === 'q7' && docMaChiNhanh('bật') === null);

  ok('nhanNgay: hôm nay', nhanNgay('2026-12-11', '2026-12-11') === 'Hôm nay (Thứ Sáu 11/12)', nhanNgay('2026-12-11', '2026-12-11'));
  ok('nhanNgay: ngày mai qua năm mới', nhanNgay('2027-01-01', '2026-12-31') === 'Ngày mai (Thứ Sáu 01/01/2027)', nhanNgay('2027-01-01', '2026-12-31'));
  ok('nhanNgay: ngày khác', nhanNgay('2026-12-14', '2026-12-11') === 'Thứ Hai 14/12', nhanNgay('2026-12-14', '2026-12-11'));
  ok('gioVn: 03:42Z → 10:42; 17:05Z → 00:05', gioVn('2026-12-11T03:42:00Z') === '10:42' && gioVn('2026-12-11T17:05:00Z') === '00:05');

  const goc = {
    id: 'x', loai: 'moi', chat_id: 'n', ma: 'BT-0001', ngay: '2026-12-11', gio: '19:00', so_khach: 4, dip: 'Sinh nhật',
    ghi_chu: 'Ghế trẻ em\r\n\n\n\nGần cửa sổ', ho_ten: 'Nguyễn Văn Khách', sdt: '0912345678', nguon: 'web',
    tao_luc: '2026-12-11T03:42:00Z', hen_luc: '2026-12-11T12:00:00Z',
  };
  const luc = Date.parse('2026-12-11T11:15:00Z');
  const m = soanTin(goc, '2026-12-11', luc);
  ok('Tin mới: tiêu đề, ngày giờ, tên, số, dịp, ghi chú, mã, đường dẫn', m.startsWith('🔔 ĐẶT BÀN MỚI (web)\nHôm nay (Thứ Sáu 11/12) · 19:00 · 4 khách\n')
    && m.includes('Khách: Nguyễn Văn Khách') && m.includes('SĐT: 0912345678') && m.includes('Dịp: Sinh nhật')
    && m.includes('Ghi chú: Ghế trẻ em\n\nGần cửa sổ') && m.includes('Mã: BT-0001') && m.endsWith(TRANG_DAT_BAN), m);
  ok('Tin 15 phút: giờ khách gửi theo giờ VN', soanTin({ ...goc, loai: 'nhac_15' }, '2026-12-11', luc).startsWith('⏰ CHƯA AI GỌI XÁC NHẬN · khách gửi lúc 10:42'));
  ok('Tin giờ hẹn: còn 45 phút', soanTin({ ...goc, loai: 'nhac_hen' }, '2026-12-11', luc).startsWith('⏰ CÒN 45 PHÚT TỚI GIỜ HẸN'));
  ok('Messenger', soanTin({ ...goc, nguon: 'messenger' }, '2026-12-11', luc).startsWith('🔔 ĐẶT BÀN MỚI (Messenger)'));
  const thieu = soanTin({ ...goc, ho_ten: '  ', sdt: null, dip: null, ghi_chu: null, ma: null }, '2026-12-11', luc);
  ok('Thiếu tên, số, dịp, ghi chú, mã: không dòng trống, ghi "(không ghi tên)"', thieu.includes('Khách: (không ghi tên)')
    && !thieu.includes('SĐT') && !thieu.includes('Dịp') && !thieu.includes('Mã:') && !thieu.includes('\n\n'), thieu);
  const bo = soanTin(goc, '2026-12-11', luc, { boChuKhach: true });
  ok('boChuKhach: không chữ khách gõ, vẫn tên và số', !bo.includes('Sinh nhật') && !bo.includes('Ghế') && bo.includes('xem ở màn Đặt bàn')
    && bo.includes('0912345678'), bo);
  const dai = soanTin({ ...goc, ho_ten: 'A'.repeat(500), ghi_chu: 'B'.repeat(5000), dip: 'C'.repeat(500) }, '2026-12-11', luc);
  ok('Chữ khách dài: tin không quá 2000 ký tự, còn đường dẫn', dai.length <= 2000 && dai.endsWith(TRANG_DAT_BAN), String(dai.length));
  ok('Ký tự điều khiển bị bỏ', !/[\u0000-\u0009\u000b-\u001f]/.test(soanTin({ ...goc, ghi_chu: 'a\u0000b\u0007c' }, '2026-12-11', luc)));
  const moiTin = ['moi', 'nhac_15', 'nhac_hen'].map(l => soanTin({ ...goc, loai: l }, '2026-12-11', luc)).join('\n');
  ok('Không gạch ngang làm dấu câu (–, —, " - ")', !/[\u2013\u2014]| - /.test(moiTin), moiTin);
  ok('Không câu "đặt bàn thành công"', !/đặt bàn thành công/i.test(moiTin));

  const TOKEN = '1234567890:AbCdEfGhIjKlMnOpQrStUvWxYz_0123456789';
  const cau = an(`fetch failed https://bot-api.zaloplatforms.com/bot${TOKEN}/sendMessage và ${TOKEN}`, TOKEN);
  ok('an(): token biến mất', !cau.includes(TOKEN) && !cau.includes('AbCdEf') && cau.includes('***'), cau);
  ok('an(): cả khi không biết token, đoạn /bot<dài>/ bị che', !an(`/bot${TOKEN}/getMe`, '').includes('AbCdEf'));
  ok('an(): cắt 500 ký tự', an('x'.repeat(900), TOKEN).length === 500);

  for (const [ma, mong] of [[400, false], [404, false], [410, false], [422, false], [423, false], [401, true], [429, true], [500, true], [503, true]]) {
    ok(`thuLaiDuoc(Zalo ${ma}) = ${mong}`, thuLaiDuoc({ ok: false, error_code: ma }) === mong);
  }
  ok('thuLaiDuoc(mạng hỏng) = true', thuLaiDuoc({ ok: false, mang: true }) === true);

  const bm = await bimatWebhook(TOKEN);
  ok('Bí mật webhook: 48 ký tự hex, ổn định, khác bot dịch', /^[0-9a-f]{48}$/.test(bm) && bm === await bimatWebhook(TOKEN)
    && bm !== await bimatWebhook(`${TOKEN}x`), bm);

  // taoGoiZalo đọc đúng mọi kiểu trả lời.
  const keu = [];
  const fetchGia = traLoi => async (url, init) => { keu.push({ url, init }); return traLoi(); };
  let g = await taoGoiZalo(TOKEN, fetchGia(() => new Response(JSON.stringify({ ok: true, result: { message_id: 'm9' } }))))('sendMessage', { chat_id: 'c', text: 't' });
  ok('ok:true → result', g.ok === true && g.result?.message_id === 'm9', JSON.stringify(g));
  ok('Gọi đúng địa chỉ, POST, thân JSON', keu[0].url === `${API_ZALO}/bot${TOKEN}/sendMessage` && keu[0].init.method === 'POST'
    && JSON.parse(keu[0].init.body).chat_id === 'c' && keu[0].init.signal instanceof AbortSignal);
  g = await taoGoiZalo(TOKEN, fetchGia(() => new Response(JSON.stringify({ ok: false, error_code: 401, description: `bad token ${TOKEN}` }), { status: 401 })))('getMe');
  ok('ok:false → mã lỗi, câu lỗi đã che token', g.ok === false && g.error_code === 401 && !g.mang && !g.description.includes(TOKEN), JSON.stringify(g));
  g = await taoGoiZalo(TOKEN, fetchGia(() => new Response('<html>502</html>', { status: 502 })))('getMe');
  ok('HTML lạ → mạng hỏng, mã HTTP', g.ok === false && g.mang === true && g.error_code === 502, JSON.stringify(g));
  g = await taoGoiZalo(TOKEN, async () => { throw new TypeError(`fetch failed for https://bot-api.zaloplatforms.com/bot${TOKEN}/getMe`); })('getMe');
  ok('fetch ném lỗi → mạng hỏng, không lọt token', g.ok === false && g.mang === true && !g.description.includes(TOKEN), JSON.stringify(g));
  g = await taoGoiZalo(TOKEN, async (u, init) => new Promise((_, tu) => init.signal.addEventListener('abort', () => tu(init.signal.reason))), 30)('getMe');
  ok('Quá giờ → mạng hỏng (không treo)', g.ok === false && g.mang === true, JSON.stringify(g));
});

await nhom('9 · EDGE FUNCTION TRÊN DATABASE THẬT (Zalo giả)', async () => {
  await traGioDatabase(db);
  await donSach();
  const TOKEN = '1234567890:AbCdEfGhIjKlMnOpQrStUvWxYz_0123456789';
  const URL_HAM = 'https://vi-du.supabase.co/functions/v1/dat-ban-zalo';
  const BIMAT = await bimatWebhook(TOKEN);
  const URL_WEBHOOK = await diaChiWebhook(URL_HAM, TOKEN);
  ok('Địa chỉ webhook = địa chỉ hàm + dấu của token (không phải bí mật, không chứa token)',
    new RegExp(`^${URL_HAM.replace(/[.]/g, '\\.')}\\?bot=[0-9a-f]{12}$`).test(URL_WEBHOOK) && !URL_WEBHOOK.includes(BIMAT.slice(0, 12))
    && !URL_WEBHOOK.includes('AbCd'), URL_WEBHOOK);
  const MAC_DINH = {
    getMe: { ok: true, result: { id: 'bot123', account_name: 'Beeftown Đặt bàn' } },
    getWebhookInfo: { ok: true, result: { url: URL_WEBHOOK } },
    setWebhook: { ok: true, result: {} },
    sendMessage: { ok: true, result: { message_id: 'zm-1' } },
  };
  const zalo = (kb = {}) => {
    const goi = [];
    const f = async (pt, ts = {}) => {
      goi.push({ pt, ts });
      const k = kb[pt] ?? MAC_DINH[pt];
      return typeof k === 'function' ? k(ts, goi) : k;
    };
    return { goi, f };
  };
  const pt = (z, them = {}) => ({ token: TOKEN, nguoiDuyet: ['chu.zalo'], urlHam: URL_HAM, rpc, goiZalo: z.f, ...them });
  const guiTin = z => z.goi.filter(g => g.pt === 'sendMessage');

  await nhomCu();
  const d = await datBan({ henSau: '3 hours' });
  let z = zalo();
  let kq = await chayLuot(pt(z));
  const [s1] = guiTin(z);
  const henVn = new Date(Date.now() + 3 * 3_600_000 + 7 * 3_600_000).toISOString().slice(0, 10);
  const nayVn = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  ok('Lượt đầu: gửi một tin vào nhóm, kết quả ok', kq.ok === true && kq.da_gui === 1 && guiTin(z).length === 1 && s1.ts.chat_id === 'nhom.q1', JSON.stringify(kq));
  ok('Tin có tên, số đầy đủ, mã, ngày theo giờ VN, đường dẫn màn Đặt bàn', s1.ts.text.includes('Khách: Nguyễn Văn Khách')
    && s1.ts.text.includes('SĐT: 0912345678') && s1.ts.text.includes(`Mã: ${d.ma_dat_ban}`)
    && s1.ts.text.includes(henVn === nayVn ? 'Hôm nay (' : 'Ngày mai (') && s1.ts.text.includes(TRANG_DAT_BAN), s1.ts.text);
  ok('Lượt đầu kiểm bot (getMe) và đặt webhook đúng địa chỉ, đúng bí mật', z.goi.some(g => g.pt === 'getMe')
    && z.goi.some(g => g.pt === 'setWebhook' && g.ts.url === URL_WEBHOOK && g.ts.secret_token === BIMAT), JSON.stringify(z.goi.map(g => g.pt)));
  let [t] = await tin();
  let c = await cauHinh();
  ok('Database: tin da_gui với mã tin Zalo; nhịp tim, bot, webhook đã ghi', t.ket_qua === 'da_gui' && t.ma_tin_zalo === 'zm-1'
    && c.lan_chay_cuoi !== null && c.bot_id === 'bot123' && c.bot_ten === 'Beeftown Đặt bàn' && c.webhook_url === URL_WEBHOOK && c.loi_cuoi === null,
    JSON.stringify(c));

  z = zalo();
  kq = await chayLuot(pt(z));
  ok('Lượt sau (webhook vừa kiểm): không gọi Zalo gì, không gửi lại', kq.ok && kq.da_gui === 0 && z.goi.length === 0, JSON.stringify(z.goi));

  await db.query(`update dat_ban_zalo_cau_hinh set webhook_luc = now() - interval '25 hours'`);
  z = zalo();
  await chayLuot(pt(z));
  ok('Quá 24 giờ: kiểm lại, webhook vẫn đúng thì không đặt lại', z.goi.some(g => g.pt === 'getWebhookInfo') && !z.goi.some(g => g.pt === 'setWebhook'));
  await db.query(`update dat_ban_zalo_cau_hinh set webhook_luc = now() - interval '25 hours'`);
  z = zalo({ getWebhookInfo: { ok: true, result: { url: 'https://khac' } } });
  await chayLuot(pt(z));
  ok('Webhook bị đổi chỗ khác → đặt lại', z.goi.some(g => g.pt === 'setWebhook'));
  const TOKEN2 = '9876543210:ZyXwVuTsRqPoNmLkJiHgFeDcBa_9876543210';
  const URL2 = await diaChiWebhook(URL_HAM, TOKEN2), BIMAT2 = await bimatWebhook(TOKEN2);
  z = zalo({ getMe: { ok: true, result: { id: 'bot999', account_name: 'Bot mới' } } });
  await chayLuot(pt(z, { token: TOKEN2 }));
  c = await cauHinh();
  ok('Đổi token (bot mới) ngay sau lần kiểm: lượt kế tiếp kiểm bot và đặt webhook cho bot mới, không đợi 24 giờ',
    URL2 !== URL_WEBHOOK && BIMAT2 !== BIMAT
    && z.goi.some(g => g.pt === 'setWebhook' && g.ts.url === URL2 && g.ts.secret_token === BIMAT2)
    && c.bot_id === 'bot999' && c.webhook_url === URL2, JSON.stringify(z.goi.map(g => [g.pt, g.ts.url])));
  await chayLuot(pt(zalo()));   // về lại token cũ
  z = zalo({ getMe: { ok: false, error_code: 401, description: 'Unauthorized' } });
  await db.query(`update dat_ban_zalo_cau_hinh set webhook_luc = null`);
  await datBan();
  kq = await chayLuot(pt(z));
  c = await cauHinh();
  ok('Token sai (getMe 401): lượt báo lỗi, tin vẫn thử gửi', kq.ok === false && /getMe.*401/.test(c.loi_cuoi ?? '') && c.loi_luc !== null
    && guiTin(z).length === 1, JSON.stringify(kq));

  // Từng kiểu hỏng khi gửi.
  for (const [ten, traLoi, thuLai] of [
    ['422 (bot không được gửi vào nhóm)', { ok: false, error_code: 422, description: 'not allowed' }, false],
    ['410 (mã nhóm sai)', { ok: false, error_code: 410, description: 'invalid chat' }, false],
    ['429 (hết hạn mức tháng)', { ok: false, error_code: 429, description: 'quota' }, true],
    ['mạng hỏng', { ok: false, mang: true, description: 'TypeError: fetch failed' }, true],
  ]) {
    await donSach();
    await nhomCu();
    await datBan();
    z = zalo({ sendMessage: traLoi });
    kq = await chayLuot(pt(z));
    [t] = await tin();
    c = await cauHinh();
    ok(`Zalo ${ten}: tin loi, ${thuLai ? 'thử lại' : 'thôi hẳn'}; lượt báo lỗi`, t.ket_qua === 'loi' && (t.thu_lai_luc !== null) === thuLai
      && kq.ok === false && kq.hong === 1 && c.loi_cuoi?.startsWith('Gửi tin:'), JSON.stringify({ t: [t.ket_qua, t.thu_lai_luc, t.loi], c: c.loi_cuoi }));
  }

  // 423: gửi lại không kèm chữ khách gõ.
  await donSach();
  await nhomCu();
  await datBan({ dip: 'Kỷ niệm', ghiChu: 'chữ bị chặn' });
  z = zalo({ sendMessage: ts => (ts.text.includes('chữ bị chặn') ? { ok: false, error_code: 423, description: 'banned' } : { ok: true, result: { message_id: 'zm-2' } }) });
  kq = await chayLuot(pt(z));
  [t] = await tin();
  ok('Zalo 423 (chữ nhạy cảm): gửi lại không kèm dịp, ghi chú → đã gửi', guiTin(z).length === 2 && t.ket_qua === 'da_gui'
    && !guiTin(z)[1].ts.text.includes('chữ bị chặn') && guiTin(z)[1].ts.text.includes('0912345678') && kq.ok, JSON.stringify(kq));

  // Token lọt từ câu lỗi của Zalo / fetch: không vào database.
  await donSach();
  await nhomCu();
  await datBan();
  z = { goi: [], f: taoGoiZalo(TOKEN, async () => { throw new Error(`connect ECONNREFUSED ${API_ZALO}/bot${TOKEN}/sendMessage`); }) };
  kq = await chayLuot(pt(z));
  const { rows: lo } = await db.query(`select coalesce(string_agg(loi, ' '), '') || ' ' || coalesce((select loi_cuoi from dat_ban_zalo_cau_hinh), '') as s from dat_ban_zalo_tin`);
  ok('fetch ném lỗi kèm token: database không chứa token', kq.ok === false && lo[0].s.length > 10 && !lo[0].s.includes('AbCdEfGh'), lo[0].s);
  ok('Kết quả trả về không chứa token', !JSON.stringify(kq).includes('AbCdEfGh'));

  // Thiếu token, thiếu database, database hỏng.
  // 0133: thiếu token chỉ là lỗi khi có tin Zalo chờ gửi (quán chỉ dùng thông báo đẩy thì lượt vẫn chạy).
  await donSach();
  z = zalo();
  kq = await chayLuot(pt(z, { token: '' }));
  ok('Thiếu token, không nhóm Zalo nào: lượt vẫn chạy, không báo lỗi, không gọi Zalo',
    kq.ok === true && z.goi.length === 0 && (await cauHinh()).loi_cuoi === null, JSON.stringify(kq));
  await nhomCu();
  await datBan();
  z = zalo();
  kq = await chayLuot(pt(z, { token: '' }));
  const [thieu] = await tin();
  ok('Thiếu token, có tin Zalo chờ: lượt báo lỗi, ghi nhịp tim kèm lỗi, tin chờ thử lại, không gọi Zalo',
    kq.ok === false && (await cauHinh()).loi_cuoi === 'Chưa đặt bí mật DAT_BAN_ZALO_BOT_TOKEN' && z.goi.length === 0
    && thieu?.ket_qua === 'loi' && thieu.thu_lai_luc !== null, JSON.stringify({ kq, thieu }));
  kq = await chayLuot(pt(zalo(), { rpc: null }));
  ok('Thiếu khóa database: ok false, không ném', kq.ok === false && /khóa database/.test(kq.loi_luot));
  let ghiNhip = null;
  kq = await chayLuot(pt(zalo(), { rpc: async (ten, ts) => {
    if (ten === 'dat_ban_zalo_lay_viec') throw new Error('mạng tới database đứt');
    if (ten === 'dat_ban_zalo_ket_thuc_luot') ghiNhip = ts.p_loi;
    return { data: { ok: true }, error: null };
  } }));
  ok('Database hỏng khi lấy việc: không ném, vẫn thử ghi nhịp tim kèm lỗi', kq.ok === false && /Không lấy được việc/.test(ghiNhip ?? ''), ghiNhip);
  kq = await chayLuot(pt(zalo(), { rpc: async () => { throw new Error('đứt hẳn'); } }));
  ok('Database đứt hẳn (cả ghi nhịp tim): vẫn không ném', kq.ok === false);

  // Ghi kết quả hỏng: tin nằm dang_gui, lượt sau (quá 5 phút) gửi lại.
  await donSach();
  await nhomCu();
  await datBan();
  kq = await chayLuot(pt(zalo(), { rpc: async (ten, ts) => (ten === 'dat_ban_zalo_ghi_ket_qua' ? { data: null, error: { message: '500' } } : rpc(ten, ts)) }));
  [t] = await tin();
  ok('Ghi kết quả hỏng: tin còn dang_gui (lượt sau sẽ lấy lại), không ném', kq.da_gui === 1 && t.ket_qua === 'dang_gui', JSON.stringify(t));

  // Hạn mỗi lượt: hết hạn thì tin còn lại để lượt sau (thử lại sau 1 phút), không phải lỗi.
  await donSach();
  await nhomCu();
  for (let i = 0; i < 3; i++) await datBan();
  let dongHo = 0;
  z = zalo({ sendMessage: () => { dongHo += 15_000; return { ok: true, result: { message_id: 'zm-h' } }; } });
  kq = await chayLuot(pt(z, { bayGio: () => dongHo }));
  const conLai = await tin(`t.ket_qua = 'loi'`);
  ok(`Mỗi tin 15 giây, hạn ${HAN_LUOT_MS / 1000} giây: gửi 2, để lại 1 cho lượt sau; lượt không báo lỗi`,
    kq.da_gui === 2 && kq.de_lai === 1 && kq.ok === true && guiTin(z).length === 2 && conLai.length === 1
    && conLai[0].loi === 'Lượt hết giờ, để lượt sau' && Math.abs(conLai[0].giay_thu_lai - 60) <= 15 && (await cauHinh()).loi_cuoi === null,
    JSON.stringify({ kq, conLai: conLai.map(t => [t.loi, t.giay_thu_lai]) }));

  // Vào bằng HTTP.
  const yc = (than, h = {}, method = 'POST') => new Request('https://vi-du/functions/v1/dat-ban-zalo', {
    method, headers: { 'Content-Type': 'application/json', ...h }, body: method === 'GET' ? undefined : JSON.stringify(than) });
  let res = await xuLyYeuCau(yc(null, {}, 'GET'), pt(zalo()));
  ok('GET → 405', res.status === 405);
  res = await xuLyYeuCau(yc({}), pt(zalo()));
  ok('POST không bí mật, không {"viec":"gui"} → 404', res.status === 404);
  res = await xuLyYeuCau(yc({ viec: 'gui' }), pt(zalo()));
  const jb = await res.json();
  ok('POST {"viec":"gui"} → chạy một lượt, 200', res.status === 200 && jb.ok === true, JSON.stringify(jb));
  await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second' where ket_qua = 'loi'`);
  if (!(await tin(`t.ket_qua = 'loi'`)).length) await datBan();
  res = await xuLyYeuCau(yc({ viec: 'gui' }), pt(zalo(), { token: '' }));
  ok('Thiếu token, có tin Zalo chờ → 503', res.status === 503);

  const su = (text, { nguoi = 'chu.zalo', chat = 'nhom.moi', loaiChat = 'GROUP', ten = 'Khánh', bot = false, ev = 'message.text.received', boc = false } = {}) => {
    const e = { event_name: ev, message: { message_id: 'm', date: 1, message_type: 'CHAT_MESSAGE',
      from: { id: nguoi, display_name: ten, is_bot: bot }, chat: { id: chat, chat_type: loaiChat }, text } };
    return yc(boc ? { ok: true, result: e } : e, { 'X-Bot-Api-Secret-Token': BIMAT });
  };
  res = await xuLyYeuCau(yc({ event_name: 'message.text.received' }, { 'X-Bot-Api-Secret-Token': 'sai' }), pt(zalo()));
  ok('Webhook sai bí mật → 403', res.status === 403);
  res = await xuLyYeuCau(yc({ event_name: 'message.text.received' }, { 'X-Bot-Api-Secret-Token': BIMAT.slice(0, 47) + 'x' }), pt(zalo()));
  ok('Webhook bí mật lệch một ký tự → 403', res.status === 403);
  res = await xuLyYeuCau(su('bật'), pt(zalo(), { token: '' }));
  ok('Webhook khi thiếu token → 503', res.status === 503);

  await donSach();
  z = zalo();
  res = await xuLyYeuCau(su('@Beeftown Đặt bàn bật q1'), pt(z));
  let [n] = (await db.query(`select * from dat_ban_zalo_nhom where chat_id = 'nhom.moi'`)).rows;
  ok('Chủ quán tag bot "bật q1" → nhóm nhận tin Q1, bot trả lời ✅', res.status === 200 && n?.dang_nhan && n.chi_nhanh_id === cnA.id
    && n.them_boi === 'chu.zalo' && guiTin(z)[0]?.ts.chat_id === 'nhom.moi' && guiTin(z)[0].ts.text.startsWith('✅'), JSON.stringify(guiTin(z)));
  z = zalo();
  await xuLyYeuCau(su('bật'), pt(z));
  ok('"bật" không mã, hai chi nhánh → hỏi mã, liệt kê q1, q7', guiTin(z)[0]?.ts.text.includes('q1, q7'), guiTin(z)[0]?.ts.text);
  z = zalo();
  res = await xuLyYeuCau(su('bật q1', { nguoi: 'nguoi.la', chat: 'nhom.la', ten: 'Người Lạ' }), pt(z));
  ok('Người không có trong DAT_BAN_ZALO_CHU "bật" → bot im lặng (không tốn hạn mức tin), không có nhóm mới',
    res.status === 200 && z.goi.length === 0
    && (await db.query(`select 1 from dat_ban_zalo_nhom where chat_id = 'nhom.la'`)).rows.length === 0, JSON.stringify(z.goi));
  z = zalo();
  await xuLyYeuCau(su('tắt', { nguoi: 'nguoi.la' }), pt(z));
  ok('Người lạ "tắt" → im lặng, nhóm vẫn nhận', z.goi.length === 0
    && (await db.query(`select dang_nhan from dat_ban_zalo_nhom where chat_id = 'nhom.moi'`)).rows[0].dang_nhan === true);
  for (const [cau, loaiChat] of [['thử', 'GROUP'], ['xin chào', 'GROUP'], ['chào bot', 'PRIVATE']]) {
    z = zalo();
    await xuLyYeuCau(su(cau, { nguoi: 'nguoi.la', chat: 'cho.la', loaiChat }), pt(z));
    ok(`Người lạ "${cau}" (${loaiChat}) → im lặng`, z.goi.length === 0, JSON.stringify(z.goi));
  }
  z = zalo();
  await xuLyYeuCau(su('bật q1'), pt(z, { nguoiDuyet: [] }));
  ok('Chưa cài DAT_BAN_ZALO_CHU → nói rõ, kèm mã Zalo', guiTin(z)[0]?.ts.text.includes('DAT_BAN_ZALO_CHU') && guiTin(z)[0].ts.text.includes('chu.zalo'));
  z = zalo();
  await xuLyYeuCau(su('thử'), pt(z));
  ok('Chủ quán "thử": tin mẫu, không dữ liệu thật', guiTin(z)[0]?.ts.text.startsWith('TIN THỬ') && guiTin(z)[0].ts.text.includes('Khách Thử')
    && !guiTin(z)[0].ts.text.includes('0912345678'), guiTin(z)[0]?.ts.text);
  z = zalo();
  await xuLyYeuCau(su('xin chào'), pt(z));
  ok('Câu khác → cách dùng', guiTin(z)[0]?.ts.text.startsWith('Bot báo đặt bàn của Beeftown'));
  z = zalo();
  await xuLyYeuCau(su('@Beeftown Đặt bàn tắt', { boc: true }), pt(z));
  [n] = (await db.query(`select * from dat_ban_zalo_nhom where chat_id = 'nhom.moi'`)).rows;
  ok('Chủ quán "tắt" (sự kiện bọc trong result) → thôi nhận', n.dang_nhan === false && guiTin(z)[0]?.ts.text.startsWith('Đã tắt'), guiTin(z)[0]?.ts.text);
  z = zalo();
  await xuLyYeuCau(su('chào', { loaiChat: 'PRIVATE', chat: 'rieng.1', nguoi: 'nguoi.moi', ten: 'Lan' }), pt(z, { nguoiDuyet: [] }));
  ok('Chưa cài DAT_BAN_ZALO_CHU, nhắn riêng → bot trả mã Zalo của người nhắn (để chủ quán cài)', guiTin(z)[0]?.ts.chat_id === 'rieng.1'
    && guiTin(z)[0].ts.text.includes('Mã Zalo của Lan: nguoi.moi'), guiTin(z)[0]?.ts.text);
  z = zalo();
  await xuLyYeuCau(su('bật q1', { bot: true }), pt(z));
  ok('Tin từ bot khác → im lặng', z.goi.length === 0);
  z = zalo();
  await xuLyYeuCau(su('bật', { ev: 'message.sticker.received' }), pt(z));
  ok('Sự kiện không phải chữ → im lặng', z.goi.length === 0);
  z = zalo();
  res = await xuLyYeuCau(new Request('https://vi-du', { method: 'POST', headers: { 'X-Bot-Api-Secret-Token': BIMAT }, body: '{không phải json' }), pt(z));
  ok('Thân hỏng → 200, im lặng (Zalo không gửi lại mãi)', res.status === 200 && z.goi.length === 0);
  z = zalo();
  await xuLyYeuCau(su('bật q1', { chat: 'nhom.q1' }), pt(z, { rpc: async () => { throw new Error('đứt'); } }));
  ok('Database hỏng khi bật → bot nói thử lại sau, không ném', guiTin(z)[0]?.ts.text.includes('thử lại sau'));
});

await traGioDatabase(db);
process.exit(ketThuc('BÁO ĐẶT BÀN VÀO NHÓM ZALO'));
