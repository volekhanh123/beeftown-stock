/**
 * BÀI 3 — THỊT BÒ NÓNG CÓ NGON HƠN THỊT BÒ MÁT KHÔNG? (/kien-thuc/thit-bo-nong-hay-thit-bo-mat)
 * =============================================================================================
 * Khánh mở ngày 21/12/2026, cùng đợt với bài 2 (lib/bai-kien-thuc/u-uot-thit-bo-la-gi.ts): Claude viết nháp và gắn mã
 * nguồn; cầu nối GPT trên máy KiG1416 viết lại giọng văn bằng GPT-6-Astra; Claude biên tập lại cho khớp nguồn. Bản GPT gốc:
 * .nhap-bai-kien-thuc/bai-3-thit-nong-gpt.md của nhánh claude/nhap-bai-kien-thuc-2-3. Khánh duyệt chữ ngày 21/12/2026.
 *
 * Nguồn mới (mã tạm, đối lại với bản research của chuỗi bài khi có): Q20 FAO 1992 (co cứng sau khi mổ, co rút lạnh, thời
 * gian hết co cứng theo nhiệt độ), Q21 USDA FSIS 2016 (vùng nhiệt độ nguy hiểm, °C đổi từ °F của nguồn), K21 Joo 2023.
 * Nguồn đã có ở bài 1: V2, V3, Q1, Q13, B1. Ảnh chính: hình số liệu thang nhiệt độ của bài 1 (kt-thit-bo-mat-nhiet-do), dùng
 * lại nguyên alt, chú thích và bảng số (không thêm byte ảnh nào). Bảng thời gian hết co cứng có thể dựng thành hình số liệu
 * sau, khi có chỗ trong ngân sách ảnh (THIET-KE.md, "Ngân sách ảnh").
 *
 * ngayDang, ngaySua là ngày giữ chỗ: đổi thành ngày thật lúc Khánh cho gộp.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-nong-hay-thit-bo-mat',
  tieuDe: 'Thịt bò nóng có ngon hơn thịt bò mát không?',
  moTa: 'Thịt bò mới mổ có ngon hơn thịt bò mát? Vì sao thịt co cứng sau khi mổ, cần bao lâu để mềm lại và giữ thịt an toàn khi mang về nhà.',
  sapo: 'Chưa chắc. Sau khi mổ, thớ thịt bò co cứng dần và cứng hẳn sau 12 đến 24 giờ; nếu nấu lúc thịt đang co cứng, bạn sẽ thấy thịt rất dai [Q20]. Thịt mềm lại khi enzyme trong thịt có thêm thời gian làm việc trong điều kiện lạnh, và đó cũng là quãng thời gian thịt bò mát được giữ lạnh và ủ [Q20][K21].',
  ngayDang: '2026-12-21',
  ngaySua: '2026-12-21',
  duyet: { ngay: '2026-12-21', loi: 'Duyệt, bỏ câu vị chua' },
  anhChinh: {
    loai: 'so-lieu',
    anh: 'kt-thit-bo-mat-nhiet-do',
    khung: '4x5',
    alt: 'Hình so sánh thịt nóng, thịt mát và thịt đông lạnh theo nhiệt độ.',
    chuThich: 'Ba nhóm thịt bò theo nhiệt độ [V2] [V3]',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-15' },
    bangSo: {
      ten: 'So sánh thịt nóng, thịt mát và thịt đông lạnh',
      cot: ['Tên nhóm', 'Nhiệt độ', 'Điểm chính'],
      hang: [
        ['Thịt nóng', 'Nhiệt độ thường', 'Mổ xong, bán trong ngày, không làm lạnh'],
        ['Thịt mát', '0°C đến 4°C khi vận chuyển', 'Làm lạnh sau giết mổ, giữ lạnh'],
        ['Thịt đông lạnh', 'Tâm thịt không cao hơn âm 12°C', 'Cấp đông khoảng âm 12°C đến âm 18°C'],
      ],
      nguon: ['V2', 'V3'],
    },
  },
  noiDung: [
    { loai: 'muc', id: 'thit-bo-nong-la-gi', chu: 'Thịt bò nóng là gì?' },
    {
      loai: 'doan',
      chu: 'Thịt nóng là cách gọi quen ở chợ: thịt mổ xong được bán trong ngày, để ở nhiệt độ thường và không làm lạnh. Nhiều người nghĩ thịt càng mới mổ thì càng ngon.',
    },
    {
      loai: 'doan',
      chu: 'Thịt mát được làm lạnh trong tối đa 48 giờ sau khi mổ, đến khi tâm thịt xuống dưới 7°C, rồi giữ từ 0°C đến 4°C khi vận chuyển [V2]. Bạn có thể xem phần so sánh ba loại thịt nóng, thịt mát và thịt đông lạnh trong bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi).',
    },
    { loai: 'muc', id: 'sau-khi-mo', chu: 'Sau khi mổ, thịt bò thay đổi thế nào?' },
    {
      loai: 'doan',
      chu: 'Sau khi mổ, độ pH của thịt giảm dần, từ khoảng 6,8 đến 7,3 xuống khoảng 5,4 đến 5,8 khi thớ cơ co cứng [Q20]. Ở bò, quá trình co cứng hoàn tất sau 12 đến 24 giờ [Q20].',
    },
    {
      loai: 'doan',
      chu: 'Nếu nấu vào lúc đang co cứng, thịt rất dai, cần nấu lâu hơn và mất bớt chất dinh dưỡng [Q20]. Sau đó, enzyme trong thịt cắt dần các sợi protein của thớ cơ, giúp thịt mềm trở lại [Q20][K21]. Thịt mềm nhanh nhất trong khoảng ngày 3 đến ngày 7 sau khi mổ [K21].',
    },
    {
      loai: 'doan',
      chu: 'Thịt hết co cứng nhanh hay chậm còn tùy nhiệt độ: khoảng 10 đến 13 ngày ở 0°C, 4 đến 5 ngày ở 10°C, 30 đến 40 giờ ở 20°C và 10 đến 11 giờ ở 30°C [Q20]. Thịt để ấm sẽ nhanh mềm hơn, nhưng vi khuẩn cũng sinh sôi nhanh ở những nhiệt độ đó [Q21].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Thời gian thịt bò hết co cứng theo nhiệt độ',
        cot: ['Nhiệt độ giữ thịt', 'Thời gian để thịt hết co cứng'],
        hang: [
          ['0°C', '10 đến 13 ngày'],
          ['10°C', '4 đến 5 ngày'],
          ['20°C', '30 đến 40 giờ'],
          ['30°C', '10 đến 11 giờ'],
        ],
        nguon: ['Q20'],
      },
    },
    { loai: 'muc', id: 'lam-lanh-qua-som', chu: 'Vì sao không làm lạnh thịt thật nhanh ngay khi mổ?' },
    {
      loai: 'doan',
      chu: 'Làm lạnh quá sớm cũng có thể khiến thịt dai. Nếu thịt bò xuống dưới 10°C trước khi kịp co cứng, thớ cơ sẽ co rút rất mạnh, gọi là co rút lạnh, và thịt nấu lên rất dai [Q20].',
    },
    {
      loai: 'doan',
      chu: 'Vì vậy, quá trình làm lạnh thịt mát cần được tính toán. Tiêu chuẩn Việt Nam cho tối đa 48 giờ để đưa tâm thịt xuống dưới 7°C [V2].',
    },
    { loai: 'muc', id: 'nhiet-do-thuong', chu: 'Thịt để ở nhiệt độ thường có sao không?' },
    {
      loai: 'doan',
      chu: 'Cơ quan an toàn thực phẩm Mỹ gọi khoảng 40°F đến 140°F, tức khoảng 4°C đến 60°C, là vùng nguy hiểm [Q21]. Trong khoảng nhiệt độ này, vi khuẩn có thể tăng gấp đôi chỉ sau 20 phút [Q21].',
    },
    {
      loai: 'doan',
      chu: 'Họ khuyên không để thực phẩm dễ hỏng ở khoảng nhiệt độ đó quá 2 giờ, và không quá 1 giờ nếu trời nóng trên 90°F, tức khoảng 32°C [Q21]. Vì vậy, dù mua thịt nóng hay thịt mát, bạn nên cho thịt vào ngăn mát sớm khi mang về nhà [Q21].',
    },
    { loai: 'muc', id: 'nong-hay-mat', chu: 'Vậy thịt nóng hay thịt mát ngon hơn?' },
    {
      loai: 'doan',
      chu: 'Thịt nóng vừa mổ chưa có thời gian để enzyme làm mềm, và nếu nấu đúng lúc thịt đang co cứng thì thịt sẽ dai [Q20]. Thịt mát đã qua quãng co cứng trong điều kiện lạnh và sẽ mềm dần khi được ủ thêm [K21][Q13]. Với món nướng tại bàn chỉ chín trong vài phút, độ mềm sẵn có của thịt càng đáng để bạn để ý.',
    },
    {
      loai: 'doan',
      chu: 'Beeftown dùng thịt mát, không qua cấp đông, và từng phần thịt được ủ ướt trước khi lên quầy [B1]. Bạn có thể tìm hiểu cách ủ trong bài [Ủ ướt thịt bò là gì?](/kien-thuc/u-uot-thit-bo-la-gi).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Mua thịt bò nóng về nấu ngay được không?',
          dap: 'Được. Nhưng nếu thịt đang co cứng, thịt sẽ dai và cần nấu lâu hơn [Q20]. Với món chín nhanh như nướng hoặc áp chảo, thịt đã qua co cứng và được giữ lạnh thêm vài ngày thường mềm hơn [Q20][K21].',
        },
        {
          hoi: 'Mua thịt về nên cất thế nào?',
          dap: 'Bạn nên cho thịt vào ngăn mát trong vòng 2 giờ, hoặc trong vòng 1 giờ nếu trời nóng trên khoảng 32°C [Q21]. Với khay thịt mua ở Beeftown, bạn làm theo nhiệt độ và hạn dùng ghi trên tem [B1].',
        },
        {
          hoi: 'Thịt bò mát có phải thịt cũ hơn thịt nóng không?',
          dap: 'Không. Theo định nghĩa quốc tế, thịt mát vẫn là thịt tươi nếu ngoài làm lạnh và bao gói, thịt chưa qua cách bảo quản nào khác [Q1]. Thời gian giữ lạnh cũng là lúc thịt qua co cứng và mềm dần [Q20][K21].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'V2',
      tieuDe: 'TCVN 12429-2:2020 Thịt mát. Phần 2: Thịt trâu, bò',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
    },
    { ma: 'V3', tieuDe: 'TCVN 7047:2020 Thịt đông lạnh', noiPhatHanh: 'Bộ Khoa học và Công nghệ', nam: 2020 },
    {
      ma: 'Q1',
      tieuDe: 'Code of Hygienic Practice for Meat (CXC 58-2005)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Ủy ban Tiêu chuẩn thực phẩm quốc tế của FAO và WHO',
      nam: 2005,
    },
    {
      ma: 'Q13',
      tieuDe: 'How ageing affects beef eating quality (MSA12)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia',
      nam: 2018,
    },
    {
      ma: 'Q20',
      tieuDe: 'Meat and meat products in human nutrition in developing countries (FAO Food and Nutrition Paper 53), chương Meat quality',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Arnold Bender, Tổ chức Lương thực và Nông nghiệp Liên Hợp Quốc (FAO)',
      nam: 1992,
      lienKet: 'https://www.fao.org/4/t0562e/T0562E02.htm',
    },
    {
      ma: 'Q21',
      tieuDe: 'USDA Urges Consumers to Keep Clear of the Danger Zone This Summer',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm, Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2016,
      lienKet: 'https://www.fsis.usda.gov/news-events/news-press-releases/usda-urges-consumers-keep-clear-danger-zone-summer',
    },
    {
      ma: 'K21',
      tieuDe: 'Aging mechanism for improving the tenderness and taste characteristics of meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Joo và cộng sự, Journal of Animal Science and Technology, tập 65',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11007300/',
    },
    { ma: 'B1', tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán', noiPhatHanh: 'Beeftown', nam: 2026 },
  ],
};
