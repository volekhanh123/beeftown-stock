/**
 * KHUNG GIAO CỦA MỘT ĐƠN ĐẶT NGAY BÂY GIỜ — hàm thuần, chạy cả ở máy chủ lẫn trong trình duyệt
 * ============================================================================================
 *
 * Màn đầu trang Mua thịt về ghi một câu "Đặt bây giờ, giao 16:00–18:00 hôm nay" (Khánh duyệt bản thử 30/12/2026): khách
 * khỏi tự dò lịch giao. Lịch là lịch quán đã công bố, chữ đầy đủ ở CHO_TRONG.GIO_GIAO (lib/cho-trong.ts, in ở dải ba điều,
 * ô Giờ giao và trang Giao hàng):
 *   · đặt trước 11:30 → giao 12:00–14:00 cùng ngày;
 *   · đặt trước 15:30 → giao 16:00–18:00 cùng ngày;
 *   · đặt sau 15:30  → giao 12:00–14:00 hôm sau.
 * Đổi lịch thì sửa cả hai chỗ: crm/test/test-cong-khai-mua-thit-ve.mjs đọc giờ trong GIO_GIAO và so với LICH ở đây.
 *
 * Giờ Việt Nam lấy từ gio-vn.ts (một chỗ duy nhất của web), nên khách ở múi giờ nào cũng thấy đúng giờ quán. gio-vn.ts là hàm
 * thuần: script của trang dùng được file này mà không kéo gì chạy ở máy chủ.
 */
import type { NgonNgu } from './noi-dung.ts';
import { gioVnTuMs } from './gio-vn.ts';

/** Phút trong ngày (giờ Việt Nam): đặt tới hết phút này thì vào khung giao đó. */
export const LICH: readonly { denPhut: number; tu: string; den: string; homSau: boolean }[] = [
  { denPhut: 11 * 60 + 30, tu: '12:00', den: '14:00', homSau: false },
  { denPhut: 15 * 60 + 30, tu: '16:00', den: '18:00', homSau: false },
  { denPhut: 24 * 60, tu: '12:00', den: '14:00', homSau: true },
];

/** Phút trong ngày theo giờ Việt Nam của một mốc thời gian (ms). */
export function phutVietNam(ms: number): number {
  const gio = gioVnTuMs(ms);   // "2026-12-30T21:05:00"
  return Number(gio.slice(11, 13)) * 60 + Number(gio.slice(14, 16));
}

export function khungGiao(ms: number): { gio: string; homSau: boolean } {
  const phut = phutVietNam(ms);
  const k = LICH.find(x => phut <= x.denPhut) ?? LICH[LICH.length - 1];
  // U+2060 hai bên dấu gạch: khung giờ không bị tách làm hai dòng.
  return { gio: `${k.tu}\u2060–\u2060${k.den}`, homSau: k.homSau };
}

const CAU: Readonly<Record<NgonNgu, (gio: string, homSau: boolean) => string>> = {
  vi: (gio, homSau) => `Đặt bây giờ, giao ${gio} ${homSau ? 'ngày mai' : 'hôm nay'}`,
  en: (gio, homSau) => `Order now, delivered ${homSau ? 'tomorrow' : 'today'} ${gio}`,
  ko: (gio, homSau) => `지금 주문하시면 ${homSau ? '내일' : '오늘'} ${gio}에 배달해요`,
};

/** "Đặt bây giờ, giao 16:00–18:00 hôm nay" theo thứ tiếng của trang. */
export function cauGiao(ngonNgu: NgonNgu, ms: number): string {
  const { gio, homSau } = khungGiao(ms);
  return CAU[ngonNgu](gio, homSau);
}
