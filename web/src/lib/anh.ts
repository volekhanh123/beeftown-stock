/**
 * ẢNH CỦA TRANG CÔNG KHAI
 * =======================
 * Hai loại ảnh, hai quy tắc:
 *
 *  · ẢNH MINH HỌA (minhHoa: true) — ảnh tạo bằng công cụ AI. Sáu ảnh do ChatGPT tạo ngày 11/10/2026
 *    (gọi qua Codex), Khánh cho đưa lên trang cùng ngày; từ 08/12/2026 không ảnh nào trong sáu ảnh đó còn trên
 *    trang — tất cả là dự phòng (07/12 trang chủ đổi màn đầu sang ảnh thật, bỏ hai dải Quầy chọn bò, Rủ cả nhà;
 *    08/12 khối Cả bữa đổi sang sáu ô món có ảnh và giá, lib/mon-trang-chu.ts). CHỈ dùng
 *    cho không khí món và bữa ăn: bò trên vỉ gas, vân thịt, lát bò, sốt chấm, bàn ăn
 *    chung. Trên trang LUÔN có dòng "Ảnh minh họa" (component <Anh> tự gắn).
 *      - Bàn tay người trong ảnh thì được; MẶT NGƯỜI thì không.
 *      - Hai ảnh bữa ăn (mon-an-chia-se, bua-an-cung-ban) có kim chi và nhiều chén món
 *        phụ: đó là hình minh họa Khánh cho dùng, KHÔNG phải lời hứa quán dọn đúng các
 *        món đó — câu chữ và alt không kể tên, không hứa món phụ nào.
 *      - Không bao giờ dùng ảnh AI cho không gian quán, lối vào, thang máy hay mặt người —
 *        những chỗ đó dùng KhungAnh cho tới khi có ảnh chụp thật.
 *      - NGOẠI LỆ TẠM (Khánh quyết 10/11/2026, ba ngày trước khai trương): quầy và ảnh sản
 *        phẩm của trang Mua thịt về được dùng ảnh AI tạm (bốn id quay-chon-bo, mua-…, ChatGPT
 *        tạo qua cầu nối Codex cùng ngày), có nhãn "Ảnh minh họa", cho tới khi có ảnh chụp
 *        thật. Không ảnh AI cho lối vào và thang máy: ảnh AI vẽ một cánh cửa, một thang máy
 *        không giống thật thì khách đi tìm dễ lạc. Từ 07/12/2026 cả bốn là ảnh dự phòng, không
 *        trang nào dùng (file đã dựng đã xóa, alt giữ ở đây): quay-chon-bo rời màn đầu trang chủ
 *        và bước 3 trang Đến Beeftown; thẻ Mua thịt về dùng ảnh chụp thật của trang Các phần
 *        thịt bò hay khung trống (lib/anh-goi.ts).
 *  · ẢNH THẬT (minhHoa: false) — ảnh chụp thật. Ảnh chụp tại Beeftown đầu tiên: mat-tien (mặt tiền
 *    63 Hồ Tùng Mậu, chụp 01/12/2026 — không người, không món), ở khối "Địa chỉ và lối lên" của trang Đến
 *    Beeftown, để khách nhận ra đúng chỗ; không nhãn, alt chỉ tả thứ nhìn thấy và KHÔNG ghi số tầng (dòng chữ
 *    pháp lý nhỏ trên biển ghi tầng khác với tầng 3 của mọi chữ công khai). Từ 07/12/2026 thêm hai ảnh cùng buổi chụp
 *    ở "Ba bước tới bàn" của trang đó: tu-ben-kia-duong (bước 1) và bien-hieu (bước 2), cùng quy tắc; ảnh chụp thật
 *    lối vào riêng và thang máy vẫn cần. Từ 12/12/2026 bước 3 có ảnh quay-tu-thit (hai tủ thịt của quán, ảnh trong
 *    thư viện ảnh của quán), cùng quy tắc.
 *    Trang Các phần thịt bò (id phan-bo-…, web/cong-cu/anh/NGUON-ANH-PHAN-BO.md): từ 12/12/2026 năm ảnh là khay thịt
 *    thật của quán có tem cân Beeftown (dau-than-ngoai, de-suon, diem-than, nac-vai, loi-vai-nguyen-gan), lấy từ thư viện
 *    ảnh của quán; ảnh còn lại (loi-vai) vẫn là ảnh chụp của người khác trên Pixabay, giấy phép cho dùng
 *    lại không cần ghi tên (ảnh la-galbi bỏ ngày 21/12/2026: quán không bán LA Galbi), alt không nói đây là ảnh của quán. Không nhãn "Ảnh minh họa" (Khánh quyết 23/11/2026).
 *    Ảnh AI chỉnh từ ảnh thật vẫn là ảnh AI: phải có nhãn (ảnh diềm thăn chỉnh bằng AI trước 12/12 đã bỏ). Ngoại lệ
 *    duy nhất: ảnh món của trang Thực đơn từ 14/12/2026 (ChatGPT vẽ lại từ ảnh quán chụp, không nhãn do Khánh quyết; xem dưới).
 *    Màn đầu trang chủ từ 14/12/2026: dau-trang-ban-nuong, ảnh thật của quán (thư viện ảnh của quán, bàn nướng đầy món
 *    nhìn từ trên xuống, không mặt người), không nhãn — Khánh: "Tôi nghĩ ảnh này cần thay về ảnh nướng và các phần ăn",
 *    "Chọn A". Trước đó (07/12 tới 14/12/2026) là dau-trang-cat-bo, ảnh thật bếp chụp (T10: tay đeo găng, dao cắt lát
 *    bò trên thớt đỏ), nay là ảnh dự phòng. Đổi ảnh là đổi id: trình duyệt giữ /anh/ một ngày theo tên file.
 *
 * ẢNH MÓN CỦA TRANG THỰC ĐƠN (24 id mon-menu-…, từ 07/12/2026) — Khánh: "Lấy các ảnh trong menu đi",
 * "Có thể ưu tiên ảnh thật nếu có angle tốt". 21 ảnh trong menu in (ảnh món cắt từ menu in ngày
 * 26/11/2026, ô vuông 800 px trên nền giấy kem, cũng là ảnh đang hiện trên menu QR), 1 ảnh trong menu QR
 * (S02 rau cuốn) và 2 ảnh quán chụp 24/10 (F04, F09: minhHoa false). Từ 12/12/2026 (Khánh: "Bạn bắt đầu
 * replace các ảnh trong thư viện vào nhé") 13 món dùng ảnh quán chụp 11/12 trong thư viện ảnh của quán
 * (minhHoa false): F01, F03, F04, F05, F06, F09, F10, F11, F12, F13, F24, F25, F28; F04 và F09 đổi sang ảnh
 * mới vì cách bày món đã khác. Từ 14/12/2026 (Khánh: "Duyệt, vẽ đủ 24"; "Không, đừng ghi ảnh minh họa", "Vì nó
 * vẫn là ảnh tôi chụp mà, chỉ là chỉnh cho đồng bộ") 22 món đang bán dùng ảnh ChatGPT VẼ LẠI TỪ ẢNH QUÁN CHỤP của
 * chính món đó (thư viện ảnh của quán; kimchi, bốn loại sốt và rau cuốn lấy từ ảnh bộ rau cuốn 11/12): cùng món, cùng
 * đồ đựng, chụp thẳng từ trên xuống (F29 bánh gạo chụp chéo, thấy sợi phô mai), nền trắng tinh, món chiếm 88 % ô.
 * minhHoa false, không nhãn: quyết định của Khánh, ngoại lệ của luật ảnh AI ở trên; danh-sach.json ghi rõ ChatGPT
 * vẽ lại. tachNen: true = ảnh món trên nền trắng: khung trong suốt, món nằm thẳng trên thẻ trắng, tấm chi tiết hiện
 * trọn ảnh (không cắt 4:3). F19 và F26 tạm gỡ khỏi trang ngày 14/12/2026 (chưa có ảnh quán chụp), giữ ảnh ChatGPT vẽ
 * 12/12, có nhãn. Mỗi ảnh một khung 1x1 dùng cho cả ô
 * lưới món và tấm chi tiết món. Trang Thực đơn KHÔNG gắn nhãn lên từng ảnh món: một dòng chung "Ảnh món là
 * ảnh minh họa." sau nhóm cuối có ảnh (Khánh 07/12/2026; THIET-KE.md mục 7); dòng này chỉ hiện khi trên trang
 * còn ảnh món minh họa (nhomGhiAnhMinhHoa). Alt của ảnh món là TÊN MÓN
 * theo ngôn ngữ của trang (trang đưa tên món từ cơ sở dữ liệu vào <Anh alt>); alt dưới đây là tên món lúc
 * dựng, dùng khi ảnh hiện ở nơi khác. Đồ uống không có ảnh. Ảnh cuốn menu bản sáng (mon-…, uong-…) và
 * sot-cham đã bỏ; bo-cat-lat thành ảnh dự phòng.
 *
 * Cỡ ảnh do web/cong-cu/anh/tao-co-anh.py dựng sẵn vào public/anh/ (avif + webp,
 * nhiều bề rộng) và ghi danh sách vào anh-tao-san.ts. Id có trong DANH_MUC_ANH mà
 * chưa có trong anh-tao-san.ts thì component <Anh> hiện KhungAnh thay vào — trang
 * vẫn đủ, không có ảnh hỏng. (hero-vi-gas, bo-van-mo-can, mon-an-chia-se, bua-an-cung-ban, bo-xeo-vi, bo-cat-lat,
 * mua-thit-mat, mua-thit-dong-lanh và mua-kim-chi đang ở trạng thái đó: ảnh dự phòng, chưa đặt ở trang nào nên chưa
 * dựng cỡ — web/cong-cu/anh/danh-sach.json, mục "du_phong".)
 */
import type { BaThuTieng } from './chu';
import type { NgonNgu } from './noi-dung';
import { ANH_TAO_SAN, type CoAnh } from './anh-tao-san.ts';

export type IdAnh = 'dau-trang-ban-nuong' | 'dau-trang-cat-bo' | 'hero-vi-gas' | 'bo-van-mo-can' | 'bo-cat-lat' | 'mon-an-chia-se' | 'bua-an-cung-ban' | 'bo-xeo-vi'
  | 'mon-menu-tartare' | 'mon-menu-caesar' | 'mon-menu-salad-bo' | 'mon-menu-com-trung-ca'
  | 'mon-menu-com-tron-bo-song' | 'mon-menu-com-tron-han' | 'mon-menu-com-chien' | 'mon-menu-mi-y-bulgogi'
  | 'mon-menu-mi-y-bo-bam' | 'mon-menu-mi-y-tom' | 'mon-menu-mien-xao' | 'mon-menu-mi-lanh'
  | 'mon-menu-canh-kimchi' | 'mon-menu-canh-mala' | 'mon-menu-canh-tuong-dau' | 'mon-menu-khoai-tay'
  | 'mon-menu-kem' | 'mon-menu-banh-gao' | 'mon-menu-rau-cuon' | 'mon-menu-sot-pho-mai'
  | 'mon-menu-sot-tare' | 'mon-menu-sot-ssamjang' | 'mon-menu-dau-ot' | 'mon-menu-kimchi'
  | 'phan-bo-dau-than-ngoai' | 'phan-bo-de-suon' | 'phan-bo-diem-than' | 'phan-bo-nac-vai' | 'phan-bo-loi-vai'
  | 'phan-bo-loi-vai-nguyen-gan'
  | 'quay-chon-bo' | 'mua-thit-mat' | 'mua-thit-dong-lanh' | 'mua-kim-chi'
  | 'mat-tien' | 'tu-ben-kia-duong' | 'bien-hieu' | 'quay-tu-thit'
  | 'kt-thit-bo-mat-tam-thit' | 'kt-thit-bo-mat-nhiet-do'
  | 'bai-uop-thit' | 'bai-cac-phan-thit' | 'bai-bo-tai'
  | 'bai-nuong-han-quoc' | 'bai-de-suon' | 'bai-khay-diem-than' | 'bai-ap-chao' | 'bai-tu-mat' | 'bai-loi-vai' | 'bai-dau-than-va-than-ngoai'
  | 'bai-ten-phan-thit' | 'bai-chon-thit' | 'bai-van-mo' | 'bai-bo-an-co'
  | 'goi-dau-trang' | 'goi-dau-than-ngoai' | 'goi-diem-than' | 'goi-loi-vai-nguyen-gan' | 'goi-de-suon' | 'goi-nac-vai';

export interface MoTaAnh {
  /**
   * Ảnh tạo bằng AI — trang phải ghi "Ảnh minh họa" ngay trên ảnh. Ngoại lệ duy nhất: ảnh món của trang
   * Thực đơn (<Anh nhanChung>) — trang in một dòng chung «Ảnh món là ảnh minh họa.» thay cho nhãn trên ảnh.
   */
  minhHoa: boolean;
  /**
   * Ảnh tách nền (kênh trong suốt, bóng đổ có sẵn trong ảnh): khung không có nền chờ, không bo góc;
   * tao-co-anh.py chừa sẵn một dải trống ở đáy khung — nhãn "Ảnh minh họa" nằm trong dải đó, ngay dưới
   * món, không đè lên món. Ảnh thật tách nền (14 ảnh món quán chụp, 14/12/2026) không nhãn nên dải đáy chỉ
   * bằng lề. Tấm chi tiết món của trang Thực đơn hiện trọn ảnh tách nền trên nền trắng (không cắt 4:3).
   */
  tachNen?: boolean;
  /** Mô tả cho trình đọc màn hình. Tả món, không nói đây là ảnh chụp tại quán. */
  alt: BaThuTieng;
}

export const DANH_MUC_ANH: Readonly<Record<IdAnh, MoTaAnh>> = {
  // Màn đầu trang chủ từ 14/12/2026: ảnh thật của quán, bàn nướng đầy món (thư viện ảnh của quán, BanDayMon_Anh10).
  // Alt ba thứ tiếng do ChatGPT viết (cầu nối Codex, bản A; Claude bỏ chữ đếm chén sốt theo luật SO_LUONG), không gọi
  // tên phần thịt (bếp chưa xác nhận tên phần), không nói đây là ảnh của quán.
  'dau-trang-ban-nuong': {
    minhHoa: false,
    alt: {
      vi: 'Bàn ăn nhìn từ trên xuống, bếp nướng âm bàn ở giữa có bò đang nướng và các chén sốt inox, xung quanh là mì lạnh và cơm trộn.',
      en: 'A top down view shows a table centered on a built in grill with beef cooking and small stainless steel sauce bowls, alongside cold noodles and mixed rice.',
      ko: '위에서 내려다본 식탁 중앙에는 둥근 매립형 구이판이 있고, 그 위에서 소고기를 굽고 있으며 주변에는 스테인리스 소스 그릇과 냉면, 비빔밥이 놓여 있어요.',
    },
  },
  // Màn đầu trang chủ từ 07/12 tới 14/12/2026 (nay dự phòng): ảnh thật T10 của bếp. Alt vi đã duyệt (lời văn giao diện,
  // vòng 2), không gọi tên phần thịt (bếp chưa xác nhận tên phần).
  'dau-trang-cat-bo': {
    minhHoa: false,
    alt: {
      vi: 'Cận cảnh dao cắt lát khối thịt bò tươi có vân mỡ trên thớt đỏ.',
      en: 'A close view of a knife slicing a block of fresh marbled beef on a red cutting board.',
      ko: '빨간 도마 위에서 마블링이 있는 신선한 소고기 덩어리를 칼로 썰고 있어요.',
    },
  },
  // Một alt cho cả hai khung. Bản ngang (màn rộng) và bản dọc (điện thoại) là hai file tạo riêng nhưng
  // cùng một cảnh: vỉ lưới thép, bàn tay cầm kẹp từ bên trái, đĩa bò sống, chén sốt, rau xà lách.
  'hero-vi-gas': {
    minhHoa: true,
    alt: {
      vi: 'Một bàn tay cầm kẹp đặt lát bò lên vỉ gas tròn giữa bàn gỗ sáng, cạnh đĩa bò sống, chén sốt và rau xà lách.',
      en: 'A hand with tongs lays a slice of beef on a round gas grill set into a light wood table, beside a plate of raw beef, a bowl of sauce and lettuce.',
      ko: '밝은 나무 테이블 가운데 둥근 가스 그릴 위에 집게로 소고기를 올리는 손, 옆에는 생고기 접시와 소스, 상추가 놓여 있어요.',
    },
  },
  'bo-van-mo-can': {
    minhHoa: true,
    alt: {
      vi: 'Cận cảnh một miếng bò sống dày, vân mỡ trắng xen giữa thớ thịt đỏ, đặt trên giấy lót màu kem.',
      en: 'Close-up of a thick cut of raw beef, white marbling running through the red meat, resting on cream paper.',
      ko: '크림색 종이 위에 놓인 두툼한 생 소고기 한 덩이, 붉은 살 사이로 하얀 마블링이 보여요.',
    },
  },
  // Ảnh dự phòng từ 07/12/2026 (trang Thực đơn bỏ ảnh này): chưa đặt ở trang nào, chưa dựng cỡ.
  'bo-cat-lat': {
    minhHoa: true,
    alt: {
      vi: 'Những lát bò sống có vân mỡ xếp trên đĩa sứ màu kem, bên cạnh là chiếc kẹp gắp.',
      en: 'Slices of marbled raw beef fanned out on a cream ceramic plate, with a pair of tongs beside it.',
      ko: '크림색 도자기 접시에 가지런히 놓인 마블링 생 소고기 슬라이스, 옆에는 집게가 있어요.',
    },
  },
  // Hai ảnh bữa ăn: alt tả chung "các chén món phụ", không kể tên từng món — trang không hứa món phụ nào.
  'mon-an-chia-se': {
    minhHoa: true,
    alt: {
      vi: 'Đĩa bò nướng cắt lát đặt giữa bàn gỗ sáng, xung quanh là salad, cơm, canh và các chén món phụ.',
      en: 'A plate of sliced grilled beef in the middle of a light wood table, surrounded by salad, rice, soup and small side dishes.',
      ko: '밝은 나무 테이블 가운데 얇게 썬 구운 소고기 접시, 주위에 샐러드와 밥, 국, 작은 곁들임 그릇들이 놓여 있어요.',
    },
  },
  'bua-an-cung-ban': {
    minhHoa: true,
    alt: {
      vi: 'Nhiều bàn tay cùng gắp bò nướng trên vỉ gas tròn giữa bàn, xung quanh là cơm, rau cuốn và các chén món phụ.',
      en: 'Several hands share grilled beef from a round gas grill in the middle of the table, with rice, lettuce and small side dishes around it.',
      ko: '테이블 가운데 둥근 가스 그릴에서 여러 사람의 손이 구운 소고기를 함께 집고 있고, 주위에 밥과 쌈 채소, 곁들임 그릇들이 놓여 있어요.',
    },
  },
  // Ảnh dự phòng: chưa đặt ở trang nào, chưa dựng cỡ.
  'bo-xeo-vi': {
    minhHoa: true,
    alt: {
      vi: 'Những lát bò đang chín trên vỉ gas tròn viền thép, mặt thịt vàng nâu và một làn hơi nóng.',
      en: 'Slices of beef cooking on a round steel-rimmed gas grill, browned on top, with a wisp of steam.',
      ko: '둥근 가스 그릴 위에서 노릇하게 익어 가는 소고기, 김이 살짝 피어올라요.',
    },
  },

  // --- Ảnh tạm 10/11/2026 (ngoại lệ ở đầu file): quầy (dự phòng) và ảnh sản phẩm Mua thịt về ---------
  // ChatGPT tạo qua cầu nối Codex; vân mỡ vừa phải như bò Úc nuôi hạt (luật "vân mỡ không đẹp hơn thịt quán
  // bán"), thịt đóng skin-pack trên khay đen phẳng như quán làm (Khánh xác nhận 11/11/2026: khay đen, skin-pack),
  // nhãn trên khay để trắng (không chữ, không giá).
  // Có ảnh chụp thật thì thay, rồi bỏ ngoại lệ.
  'quay-chon-bo': {
    minhHoa: true,
    alt: {
      vi: 'Tủ kính mát bày các phần bò sống đóng skin-pack trên khay đen phẳng, lớp màng trong ôm sát từng miếng, mỗi khay có một nhãn trắng nhỏ.',
      en: 'A chilled glass display case of raw beef cuts skin-packed on flat black trays, the clear film moulded tightly over each piece, each with a small white label.',
      ko: '냉장 유리 진열대 안에 납작한 검은 트레이에 스킨팩으로 포장된 생 소고기가 줄지어 있고, 트레이마다 작은 흰 라벨이 붙어 있어요.',
    },
  },
  // Ba ảnh dự phòng (từ 07/12/2026; trước đó là ảnh tạm của thẻ Mua thịt về): chưa đặt ở trang nào, chưa dựng cỡ.
  'mua-thit-mat': {
    minhHoa: true,
    alt: {
      vi: 'Một miếng bò sống đóng skin-pack trên khay đen phẳng, lớp màng trong ôm sát thớ thịt, đặt trên bàn gỗ sáng cạnh khăn vải màu kem.',
      en: 'A raw beef steak skin-packed on a flat black tray, the clear film moulded tightly over the meat, on a light wood table beside a cream napkin.',
      ko: '밝은 나무 테이블 위 크림색 냅킨 옆에 납작한 검은 트레이에 스킨팩으로 포장된 생 소고기가 놓여 있어요.',
    },
  },
  'mua-thit-dong-lanh': {
    minhHoa: true,
    alt: {
      vi: 'Những cuộn bò thái mỏng đông lạnh đóng skin-pack trên khay đen phẳng, lớp màng trong ôm sát từng cuộn, đặt trên bàn gỗ sáng.',
      en: 'Rolls of thinly sliced frozen beef skin-packed on a flat black tray, the clear film moulded around each roll, on a light wood table.',
      ko: '밝은 나무 테이블 위에 납작한 검은 트레이에 스킨팩으로 포장된 얇은 냉동 소고기 롤이 놓여 있어요.',
    },
  },
  // Kim chi ở đây là chính sản phẩm khách đặt, không phải món phụ trang hứa — alt được gọi tên.
  'mua-kim-chi': {
    minhHoa: true,
    alt: {
      vi: 'Kim chi cải thảo đỏ màu ớt trong hộp nhựa trong, nắp đặt bên cạnh; phía trước là đĩa sứ màu kem có vài miếng kim chi và đôi đũa inox.',
      en: 'Red napa cabbage kimchi in a clear container with the lid set aside, next to a cream ceramic dish of cut kimchi and stainless steel chopsticks.',
      ko: '투명 용기에 빨간 배추김치가 담겨 있고 뚜껑은 옆에 놓여 있어요. 크림색 접시에 썬 김치와 스테인리스 젓가락도 있어요.',
    },
  },

  // --- Ảnh món của trang Thực đơn (ảnh trong menu của quán, 07/12/2026) — xem đầu file. Alt = tên món. ----------
  // minhHoa false + tachNen true (14/12/2026): ChatGPT vẽ lại từ ảnh quán chụp của chính món đó, nền trắng, không nhãn
  // (Khánh quyết, xem đầu file). minhHoa true: F19, F26 (tạm gỡ khỏi trang): ảnh ChatGPT vẽ 12/12, còn chờ ảnh chụp thật
  // (danh sách cần chụp: Claude outputs/UI_Beeftown_2026-12-07/00_DANH_SACH_CAN_CHUP.md).
  'mon-menu-tartare': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Tartare bò hoa tuyết', en: 'Snow Flower Flank Tartare', ko: '눈꽃치즈 소고기 타르타르' },
  },
  'mon-menu-caesar': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Caesar Salad', en: 'Caesar Salad', ko: '시저 샐러드' },
  },
  'mon-menu-salad-bo': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Salad bò', en: 'Beef Salad', ko: 'Beef Salad' },
  },
  'mon-menu-com-trung-ca': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Cơm trứng cá phô mai', en: 'Cheese Al-bap', ko: '치즈 알밥' },
  },
  'mon-menu-com-tron-bo-song': {
    minhHoa: true,
    alt: { vi: 'Cơm trộn bò sống cay', en: 'Spicy Flank Tartare Rice Bowl', ko: '매콤 육회비빔밥' },
  },
  'mon-menu-com-tron-han': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Cơm trộn Hàn Quốc', en: 'Bibimbap', ko: '비빔밥' },
  },
  'mon-menu-com-chien': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Cơm chiên kimchi bò', en: 'Beef Kimchi Fried Rice', ko: '소고기 김치볶음밥' },
  },
  'mon-menu-mi-y-bulgogi': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Mì Ý sốt kem bò Bulgogi', en: 'Bulgogi Carbonara', ko: 'Bulgogi Carbonara' },
  },
  'mon-menu-mi-y-bo-bam': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Mì Ý bò bằm sốt cà chua', en: 'Bolognese', ko: '비프 토마토 파스타' },
  },
  'mon-menu-mi-y-tom': {
    minhHoa: true,
    alt: { vi: 'Mì Ý tôm sốt kem cà chua', en: 'Shrimp Rosé Pasta', ko: 'Shrimp Rosé Pasta' },
  },
  'mon-menu-mien-xao': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Miến xào chảo nóng', en: 'Hot Plate Japchae', ko: '철판 잡채' },
  },
  'mon-menu-mi-lanh': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Mì lạnh cay đặc trưng', en: 'Signature Spicy Cold Noodles', ko: '시그니처 매운 냉면' },
  },
  'mon-menu-canh-kimchi': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Canh kimchi', en: 'Kimchi Jjigae', ko: '김치찌개' },
  },
  'mon-menu-canh-mala': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Canh đậu phụ mala', en: 'Korean Mala Tofu Stew', ko: 'Korean Mala Tofu Stew' },
  },
  'mon-menu-canh-tuong-dau': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Canh tương đậu', en: 'Doenjang Jjigae', ko: '된장찌개' },
  },
  'mon-menu-khoai-tay': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Khoai tây chiên kimchi bò', en: 'Beef Kimchi Fries', ko: 'Beef Kimchi Fries' },
  },
  'mon-menu-kem': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Kem', en: 'Ice Cream', ko: 'Ice Cream' },
  },
  'mon-menu-banh-gao': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Bánh gạo phô mai', en: 'Cheesy Rice Cake', ko: 'Cheesy Rice Cake' },
  },
  'mon-menu-rau-cuon': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Rau cuốn', en: 'Vegetable Set', ko: 'Vegetable Set' },
  },
  'mon-menu-sot-pho-mai': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Sốt phô mai', en: 'Cheese Fondue', ko: 'Cheese Fondue' },
  },
  'mon-menu-sot-tare': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Sốt Tare Nhật Bản', en: 'Japanese Tare Sauce', ko: 'Japanese Tare Sauce' },
  },
  'mon-menu-sot-ssamjang': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Sốt Ssamjang Hàn Quốc', en: 'Korean Ssamjang', ko: 'Korean Ssamjang' },
  },
  'mon-menu-dau-ot': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Dầu ớt cay', en: 'Spicy Chili Oil', ko: 'Spicy Chili Oil' },
  },
  'mon-menu-kimchi': {
    minhHoa: false,
    tachNen: true,
    alt: { vi: 'Kimchi', en: 'House-made Kimchi', ko: 'House-made Kimchi' },
  },

  // --- Ảnh các phần thịt (trang /phan-thit-bo và thẻ gói Mua thịt về, lib/anh-goi.ts) -----------------------------
  // Từ 12/12/2026 năm ảnh là khay thật của quán có tem cân Beeftown (thư viện ảnh của quán); loi-vai vẫn là ảnh
  // của người khác trên Pixabay, alt chỉ tả thứ nhìn thấy, không nói là ảnh quán. Không nhãn "Ảnh minh họa" (Khánh
  // quyết 23/11/2026). Nguồn từng ảnh: web/cong-cu/anh/NGUON-ANH-PHAN-BO.md.
  'phan-bo-dau-than-ngoai': {
    minhHoa: false,
    alt: {
      vi: 'Một lát đầu thăn ngoại dày trong khay đen của Beeftown, thớ thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
      en: 'A thick slice of ribeye in a black Beeftown tray, red meat with white marbling, with the shop’s scale label on the corner.',
      ko: 'Beeftown 검은 트레이에 담긴 두툼한 꽃등심 한 장으로, 붉은 살에 흰 마블링이 보이고 모서리에 매장 저울 라벨이 붙어 있어요.',
    },
  },
  'phan-bo-de-suon': {
    minhHoa: false,
    alt: {
      vi: 'Khay dẻ sườn bò của Beeftown nhìn từ trên xuống, những dải thịt đỏ xen mỡ trắng, góc khay dán tem cân của quán.',
      en: 'A Beeftown tray of finger ribs seen from above, strips of red meat with white fat and the shop’s scale label on the corner.',
      ko: '위에서 내려다본 Beeftown 갈비살 트레이로, 붉은 살과 흰 지방이 섞인 갈비살 옆 모서리에 매장 저울 라벨이 붙어 있어요.',
    },
  },
  'phan-bo-diem-than': {
    minhHoa: false,
    alt: {
      vi: 'Khay diềm thăn bò thái lát của Beeftown, những dải thịt đỏ sẫm xếp sát nhau, góc khay dán tem cân của quán.',
      en: 'A Beeftown tray of sliced outside skirt, dark red strips laid side by side, with the shop’s scale label on the corner.',
      ko: '얇게 썬 안창살이 나란히 담긴 Beeftown 트레이로, 짙은 붉은빛 고기 옆 모서리에 매장 저울 라벨이 붙어 있어요.',
    },
  },
  'phan-bo-nac-vai': {
    minhHoa: false,
    alt: {
      vi: 'Một lát nạc vai bò lớn trong khay đen của Beeftown, thịt đỏ xen vân mỡ trắng, góc khay dán tem cân của quán.',
      en: 'A large slice of chuck eye roll in a black Beeftown tray, red meat with white marbling, with the shop’s scale label on the corner.',
      ko: 'Beeftown 검은 트레이 속 큼직한 윗등심 한 장으로, 붉은 살에 흰 마블링이 보이고 모서리에 매장 저울 라벨이 붙어 있어요.',
    },
  },
  // Ảnh flat iron (miếng đã lọc gân giữa) — đúng "Lõi vai bò" từ 04/12/2026; không dùng cho lõi vai bò nguyên gân.
  'phan-bo-loi-vai': {
    minhHoa: false,
    alt: {
      vi: 'Một miếng lõi vai bò dẹt và dài, mặt thịt phẳng, thớ thịt mịn xen vân mỡ mảnh, trên nền màu be.',
      en: 'A long, flat piece of flat iron with a smooth surface, fine grain and thin marbling, on a beige background.',
      ko: '베이지색 배경 위에 놓인 길고 납작한 플랫아이언 한 덩어리로, 겉면이 평평하고 결이 고우며 가는 마블링이 있어요.',
    },
  },
  // Lõi vai bò nguyên gân (oyster blade, gói Top Blade): khay thật của quán, tem ghi "Lõi vai bò nguyên gân (Oyster Blade)".
  'phan-bo-loi-vai-nguyen-gan': {
    minhHoa: false,
    alt: {
      vi: 'Ba miếng lõi vai bò nguyên gân lớn trong khay đen của Beeftown, thịt đỏ xen vân mỡ trắng, khay dán tem cân của quán.',
      en: 'Three large pieces of oyster blade in a black Beeftown tray, red meat with white marbling and the shop’s scale label.',
      ko: 'Beeftown 검은 트레이에 담긴 큼직한 부채살 세 덩어리로, 붉은 살에 흰 마블링이 보이고 매장 저울 라벨이 붙어 있어요.',
    },
  },

  // --- Ảnh chụp thật tại Beeftown -------------------------------------------------------------------------------
  // Mặt tiền 63 Hồ Tùng Mậu, chụp 01/12/2026 (trang Đến Beeftown, LenTang3 anhMatTien). Ảnh của chính quán, không nhãn.
  // Alt chỉ tả thứ nhìn thấy; không số tầng (đầu file), không tả lối vào (ảnh không cho thấy rõ cửa nào).
  'mat-tien': {
    minhHoa: false,
    alt: {
      vi: 'Mặt tiền số 63 Hồ Tùng Mậu nhìn từ dưới đường: biển đỏ Beeftown, Nhà hàng bò nướng ở trên cùng, biển của các quán khác ở những tầng giữa, cửa hàng GS25 ở tầng trệt.',
      en: 'The front of 63 Hồ Tùng Mậu seen from the street: the red Beeftown Beef BBQ Restaurant sign at the top, signs of other venues on the floors in between, and a GS25 store at street level.',
      ko: '거리에서 올려다본 63 Hồ Tùng Mậu 정면이에요. 맨 위에 빨간 Beeftown 소고기 구이 레스토랑 간판이, 그 아래에는 다른 가게 간판이, 맨 아래 거리 쪽에는 GS25 매장이 있어요.',
    },
  },
  'tu-ben-kia-duong': {
    minhHoa: false,
    alt: {
      vi: 'Mặt tiền số 63 Hồ Tùng Mậu nhìn từ bên kia đường, biển đỏ Beeftown ở trên cùng, cửa hàng GS25 ở tầng trệt.',
      en: 'The front of 63 Hồ Tùng Mậu seen from across the street: the red Beeftown sign at the top and a GS25 store at street level.',
      ko: '길 건너에서 본 63 Hồ Tùng Mậu 정면이에요. 맨 위에는 빨간 Beeftown 간판이 있고, 맨 아래 길가에는 GS25 매장이 있어요.',
    },
  },
  'bien-hieu': {
    minhHoa: false,
    alt: {
      vi: 'Biển đỏ Beeftown và biển Nhà hàng bò nướng ở hai tầng trên cùng, nhìn từ dưới đường.',
      en: 'The red Beeftown sign and the Beef BBQ Restaurant sign on the top two floors, seen from the street below.',
      ko: '길에서 올려다본 맨 위 두 층이에요. 빨간 Beeftown 간판과 소고기 구이 레스토랑 간판이 보여요.',
    },
  },
  // Hai tủ thịt của quán (thư viện ảnh của quán, chụp 07/12/2026): bước 3 "Ghé quầy chọn bò" của trang Đến Beeftown.
  'quay-tu-thit': {
    minhHoa: false,
    alt: {
      vi: 'Hai tủ mát cửa kính của Beeftown đặt sát bức tường gạch, các ngăn xếp những khay thịt bò.',
      en: 'Two glass door fridges at Beeftown against a brick wall, their shelves holding trays of beef.',
      ko: '벽돌 벽 앞에 놓인 Beeftown 유리문 냉장고 두 대로, 선반마다 소고기 트레이가 놓여 있어요.',
    },
  },

  // --- Hình số liệu của bài kiến thức (id kt-<đường dẫn bài>-…, lib/kien-thuc.ts, 15/12/2026) -------------------------------
  // Tranh màu nước ChatGPT vẽ (không chữ trong tranh), chữ và số dựng bằng code: minhHoa false (tranh màu nước không giống
  // ảnh chụp, lib/kien-thuc.ts bước 2). Chỉ hiện ở bài tiếng Việt: alt vi chép đúng chữ alt trong file bài (kiểm thử so từng
  // chữ); alt en, ko giữ cho đủ ba thứ tiếng như mọi ảnh. Số nằm ở bảng số gập dưới hình, alt chỉ nói hình so cái gì.
  'kt-thit-bo-mat-tam-thit': {
    minhHoa: false,
    alt: {
      vi: 'Mặt cắt đầu thăn ngoại có chấm đỏ ở giữa chỗ dày nhất, que đo và mũi tên chỉ lạnh từ ngoài vào, cùng ba mốc làm mát và nhiệt độ vận chuyển.',
      en: 'A cut face of ribeye with a red dot in the middle of its thickest part, a probe and arrows of cold moving in from the outside, with the three cooling limits and the transport temperature.',
      ko: '꽃등심 단면의 가장 두꺼운 부분 한가운데에 빨간 점이 있고, 온도 탐침과 바깥에서 안으로 들어오는 냉기 화살표, 냉각 기준 세 가지와 운송 온도가 함께 보여요.',
    },
  },
  'kt-thit-bo-mat-nhiet-do': {
    minhHoa: false,
    alt: {
      vi: 'Hình so sánh thịt nóng, thịt mát và thịt đông lạnh theo nhiệt độ.',
      en: 'A chart comparing freshly slaughtered beef at room temperature, chilled beef and frozen beef by temperature.',
      ko: '상온에 둔 갓 도축한 소고기, 냉장 소고기, 냉동 소고기를 온도별로 비교한 그림이에요.',
    },
  },

  // --- Ảnh chính của bài kiến thức (id "bai-…", thư mục public/anh-bai, 24/12/2026) -----------------------------------
  // Khánh 24/12/2026: "Có thể tìm ảnh mạng, không cần ghi minh hoạ nhé". Ảnh chụp thật của người khác trên kho ảnh cho dùng
  // thương mại không cần ghi tên (giấy phép kiểm trên trang của từng ảnh, nguồn ở web/cong-cu/anh/NGUON-ANH-BAI.md). Không nhãn,
  // alt chỉ tả thứ nhìn thấy, không nói là thịt hay món của quán.
  'bai-uop-thit': {
    minhHoa: false,
    alt: {
      vi: 'Các đĩa thịt đã ướp trên bàn gỗ nhìn từ trên xuống: miếng ướp sốt nâu rắc mè, miếng ướp sốt đỏ và thịt thái mỏng ướp cùng hành tây, cà rốt thái sợi.',
      en: 'Plates of marinated meat on a wooden table seen from above: pieces in a brown sauce with sesame, pieces in a red sauce, and thin slices with onion and shredded carrot.',
      ko: '나무 식탁 위 양념한 고기 접시들을 위에서 본 모습으로, 깨를 뿌린 갈색 양념 고기, 빨간 양념 고기, 양파와 채 썬 당근을 올린 얇은 고기가 있어요.',
    },
  },
  'bai-cac-phan-thit': {
    minhHoa: false,
    alt: {
      vi: 'Nhiều miếng thịt bò sống thuộc các phần khác nhau xếp thành hàng trên nền đá xám, vân mỡ trắng nhiều ít khác nhau, bên cạnh có tỏi, tiêu và muối.',
      en: 'Raw beef cuts of different kinds in a row on a grey stone surface, each with a different amount of white marbling, next to garlic, peppercorns and salt.',
      ko: '회색 돌 위에 부위가 다른 생소고기 여러 조각이 한 줄로 놓여 있고, 흰 마블링의 양이 조금씩 달라요. 옆에 마늘, 통후추, 소금이 있어요.',
    },
  },
  'bai-bo-tai': {
    minhHoa: false,
    alt: {
      vi: 'Miếng thịt bò nướng trong khay kim loại đen, các lát đã cắt cho thấy ruột thịt còn hồng và mặt ngoài xém nâu.',
      en: 'A grilled beef steak in a black metal tray, with cut slices showing a pink centre and a browned outside.',
      ko: '검은 금속 트레이에 구운 소고기 스테이크가 있고, 잘라 낸 조각에서 속은 분홍빛, 겉은 갈색으로 구워진 것이 보여요.',
    },
  },
  // Đợt 3 (25/12/2026): sáu ảnh kho miễn phí như trên, và một ảnh chụp thật của quán (bai-nuong-han-quoc, thư viện ảnh của
  // quán) làm ảnh chính bài ăn thịt nướng Hàn Quốc; alt của ảnh đó cũng chỉ tả cảnh, không nói là của quán.
  'bai-nuong-han-quoc': {
    minhHoa: false,
    alt: {
      vi: 'Kẹp inox gắp lát bò trên vỉ nướng tròn giữa bàn, quanh vỉ có các chén sốt nhỏ, kéo cắt thịt và chảo cơm chiên phủ trứng ốp la.',
      en: 'Steel tongs lift a slice of beef on a round tabletop grill, with small sauce cups around it, kitchen scissors and a pan of fried rice topped with a fried egg.',
      ko: '식탁 가운데 둥근 불판 위에서 스테인리스 집게가 소고기 한 점을 집고 있고, 둘레에 작은 소스 그릇, 가위, 달걀 프라이를 올린 볶음밥 팬이 있어요.',
    },
  },
  'bai-de-suon': {
    minhHoa: false,
    alt: {
      vi: 'Những dải thịt bò sống đỏ có vân mỡ và màng trắng xếp trong bát inox, trên cùng là vòng hành tây và lá rau, đặt trên khay mây.',
      en: 'Strips of raw red beef with fat marbling and white membrane in a steel bowl, topped with onion rings and a leafy green, on a rattan tray.',
      ko: '등나무 쟁반 위 스테인리스 그릇에 마블링과 흰 막이 있는 붉은 생소고기 조각이 담겨 있고, 위에 양파 링과 잎채소가 올라가 있어요.',
    },
  },
  'bai-khay-diem-than': {
    minhHoa: false,
    alt: {
      vi: 'Khay diềm thăn bò thái lát nhìn từ trên xuống, những dải thịt đỏ sẫm xếp sát nhau, góc khay dán tem cân.',
      en: 'A tray of sliced outside skirt seen from above, dark red strips laid side by side, with a scale label on the corner.',
      ko: '위에서 내려다본 얇게 썬 안창살 트레이로, 짙은 붉은빛 고기가 나란히 놓여 있고 모서리에 저울 라벨이 붙어 있어요.',
    },
  },
  'bai-ap-chao': {
    minhHoa: false,
    alt: {
      vi: 'Lát bò đang được áp chảo trong chảo đen, mặt thịt xém nâu óng mỡ và hơi nóng bốc lên trên nền tối.',
      en: 'Beef steaks searing in a black pan, their surfaces browned and glistening, with steam rising against a dark background.',
      ko: '검은 팬에서 소고기 스테이크가 구워지고 있고, 겉면이 노릇하게 윤기가 나며 어두운 배경 위로 김이 올라와요.',
    },
  },
  'bai-tu-mat': {
    minhHoa: false,
    alt: {
      vi: 'Các khay thịt đỏ sống bọc màng trong suốt xếp trong tủ mát, có khay thịt thái miếng và khay thịt cắt khối.',
      en: 'Trays of raw red meat wrapped in clear film in a chilled display cabinet, some holding sliced pieces and some holding diced cubes.',
      ko: '냉장 진열장에 투명 랩으로 싼 붉은 생고기 트레이들이 놓여 있고, 얇게 썬 고기와 깍둑 썬 고기가 있어요.',
    },
  },
  'bai-loi-vai': {
    minhHoa: false,
    alt: {
      vi: 'Một miếng lõi vai bò sống nguyên tấm trên nền xám nhạt, mặt thịt đỏ có vân mỡ mảnh và một đường gân chạy giữa.',
      en: 'A whole raw beef flat iron on a light grey background, its red surface showing fine marbling and a line of connective tissue through the middle.',
      ko: '연회색 배경 위에 생 부채살 한 덩어리가 놓여 있고, 붉은 표면에 가는 마블링과 가운데를 지나는 힘줄이 보여요.',
    },
  },
  'bai-dau-than-va-than-ngoai': {
    minhHoa: false,
    alt: {
      vi: 'Khối đầu thăn ngoại sống và khối thăn ngoại sống đặt cạnh nhau trên nền xám nhạt, cả hai còn lớp mỡ trắng phủ bên trên.',
      en: 'A raw ribeye roll beside a raw striploin on a light grey background, both still covered by a layer of white fat on top.',
      ko: '연회색 배경 위에 생 꽃등심 덩어리와 생 채끝 덩어리가 나란히 놓여 있고, 위쪽은 흰 지방층으로 덮여 있어요.',
    },
  },
  'bai-ten-phan-thit': {
    minhHoa: false,
    alt: {
      vi: 'Nhiều miếng thịt bò sống của các phần khác nhau xếp thành một hàng trên nền đá xám đậm, miếng có xương, miếng có vân mỡ.',
      en: 'Several raw beef cuts of different shapes laid in a row on a dark grey stone surface, some with bone and some with marbling.',
      ko: '짙은 회색 돌판 위에 모양이 다른 생소고기 여러 덩어리가 한 줄로 놓여 있고, 뼈가 붙은 것도 마블링이 있는 것도 있어요.',
    },
  },
  'bai-chon-thit': {
    minhHoa: false,
    alt: {
      vi: 'Những miếng thịt bò sống cắt dày, màu đỏ tươi, có viền mỡ trắng, xếp sát nhau.',
      en: 'Thick raw beef steaks, bright red with a white fat edge, laid close together.',
      ko: '두툼하게 썬 생소고기가 선홍색을 띠고 흰 지방 테두리가 있으며, 서로 붙어 놓여 있어요.',
    },
  },
  'bai-van-mo': {
    minhHoa: false,
    alt: {
      vi: 'Nhiều miếng thịt bò sống cắt khối chồng lên nhau trên đĩa trắng, mặt thịt đỏ có vân mỡ trắng đan dày.',
      en: 'Pieces of raw beef cut into chunks piled on a white plate, the red meat laced with dense white marbling.',
      ko: '흰 접시 위에 덩어리로 썬 생소고기가 겹쳐 있고, 붉은 살 사이로 흰 마블링이 촘촘히 퍼져 있어요.',
    },
  },
  'bai-bo-an-co': {
    minhHoa: false,
    alt: {
      vi: 'Đàn bò gặm cỏ trên một đồng cỏ xanh mướt, phía sau là hàng cây cao.',
      en: 'Cows grazing on a lush green pasture with tall trees behind them.',
      ko: '푸른 풀밭에서 소들이 풀을 뜯고 있고, 뒤로는 키 큰 나무들이 서 있어요.',
    },
  },

  // --- Ảnh gói của trang Mua thịt về (id "goi-…", thư mục public/anh-goi, 30/12/2026) ----------------------------------
  // Khánh 30/12/2026: "tôi nghĩ là bạn có thể tăng độ hình ảnh hoặc các hiệu ứng", rồi duyệt bản thử có sáu ảnh này: "Đưa lên
  // web luôn". Ảnh chụp thật của quán (cùng miếng thịt với ảnh khay ở trang Các phần thịt bò), cắt miếng thịt khỏi khay theo
  // đường viền vẽ tay và đặt lên nền đen — không qua công cụ tạo ảnh, nên minhHoa: false. Nguồn và cách cắt:
  // web/cong-cu/anh/NGUON-ANH-GOI.md. Nền đen nằm sẵn trong ảnh (không kênh trong suốt): không khai tachNen.
  // goi-dau-trang là ảnh màn đầu của trang, năm ảnh còn lại ở thẻ gói (lib/anh-goi.ts, ANH_THE).
  'goi-dau-trang': {
    minhHoa: false,
    alt: {
      vi: 'Miếng thịt bò sống nhiều vân mỡ trắng nhìn gần trên nền đen.',
      en: 'A close view of a raw beef cut with dense white marbling on a black background.',
      ko: '검은 배경 위에 흰 마블링이 촘촘한 생소고기 한 덩어리를 가까이에서 본 모습이에요.',
    },
  },
  'goi-dau-than-ngoai': {
    minhHoa: false,
    alt: {
      vi: 'Miếng đầu thăn ngoại sống trên nền đen, thịt đỏ tươi có vân mỡ trắng.',
      en: 'A raw ribeye with cap on a black background, bright red meat with white marbling.',
      ko: '검은 배경 위에 생 꽃등심 한 덩어리가 놓여 있고, 선홍색 살에 흰 마블링이 있어요.',
    },
  },
  'goi-diem-than': {
    minhHoa: false,
    alt: {
      vi: 'Miếng diềm thăn bò sống thớ dài trên nền đen.',
      en: 'A raw outside skirt with a long grain on a black background.',
      ko: '검은 배경 위에 결이 긴 생 안창살 한 덩어리가 놓여 있어요.',
    },
  },
  'goi-loi-vai-nguyen-gan': {
    minhHoa: false,
    alt: {
      vi: 'Lõi vai bò sống trên nền đen, có đường gân trắng chạy dọc giữa miếng thịt.',
      en: 'Raw top blade on a black background, with a white line of tissue running through the middle.',
      ko: '검은 배경 위에 생 부채살이 놓여 있고, 가운데로 흰 힘줄이 지나가요.',
    },
  },
  'goi-de-suon': {
    minhHoa: false,
    alt: {
      vi: 'Các miếng dẻ sườn bò sống trên nền đen, mỡ trắng xen giữa các thớ thịt đỏ.',
      en: 'Raw galbisal pieces on a black background, white fat running between the red grain.',
      ko: '검은 배경 위에 생 갈비살 여러 조각이 놓여 있고, 붉은 살 사이사이에 흰 지방이 있어요.',
    },
  },
  'goi-nac-vai': {
    minhHoa: false,
    alt: {
      vi: 'Miếng nạc vai bò sống trên nền đen, vân mỡ trắng đan trong thịt đỏ.',
      en: 'A raw chuck eye roll on a black background, white marbling woven through the red meat.',
      ko: '검은 배경 위에 생 윗등심 한 덩어리가 놓여 있고, 붉은 살 사이로 흰 마블링이 퍼져 있어요.',
    },
  },
};

/**
 * ẢNH CỦA TỪNG MÓN trên trang Thực đơn — khóa là MÃ MÓN (mon_an.ma, cột mon_ma của
 * thuc_don_cong_khai()). Mỗi ảnh một khung vuông 1x1 (160, 320, 480, 800 px): ô lưới món, ảnh nhỏ của hàng
 * Bộ sốt và tấm chi tiết món (800 px trong khung 4:3, cắt giữa) cùng dùng một file. Món không có ở đây thì
 * thẻ món chỉ có chữ (không khung thay thế, không ô trống). Đồ uống không có ảnh. Đổi ảnh của một món:
 * sửa ở đây và danh-sach.json, chạy lại tao-co-anh.py. Ảnh chỉ hiện khi món đã công bố — bảng này không
 * đưa món nào lên trang.
 */
export const ANH_CUA_MON: Readonly<Record<string, IdAnh>> = {
  F03: 'mon-menu-tartare',
  F01: 'mon-menu-caesar',
  F24: 'mon-menu-salad-bo',
  F04: 'mon-menu-com-trung-ca',
  F19: 'mon-menu-com-tron-bo-song',
  F05: 'mon-menu-com-tron-han',
  F06: 'mon-menu-com-chien',
  F25: 'mon-menu-mi-y-bulgogi',
  F09: 'mon-menu-mi-y-bo-bam',
  F26: 'mon-menu-mi-y-tom',
  F10: 'mon-menu-mien-xao',
  F11: 'mon-menu-mi-lanh',
  F12: 'mon-menu-canh-kimchi',
  F27: 'mon-menu-canh-mala',
  F13: 'mon-menu-canh-tuong-dau',
  F28: 'mon-menu-khoai-tay',
  F30: 'mon-menu-kem',
  F29: 'mon-menu-banh-gao',
  S02: 'mon-menu-rau-cuon',
  S03: 'mon-menu-sot-pho-mai',
  S04: 'mon-menu-sot-tare',
  S05: 'mon-menu-sot-ssamjang',
  S06: 'mon-menu-dau-ot',
  S07: 'mon-menu-kimchi',
};

/**
 * Dòng chung thay cho nhãn trên từng ảnh món — bản A của "ghi-chu-anh-minh-hoa" (lời văn giao diện, vòng 4; Khánh
 * chọn "Giữ một dòng nhỏ" 07/12/2026). MỘT hằng cho trang Thực đơn (sau nhóm cuối có ảnh, nhomGhiAnhMinhHoa) và trang
 * chủ (dưới các ô món, coGhiAnhMinhHoaTrangChu của lib/mon-trang-chu.ts).
 */
export const GHI_ANH_MON_MINH_HOA: Readonly<BaThuTieng> = Object.freeze({
  vi: 'Ảnh món là ảnh minh họa.',
  en: 'Dish photos are for illustration.',
  ko: '요리 사진은 연출 이미지예요.',
});

/**
 * Nhóm mang dòng chung "Ảnh món là ảnh minh họa." của trang Thực đơn (THIET-KE.md mục 7): mã của nhóm CUỐI có
 * ảnh món (theo đúng thứ tự trang in: món ăn rồi Bộ sốt), chỉ khi ít nhất một ảnh món hiện ra là ảnh minh họa
 * (DANH_MUC_ANH[id].minhHoa). Không ảnh món nào, hay chỉ có ảnh quán chụp (F04, F09: minhHoa false) → null,
 * không dòng nào. Hàm thuần: trang chỉ gọi hàm này, không tự tính lại.
 */
export function nhomGhiAnhMinhHoa(cacNhom: readonly { ma: string; mon: readonly { ma: string }[] }[]): string | null {
  let nhomCuoiCoAnh: string | null = null;
  let coMinhHoa = false;
  for (const n of cacNhom) {
    const cacAnh = n.mon.map(m => ANH_CUA_MON[m.ma]).filter((id): id is IdAnh => !!id);
    if (cacAnh.length > 0) nhomCuoiCoAnh = n.ma;
    if (cacAnh.some(id => DANH_MUC_ANH[id].minhHoa)) coMinhHoa = true;
  }
  return coMinhHoa ? nhomCuoiCoAnh : null;
}

/** Cỡ đã dựng của một ảnh ở một khung (vd. '16x9'), hoặc null nếu chưa dựng. */
export function coAnh(id: IdAnh, khung: string): CoAnh | null {
  return (ANH_TAO_SAN as Readonly<Record<string, Readonly<Record<string, CoAnh>>>>)[id]?.[khung] ?? null;
}

/** Thư mục của một ảnh: ảnh bài kiến thức (id "bai-…") ở /anh-bai/ (trần 8 MB riêng, 24/12/2026), ảnh gói của trang Mua thịt về
 * (id "goi-…") ở /anh-goi/ (trần 8 MB riêng, 30/12/2026), mọi ảnh khác ở /anh/.
 *  Cùng quy ước với thu_muc_cua của web/cong-cu/anh/tao-co-anh.py. */
export function thuMucAnh(id: IdAnh): 'anh' | 'anh-bai' | 'anh-goi' {
  if (id.startsWith('goi-')) return 'anh-goi';
  return id.startsWith('bai-') ? 'anh-bai' : 'anh';
}

export function duongDanAnh(id: IdAnh, khung: string, rong: number, duoi: 'avif' | 'webp'): string {
  return `/${thuMucAnh(id)}/${id}-${khung}-${rong}.${duoi}`;
}

export function srcsetAnh(id: IdAnh, khung: string, duoi: 'avif' | 'webp'): string {
  const co = coAnh(id, khung);
  return co ? co.cac.map(r => `${duongDanAnh(id, khung, r, duoi)} ${r}w`).join(', ') : '';
}

export function altAnh(id: IdAnh, ngonNgu: NgonNgu): string {
  return DANH_MUC_ANH[id].alt[ngonNgu];
}
