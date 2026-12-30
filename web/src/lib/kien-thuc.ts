/**
 * BÀI KIẾN THỨC — /kien-thuc (danh sách) và /kien-thuc/<đường dẫn bài>
 * ====================================================================
 * Chuỗi bài kiến thức thịt bò viết cùng John (Khánh mở 15/12/2026, kế hoạch ở thư mục SEO trên OneDrive:
 * 07_Marketing_TaiLieu\00_SEO_Beeftown_2026-11-23\8_Keyword_UThit_BoMat_2026-12-15\01_ChuoiBai_KeHoach.md). Cụm đầu: bảy bài
 * về thịt nóng, thịt mát, thịt đông lạnh và ủ ướt. Mỗi bài có ảnh thật, hình số liệu (infographic) và danh sách nguồn.
 *
 * CHỈ TIẾNG VIỆT. Bản tiếng Anh và tiếng Hàn làm sau (chưa có trang /en, /ko nào của mục này): trang bài không khai hreflang
 * sang thứ tiếng khác, sitemap chỉ có đường dẫn tiếng Việt. Vì vậy mục này KHÔNG nằm trong CAP_DUONG_DAN của lib/chu.ts
 * (bảng đó là bảng ba thứ tiếng).
 *
 * BÀI ĐÃ CÓ: bài 1 "Thịt bò mát là gì?" (lib/bai-kien-thuc/thit-bo-mat-la-gi.ts), Khánh duyệt 15/12/2026; bài 2 "Ủ ướt thịt bò
 * là gì?" và bài 3 "Thịt bò nóng có ngon hơn thịt bò mát không?" (21/12/2026, giọng văn qua GPT-6-Astra); ngày đăng trong
 * file là ngày giữ chỗ, đổi thành ngày thật lúc Khánh cho merge. BAI_KIEN_THUC rỗng (hay mọi bài chưa tới ngày đăng) thì
 * /kien-thuc và mọi /kien-thuc/… trả trang 404, sitemap không có dòng nào của mục. Kiểm thử còn dùng một bài mẫu chỉ nằm
 * trong file kiểm thử (crm/test/test-cong-khai-kien-thuc.mjs), không bao giờ lên trang.
 *
 * LINK TỚI MỤC TỪ TRANG KHÁC (cùng điều kiện: chỉ trang tiếng Việt, chỉ bài đã tới ngày đăng, nên không bao giờ trỏ tới 404):
 *   - Chân trang (ChanTrang.astro), cột Thông tin: "Kiến thức thịt bò" (CHU_KIEN_THUC.tenMuc) ngay sau Các phần thịt bò,
 *     khi baiDaDang() có bài.
 *   - Trang Các phần thịt bò (TrangPhanBo.astro), cuối khối hỏi đáp: "Đọc thêm" (CHU_KIEN_THUC.docThem) với các bài của
 *     BAI_DOC_THEM_PHAN_BO (ở dưới) đã tới ngày đăng, chữ link là tiêu đề bài.
 *   Menu đầu trang và thanh điều hướng đáy KHÔNG có mục này (năm mục cố định).
 *
 * CHỮ CỦA BÀI: không ai viết tay. Luật 05/12/2026: cầu nối GPT viết chữ tiếng Việt cho khách, Claude biên tập và gắn mã nguồn
 * cho từng số, Khánh duyệt. Không gạch ngang (-, –, —) trong chữ khách đọc: khoảng số viết "đến" (luật H014). Dấu trừ của
 * nhiệt độ âm là "−" (U+2212), không phải gạch ngang.
 *
 * THÊM MỘT BÀI:
 *   1. File web/src/lib/bai-kien-thuc/<đường dẫn bài>.ts, export const BAI: BaiKienThuc (kiểu ở dưới), rồi thêm vào
 *      BAI_KIEN_THUC ở cuối file này.
 *   2. Ảnh và hình số liệu đi đúng đường ảnh của trang công khai (THIET-KE.md mục 7, web/CLAUDE.md "Tốc độ trang"): thêm id
 *      vào IdAnh và DANH_MUC_ANH (lib/anh.ts, cờ minhHoa: ảnh AI giống ảnh chụp phải true; hình màu nước không giống ảnh
 *      chụp thì không cần), thêm dòng vào web/cong-cu/anh/danh-sach.json với đủ cỡ CO_ANH_BAI (720, 800, 1080), chạy
 *      tao-co-anh.py, rồi thêm id vào các danh sách chép tay của crm/test/test-cong-khai-anh.mjs (ANH_DA_DAT, CO_GOC…).
 *      Ảnh đã có của trang khác (vd. ảnh khay phan-bo-… làm ảnh chính): không thêm ảnh mới, thêm các cỡ còn thiếu vào
 *      khung đó (danh sách cỡ là hợp của hai nơi; trình duyệt vẫn chọn theo sizes của từng trang).
 *      Ảnh mạng: chỉ ảnh công cộng, CC0 hoặc ảnh kho cho dùng thương mại không cần ghi tên; mỗi ảnh một dòng web/cong-cu/anh/NGUON-ANH-BAI.md
 *      của bài ngoài repo. Không ảnh CC BY, CC BY-SA, ảnh báo, ảnh đối thủ.
 *   3. Mỗi số lên bài: Claude mở nguồn gốc kiểm trước (kế hoạch mục 1), số mang mã nguồn [K5] trong chữ, nguồn có trong
 *      danh sách `nguon` của bài. kiemTraBai() bắt mã nguồn thiếu, nguồn không ai dẫn, gạch ngang, chữ cấm, ảnh chưa dựng.
 *   4. Chữ cấm (lib/chuoi-cam.js) áp cho bài như mọi trang công khai, với MỘT ngoại lệ (Khánh quyết 15/12/2026, "Cho nới
 *      luật nhé"): số ngày ủ ("ủ ướt 21 ngày", "ủ ít nhất 2 tuần") được lên bài khi cùng câu, hay cùng ô bảng, có mã nguồn
 *      của một nguồn trong danh sách `nguon` (timChuoiCamBai). Không mã nguồn thì vẫn bị chặn. Chỗ in thẳng (tiêu đề, thẻ mô
 *      tả, tên mục, câu hỏi, alt, tên bảng và tên cột) không mang được mã nguồn, nên số ngày ủ ở đó luôn bị chặn: đặt số vào
 *      sapo hay đoạn chữ, kèm mã. Số của chính quán (vd. thời gian ủ của thịt bò Việt Nam, chuyên gia thịt của quán trả lời
 *      bằng văn bản) là một nguồn của Beeftown: mã B1, B2…, noiPhatHanh 'Beeftown', không lienKet (kiểu NguonBai).
 *      Mọi mẫu khác (wagyu, A5, giá, "ngon nhất"…) không đổi, kể cả trong câu có mã nguồn.
 *
 * NGÀY ĐĂNG LÀ NGÀY LÊN TRANG. Bài có ngayDang sau hôm nay (giờ Việt Nam, lib/gio-vn.ts) chưa lên: 404, không vào sitemap,
 * không vào danh sách. Nhờ vậy gộp bài trước ngày đăng cũng được: trang dựng theo từng lượt xem (output 'server'), nên tới
 * 00:00 ngày đăng giờ Việt Nam bài tự lên, không cần deploy lại. Cron 00:05 (lib/indexnow-bai-moi.ts) báo IndexNow những
 * bài lên trong ngày. Repo công khai: bài gộp sớm đọc được trên GitHub trước ngày đăng.
 *
 * CHỈ BÀI ĐÃ DUYỆT MỚI LÊN (23/12/2026, Khánh muốn đăng mỗi ngày và để web tự đăng). Bài không có `duyet` (ngày Khánh duyệt
 * chữ và câu anh trả lời) không bao giờ lên, dù tới ngày đăng: gộp bản nháp vào main cũng không lộ ra trang. Ngày duyệt
 * không sau ngày đăng. Chỉ ghi `duyet` khi Khánh đã đọc trọn chữ của đúng bản đó và trả lời duyệt.
 *
 * LINK SANG BÀI CHƯA LÊN: [chữ](/kien-thuc/<bài>) trỏ tới bài chưa tới ngày đăng (hay chưa duyệt) in thành chữ thường, tới
 * ngày bài đó lên thì tự thành link (linkDaLen). Các bài trong cùng đợt dẫn chéo nhau được, không bao giờ trỏ tới 404.
 *
 * MÃ NGUỒN KHÔNG HIỆN CHO KHÁCH (23/12/2026, Khánh: "hạn chế đánh mấy cái như trích nguồn"). Chữ bài vẫn mang mã [K5] để
 * kiemTraBai và bộ quét bản build kiểm số và số ngày ủ; trang không in mã thành chữ, chỉ in thẻ rỗng có data-nguon (khách,
 * Google và trợ lý AI đọc HTML đều không thấy [K5]; bộ quét chu-hien-ra.mjs đổi thẻ lại thành mã). Khoảng trắng ngay trước
 * mã bỏ theo (tachDongHien). Danh sách nguồn cuối bài vẫn hiện, không kèm mã; bảng không còn dòng "Nguồn:".
 */
import { DANH_MUC_ANH, coAnh, duongDanAnh, type IdAnh } from './anh.ts';
import type { CoAnh } from './anh-tao-san';
import { CAP_DUONG_DAN, THUONG_HIEU } from './chu.ts';
import { timChuoiCam, timChuoiCamBai } from './chuoi-cam.js';
import { homNayVn, laNgayCoThat } from './gio-vn.ts';
import { BAI as BAI_THIT_BO_MAT } from './bai-kien-thuc/thit-bo-mat-la-gi.ts';
import { BAI as BAI_U_UOT } from './bai-kien-thuc/u-uot-thit-bo-la-gi.ts';
import { BAI as BAI_THIT_NONG } from './bai-kien-thuc/thit-bo-nong-hay-thit-bo-mat.ts';
import { BAI as BAI_PHAN_NAO_NGON } from './bai-kien-thuc/thit-bo-nuong-phan-nao-ngon.ts';
import { BAI as BAI_MUC_CHIN } from './bai-kien-thuc/bo-nuong-tai-co-an-toan-khong.ts';
import { BAI as BAI_UOP } from './bai-kien-thuc/cach-uop-thit-bo-nuong.ts';
import { BAI as BAI_RA_DONG } from './bai-kien-thuc/ra-dong-thit-bo.ts';
import { BAI as BAI_MAU_TIM } from './bai-kien-thuc/thit-bo-hut-chan-khong-mau-tim.ts';
import { BAI as BAI_NUONG_HAN } from './bai-kien-thuc/an-thit-nuong-han-quoc.ts';
import { BAI as BAI_DE_SUON } from './bai-kien-thuc/de-suon-bo.ts';
import { BAI as BAI_DIEM_THAN } from './bai-kien-thuc/diem-than-bo.ts';
import { BAI as BAI_NUONG_TAI_NHA } from './bai-kien-thuc/nuong-thit-bo-tai-nha.ts';
import { BAI as BAI_NHAP_KHAU } from './bai-kien-thuc/thit-bo-nhap-khau-mat-va-dong.ts';
import { BAI as BAI_LOI_VAI } from './bai-kien-thuc/loi-vai-bo.ts';
import { BAI as BAI_DAU_THAN } from './bai-kien-thuc/dau-than-ngoai-va-than-ngoai.ts';
import { BAI as BAI_TONG_HOP_Q1 } from './bai-kien-thuc/quan-nuong-quan-1.ts';
import { BAI as BAI_TONG_HOP_BO_MAT } from './bai-kien-thuc/quan-nuong-bo-mat-sai-gon.ts';
import { BAI as BAI_TEN_PHAN_THIT } from './bai-kien-thuc/ten-cac-phan-thit-bo.ts';
import { BAI as BAI_CHON_THIT } from './bai-kien-thuc/chon-thit-bo-tuoi.ts';
import { BAI as BAI_VAN_MO } from './bai-kien-thuc/van-mo-thit-bo.ts';
import { BAI as BAI_BO_AN_CO } from './bai-kien-thuc/bo-an-co-va-bo-an-ngu-coc.ts';
import { BAI as BAI_DRY_AGED } from './bai-kien-thuc/bo-dry-aged-la-gi.ts';

/** Đường dẫn của mục. Bài: `${DUONG_DAN_KIEN_THUC}/<duong>`. */
export const DUONG_DAN_KIEN_THUC = '/kien-thuc';

/**
 * Bề rộng (px) phải dựng cho mọi ảnh và hình số liệu của bài (avif + webp, tao-co-anh.py). Ảnh nằm trong cột chữ: sizes
 * "(min-width: 840px) 760px, calc(100vw - 40px)" (HinhKienThuc.astro). Trình duyệt lấy bản ĐẦU TIÊN có mật độ ≥ mật độ màn
 * hình, và bản đó không được lớn hơn cỡ cần quá 15 % (PageSpeed, PR #278: crm/test/test-cong-khai-anh.mjs nhóm 8b). Cỡ cần:
 * máy đo Lighthouse di động 412 px @1,75 cần 651 px, iPhone SE 670 → 720; Lighthouse máy tính 760 → 800; Android 360 px @3
 * 960, Pixel 977, iPhone 390 px @3 1050 → 1080; màn lớn hơn (iPhone Pro Max 1170, máy tính @2 1520) lấy bản lớn nhất, 1080.
 * Không có 1200: thư mục ảnh gần chạm trần 8 MB (web/THIET-KE.md, "Ngân sách ảnh").
 */
export const CO_ANH_BAI: readonly number[] = [720, 800, 1080];

// ---------------------------------------------------------------------------
// KIỂU DỮ LIỆU CỦA MỘT BÀI
// ---------------------------------------------------------------------------

/**
 * Một nguồn trong danh sách nguồn cuối bài. Mã nguồn giữ đúng mã của bản research (K5, V2, Q13…).
 * Thông tin của chính quán (chưa có tài liệu công khai, vd. chuyên gia thịt của quán trả lời bằng văn bản): mã B1, B2…,
 * noiPhatHanh 'Beeftown', năm của câu trả lời, không lienKet. Danh sách nguồn in tên tài liệu không link; JSON-LD khai
 * citation không url. Tên người trả lời chỉ vào tieuDe khi Khánh đã chốt chuyện đứng tên.
 */
export interface NguonBai {
  /** Mã nguồn, chữ hoa rồi số: 'K5'. Trong chữ của bài viết [K5]. */
  ma: string;
  /** Tên tài liệu như nơi phát hành ghi (giữ nguyên thứ tiếng gốc). */
  tieuDe: string;
  /** Thứ tiếng của tên tài liệu khi khác tiếng Việt ('en'…): <cite lang>. */
  ngonNguTieuDe?: string;
  /** Nơi phát hành: tạp chí, cơ quan, tổ chức. */
  noiPhatHanh: string;
  /** Năm phát hành. */
  nam: number;
  /** Link tới tài liệu (https). Tài liệu phải trả phí hay không có bản trên mạng thì bỏ trống. */
  lienKet?: string;
}

/**
 * Giấy phép của một ảnh. Chỉ những loại kế hoạch cho dùng (mục 4). Tên kho ảnh không bao giờ in ra trang: chữ cấm
 * (lib/chuoi-cam.js) chặn tên các kho ảnh trên trang công khai.
 */
export type GiayPhepAnh =
  | 'anh-quan'        // ảnh quán tự chụp
  | 'quan-dung'       // hình quán tự dựng: hình số liệu (chữ và số dựng bằng code, hình màu nước GPT vẽ không chữ)
  | 'cong-cong'       // tài sản công cộng (public domain), vd. ảnh của cơ quan Chính phủ Mỹ: kiểm từng ảnh
  | 'cc0'             // CC0 1.0
  | 'kho-anh-mien-phi'; // ảnh kho cho dùng thương mại không cần ghi tên; tên kho và link chỉ ghi trong web/cong-cu/anh/NGUON-ANH-BAI.md

/** Nguồn của một ảnh: nằm trong file bài, không in lên ảnh. */
export interface NguonAnh {
  /** Người chụp hoặc người làm hình (ảnh quán: "Beeftown"). */
  tacGia: string;
  giayPhep: GiayPhepAnh;
  /** Trang gốc có giấy phép của ảnh mạng. Ảnh quán, hình quán dựng: bỏ trống. */
  trangGoc?: string;
  /** Ngày chụp, ngày dựng hay ngày tải, YYYY-MM-DD. */
  ngay: string;
  /** Ghi chú nội bộ (làm mờ nhãn nhà cung cấp, cắt khung…). Không in ra trang. */
  ghiChu?: string;
  /** In dòng "Ảnh: <tacGia>" dưới hình. Mặc định không: ảnh quán, CC0, công cộng không đòi ghi tên. */
  ghiTenTrenTrang?: boolean;
}

/** Một bảng số: bảng so sánh trong bài, hoặc bảng chữ dưới hình số liệu để Google và AI đọc được số. */
export interface BangSo {
  /** Tên bảng (<caption>). */
  ten: string;
  /** Tên cột. */
  cot: readonly string[];
  /** Các hàng; ô đầu mỗi hàng là tên hàng. Mỗi hàng đủ số ô bằng số cột. */
  hang: readonly (readonly string[])[];
  /** Mã nguồn của các số trong bảng, vd. ['K5']. */
  nguon: readonly string[];
}

/** Một hình của bài: ảnh chụp, hoặc hình số liệu (infographic) kèm bảng số dạng chữ. */
export interface HinhBai {
  loai: 'anh' | 'so-lieu';
  /** Id ảnh trong lib/anh.ts (đã dựng đủ cỡ CO_ANH_BAI ở khung `khung`; ảnh dùng chung với trang khác có thêm cỡ của trang đó). */
  anh: IdAnh;
  /** Khung đã cắt, vd. '3x2', '4x5'. */
  khung: string;
  /** Mô tả cho trình đọc màn hình: tả thứ nhìn thấy. Hình số liệu: nói hình so cái gì; số nằm ở bảng. */
  alt: string;
  /** Chú thích dưới hình (có thể kèm mã nguồn [K5]). */
  chuThich?: string;
  nguonAnh: NguonAnh;
  /** Bắt buộc với hình số liệu: cùng các số trên hình, dạng bảng chữ (gập dưới hình). */
  bangSo?: BangSo;
}

/** Một khối nội dung của bài, theo thứ tự đọc. Chữ có thể chứa mã nguồn [K5] và link [chữ](/duong-dan). */
export type KhoiBai =
  | { loai: 'doan'; chu: string }
  | { loai: 'muc'; id: string; chu: string }
  | { loai: 'muc-nho'; chu: string }
  | { loai: 'danh-sach'; muc: readonly string[]; danhSo?: boolean }
  | { loai: 'bang'; bang: BangSo }
  | { loai: 'hinh'; hinh: HinhBai }
  | { loai: 'hoi-dap'; cau: readonly { hoi: string; dap: string }[] };

/** Người viết có tên (Person). Chưa có: Khánh chưa chốt John có đứng tên bài không (kế hoạch mục 7). */
export interface NguoiViet {
  ten: string;
  /** Vai, vd. chuyên gia thịt của Beeftown (in sau tên). */
  vaiTro?: string;
  /** Trang giới thiệu người viết (https), nếu có. */
  url?: string;
}

/** Lần Khánh duyệt chữ của bài: ngày và câu anh trả lời (chép đúng chữ). */
export interface DuyetBai {
  /** Ngày Khánh duyệt, YYYY-MM-DD (giờ Việt Nam). */
  ngay: string;
  /** Câu Khánh trả lời khi duyệt, chép đúng chữ. */
  loi: string;
}

export interface BaiKienThuc {
  /** Đường dẫn bài dưới /kien-thuc/: chữ thường không dấu, số, gạch nối. Không đổi sau khi đăng. */
  duong: string;
  /** Tiêu đề bài (h1 và headline của Article). */
  tieuDe: string;
  /** Tiêu đề thẻ <title> nếu khác; mặc định `${tieuDe} | Beeftown`. */
  tieuDeTrang?: string;
  /** Thẻ mô tả (meta description, og:description). */
  moTa: string;
  /** Hai đến ba câu trả lời ngay dưới tiêu đề: câu Google và AI trích nguyên văn, đúng tuyệt đối, không quảng cáo. */
  sapo: string;
  /** Ngày đăng, YYYY-MM-DD (giờ Việt Nam). */
  ngayDang: string;
  /** Ngày sửa nội dung gần nhất, YYYY-MM-DD, không trước ngày đăng. */
  ngaySua: string;
  /** Khánh đã duyệt chữ bản này. Thiếu thì bài không bao giờ lên trang (baiDaDang). */
  duyet?: DuyetBai;
  /** Người viết có tên. Bỏ trống thì tác giả là Beeftown. */
  nguoiViet?: NguoiViet;
  /** Hình đầu bài (og:image và image của Article). Bỏ trống thì lấy hình đầu tiên trong nội dung. */
  anhChinh?: HinhBai;
  noiDung: readonly KhoiBai[];
  nguon: readonly NguonBai[];
}

// ---------------------------------------------------------------------------
// DANH SÁCH BÀI
// ---------------------------------------------------------------------------

/** Mọi bài của mục, mỗi bài một file trong lib/bai-kien-thuc/ (thứ tự ở đây không quan trọng: baiDaDang tự xếp). */
export const BAI_KIEN_THUC: readonly BaiKienThuc[] = [
  BAI_THIT_BO_MAT, BAI_U_UOT, BAI_THIT_NONG,
  // Đợt 2 (26/12 đến 30/12/2026): Khánh duyệt chữ 23/12, mỗi bài tự lên lúc 0 giờ ngày đăng.
  BAI_UOP, BAI_PHAN_NAO_NGON, BAI_MUC_CHIN, BAI_RA_DONG, BAI_MAU_TIM,
  // Đợt 3 (Khánh 25/12/2026: mỗi ngày hai bài): mỗi ngày từ 26/12 đến 30/12 thêm một bài, ngày 31/12 hai bài. Bài nạc vai bò
  // chưa vào: chờ quầy xác nhận khay nạc vai cắt từ miếng nào.
  BAI_NUONG_HAN, BAI_DE_SUON, BAI_DIEM_THAN, BAI_NUONG_TAI_NHA, BAI_NHAP_KHAU, BAI_LOI_VAI, BAI_DAU_THAN,
  // Hai bài tổng hợp quán nướng (Khánh 25/12/2026: "top các quán nướng quanh quận 1", "quán nướng bò tươi chill"), lên 01/01/2027.
  BAI_TONG_HOP_Q1, BAI_TONG_HOP_BO_MAT,
  // Đợt 4 (Khánh 27/12/2026: "Đẩy các bài viết GEO lên tiếp nhé"): 02/01/2027 tên các phần thịt bò và chọn thịt bò tươi,
  // 03/01/2027 vân mỡ và bò ăn cỏ, bò ăn ngũ cốc. Lên trang chỉ khi có `duyet` (Khánh duyệt chữ và ảnh).
  BAI_TEN_PHAN_THIT, BAI_CHON_THIT, BAI_VAN_MO, BAI_BO_AN_CO,
  // Đợt 5 (Khánh 30/12/2026: "2 bài mỗi tuần"): 04/01/2027 bò dry aged. Lên trang chỉ khi có `duyet`.
  BAI_DRY_AGED,
];

/** Bài đã tới ngày đăng (giờ Việt Nam), mới nhất trước; cùng ngày thì theo tiêu đề. */
export function baiDaDang(ds: readonly BaiKienThuc[] = BAI_KIEN_THUC, homNay: string = homNayVn()): BaiKienThuc[] {
  return ds.filter(b => b.duyet !== undefined && b.duyet.ngay <= homNay && b.ngayDang <= homNay)
    .sort((a, b) => (a.ngayDang === b.ngayDang ? a.tieuDe.localeCompare(b.tieuDe, 'vi') : a.ngayDang < b.ngayDang ? 1 : -1));
}

/** Bài đã đăng có đường dẫn này, hoặc null (trang trả 404). So đúng từng chữ: /kien-thuc/Thit-Bo khác /kien-thuc/thit-bo. */
export function timBai(duong: string | undefined, ds: readonly BaiKienThuc[] = BAI_KIEN_THUC, homNay: string = homNayVn()): BaiKienThuc | null {
  if (!duong) return null;
  return baiDaDang(ds, homNay).find(b => b.duong === duong) ?? null;
}

export function duongDanBai(bai: Pick<BaiKienThuc, 'duong'>): string {
  return `${DUONG_DAN_KIEN_THUC}/${bai.duong}`;
}

/**
 * Link trong chữ bài đã lên được chưa: link tới một bài (/kien-thuc/<bài>, có thể kèm #neo) chỉ lên khi bài đó đã lên
 * (baiDaDang); link khác (trang của web, https, #neo trong bài) luôn lên. DongKienThuc in link chưa lên thành chữ thường.
 */
export function linkDaLen(href: string, ds: readonly BaiKienThuc[] = BAI_KIEN_THUC, homNay: string = homNayVn()): boolean {
  const duong = href.split('#')[0];
  if (!duong.startsWith(`${DUONG_DAN_KIEN_THUC}/`)) return true;
  return timBai(duong.slice(DUONG_DAN_KIEN_THUC.length + 1), ds, homNay) !== null;
}

/**
 * Bài của dòng "Đọc thêm" cuối khối hỏi đáp trang Các phần thịt bò (chỉ bản tiếng Việt), theo đúng thứ tự này. Giữ ngắn,
 * nhiều nhất ba bài: trang đó có trần chiều cao ở 390px (web/kiem-tra/trinh-duyet.mjs nhóm 14), mỗi bài thêm một link cao
 * 48px trở lên. Đường dẫn phải là bài có trong BAI_KIEN_THUC (kiểm thử bắt chữ gõ sai).
 */
export const BAI_DOC_THEM_PHAN_BO: readonly string[] = ['thit-bo-mat-la-gi'];

/** Bài của BAI_DOC_THEM_PHAN_BO đã tới ngày đăng, theo thứ tự danh sách. Rỗng thì trang không in dòng "Đọc thêm". */
export function baiDocThemPhanBo(ds: readonly BaiKienThuc[] = BAI_KIEN_THUC, homNay: string = homNayVn()): BaiKienThuc[] {
  return BAI_DOC_THEM_PHAN_BO.flatMap(d => {
    const bai = timBai(d, ds, homNay);
    return bai ? [bai] : [];
  });
}

/**
 * Dòng <url> của mục cho sitemap.xml (pages/sitemap.xml.ts): mỗi bài đã tới ngày đăng, và /kien-thuc khi có ít nhất một
 * bài như vậy (cùng điều kiện với hai trang của mục: sitemap không trỏ vào trang 404). Không xhtml:link (chỉ tiếng Việt).
 * lastmod: ngày sửa của bài; trang danh sách lấy ngày sửa mới nhất.
 */
export function urlSitemapKienThuc(goc: string, ds: readonly BaiKienThuc[] = BAI_KIEN_THUC, homNay: string = homNayVn()): string[] {
  const cacBai = baiDaDang(ds, homNay);
  if (cacBai.length === 0) return [];
  return [
    { d: DUONG_DAN_KIEN_THUC, sua: cacBai.map(b => b.ngaySua).sort().at(-1)! },
    ...cacBai.map(b => ({ d: duongDanBai(b), sua: b.ngaySua })),
  ].map(({ d, sua }) => `  <url>\n    <loc>${goc}${d}</loc>\n    <lastmod>${sua}</lastmod>\n  </url>`);
}

/** Hình đại diện của bài: hình đầu bài, không có thì hình đầu tiên trong nội dung. */
export function hinhDaiDien(bai: BaiKienThuc): HinhBai | null {
  if (bai.anhChinh) return bai.anhChinh;
  for (const k of bai.noiDung) if (k.loai === 'hinh') return k.hinh;
  return null;
}

/** Mọi hình của bài: hình đầu bài rồi hình trong nội dung. */
export function cacHinh(bai: BaiKienThuc): HinhBai[] {
  return [...(bai.anhChinh ? [bai.anhChinh] : []), ...bai.noiDung.flatMap(k => (k.loai === 'hinh' ? [k.hinh] : []))];
}

/** Ngày YYYY-MM-DD in kiểu Việt: 15/12/2026. */
export function ngayKieuViet(iso: string): string {
  const [n, t, d] = iso.split('-');
  return `${d}/${t}/${n}`;
}

// ---------------------------------------------------------------------------
// CHỮ TRONG ĐOẠN: mã nguồn [K5] và link [chữ](/duong-dan)
// ---------------------------------------------------------------------------

/** Mã nguồn: một đến ba chữ hoa rồi một đến ba chữ số (K5, V2, Q13, M10). */
const MA_NGUON = /^[A-Z]{1,3}\d{1,3}$/;
const MAU_DONG = /\[([A-Z]{1,3}\d{1,3})\](?!\()|\[([^\][]+)\]\(([^()\s]+)\)/g;

export type ManhDong =
  | { loai: 'chu'; chu: string }
  | { loai: 'nguon'; ma: string }
  | { loai: 'link'; chu: string; href: string };

/** Tách một đoạn chữ thành chữ thường, mã nguồn và link. Ngoặc vuông khác giữ nguyên là chữ. */
export function tachDong(chu: string): ManhDong[] {
  const ra: ManhDong[] = [];
  let i = 0;
  for (const m of chu.matchAll(MAU_DONG)) {
    if (m.index! > i) ra.push({ loai: 'chu', chu: chu.slice(i, m.index) });
    ra.push(m[1] ? { loai: 'nguon', ma: m[1] } : { loai: 'link', chu: m[2], href: m[3] });
    i = m.index! + m[0].length;
  }
  if (i < chu.length) ra.push({ loai: 'chu', chu: chu.slice(i) });
  return ra;
}

/**
 * Như tachDong, cho trang in ra (DongKienThuc): mã nguồn in trong thẻ hidden nên khoảng trắng đứng ngay trước mã sẽ thành
 * khoảng trắng thừa trước dấu chấm ("âm 1,5°C ."). Bỏ khoảng trắng cuối của mảnh chữ đứng ngay trước mã; mảnh chỉ còn
 * khoảng trắng (giữa hai mã) thì bỏ hẳn. Chữ sau mã giữ nguyên (" và…" vẫn có khoảng trắng của nó).
 */
export function tachDongHien(chu: string): ManhDong[] {
  const ra = tachDong(chu);
  return ra
    .map((m, i) => (m.loai === 'chu' && ra[i + 1]?.loai === 'nguon' ? { loai: 'chu' as const, chu: m.chu.replace(/\s+$/u, '') } : m))
    .filter(m => !(m.loai === 'chu' && m.chu === ''));
}

/** Neo của một nguồn trong danh sách nguồn: #nguon-k5. */
export function neoNguon(ma: string): string {
  return `nguon-${ma.toLowerCase()}`;
}

/** Mọi đoạn chữ khách đọc của bài (không tính danh sách nguồn: đó là tên tài liệu của người khác). */
export function chuKhachDoc(bai: BaiKienThuc): string[] {
  const cuaHinh = (h: HinhBai) => [h.alt, h.chuThich ?? '', ...(h.bangSo ? chuCuaBang(h.bangSo) : []), ...(h.nguonAnh.ghiTenTrenTrang ? [h.nguonAnh.tacGia] : [])];
  const cuaKhoi = (k: KhoiBai): string[] => {
    switch (k.loai) {
      case 'doan': case 'muc': case 'muc-nho': return [k.chu];
      case 'danh-sach': return [...k.muc];
      case 'bang': return chuCuaBang(k.bang);
      case 'hinh': return cuaHinh(k.hinh);
      case 'hoi-dap': return k.cau.flatMap(c => [c.hoi, c.dap]);
    }
  };
  return [bai.tieuDe, bai.tieuDeTrang ?? '', bai.moTa, bai.sapo, ...(bai.nguoiViet ? [bai.nguoiViet.ten, bai.nguoiViet.vaiTro ?? ''] : []),
    ...(bai.anhChinh ? cuaHinh(bai.anhChinh) : []), ...bai.noiDung.flatMap(cuaKhoi)].filter(Boolean);
}
function chuCuaBang(b: BangSo): string[] {
  return [b.ten, ...b.cot, ...b.hang.flat()];
}

/** Mã nguồn được dẫn trong bài: trong chữ ([K5]) và trong danh sách nguồn của các bảng số. */
export function maNguonDuocDan(bai: BaiKienThuc): Set<string> {
  const ma = new Set<string>();
  for (const s of chuKhachDoc(bai)) for (const m of tachDong(s)) if (m.loai === 'nguon') ma.add(m.ma);
  const bang = [...bai.noiDung.flatMap(k => (k.loai === 'bang' ? [k.bang] : [])), ...cacHinh(bai).flatMap(h => (h.bangSo ? [h.bangSo] : []))];
  for (const b of bang) for (const m of b.nguon) ma.add(m);
  return ma;
}

// ---------------------------------------------------------------------------
// KIỂM MỘT BÀI — trả danh sách lỗi; rỗng là bài lên trang được
// ---------------------------------------------------------------------------

const GACH_NGANG = /[-–—]/u;
const DUONG_BAI = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NGAY_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const ID_MUC = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function ngayThat(s: string): boolean {
  const m = NGAY_ISO.exec(s);
  return !!m && laNgayCoThat(Number(m[1]), Number(m[2]), Number(m[3]));
}

/** Đường dẫn trong bài được trỏ tới: trang công khai tiếng Việt (CAP_DUONG_DAN), mục kiến thức, bài khác, hay neo trong bài. */
function linkHopLe(href: string, cacBai: readonly BaiKienThuc[]): boolean {
  if (/^https:\/\/[^\s]+$/.test(href)) return true;
  if (/^#[a-z0-9-]+$/.test(href)) return true;
  const [duong, neo] = href.split('#');
  if (neo !== undefined && !/^[a-z0-9-]+$/.test(neo)) return false;
  return CAP_DUONG_DAN.some(([vi]) => vi === duong) || duong === DUONG_DAN_KIEN_THUC || cacBai.some(b => duongDanBai(b) === duong);
}

/**
 * Mọi lỗi của một bài. Kiểm thử chạy hàm này trên MỌI bài của BAI_KIEN_THUC (phải rỗng) và trên bài mẫu hỏng (phải bắt
 * đúng lỗi). `cacBai` là danh sách để kiểm link sang bài khác và đường dẫn trùng. `traCoAnh` là bảng cỡ ảnh đã dựng
 * (anh-tao-san.ts); kiểm thử truyền bảng giả cho bài mẫu, vì bài mẫu không có file ảnh.
 */
export function kiemTraBai(
  bai: BaiKienThuc, cacBai: readonly BaiKienThuc[] = BAI_KIEN_THUC, traCoAnh: (id: IdAnh, khung: string) => CoAnh | null = coAnh,
): string[] {
  const loi: string[] = [];
  const them = (dk: boolean, cau: string) => { if (!dk) loi.push(cau); };

  them(DUONG_BAI.test(bai.duong), `đường dẫn "${bai.duong}": chỉ chữ thường không dấu, số, gạch nối`);
  them(cacBai.filter(b => b.duong === bai.duong).length <= 1, `đường dẫn "${bai.duong}" trùng với bài khác`);
  them(bai.tieuDe.trim().length > 0, 'thiếu tiêu đề');
  them(bai.sapo.trim().length > 0, 'thiếu đoạn trả lời ngay (sapo)');
  const doDaiMoTa = [...bai.moTa].length;
  them(doDaiMoTa >= 50 && doDaiMoTa <= 160, `thẻ mô tả dài ${doDaiMoTa} ký tự (cần 50 đến 160)`);
  them(ngayThat(bai.ngayDang), `ngày đăng "${bai.ngayDang}" không phải ngày có thật dạng YYYY-MM-DD`);
  them(ngayThat(bai.ngaySua), `ngày sửa "${bai.ngaySua}" không phải ngày có thật dạng YYYY-MM-DD`);
  them(bai.ngaySua >= bai.ngayDang, 'ngày sửa trước ngày đăng');
  if (bai.duyet) {
    them(ngayThat(bai.duyet.ngay), `ngày duyệt "${bai.duyet.ngay}" không phải ngày có thật dạng YYYY-MM-DD`);
    them(bai.duyet.ngay <= bai.ngayDang, 'ngày duyệt sau ngày đăng');
    them(bai.duyet.loi.trim().length > 0, 'thiếu câu Khánh trả lời khi duyệt');
  }
  if (bai.nguoiViet) {
    them(bai.nguoiViet.ten.trim().length > 0, 'người viết không có tên');
    them(!bai.nguoiViet.url || /^https:\/\//.test(bai.nguoiViet.url), 'link người viết phải là https');
  }

  // Chữ in thẳng (tiêu đề, thẻ mô tả, alt, tên mục, câu hỏi, tên bảng và cột, người viết, tên người chụp): trang không dựng
  // mã nguồn hay link ở những chỗ này, đặt vào sẽ hiện "[K5]" trơn.
  const cacBang = [...bai.noiDung.flatMap(k => (k.loai === 'bang' ? [k.bang] : [])), ...cacHinh(bai).flatMap(h => (h.bangSo ? [h.bangSo] : []))];
  const chuInThang = [
    bai.tieuDe, bai.tieuDeTrang ?? '', bai.moTa, ...(bai.nguoiViet ? [bai.nguoiViet.ten, bai.nguoiViet.vaiTro ?? ''] : []),
    ...cacHinh(bai).flatMap(h => [h.alt, h.nguonAnh.tacGia]),
    ...bai.noiDung.flatMap(k => (k.loai === 'muc' || k.loai === 'muc-nho' ? [k.chu] : k.loai === 'hoi-dap' ? k.cau.map(q => q.hoi) : [])),
    ...cacBang.flatMap(b => [b.ten, ...b.cot]),
  ].filter(Boolean);
  const inThang = new Set(chuInThang);

  // Chữ khách đọc: không gạch ngang, không chữ cấm, link trỏ đúng chỗ, mã nguồn có trong danh sách nguồn.
  const maCo = new Set(bai.nguon.map(n => n.ma));
  const idMuc = bai.noiDung.flatMap(k => (k.loai === 'muc' ? [k.id] : []));
  // Neo trong bài (#id): một mục (h2) hay một dòng của danh sách nguồn có thật trong chính bài này.
  const neoCo = new Set([...idMuc, ...bai.nguon.map(n => neoNguon(n.ma))]);
  for (const s of chuKhachDoc(bai)) {
    const manh = tachDong(s);
    const chuTron = manh.map(m => (m.loai === 'nguon' ? '' : m.chu)).join('');
    them(!GACH_NGANG.test(chuTron), `có gạch ngang trong chữ: "${s}"`);
    // Số ngày ủ: được ở khối chữ có dựng mã nguồn khi cùng câu có mã của bài (timChuoiCamBai, Khánh quyết 15/12/2026). Chỗ
    // in thẳng không mang được mã nên dùng luật chung (timChuoiCam), như mọi trang.
    const cam = inThang.has(s) ? timChuoiCam(chuTron)
      : timChuoiCamBai(manh.map(m => (m.loai === 'nguon' ? `[${m.ma}]` : m.chu)).join(''), maCo);
    for (const c of cam) loi.push(`chữ cấm "${c.tim_thay}" (${c.vi_sao}) trong: "${s}"`);
    for (const m of manh) {
      if (m.loai === 'nguon') them(maCo.has(m.ma), `mã nguồn [${m.ma}] không có trong danh sách nguồn`);
      if (m.loai === 'link') them(linkHopLe(m.href, cacBai), `link "${m.href}" không trỏ tới trang có thật`);
      if (m.loai === 'link' && m.href.startsWith('#')) them(neoCo.has(m.href.slice(1)), `link "${m.href}" không trỏ tới mục nào của bài`);
    }
  }

  // Danh sách nguồn: mã đúng dạng, không trùng, đủ trường, nguồn nào cũng được dẫn ít nhất một lần.
  const dan = maNguonDuocDan(bai);
  for (const n of bai.nguon) {
    them(MA_NGUON.test(n.ma), `mã nguồn "${n.ma}" sai dạng (chữ hoa rồi số, vd. K5)`);
    them(bai.nguon.filter(x => x.ma === n.ma).length === 1, `mã nguồn ${n.ma} trùng`);
    them(n.tieuDe.trim().length > 0 && n.noiPhatHanh.trim().length > 0, `nguồn ${n.ma} thiếu tên tài liệu hay nơi phát hành`);
    them(Number.isInteger(n.nam) && n.nam >= 1900 && n.nam <= Number(homNayVn().slice(0, 4)), `nguồn ${n.ma}: năm ${n.nam} không hợp lý`);
    them(!n.lienKet || /^https:\/\/[^\s]+$/.test(n.lienKet), `nguồn ${n.ma}: link phải là https`);
    them(dan.has(n.ma), `nguồn ${n.ma} có trong danh sách mà bài không dẫn chỗ nào`);
    // Tên tài liệu giữ nguyên chữ của người ta (gạch ngang được), nhưng vẫn lên trang: bộ quét chữ cấm của bản build
    // (web/kiem-tra/quet-chuoi-cam.mjs) quét cả trang, nên soát ở đây trước cho lỗi hiện sớm.
    for (const c of timChuoiCam(`${n.tieuDe} ${n.noiPhatHanh}`)) loi.push(`chữ cấm "${c.tim_thay}" (${c.vi_sao}) trong nguồn ${n.ma}`);
  }
  for (const m of dan) them(maCo.has(m), `bảng số dẫn mã ${m} không có trong danh sách nguồn`);

  // Mục (h2): id đúng dạng, không trùng, không giẫm id có sẵn của trang: link [chữ](#id) nhảy tới đó.
  for (const id of idMuc) {
    them(ID_MUC.test(id), `id mục "${id}": chữ thường không dấu, số, gạch nối`);
    // nguon-…: neo của danh sách nguồn; kt-…: id của khung trang bài (TrangBaiKienThuc.astro); noi-dung: <main> của layout.
    them(idMuc.filter(x => x === id).length === 1 && !/^(?:nguon-|kt-)/.test(id) && id !== 'noi-dung', `id mục "${id}" trùng hay giẫm id có sẵn của trang`);
  }

  // Bảng: hàng đủ ô.
  for (const b of cacBang) {
    them(b.cot.length >= 2 && b.hang.length >= 1, `bảng "${b.ten}": cần ít nhất hai cột và một hàng`);
    them(b.hang.every(h => h.length === b.cot.length), `bảng "${b.ten}": có hàng không đủ ${b.cot.length} ô`);
    them(b.nguon.length >= 1, `bảng "${b.ten}": chưa ghi mã nguồn của số`);
  }

  // Chữ in thẳng (danh sách ở trên): không mã nguồn, không link.
  for (const s of chuInThang) them(tachDong(s).every(m => m.loai === 'chu'), `"${s}" in thẳng: không đặt mã nguồn hay link ở đây`);

  // Hình: đã dựng đủ cỡ, có alt, hình số liệu có bảng số, nguồn ảnh đủ.
  for (const h of cacHinh(bai)) {
    const co = traCoAnh(h.anh, h.khung);
    them(!!co, `ảnh ${h.anh} khung ${h.khung} chưa dựng cỡ (anh-tao-san.ts)`);
    // Đủ mọi cỡ của bài; ảnh dùng chung với trang khác (vd. ảnh khay của trang Các phần thịt bò) có thêm cỡ của trang đó.
    if (co) them(CO_ANH_BAI.every(r => co.cac.includes(r)), `ảnh ${h.anh} ${h.khung}: cỡ ${co.cac.join('/')} (bài cần ${CO_ANH_BAI.join('/')})`);
    them(h.anh in DANH_MUC_ANH, `ảnh ${h.anh} chưa có trong DANH_MUC_ANH (lib/anh.ts)`);
    them(h.alt.trim().length > 0, `ảnh ${h.anh}: thiếu alt`);
    them(h.loai !== 'so-lieu' || !!h.bangSo, `hình số liệu ${h.anh}: thiếu bảng số dạng chữ`);
    them(h.nguonAnh.tacGia.trim().length > 0 && ngayThat(h.nguonAnh.ngay), `ảnh ${h.anh}: nguồn ảnh thiếu tác giả hay ngày`);
    them(!['cong-cong', 'cc0', 'kho-anh-mien-phi'].includes(h.nguonAnh.giayPhep) || /^https:\/\//.test(h.nguonAnh.trangGoc ?? ''),
      `ảnh ${h.anh}: ảnh mạng phải ghi trang gốc có giấy phép`);
  }
  return loi;
}

// ---------------------------------------------------------------------------
// DỮ LIỆU CÓ CẤU TRÚC (JSON-LD) VÀ ẢNH CHIA SẺ
// ---------------------------------------------------------------------------

/** Ảnh lớn nhất (webp, mọi trình đọc đều mở được) của một hình: cho og:image và image của Article. Null khi chưa dựng. */
export function anhLonNhat(h: HinhBai, goc: string): { url: string; rong: number; cao: number } | null {
  const co = coAnh(h.anh, h.khung);
  if (!co || !goc) return null;
  return { url: goc + duongDanAnh(h.anh, h.khung, co.rong, 'webp'), rong: co.rong, cao: co.cao };
}

/** Giấy phép có trang giấy phép công khai để khai trong ImageObject.license. Ảnh kho miễn phí: không khai (tên kho là chữ cấm). */
const TRANG_GIAY_PHEP: Partial<Record<GiayPhepAnh, string>> = {
  'cong-cong': 'https://creativecommons.org/publicdomain/mark/1.0/',
  cc0: 'https://creativecommons.org/publicdomain/zero/1.0/',
};

/** Tác giả của bài: người viết có tên nếu có, không thì Beeftown (Organization). */
function tacGiaJsonLd(bai: BaiKienThuc, goc: string): Record<string, unknown> {
  if (bai.nguoiViet) {
    return {
      '@type': 'Person', name: bai.nguoiViet.ten,
      ...(bai.nguoiViet.vaiTro ? { jobTitle: bai.nguoiViet.vaiTro } : {}),
      ...(bai.nguoiViet.url ? { url: bai.nguoiViet.url } : {}),
      worksFor: { '@type': 'Organization', name: THUONG_HIEU.ten, url: `${goc}/` },
    };
  }
  return { '@type': 'Organization', name: THUONG_HIEU.ten, url: `${goc}/` };
}

/**
 * Article của một bài. Chỉ khai thứ có thật: headline, mô tả, ngày đăng và ngày sửa của file bài, tác giả (Beeftown hay
 * người viết có tên), nhà phát hành Beeftown với logo, ảnh của bài đã dựng (kèm người chụp và giấy phép), các nguồn
 * (citation). Không wordCount, không đánh giá. Không biết tên miền (bản dựng không site) thì không khai (cần đường dẫn tuyệt đối).
 */
export function baiJsonLd(bai: BaiKienThuc, goc: string): Record<string, unknown> | null {
  if (!goc) return null;
  const url = goc + duongDanBai(bai);
  const anh = cacHinh(bai).flatMap(h => {
    const a = anhLonNhat(h, goc);
    if (!a) return [];
    const giayPhep = TRANG_GIAY_PHEP[h.nguonAnh.giayPhep];
    return [{
      '@type': 'ImageObject', url: a.url, width: a.rong, height: a.cao, caption: h.alt,
      creditText: h.nguonAnh.tacGia, ...(giayPhep ? { license: giayPhep } : {}),
    }];
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#bai`,
    mainEntityOfPage: url,
    url,
    headline: bai.tieuDe,
    description: bai.moTa,
    inLanguage: 'vi',
    datePublished: bai.ngayDang,
    dateModified: bai.ngaySua,
    author: tacGiaJsonLd(bai, goc),
    publisher: {
      '@type': 'Organization', name: THUONG_HIEU.ten, url: `${goc}/`,
      logo: { '@type': 'ImageObject', url: `${goc}/thuong-hieu/bieu-tuong-180.png`, width: 180, height: 180 },
    },
    ...(anh.length ? { image: anh } : {}),
    isPartOf: { '@id': `${goc}/#trang-web` },
    citation: bai.nguon.map(n => ({
      '@type': 'CreativeWork', name: n.tieuDe, ...(n.ngonNguTieuDe ? { inLanguage: n.ngonNguTieuDe } : {}),
      publisher: { '@type': 'Organization', name: n.noiPhatHanh }, datePublished: String(n.nam), ...(n.lienKet ? { url: n.lienKet } : {}),
    })),
  };
}

/** BreadcrumbList: Trang chủ → mục Kiến thức (→ bài). */
export function vetDuongJsonLd(goc: string, buoc: readonly { ten: string; duong: string }[]): Record<string, unknown> | null {
  if (!goc) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: buoc.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.ten, item: goc + b.duong })),
  };
}

// ---------------------------------------------------------------------------
// CHỮ CỐ ĐỊNH CỦA MỤC (chỉ tiếng Việt; chờ Khánh duyệt, liệt kê trong mô tả PR mở mục)
// ---------------------------------------------------------------------------
// Bản tiếng Anh, tiếng Hàn chuyển vào lib/chu.ts khi mục có trang /en, /ko. Tên trang chủ, Các phần thịt bò, Mua thịt về
// dùng lại chữ đã có của lib/chu.ts (t.trangChu, t.phanThitBo, t.muaThitVe).
export const CHU_KIEN_THUC = {
  /** Tên mục: h1 của trang danh sách, bậc hai của đường dẫn vụn. */
  tenMuc: 'Kiến thức thịt bò',
  /** Nhãn của mục trên hàng menu đầu trang (từ 1080px) — Khánh 15/12/2026 "Có, thêm vào menu" (mục "Kiến thức"). */
  tenMenu: 'Kiến thức',
  /** <title> của trang danh sách. */
  tieuDeTrangMuc: 'Kiến thức thịt bò | Beeftown',
  /** Thẻ mô tả của trang danh sách. */
  moTaTrangMuc: 'Bài viết của Beeftown về thịt bò: thịt mát, ủ thịt và cách giữ thịt ở nhà. Số liệu nào cũng ghi nguồn.',
  /** Tên vùng đường dẫn vụn (Trang chủ › Kiến thức thịt bò) cho trình đọc màn hình; mắt thường không thấy. */
  vetDuong: 'Bạn đang ở',
  /** Dòng ngày dưới tiêu đề bài. */
  dangNgay: 'Đăng ngày',
  capNhat: 'Cập nhật',
  /** Tiêu đề danh sách nguồn cuối bài; cũng là chữ đứng trước mã nguồn dưới bảng số. */
  nguon: 'Nguồn',
  /** Nút gập bảng số dưới hình số liệu. */
  xemBangSo: 'Xem số liệu dạng bảng',
  /** Chữ đứng trước tên người chụp (chỉ ảnh có ghiTenTrenTrang). */
  anh: 'Ảnh',
  /** Tiêu đề khối link cuối bài tới Các phần thịt bò và Mua thịt về; cũng là tiêu đề dòng link sang bài ở cuối khối hỏi
   * đáp của trang Các phần thịt bò (BAI_DOC_THEM_PHAN_BO). */
  docThem: 'Đọc thêm',
} as const;

/** Tiêu đề thẻ <title> của một bài. */
export function tieuDeTrangBai(bai: BaiKienThuc): string {
  return bai.tieuDeTrang ?? `${bai.tieuDe} | ${THUONG_HIEU.ten}`;
}
