// Kiểu cho chuoi-cam.js. File kia là JavaScript thuần vì máy quét chạy bằng node trần.
export interface MucCam {
  /** Tên máy của mẫu, khi có chỗ khác cần tìm đúng mẫu đó ('so-ngay-u': timChuoiCamBai). */
  ma?: string;
  re: RegExp;
  vi_sao: string;
}

export interface ChoCam {
  tim_thay: string;
  vi_sao: string;
}

export const CAM: ReadonlyArray<MucCam>;

export function timChuoiCam(chu: string): ChoCam[];

/**
 * Chữ cấm trong một khối chữ của bài kiến thức (mã nguồn còn dạng [K5]): như timChuoiCam, trừ số ngày ủ nằm cùng câu với mã
 * của một nguồn trong `maNguon` (xem chuoi-cam.js). Chỉ dùng cho bài kiến thức.
 */
export function timChuoiCamBai(chu: string, maNguon: Iterable<string>): ChoCam[];

/** Khoảng giá mỗi người đã duyệt — ngoại lệ duy nhất của mẫu "Giá tiền" (xem chuoi-cam.js). */
export const KHOANG_GIA_DA_DUYET: RegExp;

/** Đúng cụm "호주산 와규" — ngoại lệ duy nhất của mẫu "Grade và giống bò" (xem chuoi-cam.js). */
export const WAGYU_UC_DA_DUYET: RegExp;
