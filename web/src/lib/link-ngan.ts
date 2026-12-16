/**
 * LINK NGẮN CHO TIỂU SỬ MẠNG XÃ HỘI (Khánh 12/12/2026: link đặt bàn có utm "dài vậy nhìn chán lắm").
 *
 * beeftown.vn/tiktok chuyển (302) sang /dat-ban?utm_source=tiktok&utm_medium=social&utm_campaign=bio. Khách thấy một
 * link gọn mang tên Beeftown; trang đặt bàn vẫn nhận đủ ba khóa nguồn (nguonTuDiaChi, lib/dat-ban.ts), nên hộp thư
 * /noi-bo/dat-ban ghi "TikTok · bio" và GA4 ghi nguồn tiktok / social.
 *
 * - 302, không 301: trình duyệt không nhớ mãi, nên đổi trang đích sau này chỉ cần sửa bảng dưới đây rồi deploy.
 * - Đích cố định trong mã, không đọc gì từ địa chỉ khách gõ: không có lỗ open-redirect, không mang tham số lạ theo.
 * - Mỗi link là một file endpoint .ts dưới src/pages, không phải .astro: trang .astro công khai phải có đủ ba thứ tiếng
 *   trong CAP_DUONG_DAN (test-cong-khai-giao-dien.mjs nhóm 1). Vì không có trong CAP_DUONG_DAN nên cũng không vào sitemap.
 * - Thêm kênh: thêm một dòng vào LINK_NGAN và một file src/pages/<tên>.ts gọi traLinkNgan('<tên>').
 *   Kiểm thử: crm/test/test-cong-khai-nguon-khach.mjs nhóm 7.
 * - 16/12/2026 (Khánh: "Gắn UTM cho link bio Facebook, Instagram, Zalo"): thêm fb, ig, zalo, cùng trang đích và cùng
 *   utm_medium / utm_campaign với tiktok (Khánh chọn trang đặt bàn cho link bio ngày 12/12). Tên đường dẫn ngắn
 *   (fb, ig) vì "beeftown.vn/instagram" dài quá 20 ký tự; utm_source vẫn ghi đủ tên kênh để GA4 xếp vào Organic
 *   Social và hộp thư đặt bàn hiện "Facebook · bio", "Instagram · bio", "Zalo · bio".
 *   - beeftown.vn/fb: ô Trang web của Trang Facebook beeftownvn.
 *   - beeftown.vn/ig: liên kết trong tiểu sử Instagram @beeftownvn (chỉ sửa được trong app điện thoại).
 *   - beeftown.vn/zalo: ô Website của Zalo OA Beeftown.
 */
const LINK_NGAN = {
  tiktok: { duong: '/dat-ban', utm_source: 'tiktok', utm_medium: 'social', utm_campaign: 'bio' },
  fb: { duong: '/dat-ban', utm_source: 'facebook', utm_medium: 'social', utm_campaign: 'bio' },
  ig: { duong: '/dat-ban', utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'bio' },
  zalo: { duong: '/dat-ban', utm_source: 'zalo', utm_medium: 'social', utm_campaign: 'bio' },
} as const;

export type TenLinkNgan = keyof typeof LINK_NGAN;
export const TEN_LINK_NGAN = Object.keys(LINK_NGAN) as TenLinkNgan[];

/** Đường dẫn đích (cùng tên miền) của một link ngắn, utm theo thứ tự source, medium, campaign. */
export function dichLinkNgan(ten: TenLinkNgan): string {
  const { duong, ...nguon } = LINK_NGAN[ten];
  return `${duong}?${new URLSearchParams(nguon).toString()}`;
}

/** Trả lời của endpoint: 302 về đích, không lưu đệm, không cho máy tìm kiếm lập chỉ mục đường dẫn ngắn. */
export function traLinkNgan(ten: TenLinkNgan): Response {
  return new Response(null, {
    status: 302,
    headers: { Location: dichLinkNgan(ten), 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}
