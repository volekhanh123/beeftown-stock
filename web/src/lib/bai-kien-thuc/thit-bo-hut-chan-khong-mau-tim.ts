/**
 * bai-8-mau-tim (/kien-thuc/thit-bo-hut-chan-khong-mau-tim)
 * Khánh duyệt chữ ngày 23/12/2026 ("Duyệt cả 5 bài"). Chữ: Claude viết nháp (22/12/2026), GPT-6.3-Astra viết lại hai lần qua cầu nối trên KiG1416 (lần 2 ngày
 * 23/12: dễ hiểu hơn, hợp GEO, không tên cơ quan hay nghiên cứu trong câu), Claude soát số, nguồn và các ý an toàn (23/12).
 * Sửa chữ thì bỏ `duyet` và xin Khánh duyệt lại bản mới. ngayDang theo lịch đăng 26/12/2026 đến 07/01/2027. Ảnh chính: ảnh mạng có giấy phép dùng thương mại không cần ghi tên (Khánh 24/12/2026 "Có thể tìm ảnh mạng, không
 * cần ghi minh hoạ nhé", "Tìm ảnh"), thư mục public/anh-bai; nguồn ở web/cong-cu/anh/NGUON-ANH-BAI.md. Đổi ảnh không đổi chữ bài.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-hut-chan-khong-mau-tim',
  tieuDe: 'Thịt bò hút chân không màu tím có sao không? Màu, nước đỏ và mùi khi mở túi',
  moTa: 'Thịt bò hút chân không có màu đỏ tím là bình thường. Tìm hiểu khi nào thịt đỏ lại, vì sao túi có nước đỏ và cách nhận biết thịt hư.',
  sapo: 'Thịt bò tươi có màu đỏ tím trong túi hút chân không là bình thường [Q63]. Sau khi bạn mở túi, thịt bò thường đỏ tươi trở lại trong khoảng 15 đến 30 phút [Q63][V63]. Nước đỏ trong túi là nước tự nhiên của thịt lẫn chất đạm, không phải máu [Q63].',
  ngayDang: '2026-12-30',
  ngaySua: '2026-12-30',
  duyet: { ngay: '2026-12-23', loi: 'Duyệt cả 5 bài' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-hut-chan-khong',
    khung: '3x2',
    alt: 'Một miếng thịt bò sống nằm trong túi hút chân không trong suốt, mặt thịt đỏ có chỗ sẫm màu hơn, trên túi đọng vài giọt nước.',
    nguonAnh: { tacGia: 'Toxic Smoker', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/raw-marbled-steak-vacuum-sealed-in-plastic-TDwxg8i8lfE', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'vi-sao-thit-bo-trong-tui', chu: 'Vì sao thịt bò trong túi hút chân không có màu tím?' },
    {
      loai: 'doan',
      chu: 'Thịt bò trong túi hút chân không có màu đỏ tím vì thịt không tiếp xúc với không khí [Q63]. Myoglobin là chất đạm tạo nên phần lớn màu đỏ của thịt bò [Q62]. Màu của chất đạm này thay đổi tùy vào lượng oxy tiếp xúc với thịt [K60][Q62].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Ba màu của thịt bò tươi',
        cot: ['Màu thịt', 'Khi nào thịt có màu này?'],
        hang: [
          ['Đỏ tím', 'Khi thịt không tiếp xúc với không khí, như trong túi hút chân không'],
          ['Đỏ tươi', 'Khi thịt tiếp xúc với không khí'],
          ['Nâu', 'Khi chất đạm tạo màu đỏ cho thịt bị oxy hóa'],
        ],
        nguon: ['K60', 'Q62'],
      },
    },
    {
      loai: 'doan',
      chu: 'Thịt bò có màu đỏ sẫm hoặc tím trong túi hút chân không vẫn có thể ăn được [Q67]. Chỉ nhìn màu thịt, bạn chưa thể biết thịt đã hư hay chưa [Q62].',
    },
    { loai: 'muc', id: 'mo-tui-hut-chan-khong-bao', chu: 'Mở túi hút chân không bao lâu thì thịt bò đỏ lại?' },
    {
      loai: 'doan',
      chu: 'Thịt bò thường đỏ tươi trở lại khoảng 15 đến 30 phút sau khi bạn mở túi hút chân không [Q63][V63]. Màu thịt thay đổi nhiều nhất trong giờ đầu tiên khi tiếp xúc với không khí [K61].',
    },
    {
      loai: 'doan',
      chu: 'Khi mở túi, bạn lấy thịt ra đĩa rồi đặt vào ngăn mát tủ lạnh. Sau khoảng 15 đến 30 phút, bạn xem lại màu thịt.',
    },
    { loai: 'muc', id: 'nuoc-do-trong-tui-thit-bo', chu: 'Nước đỏ trong túi thịt bò hút chân không có phải là máu không?' },
    {
      loai: 'doan',
      chu: 'Nước đỏ trong túi thịt bò là nước tự nhiên của thịt lẫn chất đạm, không phải máu [Q63]. Chất đạm tạo màu đỏ cho thịt cũng làm phần nước trong túi có màu đỏ [Q64].',
    },
    {
      loai: 'doan',
      chu: 'Khi giết mổ, người ta đã rút máu ra nên trong thịt chỉ còn rất ít máu [Q63].',
    },
    { loai: 'muc', id: 'thit-bo-co-mui-hoi-la', chu: 'Thịt bò có mùi hơi lạ khi vừa mở túi hút chân không có sao không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò vừa mở túi có mùi hơi ngọt hoặc hơi giống phô mai thường vẫn bình thường [Q65]. Mùi này thường gọi là mùi bí, có thể gặp khi thịt để lâu trong túi hút chân không [Q65].',
    },
    {
      loai: 'doan',
      chu: 'Mùi bí có thể tan hết sau 20 phút khi thịt tiếp xúc với không khí [Q65]. Nếu mùi lạ vẫn còn và bề mặt thịt dính tay hoặc nhớt, bạn đừng dùng [Q62].',
    },
    { loai: 'muc', id: 'lam-sao-biet-thit-bo-hut', chu: 'Làm sao biết thịt bò hút chân không đã hư?' },
    {
      loai: 'doan',
      chu: 'Thịt bò hút chân không có thể đã hư nếu mùi lạ không tan và bề mặt thịt dính tay hoặc nhớt [Q62]. Bạn cũng nên kiểm tra túi đựng và hạn dùng trên bao bì.',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Thịt vẫn có mùi lạ sau khi mở túi một lúc, sờ vào thấy dính tay hoặc nhớt [Q62].',
        'Túi phồng căng vì có khí, bên trong có nhiều nước [K63].',
        'Túi bị rách, hở hoặc phồng lên [V63].',
        'Thịt đã quá hạn dùng ghi trên bao bì [Q67].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Thịt bò đổi màu chưa chắc đã hư [Q62]. Bạn hãy xem cả mùi thịt, độ dính của bề mặt thịt và hạn dùng.',
    },
    { loai: 'muc', id: 'thit-bo-hut-chan-khong-de', chu: 'Thịt bò hút chân không để được bao lâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò hút chân không chưa mở túi có hạn dùng ghi trên bao bì [Q67]. Bạn hãy bảo quản thịt theo hướng dẫn trên túi và dùng trước khi hết hạn [Q67].',
    },
    {
      loai: 'doan',
      chu: 'Sau khi mở túi, bạn nên dùng thịt bò trong 3 đến 5 ngày [Q63]. Trong thời gian này, bạn để thịt trong ngăn mát tủ lạnh ở 4,4°C trở xuống [Q63].',
    },
    { loai: 'muc', id: 'thit-bo-o-beeftown-duoc-dong', chu: 'Thịt bò ở Beeftown được đóng gói thế nào?' },
    {
      loai: 'doan',
      chu: 'Beeftown chia thịt bò thành từng phần rồi bọc màng ôm sát khay [B1]. Trước khi chia phần, quán ủ ướt thịt bò mát ở nhiệt độ được kiểm soát [B1].',
    },
    {
      loai: 'doan',
      chu: 'Trên khay thịt có tem ghi nhiệt độ bảo quản và hạn dùng [B1]. Bạn cứ làm theo hướng dẫn trên tem [B1].',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể tìm hiểu thêm về cách ủ ướt trong túi hút chân không ở bài [Ủ ướt thịt bò là gì?](/kien-thuc/u-uot-thit-bo-la-gi).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Thịt bò ngả nâu còn ăn được không?',
          dap: 'Thịt bò ngả nâu chưa chắc đã hư [Q63]. Sau khoảng 5 ngày trong ngăn mát, thịt có thể ngả nâu do chất đạm tạo màu cho thịt thay đổi [Q63]. Nếu thịt ngả nâu, có mùi lạ và dính tay thì bạn đừng dùng [Q63].',
        },
        {
          hoi: 'Mở túi hút chân không mà thịt bò vẫn tím thì phải làm sao?',
          dap: 'Nếu thịt bò vẫn tím sau khi mở túi, bạn để thịt ra đĩa trong ngăn mát thêm một lúc. Màu thịt bò thay đổi nhiều nhất trong giờ đầu tiên khi tiếp xúc với không khí [K61].',
        },
        {
          hoi: 'Thịt bò sau khi mở túi hút chân không để được mấy ngày?',
          dap: 'Sau khi mở túi hút chân không, bạn nên dùng thịt bò trong 3 đến 5 ngày [Q63]. Bạn nhớ giữ thịt trong ngăn mát tủ lạnh ở 4,4°C trở xuống [Q63].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'K60',
      tieuDe: 'Investigation of muscle-specific beef color stability at different ultimate pHs',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Wu và cộng sự, Asian-Australasian Journal of Animal Sciences, tập 33',
      nam: 2020,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7649401/',
    },
    {
      ma: 'K61',
      tieuDe: 'Current research in meat color',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Mancini và Hunt, Meat Science, tập 71',
      nam: 2005,
      lienKet: 'https://meatscience.org/docs/default-source/publications-resources/rmc/2005/current-research-in-meat-color.pdf',
    },
    {
      ma: 'K63',
      tieuDe: 'Relevant Aspects of Clostridium estertheticum as a Specific Spoilage Organism of Vacuum-Packed Meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Wambui và Stephan, Microorganisms, tập 7',
      nam: 2019,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6560419/',
    },
    {
      ma: 'Q62',
      tieuDe: 'The Color of Meat and Poultry',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2013,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/color-meat-and-poultry',
    },
    {
      ma: 'Q63',
      tieuDe: 'Beef from Farm to Table',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2024,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat-catfish/beef-farm-table',
    },
    {
      ma: 'Q64',
      tieuDe: 'Ground Beef Basics: Navigating Regulations and Misconceptions',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'SDSU Extension, Đại học Bang South Dakota',
      nam: 2023,
      lienKet: 'https://extension.sdstate.edu/sites/default/files/2023-05/P-00265.pdf',
    },
    {
      ma: 'Q65',
      tieuDe: 'Shelf-life of chilled vacuum packed beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia (báo cáo A.MFS.0166)',
      nam: 2011,
      lienKet: 'https://mla.com.au/contentassets/1fd4a8f2f4034aacb7957e3a5619d5ea/a.mfs.0166_final_report.pdf',
    },
    {
      ma: 'Q67',
      tieuDe: 'Modified atmosphere and vacuum packaging of food',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Ministry for Primary Industries, New Zealand',
      nam: 2021,
      lienKet: 'https://www.mpi.govt.nz/food-safety-home/safe-eat/modified-atmosphere-and-vacuum-packaging-of-food',
    },
    {
      ma: 'V63',
      tieuDe: 'Bài blog về cách đóng gói thịt',
      noiPhatHanh: 'CSIRO, Úc',
      nam: 2016,
      lienKet: 'https://blog.csiro.au/?p=25354',
    },
    {
      ma: 'B1',
      tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
