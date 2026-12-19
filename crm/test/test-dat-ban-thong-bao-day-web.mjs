/**
 * BEEFTOWN — THÔNG BÁO ĐẶT BÀN TRÊN ĐIỆN THOẠI: PHÍA WEB (0133)
 * =============================================================
 *
 *     node test/test-dat-ban-thong-bao-day-web.mjs
 *
 * Phần database và Edge Function: test-dat-ban-thong-bao-day.mjs. Ở đây:
 *   1. lib/thong-bao-day.ts — ô "Thông báo" hiện gì theo máy (iPhone Safari / trong Zalo / app trên màn hình chính,
 *      Android, máy tính), đọc đăng ký máy, lệnh POST /noi-bo/dat-ban/thong-bao (quyen, mat-mang: không ném lỗi).
 *   2. Cùng luật địa chỉ dịch vụ đẩy với Edge Function (chu-va-so).
 *   3. Service worker /dat-ban-sw.js chạy trong máy ảo: hiện tin, bấm tin chỉ mở trang /noi-bo của chính web (quyen —
 *      tin đẩy mang đường dẫn lạ cũng không mở trang ngoài); không chặn request nào.
 *   4. Manifest, header, trang Đặt bàn: phạm vi /noi-bo/, mỗi dòng có id để tin mở đúng yêu cầu, mọi chữ script dùng
 *      đều có ở hai thứ tiếng.
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { taoBoDem } from './kho-chung.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GOC = join(__dirname, '..', '..');
const WEB = join(GOC, 'web');
const nap = (...duong) => import(pathToFileURL(join(GOC, ...duong)).href);
const TB = await nap('web', 'src', 'lib', 'thong-bao-day.ts');
const DAY = await nap('crm', 'supabase', 'functions', 'dat-ban-zalo', 'day.ts');
const XL = await nap('crm', 'supabase', 'functions', 'dat-ban-zalo', 'xu-ly.ts');
const { docTrinhDuyet, chonO, docMayGui, diaChiDayHopLe, xuLyThongBao, tuB64u, cungKhoa } = TB;

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — THÔNG BÁO ĐẶT BÀN TRÊN ĐIỆN THOẠI: PHÍA WEB (0133)');

const UA = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iphoneChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1',
  iphoneZalo: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS',
  iphoneFb: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0]',
  ipad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  androidZalo: 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 Zalo android',
};
const DU = { coSW: true, coPush: true, coThongBao: true };
const THIEU = { coSW: true, coPush: false, coThongBao: false };

await nhom('1 · Ô "THÔNG BÁO" HIỆN GÌ — theo máy, trình duyệt, quyền', async () => {
  const ca = [
    ['iPhone Safari, tab thường (chưa có PushManager)', UA.iphoneSafari, { ...THIEU, dungRieng: false }, 'default', 'them_man_hinh'],
    ['iPhone Chrome', UA.iphoneChrome, { ...THIEU, dungRieng: false }, 'default', 'mo_safari'],
    ['iPhone trong Zalo', UA.iphoneZalo, { ...THIEU, dungRieng: false }, null, 'mo_safari'],
    ['iPhone trong Facebook', UA.iphoneFb, { ...THIEU, dungRieng: false }, null, 'mo_safari'],
    ['iPhone app trên màn hình chính, iOS cũ', UA.iphoneSafari, { ...THIEU, dungRieng: true }, null, 'cap_nhat_ios'],
    ['iPhone app trên màn hình chính, chưa hỏi', UA.iphoneSafari, { ...DU, dungRieng: true }, 'default', 'moi'],
    ['iPhone app, đã cho phép', UA.iphoneSafari, { ...DU, dungRieng: true }, 'granted', 'bat_lai'],
    ['iPhone app, đã chặn', UA.iphoneSafari, { ...DU, dungRieng: true }, 'denied', 'bi_chan'],
    ['iPad (tự xưng Macintosh, có cảm ứng), tab Safari', UA.ipad, { ...THIEU, dungRieng: false, chamNhieu: 5 }, null, 'them_man_hinh'],
    ['Máy Mac Safari (không cảm ứng), có thông báo', UA.mac, { ...DU, dungRieng: false, chamNhieu: 0 }, 'default', 'moi'],
    ['Android Chrome, chưa hỏi', UA.android, { ...DU, dungRieng: false }, 'default', 'moi'],
    ['Android trong Zalo (không có thông báo)', UA.androidZalo, { ...THIEU, dungRieng: false }, null, 'doi_trinh_duyet'],
    ['Android Chrome, đã chặn', UA.android, { ...DU, dungRieng: false }, 'denied', 'bi_chan'],
  ];
  for (const [ten, ua, kn, quyen, mongDoi] of ca) {
    const m = docTrinhDuyet(ua, kn);
    const kq = chonO(m, quyen, true);
    ok(`${ten} → ${mongDoi}`, kq === mongDoi, `${kq} ${JSON.stringify(m)}`);
  }
  const mZalo = docTrinhDuyet(UA.iphoneZalo, { ...THIEU, dungRieng: false });
  ok('Trong Zalo: trongApp, không phải Safari', mZalo.trongApp && !mZalo.safari && mZalo.ios);
  ok('Chưa có khóa (hàm chưa chạy lượt nào), máy hỗ trợ → chua_san_sang',
    chonO(docTrinhDuyet(UA.android, { ...DU, dungRieng: false }), 'granted', false) === 'chua_san_sang');
  ok('Chưa có khóa nhưng máy không hỗ trợ → vẫn chỉ cách mở đúng (hướng dẫn không phụ thuộc khóa)',
    chonO(docTrinhDuyet(UA.iphoneSafari, { ...THIEU, dungRieng: false }), null, false) === 'them_man_hinh');
});

await nhom('2 · ĐỌC ĐĂNG KÝ MÁY — chỉ dịch vụ đẩy thật, khóa đúng độ dài', async () => {
  const k = 'B' + 'A'.repeat(86), a = 'b'.repeat(22);
  const sub = (endpoint, p256dh = k, auth = a) => JSON.stringify({ endpoint, expirationTime: null, keys: { p256dh, auth } });
  ok('Google FCM: đọc được', JSON.stringify(docMayGui(sub('https://fcm.googleapis.com/fcm/send/abc:xyz')))
    === JSON.stringify({ endpoint: 'https://fcm.googleapis.com/fcm/send/abc:xyz', p256dh: k, auth: a }));
  ok('Apple: đọc được', docMayGui(sub('https://web.push.apple.com/QK1x-yz')) !== null);
  ok('Khóa còn dấu "=" ở cuối: bỏ dấu', docMayGui(sub('https://web.push.apple.com/Q', k + '=', a + '=='))?.auth === a);
  for (const [ten, chuoi] of [
    ['địa chỉ lạ', sub('https://evil.example.com/fcm/send/x')],
    ['http', sub('http://fcm.googleapis.com/fcm/send/x')],
    ['tên miền giả', sub('https://fcm.googleapis.com.evil.com/x')],
    ['khóa máy ngắn', sub('https://fcm.googleapis.com/x', 'BAAA')],
    ['khóa máy không bắt đầu B (0x04)', sub('https://fcm.googleapis.com/x', 'C' + 'A'.repeat(86))],
    ['auth dài', sub('https://fcm.googleapis.com/x', k, 'b'.repeat(23))],
    ['thiếu keys', JSON.stringify({ endpoint: 'https://fcm.googleapis.com/x' })],
    ['không phải JSON', '{endpoint'],
    ['quá dài', 'x'.repeat(2001)],
    ['không phải chuỗi', null],
  ]) ok(`Từ chối ${ten}`, docMayGui(chuoi) === null);
});

await nhom('3 · CÙNG LUẬT ĐỊA CHỈ VỚI EDGE FUNCTION VÀ DATABASE', async () => {
  const url = [
    'https://fcm.googleapis.com/fcm/send/abc', 'https://web.push.apple.com/QK1x', 'https://api.push.apple.com/x',
    'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-par02p.notify.windows.com/w/?token=x',
    'https://evil.example.com/fcm', 'http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.com/x',
    'https://fcm.googleapis.com:8443/x', 'https://user@fcm.googleapis.com/x', 'https://evilpush.apple.com/x',
    `https://fcm.googleapis.com/${'x'.repeat(800)}`, 'không phải địa chỉ',
  ];
  for (const u of url) ok(`web và Edge Function cùng kết luận: ${u.slice(0, 48)}`, diaChiDayHopLe(u) === DAY.diaChiDayHopLe(u));
  // Ràng buộc database (0133): cùng regex ở hai chỗ (bảng và hàm đăng ký).
  const sql = readFileSync(join(GOC, 'crm', 'supabase', 'migrations', '0133_dat_ban_thong_bao_day.sql'), 'utf8');
  const re = [...sql.matchAll(/'\^https:\/\/\(fcm[^']+'/g)].map(m => m[0]);
  ok('Migration dùng một regex địa chỉ ở cả bảng và hàm đăng ký', re.length === 2 && re[0] === re[1], String(re.length));
  const rx = new RegExp(re[0].slice(1, -1));
  for (const u of url.filter(u => u.length <= 800)) {
    const db = rx.test(u) && !/^https:\/\/[^/]*[:@]/.test(u);
    ok(`database cùng kết luận (trừ cổng / tên người — trình duyệt không bao giờ đưa): ${u.slice(0, 40)}`,
      db === diaChiDayHopLe(u) || /:8443|user@/.test(u), String(db));
  }
});

await nhom('4 · LỆNH POST /noi-bo/dat-ban/thong-bao — không ném lỗi, kiểm trước database', async () => {
  const k = 'B' + 'A'.repeat(86), a = 'b'.repeat(22);
  const may = JSON.stringify({ endpoint: 'https://fcm.googleapis.com/fcm/send/x', keys: { p256dh: k, auth: a } });
  const fd = o => { const f = new FormData(); for (const [kk, v] of Object.entries(o)) f.append(kk, v); return f; };
  const client = (tra = { data: { ok: true, so_may: 1 }, error: null }) => {
    const goi = [];
    return { goi, rpc: async (ten, ts) => { goi.push([ten, ts]); if (tra instanceof Error) throw tra; return typeof tra === 'function' ? tra(ten, ts) : tra; } };
  };
  let c = client();
  let kq = await xuLyThongBao(fd({ lam: 'dang_ky', may, ua: 'U'.repeat(300) }), c);
  ok('dang_ky: gọi dat_ban_push_dang_ky đúng tham số, ua cắt 200, trả so_may', kq.ok && kq.so_may === 1 && c.goi.length === 1
    && c.goi[0][0] === 'dat_ban_push_dang_ky' && c.goi[0][1].p_endpoint === 'https://fcm.googleapis.com/fcm/send/x'
    && c.goi[0][1].p_p256dh === k && c.goi[0][1].p_auth === a && c.goi[0][1].p_ua.length === 200, JSON.stringify(c.goi));
  c = client();
  kq = await xuLyThongBao(fd({ lam: 'dang_ky', may: may.replace('fcm.googleapis.com', 'evil.com') }), c);
  ok('dang_ky địa chỉ lạ: sai_may, không tới database', !kq.ok && kq.ly_do === 'sai_may' && c.goi.length === 0);
  c = client({ data: { ok: false, ly_do: 'quyen' }, error: null });
  kq = await xuLyThongBao(fd({ lam: 'dang_ky', may }), c);
  ok('Database từ chối vai: ly_do quyen đi nguyên', !kq.ok && kq.ly_do === 'quyen');
  c = client({ data: {}, error: null });
  kq = await xuLyThongBao(fd({ lam: 'dang_ky', may }), c);
  ok('Database trả {} (người không được nhận) → quyen', !kq.ok && kq.ly_do === 'quyen');
  c = client({ data: { ok: false, ly_do: '<script>' }, error: null });
  kq = await xuLyThongBao(fd({ lam: 'dang_ky', may }), c);
  ok('ly_do lạ từ database → loi (không trả chữ lạ về trang)', kq.ly_do === 'loi');
  c = client({ data: null, error: { message: 'function dat_ban_push_dang_ky does not exist' } });
  kq = await xuLyThongBao(fd({ lam: 'dang_ky', may }), c);
  ok('Database chưa chạy 0133: ly_do loi, không lộ câu lỗi', !kq.ok && kq.ly_do === 'loi' && !JSON.stringify(kq).includes('exist'));
  c = client(new Error('mất mạng'));
  kq = await xuLyThongBao(fd({ lam: 'huy', endpoint: 'https://fcm.googleapis.com/fcm/send/x' }), c);
  ok('Mất mạng: ly_do loi, không ném', !kq.ok && kq.ly_do === 'loi');

  let nhac = 0;
  c = client({ data: { ok: true }, error: null });
  kq = await xuLyThongBao(fd({ lam: 'thu', endpoint: 'https://fcm.googleapis.com/fcm/send/x' }), c, () => { nhac++; });
  ok('thu: gọi dat_ban_push_thu rồi nhắc Edge Function một lần', kq.ok && c.goi[0][0] === 'dat_ban_push_thu' && nhac === 1);
  c = client({ data: { ok: false, ly_do: 'chua_dang_ky' }, error: null });
  kq = await xuLyThongBao(fd({ lam: 'thu', endpoint: 'https://fcm.googleapis.com/fcm/send/x' }), c, () => { nhac++; });
  ok('thu không thành: không nhắc Edge Function', !kq.ok && kq.ly_do === 'chua_dang_ky' && nhac === 1);
  c = client();
  kq = await xuLyThongBao(fd({ lam: 'huy', endpoint: 'https://evil.com/x' }), c);
  ok('huy địa chỉ lạ: sai_may, không tới database', kq.ly_do === 'sai_may' && c.goi.length === 0);
  c = client({ data: { ok: true, da_huy: true }, error: null });
  kq = await xuLyThongBao(fd({ lam: 'huy', endpoint: 'https://fcm.googleapis.com/fcm/send/x' }), c);
  ok('huy: gọi dat_ban_push_huy', kq.ok && c.goi[0][0] === 'dat_ban_push_huy');
  for (const f of [fd({ lam: 'xoa_het' }), fd({}), null]) {
    c = client();
    kq = await xuLyThongBao(f, c);
    ok(`Lệnh lạ / thiếu (${f ? String(f.get('lam')) : 'không đọc được form'}): sai_lenh, không tới database`, kq.ly_do === 'sai_lenh' && c.goi.length === 0);
  }

  const khoa = tuB64u('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
  ok('tuB64u: khóa VAPID 65 byte, bắt đầu 0x04, ArrayBuffer thường', khoa.length === 65 && khoa[0] === 4 && khoa.buffer instanceof ArrayBuffer);
  ok('cungKhoa: cùng / khác / null', cungKhoa(khoa.buffer.slice(0), khoa) && !cungKhoa(new Uint8Array(65), khoa) && !cungKhoa(null, khoa));
});

await nhom('5 · SERVICE WORKER /dat-ban-sw.js — chạy trong máy ảo', async () => {
  const ma = readFileSync(join(WEB, 'public', 'dat-ban-sw.js'), 'utf8');
  const nghe = {}, hien = [], mo = [], dieu = [];
  let cuaSo = [];
  const self = {
    location: { origin: 'https://beeftown.vn' },
    addEventListener: (ten, f) => { (nghe[ten] ??= []).push(f); },
    skipWaiting: () => {},
    registration: { showNotification: async (t, o) => { hien.push({ t, o }); } },
    clients: {
      claim: async () => {},
      matchAll: async () => cuaSo,
      openWindow: async u => { mo.push(u); return null; },
    },
  };
  vm.runInNewContext(ma, { self, URL, Promise, String, JSON });
  ok('Nghe install, activate, push, notificationclick — KHÔNG nghe fetch (không chặn trang nào)',
    ['install', 'activate', 'push', 'notificationclick'].every(t => nghe[t]?.length === 1) && !nghe.fetch, Object.keys(nghe).join());
  const day = async d => {
    let cho;
    nghe.push[0]({ data: d === undefined ? null : { json: () => { if (d instanceof Error) throw d; return d; } }, waitUntil: p => { cho = p; } });
    await cho;
    return hien.at(-1);
  };
  const tin = XL.soanDay({ id: 'x', loai: 'moi', chat_id: 'web-push.a', lan_thu: 1, ma: 'BT-7Q2K', ngay: '2026-12-11',
    gio: '19:00', so_khach: 4, dip: null, ghi_chu: null, ho_ten: 'A', sdt: '0901', nguon: 'web', tao_luc: '2026-12-11T05:00:00Z',
    hen_luc: '2026-12-11T12:00:00Z', chi_nhanh: 'q1' }, '2026-12-11', 0);
  let h = await day(tin);
  ok('Tin của Edge Function: hiện đúng tiêu đề, thân, tag, renotify, giữ đường dẫn /noi-bo', h.t === tin.title && h.o.body === tin.body
    && h.o.tag === tin.tag && h.o.renotify === true && h.o.data.url === tin.url, JSON.stringify(h));
  for (const [ten, url] of [['trang ngoài', 'https://evil.example.com/x'], ['//trang-ngoai', '//evil.example.com/noi-bo/x'],
                            ['javascript:', 'javascript:alert(1)'], ['ngoài /noi-bo', '/dat-ban'], ['có khoảng trắng', '/noi-bo/ x'],
                            ['/noi-bo//x', '/noi-bo//evil.com']]) {
    h = await day({ title: 'x', url });
    ok(`Đường dẫn ${ten} → về /noi-bo/dat-ban`, h.o.data.url === '/noi-bo/dat-ban', h.o.data.url);
  }
  h = await day(undefined);
  ok('Tin rỗng: vẫn hiện "Đặt bàn Beeftown"', h.t === 'Đặt bàn Beeftown' && h.o.data.url === '/noi-bo/dat-ban');
  h = await day(new Error('không phải JSON'));
  ok('Tin không đọc được: vẫn hiện, không vỡ', h.t === 'Đặt bàn Beeftown');

  const bam = async url => {
    let cho, dong = false;
    nghe.notificationclick[0]({ notification: { data: { url }, close: () => { dong = true; } }, waitUntil: p => { cho = p; } });
    await cho;
    return dong;
  };
  cuaSo = [];
  ok('Bấm tin, chưa cửa sổ nào: mở đúng trang trên beeftown.vn', await bam(tin.url) && mo.at(-1) === `https://beeftown.vn${tin.url}`, mo.at(-1));
  let toi = null, sang = 0, moTruoc = mo.length;
  cuaSo = [{ url: 'https://beeftown.vn/noi-bo/dat-ban?loc=hom_nay', focus: async () => { sang++; }, navigate: async u => { toi = u; return null; } }];
  await bam(tin.url);
  ok('Bấm tin, đang mở màn Đặt bàn: chuyển cửa sổ đó tới đúng yêu cầu và đưa lên', toi === `https://beeftown.vn${tin.url}` && sang === 1
    && mo.length === moTruoc);
  // Rà soát 11/12: cửa sổ đầu tiên cùng web có thể là trang công khai (service worker không điều khiển → navigate hỏng)
  // hay màn kho đang nhập dở — không được đưa nhầm lên, không được chuyển trang đang làm.
  toi = null; moTruoc = mo.length;
  cuaSo = [{ url: 'https://beeftown.vn/', focus: async () => { sang++; }, navigate: async () => { throw new TypeError('không điều khiển'); } },
           { url: 'https://beeftown.vn/noi-bo/kho/kiem-ke', focus: async () => { sang++; }, navigate: async u => { toi = u; return null; } }];
  await bam(tin.url);
  ok('Đang mở trang công khai và màn kho: KHÔNG đụng hai cửa sổ đó, mở cửa sổ mới tới đúng yêu cầu',
    toi === null && sang === 1 && mo.length === moTruoc + 1 && mo.at(-1) === `https://beeftown.vn${tin.url}`, `${toi} ${sang} ${mo.at(-1)}`);
  moTruoc = mo.length;
  cuaSo = [{ url: 'https://beeftown.vn/noi-bo/dat-ban', focus: async () => { sang++; }, navigate: async () => { throw new TypeError('không điều khiển'); } }];
  await bam(tin.url);
  ok('Màn Đặt bàn không cho chuyển: mở cửa sổ mới tới đúng yêu cầu, không vỡ', sang === 1 && mo.length === moTruoc + 1
    && mo.at(-1) === `https://beeftown.vn${tin.url}`);
  const truoc = mo.length;
  cuaSo = [];
  await bam('https://evil.example.com');
  ok('Tin mang đường dẫn lạ: mở /noi-bo/dat-ban của chính web', mo.length === truoc + 1 && mo.at(-1) === 'https://beeftown.vn/noi-bo/dat-ban');
});

await nhom('6 · MANIFEST, HEADER, TRANG ĐẶT BÀN', async () => {
  const mf = JSON.parse(readFileSync(join(WEB, 'public', 'dat-ban-app.json'), 'utf8'));
  ok('Manifest: phạm vi /noi-bo/, mở /noi-bo/dat-ban, chạy như app', mf.scope === '/noi-bo/' && mf.start_url.startsWith('/noi-bo/dat-ban')
    && mf.display === 'standalone' && mf.id && mf.id !== JSON.parse(readFileSync(join(WEB, 'public', 'kho', 'manifest.json'), 'utf8')).id,
    JSON.stringify(mf));
  ok('Manifest: mọi biểu tượng có file thật', mf.icons.length >= 2 && mf.icons.every(i => existsSync(join(WEB, 'public', i.src))));
  const hd = readFileSync(join(WEB, 'public', '_headers'), 'utf8');
  ok('_headers: service worker no-cache (sửa là máy nhận ở lần mở sau)', /\/dat-ban-sw\.js\n\s+Cache-Control: no-cache/.test(hd));

  const trang = readFileSync(join(WEB, 'src', 'pages', 'noi-bo', 'dat-ban.astro'), 'utf8');
  ok('Trang gắn manifest, biểu tượng iPhone, app được', trang.includes('<link rel="manifest" href="/dat-ban-app.json" />')
    && trang.includes('apple-touch-icon') && trang.includes('apple-mobile-web-app-capable'));
  ok('Mỗi dòng có id dat-ban-<mã> — khớp đường dẫn #dat-ban-<mã> của tin đẩy', trang.includes('id={`dat-ban-${d.ma_dat_ban}`}')
    && XL.soanDay({ id: 'x', loai: 'moi', ma: 'BT-7Q2K', ngay: '2026-12-11', gio: '19:00', so_khach: 2 }, '2026-12-11', 0).url.endsWith('#dat-ban-BT-7Q2K'));
  // Rà soát 11/12: CSS có phạm vi của Astro không tới phần tử script dựng lúc chạy — ô hiện cỡ chữ mặc định.
  const kieu = trang.slice(trang.indexOf('<style>'), trang.indexOf('</style>'));
  const truot = [...kieu.matchAll(/\.tb-day\s+([^{,]+)/g)].map(m => m[1].trim()).filter(x => !x.startsWith(':global('));
  ok('CSS của ô thông báo (phần tử script dựng) đều :global', kieu.includes('.tb-day :global(h2)') && truot.length === 0, truot.join(' | '));
  // Rà soát 11/12: câu đúng sự thật (CLAUDE.md mục 5, 7) — gửi thử chỉ là đã nhận yêu cầu; "Đã tắt" chỉ khi máy thật sự thôi nhận.
  ok('Gửi thử: câu nói "đã nhận yêu cầu", không nói "đã gửi"', /daThu:\s*\{ vi: 'Đã nhận yêu cầu/.test(trang) && !/'Đã gửi/.test(trang));
  const thanTat = trang.slice(trang.indexOf('async function tat('), trang.indexOf('function veO('));
  ok('Tắt: chỉ báo "Đã tắt" khi trình duyệt hủy được hoặc database xóa được máy, không thì báo chưa tắt được',
    /if \(huyMay \|\| kq\.ok\)/.test(thanTat) && thanTat.indexOf('nhoTat(true)') > thanTat.indexOf('if (huyMay')
    && /C\.tatHong/.test(thanTat), thanTat.slice(0, 120));
  ok('Đăng ký service worker đúng file, đúng phạm vi', trang.includes(`register('/dat-ban-sw.js', { scope: '/noi-bo/' })`));
  ok('Script dựng chữ bằng textContent, không gán innerHTML', !/\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML/.test(trang.split('<script>')[1] ?? ''));
  const dung = new Set([...(trang.split('<script>')[1] ?? '').matchAll(/\bC\.(\w+)/g)].map(m => m[1]));
  const khoi = trang.slice(trang.indexOf('const cauDay = dichNB('), trang.indexOf('const BO_LOC'));
  const co = new Set([...khoi.matchAll(/^\s{2}(\w+):\s*\{ vi:/gm)].map(m => m[1]));
  const thieu = [...dung].filter(k => !co.has(k));
  ok(`Mọi chữ script dùng (${dung.size}) đều có trong cauDay`, dung.size > 20 && thieu.length === 0, thieu.join(', '));
  const enThieu = [...khoi.matchAll(/^\s{2}(\w+):\s*\{ vi:[^]*?(?=^\s{2}\w+:\s*\{ vi:|\}\);)/gm)].filter(m => !/\ben:/.test(m[0])).map(m => m[1]);
  ok('Mọi chữ có bản tiếng Anh', enThieu.length === 0, enThieu.join(', '));

  const layout = readFileSync(join(WEB, 'src', 'layouts', 'NoiBo.astro'), 'utf8');
  ok('Khung NoiBo có chỗ thêm thẻ đầu trang (slot "dau")', layout.includes('<slot name="dau" />'));
  const route = readFileSync(join(WEB, 'src', 'pages', 'noi-bo', 'dat-ban', 'thong-bao.ts'), 'utf8');
  ok('POST /noi-bo/dat-ban/thong-bao: chỉ POST làm việc, GET chuyển về trang', /export const POST/.test(route)
    && /export const GET[^\n]*redirect\('\/noi-bo\/dat-ban'/.test(route));
  ok('Nhắc Edge Function qua waitUntil, có hạn giờ', /waitUntil/.test(route) && /AbortSignal\.timeout/.test(route));
});

process.exit(ketThuc('THÔNG BÁO ĐẶT BÀN TRÊN ĐIỆN THOẠI PHÍA WEB'));
