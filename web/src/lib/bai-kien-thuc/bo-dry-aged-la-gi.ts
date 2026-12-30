/**
 * bai-21-bo-dry-aged-la-gi (/kien-thuc/bo-dry-aged-la-gi)
 * NHÁP, CHƯA DUYỆT. Chữ: Claude viết nháp (30/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (30/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 5 cho Khánh đọc (30/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch (Khánh 30/12/2026: hai bài mỗi tuần): bài lên lúc 0 giờ ngày 04/01/2027. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'bo-dry-aged-la-gi',
  tieuDe: 'Bò dry aged là gì? Vì sao đắt hơn và có mùi như phô mai?',
  moTa: 'Bò dry aged là thịt bò ủ khô. Vì sao bò ủ khô đắt hơn bò ủ ướt? Thịt có vị gì và lớp mốc trắng bên ngoài có sao không?',
  sapo: 'Bò dry aged là thịt bò ủ khô, để trần trong phòng lạnh suốt nhiều tuần [K20][Q300]. Thịt mất nước và phải gọt bỏ lớp vỏ khô nên thường đắt hơn bò ủ ướt [K20][Q300]. Bò dry aged thường đậm vị bò, đôi khi có mùi phô mai xanh [K20].',
  ngayDang: '2027-01-04',
  ngaySua: '2027-01-04',
  anhChinh: {
    loai: 'anh',
    anh: 'bai-dry-aged',
    khung: '3x2',
    alt: 'Khối thịt bò cắt ngang trên thớt đỏ, lớp ngoài đã khô và sẫm màu, bên trong thịt đỏ có vân mỡ trắng.',
    nguonAnh: { tacGia: 'Hapilora', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://pixabay.com/photos/aged-meat-beef-meat-1021140/', ngay: '2026-12-30' },
  },
  noiDung: [
    { loai: 'muc', id: 'bo-dry-aged-la-gi', chu: 'Bò dry aged là gì?' },
    {
      loai: 'doan',
      chu: 'Bò dry aged là thịt bò ủ khô, để trong phòng lạnh mà không bọc túi [K20]. Nhiệt độ phòng ủ thường từ 0°C đến 4°C [K20]. Người làm thịt còn phải kiểm soát độ ẩm và lượng gió trong phòng [Q300].',
    },
    {
      loai: 'doan',
      chu: 'Thời gian ủ khô thường dài hơn 21 ngày [Q300]. Để so sánh hai cách ủ, bạn xem bài [Ủ ướt thịt bò là gì? Khác ủ khô ở đâu](/kien-thuc/u-uot-thit-bo-la-gi).',
    },
    { loai: 'muc', id: 'vi-sao-bo-dry-aged-dat', chu: 'Vì sao bò dry aged đắt hơn thịt bò thường?' },
    {
      loai: 'doan',
      chu: 'Bò dry aged đắt hơn chủ yếu vì sau khi ủ, phần thịt bán được ít đi [K20][V300]. Nước bay hơi khiến miếng thịt mất từ 6% đến 15% trọng lượng [K20]. Khi người làm thịt gọt bỏ lớp vỏ khô, miếng thịt hao thêm từ 3% đến 24% [K20].',
    },
    {
      loai: 'doan',
      chu: 'Bò ủ khô còn cần phòng lạnh riêng suốt nhiều tuần [K20][Q301]. Cùng một phần thịt bò, loại ủ khô thường đắt hơn loại ủ ướt [K20][Q300].',
    },
    { loai: 'muc', id: 'lop-moc-trang-tren-bo-dry', chu: 'Lớp mốc trắng trên bò dry aged có sao không?' },
    {
      loai: 'doan',
      chu: 'Từ khoảng tuần thứ 3, trên mặt thịt có thể mọc mốc, thường là mốc Thamnidium [K20]. Khi phòng ủ giữ đúng nhiệt độ và độ ẩm khuyến nghị, mốc không sinh độc tố [Q300].',
    },
    {
      loai: 'doan',
      chu: 'Nếu mốc mọc dày bất thường, người làm thịt phải bỏ cả khối thịt và kiểm tra lại nhiệt độ, độ ẩm, gió trong phòng ủ [Q300]. Trước khi bán, người làm thịt thường gọt bỏ lớp vỏ khô bên ngoài [Q300][K20].',
    },
    { loai: 'muc', id: 'bo-dry-aged-co-vi-gi', chu: 'Bò dry aged có vị gì?' },
    {
      loai: 'doan',
      chu: 'Bò dry aged thường đậm vị bò, béo như bơ và bùi như hạt rang [K20]. Khi nướng, mùi bò thường rõ hơn so với thịt ủ ướt hoặc thịt chưa ủ [K20]. Sau khoảng 45 ngày ủ, thịt có thể có mùi giống phô mai xanh [K20].',
    },
    {
      loai: 'doan',
      chu: 'Không phải ai cũng thích vị này. Trong một lần cho người ăn thử cả hai loại, khoảng 27% đến 30% người thích bò ủ khô hơn và chịu trả thêm tiền [Q303]. Số người thích bò ủ ướt nhiều hơn, và gần một phần ba không thấy khác biệt [Q303].',
    },
    { loai: 'muc', id: 'co-nen-tu-u-bo-dry', chu: 'Có nên tự ủ bò dry aged bằng tủ lạnh ở nhà không?' },
    {
      loai: 'doan',
      chu: 'Tự ủ khô thịt bò ở nhà có thể gặp rủi ro nếu thiếu thiết bị chuyên dụng [Q301]. Quá trình ủ khô đòi hỏi phải kiểm soát nhiệt độ, độ ẩm và gió suốt nhiều tuần [Q300].',
    },
    {
      loai: 'doan',
      chu: 'Có loại tủ chuyên để ủ thịt ở nhà, chỉnh được cả nhiệt độ và độ ẩm [Q302]. Nếu muốn ăn bò dry aged, bạn nên mua ở nơi có phòng ủ riêng.',
    },
    { loai: 'muc', id: 'beeftown-dung-thit-bo-u-kho', chu: 'Beeftown dùng thịt bò ủ khô hay ủ ướt?' },
    {
      loai: 'doan',
      chu: 'Beeftown dùng thịt bò mát ủ ướt [B1]. Tùy phần thịt, quán giữ nhiệt độ ủ từ âm 2°C đến 2°C [B1].',
    },
    {
      loai: 'doan',
      chu: 'Thịt được đóng khay, bọc màng ôm sát để bạn chọn tại quầy [B1]. Bạn xem thêm cách quán đóng gói thịt trong bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Bò dry aged và bò ủ ướt khác nhau ở đâu?',
          dap: 'Bò dry aged được để trần trong phòng lạnh nên mất nước và phải gọt bỏ lớp vỏ khô [K20]. Bò ủ ướt được bọc trong túi hút chân không nên gần như không hao [K20][V300]. Ủ ướt cũng tốn ít thời gian và chi phí hơn [Q301].',
        },
        {
          hoi: 'Bò dry aged có an toàn không?',
          dap: 'Độ an toàn của bò dry aged phụ thuộc vào chất lượng thịt và điều kiện trong phòng ủ [Q301][Q300]. Bò ủ khô đúng cách có thể có lượng vi khuẩn bằng hoặc thấp hơn thịt bò thường [Q301].',
        },
        {
          hoi: 'Bò dry aged ủ bao lâu?',
          dap: 'Nhiều nơi ủ bò dry aged ít nhất 28 ngày [K20]. Ủ từ 14 đến 35 ngày cũng có hiệu quả [V300].',
        },
        {
          hoi: 'Nướng bò dry aged thế nào?',
          dap: 'Bạn có thể nướng bò dry aged như các phần thịt bò khác, tùy mức chín bạn thích. Để biết thịt chín đến đâu thì an toàn, bạn xem bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'B1',
      tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
    {
      ma: 'K20',
      tieuDe: 'Dry aging of beef; Review',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Dashdorj và cộng sự, Journal of Animal Science and Technology 58',
      nam: 2016,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4872334/',
    },
    {
      ma: 'Q300',
      tieuDe: 'Guidelines for the safe production of dry aged meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia, 04/2019',
      nam: 2019,
      lienKet: 'https://www.mla.com.au/globalassets/mla-corporate/news-and-events/documents/dry-ageing-meat/guidelines-for-the-safe-peroduction-of-dry-aged-meat.pdf',
    },
    {
      ma: 'Q301',
      tieuDe: 'Microbiological safety of aged meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'EFSA Panel on Biological Hazards, EFSA Journal 21(1)',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9850206',
    },
    {
      ma: 'Q302',
      tieuDe: 'Aging at home',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Savell và Gehring, Texas A&M University',
      nam: 2018,
      lienKet: 'https://animalscience.tamu.edu/2018/03/13/aging-at-home',
    },
    {
      ma: 'Q303',
      tieuDe: 'Consumer Acceptance and Value of Wet Aged and Dry Aged Beef Steaks',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Sitz và cộng sự, Nebraska Beef Cattle Report, University of Nebraska Lincoln',
      nam: 2004,
      lienKet: 'https://core.ac.uk/download/17233275.pdf',
    },
    {
      ma: 'V300',
      tieuDe: 'Dry Aging of Beef: Executive Summary',
      noiPhatHanh: "Savell, Texas A&M University, cho Cattlemen's Beef Board và NCBA",
      nam: 2008,
      lienKet: 'https://beefresearch.org/media/beefresearch/docs/dry_aging_of_beef_08-20-2020-28.pdf',
    },
  ],
};
