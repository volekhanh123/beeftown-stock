/**
 * messenger-gui-menu — PHẦN XỬ LÝ (Node chạy được trong kiểm thử: không Deno, không thư viện)
 * ==========================================================================================
 *
 * Khánh 15/12/2026: nhân viên trả lời khách trong hộp thư Trang Facebook (Meta Business Suite, máy tính và điện thoại)
 * bằng câu trả lời mẫu "menu" — câu mở đầu CAU_MO_DAU_MENU, đường dẫn beeftown.vn/thuc-don và MỘT ảnh (trang thịt bò).
 * Facebook chỉ cho một ảnh mỗi câu mẫu, và ứng dụng điện thoại gửi câu mẫu ngay khi chạm — không gắn thêm được 8 trang
 * menu còn lại. Hàm này gửi nốt các trang đó, trong MỘT lần gọi Send API, ngay sau tin của nhân viên.
 *
 * PHẦN GỬI MENU chỉ phản ứng với TIN CỦA CHÍNH TRANG (sự kiện message_echoes, message.is_echo = true) có chữ bắt đầu
 * bằng CAU_MO_DAU_MENU. Tin của khách, ảnh (kể cả ảnh chính hàm này vừa gửi — echo của nó không có chữ), tin khác của
 * nhân viên: phần này bỏ qua. Từ 0138, tin của khách đi tới BOT ở bot.ts — mặc định tắt, chỉ người chạy thử được trả lời.
 *
 * Một lần Meta gọi (xuLyYeuCau):
 *   GET  xác minh webhook: hub.mode = subscribe, hub.verify_token = MESSENGER_VERIFY_TOKEN → trả hub.challenge; sai → 403.
 *   POST kiểm X-Hub-Signature-256 trên body THÔ bằng MESSENGER_APP_SECRET (so sánh thời gian hằng) TRƯỚC khi đọc JSON —
 *        thiếu / sai → 403. Trả 200 ngay; việc gửi chạy nền (EdgeRuntime.waitUntil — index.ts đưa vào; không có thì làm
 *        xong rồi mới trả). Mỗi tin menu:
 *          1 · messenger_menu_xin_gui (0134): giữ chỗ theo mid — Meta giao lặp, hai lần giao song song: chỉ một lần gửi.
 *              Database hỏng → KHÔNG gửi (không chặn được gửi trùng), ghi log.
 *          2 · liệt kê thư mục menu-messenger/ của kho công khai (Storage API, khóa service_role): .jpg / .jpeg / .png,
 *              xếp theo tên (tên = thứ tự trang), tối đa 30. Trống → ghi lỗi, không gửi gì.
 *          3 · Send API, một lần, mọi ảnh trong message.attachments. KHÔNG BAO GIỜ gửi lại.
 *          4 · messenger_menu_ghi_ket_qua: da_gui (Meta trả message_id) · loi (Meta / kho ảnh từ chối — khách chưa
 *              nhận) · khong_ro (hết giờ chờ, mất mạng, Meta không trả message_id — có thể khách đã nhận) · qua_24h (Meta
 *              từ chối vì tin gần nhất của khách đã quá 24 giờ: RESPONSE chỉ dùng được trong 24 giờ). Câu đã sạch token.
 *   Thiếu bí mật nào → 503 "chua_cai", không làm gì khác.
 *
 * Giả định về Meta (đọc ngày 15/12/2026 ở developers.facebook.com/docs — graph-api/changelog, messenger-platform/
 * send-messages, reference/webhook-events/message-echoes, conversation-routing):
 *   · Graph API mới nhất v27.0 (04/11/2026). Send API: POST https://graph.facebook.com/v27.0/me/messages?access_token=…
 *     với recipient.id = PSID, messaging_type RESPONSE, message.attachments = mảng { type: 'image', payload: { url,
 *     is_reusable } }, tối đa 30 ảnh một lần. Trả { recipient_id, message_id }; lỗi trả { error: { message, code,
 *     error_subcode } }. messaging_type RESPONSE chỉ trong 24 giờ từ tin gần nhất của khách; quá thì mã 10 / 2018278
 *     ("outside of allowed window") — hộp thư Trang cho nhân viên trả lời tới 7 ngày (nhãn HUMAN_AGENT, quyền riêng phải
 *     xin duyệt), hàm này không dùng nhãn đó.
 *   · Echo: entry[].messaging[] (hay entry[].standby[] khi App khác — vd. hộp thư Meta Business Suite — đang giữ cuộc trò
 *     chuyện) với sender.id = Trang, recipient.id = PSID khách, message.is_echo, mid, text, app_id (tin gửi từ hộp thư
 *     Trang mang app_id của hộp thư).
 *   · Trước khi App được duyệt (App Review, pages_messaging), Send API chỉ gửi được tới người có vai trò trong App. Trang
 *     bật Định tuyến cuộc trò chuyện mà App này không được trả lời khi hộp thư đang giữ cuộc trò chuyện → Meta từ chối.
 *     Cả hai chỉ thấy được khi thử thật: lỗi ghi vào bảng, đèn "Gửi menu qua Messenger" báo.
 *
 * Không bao giờ ném lỗi. Không log chữ của tin, PSID, mid, token: mọi câu log đi qua lamSach.
 */

// =============================================================================
// HẰNG SỐ — mọi chi tiết API của Meta và Storage ở đây
// =============================================================================
/**
 * CÂU MỞ ĐẦU của câu trả lời mẫu "menu" trong hộp thư Trang (Meta Business Suite → Hộp thư → Câu trả lời đã lưu).
 *
 * GỬI NHÂN VIÊN VÀ CHỦ QUÁN: sửa câu trả lời mẫu thì GIỮ NGUYÊN câu này ở ĐẦU tin (chữ hoa / thường, dấu cách thừa,
 * xuống dòng không sao; dấu tiếng Việt phải đủ). Bỏ hay đổi câu này thì khách không nhận thêm các trang menu nữa. Muốn
 * đổi câu: sửa hằng này, chạy kiểm thử, deploy lại hàm messenger-gui-menu — cùng lúc với câu mẫu.
 */
export const CAU_MO_DAU_MENU = 'Em xin phép gửi Menu quán em ạ';

/** Phiên bản Graph API (mới nhất ngày 15/12/2026). Đổi = sửa một dòng, chạy lại kiểm thử. */
export const PHIEN_BAN_GRAPH = 'v27.0';
export const URL_GUI_TIN = `https://graph.facebook.com/${PHIEN_BAN_GRAPH}/me/messages`;
/** Send API nhận tối đa chừng này ảnh trong một tin. */
export const ANH_TOI_DA = 30;
/** Kho Storage công khai (0014) và thư mục ảnh menu trong đó. */
export const KHO_ANH = 'beeftown-cong-khai';
export const THU_MUC_ANH = 'menu-messenger';
const DUOI_ANH = /\.(jpe?g|png)$/i;
/** Body webhook tối đa (byte) — quá thì 413. Như /hook/messenger của web. */
export const BODY_TOI_DA = 256 * 1024;
/** Số tin menu tối đa xử lý trong một lần Meta gọi. */
export const TIN_TOI_DA = 20;
/** MESSENGER_VERIFY_TOKEN ngắn hơn chừng này (ký tự) coi như chưa cài — như META_VERIFY_TOKEN của web. */
export const VERIFY_TOKEN_TOI_THIEU = 32;
/** Meta tải 8 ảnh từ Storage trước khi trả lời: chờ rộng tay. Hết giờ = 'khong_ro' (có thể khách vẫn nhận). */
export const HET_GIO_META_MS = 30_000;
export const HET_GIO_SUPABASE_MS = 8_000;

/** Tên bí mật (Supabase → Edge Functions → Secrets). Ba cái đầu Khánh tự đặt; hai cái sau Supabase tự cấp. */
export const TEN_BI_MAT = {
  appSecret: 'MESSENGER_APP_SECRET',
  pageToken: 'MESSENGER_PAGE_TOKEN',
  verifyToken: 'MESSENGER_VERIFY_TOKEN',
  urlDb: 'SUPABASE_URL',
  khoaDb: 'SUPABASE_SERVICE_ROLE_KEY',
} as const;

// =============================================================================
// KIỂU
// =============================================================================
export interface PhuThuoc {
  appSecret: string;
  pageToken: string;
  verifyToken: string;
  /** SUPABASE_URL — gốc cho database (PostgREST), Storage và địa chỉ công khai của ảnh. */
  urlDb: string;
  /** Khóa service_role (bản JWT cũ hay khóa bí mật mới sb_secret_…). */
  khoaDb: string;
  /** Khóa anon / publishable: bot đặt bàn, tra cứu như website (bot.ts). Thiếu → chỉ bot không chạy, phần gửi menu vẫn chạy. */
  khoaAnon?: string;
  /** Bot trả lời khách (xuLyTinBot của bot.ts, index.ts đưa vào). Không có → chỉ gửi menu như trước 0138. */
  bot?: ((json: unknown, pt: PhuThuoc, ghi: (c: string) => void) => Promise<void>) | null;
  /** fetch cho Meta, database, Storage (kiểm thử thay bằng fetch giả). Mặc định fetch toàn cục. */
  fetch?: typeof fetch;
  /** EdgeRuntime.waitUntil: trả 200 cho Meta ngay, gửi ảnh sau. Không có → gửi xong rồi mới trả. */
  chayNen?: ((p: Promise<unknown>) => void) | null;
  ghiLog?: (cau: string) => void;
  /** Chờ một khoảng (bot.ts, chờ lượt trước của cùng khách). Kiểm thử thay bằng hàm không chờ thật. */
  cho?: (ms: number) => Promise<void>;
}

/** Một tin "menu" của nhân viên. psid = khách nhận; mid = mã tin của nhân viên (khóa chặn gửi hai lần). */
export interface TinMenu { mid: string; psid: string }

/** Kết quả ghi vào bảng (0134): đầu file, bước 4. */
export type KetQuaGui = 'da_gui' | 'loi' | 'khong_ro' | 'qua_24h';
/** Kết quả một tin: KetQuaGui (đã ghi vào bảng) · trung (Meta giao lặp) · khong_giu_cho (database hỏng — không gửi). */
export type KetQuaMot = KetQuaGui | 'trung' | 'khong_giu_cho';

type KetQuaRpc = { data: unknown; error: { message: string } | null };

const laDoiTuong = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const enc = new TextEncoder();

// =============================================================================
// CHỮ
// =============================================================================
/** NFC, gộp mọi khoảng trắng (cả xuống dòng, dấu cách không ngắt) thành một dấu cách, bỏ hai đầu, chữ thường. */
export function chuanHoaChu(s: unknown): string {
  return String(s ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim().toLowerCase().normalize('NFC');
}

const MO_DAU = chuanHoaChu(CAU_MO_DAU_MENU);

/** Chữ của tin có bắt đầu bằng câu mở đầu của câu trả lời mẫu "menu" không. */
export function laTinMenu(chu: unknown): boolean {
  return typeof chu === 'string' && chuanHoaChu(chu).startsWith(MO_DAU);
}

/**
 * Xóa khỏi câu log / câu lỗi: các bí mật truyền vào (cả dạng encodeURIComponent), "access_token=…", token dạng EAA…,
 * chuỗi 64 hex (PSID đã băm), dãy số dài ≥ 9 chữ số (PSID, số điện thoại). Cắt 500 ký tự.
 */
export function lamSach(cau: unknown, ...biMat: Array<string | null | undefined>): string {
  let s = String(cau ?? '');
  for (const b of biMat) {
    if (!b || b.length < 4) continue;
    for (const t of new Set([b, encodeURIComponent(b)])) s = s.split(t).join('***');
  }
  s = s.replace(/(access_token|appsecret_proof|verify_token|apikey)(["']?\s*[=:]\s*["']?)[^&\s"',;}]+/gi, '$1$2***');
  s = s.replace(/\bEAA[A-Za-z0-9]{10,}/g, '***');
  s = s.replace(/\b[0-9a-f]{64}\b/gi, '***');
  s = s.replace(/\+?\d[\d .\-]{7,}\d/g, m => (m.replace(/\D/g, '').length >= 9 ? '***' : m));
  return s.slice(0, 500);
}

// =============================================================================
// CHỮ KÝ, XÁC MINH, BĂM
// =============================================================================
function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(khoa: string, du: Uint8Array | string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(khoa), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const byte = typeof du === 'string' ? enc.encode(du) : du;
  return hex(await crypto.subtle.sign('HMAC', k, byte as BufferSource));
}

/** So sánh hai chuỗi trong thời gian không phụ thuộc chỗ khác nhau đầu tiên. */
export function bangNhauHang(a: string, b: string): boolean {
  const x = enc.encode(String(a ?? ''));
  const y = enc.encode(String(b ?? ''));
  const n = Math.max(x.length, y.length);
  let khac = x.length ^ y.length;
  for (let i = 0; i < n; i++) khac |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return khac === 0;
}

/** X-Hub-Signature-256 = "sha256=" + hex(HMAC-SHA256(body THÔ, app secret)). Thiếu / sai dạng / sai → false. */
export async function kiemChuKy(bodyTho: Uint8Array | string, header: string | null | undefined, appSecret: string): Promise<boolean> {
  if (!header || !appSecret) return false;
  const h = header.trim();
  if (!h.toLowerCase().startsWith('sha256=')) return false;
  const nhan = h.slice(7).toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(nhan)) return false;
  return bangNhauHang(nhan, await hmacHex(appSecret, bodyTho));
}

/** GET xác minh webhook: đúng → hub.challenge; sai → null. */
export function xacMinhWebhook(url: URL, verifyToken: string): string | null {
  const q = url.searchParams;
  const challenge = q.get('hub.challenge') ?? '';
  if (q.get('hub.mode') !== 'subscribe' || !verifyToken) return null;
  if (!bangNhauHang(q.get('hub.verify_token') ?? '', verifyToken)) return null;
  if (!challenge || challenge.length > 256) return null;
  return challenge;
}

/**
 * PSID → HMAC-SHA256(PSID, MESSENGER_APP_SECRET), 64 hex thường. Database chỉ thấy chuỗi này (trang Quyền riêng tư:
 * "mã nhận diện đã được mã hóa một chiều"). Đổi app secret thì chuỗi đổi — không sao: chặn gửi trùng đi theo mid.
 */
export function bamPsid(psid: string, khoa: string): Promise<string> {
  return hmacHex(khoa, String(psid));
}

// =============================================================================
// WEBHOOK → TIN MENU
// =============================================================================
const PSID_HOP_LE = /^[A-Za-z0-9_-]{1,100}$/;

/**
 * Đọc JSON webhook "page": chỉ echo (tin của chính Trang) có CHỮ bắt đầu bằng câu mở đầu. Đọc cả messaging lẫn
 * standby. Một mid chỉ một lần. Không bao giờ ném lỗi.
 */
export function tachTinMenu(json: unknown): TinMenu[] {
  const ra: TinMenu[] = [];
  const daCo = new Set<string>();
  if (!laDoiTuong(json) || json.object !== 'page' || !Array.isArray(json.entry)) return ra;
  for (const e of json.entry) {
    if (!laDoiTuong(e)) continue;
    for (const kenh of [e.messaging, e.standby]) {
      if (!Array.isArray(kenh)) continue;
      for (const m of kenh) {
        if (ra.length >= TIN_TOI_DA) return ra;
        if (!laDoiTuong(m) || !laDoiTuong(m.message)) continue;
        const msg = m.message;
        if (msg.is_echo !== true) continue;                 // tin của khách: không bao giờ
        if (!laTinMenu(msg.text)) continue;                 // ảnh, sticker, tin khác của nhân viên: không
        const psid = laDoiTuong(m.recipient) ? String(m.recipient.id ?? '').trim() : '';
        const mid = typeof msg.mid === 'string' ? msg.mid.trim() : '';
        if (!PSID_HOP_LE.test(psid) || !mid || mid.length > 300 || daCo.has(mid)) continue;
        daCo.add(mid);
        ra.push({ mid, psid });
      }
    }
  }
  return ra;
}

// =============================================================================
// ẢNH VÀ THÂN SEND API
// =============================================================================
/** Địa chỉ công khai của một ảnh trong thư mục menu. */
export function diaChiAnh(urlDb: string, ten: string): string {
  return `${urlDb.replace(/\/+$/, '')}/storage/v1/object/public/${KHO_ANH}/${THU_MUC_ANH}/${encodeURIComponent(ten)}`;
}

/**
 * Danh sách Storage trả về → địa chỉ ảnh gửi đi: chỉ .jpg / .jpeg / .png ngay trong thư mục (không thư mục con, không
 * file giữ chỗ), xếp theo tên (so từng ký tự — "02_…" trước "10_…"), mỗi tên một lần, tối đa ANH_TOI_DA.
 */
export function chonAnh(ds: unknown, urlDb: string): string[] {
  if (!Array.isArray(ds)) return [];
  const ten = new Set<string>();
  for (const x of ds) {
    if (!laDoiTuong(x) || typeof x.name !== 'string') continue;
    const t = x.name.startsWith(`${THU_MUC_ANH}/`) ? x.name.slice(THU_MUC_ANH.length + 1) : x.name;
    if (!t || t.includes('/') || t.startsWith('.') || !DUOI_ANH.test(t)) continue;
    ten.add(t);
  }
  return [...ten].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).slice(0, ANH_TOI_DA).map(t => diaChiAnh(urlDb, t));
}

/** Thân Send API: một tin, mọi ảnh trong message.attachments. */
export function thanGuiAnh(psid: string, diaChi: readonly string[]): Record<string, unknown> {
  return {
    recipient: { id: psid },
    messaging_type: 'RESPONSE',
    message: {
      attachments: diaChi.slice(0, ANH_TOI_DA).map(url => ({ type: 'image', payload: { url, is_reusable: true } })),
    },
  };
}

/** "Meta HTTP 400 · mã 10/2018278 · <câu>" từ trả lời lỗi của Graph API. */
export function moTaLoiMeta(status: number, loi: unknown): string {
  const e = laDoiTuong(loi) ? loi : {};
  const ma = e.code !== undefined && e.code !== null ? String(e.code) : '';
  const phu = e.error_subcode !== undefined && e.error_subcode !== null ? `/${String(e.error_subcode)}` : '';
  const cau = typeof e.message === 'string' ? e.message.slice(0, 200) : '';
  return [`Meta HTTP ${status}`, ma ? `mã ${ma}${phu}` : '', cau].filter(Boolean).join(' · ');
}

// =============================================================================
// GỌI RA NGOÀI (fetch đưa vào — kiểm thử thay được)
// =============================================================================
/** Khóa JWT cũ đi cả hai đầu; khóa bí mật mới (sb_secret_…) chỉ đi ở apikey — như dat-ban-zalo, tro-ly-trang. */
function dauKhoa(khoa: string): Record<string, string> {
  return { apikey: khoa, ...(khoa.startsWith('eyJ') ? { Authorization: `Bearer ${khoa}` } : {}) };
}

/** PostgREST /rest/v1/rpc/<hàm> bằng khóa service_role. Không ném. */
export function taoRpc(urlDb: string, khoa: string, f: typeof fetch) {
  const goc = urlDb.replace(/\/+$/, '');
  return async (ten: string, thamSo: Record<string, unknown>): Promise<KetQuaRpc> => {
    try {
      const res = await f(`${goc}/rest/v1/rpc/${ten}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...dauKhoa(khoa) },
        body: JSON.stringify(thamSo),
        signal: AbortSignal.timeout(HET_GIO_SUPABASE_MS),
      });
      const data = await res.json().catch(() => null) as Record<string, unknown> | null;
      return res.ok
        ? { data, error: null }
        : { data: null, error: { message: `${res.status} ${data?.code ?? ''} ${data?.message ?? ''}`.trim() } };
    } catch (e) {
      return { data: null, error: { message: e instanceof Error ? `${e.name}: ${e.message}` : String(e) } };
    }
  };
}

/** Storage API: liệt kê thư mục menu-messenger/ của kho công khai. Không ném. */
export async function lietKeAnh(urlDb: string, khoa: string, f: typeof fetch): Promise<{ ok: true; ds: unknown[] } | { ok: false; loi: string }> {
  try {
    const res = await f(`${urlDb.replace(/\/+$/, '')}/storage/v1/object/list/${KHO_ANH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...dauKhoa(khoa) },
      body: JSON.stringify({ prefix: THU_MUC_ANH, limit: 100, offset: 0, sortBy: { column: 'name', order: 'asc' } }),
      signal: AbortSignal.timeout(HET_GIO_SUPABASE_MS),
    });
    const data = await res.json().catch(() => null) as unknown;
    if (!res.ok) {
      const d = laDoiTuong(data) ? data : {};
      return { ok: false, loi: `HTTP ${res.status} ${String(d.error ?? d.message ?? '').slice(0, 200)}`.trim() };
    }
    if (!Array.isArray(data)) return { ok: false, loi: 'trả về không phải danh sách' };
    return { ok: true, ds: data };
  } catch (e) {
    return { ok: false, loi: e instanceof Error ? `${e.name}: ${e.message}` : String(e) };
  }
}

/** Meta từ chối vì quá 24 giờ từ tin gần nhất của khách (mã 10, mã phụ 2018278 — "outside of allowed window"). */
export function laQua24h(loi: unknown): boolean {
  if (!laDoiTuong(loi)) return false;
  return (Number(loi.code) === 10 && Number(loi.error_subcode) === 2018278)
    || (typeof loi.message === 'string' && /outside (of )?(the )?allowed window/i.test(loi.message));
}

/**
 * Send API một lần. ok chỉ khi Meta trả message_id. Không ném; câu lỗi đã sạch token. ketQua: 'loi' khi Meta trả lỗi
 * (khách chưa nhận), 'qua_24h' khi lỗi đó là quá 24 giờ, 'khong_ro' khi không biết (hết giờ, mất mạng giữa chừng, trả
 * lời không có message_id) — không bao giờ gửi lại.
 */
export async function goiSendApi(token: string, than: unknown, f: typeof fetch, hetGioMs = HET_GIO_META_MS):
  Promise<{ ok: true; messageId: string } | { ok: false; ketQua: Exclude<KetQuaGui, 'da_gui'>; cau: string }> {
  try {
    const res = await f(`${URL_GUI_TIN}?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(than),
      signal: AbortSignal.timeout(hetGioMs),
    });
    const data = await res.json().catch(() => null) as unknown;
    const loi = laDoiTuong(data) && laDoiTuong(data.error) ? data.error : null;
    if (!res.ok || loi) {
      return { ok: false, ketQua: laQua24h(loi) ? 'qua_24h' : 'loi', cau: lamSach(moTaLoiMeta(res.status, loi), token) };
    }
    const id = laDoiTuong(data) && typeof data.message_id === 'string' ? data.message_id : '';
    if (!id) return { ok: false, ketQua: 'khong_ro', cau: `Meta HTTP ${res.status} nhưng không trả message_id — không chắc khách đã nhận` };
    return { ok: true, messageId: id };
  } catch (e) {
    const ten = e instanceof Error ? e.name : '';
    const cau = /^(TimeoutError|AbortError)$/.test(ten)
      ? `Meta không trả lời trong ${Math.round(hetGioMs / 1000)} giây — không chắc khách đã nhận`
      : `Mất kết nối với Meta — không chắc khách đã nhận (${e instanceof Error ? `${e.name}: ${e.message}` : String(e)})`;
    return { ok: false, ketQua: 'khong_ro', cau: lamSach(cau, token) };
  }
}

// =============================================================================
// GỬI MỘT TIN MENU
// =============================================================================
/** Gửi các trang menu cho một tin "menu" của nhân viên. Không ném. */
export async function guiMenuChoKhach(t: TinMenu, pt: PhuThuoc, ghi: (c: string) => void = taoGhi(pt)): Promise<KetQuaMot> {
  const f = pt.fetch ?? fetch;
  const rpc = taoRpc(pt.urlDb, pt.khoaDb, f);

  const xin = await rpc('messenger_menu_xin_gui', { p_mid: t.mid, p_psid_bam: await bamPsid(t.psid, pt.appSecret) });
  const d = laDoiTuong(xin.data) ? xin.data : null;
  if (xin.error || !d) {
    ghi(`không giữ được chỗ trong database (${xin.error?.message ?? 'dữ liệu lạ'}) — không gửi để khỏi gửi hai lần`);
    return 'khong_giu_cho';
  }
  if (d.gui !== true) {
    if (d.ly_do === 'trung') { ghi('bỏ tin menu trùng (Meta giao lặp, lần giao khác đã gửi)'); return 'trung'; }
    ghi(`database không cho gửi: ${String(d.ly_do ?? 'dữ liệu lạ')}`);
    return 'khong_giu_cho';
  }

  const sach = (c: string) => lamSach(c, pt.pageToken, pt.appSecret, pt.verifyToken, pt.khoaDb, t.psid);
  const ketThuc = async (kq: KetQuaGui, soAnh: number, loi: string | null) => {
    const r = await rpc('messenger_menu_ghi_ket_qua', { p_mid: t.mid, p_ket_qua: kq, p_so_anh: soAnh, p_loi: loi });
    // Ghi hỏng: dòng nằm 'dang_gui', quá 5 phút thì đèn đếm là "không chắc" — không bao giờ thành "đã gửi" giả.
    if (r.error) ghi(`không ghi được kết quả: ${r.error.message}`);
  };

  const kho = await lietKeAnh(pt.urlDb, pt.khoaDb, f);
  if (!kho.ok) {
    const cau = sach(`Storage: ${kho.loi}`);
    ghi(`không đọc được thư mục ảnh ${THU_MUC_ANH}/ (${cau}) — không gửi`);
    await ketThuc('loi', 0, cau);
    return 'loi';
  }
  const anh = chonAnh(kho.ds, pt.urlDb);
  if (!anh.length) {
    ghi(`thư mục ${KHO_ANH}/${THU_MUC_ANH}/ chưa có ảnh .jpg / .png — không gửi gì`);
    await ketThuc('loi', 0, `Thư mục ${KHO_ANH}/${THU_MUC_ANH}/ chưa có ảnh .jpg / .png`);
    return 'loi';
  }

  const r = await goiSendApi(pt.pageToken, thanGuiAnh(t.psid, anh), f);
  if (!r.ok) {
    const cau = sach(r.cau);
    ghi(`Send API (${anh.length} ảnh) → ${r.ketQua}: ${cau}`);
    await ketThuc(r.ketQua, anh.length, cau);
    return r.ketQua;
  }
  await ketThuc('da_gui', anh.length, null);
  ghi(`đã gửi ${anh.length} ảnh menu`);
  return 'da_gui';
}

// =============================================================================
// LỐI VÀO
// =============================================================================
/** Bí mật còn thiếu (tên). verify token quá ngắn coi như thiếu. */
export function thieuBiMat(pt: Partial<PhuThuoc>): string[] {
  const ra: string[] = [];
  if (!pt.appSecret) ra.push(TEN_BI_MAT.appSecret);
  if (!pt.pageToken) ra.push(TEN_BI_MAT.pageToken);
  if (!pt.verifyToken || pt.verifyToken.length < VERIFY_TOKEN_TOI_THIEU) ra.push(TEN_BI_MAT.verifyToken);
  if (!pt.urlDb) ra.push(TEN_BI_MAT.urlDb);
  if (!pt.khoaDb) ra.push(TEN_BI_MAT.khoaDb);
  return ra;
}

/** "thiếu bí mật" chỉ in một lần mỗi isolate — không ngập log. */
const daBao = new Set<string>();
/** Cho kiểm thử: quên các câu đã in một lần. */
export function quenDaBao(): void { daBao.clear(); }

function taoGhi(pt: Partial<PhuThuoc>): (c: string) => void {
  return (c: string) => {
    try {
      (pt.ghiLog ?? console.log)(lamSach(`[messenger-gui-menu] ${c}`, pt.appSecret, pt.pageToken, pt.verifyToken, pt.khoaDb));
    } catch { /* bỏ qua */ }
  };
}

function traChu(status: number, chu: string, them: Record<string, string> = {}): Response {
  return new Response(chu, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...them } });
}

/** Một lần Meta gọi. Không bao giờ ném lỗi. */
export async function xuLyYeuCau(req: Request, pt: PhuThuoc): Promise<Response> {
  const ghi = taoGhi(pt);
  try {
    if (req.method !== 'GET' && req.method !== 'POST') return traChu(405, 'sai_phuong_thuc', { Allow: 'GET, POST' });
    const thieu = thieuBiMat(pt);
    if (thieu.length) {
      const cau = `chưa cài bí mật ${thieu.join(', ')} — trả 503, không làm gì`;
      if (!daBao.has(cau)) { daBao.add(cau); ghi(cau); }
      return traChu(503, 'chua_cai');
    }

    if (req.method === 'GET') {
      const challenge = xacMinhWebhook(new URL(req.url), pt.verifyToken);
      if (challenge === null) { ghi('xác minh webhook thất bại (hub.mode / hub.verify_token sai)'); return traChu(403, 'sai_ma_xac_minh'); }
      return traChu(200, challenge);
    }

    const dai = Number(req.headers.get('content-length') ?? '0');
    if (Number.isFinite(dai) && dai > BODY_TOI_DA) return traChu(413, 'qua_lon');
    let than: Uint8Array;
    try { than = new Uint8Array(await req.arrayBuffer()); } catch { return traChu(400, 'khong_doc_duoc'); }
    if (than.byteLength > BODY_TOI_DA) return traChu(413, 'qua_lon');
    // Chữ ký TRƯỚC khi đọc JSON: body chưa ký không được đi tới đâu.
    if (!(await kiemChuKy(than, req.headers.get('x-hub-signature-256'), pt.appSecret))) {
      ghi('bỏ webhook: chữ ký X-Hub-Signature-256 thiếu hoặc sai');
      return traChu(403, 'sai_chu_ky');
    }
    let json: unknown;
    try { json = JSON.parse(new TextDecoder().decode(than)); } catch { return traChu(400, 'sai_json'); }
    const ds = tachTinMenu(json);
    if (!ds.length && !pt.bot) return traChu(200, 'EVENT_RECEIVED');

    const viec = (async () => {
      for (const t of ds) {
        try { await guiMenuChoKhach(t, pt, ghi); }
        catch (e) { ghi(`lỗi khi gửi menu: ${e instanceof Error ? e.message : String(e)}`); }
      }
      try { await pt.bot?.(json, pt, ghi); }
      catch (e) { ghi(`lỗi khi bot trả lời: ${e instanceof Error ? e.message : String(e)}`); }
    })();
    let daGiao = false;
    if (typeof pt.chayNen === 'function') {
      try { pt.chayNen(viec); daGiao = true; } catch { /* không giao được → làm xong rồi mới trả */ }
    }
    if (!daGiao) await viec;
    return traChu(200, 'EVENT_RECEIVED');
  } catch (e) {
    ghi(`lỗi: ${e instanceof Error ? e.message : String(e)}`);
    return traChu(500, 'loi_may_chu');
  }
}
