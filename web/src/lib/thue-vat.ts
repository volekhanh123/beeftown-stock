/**
 * THUẾ SUẤT VAT CỦA MÓN ĂN TẠI QUÁN — MỘT CHỖ DUY NHẤT (26/12/2026)
 * ==================================================================
 * Giá trong Kho hàng, trên tem khay và trên FABi đều CHƯA gồm VAT (từ 05/12/2026, "VAT xuôi": VAT cộng vào hóa đơn khi
 * thanh toán). Trang nào in giá đã gồm VAT thì tính từ giá đó bằng gomVat() với mức thuế ở đây, và ghi đúng mức thuế đã
 * dùng. Không gõ mức thuế hay số tiền đã cộng thuế ở chỗ nào khác.
 *
 *  · 8% tới hết 31/12/2026: Nghị quyết 204/2025/QH15 giảm 2 điểm phần trăm cho nhóm đang chịu 10%.
 *  · 10% từ 01/01/2027: hết thời hạn giảm, về mức chung ở khoản 3 Điều 9 Luật Thuế GTGT 48/2024/QH15.
 *  · Quốc hội đổi mức thuế: thêm một dòng với ngày bắt đầu, dòng cũ giữ nguyên. Đổi cả ở FABi đúng ngày đó, nếu không
 *    giá trên web lệch với hóa đơn.
 *
 * Chỉ dùng cho món ăn. Rượu bia chịu thuế tiêu thụ đặc biệt nên không được giảm: 10% ở cả hai giai đoạn.
 * Kiểm thử: crm/test/test-gia-bo-tai-quay.mjs nhóm 3.
 */
import { homNayVn } from './gio-vn.ts';

/** Ngày bắt đầu (giờ Việt Nam) → mức thuế, phần trăm. Xếp theo ngày tăng dần. */
export const MUC_VAT_MON_AN: readonly { readonly tuNgay: string; readonly phanTram: number }[] = [
  { tuNgay: '2025-07-01', phanTram: 8 },
  { tuNgay: '2027-01-01', phanTram: 10 },
];

/** Mức VAT của món ăn vào một ngày YYYY-MM-DD theo giờ Việt Nam; bỏ trống là hôm nay. */
export function vatMonAn(ngay: string = homNayVn()): number {
  return (MUC_VAT_MON_AN.findLast(m => m.tuNgay <= ngay) ?? MUC_VAT_MON_AN[0]).phanTram;
}

/** Giá chưa gồm VAT (đồng) → giá đã gồm VAT, làm tròn tới đồng. */
export function gomVat(gia: number, phanTram: number): number {
  return Math.round((gia * (100 + phanTram)) / 100);
}
