/**
 * MÁY NỘI BỘ KHÔNG TÍNH VÀO SỐ LIỆU WEB (Khánh 16/12/2026: "Lọc lượt truy cập nội bộ trong GA4 đi")
 * =================================================================================================
 *
 * Lượt xem trang công khai của chủ quán, nhân viên và các lần kiểm tra trang làm lệch số liệu GA4 (và Google Ads: một lần
 * nhân viên đặt bàn thử là một chuyển đổi giả). Cách làm: máy nội bộ không tải gtag.js — không lượt nào rời máy, khỏi
 * cần GA4 lọc lại.
 *
 * KHÔNG DÙNG traffic_type + BỘ LỌC "Internal Traffic" CỦA GA4: thử 16/12/2026 trên trình duyệt thật, thẻ G-3RMB7GNTKV gửi
 * page_view theo cài đặt của chính nó, bỏ qua tham số trên dòng gtag('config') và cả gtag('set') có trước — page_view
 * không mang tt=internal nên bộ lọc không bỏ được phiên, chỉ bỏ vài sự kiện về sau.
 *
 * KHÔNG LỌC THEO ĐỊA CHỈ IP, vì hai lẽ:
 *   · WiFi khách của quán (VLAN 50) đi chung đường FPT với mạng nội bộ: lọc IP quán là bỏ luôn khách ngồi ở quán mở
 *     trang đặt bàn, thực đơn — đúng những lượt cần đếm nhất.
 *   · Đường FPT của quán quay số PPPoE, địa chỉ IP đổi theo nhà mạng: quy tắc IP sẽ lặng lẽ hết đúng.
 *
 * NÊN ĐÁNH DẤU THEO MÁY. Mọi trang nội bộ (hai khung NoiBo và Kho, kể cả trang đăng nhập /noi-bo/dang-nhap) in
 * MA_DANH_DAU_LUOT_NOI_BO vào <head> (components/DanhDauLuotNoiBo.astro): trình duyệt nào đã mở một trang nội bộ thì
 * localStorage của beeftown.vn có khóa KHOA_LUOT_NOI_BO. Khách không vào /noi-bo nên không bao giờ có khóa này. Khối mã
 * thẻ trên trang công khai (lib/google-tag.ts, LA_MAY_NOI_BO) đọc khóa: có khóa thì không chèn gtag.js — cả GA4 lẫn
 * Google Ads không nhận gì từ máy đó. Máy thử (localhost, bản xem trước *.workers.dev) cũng được tính là nội bộ, không
 * cần khóa. Meta Pixel không đổi (việc này chỉ cho thẻ Google).
 *
 * Khóa chỉ là chữ "1", không gắn với người nào; nằm tới khi xóa dữ liệu trình duyệt — xóa rồi thì máy đó lại tính như
 * khách cho tới lần mở trang nội bộ kế tiếp. Máy muốn được tính là nội bộ (máy mới của nhân viên, trình duyệt Claude
 * dùng để kiểm tra trang): mở beeftown.vn/noi-bo một lần, không cần đăng nhập.
 *
 * lib/google-tag.ts không import gì (file thuần), nên chép lại khóa; crm/test/test-cong-khai-google-tag.mjs nhóm 1d giữ
 * hai chỗ khớp nhau.
 */

/** Khóa localStorage đánh dấu máy nội bộ. */
export const KHOA_LUOT_NOI_BO = 'bt-luot-noi-bo';

/** Mã in thẳng vào <head> trang nội bộ: ghi khóa; localStorage bị chặn (duyệt riêng tư, cài đặt) thì bỏ qua, không ném lỗi. */
export const MA_DANH_DAU_LUOT_NOI_BO = `try{localStorage.setItem('${KHOA_LUOT_NOI_BO}','1')}catch(e){}`;
