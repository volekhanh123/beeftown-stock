/**
 * Bài tổng hợp 2 (/kien-thuc/quan-nuong-bo-mat-sai-gon)
 * ĐÃ DUYỆT. Khánh 25/12/2026 nhờ viết bài tổng hợp quán nướng. Claude chép địa chỉ, giờ và câu về thịt bò từ trang của chính
 * từng quán (xem 25/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416, Claude soát lại. Bài nói rõ Beeftown
 * viết và là một trong các quán; không xếp hạng, không giá, không ảnh quán khác. Lên lúc 0 giờ ngày 01/01/2027.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'quan-nuong-bo-mat-sai-gon',
  tieuDe: 'Quán nướng nào ở trung tâm Sài Gòn tự ghi dùng bò mát hoặc bò tươi? (Beeftown tổng hợp)',
  moTa: 'Trong 8 quán nướng ở trung tâm Sài Gòn, 3 quán nhắc đến bò mát hoặc bò tươi, 5 quán ghi rõ loại bò hoặc nơi bò đến.',
  sapo: 'Bài này do Beeftown viết, và Beeftown là một trong các quán trong danh sách. Ở trung tâm Sài Gòn, chúng tôi tìm thấy 3 quán nướng tự ghi dùng bò mát hoặc bò tươi và 5 quán ghi rõ loại bò hoặc nơi bò đến [B1][W11][W7][W1][W9][W8][W10][W5]. Chúng tôi chỉ ghi lại những gì từng quán tự viết trên trang của mình vào thời điểm chúng tôi xem, ngày 25/12/2026.',
  ngayDang: '2027-01-01',
  ngaySua: '2027-01-01',
  duyet: { ngay: '2026-12-25', loi: 'Duyệt cả 2 bài; Đồng ý 5 dòng' },
  anhChinh: {
    loai: 'anh',
    anh: 'phan-bo-dau-than-ngoai',
    khung: '4x3',
    alt: 'Một lát đầu thăn ngoại dày trong khay đen của Beeftown, thớ thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-05' },
  },
  noiDung: [
    { loai: 'muc', id: 'bo-mat-bo-tuoi-va-bo', chu: 'Bò mát, bò tươi và bò đông lạnh khác nhau thế nào?' },
    {
      loai: 'doan',
      chu: 'Bò mát là thịt được làm lạnh sau khi giết mổ và không qua cấp đông [V2]. Trong tối đa 48 giờ sau khi giết mổ, nhiệt độ ở giữa miếng thịt phải xuống dưới 7°C nhưng không thấp hơn âm 1,5°C [V2].',
    },
    {
      loai: 'doan',
      chu: 'Bò đông lạnh được làm đông sâu để bảo quản lâu và cần rã đông trước khi dùng. Còn chữ "bò tươi" thì mỗi quán hiểu một cách, nên bạn cứ hỏi quán xem thịt đã qua cấp đông chưa. Bạn có thể đọc thêm bài Thịt bò mát là gì của chúng tôi.',
    },
    { loai: 'muc', id: 'beeftown-chon-nhung-quan-nao-de', chu: 'Beeftown chọn những quán nào để đưa vào danh sách?' },
    {
      loai: 'doan',
      chu: 'Chúng tôi chọn các quán nướng ở trung tâm Sài Gòn có trang web riêng mà chúng tôi đọc được và có thông tin về thịt bò do chính quán viết. Chúng tôi giữ nguyên lời của từng quán, không ghi giá và không chấm điểm. Nếu quán chỉ nói thịt bò đến từ đâu, chúng tôi không tự gọi đó là bò mát hay bò tươi.',
    },
    { loai: 'muc', id: 'quan-nuong-nao-tu-ghi-dung', chu: 'Quán nướng nào tự ghi dùng bò mát hoặc bò tươi?' },
    {
      loai: 'doan',
      chu: 'Beeftown BBQ và Yazawa Saigon ghi rõ dùng bò mát [B1][W11]. Với Kokugyu, thông tin về thịt tươi nằm ở một món dẻ sườn trên thực đơn [W7].',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Beeftown BBQ (quán của chúng tôi): Tầng 3, 63 Hồ Tùng Mậu, phường Sài Gòn, mở mỗi ngày 11:00 đến 14:00 và 17:00 đến 23:00. Nướng bò kiểu Hàn tại bàn, thịt bò mát, không qua cấp đông [B1][B3].',
        'Yazawa Saigon: yakiniku bò Nhật, 219 Điện Biên Phủ, phường Võ Thị Sáu (Quận 3 cũ), mở 17:00 đến 23:30. Quán ghi dùng "100% fresh chilled beef imported from the Japan", tức bò mát nhập từ Nhật [W11].',
        'Kokugyu: yakiniku, 124 Trần Quang Khải, phường Tân Định. Thực đơn của quán có một món dẻ sườn ghi rõ là thịt tươi [W7].',
      ],
    },
    { loai: 'muc', id: 'quan-nao-ghi-ro-loai-bo', chu: 'Quán nào ghi rõ loại bò hoặc nơi bò đến?' },
    {
      loai: 'doan',
      chu: 'Có 5 quán trong danh sách ghi rõ loại bò hoặc nơi bò đến [W1][W9][W8][W10][W5]. Chỉ từ những thông tin này, bạn chưa thể biết thịt đã qua cấp đông hay chưa.',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Gyu Shige (Ngưu Phồn): quán ghi dùng "những loại thịt bò và hải sản cao cấp được nhập khẩu trực tiếp". Chi nhánh gần nhất ở 48 và 50 Đông Du, mở 10:30 đến 23:00 [W1].',
        'Nikutaro: quán ghi dùng thịt bò từ Nhật Bản. Địa chỉ 2B1 Chu Mạnh Trinh [W9].',
        'Ngưu Cát: yakiniku, quán ghi dùng thịt bò từ vùng Kyushu của Nhật. Một chi nhánh ở 120bis Nguyễn Đình Chiểu, phường Tân Định [W8].',
        'Uraetei BBQ Japan (Phổ Đình): quán ghi nguồn bò có chứng nhận của bang Idaho, Mỹ. Chi nhánh 67, 69 và 71 Nam Kỳ Khởi Nghĩa mở 11:00 đến 23:00 [W10].',
        'PRIME Steak Boutique & Chill: nhà hàng steak, ghi chuyên bò ủ khô từ 45 đến 100 ngày [W5]. Địa chỉ 138 và 140 Pasteur, phường Sài Gòn [W5].',
      ],
    },
    { loai: 'muc', id: 'den-quan-ban-nen-hoi-gi', chu: 'Đến quán, bạn nên hỏi gì về thịt bò?' },
    {
      loai: 'doan',
      chu: 'Khi gọi món, bạn có thể hỏi thịt bò mình sắp ăn là thịt mát hay thịt đã cấp đông rồi rã đông. Bạn cũng có thể hỏi thịt đến từ đâu và được ủ bao lâu. Ở Beeftown, bạn cứ hỏi nhân viên khi gọi món.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Bò mát có ngon hơn bò đông lạnh không?',
          dap: 'Bò mát hay bò đông lạnh ngon hơn còn tùy vào phần thịt, cách ủ và cách nướng. Bò mát không cần rã đông nên tránh được việc mất một phần nước trong thịt khi rã đông [K12].',
        },
        {
          hoi: 'Bò tươi có phải là bò mát không?',
          dap: 'Quán ghi "bò tươi" chưa chắc đã có nghĩa là quán dùng bò mát. Bò mát là thịt được làm lạnh có kiểm soát sau khi giết mổ và không qua cấp đông [V2]. Nếu thấy chữ "tươi" trên thực đơn, bạn cứ hỏi thêm xem thịt đã qua cấp đông chưa.',
        },
        {
          hoi: 'Danh sách này có xếp hạng các quán không?',
          dap: 'Beeftown không xếp hạng hay chấm điểm các quán trong danh sách này. Chúng tôi chia quán thành hai nhóm dựa trên những gì từng quán tự viết về thịt bò và ghi rõ quán nào là của chúng tôi.',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'V2',
      tieuDe: 'TCVN 12429-2:2020 Thịt mát. Phần 2: Thịt trâu, bò',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
    },
    {
      ma: 'K12',
      tieuDe: 'Crystallization Behavior and Quality of Frozen Meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Dang và cộng sự, Foods, tập 10',
      nam: 2021,
      lienKet: 'https://www.mdpi.com/2304-8158/10/11/2707',
    },
    {
      ma: 'W11',
      tieuDe: 'Yazawa Saigon',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Yazawa Meat',
      nam: 2026,
      lienKet: 'https://yazawameat.vn/',
    },
    {
      ma: 'W7',
      tieuDe: 'Thực đơn Kokugyu',
      noiPhatHanh: 'Kokugyu',
      nam: 2026,
      lienKet: 'https://kokugyu.com.vn/thuc-don/',
    },
    {
      ma: 'W1',
      tieuDe: 'Gyu Shige',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Gyu Shige',
      nam: 2026,
      lienKet: 'https://gyushige.com.vn/',
    },
    {
      ma: 'W9',
      tieuDe: 'Nikutaro',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Nikutaro Saigon',
      nam: 2026,
      lienKet: 'https://nikutarosaigon.com/vi',
    },
    {
      ma: 'W8',
      tieuDe: 'Trang chủ Ngưu Cát',
      noiPhatHanh: 'Ngưu Cát',
      nam: 2026,
      lienKet: 'https://nguucat.vn/vi',
    },
    {
      ma: 'W10',
      tieuDe: 'Uraetei BBQ Japan',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Uraetei',
      nam: 2026,
      lienKet: 'https://www.uraetei-yakiniku.com.vn/',
    },
    {
      ma: 'W5',
      tieuDe: 'PRIME Steak Boutique & Chill',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'PRIME Steak Boutique',
      nam: 2026,
      lienKet: 'https://primesteakboutique.com/',
    },
    {
      ma: 'B1',
      tieuDe: 'Câu trả lời bằng văn bản về quy trình nhận và bảo quản thịt',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
    {
      ma: 'B3',
      tieuDe: 'Trang Đến Beeftown',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
