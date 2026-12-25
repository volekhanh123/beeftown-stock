/**
 * bai-14-an-thit-nuong-han-quoc (/kien-thuc/an-thit-nuong-han-quoc)
 * ĐÃ DUYỆT. Chữ: Claude viết nháp (24/12/2026), GPT Astra 6.3 viết lại giọng văn qua cầu nối trên KiG1416 (24/12), Claude soát
 * số và nguồn, đưa vào tài liệu đợt 2 cho Khánh đọc (24/12). Chỉ thêm `duyet` khi Khánh đã đọc trọn bản này và trả lời duyệt.
 * Lịch 25/12/2026 (Khánh: mỗi ngày hai bài): bài lên lúc 0 giờ ngày 26/12. Ảnh chính: web/cong-cu/anh/NGUON-ANH-BAI.md.
 */
import type { BaiKienThuc } from '../kien-thuc.ts';

export const BAI: BaiKienThuc = {
  duong: 'an-thit-nuong-han-quoc',
  tieuDe: 'Ăn thịt nướng Hàn Quốc thế nào cho đúng? Cách chấm, cuốn rau và cắt thịt',
  moTa: 'Lần đầu ăn thịt nướng Hàn Quốc? Bạn có thể tự nướng tại bàn, dùng kéo cắt thịt, chấm muối, dầu mè hay ssamjang rồi cuốn rau vừa một miếng.',
  sapo: 'Khi ăn thịt nướng Hàn Quốc, cả bàn cùng nướng thịt, miếng nào vừa chín thì dùng đũa gắp ăn ngay [Q151]. Bạn có thể chấm thịt với muối, dầu mè hoặc ssamjang, hay cuốn với xà lách vừa một miếng [Q150]. Ăn hết thịt, người Hàn hay gọi thêm mì lạnh hoặc cơm chiên để kết thúc bữa ăn [Q150].',
  ngayDang: '2026-12-26',
  ngaySua: '2026-12-26',
  duyet: { ngay: '2026-12-25', loi: 'Gộp và deploy' },
  anhChinh: {
    loai: 'anh',
    anh: 'bai-nuong-han-quoc',
    khung: '3x2',
    alt: 'Kẹp inox gắp lát bò trên vỉ nướng tròn giữa bàn, quanh vỉ có các chén sốt nhỏ, kéo cắt thịt và chảo cơm chiên phủ trứng ốp la.',
    nguonAnh: { tacGia: 'Beeftown', giayPhep: 'anh-quan', ngay: '2026-12-11' },
  },
  noiDung: [
    { loai: 'muc', id: 'thit-nuong-han-quoc-khac-cac', chu: 'Thịt nướng Hàn Quốc khác các kiểu thịt nướng khác ở đâu?' },
    {
      loai: 'doan',
      chu: 'Điểm đặc trưng của thịt nướng Hàn Quốc là mọi người vừa nướng vừa ăn ngay tại bàn [Q151]. Cái vui của bữa ăn là ai cũng góp tay nướng thịt [Q153]. Kiểu ăn này rất hợp khi bạn đi cùng gia đình hoặc bạn bè [Q152].',
    },
    { loai: 'muc', id: 'o-quan-thit-nuong-han-quoc', chu: 'Ở quán thịt nướng Hàn Quốc, ai sẽ nướng thịt?' },
    {
      loai: 'doan',
      chu: 'Ở quán thịt nướng Hàn Quốc, khách thường tự nướng thịt [Q153]. Nhân viên cũng có thể cùng khách nướng và dùng kéo cắt thịt ngay tại bàn [Q153].',
    },
    {
      loai: 'doan',
      chu: 'Ở Beeftown, bạn đến quầy đọc nhãn rồi chọn khay thịt đã được bọc màng kín [B2]. Cả bàn sẽ tự nướng thịt trên vỉ gas [B2]. Nếu chưa quen, bạn cứ nhờ nhân viên nướng giúp những miếng đầu [B2].',
    },
    {
      loai: 'doan',
      chu: 'Miếng nào đã chín, bạn gắp ra rìa vỉ vì để ở giữa thì thịt sẽ tiếp tục chín [B2]. Để chọn phần thịt hợp khẩu vị, bạn xem bài [Thịt bò nướng phần nào ngon?](/kien-thuc/thit-bo-nuong-phan-nao-ngon).',
    },
    { loai: 'muc', id: 'vi-sao-quan-han-cat-thit', chu: 'Vì sao quán Hàn cắt thịt bằng kéo?' },
    {
      loai: 'doan',
      chu: 'Ở Hàn Quốc, dùng kéo bếp để cắt thức ăn là chuyện quen thuộc, từ cắt thịt đến cắt mì [Q151]. Khi nướng thịt tại bàn, cả khách lẫn nhân viên đều có thể dùng kéo quán đưa để cắt thịt [Q153].',
    },
    {
      loai: 'doan',
      chu: 'Với thịt bò, bạn nhớ cắt ngang thớ để miếng thịt dễ nhai hơn. Bạn có thể xem cách nhận biết thớ thịt trong bài [Nướng thịt bò mua về tại nhà](/kien-thuc/nuong-thit-bo-tai-nha).',
    },
    { loai: 'muc', id: 'cham-thit-nuong-han-quoc-voi', chu: 'Chấm thịt nướng Hàn Quốc với gì?' },
    {
      loai: 'doan',
      chu: 'Thịt nướng Hàn Quốc thường được chấm với muối, dầu mè hoặc ssamjang [Q150]. Ssamjang là loại tương chấm pha từ tương ớt Hàn Quốc gọi là gochujang và nhiều nguyên liệu khác [Q150]. Bạn cứ thử mỗi miếng một kiểu chấm xem mình thích vị nào.',
    },
    {
      loai: 'bang',
      bang: {
        ten: 'Cách ăn thịt nướng Hàn Quốc',
        cot: ['Kiểu ăn', 'Ăn thế nào'],
        hang: [
          ['Chấm', 'Chấm với muối, dầu mè hoặc ssamjang'],
          ['Cuốn rau (ssam)', 'Cuốn thịt trong lá xà lách hoặc lá tía tô Hàn, thêm hành, tỏi, ớt nếu thích'],
          ['Ăn cùng thịt', 'Ăn cơm và canh hầm jjigae'],
          ['Ăn sau khi hết thịt', 'Gọi thêm mì lạnh naengmyeon hoặc cơm chiên'],
        ],
        nguon: ['Q150', 'Q151'],
      },
    },
    { loai: 'muc', id: 'cuon-thit-nuong-voi-rau-the', chu: 'Cuốn thịt nướng với rau thế nào?' },
    {
      loai: 'doan',
      chu: 'Bạn đặt một miếng thịt lên lá xà lách hoặc lá tía tô Hàn rồi gói lại vừa một miếng [Q151]. Người Hàn gọi kiểu cuốn rau này là ssam và thường ăn cả cuốn trong một lần [Q151].',
    },
    {
      loai: 'doan',
      chu: 'Ngoài thịt, bạn có thể cho thêm hành lá thái sợi, hành tây ngâm, rau củ muối hoặc củ cải thái lát [Q150]. Thích ăn tỏi và ớt, bạn cũng có thể cho vào cuốn [Q150]. Bạn cứ chọn vài thứ mình thích để cuốn vẫn vừa miệng.',
    },
    { loai: 'muc', id: 'nen-nuong-thit-uop-hay-thit', chu: 'Nên nướng thịt ướp hay thịt không ướp trước?' },
    {
      loai: 'doan',
      chu: 'Bạn có thể nướng thịt không ướp trước rồi mới đến thịt ướp [Q157]. Như vậy, bạn sẽ dễ cảm nhận vị thịt hơn khi chưa ăn món có gia vị đậm [Q157]. Vỉ và kẹp cũng chưa dính nước ướp ngay từ đầu bữa [Q157].',
    },
    {
      loai: 'doan',
      chu: 'Đây chỉ là một mẹo nhỏ, bạn cứ ăn theo thứ tự mình thích. Nếu muốn tự ướp thịt ở nhà, bạn xem bài [Ướp thịt bò nướng thế nào cho mềm?](/kien-thuc/cach-uop-thit-bo-nuong).',
    },
    { loai: 'muc', id: 'an-com-canh-va-mi-lanh', chu: 'Ăn cơm, canh và mì lạnh lúc nào?' },
    {
      loai: 'doan',
      chu: 'Người Hàn thường ăn cơm và canh hầm jjigae cùng với thịt nướng [Q150]. Khi hết thịt, nhiều người gọi thêm mì lạnh naengmyeon hoặc cơm chiên, coi như món tráng miệng [Q150].',
    },
    {
      loai: 'doan',
      chu: 'Mì lạnh naengmyeon là mì kiều mạch ăn với nước dùng lạnh [Q150]. Trong bát mì thường có cả đá nổi trên mặt nước dùng [Q150].',
    },
    { loai: 'muc', id: 'uong-ruou-voi-nguoi-lon-tuoi', chu: 'Uống rượu với người lớn tuổi thế nào cho lịch sự?' },
    {
      loai: 'doan',
      chu: 'Theo phép lịch sự của người Hàn, khi được người lớn tuổi mời rượu, bạn nhận ly bằng hai tay và nói lời cảm ơn [Q154]. Khi uống, bạn quay đầu sang một bên và lấy tay che ly [Q154]. Uống xong, bạn trả ly cho người mời [Q154].',
    },
    {
      loai: 'doan',
      chu: 'Đây là cách ứng xử quen thuộc ở Hàn Quốc. Khi đi ăn ở Việt Nam, bạn không bắt buộc phải làm theo.',
    },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp' },
    {
      loai: 'hoi-dap',
      cau: [
        {
          hoi: 'Lần đầu ăn thịt nướng Hàn Quốc nên chọn thịt bò phần nào?',
          dap: 'Lần đầu ăn thịt nướng Hàn Quốc, bạn có thể chọn lõi vai bò hoặc đầu thăn ngoại nếu thích thịt mềm [B2]. Muốn thử phần thịt đậm mùi bò, bạn chọn thêm diềm thăn bò [B2]. Bạn có thể xem ảnh và cách ăn từng phần ở trang [Các phần thịt bò](/phan-thit-bo).',
        },
        {
          hoi: 'Có phải ăn cả cuốn ssam một lần không?',
          dap: 'Người Hàn thường ăn cả cuốn ssam trong một lần [Q151]. Vì vậy, bạn chỉ cần cuốn nhỏ sao cho vừa một miếng.',
        },
        {
          hoi: 'Không biết nướng thì có đi ăn thịt nướng Hàn Quốc được không?',
          dap: 'Bạn vẫn có thể đi ăn thịt nướng Hàn Quốc dù chưa biết nướng. Ở Beeftown, bạn cứ nhờ nhân viên nướng giúp những miếng đầu rồi cả bàn tự nướng tiếp [B2]. Bạn có thể xem mức chín an toàn của thịt bò trong bài [Bò nướng tái có an toàn không?](/kien-thuc/bo-nuong-tai-co-an-toan-khong). Nếu đi nhóm đông, bạn có thể [đặt bàn](/dat-ban) trước.',
        },
      ],
    },
  ],
  nguon: [
    {
      ma: 'Q150',
      tieuDe: 'K-BBQ and its Companions (Vol',
      ngonNguTieuDe: 'en',
      noiPhatHanh: '60, The Joy of Grilling). Korean Food Promotion Institute (hansik.or.kr)',
      nam: 2023,
      lienKet: 'https://www.hansik.or.kr/magazines/list/magazineDetail/72/3534?menuSn=429',
    },
    {
      ma: 'Q151',
      tieuDe: 'Welcome: First Time Eating Korean Food?',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Korean Food Promotion Institute (hansik.or.kr)',
      nam: 2022,
      lienKet: 'https://www.hansik.or.kr/magazines/list/magazineDetail/60/3391?menuSn=429',
    },
    {
      ma: 'Q152',
      tieuDe: 'Grilling, the Oldest Way to Cook Raw Food (Vol',
      ngonNguTieuDe: 'en',
      noiPhatHanh: '60, The Joy of Grilling). Korean Food Promotion Institute (hansik.or.kr)',
      nam: 2023,
      lienKet: 'https://www.hansik.or.kr/magazines/list/magazineDetail/72/3542?menuSn=429',
    },
    {
      ma: 'Q153',
      tieuDe: 'Eat your way across Korea: barbecued ribs',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Korea.net (KOCIS)',
      nam: 2015,
      lienKet: 'https://www.korea.net/NewsFocus/Society/view?articleId=130585',
    },
    {
      ma: 'Q154',
      tieuDe: 'Alcohol in Korean Life [8]',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Korea.net (KOCIS)',
      nam: 2014,
      lienKet: 'https://www.korea.net/NewsFocus/Culture/view?articleId=117340',
    },
    {
      ma: 'Q157',
      tieuDe: 'The Cooking Tip To Get The Most Out Of Your Meat At A Korean BBQ Restaurant',
      ngonNguTieuDe: 'en',
      noiPhatHanh: 'Tasting Table',
      nam: 2023,
      lienKet: 'https://tastingtable.com/1354651/tip-before-cooking-marinated-meat-korean-barbecue-restaurant',
    },
    {
      ma: 'B2',
      tieuDe: 'Tài liệu đào tạo thịt bò của quán và trang Các phần thịt bò',
      noiPhatHanh: 'Beeftown',
      nam: 2026,
    },
  ],
};
