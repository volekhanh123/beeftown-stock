/**
 * THỰC ĐƠN CÔNG KHAI — đọc qua đúng một cửa: thuc_don_cong_khai() (0011, 0036)
 * ===========================================================================
 * Database quyết định món nào được hiện: công tắc hien_thuc_don, món đã công bố
 * (da_cong_bo — mô tả đã duyệt, món sống có câu cảnh báo), đồ uống có cồn sau
 * công tắc hien_do_uong_co_con. Trang chỉ trình bày, và thêm vài lớp chặn:
 *
 *  · KHÔNG BAO GIỜ hiện giá chưa duyệt: database trả gia = null khi chưa duyệt;
 *    ở đây còn bỏ giá của nhóm "xem giá tại quầy" (bò tại quầy cân theo khay).
 *  · Món sống mà thiếu câu cảnh báo thì không hiện — database đã chặn ở CHECK,
 *    đây là lớp thứ hai.
 *  · Không ném lỗi: chưa nối database, database lỗi, mạng ném lỗi đều cho thực đơn
 *    rỗng, và trang thực đơn vẫn đủ phần "Bò tại quầy" (giải thích cố định).
 *    Đã nối database mà lỗi thì ghi ĐÚNG MỘT dòng log "[thuc-don]".
 *
 * GIÁ (từ 0129, thực đơn chốt 01/12/2026): giá đã duyệt in dạng "239.000 đ" (dinhDangTien của
 * don-mua-thit.ts), CHỈ trong phần tử <span data-tien> — luật chữ cấm (chuoi-cam.js) vẫn chặn mọi số
 * tiền khác; bộ quét bỏ qua đúng những số tiền đó trên ba đường dẫn Thực đơn và ba đường dẫn Mua thịt
 * về (web/kiem-tra/chu-hien-ra.mjs). Món của nhóm bò tại quầy không in giá (giá mỗi 100g của bò ở khối Giá bò,
 * lib/gia-bo-quay.ts; tiền của khay xem trên nhãn tại quầy). JSON-LD Menu (thucDonJsonLd) khai giá bằng số trơn + priceCurrency VND.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { taoClient, type NgonNgu } from './noi-dung.ts';
import type { BaThuTieng } from './chu.ts';
import { dinhDangTien } from './don-mua-thit.ts';

export type LoaiNhom = 'khai_vi' | 'mon_chinh' | 'do_uong' | 'goi_them' | 'thit_bo';

/** Một dòng thuc_don_cong_khai() trả về (0036). */
export interface DongThucDon {
  nhom_ma: string;
  nhom_ten: string | null;
  nhom_loai: LoaiNhom;
  xem_gia_tai_quay: boolean | null;
  mon_ma: string;
  ten: string | null;
  mo_ta: string | null;
  gia: number | string | null;
  muc_cay: number | null;
  co_con: boolean | null;
  la_mon_song: boolean | null;
  canh_bao: string | null;
  khau_phan: string | null;
  phien_ban: string | null;
  cap_nhat_ngay: string | null;
}

export interface Mon {
  ma: string;
  ten: string;
  moTa: string | null;
  /** null = không hiện vùng giá. */
  gia: number | null;
  coCon: boolean;
  laMonSong: boolean;
  canhBao: string | null;
  khauPhan: string | null;
}

export interface NhomMon {
  ma: string;
  ten: string;
  loai: LoaiNhom;
  mon: Mon[];
}

export interface ThucDon {
  /** Nhóm "Bò tại quầy" và phần gọi thêm cho bữa nướng (set sốt). */
  boTaiQuay: NhomMon[];
  monAn: NhomMon[];
  doUong: NhomMon[];
  phienBan: string | null;
  capNhatNgay: string | null;
  /** Có ít nhất một món được hiện. */
  coMon: boolean;
  coDoUongCoCon: boolean;
}

export const THUC_DON_RONG: ThucDon = Object.freeze({
  boTaiQuay: [], monAn: [], doUong: [], phienBan: null, capNhatNgay: null, coMon: false, coDoUongCoCon: false,
}) as ThucDon;

const VE_PHAN: Record<LoaiNhom, keyof Pick<ThucDon, 'boTaiQuay' | 'monAn' | 'doUong'>> = {
  thit_bo: 'boTaiQuay',
  goi_them: 'boTaiQuay',
  khai_vi: 'monAn',
  mon_chinh: 'monAn',
  do_uong: 'doUong',
};

const chuoi = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** Gom các dòng của database thành ba phần của trang. Thứ tự giữ như database trả. */
export function nhomThucDon(dong: readonly DongThucDon[] | null | undefined): ThucDon {
  if (!Array.isArray(dong) || dong.length === 0) return THUC_DON_RONG;
  const phan: Pick<ThucDon, 'boTaiQuay' | 'monAn' | 'doUong'> = { boTaiQuay: [], monAn: [], doUong: [] };
  const theoMa = new Map<string, NhomMon>();
  let phienBan: string | null = null;
  let capNhatNgay: string | null = null;
  let coMon = false;
  let coDoUongCoCon = false;

  for (const d of dong) {
    const ten = chuoi(d?.ten);
    const loai = d?.nhom_loai as LoaiNhom;
    if (!ten || !Object.hasOwn(VE_PHAN, loai)) continue;
    const laMonSong = d.la_mon_song === true;
    const canhBao = chuoi(d.canh_bao);
    if (laMonSong && !canhBao) continue;           // lớp chặn thứ hai, sau CHECK của database

    const soGia = d.gia === null || d.gia === undefined ? NaN : Number(d.gia);
    const gia = d.xem_gia_tai_quay !== true && Number.isFinite(soGia) && soGia >= 0 ? soGia : null;

    let nhom = theoMa.get(d.nhom_ma);
    if (!nhom) {
      nhom = { ma: d.nhom_ma, ten: chuoi(d.nhom_ten) ?? d.nhom_ma, loai, mon: [] };
      theoMa.set(d.nhom_ma, nhom);
      phan[VE_PHAN[loai]].push(nhom);
    }
    nhom.mon.push({
      ma: d.mon_ma, ten, moTa: chuoi(d.mo_ta), gia,
      coCon: d.co_con === true, laMonSong, canhBao, khauPhan: chuoi(d.khau_phan),
    });
    coMon = true;
    coDoUongCoCon ||= d.co_con === true;
    phienBan ??= chuoi(d.phien_ban);
    capNhatNgay ??= chuoi(d.cap_nhat_ngay);
  }
  return { ...phan, phienBan, capNhatNgay, coMon, coDoUongCoCon };
}

/**
 * Đọc thực đơn đã công bố. Không ném lỗi — xem đầu file.
 */
export async function docThucDon(
  ngonNgu: NgonNgu = 'vi',
  client: Pick<SupabaseClient, 'rpc'> | null = taoClient(),
): Promise<ThucDon> {
  if (!client) return THUC_DON_RONG;
  try {
    const { data, error } = await client.rpc('thuc_don_cong_khai', { p_ngon_ngu: ngonNgu });
    if (error) {
      console.error('[thuc-don] không đọc được thực đơn công khai:', error.code ?? '', error.message);
      return THUC_DON_RONG;
    }
    return nhomThucDon(data as DongThucDon[] | null);
  } catch (e) {
    console.error('[thuc-don] không gọi được database:', e instanceof Error ? e.message : String(e));
    return THUC_DON_RONG;
  }
}

/**
 * Neo (id) của khối một nhóm trên trang Thực đơn: "nhom-" + mã nhóm (ký tự lạ thành "-"). Một hàm cho trang Thực đơn
 * (id của khối, chip) và các ô món của trang chủ (link tới đúng nhóm của món).
 */
export function idNhomThucDon(maNhom: string): string {
  return `nhom-${maNhom.replace(/[^a-z0-9-]/gi, '-')}`;
}

/** 125000 → "125.000 đ" — số kiểu Việt, dấu chấm ngăn nghìn, cùng kiểu với trang Mua thịt về. In trong <span data-tien>. */
export function dinhDangGia(n: number): string {
  return dinhDangTien(n);
}

/** Tên và câu của khối JSON-LD Menu. Câu bò: đúng chữ đã chốt — không giá theo kg trên web. */
const CHU_JSON_LD: Readonly<Record<'ten' | 'bo', BaThuTieng>> = {
  ten: { vi: 'Thực đơn Beeftown', en: 'Beeftown menu', ko: 'Beeftown 메뉴' },
  bo: {
    vi: 'Bò chọn tại quầy: giá theo khay, xem trên nhãn tại quầy.',
    en: 'Beef is chosen at the counter: priced by the tray, see the label at the counter.',
    ko: '소고기는 정육 코너에서 골라요. 가격은 트레이별로, 정육 코너의 라벨에서 확인하세요.',
  },
};

/**
 * JSON-LD schema.org Menu của trang Thực đơn — Menu → MenuSection → MenuItem → Offer (giá VND).
 * Chỉ món thuc_don_cong_khai() đã trả (đã công bố, nhóm đang dùng, đồ uống có cồn sau công tắc): soju, món đã
 * thu hồi, nhóm đã tắt không bao giờ tới đây. Nhóm bò tại quầy (thit_bo) không vào khối — bò không có giá trên web;
 * câu "giá theo khay" nằm ở description. Chưa có món nào → null (trang không in khối). Món không có giá duyệt →
 * MenuItem không có offers. url: địa chỉ tuyệt đối của trang (null khi bản build không biết tên miền).
 */
export function thucDonJsonLd(td: ThucDon, ngonNgu: NgonNgu, url: string | null): Record<string, unknown> | null {
  if (!td.coMon) return null;
  const cacNhom = [...td.boTaiQuay.filter(n => n.loai !== 'thit_bo'), ...td.monAn, ...td.doUong].filter(n => n.mon.length > 0);
  if (cacNhom.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': url ? `${url}#thuc-don` : undefined,
    name: CHU_JSON_LD.ten[ngonNgu],
    url: url ?? undefined,
    inLanguage: ngonNgu,
    description: CHU_JSON_LD.bo[ngonNgu],
    hasMenuSection: cacNhom.map(n => ({
      '@type': 'MenuSection',
      name: n.ten,
      hasMenuItem: n.mon.map(m => ({
        '@type': 'MenuItem',
        name: m.ten,
        description: m.moTa ?? undefined,
        offers: m.gia === null ? undefined : { '@type': 'Offer', price: m.gia, priceCurrency: 'VND' },
      })),
    })),
  };
}

/**
 * Câu dưới tên nhóm — chép NGUYÊN VĂN câu dưới tiêu đề trang của cuốn menu bản sáng (Khánh chốt
 * 11/10/2026; tiếng Hàn do Claude dịch, sửa 13/10/2026 theo rà soát, chưa có người đọc tiếng Hàn xem).
 * crm/test/test-cong-khai-thuc-don.mjs chép tay lại từng chữ và kiểm mọi khóa là mã nhóm đang dùng của
 * migration 0129 — sửa ở đây thì sửa cả ở đó. Database không có cột này
 * nên câu nằm ở đây, khóa là MÃ NHÓM (nhom_mon.ma). Nhóm không có ở đây thì trang không in câu nào.
 * Thực đơn chốt 01/12/2026 (0129) bỏ ba câu không còn đúng: Lẩu (đã tắt), Món thêm (nay có cả tráng
 * miệng), Mì (mì lạnh sang nhóm Miến & Mì). Không câu nào được có giá.
 */
export const CAU_NHOM: Readonly<Record<string, BaThuTieng>> = {
  salad: { vi: 'Ăn xen giữa các lượt bò.', en: 'Between rounds of beef.', ko: '고기 사이사이에 곁들여 드세요.' },
  canh: { vi: 'Ăn kèm bò nướng.', en: 'To go with your grilled beef.', ko: '구운 고기와 함께 드세요.' },
  com: { vi: 'Kết bữa bằng một món cơm.', en: 'Finish with a rice dish.', ko: '식사는 밥 요리로 마무리해 보세요.' },
};

/** Nhãn món: chỉ hai nhãn có căn cứ trong database — không tự thêm chay, cay, dị ứng. */
export const NHAN_MON: Readonly<Record<'monSong' | 'coCon', BaThuTieng>> = {
  monSong: { vi: 'Món sống', en: 'Raw dish', ko: '날음식' },
  coCon: { vi: 'Có cồn', en: 'Contains alcohol', ko: '알코올 포함' },
};
