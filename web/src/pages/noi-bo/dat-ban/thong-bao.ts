/**
 * POST /noi-bo/dat-ban/thong-bao — ô "Thông báo" của màn Đặt bàn gọi (fetch, FormData): bật, tắt, gửi thử thông báo
 * đẩy trên máy này (0133; logic ở lib/thong-bao-day.ts). Middleware đã bắt đăng nhập; hàm database tự kiểm vai (chỉ
 * vai đọc được đặt bàn). checkOrigin của Astro chặn form gửi từ trang khác.
 *
 * Gửi thử: ghi yêu cầu vào database rồi nhắc Edge Function dat-ban-zalo chạy một lượt ngay (hàm đó ai gọi cũng chỉ gửi
 * đúng tin đã xếp — web/README.md, "Ai gọi được hàm"); nhắc hỏng thì lượt mỗi phút gửi. Việc nhắc giao cho waitUntil
 * của Worker để trả lời không phải chờ.
 */
import type { APIRoute } from 'astro';
import { xuLyThongBao } from '../../../lib/thong-bao-day';
import { diaChiHamSupabase } from '../../../lib/noi-dung';

export const POST: APIRoute = async ({ request, locals }) => {
  const phien = locals.phien;
  if (!phien) return Response.json({ ok: false, ly_do: 'quyen' }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const nguCanh = (locals as { cfContext?: { waitUntil?(viec: Promise<unknown>): void } }).cfContext;
  const kq = await xuLyThongBao(form, phien.client, () => {
    const url = diaChiHamSupabase('dat-ban-zalo');
    if (!url) return;
    const viec = fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ viec: 'gui' }),
      signal: AbortSignal.timeout(25_000),
    }).then(r => r.body?.cancel()).catch(() => {});
    nguCanh?.waitUntil?.(viec);
  });
  return Response.json(kq, { status: kq.ok ? 200 : kq.ly_do === 'loi' ? 503 : 400 });
};

export const GET: APIRoute = ({ redirect }) => redirect('/noi-bo/dat-ban', 302);
