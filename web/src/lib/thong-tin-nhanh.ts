/**
 * THÔNG TIN NHANH — những điều khách (và trợ lý AI đọc trang) hỏi trước khi tới, mỗi điều một dòng (GEO 23/12/2026)
 * ================================================================================================================
 * Ngày 23/12/2026 hỏi thử ChatGPT: giá và giờ đúng, còn "có phải buffet không", "gửi xe ở đâu" thì trả lời chưa xác minh
 * được, dù câu trả lời có trên trang (gập trong hỏi đáp, rải ở hai trang). Khối này gom vào một chỗ, chữ hiện sẵn, in ở
 * trang Đến Beeftown và trang Đặt bàn (components/ThongTinNhanh.astro).
 *
 * KHÔNG CÓ DỮ KIỆN MỚI: mỗi dòng nói lại điều trang đã nói ở nơi khác —
 *   · quán: đoạn giới thiệu trang chủ (chu.ts gioiThieuNhaHang) · địa chỉ: diaChi(nd) · giờ: cauGioMoCua, chưa công bố thì
 *     không có dòng này · giá: y hệt hdGiaD của trang Đến Beeftown · buffet: dBuffet của CauHoi.astro ·
 *   · gửi xe: hdXeD của trang Đến Beeftown (Khánh 18/12/2026: miễn phí trước nhà hàng, hết chỗ thì bãi bên cạnh có tính phí;
 *     không loại xe, không số tiền, không tên bãi).
 * Sửa một trong các câu gốc đó thì sửa cả ở đây. Kiểm thử: crm/test/test-cong-khai-geo.mjs nhóm 8.
 */
import type { NgonNgu } from './noi-dung.ts';

type BaThuTieng = Readonly<Record<NgonNgu, string>>;

export const NHAN_THONG_TIN = {
  tieuDe:  { vi: 'Thông tin nhanh', en: 'At a glance', ko: '한눈에 보기' },
  quan:    { vi: 'Loại quán', en: 'Restaurant', ko: '식당 종류' },
  diaChi:  { vi: 'Địa chỉ', en: 'Address', ko: '주소' },
  gio:     { vi: 'Giờ mở cửa', en: 'Opening hours', ko: '영업시간' },
  gia:     { vi: 'Giá mỗi người', en: 'Price per person', ko: '1인당 가격' },
  phucVu:  { vi: 'Cách phục vụ', en: 'How it works', ko: '주문 방식' },
  guiXe:   { vi: 'Gửi xe', en: 'Parking', ko: '주차' },
} as const satisfies Record<string, BaThuTieng>;

export const CHU_THONG_TIN = {
  quan: {
    vi: 'Nhà hàng bò nướng kiểu Hàn Quốc, bạn tự nướng tại bàn.',
    en: 'Korean BBQ style beef restaurant where you grill at your table.',
    ko: '테이블에서 직접 구워 먹는 한국식 소고기 구이 식당이에요.',
  },
  // Đứng ngay sau địa chỉ đầy đủ: địa chỉ có tên phường, còn khách vẫn hỏi "Quận 1" (chu.ts, DIA_CHI_PHAN).
  khuVuc: {
    vi: 'Khu vực Quận 1 cũ.',
    en: 'In former District 1.',
    ko: '구 1군 지역이에요.',
  },
  gia: {
    vi: 'Khoảng 300.000 đến 500.000 đ/người.',
    en: 'About 300,000–500,000 VND per person.',
    ko: '1인당 약 300,000–500,000동이에요.',
  },
  phucVu: {
    vi: 'Gọi món, không phải buffet. Bạn chọn từng khay bò tại quầy, trọng lượng và giá ghi trên nhãn.',
    en: 'À la carte, not a buffet. You pick each tray of beef at the counter, with its weight and price on the label.',
    ko: '단품 주문 방식이고 뷔페가 아니에요. 정육 코너에서 소고기 트레이를 고르고, 중량과 가격은 라벨에서 확인하세요.',
  },
  guiXe: {
    vi: 'Miễn phí ngay trước nhà hàng, số chỗ có hạn. Khi hết chỗ, bạn gửi ở bãi bên cạnh, có tính phí.',
    en: 'Free right in front of the restaurant, with limited spaces. When they are full, use the paid lot next door.',
    ko: '식당 바로 앞에 무료 주차 공간이 있지만 자리가 한정되어 있어요. 자리가 다 차면 옆 유료 주차장을 이용해 주세요.',
  },
} as const satisfies Record<string, BaThuTieng>;

export type KhoaThongTin = 'quan' | 'diaChi' | 'gio' | 'gia' | 'phucVu' | 'guiXe';
export interface DongThongTin {
  khoa: KhoaThongTin;
  nhan: string;
  chu: string;
  /** Địa chỉ in bằng tiếng Việt ở cả ba thứ tiếng (lang="vi"), đứng trước `chu`. */
  diaChi?: string;
}

/**
 * Các dòng của khối, đúng thứ tự in. `gio` null (chưa công bố giờ) → không có dòng giờ. `diaChi` null → không có dòng địa chỉ
 * (trang Đặt bàn: khối tầng 3 ngay trên đã in). Địa chỉ công bố đã có "Quận 1" thì không nhắc lại khu vực.
 */
export function dongThongTinNhanh(nn: NgonNgu, { gio, diaChi }: { gio: string | null; diaChi: string | null }): DongThongTin[] {
  const dong: DongThongTin[] = [{ khoa: 'quan', nhan: NHAN_THONG_TIN.quan[nn], chu: CHU_THONG_TIN.quan[nn] }];
  if (diaChi) {
    dong.push({ khoa: 'diaChi', nhan: NHAN_THONG_TIN.diaChi[nn], diaChi, chu: /Quận 1/iu.test(diaChi) ? '' : CHU_THONG_TIN.khuVuc[nn] });
  }
  if (gio) dong.push({ khoa: 'gio', nhan: NHAN_THONG_TIN.gio[nn], chu: gio });
  for (const khoa of ['gia', 'phucVu', 'guiXe'] as const) dong.push({ khoa, nhan: NHAN_THONG_TIN[khoa][nn], chu: CHU_THONG_TIN[khoa][nn] });
  return dong;
}
