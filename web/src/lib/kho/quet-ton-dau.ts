/**
 * KHO — QUÉT NHÃN CÂN VÀO TỒN (không qua pha lóc)
 *
 * Trang /noi-bo/kho/cai-dat/quet-ton-dau. Khánh 04/12/2026: "Cho tôi quét hàng loạt lên nhé, mở 1 cổng riêng" —
 * thịt đã cắt sẵn, đã dán nhãn cân Beeftown, đang nằm ở quầy; tạm chưa làm pha lóc, chỉ cần đưa số gói và số kg vào
 * tồn kho. Không có phiếu mua hay nhà cung cấp: đây là hàng đang có sẵn, nên đi đúng đường của TỒN ĐẦU KỲ
 * (kho_luu_ton_dau_ky — mỗi nơi một phiếu TD-, gửi duyệt luôn, tự duyệt khi được, gửi lại cùng ma_gui thì trả phiếu
 * cũ). Không thêm hàm database nào.
 *
 * Quét từng gói (máy quét cầm tay hoặc camera, ô QuetMa) → mỗi nhãn là một gói:
 *   · đọc mã bằng mẫu mã vạch của chi nhánh (docMaVach — mặc định 2 + 5 số mã hàng + 5 số gram + số kiểm tra);
 *   · tra mã hàng ra món bằng bộ tra chung tra-ma-can.ts (mã của món, ô mã, mã giảm giá) — như Kiểm kê;
 *   · gom theo món: số gói = số nhãn, kg = tổng trọng lượng in trên nhãn (cộng theo gram);
 *   · hạn dùng = ngày ghi + hạn mặc định của món (như ô hạn để trống ở Tồn đầu kỳ).
 * Trừ bì (Khánh 04/12/2026: "chắc tôi cần -20gram của khay trước"): nhãn in khi cân chưa trừ khay thì trọng lượng trên
 * nhãn gồm cả khay — người quét ghi số gram bì mỗi gói, mỗi nhãn trừ đúng số đó trước khi cộng (nhãn nhẹ hơn hoặc
 * bằng bì: báo hỏng, không tính). Để trống = 0.
 * Nhãn hỏng, nhãn không ra món nào: báo rõ, không chặn các món còn lại — người quét để riêng gói đó.
 * Cùng một mã quét nhiều lần thì vẫn tính đủ (hai khay cùng món, cùng gram in ra cùng một mã) — trang liệt kê các
 * mã đó để người quét đếm lại khay trên quầy.
 *
 * File thuần: không gọi database, không import gì lúc chạy ngoài các file thuần của kho. Test:
 * crm/test/test-kho-quet-ton-dau.mjs.
 */

import { congNgay, docTien, laDemCai, type HaiThuTieng, type NgonNguNB } from './chung.ts';
import { docMaVach, tachDanhSachMa } from './ma-vach.ts';
import { taoBangTraMaCan, traMaCan, type MaGiamDeTra, type OMaDeTra } from './tra-ma-can.ts';
import { noiDeDuoc, TOI_DA_DONG_TON_DAU, type DongGuiTonDau, type DongTonDau, type MonTonDau, type NoiTonDau } from './thiet-lap.ts';

/** Món của danh mục kèm mã cân — để tra nhãn. */
export type MonQuetTonDau = MonTonDau & { ma_can: string | null };

/** Một lượt quét chỉ đọc tối đa ngần này mã — quá thì chia làm nhiều lượt (mỗi lượt một phiếu). */
export const TOI_DA_NHAN_MOT_LUOT = 2000;

export interface NguCanhQuetTonDau {
  matHang: MonQuetTonDau[];
  viTri: NoiTonDau[];
  /** Nơi để hàng (quầy hoặc kho) — mọi gói của lượt quét vào nơi này. */
  viTriId: string | null;
  /** Ngày ghi tồn (YYYY-MM-DD) — để tính hạn mặc định. */
  ngay: string;
  /** Mẫu mã vạch và số lẻ kg của chi nhánh (kho_cai_dat); trống → mẫu mặc định. */
  mau?: string | null;
  soLeKg?: number;
  /** Ô mã, mã giảm giá đang có (o-ma.ts docMaTrenNhan) — không truyền thì chỉ tra mã của chính món. */
  oMa?: readonly OMaDeTra[];
  maGiam?: readonly MaGiamDeTra[];
  /** Gram bì mỗi gói (khay) — trừ khỏi trọng lượng của từng nhãn. Trống / 0 = không trừ. */
  biGram?: number;
}

/** Bì mỗi gói tối đa (gram) — khay, hộp của quầy nặng vài chục gram. */
export const BI_TOI_DA_GRAM = 500;

export interface KetQuaQuetTonDau {
  /** Mỗi món một dòng, theo thứ tự quét thấy lần đầu. */
  dong: DongTonDau[];
  /** Câu chặn không cho xác nhận (chưa chọn nơi, món chưa có hạn mặc định, quá nhiều mã…). */
  loi: string[];
  /** Số mã trong ô quét. */
  soMa: number;
  /** Số gói đã ra món (cộng mọi dòng). */
  soGoi: number;
  /** Nhãn không đọc được: mã gõ / quét hỏng, sai số kiểm tra, không phải nhãn cân, nhãn không in kg. */
  nhanHong: { ma: string; loi: string }[];
  /** Mã hàng trên nhãn không ra món nào đang dùng: số gói của từng mã. */
  maLa: { maCan: string; soGoi: number }[];
  /** Cùng một mã quét từ hai lần trở lên — để đếm lại khay trên quầy. */
  trung: { ma: string; lan: number; tenMon: string }[];
}

const LOI: Record<'khongKg' | 'chuaChonNoi' | 'quaNhieu' | 'khongHan' | 'biSai', HaiThuTieng> = {
  khongKg: { vi: 'Nhãn không in trọng lượng — mẫu mã vạch trong Cài đặt không có phần kg',
             en: 'The label carries no weight — the barcode pattern in Settings has no kg part' },
  chuaChonNoi: { vi: 'Chọn quầy hoặc kho để hàng.', en: 'Choose the counter or store the goods are in.' },
  quaNhieu: { vi: `Mỗi lượt tối đa ${TOI_DA_NHAN_MOT_LUOT} nhãn — xác nhận lượt này rồi quét tiếp lượt sau.`,
              en: `At most ${TOI_DA_NHAN_MOT_LUOT} labels per go — confirm this go, then scan the rest in another.` },
  biSai: { vi: `Bì mỗi gói phải là số gram nguyên từ 0 tới ${BI_TOI_DA_GRAM}, ví dụ 20.`,
           en: `The tare per pack must be a whole number of grams from 0 to ${BI_TOI_DA_GRAM}, for example 20.` },
  khongHan: { vi: 'chưa cài hạn dùng mặc định — vào Mặt hàng cài hạn, hoặc nhập món này ở Tồn đầu kỳ (ghi hạn tay)',
              en: 'has no default use-by — set one in Items, or enter this item in Opening stock (type the use-by)' },
};

/**
 * Đọc ô quét → các dòng tồn (mỗi món một dòng) + những gì cần báo. Không ném lỗi.
 * nn: ngôn ngữ của câu lỗi và lý do nhãn hỏng.
 */
export function xemTruocQuetTonDau(noiDung: string, ctx: NguCanhQuetTonDau, nn: NgonNguNB = 'vi'): KetQuaQuetTonDau {
  const c = (x: HaiThuTieng) => x[nn];
  const ds = tachDanhSachMa(noiDung);
  const ra: KetQuaQuetTonDau = { dong: [], loi: [], soMa: ds.length, soGoi: 0, nhanHong: [], maLa: [], trung: [] };
  if (ds.length > TOI_DA_NHAN_MOT_LUOT) { ra.loi.push(c(LOI.quaNhieu)); return ra; }

  const noi = noiDeDuoc(ctx.viTri).find(v => v.id === ctx.viTriId) ?? null;
  if (!noi) ra.loi.push(c(LOI.chuaChonNoi));

  const soLeKg = ctx.soLeKg ?? 3;
  const heSo = 10 ** soLeKg;
  const biGram = ctx.biGram ?? 0;
  if (!Number.isInteger(biGram) || biGram < 0 || biGram > BI_TOI_DA_GRAM) { ra.loi.push(c(LOI.biSai)); return ra; }
  /** Bì theo đơn vị nhỏ nhất của mã vạch (3 số lẻ = gram). */
  const bi = Math.round(biGram * heSo / 1000);
  const dangDung = ctx.matHang.filter(m => m.dang_dung);
  const bang = taoBangTraMaCan(dangDung, ctx.oMa ?? [], ctx.maGiam ?? []);

  const theoMon = new Map<string, { mon: MonQuetTonDau; soGoi: number; gram: number }>();
  const maLa = new Map<string, number>();
  const lanQuet = new Map<string, { lan: number; tenMon: string }>();
  for (const ma of ds) {
    const doc = docMaVach(ma, ctx.mau || undefined, soLeKg);
    if (!doc.hopLe) { ra.nhanHong.push({ ma: doc.ma, loi: nn === 'en' ? doc.loiEn : doc.loi }); continue; }
    if (doc.soKg === null) { ra.nhanHong.push({ ma: doc.ma, loi: c(LOI.khongKg) }); continue; }
    const mon = traMaCan(bang, doc.maCan)?.matHang ?? null;
    if (!mon) { maLa.set(doc.maCan, (maLa.get(doc.maCan) ?? 0) + 1); continue; }
    const tinh = Math.round(doc.soKg * heSo) - (laDemCai({ loai: mon.loai }) ? 0 : bi);
    if (tinh <= 0) {
      ra.nhanHong.push({ ma: doc.ma, loi: c({ vi: `nhẹ hơn hoặc bằng bì ${biGram} g — kiểm tra lại ô bì`,
                                              en: `weighs no more than the ${biGram} g tare — check the tare box` }) });
      continue;
    }
    const g = theoMon.get(mon.id) ?? { mon, soGoi: 0, gram: 0 };
    g.soGoi += 1;
    g.gram += tinh;
    theoMon.set(mon.id, g);
    const l = lanQuet.get(doc.ma) ?? { lan: 0, tenMon: mon.ten };
    l.lan += 1;
    lanQuet.set(doc.ma, l);
  }
  ra.maLa = [...maLa].map(([maCan, soGoi]) => ({ maCan, soGoi }));
  ra.trung = [...lanQuet].filter(([, l]) => l.lan > 1).map(([ma, l]) => ({ ma, lan: l.lan, tenMon: l.tenMon }));

  for (const { mon: m, soGoi, gram } of theoMon.values()) {
    const cai = laDemCai({ loai: m.loai });
    if (m.han_dung_ngay === null) { ra.loi.push(`${m.ten}: ${c(LOI.khongHan)}`); continue; }
    if (!noi) continue;
    ra.soGoi += soGoi;
    ra.dong.push({
      stt: ra.dong.length + 1, nguon: m.ten,
      vi_tri_id: noi.id, ten_vi_tri: noi.ten,
      mat_hang_id: m.id, ten_mat_hang: m.ten, ma_mat_hang: m.ma, don_vi_goi: m.don_vi_goi,
      // Món không đếm gói (dem_goi = false): chỉ kg, như ô gói để trống ở Tồn đầu kỳ. Món đếm theo cái (0105): mỗi nhãn một cái.
      so_goi: m.dem_goi || cai ? soGoi : 0,
      so_kg: cai ? soGoi : gram / heSo,
      ...(cai ? { dem_cai: true } : {}),
      don_gia_kg: null,
      han_dung: null,
      han_se_dung: congNgay(ctx.ngay, m.han_dung_ngay),
    });
  }
  if (ra.dong.length > TOI_DA_DONG_TON_DAU) {
    ra.loi.push(c({ vi: `Mỗi lần tối đa ${TOI_DA_DONG_TON_DAU} món — chia làm nhiều lượt.`,
                    en: `At most ${TOI_DA_DONG_TON_DAU} items at a time — split it into several goes.` }));
  }
  return ra;
}

/** Tên ô giá vốn của dòng thứ i (0, 1, …) trong form xác nhận — chỉ người xem giá thấy. */
export const O_GIA_QUET = 'gia_';

/**
 * Gắn giá vốn mỗi kg (ô gia_<i> của form xác nhận) vào các dòng gửi. Ô trống → không gửi giá (kế toán điền lúc
 * duyệt; phiếu tự duyệt thì giá 0 như Tồn đầu kỳ). Người không xem giá: bỏ qua mọi ô giá. Trả câu lỗi theo tên
 * món khi có ô không đọc được — khi đó KHÔNG gửi gì.
 */
export function ganGiaQuet(
  gui: DongGuiTonDau[], form: { get(ten: string): unknown }, coGia: boolean, tenMon: (id: string) => string,
  nn: NgonNguNB = 'vi',
): { gui: DongGuiTonDau[]; loi: string[] } {
  if (!coGia) return { gui: gui.map(({ don_gia_kg: _bo, ...g }) => g), loi: [] };
  const loi: string[] = [];
  const ra = gui.map((g, i) => {
    const o = String(form.get(`${O_GIA_QUET}${i}`) ?? '').trim();
    const gia = docTien(o);
    const { don_gia_kg: _bo, ...goc } = g;
    if (gia === null) return goc;
    if (Number.isNaN(gia)) {
      loi.push({ vi: `${tenMon(g.mat_hang_id)}: giá "${o}" phải là số đồng, ví dụ 450000`,
                 en: `${tenMon(g.mat_hang_id)}: price "${o}" must be an amount in VND, for example 450000` }[nn]);
      return goc;
    }
    return { ...goc, don_gia_kg: gia };
  });
  return { gui: loi.length ? gui : ra, loi };
}
