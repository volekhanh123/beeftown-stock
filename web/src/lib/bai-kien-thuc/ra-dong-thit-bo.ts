/**
 * bai-7-ra-dong (/kien-thuc/ra-dong-thit-bo)
 * Khánh duyệt chữ ngày 23/12/2026 ("Duyệt cả 5 bài"). Chữ: Claude viết nháp (22/12/2026), GPT-6.3-Astra viết lại hai lần qua cầu nối trên KiG1416 (lần 2 ngày
 * 23/12: dễ hiểu hơn, hợp GEO, không tên cơ quan hay nghiên cứu trong câu), Claude soát số, nguồn và các ý an toàn (23/12).
 * Sửa chữ thì bỏ `duyet` và xin Khánh duyệt lại bản mới. ngayDang theo lịch đăng 26/12/2026 đến 07/01/2027. Ảnh chính dùng lại ảnh đã dựng (không thêm byte ảnh).
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'ra-dong-thit-bo',
  tieuDe: 'Rã đông thịt bò thế nào cho đúng? Thịt đông lạnh có kém thịt mát không',
  moTa: 'Bạn có thể rã đông thịt bò trong ngăn mát, bằng nước lạnh hoặc lò vi sóng. Mỗi cách mất bao lâu? Làm sao để thịt ít mất nước?',
  sapo: 'Cách an toàn nhất để rã đông thịt bò là để thịt trong ngăn mát tủ lạnh ở 4,4°C trở xuống [Q90]. Nếu cần nhanh hơn, bạn ngâm túi thịt kín trong nước lạnh và thay nước mỗi 30 phút [Q90]. Bạn cần nấu thịt bò ngay sau khi rã đông bằng nước lạnh hoặc lò vi sóng [Q90].',
  ngayDang: '2026-12-29',
  ngaySua: '2026-12-29',
  duyet: { ngay: '2026-12-23', loi: 'Duyệt cả 5 bài' },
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
    { loai: 'muc', id: 'thit-bo-dong-lanh-khac-thit', chu: 'Thịt bò đông lạnh khác thịt bò mát ở điểm nào?' },
    {
      loai: 'doan',
      chu: 'Thịt bò đông lạnh được cấp đông đến khi giữa miếng thịt đạt âm 12°C hoặc thấp hơn [V3]. Với thịt bò mát, nhiệt độ giữa miếng thịt phải xuống dưới 7°C trong vòng 48 giờ sau khi mổ [V2]. Khi vận chuyển, thịt bò mát được giữ ở 0°C đến 4°C [V2].',
    },
    {
      loai: 'doan',
      chu: 'Thịt bò mát không cần rã đông nên cũng không mất nước ở bước này. Bạn có thể xem cách phân biệt thịt nóng, thịt mát và thịt đông lạnh trong bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi).',
    },
    { loai: 'muc', id: 'cap-dong-co-lam-thit-bo', chu: 'Cấp đông có làm thịt bò kém ngon không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò có thể kém ngon đi tùy cách bạn cấp đông và rã đông. Khi thịt đông lại, nước trong thớ thịt đóng thành những tinh thể đá có thể làm thủng vách tế bào [K56].',
    },
    {
      loai: 'doan',
      chu: 'Cấp đông nhanh tạo ra những tinh thể đá nhỏ nên thớ thịt ít bị hư hại [K57]. Cấp đông chậm tạo ra những tinh thể đá lớn hơn, làm hỏng nhiều thớ thịt hơn [K57].',
    },
    {
      loai: 'doan',
      chu: 'Khi rã đông, thịt bò luôn chảy ra một ít nước [K57]. Bạn càng cấp đông rồi rã đông nhiều lần, thịt càng mất nhiều nước [K56].',
    },
    { loai: 'muc', id: 'co-may-cach-ra-dong-thit', chu: 'Có mấy cách rã đông thịt bò an toàn?' },
    {
      loai: 'doan',
      chu: 'Bạn có thể rã đông thịt bò an toàn bằng ba cách [Q90]. Bạn để thịt trong ngăn mát tủ lạnh, ngâm túi thịt kín trong nước lạnh hoặc dùng lò vi sóng [Q90].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Ba cách rã đông thịt bò',
        cot: ['Cách rã đông', 'Mất bao lâu?', 'Rã đông xong thì làm gì?'],
        hang: [
          ['Ngăn mát tủ lạnh', 'Gói khoảng 450 g mất cả ngày', 'Có thể để steak trong ngăn mát thêm 3 đến 5 ngày hoặc cấp đông lại'],
          ['Ngâm nước lạnh', 'Gói khoảng 450 g mất 1 giờ hoặc ít hơn', 'Nấu ngay'],
          ['Lò vi sóng', 'Nhanh nhất', 'Nấu ngay'],
        ],
        nguon: ['Q90'],
      },
    },
    {
      loai: 'danh-sach',
      muc: [
        'Ngăn mát tủ lạnh. Bạn để thịt bò trong ngăn mát ở 4,4°C trở xuống [Q90]. Với miếng thịt lớn, bạn cần tính ít nhất 24 giờ cho mỗi khoảng 2,3 kg thịt [Q90]. Bạn có thể cấp đông lại thịt chưa nấu, nhưng thịt sẽ kém ngon đi một chút [Q90].',
        'Ngâm nước lạnh. Bạn cho thịt bò vào túi kín, ngâm trong nước máy lạnh và thay nước mỗi 30 phút [Q90]. Nếu túi bị rò, thịt có thể nhiễm khuẩn và ngấm nước [Q90]. Gói thịt từ 1,4 kg đến 1,8 kg cần 2 đến 3 giờ để rã đông [Q90].',
        'Lò vi sóng. Khi rã đông bằng lò vi sóng, một số chỗ trên miếng thịt bò có thể ấm lên và chín một phần [Q90]. Vì vậy, bạn cần nấu thịt ngay khi rã đông xong [Q90].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Nếu rã đông bằng nước lạnh, bạn cũng cần nấu thịt bò ngay [Q90]. Với cả cách ngâm nước lạnh và dùng lò vi sóng, bạn phải nấu chín thịt trước khi cấp đông lại [Q90].',
    },
    { loai: 'muc', id: 'vi-sao-khong-nen-ra-dong', chu: 'Vì sao không nên rã đông thịt bò trên bàn bếp?' },
    {
      loai: 'doan',
      chu: 'Rã đông thịt bò trên bàn bếp khiến lớp ngoài ấm lên khi giữa miếng thịt vẫn còn đông cứng [Q90]. Vi khuẩn sinh sôi nhanh khi nhiệt độ lớp ngoài nằm trong khoảng 4,4°C đến 60°C [Q90].',
    },
    {
      loai: 'doan',
      chu: 'Bạn không nên để thịt bò ở nhiệt độ phòng quá 2 giờ [Q90]. Bạn cũng đừng dùng nước nóng để rã đông thịt bò [Q90].',
    },
    {
      loai: 'doan',
      chu: 'Thịt bò để quá lâu ở nhiệt độ phòng còn mất nhiều nước hơn so với khi rã đông trong ngăn mát [K55].',
    },
    { loai: 'muc', id: 'thit-bo-con-dong-da-co', chu: 'Thịt bò còn đông đá có nấu ngay được không?' },
    {
      loai: 'doan',
      chu: 'Bạn có thể nấu thịt bò còn đông đá mà vẫn an toàn [Q90]. Thịt bò còn đông đá cần nấu lâu hơn khoảng 50% so với thịt đã rã đông hoặc thịt tươi [Q90].',
    },
    { loai: 'muc', id: 'thit-bo-de-duoc-bao-lau', chu: 'Thịt bò để được bao lâu trong ngăn mát và tủ đông?' },
    {
      loai: 'doan',
      chu: 'Steak bò tươi để được 3 đến 5 ngày trong ngăn mát ở 4°C trở xuống [Q91]. Cũng ở nhiệt độ này, thịt bò xay chỉ để được 1 đến 2 ngày [Q91].',
    },
    {
      loai: 'doan',
      chu: 'Trong tủ đông ở âm 18°C trở xuống, steak bò tươi giữ được chất lượng trong 4 đến 12 tháng [Q91]. Quá thời gian này, thịt không nhất thiết đã mất an toàn [Q91].',
    },
    { loai: 'muc', id: 'thit-bo-mat-o-beeftown-co', chu: 'Thịt bò mát ở Beeftown có cần rã đông không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò ở Beeftown không cần rã đông vì quán dùng thịt mát, không qua cấp đông [B1]. Khi mua khay thịt ở Beeftown, bạn để thịt trong ngăn mát ở nhiệt độ ghi trên tem [B1]. Bạn đừng cho thịt vào ngăn đá và nhớ dùng trước hạn in trên tem [B1].',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Thịt bò rã đông xong có cấp đông lại được không?',
          dap: 'Bạn có thể cấp đông lại thịt bò đã rã đông trong ngăn mát, nhưng thịt sẽ kém ngon đi một chút [Q90]. Nếu rã đông bằng nước lạnh hoặc lò vi sóng, bạn phải nấu chín thịt rồi mới cấp đông lại [Q90].',
        },
        {
          hoi: 'Có nên ngâm thịt bò đông lạnh vào nước nóng cho nhanh không?',
          dap: 'Bạn không nên dùng nước nóng để rã đông thịt bò [Q90]. Hãy ngâm túi thịt kín trong nước lạnh và thay nước mỗi 30 phút [Q90].',
        },
        {
          hoi: 'Vì sao thịt bò chảy nhiều nước đỏ khi rã đông?',
          dap: 'Nước đỏ chảy ra khi rã đông thịt bò là nước từ bên trong các tế bào cơ [K56]. Khi thịt đông lại, các tinh thể đá làm thủng vách tế bào khiến nước thoát ra lúc thịt tan đá [K56]. Thịt bò được cấp đông càng chậm thì càng mất nhiều nước khi rã đông [K56].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'K55',
      tieuDe: 'Effects of Thawing Conditions on the Physicochemical and Microbiological Quality of Thawed Beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Park và Kim, Preventive Nutrition and Food Science, tập 29',
      nam: 2024,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10987380/',
    },
    {
      ma: 'K56',
      tieuDe: 'Effect of Repeated Freeze-Thaw Cycles on Beef Quality and Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Rahman và cộng sự, Korean Journal for Food Science of Animal Resources, tập 34',
      nam: 2014,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4662152/',
    },
    {
      ma: 'K57',
      tieuDe: 'Assessing Individual Muscle Characteristics to Enhance Frozen-Thawed Meat Quality',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Im và cộng sự, Food Science of Animal Resources, tập 44',
      nam: 2024,
      lienKet: 'https://link.springer.com/10.5851/kosfa.2024.e39',
    },
    {
      ma: 'Q90',
      tieuDe: 'The Big Thaw: Safe Defrosting Methods',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2024,
      lienKet: 'https://www.fsis.usda.gov/es/node/3298',
    },
    {
      ma: 'Q91',
      tieuDe: 'Cold Food Storage Chart',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov, Bộ Y tế và Dịch vụ Nhân sinh Mỹ',
      nam: 2023,
      lienKet: 'https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts',
    },
    {
      ma: 'V2',
      tieuDe: 'TCVN 12429-2:2020 Thịt mát. Phần 2: Thịt trâu, bò',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
    },
    {
      ma: 'V3',
      tieuDe: 'TCVN 7047:2020 Thịt đông lạnh',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
    },
    {
      ma: 'B1',
      tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
