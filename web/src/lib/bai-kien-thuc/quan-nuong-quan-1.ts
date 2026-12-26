/**
 * Bài tổng hợp 1 (/kien-thuc/quan-nuong-quan-1)
 * ĐÃ DUYỆT. Khánh 25/12/2026 nhờ viết bài tổng hợp quán nướng. Claude chép địa chỉ, giờ và câu về thịt bò từ trang của chính
 * từng quán (xem 25/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416, Claude soát lại. Bài nói rõ Beeftown
 * viết và là một trong các quán; không xếp hạng, không giá, không ảnh quán khác. Lên lúc 0 giờ ngày 01/01/2027.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'quan-nuong-quan-1',
  tieuDe: '11 quán nướng quanh Quận 1 cũ, chia theo kiểu nướng Hàn, nướng Nhật và steak',
  moTa: 'Bạn muốn ăn nướng Hàn, nướng Nhật hay steak? Xem danh sách 11 quán quanh Quận 1 cũ, kèm địa chỉ và giờ mở cửa do từng quán công bố.',
  sapo: 'Bài này do Beeftown viết, và Beeftown là một trong các quán trong danh sách. Nếu bạn đang tìm quán nướng quanh Quận 1 cũ, chúng tôi chia 11 quán thành ba nhóm để bạn dễ chọn: nướng Hàn Quốc tại bàn, nướng Nhật (yakiniku) và nhà hàng steak. Chúng tôi lấy địa chỉ và giờ mở cửa từ trang web của từng quán vào ngày 25/12/2026 [W1][W2][W3][W4][W5][W6][W7][W8][W9][W10][B3].',
  ngayDang: '2027-01-01',
  ngaySua: '2027-01-01',
  duyet: { ngay: '2026-12-25', loi: 'Duyệt cả 2 bài; Đồng ý 5 dòng' },
  anhChinh: {
    loai: 'anh',
    anh: 'dau-trang-ban-nuong',
    khung: '5x2',
    alt: 'Bàn ăn nhìn từ trên xuống, bếp nướng âm bàn ở giữa có bò đang nướng và các chén sốt inox, xung quanh là mì lạnh và cơm trộn.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-11' },
  },
  noiDung: [
    { loai: 'muc', id: 'beeftown-chon-11-quan-nay-nhu', chu: 'Beeftown chọn 11 quán này như thế nào?' },
    {
      loai: 'doan',
      chu: 'Chúng tôi chỉ chọn những quán nằm trong khu vực Quận 1 cũ và có trang web riêng mà chúng tôi xem được địa chỉ. Khu vực này nay gồm bốn phường Sài Gòn, Bến Thành, Tân Định và Cầu Ông Lãnh.',
    },
    {
      loai: 'doan',
      chu: 'Chúng tôi chia các quán theo kiểu nướng rồi xếp theo tên trong từng nhóm. Danh sách này không xếp hạng, không chấm điểm và không ghi giá.',
    },
    {
      loai: 'doan',
      chu: 'Giờ mở cửa có thể thay đổi vào dịp lễ. Nếu đi vào những ngày này, bạn nên xem lại trang web của quán hoặc gọi hỏi trước khi đi.',
    },
    { loai: 'muc', id: 'quanh-quan-1-cu-co-nhung', chu: 'Quanh Quận 1 cũ có những quán nào nướng Hàn Quốc tại bàn?' },
    {
      loai: 'danh-sach',
      muc: [
        'Beeftown BBQ (quán của chúng tôi): Tầng 3, 63 Hồ Tùng Mậu, phường Sài Gòn. Nướng bò kiểu Hàn tại bàn, thịt bò mát, không qua cấp đông, mở mỗi ngày 11:00 đến 14:00 và 17:00 đến 23:00 [B3][B1]. Đặt bàn trên trang web beeftown.vn.',
        'Meat & Meet BBQ: buffet nướng Hàn, chi nhánh Vincom Đồng Khởi ở Tầng B3, 72 Lê Thánh Tôn và 45A Lý Tự Trọng, phường Sài Gòn [W3].',
        'Palsaik Korean BBQ: ba chỉ heo nướng tám vị, 68 và 70 Đông Du, mở 11:00 đến 23:00 mỗi ngày [W4].',
      ],
    },
    { loai: 'muc', id: 'muon-an-nuong-nhat-yakiniku-quanh', chu: 'Muốn ăn nướng Nhật (yakiniku) quanh Quận 1 cũ thì đến đâu?' },
    {
      loai: 'danh-sach',
      muc: [
        'Gyu Shige (Ngưu Phồn): có 4 chi nhánh ở 48 và 50 Đông Du, Lầu 5 Saigon Centre (67 Lê Lợi), 183A Nguyễn Thị Minh Khai và 6A Trần Hưng Đạo. Mở 10:30 đến 23:00, gọi món lần cuối lúc 22:15 [W1].',
        'Gyu Kaku: 15/7 Lê Thánh Tôn, phường Sài Gòn. Thứ Hai đến thứ Sáu mở 11:00 đến 14:00 và 17:00 đến 23:00; thứ Bảy, Chủ nhật và ngày lễ mở 11:00 đến 23:00 [W2].',
        'Kokugyu: 124 Trần Quang Khải, phường Tân Định [W7].',
        'Ngưu Cát: chi nhánh 120bis Nguyễn Đình Chiểu, phường Tân Định, mở 11:30 đến 15:00 và 17:00 đến 22:00; chi nhánh Tầng 4 NOWZONE Fashion Mall, 235 Nguyễn Văn Cừ, phường Cầu Ông Lãnh, mở 11:00 đến 22:00 [W8].',
        'Nikutaro: 2B1 Chu Mạnh Trinh [W9].',
        'Uraetei BBQ Japan (Phổ Đình): có chi nhánh ở 67, 69 và 71 Nam Kỳ Khởi Nghĩa mở 11:00 đến 23:00, và ở 8A/9D2 Thái Văn Lung mở 11:00 đến 22:00 [W10].',
      ],
    },
    { loai: 'muc', id: 'quanh-quan-1-cu-co-nhung-2', chu: 'Quanh Quận 1 cũ có những nhà hàng steak nào?' },
    {
      loai: 'danh-sach',
      muc: [
        'El Gaucho Argentinian Steakhouse: chi nhánh Hai Bà Trưng ở 74/1 Hai Bà Trưng, phường Sài Gòn, mở từ 11:00, bếp mở đến nửa đêm [W6].',
        'PRIME Steak Boutique & Chill: 138 và 140 Pasteur, phường Sài Gòn. Quán ghi chuyên bò ủ khô từ 45 đến 100 ngày [W5].',
      ],
    },
    { loai: 'muc', id: 'nen-chon-nuong-han-nuong-nhat', chu: 'Nên chọn nướng Hàn, nướng Nhật hay steak?' },
    {
      loai: 'doan',
      chu: 'Nếu bạn thích vừa nướng thịt vừa trò chuyện cùng mọi người, bạn có thể chọn nướng Hàn hoặc nướng Nhật tại bàn. Thịt thường được thái lát mỏng nên chín nhanh trên vỉ.',
    },
    {
      loai: 'doan',
      chu: 'Nếu bạn thích ăn một miếng thịt dày do bếp nướng sẵn, bạn có thể chọn nhà hàng steak. Dù chọn kiểu nào, nếu đi đông người, bạn nên đặt bàn trước, nhất là vào tối cuối tuần.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Quận 1 cũ nay gồm những phường nào?',
          dap: 'Từ tháng 7/2025, khu vực Quận 1 cũ gồm bốn phường Sài Gòn, Bến Thành, Tân Định và Cầu Ông Lãnh. Khi tìm đường, bạn có thể thấy một số quán đã ghi tên phường mới, trong khi một số quán vẫn dùng cách ghi địa chỉ cũ.',
        },
        {
          hoi: 'Các quán trong danh sách có được xếp hạng không?',
          dap: 'Danh sách 11 quán nướng này không xếp hạng. Chúng tôi chia quán theo kiểu nướng rồi xếp theo tên trong từng nhóm. Vì Beeftown cũng có mặt trong danh sách, chúng tôi ghi rõ đâu là quán của mình.',
        },
        {
          hoi: 'Đi ăn nướng có cần đặt bàn trước không?',
          dap: 'Bạn nên đặt bàn trước nếu đi nhóm đông hoặc đi vào tối cuối tuần. Ở Beeftown, bạn có thể đặt bàn trên trang web beeftown.vn, chúng tôi sẽ gọi lại để xác nhận.',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'W1',
      tieuDe: 'Hệ thống nhà hàng Gyu Shige',
      noiPhatHanh: 'Gyu Shige',
      nam: 2026,
      lienKet: 'https://gyushige.com.vn/location/',
    },
    {
      ma: 'W2',
      tieuDe: 'Restaurant chain',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Gyu-Kaku Việt Nam',
      nam: 2026,
      lienKet: 'https://gyu-kaku.com.vn/en/restaurant-chain/',
    },
    {
      ma: 'W3',
      tieuDe: 'Chi nhánh Vincom Đồng Khởi',
      noiPhatHanh: 'Meat & Meet BBQ',
      nam: 2026,
      lienKet: 'https://meatandmeet.com.vn/vi/lien-he/chi-nhanh-vincom-dong-khoi/',
    },
    {
      ma: 'W4',
      tieuDe: 'Palsaik Korean BBQ',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Palsaik Việt Nam',
      nam: 2026,
      lienKet: 'https://palsaik.vn/en/',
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
      ma: 'W6',
      tieuDe: 'El Gaucho Hai Bà Trưng',
      noiPhatHanh: 'El Gaucho Asia',
      nam: 2026,
      lienKet: 'https://elgaucho.asia/vn/vi/location/hai-ba-trung',
    },
    {
      ma: 'W7',
      tieuDe: 'Kokugyu Nhà hàng BBQ Nhật Bản',
      noiPhatHanh: 'Kokugyu',
      nam: 2026,
      lienKet: 'https://kokugyu.com.vn/',
    },
    {
      ma: 'W8',
      tieuDe: 'Hệ thống nhà hàng',
      noiPhatHanh: 'Ngưu Cát',
      nam: 2026,
      lienKet: 'https://nguucat.vn/vi/location',
    },
    {
      ma: 'W9',
      tieuDe: 'Nikutaro Chu Mạnh Trinh',
      noiPhatHanh: 'Nikutaro Saigon',
      nam: 2026,
      lienKet: 'https://nikutarosaigon.com/vi/nha-hang-nikutaro-chu-manh-trinh-quan-1-ho-chi-minh',
    },
    {
      ma: 'W10',
      tieuDe: 'Location',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Uraetei BBQ Japan',
      nam: 2026,
      lienKet: 'https://uraetei-yakiniku.com.vn/en/location/',
    },
    {
      ma: 'B3',
      tieuDe: 'Trang Đến Beeftown, Đặt bàn và phần Đến Beeftown cuối mỗi trang',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
    {
      ma: 'B1',
      tieuDe: 'Câu trả lời bằng văn bản về quy trình nhận và bảo quản thịt',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
