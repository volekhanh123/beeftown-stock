/**
 * ĐẶT BÀN — đọc lịch trống và gửi yêu cầu
 * =======================================
 *
 * HAI CÔNG TẮC, KHÔNG PHẢI MỘT.
 *
 * Công tắc thứ nhất là form_dat_ban_dang_mo, do người bật (/noi-bo/cai-dat).
 * Công tắc thứ hai là THỰC TẾ: chi nhánh có tồn tại không, có khung giờ nào
 * không, và còn chỗ không.
 *
 * Vì sao cần cả hai: chỉ tin công tắc thứ nhất thì một database không có khung
 * giờ nào (sai mã chi nhánh) hay kín chỗ suốt hai tuần vẫn dựng form, khách
 * điền xong rồi nhận "Khung giờ ... đã hết bàn" — một câu nghe như nhà hàng
 * đông khách, nên khách không báo cho ai cả. Bảng ban_an trống không còn là
 * nguyên nhân: từ 0100 chi nhánh chưa có bàn nào thì database không tính sức
 * chứa.
 *
 * Nên trước khi dựng form, hàm dưới đây hỏi thẳng database: có khung giờ nào
 * còn chỗ trong 14 ngày tới không. Không có thì trang nói "chưa mở đặt bàn"
 * và chỉ sang Facebook — đúng sự thật, và không ai phải điền gì.
 *
 * KHÔNG BAO GIỜ TRẢ SỐ BÀN CÒN TRỐNG RA TRÌNH DUYỆT. lich_trong_theo_ma()
 * đã trả về boolean thay vì số, và tao_dat_ban() trả về cột con_trong thì
 * cột đó bị bỏ ngay tại đây. Vừa là quy định của kế hoạch IMC (cấm hook khan
 * hiếm), vừa vì một con số sức chứa là thứ đối thủ đếm được.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import { taoClient, maChiNhanh, homNayVn, type NgonNgu } from './noi-dung.ts';
import { congNgay } from './gio-vn.ts';
import { cauLoiDatabase, laLoiDatabase, dich, type BaThuTieng } from './chu.ts';
import { chuNguon, chuCach, chuTenMien, tenNguon, NGUON_TOI_DA } from './so-nguon.ts';

// Làm sạch một giá trị nguồn: ở lib/so-nguon.ts (trình duyệt dùng chung); xuất lại ở đây cho chỗ cũ.
export { chuNguon, NGUON_TOI_DA };

export interface KhungGio {
  gio: string;      // '18:00:00'
  buoi: 'trua' | 'toi';
  con_cho: boolean;
  da_qua: boolean;
}

export interface TinhTrangDatBan {
  /** Có dựng được form không. False thì trang hiện khối "chưa mở". */
  moDuoc: boolean;
  /** Khung giờ của ngày đang xem. */
  khung: KhungGio[];
  ngay: string;
  /** Vì sao không mở được — CHỈ để ghi chú nội bộ, không hiện cho khách. */
  viSao: string | null;
}

/** 14 ngày tới, đủ xa để biết nhà hàng có bàn hay không. */
function cacNgayToi(n = 14): string[] {
  const homNay = homNayVn();
  return Array.from({ length: n }, (_, i) => congNgay(homNay, i));
}

async function docKhung(
  client: SupabaseClient, ma: string, ngay: string,
): Promise<KhungGio[]> {
  const { data, error } = await client.rpc('lich_trong_theo_ma', {
    p_chi_nhanh_ma: ma,
    p_ngay: ngay,
  });
  if (error || !Array.isArray(data)) return [];
  return data as KhungGio[];
}

/**
 * Hỏi database xem đặt bàn có thật sự dùng được không, và trả về khung giờ
 * của ngày khách đang xem.
 */
export async function tinhTrangDatBan(
  ngayXem: string | null, formDangMo: boolean | null,
): Promise<TinhTrangDatBan> {
  const ngay = ngayXem && /^\d{4}-\d{2}-\d{2}$/.test(ngayXem) ? ngayXem : homNayVn();
  const rong: TinhTrangDatBan = { moDuoc: false, khung: [], ngay, viSao: null };

  if (formDangMo !== true) {
    return { ...rong, viSao: 'Công tắc form_dat_ban_dang_mo đang tắt.' };
  }

  const client = taoClient();
  if (!client) return { ...rong, viSao: 'Chưa nối database.' };

  const ma = maChiNhanh();

  try {
    const khung = await docKhung(client, ma, ngay);

    if (khung.length === 0) {
      // Không có khung giờ nào nghĩa là: không có chi nhánh mã này đang hoạt
      // động, hoặc giờ phục vụ chưa được công bố (chi_nhanh_cong_khai() giấu
      // giờ cho tới khi bật gio_phuc_vu_da_chot).
      return {
        ...rong,
        viSao: `Không có khung giờ nào cho chi nhánh "${ma}" — kiểm tra bảng chi_nhanh và công tắc gio_phuc_vu_da_chot.`,
      };
    }

    // Ngày đang xem có thể hết chỗ thật. Nên nhìn rộng ra 14 ngày trước khi
    // kết luận "chưa mở": kín bàn suốt hai tuần liền, kể cả những khung giờ
    // chưa tới, thì gần như chắc chắn là số bàn nhập vào ban_an quá ít.
    const coChoODauDo =
      khung.some(k => k.con_cho && !k.da_qua) ||
      (await Promise.all(
        cacNgayToi().slice(1).map(n => docKhung(client, ma, n)),
      )).some(ks => ks.some(k => k.con_cho));

    if (!coChoODauDo) {
      return {
        ...rong,
        khung,
        viSao: 'Không còn chỗ ở bất kỳ khung giờ nào trong 14 ngày tới — kiểm tra số bàn ở /noi-bo/cai-dat.',
      };
    }

    return { moDuoc: true, khung, ngay, viSao: null };
  } catch (e) {
    return { ...rong, viSao: e instanceof Error ? e.message : 'Không đọc được lịch.' };
  }
}

export interface KetQuaDatBan {
  ok: boolean;
  ma?: string;
  cau: string;
  /**
   * Không nghe được trả lời của database: yêu cầu CÓ THỂ đã ghi. Trang hỏi bàn khi đó
   * không điền lại form — gửi lại chỉ còn một cú bấm thì nhà hàng nhận hai bản.
   */
  khongChac?: boolean;
}

/**
 * Câu trả lời sau khi gửi, ở cả ba thứ tiếng. Bản tiếng Anh và tiếng Hàn nói
 * đúng điều bản tiếng Việt nói: "đã nhận yêu cầu", không bao giờ là "đã giữ
 * bàn" — bản dịch là chỗ câu chữ dễ trôi thành một lời hứa nhất.
 *
 * xu-ly-form.ts dùng lại bảng này cho câu đọc từ cookie sau khi chuyển hướng,
 * để hai nơi không nói hai câu khác nhau.
 */
export const CAU_DAT_BAN = {
  thieuHoTen: {
    vi: 'Vui lòng điền họ tên.',
    en: 'Please enter your full name.',
    ko: '이름을 입력해 주세요.',
  },
  thieuSdt: {
    vi: 'Vui lòng điền số điện thoại.',
    en: 'Please enter your phone number.',
    ko: '전화번호를 입력해 주세요.',
  },
  thieuNgay: {
    vi: 'Vui lòng chọn ngày.',
    en: 'Please choose a date.',
    ko: '날짜를 선택해 주세요.',
  },
  thieuGio: {
    vi: 'Vui lòng chọn khung giờ.',
    en: 'Please choose a time.',
    ko: '시간대를 선택해 주세요.',
  },
  soKhach: {
    vi: 'Số khách phải từ 1 đến 8. Nhóm đông hơn, bạn nhắn trực tiếp cho Beeftown để nhà hàng sắp xếp.',
    en: 'The number of guests must be from 1 to 8. For a larger group, message Beeftown directly and we will arrange it with you.',
    ko: '인원은 1명에서 8명까지 선택할 수 있어요. 더 많은 인원은 Beeftown에 직접 메시지를 보내 주시면 매장에서 조율해 드려요.',
  },
  chuaGhi: {
    vi: 'Chưa gửi được yêu cầu. Yêu cầu của bạn CHƯA được ghi nhận.',
    en: 'Your request could not be sent. It has NOT been recorded.',
    ko: '요청을 보내지 못했어요. 테이블 문의는 아직 접수되지 않았어요.',
  },
  daNhan: {
    vi: 'Beeftown đã nhận yêu cầu đặt bàn của bạn.',
    en: 'Beeftown has received your table request.',
    ko: 'Beeftown에 테이블 문의가 접수되었어요.',
  },
} as const satisfies Record<string, BaThuTieng>;

/**
 * NGUỒN KHÁCH (utm_source, utm_medium, utm_campaign). Link có gắn nguồn — ví dụ nút "Tìm bàn" của Google
 * Business: ?utm_source=google&utm_medium=maps&utm_campaign=gbp — mở trang Đặt bàn; trang chép ba khóa từ địa chỉ
 * vào ô ẩn của form (máy chủ dựng, nên chạy cả khi tắt JavaScript), và tao_dat_ban() ghi chúng vào dat_ban.utm_*.
 * Khách không gõ ba ô này, ai cũng sửa được địa chỉ: chỉ giữ chữ trơn — bỏ ký tự điều khiển, cắt khoảng trắng hai
 * đầu, tối đa 100 ký tự như database (0121). Ô ẩn in bằng Astro nên chữ "<b>" vẫn chỉ là chữ, không thành HTML.
 *
 * Từ 0135 (Khánh 18/12/2026): có JavaScript thì lúc gửi, form lấy thêm sổ nguồn của thẻ trình duyệt (lib/so-nguon.ts):
 * utm_* trống thì điền nguồn GẦN NHẤT của sổ (khách vào trang chủ, thực đơn, bài viết trước rồi mới đặt bàn, hay đổi
 * ngôn ngữ, vẫn giữ nguồn), kèm nguồn ĐẦU TIÊN, cách biết nguồn và tên miền trang ngoài đã dẫn tới.
 */
export const KHOA_NGUON = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
export type KhoaNguon = (typeof KHOA_NGUON)[number];

/** Ba khóa nguồn đọc từ địa chỉ trang, đã làm sạch; khóa trống thì giá trị null. */
export function nguonTuDiaChi(url: URL): Record<KhoaNguon, string | null> {
  return Object.fromEntries(KHOA_NGUON.map(k => [k, chuNguon(url.searchParams.get(k))])) as Record<KhoaNguon, string | null>;
}

/**
 * NGUỒN HIỆN Ở HỘP THƯ ĐẶT BÀN (/noi-bo/dat-ban, Khánh 12/12/2026). Link đặt bàn của TikTok, Google Maps… mang
 * utm_*; trước đây database ghi nhưng màn nội bộ không hiện, nên muốn biết kênh nào ra khách phải chạy SQL.
 *
 * Tên thương hiệu đọc theo utm_source (không phân biệt hoa thường); Google kèm utm_medium=maps là "Google Maps" (link
 * "Tìm bàn" của Google Business). Nguồn lạ hiện nguyên chữ đã làm sạch: ai cũng tự gõ được ?utm_source=, nên đây chỉ
 * là chữ (Astro in ra dạng chữ, không thành HTML). Ba cột trống → null: yêu cầu gửi từ website qua link không gắn nguồn.
 * Dòng Messenger do bot ghi utm_source='messenger', utm_medium='chatbot' (messenger-anon.ts) nên hiện "Messenger".
 */
/** theoTrang: chỉ có (true) khi nguồn suy từ trang dẫn tới (cách "referrer", 0135) — hộp thư ghi kèm "theo trang dẫn tới". */
export type NguonDatBan = { ten: string; chienDich: string | null; theoTrang?: true };

type DongNguon = { utm_source?: unknown; utm_medium?: unknown; utm_campaign?: unknown; nguon_cach?: unknown };

/**
 * Nguồn của một dòng dat_ban để hiện cho nhân viên; không có nguồn thì null. Từ 0135 tên miền cũng đọc ra tên quen
 * (utm_source=chatgpt.com hay trang dẫn tới chatgpt.com → "ChatGPT"; lib/so-nguon.ts tenNguon). Dòng không nguồn không
 * bao giờ được đoán là kênh nào.
 */
export function nguonDatBan(dong: DongNguon): NguonDatBan | null {
  const source = chuNguon(dong.utm_source);
  const medium = chuNguon(dong.utm_medium);
  const chienDich = chuNguon(dong.utm_campaign);
  const goc = source ?? medium;
  if (!goc) return chienDich ? { ten: chienDich, chienDich: null } : null;
  const ten = goc.toLowerCase() === 'google' && medium?.toLowerCase() === 'maps' ? 'Google Maps' : tenNguon(goc);
  const ra: NguonDatBan = { ten, chienDich: chienDich && chienDich.toLowerCase() !== ten.toLowerCase() ? chienDich : null };
  if (chuCach(dong.nguon_cach) === 'referrer') ra.theoTrang = true;
  return ra;
}

/** Nguồn ĐẦU TIÊN của một dòng (0135: nguon_dau_*); không có thì null. */
export function nguonDauDatBan(dong: {
  nguon_dau_source?: unknown; nguon_dau_medium?: unknown; nguon_dau_campaign?: unknown; nguon_dau_cach?: unknown;
}): NguonDatBan | null {
  return nguonDatBan({ utm_source: dong.nguon_dau_source, utm_medium: dong.nguon_dau_medium,
    utm_campaign: dong.nguon_dau_campaign, nguon_cach: dong.nguon_dau_cach });
}

/** Hai nguồn hiện ra giống nhau (để hộp thư chỉ in "đầu tiên" khi khác "gần nhất"). */
export const cungNguonHien = (a: NguonDatBan | null, b: NguonDatBan | null) =>
  (a?.ten ?? null) === (b?.ten ?? null) && (a?.chienDich ?? null) === (b?.chienDich ?? null);

/**
 * Đếm số yêu cầu theo nguồn trong danh sách đang hiện: nhiều trước, bằng nhau thì theo tên; nhóm không nguồn (ten
 * null) luôn đứng cuối. Đếm theo tên đã hiện, nên "TikTok" và "tiktok" là một.
 */
export function demNguon(ds: { utm_source?: unknown; utm_medium?: unknown; utm_campaign?: unknown }[]): { ten: string | null; so: number }[] {
  const dem = new Map<string | null, number>();
  for (const d of ds) {
    const ten = nguonDatBan(d)?.ten ?? null;
    dem.set(ten, (dem.get(ten) ?? 0) + 1);
  }
  return [...dem].map(([ten, so]) => ({ ten, so }))
    .sort((a, b) => (a.ten === null ? 1 : 0) - (b.ten === null ? 1 : 0) || b.so - a.so || String(a.ten).localeCompare(String(b.ten), 'vi'));
}

/**
 * Gửi yêu cầu đặt bàn.
 *
 * "Thành công" ở đây nghĩa là DATABASE ĐÃ GHI, không hơn. Câu trả lời nói
 * thẳng rằng chưa có bàn nào được giữ cho tới khi nhân viên gọi xác nhận —
 * vì đó đúng là tình trạng của một dòng dat_ban ở trạng thái cho_xac_nhan.
 *
 * Gửi lại Y HỆT trong 10 phút (tắt JavaScript, trình duyệt gửi lại POST, khách
 * gửi lại vì mạng chập sau khi database đã ghi) thì tao_dat_ban() trả lại dòng
 * cũ và mã cũ thay vì tạo dòng thứ hai (migration 0062) — câu "đã nhận" vẫn đúng.
 */
export async function guiYeuCauDatBan(
  client: SupabaseClient, form: FormData, ip: string | null, ngonNgu: NgonNgu,
): Promise<KetQuaDatBan> {
  const cau = dich(ngonNgu, CAU_DAT_BAN);
  const hoTen = String(form.get('ho_ten') ?? '').trim();
  const sdt = String(form.get('sdt') ?? '').trim();
  const ngay = String(form.get('ngay') ?? '').trim();
  const gio = String(form.get('gio') ?? '').trim();
  const soKhach = Number(form.get('so_khach'));

  if (!hoTen) return { ok: false, cau: cau.thieuHoTen };
  if (!sdt)   return { ok: false, cau: cau.thieuSdt };
  if (!ngay)  return { ok: false, cau: cau.thieuNgay };
  if (!gio)   return { ok: false, cau: cau.thieuGio };
  if (!Number.isInteger(soKhach) || soKhach < 1 || soKhach > 8) {
    return { ok: false, cau: cau.soKhach };
  }

  // 0135: năm tham số nguồn mới (lib/so-nguon.ts). Database chưa chạy 0135 (deploy web trước migration): PostgREST trả
  // PGRST202 "không tìm thấy hàm" — hàm chưa chạy, chưa ghi gì — nên gọi lại không kèm chúng: yêu cầu vẫn được nhận,
  // chỉ thiếu phần nguồn mới. Viết thẳng một object trong rpc() để crm/test/test-hop-dong-web.mjs soát được tên tham số.
  const goi = (kemNguonMoi: boolean) => client.rpc('tao_dat_ban', {
    p_chi_nhanh_ma: maChiNhanh(),
    p_sdt: sdt,
    p_ho_ten: hoTen,
    p_ngay: ngay,
    p_gio: gio,
    p_so_khach: soKhach,
    p_dip: String(form.get('dip') ?? '').trim() || null,
    p_ghi_chu: String(form.get('ghi_chu') ?? '').trim() || null,
    // Đồng ý nhận tin là TÙY CHỌN và KHÔNG được gộp vào việc đặt bàn. Bắt
    // người ta đồng ý nhận quảng cáo mới cho giữ bàn là ép buộc sự đồng ý,
    // và nó làm hỏng luôn giá trị của những người đã đồng ý thật lòng.
    p_dong_y: form.get('dong_y_nhan_tin') === 'co',
    // Nguồn khách: ô ẩn của form (nguonTuDiaChi ở trên); làm sạch lại ở đây vì thân POST ai cũng tự viết được.
    p_utm_source: chuNguon(form.get('utm_source')),
    p_utm_medium: chuNguon(form.get('utm_medium')),
    p_utm_campaign: chuNguon(form.get('utm_campaign')),
    // 0135: tên miền trang ngoài đã dẫn khách tới (ô ẩn, sổ nguồn của thẻ) — chỉ tên miền, sai dạng thì null.
    p_trang_gioi_thieu: chuTenMien(form.get('trang_gioi_thieu')),
    p_ip: ip,
    // Cách biết nguồn gần nhất, nguồn đầu tiên của thẻ trình duyệt. Database cũng lọc lại.
    ...(kemNguonMoi ? {
      p_nguon_cach: chuCach(form.get('nguon_cach')),
      p_nguon_dau_source: chuNguon(form.get('nguon_dau_source')),
      p_nguon_dau_medium: chuNguon(form.get('nguon_dau_medium')),
      p_nguon_dau_campaign: chuNguon(form.get('nguon_dau_campaign')),
      p_nguon_dau_cach: chuCach(form.get('nguon_dau_cach')),
    } : {}),
  });
  let { data, error } = await goi(true);
  if (error?.code === 'PGRST202') ({ data, error } = await goi(false));

  if (error) {
    // Đứt mạng / hết giờ / cổng 502–504: supabase-js không ném mà trả error
    // không có mã. Yêu cầu có thể đã ghi xong rồi mới đứt — ném để
    // xu-ly-form.ts nói "KHÔNG CHẮC", không bao giờ nói "CHƯA được ghi nhận"
    // (khách sẽ gửi lại và nhà hàng nhận hai bản). Xem laLoiDatabase().
    if (!laLoiDatabase(error)) {
      throw new Error(`tao_dat_ban: không nghe được trả lời — ${error.message ?? ''}`);
    }
    // Câu lỗi của database viết bằng tiếng Việt: trang tiếng Việt dùng nguyên
    // văn, trang khác nhận bản dịch — xem cauLoiDatabase() trong lib/chu.ts.
    return { ok: false, cau: cauLoiDatabase(error.message ?? '', ngonNgu, cau.chuaGhi) };
  }

  // tao_dat_ban() trả về cả con_trong. Chỉ lấy mã; con số sức chứa dừng ở đây.
  const dong = Array.isArray(data) ? data[0] : data;
  // Ghi được thì LUÔN có mã (0013). Không lỗi mà cũng không có dòng — thân trả
  // lời rỗng; supabase-js biến 404 thân rỗng thành 204 — là database chưa xác
  // nhận gì: không được nói "đã nhận". Như messenger-anon.ts.
  if (!dong?.ma_dat_ban) throw new Error('tao_dat_ban: trả lời không có mã đặt bàn');
  return {
    ok: true,
    ma: dong.ma_dat_ban,
    cau: cau.daNhan,
  };
}
