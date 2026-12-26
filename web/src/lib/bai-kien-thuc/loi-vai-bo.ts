/**
 * bai-11-loi-vai-bo (/kien-thuc/loi-vai-bo)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 31/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'loi-vai-bo',
  tieuDe: 'Lõi vai bò là gì? Lõi vai bò Mỹ khác gì?',
  moTa: 'Lõi vai bò (flat iron) là phần thịt mềm chỉ sau thăn nội. Tìm hiểu cách phân biệt lõi vai nguyên gân và các hạng thịt bò Mỹ Prime, Choice, Select.',
  sapo: 'Lõi vai bò (flat iron) là phần thịt gần xương bả vai, đã lọc bỏ dải gân ở giữa [B2][Q125]. Khi lọc hết gân, lõi vai bò mềm chỉ sau thăn nội [Q124]. Lõi vai bò Mỹ lấy từ bò nuôi ở Mỹ, còn các hạng Prime, Choice, Select giúp bạn biết thịt nhiều hay ít vân mỡ [Q129].',
  ngayDang: '2026-12-26',
  ngaySua: '2026-12-26',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-loi-vai',
    khung: '3x2',
    alt: 'Một miếng lõi vai bò sống nguyên tấm trên nền xám nhạt, mặt thịt đỏ có vân mỡ mảnh và một đường gân chạy giữa.',
    nguonAnh: { tacGia: 'BlackRiv', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://pixabay.com/photos/flat-iron-steak-seemed-beef-meat-3072106/', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'loi-vai-bo-la-phan-nao', chu: 'Lõi vai bò là phần nào của con bò?' },
    {
      loai: 'doan',
      chu: 'Lõi vai bò nằm sâu trong phần vai, gần xương bả vai ở chân trước [B2][Q121]. Giữa khối thịt có một dải gân dai chạy dọc từ đầu này đến đầu kia [Q121].',
    },
    {
      loai: 'doan',
      chu: 'Người pha thịt xẻ dọc theo dải gân để tách khối thịt làm đôi rồi lọc bỏ gân [Q128]. Cách lọc này khá giống lúc bạn lọc phi lê cá [Q121]. Hai miếng thịt dẹt còn lại chính là lõi vai bò [B2].',
    },
    { loai: 'muc', id: 'flat-iron-top-blade-va-oyster', chu: 'Flat iron, top blade và oyster blade có phải là một?' },
    {
      loai: 'doan',
      chu: 'Flat iron, top blade và oyster blade đều là tên gọi của cùng một phần thịt vai bò [Q125][Q127]. Tên gọi khác nhau tùy nơi và tùy miếng thịt còn gân hay đã lọc gân [Q125][Q127].',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Top blade là phần thịt còn nguyên dải gân giữa [Q125].',
        'Flat iron là phần thịt đã lọc bỏ dải gân giữa [Q125].',
        'Oyster blade là tên người Úc dùng để gọi phần thịt này [Q127].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn sẽ thấy flat iron được gọi là lõi vai bò, còn oyster blade hay top blade là lõi vai bò nguyên gân [B2].',
    },
    { loai: 'muc', id: 'loi-vai-bo-co-mem-khong', chu: 'Lõi vai bò có mềm không?' },
    {
      loai: 'doan',
      chu: 'Lõi vai bò đã lọc gân là phần thịt mềm thứ hai trên con bò, chỉ sau thăn nội [Q120][Q124]. Khi ăn thử các phần thịt vai, thăn và đùi nấu chín vừa, người ăn xếp lõi vai vào nhóm mềm nhất, mọng nước nhất và hợp khẩu vị nhất [K31].',
    },
    {
      loai: 'doan',
      chu: 'Lõi vai bò tương đối ít béo, vị béo nhẹ hơn [đầu thăn ngoại](/kien-thuc/dau-than-ngoai-va-than-ngoai) [B2]. Nếu thích vị thịt bò đậm hơn, bạn có thể chọn [diềm thăn bò](/kien-thuc/diem-than-bo) [B2].',
    },
    { loai: 'muc', id: 'mieng-flat-iron-ra-doi-the', chu: 'Miếng flat iron ra đời thế nào?' },
    {
      loai: 'doan',
      chu: 'Miếng flat iron ra đời khi người ta tìm ra cách lọc bỏ dải gân dai giữa khối thịt vai bò [Q121][Q124].',
    },
    {
      loai: 'doan',
      chu: 'Ban đầu, người ta xem xét từng phần thịt ở vai và đùi bò để tìm những miếng ngon còn bị bỏ phí [Q123]. Hóa ra thịt ở hai bên dải gân vai rất mềm [Q124]. Khi đã có cách lọc bỏ gân, miếng flat iron dần được bán rộng rãi [Q124].',
    },
    { loai: 'muc', id: 'loi-vai-bo-va-loi-vai', chu: 'Lõi vai bò và lõi vai bò nguyên gân khác nhau thế nào?' },
    {
      loai: 'doan',
      chu: 'Lõi vai bò đã lọc hết gân giữa, còn lõi vai bò nguyên gân có một đường gân dai ở giữa mỗi lát thịt [B2]. Phần thịt hai bên đường gân vẫn mềm và tương đối ít béo [B2].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Lõi vai bò và lõi vai bò nguyên gân',
        cot: ['', 'Lõi vai bò', 'Lõi vai bò nguyên gân'],
        hang: [
          ['Tên tiếng Anh', 'Flat iron', 'Oyster blade, top blade'],
          ['Dải gân giữa', 'Đã lọc bỏ', 'Mỗi lát thịt đều có một đường gân'],
          ['Cảm giác khi ăn', 'Ít béo, không vướng gân', 'Thịt hai bên ít béo, đường gân giữa dai hơn'],
          ['Hợp với ai', 'Bạn thích thịt ít béo, không muốn nhai gân', 'Bạn thích thịt ít béo, không ngại nhai gân'],
        ],
        nguon: ['B2'],
      },
    },
    {
      loai: 'doan',
      chu: 'Nếu chọn lõi vai bò nguyên gân, bạn có thể hỏi nhân viên ở quầy xem thịt trong khay được cắt thế nào [B2].',
    },
    { loai: 'muc', id: 'loi-vai-bo-my-la-gi', chu: 'Lõi vai bò Mỹ là gì? Prime, Choice, Select nghĩa là gì?' },
    {
      loai: 'doan',
      chu: 'Lõi vai bò Mỹ là phần lõi vai lấy từ bò nuôi ở Mỹ. Muốn biết thịt nhiều hay ít vân mỡ, bạn xem trên bao bì có ghi hạng Prime, Choice hay Select không [Q129].',
    },
    {
      loai: 'doan',
      chu: 'Vân mỡ là những sợi mỡ nhỏ nằm xen trong thớ thịt [Q129]. Thịt có nhiều vân mỡ thường thơm hơn, mọng nước hơn và mềm hơn [Q129].',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Prime có nhiều vân mỡ nhất trong ba hạng, lấy từ bò non được nuôi tốt [Q129].',
        'Choice là thịt có chất lượng cao, ít vân mỡ hơn Prime [Q129].',
        'Select có chất lượng đồng đều, thường nhiều nạc hơn Prime và Choice [Q129].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Ở Mỹ, việc chấm hạng thịt bò là tự nguyện và có thu phí [Q129]. Vì vậy, bạn cũng có thể gặp những miếng thịt bò Mỹ không ghi hạng trên bao bì [Q129].',
    },
    { loai: 'muc', id: 'nuong-loi-vai-bo-the-nao', chu: 'Nướng lõi vai bò thế nào cho mềm?' },
    {
      loai: 'doan',
      chu: 'Lõi vai bò dễ khô khi nướng quá chín, nên bạn chuyển thịt ra rìa vỉ khi thịt đã chín [B2]. Nếu cứ để ở giữa vỉ, miếng thịt sẽ tiếp tục chín [B2].',
    },
    {
      loai: 'doan',
      chu: 'Với thịt bò nguyên miếng, bạn cần nướng đến khi giữa miếng thịt đạt 63°C rồi để thịt nghỉ 3 phút [Q45]. Bạn đọc thêm ở bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn đọc nhãn, chọn khay thịt bọc màng ôm sát tại quầy rồi cùng cả bàn nướng trên vỉ gas [B2]. Nhân viên có thể nướng giúp những miếng đầu, bạn nhớ nói trước mức chín mình thích [B2].',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể xem ảnh ở trang [Các phần thịt bò](/phan-thit-bo) hoặc so sánh thêm ở bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon). Bạn cũng có thể [đặt bàn](/dat-ban) trước khi đến.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Lõi vai bò có dai không?',
          dap: 'Lõi vai bò đã lọc gân thuộc nhóm phần thịt mềm nhất của con bò [K30][Q124]. Nếu ăn lõi vai bò nguyên gân, bạn sẽ gặp một đường gân dai ở giữa mỗi lát thịt [B2].',
        },
        {
          hoi: '부채살 là phần gì?',
          dap: '부채살 (buchaesal) là tên tiếng Hàn của một phần thịt bò thuộc nhóm chân trước [Q131]. Ở Beeftown, 부채살 là lõi vai bò nguyên gân, còn lõi vai bò đã lọc gân gọi là 플랫아이언 [B2].',
        },
        {
          hoi: 'Flat iron có phải top blade không?',
          dap: 'Flat iron là top blade đã lọc bỏ dải gân giữa [Q125]. Ở Beeftown, top blade còn nguyên gân được gọi là lõi vai bò nguyên gân [B2].',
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
      ma: 'Q45',
      tieuDe: 'Cook to a Safe Minimum Internal Temperature',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov, Chính phủ Mỹ',
      nam: 2024,
      lienKet: 'https://www.foodsafety.gov/print/pdf/node/10',
    },
    {
      ma: 'Q120',
      tieuDe: 'Flat Iron Steak; Top Blade',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner, Beef Checkoff (NCBA)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cuts/cut/44448/top-blade',
    },
    {
      ma: 'Q121',
      tieuDe: "Researchers Say New Steak's a Hit With Consumers",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'UF/IFAS News, Đại học Florida',
      nam: 2007,
      lienKet: 'https://blogs.ifas.ufl.edu/news/2007/11/28/researchers-say-new-steaks-a-hit-with-consumers',
    },
    {
      ma: 'Q123',
      tieuDe: 'Muscle Profiling',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Calkins, Range Beef Cow Symposium XVII, Đại học Nebraska',
      nam: 2001,
      lienKet: 'https://digitalcommons.unl.edu/rangebeefcowsymp/102',
    },
    {
      ma: 'Q124',
      tieuDe: 'Muscle Profiling (fact sheet)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Beef Checkoff',
      nam: 2020,
      lienKet: 'https://beefresearch.org/resources/product-quality/fact-sheets/muscle-profiling',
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
      ma: 'Q127',
      tieuDe: 'MSA Eating Quality Guide to Beef Subprimals',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia',
      nam: 2018,
      lienKet: 'https://www.mla.com.au/globalassets/mla-corporate/marketing-beef-and-lamb/documents/beef-cuts_poster-a3_press.pdf',
    },
    {
      ma: 'Q128',
      tieuDe: 'Feather, split and fully trimmed (Infraspinatus)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'AHDB, Anh',
      nam: 2026,
      lienKet: 'https://ahdb.org.uk/feather-split-and-fully-trimmed-infraspinatus',
    },
    {
      ma: 'Q129',
      tieuDe: 'Beef Grading Shields; Understanding USDA beef grades; Understanding Meat Grading',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA AMS',
      nam: 2026,
      lienKet: 'https://www.ams.usda.gov/node/6532',
    },
    {
      ma: 'Q131',
      tieuDe: '소·돼지 식육의 표시방법 및 부위 구분기준',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'Bộ An toàn Thực phẩm và Dược phẩm Hàn Quốc, thông báo 2015/103',
      nam: 2015,
      lienKet: 'https://www.easylaw.go.kr/CSA/template/hwp/csm/1011/4-3-3-1/parsed/content.view.html',
    },
  ],
};
