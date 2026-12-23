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
 * File thuần (chỉ `import type` và gio-vn.ts), để test nạp thẳng bằng Node.
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import { congNgay, homNayVn, laNgayCoThat } from './gio-vn.ts';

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
