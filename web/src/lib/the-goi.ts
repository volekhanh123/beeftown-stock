/**
 * CHỮ VÀ SỐ RIÊNG CỦA THẺ GÓI Ở TRANG MUA THỊT VỀ (MuaThitThe.astro) — Khánh duyệt bản thử 30/12/2026
 * ================================================================================================
 *
 *  · chuGon: một dòng ngắn dưới tên gói, rút từ mô tả đã chốt trong menu bán lẻ (mô tả đầy đủ vẫn ở hộp chi tiết). Khóa là
 *    tên tiếng Việt của database (tenVi), khớp trọn tên như lib/anh-goi.ts và lib/ten-phan-thit.ts. Gói chưa có trong bảng
 *    thì thẻ không có dòng này: không tự viết thay quán.
 *  · gia100g: giá mỗi 100 g để khách so các phần thịt với nhau. Chỉ khi MỌI cỡ gói đang bán ra đúng một giá, là số đồng
 *    chẵn: quán bán theo gói, giá này là phép chia của giá gói, không bao giờ là một mức giá khác hay một số làm tròn.
 *    (Quyết định 3 ngày 26/10/2026 "không giá theo 100 g" thay bằng bản thử Khánh duyệt ngày 30/12/2026.)
 */
import type { NgonNgu } from './noi-dung.ts';

type BaTieng = Readonly<Record<NgonNgu, string>>;

export const CHU_GON: Readonly<Record<string, BaTieng>> = {
  'ribeye with cap': { vi: 'Thớ mềm, nhiều vân mỡ', en: 'Tender, generous marbling', ko: '부드러운 결, 풍부한 마블링' },
  'outside skirt': { vi: 'Thớ dài, vị bò đậm', en: 'Long grain, bold flavour', ko: '긴 결, 진한 소고기 맛' },
  'top blade': { vi: 'Có đường gân giữa miếng', en: 'Line of tissue in the middle', ko: '가운데 힘줄을 살린 부위' },
  'galbisal': { vi: 'Mỡ xen kẽ trong thịt', en: 'Fat running through the meat', ko: '살코기 사이사이 지방' },
  'chuck eye roll': { vi: 'Vị đậm, mọng nước', en: 'Bold and juicy', ko: '진한 향, 풍부한 육즙' },
};

const chuanHoa = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

export function chuGon(sp: { loai: string; tenVi: string }, ngonNgu: NgonNgu): string | null {
  return sp.loai === 'thit' ? CHU_GON[chuanHoa(sp.tenVi)]?.[ngonNgu] ?? null : null;
}

/** Giá mỗi 100 g khi mọi cỡ cùng một giá và là số đồng chẵn; không thì null (thẻ không in dòng này). */
export function gia100g(goi: readonly { soGam: number; gia: number }[]): number | null {
  if (goi.length === 0) return null;
  const cacGia = new Set(goi.map(g => (g.gia * 100) / g.soGam));
  const [gia] = cacGia;
  return cacGia.size === 1 && Number.isSafeInteger(gia) && gia > 0 ? gia : null;
}

/** "Đầu thăn ngoại (Ribeye)" → tên và phần trong ngoặc (tên khay); tên không có ngoặc cuối thì goc là null. */
export function tachTen(ten: string): { chinh: string; goc: string | null } {
  const m = /^(.+?) (\([^()]+\))$/.exec(ten);
  return m ? { chinh: m[1], goc: m[2] } : { chinh: ten, goc: null };
}
