/**
 * bai-16-thit-bo-nhap-khau-mat-va-dong (/kien-thuc/thit-bo-nhap-khau-mat-va-dong)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 30/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-nhap-khau-mat-va-dong',
  tieuDe: 'Thịt bò nhập khẩu: hàng mát và hàng đông khác nhau thế nào?',
  moTa: 'Thịt bò nhập khẩu hàng mát và hàng đông khác nhau ở nhiệt độ bảo quản, hạn dùng và độ mọng nước. Bạn có thể phân biệt hai loại qua nhãn trên gói thịt.',
  sapo: 'Thịt bò nhập khẩu hàng mát được giữ từ 0°C đến 4°C và không đông đá [V130]. Hàng đông được cấp đông đến khi nhiệt độ giữa miếng thịt xuống âm 12°C hoặc thấp hơn [V131]. Thịt bò đông lạnh để được lâu hơn nhưng khi rã đông có thể mất nước và bớt mọng [V131] [K171].',
  ngayDang: '2026-12-30',
  ngaySua: '2026-12-30',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-tu-mat',
    khung: '3x2',
    alt: 'Các khay thịt đỏ sống bọc màng trong suốt xếp trong tủ mát, có khay thịt thái miếng và khay thịt cắt khối.',
    nguonAnh: { tacGia: 'engin akyurt', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/raw-red-meat-in-supermarket-cabinet-Rs4O2IVTtTM', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'thit-bo-nhap-khau-hang-mat', chu: 'Thịt bò nhập khẩu hàng mát và hàng đông là gì?' },
    {
      loai: 'doan',
      chu: 'Thịt bò mát là thịt được làm lạnh ngay sau khi giết mổ [V130]. Từ lúc vận chuyển đến khi bảo quản, thịt luôn được giữ ở 0°C đến 4°C [V130].',
    },
    {
      loai: 'doan',
      chu: 'Thịt bò đông lạnh là thịt được cấp đông và giữ ở mức âm 12°C trở xuống ngay giữa miếng thịt, kể cả khi vận chuyển [V131]. Riêng với thịt cấp đông nhanh, chuẩn quốc tế yêu cầu cả miếng thịt phải lạnh từ âm 18°C trở xuống [Q170].',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể xem cách phân biệt thịt nóng, thịt mát và thịt đông lạnh trong bài [Thịt bò mát là gì?](/kien-thuc/thit-bo-mat-la-gi).',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Thịt bò nhập khẩu hàng mát và hàng đông',
        cot: ['Điểm so sánh', 'Hàng mát', 'Hàng đông'],
        hang: [
          ['Nhiệt độ bảo quản', '0°C đến 4°C', 'Âm 12°C trở xuống ở giữa miếng thịt, âm 18°C trở xuống với hàng cấp đông nhanh theo chuẩn quốc tế'],
          ['Hạn bảo quản', 'Ngắn, xem trên gói', 'Tối đa 18 tháng từ ngày sản xuất'],
          ['Khi sờ vào thịt', 'Dẻo, ẩm, có độ đàn hồi', 'Cứng, bề mặt khô'],
          ['Có cần rã đông không?', 'Không', 'Có'],
        ],
        nguon: ['V130', 'V131', 'Q170', 'V138'],
      },
    },
    { loai: 'muc', id: 'thit-bo-mat-nhap-khau-di', chu: 'Thịt bò mát nhập khẩu đi đường biển sao vẫn giữ được lâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò mát có thể đi tàu biển nhiều tuần nhờ được hút chân không và giữ lạnh liên tục ở gần âm 1°C [Q176]. Suốt chặng đường biển, thịt nằm trong container lạnh [Q177].',
    },
    {
      loai: 'doan',
      chu: 'Thịt bò mát nhập khẩu cũng có thể đi máy bay [Q177]. Chẳng hạn, một chuyến hàng đi máy bay mất khoảng 4 đến 5 ngày, tính cả thời gian đi xe lạnh và nằm kho lạnh [Q177]. Đi tàu biển mất trung bình khoảng 15 ngày [Q177].',
    },
    { loai: 'muc', id: 'thit-bo-mat-va-thit-bo', chu: 'Thịt bò mát và thịt bò đông lạnh để được bao lâu?' },
    {
      loai: 'doan',
      chu: 'Thịt bò mát có hạn dùng ngắn, bạn xem ngày cụ thể in trên gói [V130]. Thịt bò đông lạnh có hạn bảo quản tối đa 18 tháng từ ngày sản xuất [V131].',
    },
    {
      loai: 'doan',
      chu: 'Khi thịt đông đá, vi khuẩn ngừng phát triển nhưng phần mỡ vẫn có thể ôi dần, làm thịt mất ngon [Q70]. Bạn xem thêm thời gian bảo quản thịt trong ngăn mát và ngăn đông ở nhà trong bài [Rã đông thịt bò thế nào cho đúng?](/kien-thuc/ra-dong-thit-bo).',
    },
    { loai: 'muc', id: 'thit-bo-dong-lanh-an-co', chu: 'Thịt bò đông lạnh ăn có kém ngon hơn thịt bò mát không?' },
    {
      loai: 'doan',
      chu: 'Thịt bò đông lạnh có thể bớt mọng và hơi dai hơn sau khi rã đông [K170]. Dù vậy, khi ăn thử bít tết có cùng thời gian ủ, người ăn không thấy thịt từng cấp đông kém ngon hơn [K172].',
    },
    {
      loai: 'doan',
      chu: 'Vì sao thịt rã đông hay chảy nước? Khi thịt đông lại, nước trong thịt tạo thành những tinh thể đá nhỏ, làm vỡ màng tế bào [K171]. Vì vậy, một phần nước trong miếng thịt chảy ra khi bạn rã đông [K171].',
    },
    { loai: 'muc', id: 'nhin-nhan-the-nao-de-biet', chu: 'Nhìn nhãn thế nào để biết thịt bò mát hay đông lạnh?' },
    {
      loai: 'doan',
      chu: 'Bạn xem nhiệt độ bảo quản ghi trên nhãn để phân biệt thịt bò mát và thịt bò đông lạnh. Thịt mát được giữ từ 0°C đến 4°C [V130]. Với thịt đông lạnh, mức bảo quản trong ngăn đông là âm 18°C trở xuống [Q61].',
    },
    {
      loai: 'doan',
      chu: 'Thịt bò nhập khẩu bán ở Việt Nam phải có nhãn tiếng Việt [V134]. Nếu nhãn gốc thiếu thông tin bắt buộc bằng tiếng Việt, gói thịt phải có thêm nhãn phụ và vẫn giữ nhãn gốc [V134].',
    },
    {
      loai: 'doan',
      chu: 'Trên nhãn, bạn có thể xem tên hàng, xuất xứ, tên và địa chỉ đơn vị chịu trách nhiệm về sản phẩm [V134]. Ngày sản xuất thường viết tắt là NSX, còn hạn sử dụng là HSD [V134].',
    },
    {
      loai: 'doan',
      chu: 'Khi cầm khay thịt lên, bạn có thể kiểm tra thêm vài điểm.',
    },
    {
      loai: 'danh-sach',
      muc: [
        'Độ cứng của thịt. Thịt mát dẻo, ẩm và có độ đàn hồi. Thịt đông lạnh cứng, bề mặt khô [V138].',
        'Lớp đá trên gói. Nếu thấy đá hoặc nước đóng băng trên gói thịt đông lạnh, bạn đừng mua. Gói thịt có thể đã từng ấm lên [Q174].',
        'Bao bì. Bạn chọn gói kín, không thủng, không rách [Q174].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Nếu vẫn chưa chắc, bạn cứ hỏi người bán xem thịt đã từng cấp đông chưa.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Thịt bò ở Beeftown là hàng mát hay hàng đông?',
          dap: 'Thịt bò ở Beeftown là thịt mát, không qua cấp đông [B1]. Thịt nhập khẩu của quán đi máy bay và được giữ lạnh suốt hành trình [B1]. Bạn có thể chọn khay thịt và đọc nhãn ngay tại quầy, hoặc xem các khay mang về ở trang [Mua thịt về](/mua-thit-ve).',
        },
        {
          hoi: 'Thịt bò đông lạnh có an toàn không?',
          dap: 'Thịt bò được giữ đông liên tục có thể an toàn gần như vô thời hạn [Q173]. Tuy vậy, cấp đông chỉ làm vi khuẩn ngừng hoạt động chứ không diệt được chúng [Q173]. Khi thịt rã đông, vi khuẩn có thể hoạt động trở lại [Q173].',
        },
        {
          hoi: 'Thịt bò mát hút chân không giữ được bao lâu?',
          dap: 'Khối thịt bò lớn được hút chân không tại nhà máy có thể giữ được nhiều tuần nếu luôn ở gần âm 1°C [Q176]. Thịt đã cắt miếng để bán lẻ có hạn dùng ngắn hơn, bạn xem hạn in trên gói [V130]. Nếu mở tủ lạnh thấy thịt trong gói có màu tím, bạn đọc thêm bài [Thịt bò hút chân không có màu tím có sao không?](/kien-thuc/thit-bo-hut-chan-khong-mau-tim).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'V130',
      tieuDe: 'TCVN 12429-2:2020 Thịt mát. Phần 2: Thịt trâu, bò',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
      lienKet: 'https://thuvienphapluat.vn/tcvn/Cong-nghe-Thuc-pham/TCVN-12429-2-2020-Thit-mat-Phan-2-Thit-trau-bo-918928.aspx',
    },
    {
      ma: 'V131',
      tieuDe: 'TCVN 7047:2020 Thịt đông lạnh',
      noiPhatHanh: 'Bộ Khoa học và Công nghệ',
      nam: 2020,
      lienKet: 'https://thuvienphapluat.vn/TCVN/Cong-nghe-Thuc-pham/TCVN-7047-2020-Thit-dong-lanh-919246.aspx',
    },
    {
      ma: 'V134',
      tieuDe: 'Nghị định 37/2026/NĐ-CP, Chương IV Ghi nhãn hàng hóa',
      noiPhatHanh: 'Chính phủ',
      nam: 2026,
      lienKet: 'https://thuvienphapluat.vn/van-ban/Thuong-mai/Nghi-dinh-37-2026-ND-CP-bien-phap-to-chuc-Luat-Chat-luong-san-pham-hang-hoa-691138.aspx',
    },
    {
      ma: 'V138',
      tieuDe: 'Thịt mát đã được ưu tiên sử dụng trong bữa ăn của nhiều gia đình',
      noiPhatHanh: 'Cổng thông tin Bộ Công Thương (nguồn Tổng cục Quản lý thị trường)',
      nam: 2022,
      lienKet: 'https://moit.gov.vn/quan-ly-thi-truong/thit-mat-da-duoc-uu-tien-su-dung-trong-bua-an-cua-nhieu-gia-dinh.html',
    },
    {
      ma: 'Q61',
      tieuDe: 'Cold Food Storage Chart',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov (Bộ Y tế và Dịch vụ Nhân sinh Mỹ)',
      nam: 2023,
      lienKet: 'https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts',
    },
    {
      ma: 'Q70',
      tieuDe: 'Storage life of meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Meat Technology Update (CSIRO, Food Science Australia)',
      nam: 2002,
      lienKet: 'https://meatupdate.csiro.au/Storage-Life-of-Meat.pdf',
    },
    {
      ma: 'Q170',
      tieuDe: 'Recommended International Code of Practice for the Processing and Handling of Quick Frozen Foods, CAC/RCP 8-1976',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Codex Alimentarius (FAO, WHO)',
      nam: 2008,
      lienKet: 'https://www.fisheries.noaa.gov/s3/2023-12/CXP-CAC-RCP8.pdf',
    },
    {
      ma: 'Q173',
      tieuDe: 'Freezing and Food Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA FSIS)',
      nam: 2026,
      lienKet: 'https://www.fsis.usda.gov/es/node/3304',
    },
    {
      ma: 'Q174',
      tieuDe: 'Shopping, Meat Safety',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Illinois Extension (University of Illinois)',
      nam: 2026,
      lienKet: 'https://extension.illinois.edu/meat-safety/shopping',
    },
    {
      ma: 'Q176',
      tieuDe: 'Impact of extended shelf-life of chilled beef into overseas markets',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Australian Meat Processor Corporation',
      nam: 2018,
      lienKet: 'https://ampc.com.au/media/4b5mvfam/ampc_impactofextendedshelflifeofchilledbeefintooverseasmarkets_snapshot.pdf',
    },
    {
      ma: 'Q177',
      tieuDe: 'Reefers and Source Loading in the Chilled Meat Cold Chain',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Rodrigue, The Geography of Transport Systems (Routledge)',
      nam: 2024,
      lienKet: 'https://transportgeography.org/contents/applications/cold-chain-logistics/reefers-source-loading-meat/',
    },
    {
      ma: 'K172',
      tieuDe: 'Evaluation of Fresh and Frozen Beef Strip Loins of Equal Aging Periods for Palatability Traits',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Beyer và cộng sự, Meat and Muscle Biology 8(1)',
      nam: 2024,
      lienKet: 'https://iastatedigitalpress.com/mmb/article/id/16903',
    },
    {
      ma: 'K170',
      tieuDe: 'Effect of Novel Quick Freezing Techniques Combined with Different Thawing Processes on Beef Quality',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Jo và cộng sự, Korean Journal for Food Science of Animal Resources 34(6)',
      nam: 2014,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4662192',
    },
    {
      ma: 'K171',
      tieuDe: 'Effects of Freezing, Frozen Storage and Thawing on the Water Status, Quality, Nutrition and Digestibility of Meat: A Review',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Zhu và cộng sự, Food Science & Nutrition 13(8)',
      nam: 2025,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12331523/',
    },
    {
      ma: 'B1',
      tieuDe: 'Quy trình nhận, ủ và đóng gói thịt của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
