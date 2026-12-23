/**
 * NỘI BỘ — MENU PHẦN NHÀ HÀNG (CRM / WEBSITE)
 *
 * Một danh sách duy nhất cho mọi màn của phần nhà hàng: thanh trên / thanh đáy của
 * layouts/NoiBo.astro, menu người dùng và trang "Khác" của kho (MUC_CRM trong
 * kho/dieu-huong.ts dựng từ đây), trang "Tất cả chức năng" (lib/ban-do-chuc-nang.ts).
 *
 * Vì sao gom về một chỗ: trước đây có hai bản — MUC trong NoiBo.astro và MUC_CRM
 * "soi gương" bên kho. Bản soi gương thiếu Zalo, Messenger, Tin tuyển dụng, nên đang
 * ở kho thì không có đường nào sang ba màn đó; Tin tuyển dụng thì không nằm trên menu
 * nào, vai marketing chỉ tới được qua một dòng chữ ở trang Tổng quan.
 *
 * THANH ĐÁY ĐIỆN THOẠI TỐI ĐA 5 NÚT. Bản cũ xếp cả 8 chữ của chủ nhà hàng lên thanh
 * đáy: ở màn 360px, Zalo, Messenger, Kho, Cài đặt nằm ngoài mép phải và không có gì
 * báo là phải cuộn ngang. Giờ vai nào cũng thấy đủ mục của mình trên thanh đáy, hoặc
 * 4 mục hay dùng + nút "Thêm" mở trang Tất cả chức năng (thanhDayNoiBo).
 *
 * Quyền ở đây chỉ để ẩn/hiện. Vai của từng mục khớp với RLS và dòng chặn đầu trang
 * đó — giấu một mục RLS vẫn cho thì khó chịu, hiện một mục RLS chặn thì người dùng
 * bấm vào rồi nhận lỗi khó hiểu (crm/test/test-noi-bo-dieu-huong.mjs kiểm).
 *
 * File thuần (chỉ `import type`), để test nạp thẳng bằng Node.
 */

import type { HaiThuTieng } from './ngon-ngu-noi-bo.ts';
import type { TenBieuTuong } from './kho/bieu-tuong.ts';

/** Bốn vai CRM (0001). Vai kho không thấy dữ liệu CRM (0018). */
export const VAI_CRM = ['chu_so_huu', 'quan_ly', 'thu_ngan', 'marketing'] as const;
/** Vai vào được kho (0017 / 0018) — khớp quyền 'xem' của QUYEN_KHO. */
export const VAI_VAO_KHO = ['chu_so_huu', 'quan_ly', 'thu_kho', 'nhan_vien_quay', 'ke_toan'] as const;
/** Bảy vai người (bốn vai CRM 0001, ba vai kho 0017) — không có tài khoản máy. Ai cũng xem được Video đào tạo (0117) và Thịt bán mỗi ngày (0137). */
export const VAI_NGUOI = [...VAI_CRM, 'thu_kho', 'nhan_vien_quay', 'ke_toan'] as const;

/** Trang Video đào tạo (0117, lib/video-dao-tao.ts). */
export const DUONG_DAO_TAO = '/noi-bo/dao-tao';

/**
 * HỌC VIÊN (0118, 0119) — tài khoản demo dùng chung cho buổi đào tạo, chủ tạo ở Kho › Cài đặt › Nhân viên. Database
 * chỉ cho vai này đọc video_dao_tao (và dòng nhan_su của chính nó); middleware.ts đưa MỌI trang /noi-bo khác — kể cả
 * kho, trang Tất cả chức năng, trang chưa có — về trang Video đào tạo (chuyenHuongHocVien). Trang đó cũng là trang
 * học viên vào sau khi đăng nhập (đăng nhập xong mọi vai về /noi-bo/kho, middleware chuyển tiếp).
 */
export const VAI_HOC_VIEN = 'hoc_vien';
/** Vai mở được trang Video đào tạo — đúng policy video_dao_tao_doc (0119): bảy vai người và học viên. */
export const VAI_DAO_TAO = [...VAI_NGUOI, VAI_HOC_VIEN] as const;

/**
 * Học viên mở đường dẫn này thì phải chuyển về đâu: DUONG_DAO_TAO, hoặc null khi được ở lại (đúng trang Video đào
 * tạo) hay vai không phải học viên. Chỉ so ĐÚNG đường dẫn (bỏ "/" cuối): /noi-bo/dao-tao/abc, /noi-bo/kho, cả
 * /noi-bo-abc đều về trang đó — chặn thừa an toàn hơn chặn thiếu. Đăng nhập, đăng xuất không qua đây: middleware mở
 * hai trang đó cho mọi người TRƯỚC khi đọc phiên.
 */
export function chuyenHuongHocVien(vai: string | null | undefined, duong: string): string | null {
  if (vai !== VAI_HOC_VIEN) return null;
  const d = duong.replace(/\/+$/, '') || '/';
  return d === DUONG_DAO_TAO ? null : DUONG_DAO_TAO;
}

export type MaNhomNoiBo = 'khach' | 'website' | 'nha_hang';

export interface MucNoiBo {
  ma: string;
  /** Tên đầy đủ — trang Tất cả chức năng, menu bên kho. */
  ten: HaiThuTieng;
  /** Tên trên thanh menu (≤ 10 ký tự ở CẢ HAI thứ tiếng — thanh đáy 360px chia 5). */
  ngan: HaiThuTieng;
  link: string;
  vai: readonly string[];
  bieuTuong: TenBieuTuong;
  /** Nhóm trên trang Tất cả chức năng. null = không liệt kê ở đó (Kho: trang đó liệt kê từng mục kho). */
  nhom: MaNhomNoiBo | null;
  /** Chữ người dùng hay gõ khi tìm mà không nằm trong tên (cả hai thứ tiếng). */
  tuKhoa?: HaiThuTieng;
}

export const NHOM_NOI_BO: readonly { ma: MaNhomNoiBo; ten: HaiThuTieng }[] = [
  { ma: 'khach',    ten: { vi: 'Khách hàng',           en: 'Guests' } },
  { ma: 'website',  ten: { vi: 'Website và tuyển dụng', en: 'Website and hiring' } },
  { ma: 'nha_hang', ten: { vi: 'Nhà hàng',             en: 'Restaurant' } },
];

// Thứ tự = thứ tự trên thanh trên (máy tính) và trên trang Tất cả chức năng.
export const MUC_NOI_BO: readonly MucNoiBo[] = [
  { ma: 'tong_quan', link: '/noi-bo',
    ten: { vi: 'Tổng quan nhà hàng', en: 'Restaurant overview' }, ngan: { vi: 'Tổng quan', en: 'Overview' },
    vai: VAI_CRM, bieuTuong: 'nha', nhom: 'nha_hang',
    tuKhoa: { vi: 'hôm nay sức khỏe hệ thống khai trương', en: 'today system health opening' } },
  { ma: 'dat_ban', link: '/noi-bo/dat-ban',
    ten: { vi: 'Đặt bàn', en: 'Bookings' }, ngan: { vi: 'Đặt bàn', en: 'Bookings' },
    vai: VAI_CRM, bieuTuong: 'lich', nhom: 'khach',
    tuKhoa: { vi: 'giữ bàn khách gọi lại xác nhận', en: 'reservation table guest call back confirm' } },
  // Đơn mua thịt khách đặt trên website (0113): chủ, quản lý, thu ngân — như don_mua_thit_duoc_xem(). Marketing không
  // thấy: đơn có địa chỉ nhà khách, chỉ người gọi xác nhận và giao cần đọc.
  { ma: 'don_mua_thit', link: '/noi-bo/don-mua-thit',
    ten: { vi: 'Đơn mua thịt về', en: 'Take-home orders' }, ngan: { vi: 'Đơn thịt', en: 'Orders' },
    vai: ['chu_so_huu', 'quan_ly', 'thu_ngan'], bieuTuong: 'dat_hang', nhom: 'khach',
    tuKhoa: { vi: 'mua thịt về giao hàng đặt hàng website gọi xác nhận', en: 'take home delivery order website call confirm' } },
  { ma: 'zalo', link: '/noi-bo/zalo',
    ten: { vi: 'Tin Zalo', en: 'Zalo messages' }, ngan: { vi: 'Zalo', en: 'Zalo' },
    vai: ['chu_so_huu', 'quan_ly', 'marketing'], bieuTuong: 'tin_nhan', nhom: 'khach',
    tuKhoa: { vi: 'nhắn tin chiến dịch khách hàng', en: 'campaign text message guests' } },
  { ma: 'messenger', link: '/noi-bo/messenger',
    ten: { vi: 'Bot Messenger', en: 'Messenger bot' }, ngan: { vi: 'Messenger', en: 'Messenger' },
    vai: ['chu_so_huu', 'quan_ly'], bieuTuong: 'tin_nhan', nhom: 'khach',
    tuKhoa: { vi: 'facebook fanpage trả lời tự động', en: 'facebook page auto reply' } },
  // Trợ lý Trang (0126): sổ học — câu Trang chưa biết, câu trả lời chủ / quản lý viết và duyệt. Ba vai như policy
  // tro_ly_so_hoc_doc; marketing chỉ xem (trang ẩn ô sửa — VAI_SUA_SO_HOC của lib/tro-ly-noi-bo.ts).
  { ma: 'tro_ly', link: '/noi-bo/tro-ly',
    ten: { vi: 'Trợ lý Trang', en: 'Trang assistant' }, ngan: { vi: 'Trang', en: 'Trang' },
    vai: ['chu_so_huu', 'quan_ly', 'marketing'], bieuTuong: 'tin_nhan', nhom: 'khach',
    tuKhoa: { vi: 'sổ học trợ lý AI khung nhắn tin tư vấn chọn bò câu hỏi khách', en: 'learning book AI assistant chat beef advice customer questions' } },
  { ma: 'noi_dung', link: '/noi-bo/noi-dung',
    ten: { vi: 'Nội dung website', en: 'Website content' }, ngan: { vi: 'Nội dung', en: 'Content' },
    vai: ['chu_so_huu', 'quan_ly', 'marketing'], bieuTuong: 'trang_web', nhom: 'website',
    tuKhoa: { vi: 'công bố địa chỉ hotline giờ mở cửa trang web', en: 'publish address hotline opening hours site' } },
  // Bốn vai CRM như policy mon_an_doc (0070): thu ngân đọc được thực đơn, chỉ ba vai sửa (trang ẩn ô soạn).
  { ma: 'thuc_don', link: '/noi-bo/thuc-don',
    ten: { vi: 'Thực đơn', en: 'Menu' }, ngan: { vi: 'Thực đơn', en: 'Menu' },
    vai: VAI_CRM, bieuTuong: 'bep', nhom: 'website',
    tuKhoa: { vi: 'món ăn đồ uống mô tả công bố bản dịch', en: 'dish drink description publish translation' } },
  // Bốn vai CRM như policy ban_le_san_pham_doc (0099): thu ngân, marketing chỉ xem; chủ, quản lý sửa (VAI_SUA_BAN_LE).
  { ma: 'ban_le', link: '/noi-bo/ban-le',
    ten: { vi: 'Menu bán lẻ', en: 'Retail menu' }, ngan: { vi: 'Bán lẻ', en: 'Retail' },
    vai: VAI_CRM, bieuTuong: 'mat_hang', nhom: 'nha_hang',
    tuKhoa: { vi: 'thịt mang về gói cỡ gói gram cài đặt kim chi giá cân fabi mini app',
              en: 'take-away pack pack size gram settings kimchi scale price fabi mini app' } },
  { ma: 'tuyen_dung', link: '/noi-bo/tuyen-dung',
    ten: { vi: 'Hồ sơ ứng tuyển', en: 'Job applications' }, ngan: { vi: 'Tuyển dụng', en: 'Hiring' },
    vai: ['chu_so_huu', 'quan_ly'], bieuTuong: 'nguoi', nhom: 'website',
    tuKhoa: { vi: 'tuyển dụng ứng viên CV', en: 'hiring candidate CV' } },
  { ma: 'tin_tuyen_dung', link: '/noi-bo/tin-tuyen-dung',
    ten: { vi: 'Tin tuyển dụng', en: 'Job postings' }, ngan: { vi: 'Tin tuyển', en: 'Postings' },
    vai: VAI_CRM, bieuTuong: 'viec', nhom: 'website',
    tuKhoa: { vi: 'đăng tin vị trí lương', en: 'post vacancy position salary' } },
  { ma: 'kho', link: '/noi-bo/kho',
    ten: { vi: 'Kho', en: 'Inventory' }, ngan: { vi: 'Kho', en: 'Stock' },
    vai: VAI_VAO_KHO, bieuTuong: 'ton', nhom: null },
  // Thịt bán mỗi ngày (0137, Khánh 23/12/2026): số miếng và gram của từng loại thịt, không tiền — bảy vai người, đúng
  // các vai hàm kho_thit_ban_ngay cho đọc. Đứng sau Kho: vai chỉ-kho thấy Kho · Thịt bán · Đào tạo.
  { ma: 'thit_ban', link: '/noi-bo/thit-ban',
    ten: { vi: 'Thịt bán mỗi ngày', en: 'Meat sold per day' }, ngan: { vi: 'Thịt bán', en: 'Meat sold' },
    vai: VAI_NGUOI, bieuTuong: 'bao_cao', nhom: 'nha_hang',
    tuKhoa: { vi: 'hôm nay bán bao nhiêu miếng gram kg từng loại thịt iPOS', en: 'today pieces grams kg each cut sold iPOS' } },
  // Hiệu suất quảng cáo (Khánh 23/12/2026): có tiền chi quảng cáo, chỉ chủ. PHẢI bằng VAI_XEM_QUANG_CAO của
  // lib/quang-cao.ts, nơi trang tự chặn (test-noi-bo-quang-cao.mjs so hai danh sách).
  { ma: 'quang_cao', link: '/noi-bo/quang-cao',
    ten: { vi: 'Hiệu suất quảng cáo', en: 'Ad performance' }, ngan: { vi: 'Quảng cáo', en: 'Ads' },
    vai: ['chu_so_huu'], bieuTuong: 'bao_cao', nhom: 'nha_hang',
    tuKhoa: { vi: 'ads google facebook chi tiêu lượt bấm chỉ đường đặt bàn', en: 'google facebook spend clicks directions bookings' } },
  // Video đào tạo (0117): bảy vai người và học viên (0119), như policy video_dao_tao_doc — training là của mọi nhân
  // viên, nên cùng Thịt bán mỗi ngày là hai mục nhà hàng vai chỉ-kho thấy ngoài Kho (đứng SAU Kho: thanh của họ là
  // Kho · Thịt bán · Đào tạo), và là mục DUY NHẤT của học viên (một mục thì khung NoiBo không vẽ thanh menu). Chủ,
  // quản lý sửa / xóa ngay trên trang (VAI_SUA_DAO_TAO, lib/video-dao-tao.ts).
  { ma: 'dao_tao', link: DUONG_DAO_TAO,
    ten: { vi: 'Video đào tạo', en: 'Training videos' }, ngan: { vi: 'Đào tạo', en: 'Training' },
    vai: VAI_DAO_TAO, bieuTuong: 'video', nhom: 'nha_hang',
    tuKhoa: { vi: 'training hướng dẫn học việc nhân viên mới youtube', en: 'training onboarding new staff how to youtube' } },
  { ma: 'cai_dat', link: '/noi-bo/cai-dat',
    ten: { vi: 'Cài đặt nhà hàng', en: 'Restaurant settings' }, ngan: { vi: 'Cài đặt', en: 'Settings' },
    vai: ['chu_so_huu', 'quan_ly'], bieuTuong: 'cai_dat', nhom: 'nha_hang',
    tuKhoa: { vi: 'chi nhánh bàn ăn giờ phục vụ dọn dữ liệu', en: 'branch tables opening hours data clean-up' } },
];

/** Trang Tất cả chức năng của phần nhà hàng (kho có trang riêng: /noi-bo/kho/khac). */
export const DUONG_TAT_CA_NOI_BO = '/noi-bo/chuc-nang';

/** Nút cuối thanh đáy khi một vai có quá 5 mục. */
export const MUC_THEM: MucNoiBo = {
  ma: 'them', link: DUONG_TAT_CA_NOI_BO,
  ten: { vi: 'Tất cả chức năng', en: 'All features' }, ngan: { vi: 'Thêm', en: 'More' },
  vai: VAI_CRM, bieuTuong: 'khac', nhom: null,
};

/** Bốn nút hay dùng nhất trên thanh đáy, khi vai có quá 5 mục. Vai không có ở đây: 4 mục đầu. */
const UU_TIEN_DAY: Record<string, string[]> = {
  chu_so_huu: ['tong_quan', 'dat_ban', 'kho', 'zalo'],
  quan_ly:    ['tong_quan', 'dat_ban', 'kho', 'zalo'],
  // Marketing có 6 mục từ khi có Thực đơn: giữ trên thanh đáy những màn nội dung — việc chính của vai này.
  marketing:  ['tong_quan', 'noi_dung', 'thuc_don', 'zalo'],
  // Thu ngân có 6 mục từ khi có Đơn mua thịt (0113): người gọi khách xác nhận đơn — giữ Đơn thịt trên thanh đáy.
  thu_ngan:   ['tong_quan', 'dat_ban', 'don_mua_thit', 'ban_le'],
};

export const SO_NUT_DAY = 5;

/** Các mục vai này được thấy, theo thứ tự của MUC_NOI_BO. */
export function mucNoiBoCuaVai(vai: string | null | undefined): MucNoiBo[] {
  if (!vai) return [];
  return MUC_NOI_BO.filter(m => m.vai.includes(vai));
}

/**
 * Có cần trang Tất cả chức năng không: khi menu không hiện hết được những gì vai này
 * làm được — quá 5 mục, hoặc vai vào được kho (trang đó liệt kê từng màn kho). Chỉ bốn
 * vai CRM: vai chỉ-kho dùng trang Khác của kho, mở /noi-bo/chuc-nang cũng bị chuyển sang đó.
 */
export function canTrangTatCa(vai: string | null | undefined): boolean {
  if (!vai || !MUC_THEM.vai.includes(vai)) return false;
  const ds = mucNoiBoCuaVai(vai);
  return ds.length > SO_NUT_DAY || ds.some(m => m.ma === 'kho');
}

/** Thanh trên (máy tính, tablet): mọi mục, cộng "Tất cả chức năng" khi cần. */
export function thanhTrenNoiBo(vai: string | null | undefined): MucNoiBo[] {
  const ds = mucNoiBoCuaVai(vai);
  return canTrangTatCa(vai) ? [...ds, MUC_THEM] : ds;
}

/** Thanh đáy điện thoại: đủ mục nếu vừa 5 nút; không thì 4 mục hay dùng + "Thêm". */
export function thanhDayNoiBo(vai: string | null | undefined): MucNoiBo[] {
  const ds = mucNoiBoCuaVai(vai);
  if (!canTrangTatCa(vai)) return ds;
  const uuTien = (UU_TIEN_DAY[vai ?? ''] ?? [])
    .map(ma => ds.find(m => m.ma === ma))
    .filter((m): m is MucNoiBo => !!m);
  const chon = [...uuTien, ...ds.filter(m => !uuTien.includes(m))].slice(0, SO_NUT_DAY - 1);
  return [...chon, MUC_THEM];
}

/**
 * Trang không có (pages/404.astro) hiện bản nào: bản NỘI BỘ (khung NoiBo.astro, tiếng của
 * nhân viên, link về /noi-bo) hay bản công khai.
 *
 * Bản nội bộ chỉ khi đã đăng nhập VÀ đường dẫn là /noi-bo hoặc /noi-bo/… Người chưa đăng
 * nhập bị middleware.ts chuyển sang /noi-bo/dang-nhap TRƯỚC khi trang 404 chạy, nên không
 * bao giờ thấy bản nội bộ — và không đoán được trang nội bộ nào có.
 *
 * Hẹp hơn vùng middleware canh (mọi đường dẫn bắt đầu bằng '/noi-bo', kể cả /noi-bo-abc):
 * cookie ngôn ngữ nb_ngon_ngu có path /noi-bo, trình duyệt không gửi nó tới /noi-bo-abc —
 * bản nội bộ ở đó sẽ kẹt ở tiếng Việt và nút English không có tác dụng. Ở đó hiện bản công
 * khai (crm/test/test-noi-bo-khong-co.mjs).
 */
export function loaiTrangKhongCo(duongDan: string, daDangNhap: boolean): 'noi-bo' | 'cong-khai' {
  const trongKhuNoiBo = duongDan === '/noi-bo' || duongDan.startsWith('/noi-bo/');
  return daDangNhap && trongKhuNoiBo ? 'noi-bo' : 'cong-khai';
}

/** Đường dẫn hiện tại có thuộc mục này không (Tổng quan chỉ sáng ở đúng /noi-bo). */
export function dangONoiBo(muc: { link: string }, duong: string): boolean {
  const d = duong.replace(/\/$/, '') || '/noi-bo';
  if (muc.link === '/noi-bo') return d === '/noi-bo';
  return d === muc.link || d.startsWith(muc.link + '/');
}
