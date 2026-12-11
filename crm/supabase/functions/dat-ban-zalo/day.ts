/**
 * dat-ban-zalo — THÔNG BÁO ĐẨY (Web Push) tới điện thoại nhân viên (0133, Khánh 11/12/2026)
 * =========================================================================================
 *
 * Không thư viện: mã hóa nội dung theo RFC 8291 (aes128gcm), ký VAPID theo RFC 8292 (ES256), chỉ dùng WebCrypto — chạy
 * được cả trong Deno (Edge Function) lẫn Node (kiểm thử). Chép từ Hộp lead của Green Speed (gsnoibo.com/lead,
 * _cloudflare/src/thongbao.ts — đã thử thật trên iPhone 13/11/2026), đổi tên cho đúng việc ở đây.
 *
 * Khóa VAPID do hàm tự tạo ở lượt đầu, cất ở dat_ban_push_khoa (0133) — không có bí mật nào phải đặt tay. Đổi khóa =
 * mọi máy phải bấm "Bật thông báo" lại.
 *
 * Nội dung đẩy có tên khách (Khánh 11/12/2026), KHÔNG có số điện thoại, dịp, ghi chú: tin hiện trên màn hình khóa, ai
 * cầm máy cũng đọc được. Bấm vào mới mở /noi-bo/dat-ban (phải đăng nhập). Nội dung mã hóa đầu-cuối: dịch vụ đẩy không đọc được.
 */

const enc = new TextEncoder();

export const b64u = (b: Uint8Array): string => {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export function tuB64u(s: string): Uint8Array {
  const t = String(s).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
const noi = (...ds: Uint8Array[]) => {
  const out = new Uint8Array(ds.reduce((n, d) => n + d.length, 0));
  let i = 0;
  for (const d of ds) { out.set(d, i); i += d.length; }
  return out;
};
async function hmac(khoa: Uint8Array, du: Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey('raw', khoa, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, du));
}

/** Mã hóa một tin đẩy (RFC 8291). salt / khóa máy chủ chỉ truyền vào khi kiểm theo số mẫu của RFC. */
export async function maHoaPush(noiDung: Uint8Array, uaPub: Uint8Array, authSecret: Uint8Array,
  thu?: { salt: Uint8Array; asPriv: CryptoKey; asPub: Uint8Array }): Promise<Uint8Array> {
  let asPriv: CryptoKey, asPub: Uint8Array;
  if (thu) { asPriv = thu.asPriv; asPub = thu.asPub; } else {
    const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
    asPriv = kp.privateKey;
    asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey) as ArrayBuffer);
  }
  const salt = thu?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, asPriv, 256));
  const prkKey = await hmac(authSecret, ecdh);
  const keyInfo = noi(enc.encode('WebPush: info\0'), uaPub, asPub);
  const ikm = await hmac(prkKey, noi(keyInfo, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, enc.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, enc.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ma = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, noi(noiDung, new Uint8Array([2]))));
  const dau = new Uint8Array(21);
  dau.set(salt, 0);
  new DataView(dau.buffer).setUint32(16, 4096);
  dau[20] = asPub.length;
  return noi(dau, asPub, ma);
}

export interface KhoaVapid { priv: CryptoKey; pub: Uint8Array }

/** JWK riêng (có d, x, y) → khóa ký + khóa công khai dạng thô (65 byte, trình duyệt cần khi đăng ký). */
export async function docKhoaVapid(jwk: unknown): Promise<KhoaVapid | null> {
  try {
    const j = (typeof jwk === 'string' ? JSON.parse(jwk) : jwk) as JsonWebKey | null;
    if (!j || !j.d || !j.x || !j.y) return null;
    const priv = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: j.d, x: j.x, y: j.y },
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    return { priv, pub: noi(new Uint8Array([4]), tuB64u(j.x), tuB64u(j.y)) };
  } catch {
    return null;
  }
}

/** Khóa VAPID mới: JWK riêng (để cất) + khóa công khai base64url (để trình duyệt đăng ký). */
export async function taoKhoaVapid(): Promise<{ rieng: JsonWebKey; congKhai: string }> {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair;
  const j = await crypto.subtle.exportKey('jwk', kp.privateKey) as JsonWebKey;
  const rieng: JsonWebKey = { kty: 'EC', crv: 'P-256', d: j.d, x: j.x, y: j.y };
  return { rieng, congKhai: b64u(noi(new Uint8Array([4]), tuB64u(j.x!), tuB64u(j.y!))) };
}

/** Người gửi ghi trong VAPID (RFC 8292: https hay mailto). Apple từ chối khi thiếu. */
export const NGUOI_GUI_VAPID = 'https://beeftown.vn/noi-bo/dat-ban';

/** Tiêu đề Authorization VAPID (RFC 8292) cho một dịch vụ đẩy. */
export async function vapid(endpoint: string, khoa: KhoaVapid, now: number): Promise<string> {
  const dau = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const than = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600,
    sub: NGUOI_GUI_VAPID })));
  const ky = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, khoa.priv, enc.encode(`${dau}.${than}`)));
  return `vapid t=${dau}.${than}.${b64u(ky)}, k=${b64u(khoa.pub)}`;
}

/**
 * Chỉ địa chỉ của dịch vụ đẩy thật (trình duyệt đưa) — hàm không bao giờ bị trỏ đi gọi chỗ khác. Cùng danh sách với
 * ràng buộc dat_ban_push_may_dia_chi của 0133.
 */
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

export interface MayNhan { endpoint: string; p256dh: string; auth: string }
export interface TinDay { title: string; body: string; url: string; tag: string }

/**
 * Đẩy một tin tới một máy. ttlGiay: dịch vụ đẩy giữ tin bao lâu khi máy không nhận được (xu-ly.ts, ttlDay). Trả mã HTTP của dịch vụ đẩy (201 = đã nhận; 404 / 410 = máy đã hủy đăng ký), 0 = không tới
 * được (mạng, hết giờ, địa chỉ lạ). Không bao giờ ném lỗi.
 */
export async function dayMot(f: typeof fetch, may: MayNhan, tin: TinDay, khoa: KhoaVapid, now: number,
  hetGioMs = 8_000, ttlGiay = 1800): Promise<number> {
  if (!diaChiDayHopLe(may.endpoint)) return 0;
  try {
    const than = await maHoaPush(enc.encode(JSON.stringify(tin)), tuB64u(may.p256dh), tuB64u(may.auth));
    const r = await f(may.endpoint, {
      method: 'POST',
      headers: {
        Authorization: await vapid(may.endpoint, khoa, now), 'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream', TTL: String(Math.max(0, Math.round(ttlGiay))), Urgency: 'high',
      },
      body: than,
      signal: AbortSignal.timeout(hetGioMs),
    });
    await r.body?.cancel().catch(() => {});
    return r.status;
  } catch {
    return 0;
  }
}
