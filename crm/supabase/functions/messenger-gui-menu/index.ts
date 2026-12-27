// messenger-gui-menu — Edge Function của Supabase (project Beeftown): nhân viên trả lời khách bằng câu trả lời mẫu "menu"
// trong hộp thư Trang Facebook → hàm gửi nốt các trang menu (ảnh) cho đúng khách đó, một lần (0134).
// Từ 0138 thêm bot trả lời khách (bot.ts) — mặc định TẮT, chỉ người chạy thử được trả lời (mess_cau_hinh.thu_den).
// Phần xử lý nằm ở xu-ly.ts và bot.ts (Node chạy được trong kiểm thử); file này chỉ nối Deno, bí mật và
// EdgeRuntime.waitUntil. messenger.ts, gio-vn.ts, messenger-anon.ts, loi-database.ts là BẢN CHÉP của web/src/lib.
//
// Bí mật (Supabase → Edge Functions → Secrets — Khánh tự đặt, không ghi vào repo, chat hay log):
//   MESSENGER_APP_SECRET    App Secret của Meta App nhận webhook (kiểm chữ ký X-Hub-Signature-256).
//   MESSENGER_PAGE_TOKEN    Page Access Token của Trang Beeftown (quyền pages_messaging) — để gửi ảnh.
//   MESSENGER_VERIFY_TOKEN  chuỗi ngẫu nhiên ≥ 32 ký tự tự đặt, dán y hệt vào ô "Verify token" của webhook trên Meta.
// Supabase tự cấp: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (không có thì khóa bí mật mới SUPABASE_SECRET_KEYS),
// SUPABASE_ANON_KEY (không có thì SUPABASE_PUBLISHABLE_KEYS) — bot đặt bàn, tra cứu bằng khóa anon như website.
// Thiếu cái nào: hàm trả 503 "chua_cai" và không làm gì.
// Deploy với verify_jwt = false: webhook của Meta không mang khóa Supabase — hàm tự kiểm chữ ký bằng App Secret.
// Cách cài, đưa ảnh lên, nối webhook và thử: web/README.md, mục "Gửi đủ menu qua Messenger".
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { xuLyYeuCau } from './xu-ly.ts';
import { xuLyTinBot } from './bot.ts';

const bien = (ten: string) => Deno.env.get(ten)?.trim() ?? '';

/** Khóa Supabase tự cấp: bản JWT cũ, không có thì khóa đầu tiên trong JSON của bộ khóa mới. */
function khoa(tenCu: string, tenMoi: string): string {
  const cu = bien(tenCu);
  if (cu) return cu;
  try {
    const moi = JSON.parse(Deno.env.get(tenMoi) ?? '{}') as Record<string, unknown>;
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
  khoaDb: khoa('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEYS'),
  khoaAnon: khoa('SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEYS'),
  bot: xuLyTinBot,
  fetch,
  chayNen,
};

Deno.serve(req => xuLyYeuCau(req, pt));
