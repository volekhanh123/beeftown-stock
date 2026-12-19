/**
 * BEEFTOWN — BÁO ĐẶT BÀN BẰNG THÔNG BÁO ĐẨY TRÊN ĐIỆN THOẠI NHÂN VIÊN: DATABASE (0133) VÀ EDGE FUNCTION dat-ban-zalo
 * ===========================================================================================================
 *
 *     node test/test-dat-ban-thong-bao-day.mjs
 *
 * Khánh 11/12/2026: "cần làm cả như cái hộp lead bên gsnoibo ấy… ở đây cũng có thể tạo shortcut điện thoại". Nhân viên
 * thêm /noi-bo/dat-ban ra màn hình chính, bấm "Bật thông báo"; khách gửi yêu cầu đặt bàn là điện thoại báo. Dịch vụ
 * đẩy (Google, Apple) là giả: nhận thân tin, GIẢI MÃ bằng khóa riêng của "máy" (RFC 8291) và kiểm chữ ký VAPID — đúng
 * việc điện thoại thật làm. Theo 9 mục "xong":
 *
 *   1. quyen — bốn hàm nhân viên: chỉ vai đọc được đặt bàn (chủ; quản lý, thu ngân, marketing chi nhánh mình); bốn
 *      hàm Edge Function chỉ service_role; ba hàm nội bộ không ai gọi thẳng; hai bảng không vai nào đọc / ghi thẳng;
 *      khóa riêng VAPID không bao giờ tới tay nhân viên; người nghỉ, đổi chi nhánh thôi nhận ngay lúc gửi.
 *   2. bam-hai-lan — đăng ký một máy hai lần vẫn một dòng; bật lại nơi nhận đang bật giữ mốc cũ; tin thử lấy ra một
 *      lần; hai lượt tạo khóa cùng lúc giữ một khóa.
 *   3. gio-vn — dùng nguyên luật giờ của 0132 (nơi nhận kênh push là một dòng dat_ban_zalo_nhom); tin đẩy ghi
 *      "Hôm nay / Ngày mai" theo ngày VN của database.
 *   4. chu-va-so — tin đẩy có TÊN khách (Khánh 11/12), KHÔNG có số điện thoại, dịp, ghi chú; chỉ địa chỉ dịch vụ đẩy thật được lưu.
 *   5. mat-mang — dịch vụ đẩy hỏng từng kiểu (mạng, 404/410, 429, 500): máy hủy thì xóa, còn lại đếm lỗi và thử lại;
 *      một máy nhận là tin đã gửi; hết máy thì nơi nhận tự tắt, tin chờ thành bỏ qua; thiếu token Zalo không chặn kênh
 *      này.
 *   6. ton-kho — không áp dụng: không đụng kho.
 *   7. cau-chu — không câu raise mới (hàm trả ly_do); tin đẩy tiếng Việt (nhân viên Việt; màn vẫn hai thứ tiếng).
 *   8. migration — 0133 chạy sau 0132 (dat_ban_zalo_*), 0070 (tập vai CRM).
 *   9. dich-vu-ngoai — đèn "Báo đặt bàn": nơi nhận kênh push đếm chung so_nhom (test-suc-khoe-web.mjs nhóm 20 kiểm câu).
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, UID, datGioDatabase } from './kho-chung.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GOC = join(__dirname, '..', '..');
const nap = (...duong) => import(pathToFileURL(join(GOC, ...duong)).href);
const XL = await nap('crm', 'supabase', 'functions', 'dat-ban-zalo', 'xu-ly.ts');
const DAY = await nap('crm', 'supabase', 'functions', 'dat-ban-zalo', 'day.ts');
const { chayLuot, xuLyYeuCau, soanDay, ttlDay, laPush, TIN_THU } = XL;
const { b64u, tuB64u, maHoaPush, docKhoaVapid, taoKhoaVapid, vapid, diaChiDayHopLe, NGUOI_GUI_VAPID } = DAY;

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — BÁO ĐẶT BÀN BẰNG THÔNG BÁO ĐẨY (0133)');
const { db, cnA, cnB, nsId, duoi, duoiAnon } = await dungDatabase();

const HAM_NV = [
  ['dat_ban_push_cua_toi', `select dat_ban_push_cua_toi() as r`],
  ['dat_ban_push_dang_ky', `select dat_ban_push_dang_ky('https://fcm.googleapis.com/fcm/send/x', 'B', 'a') as r`],
  ['dat_ban_push_huy', `select dat_ban_push_huy('https://fcm.googleapis.com/fcm/send/x') as r`],
  ['dat_ban_push_thu', `select dat_ban_push_thu('https://fcm.googleapis.com/fcm/send/x') as r`],
];
const HAM_DV = [
  ['dat_ban_push_khoa', `select dat_ban_push_khoa() as r`],
  ['dat_ban_push_may_nhan', `select dat_ban_push_may_nhan('web-push.x') as r`],
  ['dat_ban_push_lay_thu', `select dat_ban_push_lay_thu() as r`],
  ['dat_ban_push_ghi_may', `select dat_ban_push_ghi_may('[]'::jsonb) as r`],
];
const HAM_NOI = [
  ['dat_ban_push_don_nhom', `select dat_ban_push_don_nhom() as r`],
  ['dat_ban_push_nguoi', `select dat_ban_push_nguoi() as r`],
  ['dat_ban_push_duoc_nhan', `select dat_ban_push_duoc_nhan(n, gen_random_uuid()) as r from nhan_su n limit 1`],
];
const BANG = ['dat_ban_push_khoa', 'dat_ban_push_may'];

/** Chạy dưới vai service_role — vai của Edge Function. */
async function dichVu(sql, p = []) {
  await db.exec('set role service_role');
  try { return { rows: (await db.query(sql, p)).rows, loi: null }; }
  catch (e) { return { rows: null, loi: e.message }; }
  finally { await db.exec('reset role'); }
}
/** rpc như PostgREST với khóa service_role. */
const rpc = async (ten, thamSo) => {
  const khoa = Object.keys(thamSo);
  const sql = `select ${ten}(${khoa.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`;
  const r = await dichVu(sql, khoa.map(k => {
    const v = thamSo[k];
    return v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
  }));
  return r.loi ? { data: null, error: { message: r.loi } } : { data: r.rows[0].r, error: null };
};
/** Gọi hàm nhân viên như một người đã đăng nhập. */
const nv = async (uid, ten, ...thamSo) => {
  const r = await duoi(uid, `select ${ten}(${thamSo.map((_, i) => `$${i + 1}`).join(', ')}) as r`, thamSo);
  return r.loi ? { loi: r.loi } : r.rows[0].r;
};

// -----------------------------------------------------------------------------
// MÁY GIẢ — một cặp khóa ECDH như trình duyệt, giải mã tin như điện thoại
// -----------------------------------------------------------------------------
let soMay = 0;
async function taoMay(dichVuDay = 'https://fcm.googleapis.com/fcm/send/') {
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return { endpoint: `${dichVuDay}may-${++soMay}-${b64u(crypto.getRandomValues(new Uint8Array(6)))}`,
           p256dh: b64u(pub), auth: b64u(auth), priv: kp.privateKey, pub, authRaw: auth };
}
const enc = new TextEncoder();
async function hmac(khoa, du) {
  const k = await crypto.subtle.importKey('raw', khoa, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, du));
}
const noi = (...ds) => { const o = new Uint8Array(ds.reduce((n, d) => n + d.length, 0)); let i = 0; for (const d of ds) { o.set(d, i); i += d.length; } return o; };
/** Giải mã như điện thoại (RFC 8291, phía nhận). Trả JSON của tin. */
async function giaiMa(may, than) {
  const b = new Uint8Array(than);
  const salt = b.slice(0, 16), dai = b[20], asPub = b.slice(21, 21 + dai), ma = b.slice(21 + dai);
  const asKey = await crypto.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, may.priv, 256));
  const prkKey = await hmac(may.authRaw, ecdh);
  const ikm = await hmac(prkKey, noi(enc.encode('WebPush: info\0'), may.pub, asPub, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, enc.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, enc.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']);
  const ro = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, k, ma));
  if (ro[ro.length - 1] !== 2) throw new Error('thiếu dấu kết thúc bản ghi');
  return JSON.parse(new TextDecoder().decode(ro.slice(0, -1)));
}
/** Kiểm VAPID như dịch vụ đẩy: aud, sub, chữ ký bằng khóa công khai k=. */
async function kiemVapid(header, endpoint) {
  const m = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(\S+)$/.exec(header ?? '');
  if (!m) return { ok: false, ly_do: 'sai mẫu' };
  const than = JSON.parse(new TextDecoder().decode(tuB64u(m[2])));
  const pub = tuB64u(m[4]);
  const k = await crypto.subtle.importKey('raw', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const dung = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, tuB64u(m[3]), enc.encode(`${m[1]}.${m[2]}`));
  return { ok: dung && than.aud === new URL(endpoint).origin && than.sub === NGUOI_GUI_VAPID && than.exp > Date.now() / 1000,
           k: m[4], than };
}
/**
 * Dịch vụ đẩy giả. traLoi[endpoint] = mã HTTP hay 'mang' (ném lỗi mạng); mặc định 201. Ghi lại mọi tin đã giải mã.
 */
function dichVuDay(maySo, traLoi = {}) {
  const nhan = [];
  const f = async (url, init) => {
    const may = maySo.find(m => m.endpoint === url);
    const kq = traLoi[url] ?? 201;
    if (kq === 'mang') throw new TypeError('fetch failed');
    const v = await kiemVapid(init.headers.Authorization, url);
    let tin = null, loiGiai = null;
    try { tin = may ? await giaiMa(may, init.body) : null; } catch (e) { loiGiai = e.message; }
    nhan.push({ url, tin, loiGiai, vapid: v, headers: init.headers, kq });
    return new Response(null, { status: kq });
  };
  return { f, nhan };
}

const pt = (f, them = {}) => ({ token: '', nguoiDuyet: [], urlHam: 'https://vi-du.supabase.co/functions/v1/dat-ban-zalo',
  rpc, goiZalo: async () => { throw new Error('không được gọi Zalo'); }, fetch: f, ...them });

// Một khách thật (tên, số) cho mọi yêu cầu.
const { rows: [khach] } = await db.query(`select * from tim_hoac_tao_khach('0987654321', 'Trần Thị Bí Mật')`);
let soMa = 0;
async function datBan({ cn = cnA, henSau = '3 hours', taoTruoc = '0 minutes' } = {}) {
  const ma = `BT-PU-${String(++soMa).padStart(3, '0')}`;
  const { rows: [r] } = await db.query(
    `insert into dat_ban (chi_nhanh_id, khach_hang_id, ngay, gio, so_khach, trang_thai, ma_dat_ban, created_at, ghi_chu)
     select $1, $2, x.v::date, date_trunc('minute', x.v)::time, 5, 'cho_xac_nhan', $3, now() - $4::interval, 'Ghi chú riêng tư'
       from (select (now() at time zone 'utc') + interval '7 hours' + $5::interval as v) x
     returning id, ma_dat_ban`, [cn.id, khach.id, ma, taoTruoc, henSau]);
  return r;
}
async function donSach() {
  await db.query(`delete from dat_ban where ma_dat_ban like 'BT-PU-%'`);
  await db.query(`delete from dat_ban_zalo_tin`);
  await db.query(`delete from dat_ban_zalo_nhom`);
  await db.query(`delete from dat_ban_push_may`);
  await db.query(`update nhan_su set dang_lam = true, chi_nhanh_id = $1 where auth_uid = $2`, [cnA.id, UID.qlA]);
  await db.query(`update dat_ban_zalo_cau_hinh set lan_chay_cuoi = null, loi_cuoi = null, loi_luc = null where id = 1`);
}
/** Đăng ký máy cho một người; nơi nhận đặt mốc bật 2 giờ trước để báo được yêu cầu gửi lúc test. */
async function dangKy(uid, may, ua = 'Thử') {
  const r = await nv(uid, 'dat_ban_push_dang_ky', may.endpoint, may.p256dh, may.auth, ua);
  await db.query(`update dat_ban_zalo_nhom set them_luc = now() - interval '2 hours' where kenh = 'push'`);
  return r;
}
const nhomPush = async () => (await db.query(
  `select n.*, c.ma from dat_ban_zalo_nhom n join chi_nhanh c on c.id = n.chi_nhanh_id where n.kenh = 'push' order by c.ma`)).rows;
const mayCua = async uid => (await db.query(
  `select m.* from dat_ban_push_may m join nhan_su ns on ns.id = m.nhan_su_id where ns.auth_uid = $1 order by m.dang_ky_luc`, [uid])).rows;
const tin = async (where = 'true') => (await db.query(
  `select t.*, d.ma_dat_ban from dat_ban_zalo_tin t join dat_ban d on d.id = t.dat_ban_id where ${where} order by t.created_at, t.loai`)).rows;

await datGioDatabase(db, Date.UTC(2026, 11, 11, 3, 0));   // 10:00 giờ VN

await nhom('0 · MÃ HÓA — khớp số mẫu RFC 8291, ký VAPID kiểm được, chỉ địa chỉ dịch vụ đẩy thật', async () => {
  const RFC = {
    plain: 'V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24',
    asPub: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
    asPriv: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
    uaPub: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
    salt: 'DGv6ra1nlYgDCS1FRnbzlw',
    auth: 'BTBZMqHH6r4Tts7J_aSIgg',
    header: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
    ciphertext: '8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ',
  };
  const pub = tuB64u(RFC.asPub);
  const asPriv = await crypto.subtle.importKey('jwk',
    { kty: 'EC', crv: 'P-256', d: RFC.asPriv, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33)) },
    { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const ra = await maHoaPush(tuB64u(RFC.plain), tuB64u(RFC.uaPub), tuB64u(RFC.auth), { salt: tuB64u(RFC.salt), asPriv, asPub: pub });
  ok('Phần đầu khớp RFC 8291 Appendix A từng byte', b64u(ra.slice(0, 86)) === RFC.header, b64u(ra.slice(0, 86)));
  ok('Phần mã khớp RFC 8291 Appendix A từng byte', b64u(ra.slice(86)) === RFC.ciphertext, b64u(ra.slice(86)));

  const may = await taoMay();
  const than = await maHoaPush(enc.encode(JSON.stringify({ a: 'Xin chào' })), tuB64u(may.p256dh), may.authRaw);
  ok('Máy giả giải mã được tin hàm mã hóa (khóa ngẫu nhiên)', (await giaiMa(may, than)).a === 'Xin chào');

  const moi = await taoKhoaVapid();
  const khoa = await docKhoaVapid(moi.rieng);
  ok('Khóa VAPID mới: công khai 65 byte bắt đầu 0x04, khớp mẫu cột cong_khai', khoa?.pub.length === 65 && khoa.pub[0] === 4
    && /^B[A-Za-z0-9_-]{86}$/.test(moi.congKhai) && b64u(khoa.pub) === moi.congKhai);
  ok('Khóa riêng cất đi chỉ có kty, crv, d, x, y', JSON.stringify(Object.keys(moi.rieng).sort()) === '["crv","d","kty","x","y"]');
  const h = await vapid('https://web.push.apple.com/QK1x', khoa, Date.now());
  const v = await kiemVapid(h, 'https://web.push.apple.com/QK1x');
  ok('VAPID: aud = gốc dịch vụ đẩy, sub = trang đặt bàn, chữ ký kiểm được, k = khóa công khai', v.ok && v.k === moi.congKhai,
    JSON.stringify(v.than));
  ok('docKhoaVapid: thiếu, rỗng, hỏng → null', await docKhoaVapid(undefined) === null && await docKhoaVapid({}) === null
    && await docKhoaVapid('{') === null);

  for (const [u, dung] of [
    ['https://fcm.googleapis.com/fcm/send/abc', true], ['https://web.push.apple.com/QK1x', true],
    ['https://api.push.apple.com/x', true], ['https://updates.push.services.mozilla.com/wpush/v2/x', true],
    ['https://wns2-par02p.notify.windows.com/w/?token=x', true],
    ['https://evil.example.com/fcm', false], ['http://fcm.googleapis.com/x', false],
    ['https://fcm.googleapis.com.evil.com/x', false], ['https://fcm.googleapis.com:8443/x', false],
    ['https://user@fcm.googleapis.com/x', false], ['https://evilpush.apple.com/x', false],
    [`https://fcm.googleapis.com/${'x'.repeat(800)}`, false], ['không phải địa chỉ', false],
  ]) ok(`diaChiDayHopLe ${u.slice(0, 50)} → ${dung}`, diaChiDayHopLe(u) === dung);
});

await nhom('1 · QUYỀN — hàm nhân viên chỉ vai đọc được đặt bàn, hàm Edge Function chỉ service_role, bảng không ai chạm', async () => {
  for (const [ten, sql] of [...HAM_NV, ...HAM_DV, ...HAM_NOI]) {
    const a = await duoiAnon(sql);
    ok(`anon không gọi được ${ten}`, a.loi !== null && /permission denied/i.test(a.loi), a.loi ?? 'chạy được');
  }
  for (const [ten, sql] of HAM_NV) {
    const r = await duoi(UID.nvQuayA, sql);
    ok(`nhân viên đăng nhập gọi được ${ten} (hàm tự kiểm vai)`, r.loi === null, r.loi ?? '');
  }
  for (const [ten, sql] of [...HAM_DV, ...HAM_NOI]) {
    for (const uid of [UID.chu, UID.qlA]) {
      const r = await duoi(uid, sql);
      ok(`nhân sự ${uid.slice(-2)} không gọi được ${ten}`, r.loi !== null && /permission denied/i.test(r.loi), r.loi ?? 'chạy được');
    }
  }
  for (const [ten, sql] of HAM_DV) {
    const r = await dichVu(sql);
    ok(`service_role gọi được ${ten}`, r.loi === null, r.loi ?? '');
  }
  for (const bang of BANG) {
    const a = await duoiAnon(`select * from ${bang}`);
    ok(`anon không đọc được ${bang}`, a.loi !== null);
    const c = await duoi(UID.chu, `select * from ${bang}`);
    ok(`chủ không đọc thẳng được ${bang}`, c.loi !== null, JSON.stringify(c.rows));
    const g = await duoi(UID.chu, `insert into ${bang} default values`);
    ok(`chủ không ghi thẳng được ${bang}`, g.loi !== null);
  }
  const { rows: dinh } = await db.query(
    `select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'dat_ban_push_%' and p.proname <> 'dat_ban_push_duoc_nhan' order by 1`);
  ok('Mọi hàm dat_ban_push_* (trừ hàm tính thuần) là security definer, có search_path', dinh.length === 10
    && dinh.every(h => h.prosecdef && (h.proconfig ?? []).some(c => c.startsWith('search_path='))), JSON.stringify(dinh.map(h => h.proname)));
  const { rows: rs } = await db.query(
    `select relname, relrowsecurity from pg_class where relname in ('dat_ban_push_khoa', 'dat_ban_push_may') order by 1`);
  ok('Hai bảng bật RLS', rs.length === 2 && rs.every(r => r.relrowsecurity));

  // Khóa VAPID: hàm nhân viên chỉ thấy khóa công khai.
  const moi = await taoKhoaVapid();
  await rpc('dat_ban_push_khoa', { p_rieng: moi.rieng, p_cong_khai: moi.congKhai });
  const toi = await nv(UID.qlA, 'dat_ban_push_cua_toi');
  ok('dat_ban_push_cua_toi: được nhận, có khóa công khai, KHÔNG có khóa riêng', toi.duoc === true && toi.khoa === moi.congKhai
    && !JSON.stringify(toi).includes(moi.rieng.d), JSON.stringify(toi));

  // Ai được bật thông báo.
  for (const [uid, ten, duoc] of [
    [UID.chu, 'chủ', true], [UID.qlA, 'quản lý', true], [UID.thuNganA, 'thu ngân', true], [UID.mktA, 'marketing', true],
    [UID.thuKhoA, 'thủ kho', false], [UID.nvQuayA, 'nhân viên quầy', false], [UID.keToanA, 'kế toán', false],
    [UID.nghiViec, 'người đã nghỉ', false], [crypto.randomUUID(), 'tài khoản không có nhân sự', false],
  ]) {
    const c = await nv(uid, 'dat_ban_push_cua_toi');
    const may = await taoMay();
    const r = await dangKy(uid, may);
    // Không được nhận: cả bốn hàm trả {} — rỗng như mọi hàm definer khác (test-noi-bo-hoc-vien.mjs quét điều này).
    const rong = x => x && typeof x === 'object' && Object.keys(x).length === 0;
    const h = duoc ? null : [await nv(uid, 'dat_ban_push_huy', may.endpoint), await nv(uid, 'dat_ban_push_thu', may.endpoint)];
    ok(`${ten}: ${duoc ? 'được' : 'không được'} bật thông báo`, duoc
      ? c.duoc === true && r.ok === true
      : rong(c) && rong(r) && h.every(rong), JSON.stringify({ c, r, h }));
  }
  await donSach();
});

await nhom('2 · ĐĂNG KÝ MÁY — một dòng mỗi máy, 5 máy mỗi người, máy đổi người, nơi nhận theo chi nhánh', async () => {
  const m1 = await taoMay();
  let r = await dangKy(UID.qlA, m1, 'iPhone Safari');
  let n = await nhomPush();
  ok('Quản lý Q1 bật: một nơi nhận kênh push cho Q1, chat_id web-push.<id chi nhánh>, đang nhận', r.ok === true && n.length === 1
    && n[0].ma === 'q1' && n[0].chat_id === `web-push.${cnA.id}` && n[0].dang_nhan && n[0].them_boi === nsId[UID.qlA]
    && n[0].them_boi_ten === 'Quản lý Q1', JSON.stringify(n));
  const henCu = n[0].them_luc;
  r = await nv(UID.qlA, 'dat_ban_push_dang_ky', m1.endpoint, m1.p256dh, m1.auth, 'iPhone Safari');
  ok('Đăng ký lại cùng máy: vẫn một dòng, nơi nhận giữ mốc bật cũ', (await mayCua(UID.qlA)).length === 1
    && (await nhomPush())[0].them_luc.getTime() === henCu.getTime());
  const m1b = { ...m1, p256dh: (await taoMay()).p256dh };
  await dangKy(UID.qlA, m1b);
  ok('Trình duyệt đổi khóa máy: dòng cũ cập nhật khóa mới', (await mayCua(UID.qlA))[0].p256dh === m1b.p256dh);

  await dangKy(UID.chu, await taoMay());
  n = await nhomPush();
  ok('Chủ bật: nơi nhận cho cả Q1 và Q7', n.map(x => x.ma).join() === 'q1,q7' && n.every(x => x.dang_nhan), JSON.stringify(n.map(x => x.ma)));

  // Rà soát 11/12: biết địa chỉ máy của người khác mà gửi khóa khác → không chiếm được (tin sẽ không giải mã được).
  const lay = await nv(UID.thuNganA, 'dat_ban_push_dang_ky', m1b.endpoint, (await taoMay()).p256dh, m1b.auth, 'X');
  const conCua = await mayCua(UID.qlA);
  ok('Người khác gửi địa chỉ máy của quản lý với khóa khác: sai_may, máy vẫn của quản lý, khóa giữ nguyên',
    lay.ok === false && lay.ly_do === 'sai_may' && conCua.length === 1 && conCua[0].p256dh === m1b.p256dh
    && (await mayCua(UID.thuNganA)).length === 0, JSON.stringify({ lay, conCua }));

  // Máy dùng chung: người bật sau nhận (cùng trình duyệt = cùng đăng ký, cùng khóa).
  await dangKy(UID.thuNganA, m1b);
  ok('Máy dùng chung: thu ngân bật trên máy của quản lý → máy thuộc thu ngân', (await mayCua(UID.qlA)).length === 0
    && (await mayCua(UID.thuNganA)).length === 1);

  // 5 máy mỗi người.
  const nam = [];
  for (let i = 0; i < 6; i++) {
    nam.push(await taoMay());
    await dangKy(UID.mktA, nam[i]);
    await db.query(`update dat_ban_push_may set dang_ky_luc = now() - make_interval(mins => $1) where endpoint = $2`, [10 - i, nam[i].endpoint]);
  }
  const conLai = (await mayCua(UID.mktA)).map(m => m.endpoint);
  ok('Người thứ 6 máy: giữ 5 máy gần nhất, bỏ máy cũ nhất', conLai.length === 5 && !conLai.includes(nam[0].endpoint), String(conLai.length));

  // Dữ liệu máy sai.
  for (const [ten, may] of [
    ['địa chỉ không phải dịch vụ đẩy', { ...m1, endpoint: 'https://evil.example.com/fcm/send/x' }],
    ['địa chỉ http', { ...m1, endpoint: 'http://fcm.googleapis.com/fcm/send/x' }],
    ['khóa máy sai độ dài', { ...m1, p256dh: 'BAAA' }],
    ['bí mật auth sai', { ...m1, auth: 'x'.repeat(23) }],
    ['endpoint rỗng', { ...m1, endpoint: null }],
  ]) {
    const kq = await nv(UID.qlA, 'dat_ban_push_dang_ky', may.endpoint, may.p256dh, may.auth, null);
    ok(`Từ chối ${ten} (ly_do sai_may, không ném lỗi)`, kq.ok === false && kq.ly_do === 'sai_may', JSON.stringify(kq));
  }
  const ep = await phaiLoiSql(`insert into dat_ban_push_may (endpoint, nhan_su_id, p256dh, auth)
                               values ('https://evil.example.com/x', $1, $2, $3)`, [nsId[UID.qlA], m1.p256dh, m1.auth]);
  ok('Ràng buộc bảng chặn địa chỉ lạ dù ghi bằng quyền cao', ep !== null && /dat_ban_push_may_dia_chi/.test(ep), ep ?? 'ghi được');
  ok('ua cắt còn 200 ký tự', (await (async () => {
    const m = await taoMay();
    await nv(UID.qlA, 'dat_ban_push_dang_ky', m.endpoint, m.p256dh, m.auth, 'U'.repeat(500));
    return (await db.query(`select char_length(ua) as d from dat_ban_push_may where endpoint = $1`, [m.endpoint])).rows[0].d;
  })()) === 200);

  // Chưa có khóa VAPID (Edge Function chưa chạy lượt nào).
  const { rows: [kh] } = await db.query(`select * from dat_ban_push_khoa`);
  await db.query(`delete from dat_ban_push_khoa`);
  const c = await nv(UID.qlA, 'dat_ban_push_cua_toi');
  const kq = await dangKy(UID.qlA, await taoMay());
  ok('Chưa có khóa: cua_toi trả khoa null, đăng ký trả ly_do chua_khoa', c.duoc === true && c.khoa === null
    && kq.ok === false && kq.ly_do === 'chua_khoa', JSON.stringify({ c, kq }));
  await db.query(`insert into dat_ban_push_khoa (id, rieng, cong_khai) values (1, $1, $2)`, [kh.rieng, kh.cong_khai]);

  // Hủy: chỉ máy của mình; hết máy thì nơi nhận tắt.
  await donSach();
  const mQ = await taoMay();
  await dangKy(UID.qlA, mQ);
  r = await nv(UID.thuNganA, 'dat_ban_push_huy', mQ.endpoint);
  ok('Người khác không hủy được máy của quản lý', r.ok === true && r.da_huy === false && (await mayCua(UID.qlA)).length === 1);
  r = await nv(UID.thuNganA, 'dat_ban_push_thu', mQ.endpoint);
  ok('Người khác không xin tin thử cho máy của quản lý', r.ok === false && r.ly_do === 'chua_dang_ky');
  const d = await datBan();
  await db.query(`insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai, ket_qua, loi, thu_lai_luc)
                  values ($1, $2, 'moi', 'loi', 'thử', now() + interval '1 minute')`, [d.id, `web-push.${cnA.id}`]);
  r = await nv(UID.qlA, 'dat_ban_push_huy', mQ.endpoint);
  n = await nhomPush();
  const [t] = await tin();
  ok('Quản lý hủy máy cuối của Q1: nơi nhận Q1 tắt, tin hỏng chờ thử lại thành bo_qua', r.da_huy === true
    && n.length === 1 && n[0].dang_nhan === false && n[0].tat_luc !== null && t.ket_qua === 'bo_qua', JSON.stringify({ n, t }));
  await dangKy(UID.qlA, mQ);
  n = await nhomPush();
  ok('Bật lại: nơi nhận Q1 bật, mốc bật mới (không báo yêu cầu cũ)', n[0].dang_nhan === true && n[0].tat_luc === null);

  // Ràng buộc kênh.
  const k1 = await phaiLoiSql(`insert into dat_ban_zalo_nhom (chat_id, chi_nhanh_id, them_boi, kenh) values ('web-push.x', $1, 'a', 'zalo')`, [cnA.id]);
  const k2 = await phaiLoiSql(`insert into dat_ban_zalo_nhom (chat_id, chi_nhanh_id, them_boi, kenh) values ('nhom.x', $1, 'a', 'push')`, [cnA.id]);
  ok('Ràng buộc: chat_id web-push.… phải là kênh push, kênh push phải có chat_id web-push.…', k1 !== null && k2 !== null);
  await donSach();
});

async function phaiLoiSql(sql, p = []) {
  try { await db.query(sql, p); return null; } catch (e) { return e.message; }
}

await nhom('3 · GỬI — tin đẩy tới mọi máy của chi nhánh, giải mã được, không tên, không số', async () => {
  await donSach();
  const mQl = await taoMay('https://web.push.apple.com/');
  const mChu = await taoMay();
  const mB = await taoMay();
  await dangKy(UID.qlA, mQl);
  await dangKy(UID.chu, mChu);
  await dangKy(UID.qlB, mB);
  const d = await datBan({ henSau: '3 hours' });
  const dv = dichVuDay([mQl, mChu, mB]);
  const kq = await chayLuot(pt(dv.f));
  const toiQ1 = dv.nhan.filter(x => x.tin?.tag === `dat-ban-${d.ma_dat_ban}`);
  ok('Yêu cầu Q1: tới máy quản lý Q1 và máy chủ, không tới máy quản lý Q7', kq.ok === true && kq.da_gui === 1
    && toiQ1.length === 2 && toiQ1.some(x => x.url === mQl.endpoint) && toiQ1.some(x => x.url === mChu.endpoint)
    && !dv.nhan.some(x => x.url === mB.endpoint), JSON.stringify({ kq, nhan: dv.nhan.map(x => x.url) }));
  const t = toiQ1[0]?.tin ?? {};
  ok('Tin giải mã được: tiêu đề "Đặt bàn mới · <tên khách> · 5 khách", có giờ, mở đúng yêu cầu ở /noi-bo/dat-ban',
    t.title === '🔔 Đặt bàn mới · Trần Thị Bí Mật · 5 khách'
    && /· \d\d:\d\d\. Gọi khách rồi bấm "Đã gọi xác nhận"\./.test(t.body) && t.url === `/noi-bo/dat-ban?loc=cho#dat-ban-${d.ma_dat_ban}`,
    JSON.stringify(t));
  const chu = JSON.stringify(dv.nhan.map(x => x.tin));
  // Khánh 11/12/2026: "Thêm tên khách" — tên có trên thông báo; số điện thoại, ghi chú thì không (màn hình khóa).
  ok('Tin có tên khách, KHÔNG có số điện thoại, ghi chú', chu.includes('Trần Thị Bí Mật')
    && !/0987654321|987654321|riêng tư/.test(chu), chu);
  ok('Mọi tin: VAPID đúng, TTL 30 phút, Urgency high, aes128gcm', dv.nhan.every(x => x.vapid.ok && x.headers.TTL === '1800'
    && x.headers.Urgency === 'high' && x.headers['Content-Encoding'] === 'aes128gcm'));
  const [dong] = await tin();
  ok('Dòng tin: da_gui, ghi số máy nhận', dong.ket_qua === 'da_gui' && dong.ma_tin_zalo === 'push 2/2', JSON.stringify(dong));
  const mays = await mayCua(UID.qlA);
  ok('Máy nhận: ghi ok_luc, loi_lan 0', mays[0].ok_luc !== null && mays[0].loi_lan === 0);

  // Lượt sau: không gửi lại.
  const dv2 = dichVuDay([mQl, mChu, mB]);
  await chayLuot(pt(dv2.f));
  ok('Lượt sau: không gửi lại tin đã tới', dv2.nhan.length === 0, String(dv2.nhan.length));

  // Nhắc 15 phút: tiêu đề khác, cùng tag (thay tin cũ trên máy).
  await db.query(`update dat_ban set created_at = now() - interval '16 minutes' where id = $1`, [d.id]);
  await db.query(`update dat_ban_zalo_tin set gui_luc = now() - interval '16 minutes', created_at = now() - interval '16 minutes'`);
  const dv3 = dichVuDay([mQl, mChu, mB]);
  await chayLuot(pt(dv3.f));
  const n15 = dv3.nhan[0]?.tin ?? {};
  ok('Nhắc 15 phút: "Chưa ai gọi xác nhận", cùng tag yêu cầu', n15.title === '⏰ Chưa ai gọi xác nhận · Trần Thị Bí Mật · 5 khách'
    && n15.tag === `dat-ban-${d.ma_dat_ban}` && /Khách gửi lúc \d\d:\d\d\./.test(n15.body), JSON.stringify(n15));

  // Thiếu token Zalo: kênh push vẫn chạy, nhóm Zalo thì báo lỗi.
  await db.query(`insert into dat_ban_zalo_nhom (chat_id, chi_nhanh_id, them_boi, them_luc) values ('nhom.zalo', $1, 'chu', now() - interval '2 hours')`, [cnB.id]);
  const dB = await datBan({ cn: cnB });
  const dv4 = dichVuDay([mQl, mChu, mB]);
  const kq4 = await chayLuot(pt(dv4.f));
  const zl = await tin(`t.chat_id = 'nhom.zalo'`);
  ok('Có nhóm Zalo mà thiếu token: tin push của Q7 vẫn tới, tin Zalo ghi lỗi chờ thử lại, lượt báo lỗi thiếu token',
    dv4.nhan.some(x => x.url === mB.endpoint && x.tin?.tag === `dat-ban-${dB.ma_dat_ban}`) && zl[0]?.ket_qua === 'loi'
    && /DAT_BAN_ZALO_BOT_TOKEN/.test(zl[0].loi) && kq4.ok === false, JSON.stringify({ kq4, zl }));
  await donSach();
});

await nhom('4 · MẤT MẠNG — dịch vụ đẩy hỏng từng kiểu', async () => {
  await donSach();
  const m1 = await taoMay(), m2 = await taoMay(), m3 = await taoMay();
  await dangKy(UID.qlA, m1);
  await dangKy(UID.thuNganA, m2);
  await dangKy(UID.mktA, m3);
  await datBan();
  // m1 hủy (410), m2 quá tải (429), m3 nhận.
  let dv = dichVuDay([m1, m2, m3], { [m1.endpoint]: 410, [m2.endpoint]: 429 });
  let kq = await chayLuot(pt(dv.f));
  let [t] = await tin();
  ok('Một máy nhận là đủ: tin da_gui, lượt ok', kq.ok === true && t.ket_qua === 'da_gui' && t.ma_tin_zalo === 'push 1/3', JSON.stringify({ kq, t }));
  ok('Máy trả 410: xóa', (await mayCua(UID.qlA)).length === 0);
  const [m2Dong] = await mayCua(UID.thuNganA);
  ok('Máy trả 429: giữ, đếm lỗi, ghi lý do', m2Dong.loi_lan === 1 && m2Dong.loi_cuoi === 'Dịch vụ đẩy trả HTTP 429', JSON.stringify(m2Dong));

  // Mọi máy hỏng tạm (mạng, 500): tin lỗi, thử lại, lượt báo lỗi.
  await donSach();
  await dangKy(UID.qlA, m1);
  await dangKy(UID.thuNganA, m2);
  await datBan();
  dv = dichVuDay([m1, m2], { [m1.endpoint]: 'mang', [m2.endpoint]: 500 });
  kq = await chayLuot(pt(dv.f));
  [t] = await tin();
  ok('Mọi máy hỏng tạm: tin lỗi chờ thử lại, lượt báo lỗi kèm mã', kq.ok === false && t.ket_qua === 'loi' && t.thu_lai_luc !== null
    && /Không máy nào nhận thông báo \(HTTP 0, 500\)|Không máy nào nhận thông báo \(HTTP 500, 0\)/.test(t.loi), JSON.stringify({ kq, t }));
  const [m1Dong] = await mayCua(UID.qlA);
  ok('Máy mất mạng: ghi "Không tới được dịch vụ đẩy"', m1Dong.loi_cuoi === 'Không tới được dịch vụ đẩy');
  ok('Lỗi lượt không chứa địa chỉ máy (bí mật của máy)', !JSON.stringify(kq).includes(m1.endpoint)
    && !(await db.query(`select loi_cuoi from dat_ban_zalo_cau_hinh`)).rows[0].loi_cuoi?.includes('fcm.googleapis.com/fcm/send/may'));
  // Lượt sau tới được.
  await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second'`);
  dv = dichVuDay([m1, m2]);
  kq = await chayLuot(pt(dv.f));
  [t] = await tin();
  ok('Thử lại lượt sau: tới, da_gui, lỗi máy xóa', kq.ok === true && t.ket_qua === 'da_gui' && (await mayCua(UID.qlA))[0].loi_lan === 0,
    JSON.stringify({ kq, t }));

  // Mọi máy đã hủy (404/410): nơi nhận tự tắt, tin chờ thành bỏ qua, lượt KHÔNG báo lỗi.
  await donSach();
  await dangKy(UID.qlA, m1);
  await datBan();
  dv = dichVuDay([m1], { [m1.endpoint]: 404 });
  kq = await chayLuot(pt(dv.f));
  [t] = await tin();
  let n = await nhomPush();
  ok('Máy cuối đã hủy: máy xóa, nơi nhận Q1 tắt, lượt không báo lỗi', kq.ok === true && (await mayCua(UID.qlA)).length === 0
    && n[0].dang_nhan === false && t.ket_qua === 'loi' && t.loi === 'Không còn điện thoại nào nhận', JSON.stringify({ kq, n, t }));
  await db.query(`update dat_ban_zalo_tin set thu_lai_luc = now() - interval '1 second'`);
  dv = dichVuDay([m1]);
  await chayLuot(pt(dv.f));
  [t] = await tin();
  ok('Lượt sau: tin của nơi nhận đã tắt thành bo_qua, không gửi gì', t.ket_qua === 'bo_qua' && dv.nhan.length === 0, JSON.stringify(t));

  // Người nghỉ việc: thôi nhận ngay lúc gửi, nơi nhận tắt.
  await donSach();
  await dangKy(UID.qlA, m1);
  await db.query(`update nhan_su set dang_lam = false where auth_uid = $1`, [UID.qlA]);
  await datBan();
  dv = dichVuDay([m1]);
  kq = await chayLuot(pt(dv.f));
  n = await nhomPush();
  ok('Quản lý nghỉ việc (máy còn đăng ký): không nhận tin, nơi nhận Q1 tắt', dv.nhan.length === 0 && n[0].dang_nhan === false
    && kq.ok === true, JSON.stringify({ kq, n }));
  const c = await nv(UID.qlA, 'dat_ban_push_cua_toi');
  ok('Người nghỉ: màn đặt bàn không hiện ô (hàm trả {})', c.duoc !== true && Object.keys(c).length === 0, JSON.stringify(c));

  // Đổi chi nhánh: thôi nhận Q1.
  await donSach();
  await dangKy(UID.qlA, m1);
  await db.query(`update nhan_su set chi_nhanh_id = $1 where auth_uid = $2`, [cnB.id, UID.qlA]);
  const ds = await rpc('dat_ban_push_may_nhan', { p_chat_id: `web-push.${cnA.id}` });
  ok('Quản lý chuyển sang Q7: máy không còn trong danh sách nhận của Q1', Array.isArray(ds.data) && ds.data.length === 0, JSON.stringify(ds));
  ok('Danh sách nhận của nơi nhận Zalo (không phải push) luôn rỗng', (await rpc('dat_ban_push_may_nhan', { p_chat_id: 'nhom.zalo' })).data.length === 0);

  // Database hỏng ở bước đọc máy: tin lỗi chờ thử lại, không ném.
  await donSach();
  await dangKy(UID.qlA, m1);
  await datBan();
  dv = dichVuDay([m1]);
  kq = await chayLuot(pt(dv.f, { rpc: async (ten, ts) => ten === 'dat_ban_push_may_nhan' ? { data: null, error: { message: 'hết giờ' } } : rpc(ten, ts) }));
  [t] = await tin();
  ok('Đọc máy nhận hỏng: tin lỗi chờ thử lại, lượt báo lỗi, không ném', kq.ok === false && t.ket_qua === 'loi'
    && t.thu_lai_luc !== null && /Đọc máy nhận: hết giờ/.test(t.loi), JSON.stringify({ kq, t }));
  await donSach();
});

await nhom('5 · KHÓA VAPID VÀ TIN THỬ', async () => {
  await donSach();
  await db.query(`delete from dat_ban_push_khoa`);
  const dv0 = dichVuDay([]);
  const kq0 = await chayLuot(pt(dv0.f));
  const { rows: k1 } = await db.query(`select * from dat_ban_push_khoa`);
  ok('Lượt đầu (chưa có khóa, chưa máy nào): tự tạo khóa, lượt ok', kq0.ok === true && k1.length === 1
    && /^B[A-Za-z0-9_-]{86}$/.test(k1[0].cong_khai), JSON.stringify(kq0));
  await chayLuot(pt(dv0.f));
  const { rows: k2 } = await db.query(`select * from dat_ban_push_khoa`);
  ok('Lượt sau: giữ khóa cũ', k2.length === 1 && k2[0].cong_khai === k1[0].cong_khai);
  const khac = await taoKhoaVapid();
  const r = await rpc('dat_ban_push_khoa', { p_rieng: khac.rieng, p_cong_khai: khac.congKhai });
  ok('Hai lượt cùng tạo khóa: lượt sau nhận lại khóa đã cất, không ghi đè', r.data.cong_khai === k1[0].cong_khai);
  const hong = await phaiLoiSql(`update dat_ban_push_khoa set rieng = '{"kty":"EC"}'`);
  ok('Ràng buộc: khóa riêng phải đủ d, x, y, crv P-256', hong !== null);

  // Tin thử.
  const m = await taoMay();
  await dangKy(UID.qlA, m);
  let x = await nv(UID.qlA, 'dat_ban_push_thu', m.endpoint);
  ok('Bấm Gửi thử: ok', x.ok === true);
  let dv = dichVuDay([m]);
  let kq = await chayLuot(pt(dv.f));
  ok('Lượt kế tiếp: một tin thử tới máy, giải mã đúng, không dữ liệu khách', kq.thu === 1 && dv.nhan.length === 1
    && dv.nhan[0].tin?.title === TIN_THU.title && dv.nhan[0].tin?.tag === 'dat-ban-thu', JSON.stringify({ kq, nhan: dv.nhan }));
  dv = dichVuDay([m]);
  kq = await chayLuot(pt(dv.f));
  ok('Lượt sau nữa: không gửi lại tin thử', dv.nhan.length === 0 && kq.thu === 0);
  await nv(UID.qlA, 'dat_ban_push_thu', m.endpoint);
  await db.query(`update dat_ban_push_may set thu_luc = now() - interval '11 minutes'`);
  dv = dichVuDay([m]);
  await chayLuot(pt(dv.f));
  ok('Bấm Gửi thử quá 10 phút mà lượt chưa chạy: bỏ, không gửi tin cũ', dv.nhan.length === 0
    && (await mayCua(UID.qlA))[0].thu_luc === null);
  await nv(UID.qlA, 'dat_ban_push_thu', m.endpoint);
  await db.query(`update nhan_su set dang_lam = false where auth_uid = $1`, [UID.qlA]);
  dv = dichVuDay([m]);
  await chayLuot(pt(dv.f));
  ok('Người đã nghỉ: không nhận tin thử', dv.nhan.length === 0);
  await donSach();

  // Khóa hỏng trong database (sửa tay): kênh push báo lỗi, kênh Zalo không ảnh hưởng, không ném.
  await dangKy(UID.qlA, m);
  await datBan();
  const ham = async (ten, ts) => ten === 'dat_ban_push_khoa' ? { data: { rieng: { kty: 'EC' } }, error: null } : rpc(ten, ts);
  kq = await chayLuot(pt(dichVuDay([m]).f, { rpc: ham }));
  const [t] = await tin();
  ok('Khóa hỏng: tin push lỗi chờ thử lại, lượt báo lỗi, không ném', kq.ok === false && t.ket_qua === 'loi'
    && t.thu_lai_luc !== null && /Khóa thông báo đẩy hỏng/.test(t.loi), JSON.stringify({ kq, t }));
  await donSach();
});

await nhom('6 · PHẦN XỬ LÝ — chữ tin đẩy, webhook không đụng nơi nhận push, đèn', async () => {
  const v = { id: 'x', loai: 'nhac_hen', chat_id: 'web-push.a', lan_thu: 1, ma: 'BT-1', ngay: '2026-12-11', gio: '19:00',
    so_khach: 4, dip: 'Sinh nhật', ghi_chu: 'Gọi trước', ho_ten: 'Nguyễn A', sdt: '0901234567', nguon: 'web',
    tao_luc: '2026-12-11T05:00:00Z', hen_luc: '2026-12-11T12:00:00Z', chi_nhanh: 'q1' };
  const s = soanDay(v, '2026-12-11', Date.parse('2026-12-11T11:15:00Z'));
  ok('Nhắc trước giờ hẹn: "Còn 45 phút tới giờ hẹn", Hôm nay', s.title === '⏰ Còn 45 phút tới giờ hẹn · chưa ai xác nhận'
    && s.body.startsWith('Nguyễn A · Hôm nay (Thứ Sáu 11/12) · 19:00 · 4 khách'), JSON.stringify(s));
  const ngai = soanDay({ ...v, loai: 'moi', ngay: '2026-12-12' }, '2026-12-11', 0);
  ok('Ngày mai theo ngày VN của database', ngai.body.startsWith('Ngày mai (Thứ Bảy 12/12) · 19:00.'), ngai.body);
  ok('Tin mới: tên khách trên tiêu đề', ngai.title === '🔔 Đặt bàn mới · Nguyễn A · 4 khách', ngai.title);
  ok('Có tên; không số, dịp, ghi chú trong tin đẩy', JSON.stringify([s, ngai]).includes('Nguyễn A')
    && !/0901234567|Sinh nhật|Gọi trước/.test(JSON.stringify([s, ngai])));
  const khongTen = soanDay({ ...v, loai: 'moi', ho_ten: '  ' }, '2026-12-11', 0);
  ok('Khách không ghi tên: "khách chưa ghi tên"', khongTen.title === '🔔 Đặt bàn mới · khách chưa ghi tên · 4 khách', khongTen.title);
  const tenLa = soanDay({ ...v, loai: 'moi', ho_ten: 'Nguyễn\n\tVăn\u0000 B' + 'x'.repeat(100) }, '2026-12-11', 0);
  ok('Tên xuống dòng, ký tự điều khiển thành một dòng; tên dài cắt 60 ký tự', !/[\n\t\u0000]/.test(tenLa.title)
    && tenLa.title.startsWith('🔔 Đặt bàn mới · Nguyễn Văn B') && tenLa.title.length <= '🔔 Đặt bàn mới ·  · 4 khách'.length + 60, tenLa.title);
  const xau = soanDay({ ...v, loai: 'moi', ma: 'A&B#<x>' }, '2026-12-11', 0);
  ok('Mã lạ được mã hóa trong đường dẫn', xau.url === '/noi-bo/dat-ban?loc=cho#dat-ban-A%26B%23%3Cx%3E', xau.url);
  // Rà soát 11/12: máy tắt lâu không được nhận tin cũ đã sai ("Còn 30 phút…" tới sau giờ hẹn) — dịch vụ đẩy giữ tin ngắn.
  const luc = Date.parse('2026-12-11T11:15:00Z');
  ok('TTL tin mới, nhắc 15 phút: 30 phút', ttlDay({ ...v, loai: 'moi' }, luc) === 1800 && ttlDay({ ...v, loai: 'nhac_15' }, luc) === 1800);
  ok('TTL nhắc giờ hẹn: tới giờ hẹn thôi (45 phút còn lại → tối đa 30 phút; 10 phút còn lại → 10 phút; quá giờ → 60 giây)',
    ttlDay(v, luc) === 1800 && ttlDay(v, Date.parse('2026-12-11T11:50:00Z')) === 600
    && ttlDay(v, Date.parse('2026-12-11T12:30:00Z')) === 60 && ttlDay({ ...v, hen_luc: 'không phải ngày' }, luc) === 60);
  ok('laPush: chỉ tiền tố web-push.', laPush('web-push.abc') && !laPush('nhom.web-push.') && !laPush(null));

  // Webhook Zalo: lệnh "bật" từ một "chat" tên web-push.… không đụng nơi nhận push.
  await donSach();
  const m = await taoMay();
  await dangKy(UID.qlA, m);
  const truoc = JSON.stringify(await nhomPush());
  const TOKEN = '1234567890:AbCdEfGhIjKlMnOpQrStUvWxYz';
  const { bimatWebhook } = XL;
  const res = await xuLyYeuCau(new Request('https://vi-du/functions/v1/dat-ban-zalo', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Bot-Api-Secret-Token': await bimatWebhook(TOKEN) },
    body: JSON.stringify({ ok: true, result: { event_name: 'message.text.received', message: { message_id: 'm', date: 1,
      message_type: 'CHAT_MESSAGE', from: { id: 'chu.zalo', display_name: 'Khánh', is_bot: false },
      chat: { id: `web-push.${cnA.id}`, chat_type: 'GROUP' }, text: '@Beeftown tắt' } } }),
  }), pt(null, { token: TOKEN, nguoiDuyet: ['chu.zalo'], goiZalo: async () => ({ ok: true, result: {} }) }));
  ok('Webhook với chat id web-push.…: 200, nơi nhận push không đổi', res.status === 200 && JSON.stringify(await nhomPush()) === truoc);

  // Đèn: nơi nhận push đếm chung so_nhom.
  const o = (await db.query(`select suc_khoe_so_lieu(array[$1::uuid, $2::uuid], '{}'::jsonb) -> 'dat_ban_zalo' as r`, [cnA.id, cnB.id])).rows[0].r;
  ok('suc_khoe_so_lieu.dat_ban_zalo.so_nhom đếm nơi nhận push', o.so_nhom === 1, JSON.stringify(o));
  await donSach();
});

process.exit(ketThuc('BÁO ĐẶT BÀN BẰNG THÔNG BÁO ĐẨY'));
