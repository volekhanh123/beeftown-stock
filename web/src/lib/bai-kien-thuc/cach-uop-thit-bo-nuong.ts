/**
 * bai-6-uop-thit (/kien-thuc/cach-uop-thit-bo-nuong)
 * Khánh duyệt chữ ngày 23/12/2026 ("Duyệt cả 5 bài"). Chữ: Claude viết nháp (22/12/2026), GPT-6.3-Astra viết lại hai lần qua cầu nối trên KiG1416 (lần 2 ngày
 * 23/12: dễ hiểu hơn, hợp GEO, không tên cơ quan hay nghiên cứu trong câu), Claude soát số, nguồn và các ý an toàn (23/12).
 * Sửa chữ thì bỏ `duyet` và xin Khánh duyệt lại bản mới. ngayDang theo lịch đăng 26/12/2026 đến 07/01/2027. Ảnh chính: ảnh mạng có giấy phép dùng thương mại không cần ghi tên (Khánh 24/12/2026 "Có thể tìm ảnh mạng, không
 * cần ghi minh hoạ nhé", "Tìm ảnh"), thư mục public/anh-bai; nguồn ở web/cong-cu/anh/NGUON-ANH-BAI.md. Đổi ảnh không đổi chữ bài.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'cach-uop-thit-bo-nuong',
  tieuDe: 'Ướp thịt bò nướng thế nào cho mềm? Ướp bao lâu là đủ',
  moTa: 'Thịt bò mềm chỉ cần ướp 15 đến 30 phút. Tìm hiểu cách dùng lê, kiwi, giấm để làm mềm thịt và cách ướp an toàn trong tủ lạnh.',
  sapo: 'Thịt bò vốn mềm chỉ cần ướp 15 đến 30 phút [Q84]. Với phần thịt dai hơn, bạn có thể ướp vài giờ, tối đa 24 giờ [Q84][Q86]. Dù chọn phần thịt nào, bạn cũng cần ướp trong tủ lạnh [Q80].',
  ngayDang: '2026-12-26',
  ngaySua: '2026-12-26',
  duyet: { ngay: '2026-12-23', loi: 'Duyệt cả 5 bài' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-uop-thit',
    khung: '3x2',
    alt: 'Các đĩa thịt đã ướp trên bàn gỗ nhìn từ trên xuống: miếng ướp sốt nâu rắc mè, miếng ướp sốt đỏ và thịt thái mỏng ướp cùng hành tây, cà rốt thái sợi.',
    nguonAnh: { tacGia: 'Luis Becerra Fotógrafo', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://www.pexels.com/photo/raw-meat-on-ceramic-plates-5774148/', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'uop-thit-bo-nuong-bao-lau', chu: 'Ướp thịt bò nướng bao lâu là đủ?' },
    {
      loai: 'doan',
      chu: 'Thịt bò vốn mềm chỉ cần ướp 15 đến 30 phút trước khi nướng [Q84]. Nếu ướp lâu hơn, thịt có thể bị dai hoặc bở [Q84].',
    },
    {
      loai: 'doan',
      chu: 'Với phần thịt dai hơn, bạn có thể ướp vài giờ để thịt mềm và đậm vị hơn [Q84]. Bạn không nên ướp thịt bò quá 24 giờ [Q84][Q86].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Thời gian ướp theo từng phần thịt bò',
        cot: ['Phần thịt', 'Ví dụ', 'Thời gian ướp'],
        hang: [
          ['Vốn mềm, có vân mỡ', 'Đầu thăn ngoại, lõi vai bò', '15 đến 30 phút'],
          ['Thớ thô, đậm vị', 'Diềm thăn bò', '2 đến 24 giờ'],
          ['Miếng dai, miếng lớn', 'Thịt để hầm, để quay', 'Vài giờ đến 24 giờ'],
        ],
        nguon: ['Q84', 'Q86', 'Q31', 'B2'],
      },
    },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò có thớ thô, ướp trong tủ lạnh từ 2 đến 24 giờ sẽ đậm vị hơn [Q31]. Dù có ướp hay không, bạn nhớ thái diềm thăn ngang thớ để thịt dễ nhai hơn [Q31].',
    },
    { loai: 'muc', id: 'nuoc-uop-tham-sau-vao-thit', chu: 'Nước ướp thấm sâu vào thịt bò bao nhiêu?' },
    {
      loai: 'doan',
      chu: 'Nước ướp thường chỉ thấm vào thịt bò vài milimét [V50][Q86]. Lớp thịt được làm mềm cũng chỉ dày khoảng 6 mm tính từ mặt ngoài [Q86].',
    },
    {
      loai: 'doan',
      chu: 'Bạn sẽ thấy rõ tác dụng của nước ướp khi dùng thịt bò thái mỏng để nướng hoặc xiên que [Q86]. Với miếng thịt dày, ướp lâu chủ yếu làm lớp ngoài đậm vị hơn, còn phần giữa gần như không đổi [V50][Q86].',
    },
    { loai: 'muc', id: 'giam-va-chanh-co-lam-thit', chu: 'Giấm và chanh có làm thịt bò mềm hơn không?' },
    {
      loai: 'doan',
      chu: 'Giấm và nước chanh trong nước ướp có thể giúp thịt bò mềm hơn một chút [K50]. Nếu bạn ngâm thịt quá lâu trong nước ướp chua, lớp thịt bên ngoài dễ bị bở [V50].',
    },
    {
      loai: 'doan',
      chu: 'Nước chanh và giấm không diệt được vi khuẩn trên thịt bò sống [Q84]. Vì vậy, bạn đừng coi thịt bò ngâm chanh hay giấm là thịt đã chín [Q84].',
    },
    { loai: 'muc', id: 'vi-sao-uop-voi-le-kiwi', chu: 'Vì sao ướp với lê, kiwi hay dứa lại giúp thịt bò mềm hơn?' },
    {
      loai: 'doan',
      chu: 'Lê, kiwi và dứa có men tự nhiên giúp làm mềm thịt bò [K51]. Men này cắt nhỏ chất đạm trong thớ thịt. Đu đủ cũng có loại men này [K51].',
    },
    {
      loai: 'doan',
      chu: 'Khi làm món bò bulgogi của Hàn Quốc, người ta thường cho lê hoặc kiwi vào nước ướp [V51]. Với món sườn bò ướp kiểu Hàn, nước lê cũng giúp các sợi thịt dễ đứt hơn [K52].',
    },
    {
      loai: 'doan',
      chu: 'Nếu bạn dùng quá nhiều trái cây, lớp thịt bên ngoài có thể bị bở trước khi phần giữa kịp mềm [K51]. Với thịt bò thái mỏng, bạn chỉ nên ướp với lê trong thời gian ngắn [V51]. Chỉ sau 30 phút, mặt thịt đã có thể hơi bở [V51].',
    },
    { loai: 'muc', id: 'co-nen-uop-thit-bo-voi', chu: 'Có nên ướp thịt bò với muối trước khi nướng không?' },
    {
      loai: 'doan',
      chu: 'Bạn nên thêm muối vào nước ướp để thịt bò giữ nước tốt hơn và ăn mọng hơn [Q87]. Muối cũng giúp thịt giữ được hương vị của nước ướp [Q87].',
    },
    { loai: 'muc', id: 'uop-thit-bo-the-nao-cho', chu: 'Ướp thịt bò thế nào cho an toàn?' },
    {
      loai: 'danh-sach',
      muc: [
        'Bạn luôn cần ướp thịt bò trong tủ lạnh, không để thịt ở nhiệt độ phòng [Q80].',
        'Nếu muốn dùng nước ướp làm nước chấm, bạn hãy để riêng một phần trước khi cho thịt sống vào [Q82].',
        'Nếu nước ướp đã tiếp xúc với thịt sống, bạn phải đun sôi nước ướp trước khi dùng lại [Q80].',
        'Bạn không nên rửa rồi dùng lại túi nhựa đã đựng thịt sống và nước ướp [Q84].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn chọn khay thịt tại quầy rồi nướng tại bàn. Muốn biết phần nào mềm, phần nào đậm vị, bạn có thể xem trang [Các phần thịt bò](/phan-thit-bo) hoặc bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Ướp thịt bò qua đêm có sao không?',
          dap: 'Bạn có thể ướp thịt bò dai qua đêm trong tủ lạnh, miễn là tổng thời gian ướp không quá 24 giờ [Q84][Q86]. Thịt bò vốn mềm chỉ cần ướp 15 đến 30 phút, ướp lâu dễ bị bở [Q84].',
        },
        {
          hoi: 'Có thể để thịt bò trên bàn bếp khi ướp cho nhanh thấm không?',
          dap: 'Bạn không nên ướp thịt bò trên bàn bếp vì vi khuẩn sinh sôi nhanh ở nơi ấm [Q80]. Bạn hãy luôn ướp thịt trong tủ lạnh [Q80].',
        },
        {
          hoi: 'Có thể dùng lại nước ướp thịt sống làm nước chấm không?',
          dap: 'Bạn có thể dùng nước ướp thịt sống làm nước chấm nếu đun sôi nước ướp trước khi dùng lại [Q80]. Cách đơn giản hơn là để riêng một phần nước ướp trước khi cho thịt sống vào [Q82].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'K50',
      tieuDe: 'Marinades Based on Natural Ingredients as a Way to Improve the Quality and Shelf Life of Meat: A Review',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Latoch và cộng sự, Foods, tập 12',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10572579/',
    },
    {
      ma: 'K51',
      tieuDe: 'Application of Plant Proteases in Meat Tenderization: Recent Trends and Future Prospects',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Mohd Azmi và cộng sự, Foods, tập 12',
      nam: 2023,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10047955/',
    },
    {
      ma: 'K52',
      tieuDe: 'The Physicochemical Characteristics of Marinated Beef Galbi under Different Cooking Conditions',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Hong và cộng sự, Journal of the Korean Society of Food Culture, tập 28',
      nam: 2013,
      lienKet: 'https://koreascience.or.kr/article/JAKO201310635654319.page',
    },
    {
      ma: 'Q31',
      tieuDe: 'Beef cuts on a budget',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'University of Minnesota Extension',
      nam: 2026,
      lienKet: 'https://extension.umn.edu/beef/thinner-cuts-beef',
    },
    {
      ma: 'Q80',
      tieuDe: 'Stars, Stripes and Safe Bites',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA)',
      nam: 2025,
      lienKet: 'https://www.usda.gov/node/64541',
    },
    {
      ma: 'Q82',
      tieuDe: 'Marinade Safely',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Texas A&M AgriLife Extension',
      nam: 2022,
      lienKet: 'https://dinnertonight.tamu.edu/marinade-safely/',
    },
    {
      ma: 'Q84',
      tieuDe: 'Marinating',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Illinois Extension, Đại học Illinois',
      nam: 2026,
      lienKet: 'https://extension.illinois.edu/meat-safety/marinating',
    },
    {
      ma: 'Q86',
      tieuDe: 'Finding Flavor in Marinades',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Clemson University Extension',
      nam: 2022,
      lienKet: 'https://blogs.clemson.edu/savannahvalley/finding-flavor-in-marinades/',
    },
    {
      ma: 'Q87',
      tieuDe: "It's Not Tough To Tenderize Cuts Of Meat; Just Make A Marinade",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Penn State College of Agricultural Sciences',
      nam: 2009,
      lienKet: 'https://www.psu.edu/news/agricultural-sciences/story/its-not-tough-tenderize-cuts-meat-just-make-marinade',
    },
    {
      ma: 'V50',
      tieuDe: 'Marinating Myths',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "America's Test Kitchen",
      nam: 2026,
      lienKet: 'https://www.americastestkitchen.com/how-tos/5562-marinating-myths',
    },
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
    {
      ma: 'V51',
      tieuDe: 'Korean Marinated Beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "America's Test Kitchen",
      nam: 2026,
      lienKet: 'https://www.americastestkitchen.com/articles/korean-marinated-beef',
    },
  ],
};
