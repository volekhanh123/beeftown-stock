/**
 * TRANG CHỦ — LUẬT CỦA HAI Ô LỐI TẮT Ở MÀN ĐẦU (hướng A, 07/12/2026)
 * ==================================================================
 * Màn đầu có hai ô lối tắt cạnh nhau: «Xem thực đơn» (luôn có) và «Mua thịt về». Ô Mua thịt về CHỈ hiện khi
 * trang Mua thịt về đang nhận đơn — cùng công tắc, cùng trạng thái trang đó dùng (muaThitVeMo của dich-dat-hang.ts →
 * trangThaiMuaThit của mua-thit-ve.ts, đúng 'mo'). Trang đóng, đọc lỗi, menu rỗng hay mọi gói tạm hết ở quầy: không
 * ô, ô Thực đơn chiếm cả hàng.
 *
 * Dòng phụ của ô Mua thịt về: «5 gói bò, mỗi gói 150 g» chỉ khi chính dữ liệu của trang đó nói đúng năm gói bò, gói
 * nào cũng 150 g (đếm mọi gói của sản phẩm loại 'thit' trang liệt kê, kể cả gói tạm hết; kim chi không phải bò). Mọi
 * trường hợp khác: «Gói bò cho bữa ăn ở nhà». Trang không bao giờ in một con số dữ liệu không cho.
 */
import type { MenuMuaThit, TrangThaiTrang } from './mua-thit-ve.ts';

/** 'nam_goi_150': dòng phụ «5 gói bò, mỗi gói 150 g»; 'chung': «Gói bò cho bữa ăn ở nhà». */
export type DongPhuMuaThit = 'nam_goi_150' | 'chung';

/** Số gói và số gam của dòng phụ bản A — đổi gói thì dòng phụ tự về bản chung, không in số sai. */
export const SO_GOI_DONG_PHU = 5;
export const SO_GAM_DONG_PHU = 150;

/**
 * Ô Mua thịt về của màn đầu: null khi không hiện ô; còn lại là dòng phụ nào. Hàm thuần, không ném.
 */
export function oMuaThitManDau(trangThai: TrangThaiTrang, menu: MenuMuaThit): DongPhuMuaThit | null {
  if (trangThai !== 'mo') return null;
  const goi = menu.sanPham.filter(sp => sp.loai === 'thit').flatMap(sp => sp.goi);
  return goi.length === SO_GOI_DONG_PHU && goi.every(g => g.soGam === SO_GAM_DONG_PHU) ? 'nam_goi_150' : 'chung';
}
