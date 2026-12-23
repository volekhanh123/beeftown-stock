/**
 * NGÀY SỬA THẬT CỦA TRANG BA THỨ TIẾNG — cho `<lastmod>` của sitemap.xml (pages/sitemap.xml.ts). GEO 18/12/2026.
 *
 * Google bỏ qua lastmod của CẢ sitemap khi thấy nó hay sai, còn Bing dùng nó để xếp lịch đọc lại trang. Vì vậy chỉ trang
 * có ngày sửa chữ được giữ trong mã mới có mặt ở đây; trang khác không ghi lastmod (không lấy ngày build, ngày deploy hay
 * ngày hôm nay). Khóa là đường dẫn tiếng Việt trong CAP_DUONG_DAN (lib/chu.ts); bản en, ko của trang dùng chung ngày.
 *
 *   · /phan-thit-bo: NGAY_SUA_PHAN_BO (lib/phan-bo.ts) — cùng ngày in dưới hỏi đáp ("Cập nhật …") và dateModified của
 *     khối WebPage; chữ vi / en / ko nằm chung một file nên ba bản cùng ngày.
 *   · /den-beeftown, /dat-ban, /thuc-don: ngày thêm khối Thông tin nhanh và câu giá (GEO 23/12/2026). Lần sau sửa chữ của trang
 *     nào thì đổi ngày của trang đó. Ngày của thực đơn từng món nằm trong trang, không ở đây.
 *
 * Mục Kiến thức có lastmod riêng theo ngày sửa của bài (urlSitemapKienThuc, lib/kien-thuc.ts), không ở đây.
 * Kiểm thử: crm/test/test-cong-khai-geo.mjs nhóm 6.
 */
import { NGAY_SUA_PHAN_BO } from './phan-bo.ts';

export const NGAY_SUA_THEO_TRANG: Readonly<Record<string, string>> = Object.freeze({
  '/phan-thit-bo': NGAY_SUA_PHAN_BO,
  '/den-beeftown': '2026-12-23',
  '/dat-ban': '2026-12-23',
  '/thuc-don': '2026-12-23',
});
