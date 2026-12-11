/**
 * dat-ban-zalo — PHẦN XỬ LÝ (Node chạy được trong kiểm thử: không Deno, không thư viện)
 * ===================================================================================
 *
 * Bot Zalo "Beeftown Đặt bàn" (Zalo Bot Platform) báo yêu cầu đặt bàn vào nhóm Zalo nhân viên (0132, Khánh 11/12/2026).
 * Một hàm, hai việc:
 *
 *   1. LƯỢT GỬI — POST không có header X-Bot-Api-Secret-Token, thân {"viec":"gui"} (pg_cron gọi mỗi phút): lấy tin đến
 *      hạn (dat_ban_zalo_lay_viec), gửi từng tin vào nhóm (sendMessage), ghi kết quả, ghi nhịp tim. Ai gọi cũng chỉ làm
 *      đúng việc đó — chỉ gửi tin database đã xếp, không gửi được chữ gì khác, nên không cần khóa.
 *   2. WEBHOOK — Zalo gửi kèm X-Bot-Api-Secret-Token (lấy từ token bot, như zalo-translate). Trong nhóm, bot chỉ nhận tin
 *      @tag nó: "bật" / "tắt", "thử" (tin mẫu, không dữ liệu thật). Chỉ trả lời mã Zalo trong DAT_BAN_ZALO_CHU (người lạ:
 *      im lặng, ghi mã vào log — mỗi tin trả lời tính vào hạn mức tháng). Chưa cài DAT_BAN_ZALO_CHU: trả lời mọi người
 *      kèm mã Zalo của họ (để chủ quán lấy mã của mình).
 *
 * Giả định về API của Zalo (đọc ngày 11/12/2026 ở https://bot.zaloplatforms.com/docs/ — các trang call-api, sendMessage,
 * webhook, setWebhook, getWebhookInfo, getMe, error-code, build-bot-interaction-with-group):
 *   · POST https://bot-api.zaloplatforms.com/bot<TOKEN>/<phương thức>, thân JSON; trả { ok, result, error_code,
 *     description }. Tên phương thức phân biệt hoa thường.
 *   · sendMessage { chat_id, text } — text 1–2000 ký tự; mỗi lần gọi tính vào hạn mức tin của tháng (429 khi hết).
 *   · Mã lỗi: 401 token sai, 410 chat_id không hợp lệ, 422 bot không được gửi tới chat_id này, 423 tin có chữ nhạy cảm,
 *     429 hết hạn mức tháng, 503 bảo trì.
 *   · setWebhook { url, secret_token (8–256 ký tự) } — Zalo gửi lại secret_token ở header X-Bot-Api-Secret-Token.
 *   · Sự kiện message.text.received: message.from.id / display_name / is_bot, message.chat.id / chat_type
 *     ('PRIVATE' | 'GROUP'), message.text. Nhóm đang "thử nghiệm nội bộ" — trưởng nhóm bấm link mời bot.
 *   · Tài liệu KHÔNG nói bot có tự gửi được vào nhóm khi lâu không ai tag hay không: thử thật lúc nghiệm thu.
 *
 * THÔNG BÁO ĐẨY (0133, Khánh 11/12/2026 — "như cái hộp lead bên gsnoibo"): nơi nhận có chat_id 'web-push.<chi nhánh>'
 * không phải nhóm Zalo mà là mọi điện thoại nhân viên đã bật thông báo ở /noi-bo/dat-ban. Cùng hàng đợi, cùng luật
 * gửi (dat_ban_zalo_lay_viec không đổi); lượt gửi thấy tiền tố đó thì đẩy Web Push (day.ts) thay vì gọi Zalo. Kênh này
 * chạy được cả khi chưa có bot Zalo (chưa đặt DAT_BAN_ZALO_BOT_TOKEN): thiếu token chỉ là lỗi khi có tin Zalo chờ gửi.
 */

import { dayMot, docKhoaVapid, taoKhoaVapid, type KhoaVapid, type MayNhan, type TinDay } from './day.ts';

export type Rpc = (ten: string, thamSo: Record<string, unknown>) =>
  Promise<{ data: unknown; error: { message: string } | null }>;

export interface KetQuaZalo {
  ok: boolean;
  result?: Record<string, unknown> | null;
  error_code?: number;
  description?: string;
  /** Không tới được Zalo (mạng, hết giờ) hay Zalo trả HTTP lạ — luôn thử lại. */
  mang?: boolean;
}
export type GoiZalo = (phuongThuc: string, thamSo?: Record<string, unknown>) => Promise<KetQuaZalo>;

export interface PhuThuoc {
  /** Token bot (bí mật DAT_BAN_ZALO_BOT_TOKEN). Rỗng → 503, ghi lỗi. */
  token: string;
  /** Mã Zalo (from.id) được bật / tắt nhóm (bí mật DAT_BAN_ZALO_CHU, cách nhau dấu phẩy). */
  nguoiDuyet: readonly string[];
  /** Địa chỉ của chính hàm — webhook của bot trỏ về đây. */
  urlHam: string;
  /** Màn đặt bàn nội bộ in cuối tin. */
  trangDatBan?: string;
  rpc: Rpc | null;
  goiZalo: GoiZalo;
  /** Đồng hồ cho hạn mỗi lượt (kiểm thử thay được). Mặc định Date.now. */
  bayGio?: () => number;
  /** fetch cho thông báo đẩy (kiểm thử thay được). Mặc định fetch của máy chạy. */
  fetch?: typeof fetch;
}

export const API_ZALO = 'https://bot-api.zaloplatforms.com';
export const TRANG_DAT_BAN = 'https://beeftown.vn/noi-bo/dat-ban';
/** Tối đa mỗi lượt: 10 tin. */
export const TIN_MOI_LUOT = 10;
export const HET_GIO_ZALO_MS = 8_000;
/**
 * Hạn một lượt: quá chừng này mili-giây thì không gửi thêm — tin đã lấy ra được ghi "để lượt sau" (thử lại sau 1 phút),
 * để lượt luôn xong trước khi pg_net bỏ chờ (55 giây, web/README.md) và trước giới hạn của Edge Function. Tối đa:
 * 20 giây + một tin (8 giây) + gửi lại không chữ khách (8 giây).
 */
export const HAN_LUOT_MS = 20_000;
/** Kiểm lại bot và webhook mỗi chừng này giờ. */
export const GIO_KIEM_WEBHOOK = 24;
/** Nơi nhận kênh thông báo đẩy (0133): chat_id = tiền tố này + id chi nhánh. Không phải nhóm Zalo. */
export const TIEN_TO_PUSH = 'web-push.';
export const laPush = (chatId: string): boolean => String(chatId ?? '').startsWith(TIEN_TO_PUSH);
const THIEU_TOKEN = 'Chưa đặt bí mật DAT_BAN_ZALO_BOT_TOKEN';
const DAI_TOI_DA = 2000;

// -----------------------------------------------------------------------------
// GỌI ZALO
// -----------------------------------------------------------------------------
/** Xóa token khỏi một câu lỗi / log (fetch có thể kèm cả địa chỉ, mà địa chỉ chứa token). */
export function an(cau: string, token: string): string {
  let s = String(cau ?? '');
  if (token) s = s.split(token).join('***');
  return s.replace(/\/bot\d{3,}:[^/\s]+/g, '/bot***').slice(0, 500);   // token dạng <số>:<chữ>
}

export function taoGoiZalo(token: string, f: typeof fetch, hetGioMs = HET_GIO_ZALO_MS): GoiZalo {
  return async (phuongThuc, thamSo = {}) => {
    try {
      const res = await f(`${API_ZALO}/bot${token}/${phuongThuc}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(thamSo),
        signal: AbortSignal.timeout(hetGioMs),
      });
      const data = await res.json().catch(() => null) as Record<string, unknown> | null;
      if (data && typeof data.ok === 'boolean') {
        if (data.ok) return { ok: true, result: (data.result ?? null) as Record<string, unknown> | null };
        const ma = Number(data.error_code);
        return { ok: false, error_code: Number.isFinite(ma) && ma > 0 ? ma : res.status, description: an(String(data.description ?? ''), token) };
      }
      return { ok: false, error_code: res.status, description: `HTTP ${res.status}`, mang: true };
    } catch (e) {
      return { ok: false, mang: true, description: an(e instanceof Error ? `${e.name}: ${e.message}` : String(e), token) };
    }
  };
}

/** Thử lại có ích không: mã nhóm sai, bot không được gửi tới nhóm, yêu cầu sai → thôi; còn lại (mạng, 401, 429, 5xx) → thử lại. */
export function thuLaiDuoc(r: KetQuaZalo): boolean {
  if (r.ok || r.mang) return true;
  return ![400, 404, 410, 422, 423].includes(r.error_code ?? 0);
}

export function moTaLoi(r: KetQuaZalo): string {
  if (r.mang) return `Không tới được Zalo — ${r.description ?? ''}`.trim();
  return `Zalo ${r.error_code ?? '?'}${r.description ? ` — ${r.description}` : ''}`;
}

async function bam(chu: string, dai: number): Promise<string> {
  const byte = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chu)));
  return Array.from(byte, b => b.toString(16).padStart(2, '0')).join('').slice(0, dai);
}

/** Bí mật webhook lấy từ token: chỉ cần một bí mật (như zalo-translate). */
export function bimatWebhook(token: string): Promise<string> {
  return bam(`dat-ban-zalo:${token}`, 48);
}

/**
 * Địa chỉ webhook = địa chỉ hàm + dấu của token (?bot=…, băm khác bí mật, không đoán ngược được token). Đổi token (bot
 * mới) thì địa chỉ đã lưu khác → lượt kế tiếp kiểm bot và đặt webhook cho bot mới, không đợi 24 giờ.
 */
export async function diaChiWebhook(urlHam: string, token: string): Promise<string> {
  return `${urlHam}?bot=${await bam(`dat-ban-zalo-dau:${token}`, 12)}`;
}

function bangNhau(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let khac = 0;
  for (let i = 0; i < a.length; i++) khac |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return khac === 0;
}

// -----------------------------------------------------------------------------
// SOẠN TIN
// -----------------------------------------------------------------------------
export interface Viec {
  id: string;
  loai: 'moi' | 'nhac_15' | 'nhac_hen';
  chat_id: string;
  lan_thu?: number;
  ma?: string | null;
  ngay: string;            // YYYY-MM-DD (giờ VN)
  gio: string;             // HH:MM
  so_khach: number;
  dip?: string | null;
  ghi_chu?: string | null;
  ho_ten?: string | null;
  sdt?: string | null;
  nguon?: string | null;   // 'web' | 'messenger'
  tao_luc: string;         // ISO
  hen_luc: string;         // ISO
  chi_nhanh?: string | null;
}

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const hai = (n: number) => String(n).padStart(2, '0');

/** "Hôm nay (Thứ Sáu 12/12)", "Ngày mai (Thứ Bảy 13/12)", "Chủ nhật 21/12". homNay: ngày VN của database. */
export function nhanNgay(ngay: string, homNay: string): string {
  const [y, m, d] = ngay.split('-').map(Number);
  const [hy, hm, hd] = homNay.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const cach = Math.round((t - Date.UTC(hy, hm - 1, hd)) / 86_400_000);
  const ten = `${THU[new Date(t).getUTCDay()]} ${hai(d)}/${hai(m)}${y !== hy ? `/${y}` : ''}`;
  if (cach === 0) return `Hôm nay (${ten})`;
  if (cach === 1) return `Ngày mai (${ten})`;
  return ten;
}

/** "18:02" — giờ VN của một mốc ISO, không nhờ múi giờ của máy chạy. */
export function gioVn(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  return new Date(t + 7 * 3_600_000).toISOString().slice(11, 16);
}

/** Chữ khách gõ: bỏ ký tự điều khiển, gộp xuống dòng thừa, cắt cho vừa tin. */
function chuKhach(s: string | null | undefined, toiDa: number): string {
  return String(s ?? '').normalize('NFC').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .replace(/\n{3,}/g, '\n\n').trim().slice(0, toiDa);
}

export interface TuyChonSoan {
  trangDatBan?: string;
  /** Zalo chặn tin vì chữ nhạy cảm (423): gửi lại không kèm dịp, ghi chú khách gõ. */
  boChuKhach?: boolean;
}

/** Tin vào nhóm. homNay, luc: đồng hồ của database. */
export function soanTin(v: Viec, homNay: string, luc: number, tc: TuyChonSoan = {}): string {
  const dong: string[] = [];
  if (v.loai === 'moi') {
    dong.push(`🔔 ĐẶT BÀN MỚI (${v.nguon === 'messenger' ? 'Messenger' : 'web'})`);
  } else if (v.loai === 'nhac_15') {
    dong.push(`⏰ CHƯA AI GỌI XÁC NHẬN · khách gửi lúc ${gioVn(v.tao_luc)}`);
  } else {
    const phut = Math.max(1, Math.round((Date.parse(v.hen_luc) - luc) / 60_000));
    dong.push(`⏰ CÒN ${phut} PHÚT TỚI GIỜ HẸN · CHƯA AI XÁC NHẬN`);
  }
  dong.push(`${nhanNgay(v.ngay, homNay)} · ${v.gio} · ${v.so_khach} khách`);
  dong.push(`Khách: ${chuKhach(v.ho_ten, 120) || '(không ghi tên)'}`);
  if (v.sdt) dong.push(`SĐT: ${v.sdt}`);
  if (tc.boChuKhach) {
    if (v.dip || v.ghi_chu) dong.push('(Dịp / ghi chú của khách: xem ở màn Đặt bàn)');
  } else {
    const dip = chuKhach(v.dip, 100), ghiChu = chuKhach(v.ghi_chu, 500);
    if (dip) dong.push(`Dịp: ${dip}`);
    if (ghiChu) dong.push(`Ghi chú: ${ghiChu}`);
  }
  if (v.ma) dong.push(`Mã: ${v.ma}`);
  dong.push(`Gọi khách rồi bấm "Đã gọi xác nhận": ${tc.trangDatBan ?? TRANG_DAT_BAN}`);
  return dong.join('\n').slice(0, DAI_TOI_DA);
}

/**
 * Thông báo đẩy cho điện thoại (0133). Có TÊN khách (Khánh 11/12/2026: "Thêm tên khách"), KHÔNG có số điện thoại, dịp,
 * ghi chú — tin hiện trên màn hình khóa. Bấm vào mở đúng yêu cầu ở /noi-bo/dat-ban (phải đăng nhập) để thấy số và gọi.
 * Nội dung mã hóa đầu-cuối (RFC 8291): dịch vụ đẩy của Google, Apple không đọc được tên. tag theo yêu cầu: tin nhắc thay
 * tin trước của cùng yêu cầu.
 */
export function soanDay(v: Viec, homNay: string, luc: number): TinDay {
  const khi = `${nhanNgay(v.ngay, homNay)} · ${v.gio}`;
  const khach = `${v.so_khach} khách`;
  const ten = chuKhach(v.ho_ten, 200).replace(/\s+/g, ' ').trim().slice(0, 60) || 'khách chưa ghi tên';
  let title: string, body: string;
  if (v.loai === 'moi') {
    title = `🔔 Đặt bàn mới · ${ten} · ${khach}`;
    body = `${khi}. Gọi khách rồi bấm "Đã gọi xác nhận".`;
  } else if (v.loai === 'nhac_15') {
    title = `⏰ Chưa ai gọi xác nhận · ${ten} · ${khach}`;
    body = `${khi}. Khách gửi lúc ${gioVn(v.tao_luc)}.`;
  } else {
    const phut = Math.max(1, Math.round((Date.parse(v.hen_luc) - luc) / 60_000));
    title = `⏰ Còn ${phut} phút tới giờ hẹn · chưa ai xác nhận`;
    body = `${ten} · ${khi} · ${khach}. Gọi khách rồi bấm "Đã gọi xác nhận".`;
  }
  const ma = v.ma ? encodeURIComponent(v.ma) : '';
  return { title, body, url: `/noi-bo/dat-ban?loc=cho${ma ? `#dat-ban-${ma}` : ''}`, tag: `dat-ban-${ma || v.id}` };
}

/**
 * Dịch vụ đẩy giữ tin bao lâu khi máy tắt / mất mạng (giây). Tin cũ là tin sai ("Còn 30 phút tới giờ hẹn" hiện sau giờ
 * hẹn), nên giữ ngắn: tin mới, nhắc 15 phút 30 phút; nhắc giờ hẹn tới giờ hẹn thôi (ít nhất 60 giây). Rà soát 11/12/2026.
 */
export function ttlDay(v: Viec, luc: number): number {
  if (v.loai !== 'nhac_hen') return 1800;
  const con = Math.round((Date.parse(v.hen_luc) - luc) / 1000);
  return Number.isFinite(con) ? Math.min(1800, Math.max(60, con)) : 60;
}
/** Tin thử: 10 phút — quá thì không còn ai đứng chờ. */
const TTL_THU = 600;

/** Tin thử (nút "Gửi thử" ở /noi-bo/dat-ban) — không dữ liệu khách. */
export const TIN_THU: TinDay = {
  title: '🔔 Thông báo thử',
  body: 'Máy này đã nhận được thông báo đặt bàn của Beeftown.',
  url: '/noi-bo/dat-ban',
  tag: 'dat-ban-thu',
};

// -----------------------------------------------------------------------------
// LƯỢT GỬI
// -----------------------------------------------------------------------------
interface LayViec {
  luc: string;
  hom_nay: string;
  gio_nhac: boolean;
  cau_hinh: { bot_id: string | null; webhook_url: string | null; webhook_luc: string | null };
  viec: Viec[];
}

export interface KetQuaLuot {
  ok: boolean;
  da_gui: number;
  hong: number;
  loi_luot: string | null;
  /** Tin đã lấy ra mà hết hạn lượt — ghi để lượt sau. */
  de_lai?: number;
  /** Tin thử đã tới máy (nút "Gửi thử"). */
  thu?: number;
}

type GoiRpc = (ten: string, thamSo: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;

/** Khóa VAPID: đọc; chưa có thì tạo và cất (lượt đầu sau 0133). */
async function chuanBiKhoa(goi: GoiRpc): Promise<{ khoa: KhoaVapid | null; loi: string | null }> {
  let r = await goi('dat_ban_push_khoa', {});
  if (r.error) return { khoa: null, loi: `Khóa thông báo đẩy: ${r.error.message}` };
  let d = r.data as { rieng?: unknown } | null;
  if (!d?.rieng) {
    const moi = await taoKhoaVapid();
    r = await goi('dat_ban_push_khoa', { p_rieng: moi.rieng, p_cong_khai: moi.congKhai });
    if (r.error) return { khoa: null, loi: `Cất khóa thông báo đẩy: ${r.error.message}` };
    d = r.data as { rieng?: unknown } | null;
  }
  const khoa = await docKhoaVapid(d?.rieng);
  return khoa ? { khoa, loi: null } : { khoa: null, loi: 'Khóa thông báo đẩy hỏng (dat_ban_push_khoa)' };
}

/** Đẩy một tin tới danh sách máy, ghi kết quả từng máy. Trả số máy nhận và mã HTTP từng máy. */
async function dayToiMay(goi: GoiRpc, f: typeof fetch, may: MayNhan[], tin: TinDay, khoa: KhoaVapid, ttlGiay: number) {
  const now = Date.now();
  const ma = await Promise.all(may.map(m => dayMot(f, m, tin, khoa, now, undefined, ttlGiay)));
  const g = await goi('dat_ban_push_ghi_may', { p_ket_qua: may.map((m, i) => ({ endpoint: m.endpoint, ma: ma[i] })) });
  if (g.error) console.error('[dat-ban-zalo] ghi kết quả máy hỏng:', g.error.message);
  return { toi: ma.filter(x => x >= 200 && x < 300).length, ma };
}

/** Bot và webhook: kiểm khi chưa có, khi webhook khác địa chỉ (đổi token, đổi hàm), hay đã quá GIO_KIEM_WEBHOOK giờ. */
async function kiemBot(pt: PhuThuoc, ch: LayViec['cau_hinh'], luc: number) {
  const url = await diaChiWebhook(pt.urlHam, pt.token);
  const webhookLuc = ch.webhook_luc ? Date.parse(ch.webhook_luc) : NaN;
  const canKiem = !ch.bot_id || ch.webhook_url !== url || !Number.isFinite(webhookLuc)
    || luc - webhookLuc > GIO_KIEM_WEBHOOK * 3_600_000;
  if (!canKiem) return { loi: null as string | null, bot: null as { id: string; ten: string } | null, webhook: null as string | null };

  const me = await pt.goiZalo('getMe');
  if (!me.ok) return { loi: `Kiểm bot (getMe): ${moTaLoi(me)}`, bot: null, webhook: null };
  const bot = { id: String(me.result?.id ?? ''), ten: String(me.result?.account_name ?? '') };

  if (ch.webhook_url === url) {
    const info = await pt.goiZalo('getWebhookInfo');
    if (info.ok && info.result?.url === url) return { loi: null, bot, webhook: url };
  }
  const dat = await pt.goiZalo('setWebhook', { url, secret_token: await bimatWebhook(pt.token) });
  if (!dat.ok) return { loi: `Đặt webhook: ${moTaLoi(dat)}`, bot, webhook: null };
  return { loi: null, bot, webhook: url };
}

export async function chayLuot(pt: PhuThuoc): Promise<KetQuaLuot> {
  const dongHo = pt.bayGio ?? Date.now;
  const batDau = dongHo();
  if (!pt.rpc) return { ok: false, da_gui: 0, hong: 0, loi_luot: 'Thiếu khóa database của Edge Function' };
  const rpc = pt.rpc;
  const goi: GoiRpc = async (ten, thamSo) => {
    try { return await rpc(ten, thamSo); } catch (e) { return { data: null, error: { message: e instanceof Error ? e.message : String(e) } }; }
  };
  const f = pt.fetch ?? fetch;
  const ketThuc = async (loi: string | null, bot: { id: string; ten: string } | null = null, webhook: string | null = null) => {
    const r = await goi('dat_ban_zalo_ket_thuc_luot', {
      p_loi: loi, p_bot_id: bot?.id || null, p_bot_ten: bot?.ten || null, p_webhook_url: webhook,
    });
    if (r.error) console.error('[dat-ban-zalo] ghi nhịp tim hỏng:', r.error.message);
  };

  const lv = await goi('dat_ban_zalo_lay_viec', { p_gioi_han: TIN_MOI_LUOT });
  const d = lv.data as LayViec | null;
  if (lv.error || !d || !Array.isArray(d.viec) || !d.cau_hinh) {
    const loi = `Không lấy được việc: ${lv.error?.message ?? 'dữ liệu lạ'}`;
    console.error('[dat-ban-zalo]', loi);
    await ketThuc(loi);
    return { ok: false, da_gui: 0, hong: 0, loi_luot: loi };
  }

  const luc = Date.parse(d.luc);
  // Bot Zalo: chỉ khi có token. Thiếu token chỉ là lỗi khi có tin Zalo chờ gửi (quán dùng riêng thông báo đẩy thì thôi).
  const kiem = pt.token
    ? await kiemBot(pt, d.cau_hinh, Number.isFinite(luc) ? luc : Date.now())
    : { loi: d.viec.some(v => !laPush(v.chat_id)) ? THIEU_TOKEN : null, bot: null, webhook: null };
  let loiLuot = kiem.loi;
  let daGui = 0, hong = 0, deLai = 0, daThu = 0;

  // Thông báo đẩy: khóa (lượt đầu tự tạo), rồi tin thử đang chờ.
  const day = await chuanBiKhoa(goi);
  if (day.loi) console.error('[dat-ban-zalo]', day.loi);
  if (day.khoa) {
    const thu = await goi('dat_ban_push_lay_thu', {});
    const may = Array.isArray(thu.data) ? thu.data as MayNhan[] : [];
    if (thu.error) console.error('[dat-ban-zalo] lấy tin thử hỏng:', thu.error.message);
    if (may.length) daThu = (await dayToiMay(goi, f, may, TIN_THU, day.khoa, TTL_THU)).toi;
  }

  for (const v of d.viec) {
    if (dongHo() - batDau > HAN_LUOT_MS) {
      // Hết hạn lượt: không gửi, ghi để lượt sau (thử lại sau 1 phút). Không phải lỗi của Zalo.
      deLai++;
      await pt.rpc('dat_ban_zalo_ghi_ket_qua', { p_id: v.id, p_ok: false, p_loi: 'Lượt hết giờ, để lượt sau', p_thu_lai: true })
        .catch(e => ({ data: null, error: { message: String(e) } }));
      continue;
    }
    // kq.loiLuot: lỗi này có làm cả lượt "lỗi" (đèn vàng) không — chi nhánh vừa hết máy nhận thì không.
    let kq: { ok: boolean; maTin: string | null; loi: string | null; thuLai: boolean; loiLuot: boolean };
    if (laPush(v.chat_id)) {
      if (!day.khoa) {
        kq = { ok: false, maTin: null, loi: day.loi ?? 'Chưa có khóa thông báo đẩy', thuLai: true, loiLuot: true };
      } else {
        const ds = await goi('dat_ban_push_may_nhan', { p_chat_id: v.chat_id });
        if (ds.error || !Array.isArray(ds.data)) {
          kq = { ok: false, maTin: null, loi: `Đọc máy nhận: ${ds.error?.message ?? 'dữ liệu lạ'}`, thuLai: true, loiLuot: true };
        } else {
          const may = ds.data as MayNhan[];
          const { toi, ma } = await dayToiMay(goi, f, may, soanDay(v, d.hom_nay, luc), day.khoa, ttlDay(v, luc));
          if (toi > 0) kq = { ok: true, maTin: `push ${toi}/${may.length}`, loi: null, thuLai: true, loiLuot: false };
          else if (may.length === 0 || ma.every(x => x === 404 || x === 410)) {
            // Không còn máy nào: nơi nhận vừa tự tắt (dat_ban_push_ghi_may), lượt sau tin này thành bo_qua.
            kq = { ok: false, maTin: null, loi: 'Không còn điện thoại nào nhận', thuLai: true, loiLuot: false };
          } else {
            kq = { ok: false, maTin: null, loi: `Không máy nào nhận thông báo (HTTP ${[...new Set(ma)].join(', ')})`, thuLai: true, loiLuot: true };
          }
        }
      }
    } else if (!pt.token) {
      kq = { ok: false, maTin: null, loi: THIEU_TOKEN, thuLai: true, loiLuot: true };
    } else {
      let r = await pt.goiZalo('sendMessage', { chat_id: v.chat_id, text: soanTin(v, d.hom_nay, luc, { trangDatBan: pt.trangDatBan }) });
      if (!r.ok && r.error_code === 423 && (v.dip || v.ghi_chu)) {
        r = await pt.goiZalo('sendMessage', {
          chat_id: v.chat_id, text: soanTin(v, d.hom_nay, luc, { trangDatBan: pt.trangDatBan, boChuKhach: true }),
        });
      }
      kq = r.ok
        ? { ok: true, maTin: String(r.result?.message_id ?? '') || null, loi: null, thuLai: true, loiLuot: false }
        : { ok: false, maTin: null, loi: moTaLoi(r), thuLai: thuLaiDuoc(r), loiLuot: true };
    }
    const g = await goi('dat_ban_zalo_ghi_ket_qua', {
      p_id: v.id, p_ok: kq.ok, p_ma_tin: kq.maTin, p_loi: kq.ok ? null : kq.loi, p_thu_lai: kq.thuLai,
    });
    // Ghi hỏng: tin nằm 'dang_gui', lượt sau (quá 5 phút) coi là hỏng và gửi lại — có thể lặp một tin, không mất tin.
    if (g.error) console.error('[dat-ban-zalo] ghi kết quả hỏng:', g.error.message);
    if (kq.ok) daGui++;
    else {
      hong++;
      if (kq.loiLuot) loiLuot ??= `Gửi tin: ${kq.loi}`;
    }
  }

  await ketThuc(loiLuot, kiem.bot, kiem.webhook);
  if (loiLuot) console.error('[dat-ban-zalo]', loiLuot);
  if (deLai > 0) console.warn(`[dat-ban-zalo] lượt hết giờ: ${deLai} tin để lượt sau`);
  return { ok: loiLuot === null, da_gui: daGui, hong, loi_luot: loiLuot, de_lai: deLai, thu: daThu };
}

// -----------------------------------------------------------------------------
// WEBHOOK — lệnh trong nhóm
// -----------------------------------------------------------------------------
export type Lenh = 'bat' | 'tat' | 'thu' | 'giup';

const tu = (chu: string) => new RegExp(`(^|[^\\p{L}\\p{N}])(${chu})(?=$|[^\\p{L}\\p{N}])`, 'iu');

/** Lệnh trong tin @tag bot. Có cả "bật" lẫn "tắt" thì không đoán — trả lời cách dùng. */
export function docLenh(text: string): Lenh {
  const s = text.normalize('NFC');
  const bat = tu('bật').test(s) || /nhận\s+(tin\s+)?đặt\s+bàn/iu.test(s);
  const tat = tu('tắt|dừng').test(s);
  if (bat && !tat) return 'bat';
  if (tat && !bat) return 'tat';
  if (!bat && !tat && tu('thử').test(s)) return 'thu';
  return 'giup';
}

/** Mã chi nhánh ghi kèm lệnh "bật" ("bật q1"). */
export function docMaChiNhanh(text: string): string | null {
  const m = text.normalize('NFC').match(/(?:^|\s)([a-z]{1,4}\d{1,3})(?=\s|$)/i);
  return m ? m[1].toLowerCase() : null;
}

const CACH_DUNG = [
  'Bot báo đặt bàn của Beeftown. Tag bot rồi gõ:',
  '· "bật": nhóm này nhận tin đặt bàn mới',
  '· "tắt": thôi nhận',
  '· "thử": xem tin mẫu',
].join('\n');

function viecMau(): Viec {
  return {
    id: 'mau', loai: 'moi', chat_id: '', ma: 'THU1', ngay: '2026-01-01', gio: '19:00', so_khach: 4,
    dip: 'Sinh nhật', ghi_chu: null, ho_ten: 'Khách Thử', sdt: '0900000000', nguon: 'web',
    tao_luc: '2026-01-01T10:00:00Z', hen_luc: '2026-01-01T12:00:00Z',
  };
}

async function lenhNhom(lenh: Lenh, text: string, chatId: string, nguoi: string, ten: string, pt: PhuThuoc): Promise<string> {
  const ai = ten || 'bạn';
  if (lenh === 'giup') return CACH_DUNG;
  if (lenh === 'thu') {
    return `TIN THỬ, không phải khách thật:\n${soanTin(viecMau(), '2026-01-01', Date.parse('2026-01-01T10:00:00Z'), { trangDatBan: pt.trangDatBan })}`;
  }
  if (pt.nguoiDuyet.length === 0) {
    return `Chưa cài mã Zalo của chủ quán (bí mật DAT_BAN_ZALO_CHU của hàm dat-ban-zalo trên Supabase). Mã Zalo của ${ai}: ${nguoi}`;
  }
  if (!pt.rpc) return 'Bot chưa nối được database, thử lại sau ít phút.';
  let r: { data: unknown; error: { message: string } | null };
  try {
    r = await pt.rpc('dat_ban_zalo_dat_nhom', {
      p_chat_id: chatId, p_bat: lenh === 'bat', p_nguoi_id: nguoi, p_nguoi_ten: ten || null, p_chi_nhanh_ma: docMaChiNhanh(text),
    });
  } catch (e) {
    r = { data: null, error: { message: e instanceof Error ? e.message : String(e) } };
  }
  const kq = r.data as { ok?: boolean; ly_do?: string; ds?: string[]; chi_nhanh?: string; da_tat?: boolean } | null;
  if (r.error || !kq) {
    console.error('[dat-ban-zalo] bật / tắt nhóm hỏng:', r.error?.message ?? 'dữ liệu lạ');
    return 'Chưa làm được (lỗi database), thử lại sau ít phút.';
  }
  if (!kq.ok) {
    const ds = (kq.ds ?? []).join(', ');
    if (kq.ly_do === 'can_ma') return `Quán có nhiều chi nhánh: gõ "bật" kèm mã chi nhánh (${ds}).`;
    if (kq.ly_do === 'sai_ma') return `Không có chi nhánh mã đó. Mã đang dùng: ${ds}.`;
    return 'Chưa làm được: mã nhóm hay mã Zalo không hợp lệ.';
  }
  if (lenh === 'tat') return kq.da_tat ? 'Đã tắt. Nhóm này không nhận tin đặt bàn nữa.' : 'Nhóm này đang không nhận tin đặt bàn.';
  return [
    `✅ Từ giờ nhóm này nhận tin đặt bàn mới của ${kq.chi_nhanh ?? 'Beeftown'}:`,
    '· báo ngay khi khách gửi yêu cầu (web, Messenger)',
    '· nhắc lại sau 15 phút nếu chưa ai bấm "Đã gọi xác nhận" (08:00 đến 23:00)',
    '· nhắc thêm 1 tiếng trước giờ hẹn',
    'Tắt: tag bot rồi gõ "tắt".',
  ].join('\n');
}

async function xuLyWebhook(req: Request, bimat: string, pt: PhuThuoc): Promise<Response> {
  if (!pt.token) return new Response('not configured', { status: 503 });
  if (!bangNhau(bimat, await bimatWebhook(pt.token))) {
    console.warn('[dat-ban-zalo] webhook sai bí mật');
    return new Response('forbidden', { status: 403 });
  }
  const than = await req.json().catch(() => null) as Record<string, unknown> | null;
  const ev = ((than?.result ?? than) ?? {}) as {
    event_name?: string;
    message?: { chat?: { id?: unknown; chat_type?: unknown }; from?: { id?: unknown; display_name?: unknown; is_bot?: unknown }; text?: unknown };
  };
  if (ev.event_name !== 'message.text.received') return new Response('ok');
  const m = ev.message ?? {};
  const chatId = typeof m.chat?.id === 'string' ? m.chat.id : '';
  const nguoi = typeof m.from?.id === 'string' ? m.from.id : '';
  // Mã nơi nhận kênh thông báo đẩy (0133) không bao giờ là nhóm Zalo — không cho lệnh "bật" / "tắt" đụng tới nó.
  if (!chatId || !nguoi || m.from?.is_bot === true || laPush(chatId)) return new Response('ok');
  const ten = String(m.from?.display_name ?? '').normalize('NFC').slice(0, 100);
  const text = String(m.text ?? '');

  // Mỗi tin bot gửi tính vào hạn mức tin của tháng: đã cài chủ quán thì bot chỉ trả lời chủ quán — người lạ nhắn hay tag
  // bot liên tục không làm cạn hạn mức của tin đặt bàn. Mã của họ vẫn có ở log (thêm người duyệt: nhắn bot, xem Logs).
  if (pt.nguoiDuyet.length > 0 && !pt.nguoiDuyet.includes(nguoi)) {
    console.log(`[dat-ban-zalo] bỏ qua tin của mã Zalo ${nguoi} (không có trong DAT_BAN_ZALO_CHU)`);
    return new Response('ok');
  }
  const traLoi = m.chat?.chat_type === 'GROUP'
    ? await lenhNhom(docLenh(text), text, chatId, nguoi, ten, pt)
    : `Đây là bot báo đặt bàn của Beeftown, chỉ gửi tin vào nhóm nhân viên.\nMã Zalo của ${ten || 'bạn'}: ${nguoi}`;
  const r = await pt.goiZalo('sendMessage', { chat_id: chatId, text: traLoi });
  if (!r.ok) console.error('[dat-ban-zalo] trả lời hỏng:', moTaLoi(r));
  return new Response('ok');
}

// -----------------------------------------------------------------------------
// VÀO
// -----------------------------------------------------------------------------
const json = (v: unknown, status = 200) =>
  new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export async function xuLyYeuCau(req: Request, pt: PhuThuoc): Promise<Response> {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const bimat = req.headers.get('x-bot-api-secret-token');
  if (bimat !== null) return xuLyWebhook(req, bimat, pt);

  const than = await req.json().catch(() => null) as { viec?: unknown } | null;
  if (than?.viec !== 'gui') return new Response('not found', { status: 404 });
  const kq = await chayLuot(pt);
  return json(kq, kq.ok ? 200 : 503);
}
