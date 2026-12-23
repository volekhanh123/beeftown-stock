/**
 * THỊT BÁN MỖI NGÀY — /noi-bo/thit-ban (migration 0137, Khánh 23/12/2026)
 * ========================================================================
 *
 * Team mở điện thoại là biết một ngày mỗi loại thịt bán bao nhiêu miếng, từng miếng bao nhiêu gram. Số từ hóa đơn iPOS
 * đã vào kho, qua hàm kho_thit_ban_ngay — không tiền, không mã hóa đơn, nên bảy vai người đều xem được (vai không xem
 * giá vẫn không đọc được bảng dòng bán). Cách đếm ghi ở đầu migration 0137.
 *
 * Đọc không được (mất mạng, chưa chạy 0137, không có quyền) thì trang nói "chưa đọc được", KHÔNG BAO GIỜ in số 0: số 0
 * ở đây nghĩa là "hôm đó không bán miếng nào".
 *
 * BA THỨ TIẾNG (Khánh 23/12/2026): tên loại thịt và ngày viết theo tiếng người xem chọn — tenLoai(), chuNgay(). Tên lấy
 * từ bảng nhà, không dịch máy: kho ghi "Dẻ sườn bò (Finger Ribs)", tên Hàn ở PHAN_BO (lib/phan-bo.ts).
 *
 * File thuần (chỉ `import type`, gio-vn.ts và phan-bo.ts), để test nạp thẳng bằng Node.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { NgonNgu } from './noi-dung.ts';
import { congNgay, homNayVn, laNgayCoThat } from './gio-vn.ts';
import { PHAN_BO } from './phan-bo.ts';

export const DUONG_THIT_BAN = '/noi-bo/thit-ban';

/** Một mức cân: gam = null khi hóa đơn không có số kg (bán theo gói, kho chưa trừ được). */
export interface MucGam { gam: number | null; so_mieng: number }
export interface LoaiThitBan { ten: string; so_mieng: number; tong_kg: number; gam: MucGam[] }
/** Kết quả kho_thit_ban_ngay. */
export interface ThitBanNgay {
  ngay: string;
  so_hoa_don: number;
  /** Giờ tính tiền của hóa đơn cuối trong ngày; null = ngày đó chưa có hóa đơn nào. */
  hoa_don_cuoi: string | null;
  mon: LoaiThitBan[];
}

/** Ngày người xem chọn (?ngay=YYYY-MM-DD). Trống, sai dạng, không có thật (31/02) hay ở tương lai → hôm nay. */
export function docNgayXem(v: string | null | undefined, homNay: string = homNayVn()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v ?? '');
  if (!m || !laNgayCoThat(Number(m[1]), Number(m[2]), Number(m[3]))) return homNay;
  return m[0] > homNay ? homNay : m[0];
}

/** Hai nút hai bên: ngày trước, ngày sau (null khi đang ở hôm nay). */
export function ngayHaiBen(ngay: string, homNay: string = homNayVn()): { truoc: string; sau: string | null } {
  return { truoc: congNgay(ngay, -1), sau: ngay < homNay ? congNgay(ngay, 1) : null };
}

/** Đường dẫn của một ngày; hôm nay là đường dẫn gọn, để lưu lại thì mở lúc nào cũng ra ngày đang bán. */
export function linkNgay(ngay: string, homNay: string = homNayVn()): string {
  return ngay === homNay ? DUONG_THIT_BAN : `${DUONG_THIT_BAN}?ngay=${ngay}`;
}

/** 0 (Chủ nhật) … 6 (thứ Bảy) của một ngày YYYY-MM-DD. */
export function thuTrongTuan(ngay: string): number {
  return new Date(`${ngay}T00:00:00Z`).getUTCDay();
}

const THANG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * Một ngày YYYY-MM-DD viết theo tiếng người xem: ngan (hai nút hai bên) và dai (ngày đang xem).
 * vi "22/12", "22/12/2026" · en "22 Dec", "22 December 2026" · ko "12월 22일", "2026년 12월 22일".
 */
export function chuNgay(ngay: string, nn: NgonNgu): { ngan: string; dai: string } {
  const [nam, thang, d] = ngay.split('-');
  const [t, n] = [Number(thang), Number(d)];
  if (nn === 'en') return { ngan: `${n} ${THANG_EN[t - 1].slice(0, 3)}`, dai: `${n} ${THANG_EN[t - 1]} ${nam}` };
  if (nn === 'ko') return { ngan: `${t}월 ${n}일`, dai: `${nam}년 ${t}월 ${n}일` };
  return { ngan: `${d}/${thang}`, dai: `${d}/${thang}/${nam}` };
}

const chuanHoa = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Tên loại thịt theo tiếng người xem. Kho đặt tên "tên Việt (tên Anh)", đúng nhãn khay và hóa đơn:
 *   · vi: nguyên tên kho;
 *   · en: phần trong ngoặc ("Finger Ribs") — chữ in trên nhãn;
 *   · ko: tên Hàn của phần đó ở trang Các phần thịt bò, kèm tên trên nhãn ("갈비살 (Finger Ribs)").
 * Tên không có trong ngoặc hay không có trong bảng thì giữ nguyên tên kho — không đoán.
 */
export function tenLoai(ten: string, nn: NgonNgu): string {
  if (nn === 'vi') return ten;
  const m = /^(.+?)\s*\(([^()]+)\)\s*$/.exec(ten);
  const phan = PHAN_BO.find(p => chuanHoa(p.ten.vi) === chuanHoa(m ? m[1] : ten));
  if (nn === 'en') return m ? m[2] : phan?.ten.en ?? ten;
  return phan ? `${phan.ten.ko} (${m ? m[2] : phan.ten.en})` : ten;
}

/** Cộng cả ngày. Kg cộng theo gram nguyên — 0,1 + 0,2 không ra 0,30000000000000004. */
export function tongNgay(mon: readonly LoaiThitBan[]): { soMieng: number; kg: number } {
  return {
    soMieng: mon.reduce((c, m) => c + m.so_mieng, 0),
    kg: mon.reduce((c, m) => c + Math.round(m.tong_kg * 1000), 0) / 1000,
  };
}

/** Chi nhánh của người xem; chủ (không gắn chi nhánh) thì chi nhánh đầu tiên. null = chưa có chi nhánh nào. */
async function chiNhanhXem(client: SupabaseClient, cuaToi: string | null): Promise<string | null> {
  if (cuaToi) return cuaToi;
  const { data, error } = await client.from('chi_nhanh').select('id, ma').order('ma').limit(1);
  if (error) throw error;
  return (data?.[0] as { id: string } | undefined)?.id ?? null;
}

/** Đọc một ngày. Lỗi nào cũng ném ra — trang bắt và nói "chưa đọc được", không in số 0. */
export async function docThitBan(client: SupabaseClient, chiNhanhId: string | null, ngay: string): Promise<ThitBanNgay> {
  const cn = await chiNhanhXem(client, chiNhanhId);
  const { data, error } = await client.rpc('kho_thit_ban_ngay', { p_chi_nhanh_id: cn, p_ngay: ngay });
  if (error) throw error;
  const d = data as ThitBanNgay | null;
  if (!d || !Array.isArray(d.mon) || d.ngay !== ngay) throw new Error('kho_thit_ban_ngay: unexpected result');
  return d;
}
