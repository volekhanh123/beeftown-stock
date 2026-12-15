/**
 * SỨC KHỎE HỆ THỐNG — đèn trên trang Tổng quan (/noi-bo): mã đỏ / vàng / xanh / xám
 * ==================================================================================
 *
 * Database (suc_khoe_he_thong, migration 0055; suc_khoe_sao_luu, 0058; 0060 thêm ô bao_dong; 0061 thêm ô can — đèn
 * Beeftown Cân của mỗi chi nhánh; 0074 thêm ô don_dep — đèn Dọn dữ liệu cá nhân; 0115 thêm ô vnpay — đèn Thanh toán
 * VNPay; 0134 thêm ô messenger_menu — đèn Gửi menu qua Messenger) chỉ trả SỐ LIỆU: số đếm và mốc giờ. File này
 * quyết định MÀU và CÂU hai thứ tiếng; crm/test/test-suc-khoe-web.mjs thử từng ngưỡng bằng dữ
 * liệu giả, không cần database.
 *
 * Hai loại ngưỡng, ở hai chỗ:
 *   · so với MỐC GIỜ (nhịp tim việc chạy nền, lỗi Messenger mới, Messenger im lặng) — ở đây,
 *     đổi không cần migration;
 *   · ĐẾM (yêu cầu chờ quá 2 / 24 giờ, hồ sơ quá 2 / 7 ngày, tin kẹt quá 30 phút, tin hỏng
 *     24 giờ, lỗi Messenger 7 ngày) — trong SQL của 0055. Câu chữ ở đây phải nói đúng con số
 *     đó; PHUT_TIN_KET được test đối chiếu với file migration.
 *
 * Nghĩa của từng mức (người đọc là chủ / quản lý, không phải lập trình viên). Tên mức là mã dữ liệu ('do', 'vang',
 * 'xanh', 'tat' — giữ tên); trên màn hình mỗi mức một HÌNH và một nhãn chữ, không phân biệt bằng màu
 * (SucKhoeHeThong.astro, Khánh bỏ màu trạng thái ngày 25/10/2026):
 *   đỏ   — cần xử lý NGAY: có thứ đang hỏng, hoặc khách đang bị bỏ quên. Tam giác đỏ, nhãn "Xử lý ngay".
 *   vàng — cần xem trong hôm nay. Hình thoi xám, nhãn "Xem hôm nay".
 *   xanh — ổn. Chấm đen, "Ổn".
 *   xám  — chưa bật / chưa dùng: không có gì để hỏng. Vòng rỗng, "Chưa bật".
 *
 * Không đọc được số liệu thì KHÔNG BAO GIỜ hiện "mọi thứ đang chạy tốt" — bảng nói thẳng là
 * không đọc được (xem docSucKhoe). Im lặng khi hỏng chính là thứ bảng này sinh ra để chặn.
 *
 * Thêm một việc chạy nền hay một dịch vụ ngoài mới: thêm số liệu của nó vào suc_khoe_so_lieu()
 * (migration mới — suc_khoe_he_thong() từ 0060 chỉ còn kiểm vai rồi gọi hàm này, lượt báo động
 * cũng gọi nó) và một đèn ở đây, kèm kiểm thử ở cả hai file test — và xếp mã đèn vào NHOM của
 * web/src/lib/bao-dong-chinh-sach.ts (đèn đỏ ban đêm có báo ngay không). Số liệu đọc bằng hàm
 * riêng (như docSaoLuu) thì phải gắn thêm vào bao_dong_bat_dau_luot, không thì lượt báo động không
 * bao giờ thấy đèn đó đỏ — test-bao-dong.mjs so mọi đèn trang thấy với đèn lượt báo động thấy.
 *
 * Việc chạy nền báo động (web/src/lib/bao-dong.ts) đánh giá bằng CHÍNH danhGiaSucKhoe() này, nên
 * ngưỡng của bảng và của tin báo là một.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { HaiThuTieng, NgonNguNB } from './ngon-ngu-noi-bo';
import { gioVnTuMs, homNayVn, isoGioVn } from './gio-vn.ts';

// -----------------------------------------------------------------------------
// NGƯỠNG
// -----------------------------------------------------------------------------
/** Cron chạy 5 phút một lần: 30 phút không có lượt nào = đã lỡ 6 lượt, không còn là chậm nữa. */
export const PHUT_NHIP_TIM = 30;
/** VNPay (0115): khách về với mã 00 chừng này phút mà VNPay chưa báo về → IPN hỏng. PHẢI bằng interval của ve_chua_ipn trong 0115. */
export const PHUT_CHO_IPN_VNPAY = 10;
/** Bot Messenger: lỗi của tin gần nhất trong khoảng này mới coi là "đang hỏng". */
export const PHUT_LOI_MOI = 60;
/** Bot Messenger bật mà chừng này giờ không nhận được tin nào → xem lại webhook. */
export const GIO_KHONG_CO_TIN = 72;
/** Tin giao dịch kẹt: đến hạn quá chừng này phút mà chưa gửi. PHẢI bằng interval của cho_qua_han trong 0055. */
export const PHUT_TIN_KET = 30;
/**
 * Báo động có kênh mà chừng này giờ không gửi được tin nào → vàng. Bản tóm tắt 8 giờ sáng gửi MỖI
 * ngày (kể cả khi mọi thứ xanh), nên hơn một ngày im lặng mà không ghi lỗi là việc báo động đang
 * hỏng một cách lặng lẽ.
 */
export const GIO_KHONG_GUI_BAO_DONG = 26;
/**
 * Sao lưu chạy mỗi đêm (.github/workflows/sao-luu.yml): quá chừng này giờ không có bản DÙNG ĐƯỢC nào
 * (khôi phục thử đạt) = đã lỡ ít nhất một đêm — dữ liệu từ đó tới giờ chưa có bản sao dùng được.
 */
export const GIO_SAO_LUU = 36;
/**
 * Beeftown Cân (0061): máy quầy báo về kho mỗi phút. Trong giờ mở cửa mà chừng này phút không báo → đỏ: tên ô theo
 * tảng, giá mới không xuống cân nữa. Tính từ lúc mở cửa hôm nay (bật máy lúc 10:05 không đỏ ngay từ 10:00).
 */
export const PHUT_MAY_CAN_IM = 30;
/** Máy quầy vẫn báo mà cân không trả lời (nhịp 30 giây của 2.8) chừng này phút, trong giờ mở cửa → vàng. */
export const PHUT_CAN_KHONG_TRA_LOI = 10;
/** Kho đổi (thêm / sửa hàng, ô theo tảng) mà cân chưa nhận chừng này phút → vàng. Tự gửi chạy mỗi 15–60 giây. */
export const PHUT_LECH_CAN = 15;
/**
 * Một máy quầy im quá chừng này giờ trong khi máy khác của chi nhánh vẫn báo → coi như đã thôi dùng (cài lại Beeftown Cân,
 * máy thử của quản lý, đổi chi nhánh) — không tính nữa. Không có máy nào báo thì vẫn đỏ: chi nhánh không còn máy quầy chạy.
 */
export const GIO_MAY_CAN_THOI_DUNG = 48;
/**
 * Dọn dữ liệu cá nhân (0074): số ngày cho phép chậm bấm nút dọn trước khi đèn đổi màu — hồ sơ quá hạn lưu hơn chừng
 * này ngày → đỏ; vé tải CV chưa dùng hết hạn quá chừng này ngày → vàng; dữ liệu đo lường quá 90 ngày cộng chừng này
 * ngày → vàng. PHẢI bằng các số trong ô don_dep của 0074 (test-tuyen-dung-xoa-cv.mjs đối chiếu với file migration).
 */
export const NGAY_CHO_BAM_DON = 7;

// -----------------------------------------------------------------------------
// SỐ LIỆU THÔ — đúng dạng suc_khoe_he_thong() trả về
// -----------------------------------------------------------------------------
export interface IposTho {
  co_cau_hinh: boolean; bat: boolean; cau_hinh_du: boolean;
  /** Đèn của màn Kết nối iPOS (kho_ipos_trang_thai): 'xanh' | 'vang' | 'do'. */
  den: string; mat_ket_noi: boolean; loi_tu_luc: string | null;
  nhan_hd_luc: string | null; gio_mat_ket_noi: number;
  dang_tru_kho: boolean; cho_xu_ly: number; dong_loi: number;
  bat_luc: string | null; cron_cuoi: string | null;
}

/** Một máy quầy báo trong 14 ngày (kho_may_can, 0061). Không câu lỗi, không người. */
export interface MayCanTho {
  bao_luc: string; giu_ket_noi: boolean; can_tra_loi_luc: string | null;
  tu_gui: boolean; lech_so: number | null; lech_tu: string | null; gui_loi: boolean;
  /** 0090 (Beeftown Cân 2.9.3): lần gửi gần nhất cân chưa xác nhận, từ lúc nào. Không có = database trước 0090. */
  chua_xac_nhan?: boolean; chua_xac_nhan_tu?: string | null;
}
/** Ô `can` (0061): giờ mở cửa của chi nhánh (cài ở Kết nối iPOS, mặc định 10–23) và các máy quầy. */
export interface CanTho { gio_mo_cua: number; gio_dong_cua: number; may: MayCanTho[] }

export interface ChiNhanhTho {
  id: string; ma: string; ten: string;
  ipos: IposTho;
  tin_zalo: { that_bai_24h: number; cho_qua_han: number };
  /** Ba nhóm KHÔNG chồng nhau: qua giờ hẹn; chưa tới hẹn mà chờ quá 24 giờ; chưa tới hẹn, chờ 2–24 giờ. */
  dat_ban: { form_mo: boolean; so_ban: number; cho: number; cho_qua_2_gio: number; cho_qua_24_gio: number; qua_gio_hen: number };
  /** Hai nhóm KHÔNG chồng nhau: quá 7 ngày; 2–7 ngày. */
  tuyen_dung: { moi: number; moi_qua_2_ngay: number; moi_qua_7_ngay: number };
  so_kho: { co_kho: boolean; lech: number };
  /** 0061 — đèn Beeftown Cân. Thiếu ô (database chưa chạy 0061) = chưa máy nào báo. */
  can?: CanTho;
}

/**
 * Ô don_dep (0074) — đèn "Dọn dữ liệu cá nhân", cả thương hiệu. Hai nhóm hồ sơ KHÔNG chồng nhau: quá hạn lưu 1–7
 * ngày; quá hạn hơn 7 ngày. ve_qua_han: vé tải CV chưa dùng hết hạn quá 7 ngày (mỗi vé có thể còn một CV mồ côi).
 * su_kien_qua_han: còn dữ liệu đo lường cũ hơn 97 ngày.
 */
export interface DonDepTho {
  ho_so_qua_han: number; ho_so_qua_han_7_ngay: number; ve_qua_han: number; su_kien_qua_han: boolean;
}

/** suc_khoe_sao_luu() (0058). Mốc = lúc lượt bắt đầu (dữ liệu trong bản sao là của lúc đó). */
export interface SaoLuuTho {
  /** Lượt gần nhất, bất kể kết quả; lan_cuoi_thu: khôi phục thử của lượt đó — 'dat' | 'hong' | 'chua_thu'. */
  lan_cuoi: string | null; lan_cuoi_ok: boolean | null; lan_cuoi_thu: string | null;
  /** Bản DÙNG ĐƯỢC gần nhất: sao lưu xong VÀ khôi phục thử đạt. */
  dung_duoc_cuoi: string | null; kich_thuoc: number | null;
}

export interface SucKhoeTho {
  /** now() của database — mọi phép "bao lâu trước" tính theo mốc này, không theo đồng hồ Worker. */
  luc: string;
  /** bat_luc: lần gần nhất chuyển từ tắt sang bật (0055) — không đổi khi lưu cấu hình hay khi gửi. */
  zalo: { dang_bat: boolean; che_do: string | null; bat_luc: string | null; lan_chay_cuoi: string | null; co_loi: boolean };
  messenger: { dang_bat: boolean; bat_luc: string | null; lan_nhan_cuoi: string | null; loi_cuoi_luc: string | null; loi_7_ngay: number };
  dich: { cho: number; loi: number };
  /**
   * Việc chạy nền báo động (0060). kenh: 'khong' khi chưa chọn kênh. co_loi: lượt gần nhất lỗi.
   * Thiếu ô (database chưa chạy 0060) = chưa chạy lần nào.
   */
  bao_dong?: { lan_chay_cuoi: string | null; kenh: string; co_loi: boolean; lan_gui_cuoi: string | null };
  /** 0074. Thiếu ô (database chưa chạy 0074) → đèn vàng nói rõ, không bao giờ xanh. */
  don_dep?: DonDepTho;
  /**
   * 0115 · trả trước VNPay của đơn mua thịt về. ve_chua_ipn: khách về trang kết quả với mã 00 quá PHUT_CHO_IPN_VNPAY phút
   * (trong 24 giờ) mà VNPay chưa báo về — IPN hỏng. Thiếu ô (database chưa chạy 0115) → "Chưa dùng", không bao giờ xanh.
   */
  vnpay?: { lan_mo_30_ngay: number; ipn_cuoi: string | null; ve_chua_ipn: number };
  /**
   * 0126 · khung nhắn tin Trang (Edge Function tro-ly-trang, Claude). loi_24h: lượt lỗi và lượt treo quá 5 phút trong 24
   * giờ. Thiếu ô (database chưa chạy 0126) → "Chưa bật", không bao giờ xanh.
   */
  tro_ly?: { bat: boolean; luot_24h: number; loi_24h: number; luot_cuoi: string | null };
  /**
   * 0132 · bot Zalo báo đặt bàn vào nhóm nhân viên (Edge Function dat-ban-zalo, chạy mỗi phút); 0133 · cùng hàm đẩy
   * thông báo tới điện thoại nhân viên — so_nhom đếm cả nơi nhận kênh push (mỗi chi nhánh có máy bật là một nơi).
   * chua_bao: yêu cầu khách tự gửi quá 10 phút, vẫn chờ xác nhận, mà chưa tin nào tới nơi nhận. Thiếu ô (database chưa
   * chạy 0132) → "Chưa nối".
   */
  dat_ban_zalo?: { so_nhom: number; lan_chay_cuoi: string | null; loi_cuoi_luc: string | null; da_gui_24h: number;
                   hong_24h: number; chua_bao: number };
  /**
   * 0134 · Edge Function messenger-gui-menu: nhân viên trả lời mẫu "menu" trên Messenger → hàm gửi nốt các trang menu.
   * Chỉ 30 ngày gần nhất. Mốc của lượt mới nhất / lần gửi được gần nhất / lần bị từ chối gần nhất (Meta, kho ảnh — khách
   * chưa nhận); trong 7 ngày: số lần gửi được, bị từ chối, không chắc (hết giờ chờ Meta, mất mạng, lượt "đang gửi" kẹt quá
   * 5 phút — có thể khách đã nhận), quá 24 giờ (giới hạn của Meta, không phải hỏng). Thiếu ô (database chưa chạy 0134) →
   * "Chưa bật".
   */
  messenger_menu?: { lan_cuoi: string | null; gui_cuoi: string | null; loi_cuoi: string | null; gui_7_ngay: number;
                     loi_7_ngay: number; khong_ro_7_ngay: number; qua_24h_7_ngay: number };
  /** Gắn thêm từ suc_khoe_sao_luu() (docSucKhoeVaSaoLuu). undefined: database chưa chạy 0058; null: không đọc được. */
  sao_luu?: SaoLuuTho | null;
  chi_nhanh: ChiNhanhTho[];
}

export type KetQuaDoc =
  | { ok: true; tho: SucKhoeTho }
  /** chuaCoHam: database chưa chạy migration 0055 — không phải lỗi mạng. */
  | { ok: false; chuaCoHam: boolean };

function laDoiTuong(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Đủ khung để đánh giá; từng ô thiếu thì danhGiaSucKhoe tự coi là 0 / tắt. */
export function laSucKhoeTho(v: unknown): v is SucKhoeTho {
  return laDoiTuong(v) && typeof v.luc === 'string' && Number.isFinite(Date.parse(v.luc))
    && laDoiTuong(v.zalo) && laDoiTuong(v.messenger) && laDoiTuong(v.dich)
    && Array.isArray(v.chi_nhanh) && v.chi_nhanh.every(c => laDoiTuong(c) && typeof c.id === 'string');
}

/**
 * Chính hàm `ten` chưa có (database chưa chạy migration của nó): PGRST202 của PostgREST hoặc 42883
 * của Postgres, VÀ câu lỗi nhắc đúng tên hàm. Chỉ xét mã thì một hàm CON bị đổi / xóa (42883
 * "function kho_ipos_trang_thai(uuid) does not exist") thành "chưa chạy migration" mức vàng ("Xem hôm nay"),
 * không log — hỏng thật bị giấu đi.
 */
export function laThieuHam(e: { code?: string | null; message?: string | null } | null | undefined,
                           ten: 'suc_khoe_he_thong' | 'suc_khoe_sao_luu' = 'suc_khoe_he_thong'): boolean {
  if (!e) return false;
  return (e.code === 'PGRST202' || e.code === '42883') && new RegExp(`\\b${ten}\\b`).test(e.message ?? '');
}

/**
 * Gọi suc_khoe_he_thong(). Không bao giờ ném lỗi: mạng hỏng / database lỗi / dạng lạ → ok:false,
 * ghi một dòng log (không kèm dữ liệu — hàm không trả dữ liệu cá nhân, câu lỗi Supabase thì có thể
 * kèm tên bảng nên chỉ ghi mã và câu).
 */
export async function docSucKhoe(client: Pick<SupabaseClient, 'rpc'>): Promise<KetQuaDoc> {
  try {
    const { data, error } = await client.rpc('suc_khoe_he_thong');
    if (error) {
      const thieu = laThieuHam(error);
      if (!thieu) console.error('[suc-khoe] rpc suc_khoe_he_thong failed:', error.code ?? '', error.message ?? '');
      return { ok: false, chuaCoHam: thieu };
    }
    if (!laSucKhoeTho(data)) {
      console.error('[suc-khoe] rpc suc_khoe_he_thong returned an unexpected shape');
      return { ok: false, chuaCoHam: false };
    }
    return { ok: true, tho: data };
  } catch (e) {
    console.error('[suc-khoe] rpc suc_khoe_he_thong threw:', e instanceof Error ? e.message : String(e));
    return { ok: false, chuaCoHam: false };
  }
}

/**
 * Gọi suc_khoe_sao_luu() (0058). Không bao giờ ném lỗi. undefined = database chưa chạy 0058 (không có
 * hàm); null = không đọc được lúc này (mạng, lỗi, dạng lạ) — đèn nói rõ, không bao giờ xanh.
 */
export async function docSaoLuu(client: Pick<SupabaseClient, 'rpc'>): Promise<SaoLuuTho | null | undefined> {
  try {
    const { data, error } = await client.rpc('suc_khoe_sao_luu');
    if (error) {
      if (laThieuHam(error, 'suc_khoe_sao_luu')) return undefined;
      console.error('[suc-khoe] rpc suc_khoe_sao_luu failed:', error.code ?? '', error.message ?? '');
      return null;
    }
    if (!laDoiTuong(data)) {
      console.error('[suc-khoe] rpc suc_khoe_sao_luu returned an unexpected shape');
      return null;
    }
    return data as unknown as SaoLuuTho;
  } catch (e) {
    console.error('[suc-khoe] rpc suc_khoe_sao_luu threw:', e instanceof Error ? e.message : String(e));
    return null;
  }
}

/**
 * Thứ trang Tổng quan gọi: hai hàm song song, số liệu sao lưu gắn vào tho.sao_luu. Hai hàm riêng (không một)
 * để migration sao lưu không phải định nghĩa lại suc_khoe_he_thong() — xem đầu 0058.
 */
export async function docSucKhoeVaSaoLuu(client: Pick<SupabaseClient, 'rpc'>): Promise<KetQuaDoc> {
  const [kq, saoLuu] = await Promise.all([docSucKhoe(client), docSaoLuu(client)]);
  return kq.ok ? { ok: true, tho: { ...kq.tho, sao_luu: saoLuu } } : kq;
}

// -----------------------------------------------------------------------------
// ĐÁNH GIÁ
// -----------------------------------------------------------------------------
export type MauDen = 'xanh' | 'vang' | 'do' | 'tat';
export type MaDen = 'dat_ban' | 'ipos' | 'so_kho' | 'can' | 'tin_zalo' | 'tuyen_dung' | 'zalo' | 'messenger' | 'dich' | 'sao_luu' | 'bao_dong'
  | 'don_dep' | 'vnpay' | 'tro_ly' | 'dat_ban_zalo' | 'messenger_menu';

export interface Den {
  ma: MaDen;
  ten: string;
  mau: MauDen;
  /** Một câu: vì sao màu này, và làm gì. */
  cau: string;
  /** Màn xử lý; null khi không có màn nào (việc của người quản trị kỹ thuật). */
  di: string | null;
}

export interface KhoiDen {
  /** 'thuong_hieu' hoặc id chi nhánh. */
  ma: string;
  ten: string;
  den: Den[];
}

export interface SucKhoe {
  khoi: KhoiDen[];
  soDo: number;
  soVang: number;
  /** Giờ VN "HH:MM" của số liệu. */
  gio: string;
}

type Cau = HaiThuTieng<string>;
interface VanDe { muc: 'do' | 'vang'; cau: Cau }

const TEN: Record<MaDen, Cau> = {
  dat_ban:    { vi: 'Đặt bàn', en: 'Bookings' },
  ipos:       { vi: 'iPOS', en: 'iPOS' },
  so_kho:     { vi: 'Sổ kho', en: 'Stock ledger' },
  can:        { vi: 'Beeftown Cân', en: 'Beeftown Scale' },
  tin_zalo:   { vi: 'Tin Zalo', en: 'Zalo messages' },
  tuyen_dung: { vi: 'Hồ sơ ứng tuyển', en: 'Job applications' },
  zalo:       { vi: 'Bộ gửi tin Zalo', en: 'Zalo sender' },
  messenger:  { vi: 'Bot Messenger', en: 'Messenger bot' },
  dich:       { vi: 'Máy dịch', en: 'Machine translation' },
  sao_luu:    { vi: 'Sao lưu dữ liệu', en: 'Data backup' },
  bao_dong:   { vi: 'Báo động', en: 'Alerts' },
  don_dep:    { vi: 'Dọn dữ liệu cá nhân', en: 'Personal data clean-up' },
  vnpay:      { vi: 'Thanh toán VNPay', en: 'VNPay payments' },
  tro_ly:     { vi: 'Trợ lý Trang', en: 'Trang assistant' },
  dat_ban_zalo: { vi: 'Báo đặt bàn cho nhân viên', en: 'Booking alerts to staff' },
  messenger_menu: { vi: 'Gửi menu qua Messenger', en: 'Messenger menu sending' },
};

export const TEN_THUONG_HIEU: Cau = { vi: 'Toàn thương hiệu', en: 'Whole brand' };

const so = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const ms = (v: unknown): number | null => {
  if (typeof v !== 'string') return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};
const s = (n: number) => (n === 1 ? '' : 's');

/** "45 phút", "3 giờ", "2 ngày" — một khoảng thời gian, làm tròn cho dễ đọc. */
export function khoangThoiGian(phut: number): Cau {
  const p = Math.max(1, Math.round(phut));
  if (p < 60) return { vi: `${p} phút`, en: `${p} min` };
  const g = Math.round(p / 60);
  if (g < 48) return { vi: `${g} giờ`, en: `${g} hour${s(g)}` };
  const d = Math.round(g / 24);
  return { vi: `${d} ngày`, en: `${d} days` };
}

/** "45 phút trước"; dưới một phút → "vừa xong". Mốc ở tương lai (lệch đồng hồ) cũng là "vừa xong". */
export function tuTruoc(bayGio: number, moc: number): Cau {
  const phut = (bayGio - moc) / 60000;
  if (phut < 1) return { vi: 'vừa xong', en: 'just now' };
  const k = khoangThoiGian(phut);
  return { vi: `${k.vi} trước`, en: `${k.en} ago` };
}

/** Màu = vấn đề nặng nhất; câu = các vấn đề, đỏ trước. Không có vấn đề → xanh với câu khiTot. */
function denTu(ma: MaDen, vanDe: VanDe[], khiTot: Cau, di: string | null, nn: NgonNguNB): Den {
  const doTruoc = [...vanDe.filter(v => v.muc === 'do'), ...vanDe.filter(v => v.muc === 'vang')];
  return {
    ma, ten: TEN[ma][nn], di,
    mau: doTruoc.length === 0 ? 'xanh' : doTruoc[0].muc,
    cau: doTruoc.length === 0 ? khiTot[nn] : doTruoc.map(v => v.cau[nn]).join(' · '),
  };
}

function denTat(ma: MaDen, cau: Cau, di: string | null, nn: NgonNguNB): Den {
  return { ma, ten: TEN[ma][nn], mau: 'tat', cau: cau[nn], di };
}

// --- Đặt bàn -----------------------------------------------------------------
function denDatBan(d: Partial<ChiNhanhTho['dat_ban']> | undefined, nn: NgonNguNB): Den {
  // so_ban không còn là việc phải làm: chi nhánh chưa nhập bàn thì database không tính sức chứa (0100).
  const formMo = d?.form_mo === true, cho = so(d?.cho);
  const qua2 = so(d?.cho_qua_2_gio), qua24 = so(d?.cho_qua_24_gio), quaHen = so(d?.qua_gio_hen);
  const di = '/noi-bo/dat-ban';
  // Đóng mà không ai chờ: việc duy nhất là bật lại — nút bật ở màn Cài đặt.
  if (!formMo && cho === 0) return denTat('dat_ban', { vi: 'Form đặt bàn đang đóng.', en: 'The booking form is closed.' }, '/noi-bo/cai-dat', nn);
  const v: VanDe[] = [];
  if (quaHen > 0) v.push({ muc: 'do', cau: {
    vi: `${quaHen} yêu cầu đã qua giờ hẹn mà chưa ai xác nhận`,
    en: `${quaHen} request${s(quaHen)} past the booked time with nobody confirming` } });
  if (qua24 > 0) v.push({ muc: 'do', cau: {
    vi: `${qua24} yêu cầu chờ quá 24 giờ chưa ai gọi lại`,
    en: `${qua24} request${s(qua24)} waiting over 24 hours for a call back` } });
  if (qua2 > 0) v.push({ muc: 'vang', cau: {
    vi: `${qua2} yêu cầu chờ quá 2 giờ`,
    en: `${qua2} request${s(qua2)} waiting over 2 hours` } });
  const khiTot: Cau = cho > 0
    ? { vi: `${cho} yêu cầu mới đang chờ gọi lại (chưa quá 2 giờ).`, en: `${cho} new request${s(cho)} waiting for a call back (under 2 hours).` }
    : { vi: 'Không có yêu cầu nào đang chờ.', en: 'No request is waiting.' };
  return denTu('dat_ban', v, khiTot, di, nn);
}

// --- Hồ sơ ứng tuyển ---------------------------------------------------------
function denTuyenDung(d: Partial<ChiNhanhTho['tuyen_dung']> | undefined, nn: NgonNguNB): Den {
  const moi = so(d?.moi), qua2 = so(d?.moi_qua_2_ngay), qua7 = so(d?.moi_qua_7_ngay);
  const v: VanDe[] = [];
  if (qua7 > 0) v.push({ muc: 'do', cau: {
    vi: `${qua7} hồ sơ chưa ai mở quá 7 ngày — ứng viên có thể đã nhận việc chỗ khác`,
    en: `${qua7} application${s(qua7)} unopened for over 7 days — the candidate may have taken another job` } });
  if (qua2 > 0) v.push({ muc: 'vang', cau: {
    vi: `${qua2} hồ sơ chưa ai mở quá 2 ngày`,
    en: `${qua2} application${s(qua2)} unopened for over 2 days` } });
  const khiTot: Cau = moi > 0
    ? { vi: `${moi} hồ sơ mới (chưa quá 2 ngày).`, en: `${moi} new application${s(moi)} (under 2 days).` }
    : { vi: 'Không có hồ sơ nào nằm chờ.', en: 'No application is waiting.' };
  return denTu('tuyen_dung', v, khiTot, '/noi-bo/tuyen-dung', nn);
}

// --- iPOS ----------------------------------------------------------------------
function denIpos(d: Partial<IposTho> | undefined, maCn: string, bayGio: number, nn: NgonNguNB): Den {
  const cn = `?cn=${encodeURIComponent(maCn)}`;
  const diCaiDat = `/noi-bo/kho/cai-dat/ipos${cn}`;
  if (d?.co_cau_hinh !== true || d?.bat !== true) {
    return denTat('ipos', { vi: 'Chưa bật đồng bộ iPOS.', en: 'iPOS sync is not turned on.' }, diCaiDat, nn);
  }
  if (d.cau_hinh_du !== true) {
    return denTu('ipos', [{ muc: 'vang', cau: {
      vi: 'Đã bật nhưng chưa cấu hình đủ (mã cửa hàng iPOS, quầy bán) — kho chưa nhận được hóa đơn.',
      en: 'Turned on but not fully configured (iPOS store codes, selling counter) — no invoice reaches the stock yet.' } }],
      { vi: '', en: '' }, diCaiDat, nn);
  }
  // Nhịp tim: lượt cron gần nhất, hoặc lúc vừa bật (cron chưa kịp chạy lượt đầu).
  const cron = ms(d.cron_cuoi), batLuc = ms(d.bat_luc);
  const moc = Math.max(cron ?? -Infinity, batLuc ?? -Infinity);
  if (!Number.isFinite(moc) || bayGio - moc > PHUT_NHIP_TIM * 60000) {
    return denTu('ipos', [{ muc: 'do', cau: cron === null
      ? { vi: 'Việc tự đồng bộ 5 phút một lần chưa chạy lượt nào — báo người quản trị kỹ thuật kiểm tra Cron và bí mật iPOS của Worker.',
          en: 'The 5-minute automatic sync has never run — ask the technical admin to check the Cron trigger and the Worker iPOS secrets.' }
      : { vi: `Việc tự đồng bộ 5 phút một lần đã dừng — lượt gần nhất ${tuTruoc(bayGio, cron).vi}. Báo người quản trị kỹ thuật kiểm tra Cron và bí mật iPOS của Worker.`,
          en: `The 5-minute automatic sync has stopped — last run ${tuTruoc(bayGio, cron).en}. Ask the technical admin to check the Cron trigger and the Worker iPOS secrets.` } }],
      { vi: '', en: '' }, diCaiDat, nn);
  }
  if (d.den === 'do') {
    const loiTu = ms(d.loi_tu_luc);
    return denTu('ipos', [{ muc: 'do', cau: d.mat_ket_noi && loiTu !== null
      ? { vi: `Lần cập nhật gần nhất bị lỗi (lỗi từ ${tuTruoc(bayGio, loiTu).vi}) — mở Kết nối iPOS, bấm "Cập nhật ngay".`,
          en: `The latest update failed (failing since ${tuTruoc(bayGio, loiTu).en}) — open iPOS connection and press "Update now".` }
      : { vi: `Hơn ${so(d.gio_mat_ket_noi)} giờ trong giờ mở cửa không nhận được hóa đơn nào từ iPOS — kiểm tra máy iPOS và địa chỉ nhận hóa đơn.`,
          en: `No iPOS invoice for over ${so(d.gio_mat_ket_noi)} opening hours — check the iPOS machine and the invoice address.` } }],
      { vi: '', en: '' }, diCaiDat, nn);
  }
  const hd = ms(d.nhan_hd_luc);
  const khiTot: Cau = hd === null
    ? { vi: 'Kho đang tự trừ theo iPOS.', en: 'Stock is deducted from iPOS automatically.' }
    : { vi: `Kho đang tự trừ theo iPOS — hóa đơn gần nhất ${tuTruoc(bayGio, hd).vi}.`,
        en: `Stock is deducted from iPOS automatically — last invoice ${tuTruoc(bayGio, hd).en}.` };
  if (d.den === 'vang') {
    if (d.dang_tru_kho !== true) {
      return denTu('ipos', [{ muc: 'vang', cau: {
        vi: 'Đang nhận hóa đơn iPOS nhưng CHƯA trừ kho — còn dùng đếm quầy làm số bán.',
        en: 'iPOS invoices arrive but stock is NOT deducted yet — counter counts are still used as sales.' } }],
        khiTot, diCaiDat, nn);
    }
    const n = so(d.cho_xu_ly) + so(d.dong_loi);
    return denTu('ipos', [{ muc: 'vang', cau: {
      vi: `${n} dòng bán chưa trừ được kho — mở Bán hàng iPOS để xử lý.`,
      en: `${n} sales line${s(n)} could not be deducted — open iPOS sales to resolve.` } }],
      khiTot, `/noi-bo/kho/ban-ipos${cn}`, nn);
  }
  // Giá trị đèn lạ (database đổi mà web chưa theo kịp): không rõ thì không được xanh.
  if (d.den !== 'xanh') {
    return denTu('ipos', [{ muc: 'vang', cau: {
      vi: 'Không rõ trạng thái iPOS — mở Kết nối iPOS để xem.',
      en: 'Unknown iPOS status — open iPOS connection to check.' } }], khiTot, diCaiDat, nn);
  }
  return denTu('ipos', [], khiTot, diCaiDat, nn);
}

// --- Sổ kho --------------------------------------------------------------------
function denSoKho(d: Partial<ChiNhanhTho['so_kho']> | undefined, maCn: string, nn: NgonNguNB): Den {
  const di = `/noi-bo/kho?cn=${encodeURIComponent(maCn)}`;
  if (d?.co_kho !== true) return denTat('so_kho', { vi: 'Chưa dùng kho.', en: 'Stock is not in use.' }, di, nn);
  const lech = so(d.lech);
  return denTu('so_kho', lech > 0 ? [{ muc: 'do', cau: {
    vi: `${lech} lô có tồn lệch sổ kho — dữ liệu kho đã sai. Báo ngay người quản trị kỹ thuật, đừng sửa tay.`,
    en: `${lech} lot${s(lech)} with stock that does not match the ledger — the stock data is wrong. Tell the technical admin now; do not fix it by hand.` } }] : [],
    { vi: 'Tồn kho khớp sổ kho.', en: 'Stock matches the ledger.' }, di, nn);
}

// --- Beeftown Cân (máy quầy, 0061) ---------------------------------------------------
/**
 * Mỗi máy quầy báo về kho mỗi phút (kho_may_can_bao). Đỏ: trong giờ mở cửa KHÔNG máy nào của chi nhánh báo quá
 * PHUT_MAY_CAN_IM phút (tính từ lúc mở cửa hôm nay) — tên ô theo tảng, giá mới không còn xuống cân. Vàng (trong giờ mở cửa):
 * một máy khác im (máy im quá GIO_MAY_CAN_THOI_DUNG giờ coi như đã thôi dùng), cân không trả lời, kho đổi mà cân chưa nhận
 * quá PHUT_LECH_CAN phút, lần tự gửi gần nhất hỏng. Ngoài giờ mở cửa máy, cân tắt là bình thường.
 */
function denCan(d: Partial<CanTho> | undefined, maCn: string, bayGio: number, nn: NgonNguNB): Den {
  const di = `/noi-bo/kho/cai-dat/can?cn=${encodeURIComponent(maCn)}`;
  const may = Array.isArray(d?.may) ? d.may : [];
  if (may.length === 0) {
    return denTat('can', { vi: 'Chưa máy quầy nào chạy Beeftown Cân báo về kho (14 ngày qua).',
                           en: 'No counter computer running Beeftown Scale has reported to the stock system in the last 14 days.' }, di, nn);
  }
  const mo = Number.isInteger(d?.gio_mo_cua) ? Number(d?.gio_mo_cua) : 10;
  const dong = Number.isInteger(d?.gio_dong_cua) ? Number(d?.gio_dong_cua) : 23;
  const gio = Number(gioVnTuMs(bayGio).slice(11, 13));
  const trongGio = gio >= mo && gio < dong;
  const [nam, thang, ngay] = homNayVn(bayGio).split('-').map(Number);
  const mocMoCua = Date.parse(isoGioVn(nam, thang, ngay, Math.min(Math.max(mo, 0), 23), 0) ?? '');
  // Đã mở cửa quá PHUT_MAY_CAN_IM phút: bật máy lúc 10:05 không đỏ từ 10:00. Mốc "từ lúc nào" của lệch cũng tính từ lúc mở
  // cửa — lệch từ nửa đêm (HSD đếm ngược, cân tắt) không vàng ngay lúc 10:00.
  const quaMoCua = trongGio && bayGio - mocMoCua > PHUT_MAY_CAN_IM * 60000;
  const tuMoCua = (t: number) => Math.max(t, mocMoCua);
  // Còn báo: lần báo gần nhất trong PHUT_MAY_CAN_IM phút (máy báo mỗi phút).
  const song = (m: MayCanTho) => { const b = ms(m.bao_luc); return b !== null && bayGio - b <= PHUT_MAY_CAN_IM * 60000; };
  const conBao = may.filter(song);
  const imLang = may.filter(m => !song(m));
  // Máy khác vẫn báo mà máy này im quá GIO_MAY_CAN_THOI_DUNG giờ → đã thôi dùng, bỏ qua.
  const imCanBao = conBao.length > 0
    ? imLang.filter(m => bayGio - (ms(m.bao_luc) ?? -Infinity) <= GIO_MAY_CAN_THOI_DUNG * 3600000) : imLang;
  const v: VanDe[] = [];

  if (quaMoCua && imCanBao.length > 0) {
    const cu = Math.min(...imCanBao.map(m => ms(m.bao_luc) ?? bayGio));
    if (conBao.length === 0) {
      const ai = imCanBao.length === 1 ? { vi: 'Máy quầy', en: 'The counter computer' }
        : { vi: `${imCanBao.length} máy quầy`, en: `${imCanBao.length} counter computers` };
      v.push({ muc: 'do', cau: {
        vi: `${ai.vi} chạy Beeftown Cân không báo về kho từ ${tuTruoc(bayGio, cu).vi} — giá mới và tên ô theo tảng không xuống cân. Bật máy quầy, mở Beeftown Cân và đăng nhập kho`,
        en: `${ai.en} running Beeftown Scale ${imCanBao.length === 1 ? 'has' : 'have'} not reported since ${tuTruoc(bayGio, cu).en} — new prices and primal slot names do not reach the scale. Turn on the counter computer, open Beeftown Scale and sign in` } });
    } else {
      const n = imCanBao.length;
      v.push({ muc: 'vang', cau: {
        vi: `${n} máy quầy khác không báo về kho từ ${tuTruoc(bayGio, cu).vi} — máy đó đã thôi dùng thì bỏ qua (tự hết sau ${GIO_MAY_CAN_THOI_DUNG} giờ)`,
        en: `${n} other counter computer${s(n)} ${n === 1 ? 'has' : 'have'} not reported since ${tuTruoc(bayGio, cu).en} — if it is no longer used, ignore this (clears after ${GIO_MAY_CAN_THOI_DUNG} hours)` } });
    }
  }
  // Vàng chỉ trong giờ mở cửa: ngoài giờ cân tắt, máy quầy để qua đêm là bình thường.
  const khongTraLoi = quaMoCua ? conBao.filter(m => m.giu_ket_noi === true
    && (ms(m.can_tra_loi_luc) === null || bayGio - tuMoCua(ms(m.can_tra_loi_luc) as number) > PHUT_CAN_KHONG_TRA_LOI * 60000)) : [];
  if (khongTraLoi.length > 0) {
    const tl = khongTraLoi.map(m => ms(m.can_tra_loi_luc)).filter((x): x is number => x !== null);
    const tu: Cau = tl.length ? { vi: ` từ ${tuTruoc(bayGio, Math.min(...tl)).vi}`, en: ` since ${tuTruoc(bayGio, Math.min(...tl)).en}` } : { vi: '', en: '' };
    v.push({ muc: 'vang', cau: {
      vi: `Beeftown Cân không nói chuyện được với cân${tu.vi} — xem cân có bật, cùng WiFi không (ô Cân trong Beeftown Cân)`,
      en: `Beeftown Scale cannot talk to the scale${tu.en} — check the scale is on and on the same Wi-Fi (Scale box in Beeftown Scale)` } });
  }
  const lech = trongGio ? conBao.filter(m => so(m.lech_so) > 0 && ms(m.lech_tu) !== null
    && bayGio - tuMoCua(ms(m.lech_tu) as number) > PHUT_LECH_CAN * 60000) : [];
  if (lech.length > 0) {
    const n = Math.max(...lech.map(m => so(m.lech_so)));
    const tu = Math.min(...lech.map(m => ms(m.lech_tu) as number));
    const tuGui = lech.every(m => m.tu_gui === true);
    v.push({ muc: 'vang', cau: tuGui
      ? { vi: `${n} hàng kho đã đổi mà cân chưa nhận (từ ${tuTruoc(bayGio, tu).vi}) — tự gửi đang dừng, mở Beeftown Cân xem câu báo ở ô Cân`,
          en: `${n} item${s(n)} changed in stock but not on the scale yet (since ${tuTruoc(bayGio, tu).en}) — automatic sending is paused; open Beeftown Scale and read the Scale box` }
      : { vi: `${n} hàng kho đã đổi mà cân chưa nhận (từ ${tuTruoc(bayGio, tu).vi}) — Tự gửi đang tắt: quản lý bấm Gửi xuống cân, hoặc bật Tự gửi ở Cài đặt của Beeftown Cân`,
          en: `${n} item${s(n)} changed in stock but not on the scale yet (since ${tuTruoc(bayGio, tu).en}) — automatic sending is off: a manager presses Send to scale, or turns on automatic sending in Beeftown Scale settings` } });
  }
  // 0090: lần gửi gần nhất cân chưa xác nhận quá PHUT_LECH_CAN phút (tính từ lúc mở cửa) — cân có thể còn giá / tên cũ kể cả
  // khi lech_so = 0 (máy vừa lên từ Beeftown Cân 2.9.2, kho quay về như lần đã xác nhận). Đã có câu lệch kho thì đủ.
  const chuaXn = trongGio && lech.length === 0 ? conBao.filter(m => m.chua_xac_nhan === true && ms(m.chua_xac_nhan_tu) !== null
    && bayGio - tuMoCua(ms(m.chua_xac_nhan_tu) as number) > PHUT_LECH_CAN * 60000) : [];
  if (chuaXn.length > 0) {
    const tu = Math.min(...chuaXn.map(m => ms(m.chua_xac_nhan_tu) as number));
    v.push({ muc: 'vang', cau: {
      vi: `Lần gửi gần nhất của Beeftown Cân chưa được cân xác nhận (từ ${tuTruoc(bayGio, tu).vi}) — cân có thể còn giá / tên cũ; mở Beeftown Cân xem câu báo ở ô Cân (phần mềm của hãng đang mở thì đóng lại)`,
      en: `Beeftown Scale's latest send has not been confirmed by the scale (since ${tuTruoc(bayGio, tu).en}) — the scale may still have old prices / names; open Beeftown Scale and read the Scale box (close the manufacturer's software if it is open)` } });
  }
  if (trongGio && lech.length === 0 && chuaXn.length === 0 && conBao.some(m => m.tu_gui === true && m.gui_loi === true)) {
    v.push({ muc: 'vang', cau: {
      vi: 'Lần tự gửi xuống cân gần nhất bị lỗi — mở Beeftown Cân xem câu báo ở ô Cân',
      en: 'The latest automatic send to the scale failed — open Beeftown Scale and read the Scale box' } });
  }
  const moiNhat = Math.max(...may.map(m => ms(m.bao_luc) ?? -Infinity));
  const lanCuoi = Number.isFinite(moiNhat) ? tuTruoc(bayGio, moiNhat) : { vi: 'không rõ', en: 'unknown' };
  const khiTot: Cau = conBao.length > 0
    ? { vi: `${conBao.length} máy quầy đang báo về kho — lần cuối ${lanCuoi.vi}.`,
        en: `${conBao.length} counter computer${s(conBao.length)} reporting — last ${lanCuoi.en}.` }
    : trongGio
      ? { vi: `Mới mở cửa (${mo}:00) — đang chờ máy quầy báo; lần cuối ${lanCuoi.vi}.`,
          en: `Just opened (${mo}:00) — waiting for the counter computer to report; last ${lanCuoi.en}.` }
      : { vi: `Ngoài giờ mở cửa (${mo}:00–${dong}:00) — máy quầy báo lần cuối ${lanCuoi.vi}.`,
          en: `Outside opening hours (${mo}:00–${dong}:00) — the counter computer last reported ${lanCuoi.en}.` };
  return denTu('can', v, khiTot, di, nn);
}

// --- Tin Zalo của chi nhánh ------------------------------------------------------
function denTinZalo(d: Partial<ChiNhanhTho['tin_zalo']> | undefined, zaloBat: boolean, nn: NgonNguNB): Den {
  const di = '/noi-bo/zalo';
  if (!zaloBat) return denTat('tin_zalo', { vi: 'Gửi tin Zalo chưa bật.', en: 'Zalo messaging is not turned on.' }, di, nn);
  const ket = so(d?.cho_qua_han), hong = so(d?.that_bai_24h);
  const v: VanDe[] = [];
  if (ket > 0) v.push({ muc: 'do', cau: {
    vi: `${ket} tin giao dịch đến hạn quá ${PHUT_TIN_KET} phút mà chưa gửi`,
    en: `${ket} transactional message${s(ket)} due over ${PHUT_TIN_KET} min ago and still not sent` } });
  if (hong > 0) v.push({ muc: 'vang', cau: {
    vi: `${hong} tin đến hạn trong 24 giờ qua đã hỏng hoặc bị Zalo từ chối`,
    en: `${hong} message${s(hong)} due in the last 24 hours failed or ${hong === 1 ? 'was' : 'were'} rejected by Zalo` } });
  return denTu('tin_zalo', v, { vi: 'Tin gửi bình thường.', en: 'Messages go out normally.' }, di, nn);
}

// --- Bộ gửi Zalo (cả thương hiệu) --------------------------------------------------
function denZalo(z: Partial<SucKhoeTho['zalo']>, laChu: boolean, bayGio: number, nn: NgonNguNB): Den {
  const di = laChu ? '/noi-bo/zalo/cai-dat' : '/noi-bo/zalo';
  if (z.dang_bat !== true) return denTat('zalo', { vi: 'Chưa bật.', en: 'Not turned on.' }, di, nn);
  // Lượt chạy TỪ KHI BẬT: lượt cũ trước một lần tắt / bật lại không nói gì về bộ gửi bây giờ.
  const batLuc = ms(z.bat_luc), chayCu = ms(z.lan_chay_cuoi);
  const chay = chayCu !== null && (batLuc === null || chayCu >= batLuc) ? chayCu : null;
  const moc = Math.max(chay ?? -Infinity, batLuc ?? -Infinity);
  const v: VanDe[] = [];
  if (!Number.isFinite(moc) || bayGio - moc > PHUT_NHIP_TIM * 60000) v.push({ muc: 'do', cau: chay === null
    ? { vi: 'Bộ gửi chưa chạy lượt nào kể từ khi bật — báo người quản trị kỹ thuật kiểm tra Cron và bí mật Zalo của Worker',
        en: 'The sender has not run once since it was turned on — ask the technical admin to check the Cron trigger and the Worker Zalo secrets' }
    : { vi: `Bộ gửi đã dừng (lượt gần nhất ${tuTruoc(bayGio, chay).vi}) — báo người quản trị kỹ thuật kiểm tra Cron và bí mật Zalo của Worker`,
        en: `The sender has stopped (last run ${tuTruoc(bayGio, chay).en}) — ask the technical admin to check the Cron trigger and the Worker Zalo secrets` } });
  // Cả hai cùng hiện: lỗi của lượt cuối thường là lý do bộ gửi dừng (token hỏng, thiếu bí mật).
  if (z.co_loi === true) v.push({ muc: 'do', cau: {
    vi: 'Lượt gửi gần nhất bị lỗi — mở màn Zalo để xem lỗi',
    en: 'The latest sending run failed — open the Zalo screen to see the error' } });
  if (z.che_do === 'thu') v.push({ muc: 'vang', cau: {
    vi: 'Đang ở chế độ thử: chỉ tài khoản quản trị của Zalo OA nhận được tin, khách thật chưa nhận gì',
    en: 'Test mode: only admin accounts of the Zalo OA receive messages, real customers receive nothing' } });
  return denTu('zalo', v, chay === null
    ? { vi: 'Bộ gửi vừa bật, đang chờ lượt đầu.', en: 'Just turned on, waiting for the first run.' }
    : { vi: `Bộ gửi chạy bình thường — lượt gần nhất ${tuTruoc(bayGio, chay).vi}.`,
        en: `The sender runs normally — last run ${tuTruoc(bayGio, chay).en}.` }, di, nn);
}

// --- Bot Messenger (cả thương hiệu) ------------------------------------------------
function denMessenger(m: Partial<SucKhoeTho['messenger']>, bayGio: number, nn: NgonNguNB): Den {
  const di = '/noi-bo/messenger';
  if (m.dang_bat !== true) return denTat('messenger', { vi: 'Chưa bật.', en: 'Not turned on.' }, di, nn);
  const loiLuc = ms(m.loi_cuoi_luc), nhan = ms(m.lan_nhan_cuoi), batLuc = ms(m.bat_luc), loi7 = so(m.loi_7_ngay);
  const v: VanDe[] = [];
  // Lỗi mới VÀ không có tin nào đến sau lỗi đó: tin gần nhất của khách chưa được trả lời.
  // (Tin đến sau mà trả lời được thì bot đã chạy lại — chỉ còn là "có lỗi trong tuần".)
  if (loiLuc !== null && bayGio - loiLuc <= PHUT_LOI_MOI * 60000 && (nhan === null || loiLuc >= nhan)) {
    v.push({ muc: 'do', cau: {
      vi: `Tin gần nhất của khách bị lỗi (${tuTruoc(bayGio, loiLuc).vi}), bot có thể đang không trả lời được — mở màn Messenger để xem lỗi`,
      en: `The latest customer message failed (${tuTruoc(bayGio, loiLuc).en}), the bot may not be replying — open the Messenger screen to see the error` } });
  } else if (loi7 > 0) {
    v.push({ muc: 'vang', cau: {
      vi: `${loi7} lỗi trong 7 ngày qua`,
      en: `${loi7} error${s(loi7)} in the last 7 days` } });
  }
  // Im lặng tính từ tin gần nhất, hoặc từ lúc bật nếu từ khi bật chưa có tin nào. KHÔNG tính từ
  // lần lưu cấu hình: sửa lời chào không làm webhook sống lại.
  const nhanTuKhiBat = nhan !== null && (batLuc === null || nhan >= batLuc) ? nhan : null;
  const moc = Math.max(nhanTuKhiBat ?? -Infinity, batLuc ?? -Infinity);
  if (Number.isFinite(moc) && bayGio - moc > GIO_KHONG_CO_TIN * 3600000) v.push({ muc: 'vang', cau: nhanTuKhiBat === null
    ? { vi: 'Chưa nhận được tin nào từ Facebook kể từ khi bật — nhắn thử vào Trang để kiểm tra webhook',
        en: 'No message from Facebook since it was turned on — send a test message to the Page to check the webhook' }
    : { vi: `Không nhận được tin nào từ Facebook ${khoangThoiGian((bayGio - nhanTuKhiBat) / 60000).vi} nay — nhắn thử vào Trang để kiểm tra webhook`,
        en: `No message from Facebook for ${khoangThoiGian((bayGio - nhanTuKhiBat) / 60000).en} — send a test message to the Page to check the webhook` } });
  return denTu('messenger', v, nhan === null
    ? { vi: 'Bot đang bật, chưa có tin nào.', en: 'The bot is on, no message yet.' }
    : { vi: `Bot trả lời bình thường — tin gần nhất ${tuTruoc(bayGio, nhan).vi}.`,
        en: `The bot replies normally — last message ${tuTruoc(bayGio, nhan).en}.` }, di, nn);
}

// --- Thanh toán VNPay của đơn mua thịt về (cả thương hiệu — một Terminal, 0115) -------
function denVnpay(v: Partial<NonNullable<SucKhoeTho['vnpay']>> | undefined, bayGio: number, nn: NgonNguNB): Den {
  const di = '/noi-bo/don-mua-thit';
  if (!v) return denTat('vnpay', { vi: 'Chưa có số liệu — database chưa chạy migration 0115.', en: 'No data yet — the database has not run migration 0115.' }, di, nn);
  const mo = so(v.lan_mo_30_ngay), ipn = ms(v.ipn_cuoi), ve = so(v.ve_chua_ipn);
  if (mo === 0 && ipn === null && ve === 0) {
    return denTat('vnpay', { vi: 'Chưa có khách mở trang trả tiền VNPay trong 30 ngày qua.', en: 'No customer opened the VNPay payment page in the last 30 days.' }, di, nn);
  }
  const vd: VanDe[] = [];
  if (ve > 0) vd.push({ muc: 'do', cau: {
    vi: `${ve} lần khách trả xong trên VNPay mà quá ${PHUT_CHO_IPN_VNPAY} phút VNPay chưa báo về website — hộp thư chưa ghi "Đã trả". Đối chiếu trên trang quản lý của VNPay rồi báo người quản trị kỹ thuật (địa chỉ IPN, dải IP, tài khoản máy may_vnpay).`,
    en: `${ve} time${s(ve)} a customer finished paying on VNPay but VNPay has not notified the website for over ${PHUT_CHO_IPN_VNPAY} min — the inbox does not show "Paid". Check the VNPay merchant portal, then tell the technical admin (IPN address, IP ranges, may_vnpay machine account).` } });
  return denTu('vnpay', vd, ipn === null
    ? { vi: 'Khách đã mở trang trả tiền; VNPay chưa báo kết quả nào về.', en: 'Customers opened the payment page; VNPay has not reported any result yet.' }
    : { vi: `VNPay báo kết quả về bình thường — lần gần nhất ${tuTruoc(bayGio, ipn).vi}.`,
        en: `VNPay reports results normally — last one ${tuTruoc(bayGio, ipn).en}.` }, di, nn);
}

// --- Trợ lý Trang — khung nhắn tin ở trang Mua thịt về (cả thương hiệu, 0126) -----------------
/** Đỏ khi ít nhất chừng này lượt lỗi trong 24 giờ VÀ lỗi chiếm từ một nửa số lượt: khách nhắn mà Trang không trả lời. */
export const LUOT_LOI_DO_TRO_LY = 3;
function denTroLy(t: Partial<NonNullable<SucKhoeTho['tro_ly']>> | undefined, bayGio: number, nn: NgonNguNB): Den {
  const di = '/noi-bo/tro-ly';
  if (!t) return denTat('tro_ly', { vi: 'Chưa có số liệu — database chưa chạy migration 0126.', en: 'No data yet — the database has not run migration 0126.' }, di, nn);
  const luot = so(t.luot_24h), loi = so(t.loi_24h), cuoi = ms(t.luot_cuoi);
  if (t.bat !== true && luot === 0) return denTat('tro_ly', { vi: 'Khung nhắn tin đang tắt.', en: 'The chat box is off.' }, di, nn);
  const vd: VanDe[] = [];
  if (loi >= LUOT_LOI_DO_TRO_LY && loi * 2 >= luot) vd.push({ muc: 'do', cau: {
    vi: `${loi}/${luot} tin khách trong 24 giờ qua Trang không trả lời được — khách đang nhắn mà không ai trả lời. Báo người quản trị kỹ thuật xem log hàm tro-ly-trang trên Supabase (khóa ANTHROPIC_API_KEY, tài khoản Anthropic còn tiền), hoặc tắt khung ở Nội dung website.`,
    en: `${loi}/${luot} customer message${s(luot)} in the last 24 hours got no answer from Trang — customers are writing and nobody replies. Ask the technical admin to check the tro-ly-trang function logs in Supabase (ANTHROPIC_API_KEY, Anthropic account balance), or turn the chat box off under Website content.` } });
  else if (loi > 0) vd.push({ muc: 'vang', cau: {
    vi: `${loi} tin khách trong 24 giờ qua Trang chưa trả lời được (khách bấm Gửi lại được) — nhiều lên thì xem log hàm tro-ly-trang`,
    en: `${loi} customer message${s(loi)} in the last 24 hours Trang could not answer (customers can press Send again) — if it grows, check the tro-ly-trang function logs` } });
  return denTu('tro_ly', vd, cuoi === null
    ? { vi: 'Khung nhắn tin đang bật, chưa có khách nhắn trong 24 giờ qua.', en: 'The chat box is on; no customer messages in the last 24 hours.' }
    : { vi: `Trang trả lời bình thường — ${luot} tin trong 24 giờ, tin gần nhất ${tuTruoc(bayGio, cuoi).vi}.`,
        en: `Trang answers normally — ${luot} message${s(luot)} in 24 hours, last one ${tuTruoc(bayGio, cuoi).en}.` }, di, nn);
}

// --- Báo đặt bàn cho nhân viên — nhóm Zalo (0132) và thông báo trên điện thoại (0133), cả thương hiệu -----------
/** Edge Function dat-ban-zalo chạy mỗi phút: quá chừng này phút không có lượt nào xong là lịch chạy hay hàm đã dừng. */
export const PHUT_DUNG_DAT_BAN_ZALO = 10;
const XEM_LOG_DAT_BAN_ZALO: Cau = {
  vi: 'Báo người quản trị kỹ thuật xem log hàm dat-ban-zalo trên Supabase (web/README.md, mục "Báo đặt bàn cho nhân viên")',
  en: 'Ask the technical admin to check the dat-ban-zalo function logs in Supabase (web/README.md, "Booking alerts to staff" section)',
};
function denDatBanZalo(t: Partial<NonNullable<SucKhoeTho['dat_ban_zalo']>> | undefined, bayGio: number, nn: NgonNguNB): Den {
  const di = '/noi-bo/dat-ban';
  if (!t) return denTat('dat_ban_zalo', { vi: 'Chưa có số liệu — database chưa chạy migration 0132.', en: 'No data yet — the database has not run migration 0132.' }, di, nn);
  const nhom = so(t.so_nhom), cuoi = ms(t.lan_chay_cuoi), loiTu = ms(t.loi_cuoi_luc);
  const chuaBao = so(t.chua_bao), hong = so(t.hong_24h), daGui = so(t.da_gui_24h);
  if (nhom === 0 && cuoi === null) return denTat('dat_ban_zalo', {
    vi: 'Chưa nối nhóm Zalo nào, chưa điện thoại nào bật thông báo — yêu cầu đặt bàn mới chỉ hiện ở màn Đặt bàn. Cách nối: web/README.md, mục "Báo đặt bàn cho nhân viên".',
    en: 'No Zalo group connected and no phone has notifications on — new booking requests only show on the Bookings screen. How to connect: web/README.md, "Booking alerts to staff" section.' }, di, nn);
  const vd: VanDe[] = [];
  if (chuaBao > 0) vd.push({ muc: 'do', cau: {
    vi: `${chuaBao} yêu cầu đặt bàn quá 10 phút chưa báo được tới nhóm Zalo hay điện thoại nhân viên — mở Đặt bàn gọi khách ngay. ${XEM_LOG_DAT_BAN_ZALO.vi}`,
    en: `${chuaBao} booking request${s(chuaBao)} not delivered to the Zalo group or staff phones after 10 min — open Bookings and call now. ${XEM_LOG_DAT_BAN_ZALO.en}` } });
  if (nhom > 0 && (cuoi === null || bayGio - cuoi > PHUT_DUNG_DAT_BAN_ZALO * 60000)) vd.push({ muc: 'do', cau: cuoi === null
    ? { vi: `Đã có nơi nhận tin (nhóm Zalo, điện thoại) nhưng hàm dat-ban-zalo chưa chạy lượt nào — lịch chạy mỗi phút chưa cài. ${XEM_LOG_DAT_BAN_ZALO.vi}`,
        en: `Alerts are switched on (Zalo group or phones) but the dat-ban-zalo function has never run — the every-minute schedule is not set up. ${XEM_LOG_DAT_BAN_ZALO.en}` }
    : { vi: `Hàm dat-ban-zalo không chạy từ ${tuTruoc(bayGio, cuoi).vi} — yêu cầu đặt bàn mới không tới nhóm Zalo, điện thoại nhân viên. ${XEM_LOG_DAT_BAN_ZALO.vi}`,
        en: `The dat-ban-zalo function has not run since ${tuTruoc(bayGio, cuoi).en} — new booking requests do not reach the Zalo group or staff phones. ${XEM_LOG_DAT_BAN_ZALO.en}` } });
  if (loiTu !== null) vd.push({ muc: 'vang', cau: {
    vi: `Lượt gửi gần nhất báo lỗi (từ ${tuTruoc(bayGio, loiTu).vi}) — thường là token bot Zalo sai hay chưa đặt, hay dịch vụ thông báo của điện thoại không nhận. ${XEM_LOG_DAT_BAN_ZALO.vi}`,
    en: `The latest run reported an error (since ${tuTruoc(bayGio, loiTu).en}) — usually a wrong or missing Zalo bot token, or the phones' push service refusing. ${XEM_LOG_DAT_BAN_ZALO.en}` } });
  if (hong > 0) vd.push({ muc: 'vang', cau: {
    vi: `${hong} tin trong 24 giờ qua Zalo từ chối hẳn (bot bị mời ra khỏi nhóm, mã nhóm sai…) — chủ quán tag bot trong nhóm và gõ "bật" lại`,
    en: `${hong} message${s(hong)} in the last 24 hours refused for good by Zalo (bot removed from the group, wrong group id…) — the owner tags the bot in the group and sends the turn-on command again` } });
  if (nhom === 0) vd.push({ muc: 'vang', cau: {
    vi: 'Hàm báo đặt bàn đang chạy nhưng chưa nơi nào nhận tin — bấm "Bật thông báo" ở màn Đặt bàn trên điện thoại nhân viên, hay tag bot trong nhóm Zalo nhân viên và gõ "bật"',
    en: 'The alert function runs but nothing receives alerts — tap "Turn on notifications" on the Bookings screen on a staff phone, or tag the bot in the staff Zalo group and send the turn-on command' } });
  return denTu('dat_ban_zalo', vd, {
    vi: `${nhom} nơi đang nhận tin (nhóm Zalo, điện thoại của từng chi nhánh); ${daGui} tin đã tới trong 24 giờ qua.`,
    en: `${nhom} destination${s(nhom)} receiving alerts (Zalo groups, each branch's phones); ${daGui} message${s(daGui)} delivered in the last 24 hours.` }, di, nn);
}

// --- Gửi đủ menu qua Messenger khi nhân viên trả lời mẫu "menu" (cả thương hiệu, 0134) -----------------------------
/** Lần gửi menu gần nhất lỗi trong chừng này phút (và chưa có lần gửi được nào sau nó) → đỏ: khách vừa thiếu menu. */
export const PHUT_LOI_GUI_MENU = 60;
const XEM_LOG_GUI_MENU: Cau = {
  vi: 'Báo người quản trị kỹ thuật xem log hàm messenger-gui-menu trên Supabase (web/README.md, mục "Gửi đủ menu qua Messenger")',
  en: 'Ask the technical admin to check the messenger-gui-menu function logs in Supabase (web/README.md, "Messenger menu sending" section)',
};
function denGuiMenu(t: Partial<NonNullable<SucKhoeTho['messenger_menu']>> | undefined, bayGio: number, nn: NgonNguNB): Den {
  if (!t) return denTat('messenger_menu', { vi: 'Chưa có số liệu — database chưa chạy migration 0134.', en: 'No data yet — the database has not run migration 0134.' }, null, nn);
  const cuoi = ms(t.lan_cuoi), gui = ms(t.gui_cuoi), loi = ms(t.loi_cuoi);
  const gui7 = so(t.gui_7_ngay), loi7 = so(t.loi_7_ngay), khongRo7 = so(t.khong_ro_7_ngay), qua24 = so(t.qua_24h_7_ngay);
  if (cuoi === null) return denTat('messenger_menu', {
    vi: 'Chưa gửi menu lần nào trong 30 ngày qua — chưa nối webhook, hay nhân viên chưa dùng câu trả lời mẫu "menu".',
    en: 'No menu sent in the last 30 days — the webhook is not connected yet, or staff have not used the "menu" saved reply.' }, null, nn);
  const vd: VanDe[] = [];
  // Bị từ chối (Meta, kho ảnh): chắc chắn khách chưa nhận. Không đỏ khi sau đó đã gửi được — hàm đã chạy lại.
  if (loi !== null && bayGio - loi <= PHUT_LOI_GUI_MENU * 60000 && (gui === null || loi >= gui)) vd.push({ muc: 'do', cau: {
    vi: `Lần gửi menu gần nhất bị từ chối (${tuTruoc(bayGio, loi).vi}) — khách chỉ nhận câu trả lời mẫu và một ảnh; nhân viên gửi tay các trang menu còn lại. ${XEM_LOG_GUI_MENU.vi}`,
    en: `The latest menu sending was refused (${tuTruoc(bayGio, loi).en}) — the customer only got the saved reply and one image; staff should send the other menu pages by hand. ${XEM_LOG_GUI_MENU.en}` } });
  else if (loi7 > 0) vd.push({ muc: 'vang', cau: {
    vi: `${loi7} lần gửi menu bị từ chối trong 7 ngày qua — ${XEM_LOG_GUI_MENU.vi}`,
    en: `${loi7} menu send${s(loi7)} refused in the last 7 days — ${XEM_LOG_GUI_MENU.en}` } });
  if (khongRo7 > 0) vd.push({ muc: 'vang', cau: {
    vi: `${khongRo7} lần trong 7 ngày qua không chắc khách đã nhận các trang menu (Meta không trả lời kịp, mất kết nối) — xem lại cuộc trò chuyện, chưa có thì gửi tay`,
    en: `${khongRo7} time${s(khongRo7)} in the last 7 days it is unclear whether the customer got the menu pages (Meta did not answer in time, connection lost) — check the conversation and send by hand if missing` } });
  // Chưa lần nào gửi được, lượt gần nhất không phải lượt đầu đang chạy, và không lý do nào ở trên (kể cả quá 24 giờ).
  const dangChayLanDau = bayGio - cuoi <= 5 * 60000;
  if (gui === null && vd.length === 0 && qua24 === 0 && !dangChayLanDau) vd.push({ muc: 'vang', cau: {
    vi: `Chưa lần gửi menu nào thành công trong 30 ngày qua — ${XEM_LOG_GUI_MENU.vi}`,
    en: `No menu sending succeeded in the last 30 days — ${XEM_LOG_GUI_MENU.en}` } });
  const qua: Cau = qua24 > 0
    ? { vi: ` ${qua24} lần không gửi được vì khách nhắn đã quá 24 giờ (giới hạn của Meta) — những lần đó nhân viên gửi tay.`,
        en: ` ${qua24} time${s(qua24)} not sent because the customer's last message was over 24 hours old (a Meta limit) — staff send those by hand.` }
    : { vi: '', en: '' };
  return denTu('messenger_menu', vd, gui === null
    ? (dangChayLanDau && qua24 === 0
      ? { vi: 'Đang gửi menu lần đầu.', en: 'Sending the menu for the first time.' }
      : { vi: `Chưa lần gửi menu nào thành công.${qua.vi}`, en: `No menu sending has succeeded yet.${qua.en}` })
    : { vi: `Gửi menu bình thường — ${gui7} lần trong 7 ngày, lần gần nhất ${tuTruoc(bayGio, gui).vi}.${qua.vi}`,
        en: `Menu sending works — ${gui7} time${s(gui7)} in 7 days, last one ${tuTruoc(bayGio, gui).en}.${qua.en}` }, null, nn);
}

// --- Máy dịch (cả thương hiệu) ------------------------------------------------------
function denDich(d: Partial<SucKhoeTho['dich']>, nn: NgonNguNB): Den {
  const loi = so(d.loi), cho = so(d.cho);
  return denTu('dich', loi > 0 ? [{ muc: 'vang', cau: {
    vi: `${loi} ô dịch bị lỗi quá 15 phút — máy dịch có thể đang hỏng. Kéo dài quá một ngày thì báo người quản trị kỹ thuật (khóa Gemini).`,
    en: `${loi} field${s(loi)} failed to translate for over 15 min — the translator may be down. If it lasts over a day, tell the technical admin (Gemini key).` } }] : [],
    cho > 0
      ? { vi: `Máy dịch chạy bình thường — ${cho} ô đang chờ dịch.`, en: `The translator works — ${cho} field${s(cho)} waiting.` }
      : { vi: 'Máy dịch chạy bình thường.', en: 'The translator works.' },
    null, nn);
}

// --- Sao lưu dữ liệu (cả thương hiệu) ----------------------------------------------
/** "85,3 MB" / "85.3 MB"; "1.234,5 MB" / "1,234.5 MB". */
function moTaMb(byte: number): Cau {
  const mb = byte / 1048576;
  const kieu = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  return { vi: `${mb.toLocaleString('vi-VN', kieu)} MB`, en: `${mb.toLocaleString('en-US', kieu)} MB` };
}

const XEM_SAO_LUU: Cau = {
  vi: 'Báo người quản trị kỹ thuật xem GitHub → Actions → "Sao lưu database" (README gốc, mục Sao lưu và khôi phục).',
  en: 'Ask the technical admin to check the backup workflow in GitHub Actions (root README, backup and restore section).',
};

/**
 * "Dùng được" = sao lưu xong VÀ khôi phục thử đạt: bản sao không khôi phục được thì coi như không có.
 * Không bao giờ xám — sao lưu không phải thứ "chưa bật": chưa có bản dùng được nào là dữ liệu đang không có
 * bản sao, và đó là đỏ. Database chưa chạy 0058 (undefined) / không đọc được (null) → vàng, nói rõ.
 */
function denSaoLuu(d: Partial<SaoLuuTho> | null | undefined, bayGio: number, nn: NgonNguNB): Den {
  const vang = (cau: Cau) => denTu('sao_luu', [{ muc: 'vang', cau }], { vi: '', en: '' }, null, nn);
  const do_ = (cau: Cau) => denTu('sao_luu', [{ muc: 'do', cau }], { vi: '', en: '' }, null, nn);
  if (d === undefined) {
    return vang({ vi: 'Chưa có số liệu sao lưu — database chưa chạy migration 0058. Báo người quản trị kỹ thuật.',
                  en: 'No backup data — the database has not run migration 0058 yet. Tell the technical admin.' });
  }
  if (d === null) {
    return vang({ vi: 'Không đọc được số liệu sao lưu lúc này — tải lại trang sau ít phút. Điều này KHÔNG có nghĩa là sao lưu đang ổn.',
                  en: 'Backup data could not be read right now — reload the page in a few minutes. This does NOT mean backups are fine.' });
  }
  const dung = ms(d.dung_duoc_cuoi), cuoi = ms(d.lan_cuoi);
  if (dung === null) {
    if (cuoi === null) {
      return do_({ vi: 'Chưa có bản sao lưu nào — dữ liệu đang không có bản sao. Người quản trị kỹ thuật cần thêm hai bí mật SAO_LUU_DB_URL và SAO_LUU_MAT_KHAU cho GitHub (README gốc, mục Sao lưu và khôi phục).',
                   en: 'No backup exists yet — the data has no copy. The technical admin needs to add the two GitHub secrets SAO_LUU_DB_URL and SAO_LUU_MAT_KHAU (root README, backup and restore section).' });
    }
    return do_(d.lan_cuoi_ok === false
      ? { vi: `Chưa có bản sao lưu nào dùng được — lượt gần nhất (${tuTruoc(bayGio, cuoi).vi}) bị lỗi. ${XEM_SAO_LUU.vi}`,
          en: `No usable backup yet — the latest run (${tuTruoc(bayGio, cuoi).en}) failed. ${XEM_SAO_LUU.en}` }
      : { vi: `Chưa có bản sao lưu nào được xác nhận khôi phục được (bản gần nhất: ${tuTruoc(bayGio, cuoi).vi}). ${XEM_SAO_LUU.vi}`,
          en: `No backup has been confirmed restorable yet (latest copy: ${tuTruoc(bayGio, cuoi).en}). ${XEM_SAO_LUU.en}` });
  }
  if (bayGio - dung > GIO_SAO_LUU * 3600000) {
    return do_({
      vi: `Bản sao lưu dùng được gần nhất đã ${tuTruoc(bayGio, dung).vi} — sao lưu hằng đêm đang không chạy hoặc bản sao không khôi phục được. ${XEM_SAO_LUU.vi}`,
      en: `The latest usable backup is from ${tuTruoc(bayGio, dung).en} — the nightly backup is not running or its copies cannot be restored. ${XEM_SAO_LUU.en}` });
  }
  const v: VanDe[] = [];
  if (cuoi !== null && cuoi > dung) {
    v.push({ muc: 'vang', cau: d.lan_cuoi_ok === false
      ? { vi: `Lượt sao lưu gần nhất (${tuTruoc(bayGio, cuoi).vi}) bị lỗi — bản dùng được gần nhất: ${tuTruoc(bayGio, dung).vi}`,
          en: `The latest backup run (${tuTruoc(bayGio, cuoi).en}) failed — latest usable backup: ${tuTruoc(bayGio, dung).en}` }
      : { vi: `Bản sao lưu gần nhất (${tuTruoc(bayGio, cuoi).vi}) không khôi phục thử được — bản dùng được gần nhất: ${tuTruoc(bayGio, dung).vi}`,
          en: `The latest backup (${tuTruoc(bayGio, cuoi).en}) failed its test restore — latest usable backup: ${tuTruoc(bayGio, dung).en}` } });
  }
  const co = so(d.kich_thuoc) > 0 ? moTaMb(so(d.kich_thuoc)) : null;
  return denTu('sao_luu', v, {
    vi: `Sao lưu hằng đêm bình thường — bản gần nhất ${tuTruoc(bayGio, dung).vi}${co ? ` (${co.vi})` : ''}, đã khôi phục thử đủ dữ liệu.`,
    en: `Nightly backup works — latest copy ${tuTruoc(bayGio, dung).en}${co ? ` (${co.en})` : ''}, test restore complete.` }, null, nn);
}

// --- Báo động (cả thương hiệu) --------------------------------------------------------
/** Tên hiện của kênh báo; kênh chưa có ở đây thì hiện đúng mã kênh. */
const TEN_KENH: Readonly<Record<string, Cau>> = {
  telegram: { vi: 'Telegram', en: 'Telegram' },
  email:    { vi: 'email', en: 'email' },
};

function denBaoDong(b: Partial<NonNullable<SucKhoeTho['bao_dong']>>, bayGio: number, nn: NgonNguNB): Den {
  const chay = ms(b.lan_chay_cuoi), gui = ms(b.lan_gui_cuoi);
  const kenh = typeof b.kenh === 'string' && b.kenh !== '' ? b.kenh : 'khong';
  if (chay === null) return denTat('bao_dong', {
    vi: 'Việc tự báo khi đèn chuyển đỏ chưa chạy lần nào — báo người quản trị kỹ thuật cài tài khoản máy báo động và hai bí mật của Worker.',
    en: 'The job that alerts when a light turns red has never run — ask the technical admin to set up the alert machine account and its two Worker secrets.' },
    null, nn);
  const v: VanDe[] = [];
  if (bayGio - chay > PHUT_NHIP_TIM * 60000) v.push({ muc: 'do', cau: {
    vi: `Việc báo động đã dừng (lượt gần nhất ${tuTruoc(bayGio, chay).vi}) — đèn chuyển đỏ sẽ không được báo. Báo người quản trị kỹ thuật xem log [bao-dong] của Worker (Cron, bí mật báo động, database)`,
    en: `The alert job has stopped (last run ${tuTruoc(bayGio, chay).en}) — red lights will not be reported. Ask the technical admin to check the [bao-dong] lines in the Worker log (Cron trigger, alert secrets, database)` } });
  if (b.co_loi === true) v.push({ muc: 'do', cau: {
    vi: 'Lượt báo động gần nhất bị lỗi — tin báo có thể chưa tới. Báo người quản trị kỹ thuật xem log [bao-dong] của Worker',
    en: 'The latest alert run failed — alerts may not have been delivered. Ask the technical admin to check the [bao-dong] lines in the Worker log' } });
  if (kenh === 'khong') {
    if (v.length > 0) return denTu('bao_dong', v, { vi: '', en: '' }, null, nn);
    return denTat('bao_dong', {
      vi: `Đang theo dõi nhưng chưa chọn kênh báo — đèn đỏ chỉ hiện ở bảng này (lượt gần nhất ${tuTruoc(bayGio, chay).vi}).`,
      en: `Watching, but no alert channel is chosen yet — red lights only show on this panel (last run ${tuTruoc(bayGio, chay).en}).` },
      null, nn);
  }
  const ten = TEN_KENH[kenh] ?? { vi: kenh, en: kenh };
  if (gui !== null && bayGio - gui > GIO_KHONG_GUI_BAO_DONG * 3600000) v.push({ muc: 'vang', cau: {
    vi: `Không gửi được tin báo nào qua ${ten.vi} ${khoangThoiGian((bayGio - gui) / 60000).vi} nay, dù bản tóm tắt 8 giờ sáng phải tới mỗi ngày — báo người quản trị kỹ thuật`,
    en: `No alert has gone out via ${ten.en} for ${khoangThoiGian((bayGio - gui) / 60000).en}, although the 8 AM summary is due every day — tell the technical admin` } });
  return denTu('bao_dong', v, gui === null
    ? { vi: `Báo qua ${ten.vi} — lượt gần nhất ${tuTruoc(bayGio, chay).vi}, chưa có tin nào.`,
        en: `Alerts go via ${ten.en} — last run ${tuTruoc(bayGio, chay).en}, no message yet.` }
    : { vi: `Báo qua ${ten.vi} — lượt gần nhất ${tuTruoc(bayGio, chay).vi}, tin gần nhất ${tuTruoc(bayGio, gui).vi}.`,
        en: `Alerts go via ${ten.en} — last run ${tuTruoc(bayGio, chay).en}, last message ${tuTruoc(bayGio, gui).en}.` }, null, nn);
}

// --- Dọn dữ liệu cá nhân (cả thương hiệu, 0074) ------------------------------------
/**
 * Ba việc dọn ở /noi-bo/cai-dat chỉ chạy khi có người bấm (0012: việc hủy dữ liệu cá nhân do người bấm). Đèn nói khi
 * nào phải bấm. Đỏ: hồ sơ quá hạn lưu hơn NGAY_CHO_BAM_DON ngày mà chưa ẩn danh — lời hứa trên trang quyền riêng tư
 * đang sai. Vàng: hồ sơ vừa quá hạn; vé tải CV chưa dùng đã cũ (có thể còn CV mồ côi); dữ liệu đo lường quá 90 ngày.
 * Hai nút đầu cần tài khoản chủ (xóa file trong kho CV) — quản lý thấy câu nhờ chủ.
 */
function denDonDep(d: Partial<DonDepTho> | undefined, laChu: boolean, nn: NgonNguNB): Den {
  const di = '/noi-bo/cai-dat';
  if (d === undefined || d === null) {
    return denTu('don_dep', [{ muc: 'vang', cau: {
      vi: 'Chưa có số liệu dọn dữ liệu cá nhân — database chưa chạy migration 0074. Báo người quản trị kỹ thuật.',
      en: 'No personal data clean-up figures — the database has not run migration 0074 yet. Tell the technical admin.' } }],
      { vi: '', en: '' }, di, nn);
  }
  const qua7 = so(d.ho_so_qua_han_7_ngay), qua = so(d.ho_so_qua_han), ve = so(d.ve_qua_han);
  const N = NGAY_CHO_BAM_DON;
  const v: VanDe[] = [];
  if (qua7 > 0) v.push({ muc: 'do', cau: {
    vi: `${qua7} hồ sơ ứng tuyển đã quá hạn lưu 6 tháng hơn ${N} ngày mà chưa ẩn danh — trang quyền riêng tư hứa xóa sau 6 tháng`,
    en: `${qua7} job application${s(qua7)} past the 6-month retention period for over ${N} days and still not anonymised — the privacy page promises deletion after 6 months` } });
  if (qua > 0) v.push({ muc: 'vang', cau: {
    vi: `${qua} hồ sơ ứng tuyển vừa quá hạn lưu 6 tháng, chưa ẩn danh`,
    en: `${qua} job application${s(qua)} just past the 6-month retention period, not anonymised yet` } });
  if (ve > 0) v.push({ muc: 'vang', cau: {
    vi: `${ve} vé tải CV hết hạn quá ${N} ngày chưa dọn — kho CV có thể còn file của lượt nộp không thành`,
    en: `${ve} CV upload ticket${s(ve)} expired over ${N} days ago and not cleaned up — the CV store may still hold files from failed applications` } });
  if (d.su_kien_qua_han === true) v.push({ muc: 'vang', cau: {
    vi: 'Còn dữ liệu đo lường quá 90 ngày chưa xóa — trang quyền riêng tư nói chỉ giữ 90 ngày',
    en: 'Analytics data older than 90 days is still stored — the privacy page says it is kept for 90 days only' } });
  const den = denTu('don_dep', v, { vi: 'Không có dữ liệu cá nhân nào quá hạn lưu.', en: 'No personal data is past its retention period.' }, di, nn);
  if (den.mau === 'xanh') return den;
  // Quản lý chạy được việc dọn vé (0065) — chỉ khi kho đã sạch CV mồ côi; ẩn danh hồ sơ và xóa dữ liệu đo lường
  // thì chỉ chủ (lib/cai-dat.ts, VIEC_DON).
  const chiConVe = qua7 === 0 && qua === 0 && d.su_kien_qua_han !== true;
  const lam: Cau = laChu
    ? { vi: 'Bấm "Chạy ngay" ở mục Dọn dữ liệu của màn Cài đặt.', en: 'Press "Run now" in the Data clean-up section of the Settings screen.' }
    : chiConVe
      ? { vi: 'Bấm "Chạy ngay" ở việc "Xóa CV mồ côi và dọn vé tải CV", màn Cài đặt — kho còn CV mồ côi thì cần chủ nhà hàng bấm.',
          en: 'Press "Run now" on "Delete orphaned CVs and clean up CV upload tickets" on the Settings screen — if orphaned CVs remain, the owner has to press it.' }
      : { vi: 'Nhờ chủ nhà hàng bấm "Chạy ngay" ở mục Dọn dữ liệu của màn Cài đặt.',
          en: 'Ask the owner to press "Run now" in the Data clean-up section of the Settings screen.' };
  return { ...den, cau: `${den.cau}. ${lam[nn]}` };
}

// -----------------------------------------------------------------------------
// CẢ BẢNG — thứ component vẽ
// -----------------------------------------------------------------------------
export type BangSucKhoe =
  | { loai: 'so_lieu'; mau: MauDen; tom: string; sk: SucKhoe }
  /** Không có số liệu: không bao giờ mang mức xanh ("Ổn") hay câu "đang chạy tốt". */
  | { loai: 'chua_co_ham' | 'khong_doc'; mau: 'vang' | 'do'; tom: string; sk: null };

const CAU_BANG = {
  tot:       { vi: 'Mọi thứ đang chạy tốt', en: 'Everything is running well' },
  chuaCoHam: { vi: 'Bảng này cần migration 0055 (suc_khoe_he_thong) — database chưa chạy nó. Báo người quản trị kỹ thuật.',
               en: 'This panel needs migration 0055 (suc_khoe_he_thong) — the database has not run it yet. Tell the technical admin.' },
  khongDoc:  { vi: 'Không đọc được sức khỏe hệ thống lúc này — tải lại trang sau ít phút. Điều này KHÔNG có nghĩa là mọi thứ đang ổn.',
               en: 'System health could not be read right now — reload the page in a few minutes. This does NOT mean everything is fine.' },
} as const;

/** "2 mục cần xử lý ngay · 1 mục cần xem hôm nay" / "Mọi thứ đang chạy tốt". */
export function cauTomTat(sk: Pick<SucKhoe, 'soDo' | 'soVang'>, nn: NgonNguNB): string {
  const phan: Cau[] = [];
  if (sk.soDo > 0) phan.push({ vi: `${sk.soDo} mục cần xử lý ngay`, en: `${sk.soDo} item${s(sk.soDo)} to act on now` });
  if (sk.soVang > 0) phan.push({ vi: `${sk.soVang} mục cần xem hôm nay`, en: `${sk.soVang} item${s(sk.soVang)} to check today` });
  return phan.length === 0 ? CAU_BANG.tot[nn] : phan.map(c => c[nn]).join(' · ');
}

/** Kết quả đọc → thứ component vẽ. Đây là chỗ DUY NHẤT chọn câu tóm tắt. */
export function bangSucKhoe(kq: KetQuaDoc, nn: NgonNguNB, laChu = false): BangSucKhoe {
  if (!kq.ok) {
    return kq.chuaCoHam
      ? { loai: 'chua_co_ham', mau: 'vang', tom: CAU_BANG.chuaCoHam[nn], sk: null }
      : { loai: 'khong_doc', mau: 'do', tom: CAU_BANG.khongDoc[nn], sk: null };
  }
  const sk = danhGiaSucKhoe(kq.tho, nn, laChu);
  return {
    loai: 'so_lieu', sk, tom: cauTomTat(sk, nn),
    mau: sk.soDo > 0 ? 'do' : sk.soVang > 0 ? 'vang' : 'xanh',
  };
}

/**
 * Số liệu thô → các khối đèn. Khối đầu là "Toàn thương hiệu" (sao lưu, Zalo, Messenger, VNPay, máy dịch, báo
 * động, dọn dữ liệu cá nhân — cấu hình chung), sau đó mỗi chi nhánh một khối theo thứ tự database trả (theo tên).
 * laChu: chủ sở hữu được mở màn cài đặt Zalo; quản lý chỉ mở màn Zalo chung.
 */
export function danhGiaSucKhoe(tho: SucKhoeTho, nn: NgonNguNB, laChu = false): SucKhoe {
  const bayGio = ms(tho.luc) ?? Date.now();
  const zaloBat = tho.zalo?.dang_bat === true;
  const khoi: KhoiDen[] = [
    {
      ma: 'thuong_hieu', ten: TEN_THUONG_HIEU[nn],
      den: [
        denSaoLuu(tho.sao_luu, bayGio, nn),
        denZalo(tho.zalo ?? {}, laChu, bayGio, nn),
        denMessenger(tho.messenger ?? {}, bayGio, nn),
        denVnpay(tho.vnpay, bayGio, nn),
        denTroLy(tho.tro_ly, bayGio, nn),
        denDatBanZalo(tho.dat_ban_zalo, bayGio, nn),
        denGuiMenu(tho.messenger_menu, bayGio, nn),
        denDich(tho.dich ?? {}, nn),
        denBaoDong(tho.bao_dong ?? {}, bayGio, nn),
        denDonDep(tho.don_dep, laChu, nn),
      ],
    },
    ...tho.chi_nhanh.map(c => ({
      ma: c.id, ten: c.ten ?? '',
      den: [
        denDatBan(c.dat_ban, nn),
        denIpos(c.ipos, c.ma ?? '', bayGio, nn),
        denSoKho(c.so_kho, c.ma ?? '', nn),
        denCan(c.can, c.ma ?? '', bayGio, nn),
        denTinZalo(c.tin_zalo, zaloBat, nn),
        denTuyenDung(c.tuyen_dung, nn),
      ],
    })),
  ];
  const tatCa = khoi.flatMap(k => k.den);
  return {
    khoi,
    soDo: tatCa.filter(d => d.mau === 'do').length,
    soVang: tatCa.filter(d => d.mau === 'vang').length,
    gio: gioVnTuMs(bayGio).slice(11, 16),
  };
}
