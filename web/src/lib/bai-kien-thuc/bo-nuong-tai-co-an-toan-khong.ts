/**
 * bai-5-muc-chin (/kien-thuc/bo-nuong-tai-co-an-toan-khong)
 * Khánh duyệt chữ ngày 23/12/2026 ("Duyệt cả 5 bài"). Chữ: Claude viết nháp (22/12/2026), GPT-6.3-Astra viết lại hai lần qua cầu nối trên KiG1416 (lần 2 ngày
 * 23/12: dễ hiểu hơn, hợp GEO, không tên cơ quan hay nghiên cứu trong câu), Claude soát số, nguồn và các ý an toàn (23/12).
 * Sửa chữ thì bỏ `duyet` và xin Khánh duyệt lại bản mới. ngayDang theo lịch đăng 26/12/2026 đến 07/01/2027. Ảnh chính: ảnh mạng có giấy phép dùng thương mại không cần ghi tên (Khánh 24/12/2026 "Có thể tìm ảnh mạng, không
 * cần ghi minh hoạ nhé", "Tìm ảnh"), thư mục public/anh-bai; nguồn ở web/cong-cu/anh/NGUON-ANH-BAI.md. Đổi ảnh không đổi chữ bài.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'bo-nuong-tai-co-an-toan-khong',
  tieuDe: 'Bò nướng tái có an toàn không? Nhiệt độ từng mức chín',
  moTa: 'Bò nướng tái có an toàn không? Xem nhiệt độ từng mức chín, cách đo bằng nhiệt kế và những ai nên ăn thịt bò chín kỹ.',
  sapo: 'Thịt bò nguyên miếng nướng tái thường ít có nguy cơ gây ngộ độc nếu bạn nướng xém đều mặt ngoài [Q47]. Mức an toàn được khuyến nghị là nướng đến khi giữa miếng thịt đạt 63°C rồi để thịt nghỉ 3 phút [Q45]. Thịt bò xay cần nấu tới 71°C, còn người dễ bị ngộ độc nên ăn thịt chín kỹ [Q45][Q50].',
  ngayDang: '2026-12-28',
  ngaySua: '2026-12-28',
  duyet: { ngay: '2026-12-23', loi: 'Duyệt cả 5 bài' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-bo-tai',
    khung: '4x5',
    alt: 'Miếng thịt bò nướng trong khay kim loại đen, các lát đã cắt cho thấy ruột thịt còn hồng và mặt ngoài xém nâu.',
    nguonAnh: { tacGia: 'Stu Moffat', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/sliced-meat-on-black-tray-FtS1PZ-cppw', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'bo-nuong-tai-co-an-toan', chu: 'Bò nướng tái có an toàn không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò nguyên miếng nướng tái thường ít có nguy cơ gây ngộ độc nếu bạn nướng xém đều mặt ngoài [Q47]. Vi khuẩn gây bệnh như E. coli thường bám ở mặt ngoài miếng thịt [Q47]. Khi mặt ngoài đủ nóng, những vi khuẩn này sẽ bị tiêu diệt [Q47].',
    },
    {
      loai: 'doan',
      chu: 'Tuy vậy, để ăn thịt bò nguyên miếng an toàn, bạn nên nướng đến khi phần giữa đạt 63°C [Q45]. Sau khi nhấc thịt khỏi bếp, bạn để thịt nghỉ 3 phút rồi mới cắt [Q45][Q50].',
    },
    { loai: 'muc', id: 'nhiet-do-o-giua-mieng-steak', chu: 'Nhiệt độ ở giữa miếng steak là bao nhiêu ở từng mức chín?' },
    {
      loai: 'doan',
      chu: 'Sau khi nghỉ, steak tái có nhiệt độ ở giữa là 52°C, còn steak tái vừa là 57°C [V41]. Steak chín vừa đạt 63°C, còn steak gần chín đạt 66°C [V41].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Nhiệt độ ở giữa miếng steak sau khi nghỉ theo từng mức chín',
        cot: ['Mức chín', 'Nhiệt độ ở giữa', 'Phần giữa miếng thịt trông thế nào?'],
        hang: [
          ['Tái (rare)', '52°C', 'Đỏ, còn mát'],
          ['Tái vừa (medium rare)', '57°C', 'Đỏ, ấm'],
          ['Chín vừa (medium)', '63°C', 'Hồng, ấm'],
          ['Gần chín (medium well)', '66°C', 'Hơi hồng'],
        ],
        nguon: ['V41'],
      },
    },
    {
      loai: 'doan',
      chu: 'Trong bảng này, mốc an toàn 63°C tương ứng với mức chín vừa, còn tái và tái vừa đều thấp hơn mốc này [V41][Q45]. Mỗi nơi có thể gọi tên mức chín hơi khác nhau. Nếu muốn biết chắc, bạn cứ hỏi nhiệt độ ở giữa miếng steak.',
    },
    { loai: 'muc', id: 'vi-sao-thit-bo-xay-can', chu: 'Vì sao thịt bò xay cần nấu chín hơn steak?' },
    {
      loai: 'doan',
      chu: 'Thịt bò xay cần nấu chín hơn steak vì khi xay, vi khuẩn từ mặt ngoài có thể lẫn vào tận giữa khối thịt [Q46]. Bạn cần nấu thịt bò xay tới 71°C [Q45].',
    },
    {
      loai: 'doan',
      chu: 'Khi dùng kim hoặc lưỡi dao để làm mềm thịt bò, vi khuẩn cũng có thể theo kim hoặc dao vào trong [Q48]. Với thịt bò làm mềm bằng cách này, bạn cần nấu đến khi phần giữa đạt 63°C rồi để thịt nghỉ ít nhất 3 phút [Q47].',
    },
    { loai: 'muc', id: 'nhung-ai-nen-an-thit-bo', chu: 'Những ai nên ăn thịt bò chín kỹ?' },
    {
      loai: 'doan',
      chu: 'Người từ 65 tuổi trở lên, trẻ dưới 5 tuổi, người có hệ miễn dịch yếu và phụ nữ mang thai nên ăn thịt bò chín kỹ [Q50][Q51]. Những người này dễ bị ngộ độc thực phẩm hơn khi ăn thịt sống hoặc chưa đủ chín [Q50][Q51].',
    },
    {
      loai: 'doan',
      chu: 'Nếu đi ăn cùng người thuộc các nhóm trên, bạn có thể nướng riêng phần thịt của họ. Như vậy, bạn dễ canh cho phần thịt ấy chín kỹ hơn.',
    },
    { loai: 'muc', id: 'lam-sao-de-biet-thit-bo', chu: 'Làm sao để biết thịt bò đã đủ chín?' },
    {
      loai: 'doan',
      chu: 'Bạn có thể dùng nhiệt kế để kiểm tra nhiệt độ ở giữa miếng thịt bò [V42]. Chỉ nhìn màu thịt, bạn không thể biết chắc thịt đã đủ chín và an toàn để ăn chưa [Q50]. Chẳng hạn, thịt bò xay có thể chuyển sang màu nâu khi chưa đạt nhiệt độ an toàn [Q49].',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Cắm nhiệt kế từ cạnh miếng steak theo chiều ngang, sao cho đầu nhiệt kế nằm giữa miếng thịt [V42].',
        'Để canh mức chín theo ý bạn, bạn nhấc steak khỏi bếp khi nhiệt kế còn thấp hơn mức bạn muốn khoảng 3°C [V41].',
        'Để thịt nghỉ ít nhất 3 phút rồi mới cắt [Q45]. Trong lúc nghỉ, nhiệt độ bên trong miếng thịt vẫn tiếp tục tăng [V41].',
      ],
    },
    { loai: 'muc', id: 'nuong-thit-bo-thai-lat-mong', chu: 'Nướng thịt bò thái lát mỏng tại bàn thế nào?' },
    {
      loai: 'doan',
      chu: 'Với thịt bò thái lát mỏng, bạn có thể nướng xém đều cả hai mặt. Lát thịt mỏng chín rất nhanh và khó cắm nhiệt kế.',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn nướng thịt tại bàn trên vỉ gas nên có thể canh độ chín cho từng lát. Nếu đi cùng người lớn tuổi hay trẻ nhỏ, bạn có thể nướng riêng phần của họ cho chín kỹ. Bạn có thể xem cách nướng từng phần thịt trong bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon).',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Bò tái chanh có an toàn hơn vì đã ngâm chanh không?',
          dap: 'Ngâm chanh không làm bò tái an toàn hơn vì nước chanh hay giấm không diệt được vi khuẩn [Q84]. Bạn đừng coi thịt đã ngâm chanh là thịt đã nấu chín.',
        },
        {
          hoi: 'Bà bầu ăn bò nướng tái được không?',
          dap: 'Phụ nữ mang thai nên tránh ăn bò nướng tái và chỉ ăn thịt đã nấu chín kỹ [Q50]. Khi đi ăn món nướng tại bàn, bạn có thể tự nướng phần của mình lâu hơn.',
        },
        {
          hoi: 'Thịt bò nướng còn hồng ở giữa có sao không?',
          dap: 'Thịt bò nguyên miếng vẫn có thể còn hồng ở giữa khi đã đạt 63°C, tức mức chín vừa [V41]. Muốn biết chắc thịt đã đủ chín, bạn dùng nhiệt kế [V42][Q50]. Với thịt bò xay như phần thịt trong burger, bạn cũng nên kiểm tra nhiệt độ ở giữa [Q45][Q50]. Nếu thịt chưa đạt 71°C, bạn cần nướng tiếp [Q45].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'Q45',
      tieuDe: 'Cook to a Safe Minimum Internal Temperature',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov, Chính phủ Mỹ',
      nam: 2024,
      lienKet: 'https://www.foodsafety.gov/print/pdf/node/10',
    },
    {
      ma: 'Q46',
      tieuDe: 'Ground Beef and Food Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2025,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat/ground-beef-and-food-safety',
    },
    {
      ma: 'Q47',
      tieuDe: 'FSIS Compliance Guideline for Validating Cooking Instructions for Mechanically Tenderized Beef Products',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2015,
      lienKet: 'https://www.fsis.usda.gov/sites/default/files/import/Comp_Guide_MTB.pdf',
    },
    {
      ma: 'Q48',
      tieuDe: 'Descriptive Designation for Needle- or Blade-Tenderized (Mechanically Tenderized) Beef Products',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2015,
      lienKet: 'https://www.fsis.usda.gov/policy/federal-register-rulemaking/federal-register-rules/descriptive-designation-needle-or-blade',
    },
    {
      ma: 'Q49',
      tieuDe: 'Color of Cooked Ground Beef as It Relates to Doneness',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2024,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat-fish/color-cooked-ground-beef-it-relates',
    },
    {
      ma: 'Q50',
      tieuDe: 'Food Safety: A Need-to-Know Guide for Those at Risk',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cục An toàn và Kiểm tra thực phẩm Mỹ (USDA FSIS)',
      nam: 2019,
      lienKet: 'https://www.fsis.usda.gov/sites/default/files/media_file/2021-04/at-risk-booklet.pdf',
    },
    {
      ma: 'Q51',
      tieuDe: 'People at Increased Risk for Food Poisoning',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Trung tâm Kiểm soát và Phòng ngừa Dịch bệnh Mỹ (CDC)',
      nam: 2025,
      lienKet: 'https://www.cdc.gov/food-safety/risk-factors/index.html',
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
      ma: 'V41',
      tieuDe: 'Degree of Doneness',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Certified Angus Beef',
      nam: 2026,
      lienKet: 'https://www.certifiedangusbeef.com/degree-of-doneness',
    },
    {
      ma: 'V42',
      tieuDe: 'Determining Doneness',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (NCBA, Cattlemen's Beef Board)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cooking/determining-doneness',
    },
  ],
};
