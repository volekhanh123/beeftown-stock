/**
 * bai-4-phan-nao-ngon (/kien-thuc/thit-bo-nuong-phan-nao-ngon)
 * Khánh duyệt chữ ngày 23/12/2026 ("Duyệt cả 5 bài"). Chữ: Claude viết nháp (22/12/2026), GPT-6.3-Astra viết lại hai lần qua cầu nối trên KiG1416 (lần 2 ngày
 * 23/12: dễ hiểu hơn, hợp GEO, không tên cơ quan hay nghiên cứu trong câu), Claude soát số, nguồn và các ý an toàn (23/12).
 * Sửa chữ thì bỏ `duyet` và xin Khánh duyệt lại bản mới. ngayDang theo lịch đăng 26/12/2026 đến 07/01/2027. Ảnh chính: ảnh mạng có giấy phép dùng thương mại không cần ghi tên (Khánh 24/12/2026 "Có thể tìm ảnh mạng, không
 * cần ghi minh hoạ nhé", "Tìm ảnh"), thư mục public/anh-bai; nguồn ở web/cong-cu/anh/NGUON-ANH-BAI.md. Đổi ảnh không đổi chữ bài.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-nuong-phan-nao-ngon',
  tieuDe: 'Thịt bò nướng phần nào ngon? Chọn theo độ mềm và vị béo',
  moTa: 'Thịt bò nướng phần nào mềm, phần nào béo thơm? So sánh lõi vai, nạc vai, đầu thăn ngoại, dẻ sườn và diềm thăn để chọn đúng khẩu vị.',
  sapo: 'Thích thịt bò nướng mềm, ít béo, bạn chọn lõi vai bò [B2]. Thích vị béo thơm, bạn chọn đầu thăn ngoại hoặc dẻ sườn bò [B2]. Nếu thích miếng thịt dai giòn, đậm mùi bò, bạn chọn diềm thăn bò [B2].',
  ngayDang: '2026-12-27',
  ngaySua: '2026-12-27',
  duyet: { ngay: '2026-12-23', loi: 'Duyệt cả 5 bài' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-cac-phan-thit',
    khung: '3x2',
    alt: 'Nhiều miếng thịt bò sống thuộc các phần khác nhau xếp thành hàng trên nền đá xám, vân mỡ trắng nhiều ít khác nhau, bên cạnh có tỏi, tiêu và muối.',
    nguonAnh: { tacGia: 'Sergey Kotenev', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/a-group-of-raw-meats-on-a-table--47X0XodINg', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'bang-chon-nhanh', chu: 'Bảng chọn nhanh' },
    {
      loai: 'bang',
      bang: {
        ten: 'Chọn phần thịt bò và mức chín theo khẩu vị',
        cot: ['Bạn thích', 'Nên chọn', 'Mức chín gợi ý'],
        hang: [
          ['Mềm, ít béo', 'Lõi vai bò', 'Tránh nướng quá chín vì thịt dễ khô'],
          ['Mọng nước, đậm vị', 'Nạc vai bò', 'Tái vừa hoặc chín vừa'],
          ['Mềm, béo thơm', 'Đầu thăn ngoại', 'Tái vừa hoặc chín vừa'],
          ['Béo, hơi dai', 'Dẻ sườn bò', 'Chín vừa hoặc gần chín'],
          ['Đậm mùi bò, dai giòn', 'Diềm thăn bò', 'Tái vừa hoặc chín vừa'],
        ],
        nguon: ['B2'],
      },
    },
    { loai: 'muc', id: 'thich-thit-bo-nuong-mem-thi', chu: 'Thích thịt bò nướng mềm thì nên chọn phần nào?' },
    {
      loai: 'doan',
      chu: 'Thích thịt mềm, bạn chọn lõi vai bò hoặc nạc vai bò. Thịt vai không dai như nhiều người nghĩ. Lõi vai thuộc nhóm phần thịt mềm nhất của con bò, cùng nhóm với thăn nội [K30].',
    },
    {
      loai: 'doan',
      chu: 'Khi ăn thử, người ta chấm nạc vai và lõi vai mềm hơn hẳn thăn lưng [K31]. Lõi vai còn là một trong những phần mọng nước nhất [K31].',
    },
    {
      loai: 'doan',
      chu: 'Lõi vai bò có một dải gân dày chạy dọc giữa miếng thịt. Nếu không thích ăn gân, bạn chọn lõi vai đã lọc gân [B2]. Nếu thích nhai hơi dai một chút, bạn chọn lõi vai nguyên gân [B2].',
    },
    { loai: 'muc', id: 'thich-thit-bo-nuong-beo-thom', chu: 'Thích thịt bò nướng béo thơm thì nên chọn phần nào?' },
    {
      loai: 'doan',
      chu: 'Thích thịt bò nướng béo thơm, bạn chọn đầu thăn ngoại hoặc dẻ sườn bò. Đầu thăn ngoại có những đường mỡ xen giữa các thớ thịt nên ăn vừa béo vừa mọng nước [B2]. Phần nắp bên ngoài rất mềm, còn phần lõi ở giữa dai hơn một chút [B2].',
    },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò là phần thịt nằm giữa các xương sườn [Q30]. Ở bò Hàn Quốc, dẻ sườn có nhiều mỡ nhất trong các phần thịt được so sánh [K32]. Dẻ sườn dai hơn đầu thăn ngoại, nhưng càng nhai bạn càng thấy rõ vị béo thơm [B2].',
    },
    { loai: 'muc', id: 'thich-thit-nuong-dam-mui-bo', chu: 'Thích thịt nướng đậm mùi bò thì nên chọn phần nào?' },
    {
      loai: 'doan',
      chu: 'Thích thịt nướng đậm mùi bò, bạn chọn diềm thăn bò. Diềm thăn là phần cơ hoành nằm phía trong lồng ngực của con bò [Q30]. Thịt có thớ to, dễ nhìn thấy, ăn vừa dai giòn vừa đậm mùi bò [B2].',
    },
    {
      loai: 'doan',
      chu: 'Diềm thăn ngoài mềm hơn diềm thăn trong [Q31]. Để miếng diềm thăn dễ nhai hơn, bạn nhìn xem thớ thịt chạy theo hướng nào rồi thái ngang qua thớ [Q31].',
    },
    { loai: 'muc', id: 'nuong-thit-bo-the-nao-de', chu: 'Nướng thịt bò thế nào để thịt không bị dai?' },
    {
      loai: 'doan',
      chu: 'Để thịt bò nướng dễ nhai, bạn tránh nướng quá lâu và nhớ thái thịt ngang thớ [Q31].',
    },
    {
      loai: 'danh-sach',
      danhSo: true,
      muc: [
        'Đợi vỉ thật nóng rồi mới đặt thịt bò lên để mặt thịt xém thơm.',
        'Mỗi lượt chỉ nướng vài miếng để miếng nào cũng chạm mặt vỉ.',
        'Khi thịt vừa chín tới, bạn chuyển thịt ra rìa vỉ. Nếu để ở giữa vỉ, thịt sẽ tiếp tục chín [B2].',
        'Thái thịt bò ngang thớ để miếng thịt dễ nhai hơn [Q31].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Để biết từng mức chín tương ứng với bao nhiêu độ, bạn đọc bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong). Bạn cũng có thể xem ảnh và vị trí từng phần thịt trên con bò ở trang [Các phần thịt bò](/phan-thit-bo).',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn chọn khay thịt ngay tại quầy rồi tự nướng tại bàn. Bạn có thể xem [Thực đơn](/thuc-don) hoặc [đặt bàn](/dat-ban) trước khi đến quán.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Lần đầu ăn bò nướng nên gọi phần nào?',
          dap: 'Lần đầu ăn bò nướng, bạn có thể gọi lõi vai hoặc đầu thăn ngoại để thử vị thịt mềm [B2]. Bạn gọi thêm diềm thăn bò để thử vị thịt đậm đà hơn [B2]. Thử cả hai trong cùng bữa ăn, bạn sẽ dễ nhận ra mình thích kiểu nào hơn.',
        },
        {
          hoi: 'Có cần ướp thịt bò trước khi nướng không?',
          dap: 'Bạn không nhất thiết phải ướp thịt bò trước khi nướng. Với phần thịt có thớ to như diềm thăn bò, bạn có thể ướp trong ngăn mát từ 2 đến 24 giờ để thịt đậm vị hơn [Q31]. Bạn xem cách ướp và thời gian ướp từng phần thịt trong bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'K30',
      tieuDe: 'Ranking of Beef Muscles for Tenderness',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Calkins và Sullivan, Đại học Nebraska',
      nam: 2007,
      lienKet: 'https://www.beefresearch.org/resources/product-quality/fact-sheets/ranking-of-beef-muscles-for-tenderness',
    },
    {
      ma: 'K31',
      tieuDe: 'Palatability of beef chuck, loin, and round muscles from three USDA quality grades',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Nyquist và cộng sự, Journal of Animal Science, tập 96',
      nam: 2018,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6162571/',
    },
    {
      ma: 'K32',
      tieuDe: 'Meat Tenderness Characteristics of Ten Major Muscles from Hanwoo Steers according to Quality Grades of Carcasses',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Lee và cộng sự, Korean Journal for Food Science of Animal Resources, tập 37',
      nam: 2017,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5599580/',
    },
    {
      ma: 'Q30',
      tieuDe: 'Institutional Meat Purchase Specifications, Fresh Beef Series 100',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Bộ Nông nghiệp Mỹ (USDA)',
      nam: 2020,
    },
    {
      ma: 'Q31',
      tieuDe: 'Beef cuts on a budget',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'University of Minnesota Extension',
      nam: 2026,
      lienKet: 'https://extension.umn.edu/beef/thinner-cuts-beef',
    },
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
