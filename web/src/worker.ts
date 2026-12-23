/**
 * LỐI VÀO WORKER — web + nhận hóa đơn iPOS + Cron Trigger (GĐ7a, GĐ7c)
 *
 * `fetch`:
 *   · /hook/ipos/<khóa> → xuLyHookIpos (lib/kho/ipos-hook.ts) — iPOS POST từng
 *     hóa đơn sang (webhook iPOS DW). Chặn TRƯỚC Astro vì chốt chống CSRF của
 *     Astro (security.checkOrigin) trả 403 cho POST không có Origin mà
 *     content-type kiểu form. Hook không dùng cookie.
 *   · /hook/messenger → xuLyHookMessenger (lib/messenger-hook.ts) — webhook Meta
 *     của bot Messenger đặt bàn (GET xác minh, POST sự kiện có chữ ký). Cũng
 *     chặn trước Astro: Meta không gửi Origin, hook không dùng cookie. Truyền
 *     ctx để hook trả 200 ngay và xử lý tin trong ctx.waitUntil.
 *   · /hook/vnpay-ipn → xuLyIpnVnpay (lib/vnpay-hook.ts) — VNPay báo kết quả trả tiền của đơn Mua thịt về (0115).
 *     Chặn trước Astro như hai hook trên: không cookie, không phiên người; truyền env để đọc bí mật VNPAY_*.
 *   · mọi đường dẫn khác: đúng handler mặc định của @astrojs/cloudflare.
 *   Mọi trả lời đi ra đều qua datHsts (lib/header-https.ts): Strict-Transport-Security một năm, không includeSubDomains,
 *   rồi datHeaderBaoVe: nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN (không ghi đè DENY của /noi-bo), Permissions-Policy.
 *   Đường dẫn có gạch cuối (/thuc-don/) được 301 về bản không gạch trước tất cả (lib/chuyen-huong-dau-gach.ts).
 *   File tĩnh (ảnh, CSS, phông) do lớp assets của Cloudflare phát, không qua đây — header của chúng ở web/public/_headers.
 * `scheduled`: Cron Trigger khai ở wrangler.toml `[triggers] crons` — mỗi 5 phút
 * chạy `dongBoTatCa` (lib/kho/ipos-dong-bo.ts): kéo bù hóa đơn iPOS vừa cập nhật +
 * thử lại hàng chờ. Thiếu bí mật thì chỉ ghi một dòng log; web không bị ảnh hưởng.
 * Cùng cron đó chạy SONG SONG `guiZaloTatCa` (lib/zalo-gui.ts): gửi tin Zalo ZBS
 * đến hạn. Hai việc là hai lời waitUntil riêng — cả hai không bao giờ ném lỗi,
 * và việc này hỏng / chậm không chặn việc kia.
 * Cron THỨ HAI (CRON_BAO_DONG, "2-59/5 * * * *" — lệch 2 phút) chỉ chạy
 * `baoDongTatCa` (lib/bao-dong.ts): báo khi đèn sức khỏe chuyển đỏ. Tách cron để
 * iPOS / Zalo quá tải hay treo không kéo việc báo động chết theo. Cloudflare gọi
 * `scheduled` riêng cho từng cron, `controller.cron` là đúng chuỗi trong wrangler.toml.
 * Cron THỨ BA (CRON_BAI_MOI, "5 17 * * *" — 00:05 giờ Việt Nam, 23/12/2026) chỉ chạy `baoIndexNowBaiMoi`
 * (lib/indexnow-bai-moi.ts): báo IndexNow các bài kiến thức đã duyệt tự lên trang trong ngày, không cần deploy.
 *
 * wrangler.toml khai `main = "./src/worker.ts"` (file NGUỒN — adapter chỉ tự
 * điền main khi nó vắng mặt, và build lại file này bằng Vite).
 * Chạy thử cục bộ (sau `npm run build`): `npx wrangler dev --config dist/server/wrangler.json`
 * rồi `curl "http://localhost:8787/cdn-cgi/handler/scheduled"` (xem web/KHO.md mục iPOS);
 * lượt báo động: thêm `?cron=2-59%2F5+*+*+*+*` (web/README.md mục Báo động).
 */

import { handle } from '@astrojs/cloudflare/handler';
import { dongBoTatCa } from './lib/kho/ipos-dong-bo.ts';
import { xuLyHookIpos, khoaTuDuong, DUONG_HOOK } from './lib/kho/ipos-hook.ts';
import { guiZaloTatCa } from './lib/zalo-gui.ts';
import { xuLyHookMessenger, DUONG_MESSENGER } from './lib/messenger-hook.ts';
import { baoDongTatCa, CRON_BAO_DONG } from './lib/bao-dong.ts';
import { baoIndexNowBaiMoi, CRON_BAI_MOI } from './lib/indexnow-bai-moi.ts';
import { xuLyIpnVnpay, DUONG_IPN_VNPAY } from './lib/vnpay-hook.ts';
import { datHsts, datHeaderBaoVe } from './lib/header-https.ts';
import { chuyenHuongDauGach } from './lib/chuyen-huong-dau-gach.ts';

interface NguCanh {
  waitUntil(p: Promise<unknown>): void;
}

async function xuLyYeuCau(request: Request, env: Record<string, unknown>, ctx: NguCanh): Promise<Response> {
  const duong = new URL(request.url).pathname;
  // Gạch cuối (/thuc-don/ → /thuc-don): 301 trước mọi thứ; /hook/* và /noi-bo được chừa (lib/chuyen-huong-dau-gach.ts).
  const veKhongGach = chuyenHuongDauGach(request);
  if (veKhongGach) return veKhongGach;
  if (duong.startsWith(DUONG_HOOK)) {
    const khoa = khoaTuDuong(duong);
    if (khoa === null) return new Response('Không tìm thấy', { status: 404 });
    return xuLyHookIpos(request, khoa, { env });
  }
  if (duong === DUONG_MESSENGER || duong === DUONG_MESSENGER + '/') {
    return xuLyHookMessenger(request, { env, ctx });
  }
  if (duong === DUONG_IPN_VNPAY || duong === DUONG_IPN_VNPAY + '/') {
    return xuLyIpnVnpay(request, { env });
  }
  // Kiểu của handle là Request / Env / ExecutionContext của workerd — dự án không cài kiểu đó.
  return handle(request as never, env as never, ctx as never);
}

export default {
  async fetch(request: Request, env: Record<string, unknown>, ctx: NguCanh) {
    return datHeaderBaoVe(datHsts(await xuLyYeuCau(request, env, ctx)));
  },
  async scheduled(dieuKhien: { cron?: string } | undefined, env: Record<string, unknown>, ctx: NguCanh) {
    // Cron riêng của việc báo động: chỉ chạy việc đó.
    if (dieuKhien?.cron === CRON_BAO_DONG) {
      ctx.waitUntil(baoDongTatCa(env));
      return;
    }
    // Cron thứ ba (CRON_BAI_MOI, 00:05 giờ Việt Nam): báo IndexNow các bài kiến thức tự lên trong ngày.
    if (dieuKhien?.cron === CRON_BAI_MOI) {
      ctx.waitUntil(baoIndexNowBaiMoi());
      return;
    }
    // Hai việc độc lập, chạy song song: mỗi promise một waitUntil.
    ctx.waitUntil(dongBoTatCa(env));
    ctx.waitUntil(guiZaloTatCa(env));
  },
};
