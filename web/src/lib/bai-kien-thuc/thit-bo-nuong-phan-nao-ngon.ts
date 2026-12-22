/**
 * BÀI 4 — THỊT BÒ NƯỚNG PHẦN NÀO NGON? (/kien-thuc/thit-bo-nuong-phan-nao-ngon)
 * =============================================================================
 * NHÁP 22/12/2026, CHƯA DUYỆT. Mở theo từ khóa: "thịt bò nướng phần nào ngon" 210 lượt tìm mỗi tháng ở Việt Nam (Google
 * Keyword Planner, 12/2025 đến 11/2026), Beeftown chưa có trong hai trang kết quả đầu. Claude viết nháp và gắn mã nguồn;
 * CHƯA qua cầu nối GPT (luật chữ ở lib/kien-thuc.ts), Khánh chưa duyệt chữ.
 *
 * Nguồn mới (mã tạm như bài 2, 3): K30 Calkins và Sullivan 2007 (xếp hạng độ mềm 40 cơ), K31 Nyquist 2018 (210 người ăn thử,
 * thang 0 đến 100, nướng tới 71°C; "nạc vai" = LCS cắt từ chuck roll, "lõi vai" = infraspinatus, thăn lưng = longissimus
 * lumborum), K32 Lee 2017 (10 cơ của bò Hàn Quốc, cơ liên sườn nhiều mỡ nhất), Q30 USDA IMPS 100 (121C, 124A), Q31 University
 * of Minnesota Extension 2026. B2: tài liệu đào tạo thịt bò của quán, cùng dữ kiện với lib/phan-bo.ts.
 * Ảnh chính dùng lại ảnh khay đầu thăn ngoại của bài 1, 2 (không thêm byte ảnh nào).
 *
 * ngayDang, ngaySua là ngày giữ chỗ: đổi thành ngày thật lúc Khánh cho gộp.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'thit-bo-nuong-phan-nao-ngon',
  tieuDe: 'Thịt bò nướng phần nào ngon? Chọn theo độ mềm và vị béo',
  moTa: 'Thịt bò nướng nên chọn phần nào: lõi vai, nạc vai, đầu thăn ngoại, dẻ sườn hay diềm thăn? So độ mềm, vị béo và cách nướng để thịt không bị dai.',
  sapo: 'Tùy bạn thích mềm, béo hay đậm vị bò. Thích mềm mà ít béo, bạn chọn lõi vai bò; thích béo thơm, chọn đầu thăn ngoại hoặc dẻ sườn bò; thích đậm mùi thịt bò, chọn diềm thăn bò [B2]. Phần nào cũng dễ bị dai nếu nướng quá lâu hoặc thái dọc thớ.',
  ngayDang: '2026-12-22',
  ngaySua: '2026-12-22',
  anhChinh: {
    loai: 'anh',
    anh: 'phan-bo-dau-than-ngoai',
    khung: '4x3',
    alt: 'Một lát đầu thăn ngoại dày trong khay đen của Beeftown, thớ thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-05' },
  },
  noiDung: [
    { loai: 'muc', id: 'bang-chon-nhanh', chu: 'Bảng chọn nhanh' },
    {
      loai: 'bang',
      bang: {
        ten: 'Chọn phần thịt bò nướng theo khẩu vị',
        cot: ['Bạn thích', 'Nên chọn', 'Mức chín gợi ý'],
        hang: [
          ['Mềm, ít béo', 'Lõi vai bò', 'Đừng nướng quá chín, thịt dễ khô'],
          ['Mọng nước, đậm vị', 'Nạc vai bò', 'Medium rare hoặc medium'],
          ['Mềm và béo thơm', 'Đầu thăn ngoại', 'Medium rare hoặc medium'],
          ['Béo, nhai rõ', 'Dẻ sườn bò', 'Medium hoặc medium well'],
          ['Đậm mùi bò, dai giòn', 'Diềm thăn bò', 'Medium rare hoặc medium'],
        ],
        nguon: ['B2'],
      },
    },
    { loai: 'muc', id: 'thich-mem', chu: 'Thích thịt mềm: lõi vai bò và nạc vai bò' },
    {
      loai: 'doan',
      chu: 'Nhiều người nghĩ thịt vai thì dai. Lõi vai bò là ngoại lệ: trong bảng xếp hạng độ mềm 40 cơ thịt bò của Đại học Nebraska, phần này đứng thứ 2, chỉ sau thăn nội [K30].',
    },
    {
      loai: 'doan',
      chu: 'Người ăn cũng thấy vậy. Một nghiên cứu năm 2018 mời 210 người chấm từng miếng bò nướng theo thang 0 đến 100 [K31]. Về độ mềm, nạc vai được 78,4 điểm, lõi vai 75,9 điểm, còn thăn lưng 63,2 điểm [K31]. Lõi vai cũng có điểm mọng nước cao nhất trong 9 phần được thử, 73,7 điểm [K31].',
    },
    {
      loai: 'doan',
      chu: 'Lõi vai có một dải gân dày chạy dọc ở giữa. Nếu không thích gân, bạn chọn loại đã xẻ và lọc bỏ gân; nếu thích nhai rõ hơn, chọn lõi vai bò nguyên gân [B2].',
    },
    { loai: 'muc', id: 'thich-beo', chu: 'Thích béo thơm: đầu thăn ngoại và dẻ sườn bò' },
    {
      loai: 'doan',
      chu: 'Đầu thăn ngoại có vân mỡ xen trong thịt, vị béo đậm và mọng nước. Phần nắp bao quanh bên ngoài đặc biệt mềm, phần lõi ở giữa nhai rõ hơn một chút [B2].',
    },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò là phần thịt nằm giữa các xương sườn [Q30]. Khi đo 10 cơ thịt của bò Hàn Quốc, các nhà nghiên cứu thấy phần thịt này nhiều mỡ nhất [K32]. Dẻ sườn dai hơn đầu thăn ngoại, bù lại càng nhai càng thấy béo thơm [B2].',
    },
    { loai: 'muc', id: 'thich-dam-vi', chu: 'Thích đậm mùi thịt bò: diềm thăn bò' },
    {
      loai: 'doan',
      chu: 'Diềm thăn bò là cơ hoành, nằm phía trong lồng ngực [Q30]. Thớ thịt thô, dễ nhìn thấy, ăn dai giòn và rất đậm mùi bò [B2]. Diềm có hai loại; loại bên ngoài, tiếng Anh là outside skirt, mềm hơn loại bên trong [Q31].',
    },
    {
      loai: 'doan',
      chu: 'Vì thớ thô, cách thái ảnh hưởng rất nhiều tới độ dai. Hãy nhìn hướng của thớ thịt rồi thái cắt ngang qua thớ [Q31].',
    },
    { loai: 'muc', id: 'nuong-khong-dai', chu: 'Nướng thế nào để thịt không dai?' },
    {
      loai: 'danh-sach',
      danhSo: true,
      muc: [
        'Để vỉ thật nóng rồi mới đặt thịt lên, cho mặt thịt xém thơm.',
        'Nướng ít miếng một lượt, để miếng nào cũng chạm mặt vỉ.',
        'Thịt vừa chín tới thì chuyển ra rìa vỉ. Để ở giữa, thịt vẫn tiếp tục chín [B2].',
        'Cho thịt nghỉ một chút rồi thái ngang thớ, thịt sẽ dễ nhai hơn [Q31].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Bạn muốn xem ảnh từng phần và vị trí trên con bò thì mở trang [Các phần thịt bò](/phan-thit-bo). Ở Beeftown, bạn chọn khay thịt ngay tại quầy rồi nướng tại bàn; xem giá ở [Thực đơn](/thuc-don) hoặc [đặt bàn](/dat-ban) trước.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Lần đầu ăn bò nướng nên gọi phần nào?',
          dap: 'Bạn thử hai phần khác nhau: một phần mềm như lõi vai hoặc đầu thăn ngoại, một phần đậm vị như diềm thăn bò. Ăn cạnh nhau, bạn sẽ biết ngay mình thích kiểu nào.',
        },
        {
          hoi: 'Diềm thăn bò có dai không?',
          dap: 'Có độ dai giòn nhưng vẫn dễ nhai nếu thái ngang thớ và không nướng quá lâu [Q31][B2]. Nếu chỉ thích thịt thật mềm, bạn chọn đầu thăn ngoại [B2].',
        },
        {
          hoi: 'Có cần ướp thịt bò trước khi nướng không?',
          dap: 'Không bắt buộc. Phần mềm và có vân mỡ chỉ cần chút muối là đủ thơm. Phần thớ thô như diềm thăn thì ướp trong ngăn mát từ 2 đến 24 giờ sẽ mềm và thấm hơn [Q31].',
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
    { ma: 'B2', tieuDe: 'Tài liệu đào tạo thịt bò của quán', noiPhatHanh: 'Beeftown', nam: 2026 },
  ],
};
