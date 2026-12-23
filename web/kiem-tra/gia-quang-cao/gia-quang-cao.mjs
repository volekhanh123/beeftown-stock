/**
 * WORKER QUẢNG CÁO GIẢ cho thu-day-du.mjs (nhóm 16, trang /noi-bo/quang-cao). Trả đúng dạng Worker thật trả qua entrypoint
 * SoQuangCao, số THỬ, không phải số của quán. Ngày cuối của khoảng hỏi (den) chọn trạng thái:
 *   2026-12-10  Google và Facebook đều đọc được
 *   2026-12-11  Facebook chưa nối
 *   2026-12-12  cả lời gọi hỏng (ném lỗi)
 *   ngày khác   Google không có dòng nào, chiến dịch đang bật; Facebook chưa nối
 */
import { WorkerEntrypoint } from 'cloudflare:workers';

const LUC = '2026-12-11T05:05:00.000Z';   // 12:05 giờ Việt Nam
const google = [
  { ngay: '2026-12-09', chi: 123400, hien: 2100, bam: 41, bam_chi_duong: 6, bam_goi: 0, chi_duong_ghi_nhan: 11, dat_ban_ghi_nhan: 0 },
  { ngay: '2026-12-10', chi: 1234500, hien: 43210, bam: 1500, bam_chi_duong: 30, bam_goi: 2, chi_duong_ghi_nhan: 0, dat_ban_ghi_nhan: 1 },
];
const facebook = [{ ngay: '2026-12-10', chi: 250000, hien: 9876, bam: 100, tin_nhan: 7 }];

export class SoQuangCao extends WorkerEntrypoint {
  async xem({ tu, den }) {
    if (den === '2026-12-12') throw new Error('fake ads Worker: broken on purpose');
    const trong = ds => ds.filter(d => d.ngay >= tu && d.ngay <= den);
    return {
      tu, den,
      google: { ok: true, dang_bat: 1, ngan_sach_ngay: 300000, theo_ngay: trong(google), luc: LUC },
      facebook: den === '2026-12-10'
        ? { ok: true, dang_bat: 0, ngan_sach_ngay: null, theo_ngay: trong(facebook), luc: LUC }
        : { ok: false, ly_do: 'chua_noi' },
    };
  }
}
export default { fetch: () => new Response('fake ads Worker') };
