/**
 * bai-18-chon-thit-bo-tuoi (/kien-thuc/chon-thit-bo-tuoi)
 * NHÁP, CHƯA DUYỆT. Chữ: Claude viết nháp (27/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (27/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 3 cho Khánh đọc (27/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch (Khánh 25/12/2026: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 02/01/2027. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'chon-thit-bo-tuoi',
  tieuDe: 'Cách chọn thịt bò tươi: nhìn mặt thịt, mỡ, mùi, độ đàn hồi và nhãn',
  moTa: 'Cách chọn thịt bò tươi qua màu nạc, màu mỡ, mùi và độ đàn hồi. Bạn nên xem gì trên nhãn và giữ lạnh thịt thế nào trên đường về?',
  sapo: 'Thịt bò tươi có bề mặt khô, không nhớt, không dính tay và không có mùi lạ [V130][V132]. Bạn ấn nhẹ rồi nhấc tay ra, mặt thịt không còn vết lõm [V132][V210]. Khi mua, ngoài màu thịt, bạn nhớ xem cả hạn dùng trên nhãn [Q174][Q62].',
  ngayDang: '2026-12-27',
  ngaySua: '2026-12-27',
  duyet: { ngay: '2026-12-27', loi: 'THU CI, khong phai loi duyet' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-chon-thit',
    khung: '3x2',
    alt: 'Cận cảnh mặt thịt bò sống màu đỏ, thấy rõ thớ thịt chạy song song và vài đường mỡ trắng mảnh.',
    nguonAnh: { tacGia: 'webandi', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://pixabay.com/photos/flesh-structure-raw-raw-meat-beef-1284176/', ngay: '2026-12-27' },
  },
  noiDung: [
    { loai: 'muc', id: 'thit-bo-tuoi-trong-nhu-the', chu: 'Thịt bò tươi trông như thế nào?' },
    {
      loai: 'doan',
      chu: 'Thịt bò tươi có mặt khô, trơn, phần nạc màu đỏ hồng tươi đến hơi sẫm [V130]. Mỡ có thể từ trắng sữa đến vàng sáng [V130]. Ngoài nhìn màu, bạn còn có thể ngửi và sờ để chọn thịt [Q223].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Năm điều nên xem khi chọn thịt bò tươi',
        cot: ['Xem gì', 'Thịt bò tươi đạt yêu cầu'],
        hang: [
          ['Bề mặt', 'Khô, trơn, không nhớt, không dính tay'],
          ['Màu nạc', 'Đỏ hồng tươi sáng đến hơi sẫm'],
          ['Mỡ', 'Trắng sữa đến vàng sáng'],
          ['Mùi', 'Mùi đặc trưng của thịt bò, không có mùi lạ'],
          ['Độ đàn hồi', 'Ấn ngón tay vào, thịt trở lại, không để vết'],
        ],
        nguon: ['V130', 'V132'],
      },
    },
    { loai: 'muc', id: 'thit-bo-sam-mau-hay-tim', chu: 'Thịt bò sẫm màu hay tím có phải đã hỏng không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò sẫm màu hay tím chưa chắc đã hỏng [Q62]. Thịt trong túi hút chân không thường có màu đỏ tím [Q63]. Khi gặp không khí, thịt có thể chuyển sang đỏ tươi sau khoảng 15 phút [Q63].',
    },
    {
      loai: 'doan',
      chu: 'Bạn muốn biết vì sao thịt đổi màu? Xem bài [Thịt bò hút chân không màu tím có sao không?](/kien-thuc/thit-bo-hut-chan-khong-mau-tim).',
    },
    { loai: 'muc', id: 'mo-bo-mau-vang-co-sao', chu: 'Mỡ bò màu vàng có sao không?' },
    {
      loai: 'doan',
      chu: 'Với thịt bò mát, mỡ có màu từ trắng sữa đến vàng sáng là bình thường [V130]. Khi bò ăn cỏ xanh, sắc tố vàng trong cỏ tích lại trong mỡ, khiến mỡ ngả vàng kem [Q227][Q228]. Bò lớn tuổi cũng thường có mỡ vàng hơn [Q227].',
    },
    {
      loai: 'doan',
      chu: 'Màu mỡ ít ảnh hưởng đến vị thịt khi ăn [Q228][Q227]. Bạn có thể đọc thêm bài [Vân mỡ thịt bò là gì?](/kien-thuc/van-mo-thit-bo) và [Bò ăn cỏ và bò ăn ngũ cốc khác nhau thế nào?](/kien-thuc/bo-an-co-va-bo-an-ngu-coc).',
    },
    { loai: 'muc', id: 'thit-bo-co-mui-la-hoac', chu: 'Thịt bò có mùi lạ hoặc nhớt tay còn ăn được không?' },
    {
      loai: 'doan',
      chu: 'Bạn không nên ăn thịt bò có mùi lạ, dính tay, rít tay hoặc nhớt [Q62][Q220]. Đây là những dấu hiệu thịt đã hỏng do vi khuẩn [Q220]. Nếu sờ thấy nhớt, bạn nên bỏ miếng thịt đó [Q223].',
    },
    { loai: 'muc', id: 'ngui-thay-binh-thuong-thi-thit', chu: 'Ngửi thấy bình thường thì thịt bò có chắc an toàn không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò ngửi thấy bình thường chưa chắc đã an toàn [Q224]. Bạn không thể nhận ra vi khuẩn gây bệnh bằng cách nhìn, ngửi hay nếm [Q224].',
    },
    {
      loai: 'doan',
      chu: 'Dù thịt không có mùi lạ, bạn vẫn cần giữ lạnh và nấu chín đúng mức [Q224]. Bạn xem các mức chín trong bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    { loai: 'muc', id: 'khi-mua-thit-bo-ban-can', chu: 'Khi mua thịt bò, bạn cần đọc gì trên nhãn?' },
    {
      loai: 'doan',
      chu: 'Khi mua thịt bò, bạn xem ngày sản xuất, hạn sử dụng và hướng dẫn bảo quản [V134][Q63]. Trên nhãn ở Việt Nam, ngày sản xuất thường viết tắt là NSX, hạn sử dụng là HSD [V134]. Cả hai đều ghi theo thứ tự ngày, tháng, năm [V134].',
    },
    {
      loai: 'doan',
      chu: 'Mỗi nơi sản xuất tự công bố hạn dùng cho thịt bò mát đã cắt và đóng gói [V130]. Bạn chọn gói có hạn dùng sau ngày định nấu [Q174]. Thịt bò mát cần được giữ liên tục từ 0°C đến 4°C [V130].',
    },
    {
      loai: 'doan',
      chu: 'Bạn chọn gói kín, không thủng, không rách và không rỉ nước thịt [Q174]. Gói thịt nên mát tay, ít hoặc không đọng nước [Q69].',
    },
    { loai: 'muc', id: 'mua-thit-bo-xong-de-ngoai', chu: 'Mua thịt bò xong để ngoài được bao lâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò không nên để ngoài tủ lạnh quá 2 giờ [Q221][Q222]. Khi trời nóng trên 32°C, bạn không nên để thịt bò ở ngoài quá 1 giờ [Q221][Q222]. Vi khuẩn sinh sôi nhanh nhất trong khoảng 4°C đến 60°C [Q221].',
    },
    {
      loai: 'danh-sach',
      danhSo: true,
      muc: [
        'Lấy thịt sau cùng, ngay trước khi ra quầy tính tiền [Q63][Q174].',
        'Cho gói thịt vào túi riêng để nước thịt không dính sang đồ khác [Q174].',
        'Nếu mất hơn 1 giờ mới cất được thịt vào tủ lạnh, bạn dùng thùng giữ lạnh có đá [Q225].',
        'Về đến nhà, bạn cất thịt vào tủ lạnh ngay [Q174][Q63].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Thịt bò để tủ lạnh được mấy ngày? Bạn xem trong bài [Nướng thịt bò tại nhà](/kien-thuc/nuong-thit-bo-tai-nha).',
    },
    { loai: 'muc', id: 'o-beeftown-ban-chon-khay-thit', chu: 'Ở Beeftown, bạn chọn khay thịt thế nào?' },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn chọn khay thịt có màng bọc ôm sát và đọc nhãn ngay tại quầy [B2]. Chọn xong, cả bàn tự nướng thịt trên vỉ gas [B2].',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Thịt bò có ánh xanh có ăn được không?',
          dap: 'Bản thân ánh xanh trên lát thịt bò không làm thịt kém an toàn [Q62][V211]. Ánh xanh hay ánh cầu vồng thường xuất hiện khi ánh sáng chiếu vào lát thịt [Q62][V211].',
        },
        {
          hoi: 'Thịt bò thâm nâu có ăn được không?',
          dap: 'Chỉ nhìn màu nâu, bạn chưa thể biết thịt bò đã hỏng hay chưa [Q63][Q62]. Thịt bò để tủ lạnh khoảng 5 ngày có thể ngả nâu tự nhiên [Q63]. Nếu thịt còn có mùi lạ hoặc dính tay, bạn không nên ăn [Q63][Q62].',
        },
        {
          hoi: 'Tủ lạnh ở nhà nên để bao nhiêu độ?',
          dap: 'Bạn nên để tủ lạnh ở 4°C trở xuống [Q225]. Thịt bò tươi nên được giữ từ 0°C đến 4°C [V132].',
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
      ma: 'Q62',
      tieuDe: 'The Color of Meat and Poultry',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA FSIS',
      nam: 2013,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/color-meat-and-poultry',
    },
    {
      ma: 'Q63',
      tieuDe: 'Beef From Farm to Table',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA FSIS',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/es/node/3365',
    },
    {
      ma: 'Q69',
      tieuDe: 'Safe Handling of Beef (HGIC 3504)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Schmutz và Hoyle, Clemson Cooperative Extension',
      nam: 2011,
      lienKet: 'https://hgic.clemson.edu/factsheet/safe-handling-of-beef/',
    },
    {
      ma: 'Q174',
      tieuDe: 'Shopping, Meat Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Illinois Extension, University of Illinois',
      nam: 2026,
      lienKet: 'https://extension.illinois.edu/meat-safety/shopping',
    },
    {
      ma: 'Q220',
      tieuDe: 'Food Product Dating',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA FSIS',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/food-product-dating',
    },
    {
      ma: 'Q221',
      tieuDe: 'How Temperatures Affect Food',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA FSIS',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/how-temperatures-affect-food',
    },
    {
      ma: 'Q222',
      tieuDe: 'USDA Urges Consumers to Keep Clear of the Danger Zone This Summer',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'USDA FSIS',
      nam: 2016,
      lienKet: 'https://www.fsis.usda.gov/news-events/news-press-releases/usda-urges-consumers-keep-clear-danger-zone-summer',
    },
    {
      ma: 'Q223',
      tieuDe: 'What to look for when buying meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Kara Lynch, Michigan State University Extension',
      nam: 2015,
      lienKet: 'https://www.canr.msu.edu/news/what_to_look_for_when_buying_meat',
    },
    {
      ma: 'Q224',
      tieuDe: "Food spoilage and food pathogens, what's the difference?",
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Michelle Jarvie, Michigan State University Extension',
      nam: 2015,
      lienKet: 'https://www.canr.msu.edu/news/food_spoilage_and_food_pathogens_whats_the_difference',
    },
    {
      ma: 'Q225',
      tieuDe: 'Handling, Using & Storing Beef (E3228)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Schweihofer và Messing, Michigan State University Extension',
      nam: 2014,
      lienKet: 'https://www.canr.msu.edu/uploads/resources/pdfs/e3228_aa_beef.pdf',
    },
    {
      ma: 'Q227',
      tieuDe: 'Beef fat quality (Meat Technology Update 99/7)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat Industry Services, CSIRO và Food Science Australia',
      nam: 1999,
      lienKet: 'https://meatupdate.csiro.au/data/MEAT_TECHNOLOGY_UPDATE_99-7.pdf',
    },
    {
      ma: 'Q228',
      tieuDe: 'Fat colour (Solutions to feedback)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat & Livestock Australia',
      nam: 2026,
      lienKet: 'https://solutionstofeedback.mla.com.au/cattle/chiller-assessment/fat-colour/learn-more-about-fat-colour/',
    },
    {
      ma: 'V130',
      tieuDe: 'TCVN 12429-2:2020 Thịt mát. Phần 2: Thịt trâu, bò',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
      lienKet: 'https://thuvienphapluat.vn/tcvn/Cong-nghe-Thuc-pham/TCVN-12429-2-2020-Thit-mat-Phan-2-Thit-trau-bo-918928.aspx',
    },
    {
      ma: 'V132',
      tieuDe: 'TCVN 7046:2019 Thịt tươi',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2019,
      lienKet: 'https://thuvienphapluat.vn/tcvn/Cong-nghe-Thuc-pham/TCVN-7046-2019-Thit-tuoi-919244.aspx',
    },
    {
      ma: 'V134',
      tieuDe: 'Nghị định 37/2026 của Chính phủ, Chương IV Ghi nhãn hàng hóa',
      noiPhatHanh: 'Chính phủ',
      nam: 2026,
      lienKet: 'https://thuvienphapluat.vn/van-ban/Thuong-mai/Nghi-dinh-37-2026-ND-CP-bien-phap-to-chuc-Luat-Chat-luong-san-pham-hang-hoa-691138.aspx',
    },
    {
      ma: 'V210',
      tieuDe: 'Bài tuyên truyền: Phương pháp lựa chọn và bảo quản thực phẩm an toàn',
      noiPhatHanh: 'Cổng thông tin xã Hà Bình, Hà Trung, Thanh Hóa',
      nam: 2026,
      lienKet: 'https://habinh.hatrung.thanhhoa.gov.vn/web/print/phuong-phap-lua-chon-va-bao-quan-thuc-pham-an-toan.html',
    },
    {
      ma: 'V211',
      tieuDe: 'Thịt bò ánh xanh có an toàn?',
      noiPhatHanh: 'VnExpress',
      nam: 2026,
      lienKet: 'https://vnexpress.net/thit-bo-anh-xanh-co-an-toan-5090801.html',
    },
  ],
};
