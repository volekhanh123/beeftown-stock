/**
 * THÔNG BÁO ĐẨY ĐẶT BÀN TRÊN ĐIỆN THOẠI NHÂN VIÊN (0133, Khánh 11/12/2026)
 * =======================================================================
 *
 * "Cần làm cả như cái hộp lead bên gsnoibo ấy… ở đây cũng có thể tạo shortcut điện thoại để làm vậy." Nhân viên thêm
 * /noi-bo/dat-ban ra màn hình chính (manifest /dat-ban-app.json), bấm "Bật thông báo"; khách gửi yêu cầu đặt bàn
 * là điện thoại báo như tin nhắn, kể cả lúc tắt màn hình. Edge Function dat-ban-zalo gửi (crm/supabase/functions/
 * dat-ban-zalo/day.ts); service worker /dat-ban-sw.js hiện tin.
 *
 * File này dùng cho cả hai phía, không đụng DOM, không đụng Astro — kiểm thử Node gọi thẳng được
 * (crm/test/test-dat-ban-thong-bao-day-web.mjs):
 *   · chonO        — ô "Thông báo" hiện gì, theo máy, trình duyệt, quyền thông báo của máy.
 *   · docMayGui    — đọc đăng ký máy trình duyệt gửi lên (kiểm trước khi tới database; database kiểm lại).
 *   · xuLyThongBao — POST /noi-bo/dat-ban/thong-bao: bật, tắt, gửi thử.
 *
 * iPhone (iOS 16.4 trở lên): CHỈ trang đã thêm ra màn hình chính bằng Safari mới nhận được thông báo — trong tab Safari
 * thì không có PushManager. App trên màn hình chính có phiên đăng nhập riêng: thêm xong phải đăng nhập lại một lần.
 * Android: Chrome nhận ngay trong tab; nút "Cài app" (beforeinstallprompt) chỉ cho tiện.
 */

/** Trình duyệt đang mở trang, đọc từ userAgent và vài khả năng của máy. */
export interface MayTrinhDuyet {
  ios: boolean;
  /** Đang mở như app (từ màn hình chính). */
  dungRieng: boolean;
  /** Mở trong ứng dụng khác (Zalo, Facebook, Messenger, Instagram, Line). */
  trongApp: boolean;
  /** iPhone + Safari thật (không phải Chrome / Firefox / Edge / Google trên iPhone, không phải trong app). */
  safari: boolean;
  /** Có đủ serviceWorker, PushManager, Notification. */
  hoTro: boolean;
}

export function docTrinhDuyet(ua: string, kn: { dungRieng: boolean; coSW: boolean; coPush: boolean; coThongBao: boolean;
  chamNhieu?: number; nenTang?: string }): MayTrinhDuyet {
  // iPad đời mới tự xưng Macintosh; phân biệt bằng màn cảm ứng.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (kn.chamNhieu ?? 0) > 1);
  const trongApp = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\//i.test(ua);
  const safari = ios && !trongApp && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
  return { ios, dungRieng: kn.dungRieng, trongApp, safari, hoTro: kn.coSW && kn.coPush && kn.coThongBao };
}

/** Các trạng thái của ô "Thông báo" trên màn Đặt bàn. */
export type ODay =
  | 'chua_san_sang'   // chưa có khóa VAPID: hàm dat-ban-zalo chưa chạy lượt nào
  | 'mo_safari'       // iPhone, đang ở trình duyệt khác / trong app: mở bằng Safari
  | 'them_man_hinh'   // iPhone Safari: thêm ra màn hình chính rồi mở từ đó
  | 'cap_nhat_ios'    // iPhone, mở từ màn hình chính mà vẫn không có thông báo: iOS cũ
  | 'doi_trinh_duyet' // máy khác, trình duyệt không hỗ trợ (thường là trong app): mở bằng Chrome
  | 'bi_chan'         // máy đã chặn thông báo của trang
  | 'moi'             // chưa hỏi: nút "Bật thông báo"
  | 'bat_lai';        // đã cho phép: tự đăng ký lại (cập nhật khóa máy), rồi hiện "đã bật"

/** Quyền thông báo của trình duyệt (Notification.permission). */
export type QuyenThongBao = 'default' | 'granted' | 'denied';

export function chonO(m: MayTrinhDuyet, quyen: QuyenThongBao | null, coKhoa: boolean): ODay {
  if (!m.hoTro) {
    if (m.ios && !m.dungRieng) return m.safari ? 'them_man_hinh' : 'mo_safari';
    if (m.ios) return 'cap_nhat_ios';
    return 'doi_trinh_duyet';
  }
  if (!coKhoa) return 'chua_san_sang';
  if (quyen === 'denied') return 'bi_chan';
  if (quyen === 'granted') return 'bat_lai';
  return 'moi';
}

/** Đăng ký máy (PushSubscription.toJSON()) đã kiểm. */
export interface MayGui { endpoint: string; p256dh: string; auth: string }

const LA_KHOA_MAY = /^B[A-Za-z0-9_-]{86}$/;
const LA_AUTH = /^[A-Za-z0-9_-]{22}$/;

/**
 * Đọc chuỗi JSON đăng ký máy. Chỉ địa chỉ https của dịch vụ đẩy thật (cùng danh sách với ràng buộc
 * dat_ban_push_may_dia_chi của 0133 và diaChiDayHopLe của Edge Function); khóa đúng độ dài. Sai thì null.
 */
export function docMayGui(chuoi: unknown): MayGui | null {
  if (typeof chuoi !== 'string' || chuoi.length > 2000) return null;
  let j: unknown;
  try { j = JSON.parse(chuoi); } catch { return null; }
  const o = j as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  const endpoint = o?.endpoint, p256dh = o?.keys?.p256dh, auth = o?.keys?.auth;
  if (typeof endpoint !== 'string' || typeof p256dh !== 'string' || typeof auth !== 'string') return null;
  // Trình duyệt có thể gửi base64url còn dấu '=': bỏ cho khớp mẫu của database.
  const k = p256dh.replace(/=+$/, ''), a = auth.replace(/=+$/, '');
  if (!diaChiDayHopLe(endpoint) || !LA_KHOA_MAY.test(k) || !LA_AUTH.test(a)) return null;
  return { endpoint, p256dh: k, auth: a };
}

/** Cùng luật với diaChiDayHopLe của Edge Function (crm/supabase/functions/dat-ban-zalo/day.ts). */
export function diaChiDayHopLe(s: unknown): boolean {
  try {
    const u = new URL(String(s));
    const h = u.hostname;
    return u.protocol === 'https:' && !u.port && !u.username && String(s).length <= 800 && (
      h === 'fcm.googleapis.com' || h === 'web.push.apple.com' || h.endsWith('.push.apple.com')
      || h.endsWith('.push.services.mozilla.com') || h.endsWith('.notify.windows.com'));
  } catch {
    return false;
  }
}

/** base64url → byte (khóa công khai VAPID cho pushManager.subscribe). */
export function tuB64u(s: string): Uint8Array<ArrayBuffer> {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '==='.slice((t.length + 3) % 4));
  const ra = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) ra[i] = bin.charCodeAt(i);
  return ra;
}

/** Hai khóa (byte) có giống nhau không — đăng ký cũ của máy có dùng khóa VAPID hiện tại không. */
export function cungKhoa(a: ArrayBuffer | Uint8Array | null | undefined, b: Uint8Array): boolean {
  if (!a) return false;
  const x = a instanceof Uint8Array ? a : new Uint8Array(a);
  return x.length === b.length && x.every((v, i) => v === b[i]);
}

// -----------------------------------------------------------------------------
// MÁY CHỦ — POST /noi-bo/dat-ban/thong-bao
// -----------------------------------------------------------------------------
export type LyDo = 'quyen' | 'chua_khoa' | 'sai_may' | 'chua_dang_ky' | 'sai_lenh' | 'loi';
export interface TraLoiThongBao { ok: boolean; ly_do?: LyDo; so_may?: number }

/** Chỉ phần client Supabase cần dùng (client của người đang đăng nhập — hàm database tự kiểm vai). */
export interface ClientRpc {
  rpc(ten: string, thamSo: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }>;
}

/**
 * lam = dang_ky (may = JSON đăng ký máy, ua), huy (endpoint), thu (endpoint). Không ném lỗi: database hỏng → ly_do
 * 'loi'. thu xong thì goiHam() (nếu có) nhắc Edge Function chạy một lượt ngay — không có thì lượt mỗi phút gửi.
 */
export async function xuLyThongBao(form: FormData | null, client: ClientRpc,
  goiHam?: () => void): Promise<TraLoiThongBao> {
  const lam = String(form?.get('lam') ?? '');
  try {
    if (lam === 'dang_ky') {
      const may = docMayGui(form?.get('may'));
      if (!may) return { ok: false, ly_do: 'sai_may' };
      const ua = String(form?.get('ua') ?? '').slice(0, 200) || null;
      const { data, error } = await client.rpc('dat_ban_push_dang_ky',
        { p_endpoint: may.endpoint, p_p256dh: may.p256dh, p_auth: may.auth, p_ua: ua });
      return docKetQua(data, error);
    }
    if (lam === 'huy' || lam === 'thu') {
      const endpoint = String(form?.get('endpoint') ?? '');
      if (!diaChiDayHopLe(endpoint)) return { ok: false, ly_do: 'sai_may' };
      const { data, error } = lam === 'huy'
        ? await client.rpc('dat_ban_push_huy', { p_endpoint: endpoint })
        : await client.rpc('dat_ban_push_thu', { p_endpoint: endpoint });
      const kq = docKetQua(data, error);
      if (lam === 'thu' && kq.ok) goiHam?.();
      return kq;
    }
    return { ok: false, ly_do: 'sai_lenh' };
  } catch {
    return { ok: false, ly_do: 'loi' };
  }
}

const LY_DO: readonly LyDo[] = ['quyen', 'chua_khoa', 'sai_may', 'chua_dang_ky', 'sai_lenh', 'loi'];
function docKetQua(data: unknown, error: { message: string } | null): TraLoiThongBao {
  if (error) return { ok: false, ly_do: 'loi' };
  const d = data as { ok?: unknown; ly_do?: unknown; so_may?: unknown } | null;
  // {} = người không được nhận (hàm database trả rỗng như mọi hàm definer khác).
  if (d && typeof d === 'object' && Object.keys(d).length === 0) return { ok: false, ly_do: 'quyen' };
  if (d?.ok === true) return typeof d.so_may === 'number' ? { ok: true, so_may: d.so_may } : { ok: true };
  return { ok: false, ly_do: LY_DO.includes(d?.ly_do as LyDo) ? d!.ly_do as LyDo : 'loi' };
}
