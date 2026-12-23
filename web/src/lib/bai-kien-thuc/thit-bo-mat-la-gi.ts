/**
 * BÀI 1 — THỊT BÒ MÁT LÀ GÌ? (/kien-thuc/thit-bo-mat-la-gi)
 * ==========================================================
 * Bài đầu của chuỗi kiến thức thịt bò (lib/kien-thuc.ts). Chữ do cầu nối GPT viết, Claude biên tập và gắn mã nguồn, Khánh
 * duyệt ngày 15/12/2026 ("Duyệt rồi, đưa bài lên PR #277 nhé"). Mọi chữ khách đọc ở dưới chép nguyên từ file bài đã duyệt
 * (.beeftown-noidung/bai_web/B1_xem_thu/giao_pr/thit-bo-mat-la-gi.ts, ngoài repo): chỉ đổi lối viết code (khóa không ngoặc
 * kép, chuỗi ngoặc đơn), không sửa chữ nào. Sửa chữ thì đi lại đường cầu nối GPT, Claude biên tập, Khánh duyệt.
 *
 * Nguồn [B1]: câu trả lời bằng văn bản của chuyên gia thịt của quán ngày 15/12/2026 (quy trình nhận, ủ, đóng gói). Nguồn
 * của Beeftown, không link; tên người chưa lên trang (Khánh chưa chốt chuyện đứng tên). Số ngày ủ của quán ("ủ ít nhất hai
 * tuần") đứng cùng câu với [B1]: ngoại lệ chữ cấm của bài kiến thức (timChuoiCamBai, lib/chuoi-cam.js).
 *
 * Ảnh chính: ảnh khay đầu thăn ngoại thật của quán (phan-bo-dau-than-ngoai, khung 4x3, alt chép từ DANH_MUC_ANH). Hai hình
 * số liệu kt-thit-bo-mat-tam-thit và kt-thit-bo-mat-nhiet-do: tranh màu nước ChatGPT vẽ, chữ và số dựng bằng code
 * (minhHoa false, nguồn ở web/cong-cu/anh/danh-sach.json).
 *
 * ngayDang, ngaySua 2026-12-15 là ngày giữ chỗ: đổi thành ngày thật lúc Khánh cho merge.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-mat-la-gi',
  tieuDe: 'Thịt bò mát là gì? Khác thịt đông lạnh ở đâu',
  moTa: 'Thịt bò mát là gì và vì sao ăn mọng nước hơn? Tìm hiểu cách ủ, nhận biết màu thịt trong gói, phân biệt thịt đông lạnh và bảo quản đúng hạn.',
  sapo: 'Thịt bò mát là thịt được làm lạnh trong tối đa 48 giờ sau giết mổ, để điểm giữa chỗ dày nhất của khối thịt xuống dưới 7°C nhưng không thấp hơn âm 1,5°C [V2]. Khi không qua cấp đông, thịt tránh bước rã đông làm thoát dịch; ủ có kiểm soát còn giúp thịt mềm dần và mùi bò rõ hơn [K12][K5][B1].',
  ngayDang: '2026-12-15',
  ngaySua: '2026-12-15',
  duyet: { ngay: '2026-12-15', loi: 'Duyệt rồi, đưa bài lên PR #277 nhé' },
  anhChinh: {
    loai: 'anh',
    anh: 'phan-bo-dau-than-ngoai',
    khung: '4x3',
    alt: 'Một lát đầu thăn ngoại dày trong khay đen của Beeftown, thớ thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-05' },
  },
  noiDung: [
    { loai: 'muc', id: 'ba-loai-thit-bo', chu: 'Thịt nóng, thịt mát và thịt đông lạnh khác nhau ở đâu?' },
    {
      loai: 'doan',
      chu: 'Thịt nóng là cách gọi quen ở chợ cho thịt mổ xong bán trong ngày, để ở nhiệt độ thường, không làm lạnh. Thịt mát thì được làm lạnh trong tối đa 48 giờ sau giết mổ, cho tới khi điểm giữa chỗ dày nhất của khối thịt, gọi là tâm thịt, xuống dưới 7°C nhưng không thấp hơn âm 1,5°C. Khi vận chuyển, thịt được giữ từ 0°C đến 4°C [V2].',
    },
    {
      loai: 'hinh',
      hinh: {
        loai: 'so-lieu',
        anh: 'kt-thit-bo-mat-tam-thit',
        khung: '4x5',
        alt: 'Mặt cắt đầu thăn ngoại có chấm đỏ ở giữa chỗ dày nhất, que đo và mũi tên chỉ lạnh từ ngoài vào, cùng ba mốc làm mát và nhiệt độ vận chuyển.',
        chuThich: 'Tâm thịt và ba mốc làm mát của thịt bò mát [V2]',
        nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-15' },
        bangSo: {
          ten: 'Ba mốc làm mát của thịt bò mát',
          cot: ['Mốc', 'Nghĩa là'],
          hang: [
            ['Dưới 7°C', 'Tâm thịt phải xuống dưới mốc này'],
            ['Không dưới âm 1,5°C', 'Tâm thịt không thấp hơn mốc này'],
            ['Trong 48 giờ', 'Tính từ lúc mổ xong'],
            ['0°C đến 4°C', 'Nhiệt độ giữ thịt khi chở'],
          ],
          nguon: ['V2'],
        },
      },
    },
    {
      loai: 'doan',
      chu: 'Thịt đông lạnh đi qua cấp đông: tiêu chuẩn Việt Nam đặt nhiệt độ tâm thịt không cao hơn âm 12°C, còn cấp đông là hạ nhiệt độ thân thịt khoảng từ âm 12°C đến âm 18°C [V3].',
    },
    {
      loai: 'hinh',
      hinh: {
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
    },
    { loai: 'muc', id: 'vi-sao-ngon-hon', chu: 'Vì sao thịt bò mát ăn mọng và ngon hơn?' },
    {
      loai: 'doan',
      chu: 'Thứ nhiều người nhận ra đầu tiên ở miếng bò nướng là độ mọng, cảm giác phần nước vẫn còn trong thớ thịt khi cắn. Cấp đông tạo tinh thể đá; đông chậm tạo tinh thể lớn hơn, có thể làm tổn thương thớ thịt và giảm khả năng giữ nước, nên khi rã đông dịch trong thịt thoát ra nhiều hơn [K12]. Tổng quan nghiên cứu ghi nhận thịt bò từng đông lạnh kém mọng nước rõ rệt khi nấu chín, còn thịt mát của Beeftown không cần qua bước cấp đông rồi rã đông trước khi lên bếp [K12][B1].',
    },
    {
      loai: 'doan',
      chu: 'Lý do thứ hai là ủ có kiểm soát: thịt có thời gian mềm dần trong điều kiện lạnh. Một nghiên cứu năm 2023 về thăn lưng bò ủ ở 2°C ghi nhận lực cần để cắt miếng thịt giảm từ 40,06 N ở ngày 3 xuống 29,75 N ở ngày 21, rồi còn 28,26 N ở ngày 28, gần như không khác ngày 21 [K5].',
    },
    {
      loai: 'doan',
      chu: 'Với đầu thăn ngoại, phần Beeftown đang bán, điểm chất lượng ăn trong hệ thống chấm thịt bò của Úc là 62 ở ngày ủ thứ 5, 64 ở ngày 14 và 67 ở ngày 35 trên thang 100 [Q13]. Phần lớn cải thiện diễn ra trong 21 ngày đầu [Q13].',
    },
    {
      loai: 'doan',
      chu: 'Thịt đông lạnh vẫn có chỗ đứng khi cần giữ thịt lâu hoặc chở đi xa [K12]. Cấp đông nhìn chung còn có thể làm thịt mềm hơn, nên độ mềm không phải lý do để chê thịt đông lạnh [K12]. Điểm khác đáng để ý là độ mọng nước, vì thịt có thể mất dịch khi rã đông [K12].',
    },
    { loai: 'muc', id: 'u-uot-o-beeftown', chu: 'Beeftown ủ ướt và đóng gói thịt thế nào?' },
    {
      loai: 'doan',
      chu: 'Thịt của quán là thịt mát, không qua cấp đông. Nguồn thịt gồm bò Việt Nam chọn từ các dòng thịt hạng cao của Vinabeef, bò Black Angus của Mỹ và bò Úc. Thịt nhập khẩu đi bằng đường hàng không và được giữ lạnh suốt hành trình [B1].',
    },
    {
      loai: 'doan',
      chu: 'Về tới quán, từng phần thịt được ủ ướt trong điều kiện nhiệt độ và thời gian có kiểm soát, với mức nhiệt từ âm 2°C đến 2°C tùy phần thịt và yêu cầu ủ. Mỗi phần có thời gian ủ riêng; thịt Vinabeef được ủ ít nhất 2 tuần [B1].',
    },
    {
      loai: 'doan',
      chu: 'Sau khi ủ và sơ chế, thịt được chia theo từng phần rồi đóng gói bằng lớp màng ôm sát khay, một dạng hút chân không. Cách gói này hạn chế tiếp xúc với không khí, giúp chống oxy hóa và hạn chế nhiễm bẩn từ bên ngoài. Trong điều kiện bảo quản của quán, thịt đã đóng gói có thể giữ tối đa 14 ngày mà không cần cấp đông, nhưng quán đặt mục tiêu bán hết trong 7 ngày để thịt luôn tươi [B1].',
    },
    { loai: 'muc', id: 'mau-va-mui', chu: 'Vì sao thịt trong gói sẫm màu rồi đỏ dần?' },
    {
      loai: 'doan',
      chu: 'Ở trong gói, thịt có thể sẫm màu hoặc hơi tím vì ít oxy; đó là trạng thái bình thường. Khi mở gói, thịt gặp không khí và dần đỏ tươi hơn. Miếng thịt đã ủ cũng có mùi bò đặc trưng rõ hơn [B1].',
    },
    {
      loai: 'doan',
      chu: 'Màu và mùi không đủ để kết luận thịt có an toàn hay không. Khi chọn khay, hãy xem cách bảo quản, bao bì còn nguyên vẹn hay không và hạn dùng ghi trên tem[B1].',
    },
    { loai: 'muc', id: 'bao-quan', chu: 'Mua thịt bò mát về thì bảo quản thế nào?' },
    {
      loai: 'doan',
      chu: 'Thịt mát cần được giữ lạnh sau khi mang khỏi quán. Với khay mua ở Beeftown, tem ghi hướng dẫn nhiệt độ và hạn dùng; hãy giữ thịt theo hướng dẫn đó và dùng trước hạn in trên tem [B1].',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Để thịt trong ngăn mát tủ lạnh.',
        'Không cho thịt vào ngăn đá.',
        'Làm theo nhiệt độ bảo quản ghi trên tem.',
        'Dùng thịt trước hạn in trên tem.',
      ],
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Thịt bò mát có phải thịt đông lạnh đã rã đông không?',
          dap: 'Không. Thịt mát được làm lạnh sau giết mổ, còn thịt đông lạnh là nhóm có tâm thịt không cao hơn âm 12°C [V2][V3]. Thịt bò mát ở Beeftown không qua cấp đông [B1].',
        },
        {
          hoi: 'Thịt bò mát và thịt bò tươi khác nhau thế nào?',
          dap: 'Thịt bò mát vẫn là thịt tươi theo định nghĩa quốc tế nếu ngoài làm lạnh, thịt chưa được xử lý bảo quản nào khác ngoài bao gói bảo vệ và vẫn giữ đặc tính tự nhiên [Q1]. Từ “tươi” không có nghĩa là “còn nóng”. Thịt bò mát được làm lạnh sau giết mổ và giữ lạnh khi vận chuyển [V2].',
        },
        {
          hoi: 'Thịt bò mát để được bao lâu?',
          dap: 'Hãy xem hạn dùng và nhiệt độ bảo quản trên tem, giữ thịt trong ngăn mát và dùng trước hạn đó. Ở Beeftown, quán đặt mục tiêu bán hết thịt trong 7 ngày để thịt luôn tươi [B1].',
        },
        {
          hoi: 'Thịt bò mát có đắt hơn thịt đông lạnh không?',
          dap: 'Chi phí xử lý thịt mát cao hơn, vì cần giữ lạnh khi vận chuyển, kho lạnh chuyên dụng, ủ có kiểm soát, theo dõi tồn kho và hạn dùng, rồi đóng gói theo từng phần [B1]. Giá bán cụ thể còn tùy từng nơi.',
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
      ma: 'K12',
      tieuDe: 'Crystallization Behavior and Quality of Frozen Meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Dang và cộng sự, Foods, tập 10',
      nam: 2021,
      lienKet: 'https://www.mdpi.com/2304-8158/10/11/2707',
    },
    {
      ma: 'K5',
      tieuDe: 'Investigation of changes in proteomes of beef exudate and meat quality attributes during wet-aging',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Yu và cộng sự, Food Chemistry: X, tập 17',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10039265/',
    },
    {
      ma: 'Q13',
      tieuDe: 'How ageing affects beef eating quality (MSA12)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia',
      nam: 2018,
    },
    { ma: 'B1', tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán', noiPhatHanh: 'Beeftown', nam: 2026 },
  ],
};
