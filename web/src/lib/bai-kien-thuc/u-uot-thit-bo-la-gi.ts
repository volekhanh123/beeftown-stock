/**
 * BÀI 2 — Ủ ƯỚT THỊT BÒ LÀ GÌ? (/kien-thuc/u-uot-thit-bo-la-gi)
 * ===========================================================
 * Khánh mở ngày 21/12/2026 ("Air các bài viết mới lên website về thịt bò chill, wet age,… nhớ cùng GPT Astra 6.3 để làm giọng
 * văn gần gũi"). Claude viết nháp và gắn mã nguồn cho từng số; cầu nối GPT trên máy KiG1416 viết lại giọng văn bằng
 * GPT-6-Astra (tài khoản Codex chưa có GPT-6.3-Astra, Khánh chọn 6-Astra ngày 21/12); Claude biên tập lại cho khớp nguồn.
 * Bản GPT gốc: .nhap-bai-kien-thuc/bai-2-u-uot-gpt.md của nhánh claude/nhap-bai-kien-thuc-2-3.
 *
 * Khánh duyệt chữ ngày 21/12/2026 ("Duyệt, bỏ câu vị chua"): bỏ câu nhóm nếm thử thấy thịt ủ ướt hơi chua, có vị kim loại.
 *
 * Nguồn mới (mã tạm, đối lại với bản research của chuỗi bài khi có): K20 Dashdorj 2016, K21 Joo 2023. Nguồn đã có ở bài 1:
 * K5, Q13, B1 (câu trả lời bằng văn bản của chuyên gia thịt của quán, không nêu tên). Không nói Beeftown ủ khô.
 * Ảnh chính: ảnh khay đầu thăn ngoại thật của quán, dùng lại từ bài 1 (đã dựng đủ cỡ, không thêm byte nào). Chưa có ảnh
 * riêng: thư mục ảnh của web còn khoảng 0,14 MB dưới trần 8 MB (THIET-KE.md, "Ngân sách ảnh").
 *
 * ngayDang, ngaySua là ngày giữ chỗ: đổi thành ngày thật lúc Khánh cho gộp.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'u-uot-thit-bo-la-gi',
  tieuDe: 'Ủ ướt thịt bò là gì? Khác ủ khô ở đâu',
  moTa: 'Ủ ướt thịt bò là gì? Vì sao thịt mềm hơn khi ủ, và ủ ướt, ủ khô khác nhau thế nào về hao hụt, độ mềm, mùi vị và chi phí.',
  sapo: 'Ủ ướt là giữ thịt bò tươi trong túi hút chân không và để lạnh một thời gian [K5]. Trong lúc đó, enzyme có sẵn trong thịt cắt dần các sợi protein của thớ cơ, giúp thịt mềm hơn [K5]. Với ủ khô, thịt được để trần trong phòng lạnh có quạt gió; nước trong thịt bay hơi nên hao hụt nhiều hơn hẳn [K20].',
  ngayDang: '2026-12-21',
  ngaySua: '2026-12-21',
  duyet: { ngay: '2026-12-21', loi: 'Duyệt, bỏ câu vị chua' },
  anhChinh: {
    loai: 'anh',
    anh: 'phan-bo-dau-than-ngoai',
    khung: '4x3',
    alt: 'Một lát đầu thăn ngoại dày trong khay đen của Beeftown, thớ thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-05' },
  },
  noiDung: [
    { loai: 'muc', id: 'u-uot-la-gi', chu: 'Ủ ướt là gì?' },
    {
      loai: 'doan',
      chu: 'Nghe chữ “ướt”, bạn có thể nghĩ thịt được ngâm nước hoặc ướp gia vị. Thật ra, ủ ướt không thêm gì vào thịt. Thịt được giữ lạnh trong túi hút chân không, nằm trong phần dịch tự nhiên do chính nó tiết ra [K5][K20].',
    },
    {
      loai: 'doan',
      chu: 'Thịt mềm dần là nhờ enzyme có sẵn trong thịt, như nhóm calpain và cathepsin. Sau khi mổ, các enzyme này cắt dần những sợi protein giữ khung thớ cơ. Nhờ vậy, thớ cơ lỏng ra và miếng thịt mềm hơn [K5][K21].',
    },
    {
      loai: 'doan',
      chu: 'Thịt mềm nhanh nhất trong khoảng ngày 3 đến ngày 7 sau khi mổ, rồi chậm lại [K21]. Với những bắp cơ dai hoặc thịt bò lớn tuổi, thịt có thể tiếp tục mềm thêm tới ngày 28 [K21]. Bạn có thể xem số đo độ mềm của thăn lưng bò ủ ướt theo từng mốc ngày trong bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi#vi-sao-ngon-hon).',
    },
    {
      loai: 'doan',
      chu: 'Trong lúc ủ, thịt tiết ra một ít dịch trong túi. Một nghiên cứu năm 2023 theo dõi thăn lưng bò ủ trong túi hút chân không ở 2°C ghi nhận lượng dịch tăng từ 1,44% khối lượng thịt sau 3 ngày ủ lên 3,08% sau 28 ngày ủ [K5].',
    },
    { loai: 'muc', id: 'u-kho-la-gi', chu: 'Ủ khô là gì?' },
    {
      loai: 'doan',
      chu: 'Ủ khô là để nguyên tảng thịt hoặc cả nửa con bò trong phòng lạnh, không bọc gói. Nhiệt độ phòng từ 0°C đến 4°C, độ ẩm 75% đến 80%, thời gian ủ khoảng 28 đến 55 ngày [K20]. Quạt trong phòng thổi gió nhẹ, khoảng 0,5 đến 2 mét mỗi giây [K20].',
    },
    {
      loai: 'doan',
      chu: 'Thịt để trần nên nước bay hơi, làm mất từ 6% đến 15% khối lượng [K20]. Mặt ngoài khô cứng còn phải gọt bỏ, khiến thịt hao thêm từ 3% đến 24% [K20]. Mùi vị của thịt ủ khô thường được tả là có mùi bò đậm, béo như bơ và thơm mùi hạt [K20].',
    },
    { loai: 'muc', id: 'khac-nhau', chu: 'Ủ ướt và ủ khô khác nhau ở đâu?' },
    {
      loai: 'bang',
      bang: {
        ten: 'So sánh ủ ướt và ủ khô',
        cot: ['Điểm so sánh', 'Ủ ướt', 'Ủ khô'],
        hang: [
          ['Cách giữ thịt', 'Trong túi hút chân không, để lạnh', 'Để trần trong phòng lạnh có quạt gió'],
          ['Nước trong thịt', 'Vẫn ở trong túi, một ít tiết ra thành dịch', 'Bay hơi, thịt hao 6% đến 15%'],
          ['Phần bán được của thăn lưng bò', 'Khoảng 88%', '72,2% ở ngày 14, 63,5% ở ngày 28'],
          ['Chi phí', 'Thấp hơn', 'Thường cao hơn thịt ủ ướt khoảng 25%'],
        ],
        nguon: ['K5', 'K20'],
      },
    },
    {
      loai: 'doan',
      chu: 'Về độ mềm, khi cùng được ủ 11 ngày, cả thịt ủ ướt lẫn ủ khô đều mềm hơn rõ so với thịt chưa ủ [K20]. Một số nghiên cứu cũng không thấy thịt ủ khô mềm hơn thịt ủ ướt cùng nguồn [K20].',
    },
    {
      loai: 'doan',
      chu: 'Về mùi vị, nhóm nếm thử đã qua huấn luyện nhận thấy thịt ủ khô có mùi bò và mùi nướng rõ hơn [K20]. Tuy vậy, có nghiên cứu cho khách ăn bình thường nếm thử lại không thấy khác biệt [K20].',
    },
    {
      loai: 'doan',
      chu: 'Ủ ướt gọn và tiện hơn. Ủ khô tốn kém và mất thời gian hơn vì thịt hao hụt, phải gọt bỏ phần ngoài, dễ nhiễm bẩn hơn và cần phòng ủ riêng [K21].',
    },
    { loai: 'muc', id: 'beeftown-u-thit', chu: 'Beeftown ủ thịt thế nào?' },
    {
      loai: 'doan',
      chu: 'Thịt ở quán là thịt mát, không qua cấp đông [B1]. Khi về quán, từng phần thịt được ủ ướt với nhiệt độ và thời gian được kiểm soát, ở mức từ âm 2°C đến 2°C tùy phần thịt và yêu cầu ủ [B1]. Mỗi phần thịt có thời gian ủ riêng; thịt Vinabeef được ủ ít nhất 2 tuần [B1].',
    },
    {
      loai: 'doan',
      chu: 'Ủ xong, thịt được chia phần và gói bằng màng ôm sát khay. Bạn có thể đọc thêm về cách gói và lý do thịt trong gói sẫm màu ở bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi#u-uot-o-beeftown).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Ủ ướt có phải là ướp thịt không?',
          dap: 'Không. Ủ ướt không dùng nước ướp hay gia vị. Thịt được giữ lạnh trong túi hút chân không, chữ “ướt” chỉ phần dịch tự nhiên mà thịt nằm trong đó [K5][K20].',
        },
        {
          hoi: 'Ủ bao lâu thì thịt mềm?',
          dap: 'Thịt mềm nhanh nhất trong khoảng ngày 3 đến ngày 7 sau khi mổ, rồi chậm lại [K21]. Với đầu thăn ngoại, hệ thống chấm thịt bò của Úc ghi nhận phần lớn cải thiện về chất lượng ăn nằm trong 21 ngày đầu [Q13].',
        },
        {
          hoi: 'Thịt ủ khô có ngon hơn thịt ủ ướt không?',
          dap: 'Còn tùy khẩu vị của bạn. Thịt ủ khô có mùi bò đậm hơn và chi phí cao hơn, còn độ mềm của hai cách thường ngang nhau [K20]. Có nghiên cứu cho khách ăn bình thường nếm thử thì không thấy khác biệt về mùi [K20].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'K5',
      tieuDe: 'Investigation of changes in proteomes of beef exudate and meat quality attributes during wet-aging',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Yu và cộng sự, Food Chemistry: X, tập 17',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10039265/',
    },
    {
      ma: 'K20',
      tieuDe: 'Dry aging of beef; Review',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Dashdorj và cộng sự, Journal of Animal Science and Technology, tập 58',
      nam: 2016,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4872334/',
    },
    {
      ma: 'K21',
      tieuDe: 'Aging mechanism for improving the tenderness and taste characteristics of meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Joo và cộng sự, Journal of Animal Science and Technology, tập 65',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11007300/',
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
