// dat-ban-zalo — Edge Function của Supabase (project Beeftown, bzfzutyuqwxjarlsmgjt): bot Zalo "Beeftown Đặt bàn" báo
// yêu cầu đặt bàn vào nhóm Zalo nhân viên (0132). Phần xử lý nằm ở xu-ly.ts (Node chạy được trong kiểm thử); file này
// chỉ nối Deno, Zalo và database.
//
// Bí mật (Supabase → Edge Functions → Secrets — Khánh tự đặt, không ghi vào repo, chat hay log):
//   DAT_BAN_ZALO_BOT_TOKEN  token của bot "Beeftown Đặt bàn" (Zalo Bot Creator). KHÔNG dùng token của bot dịch.
//   DAT_BAN_ZALO_CHU        mã Zalo được bật / tắt nhóm, cách nhau dấu phẩy (bot trả mã này khi người chưa có quyền gõ "bật").
// Supabase tự cấp: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Tùy chọn: DAT_BAN_ZALO_TRANG (mặc định https://beeftown.vn/noi-bo/dat-ban — đường dẫn cuối mỗi tin).
// Deploy với verify_jwt = false (như zalo-translate, tro-ly-trang): webhook của Zalo không mang khóa Supabase — hàm tự
// kiểm header X-Bot-Api-Secret-Token. Lượt gửi (pg_cron gọi mỗi phút) chỉ gửi tin database đã xếp.
// Cách cài và deploy: web/README.md, mục "Báo đặt bàn vào nhóm Zalo".
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { taoGoiZalo, xuLyYeuCau, type Rpc } from './xu-ly.ts';

const token = Deno.env.get('DAT_BAN_ZALO_BOT_TOKEN')?.trim() ?? '';
const nguoiDuyet = (Deno.env.get('DAT_BAN_ZALO_CHU') ?? '').split(',').map(s => s.trim()).filter(Boolean);
const urlDb = (Deno.env.get('SUPABASE_URL')?.trim() ?? '').replace(/\/+$/, '');
/** Khóa service_role: bản JWT cũ (SUPABASE_SERVICE_ROLE_KEY), không có thì khóa bí mật mới (SUPABASE_SECRET_KEYS). */
function khoaDichVu(): string {
  const cu = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();
  if (cu) return cu;
  try {
    const moi = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, unknown>;
    const k = Object.values(moi).find(v => typeof v === 'string' && v.trim());
    return typeof k === 'string' ? k.trim() : '';
  } catch { return ''; }
}
const khoaDb = khoaDichVu();

/** PostgREST /rest/v1/rpc bằng khóa service_role (chỉ bốn hàm dat_ban_zalo_* của 0132). */
const rpc: Rpc | null = urlDb && khoaDb
  ? async (ten, thamSo) => {
      const res = await fetch(`${urlDb}/rest/v1/rpc/${ten}`, {
        method: 'POST',
        // Khóa JWT cũ đi cả hai đầu; khóa bí mật mới (sb_secret_…) chỉ đi ở apikey.
        headers: { 'Content-Type': 'application/json', apikey: khoaDb, ...(khoaDb.startsWith('eyJ') ? { Authorization: `Bearer ${khoaDb}` } : {}) },
        body: JSON.stringify(thamSo),
        signal: AbortSignal.timeout(8_000),
      });
      const data = await res.json().catch(() => null);
      return res.ok ? { data, error: null } : { data: null, error: { message: `${res.status} ${data?.code ?? ''} ${data?.message ?? ''}`.trim() } };
    }
  : null;

Deno.serve(req => xuLyYeuCau(req, {
  token,
  nguoiDuyet,
  urlHam: `${urlDb}/functions/v1/dat-ban-zalo`,
  trangDatBan: Deno.env.get('DAT_BAN_ZALO_TRANG')?.trim() || undefined,
  rpc,
  goiZalo: taoGoiZalo(token, fetch),
}));
