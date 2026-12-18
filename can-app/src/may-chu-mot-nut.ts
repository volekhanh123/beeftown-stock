/**
 * BEEFTOWN ĐỒNG BỘ CÂN — MÁY CHỦ CỤC BỘ (2.19, chương trình một nút: mot-nut.ts, trang mot-nut.html)
 *
 * Như may-chu.ts của Beeftown Cân: chỉ nghe 127.0.0.1, mọi yêu cầu phải mang đúng mã bí mật `?t=…`, việc chỉ gọi bằng POST.
 * Chỉ có đúng việc của chương trình một nút: đăng nhập / đăng xuất kho, đồng bộ (UngDung.dongBoMotNut), xem bước đang làm.
 * Không có cài đặt, không có việc nào khác với cân. Tách khỏi mot-nut.ts để kiểm thử được với kho giả, cân giả.
 */
import TRANG_FILE from './mot-nut.html' with { type: 'text' };
import { LoiDongBo, UngDung, cauLoi, type BuocDongBo, type KetQuaDongBo } from './nghiep-vu.ts';

// Bun nhập file .html thành chuỗi (`with { type: 'text' }`) — xem may-chu.ts.
const TRANG = TRANG_FILE as unknown as string;

/** Lần đồng bộ đang chạy (bước, lúc bắt đầu) và lần xong gần nhất từ lúc mở chương trình — trang tải lại giữa chừng vẫn thấy. */
export interface TrangThaiDongBo {
  dangChay: boolean;
  buoc: BuocDongBo | null;
  batDau: string | null;
  cuoi: ({ luc: string } & ({ ok: true; kq: KetQuaDongBo } | { ok: false; loi: string; chiTiet: string | null })) | null;
}

const json = (v: unknown, status = 200) =>
  new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const chiTietCua = (e: unknown) => (e instanceof LoiDongBo ? e.chiTiet : null);
const loi = (e: unknown) => json({ ok: false, loi: cauLoi(e), chiTiet: chiTietCua(e) });
const docThan = async (req: Request) => { try { return await req.json() as Record<string, unknown>; } catch { return {}; } };

export function moMayChuMotNut(ud: UngDung, tuy: {
  ma: string; phienBan: string;
  /** Có yêu cầu từ trang — mot-nut.ts biết cửa sổ còn mở. */
  khiCoNhip: () => void;
  /** Trang báo đóng cửa sổ. */
  khiDong: () => void;
  /** Một lần đồng bộ vừa xong (được hay hỏng) — mot-nut.ts tắt chương trình nếu cửa sổ đã đóng trong lúc chạy. */
  khiXongDongBo?: () => void;
}) {
  const MA = tuy.ma;
  const tt: TrangThaiDongBo = { dangChay: false, buoc: null, batDau: null, cuoi: null };

  const mayChu = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(req) {
      const url = new URL(req.url);
      if (req.headers.get('host') !== `127.0.0.1:${mayChu.port}` || url.searchParams.get('t') !== MA) {
        return new Response('Không được phép', { status: 403 });
      }
      // Một lần đồng bộ qua dây mất cả phút — Bun cắt yêu cầu quá 10 giây nếu không tắt hạn.
      mayChu.timeout(req, 0);
      tuy.khiCoNhip();
      const p = url.pathname;
      try {
        if (req.method === 'GET' && p === '/') {
          return new Response(TRANG, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
        }
        if (req.method !== 'POST') return new Response('Sai cách gọi', { status: 405 });
        switch (p) {
          case '/api/nhip': return json({ ok: true });
          case '/api/dong': tuy.khiDong(); return json({ ok: true });
          case '/api/trang-thai': {
            let nguoi = null, loiKho: string | null = null;
            try {
              const nd = await ud.nguoiDung();
              if (nd) nguoi = { hoTen: nd.hoTen, chiNhanh: nd.chiNhanh?.ten ?? null };
            } catch (e) { loiKho = cauLoi(e); }
            return json({ ok: true, phienBan: tuy.phienBan, nguoi, loiKho, dongBo: tt });
          }
          case '/api/tien-do': return json({ ok: true, ...tt });
          case '/api/dang-nhap': {
            const b = await docThan(req);
            const nd = await ud.dangNhap(String(b.email ?? ''), String(b.matKhau ?? ''));
            return json({ ok: true, nguoi: { hoTen: nd.hoTen, chiNhanh: nd.chiNhanh?.ten ?? null } });
          }
          case '/api/dang-xuat':
            if (tt.dangChay) return json({ ok: false, loi: 'Đang đồng bộ, chờ xong rồi hãy đăng xuất.', chiTiet: null });
            await ud.dangXuat();
            return json({ ok: true });
          case '/api/dong-bo': {
            if (tt.dangChay) return json({ ok: false, loi: 'Đang đồng bộ rồi, chờ lần này xong.', chiTiet: null });
            tt.dangChay = true; tt.buoc = null; tt.batDau = new Date().toISOString();
            try {
              const kq = await ud.dongBoMotNut((b) => { tt.buoc = b; });
              tt.cuoi = { luc: new Date().toISOString(), ok: true, kq };
              return json({ ok: true, ...kq });
            } catch (e) {
              tt.cuoi = { luc: new Date().toISOString(), ok: false, loi: cauLoi(e), chiTiet: chiTietCua(e) };
              return loi(e);
            } finally {
              tt.dangChay = false; tt.buoc = null; tt.batDau = null;
              tuy.khiXongDongBo?.();
            }
          }
          default: return new Response('Không có', { status: 404 });
        }
      } catch (e) {
        return loi(e);
      }
    },
  });
  return { mayChu, dangDongBo: () => tt.dangChay };
}
