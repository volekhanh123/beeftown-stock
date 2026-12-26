/**
 * bai-9-de-suon-bo (/kien-thuc/de-suon-bo)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 27/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'de-suon-bo',
  tieuDe: 'Dẻ sườn bò là gì? Nướng thế nào cho đỡ dai?',
  moTa: 'Dẻ sườn bò là dải thịt nằm giữa các xương sườn, tiếng Hàn gọi là galbisal. Dẻ sườn khác sườn non thế nào, nướng sao cho đỡ dai?',
  sapo: 'Dẻ sườn bò là những dải thịt dài và hẹp lóc ra từ khe giữa các xương sườn [Q100]. Thịt hơi dai, càng nhai bạn càng cảm nhận rõ vị béo và mùi thơm của thịt bò [B2]. Khi nướng tại bàn, bạn có thể chọn mức chín vừa (medium) hoặc gần chín (medium well) tùy sở thích [B2].',
  ngayDang: '2026-12-26',
  ngaySua: '2026-12-26',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-de-suon',
    khung: '3x2',
    alt: 'Những dải thịt bò sống đỏ có vân mỡ và màng trắng xếp trong bát inox, trên cùng là vòng hành tây và lá rau, đặt trên khay mây.',
    nguonAnh: { tacGia: '홍대앞고깃집', giayPhep: 'kho-anh-mien-phi', trangGoc: 'https://pixabay.com/photos/%EA%B0%88%EB%B9%97%EC%82%B4-bbq-barbecue-korean-%EA%B3%A0%EA%B9%83%EC%A7%91-%EA%B3%A0%EA%B8%B0-7683984/', ngay: '2026-12-24' },
  },
  noiDung: [
    { loai: 'muc', id: 'de-suon-bo-nam-o-dau', chu: 'Dẻ sườn bò nằm ở đâu trên con bò?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò nằm giữa các xương sườn, ở đoạn sát lưng bò [Q100]. Lớp thịt nằm giữa hai xương sườn liền nhau này còn gọi là cơ liên sườn [Q100][Q104].',
    },
    {
      loai: 'doan',
      chu: 'Khi lóc dẻ sườn, thợ đưa dao dọc theo từng xương sườn để lấy phần thịt ở giữa [Q103]. Mỗi dải thịt dài và hẹp như ngón tay nên tiếng Anh gọi là rib finger hoặc finger meat [Q100][Q102].',
    },
    {
      loai: 'doan',
      chu: 'Mỗi nơi bán có thể gọi cùng một phần thịt bò bằng những tên khác nhau [B2]. Khi mua, bạn xem nhãn trên khay hoặc hỏi thêm tên tiếng Anh cho chắc [B2].',
    },
    { loai: 'muc', id: 'de-suon-bo-tieng-han-goi', chu: 'Dẻ sườn bò tiếng Hàn gọi là gì?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò tiếng Hàn gọi là 갈비살, đọc là galbisal, nghĩa là thịt sườn [B2][Q110]. Người Hàn gọi chung phần thịt phủ trên xương sườn bò là 갈비 (galbi) [Q105]. Trong đó, 갈비살 là một trong những phần thịt dùng để nướng [Q105].',
    },
    { loai: 'muc', id: 'de-suon-bo-khac-suon-non', chu: 'Dẻ sườn bò khác sườn non và LA galbi thế nào?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò được lóc ở đoạn xương sườn sát lưng, còn sườn non bò lấy ở đoạn giữa xương sườn [Q100][Q101]. Phần thịt trên sườn non cũng thuộc nhóm cơ khác với dẻ sườn [Q101].',
    },
    {
      loai: 'doan',
      chu: 'Bạn dễ nhận ra LA galbi nhờ hàng xương nhỏ hình bầu dục trên mỗi miếng thịt [Q109]. Đó là do người ta cắt ngang cả tảng sườn qua xương [Q109]. Còn dẻ sườn bò đã được lóc hết xương [Q100].',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Dẻ sườn bò, sườn non bò và LA galbi',
        cot: ['Phần thịt', 'Tên tiếng Anh', 'Vị trí và cách cắt'],
        hang: [
          ['Dẻ sườn bò', 'Rib finger, finger meat', 'Thịt lóc từ khe giữa các xương sườn ở đoạn sát lưng'],
          ['Sườn non bò', 'Short rib', 'Đoạn giữa của xương sườn số 6 đến 8'],
          ['LA galbi', 'LA galbi', 'Tảng sườn cắt ngang qua xương, mỗi miếng còn một hàng xương nhỏ'],
        ],
        nguon: ['Q100', 'Q101', 'Q109'],
      },
    },
    { loai: 'muc', id: 'de-suon-bo-co-nhieu-mo', chu: 'Dẻ sườn bò có nhiều mỡ không, có dai không?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò có nhiều mỡ xen trong thớ thịt nên ăn béo và đậm vị [Q105]. Thịt hơi dai vì thớ khá thô, chắc và có nhiều màng [Q105].',
    },
    {
      loai: 'doan',
      chu: 'So về độ mềm, dẻ sườn bò nằm ở khoảng giữa [K32]. Dẻ sườn dai hơn thịt thăn nhưng mềm hơn một số phần thịt ở mông, đùi và vai [K32].',
    },
    {
      loai: 'doan',
      chu: 'Ngay cả khi nướng vừa chín, bạn vẫn cảm nhận được độ dai của thớ dẻ sườn khi nhai [B2]. Dẻ sườn không mềm tan như phần nắp của đầu thăn ngoại [B2].',
    },
    {
      loai: 'doan',
      chu: 'Để so độ mềm và vị béo của từng phần thịt, bạn xem bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon).',
    },
    { loai: 'muc', id: 'nuong-de-suon-bo-tai-ban', chu: 'Nướng dẻ sườn bò tại bàn thế nào cho đỡ dai?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò hợp với mức chín vừa (medium) hoặc gần chín (medium well) [B2]. Nướng càng lâu, thịt càng săn chắc [B2].',
    },
    {
      loai: 'danh-sach',
      danhSo: true,
      muc: [
        'Bạn nói trước mức chín mình thích khi gọi món [B2].',
        'Khi nướng, bạn nhớ lật thịt để tránh một mặt bị cháy đen [B2].',
        'Miếng nào đã chín, bạn gắp ra rìa vỉ. Để ở giữa vỉ, thịt sẽ tiếp tục chín [B2].',
        'Bạn thái dải dẻ sườn ngang thớ để dễ nhai hơn [Q31].',
        'Sườn vừa nướng xong, bạn ăn ngay tại bàn sẽ ngon hơn [Q112].',
      ],
    },
    {
      loai: 'doan',
      chu: 'Nếu chưa quen nướng, bạn có thể nhờ nhân viên chỉ cách chỉnh lửa và lật thịt [B2]. Để an toàn, bạn nướng thịt bò nguyên miếng đến khi nhiệt độ bên trong đạt 63°C, rồi để thịt nghỉ 3 phút [Q45].',
    },
    {
      loai: 'doan',
      chu: 'Muốn biết từng mức chín ứng với bao nhiêu độ, bạn xem bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong).',
    },
    { loai: 'muc', id: 'de-suon-bo-nen-an-nguyen', chu: 'Dẻ sườn bò nên ăn nguyên vị hay tẩm ướp?' },
    {
      loai: 'doan',
      chu: 'Dẻ sườn bò ăn nguyên vị hay tẩm ướp đều được [B2]. Nếu thích cảm nhận rõ mùi thơm của thịt bò, bạn chọn dẻ sườn nguyên vị [B2]. Người Hàn hay chấm dẻ sườn nướng với muối rang, tiêu và dầu mè [Q110][Q111].',
    },
    {
      loai: 'doan',
      chu: 'Vì thớ dẻ sườn hơi dai, ướp trước rồi nướng đúng cách sẽ giúp thịt dễ nhai hơn [Q102]. Bạn xem cách ướp và thời gian ướp trong bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong).',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, nếu thích vị mặn ngọt để ăn cùng cơm, bạn có thể nhờ ướp dẻ sườn ngay khi gọi món [B2]. Dịch vụ tẩm ướp có tính phí, bạn hỏi nhân viên xem hôm đó quán có phục vụ không [B2].',
    },
    {
      loai: 'doan',
      chu: 'Đến quán, bạn đọc nhãn và chọn khay thịt bọc màng ôm sát tại quầy, rồi cả bàn tự nướng trên vỉ gas. Bạn có thể xem ảnh và vị trí từng phần thịt ở trang [Các phần thịt bò](/phan-thit-bo) hoặc [đặt bàn](/dat-ban) trước khi đến.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Chọn khay dẻ sườn bò thế nào?',
          dap: 'Khi chọn dẻ sườn bò, bạn nhìn kỹ thớ thịt và lượng mỡ trên từng khay [B2]. Tùy vị trí cắt, các dải dẻ sườn có thể khác nhau cả về thớ thịt lẫn lượng mỡ [B2].',
        },
        {
          hoi: 'Dẻ sườn bò hợp với ai?',
          dap: 'Dẻ sườn bò hợp với bạn nếu bạn thích thịt hơi dai, càng nhai càng thấy béo thơm [B2]. Nếu thích thịt thật mềm, bạn thử so dẻ sườn với đầu thăn ngoại trước khi chọn [B2].',
        },
        {
          hoi: 'Dẻ sườn bò và diềm thăn bò khác nhau thế nào?',
          dap: 'Dẻ sườn bò là thịt giữa các xương sườn, còn diềm thăn bò là phần cơ hoành nằm phía trong lồng ngực [B2]. Dẻ sườn có vị béo thơm, còn diềm thăn có thớ thô hơn và mùi thịt bò đậm hơn [B2]. Bạn đọc thêm ở bài [Diềm thăn bò là gì?](/kien-thuc/diem-than-bo).',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'Q100',
      tieuDe: 'Rib Fingers',
      ngonNguTieuDe: 'en',
      noiPhatHanh: "Beef. It's What's For Dinner (NCBA, Beef Checkoff)",
      nam: 2026,
      lienKet: 'https://www.beefitswhatsfordinner.com/cuts/cut/2852/rib-fingers',
    },
    {
      ma: 'Q101',
      tieuDe: '124 Beef Rib, Back Ribs; 123A Beef Plate, Short Ribs, Trimmed',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Texas A&M AgriLife, Meat Science',
      nam: 2026,
      lienKet: 'https://meat.tamu.edu/124-beef-rib-back-ribs',
    },
    {
      ma: 'Q102',
      tieuDe: 'Finger Meat',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Cargill MasterCuts',
      nam: 2026,
      lienKet: 'https://mastercutstools.cargill.com/subprimal/finger-meat/',
    },
    {
      ma: 'Q103',
      tieuDe: 'Boneless Ribs - Intercostal Muscles',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'AHDB (Anh)',
      nam: 2026,
      lienKet: 'https://ahdb.org.uk/trade/beef/steaks-daubes-and-ribs/boneless-ribs-intercostal-muscles',
    },
    {
      ma: 'Q104',
      tieuDe: 'Rib',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Canada Beef',
      nam: 2019,
      lienKet: 'https://canadabeef.ca/wp-content/uploads/2019/06/Rib.pdf',
    },
    {
      ma: 'Q105',
      tieuDe: '알고 계세요?! 갈비',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'KAPE누리 số 194, Viện Đánh giá chất lượng sản phẩm chăn nuôi Hàn Quốc (KAPE)',
      nam: 2012,
      lienKet: 'https://koreascience.kr/article/JAKO201257749416719.pdf',
    },
    {
      ma: 'Q109',
      tieuDe: 'From Suwon to LA: The Delectable Journey of Grilled Galbi',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Korean Food Promotion Institute (한식진흥원)',
      nam: 2023,
      lienKet: 'https://www.hansik.or.kr/magazines/list/magazineDetail/72/3541?menuSn=429',
    },
    {
      ma: 'Q110',
      tieuDe: 'BEEF-ore You Eat: A Guide To Korean Beef',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Korea.net (Korean Culture and Information Service)',
      nam: 2015,
      lienKet: 'https://www.korea.net/NewsFocus/Culture/view?articleId=127796',
    },
    {
      ma: 'Q111',
      tieuDe: 'Apgujeong Hanu Galbi',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'VisitKorea (Tổng cục Du lịch Hàn Quốc)',
      nam: 2026,
      lienKet: 'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=192530',
    },
    {
      ma: 'Q112',
      tieuDe: '갈비구이',
      ngonNguTieuDe: 'ko',
      noiPhatHanh: 'Encyclopedia of Korean Culture (한국학중앙연구원)',
      nam: 2023,
      lienKet: 'https://encykorea.aks.ac.kr/Article/E0000649',
    },
    {
      ma: 'K32',
      tieuDe: 'Meat Tenderness Characteristics of Ten Major Muscles from Hanwoo Steers according to Quality Grades of Carcasses',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Lee và cộng sự, Korean Journal for Food Science of Animal Resources 37',
      nam: 2017,
      lienKet: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5599580/',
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
