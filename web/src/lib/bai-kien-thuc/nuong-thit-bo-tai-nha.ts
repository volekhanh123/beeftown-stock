/**
 * bai-15-nuong-thit-bo-tai-nha (/kien-thuc/nuong-thit-bo-tai-nha)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 29/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'nuong-thit-bo-tai-nha',
  tieuDe: 'Nướng thịt bò mua về tại nhà thế nào cho ngon và an toàn?',
  moTa: 'Cách nướng thịt bò tại nhà bằng chảo, lò hoặc bếp nướng gas. Bạn cần để thịt nghỉ bao lâu, cắt ngang thớ thế nào và cất thịt thừa ra sao?',
  sapo: 'Mua thịt bò về, bạn cất ngay vào ngăn mát ở 4°C tới lúc nướng [Q158]. Trước khi nướng, bạn thấm khô mặt thịt và làm nóng chảo hoặc vỉ [Q164] [Q165]. Với thịt bò nguyên miếng, bạn dùng nhiệt kế kiểm tra xem bên trong đã đạt 63°C chưa, rồi để thịt nghỉ ít nhất 3 phút trước khi cắt ngang thớ [Q158] [Q165].',
  ngayDang: '2026-12-29',
  ngaySua: '2026-12-29',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-ap-chao',
    khung: '3x2',
    alt: 'Lát bò đang được áp chảo trong chảo đen, mặt thịt xém nâu óng mỡ và hơi nóng bốc lên trên nền tối.',
    nguonAnh: { tacGia: 'John Feng', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/a-steak-is-cooking-in-a-skillet-on-the-stove-1Pf9UASwfxY', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'thit-bo-mua-ve-de-tu', chu: 'Thịt bò mua về để tủ lạnh được mấy ngày?' },
    {
      loai: 'doan',
      chu: 'Thịt bò nguyên miếng như bít tết, thịt khối hay sườn nên dùng trong 3 đến 5 ngày nếu giữ ở ngăn mát 4°C [Q158]. Thịt bò xay và nội tạng chỉ nên để 1 đến 2 ngày [Q158]. Nếu trên khay thịt có in hạn dùng, bạn theo đúng hạn đó.',
    },
    {
      loai: 'doan',
      chu: 'Bạn giữ thịt trong bao bì tới lúc dùng [Q158]. Nhớ bọc kỹ hoặc cho thịt vào hộp kín để nước thịt không chảy sang đồ ăn khác [Q160].',
    },
    {
      loai: 'doan',
      chu: 'Bạn nên đặt nhiệt kế trong tủ lạnh để kiểm tra xem nhiệt độ có giữ ở 4°C trở xuống không [Q160]. Nếu thịt đã để ở nhiệt độ trên 4°C quá 2 giờ, bạn không nên ăn [Q160].',
    },
    {
      loai: 'doan',
      chu: 'Nếu bạn đã cấp đông thịt ở nhà, hãy xem bài [Rã đông thịt bò thế nào cho đúng?](/kien-thuc/ra-dong-thit-bo).',
    },
    { loai: 'muc', id: 'co-nen-rua-thit-bo-truoc', chu: 'Có nên rửa thịt bò trước khi nướng không?' },
    {
      loai: 'doan',
      chu: 'Bạn không nên rửa thịt bò sống vì nước bắn ra có thể mang vi khuẩn sang mặt bếp [Q162]. Để diệt vi khuẩn trên thịt, bạn cần nấu thịt đủ nóng [Q162].',
    },
    {
      loai: 'doan',
      chu: 'Bạn nhớ rửa tay trước khi chế biến và trước khi ăn [V120]. Sau khi cầm thịt sống hoặc bao bì đựng thịt, bạn cũng cần rửa tay ngay [Q162].',
    },
    { loai: 'muc', id: 'nuong-thit-bo-tai-nha-bang', chu: 'Nướng thịt bò tại nhà bằng cách nào?' },
    {
      loai: 'doan',
      chu: 'Bạn có thể áp chảo thịt bò rồi cho vào lò, dùng chế độ nướng trên của lò hoặc dùng bếp nướng gas [Q164] [Q165] [Q166]. Miếng dày hợp với cách áp chảo rồi cho vào lò [Q164]. Nếu dùng chế độ nướng trên, bạn chọn miếng thịt phẳng, dày đều [Q166].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Ba cách nướng thịt bò tại nhà',
        cot: ['Cách nướng', 'Làm nóng trước', 'Khi nào trở thịt?', 'Để thịt nghỉ bao lâu?', 'Lưu ý'],
        hang: [
          ['Áp chảo rồi cho vào lò', 'Làm nóng chảo ở lửa vừa, bật lò khoảng 175°C', 'Áp mỗi mặt không quá 2 phút rồi cho chảo vào lò', 'Ít nhất 5 đến 7 phút', 'Hợp với miếng thịt dày'],
          ['Dùng chế độ nướng trên của lò', 'Bật thanh nhiệt phía trên', 'Trở một lần khi nướng được nửa thời gian', 'Ít nhất 5 phút', 'Đặt thịt cách thanh nhiệt 5 đến 10 cm'],
          ['Dùng bếp nướng gas', 'Để lửa vừa trong 10 đến 15 phút', 'Thường chỉ cần trở một lần', 'Khoảng 5 phút', 'Vỉ nướng phải sạch'],
        ],
        nguon: ['Q164', 'Q165', 'Q166'],
      },
    },
    { loai: 'muc', id: 'ap-chao-thit-bo-tai-nha', chu: 'Áp chảo thịt bò tại nhà thế nào?' },
    {
      loai: 'doan',
      chu: 'Để áp chảo thịt bò, bạn thấm khô mặt thịt rồi đặt vào chảo đã làm nóng ở lửa vừa [Q164]. Phần lớn các miếng bít tết đã có đủ mỡ nên bạn không cần thêm dầu [Q164].',
    },
    {
      loai: 'doan',
      chu: 'Với miếng thịt dày, bạn áp mỗi mặt không quá 2 phút rồi cho cả chảo vào lò [Q164]. Bạn dùng nhiệt kế đo nhiệt độ bên trong miếng thịt, sau đó phủ hờ giấy bạc lên thịt và để nghỉ [Q164].',
    },
    {
      loai: 'doan',
      chu: 'Muốn thịt đậm vị hơn, bạn xem bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong).',
    },
    { loai: 'muc', id: 'vi-sao-phai-de-thit-bo', chu: 'Vì sao phải để thịt bò nghỉ sau khi nướng?' },
    {
      loai: 'doan',
      chu: 'Để thịt bò nghỉ sau khi nướng giúp thịt ăn ngon hơn và an toàn hơn [Q158]. Với thịt bò nguyên miếng, bạn chờ ít nhất 3 phút trước khi cắt hoặc ăn [Q158]. Với bít tết áp chảo rồi cho vào lò, bạn nên để thịt nghỉ từ 5 đến 7 phút [Q164].',
    },
    { loai: 'muc', id: 'cat-thit-bo-ngang-tho-la', chu: 'Cắt thịt bò ngang thớ là sao?' },
    {
      loai: 'doan',
      chu: 'Cắt ngang thớ là cắt ngang qua các sợi thịt để miếng bò mềm hơn khi ăn [Q165] [Q166]. Bạn nhìn xem các sợi thịt chạy theo hướng nào rồi đặt lưỡi dao vuông góc với hướng đó.',
    },
    { loai: 'muc', id: 'co-can-dung-dia-kep-rieng', chu: 'Có cần dùng đĩa, kẹp riêng cho thịt sống và thịt chín không?' },
    {
      loai: 'doan',
      chu: 'Bạn cần dùng riêng đĩa, thớt và kẹp cho thịt sống và thịt chín [Q161]. Vi khuẩn từ thịt sống và nước thịt có thể theo dụng cụ dính sang thịt đã chín [Q161].',
    },
    {
      loai: 'doan',
      chu: 'Trước khi nướng, bạn chuẩn bị hai bộ dụng cụ và để riêng từng bộ [Q169] [V120]. Khi gắp thịt chín ra, bạn đừng đặt lại lên đĩa đã đựng thịt sống [Q169].',
    },
    { loai: 'muc', id: 'thit-nuong-bi-chay-den-thi', chu: 'Thịt nướng bị cháy đen thì làm sao?' },
    {
      loai: 'doan',
      chu: 'Nếu thịt bò nướng bị cháy đen, bạn cắt bỏ phần cháy trước khi ăn [Q167]. Bạn cũng đừng dùng nước thịt nhỏ xuống chảo hoặc vỉ để làm nước sốt [Q167].',
    },
    {
      loai: 'doan',
      chu: 'Để thịt ít bị cháy, bạn tránh nướng quá lâu ở nhiệt độ cao [Q167]. Khi lửa lớn, bạn trở thịt thường xuyên để một mặt không nằm trên vỉ quá lâu [Q167] [B2].',
    },
    { loai: 'muc', id: 'thit-bo-nuong-an-khong-het', chu: 'Thịt bò nướng ăn không hết giữ được bao lâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò đã nướng giữ được 3 đến 4 ngày ở ngăn mát hoặc 3 đến 4 tháng ở ngăn đông [Q163]. Bạn cần cất phần thịt ăn không hết vào tủ lạnh trong vòng 2 giờ sau khi nướng [Q163]. Khi hâm lại, bạn hâm đến khi bên trong miếng thịt đạt 74°C [Q163].',
    },
    {
      loai: 'doan',
      chu: 'Bạn nên ăn thịt ngay sau khi nướng xong vì thức ăn để lâu càng dễ nhiễm vi khuẩn [V120].',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Có cần để thịt bò ra ngoài cho bớt lạnh trước khi nướng không?',
          dap: 'Bạn không cần để thịt bò ra ngoài cho bớt lạnh, cứ giữ thịt trong tủ lạnh tới lúc nướng [Q161]. Lấy thịt ra, bạn có thể nêm và nướng luôn [Q166].',
        },
        {
          hoi: 'Thịt bò nướng tới mức chín nào thì an toàn?',
          dap: 'Thịt bò nguyên miếng cần đạt 63°C ở bên trong rồi để nghỉ ít nhất 3 phút trước khi ăn [Q158]. Bạn xem thêm các mức chín và cách dùng nhiệt kế trong bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
        },
        {
          hoi: 'Mua thịt bò ở đâu để nướng tại nhà?',
          dap: 'Bạn có thể chọn khay thịt bò để nướng tại nhà ở trang [Mua thịt về](/mua-thit-ve) của Beeftown. Để biết từng phần thịt hợp với cách ăn nào, bạn xem trang [Các phần thịt bò](/phan-thit-bo).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'Q158',
      tieuDe: 'Beef From Farm to Table',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat-catfish/beef-farm-table',
    },
    {
      ma: 'Q160',
      tieuDe: 'Refrigeration & Food Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/es/node/3300',
    },
    {
      ma: 'Q161',
      tieuDe: 'Grilling Food Safely',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/es/node/3555',
    },
    {
      ma: 'Q162',
      tieuDe: 'Washing Food: Does it Promote Food Safety?',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/washing-food-does-it-promote-food',
    },
    {
      ma: 'Q163',
      tieuDe: 'Leftovers and Food Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/es/node/3288',
    },
    {
      ma: 'Q164',
      tieuDe: 'Skillet-to-Oven Basics',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (Cattlemen's Beef Board, NCBA)",
      nam: 2026,
      lienKet: 'https://beefitswhatsfordinner.com/cooking/skillet-to-oven-basics',
    },
    {
      ma: 'Q165',
      tieuDe: 'Grilling Basics',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (Cattlemen's Beef Board, NCBA)",
      nam: 2026,
      lienKet: 'https://beefitswhatsfordinner.com/cooking/grilling-basics',
    },
    {
      ma: 'Q166',
      tieuDe: 'Broiling Basics',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (Cattlemen's Beef Board, NCBA)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cooking/broiling',
    },
    {
      ma: 'Q167',
      tieuDe: 'Chemicals in Meat Cooked at High Temperatures and Cancer Risk',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Viện Ung thư Quốc gia Mỹ (NCI)',
      nam: 2017,
      lienKet: 'https://www.cancer.gov/about-cancer/causes-prevention/risk/diet/cooked-meats-fact-sheet',
    },
    {
      ma: 'Q169',
      tieuDe: 'Kick Off Grilling Season with Food Safety in Mind',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2018,
      lienKet: 'https://www.fsis.usda.gov/news-events/news-press-releases/kick-grilling-season-food-safety-mind',
    },
    {
      ma: 'V120',
      tieuDe: '10 nguyên tắc vàng về vệ sinh an toàn thực phẩm',
      noiPhatHanh: 'Trung tâm Y tế Thành phố Cao Lãnh (Sở Y tế Đồng Tháp)',
      nam: 2025,
      lienKet: 'https://xatanthuandong.tpcaolanh.dongthap.gov.vn/quanly/userfiles/files/Bai%20tuyen%20truyen%2010%20nguyen%20tac%20vang%20dam%20bao%20ATTP%20-%20Thang%20hanh%20dong%202025.pdf',
    },
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán và trang Các phần thịt bò',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
