/**
 * CHỖ CÒN CHỜ TRẢ LỜI — thông tin vận hành của các trang chính sách
 * =================================================================
 *
 * Khánh giao 16/11/2026: bổ sung beeftown.vn để nộp hồ sơ thông báo website thương mại điện tử bán hàng
 * (Luật Thương mại điện tử 122/2025/QH15, Nghị định 248/2026/NĐ-CP). Thông tin vận hành chưa ai chốt thì
 * KHÔNG tự điền: mỗi chỗ ở đây giữ nguyên tên của nó, viết trong hai cặp ngoặc nhọn, cho tới khi người
 * được hỏi trả lời. Trang in nguyên chỗ trống ra để người duyệt thấy ngay còn thiếu gì.
 *
 * KHÔNG DEPLOY KHI CÒN CHỖ TRỐNG: `npm run deploy` (và `deploy:khan-cap`) chạy kiem-tra/cho-con-trong.mjs
 * trước khi build — còn một chỗ trống trong web/src là từ chối, in tên chỗ và file.
 *
 * CÁCH ĐIỀN. Mọi trang đọc từ đây, nên mỗi câu trả lời điền đúng MỘT chỗ:
 *   · khóa một chuỗi (EMAIL, GIO_BAO_LOI, NGAY_HOAN, GIO_CHOT_GIAO, NGUOI_DAI_DIEN): viết thẳng giá trị — email, một con
 *     số, một giờ, một họ tên;
 *   · khóa { vi, en, ko }: viết cụm chữ ở cả ba thứ tiếng, dịch đúng ý bản tiếng Việt (John hoặc Sang đọc
 *     bản tiếng Hàn). Cụm được ghép vào câu có sẵn: đọc câu đó ở lib/chinh-sach.ts (tìm tên khóa) trước khi
 *     viết, để câu ghép xong đọc trôi.
 * Viết xong: `cd crm && node test/test-cong-khai-chinh-sach.mjs` (chữ cấm, luật địa điểm, đủ ba thứ tiếng),
 * sửa NGAY_CAP_NHAT ở lib/chinh-sach.ts thành ngày điền xong, rồi `node kiem-tra/cho-con-trong.mjs` phải
 * báo sạch.
 *
 * Hai điều dễ vấp khi trả lời:
 *   · Không ghi số mét / km (kể cả bán kính giao hàng): luật SO_DO_DUONG_DI của web/kiem-tra/mau-dia-diem.mjs
 *     chặn mọi số đo độ dài trên trang công khai. Giao theo khoảng cách thì sửa luật đó trong cùng PR.
 *   · Không ghi tên phường, quận (luật PHUONG_QUAN cùng file): giao theo khu thì gọi tên khu khác cách,
 *     hoặc chờ Khánh có giấy xác nhận phường của 63 Hồ Tùng Mậu.
 */

import type { NgonNgu } from './noi-dung.ts';

type BaThuTieng = Readonly<Record<NgonNgu, string>>;

/* Mỗi chỗ trống viết thẳng thành chữ trong mã, ở cả ba thứ tiếng (không dựng bằng hàm): bước kiểm trước
   deploy đọc mã nguồn, nên chỗ nào chưa điền thì chữ của nó phải nằm ngay trong file. */
export const CHO_TRONG = {
  /** Email ghi lên web và tờ khai. Khánh trả lời 16/11/2026. */
  EMAIL: 'cskh@beeftown.vn',
  /** Giao tới đâu (cụm chữ, ghép sau "Khu vực giao:"). Khánh trả lời 16/11/2026: nội thành TP.HCM. */
  VUNG_GIAO: { vi: 'nội thành TP.HCM', en: 'central Ho Chi Minh City', ko: '호치민시 시내' },
  /** Khung giờ giao trong ngày (ghép sau "Giờ giao:"). Khánh trả lời 16/11/2026: như giờ làm việc. Đơn trả sau
      mấy giờ thì giao hôm sau: chưa trả lời — có thì ghép thêm vào cụm này. */
  GIO_GIAO: { vi: 'trong giờ làm việc của quán', en: 'during our working hours', ko: '매장 영업시간 중' },
  /** Ai giao: nhân viên quán, Ahamove… (ghép sau "Người giao:"). Khánh trả lời 23/11/2026: Ahamove. */
  DON_VI_GIAO: { vi: 'Ahamove', en: 'Ahamove', ko: 'Ahamove' },
  /** Đóng gói giữ lạnh thế nào, tối đa bao lâu trên đường (ghép sau "Giữ lạnh:"). Khánh trả lời 23/11/2026: ghi lưu ý bỏ vào ngăn mát 0–2 độ ngay (không hứa thời gian trên đường). */
  GIU_LANH: {
    vi: 'khi nhận hàng, bạn bỏ thịt vào ngăn mát 0–2 độ C ngay',
    en: 'when your order arrives, put the meat in the fridge at 0–2 °C right away',
    ko: '주문을 받으시면 바로 0~2도 냉장칸에 넣어 주세요',
  },
  /** Gói ghi 150 g: thu đúng giá ghi trên web hay tính lại theo tem cân. Khánh trả lời 16/11/2026: ghi 150 g, bỏ chữ
      "khoảng" (nhãn gói ở trang Mua thịt về cũng bỏ — lib/don-mua-thit.ts) — giá gói là giá ghi trên web. */
  CACH_TINH_GOI: {
    vi: 'bạn trả đúng giá ghi trên web, không tính lại theo cân',
    en: 'you pay the price shown on the website, with no reweighing',
    ko: '웹사이트에 표시된 가격 그대로 결제하시며, 다시 계량해 가격을 바꾸지 않아요',
  },
  /** Giá gói đã gồm VAT chưa (ghép sau "VAT:" ở trang Chính sách giá và trang Mua thịt về). Khánh trả lời 23/11/2026: chưa
      gồm VAT. ĐỀ XUẤT 26/12/2026, chờ Khánh chốt: đã gồm VAT. Luật Giá 2023, khoản 1 Điều 29: giá niêm yết là giá đã gồm
      thuế; và lúc đặt hàng web không cộng thêm đồng VAT nào, nên số tiền khách trả không đổi. Các câu nói giá gói đã gồm
      VAT ở trang Mua thịt về và trang chủ đi theo khóa này. */
  VAT: { vi: 'giá gói đã gồm VAT', en: 'pack prices include VAT', ko: '팩 가격에는 VAT가 포함되어 있어요' },
  /** Khách hẹn lại, giao lần 2 có tính thêm phí không. Khánh trả lời 16/11/2026: không tính phí. */
  GIAO_LAI: { vi: 'không tính thêm phí', en: 'no extra charge', ko: '추가 요금 없음' },
  /** Số giờ khách được báo hàng lỗi, kể từ lúc nhận — chỉ con số. Khánh trả lời 16/11/2026: 1 ngày. */
  GIO_BAO_LOI: '24',
  /** Số ngày làm việc để hoàn tiền về thẻ / ví — chỉ con số. Khánh trả lời 16/11/2026. */
  NGAY_HOAN: '2',
  /** Trả lời khiếu nại trong bao lâu, giải quyết xong trong bao lâu (ghép sau "Beeftown trả lời trong"). Khánh trả lời 23/11/2026: 2 ngày làm việc. */
  GIO_TRA_LOI: { vi: '2 ngày làm việc', en: '2 working days', ko: '영업일 2일' },
  /** Giờ nhận điện thoại, tin nhắn (ghép sau "Giờ nhận điện thoại, tin nhắn:"). Khánh trả lời 16/11/2026: như giờ làm việc. */
  GIO_HO_TRO: { vi: 'trong giờ làm việc của quán', en: 'during our working hours', ko: '매장 영업시간 중' },
  /** Giữ đơn mua thịt bao lâu rồi xóa thông tin khách (ghép sau "Đơn mua thịt được giữ"). Khánh trả lời 23/11/2026: giữ tối
      thiểu 2 năm. ĐỀ XUẤT 26/12/2026, chờ Khánh chốt: 3 năm (Luật Thương mại điện tử 2025, khoản 2 Điều 16: ít nhất 3 năm). */
  THOI_GIAN_GIU_DON: { vi: '3 năm', en: '3 years', ko: '3년' },

  // --- Bổ sung cho hồ sơ thông báo website với Bộ Công Thương (26/12/2026). Bốn khóa dưới là ĐỀ XUẤT, chờ Khánh chốt ------
  /** Đơn trả tiền trước giờ này được giao trong ngày, sau giờ này giao hôm sau (trang Giao hàng, Mua thịt về) — chỉ giờ. */
  GIO_CHOT_GIAO: '20:00',
  /** Khiếu nại về hàng, về tiền đã trừ: xử lý xong trong bao lâu, tính từ lúc Beeftown trả lời (trang Khiếu nại). */
  HAN_XU_LY: { vi: '2 ngày làm việc', en: '2 working days', ko: '영업일 2일' },
  /** Khiếu nại khác: xử lý xong trong bao lâu, tính từ lúc Beeftown trả lời (trang Khiếu nại). */
  HAN_XU_LY_KHAC: { vi: '5 ngày làm việc', en: '5 working days', ko: '영업일 5일' },
  /** Giữ thông tin đặt bàn bao lâu (trang Quyền riêng tư, ghép sau "Thông tin đặt bàn được giữ"). */
  THOI_GIAN_GIU_DAT_BAN: { vi: '24 tháng', en: '24 months', ko: '24개월' },

  // --- Chờ điền: chép từ giấy tờ của công ty và tờ hàng nhập, không tự điền. ----------------------------
  /** Họ tên người đại diện theo pháp luật, đúng như giấy đăng ký doanh nghiệp (trang Điều khoản, mục Bên bán). */
  NGUOI_DAI_DIEN: '{{NGUOI_DAI_DIEN}}',
  /** Giấy đăng ký doanh nghiệp: nơi cấp, ngày cấp lần đầu, lần thay đổi gần nhất (ghép sau "Giấy chứng nhận đăng ký doanh
      nghiệp:"). Chép từ chính tờ giấy. */
  CAP_DKDN: { vi: '{{CAP_DKDN}}', en: '{{CAP_DKDN}}', ko: '{{CAP_DKDN}}' },
  /** Giấy chứng nhận cơ sở đủ điều kiện an toàn thực phẩm: số, ngày cấp, nơi cấp. Chép từ chính tờ giấy. */
  GIAY_ATTP: { vi: '{{GIAY_ATTP}}', en: '{{GIAY_ATTP}}', ko: '{{GIAY_ATTP}}' },
  /** Nước xuất xứ của từng phần thịt bán về, đúng theo tờ hàng nhập (chỉ tên nước, ghép sau "Xuất xứ:" ở hộp chi tiết gói). */
  XUAT_XU_RIBEYE_CAP: { vi: '{{XUAT_XU_RIBEYE_CAP}}', en: '{{XUAT_XU_RIBEYE_CAP}}', ko: '{{XUAT_XU_RIBEYE_CAP}}' },
  XUAT_XU_OUTSIDE_SKIRT: { vi: '{{XUAT_XU_OUTSIDE_SKIRT}}', en: '{{XUAT_XU_OUTSIDE_SKIRT}}', ko: '{{XUAT_XU_OUTSIDE_SKIRT}}' },
  XUAT_XU_TOP_BLADE: { vi: '{{XUAT_XU_TOP_BLADE}}', en: '{{XUAT_XU_TOP_BLADE}}', ko: '{{XUAT_XU_TOP_BLADE}}' },
  XUAT_XU_GALBISAL: { vi: '{{XUAT_XU_GALBISAL}}', en: '{{XUAT_XU_GALBISAL}}', ko: '{{XUAT_XU_GALBISAL}}' },
  XUAT_XU_CHUCK_EYE_ROLL: { vi: '{{XUAT_XU_CHUCK_EYE_ROLL}}', en: '{{XUAT_XU_CHUCK_EYE_ROLL}}', ko: '{{XUAT_XU_CHUCK_EYE_ROLL}}' },
} as const satisfies Record<string, string | BaThuTieng>;

/** Mã sản phẩm (ban_le_san_pham.ma) → nước xuất xứ. Sản phẩm chưa có ở đây thì hộp chi tiết không in dòng Xuất xứ. */
export const XUAT_XU_THEO_MA: Readonly<Record<string, BaThuTieng>> = {
  'ribeye-with-cap': CHO_TRONG.XUAT_XU_RIBEYE_CAP,
  'outside-skirt': CHO_TRONG.XUAT_XU_OUTSIDE_SKIRT,
  'top-blade': CHO_TRONG.XUAT_XU_TOP_BLADE,
  galbisal: CHO_TRONG.XUAT_XU_GALBISAL,
  'chuck-eye-roll': CHO_TRONG.XUAT_XU_CHUCK_EYE_ROLL,
};
