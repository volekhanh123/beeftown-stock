/**
 * HIỆU SUẤT QUẢNG CÁO: /noi-bo/quang-cao (Khánh 23/12/2026: "thêm 1 trang hiệu suất ads nhanh nữa nhé")
 * ======================================================================================================
 *
 * Chủ mở điện thoại là biết một ngày quảng cáo Google và Facebook chi bao nhiêu, bao nhiêu lượt bấm, bao nhiêu lượt chỉ
 * đường, bao nhiêu khách tự đặt bàn. Trang có tiền nên CHỈ CHỦ xem (VAI_XEM_QUANG_CAO); trang tự chặn trước khi đọc số nào.
 *
 * SỐ LẤY TỪ ĐÂU. Không có khóa quảng cáo nào ở web này. Worker "beeftown-google-ads" (mã ở kho riêng) giữ quyền đọc
 * Google Ads và token Facebook; web gọi nó qua service binding SO_QUANG_CAO (wrangler.toml), entrypoint SoQuangCao, một
 * lời gọi xem({ tu, den }). Đường này nằm trong Cloudflare, không có địa chỉ công khai. Worker đó giữ số 5 phút.
 * Đặt bàn đọc thẳng bảng dat_ban bằng phiên của chủ (RLS như hộp thư /noi-bo/dat-ban).
 *
 * KHÔNG ĐỌC ĐƯỢC KHÁC VỚI SỐ 0. Mỗi mạng một kết quả riêng: { ok: false, ly_do } thì trang nói "chưa đọc được" hay "chưa
 * nối", không in số nào của mạng đó, và khối tổng nói rõ đang thiếu mạng nào. Mạng đọc được mà ngày không có dòng nghĩa
 * là hôm đó không chi: số 0 thật.
 *
 * HAI SỐ "CHỈ ĐƯỜNG" CỦA GOOGLE, không cộng vào nhau:
 *   · bam_chi_duong: bấm nút Chỉ đường ngay trên quảng cáo. Có trong ngày, là số trang này dùng.
 *   · chi_duong_ghi_nhan: người đã bấm quảng cáo rồi mở chỉ đường (gồm cả nhóm trên), Google báo trễ vài ngày.
 *
 * Test nạp thẳng bằng Node (crm/test/test-noi-bo-quang-cao.mjs).
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { NgonNgu } from './noi-dung.ts';
import { congNgay, homNayVn } from './gio-vn.ts';
import { nguonDatBan } from './dat-ban.ts';

export const DUONG_QUANG_CAO = '/noi-bo/quang-cao';
/** Trang có số tiền chi quảng cáo: chỉ chủ nhà hàng. */
export const VAI_XEM_QUANG_CAO: readonly string[] = ['chu_so_huu'];
/** Bảng dưới trang: ngày đang xem và sáu ngày trước đó. */
export const SO_NGAY_BANG = 7;
/** Chờ Worker quảng cáo tối đa chừng này rồi nói "chưa đọc được", không để trang treo. */
export const CHO_TOI_DA_MS = 15_000;

export interface NgayGoogle {
  ngay: string; chi: number; hien: number; bam: number; bam_chi_duong: number; bam_goi: number;
  chi_duong_ghi_nhan: number; dat_ban_ghi_nhan: number;
}
export interface NgayFacebook { ngay: string; chi: number; hien: number; bam: number; tin_nhan: number }
/** chua_noi: chưa đặt token; het_quyen: token hay đăng nhập không còn dùng được; loi: mạng, dịch vụ, dạng số lạ. */
export type LyDoKhongDoc = 'chua_noi' | 'het_quyen' | 'loi';
export type KenhDoc<N> =
  | { ok: true; dang_bat: number; ngan_sach_ngay: number | null; theo_ngay: N[]; luc: string }
  | { ok: false; ly_do: LyDoKhongDoc };
export interface SoQuangCao { google: KenhDoc<NgayGoogle>; facebook: KenhDoc<NgayFacebook> }

const CO_SO_GOOGLE = ['chi', 'hien', 'bam', 'bam_chi_duong', 'bam_goi', 'chi_duong_ghi_nhan', 'dat_ban_ghi_nhan'] as const;
const CO_SO_FACEBOOK = ['chi', 'hien', 'bam', 'tin_nhan'] as const;
const LY_DO: readonly string[] = ['chua_noi', 'het_quyen', 'loi'];

/** Trả lời của Worker kia phải đúng dạng từng số; lệch một chỗ là "chưa đọc được", không đoán. */
function kiemKenh<N>(v: unknown, cot: readonly string[]): KenhDoc<N> {
  const o = v as Record<string, unknown> | null;
  if (o?.ok === false) return { ok: false, ly_do: LY_DO.includes(o.ly_do as string) ? o.ly_do as LyDoKhongDoc : 'loi' };
  const laSo = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
  const dung = o?.ok === true && laSo(o.dang_bat) && (o.ngan_sach_ngay === null || laSo(o.ngan_sach_ngay))
    && typeof o.luc === 'string' && Number.isFinite(Date.parse(o.luc)) && Array.isArray(o.theo_ngay)
    && o.theo_ngay.every(d => /^\d{4}-\d{2}-\d{2}$/.test(String(d?.ngay)) && cot.every(c => laSo(d[c])));
  return dung ? o as unknown as KenhDoc<N> : { ok: false, ly_do: 'loi' };
}

/** Đọc số quảng cáo của khoảng ngày. Không bao giờ ném lỗi: thiếu binding, hết giờ, Worker kia hỏng → ok: false. */
export async function docQuangCao(noi: unknown, tu: string, den: string, choMs: number = CHO_TOI_DA_MS): Promise<SoQuangCao> {
  let hen: ReturnType<typeof setTimeout> | undefined;
  try {
    if (!noi) throw new Error('missing binding SO_QUANG_CAO');
    const kq = await Promise.race([
      (noi as { xem(k: { tu: string; den: string }): Promise<unknown> }).xem({ tu, den }),
      new Promise<never>((_, hong) => { hen = setTimeout(() => hong(new Error('timeout')), choMs); }),
    ]) as { tu?: unknown; den?: unknown; google?: unknown; facebook?: unknown } | null;
    if (kq?.tu !== tu || kq?.den !== den) throw new Error('unexpected range');
    return { google: kiemKenh<NgayGoogle>(kq.google, CO_SO_GOOGLE), facebook: kiemKenh<NgayFacebook>(kq.facebook, CO_SO_FACEBOOK) };
  } catch (e) {
    console.error('[quang-cao]', e instanceof Error ? e.message : e);
    return { google: { ok: false, ly_do: 'loi' }, facebook: { ok: false, ly_do: 'loi' } };
  } finally { clearTimeout(hen); }
}

const KHONG_GOOGLE = { chi: 0, hien: 0, bam: 0, bam_chi_duong: 0, bam_goi: 0, chi_duong_ghi_nhan: 0, dat_ban_ghi_nhan: 0 };
const KHONG_FACEBOOK = { chi: 0, hien: 0, bam: 0, tin_nhan: 0 };

/** Số một ngày của Google; null khi không đọc được Google. */
export const ngayGoogle = (k: KenhDoc<NgayGoogle>, ngay: string): NgayGoogle | null =>
  k.ok ? k.theo_ngay.find(d => d.ngay === ngay) ?? { ngay, ...KHONG_GOOGLE } : null;
export const ngayFacebook = (k: KenhDoc<NgayFacebook>, ngay: string): NgayFacebook | null =>
  k.ok ? k.theo_ngay.find(d => d.ngay === ngay) ?? { ngay, ...KHONG_FACEBOOK } : null;

/** Cộng các mạng ĐỌC ĐƯỢC của một ngày; null khi không đọc được mạng nào. chi_duong: null khi không đọc được Google. */
export interface TongNgay { ngay: string; chi: number; bam: number; chi_duong: number | null }
export function tongNgayQuangCao(so: SoQuangCao, ngay: string): TongNgay | null {
  const g = ngayGoogle(so.google, ngay), f = ngayFacebook(so.facebook, ngay);
  if (!g && !f) return null;
  return { ngay, chi: (g?.chi ?? 0) + (f?.chi ?? 0), bam: (g?.bam ?? 0) + (f?.bam ?? 0), chi_duong: g ? g.bam_chi_duong : null };
}

/** Tiền cho mỗi lượt (bấm, chỉ đường), làm tròn đồng; chưa có lượt nào thì null, không chia cho 0. */
export const moiLuot = (chi: number, luot: number | null): number | null => (luot ? Math.round(chi / luot) : null);

/** Các ngày của bảng, ngày đang xem trước. */
export const cacNgayBang = (ngay: string): string[] => Array.from({ length: SO_NGAY_BANG }, (_, i) => congNgay(ngay, -i));

/** Đường dẫn của một ngày; hôm nay là đường dẫn gọn, để lưu lại thì mở lúc nào cũng ra hôm nay. */
export const linkNgayQc = (ngay: string, homNay: string = homNayVn()): string =>
  ngay === homNay ? DUONG_QUANG_CAO : `${DUONG_QUANG_CAO}?ngay=${ngay}`;

/** "361.897 đ" (tiếng Việt), "361,897 ₫" (Anh, Hàn), như dinhDangTien của kho. */
const DAU_TIEN: Record<NgonNgu, string> = { vi: 'đ', en: '₫', ko: '₫' };
export const chuTien = (n: number, nn: NgonNgu): string => `${chuSo(n, nn)} ${DAU_TIEN[nn]}`;
export const chuSo = (n: number, nn: NgonNgu): string => Math.round(n).toLocaleString(nn === 'vi' ? 'vi-VN' : 'en-US');

// ---------------------------------------------------------------------------
// Khách tự đặt bàn
// ---------------------------------------------------------------------------

/** nguon: tên đã hiện ở hộp thư đặt bàn ("Google Maps", "Facebook"…); null = không rõ nguồn. Nhiều trước, không rõ cuối. */
export interface DatBanNgay { so: number; nguon: { ten: string | null; so: number }[] }
type DongDatBan = { created_at: string; trang_thai: string; nguoi_tao: string | null; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null };
const TOI_DA_DONG = 1000;

/**
 * Yêu cầu đặt bàn KHÁCH TỰ GỬI (web, Messenger), xếp theo ngày GỬI giờ Việt Nam, vì đó là ngày quảng cáo có tác dụng,
 * không phải ngày hẹn. Bỏ bàn nhân viên nhập và bàn đã hủy. Lỗi thì ném: trang nói "chưa đọc được".
 */
export async function docDatBan(client: SupabaseClient, tu: string, den: string): Promise<Map<string, DatBanNgay>> {
  const { data, error } = await client.from('dat_ban')
    .select('created_at, trang_thai, nguoi_tao, utm_source, utm_medium, utm_campaign')
    .gte('created_at', `${tu}T00:00:00+07:00`).lt('created_at', `${congNgay(den, 1)}T00:00:00+07:00`)
    .limit(TOI_DA_DONG);
  if (error) throw error;
  const dong = data as DongDatBan[] | null;
  if (!Array.isArray(dong) || dong.length >= TOI_DA_DONG) throw new Error('dat_ban: unexpected result');
  const ra = new Map<string, DatBanNgay>();
  for (const d of dong) {
    if (d.nguoi_tao || d.trang_thai === 'da_huy') continue;
    const ngay = homNayVn(Date.parse(d.created_at));
    const n = ra.get(ngay) ?? { so: 0, nguon: [] };
    const ten = nguonDatBan(d)?.ten ?? null;
    const muc = n.nguon.find(x => x.ten === ten);
    if (muc) muc.so++; else n.nguon.push({ ten, so: 1 });
    n.so++;
    ra.set(ngay, n);
  }
  for (const n of ra.values()) n.nguon.sort((a, b) => (a.ten === null ? 1 : 0) - (b.ten === null ? 1 : 0) || b.so - a.so);
  return ra;
}
