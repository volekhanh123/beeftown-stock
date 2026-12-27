/**
 * bai-20-bo-an-co-va-bo-an-ngu-coc (/kien-thuc/bo-an-co-va-bo-an-ngu-coc)
 * NHÁP, CHƯA DUYỆT. Chữ: Claude viết nháp (27/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (27/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 3 cho Khánh đọc (27/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch (Khánh 25/12/2026: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 03/01/2027. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'bo-an-co-va-bo-an-ngu-coc',
  tieuDe: 'Bò ăn cỏ và bò ăn ngũ cốc khác nhau thế nào?',
  moTa: 'Thịt bò ăn cỏ thường nạc hơn, mỡ hơi vàng. Thịt bò ăn ngũ cốc thường nhiều vân mỡ hơn. Hai loại khác nhau thế nào về vị và cách nướng?',
  sapo: 'Thịt bò ăn cỏ thường nạc hơn, còn thịt bò ăn ngũ cốc thường nhiều vân mỡ hơn [Q278]. Bò ăn cỏ được nuôi bằng cỏ đến khi xuất chuồng [Q269][Q262]. Bò ăn ngũ cốc cũng ăn cỏ phần lớn đời, chỉ được vỗ béo bằng ngũ cốc ở giai đoạn cuối [Q270][Q261].',
  ngayDang: '2026-12-27',
  ngaySua: '2026-12-27',
  duyet: { ngay: '2026-12-27', loi: 'THU CI, khong phai loi duyet' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-bo-an-co',
    khung: '3x2',
    alt: 'Đàn bò gặm cỏ trên một đồng cỏ xanh mướt, phía sau là hàng cây cao.',
    nguonAnh: { tacGia: 'David Banning', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/a-herd-of-cattle-grazing-on-a-lush-green-field-QxpYNaQhAB8', ngay: '2026-12-27' },
  },
  noiDung: [
    { loai: 'muc', id: 'bo-an-co-la-gi', chu: 'Bò ăn cỏ là gì?' },
    {
      loai: 'doan',
      chu: 'Bò ăn cỏ là bò được nuôi trên đồng cỏ, ăn cỏ tươi và cỏ khô suốt đời [Q279][Q269]. Bò ăn cỏ thường cần nhiều thời gian hơn để đạt cân nặng xuất chuồng [Q269].',
    },
    {
      loai: 'doan',
      chu: 'Trên nhãn, grass finished nghĩa là bò ăn cỏ đến khi đủ cân xuất chuồng [Q262]. Bò không qua giai đoạn vỗ béo bằng ngũ cốc [Q262].',
    },
    { loai: 'muc', id: 'bo-an-ngu-coc-co-an', chu: 'Bò ăn ngũ cốc có ăn ngũ cốc cả đời không?' },
    {
      loai: 'doan',
      chu: 'Bò ăn ngũ cốc vẫn ăn cỏ trong phần lớn cuộc đời [Q270][Q261]. Chỉ đến giai đoạn cuối, bò mới được vỗ béo bằng ngũ cốc [Q270][Q261]. Lúc này, bò ăn chủ yếu là ngũ cốc và cỏ ủ chua [Q279].',
    },
    { loai: 'muc', id: 'bo-my-thuong-duoc-nuoi-ra', chu: 'Bò Mỹ thường được nuôi ra sao?' },
    {
      loai: 'doan',
      chu: 'Ở Mỹ, khoảng 95% bò được vỗ béo bằng ngũ cốc trước khi xuất chuồng [Q261]. Sau khi cai sữa, bê thường gặm cỏ thêm 3 đến 4 tháng rồi mới vào trại vỗ béo [Q260]. Giai đoạn vỗ béo kéo dài từ 90 đến 300 ngày, tùy tuổi và cân nặng của bê lúc vào trại [Q260].',
    },
    { loai: 'muc', id: 'bo-uc-thuong-duoc-nuoi-ra', chu: 'Bò Úc thường được nuôi ra sao?' },
    {
      loai: 'doan',
      chu: 'Ở Úc, 47% số bò giết mổ năm 2022 được vỗ béo bằng ngũ cốc [Q273]. Nếu chỉ vỗ béo trong thời gian ngắn, lượng vân mỡ thay đổi ít [Q270]. Khi thời gian vỗ béo kéo dài khoảng 150 đến 200 ngày, tổng lượng mỡ trong thịt tăng lên [Q270].',
    },
    { loai: 'muc', id: 'thit-bo-an-co-va-thit', chu: 'Thịt bò ăn cỏ và thịt bò ăn ngũ cốc khác nhau ở đâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò ăn cỏ thường nạc hơn, còn thịt bò ăn ngũ cốc thường có nhiều vân mỡ hơn [Q278]. Khi ăn, nhiều người thấy thịt bò ăn cỏ đậm vị thịt hơn, còn thịt bò ăn ngũ cốc ngọt béo hơn [Q279].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'So sánh thịt bò ăn cỏ và thịt bò ăn ngũ cốc',
        cot: ['', 'Bò ăn cỏ', 'Bò ăn ngũ cốc'],
        hang: [
          ['Màu mỡ', 'Có thể hơi vàng', 'Thường trắng hơn'],
          ['Vân mỡ', 'Thường ít hơn', 'Thường nhiều hơn'],
          ['Tổng lượng mỡ', 'Thường thấp hơn', 'Thường cao hơn'],
          ['Vị', 'Nhiều người thấy đậm vị thịt hơn', 'Nhiều người thấy ngọt béo hơn'],
        ],
        nguon: ['K220', 'K221', 'Q270', 'Q278', 'Q279'],
      },
    },
    {
      loai: 'doan',
      chu: 'Ở Úc, bò vỗ béo bằng ngũ cốc ngắn ngày và bò ăn cỏ có lượng vân mỡ gần như nhau [Q270]. Bạn xem thêm trong bài [Vân mỡ thịt bò là gì?](/kien-thuc/van-mo-thit-bo).',
    },
    { loai: 'muc', id: 'thit-bo-an-ngu-coc-co', chu: 'Thịt bò ăn ngũ cốc có mềm hơn thịt bò ăn cỏ không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò ăn ngũ cốc không phải lúc nào cũng mềm hơn thịt bò ăn cỏ [K221][Q261]. Có khi người ăn thấy thịt bò ăn cỏ kém mềm hơn [K221]. Nhưng khi hai miếng thịt có cùng lượng mỡ, người ăn thử không nhận ra khác biệt về độ mềm [Q261].',
    },
    { loai: 'muc', id: 'thit-bo-an-co-co-nhieu', chu: 'Thịt bò ăn cỏ có nhiều omega 3 hơn không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò ăn cỏ có nhiều omega 3 hơn thịt bò ăn ngũ cốc [K221]. Dù vậy, mỗi 100 g thịt bò chỉ có vài mg omega 3 [K221][K220]. Cá vẫn là nguồn cung cấp omega 3 chính [K221][K220].',
    },
    {
      loai: 'doan',
      chu: 'Tỷ lệ chất béo bão hòa trong mỡ của hai loại thịt thường tương đương nhau [K221]. Giống bò và nơi nuôi cũng ảnh hưởng đến lượng chất dinh dưỡng trong thịt [K222].',
    },
    { loai: 'muc', id: 'nuong-thit-bo-an-co-co', chu: 'Nướng thịt bò ăn cỏ có gì khác?' },
    {
      loai: 'doan',
      chu: 'Khi nướng thịt bò ăn cỏ, bạn để lửa nhỏ hơn so với khi nướng thịt bò ăn ngũ cốc [Q279]. Thịt bò ăn cỏ thường ít mỡ nên dễ chín quá, bạn cần canh kỹ [Q279].',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể dùng nhiệt kế để tránh nướng quá tay [Q279]. Nhấc khỏi vỉ rồi, thịt vẫn chín thêm một chút [Q279]. Thịt bò ăn cỏ cũng hợp với cách nấu giúp giữ ẩm cho thịt [Q269].',
    },
    {
      loai: 'doan',
      chu: 'Bạn xem cách ướp trong bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong). Về mức chín an toàn, bạn xem bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    { loai: 'muc', id: 'o-beeftown-ban-chon-thit-theo', chu: 'Ở Beeftown, bạn chọn thịt theo khẩu vị thế nào?' },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn chọn khay thịt theo độ mềm và vị béo bạn thích [B2]. Bạn có thể nói với nhân viên tại quầy là bạn thích thịt mềm hay hơi dai khi nhai [B2]. Bạn cũng có thể cho biết mình thích vị béo của mỡ hay thích vị thịt bò rõ hơn [B2].',
    },
    {
      loai: 'doan',
      chu: 'Dựa vào đó, nhân viên có thể giúp bạn so sánh hai phần thịt [B2]. Bạn xem trước từng phần ở trang [Các phần thịt bò](/phan-thit-bo).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Grass fed và grain fed nghĩa là gì?',
          dap: 'Trên nhãn thịt bò, grass fed nghĩa là bò ăn cỏ, còn grain fed nghĩa là bò ăn ngũ cốc [Q267]. Ở Mỹ, nơi sản xuất phải gửi mẫu nhãn và giấy tờ chứng minh để được duyệt trước khi ghi như vậy [Q265][Q266].',
        },
        {
          hoi: 'Vì sao mỡ bò ăn cỏ hơi vàng?',
          dap: 'Mỡ bò ăn cỏ có thể hơi vàng vì chất tạo màu vàng trong cỏ tích lại trong mỡ [K220]. Lớp mỡ ngoài của bò ăn cỏ thường vàng hơn rõ so với bò ăn ngũ cốc [K221]. Bạn xem cách nhìn màu mỡ khi mua trong bài [Cách chọn thịt bò tươi](/kien-thuc/chon-thit-bo-tuoi).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán và trang Các phần thịt bò',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
    {
      ma: 'K220',
      tieuDe: 'A review of fatty acid profiles and antioxidant content in grass fed and grain fed beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Daley và cộng sự, Nutrition Journal 9:10',
      nam: 2010,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2846864/',
    },
    {
      ma: 'K221',
      tieuDe: 'Fatty Acid Composition of Grain and Grass Fed Beef and Their Nutritional Value and Health Implication',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Nogoy và cộng sự, Food Science of Animal Resources',
      nam: 2022,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8728510/',
    },
    {
      ma: 'K222',
      tieuDe: 'Impact of grass/forage feeding versus grain finishing on beef nutrients and sensory quality: the U.S. experience',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Van Elswyk và McNeill, Meat Science 96(1)',
      nam: 2014,
      lienKet: 'https://pubmed.ncbi.nlm.nih.gov/24018274/',
    },
    {
      ma: 'Q260',
      tieuDe: 'Cattle & Beef: Sector at a Glance',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA Economic Research Service',
      nam: 2025,
      lienKet: 'https://ers.usda.gov/topics/animal-products/cattle-beef/sector-at-a-glance',
    },
    {
      ma: 'Q261',
      tieuDe: 'Grass fed Beef Production',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Felix, Williamson và Hartman, Penn State Extension',
      nam: 2024,
      lienKet: 'https://extension.psu.edu/grass-fed-beef-production',
    },
    {
      ma: 'Q262',
      tieuDe: 'Grass fed Beef: Understanding Terminology',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bauman và Williams, South Dakota State University Extension',
      nam: 2025,
      lienKet: 'https://extension.sdstate.edu/grass-fed-beef-understanding-terminology-conventionally-raised-beef-and-grass-fed-beef',
    },
    {
      ma: 'Q265',
      tieuDe: 'Withdrawal of United States Standards for Livestock and Meat Marketing Claims',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA AMS, Federal Register 81(7)',
      nam: 2016,
      lienKet: 'https://www.govinfo.gov/content/pkg/FR-2016-01-12/html/2016-00440.htm',
    },
    {
      ma: 'Q266',
      tieuDe: 'Trang về việc rút tiêu chuẩn grass fed và duyệt nhãn',
      noiPhatHanh: 'USDA',
      nam: 2026,
      lienKet: 'https://www.usda.gov/node/19482',
    },
    {
      ma: 'Q267',
      tieuDe: 'Understanding a meat label',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'University of Minnesota Extension',
      nam: 2023,
      lienKet: 'https://extension.umn.edu/agriculture/animals-and-livestock/beef/understanding-a-meat-label',
    },
    {
      ma: 'Q269',
      tieuDe: 'Meat labeling terms: What do they mean? Part 1: Grass fed and Grain fed',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Lindsay Chichester, University of Nebraska Lincoln',
      nam: 2014,
      lienKet: 'https://newsroom.unl.edu/announce/beef/3004/16680',
    },
    {
      ma: 'Q270',
      tieuDe: 'Grassfed and grainfed',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia (trang lưu trữ MLA Healthy Meals)',
      nam: 2026,
      lienKet: 'https://www.mla.com.au/archived-sites/mla-healthy-meals/red-meat-nutrition/meat-nutrition/grassfed-and-grainfed/',
    },
    {
      ma: 'Q273',
      tieuDe: "Grainfed cattle account for almost half of Australia's cattle slaughter",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia',
      nam: 2023,
      lienKet: 'https://www.mla.com.au/news-and-events/industry-news/grainfed-cattle-account-for-almost-half-of-australias-cattle-slaughter/',
    },
    {
      ma: 'Q278',
      tieuDe: "Grain Fed vs Grass Fed Beef: What's the Difference?",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Elisabeth Purser, NC State Extension',
      nam: 2021,
      lienKet: 'https://www.ces.ncsu.edu/2021/07/809396',
    },
    {
      ma: 'Q279',
      tieuDe: "A consumer's guide to grass fed beef (A3862)",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Kaestner và cộng sự, University of Wisconsin Madison Division of Extension',
      nam: 2022,
      lienKet: 'https://erc.cals.wisc.edu/grasslandag/files/2022/06/consumers-guide-grass-fed-beef-A3862-single.pdf',
    },
  ],
};
