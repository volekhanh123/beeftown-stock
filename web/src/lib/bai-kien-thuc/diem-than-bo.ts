/**
 * bai-10-diem-than-bo (/kien-thuc/diem-than-bo)
 * NHÁP, CHƯA DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 28/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'diem-than-bo',
  tieuDe: 'Diềm thăn bò là gì? Có phải nội tạng không? Nướng thế nào cho khỏi dai?',
  moTa: 'Diềm thăn bò là phần cơ hoành phía sườn, không phải nội tạng. Cách phân biệt diềm thăn ngoài, diềm thăn trong và cách nướng cho khỏi dai.',
  sapo: 'Diềm thăn bò là phần cơ hoành phía xương sườn, không phải nội tạng [Q104][B2]. Phần thịt này có tên tiếng Anh là outside skirt, tiếng Hàn là 안창살 (anchangsal) [Q104][B2]. Diềm thăn có thớ to, nên bạn thái ngang thớ rồi nướng nhanh để thịt dễ nhai [Q113][Q115][B2].',
  ngayDang: '2026-12-28',
  ngaySua: '2026-12-28',
  anhChinh: {
    loai: 'anh',
    anh: 'bai-tho-thit',
    khung: '3x2',
    alt: 'Cận cảnh mặt cắt của miếng thịt bò sống màu đỏ sẫm, thớ thịt thô hiện rõ và xen vài đường mỡ trắng mảnh.',
    nguonAnh: { tacGia: 'Jonathan Borba', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://unsplash.com/photos/rich-red-raw-meat-with-visible-muscle-fibers-lJjY_DB7Pjo', ngay: '2026-12-25' },
  },
  noiDung: [
    { loai: 'muc', id: 'diem-than-bo-nam-o-dau', chu: 'Diềm thăn bò nằm ở đâu trên con bò?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò nằm bên trong lồng ngực, ở phần cơ hoành ngăn giữa ngực và bụng [B2][Q104]. Miếng thịt dài và mỏng, nằm ngay dưới phần sườn [Q117][Q113].',
    },
    {
      loai: 'doan',
      chu: 'Người Hàn gọi diềm thăn bò là 안창살 vì miếng thịt trông giống miếng lót giày [Q116]. Ở Hàn Quốc, diềm thăn được xếp vào phần sườn và dùng để nướng [Q119].',
    },
    { loai: 'muc', id: 'diem-than-bo-co-phai-noi', chu: 'Diềm thăn bò có phải nội tạng không?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò là thịt cơ, không phải nội tạng [B2]. Phần thịt này thuộc cơ hoành, một bó cơ giúp giữ các cơ quan trong bụng [Q116]. Ở Mỹ, cơ hoành cũng được xếp vào nhóm thịt, không thuộc nhóm phụ phẩm [Q118].',
    },
    { loai: 'muc', id: 'diem-than-ngoai-diem-than-trong', chu: 'Diềm thăn ngoài, diềm thăn trong và thăn treo khác nhau thế nào?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn ngoài là phần cơ hoành phía sườn, diềm thăn trong là cơ ngang bụng, còn thăn treo nối cơ hoành với xương sống [Q104][Q31].',
    },
    {
      loai: 'doan',
      chu: 'Diềm thăn ngoài và diềm thăn trong đều dài, dẹt và nằm ở vùng ức bụng [Q104]. Diềm thăn trong ít mỡ hơn diềm thăn ngoài một chút [Q113][Q114]. Ở Beeftown, diềm thăn bò là diềm thăn ngoài [B2].',
    },
    {
      loai: 'doan',
      chu: 'Trong tiếng Hàn, 토시살 (tosisal) là phần cơ hoành bám gần cột sống, thịt mềm và có lượng mỡ vừa phải [Q116]. Còn diềm bụng (flap), người Pháp gọi là bavette, nằm ở mặt trong phần thăn hông dưới [Q31][B2].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Diềm thăn bò và các phần dễ nhầm',
        cot: ['Phần thịt', 'Tên khác', 'Nằm ở đâu'],
        hang: [
          ['Diềm thăn ngoài (diềm thăn bò ở Beeftown)', 'Outside skirt, 안창살', 'Phần cơ hoành phía xương sườn'],
          ['Diềm thăn trong', 'Inside skirt', 'Cơ ngang bụng, vùng ức bụng'],
          ['Thăn treo', 'Hanger', 'Bó cơ nối cơ hoành với xương sống'],
          ['토시살', 'Tosisal', 'Phần cơ hoành bám gần cột sống'],
          ['Diềm bụng', 'Flap, bavette', 'Mặt trong phần thăn hông dưới'],
        ],
        nguon: ['Q31', 'Q104', 'Q116', 'B2'],
      },
    },
    { loai: 'muc', id: 'diem-than-bo-mem-hay-dai', chu: 'Diềm thăn bò mềm hay dai?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò mềm nhưng khi nhai vẫn hơi dai giòn vì thớ thịt to [Q103][B2]. Khi đo độ mềm bằng máy, cơ hoành nằm trong nhóm phần thịt bò mềm nhất [K100].',
    },
    {
      loai: 'doan',
      chu: 'Nhìn miếng diềm thăn, bạn dễ thấy từng thớ thịt chạy dọc theo miếng [B2]. Cắn vào thấy thịt có độ đàn hồi nhưng vẫn dễ nhai [B2]. Càng nhai, bạn càng cảm nhận rõ vị thịt bò đậm đà [B2][Q113].',
    },
    { loai: 'muc', id: 'vi-sao-diem-than-bo-can', chu: 'Vì sao diềm thăn bò cần lột màng và thái ngang thớ?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò nguyên miếng thường còn dính màng cần lột sạch trước khi nướng [Q102][Q104]. Còn thái ngang thớ giúp cắt ngắn các sợi cơ, để bạn nhai thịt dễ hơn [Q115].',
    },
    {
      loai: 'doan',
      chu: 'Nếu mua cả miếng về nhà, bạn nhẹ tay kéo lớp gân và màng ở cả hai mặt theo chiều thớ để thịt khỏi rách [Q103]. Sau đó, bạn nhìn xem thớ thịt chạy theo hướng nào rồi thái ngang qua các thớ ấy [Q104].',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, diềm thăn bò đã được lột màng và thái ngang thớ [B2]. Bạn đọc nhãn, chọn khay thịt bọc màng ôm sát tại quầy rồi cùng cả bàn nướng trên vỉ gas.',
    },
    { loai: 'muc', id: 'nuong-diem-than-bo-tai-ban', chu: 'Nướng diềm thăn bò tại bàn thế nào?' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò hợp nướng nhanh trên vỉ thật nóng, đến mức tái vừa (medium rare) hoặc chín vừa (medium) [B2][Q113]. Để an toàn, thịt bò nguyên miếng cần đạt 63°C ở bên trong rồi nghỉ 3 phút trước khi ăn [Q45].',
    },
    {
      loai: 'danh-sach',
      danhSo: true,
      muc: [
        'Đợi vỉ thật nóng rồi mới đặt thịt lên để mặt thịt xém nhanh [Q113][B2].',
        'Để ý miếng thịt trên vỉ, tránh nướng quá lâu [B2].',
        'Thử miếng đầu tiên không chấm gì để cảm nhận rõ vị thịt bò [B2].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Nếu chưa quen tay, bạn có thể nhờ nhân viên nướng giúp vài miếng đầu. Để biết từng mức chín ứng với bao nhiêu độ, bạn đọc bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    {
      loai: 'doan',
      chu: 'Bạn có thể xem ảnh từng phần thịt ở trang [Các phần thịt bò](/phan-thit-bo) và [đặt bàn](/dat-ban) trước khi đến quán.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Diềm thăn bò có cần ướp không?',
          dap: 'Diềm thăn bò không cần ướp vẫn nướng được, nhưng phần thịt thớ to này cũng rất hợp để ướp [Q104]. Bạn xem cách ướp và thời gian ướp trong bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong).',
        },
        {
          hoi: 'Diềm thăn bò hợp với ai?',
          dap: 'Diềm thăn bò hợp với bạn nếu bạn thích vị bò đậm và cảm giác dai giòn khi nhai [B2]. Nếu thích thịt thật mềm, bạn nên cân nhắc vì diềm thăn vẫn có độ dai chắc [B2].',
        },
        {
          hoi: 'Diềm thăn bò khác dẻ sườn bò thế nào?',
          dap: 'Diềm thăn bò là phần cơ hoành có thớ to, vị bò đậm, còn dẻ sườn nằm giữa các xương sườn và ăn béo thơm hơn [B2]. Bạn đọc thêm ở bài [Dẻ sườn bò là gì?](/kien-thuc/de-suon-bo).',
        },
        {
          hoi: 'Vì sao mỗi nơi tả diềm thăn bò một kiểu?',
          dap: 'Mỗi nơi bán có thể gọi các phần thịt bò bằng tên tiếng Việt khác nhau [B2]. Khi mua, bạn có thể hỏi thêm tên tiếng Anh để biết mình chọn đúng phần thịt chưa. Diềm thăn bò ở Beeftown có tên tiếng Anh là outside skirt [B2].',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'Q104',
      tieuDe: 'Skirt Meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Canada Beef',
      nam: 2020,
      lienKet: 'https://canadabeef.ca/wp-content/uploads/2020/06/Skirt_Meat.pdf',
    },
    {
      ma: 'Q113',
      tieuDe: 'Outside Skirt',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (NCBA, Beef Checkoff)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cuts/cut/2849/outside-skirt',
    },
    {
      ma: 'Q114',
      tieuDe: 'Inside Skirt',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (NCBA, Beef Checkoff)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cuts/cut/2848/inside-skirt',
    },
    {
      ma: 'Q115',
      tieuDe: 'Fajita Cut Guide',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (NCBA, Beef Checkoff)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/food-professionals/food-professional-content/fajita-cut-guide',
    },
    {
      ma: 'Q117',
      tieuDe: 'Plate Skirt Steak',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'University of Kentucky, Animal & Food Sciences',
      nam: 2026,
      lienKet: 'https://afs.ca.uky.edu/livestock/beef/retail-cuts/plate-skirt-steak',
    },
    {
      ma: 'Q118',
      tieuDe: '9 CFR §301.2, Definitions',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Quy định liên bang Mỹ về kiểm tra thịt (USDA FSIS), bản đăng trên Cornell Law School LII',
      nam: 2026,
      lienKet: 'https://www.law.cornell.edu/cfr/text/9/301.2',
    },
    {
      ma: 'Q103',
      tieuDe: 'Skirt steaks (diaphragm)',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'AHDB (Anh)',
      nam: 2026,
      lienKet: 'https://ahdb.org.uk/skirt-steaks-diaphragm',
    },
    {
      ma: 'Q102',
      tieuDe: 'Outside Skirt Steak',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cargill MasterCuts',
      nam: 2026,
      lienKet: 'https://mastercutstools.cargill.com/?p=172',
    },
    {
      ma: 'Q119',
      tieuDe: '알고 계세요?! 갈비',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'KAPE누리 số 194, Viện Đánh giá chất lượng sản phẩm chăn nuôi Hàn Quốc (KAPE)',
      nam: 2012,
      lienKet: 'https://koreascience.kr/article/JAKO201257749416719.pdf',
    },
    {
      ma: 'Q116',
      tieuDe: '고기이야기, 쇠고기의 특수부위 및 부산물',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'KAPE누리 số 216, Viện Đánh giá chất lượng sản phẩm chăn nuôi Hàn Quốc (KAPE)',
      nam: 2014,
      lienKet: 'https://koreascience.kr/article/JAKO201443358899177.pdf',
    },
    {
      ma: 'K100',
      tieuDe: 'Warner–Bratzler shear evaluations of 40 bovine muscles',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Belew và cộng sự, Meat Science 64',
      nam: 2003,
      lienKet: 'https://doi.org/10.1016/S0309-1740(02)00242-5',
    },
    {
      ma: 'Q31',
      tieuDe: 'Thinner cuts of beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'University of Minnesota Extension',
      nam: 2026,
      lienKet: 'https://extension.umn.edu/beef-post-harvest/thinner-cuts-beef',
    },
    {
      ma: 'Q45',
      tieuDe: 'Cook to a Safe Minimum Internal Temperature',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'FoodSafety.gov (Mỹ)',
      nam: 2024,
      lienKet: 'https://www.foodsafety.gov/print/pdf/node/10',
    },
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán và trang Các phần thịt bò',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
