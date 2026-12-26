/**
 * CÂU CHỮ CỐ ĐỊNH — phần NỀN của trang
 * ====================================
 * Mọi câu trong file này đều là dữ kiện ĐÃ ĐƯỢC XÁC NHẬN, đối chiếu với
 * 02_Brand/Beeftown_Brand_Overview.md v0.10 (20/09/2026) và
 * deliverables/Beeftown_IMC_Plan_v4_2026-09-19.md.
 *
 * Không có công tắc nào tắt được phần này, và cũng không cần — vì không câu
 * nào ở đây phụ thuộc vào một thứ chưa chốt.
 *
 * BA THỨ TIẾNG. Tiếng Việt là bản gốc. Bản tiếng Anh và tiếng Hàn dịch từ
 * NGHĨA của câu tiếng Việt, không thêm dữ kiện, lời hứa hay tiện ích nào câu
 * gốc không nói — và mọi điều cấm dưới đây áp dụng cho cả ba bản.
 *
 * ĐIỀU KHÔNG ĐƯỢC XUẤT HIỆN Ở ĐÂY:
 *   · giá, ngày mở, giờ phục vụ, số điện thoại của nhà hàng — chưa chốt, thuộc cổng nội dung
 *     (số điện thoại của pháp nhân trong PHAP_NHAN là chữ pháp lý đã chốt, không phải hotline).
 *     Ngoại lệ: khoảng chi tiêu mỗi người (300.000–500.000 đ, Khánh nói 24/11/2026) — ở hỏi đáp trang chủ và
 *     trang Đến Beeftown, khối Thông tin nhanh (thong-tin-nhanh.ts), cuối trang Thực đơn và priceRange của JSON-LD, không ở file này; xem KHOANG_GIA_DA_DUYET trong chuoi-cam.js
 *   · "rẻ", lợi thế giá, "best beef in town", "số một", "duy nhất"
 *   · Wagyu, MB9, số ngày ủ, nguồn gốc hay grade thịt
 *   · phòng riêng, lối cho xe lăn — chưa xác nhận. (Chỗ gửi xe: lời Khánh 18/12/2026 "miễn phí ngay trước nhà hàng, hết
 *     chỗ thì bãi bên cạnh có tính phí" — chỉ đúng câu đó, ở hỏi đáp trang Đến Beeftown; không thêm loại xe, tên bãi, số tiền)
 *   · tên phường nào khác "phường Sài Gòn" (Khánh xác nhận 12/12/2026, xem DIA_CHI_PHAN); "Quận 1 cũ" thì được ghi
 *   · kinh nghiệm 25 năm của John và Sang gán cho Khánh
 *   · than hoa, than củi — nhà hàng nướng bằng vỉ gas đặt trên bàn
 */

import type { NgonNgu } from './noi-dung';

export const THUONG_HIEU = {
  ten: 'Beeftown',
  // Khẩu hiệu tiếng Anh, giữ nguyên ở mọi bản ngôn ngữ. Cách viết theo logo 21/10/2026
  // (Khánh chốt 26/10/2026): ba vế cách bằng dấu phẩy, chấm than. Logo chính in
  // "PICK IT, GRILL IT, LOVE IT!" — đó là hình (path của logo), không gõ lại.
  khauHieu: 'Pick it, grill it, love it!',
  // "Tên ngành hàng đã chốt" — Brand Overview mục 2.
  descriptor: 'Beef Specialty Restaurant',
} as const;

/**
 * TRIPADVISOR — trang nhà hàng đã nhận quyền quản lý ngày 16/12/2026 (ID 34877444, tài khoản admin@beeftown.vn).
 * Đường dẫn chuẩn chép từ thẻ canonical của chính trang đó ngày 18/12/2026. Chỉ dùng cho `sameAs` của JSON-LD
 * Restaurant (layouts/Trang.astro), để máy tìm kiếm và trợ lý AI nối listing với trang web. Khác Facebook, Instagram,
 * Zalo (khóa trong /noi-bo): chưa có khóa nội dung cho Tripadvisor, và link này không đổi theo nội dung trang.
 */
export const TRIPADVISOR_URL =
  'https://www.tripadvisor.com/Restaurant_Review-g293925-d34877444-Reviews-BEEFTOWN_Chilled_Beef_BBQ-Ho_Chi_Minh_City.html';

/**
 * TÊN KHÁC CỦA QUÁN trên hai hồ sơ ngoài mà quán đang quản lý: Google Business Profile và Tripadvisor (chép 23/12/2026).
 * `alternateName` của JSON-LD Restaurant: máy đọc biết hai hồ sơ đó và trang này là một nơi. Không in ra trang. Đổi tên ở
 * hồ sơ nào thì sửa ở đây.
 */
export const TEN_KHAC = ['Beeftown - Chilled Beef BBQ Restaurant', 'BEEFTOWN Chilled Beef BBQ'] as const;

/**
 * PHÁP NHÂN — công ty đứng tên trang, ghi ở chân MỌI trang công khai, ngay dưới
 * dòng "© … Beeftown · Beef Specialty Restaurant". Khánh cung cấp 04/10/2026.
 * Số điện thoại sửa 26/10/2026 cho khớp Thông tin doanh nghiệp trên Meta (Meta đã sửa
 * cùng ngày) — hồ sơ xác minh doanh nghiệp so trang với đúng mấy dòng này.
 * Địa chỉ là TRỤ SỞ CHÍNH, chép theo mục 2 giấy chứng nhận đăng ký doanh nghiệp, đăng ký
 * thay đổi lần thứ 1 ngày 01/12/2026 (Khánh gửi ảnh giấy ngày 13/12/2026: "Nhớ là theo địa
 * chỉ này nhé"); bỏ đuôi ", Việt Nam" của giấy như bản trước. Địa chỉ trụ sở cũ trên giấy lần đầu không còn đúng: kiem-tra/mau-dia-diem.mjs
 * bắt nó ở MỌI chỗ, kể cả chân trang. Thông tin doanh nghiệp trên Meta, Apple Business và các
 * nền tảng đã xác minh vẫn có thể còn địa chỉ cũ — sửa ở đó là việc Khánh quyết. Mini App Zalo
 * (mini-app/src/cau-hinh.ts) ghi địa chỉ của chính địa điểm kinh doanh — hai chỗ khác nhau là
 * đúng, đừng sửa bên này cho khớp bên kia.
 *
 * Tên công ty và địa chỉ là chữ pháp lý: GIỮ NGUYÊN tiếng Việt, đúng từng ký tự
 * như trên giấy, ở cả ba thứ tiếng — dịch ra là thành một cái tên không có trên
 * giấy tờ nào. Đổi chữ nào thì đối chiếu giấy chứng nhận và Thông tin doanh nghiệp
 * trên Meta trước. Số điện thoại giữ nguyên ở cả ba thứ tiếng. Chỉ nhãn "Mã số thuế"
 * và "Điện thoại" được dịch (khóa maSoThue, dienThoai bên dưới). web/kiem-tra/trinh-duyet.mjs
 * đọc chân trang của từng trang công khai và so với đúng các chuỗi này.
 */
export const PHAP_NHAN = {
  ten: 'CÔNG TY TNHH SLK GROUP',
  maSoThue: '0319712805',
  diaChi: '38 Đường 49-BTT, Phường Bình Trưng, Thành phố Hồ Chí Minh',
  dienThoai: '0961 245 124',
} as const;

/**
 * ĐỊA CHỈ NHÀ HÀNG — Tầng 3, 63 Hồ Tùng Mậu. Khánh quyết: địa điểm 63 Hồ Tùng Mậu
 * (07/10/2026); quán ở tầng 3, khách vào bằng lối vào riêng ngay cạnh GS25 (09/10/2026).
 * Địa chỉ hiện cố định trên trang công khai, kể cả khi chưa nối database. Khóa
 * dia_chi_hien_thi của cổng nội dung (nếu được công bố) thay cho chuỗi này.
 *
 * Giữ tiếng Việt ở cả ba thứ tiếng (lang="vi" khi in ra): đây là chữ khách đưa
 * cho tài xế và gõ vào bản đồ. Phần cần dịch — "Tầng 3", câu chỉ đường — nằm ở
 * khóa tang3 / loiLen bên dưới. Trong câu văn tiếng Anh ghi "Floor 3, 63 Hồ Tùng
 * Mậu", tiếng Hàn ghi "Hồ Tùng Mậu 63, 3층".
 *
 * QUẬN 1 CŨ — ĐƯỢC GHI (Khánh quyết 23/11/2026). 63 Hồ Tùng Mậu thuộc Quận 1 trước đợt sáp
 * nhập tháng 7/2025; khách vẫn tìm quán bằng "Quận 1", nên khu vực viết là "Quận 1 cũ" (vi),
 * "former District 1" (en), "구 1군" (ko) — đúng ba cách đó, không cách nào khác: luật PHUONG_QUAN
 * của web/kiem-tra/mau-dia-diem.mjs chỉ cho ba cụm này qua, "Quận 1" trơ trọi vẫn bị bắt. Khu vực nằm
 * trong DIA_CHI_NHA_HANG (mọi chỗ in địa chỉ), diaChiNgan và các thẻ mô tả; JSON-LD giữ streetAddress
 * là "Tầng 3, 63 Hồ Tùng Mậu" vì schema.org không có trường quận (addressLocality là chỗ của phường).
 *
 * PHƯỜNG SÀI GÒN — ĐƯỢC GHI (Khánh xác nhận 12/12/2026: "Đúng, phường Sài Gòn"). Từ đợt sáp nhập
 * tháng 7/2025, 63 Hồ Tùng Mậu thuộc phường Sài Gòn; hồ sơ Google của quán cũng ghi Sài Gòn.
 * ĐỊA CHỈ ĐẦY ĐỦ (Khánh chốt 18/12/2026): "Tầng 3, 63 Hồ Tùng Mậu, phường Sài Gòn, TP.HCM" — khối địa chỉ,
 * chân trang, mọi chỗ in DIA_CHI_NHA_HANG; JSON-LD khai streetAddress "Tầng 3, 63 Hồ Tùng Mậu", addressLocality
 * "Phường Sài Gòn" (diaChiCoCauTruc() trong lib/trang-cong-khai.ts). Địa chỉ đầy đủ KHÔNG còn vế "Quận 1 cũ".
 * "Quận 1 cũ" vẫn ở những chỗ nói khu vực, vì khách tìm bằng "Quận 1": dòng địa chỉ màn đầu trang chủ
 * (DIA_CHI_MAN_DAU: "63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM", Khánh duyệt 18/12/2026), câu đầu đoạn giới thiệu trang
 * chủ, tiêu đề, thẻ mô tả, bản en ("former District 1") và ko ("구 1군"). Chỉ đúng cách viết tiếng Việt
 * "phường Sài Gòn" được qua luật PHUONG_QUAN (web/kiem-tra/mau-dia-diem.mjs); "P. Sài Gòn", "Saigon Ward",
 * phường hay quận nào khác vẫn bị bắt. Bản ngắn diaChiNgan, tiêu đề và thẻ mô tả không ghi phường. Địa chỉ
 * này KHÔNG liên quan tới PHAP_NHAN.diaChi ở trên.
 *
 * Bản công bố trong /noi-bo (khóa dia_chi_hien_thi) vẫn thắng mọi chỗ in địa chỉ (diaChi() của
 * lib/trang-cong-khai.ts). Ngày 18/12/2026 trang thật chưa có bản công bố (JSON-LD streetAddress là bản tách
 * từ hằng này), nên hằng dưới đây là địa chỉ khách thấy.
 *
 * Điều đã biết về đường đến chỉ có: lối vào riêng ngay cạnh GS25 (Khánh quyết
 * 09/10/2026), khách đi thang máy lên tầng 3 (Khánh xác nhận 11/10/2026: địa điểm có
 * thang máy). Nút thang máy ghi số mấy cho tầng của quán thì CHƯA BIẾT — không viết số
 * nút. Không viết thêm chỗ gửi xe, mốc đường, số bước, khoảng cách, lối cho xe lăn khi
 * chưa có người xác nhận.
 */
export const DIA_CHI_PHAN = {
  duong: 'Tầng 3, 63 Hồ Tùng Mậu',
  phuong: 'phường Sài Gòn',
  khu: 'Quận 1 cũ',
  thanhPho: 'TP.HCM',
} as const;
export const DIA_CHI_NHA_HANG = `${DIA_CHI_PHAN.duong}, ${DIA_CHI_PHAN.phuong}, ${DIA_CHI_PHAN.thanhPho}`;
/** Dòng địa chỉ màn đầu trang chủ khi chưa có bản công bố: bỏ "Tầng 3" (đã in đậm ngay trước), giữ khu vực. */
export const DIA_CHI_MAN_DAU = `${DIA_CHI_PHAN.duong.replace(/^Tầng 3,\s*/u, '')}, ${DIA_CHI_PHAN.khu}, ${DIA_CHI_PHAN.thanhPho}`;

/**
 * Mọi ngôn ngữ của trang công khai. Thứ tự này cũng là thứ tự cột của
 * CAP_DUONG_DAN bên dưới — tiếng Việt đứng đầu vì là ngôn ngữ chính, và
 * x-default trỏ về nó.
 */
export const NGON_NGU = ['vi', 'en', 'ko'] as const satisfies readonly NgonNgu[];

/**
 * Tên mỗi thứ tiếng viết BẰNG CHÍNH thứ tiếng đó, trên mọi trang. Người cần
 * nút đổi ngôn ngữ là người chưa đọc được trang đang mở — ghi "Tiếng Hàn" trên
 * trang tiếng Việt thì người Hàn không nhận ra nút dành cho mình.
 */
export const TEN_NGON_NGU: Record<NgonNgu, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  ko: '한국어',
};

const VI = {
  // --- Phần nền, luôn hiện --------------------------------------------------
  // Tiêu đề trang chủ khi cổng nội dung chưa có tiêu đề đã duyệt (tieu_de_og). SEO 23/11/2026: ~60 ký tự, có từ người ta
  // tìm (bò nướng, chọn bò tại quầy) và địa chỉ; trang con có tiêu đề riêng ở từng file pages/.
  // SEO 24/11/2026: nói loại hình ("nhà hàng bò nướng tại bàn") và khu vực "Quận 1 cũ" — hai thứ khách gõ khi tìm; ≤ 65 ký tự.
  // SEO 18/12/2026: Khánh muốn người tìm "korean bbq", "nướng Hàn Quốc" thấy Beeftown — tiêu đề, mô tả trang chủ, Thực đơn,
  // Đến Beeftown có một cụm Hàn Quốc (chữ tiếng Việt do cầu nối GPT viết, bản A; B, C ở PR). Không nhắc rượu, "nhậu" (Nghị định 81).
  // SEO 22/12/2026 (lượt tìm Google Keyword Planner 12/2025 đến 11/2026, riêng TP.HCM): "quán bò nướng" 2.400 lượt mỗi tháng,
  // "nướng Hàn Quốc" 1.600, "quán nướng Hàn Quốc Quận 1" 170; "nhà hàng bò nướng" 20, "bò nướng tại bàn" Google không có số. Tiêu
  // đề đổi sang chữ khách gõ; "nhà hàng bò nướng tại bàn" vẫn là dòng hiệu trong h1 (dongHieu) và "nhà hàng" ở đoạn giới thiệu.
  tieuDeTrangChu: 'Beeftown | quán bò nướng Hàn Quốc ở Quận 1 cũ, Korean BBQ',
  // Dòng hiệu trên câu chính ở màn đầu trang chủ (KhoiMoDau.astro): trước đây là descriptor tiếng Anh in nguyên ở cả
  // trang tiếng Việt. Khánh duyệt 23/11/2026; en, ko dịch từ câu này.
  dongHieu: 'Nhà hàng bò nướng tại bàn',
  diaChiNgan: '63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM',
  // Mô tả nền của trang chủ (và của JSON-LD): chọn bò → nướng → địa chỉ. Chữ "Quận 1 cũ" xem DIA_CHI_PHAN.
  moTaNgan: 'Chọn khay bò đã cắt sẵn tại quầy, xem giá trên nhãn rồi cùng nướng kiểu Hàn tại bàn. Beeftown ở tầng 3, 63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM.',
  // Câu chính của trang chủ (h1) — câu chính cho khách của THUONG-HIEU.md, Khánh đưa lên màn đầu ngày
  // 12/11/2026 (thay câu "Chọn phần bò bạn thích…" của brief 06/10/2026). Hai câu: KhoiMoDau.astro in mỗi câu
  // một dòng, câu sau màu nhấn. \u00a0: "rành bò", "giá trước" không bị tách hai dòng ở màn hẹp.
  cauChinh: 'Không cần rành\u00a0bò. Chọn theo gu, thấy giá\u00a0trước.',
  // Dòng dẫn dưới h1 ở màn đầu (KhoiMoDau.astro). Hướng A 07/12/2026: lời văn giao diện đã duyệt (noi_bat → dau_trang_chu
  // → A → dong). Thẻ mô tả của trang KHÔNG đọc chuỗi này (moTaNgan / mo_ta_og).
  gioiThieu: 'Chọn khay bò cắt sẵn ở quầy, xem giá trên nhãn, nhờ nhân viên gợi ý rồi cả bàn cùng nướng tại bàn.',
  // Đoạn giới thiệu nhà hàng (SEO 24/11/2026): nói Beeftown là gì và ở đâu bằng chữ người đọc thấy; 40–60 từ ở cả ba thứ tiếng
  // (crm/test/test-cong-khai-seo-chung.mjs), chỉ dựng từ dữ kiện đã có trên trang. KhoiMoDau.astro in nó DƯỚI hàng địa điểm,
  // không trên ảnh: đoạn dài ở màn đầu đẩy ảnh tải ngay xuống dưới màn hình đầu 360 × 740px (do-giao-dien.mjs). "{diaChi}"
  // (chỉ bản tiếng Việt) được thay bằng địa chỉ đang in trên trang — bản công bố trong /noi-bo nếu có (diaChi, lib/trang-cong-khai.ts).
  gioiThieuNhaHang:
    // Câu Khánh đưa 18/12/2026, dùng nguyên văn; vế địa chỉ giữ "{diaChi}" (bản công bố trong /noi-bo thắng) nên đọc
    // ra "Nhà hàng nằm ở Tầng 3, 63 Hồ Tùng Mậu, phường Sài Gòn, TP.HCM." thay cho "tầng 3, số 63 Hồ Tùng Mậu, phường Sài Gòn".
    'Beeftown là nhà hàng bò nướng kiểu Hàn Quốc tại khu vực Quận 1 cũ, TP.HCM. Nhà hàng nằm ở {diaChi}. ' +
    'Bạn tự chọn những khay thịt bò đã cắt sẵn tại quầy, xem trọng lượng và giá trên từng nhãn rồi cùng nhau nướng tại bàn.',
  // Màn đầu: thanh đặt bàn nhanh (ngày, số người → trang Đặt bàn).
  hoiBanNhanh: 'Đặt bàn nhanh',
  ngayDen: 'Ngày đến',
  soNguoi: 'Số người',
  // Hướng A 07/12/2026 (lời văn giao diện đã duyệt, chu_moi → … → A): dòng phụ của hai ô lối tắt và dòng mở dải đặt bàn
  // nhanh. Ô Mua thịt về: bản A chỉ khi dữ liệu nói đúng năm gói bò 150 g, còn lại bản B (lib/trang-chu.ts).
  phuThucDon: 'Bò, món ăn và đồ uống',
  phuMuaThitNamGoi: '5 gói bò, mỗi gói 150 g',
  phuMuaThitChung: 'Gói bò cho bữa ăn ở nhà',
  phuDatBan: 'Gửi ngày, giờ, số người',
  // Nút gọi trên đầu trang điện thoại (DauTrang.astro) — chỉ khi hotline đã công bố.
  goi: 'Gọi',

  // Đứng TRƯỚC ngày khai trương, khi ngày đó đã công bố.
  moCuaTu: 'Mở cửa từ',
  donBanTu: 'Đón bạn từ',

  theoDoi: 'Theo dõi Beeftown',
  theoDoiPhu: 'Tin mới về bếp, quầy bò và lịch mở cửa',
  nhanTin: 'Nhắn Beeftown',
  guiEmail: 'Gửi email cho Beeftown',
  chiDuong: 'Chỉ đường',
  goiNhaHang: 'Gọi nhà hàng',
  xemMenu: 'Xem thực đơn',
  // Tên nhóm món theo thực đơn chốt 01/12/2026 (bảng nhóm của migration 0129) — MỘT bộ tên cho trang chủ
  // và lời giới thiệu của trang Thực đơn khi chưa công bố món. Tên nhóm, không tên món, không mô tả nguyên
  // liệu. Đồ uống có cồn (Signature, Bia) chỉ được nhắc khi công tắc hien_do_uong_co_con bật. Không lẩu
  // (tắt trên FABi từ 30/11/2026), không soju (không bao giờ lên web — Khánh 01/12/2026).
  nhomSalad: 'Tartare & Salad',
  nhomCom: 'Cơm',
  nhomMi: 'Mì Ý',
  nhomMien: 'Miến & Mì',
  nhomCanh: 'Canh Hàn Quốc',
  nhomMonThem: 'Món ăn kèm & Tráng miệng',
  nhomNuocEp: 'Ade',
  nhomNuocNgot: 'Nước ngọt',
  nhomNuocSuoi: 'Nước suối',
  nhomSignature: 'Signature',
  nhomBia: 'Bia',
  // Luật quảng cáo rượu bia: in kèm MỌI chỗ nhắc tới đồ uống có cồn.
  luatRuou: 'Beeftown không phục vụ đồ uống có cồn cho người dưới 18 tuổi.',
  khamPhaThucDon: 'Khám phá thực đơn',
  // Nút và mục điều hướng tới trang /dat-ban. "Đặt bàn" từ 23/11/2026 (Khánh quyết; trước đó "Hỏi bàn").
  // Tên nút đổi, sự thật thì không: gửi yêu cầu chưa phải là có bàn — nhà hàng kiểm tra rồi gọi xác nhận,
  // nên câu kết quả vẫn là "đã nhận yêu cầu", không bao giờ "đặt bàn thành công" (chuoi-cam.js).
  datBan: 'Đặt bàn',

  // --- Điều hướng ------------------------------------------------------------
  dieuHuongChinh: 'Điều hướng chính',
  traiNghiem: 'Trải nghiệm',
  thucDon: 'Thực đơn',
  // Trang Mua thịt về (PR 2): mục điều hướng chỉ có khi trang mở — muaThitVeMo (lib/dich-dat-hang.ts).
  muaThitVe: 'Mua thịt về',
  denBeeftown: 'Đến Beeftown',
  // Nhãn NGẮN của thanh điều hướng đáy điện thoại (DieuHuongDay.astro; bản mẫu A, Khánh duyệt 07/12/2026): năm ô
  // chia đều bề ngang. Thực đơn và Đặt bàn dùng lại thucDon, datBan; tên đọc được của thanh là dieuHuongChinh.
  trangChu: 'Trang chủ',
  muaVe: 'Mua về',
  denQuan: 'Đến quán',
  veTrangChu: 'Beeftown — về trang chủ',
  thongTin: 'Thông tin',
  // Link chân trang tới trang Các phần thịt bò (cột Thông tin).
  phanThitBo: 'Các phần thịt bò',
  xoaDuLieu: 'Xóa dữ liệu',

  // --- Đường đến ------------------------------------------------------------
  tang3: 'Tầng 3',
  // Câu chỉ đường — đi kèm địa chỉ ở mọi chỗ in địa chỉ. Hai điều trong câu là đã biết (lối vào
  // riêng ngay cạnh GS25: Khánh quyết 09/10/2026; có thang máy: Khánh xác nhận 11/10/2026). CHỮ của
  // câu ở cả ba thứ tiếng là Claude đề xuất, CHỜ KHÁNH DUYỆT. Đổi chữ thì sửa cùng lúc các bản chép tay
  // trong crm/test/test-cong-khai-dia-diem.mjs, test-cong-khai-cau-chu.mjs, web/kiem-tra/trinh-duyet.mjs.
  loiLen: 'Lối vào riêng ngay cạnh GS25, đi thang máy lên tầng 3.',
  xemDuongLen: 'Xem đường lên tầng 3',
  saoChepDiaChi: 'Sao chép địa chỉ',
  daSaoChep: 'Đã sao chép địa chỉ',

  // Dòng nhỏ đặt trên ảnh tạo bằng công cụ AI (lib/anh.ts).
  anhMinhHoa: 'Ảnh minh họa',

  // --- Tuyển dụng -----------------------------------------------------------
  tuyenDung: 'Tuyển dụng',
  tuyenDungTieuDe: 'Beeftown đang tìm người',
  tuyenDungDan:
    'Beeftown đang tuyển cho ba bộ phận: quầy thịt, bếp và sảnh. ' +
    'Nhân viên sảnh làm bán thời gian, nhận cả người chưa có kinh nghiệm; quầy thịt và bếp cần người đã có tay nghề.',
  tuyenDungCachNop:
    'Gửi cho Beeftown họ tên, vị trí muốn ứng tuyển và số điện thoại. ' +
    'Nhà hàng sẽ gọi lại để hẹn gặp.',
  tuyenDungXem: 'Xem vị trí đang tuyển',
  tuyenDungChuaMo:
    'Cổng nộp hồ sơ trực tuyến chưa mở. Bạn nhắn trực tiếp cho Beeftown qua ' +
    'Facebook là nhanh nhất.',

  // --- Đặt bàn --------------------------------------------------------------
  datBanChuaMo: 'Beeftown chưa mở đặt bàn trực tuyến',
  // Không hứa thời gian trả lời — brief 06/10/2026 cấm. Phải còn chữ "Facebook":
  // trinh-duyet.mjs kiểm trang đặt bàn chỉ đường sang đó khi form đóng.
  datBanChuaMoGiaiThich:
    'Muốn đặt bàn, bạn nhắn cho Beeftown qua Facebook — nhà hàng sẽ kiểm tra và ' +
    'liên hệ lại với bạn.',
  // Mô tả (meta description, og:description) của trang đặt bàn — trang-cong-khai.ts moTaTrangHoiBan()
  // chọn theo form có dựng được không. Form không dựng được thì KHÔNG hứa "gửi yêu cầu, nhà hàng gọi
  // lại" (kiểm site thật 07/10/2026): nói đúng điều thẻ "chưa mở" nói — nhắn qua Facebook.
  // Câu khi form mở viết lại 16/12/2026 (Search Console 16/11 đến 15/12: /dat-ban 330 lượt hiển thị, 2 lượt bấm):
  // mở đầu bằng việc khách làm trên trang, chữ qua cầu nối GPT, không gạch ngang (luật H014).
  moTaHoiBan:
    'Chọn ngày, giờ và số người rồi gửi yêu cầu đặt bàn tại Beeftown ở tầng 3, 63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM. ' +
    'Quán sẽ gọi lại xác nhận.',
  moTaHoiBanChuaMo:
    'Beeftown, nhà hàng bò nướng ở tầng 3, 63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM, chưa mở đặt bàn trực tuyến. ' +
    'Muốn đặt bàn, bạn nhắn cho Beeftown qua Facebook.',

  // --- Mua thịt về ----------------------------------------------------------
  // Mô tả (meta description, og:description) của trang Mua thịt về — trang-cong-khai.ts moTaTrangMuaThit() chọn
  // theo trạng thái trang và theo việc Worker đã cài VNPay chưa. Mỗi câu chỉ nói đúng điều TRANG ĐANG NÓI ở trạng thái đó
  // (kiểm site thật 23/11/2026: câu cũ hứa "quán gọi lại xác nhận tổng tiền, phí giao" trong khi trang ghi "Giá gói đã
  // gồm phí giao" và "Trả trước qua VNPay"):
  //   · moTaMuaThitVnpay — trang mở, đã cài VNPay (dải ba điều: giá gói đã gồm phí giao · trả trước qua VNPay · quán gọi
  //     hẹn giờ giao sau khi trả tiền). Không nhắc VAT: câu VAT của trang do chủ đổi được (CHO_TRONG), mô tả không chép lại;
  //   · moTaMuaThit — trang mở, chưa cài VNPay (quán gọi xác nhận tổng tiền, phí giao, giờ giao);
  //   · moTaMuaThitChuaMo — chưa mở, chưa nối database hay đọc menu lỗi: không hứa gửi đơn, không nhắc Zalo.
  moTaMuaThitVnpay:
    'Mua thịt bò chia gói từ quầy Beeftown, giao tận nơi. Giá gói đã gồm phí giao. ' +
    'Bạn trả trước qua VNPay, rồi quán gọi hẹn giờ giao.',
  moTaMuaThit:
    'Mua thịt bò đóng gói từ quầy Beeftown, giao tận nơi. Chọn gói và đặt hàng trên web; ' +
    'quán gọi lại xác nhận tổng tiền, phí giao và giờ giao.',
  moTaMuaThitChuaMo: 'Beeftown chưa mở mua thịt về qua website.',

  // --- Trang không có (404, pages/404.astro) --------------------------------
  // Không đoán đường dẫn hỏng vì đâu, chỉ nói điều chắc chắn đúng.
  khongCoTieuDeTrang: 'Không có trang này — Beeftown',
  khongCoTieuDe: 'Không có trang này',
  khongCoGiaiThich:
    'Đường dẫn bạn mở không dẫn tới trang nào của Beeftown. Có thể địa chỉ bị gõ sai, hoặc link đã cũ.',
  khongCoVeTrangChu: 'Về trang chủ',
  // Nhãn trên hai nút trang chủ của hai thứ tiếng còn lại.
  khongCoTrangChuKhac: 'Trang chủ bằng thứ tiếng khác',

  // --- Chung ----------------------------------------------------------------
  quyenRiengTu: 'Quyền riêng tư',
  // Nhãn cho trình đọc màn hình của cụm nút đổi ngôn ngữ.
  chonNgonNgu: 'Ngôn ngữ',
  banQuyen: 'Beeftown',
  // Nhãn trước mã số thuế và số điện thoại ở chân trang. Tên công ty, địa chỉ và số không dịch — PHAP_NHAN.
  maSoThue: 'Mã số thuế',
  dienThoai: 'Điện thoại',
  // Dòng email ngay dưới số điện thoại pháp nhân ở chân trang (email: CHO_TRONG.EMAIL, lib/cho-trong.ts).
  email: 'Email',
  // Nhóm link tới tám trang chính sách và Quyền riêng tư ở chân trang (lib/chinh-sach.ts).
  chinhSach: 'Chính sách',
  boQuaToiNoiDung: 'Bỏ qua, tới nội dung chính',
  // SEO 24/11/2026. Nhãn đứng trên dòng pháp nhân ở chân trang: địa chỉ pháp nhân là trụ sở công ty, không phải nhà hàng
  // — để Google và khách không nhầm hai nơi (chữ pháp nhân bên dưới giữ nguyên, xem PHAP_NHAN).
  truSoCongTy: 'Trụ sở công ty',
  // Link chân trang và trang Đến Beeftown tới trang viết đánh giá của Google Business Profile (LINK_DANH_GIA_GOOGLE, lib/trang-cong-khai.ts).
  danhGiaGoogle: 'Viết đánh giá trên Google',
  // og:image:alt khi chưa có ảnh chụp thật: ảnh dự phòng là logo trắng trên nền đỏ (Trang.astro) — mô tả đúng ảnh, đúng thứ tiếng của trang.
  altAnhChiaSe: 'Logo Beeftown — nhà hàng bò nướng tại bàn',
};

/**
 * Bản tiếng Việt là khuôn: bản khác thiếu một khóa, hay thừa một khóa gõ sai
 * tên, là lỗi biên dịch — không phải một chỗ trống trên trang tiếng Hàn mà
 * không ai đọc được để báo.
 */
type Bo = Record<keyof typeof VI, string>;

const EN: Bo = {
  tieuDeTrangChu: 'Beeftown | Korean BBQ Grilled Beef, Former District 1, HCMC',
  dongHieu: 'Beef restaurant with tabletop grilling',
  diaChiNgan: '63 Hồ Tùng Mậu, former District 1, Ho Chi Minh City',
  moTaNgan: 'Pick beef trays at the counter and grill them Korean BBQ style at your table. Beeftown is on Floor 3, 63 Hồ Tùng Mậu, former District 1, Ho Chi Minh City.',
  cauChinh: 'No need to be a beef expert. Pick what you like, see the price first.',
  gioiThieu: 'Pick a tray of precut beef at the counter, check the price on its label, ask our staff for a suggestion, then grill it together at your table.',
  gioiThieuNhaHang:
    'Beeftown is a beef restaurant with tabletop grilling on Floor 3, 63 Hồ Tùng Mậu, former District 1, Ho Chi Minh City. ' +
    'Choose trays of pre-cut beef at the counter, check each tray\u2019s price label, then grill together Korean BBQ style ' +
    'at your table. If you need help, counter staff can suggest cuts to suit your taste.',
  hoiBanNhanh: 'Quick table booking',
  ngayDen: 'Date',
  soNguoi: 'Guests',
  phuThucDon: 'Beef, dishes and drinks',
  phuMuaThitNamGoi: '5 beef packs, 150 g each',
  phuMuaThitChung: 'Beef packs for a meal at home',
  phuDatBan: 'Send the date, time and number of guests',
  goi: 'Call',

  moCuaTu: 'Open since',
  donBanTu: 'Opening',

  theoDoi: 'Follow Beeftown',
  theoDoiPhu: 'Updates from the kitchen, the counter, and our opening hours',
  nhanTin: 'Message Beeftown',
  guiEmail: 'Email Beeftown',
  chiDuong: 'Directions',
  goiNhaHang: 'Call the restaurant',
  xemMenu: 'View the menu',
  nhomSalad: 'Tartare & salad',
  nhomCom: 'Rice',
  nhomMi: 'Pasta',
  nhomMien: 'Noodles',
  nhomCanh: 'Korean stews',
  nhomMonThem: 'Sides & dessert',
  nhomNuocEp: 'Ades',
  nhomNuocNgot: 'Soft drinks',
  nhomNuocSuoi: 'Water',
  nhomSignature: 'Signature drinks',
  nhomBia: 'Beer',
  luatRuou: 'Beeftown does not serve alcohol to anyone under 18.',
  khamPhaThucDon: 'Explore the menu',
  datBan: 'Book a table',

  dieuHuongChinh: 'Main navigation',
  traiNghiem: 'Experience',
  thucDon: 'Menu',
  muaThitVe: 'Take home',
  denBeeftown: 'Visit',
  trangChu: 'Home',
  muaVe: 'Take home',
  denQuan: 'Visit',
  veTrangChu: 'Beeftown — home',
  thongTin: 'Information',
  phanThitBo: 'Beef cuts',
  xoaDuLieu: 'Data deletion',

  tang3: 'Floor 3',
  loiLen: 'Use our own entrance, right next to GS25, and take the lift to Floor 3.',
  xemDuongLen: 'How to get to Floor 3',
  saoChepDiaChi: 'Copy address',
  daSaoChep: 'Address copied',

  anhMinhHoa: 'Illustrative image',

  tuyenDung: 'Careers',
  tuyenDungTieuDe: 'Beeftown is hiring',
  tuyenDungDan:
    'Beeftown is hiring across three departments: Butcher, Kitchen and Hall. ' +
    'Hall Crew roles are part-time and open to people without experience; Butcher and Kitchen roles need hands-on experience.',
  tuyenDungCachNop:
    'Send us your name, the role you want, and your phone number. ' +
    'We will call you back to arrange a meeting.',
  tuyenDungXem: 'See open roles',
  tuyenDungChuaMo:
    'Online applications are not open yet. The fastest way is to message ' +
    'Beeftown directly on Facebook.',

  datBanChuaMo: 'Online table requests are not open yet',
  datBanChuaMoGiaiThich:
    'To book a table, message Beeftown on Facebook — we will check and get back to you.',
  moTaHoiBan:
    'Pick a date, time and party size; send a request. ' +
    'Beeftown is at Floor 3, 63 Hồ Tùng Mậu, former District 1, Ho Chi Minh City. We will call you back to confirm.',
  moTaHoiBanChuaMo:
    'Beeftown is not taking table requests online yet. To book a table, message Beeftown on Facebook. ' +
    'Floor 3, 63 Hồ Tùng Mậu, former District 1, Ho Chi Minh City.',

  moTaMuaThitVnpay:
    'Order beef packs from Beeftown, delivered to you. Pack prices include delivery. ' +
    'Pay in advance with VNPay, then we call to arrange a delivery time.',
  moTaMuaThit:
    'Order packs of beef from the Beeftown counter for delivery. ' +
    'We call back to confirm your order total, delivery fee and delivery time.',
  moTaMuaThitChuaMo: 'Take-home orders on the Beeftown website are not open yet.',

  khongCoTieuDeTrang: 'Page not found — Beeftown',
  khongCoTieuDe: 'This page does not exist',
  khongCoGiaiThich:
    'The link you opened does not lead to any Beeftown page. The address may be mistyped, or the link may be out of date.',
  khongCoVeTrangChu: 'Go to the home page',
  khongCoTrangChuKhac: 'Home page in another language',

  quyenRiengTu: 'Privacy',
  chonNgonNgu: 'Language',
  banQuyen: 'Beeftown',
  maSoThue: 'Tax code',
  dienThoai: 'Phone',
  email: 'Email',
  chinhSach: 'Policies',
  boQuaToiNoiDung: 'Skip to main content',
  truSoCongTy: 'Company office',
  danhGiaGoogle: 'Review us on Google',
  altAnhChiaSe: 'Beeftown logo — beef restaurant with tabletop grilling',
};

// Tiếng Hàn: văn lịch sự 해요체 từ đầu đến cuối. Tên đường Hồ Tùng Mậu để nguyên
// chữ Việt vì đó là chữ khách sẽ thấy trên biển đường và trên bản đồ.
const KO: Bo = {
  tieuDeTrangChu: 'Beeftown | 호치민 구 1군 한국식 고기구이 소고기 전문점',
  dongHieu: '테이블에서 굽는 소고기 전문점',
  diaChiNgan: '호치민시 구 1군 Hồ Tùng Mậu 63',
  moTaNgan: '호치민시 구 1군 Hồ Tùng Mậu 63, 3층에 있는 소고기 전문점이에요. 정육 코너에서 고기를 고르고 테이블에서 한국식으로 함께 구워 먹어요.',
  // \u00a0: "함께 온 사람들과" (định ngữ + danh từ) không bị tách hai dòng.
  cauChinh: '소고기를 잘 몰라도 괜찮아요. 취향대로 고르고, 가격은 먼저\u00a0확인하세요.',
  gioiThieu: '정육 코너에서 미리 썰어 둔 소고기 트레이를 고르고, 라벨에서 가격을 확인하고, 직원 추천을 받아 테이블에서 다 함께 구워요.',
  gioiThieuNhaHang:
    'Beeftown은 호치민시 구 1군 Hồ Tùng Mậu 63, 3층에 있는 테이블에서 굽는 소고기 전문점이에요. ' +
    '정육 코너에서 미리 썰어 트레이에 담아 놓은 소고기를 고르고, 각 트레이 라벨에 적힌 가격을 확인한 뒤 ' +
    '테이블 위 가스 그릴에서 한국식으로 다 함께 구워 드세요. 도움이 필요하면 정육 코너 직원이 취향에 맞는 부위를 추천해 드려요.',
  hoiBanNhanh: '빠른 테이블 예약',
  ngayDen: '방문 날짜',
  soNguoi: '인원',
  phuThucDon: '소고기, 식사, 음료',
  phuMuaThitNamGoi: '소고기 5팩, 팩당 150g',
  phuMuaThitChung: '집에서 즐기는 소고기 팩',
  phuDatBan: '날짜, 시간, 인원을 보내 주세요',
  goi: '전화',

  moCuaTu: '오픈일',
  donBanTu: '오픈 예정일',

  theoDoi: 'Beeftown 팔로우하기',
  theoDoiPhu: '주방과 정육 코너, 영업 시간 소식',
  nhanTin: 'Beeftown에 메시지 보내기',
  guiEmail: 'Beeftown에 이메일 보내기',
  chiDuong: '길찾기',
  goiNhaHang: '매장에 전화하기',
  xemMenu: '메뉴 보기',
  nhomSalad: '타르타르·샐러드',
  nhomCom: '밥',
  nhomMi: '파스타',
  nhomMien: '잡채·면',
  nhomCanh: '찌개',
  nhomMonThem: '사이드·디저트',
  nhomNuocEp: '에이드',
  nhomNuocNgot: '탄산음료',
  nhomNuocSuoi: '생수',
  nhomSignature: '시그니처 드링크',
  nhomBia: '맥주',
  luatRuou: 'Beeftown은 만 18세 미만에게 주류를 제공하지 않아요.',
  khamPhaThucDon: '메뉴 둘러보기',
  datBan: '테이블 예약',

  dieuHuongChinh: '주요 메뉴',
  traiNghiem: '이용 방법',
  thucDon: '메뉴',
  muaThitVe: '포장 구매',
  denBeeftown: '오시는 길',
  trangChu: '홈',
  muaVe: '포장 구매',
  denQuan: '오시는 길',
  veTrangChu: 'Beeftown 홈으로',
  thongTin: '안내',
  phanThitBo: '소고기 부위',
  xoaDuLieu: '데이터 삭제',

  tang3: '3층',
  loiLen: 'GS25 바로 옆 전용 입구로 들어와 엘리베이터로 3층까지 올라오세요.',
  xemDuongLen: '3층 오시는 길 보기',
  saoChepDiaChi: '주소 복사',
  daSaoChep: '주소를 복사했어요',

  anhMinhHoa: '연출 이미지',

  tuyenDung: '채용',
  tuyenDungTieuDe: 'Beeftown에서 함께할 분을 찾고 있어요',
  tuyenDungDan:
    'Beeftown에서 정육, 주방, 홀 세 파트 직원을 모집하고 있어요. ' +
    '홀 직원은 파트타임이고 경력이 없어도 지원할 수 있어요. 정육과 주방은 실무 경력이 있는 분을 찾고 있어요.',
  tuyenDungCachNop:
    'Beeftown에 이름, 지원하려는 포지션, 전화번호를 보내 주세요. ' +
    '매장에서 다시 전화드려 만나 뵐 일정을 잡을게요.',
  tuyenDungXem: '채용 중인 포지션 보기',
  tuyenDungChuaMo:
    '온라인 지원 창구는 아직 열리지 않았어요. Facebook으로 ' +
    'Beeftown에 직접 메시지를 보내 주시는 게 가장 빨라요.',

  datBanChuaMo: 'Beeftown은 아직 온라인 테이블 예약을 받지 않아요',
  datBanChuaMoGiaiThich:
    '테이블 예약은 Facebook으로 Beeftown에 메시지를 보내 주세요. 확인한 뒤 연락드릴게요.',
  moTaHoiBan:
    '테이블 예약을 요청하시면 매장에서 확인한 뒤 전화드려요. ' +
    'Beeftown은 호치민시 구 1군 Hồ Tùng Mậu 63, 3층에 있는 소고기 전문점이에요.',
  moTaHoiBanChuaMo:
    '온라인 테이블 예약은 아직 받지 않아요. Facebook에서 Beeftown에 메시지를 보내 주세요. ' +
    '매장은 호치민시 구 1군 Hồ Tùng Mậu 63, 3층에 있어요.',

  moTaMuaThitVnpay:
    'Beeftown 매장의 소고기를 팩으로 배달해 드려요. 팩 가격에 배달비가 포함돼 있고, ' +
    'VNPay로 미리 결제하신 뒤 매장에서 전화로 배달 시간을 정해요.',
  moTaMuaThit:
    'Beeftown 매장의 소고기를 팩으로 배달해 드려요. 여기서 팩을 고르고 주문해 주시면 ' +
    '전화로 총액, 배달비, 배달 시간을 확인해 드려요.',
  moTaMuaThitChuaMo: 'Beeftown 웹사이트의 포장 구매는 아직 열리지 않았어요.',

  khongCoTieuDeTrang: '페이지를 찾을 수 없어요 — Beeftown',
  khongCoTieuDe: '찾으시는 페이지가 없어요',
  khongCoGiaiThich:
    '열어 보신 주소에는 Beeftown 페이지가 없어요. 주소가 잘못 입력되었거나 오래된 링크일 수 있어요.',
  khongCoVeTrangChu: '홈으로 가기',
  khongCoTrangChuKhac: '다른 언어로 된 홈',

  quyenRiengTu: '개인정보 처리방침',
  chonNgonNgu: '언어',
  banQuyen: 'Beeftown',
  // Dịch đúng nghĩa "mã số thuế", không dùng 사업자등록번호 — người Hàn đọc chữ đó
  // là số đăng ký kinh doanh của Hàn Quốc.
  maSoThue: '세금 코드',
  dienThoai: '전화',
  email: '이메일',
  chinhSach: '정책',
  boQuaToiNoiDung: '본문으로 바로가기',
  truSoCongTy: '회사 사무소',
  danhGiaGoogle: '구글 리뷰 남기기',
  altAnhChiaSe: 'Beeftown 로고 — 테이블에서 굽는 소고기 전문점',
};

const BO: Record<NgonNgu, Bo> = { vi: VI, en: EN, ko: KO };

export function chu(ngonNgu: NgonNgu): Bo {
  return BO[ngonNgu];
}

/**
 * MỘT CÂU Ở ĐỦ BA THỨ TIẾNG — cho câu chữ riêng của từng component
 *
 * Thay cho kiểu `ngonNgu === 'en' ? 'A' : 'B'`. Kiểu đó chỉ đúng khi có đúng
 * hai thứ tiếng: thêm thứ ba là mọi ngôn ngữ không phải 'en' rơi vào nhánh
 * tiếng Việt, và trang tiếng Hàn hiện chữ Việt mà không có gì báo lỗi. Ở đây
 * một câu thiếu một thứ tiếng thì không biên dịch được.
 */
export type BaThuTieng<T = string> = Readonly<Record<NgonNgu, T>>;

/** { khoa: { vi, en, ko } } → { khoa: bản của ngonNgu }. Giá trị có thể là hàm, cho câu có số. */
export function dich<B extends Record<string, BaThuTieng<unknown>>>(
  ngonNgu: NgonNgu, bang: B,
): { [K in keyof B]: B[K][NgonNgu] } {
  const ra = {} as { [K in keyof B]: B[K][NgonNgu] };
  for (const khoa in bang) ra[khoa] = bang[khoa][ngonNgu];
  return ra;
}

/**
 * BẢNG ĐƯỜNG DẪN — mỗi dòng là MỘT trang ở ba thứ tiếng [vi, en, ko]
 *
 * Phải liệt kê tay, không suy ra được. Đường dẫn tiếng Anh dùng TỪ TIẾNG ANH
 * — /en/jobs chứ không phải /en/tuyen-dung — vì người Anh gõ và đọc đường dẫn
 * đó, và vì Google xếp hạng theo từ khóa trong đường dẫn. Bản tiếng Hàn dùng
 * lại đúng những từ tiếng Anh đó dưới /ko: đường dẫn bằng chữ Hàn bị mã hóa
 * phần trăm mỗi lần chép ra khỏi thanh địa chỉ (/ko/%EC%B1%84%EC%9A%A9…), dài
 * và không đọc được khi dán vào tin nhắn.
 *
 * Bản đầu tiên của hàm đổi ngôn ngữ chỉ ghép '/en' vào trước đường dẫn tiếng
 * Việt. Hệ quả: nút "English" trên trang tuyển dụng trỏ tới /en/tuyen-dung, và
 * trang đó KHÔNG TỒN TẠI — mỗi lượt bấm là một trang 404. Trang chủ thì đúng,
 * nên lỗi không lộ ra ở chỗ dễ thấy nhất. Ghép '/ko' theo cùng cách thì sẽ
 * hỏng y hệt, ở /ko/tuyen-dung.
 *
 * Bảng này là nguồn sự thật cho mọi chiều đổi ngôn ngữ và cho cả sitemap, nên
 * thêm một trang mới là sửa đúng một chỗ.
 */
export const CAP_DUONG_DAN: ReadonlyArray<readonly [vi: string, en: string, ko: string]> = [
  ['/',               '/en',         '/ko'],
  ['/thuc-don',       '/en/menu',    '/ko/menu'],
  ['/mua-thit-ve',    '/en/buy-meat', '/ko/buy-meat'],
  ['/phan-thit-bo',   '/en/beef-cuts', '/ko/beef-cuts'],
  ['/den-beeftown',   '/en/visit',   '/ko/visit'],
  ['/tuyen-dung',     '/en/jobs',    '/ko/jobs'],
  ['/dat-ban',        '/en/book',    '/ko/book'],
  ['/quyen-rieng-tu', '/en/privacy', '/ko/privacy'],
  ['/xoa-du-lieu',    '/en/data-deletion', '/ko/data-deletion'],
  // Tám trang chính sách (lib/chinh-sach.ts, Khánh giao 16/11/2026 cho hồ sơ thông báo website thương mại điện tử).
  ['/dieu-khoan',         '/en/terms',       '/ko/terms'],
  ['/chinh-sach-gia',     '/en/pricing',     '/ko/pricing'],
  ['/thanh-toan',         '/en/payment',     '/ko/payment'],
  ['/giao-hang',          '/en/delivery',    '/ko/delivery'],
  ['/doi-tra-hoan-tien',  '/en/returns',     '/ko/returns'],
  ['/khieu-nai',          '/en/complaints',  '/ko/complaints'],
  ['/dieu-kien-ban-hang', '/en/conditions',  '/ko/conditions'],
  ['/ho-tro',             '/en/support',     '/ko/support'],
] as const;

/**
 * Đường dẫn của CÙNG trang này ở ngôn ngữ `sang`. Không tìm thấy thì về trang
 * chủ của ngôn ngữ `sang` — một trang chủ đúng thứ tiếng vẫn hơn một trang 404.
 *
 * Tìm ở mọi cột nên không cần biết trang đang mở là tiếng gì: mọi đường dẫn
 * trong bảng là duy nhất, vì bản tiếng Anh và tiếng Hàn luôn nằm dưới /en và
 * /ko. Nhờ vậy duongDanTuongUng('/tuyen-dung', 'ko') cũng là cách lấy trang
 * tuyển dụng tiếng Hàn, thay vì chép tay '/ko/jobs' vào component.
 */
export function duongDanTuongUng(duongDan: string, sang: NgonNgu): string {
  const sach = duongDan.length > 1 ? duongDan.replace(/\/$/, '') : duongDan;
  const cap = CAP_DUONG_DAN.find(c => c.includes(sach)) ?? CAP_DUONG_DAN[0];
  return cap[NGON_NGU.indexOf(sang)];
}

/**
 * Thứ tiếng của một đường dẫn, theo tiền tố: /en, /en/… → en; /ko, /ko/… → ko; còn lại → vi
 * (tiếng Việt không có tiền tố). Cho trang không ứng với dòng nào của CAP_DUONG_DAN — trang 404
 * (pages/404.astro) dựng cho MỌI đường dẫn lạ, chỉ biết thứ tiếng qua đường dẫn khách mở.
 * So trọn đoạn đầu: /english, /kor không phải tiền tố. Không phân biệt hoa thường — /EN/menu
 * gõ tay (hay bị bàn phím tự viết hoa) vẫn là người đọc tiếng Anh.
 */
export function ngonNguTuDuongDan(duongDan: string): NgonNgu {
  const m = /^\/(en|ko)(?:\/|$)/i.exec(duongDan);
  return m ? (m[1].toLowerCase() as NgonNgu) : 'vi';
}

// -----------------------------------------------------------------------------
// CÂU LỖI TỪ DATABASE, CHO TRANG TIẾNG ANH VÀ TIẾNG HÀN
// -----------------------------------------------------------------------------
// Hàm trong database raise exception bằng tiếng Việt, và câu đó được viết để
// hiện thẳng cho khách (0012, 0013). Trang tiếng Việt vẫn dùng nguyên văn.
// Hai trang kia thì không thể: "Số điện thoại không hợp lệ" giữa một trang
// tiếng Hàn là câu khách không đọc được — mà khách Hàn điền số +82 lại chính
// là người dễ gặp câu đó nhất, vì database chỉ nhận số Việt Nam.
//
// Nhận ra câu bằng phần ĐẦU câu, vì đuôi câu mang giá trị (giờ, ngày, số điện
// thoại). Câu không có trong bảng — hoặc database đổi chữ — thì rơi về câu
// chung của form: "chưa gửi được, CHƯA được ghi nhận". Câu đó vẫn đúng, vì
// exception nghĩa là cả giao dịch đã hủy, không dòng nào được ghi.
// -----------------------------------------------------------------------------
const CO_DAU = /[àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

const LOI_DATABASE: ReadonlyArray<readonly [RegExp, Readonly<Record<'en' | 'ko', string>>]> = [
  // tao_dat_ban() — 0013
  [/^Form đặt bàn đang tạm đóng/, {
    en: 'Online table requests are temporarily closed.',
    ko: '온라인 테이블 문의가 잠시 중단되었어요.',
  }],
  [/^Không thể đặt bàn cho ngày trong quá khứ/, {
    en: 'Requests cannot be made for a past date.',
    ko: '지난 날짜로는 문의할 수 없어요.',
  }],
  [/^Khung giờ \S+ hôm nay đã qua/, {
    en: 'That time has already passed today.',
    ko: '선택하신 시간대는 오늘 이미 지났어요.',
  }],
  [/^Khung giờ \S+ ngày \S+ đã hết bàn/, {
    en: 'No tables are available at that time.',
    ko: '선택하신 시간대에는 가능한 자리가 없어요.',
  }],
  // tao_dat_ban() — 0084, giới hạn tần suất
  [/^Mạng bạn đang dùng đã gửi quá nhiều yêu cầu đặt bàn/, {
    en: 'Too many table requests have been sent from your network. Please try again later or call the restaurant.',
    ko: '사용 중인 네트워크에서 테이블 문의가 너무 많이 들어왔어요. 잠시 후 다시 시도하시거나 매장에 전화해 주세요.',
  }],
  [/^Số điện thoại này đã có nhiều yêu cầu đặt bàn đang chờ/, {
    en: 'This phone number already has several table requests waiting for the restaurant to confirm. Please call the restaurant.',
    ko: '이 전화번호로 매장 확인을 기다리는 테이블 문의가 이미 여러 건 있어요. 매장에 전화해 주세요.',
  }],
  // tao_dat_ban(), xin_phieu_tai_cv(), nop_ho_so_ung_tuyen() — 0084, trần chung
  [/^Hệ thống đang nhận quá nhiều yêu cầu/, {
    en: 'The system is receiving too many requests right now. Please try again later or contact the restaurant directly.',
    ko: '지금 시스템에 요청이 너무 많이 들어오고 있어요. 잠시 후 다시 시도하시거나 매장에 직접 연락해 주세요.',
  }],
  // tim_hoac_tao_khach() — 0002, gọi từ tao_dat_ban(); và nop_ho_so_ung_tuyen() — 0026
  [/^Số điện thoại không hợp lệ/, {
    en: 'The phone number is not valid.',
    ko: '전화번호가 올바르지 않아요.',
  }],
  // nop_ho_so_ung_tuyen() — 0026
  [/^Cổng tuyển dụng đang tạm đóng/, {
    en: 'Online applications are temporarily closed.',
    ko: '온라인 지원이 잠시 중단되었어요.',
  }],
  [/^Bạn đã nộp quá nhiều hồ sơ/, {
    en: 'You have sent too many applications. Please contact the restaurant directly.',
    ko: '지원서를 너무 많이 보내셨어요. 매장에 직접 연락해 주세요.',
  }],
  [/^Không tìm thấy vị trí tuyển dụng/, {
    en: 'This role could not be found.',
    ko: '선택하신 포지션을 찾을 수 없어요.',
  }],
  [/^Vị trí này đã hết hạn nhận hồ sơ/, {
    en: 'This role is no longer accepting applications.',
    ko: '이 포지션은 지원이 마감되었어요.',
  }],
  // tao_dat_ban() — 0004; tao_don_mua_thit() — 0113
  [/^Không tìm thấy chi nhánh/, {
    en: 'The restaurant branch could not be found.',
    ko: '매장 정보를 찾을 수 없어요.',
  }],
  // tao_don_mua_thit() — 0113: đơn mua thịt về đặt trên website
  [/^Mua thịt về qua website đang tạm đóng/, {
    en: 'Take-home orders on the website are paused for now.',
    ko: '웹사이트 포장 주문이 잠시 중단되었어요.',
  }],
  [/^Thiếu mã chống gửi hai lần/, {
    en: 'Please reload the page and place your order again.',
    ko: '페이지를 새로 고친 뒤 다시 주문해 주세요.',
  }],
  [/^Chưa điền họ tên/, {
    en: 'Please enter your full name.',
    ko: '이름을 입력해 주세요.',
  }],
  [/^Họ tên dài quá 120 ký tự/, {
    en: 'Your name can be up to 120 characters.',
    ko: '이름은 120자까지 입력할 수 있어요.',
  }],
  [/^Địa chỉ giao hàng quá ngắn/, {
    en: 'The delivery address is too short. Please include the house number, street and area.',
    ko: '배달 주소가 너무 짧아요. 번지, 거리 이름, 지역까지 적어 주세요.',
  }],
  [/^Địa chỉ giao hàng dài quá 300 ký tự/, {
    en: 'The delivery address can be up to 300 characters.',
    ko: '배달 주소는 300자까지 입력할 수 있어요.',
  }],
  [/^Ghi chú dài quá 500 ký tự/, {
    en: 'The note can be up to 500 characters.',
    ko: '메모는 500자까지 입력할 수 있어요.',
  }],
  // 0121 — giới hạn độ dài của tao_dat_ban và nop_ho_so_ung_tuyen (họ tên, ghi chú dùng hai câu của 0113 ở trên)
  [/^Dịp dài quá 100 ký tự/, {
    en: 'The occasion can be up to 100 characters.',
    ko: '방문 목적은 100자까지 입력할 수 있어요.',
  }],
  [/^Email dài quá 200 ký tự/, {
    en: 'The email address can be up to 200 characters.',
    ko: '이메일 주소는 200자까지 입력할 수 있어요.',
  }],
  [/^Phần giới thiệu dài quá 4000 ký tự/, {
    en: 'The few words about yourself can be up to 4,000 characters.',
    ko: '자기소개는 4,000자까지 입력할 수 있어요.',
  }],
  [/^Phần kinh nghiệm dài quá 4000 ký tự/, {
    en: 'The previous experience section can be up to 4,000 characters.',
    ko: '경력 사항은 4,000자까지 입력할 수 있어요.',
  }],
  [/^Đơn chưa có gói nào/, {
    en: 'Your order has no packs yet.',
    ko: '주문에 아직 팩이 없어요.',
  }],
  [/^Số gói mỗi loại phải từ 0 đến 10/, {
    en: 'You can choose 0 to 10 of each pack.',
    ko: '팩마다 0개에서 10개까지 고를 수 있어요.',
  }],
  [/^Có gói trong đơn vừa tạm hết/, {
    en: 'A pack in your order has just sold out. Please reload the page and choose again.',
    ko: '주문하신 팩 중 방금 품절된 팩이 있어요. 페이지를 새로 고친 뒤 다시 골라 주세요.',
  }],
  [/^Có gói trong đơn không còn bán/, {
    en: 'A pack in your order is no longer for sale. Please reload the page and choose again.',
    ko: '주문하신 팩 중 더 이상 판매하지 않는 팩이 있어요. 페이지를 새로 고친 뒤 다시 골라 주세요.',
  }],
  [/^Giá vừa đổi/, {
    en: 'Prices have just changed. Please reload the page to see the new prices.',
    ko: '가격이 방금 바뀌었어요. 페이지를 새로 고쳐 새 가격을 확인해 주세요.',
  }],
  [/^Số điện thoại này đã có nhiều đơn đang chờ/, {
    en: 'This phone number already has several orders waiting for our call. Please call us.',
    ko: '이 전화번호로 확인 전화를 기다리는 주문이 이미 여러 건 있어요. 매장에 전화해 주세요.',
  }],
  [/^Mạng bạn đang dùng đã gửi quá nhiều đơn/, {
    en: 'Too many orders have been sent from your network. Please try again later or call us.',
    ko: '사용 중인 네트워크에서 주문이 너무 많이 들어왔어요. 잠시 후 다시 시도하시거나 매장에 전화해 주세요.',
  }],
  [/^Hệ thống đang nhận quá nhiều đơn/, {
    en: 'We are receiving too many orders right now. Please try again later or call us.',
    ko: '지금 주문이 너무 많이 들어오고 있어요. 잠시 후 다시 시도하시거나 매장에 전화해 주세요.',
  }],
  // mua_thit_mo_vnpay() — 0115: mở trang trả tiền VNPay cho đơn vừa đặt
  [/^Thiếu mã đơn — tải lại trang/, {
    en: 'Please reload the page and place your order again.',
    ko: '페이지를 새로 고친 뒤 다시 주문해 주세요.',
  }],
  [/^Không thấy đơn để trả tiền/, {
    en: 'We could not find the order to pay for. Please call us.',
    ko: '결제할 주문을 찾지 못했어요. 매장에 전화해 주세요.',
  }],
  [/^Đơn này đã hủy, không trả tiền được nữa/, {
    en: 'This order has been cancelled, so it can no longer be paid.',
    ko: '취소된 주문이라 더 이상 결제할 수 없어요.',
  }],
  [/^Đơn này đã giao xong/, {
    en: 'This order has already been delivered, so there is no need to pay on the website.',
    ko: '이미 배달이 끝난 주문이라 웹사이트에서 결제하지 않으셔도 돼요.',
  }],
  [/^Đơn này đã mở trang trả tiền quá nhiều lần/, {
    en: 'The payment page has been opened too many times for this order. Please call us.',
    ko: '이 주문의 결제 페이지를 너무 여러 번 여셨어요. 매장에 전화해 주세요.',
  }],
  // tao_don_mua_thit() — 0125: khách cần xuất hóa đơn đỏ ('Email dài quá 200 ký tự' dùng câu của 0121 ở trên)
  [/^Thông tin xuất hóa đơn không đúng dạng/, {
    en: 'The VAT invoice details could not be read. Please reload the page and order again.',
    ko: '세금계산서 정보를 읽지 못했어요. 페이지를 새로 고친 뒤 다시 주문해 주세요.',
  }],
  [/^Chưa điền tên đơn vị xuất hóa đơn/, {
    en: 'Please enter the company name for the VAT invoice.',
    ko: '세금계산서에 들어갈 회사 이름을 입력해 주세요.',
  }],
  [/^Tên đơn vị dài quá 200 ký tự/, {
    en: 'The company name can be up to 200 characters.',
    ko: '회사 이름은 200자까지 입력할 수 있어요.',
  }],
  [/^Mã số thuế phải gồm 10 số/, {
    en: 'The tax code must be 10 digits, or 10 digits - 3 digits for a branch.',
    ko: '세금 코드는 숫자 10자리, 지점은 10자리-3자리여야 해요.',
  }],
  [/^Địa chỉ đơn vị dài quá 300 ký tự/, {
    en: 'The company address can be up to 300 characters.',
    ko: '회사 주소는 300자까지 입력할 수 있어요.',
  }],
  [/^Chưa điền email nhận hóa đơn/, {
    en: 'Please enter the email address for the VAT invoice.',
    ko: '세금계산서를 받을 이메일 주소를 입력해 주세요.',
  }],
  [/^Email nhận hóa đơn không đúng dạng/, {
    en: 'The email address for the VAT invoice is not valid.',
    ko: '세금계산서를 받을 이메일 주소가 올바르지 않아요.',
  }],
];

/**
 * Câu khách đọc khi database từ chối. `cauChung` là câu dự phòng của form, ở
 * đúng ngôn ngữ của trang.
 */
export function cauLoiDatabase(thongDiep: string, ngonNgu: NgonNgu, cauChung: string): string {
  if (ngonNgu === 'vi') return CO_DAU.test(thongDiep) ? thongDiep : cauChung;
  return LOI_DATABASE.find(([mau]) => mau.test(thongDiep))?.[1][ngonNgu] ?? cauChung;
}

/**
 * Lỗi supabase-js trả về có đúng là DATABASE trả lời không.
 *
 * supabase-js KHÔNG ném khi lời gọi không tới nơi hay không về được: nó trả
 * error như mọi lỗi khác. Với postgrest-js 2.116 (PostgrestBuilder, nhánh
 * catch của fetch và processResponse):
 *   · fetch hỏng — mất mạng, đứt sau khi đã gửi, bị hủy, hết giờ — luôn là
 *     code '' và message 'TypeError: fetch failed' / 'AbortError: …';
 *   · cổng 502 / 504 / 520 trả trang HTML, hay thân 200 bị cắt — chỉ có
 *     message (chính trang HTML đó), không có code;
 *   · cổng API trả JSON của riêng nó (503 { message }) — cũng không có code.
 * Những lúc đó database CÓ THỂ đã ghi xong rồi câu trả lời mới mất: không
 * được nói "chưa ghi nhận". Lỗi thật của database / PostgREST luôn có mã —
 * SQLSTATE 5 ký tự có ít nhất một chữ số (P0001, 23505, 22P02, XX000) hoặc
 * PGRST + 3 số — và exception nghĩa là cả giao dịch đã hủy, nên lúc đó "chưa
 * ghi nhận" mới đúng. Mã nào khác ("EPIPE", "ERROR" của một proxy, PGRSTX00
 * — lỗi thư viện kết nối, không biết giao dịch đi tới đâu) đều là KHÔNG CHẮC:
 * nói "không chắc" khi thật ra chưa ghi chỉ làm khách nhắn hỏi thêm; nói
 * "chưa ghi" khi thật ra đã ghi thì nhà hàng nhận hai bản.
 */
export function laLoiDatabase(error: { code?: unknown } | null | undefined): boolean {
  return typeof error?.code === 'string' && /^(?:(?=[0-9A-Z]*\d)[0-9A-Z]{5}|PGRST\d{3})$/.test(error.code);
}
