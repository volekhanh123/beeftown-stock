/**
 * Kiểm thử không bao giờ nói chuyện với máy thật trong mạng (cân thật của quán, máy in…).
 *
 * Vì sao: 05/12/2026 lúc 00:12 và 00:15, `npx bun test/thu.ts` chạy trên máy tính đang nối WiFi của quán. Test 6b3 (Việc
 * ghi xuống cân chạy lần lượt) chỉ giả cổng 33571, không giả cổng hai chiều: địa chỉ mặc định 192.168.1.22 không trả lời
 * nên chương trình dò cả WiFi (tim-can.ts), thấy cân THẬT ở 192.168.1.6, ghi PLU 1, 2 của kho giả và mẫu tem 28 giả xuống cân
 * thật (đã khôi phục từ file gốc của Beeftown Cân cùng đêm). Trên máy CI không có cân nên không thấy.
 *
 * Nạp file này TRƯỚC mọi import khác (thu.ts, xem-giao-dien.ts) và bằng `bun --preload` cho tiến trình con chạy src/main.ts:
 * - Kết nối TCP tới địa chỉ không phải máy này (127.x, ::1, localhost) bị từ chối ngay (ECONNREFUSED, như không có cân).
 * - Gói UDP gửi tới địa chỉ khác máy này (kể cả gửi quảng bá) bị bỏ; gói UDP từ máy khác không tới chương trình.
 * - fetch tới máy khác (kho thật…) lỗi như mất mạng.
 * Kiểm thử nào cần "cân ở 192.168.1.x" thì giả bằng `taoSocket` / cân giả ở 127.0.0.1 như các test 6b.
 */
import * as dgram from 'node:dgram';
import * as net from 'node:net';

/** Địa chỉ của chính máy này. */
export function laMayNay(h: unknown): boolean {
  if (typeof h !== 'string') return false;
  const d = h.trim().toLowerCase();
  return d === 'localhost' || d === '::1' || /^127\./.test(d) || /^::ffff:127\./.test(d);
}

/** Các địa chỉ đã bị chặn (để in cuối thu.ts). */
export const daChan: string[] = [];

type KetNoi = typeof net.Socket.prototype.connect;
const g = globalThis as { __beeftownChanMang?: boolean };
if (!g.__beeftownChanMang) {
  g.__beeftownChanMang = true;

  const ketNoiGoc: KetNoi = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (this: net.Socket, ...a: unknown[]) {
    // net.createConnection của Bun gọi connect với dạng đã chuẩn hoá [[tuỳ chọn, cb]] — phải đọc cả dạng đó.
    const [dau, hai] = Array.isArray(a[0]) ? (a[0] as unknown[]) : a;
    let host: unknown;
    if (dau && typeof dau === 'object') {
      if ((dau as { path?: unknown }).path) return (ketNoiGoc as (...x: unknown[]) => net.Socket).apply(this, a);   // ống
      host = (dau as { host?: unknown }).host ?? 'localhost';
    } else if (typeof dau === 'string' && !/^\d+$/.test(dau)) {
      return (ketNoiGoc as (...x: unknown[]) => net.Socket).apply(this, a);   // connect(path)
    } else host = typeof hai === 'string' ? hai : 'localhost';
    if (laMayNay(host)) return (ketNoiGoc as (...x: unknown[]) => net.Socket).apply(this, a);
    daChan.push(`tcp ${String(host)}`);
    const loi = Object.assign(new Error(`connect ECONNREFUSED ${String(host)} (kiểm thử chặn mạng thật — test/chan-mang-that.ts)`),
      { code: 'ECONNREFUSED' });
    process.nextTick(() => this.destroy(loi));
    return this;
  } as KetNoi;

  const guiGoc = dgram.Socket.prototype.send;
  dgram.Socket.prototype.send = function (this: dgram.Socket, ...a: unknown[]) {
    // send(msg, cổng, địa chỉ?, cb?) hay send(msg, offset, length, cổng, địa chỉ?, cb?)
    const dangDai = typeof a[1] === 'number' && typeof a[2] === 'number' && typeof a[3] === 'number';
    const diaChi = dangDai ? a[4] : a[2];
    const cb = a.find(x => typeof x === 'function') as ((e: Error | null, n?: number) => void) | undefined;
    if (typeof diaChi === 'string' && !laMayNay(diaChi)) {
      daChan.push(`udp ${diaChi}`);
      if (cb) process.nextTick(() => cb(null, 0));   // như đã gửi mà không ai trả lời
      return;
    }
    return (guiGoc as (...x: unknown[]) => void).apply(this, a);
  } as typeof dgram.Socket.prototype.send;

  // fetch ra ngoài máy này (kho thật https://beeftown.vn, GitHub…) — như mất mạng. Kiểm thử dùng kho giả ở 127.0.0.1.
  const fetchGoc = globalThis.fetch;
  globalThis.fetch = Object.assign(function (dauVao: string | URL | Request, tuy?: RequestInit) {
    const url = typeof dauVao === 'string' ? dauVao : dauVao instanceof URL ? dauVao.href : dauVao.url;
    let host = '';
    try { host = new URL(url).hostname.replace(/^\[|\]$/g, ''); } catch { /* đường dẫn tương đối: để fetch tự báo lỗi */ }
    if (host && !laMayNay(host)) {
      daChan.push(`fetch ${host}`);
      return Promise.reject(new TypeError(`fetch failed: ${host} (kiểm thử chặn mạng thật — test/chan-mang-that.ts)`));
    }
    return fetchGoc(dauVao, tuy);
  }, fetchGoc) as typeof fetch;

  const phatGoc = dgram.Socket.prototype.emit;
  dgram.Socket.prototype.emit = function (this: dgram.Socket, ten: string | symbol, ...a: unknown[]) {
    if (ten === 'message' && !laMayNay((a[1] as { address?: unknown } | undefined)?.address)) return false;   // gói từ máy khác
    return (phatGoc as (...x: unknown[]) => boolean).call(this, ten, ...a);
  } as typeof dgram.Socket.prototype.emit;
}
