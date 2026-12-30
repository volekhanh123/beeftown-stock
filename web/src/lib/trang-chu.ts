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
import type { GoiMua, SanPhamMua } from './don-mua-thit.ts';
import type { IdAnh } from './anh.ts';
import { anhGoi } from './anh-goi.ts';
import { CHO_TRONG } from './cho-trong.ts';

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

/*
 * KHỐI «MUA THỊT VỀ» CỦA TRANG CHỦ (U6c, 08/12/2026 — bản mẫu A1: sau ba bước, trước tầng 3)
 * ==========================================================================================
 * Có khối đúng khi có ô Mua thịt về ở màn đầu: trang Mua thịt về đang nhận đơn (trangThai 'mo'). Đóng, đọc lỗi, menu rỗng
 * hay mọi gói tạm hết: không khối.
 *
 * Ô gói: chỉ gói có ảnh chụp thật trong bảng ANH_GOI (lib/anh-goi.ts; trang chủ không dùng khung brandmark của trang Mua
 * thịt về), còn ít nhất một cỡ đặt được, theo thứ tự trang Mua thịt về in (menu.nhom: thịt mát rồi kim chi, sản phẩm
 * không giao được đã bị bỏ ở đó), tối đa ba. Dưới hai gói như vậy: không ô nào, phần còn lại của khối vẫn hiện.
 *
 * Mỗi câu chỉ khi trang Mua thịt về in cùng điều đó (TrangMuaThitVe.astro):
 *   · «Quán gọi hẹn giờ giao sau khi bạn trả tiền.» = dải ba điều khi trả trước qua VNPay (dieuGoiVnpay + dòng phụ
 *     dieuGoiVnpayPhu), mà dòng phụ đó chỉ in khi chủ chưa công bố chữ giờ giao riêng (mua_thit_gio_nhan).
 *   · «Giá gói đã gồm phí giao, chưa gồm VAT.» = coDongGia của trang: traVnpay và câu VAT nói giá chưa gồm VAT.
 *   · Câu khu vực và giờ giao («Giao tới nội thành TP.HCM trong giờ làm việc của quán.») trang Mua thịt về không in →
 *     khối trang chủ không in.
 */

/** Tối đa ba ô gói; dưới hai thì không ô nào. */
export const SO_O_GOI_TOI_DA = 3;
export const SO_O_GOI_TOI_THIEU = 2;

export interface OGoiTrangChu {
  sanPham: SanPhamMua;
  idAnh: IdAnh;
  /** Gói in giá, như thẻ trang Mua thịt về (MuaThitThe.astro): gói rẻ nhất còn đặt được. */
  goiGia: GoiMua;
  /** Sản phẩm một cỡ: in nhãn gói («Gói 150 g»); nhiều cỡ: «N cỡ gói» và giá «Từ». */
  motGoi: boolean;
}

/** Các ô gói của khối Mua thịt về trang chủ. Hàm thuần, không ném. */
export function chonGoiTrangChu(menu: MenuMuaThit): OGoiTrangChu[] {
  const cacO: OGoiTrangChu[] = [];
  for (const sp of menu.nhom.flatMap(n => n.sanPham)) {
    const idAnh = anhGoi(sp);
    const datDuoc = sp.goi.filter(g => !g.tamHet);
    if (!idAnh || datDuoc.length === 0) continue;
    cacO.push({ sanPham: sp, idAnh, goiGia: datDuoc.reduce((a, b) => (b.gia < a.gia ? b : a)), motGoi: sp.goi.length === 1 });
    if (cacO.length === SO_O_GOI_TOI_DA) break;
  }
  return cacO.length >= SO_O_GOI_TOI_THIEU ? cacO : [];
}

export interface KhoiMuaThitTrangChu {
  oGoi: OGoiTrangChu[];
  /** Câu «Quán gọi hẹn giờ giao sau khi bạn trả tiền.» */
  coCauGoi: boolean;
  /** Dòng «Giá gói đã gồm phí giao, chưa gồm VAT.» */
  coDongGia: boolean;
}

/**
 * Khối Mua thịt về của trang chủ: null khi không hiện. traVnpay và gioNhan đúng như trang Mua thịt về nhận
 * (vnpayChoTrang(...) !== null; noiDung.mua_thit_gio_nhan). Hàm thuần, không ném.
 */
export function khoiMuaThitTrangChu(trangThai: TrangThaiTrang, menu: MenuMuaThit, traVnpay: boolean, gioNhan: unknown): KhoiMuaThitTrangChu | null {
  if (trangThai !== 'mo') return null;
  const coGioNhan = typeof gioNhan === 'string' && gioNhan.trim() !== '';
  return {
    oGoi: chonGoiTrangChu(menu),
    coCauGoi: traVnpay && !coGioNhan,
    coDongGia: traVnpay && /chưa gồm VAT/.test(CHO_TRONG.VAT.vi),
  };
}
