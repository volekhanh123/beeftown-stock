/**
 * SÁU MÓN CỦA TRANG CHỦ (khối «Cả bữa, cho cả bàn», BuaAnCungNhau.astro)
 * =====================================================================
 * MỘT danh sách ứng viên, theo thứ tự ưu tiên. Trang lấy sáu món ĐẦU TIÊN đủ điều kiện, từ chính thực đơn đã công
 * bố (docThucDon, cùng dữ liệu trang Thực đơn) và chính sổ ảnh món (ANH_CUA_MON). Muốn đổi món nào hiện trên trang
 * chủ: chỉ sửa danh sách dưới đây (thêm, bớt, đổi thứ tự mã món) — không sửa chỗ nào khác.
 *
 * Một món ĐỦ ĐIỀU KIỆN khi (chonMonTrangChu):
 *   · đã công bố, nằm ở phần Món ăn của thực đơn, CÓ GIÁ đã duyệt (gia !== null);
 *   · có ảnh trong ANH_CUA_MON và ảnh đó đã dựng cỡ 1x1 (anh-tao-san.ts);
 *   · không phải đồ uống có cồn (co_con);
 *   · không phải món sống: luật của repo (THIET-KE.md, "Dòng món") là món sống luôn có nhãn Món sống VÀ câu cảnh báo
 *     của chính món đó; một ô nhỏ chỉ có ảnh, tên, giá không chứa nổi câu cảnh báo, nên trang chủ không đưa món sống
 *     (F03 Tartare bò hoa tuyết, F19 Cơm trộn bò sống cay không có trong danh sách, và hàm vẫn chặn lần nữa);
 *   · ảnh của món không nằm trong ANH_KHONG_KHOP_MON (ảnh không còn khớp món; từ 12/12/2026 không ảnh nào, THIET-KE.md mục 7);
 *   · nhóm của món chưa có đủ hai món được chọn (không quá hai món một nhóm).
 * Số ô: sáu khi đủ sáu món; bốn khi chỉ bốn hay năm món đủ điều kiện (không ô lẻ trên lưới hai cột); dưới bốn món,
 * thực đơn rỗng hay đọc lỗi thì không ô nào (khối vẫn còn nhãn, tiêu đề, câu dẫn và nút Xem thực đơn).
 *
 * Thứ tự (Khánh 07/12/2026: "Có thể ưu tiên ảnh thật nếu có angle tốt"): hai món có ảnh quán chụp đứng đầu
 * (minhHoa false: F04, F09), rồi các món khác, xen kiểu Hàn và kiểu Âu; danh sách dài hơn sáu để một món rút khỏi
 * thực đơn thì món kế tiếp thế chỗ, không cần sửa code. Từ 12/12/2026 (ảnh quán chụp 11/12 trong thư viện ảnh của quán)
 * mọi ứng viên trừ F26 có ảnh quán chụp, nên sáu ô đầu đều là ảnh thật và dòng «Ảnh món là ảnh minh họa.» tự mất.
 */
import { ANH_CUA_MON, DANH_MUC_ANH, coAnh, type IdAnh } from './anh.ts';
import type { Mon, ThucDon } from './thuc-don.ts';

export const MON_UNG_VIEN_TRANG_CHU: readonly string[] = Object.freeze([
  'F04', // Cơm trứng cá phô mai — ảnh quán chụp (nhóm Cơm)
  'F09', // Mì Ý bò bằm sốt cà chua — ảnh quán chụp (nhóm Mì Ý)
  'F10', // Miến xào chảo nóng (Miến & Mì)
  'F12', // Canh kimchi (Canh Hàn Quốc)
  'F05', // Cơm trộn Hàn Quốc (Cơm)
  'F24', // Salad bò (Tartare & Salad)
  // Dự phòng, theo thứ tự: thế chỗ khi một món phía trên rút khỏi thực đơn hay mất giá, mất ảnh.
  'F25', // Mì Ý sốt kem bò Bulgogi (Mì Ý)
  'F13', // Canh tương đậu (Canh Hàn Quốc)
  'F11', // Mì lạnh cay đặc trưng (Miến & Mì)
  'F01', // Caesar Salad (Tartare & Salad)
  'F06', // Cơm chiên kimchi bò (Cơm)
  'F26', // Mì Ý tôm sốt kem cà chua (Mì Ý) — ảnh trong menu, chưa có ảnh quán chụp
]);

/**
 * Ảnh món không còn khớp hẳn món (trang Thực đơn vẫn dùng, trang chủ thì không). Từ lần đổi tên món 30/11/2026 có bốn ảnh
 * menu như thế; ngày 12/12/2026 cả bốn rời danh sách: Khoai tây chiên kimchi bò và Canh đậu phụ mala có ảnh quán chụp
 * đúng món (11/12/2026), Bánh gạo phô mai có khung hình cắt từ video quán quay món, Kem có ảnh ChatGPT vẽ đúng mô tả món
 * (Khánh: "ChatGPT vẽ món thiếu"). Danh sách để trống nhưng giữ lại: món đổi tên mà ảnh chưa kịp đổi thì thêm id vào đây.
 */
export const ANH_KHONG_KHOP_MON: ReadonlySet<IdAnh> = new Set<IdAnh>([]);

const TOI_DA_MOT_NHOM = 2;

export interface MonTrangChu {
  mon: Mon;
  /** Mã nhóm của món (neo nhóm trên trang Thực đơn: idNhomThucDon). */
  nhomMa: string;
  idAnh: IdAnh;
}

/** Các ô món của trang chủ, theo đúng luật đầu file: 6, 4 hoặc 0 ô. Hàm thuần. */
export function chonMonTrangChu(td: ThucDon, ungVien: readonly string[] = MON_UNG_VIEN_TRANG_CHU): MonTrangChu[] {
  const theoMa = new Map<string, { mon: Mon; nhomMa: string }>();
  for (const n of td.monAn) for (const mon of n.mon) if (!theoMa.has(mon.ma)) theoMa.set(mon.ma, { mon, nhomMa: n.ma });

  const chon: MonTrangChu[] = [];
  const demNhom = new Map<string, number>();
  for (const ma of ungVien) {
    if (chon.length === 6) break;
    const o = theoMa.get(ma);
    if (!o) continue;
    const { mon, nhomMa } = o;
    const idAnh = ANH_CUA_MON[ma];
    if (mon.gia === null || mon.coCon || mon.laMonSong) continue;
    if (!idAnh || ANH_KHONG_KHOP_MON.has(idAnh) || !coAnh(idAnh, '1x1')) continue;
    if ((demNhom.get(nhomMa) ?? 0) >= TOI_DA_MOT_NHOM) continue;
    demNhom.set(nhomMa, (demNhom.get(nhomMa) ?? 0) + 1);
    chon.push({ mon, nhomMa, idAnh });
  }
  return chon.length >= 6 ? chon : chon.length >= 4 ? chon.slice(0, 4) : [];
}

/**
 * Dòng chung «Ảnh món là ảnh minh họa.» (GHI_ANH_MON_MINH_HOA, lib/anh.ts — cùng hằng của trang Thực đơn) dưới các
 * ô món: chỉ khi ít nhất một ô đang hiện ảnh minh họa (DANH_MUC_ANH[id].minhHoa). Không ô nào, hay chỉ ảnh quán chụp
 * → không dòng nào. Hàm thuần: trang chỉ gọi hàm này.
 */
export function coGhiAnhMinhHoaTrangChu(cacO: readonly { idAnh: IdAnh }[]): boolean {
  return cacO.some(o => DANH_MUC_ANH[o.idAnh].minhHoa);
}
