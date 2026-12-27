/**
 * BEEFTOWN — BOT MESSENGER TRONG EDGE FUNCTION, CÓ CHẠY THỬ (0138, functions/messenger-gui-menu/bot.ts)
 * =====================================================================================================
 *
 *     node test/test-messenger-bot.mjs              (IN_HOI_THOAI=1 in các câu bot trả lời)
 *
 * Meta và Storage là giả (không mạng, không token thật); database là PGlite với mọi migration, gọi qua fetch giả đúng hai
 * vai mà hàm dùng: khóa service_role → vai service_role, khóa anon → vai anon. Theo 9 mục "xong":
 *
 *   1. quyen — bốn RPC mới và hai hàm nội bộ: chỉ service_role; năm RPC cũ: service_role gọi được, vai người / anon / không
 *      phiên vẫn bị từ chối; webhook sai chữ ký không tới được bot.
 *   2. bam-hai-lan — bấm "Xác nhận" hai lần: một đặt bàn. Meta giao lặp một tin: một câu trả lời. Hai tin nhắn liền nhau: xử lý
 *      lần lượt, không mất bước nào (nhóm 6b). Echo của chính bot không làm bot im.
 *   3. gio-vn — không áp dụng ở đây: ngày giờ do buocTiep và lich_trong_theo_ma tính (test-messenger-web.mjs nhóm 8, 0131).
 *   4. chu-va-so — câu mở thử không phân biệt hoa thường, dấu; "đặt bàn 12 người" đọc đúng số; câu khách hay hỏi trên Trang.
 *   5. mat-mang — database hỏng, Meta từ chối, kho ảnh trống: không ném, không nói đã nhận khi chưa chắc.
 *   6. ton-kho — không áp dụng. 7. cau-chu — không chữ cấm, không "thành công", không gạch ngang; khớp hỏi đáp trên website.
 *   8. migration — 0138 chạy sau 0053, 0134; chạy xong bot vẫn tắt với mọi người. 9. dich-vu-ngoai — Meta giả cho từng kiểu hỏng.
 */

import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, UID } from './kho-chung.mjs';
import { timChuoiCam } from '../../web/src/lib/chuoi-cam.js';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const HAM = join(GOC, 'crm', 'supabase', 'functions', 'messenger-gui-menu');
const nap = f => import(pathToFileURL(join(HAM, f)).href);
const { xuLyYeuCau, bamPsid, URL_GUI_TIN, CAU_MO_DAU_MENU } = await nap('xu-ly.ts');
const { xuLyTinBot, quenTrangThaiBot, MA_THU } = await nap('bot.ts');
const M = await nap('messenger.ts');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — BOT MESSENGER TRONG EDGE FUNCTION (0138)');
const { db, cnA, duoi, duoiAnon } = await dungDatabase();
// Như production 26/12/2026: thực đơn và giờ đã công bố, địa chỉ của chi nhánh q1.
await db.query(`insert into noi_dung_cong_bo (khoa, kieu, gia_tri_bool, trang_thai) values ('hien_thuc_don', 'bool', true, 'da_cong_bo'),
  ('gio_phuc_vu_da_chot', 'bool', true, 'da_cong_bo') on conflict do nothing`);
await db.query(`update chi_nhanh set dia_chi = '63 Hồ Tùng Mậu, Phường Sài Gòn, TP Hồ Chí Minh', dien_thoai = '0961245124', trua_bat_dau = '11:00',
  trua_ket_thuc = '14:00', toi_bat_dau = '17:00', toi_ket_thuc = '23:00' where id = $1`, [cnA.id]);
for (let i = 1; i <= 4; i++) await db.query(`insert into ban_an (chi_nhanh_id, ten, so_cho) values ($1, $2, 4)`, [cnA.id, `B0${i}`]);

const APP_SECRET = 'appsecret-gia-0123456789abcdef';
const PAGE_TOKEN = 'EAAGiaTokenTrangBeeftown0123456789XYZ';
const URL_DB = 'https://duan-gia.supabase.co';
const KHOA_DB = 'sb_secret_gia_0123456789';
const KHOA_ANON = 'sb_publishable_gia_0123456789';
const KHACH = '24680135792468013', KHANH = '13579246801357924', LA = '99887766554433221';
const ANH = ['02_sot.jpg', '03_salad.jpg'];
const MAY_CU = [
  ['mess_lay_phien', `mess_lay_phien($1)`], ['mess_luu_phien', `mess_luu_phien($1, 'menu')`],
  ['mess_ghi_tra_cuu', `mess_ghi_tra_cuu($1, true)`], ['mess_xin_dat_ban', `mess_xin_dat_ban($1)`],
];
const MAY_MOI = [['mess_thu', `mess_thu($1, true)`], ['mess_nhan_vien_tra_loi', `mess_nhan_vien_tra_loi($1)`],
  ['mess_nhan_luot', `mess_nhan_luot($1, $1)`], ['mess_tra_luot', `mess_tra_luot($1, $1)`]];
const NOI_BO = [['mess_la_may', `mess_la_may() and $1 <> ''`], ['mess_dang_thu', `mess_dang_thu(now()) and $1 <> ''`]];

/** Chạy dưới vai service_role — vai của Edge Function. */
async function dichVu(sql, p = []) {
  await db.exec('set role service_role');
  try { return { rows: (await db.query(sql, p)).rows, loi: null }; }
  catch (e) { return { rows: null, loi: e.message, ma: e.code ?? '' }; }
  finally { await db.exec('reset role'); }
}
const mot = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const phienCua = async psid => mot(`select * from mess_phien where psid_bam = $1`, [await bamPsid(psid, APP_SECRET)]);
const datCauHinh = (bat, gioThu) => db.query(
  `update mess_cau_hinh set dang_bat = $1, thu_den = case when $2::int is null then null else now() + make_interval(hours => $2::int) end where id = 1`, [bat, gioThu]);
/** Lùi mốc tin khách: như thể khách nhắn đã lâu (tin Trang gửi sau đó là người thật). */
const luiTinKhach = () => db.query(`update mess_phien set khach_luc = now() - interval '1 minute'`);
const lamLai = async () => { await db.query('delete from mess_phien'); await db.query('delete from mess_thong_ke_ngay'); quenTrangThaiBot(); };

// ---- fetch giả: PostgREST trên PGlite, Storage, Meta ----
const KIEU = { p_ngay: 'date', p_gio: 'time', p_so_khach: 'smallint', p_ip: 'inet', p_dong_y: 'boolean', p_thanh_cong: 'boolean',
               p_du_lieu: 'jsonb', p_tam_dung_phut: 'integer', p_bat: 'boolean', p_chac_chan: 'boolean' };
const TAP = new Set(['lich_trong_theo_ma', 'tao_dat_ban', 'chi_nhanh_cong_khai']);
const LOG = [];
function taoMay({ meta, storage, hongDb = () => false, cho } = {}) {
  const goi = { rpc: [], gui: [], dangGo: 0 };
  let so = 0;
  const f = async (url, init = {}) => {
    const u = String(url);
    const than = init.body ? JSON.parse(init.body) : null;
    if (u.startsWith(`${URL_DB}/rest/v1/rpc/`)) {
      const ten = u.slice(`${URL_DB}/rest/v1/rpc/`.length);
      const vai = init.headers.apikey === KHOA_DB ? 'service_role' : init.headers.apikey === KHOA_ANON ? 'anon' : '?';
      goi.rpc.push({ ten, vai, than });
      if (hongDb(ten)) throw new TypeError('fetch failed');
      const k = Object.keys(than);
      const ts = k.map((x, i) => `${x} => $${i + 1}${KIEU[x] ? '::' + KIEU[x] : ''}`).join(', ');
      const sql = TAP.has(ten) ? `select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) as kq from ${ten}(${ts}) x` : `select ${ten}(${ts}) as kq`;
      const p = k.map(x => (than[x] !== null && typeof than[x] === 'object' ? JSON.stringify(than[x]) : than[x]));
      const r = await (vai === 'service_role' ? dichVu(sql, p) : duoiAnon(sql, p));
      return r.loi ? Response.json({ code: r.ma, message: r.loi }, { status: 400 }) : Response.json(r.rows[0].kq);
    }
    if (u.startsWith(`${URL_DB}/storage/v1/object/list/`)) return storage ? storage() : Response.json(ANH.map(name => ({ name })));
    if (u.startsWith(URL_GUI_TIN)) {
      if (than.sender_action) { goi.dangGo++; return Response.json({ recipient_id: than.recipient.id }); }
      goi.gui.push(than);
      return meta ? meta(than) : Response.json({ recipient_id: than.recipient.id, message_id: `m_${++so}` });
    }
    throw new Error(`fetch lạ: ${u}`);
  };
  const pt = { appSecret: APP_SECRET, pageToken: PAGE_TOKEN, verifyToken: 'v'.repeat(40), urlDb: URL_DB, khoaDb: KHOA_DB, khoaAnon: KHOA_ANON,
               bot: xuLyTinBot, fetch: f, ghiLog: c => LOG.push(c), cho: cho ?? (() => new Promise(x => setImmediate(x))) };
  const nhan = async (sk, { kenh = 'messaging', chuKy } = {}) => {
    const body = JSON.stringify({ object: 'page', entry: [{ id: 'P', time: 1, [kenh]: [sk] }] });
    const dau = goi.gui.length;
    const res = await xuLyYeuCau(new Request(`${URL_DB}/functions/v1/messenger-gui-menu`, { method: 'POST', body,
      headers: { 'X-Hub-Signature-256': chuKy ?? `sha256=${createHmac('sha256', APP_SECRET).update(body).digest('hex')}` } }), pt);
    const tin = goi.gui.slice(dau);
    const chu = tin.map(t => t.message.text ?? t.message.attachment?.payload?.text ?? (t.message.attachments ? `[${t.message.attachments.length} ảnh]` : '')).join('\n');
    const nut = tin.at(-1)?.message.quick_replies ?? [];
    if (process.env.IN_HOI_THOAI) console.log(`      ▸ ${sk.message?.text ?? sk.postback?.payload ?? '(echo)'}\n${chu.replace(/^/gm, '        ')}`);
    return { res, tin, chu, nut };
  };
  return { goi, pt, nhan };
}
let soMid = 0;
const tinCua = (psid, text) => ({ sender: { id: psid }, recipient: { id: 'P' }, message: { mid: `k${++soMid}`, text } });
const nutCua = (psid, payload) => ({ sender: { id: psid }, recipient: { id: 'P' }, message: { mid: `k${++soMid}`, text: 'nút', quick_reply: { payload } } });
const echo = (psid, text, them = {}) => ({ sender: { id: 'P' }, recipient: { id: psid }, message: { mid: `e${++soMid}`, is_echo: true, app_id: 263902037430900, text, ...them } });

// ===========================================================================
await nhom('1 · BẢN CHÉP TRONG THƯ MỤC HÀM ĐÚNG TỪNG BYTE (Supabase chỉ đóng gói thư mục hàm)', async () => {
  for (const f of ['messenger.ts', 'gio-vn.ts', 'messenger-anon.ts', 'loi-database.ts']) {
    ok(`${f}: giống web/src/lib (chép lại: cp web/src/lib/${f} crm/supabase/functions/messenger-gui-menu/)`,
       readFileSync(join(GOC, 'web', 'src', 'lib', f), 'utf8') === readFileSync(join(HAM, f), 'utf8'));
  }
  const la = ['messenger.ts', 'gio-vn.ts', 'messenger-anon.ts', 'loi-database.ts', 'bot.ts', 'xu-ly.ts'].flatMap(f =>
    [...readFileSync(join(HAM, f), 'utf8').matchAll(/^(?:import|export)[^;]*? from '([^']+)'/gms)].map(m => m[1]));
  ok('Mọi import trong thư mục hàm là file cạnh nó (không gói npm, không ../)', la.length > 0 && la.every(x => /^\.\/[a-z-]+\.ts$/.test(x)), la.join(' '));
});

await nhom('2 · QUYỀN — chỉ máy gọi được', async () => {
  const p = ['a'.repeat(64)];
  for (const [ten, sql] of [...MAY_CU, ...MAY_MOI]) {
    const r = await dichVu(`select ${sql}`, p);
    ok(`service_role gọi được ${ten}`, r.loi === null, r.loi ?? '');
  }
  for (const [ten, sql] of [...MAY_MOI, ...NOI_BO]) {
    const a = await duoiAnon(`select ${sql}`, p), c = await duoi(UID.chu, `select ${sql}`, p), n = await duoi(UID.nghiViec, `select ${sql}`, p);
    ok(`${ten}: anon, chủ, người đã nghỉ đều permission denied`, [a, c, n].every(x => /permission denied/.test(x.loi ?? '')), [a, c, n].map(x => x.loi).join(' | '));
  }
  for (const [ten, sql] of MAY_CU) {
    const c = await duoi(UID.chu, `select ${sql}`, p), l = await duoi(null, `select ${sql}`, p);
    ok(`${ten}: chủ và tài khoản không có nhan_su vẫn bị từ chối 42501`, [c, l].every(x => x.ma === '42501' || /Chỉ tài khoản máy/.test(x.loi ?? '')), `${c.loi} | ${l.loi}`);
  }
  const k = await db.query(`select ${MAY_MOI[0][1]}`, p).then(() => null, e => e);
  ok('Không có vai nào (chạy thẳng, seed) → mess_thu vẫn từ chối 42501', k?.code === '42501', k?.message ?? 'CHẠY ĐƯỢC');
  await lamLai();
});

await nhom('3 · CHẠY 0138 XONG: BOT VẪN TẮT VỚI MỌI NGƯỜI', async () => {
  await lamLai();
  const c = await mot('select dang_bat, thu_den from mess_cau_hinh where id = 1');
  ok('dang_bat = false, thu_den null', c.dang_bat === false && c.thu_den === null, JSON.stringify(c));
  const m = taoMay();
  for (const chu of ['menu', 'đặt bàn', 'thử bot']) {
    const r = await m.nhan(tinCua(KHACH, chu));
    ok(`Khách nhắn "${chu}" → 200, bot im (không tin, không "đang gõ")`, r.res.status === 200 && r.tin.length === 0 && m.goi.dangGo === 0, r.chu);
  }
  await m.nhan(echo(KHACH, 'Chào chị ạ'));
  ok('Nhân viên trả lời khi bot tắt → không tạo phiên nào', (await mot('select count(*)::int as n from mess_phien')).n === 0);
  const sai = await m.nhan(tinCua(KHACH, 'menu'), { chuKy: `sha256=${'0'.repeat(64)}` });
  ok('Sai chữ ký → 403, không gọi database', sai.res.status === 403);
  const cu = taoMay(); delete cu.pt.bot;
  ok('Không có bot (index.ts cũ) → như trước 0138', (await cu.nhan(tinCua(KHACH, 'menu'))).res.status === 200 && cu.goi.rpc.length === 0);
  const thieu = taoMay(); thieu.pt.khoaAnon = '';
  await thieu.nhan(tinCua(KHACH, 'menu'));
  ok('Thiếu khóa anon → bot không chạy, ghi log', thieu.goi.rpc.length === 0 && LOG.some(l => /chưa có khóa anon/.test(l)));
});

await nhom('4 · CHẠY THỬ — chỉ người nhắn câu mở thử được trả lời; không đặt bàn thật', async () => {
  await lamLai();
  await datCauHinh(false, 24);
  const m = taoMay();
  ok('Đang mở thử, khách thường nhắn "menu" → vẫn im', (await m.nhan(tinCua(KHACH, 'menu'))).tin.length === 0);
  let r = await m.nhan(tinCua(KHANH, 'Thử Bot.'));
  ok('"Thử Bot." (hoa, dấu chấm) → mở thử cho riêng người này', r.tin.length === 1 && r.chu === M.CAU_BOT.thuBat, r.chu);
  r = await m.nhan(tinCua(KHANH, 'cho em xin menu'));
  ok('"cho em xin menu" → câu menu có đường dẫn, rồi ảnh, rồi câu cuối có nút', r.tin.length === 3
     && r.tin[0].message.attachment.payload.buttons[0].url === 'https://beeftown.vn/thuc-don'
     && r.tin[1].message.attachments.length === ANH.length && r.tin[1].message.metadata === 'beeftown_bot' && r.nut.length === 5, r.chu);
  ok('…khách thường vẫn im', (await m.nhan(tinCua(LA, 'menu'))).tin.length === 0);

  await m.nhan(tinCua(KHANH, 'đặt bàn 2 người'));
  const ngay = (await m.nhan(tinCua(KHANH, 'xyz'))).nut.filter(q => q.payload?.startsWith('BT_NGAY:'))[3].payload;
  r = await m.nhan(nutCua(KHANH, ngay));
  if (r.nut[0]?.payload.startsWith('BT_BUOI:')) r = await m.nhan(nutCua(KHANH, r.nut[0].payload));
  r = await m.nhan(nutCua(KHANH, r.nut.find(q => q.payload.startsWith('BT_GIO:')).payload));
  ok('"đặt bàn 2 người" → không hỏi lại số khách, hỏi tên luôn', /tên người đặt bàn/.test(r.chu), r.chu);
  await m.nhan(tinCua(KHANH, 'Võ Lê Khánh'));
  r = await m.nhan(tinCua(KHANH, '0912345678'));
  ok('Tóm tắt có đủ số khách', /Số khách: 2/.test(r.chu), r.chu);
  r = await m.nhan(nutCua(KHANH, M.PAYLOAD.xacNhan));
  ok('Xác nhận khi chạy thử → nói rõ CHẠY THỬ, mã giả, KHÔNG gọi tao_dat_ban, không có đặt bàn nào',
     r.tin[0].message.text === M.CAU_BOT.thuDatBan && r.chu.includes(MA_THU) && !m.goi.rpc.some(g => ['tao_dat_ban', 'mess_xin_dat_ban'].includes(g.ten))
     && (await mot('select count(*)::int as n from dat_ban')).n === 0, r.chu);
  ok('Lượt thử không đếm vào số liệu đặt bàn', !(await mot(`select 1 as co from mess_thong_ke_ngay where loai = 'dat_ban'`)));

  r = await m.nhan(tinCua(KHANH, 'gặp nhân viên'));
  ok('Gặp nhân viên → bot im', (await m.nhan(tinCua(KHANH, 'alo'))).tin.length === 0);
  ok('…"thử bot" lần nữa → nói lại được', (await m.nhan(tinCua(KHANH, 'thử bot'))).tin.length === 1 && (await m.nhan(tinCua(KHANH, 'địa chỉ'))).tin.length === 1);
  r = await m.nhan(tinCua(KHANH, 'thôi thử'));
  ok('"thôi thử" → tắt, sau đó im', r.chu === M.CAU_BOT.thuTat && (await m.nhan(tinCua(KHANH, 'menu'))).tin.length === 0, r.chu);

  await m.nhan(tinCua(KHANH, 'thử bot'));
  await datCauHinh(false, null);
  ok('Chủ đóng khoảng thử → người đang thử cũng im ngay', (await m.nhan(tinCua(KHANH, 'menu'))).tin.length === 0);
  await datCauHinh(false, -1);
  ok('Khoảng thử hết hạn → "thử bot" không mở được', (await m.nhan(tinCua(KHANH, 'thử bot'))).tin.length === 0);
});

await nhom('5 · NHÂN VIÊN VÀ TIN TỰ ĐỘNG CỦA META', async () => {
  await lamLai();
  await datCauHinh(false, 24);
  const m = taoMay();
  await m.nhan(tinCua(KHANH, 'thử bot'));
  await m.nhan(tinCua(KHANH, 'địa chỉ ở đâu'));
  await m.nhan(echo(KHANH, 'Cảm ơn bạn đã nhắn tin cho Beeftown!'));
  ok('Tin tự động của Meta tới ngay sau tin khách → bot KHÔNG im', (await m.nhan(tinCua(KHANH, 'có buffet không'))).tin.length === 1);
  await luiTinKhach();
  await m.nhan(echo(KHANH, 'tin của bot', { metadata: 'beeftown_bot' }));
  ok('Echo của chính bot → không im', (await phienCua(KHANH)).tam_dung_den === null);
  await m.nhan(echo(KHANH, 'Dạ em Vi đây ạ'), { kenh: 'standby' });
  ok('Nhân viên gõ thật (echo ở standby) → bot im', (await phienCua(KHANH)).tam_dung_den > new Date() && (await m.nhan(tinCua(KHANH, 'menu'))).tin.length === 0);
  await m.nhan(tinCua(KHANH, 'thử bot'));
  ok('Tin khách ở standby (hộp thư đang giữ) → im', (await m.nhan(tinCua(KHANH, 'menu'), { kenh: 'standby' })).tin.length === 0);
  // Nhân viên bấm câu mẫu ngay sau tin khách (dưới 8 giây) vẫn là nhân viên: câu đó Meta không tự gửi.
  await m.nhan(tinCua(KHANH, 'thử bot'));
  await m.nhan(tinCua(KHANH, 'địa chỉ'));
  const r = await m.nhan(echo(KHANH, `${CAU_MO_DAU_MENU}, mời anh xem`));
  ok('Nhân viên gửi câu mẫu "menu" ngay sau tin khách → phần gửi menu (0134) vẫn chạy, bot im', r.tin.length === 1 && r.tin[0].message.attachments.length === ANH.length
     && (await phienCua(KHANH)).tam_dung_den > new Date(), r.chu);
});

await nhom('6 · BẬT THẬT — đặt bàn thật qua Edge Function, bấm hai lần chỉ một bàn', async () => {
  await lamLai();
  await datCauHinh(true, null);
  const m = taoMay();
  let r = await m.nhan(tinCua(KHACH, 'alo'));
  ok('Khách mới → lời chào của chủ + 5 nút', /Chào anh\/chị! Beeftown/.test(r.chu) && r.nut.length === 5, r.chu);
  ok('"thử bot" khi bot đã bật → coi như tin thường', !/chạy thử/i.test((await m.nhan(tinCua(KHACH, 'thử bot'))).chu));
  r = await m.nhan(nutCua(KHACH, M.PAYLOAD.datBan));
  r = await m.nhan(nutCua(KHACH, r.nut[3].payload));
  if (r.nut[0]?.payload.startsWith('BT_BUOI:')) r = await m.nhan(nutCua(KHACH, r.nut[0].payload));
  await m.nhan(nutCua(KHACH, r.nut.find(q => q.payload.startsWith('BT_GIO:')).payload));
  await m.nhan(nutCua(KHACH, 'BT_KHACH:4'));
  await m.nhan(tinCua(KHACH, 'Lê Thị Hoa'));
  await m.nhan(tinCua(KHACH, '0933222111'));
  const truocXacNhan = await phienCua(KHACH);
  r = await m.nhan(nutCua(KHACH, M.PAYLOAD.xacNhan));
  const d = await mot(`select d.*, k.sdt from dat_ban d join khach_hang k on k.id = d.khach_hang_id`);
  ok('Đặt bàn ghi thật: nguồn messenger / chatbot, chờ xác nhận, bot báo đúng mã, nói chưa giữ bàn',
     d?.utm_source === 'messenger' && d.utm_medium === 'chatbot' && d.trang_thai === 'cho_xac_nhan' && d.so_khach === 4 && d.sdt === '0933222111'
     && r.chu.includes(d.ma_dat_ban) && /chưa có bàn nào được giữ/.test(r.chu), r.chu);
  ok('tao_dat_ban đi bằng khóa anon, mess_* bằng khóa service_role',
     m.goi.rpc.every(g => (g.ten.startsWith('mess_') ? g.vai === 'service_role' : g.vai === 'anon')));
  // Meta giao lặp đúng tin "Xác nhận": phiên còn ở bước xác nhận (lượt đầu chưa kịp lưu).
  await db.query(`update mess_phien set buoc = $2, du_lieu = $3 where psid_bam = $1`, [truocXacNhan.psid_bam, truocXacNhan.buoc, JSON.stringify(truocXacNhan.du_lieu)]);
  r = await m.nhan(nutCua(KHACH, M.PAYLOAD.xacNhan));
  ok('Bấm "Xác nhận" hai lần trong 5 giây → vẫn một đặt bàn, nói đang xử lý', (await mot('select count(*)::int as n from dat_ban')).n === 1 && /đang xử lý/.test(r.chu), r.chu);
  ok('Không lưu PSID thô', !JSON.stringify((await db.query('select * from mess_phien')).rows).includes(KHACH));
});

await nhom('6b · TIN GIAO LẶP, TIN LIỀN NHAU, LỜI CHÀO CỦA QUẢNG CÁO', async () => {
  await lamLai();
  await datCauHinh(true, null);
  let m = taoMay();
  // Quảng cáo bấm vào nhắn tin: Meta gửi lời chào TRƯỚC tin đầu tiên của khách.
  await m.nhan(echo(LA, 'Chào anh/chị, Beeftown nghe ạ'));
  ok('Lời chào tự động tới trước tin đầu tiên → không tạo phiên, không làm bot im', !(await phienCua(LA)));
  let r = await m.nhan(tinCua(LA, 'alo'));
  ok('…khách nhắn tin đầu → được chào như khách mới', /Chào anh\/chị! Beeftown/.test(r.chu), r.chu);

  const tin = tinCua(KHACH, 'địa chỉ ở đâu');
  ok('Tin gửi lần đầu → trả lời', (await m.nhan(tin)).tin.length === 1);
  ok('Meta giao lại đúng tin đó → không trả lời lần hai', (await m.nhan(tin)).tin.length === 0);
  const nut = { sender: { id: KHACH }, recipient: { id: 'P' }, timestamp: 1700000000000, postback: { title: 'Đặt bàn', payload: M.PAYLOAD.datBan } };
  ok('Nút bấm không có mã tin: giao lại cũng không trả lời lần hai', (await m.nhan(nut)).tin.length === 1 && (await m.nhan(nut)).tin.length === 0);
  ok('…bấm lại chính nút đó lúc khác → vẫn trả lời', (await m.nhan({ ...nut, timestamp: 1700000009000 })).tin.length === 1);
  const p = await phienCua(KHACH);
  ok('Mã tin lưu dạng băm, không lưu mã thật; xong việc thì trả lượt', p.tin_gan.length === 3 && p.tin_gan.every(x => /^[0-9a-f]{64}$/.test(x)) && p.giu_den === null, JSON.stringify(p));
  for (let i = 0; i < 22; i++) await m.nhan(tinCua(KHACH, 'địa chỉ'));
  ok('Chỉ nhớ 20 tin gần nhất', (await phienCua(KHACH)).tin_gan.length === 20);

  // Hai tin liền nhau, hai lần gọi hàm chạy cùng lúc.
  await db.query('delete from mess_phien');
  await m.nhan(tinCua(KHACH, 'alo'));
  await m.nhan(nutCua(KHACH, M.PAYLOAD.datBan));
  const homNay = await mot(`select to_char((now() at time zone 'Asia/Ho_Chi_Minh')::date + 3, 'YYYY-MM-DD') as n`);
  await db.query(`update mess_phien set buoc = 'dat_ten', du_lieu = $1`, [JSON.stringify({ ngay: homNay.n, gio: '19:00', so_khach: 2 })]);
  await Promise.all([m.nhan(tinCua(KHACH, 'Lê Thị Hoa')), m.nhan(tinCua(KHACH, '0933222111'))]);
  const sau = await phienCua(KHACH);
  ok('Gửi tên và số điện thoại liền nhau → còn đủ cả hai, tới bước xác nhận', sau.buoc === 'dat_xac_nhan' && sau.du_lieu.ho_ten === 'Lê Thị Hoa' && sau.du_lieu.sdt === '0933222111', JSON.stringify(sau));

  // Lượt trước chết giữa chừng: tin sau chờ, hết hạn thì trả lời.
  await db.query(`update mess_phien set giu_den = now() + interval '45 seconds'`);
  let lan = 0;
  m = taoMay({ cho: async () => { if (++lan === 3) await db.query(`update mess_phien set giu_den = now() - interval '1 second'`); } });
  r = await m.nhan(tinCua(KHACH, 'menu'));
  ok('Lượt trước chưa xong → chờ rồi mới trả lời', lan === 3 && /em gửi menu Beeftown/.test(r.chu), `${lan} ${r.chu}`);
  await db.query(`update mess_phien set giu_den = now() + interval '45 seconds'`);
  m = taoMay({ cho: async () => {} });
  ok('Lượt trước giữ mãi → bỏ cuộc, không treo', (await m.nhan(tinCua(KHACH, 'menu'))).tin.length === 0 && LOG.some(l => /chờ lượt quá lâu/.test(l)));
  const bam = await bamPsid(KHACH, APP_SECRET);
  await dichVu('select mess_tra_luot($1, $2)', [bam, 'b'.repeat(64)]);
  ok('Tin khác trả lượt → không đụng lượt đang giữ', (await phienCua(KHACH)).giu_den > new Date());

  // "thử bot" giao lặp.
  await lamLai();
  await datCauHinh(false, 24);
  m = taoMay();
  const thu = tinCua(KHANH, 'thử bot');
  ok('"thử bot" giao lặp → một câu trả lời', (await m.nhan(thu)).tin.length === 1 && (await m.nhan(thu)).tin.length === 0);
});

await nhom('7 · CÂU KHÁCH HAY HỎI TRÊN TRANG', async () => {
  await lamLai();
  await datCauHinh(true, null);
  const m = taoMay();
  await m.nhan(tinCua(KHACH, 'chào shop'));
  const hoi = async (cau, mau, them = () => true) => {
    const r = await m.nhan(tinCua(KHACH, cau));
    ok(`"${cau}" → ${mau}`, mau.test(r.chu) && them(r), r.chu);
    await db.query('update mess_phien set tam_dung_den = null');
  };
  await hoi('menu', /em gửi menu Beeftown/, r => r.tin.length === 3);
  await hoi('Cho mình xem thực đơn với ạ', /em gửi menu Beeftown/);
  await hoi('Quán ở đâu vậy em', /63 Hồ Tùng Mậu[\s\S]*tầng 3[\s\S]*GS25[\s\S]*11:00 đến 14:00/);
  await hoi('mấy giờ đóng cửa', /23:00/);
  await hoi('gửi xe ở đâu ạ', /miễn phí ngay trước nhà hàng/);
  await hoi('có buffet không', /không có buffet/);
  await hoi('giá bao nhiêu 1 người', /300\.000 đến 500\.000 đ\/người ạ, chưa gồm VAT/);
  await hoi('thịt bò xuất xứ ở đâu', /nhờ nhân viên trả lời/);
  await hoi('có ship không', /giao tận nơi trong nội thành TP\.HCM[\s\S]*đã gồm phí giao, chưa gồm VAT[\s\S]*gọi hẹn giờ giao/, r => r.tin[0].message.attachment.payload.buttons[0].url === 'https://beeftown.vn/mua-thit-ve');
  await hoi('đặt bàn 12 người tối mai', /nhóm từ 9 người/);
  await hoi('Do you have an English menu?', /in English/, r => /\/en\/menu$/.test(r.tin[0].message.attachment.payload.buttons[0].url));
  await hoi('giá có đắt không em', /300\.000 đến 500\.000 đ\/người/);
  await hoi('cho xem mấy món nướng trong menu đi', /em gửi menu Beeftown/);
  await hoi('gia đình mình có con nhỏ', /Gặp nhân viên/);
  await hoi('mình muốn đặt', /đặt bàn ngày nào/);
  await hoi('thôi', /./);
  await hoi('đặt 4 người tối nay', /đặt bàn ngày nào/);
  await hoi('thôi', /./);
  await hoi('đặt 1 bàn tối mai', /đặt bàn ngày nào/);
  await hoi('thôi', /./);
  await hoi('tối nay giá có đắt không', /300\.000 đến 500\.000 đ\/người/);
  await hoi('đặt bàn 6 người lớn 4 trẻ em', /nhóm từ 9 người/);
  await hoi('thôi', /./);
  await hoi('quán còn mở không', /23:00/);
  await hoi('có ghế em bé không', /Gặp nhân viên/);
  await hoi('cảm ơn em nha', /em cảm ơn anh\/chị/);
  await hoi('tư vấn giúp mình', /nhân viên Beeftown sẽ trả lời/);
});

await nhom('8 · HỎNG GIỮA CHỪNG', async () => {
  await lamLai();
  await datCauHinh(true, null);
  const m = taoMay();
  await m.nhan(tinCua(KHACH, 'hi'));
  const h = taoMay({ hongDb: () => true });
  let r = await h.nhan(tinCua(KHACH, 'menu'));
  ok('Database đứt khi bot đang bật → một câu "đang gặp trục trặc"', r.res.status === 200 && r.tin.length === 1 && /trục trặc/.test(r.chu), r.chu);
  ok('…tin kế tiếp không lặp câu đó', (await h.nhan(tinCua(KHACH, 'alo'))).tin.length === 0);
  quenTrangThaiBot();
  ok('Chưa biết bot bật hay tắt mà database đứt → im', (await h.nhan(tinCua(LA, 'menu'))).tin.length === 0);

  await db.query(`update mess_phien set buoc = 'dat_xac_nhan', du_lieu = $1`, [JSON.stringify({ ngay: '2099-01-01', gio: '19:00', so_khach: 2, ho_ten: 'Hoa', sdt: '0933222111' })]);
  const dut = taoMay({ hongDb: ten => ten === 'tao_dat_ban' });
  r = await dut.nhan(nutCua(KHACH, M.PAYLOAD.xacNhan));
  ok('tao_dat_ban đứt giữa chừng → "KHÔNG CHẮC", không nói đã nhận', /KHÔNG CHẮC/.test(r.chu) && !/đã nhận yêu cầu/.test(r.chu), r.chu);

  const kho = taoMay({ storage: () => Response.json([]) });
  r = await kho.nhan(tinCua(KHACH, 'menu'));
  ok('Kho ảnh trống → vẫn có đường dẫn thực đơn, không ảnh', r.tin.length === 2 && /thuc-don/.test(JSON.stringify(r.tin[0])), r.chu);
  const tuChoi = taoMay({ meta: () => Response.json({ error: { message: 'No permission', code: 200 } }, { status: 403 }) });
  r = await tuChoi.nhan(tinCua(KHACH, 'địa chỉ'));
  ok('Meta từ chối → 200, thử đúng một lần, đếm lỗi', r.res.status === 200 && r.tin.length === 1
     && (await mot(`select dem from mess_thong_ke_ngay where loai = 'loi'`))?.dem >= 1);
  const loiCuoi = async () => (await mot('select loi_cuoi from mess_cau_hinh where id = 1')).loi_cuoi ?? '';
  ok('…câu lỗi của Meta nằm ở loi_cuoi (màn Bot Messenger và đèn sức khỏe đọc)', /Send API/.test(await loiCuoi()) && !(await loiCuoi()).includes(PAGE_TOKEN), await loiCuoi());
  await db.query(`update mess_phien set buoc = 'menu', du_lieu = '{}'`);
  await taoMay({ hongDb: ten => ten === 'mess_luu_phien' }).nhan(tinCua(KHACH, 'địa chỉ'));
  ok('Không lưu được phiên → câu lỗi cũng nằm ở loi_cuoi', /không lưu được phiên/.test(await loiCuoi()), await loiCuoi());
  await db.query(`update mess_phien set giu_den = null`);
  await taoMay({ hongDb: ten => ten === 'noi_dung_cong_khai' }).nhan(tinCua(KHACH, 'địa chỉ'));
  ok('Không đọc được thông tin quán → câu lỗi cũng nằm ở loi_cuoi', /không đọc được nội dung công khai/.test(await loiCuoi()), await loiCuoi());
});

await nhom('8b · TIN DÀI KHÔNG TREO HÀM; PHIÊN CŨ KHÔNG LÀM MẤT SỐ KHÁCH; TRẺ EM', async () => {
  const nc = { bayGio: Date.now(), loiChao: '', phutTamDung: 60, biKhoa: false, capNhat: null, web: 'https://beeftown.vn' };
  const dau = Date.now();
  M.buocTiep({ buoc: 'menu', duLieu: {} }, { loai: 'tin', chu: `menu${' nhé em của quán'.repeat(120)} x` }, nc);
  M.buocTiep({ buoc: 'menu', duLieu: {} }, { loai: 'tin', chu: `${'em ơi cho xem '.repeat(120)}x` }, nc);
  ok('Tin dài lặp chữ → xong trong 1 giây', Date.now() - dau < 1000, `${Date.now() - dau} ms`);
  const so = c => { const r = M.buocTiep({ buoc: 'menu', duLieu: {} }, { loai: 'tin', chu: c }, nc); return r.phien?.duLieu?.so_khach ?? 0; };
  const mau = [['đặt bàn 4 người', 4], ['đặt bàn 4 người lớn 2 trẻ em', 6], ['đặt bàn 4 người lớn và 2 bé', 6], ['đặt bàn 4 người lớn và mấy bé', 0],
    ['đặt bàn 4 người, 2 người ăn chay', 0], ['đặt bàn', 0], ['đặt 3 khách trưa mai', 3]];
  for (const [c, n] of mau) ok(`"${c}" → ${n || 'hỏi số khách'}`, so(c) === n, String(so(c)));
  for (const c of ['giá có đắt không', 'chỗ đậu xe đất rộng không', 'đắt quá', 'mai giá đắt hơn à']) {
    const r = M.buocTiep({ buoc: 'menu', duLieu: {} }, { loai: 'tin', chu: c }, nc);
    ok(`"${c}" → không coi là đặt bàn`, !/^dat_/.test(r.phien?.buoc ?? ''), r.phien?.buoc);
  }
  // Khách quay lại sau 2 ngày: phiên lưu lần trước đã cũ, số khách vừa nhắn phải còn khi có lịch trống.
  const cu = { ...nc, capNhat: new Date(Date.now() - 2 * 864e5).toISOString() };
  const b1 = M.buocTiep({ buoc: 'dat_ten', duLieu: { so_khach: 9 } }, { loai: 'tin', chu: 'đặt bàn 5 người' }, cu);
  const tt = { formMo: true };
  const b2 = M.buocTiep(b1.phien, { loai: 'ket_qua', kq: { goi: 'thong_tin', ok: true, muc: 'dat_ban', tt } }, cu);
  ok('Phiên cũ + việc vừa chạy xong → còn số khách vừa nhắn, không về menu', b1.goi?.goi === 'thong_tin' && b2.phien?.duLieu?.so_khach === 5 && b2.phien.buoc === 'dat_ngay', JSON.stringify(b2.phien));
});

await nhom('9 · CÂU CHỮ', async () => {
  const D = { ngay: '2026-12-30', gio: '19:00', so_khach: 2, ho_ten: 'A', sdt: '0912345678' };
  const THAM_SO = { xacNhan: [D], daNhan: ['K7M2QX', D], hoiHuy: ['K7M2QX', '2026-12-30', '19:00'] };
  const cau = Object.entries(M.CAU_BOT).map(([k, v]) => [k, typeof v === 'function' ? v(...(THAM_SO[k] ?? ['X'])) : v]);
  const cam = cau.filter(([, c]) => timChuoiCam(c).length || /thành công/i.test(c));
  ok(`${cau.length} câu của bot: không chữ cấm, không "thành công"`, cam.length === 0, cam.map(([k]) => k).join());
  const gach = cau.filter(([, c]) => /[–—]| - /.test(c));
  ok('Không gạch ngang trong câu', gach.length === 0, gach.map(([k]) => k).join());
  const ban = cau.filter(([k, c]) => !k.startsWith('thu') && /(^|[^\p{L}])(bạn|Bạn|Mình là)(?!\p{L})/u.test(c));
  ok('Xưng em, gọi anh/chị (không "bạn")', ban.length === 0, ban.map(([k]) => k).join());
  const web = ['CauHoi.astro', 'TrangDenBeeftown.astro'].map(f => readFileSync(join(GOC, 'web', 'src', 'components', f), 'utf8')).join('\n');
  ok('Khớp hỏi đáp trên website: khoảng giá, gửi xe miễn phí trước nhà hàng, bãi bên cạnh có tính phí, không buffet',
     web.includes('300.000 đến 500.000 đ/người') && M.CAU_BOT.giaNguoi.includes('300.000 đến 500.000 đ/người')
     && /miễn phí ngay trước nhà hàng/.test(web) && /miễn phí ngay trước nhà hàng/.test(M.CAU_BOT.guiXe)
     && /bãi bên cạnh có tính phí/.test(web) && /không phục vụ buffet/.test(web) && /không có buffet/.test(M.CAU_BOT.buffet));
  const doc = f => readFileSync(join(GOC, 'web', 'src', f), 'utf8');
  ok('Khớp trang Mua thịt về: giao tận nơi, giá gói đã gồm phí giao và chưa gồm VAT, trả trước, quán gọi hẹn giờ, khu vực giao',
     /Giá gói đã gồm phí giao, chưa gồm VAT/.test(doc('components/TrangMuaThitVe.astro')) && /đã gồm phí giao, chưa gồm VAT/.test(M.CAU_BOT.mangVe)
     && /Thịt bò Beeftown, giao tận nơi/.test(doc('components/TrangMuaThitVe.astro')) && /giao tận nơi/.test(M.CAU_BOT.mangVe)
     && /Quán gọi hẹn giờ giao/.test(doc('components/TrangMuaThitVe.astro')) && /quán gọi hẹn giờ giao/.test(M.CAU_BOT.mangVe)
     && /VUNG_GIAO: \{ vi: 'nội thành TP\.HCM'/.test(doc('lib/cho-trong.ts')) && /nội thành TP\.HCM/.test(M.CAU_BOT.mangVe)
     && /VAT: \{ vi: 'giá gói chưa gồm VAT'/.test(doc('lib/cho-trong.ts')));
  const lo = LOG.filter(l => [KHACH, KHANH, LA, PAGE_TOKEN, APP_SECRET, KHOA_DB, '0933222111', '0912345678'].some(b => l.includes(b)));
  ok(`${LOG.length} câu log: không PSID, SĐT, token, khóa`, LOG.length > 0 && lo.length === 0, lo.slice(0, 2).join(' | '));
});

process.exit(ketThuc('BOT MESSENGER TRONG EDGE FUNCTION'));
