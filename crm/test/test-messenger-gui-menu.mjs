/**
 * BEEFTOWN — GỬI ĐỦ MENU QUA MESSENGER: DATABASE (0134) VÀ EDGE FUNCTION messenger-gui-menu
 * ======================================================================================
 *
 *     node test/test-messenger-gui-menu.mjs
 *
 * Khánh 15/12/2026: nhân viên trả lời khách trong hộp thư Trang Facebook bằng câu trả lời mẫu "menu" (câu mở đầu, đường
 * dẫn beeftown.vn/thuc-don, một ảnh) → hàm thấy echo của chính Trang và gửi nốt các trang menu cho đúng khách đó, một
 * lần gọi Send API. Meta và Storage là giả (không mạng, không token thật); database là PGlite với mọi migration.
 * Theo 9 mục "xong":
 *
 *   1. quyen — hai hàm chỉ service_role gọi được (anon, chủ, nhân viên: không); bảng không vai nào đọc / ghi thẳng;
 *      webhook thiếu / sai chữ ký → 403 trước khi đọc JSON; GET sai verify token → 403; thiếu bí mật → 503.
 *   2. bam-hai-lan — Meta giao lặp (tuần tự hay song song) cùng mid: Send API chỉ một lần; ghi kết quả hai lần không đổi gì.
 *   3. gio-vn — không áp dụng: không ngày giờ VN nào (dọn 30 ngày và đèn tính theo now(), khoảng thời gian tương đối).
 *   4. chu-va-so — câu mở đầu so sau khi chuẩn hóa NFC, gộp khoảng trắng, không phân biệt hoa thường; thiếu dấu thì không
 *      khớp; tên ảnh xếp theo từng ký tự ("02_…" trước "10_…").
 *   5. mat-mang — Meta từ chối (loi), quá 24 giờ (mã 10 / 2018278 → qua_24h), Meta 200 không message_id, mất kết nối,
 *      hết giờ (khong_ro — có thể khách đã nhận, không nói chắc), Storage hỏng / trống, database hỏng: không ném lỗi,
 *      không gửi lại, token / PSID / khóa database không lọt vào bảng hay log.
 *   6. ton-kho — không áp dụng: không đụng kho.
 *   7. cau-chu — không câu raise mới; không chữ nào hiện cho khách (hàm chỉ gửi ảnh).
 *   8. migration — 0134 chạy sau 0132: thân suc_khoe_so_lieu nguyên văn 0132, chỉ thêm ô messenger_menu.
 *   9. dich-vu-ngoai — đèn "Gửi menu qua Messenger": số liệu suc_khoe_so_lieu() ở đây, màu và câu ở test-suc-khoe-web.mjs.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, UID } from './kho-chung.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GOC = join(__dirname, '..', '..');
const MIG = join(GOC, 'crm', 'supabase', 'migrations');
const THU_MUC_HAM = join(GOC, 'crm', 'supabase', 'functions', 'messenger-gui-menu');
const XL = await import(pathToFileURL(join(THU_MUC_HAM, 'xu-ly.ts')).href);
const { xuLyYeuCau, tachTinMenu, laTinMenu, chuanHoaChu, kiemChuKy, bangNhauHang, xacMinhWebhook, bamPsid, chonAnh,
        thanGuiAnh, moTaLoiMeta, lamSach, thieuBiMat, quenDaBao, diaChiAnh, laQua24h, goiSendApi, CAU_MO_DAU_MENU,
        PHIEN_BAN_GRAPH, URL_GUI_TIN, ANH_TOI_DA, KHO_ANH, THU_MUC_ANH, TIN_TOI_DA, BODY_TOI_DA, HET_GIO_META_MS } = XL;

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — GỬI ĐỦ MENU QUA MESSENGER (0134)');
const { db, cnA, cnB, duoi, duoiAnon } = await dungDatabase();

// ---- Bí mật giả: không bao giờ được lọt vào bảng, log hay câu lỗi ----
const APP_SECRET = 'appsecret-gia-0123456789abcdef';
const PAGE_TOKEN = 'EAAGiaTokenTrangBeeftown0123456789XYZ';
const VERIFY = 'verify-gia-0123456789abcdef0123456789';
const KHOA_DB = 'eyJkhoa-dich-vu-gia.0123456789';
const URL_DB = 'https://duan-gia.supabase.co';
const PSID = '24680135792468013';           // 17 chữ số — dạng PSID thật
const PAGE_ID = '111222333444555';

/** Câu trả lời mẫu "menu" đúng như nhân viên đang dùng (15/12/2026). */
const CAU_MAU = 'Em xin phép gửi Menu quán em ạ, riêng về phần bò thì mình sẽ chọn ở quầy với giá và trọng lượng gắn trên '
  + 'nhãn, mình chọn phần bò mình muốn và nướng tại bàn.\n\nbeeftown.vn/thuc-don';
const TEN_ANH = ['02_sot-kimchi.jpg', '03_tartare-salad.jpg', '04_com.jpg', '05_mi-y.jpg', '06_mien-mi.jpg',
  '07_canh-han-quoc.jpg', '08_mon-kem-trang-mieng.jpg', '09_do-uong.jpg'];

const HAM = [
  ['messenger_menu_xin_gui', `select messenger_menu_xin_gui('m.quyen', '${'a'.repeat(64)}') as r`],
  ['messenger_menu_ghi_ket_qua', `select messenger_menu_ghi_ket_qua('m.quyen', 'da_gui', 8, null) as r`],
];
const BANG = 'messenger_menu_da_gui';

/** Chạy dưới vai service_role — vai của Edge Function. */
async function dichVu(sql, p = []) {
  await db.exec('set role service_role');
  try { return { rows: (await db.query(sql, p)).rows, loi: null }; }
  catch (e) { return { rows: null, loi: e.message }; }
  finally { await db.exec('reset role'); }
}
const rpc = async (ten, thamSo) => {
  const khoa = Object.keys(thamSo);
  const r = await dichVu(`select ${ten}(${khoa.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, khoa.map(k => thamSo[k]));
  return r.loi ? { data: null, error: r.loi } : { data: r.rows[0].r, error: null };
};
const dong = async (mid) => (await db.query(`select * from ${BANG} where mid = $1`, [mid])).rows[0] ?? null;
const donSach = () => db.query(`delete from ${BANG}`);
const oSucKhoe = async () => (await db.query(
  `select suc_khoe_so_lieu(array[$1::uuid, $2::uuid], '{}'::jsonb) -> 'messenger_menu' as r`, [cnA.id, cnB.id])).rows[0].r;

// ---- Webhook giả của Meta ----
const kyTen = (body, khoa = APP_SECRET) => `sha256=${createHmac('sha256', khoa).update(body).digest('hex')}`;
/** Echo của tin Trang gửi. Truyền text: undefined để bỏ hẳn trường text (echo của ảnh). */
const echo = (o = {}) => {
  const { mid = 'm.1', psid = PSID, attachments, isEcho = true, appId = 263902037430900 } = o;
  const text = 'text' in o ? o.text : CAU_MAU;
  return {
    sender: { id: PAGE_ID }, recipient: { id: psid }, timestamp: 1765790000000,
    message: { ...(isEcho ? { is_echo: true, app_id: appId } : {}), mid, ...(text !== undefined ? { text } : {}), ...(attachments ? { attachments } : {}) },
  };
};
const tinKhach = ({ mid = 'k.1', text = CAU_MAU } = {}) => ({
  sender: { id: PSID }, recipient: { id: PAGE_ID }, timestamp: 1765790000000, message: { mid, text },
});
const webhook = (messaging = [], standby = []) => ({
  object: 'page',
  entry: [{ id: PAGE_ID, time: 1765790000000, ...(messaging.length ? { messaging } : {}), ...(standby.length ? { standby } : {}) }],
});
function yeuCau(json, { kyBang = APP_SECRET, chuKy, method = 'POST' } = {}) {
  const body = typeof json === 'string' ? json : JSON.stringify(json);
  const headers = { 'Content-Type': 'application/json' };
  const ky = chuKy === undefined ? kyTen(body, kyBang) : chuKy;
  if (ky !== null) headers['X-Hub-Signature-256'] = ky;
  return new Request(`${URL_DB}/functions/v1/messenger-gui-menu`, { method, headers, body });
}

// ---- fetch giả: database (PGlite), Storage, Meta ----
const anhMacDinh = () => [
  { name: '.emptyFolderPlaceholder', id: 'p0' },
  ...[...TEN_ANH].reverse().map((name, i) => ({ name, id: `f${i}` })),
];
function taoMoiTruong({ storage = () => Response.json(anhMacDinh()), meta = () => Response.json({ recipient_id: PSID, message_id: 'm_gui_1' }),
                        rpcHong = false, chayNen } = {}) {
  const goi = { rpc: [], storage: [], meta: [] };
  const log = [];
  const f = async (url, init = {}) => {
    const u = String(url);
    if (u.startsWith(`${URL_DB}/rest/v1/rpc/`)) {
      goi.rpc.push({ url: u, init });
      if (rpcHong) return Response.json({ code: 'PGRST000', message: 'database không trả lời' }, { status: 503 });
      const ten = u.slice(`${URL_DB}/rest/v1/rpc/`.length);
      const r = await rpc(ten, JSON.parse(init.body));
      return r.error ? Response.json({ code: 'P0001', message: r.error }, { status: 400 }) : Response.json(r.data);
    }
    if (u === `${URL_DB}/storage/v1/object/list/${KHO_ANH}`) { goi.storage.push({ url: u, init }); return storage(init); }
    if (u.startsWith(URL_GUI_TIN)) { goi.meta.push({ url: u, init, than: JSON.parse(init.body) }); return meta(init); }
    throw new Error(`fetch lạ: ${u}`);
  };
  const pt = { appSecret: APP_SECRET, pageToken: PAGE_TOKEN, verifyToken: VERIFY, urlDb: URL_DB, khoaDb: KHOA_DB,
    fetch: f, chayNen: chayNen ?? null, ghiLog: c => log.push(c) };
  return { pt, goi, log };
}
/** Mọi câu log của mọi nhóm — cuối file kiểm không câu nào mang bí mật hay PSID. */
const tatCaLog = [];
const giuLog = log => { tatCaLog.push(...log); return log; };

await nhom('1 · QUYỀN — hai hàm chỉ service_role, bảng không ai đọc / ghi thẳng', async () => {
  await donSach();
  for (const [ten, sql] of HAM) {
    const a = await duoiAnon(sql);
    ok(`anon không gọi được ${ten}`, a.loi !== null && /permission denied/i.test(a.loi), a.loi ?? 'chạy được');
    for (const uid of [UID.chu, UID.qlA, UID.nvQuayA, UID.mktA]) {
      const r = await duoi(uid, sql);
      ok(`nhân sự ${uid.slice(-2)} không gọi được ${ten}`, r.loi !== null && /permission denied/i.test(r.loi), r.loi ?? 'chạy được');
    }
    const dv = await dichVu(sql);
    ok(`service_role gọi được ${ten}`, dv.loi === null, dv.loi ?? '');
  }
  const a = await duoiAnon(`select * from ${BANG}`);
  ok(`anon không đọc được ${BANG}`, a.loi !== null, JSON.stringify(a.rows));
  for (const [cau, sql] of [['đọc', `select * from ${BANG}`], ['xóa', `delete from ${BANG}`],
    ['ghi', `insert into ${BANG} (mid, psid_bam) values ('m.x', '${'b'.repeat(64)}')`]]) {
    const c = await duoi(UID.chu, sql);
    ok(`chủ không ${cau} thẳng được ${BANG}`, c.loi !== null, 'chạy được');
  }
  const { rows: dinh } = await db.query(
    `select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'messenger_menu_%' order by 1`);
  ok('Hai hàm messenger_menu_* đều security definer, search_path = public',
    dinh.length === 2 && dinh.every(h => h.prosecdef && (h.proconfig ?? []).includes('search_path=public')), JSON.stringify(dinh));
  const { rows: [rls] } = await db.query(`select relrowsecurity from pg_class where relname = $1`, [BANG]);
  ok('Bảng bật RLS', rls?.relrowsecurity === true);
  const sk = await duoi(UID.chu, `select suc_khoe_so_lieu(array[]::uuid[], '{}'::jsonb) as r`);
  ok('suc_khoe_so_lieu vẫn không cho nhân sự gọi thẳng (thay thân hàm không trả lại quyền)', sk.loi !== null, 'chạy được');
  await donSach();
  const ht = await duoi(UID.chu, `select suc_khoe_he_thong() as r`);
  const o = ht.rows?.[0]?.r?.messenger_menu;
  ok('suc_khoe_he_thong() của chủ có ô messenger_menu (bảng trống: chưa lần nào, 0 lượt)',
    ht.loi === null && o && o.lan_cuoi === null && o.gui_7_ngay === 0 && o.loi_7_ngay === 0, ht.loi ?? JSON.stringify(o));
  await donSach();
});

await nhom('2 · GIỮ CHỖ VÀ GHI KẾT QUẢ — mỗi mid một lần', async () => {
  await donSach();
  const bam = await bamPsid(PSID, APP_SECRET);
  let r = await rpc('messenger_menu_xin_gui', { p_mid: 'm.a', p_psid_bam: bam });
  ok('Lần đầu → gui: true', r.data?.gui === true, JSON.stringify(r));
  r = await rpc('messenger_menu_xin_gui', { p_mid: 'm.a', p_psid_bam: bam });
  ok('Cùng mid lần hai → gui: false, ly_do trung', r.data?.gui === false && r.data.ly_do === 'trung', JSON.stringify(r));
  const [p1, p2] = await Promise.all([
    rpc('messenger_menu_xin_gui', { p_mid: 'm.song', p_psid_bam: bam }),
    rpc('messenger_menu_xin_gui', { p_mid: 'm.song', p_psid_bam: bam })]);
  ok('Hai lần giao song song cùng mid → đúng một lần gui: true', [p1, p2].filter(x => x.data?.gui === true).length === 1,
    JSON.stringify([p1, p2]));
  for (const [ten, mid, ps] of [['mid trống', '  ', bam], ['mid quá 300 ký tự', 'm'.repeat(301), bam], ['mid null', null, bam],
    ['chuỗi băm không phải 64 hex', 'm.b', PSID], ['chuỗi băm null', 'm.b', null]]) {
    r = await rpc('messenger_menu_xin_gui', { p_mid: mid, p_psid_bam: ps });
    ok(`${ten} → gui: false, ly_do sai (không ném lỗi)`, r.error === null && r.data?.gui === false && r.data.ly_do === 'sai', JSON.stringify(r));
  }
  r = await rpc('messenger_menu_xin_gui', { p_mid: 'm.hoa', p_psid_bam: bam.toUpperCase() });
  ok('Chuỗi băm chữ hoa → lưu chữ thường', r.data?.gui === true && (await dong('m.hoa'))?.psid_bam === bam);
  const d = await dong('m.a');
  ok('Dòng mới: dang_gui, 0 ảnh, chưa lỗi, chưa xong; psid_bam đúng HMAC-SHA256(PSID, app secret) — không PSID thô',
    d?.trang_thai === 'dang_gui' && d.so_anh === 0 && d.loi === null && d.xong_luc === null
    && d.psid_bam === createHmac('sha256', APP_SECRET).update(PSID).digest('hex'), JSON.stringify(d));
  const { rows: cot } = await db.query(
    `select column_name from information_schema.columns where table_name = $1 order by ordinal_position`, [BANG]);
  ok('Bảng không có cột chữ của tin hay PSID thô', JSON.stringify(cot.map(c => c.column_name))
    === '["mid","psid_bam","nhan_luc","trang_thai","so_anh","loi","xong_luc"]', JSON.stringify(cot));

  for (const kq of ['', 'xong', null, 'DA_GUI']) {
    r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.a', p_ket_qua: kq, p_so_anh: 8, p_loi: null });
    ok(`Kết quả lạ ${JSON.stringify(kq)} → ok: false, ly_do sai, dòng vẫn dang_gui`, r.data?.ok === false && r.data.ly_do === 'sai'
      && (await dong('m.a'))?.trang_thai === 'dang_gui', JSON.stringify(r));
  }
  r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.a', p_ket_qua: 'da_gui', p_so_anh: 8, p_loi: 'bỏ qua khi ok' });
  const a1 = await dong('m.a');
  ok('Ghi ok → da_gui, 8 ảnh, không câu lỗi, có xong_luc', r.data?.ok === true && r.data.trang_thai === 'da_gui'
    && a1.trang_thai === 'da_gui' && a1.so_anh === 8 && a1.loi === null && a1.xong_luc !== null, JSON.stringify([r, a1]));
  r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.a', p_ket_qua: 'loi', p_so_anh: 1, p_loi: 'muộn' });
  const a2 = await dong('m.a');
  ok('Ghi lần hai (dòng đã xong) → ok: false, không đổi gì', r.data?.ok === false && a2.trang_thai === 'da_gui' && a2.so_anh === 8
    && a2.loi === null, JSON.stringify([r, a2]));
  r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.khong-co', p_ket_qua: 'da_gui', p_so_anh: 8, p_loi: null });
  ok('Ghi mid không có → ok: false', r.data?.ok === false, JSON.stringify(r));
  r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.song', p_ket_qua: 'loi', p_so_anh: 99, p_loi: 'x'.repeat(900) });
  const s = await dong('m.song');
  ok('Ghi lỗi: số ảnh kẹp 30, câu lỗi cắt 500 ký tự', s.trang_thai === 'loi' && s.so_anh === 30 && s.loi.length === 500, JSON.stringify(s).slice(0, 200));
  r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: 'm.hoa', p_ket_qua: 'loi', p_so_anh: -3, p_loi: '   ' });
  const h = await dong('m.hoa');
  ok('Ghi lỗi không câu → "Lỗi không rõ", số ảnh âm → 0', h.trang_thai === 'loi' && h.loi === 'Lỗi không rõ' && h.so_anh === 0, JSON.stringify(h));
  for (const kq of ['khong_ro', 'qua_24h']) {
    await rpc('messenger_menu_xin_gui', { p_mid: `m.${kq}`, p_psid_bam: bam });
    r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: `m.${kq}`, p_ket_qua: ` ${kq} `, p_so_anh: 8, p_loi: 'câu của Meta' });
    const k = await dong(`m.${kq}`);
    ok(`Ghi ${kq} → trạng thái ${kq}, giữ câu lỗi`, r.data?.ok === true && k.trang_thai === kq && k.loi === 'câu của Meta', JSON.stringify(k));
  }

  // Dọn 30 ngày ở mỗi lần giữ chỗ.
  await db.query(`insert into ${BANG} (mid, psid_bam, nhan_luc, trang_thai) values
    ('m.31ngay', $1, now() - interval '31 days', 'da_gui'), ('m.29ngay', $1, now() - interval '29 days', 'loi')`, [bam]);
  await rpc('messenger_menu_xin_gui', { p_mid: 'm.don', p_psid_bam: bam });
  ok('Giữ chỗ xóa dòng quá 30 ngày, giữ dòng 29 ngày', (await dong('m.31ngay')) === null && (await dong('m.29ngay')) !== null);
  await donSach();
});

await nhom('3 · ĐÈN SỨC KHỎE — ô messenger_menu của suc_khoe_so_lieu', async () => {
  await donSach();
  let o = await oSucKhoe();
  ok('Bảng trống: mọi mốc null, 0 lượt', o && o.lan_cuoi === null && o.gui_cuoi === null && o.loi_cuoi === null
    && o.gui_7_ngay === 0 && o.loi_7_ngay === 0 && o.khong_ro_7_ngay === 0 && o.qua_24h_7_ngay === 0, JSON.stringify(o));
  const bam = 'c'.repeat(64);
  await db.query(`insert into ${BANG} (mid, psid_bam, nhan_luc, trang_thai) values
    ('s.gui1h',   $1, now() - interval '1 hour', 'da_gui'),
    ('s.gui8d',   $1, now() - interval '8 days', 'da_gui'),
    ('s.loi2h',   $1, now() - interval '2 hours', 'loi'),
    ('s.loi8d',   $1, now() - interval '8 days', 'loi'),
    ('s.ro3h',    $1, now() - interval '3 hours', 'khong_ro'),
    ('s.q24h',    $1, now() - interval '4 hours', 'qua_24h'),
    ('s.q24h8d',  $1, now() - interval '8 days', 'qua_24h'),
    ('s.ket10p',  $1, now() - interval '10 minutes', 'dang_gui'),
    ('s.dang1p',  $1, now() - interval '1 minute', 'dang_gui')`, [bam]);
  o = await oSucKhoe();
  const phut = t => (Date.now() - new Date(t).getTime()) / 60000;
  ok('gui_7_ngay = 1 (dòng 8 ngày không tính)', o.gui_7_ngay === 1, JSON.stringify(o));
  ok('loi_7_ngay = 1: chỉ lần bị từ chối 2 giờ (dòng 8 ngày không tính)', o.loi_7_ngay === 1, JSON.stringify(o));
  ok('khong_ro_7_ngay = 2: không chắc 3 giờ + "đang gửi" kẹt quá 5 phút; đang gửi 1 phút chưa tính', o.khong_ro_7_ngay === 2, JSON.stringify(o));
  ok('qua_24h_7_ngay = 1 (dòng 8 ngày không tính)', o.qua_24h_7_ngay === 1, JSON.stringify(o));
  ok('lan_cuoi = lượt mới nhất (1 phút)', Math.abs(phut(o.lan_cuoi) - 1) < 0.5, o.lan_cuoi);
  ok('gui_cuoi = 1 giờ trước', Math.abs(phut(o.gui_cuoi) - 60) < 0.5, o.gui_cuoi);
  ok('loi_cuoi = lần bị từ chối 2 giờ trước (lượt kẹt, không chắc, quá 24 giờ không tính)', Math.abs(phut(o.loi_cuoi) - 120) < 0.5, o.loi_cuoi);
  await donSach();
  // Chỉ 30 ngày gần nhất: ngưng dùng thì đèn về "Chưa bật", dù dòng cũ chưa bị dọn.
  await db.query(`insert into ${BANG} (mid, psid_bam, nhan_luc, trang_thai) values
    ('s.gui40d', $1, now() - interval '40 days', 'da_gui'), ('s.loi35d', $1, now() - interval '35 days', 'loi')`, [bam]);
  o = await oSucKhoe();
  ok('Dòng quá 30 ngày (chưa dọn) không vào ô: mọi mốc null', o.lan_cuoi === null && o.gui_cuoi === null && o.loi_cuoi === null, JSON.stringify(o));
  await donSach();
});

await nhom('4 · MIGRATION — thân suc_khoe_so_lieu nguyên văn 0132, chỉ thêm ô messenger_menu', async () => {
  const tep = dau => readFileSync(join(MIG, readdirSync(MIG).find(f => f.startsWith(dau))), 'utf8');
  const than = sql => {
    const dongs = sql.split('\n');
    const dau = dongs.findIndex(l => l.startsWith('create or replace function suc_khoe_so_lieu('));
    const cuoi = dongs.findIndex((l, i) => i > dau && l.startsWith('$$;'));
    return dau < 0 || cuoi < 0 ? null : dongs.slice(dau, cuoi + 1);
  };
  const cu = than(tep('0132_'));
  const moi = than(tep('0134_'));
  ok('Thấy thân suc_khoe_so_lieu ở 0132 và 0134', !!cu && !!moi);
  const dau = moi.findIndex(l => l.includes('0134 · đèn'));
  const cuoi = moi.findIndex(l => l.includes("where g.nhan_luc > now() - interval '30 days'),"));
  ok('Ô mới nằm ngay trước \'chi_nhanh\', v_ds', dau > 0 && cuoi > dau && moi[cuoi + 1] === "    'chi_nhanh', v_ds);");
  const bo = [...moi.slice(0, dau), ...moi.slice(cuoi + 1)];
  ok('Bỏ ô mới ra thì 0134 y hệt 0132 từng dòng', JSON.stringify(bo) === JSON.stringify(cu),
    `${bo.length} so với ${cu?.length} dòng; dòng khác đầu tiên: ${bo.findIndex((l, i) => l !== cu?.[i])}`);
  const sql = tep('0134_').split('\n').map(l => l.replace(/--.*$/, '')).join('\n');   // bỏ chú thích
  ok('0134 không thêm enum, không raise exception', !/alter\s+type|raise\s+exception/i.test(sql));
  ok('0134: câu delete duy nhất nằm trong thân messenger_menu_xin_gui',
    (sql.match(/^\s*delete\s+from/gim) ?? []).length === 1 && /delete from messenger_menu_da_gui where nhan_luc < now\(\) - interval '30 days'/.test(sql));
});

await nhom('5 · CÂU MỞ ĐẦU — chuẩn hóa rồi so phần đầu', async () => {
  ok('Hằng CAU_MO_DAU_MENU đúng câu Khánh đưa', CAU_MO_DAU_MENU === 'Em xin phép gửi Menu quán em ạ');
  const ca = [
    ['câu trả lời mẫu đầy đủ (hai dòng, đường dẫn)', CAU_MAU, true],
    ['chỉ câu mở đầu', 'Em xin phép gửi Menu quán em ạ', true],
    ['dạng NFD (dấu tách rời, iPhone dán)', CAU_MAU.normalize('NFD'), true],
    ['chữ hoa hết', CAU_MAU.toUpperCase(), true],
    ['chữ thường hết', CAU_MAU.toLowerCase(), true],
    ['khoảng trắng thừa, xuống dòng, dấu cách không ngắt', '  \n Em  xin phép\tgửi \n Menu quán   em ạ, …', true],
    ['câu mẫu bị sửa đuôi nhưng giữ câu mở đầu', 'Em xin phép gửi Menu quán em ạ. Chúc anh chị ngon miệng!', true],
    ['thiếu dấu', 'Em xin phep gui Menu quan em a, rieng ve phan bo', false],
    ['thiếu chữ cuối "ạ"', 'Em xin phép gửi Menu quán em', false],
    ['câu mở đầu nằm giữa tin', 'Dạ. Em xin phép gửi Menu quán em ạ', false],
    ['tin khác của nhân viên', 'Dạ quán mở cửa 11h đến 14h và 17h đến 23h ạ', false],
    ['chữ rỗng', '', false],
  ];
  for (const [ten, chu, mong] of ca) ok(`${ten} → ${mong ? 'khớp' : 'không khớp'}`, laTinMenu(chu) === mong);
  ok('Không phải chuỗi (undefined, số, mảng) → không khớp', [undefined, null, 42, ['Em xin phép gửi Menu quán em ạ']].every(x => laTinMenu(x) === false));
  ok('chuanHoaChu: NFC, gộp khoảng trắng, chữ thường', chuanHoaChu('  Ạ \n B ') === 'ạ b' && chuanHoaChu('ạ'.normalize('NFD')) === 'ạ');
});

await nhom('6 · CHỮ KÝ, XÁC MINH, PHÂN TÍCH WEBHOOK', async () => {
  const body = JSON.stringify(webhook([echo()]));
  ok('Chữ ký đúng → true', await kiemChuKy(body, kyTen(body), APP_SECRET));
  ok('Chữ ký đúng, hex chữ hoa → true', await kiemChuKy(body, `sha256=${kyTen(body).slice(7).toUpperCase()}`, APP_SECRET));
  ok('Chữ ký đúng trên body dạng byte → true', await kiemChuKy(new TextEncoder().encode(body), kyTen(body), APP_SECRET));
  ok('Chữ ký bằng khóa khác → false', !(await kiemChuKy(body, kyTen(body, 'khoa-khac'), APP_SECRET)));
  ok('Body bị sửa một ký tự → false', !(await kiemChuKy(body.replace('m.1', 'm.2'), kyTen(body), APP_SECRET)));
  ok('Thiếu tiền tố sha256= → false', !(await kiemChuKy(body, kyTen(body).slice(7), APP_SECRET)));
  ok('sha1= (header cũ) → false', !(await kiemChuKy(body, `sha1=${'a'.repeat(40)}`, APP_SECRET)));
  ok('Hex sai độ dài / ký tự lạ → false', !(await kiemChuKy(body, 'sha256=abc', APP_SECRET))
    && !(await kiemChuKy(body, `sha256=${'z'.repeat(64)}`, APP_SECRET)));
  ok('Không header / app secret rỗng → false', !(await kiemChuKy(body, null, APP_SECRET)) && !(await kiemChuKy(body, kyTen(body, ''), '')));
  ok('bangNhauHang: bằng / khác / khác độ dài / rỗng', bangNhauHang('abc', 'abc') && !bangNhauHang('abc', 'abd')
    && !bangNhauHang('abc', 'abcd') && !bangNhauHang('', 'a') && bangNhauHang('', ''));

  const url = q => new URL(`${URL_DB}/functions/v1/messenger-gui-menu?${new URLSearchParams(q)}`);
  ok('Xác minh đúng → trả challenge', xacMinhWebhook(url({ 'hub.mode': 'subscribe', 'hub.verify_token': VERIFY, 'hub.challenge': '1158201444' }), VERIFY) === '1158201444');
  ok('Sai verify token → null', xacMinhWebhook(url({ 'hub.mode': 'subscribe', 'hub.verify_token': 'sai', 'hub.challenge': '1' }), VERIFY) === null);
  ok('hub.mode khác subscribe → null', xacMinhWebhook(url({ 'hub.mode': 'unsubscribe', 'hub.verify_token': VERIFY, 'hub.challenge': '1' }), VERIFY) === null);
  ok('Không challenge / challenge quá 256 ký tự → null',
    xacMinhWebhook(url({ 'hub.mode': 'subscribe', 'hub.verify_token': VERIFY }), VERIFY) === null
    && xacMinhWebhook(url({ 'hub.mode': 'subscribe', 'hub.verify_token': VERIFY, 'hub.challenge': '9'.repeat(257) }), VERIFY) === null);
  ok('Verify token cài rỗng → null (kể cả khi Meta gửi rỗng)', xacMinhWebhook(url({ 'hub.mode': 'subscribe', 'hub.verify_token': '', 'hub.challenge': '1' }), '') === null);

  let ds = tachTinMenu(webhook([echo()]));
  ok('Echo câu mẫu → một tin {mid, psid = recipient.id}', ds.length === 1 && ds[0].mid === 'm.1' && ds[0].psid === PSID, JSON.stringify(ds));
  ds = tachTinMenu(webhook([], [echo({ mid: 'm.standby' })]));
  ok('Echo nằm trong standby (hộp thư Trang đang giữ cuộc trò chuyện) → vẫn đọc', ds.length === 1 && ds[0].mid === 'm.standby');
  ok('Tin của khách gõ đúng câu mẫu (không is_echo) → không bao giờ', tachTinMenu(webhook([tinKhach()])).length === 0);
  ok('Echo không is_echo: true (is_echo: "true") → bỏ', tachTinMenu(webhook([{ ...echo(), message: { ...echo().message, is_echo: 'true' } }])).length === 0);
  const anh = [{ type: 'image', payload: { url: 'https://scontent.example/a.jpg' } }];
  ok('Echo chỉ có ảnh (ảnh hàm vừa gửi, ảnh nhân viên gửi) → bỏ', tachTinMenu(webhook([echo({ text: undefined, attachments: anh })])).length === 0);
  ok('Echo ảnh có chữ khác → bỏ', tachTinMenu(webhook([echo({ text: 'Dạ đây ạ', attachments: anh })])).length === 0);
  ok('Echo tin khác của nhân viên → bỏ', tachTinMenu(webhook([echo({ text: 'Dạ quán mở cửa 11h ạ' })])).length === 0);
  ok('Cùng mid hai lần trong một lần giao → một tin', tachTinMenu(webhook([echo(), echo()], [echo()])).length === 1);
  ok('Hai mid khác nhau → hai tin', tachTinMenu(webhook([echo({ mid: 'm.x' }), echo({ mid: 'm.y', psid: '13579' })])).length === 2);
  ok('PSID lạ (rỗng, có dấu cách, quá dài) / mid thiếu → bỏ',
    tachTinMenu(webhook([echo({ psid: '' }), echo({ psid: '12 34', mid: 'm.p2' }), echo({ psid: '9'.repeat(101), mid: 'm.p3' }),
      { ...echo(), message: { is_echo: true, text: CAU_MAU } }])).length === 0);
  ok('object khác "page" (instagram) / JSON lạ → không tin nào', tachTinMenu({ ...webhook([echo()]), object: 'instagram' }).length === 0
    && [null, 7, 'x', [], { object: 'page' }, { object: 'page', entry: 'x' }, { object: 'page', entry: [null, 3, { messaging: 'x' }] }]
      .every(j => tachTinMenu(j).length === 0));
  const nhieu = webhook(Array.from({ length: TIN_TOI_DA + 5 }, (_, i) => echo({ mid: `m.n${i}` })));
  ok(`Quá ${TIN_TOI_DA} tin trong một lần giao → chỉ ${TIN_TOI_DA}`, tachTinMenu(nhieu).length === TIN_TOI_DA);
});

await nhom('7 · ẢNH VÀ THÂN SEND API', async () => {
  ok('Graph API một hằng: v27.0, /me/messages', PHIEN_BAN_GRAPH === 'v27.0' && URL_GUI_TIN === 'https://graph.facebook.com/v27.0/me/messages');
  let urls = chonAnh(anhMacDinh(), URL_DB);
  ok('8 ảnh, xếp theo tên (02 → 09), bỏ file giữ chỗ', urls.length === 8
    && urls.every((u, i) => u === `${URL_DB}/storage/v1/object/public/${KHO_ANH}/${THU_MUC_ANH}/${TEN_ANH[i]}`), JSON.stringify(urls));
  urls = chonAnh([
    { name: '10_moi.jpg', id: '1' }, { name: '02_a.JPG', id: '2' }, { name: '03_b.jpeg', id: '3' }, { name: '04_c.png', id: '4' },
    { name: '05_d.webp', id: '5' }, { name: '06_e.gif', id: '6' }, { name: 'con', id: null }, { name: 'con/07.jpg', id: '7' },
    { name: '.an.jpg', id: '8' }, { name: '02_a.JPG', id: '9' }, { name: 'ảnh có dấu cách.jpg', id: '10' }, null, { id: '11' }, { name: 7 },
  ], `${URL_DB}/`);
  ok('Chỉ .jpg / .jpeg / .png (không phân biệt hoa thường), bỏ thư mục con, file ẩn, trùng tên; xếp từng ký tự',
    JSON.stringify(urls.map(u => u.split('/').pop())) === JSON.stringify(['02_a.JPG', '03_b.jpeg', '04_c.png', '10_moi.jpg',
      encodeURIComponent('ảnh có dấu cách.jpg')]), JSON.stringify(urls));
  ok('Tên có dấu / dấu cách được mã hóa trong địa chỉ; dấu / cuối SUPABASE_URL bỏ',
    urls.every(u => !u.includes(' ') && u.startsWith(`${URL_DB}/storage/`)));
  ok('Tên có tiền tố thư mục (menu-messenger/02.jpg) → bỏ tiền tố',
    chonAnh([{ name: `${THU_MUC_ANH}/02.jpg`, id: 'x' }], URL_DB)[0] === diaChiAnh(URL_DB, '02.jpg'));
  const nhieu = Array.from({ length: 35 }, (_, i) => ({ name: `${String(i).padStart(2, '0')}.jpg`, id: String(i) }));
  urls = chonAnh(nhieu, URL_DB);
  ok(`35 ảnh → ${ANH_TOI_DA} ảnh đầu theo tên`, urls.length === ANH_TOI_DA && urls[29].endsWith('/29.jpg'));
  ok('Không phải danh sách → không ảnh nào', chonAnh(null, URL_DB).length === 0 && chonAnh({}, URL_DB).length === 0);

  const than = thanGuiAnh(PSID, chonAnh(anhMacDinh(), URL_DB));
  ok('Thân: recipient.id = PSID, messaging_type RESPONSE, chỉ attachments (không chữ)',
    than.recipient.id === PSID && than.messaging_type === 'RESPONSE' && !('text' in than.message)
    && JSON.stringify(Object.keys(than.message)) === '["attachments"]');
  ok('Mỗi ảnh {type: image, payload: {url, is_reusable: true}}, đúng thứ tự',
    than.message.attachments.length === 8 && than.message.attachments.every((a, i) => a.type === 'image'
      && a.payload.is_reusable === true && a.payload.url.endsWith(`/${TEN_ANH[i]}`)
      && JSON.stringify(Object.keys(a.payload)) === '["url","is_reusable"]'));
  ok(`Thân tự cắt ở ${ANH_TOI_DA} ảnh`, thanGuiAnh(PSID, Array(40).fill('https://x/a.jpg')).message.attachments.length === ANH_TOI_DA);

  ok('moTaLoiMeta: HTTP, mã/mã phụ, câu', moTaLoiMeta(400, { message: '(#10) Không được phép', code: 10, error_subcode: 2018300 })
    === 'Meta HTTP 400 · mã 10/2018300 · (#10) Không được phép');
  ok('moTaLoiMeta: không có error → chỉ HTTP', moTaLoiMeta(502, null) === 'Meta HTTP 502');
  const ban = lamSach(`x access_token=${PAGE_TOKEN}&y ${encodeURIComponent(APP_SECRET)} EAAB1234567890abcdef ${'f'.repeat(64)} psid ${PSID} mã 10/2018300`, APP_SECRET);
  ok('lamSach: bỏ token (cả dạng mã hóa), EAA…, 64 hex, dãy số dài; giữ mã lỗi ngắn',
    !ban.includes(PAGE_TOKEN) && !ban.includes(APP_SECRET) && !ban.includes(encodeURIComponent(APP_SECRET)) && !ban.includes('EAAB')
    && !ban.includes('f'.repeat(64)) && !ban.includes(PSID) && ban.includes('10/2018300'), ban);
});

await nhom('8 · LỐI VÀO — 503, GET, 403, 405, 413, 400', async () => {
  await donSach();
  quenDaBao();
  for (const [thieu, bo] of [['MESSENGER_APP_SECRET', { appSecret: '' }], ['MESSENGER_PAGE_TOKEN', { pageToken: '' }],
    ['MESSENGER_VERIFY_TOKEN', { verifyToken: '' }], ['MESSENGER_VERIFY_TOKEN', { verifyToken: 'ngan-qua' }],
    ['SUPABASE_URL', { urlDb: '' }], ['SUPABASE_SERVICE_ROLE_KEY', { khoaDb: '' }]]) {
    const { pt, goi, log } = taoMoiTruong();
    const res = await xuLyYeuCau(yeuCau(webhook([echo()])), { ...pt, ...bo });
    giuLog(log);
    ok(`Thiếu ${thieu}${bo.verifyToken === 'ngan-qua' ? ' (quá ngắn)' : ''} → 503 chua_cai, không gọi đâu cả`,
      res.status === 503 && (await res.text()) === 'chua_cai' && goi.rpc.length + goi.storage.length + goi.meta.length === 0
      && thieuBiMat({ ...pt, ...bo }).includes(thieu));
  }
  {
    quenDaBao();
    const { pt, log } = taoMoiTruong();
    for (let i = 0; i < 3; i++) await xuLyYeuCau(yeuCau(webhook([echo()])), { ...pt, pageToken: '' });
    giuLog(log);
    ok('Câu "chưa cài bí mật" chỉ in một lần, không ngập log', log.filter(c => c.includes('chưa cài')).length === 1, JSON.stringify(log));
  }
  ok('Đủ bí mật → thieuBiMat rỗng', thieuBiMat(taoMoiTruong().pt).length === 0);

  const { pt, goi, log } = taoMoiTruong();
  const get = q => new Request(`${URL_DB}/functions/v1/messenger-gui-menu?${new URLSearchParams(q)}`);
  let res = await xuLyYeuCau(get({ 'hub.mode': 'subscribe', 'hub.verify_token': VERIFY, 'hub.challenge': 'abc123' }), pt);
  ok('GET xác minh đúng → 200, chữ thuần là challenge', res.status === 200 && (await res.text()) === 'abc123'
    && res.headers.get('content-type').startsWith('text/plain'));
  res = await xuLyYeuCau(get({ 'hub.mode': 'subscribe', 'hub.verify_token': 'sai', 'hub.challenge': 'abc123' }), pt);
  ok('GET sai verify token → 403', res.status === 403);
  res = await xuLyYeuCau(new Request(`${URL_DB}/functions/v1/messenger-gui-menu`, { method: 'PUT', body: '{}' }), pt);
  ok('PUT → 405', res.status === 405);

  res = await xuLyYeuCau(yeuCau(webhook([echo()]), { chuKy: null }), pt);
  ok('POST không chữ ký → 403', res.status === 403);
  res = await xuLyYeuCau(yeuCau(webhook([echo()]), { kyBang: 'app-secret-khac' }), pt);
  ok('POST ký bằng khóa khác → 403', res.status === 403);
  res = await xuLyYeuCau(yeuCau('{khong phai json', { chuKy: 'sha256=' + 'a'.repeat(64) }), pt);
  ok('POST chữ ký sai trên body hỏng → 403 (chữ ký trước JSON)', res.status === 403);
  res = await xuLyYeuCau(yeuCau('{khong phai json'), pt);
  ok('POST ký đúng nhưng JSON hỏng → 400', res.status === 400);
  const to = 'x'.repeat(BODY_TOI_DA + 1);
  res = await xuLyYeuCau(yeuCau(to), pt);
  ok(`POST quá ${BODY_TOI_DA / 1024} KB → 413`, res.status === 413);
  ok('Mọi lần trên: không gọi database, Storage hay Meta', goi.rpc.length + goi.storage.length + goi.meta.length === 0);
  giuLog(log);
});

await nhom('9 · GỬI MENU — một lần, đúng khách, đúng thứ tự', async () => {
  await donSach();
  // Tin khách gõ đúng câu mẫu, echo ảnh, echo tin khác: 200, không gọi gì.
  {
    const { pt, goi, log } = taoMoiTruong();
    const anh = [{ type: 'image', payload: { url: 'https://scontent.example/a.jpg' } }];
    const res = await xuLyYeuCau(yeuCau(webhook([tinKhach(), echo({ mid: 'm.anh', text: undefined, attachments: anh }),
      echo({ mid: 'm.khac', text: 'Dạ vâng ạ' })])), pt);
    giuLog(log);
    ok('Không có tin menu → 200 EVENT_RECEIVED, không gọi database / Storage / Meta',
      res.status === 200 && (await res.text()) === 'EVENT_RECEIVED' && goi.rpc.length + goi.storage.length + goi.meta.length === 0);
  }

  const { pt, goi, log } = taoMoiTruong();
  const body = webhook([echo({ mid: 'm.gui' })]);
  let res = await xuLyYeuCau(yeuCau(body), pt);
  ok('Echo câu mẫu → 200 EVENT_RECEIVED', res.status === 200 && (await res.text()) === 'EVENT_RECEIVED');
  ok('Đúng MỘT lần gọi Send API', goi.meta.length === 1, String(goi.meta.length));
  const g = goi.meta[0];
  ok('Send API: POST, token ở access_token, không token trong thân', g?.init.method === 'POST'
    && new URL(g.url).searchParams.get('access_token') === PAGE_TOKEN && !g.init.body.includes(PAGE_TOKEN));
  ok('Gửi đúng khách (recipient.id = PSID trong echo), RESPONSE, 8 ảnh theo tên 02 → 09',
    g?.than.recipient.id === PSID && g.than.messaging_type === 'RESPONSE' && g.than.message.attachments.length === 8
    && g.than.message.attachments.every((a, i) => a.payload.url === `${URL_DB}/storage/v1/object/public/${KHO_ANH}/${THU_MUC_ANH}/${TEN_ANH[i]}`
      && a.payload.is_reusable === true), JSON.stringify(g?.than).slice(0, 300));
  const s = goi.storage[0];
  ok('Storage: liệt kê menu-messenger/ của beeftown-cong-khai bằng khóa service_role', goi.storage.length === 1
    && s.init.method === 'POST' && s.init.headers.apikey === KHOA_DB && s.init.headers.Authorization === `Bearer ${KHOA_DB}`
    && JSON.parse(s.init.body).prefix === THU_MUC_ANH);
  ok('Database: hai lần gọi (giữ chỗ, ghi kết quả), khóa service_role ở apikey', goi.rpc.length === 2
    && goi.rpc[0].url.endsWith('/messenger_menu_xin_gui') && goi.rpc[1].url.endsWith('/messenger_menu_ghi_ket_qua')
    && goi.rpc.every(r => r.init.headers.apikey === KHOA_DB));
  const d = await dong('m.gui');
  ok('Bảng: da_gui, 8 ảnh, không lỗi', d?.trang_thai === 'da_gui' && d.so_anh === 8 && d.loi === null, JSON.stringify(d));

  res = await xuLyYeuCau(yeuCau(body), pt);
  ok('Meta giao lại đúng webhook đó → 200, KHÔNG gửi lần hai', res.status === 200 && goi.meta.length === 1);
  const body2 = webhook([echo({ mid: 'm.song' })]);
  await Promise.all([xuLyYeuCau(yeuCau(body2), pt), xuLyYeuCau(yeuCau(body2), pt)]);
  ok('Hai lần giao song song cùng mid → thêm đúng một lần gửi', goi.meta.length === 2, String(goi.meta.length));
  await xuLyYeuCau(yeuCau(webhook([echo({ mid: 'm.p1' }), tinKhach()], [echo({ mid: 'm.p2', psid: '13579' })])), pt);
  ok('Một lần giao có hai tin menu (messaging + standby) và một tin khách → hai lần gửi, mỗi khách một lần',
    goi.meta.length === 4 && goi.meta[2].than.recipient.id === PSID && goi.meta[3].than.recipient.id === '13579');
  giuLog(log);

  // Khóa bí mật mới (sb_secret_…) chỉ đi ở apikey.
  const moi = taoMoiTruong();
  await xuLyYeuCau(yeuCau(webhook([echo({ mid: 'm.khoamoi' })])), { ...moi.pt, khoaDb: 'sb_secret_gia_0123456789' });
  ok('Khóa sb_secret_…: chỉ apikey, không Authorization', moi.goi.rpc.length === 2
    && moi.goi.rpc.every(r => r.init.headers.apikey === 'sb_secret_gia_0123456789' && !('Authorization' in r.init.headers))
    && moi.goi.storage.every(r => !('Authorization' in r.init.headers)));
  giuLog(moi.log);
  await donSach();
});

await nhom('10 · TRẢ 200 NGAY, GỬI CHẠY NỀN (EdgeRuntime.waitUntil)', async () => {
  await donSach();
  let mo;
  const cho = new Promise(r => { mo = r; });
  const nen = [];
  const { pt, goi, log } = taoMoiTruong({
    meta: async () => { await cho; return Response.json({ recipient_id: PSID, message_id: 'm_nen' }); },
    chayNen: p => nen.push(p),
  });
  const res = await xuLyYeuCau(yeuCau(webhook([echo({ mid: 'm.nen' })])), pt);
  ok('Trả 200 khi Meta còn chưa trả lời (việc gửi giao cho waitUntil)', res.status === 200 && nen.length === 1
    && (await dong('m.nen'))?.trang_thai !== 'da_gui');
  mo();
  await nen[0];
  ok('Việc nền xong → đã gửi, ghi da_gui', goi.meta.length === 1 && (await dong('m.nen'))?.trang_thai === 'da_gui');
  giuLog(log);

  const hong = taoMoiTruong({ chayNen: () => { throw new Error('waitUntil hỏng'); } });
  const r2 = await xuLyYeuCau(yeuCau(webhook([echo({ mid: 'm.nen2' })])), hong.pt);
  ok('waitUntil ném lỗi → tự chờ gửi xong rồi trả 200', r2.status === 200 && hong.goi.meta.length === 1
    && (await dong('m.nen2'))?.trang_thai === 'da_gui');
  giuLog(hong.log);
  await donSach();
});

await nhom('11 · MẤT MẠNG, META TỪ CHỐI, KHO TRỐNG — không ném, không gửi lại, không lọt bí mật', async () => {
  await donSach();
  const thu = async (mid, tuyChon) => {
    const m = taoMoiTruong(tuyChon);
    const res = await xuLyYeuCau(yeuCau(webhook([echo({ mid })])), m.pt);
    giuLog(m.log);
    return { ...m, res, d: await dong(mid) };
  };

  let t = await thu('m.quyen', { meta: () => Response.json({ error: { message: `(#10) Application does not have permission for this action access_token=${PAGE_TOKEN}`,
    type: 'OAuthException', code: 10, error_subcode: 2018065, fbtrace_id: 'Abc' } }, { status: 400 }) });
  ok('Meta từ chối (mã 10 khác) → 200 cho Meta, gửi một lần, ghi loi kèm mã', t.res.status === 200 && t.goi.meta.length === 1
    && t.d?.trang_thai === 'loi' && t.d.so_anh === 8 && t.d.loi.includes('mã 10/2018065') && t.d.loi.includes('Meta HTTP 400'), JSON.stringify(t.d));
  ok('Câu lỗi trong bảng không có token', !t.d.loi.includes(PAGE_TOKEN) && !t.d.loi.includes('EAA'), t.d.loi);
  ok('Log có dòng Send API → loi, không token', t.log.some(c => c.includes('Send API (8 ảnh) → loi')) && !t.log.join('\n').includes(PAGE_TOKEN));
  const lai = taoMoiTruong();
  await xuLyYeuCau(yeuCau(webhook([echo({ mid: 'm.quyen' })])), lai.pt);
  giuLog(lai.log);
  ok('Meta giao lại tin đã lỗi → không gửi lại', lai.goi.meta.length === 0 && (await dong('m.quyen'))?.trang_thai === 'loi');

  t = await thu('m.qua24h', { meta: () => Response.json({ error: { message: '(#10) This message is sent outside of allowed window.',
    type: 'OAuthException', code: 10, error_subcode: 2018278, fbtrace_id: 'Abc' } }, { status: 400 }) });
  ok('Meta mã 10 / 2018278 (quá 24 giờ từ tin của khách) → qua_24h, không phải lỗi', t.d?.trang_thai === 'qua_24h'
    && t.d.loi.includes('mã 10/2018278'), JSON.stringify(t.d));
  ok('laQua24h: theo mã 10/2018278 hay theo câu "outside of allowed window"; mã 10 khác thì không',
    laQua24h({ code: 10, error_subcode: 2018278 }) && laQua24h({ code: '10', error_subcode: '2018278' })
    && laQua24h({ code: 10, message: '(#10) This message is sent outside of allowed window. Learn more…' })
    && !laQua24h({ code: 10, error_subcode: 2018065, message: 'no permission' }) && !laQua24h(null) && !laQua24h('x'));

  t = await thu('m.khongid', { meta: () => Response.json({ recipient_id: PSID }) });
  ok('Meta 200 nhưng không message_id → khong_ro (không ghi "đã gửi" giả, cũng không nói chắc là chưa tới)',
    t.d?.trang_thai === 'khong_ro' && t.d.loi.includes('message_id'), JSON.stringify(t.d));

  t = await thu('m.mang', { meta: () => { throw new TypeError(`fetch failed ${URL_GUI_TIN}?access_token=${encodeURIComponent(PAGE_TOKEN)}`); } });
  ok('Mất kết nối với Meta → 200, khong_ro "Mất kết nối với Meta", không token', t.res.status === 200 && t.d?.trang_thai === 'khong_ro'
    && t.d.loi.startsWith('Mất kết nối với Meta') && !t.d.loi.includes(PAGE_TOKEN) && !t.d.loi.includes(encodeURIComponent(PAGE_TOKEN)), JSON.stringify(t.d));

  // Hết giờ: Meta treo — fetch giả nghe signal như fetch thật.
  const treo = (url, init) => new Promise((_, tu) => init.signal.addEventListener('abort', () => tu(init.signal.reason)));
  const h = await goiSendApi(PAGE_TOKEN, thanGuiAnh(PSID, ['https://x/a.jpg']), treo, 50);
  ok('Meta không trả lời kịp → khong_ro "không trả lời trong … giây", không ném', h.ok === false && h.ketQua === 'khong_ro'
    && /^Meta không trả lời trong \d+ giây — không chắc khách đã nhận$/.test(h.cau), JSON.stringify(h));
  ok(`Chờ Meta tối đa ${HET_GIO_META_MS / 1000} giây (Meta tải ảnh trước khi trả lời)`, HET_GIO_META_MS === 30_000);

  t = await thu('m.html', { meta: () => new Response('<html>502 Bad Gateway</html>', { status: 502 }) });
  ok('Meta trả HTML 502 → loi "Meta HTTP 502"', t.d?.trang_thai === 'loi' && t.d.loi === 'Meta HTTP 502', JSON.stringify(t.d));

  t = await thu('m.trong', { storage: () => Response.json([{ name: '.emptyFolderPlaceholder', id: 'p' }]) });
  ok('Thư mục ảnh trống → không gọi Meta, ghi loi "chưa có ảnh", log', t.goi.meta.length === 0 && t.d?.trang_thai === 'loi'
    && t.d.so_anh === 0 && /chưa có ảnh/.test(t.d.loi) && t.log.some(c => /chưa có ảnh/.test(c)), JSON.stringify(t.d));
  t = await thu('m.chikhac', { storage: () => Response.json([{ name: 'menu.pdf', id: '1' }, { name: 'a.webp', id: '2' }]) });
  ok('Thư mục chỉ có file không phải ảnh .jpg / .png → như trống', t.goi.meta.length === 0 && t.d?.trang_thai === 'loi');
  t = await thu('m.kho400', { storage: () => Response.json({ statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }, { status: 400 }) });
  ok('Storage báo lỗi → không gọi Meta, loi "Storage: HTTP 400 …"', t.goi.meta.length === 0 && t.d?.trang_thai === 'loi'
    && t.d.loi.startsWith('Storage: HTTP 400') && t.d.loi.includes('Bucket not found'), JSON.stringify(t.d));
  t = await thu('m.khokhoa', { storage: () => Response.json({ error: `Invalid JWT ${KHOA_DB} apikey=${KHOA_DB}` }, { status: 403 }) });
  ok('Câu lỗi của Storage cũng đi qua lamSach: không khóa database', t.d?.trang_thai === 'loi' && t.d.loi.startsWith('Storage: HTTP 403')
    && !t.d.loi.includes(KHOA_DB) && !t.log.join('\n').includes(KHOA_DB), JSON.stringify(t.d));
  t = await thu('m.khomang', { storage: () => { throw new TypeError('fetch failed'); } });
  ok('Mạng tới Storage hỏng → không gọi Meta, loi', t.goi.meta.length === 0 && t.d?.trang_thai === 'loi', JSON.stringify(t.d));
  t = await thu('m.khola', { storage: () => Response.json({ khong: 'phai danh sach' }) });
  ok('Storage trả thứ lạ → không gọi Meta, loi', t.goi.meta.length === 0 && t.d?.trang_thai === 'loi', JSON.stringify(t.d));

  t = await thu('m.dbhong', { rpcHong: true });
  ok('Database hỏng → 200 cho Meta, KHÔNG gửi (không chặn được gửi trùng), log "không giữ được chỗ"',
    t.res.status === 200 && t.goi.meta.length === 0 && t.goi.storage.length === 0 && t.d === null
    && t.log.some(c => c.includes('không giữ được chỗ')), JSON.stringify(t.log));

  const { rows } = await db.query(`select string_agg(coalesce(loi, '') || ' ' || psid_bam || ' ' || mid, ' ') as tat_ca from ${BANG}`);
  ok('Không dòng nào trong bảng mang token, app secret hay PSID thô',
    ![PAGE_TOKEN, APP_SECRET, VERIFY, KHOA_DB, PSID].some(b => rows[0].tat_ca.includes(b)));
  await donSach();
});

await nhom('12 · LOG VÀ MÃ NGUỒN — không lọt bí mật, không id thật', async () => {
  const tat = tatCaLog.join('\n');
  ok(`${tatCaLog.length} câu log: không token, app secret, verify token, khóa database, PSID`,
    tatCaLog.length > 10 && ![PAGE_TOKEN, APP_SECRET, VERIFY, KHOA_DB, PSID].some(b => tat.includes(b)));
  ok('Mọi câu log có tiền tố [messenger-gui-menu]', tatCaLog.every(c => c.startsWith('[messenger-gui-menu] ')));
  const nguon = ['index.ts', 'xu-ly.ts'].map(f => readFileSync(join(THU_MUC_HAM, f), 'utf8')).join('\n');
  ok('Mã nguồn hàm không chứa token EAA…, dãy số dài (PSID, Page ID, App ID) hay khóa sb_secret_',
    !/\bEAA[A-Za-z0-9]{10,}|\b\d{12,}\b|sb_secret_[A-Za-z0-9]/.test(nguon));
  ok('Hàm không gửi chữ nào cho khách (thân Send API chỉ có attachments)', !/text\s*:/.test(nguon.split('export function thanGuiAnh')[1].split('\n}')[0]));
});

process.exit(ketThuc('GỬI ĐỦ MENU QUA MESSENGER'));
