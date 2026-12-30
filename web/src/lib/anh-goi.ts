/**
 * ẢNH CỦA GÓI TRÊN TRANG MUA THỊT VỀ — MỘT BẢNG DUY NHẤT
 *
 * Chủ quán (07/12/2026): ảnh thật, không ghi chú trên ảnh, không dòng nguồn ảnh; ảnh mà giấy phép đòi ghi tên tác giả
 * thì không dùng ở trang này. Từ 12/12/2026 các gói thịt mát có ảnh khay thật của quán (thư viện ảnh của quán, tem cân
 * Beeftown), cùng ảnh trang Các phần thịt bò đang dùng (web/cong-cu/anh/NGUON-ANH-PHAN-BO.md). Ảnh LA Galbi (Pixabay) bỏ ngày
 * 21/12/2026: quán không bán gói đó. Gói Chuck Eye Roll (nạc vai bò) thêm 22/12/2026. Mọi gói khác (kim chi, gói mới chưa
 * có trong bảng) là khung trống của thẻ: brandmark đỏ 48px trên nền kem đậm, không chữ, ẩn với trình đọc màn hình,
 * cùng cỡ ảnh (MuaThitThe.astro).
 *
 * Gói Top Blade (tên Việt trên thẻ "Lõi vai bò", ghi "có một đường gân chạy giữa miếng", dẫn về mục lõi vai bò nguyên gân
 * — lib/ten-phan-thit.ts) dùng ảnh phan-bo-loi-vai-nguyen-gan: khay tem "Lõi vai bò nguyên gân (Oyster Blade)".
 *
 * KHÔNG BAO GIỜ ở trang này: phan-bo-loi-vai (ảnh phần thịt đã lóc gân, gói thì còn gân), và ba ảnh AI cũ mua-thit-mat,
 * mua-thit-dong-lanh, mua-kim-chi (đã chuyển sang mục dự phòng của web/cong-cu/anh/danh-sach.json).
 *
 * HAI BẢNG (30/12/2026, Khánh duyệt bản thử rồi quyết "Đưa lên web luôn"):
 *  · ANH_GOI là ảnh khay có tem cân: hộp chi tiết của gói, khối Mua thịt về của trang chủ, `image` của JSON-LD.
 *  · ANH_THE là miếng thịt của cùng phần đó trên nền đen (web/cong-cu/anh/NGUON-ANH-GOI.md): thẻ gói. Ảnh thật của quán, cắt
 *    khỏi khay bằng tay, không qua công cụ tạo ảnh.
 * Thẻ của gói chưa có ảnh nền đen dùng ảnh khay; không có cả hai thì khung trống.
 *
 * Khóa là tên tiếng Việt của database (tenVi), khớp trọn tên như lib/ten-phan-thit.ts ("Ribeye" và "Ribeye with Cap"
 * khác nhau): chỉ thịt, kim chi luôn là khung trống.
 * Kiểm thử: crm/test/test-cong-khai-mua-thit-ve.mjs (nhóm 13), test-cong-khai-anh.mjs.
 */
import type { IdAnh } from './anh';

export const ANH_GOI: Readonly<Record<string, IdAnh>> = {
  'ribeye with cap': 'phan-bo-dau-than-ngoai',
  'outside skirt': 'phan-bo-diem-than',
  'top blade': 'phan-bo-loi-vai-nguyen-gan',
  'galbisal': 'phan-bo-de-suon',
  'chuck eye roll': 'phan-bo-nac-vai',
};

/** Miếng thịt trên nền đen của thẻ gói: cùng khóa với ANH_GOI. */
export const ANH_THE: Readonly<Record<string, IdAnh>> = {
  'ribeye with cap': 'goi-dau-than-ngoai',
  'outside skirt': 'goi-diem-than',
  'top blade': 'goi-loi-vai-nguyen-gan',
  'galbisal': 'goi-de-suon',
  'chuck eye roll': 'goi-nac-vai',
};

const chuanHoa = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

/** Ảnh khay của gói, hay null. */
export function anhGoi(sp: { loai: string; tenVi: string }): IdAnh | null {
  if (sp.loai !== 'thit') return null;
  return ANH_GOI[chuanHoa(sp.tenVi)] ?? null;
}

/** Ảnh trên thẻ của trang Mua thịt về: miếng thịt trên nền đen, chưa có thì ảnh khay, không có cả hai thì null (khung trống). */
export function anhThe(sp: { loai: string; tenVi: string }): IdAnh | null {
  if (sp.loai !== 'thit') return null;
  return ANH_THE[chuanHoa(sp.tenVi)] ?? anhGoi(sp);
}

/**
 * Ảnh gói là ẢNH KHAY THẬT CỦA QUÁN (thư viện ảnh của quán, tem cân Beeftown — NGUON-ANH-PHAN-BO.md). Chỉ những ảnh
 * này được khai làm `image` của Product trong JSON-LD (lib/mua-thit-ve.ts, sanPhamJsonLd): Google Merchant đọc `image`
 * là ảnh của chính món hàng đang bán. Thêm ảnh khay thật mới thì thêm id vào đây cùng lúc với ANH_GOI.
 */
export const ANH_GOI_CUA_QUAN: ReadonlySet<IdAnh> = new Set<IdAnh>([
  'phan-bo-dau-than-ngoai',
  'phan-bo-diem-than',
  'phan-bo-loi-vai-nguyen-gan',
  'phan-bo-de-suon',
  'phan-bo-nac-vai',
]);
