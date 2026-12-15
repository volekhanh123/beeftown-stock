// messenger-gui-menu — Edge Function của Supabase (project Beeftown): nhân viên trả lời khách bằng câu trả lời mẫu "menu"
// trong hộp thư Trang Facebook → hàm gửi nốt các trang menu (ảnh) cho đúng khách đó, một lần (0134).
// Phần xử lý nằm ở xu-ly.ts (Node chạy được trong kiểm thử); file này chỉ nối Deno, bí mật và EdgeRuntime.waitUntil.
//
// Bí mật (Supabase → Edge Functions → Secrets — Khánh tự đặt, không ghi vào repo, chat hay log):
//   MESSENGER_APP_SECRET    App Secret của Meta App nhận webhook (kiểm chữ ký X-Hub-Signature-256).
//   MESSENGER_PAGE_TOKEN    Page Access Token của Trang Beeftown (quyền pages_messaging) — để gửi ảnh.
//   MESSENGER_VERIFY_TOKEN  chuỗi ngẫu nhiên ≥ 32 ký tự tự đặt, dán y hệt vào ô "Verify token" của webhook trên Meta.
// Supabase tự cấp: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (không có thì khóa bí mật mới SUPABASE_SECRET_KEYS).
// Thiếu cái nào: hàm trả 503 "chua_cai" và không làm gì.
// Deploy với verify_jwt = false: webhook của Meta không mang khóa Supabase — hàm tự kiểm chữ ký bằng App Secret.
// Cách cài, đưa ảnh lên, nối webhook và thử: web/README.md, mục "Gửi đủ menu qua Messenger".
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { xuLyYeuCau } from './xu-ly.ts';

const bien = (ten: string) => Deno.env.get(ten)?.trim() ?? '';

/** Khóa service_role: bản JWT cũ (SUPABASE_SERVICE_ROLE_KEY), không có thì khóa bí mật mới (SUPABASE_SECRET_KEYS). */
function khoaDichVu(): string {
  const cu = bien('SUPABASE_SERVICE_ROLE_KEY');
  if (cu) return cu;
  try {
    const moi = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, unknown>;
    const k = Object.values(moi).find(v => typeof v === 'string' && v.trim());
    return typeof k === 'string' ? k.trim() : '';
  } catch { return ''; }
}

/** Trả 200 cho Meta ngay, gửi ảnh sau. Không có EdgeRuntime (chạy thử ngoài Supabase) → xuLyYeuCau tự chờ gửi xong. */
const edge = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
const chayNen = typeof edge?.waitUntil === 'function' ? (p: Promise<unknown>) => edge.waitUntil!(p) : null;

const pt = {
  appSecret: bien('MESSENGER_APP_SECRET'),
  pageToken: bien('MESSENGER_PAGE_TOKEN'),
  verifyToken: bien('MESSENGER_VERIFY_TOKEN'),
  urlDb: bien('SUPABASE_URL').replace(/\/+$/, ''),
  khoaDb: khoaDichVu(),
  fetch,
  chayNen,
};

Deno.serve(req => xuLyYeuCau(req, pt));
