/**
 * GIÁ BÒ TẠI QUẦY — khối "Giá bò mỗi 100g" ở đầu trang Thực đơn (26/12/2026)
 * ==========================================================================
 * Khách bấm quảng cáo Google Maps tới /thuc-don mà không thấy giá bò: trang chỉ nói "giá xem trên nhãn". Khối này in giá
 * mỗi 100g của từng phần đang bán: giá trên tem cân ở quầy cộng VAT.
 *
 *  · NGUỒN GIÁ: gia_bo_tai_quay_cong_khai() (migration 0139) đọc kho_mat_hang.gia_ban_kg, giá Beeftown Cân gửi xuống
 *    cân. Không con số nào viết trong mã: đổi giá ở Kho hàng thì trang đổi theo.
 *  · PHẦN NÀO LÊN TRANG: bảng PHAN_THEO_MA_CAN. Tên và ảnh lấy theo lib/phan-bo.ts. Mã cân ngoài bảng thì không hiện.
 *    Lõi vai bò (Flat Iron, mã 1017) để ngoài vì quầy đang không bán. Bán lại thì thêm '1017': 'loi-vai'.
 *  · KHÔNG NÉM LỖI: chưa nối database, chưa chạy 0139, lỗi, hết giờ, dữ liệu lạ đều ra [] và đúng một dòng log "[gia-bo]"
 *    (chưa nối database thì không log). Rỗng thì trang không có khối, các phần khác như cũ.
 *  · VAT: giá đọc từ kho CHƯA gồm VAT, như tem khay và FABi. Trang in giá ĐÃ gồm VAT: component cộng bằng gomVat() với
 *    mức thuế của hôm nay (vatMonAn, lib/thue-vat.ts) và ghi đúng mức đó ngay dưới tiêu đề (cauVat). Tem khay in số chưa
 *    gồm VAT nên thấp hơn, khối có một câu nói rõ. Không dùng chung với CHO_TRONG.VAT của gói mang về.
 *
 * File chỉ chạy ở máy chủ (nạp supabase-js qua noi-dung.ts). Kiểm thử: crm/test/test-gia-bo-tai-quay.mjs.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { BaThuTieng } from './chu.ts';
import { taoClient } from './noi-dung.ts';
import { PHAN_BO, type IdPhanBo } from './phan-bo.ts';

/** Mã cân (in trên tem) → phần thịt của lib/phan-bo.ts. */
export const PHAN_THEO_MA_CAN: Readonly<Record<string, IdPhanBo>> = {
  '1011': 'dau-than-ngoai',
  '1016': 'diem-than',
  '1018': 'de-suon',
  '1019': 'nac-vai',
  '1020': 'loi-vai-nguyen-gan',
};

/** Câu dưới tiêu đề của khối; `phanTram` phải là đúng mức đã dùng để tính giá trong khối. */
export const cauVat = (phanTram: number): BaThuTieng => ({
  vi: `Giá đã gồm ${phanTram}% VAT.`,
  en: `Prices include ${phanTram}% VAT.`,
  ko: `부가세 ${phanTram}%가 포함된 가격이에요.`,
});

export interface GiaBo {
  id: IdPhanBo;
  /** Tên ba thứ tiếng của lib/phan-bo.ts. */
  ten: BaThuTieng;
  /** Đồng mỗi 100g, CHƯA gồm VAT (như tem khay). In ra trang phải qua gomVat(). */
  gia: number;
}

export const HET_GIO_MS = 4000;
/** Khoảng giá mỗi 100g tin được: ngoài khoảng là gõ nhầm (thừa, thiếu số 0) thì bỏ dòng đó, không in ra trang. */
export const GIA_THAP_NHAT = 10_000;
export const GIA_CAO_NHAT = 999_999;

/** Các dòng của gia_bo_tai_quay_cong_khai → phần thịt có giá, giá thấp trước; cùng giá thì theo thứ tự của lib/phan-bo.ts. */
export function locGiaBo(dong: unknown): GiaBo[] {
  if (!Array.isArray(dong)) return [];
  const gia = new Map<IdPhanBo, number>();
  for (const d of dong as Record<string, unknown>[]) {
    if (!d || typeof d !== 'object') continue;
    const id = typeof d.ma_can === 'string' && Object.hasOwn(PHAN_THEO_MA_CAN, d.ma_can) ? PHAN_THEO_MA_CAN[d.ma_can] : null;
    const so = d.gia_100g;
    if (!id || gia.has(id) || typeof so !== 'number' || !Number.isInteger(so) || so < GIA_THAP_NHAT || so > GIA_CAO_NHAT) continue;
    gia.set(id, so);
  }
  return PHAN_BO.filter(p => gia.has(p.id))
    .map(p => ({ id: p.id, ten: p.ten, gia: gia.get(p.id) as number }))
    .sort((a, b) => a.gia - b.gia);
}

/** Đọc giá bò cho trang công khai. Không ném lỗi (đầu file). `hetGioMs` chỉ để kiểm thử đổi. */
export async function docGiaBoQuay(
  client: Pick<SupabaseClient, 'rpc'> | null = taoClient(),
  hetGioMs = HET_GIO_MS,
): Promise<GiaBo[]> {
  if (!client) return [];
  const huy = new AbortController();
  let hen: ReturnType<typeof setTimeout> | undefined;
  try {
    const truyVan = client.rpc('gia_bo_tai_quay_cong_khai');
    const coHuy = truyVan as unknown as { abortSignal?: (s: AbortSignal) => unknown };
    if (typeof coHuy.abortSignal === 'function') coHuy.abortSignal(huy.signal);
    const hetGio = new Promise<'het_gio'>(xong => { hen = setTimeout(() => xong('het_gio'), hetGioMs); });
    const kq = await Promise.race([truyVan, hetGio]);
    if (kq === 'het_gio') {
      huy.abort();
      console.error(`[gia-bo] hết giờ sau ${hetGioMs} ms`);
      return [];
    }
    if (kq.error) {
      console.error('[gia-bo] không đọc được giá:', kq.error.code ?? '', kq.error.message);
      return [];
    }
    if (!Array.isArray(kq.data)) {
      console.error('[gia-bo] giá không phải danh sách:', kq.data === null ? 'null' : typeof kq.data);
      return [];
    }
    return locGiaBo(kq.data);
  } catch (e) {
    console.error('[gia-bo] không gọi được database:', e instanceof Error ? e.message : String(e));
    return [];
  } finally {
    clearTimeout(hen);
  }
}
