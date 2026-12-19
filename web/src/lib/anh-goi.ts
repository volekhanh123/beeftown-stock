/**
 * ẢNH CỦA GÓI TRÊN TRANG MUA THỊT VỀ — MỘT BẢNG DUY NHẤT
 *
 * Chủ quán (07/12/2026): ảnh thật, không ghi chú trên ảnh, không dòng nguồn ảnh; ảnh mà giấy phép đòi ghi tên tác giả
 * thì không dùng ở trang này. Từ 12/12/2026 bốn gói thịt mát có ảnh khay thật của quán (thư viện ảnh của quán, tem cân
 * Beeftown), cùng ảnh trang Các phần thịt bò đang dùng; LA Galbi vẫn là ảnh trên Pixabay, giấy phép không đòi ghi tên
 * (web/cong-cu/anh/NGUON-ANH-PHAN-BO.md). Mọi gói khác (kim chi, gói mới chưa có trong bảng) là khung trống của thẻ:
 * brandmark đỏ 48px trên nền kem đậm, không chữ, ẩn với trình đọc màn hình, cùng cỡ ảnh (MuaThitThe.astro).
 *
 * Gói Top Blade (tên Việt trên thẻ "Lõi vai bò", ghi "có một đường gân chạy giữa miếng", dẫn về mục lõi vai bò nguyên gân
 * — lib/ten-phan-thit.ts) dùng ảnh phan-bo-loi-vai-nguyen-gan: khay tem "Lõi vai bò nguyên gân (Oyster Blade)".
 *
 * KHÔNG BAO GIỜ ở trang này: phan-bo-loi-vai (ảnh phần thịt đã lóc gân, gói thì còn gân), và ba ảnh AI cũ mua-thit-mat,
 * mua-thit-dong-lanh, mua-kim-chi (đã chuyển sang mục dự phòng của web/cong-cu/anh/danh-sach.json).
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
  'la galbi': 'phan-bo-la-galbi',
};

const chuanHoa = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

/** Ảnh của gói, hay null (khung trống). */
export function anhGoi(sp: { loai: string; tenVi: string }): IdAnh | null {
  if (sp.loai !== 'thit') return null;
  return ANH_GOI[chuanHoa(sp.tenVi)] ?? null;
}

/**
 * Ảnh gói là ẢNH KHAY THẬT CỦA QUÁN (thư viện ảnh của quán, tem cân Beeftown — NGUON-ANH-PHAN-BO.md). Chỉ những ảnh
 * này được khai làm `image` của Product trong JSON-LD (lib/mua-thit-ve.ts, sanPhamJsonLd): Google Merchant đọc `image`
 * là ảnh của chính món hàng đang bán. phan-bo-la-galbi là ảnh của người khác trên Pixabay: thẻ vẫn hiện, nhưng không khai
 * làm ảnh sản phẩm. Thêm ảnh khay thật mới (vd. khay LA Galbi của quán) thì thêm id vào đây cùng lúc với ANH_GOI.
 */
export const ANH_GOI_CUA_QUAN: ReadonlySet<IdAnh> = new Set<IdAnh>([
  'phan-bo-dau-than-ngoai',
  'phan-bo-diem-than',
  'phan-bo-loi-vai-nguyen-gan',
  'phan-bo-de-suon',
]);
