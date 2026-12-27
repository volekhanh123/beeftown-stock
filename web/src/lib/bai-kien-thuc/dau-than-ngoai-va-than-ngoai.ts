/**
 * bai-13-dau-than-ngoai-va-than-ngoai (/kien-thuc/dau-than-ngoai-va-than-ngoai)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 31/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'dau-than-ngoai-va-than-ngoai',
  tieuDe: 'Đầu thăn ngoại và thăn ngoại khác nhau thế nào?',
  moTa: 'Đầu thăn ngoại (ribeye) béo hơn, có phần nắp rất mềm. Thăn ngoại (striploin) nạc hơn. Bạn thích ăn kiểu nào thì chọn phần đó.',
  sapo: 'Đầu thăn ngoại (ribeye) nằm ở phần sườn, còn thăn ngoại (striploin) nằm ngay phía sau, dọc theo lưng bò [Q125]. Đầu thăn ngoại có nhiều vân mỡ, ăn béo thơm và có phần nắp rất mềm [Q140][B2]. Nếu thích ăn thịt nạc hơn, bạn chọn thăn ngoại [Q140].',
  ngayDang: '2026-12-31',
  ngaySua: '2026-12-31',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-dau-than-va-than-ngoai',
    khung: '3x2',
    alt: 'Khối đầu thăn ngoại sống và khối thăn ngoại sống đặt cạnh nhau trên nền xám nhạt, cả hai còn lớp mỡ trắng phủ bên trên.',
    nguonAnh: { tacGia: 'BlackRiv', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://pixabay.com/photos/beef-ribeye-steak-food-meat-3078579/', ngay: '2026-12-24', ghiChu: 'Ghép với ảnh thăn ngoại cùng tác giả, cùng giấy phép: https://pixabay.com/photos/beef-striploin-strip-loin-sirloin-1817801/' },
  },
  noiDung: [
    { loai: 'muc', id: 'dau-than-ngoai-la-phan-nao', chu: 'Đầu thăn ngoại là phần nào của con bò?' },
    {
      loai: 'doan',
      chu: 'Đầu thăn ngoại nằm dọc lưng bò, ở phần sườn giữa vai và thăn [B2][Q125]. Phần sườn này kéo dài từ xương sườn thứ 6 đến thứ 12 [Q125].',
    },
    {
      loai: 'doan',
      chu: 'Nhìn một lát đầu thăn ngoại, bạn sẽ thấy phần lõi ở giữa và phần nắp ôm quanh bên ngoài [Q125][B2]. Giữa lõi và nắp có một đường mỡ và màng mỏng chạy dọc theo thớ thịt [Q142]. Phần nắp có tên tiếng Anh là ribeye cap [Q125].',
    },
    { loai: 'muc', id: 'than-ngoai-la-phan-nao-cua', chu: 'Thăn ngoại là phần nào của con bò?' },
    {
      loai: 'doan',
      chu: 'Thăn ngoại nằm ở đầu phần thăn, từ xương sườn thứ 13 trở về phía sau [Q125]. Dải cơ tạo nên phần lõi của đầu thăn ngoại chạy tiếp về phía sau, tạo thành phần thịt chính của thăn ngoại [Q125].',
    },
    {
      loai: 'doan',
      chu: 'Ngoài tên striploin, thăn ngoại còn có tên tiếng Anh là New York strip, Kansas City strip hoặc top loin [Q140]. Khi đọc tên tiếng Việt, bạn để ý chữ “đầu” để phân biệt hai phần thịt này [B2].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'So sánh đầu thăn ngoại và thăn ngoại',
        cot: ['', 'Đầu thăn ngoại', 'Thăn ngoại'],
        hang: [
          ['Tên tiếng Anh', 'Ribeye', 'Striploin, New York strip'],
          ['Vị trí', 'Phần sườn, từ xương sườn thứ 6 đến thứ 12', 'Phần thăn, từ xương sườn thứ 13 về sau'],
          ['Các phần trên lát thịt', 'Phần lõi, phần nắp và vài cơ nhỏ', 'Chủ yếu là dải cơ chính'],
          ['Độ béo', 'Nhiều vân mỡ, ăn béo thơm', 'Nạc hơn'],
          ['Độ mềm', 'Nắp rất mềm, lõi mềm vừa', 'Mềm vừa, nhỉnh hơn lõi đầu thăn ngoại một chút'],
          ['Tên tiếng Hàn gần đúng', '꽃등심', '채끝'],
        ],
        nguon: ['Q125', 'Q140', 'K30', 'B2'],
      },
    },
    { loai: 'muc', id: 'dau-than-ngoai-hay-than-ngoai', chu: 'Đầu thăn ngoại hay thăn ngoại béo hơn?' },
    {
      loai: 'doan',
      chu: 'Đầu thăn ngoại béo hơn thăn ngoại vì có nhiều vân mỡ xen khắp miếng thịt [Q140]. Ngay cả phần lõi ở giữa miếng đầu thăn ngoại cũng có nhiều mỡ hơn thăn ngoại [K32].',
    },
    {
      loai: 'doan',
      chu: 'Vân mỡ là những sợi mỡ nhỏ nằm xen trong thớ thịt. Thịt càng nhiều vân mỡ thì khi ăn, bạn càng dễ cảm nhận được độ mọng nước [K121]. Nếu thích thịt bò nướng vừa mọng vừa béo thơm, bạn chọn đầu thăn ngoại [B2].',
    },
    { loai: 'muc', id: 'dau-than-ngoai-hay-than-ngoai-2', chu: 'Đầu thăn ngoại hay thăn ngoại mềm hơn?' },
    {
      loai: 'doan',
      chu: 'Nắp đầu thăn ngoại mềm hơn thăn ngoại, còn phần lõi thì dai hơn thăn ngoại một chút [K30][K32]. Phần nắp thuộc nhóm thịt mềm nhất của con bò, gần bằng thăn nội [K30].',
    },
    {
      loai: 'doan',
      chu: 'Trên cùng một lát đầu thăn ngoại, bạn có thể cảm nhận rõ sự khác biệt khi nhai. Phần nắp bên ngoài rất mềm, còn phần lõi ở giữa hơi dai hơn [B2].',
    },
    {
      loai: 'doan',
      chu: 'Thăn ngoại và lõi đầu thăn ngoại đều thuộc nhóm mềm vừa [K30]. Nếu cùng là thăn ngoại, miếng có nhiều vân mỡ hơn thường ăn mềm hơn [K31].',
    },
    { loai: 'muc', id: 'va-la-gi', chu: '꽃등심 và 채끝 là gì?' },
    {
      loai: 'doan',
      chu: '꽃등심 (kkotdeungsim) là tên tiếng Hàn Beeftown dùng cho đầu thăn ngoại, còn 채끝 gần với thăn ngoại [B2][Q138]. Riêng phần nắp của đầu thăn ngoại gọi là 새우살 [B2].',
    },
    {
      loai: 'doan',
      chu: 'Người Hàn xếp 꽃등심 vào nhóm 등심 (thăn lưng), còn 채끝 nằm phía sau và được xếp thành nhóm riêng [Q130][Q139]. 채끝 có ít mỡ và nhiều nạc hơn 등심 [Q138].',
    },
    {
      loai: 'doan',
      chu: 'Người Hàn và người Mỹ dựa vào các mốc xương khác nhau để chia thịt bò [Q139][Q125]. Vì vậy, tên tiếng Hàn và tiếng Anh của từng phần thịt chỉ tương ứng gần đúng với nhau.',
    },
    { loai: 'muc', id: 'nuong-dau-than-ngoai-va-than', chu: 'Nướng đầu thăn ngoại và thăn ngoại thế nào?' },
    {
      loai: 'doan',
      chu: 'Đầu thăn ngoại và thăn ngoại có thời gian nướng gần như nhau nếu bạn cắt hai miếng dày bằng nhau [Q140]. Với thịt bò nguyên miếng, để ăn an toàn, bạn cần nướng đến khi giữa miếng thịt đạt 63°C rồi để thịt nghỉ 3 phút [Q45].',
    },
    {
      loai: 'doan',
      chu: 'Khi ăn đầu thăn ngoại tại Beeftown, bạn có thể nhờ nhân viên nướng giúp những miếng đầu và chỉ đâu là nắp, đâu là lõi [B2]. Bạn thử ăn một miếng chưa chấm sốt để cảm nhận vị thịt trước [B2].',
    },
    {
      loai: 'doan',
      chu: 'Bạn đọc thêm ở bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    { loai: 'muc', id: 'an-dau-than-ngoai-o-beeftown', chu: 'Ăn đầu thăn ngoại ở Beeftown thế nào?' },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn đọc nhãn, chọn khay đầu thăn ngoại tại quầy rồi cùng cả bàn tự nướng trên vỉ gas [B2]. Quầy thịt có đầu thăn ngoại, không có thăn ngoại [B2].',
    },
    {
      loai: 'doan',
      chu: 'Nếu thích vị thịt bò đậm hơn vị béo, bạn có thể thử nạc vai bò để so sánh [B2]. Nạc vai nằm ngay phía trước đầu thăn ngoại [B2].',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể xem ảnh ở trang [Các phần thịt bò](/phan-thit-bo) hoặc đọc thêm bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon). Bạn cũng có thể [đặt bàn](/dat-ban) trước khi đến.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Đầu thăn ngoại có phải ribeye không?',
          dap: 'Đầu thăn ngoại là tên tiếng Việt của ribeye, phần thịt lấy từ sườn dọc theo lưng bò [B2]. Còn thăn ngoại có tên tiếng Anh là striploin [Q140].',
        },
        {
          hoi: 'Phần nắp của đầu thăn ngoại là gì?',
          dap: 'Phần nắp là lớp thịt ôm quanh phần lõi của đầu thăn ngoại, tiếng Anh gọi là ribeye cap [Q125]. Phần nắp ăn rất mềm và béo thơm [Q140][B2].',
        },
        {
          hoi: 'Beeftown có thăn ngoại không?',
          dap: 'Quầy thịt của Beeftown có đầu thăn ngoại (ribeye), không có thăn ngoại (striploin) [B2].',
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
      ma: 'K30',
      tieuDe: 'Ranking of Beef Muscles for Tenderness',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Calkins và Sullivan, Đại học Nebraska, Cattlemen's Beef Board",
      nam: 2007,
      lienKet: 'https://beefresearch.org/resources/product-quality/fact-sheets/ranking-of-beef-muscles-for-tenderness',
    },
    {
      ma: 'K31',
      tieuDe: 'Palatability of beef chuck, loin, and round muscles from three USDA quality grades',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Nyquist và cộng sự, Journal of Animal Science 96(10)',
      nam: 2018,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6162571/',
    },
    {
      ma: 'K32',
      tieuDe: 'Meat Tenderness Characteristics of Ten Major Muscles from Hanwoo Steers according to Quality Grades of Carcasses',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Lee và cộng sự, Korean Journal for Food Science of Animal Resources 37(4)',
      nam: 2017,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5599580/',
    },
    {
      ma: 'K121',
      tieuDe: 'Evaluation of the contribution of tenderness, juiciness, and flavor to the overall consumer beef eating experience',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "O'Quinn và cộng sự, Translational Animal Science 2(1)",
      nam: 2018,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7200910',
    },
    {
      ma: 'Q45',
      tieuDe: 'Cook to a Safe Minimum Internal Temperature',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov, Chính phủ Mỹ',
      nam: 2024,
      lienKet: 'https://www.foodsafety.gov/print/pdf/node/10',
    },
    {
      ma: 'Q125',
      tieuDe: 'Institutional Meat Purchase Specifications, Fresh Beef Series 100',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA AMS), bản dự thảo',
      nam: 2020,
      lienKet: 'https://www.ams.usda.gov/sites/default/files/media/IMPS100SeriesDraft2020.pdf',
    },
    {
      ma: 'Q130',
      tieuDe: '누리궁금증 Q&A',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: '축산물품질평가원 (KAPE), Hàn Quốc',
      nam: 2017,
      lienKet: 'https://koreascience.or.kr/article/JAKO201767551546221.pdf',
    },
    {
      ma: 'Q138',
      tieuDe: '소고기 부위의 명칭과 용도',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'Michelin Guide Seoul',
      nam: 2019,
      lienKet: 'https://guide.michelin.com/kr/ko/article/features/%EC%86%8C-%EB%B6%80%EC%9C%84%EC%9D%98-%EB%AA%85%EC%B9%AD%EA%B3%BC-%EC%9A%A9%EB%8F%84',
    },
    {
      ma: 'Q139',
      tieuDe: '다양한 매력의 한우 등심, 취향별로 제대로 고르는 법은?',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'Newsis',
      nam: 2024,
      lienKet: 'https://www.newsis.com/view/NISX20240507_0002725639',
    },
    {
      ma: 'Q140',
      tieuDe: 'Ribeye Roll; Ribeye Steak; Ribeye Cap Steak; Strip Loin; Strip Steak; Grilling time guidelines',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner, Beef Checkoff (NCBA)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cuts/cut/2882/strip-steak-boneless',
    },
    {
      ma: 'Q142',
      tieuDe: 'Ribeye Steak',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Animal & Food Sciences, Đại học Kentucky',
      nam: 2026,
      lienKet: 'https://afs.ca.uky.edu/livestock/beef/retail-cuts/ribeye-steak',
    },
  ],
};
