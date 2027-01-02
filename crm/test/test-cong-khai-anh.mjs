/**
 * BEEFTOWN — ẢNH CỦA TRANG CÔNG KHAI, NHÃN "ẢNH MINH HỌA", THẺ ĐỌC NHÃN KHAY, BỐ CỤC TRANG CHỦ
 * ==========================================================================================
 *
 *     node test/test-cong-khai-anh.mjs
 *
 * Đợt redesign, PR 3 (trang chủ và thực đơn) đưa ảnh lên trang. Khánh quyết ngày 11/10/2026:
 *   1. Giữ các dải nền tối như đang chạy ("Quầy chọn bò" ở trang chủ, "Bò tại quầy" ở Thực đơn).
 *   2. Đưa ảnh AI lên trang, mỗi ảnh có nhãn "Ảnh minh họa".
 *   3. Dùng cả hai ảnh bữa ăn có món phụ và bàn tay người (mon-an-chia-se, bua-an-cung-ban).
 *      Bàn tay thì được, mặt người thì không.
 *   4. Giữ nguyên câu chính của trang chủ.
 * Vẫn như cũ: ảnh AI không dùng cho không gian, lối vào, thang máy — đó là KhungAnh. Riêng trang Đến Beeftown từ 07/12/2026
 * (bản mẫu A6) không còn KhungAnh: bước 1, 2 của "Ba bước tới bàn" là ảnh chụp thật của quán, bước 3 chỉ có chữ, không ảnh AI
 * nào trên trang. Ảnh chụp thật lối vào và thang máy vẫn cần.
 * Ngoại lệ tạm, Khánh quyết ngày 10/11/2026 (ba ngày trước khai trương): quầy và ảnh sản phẩm trang Mua thịt về được
 * dùng ảnh AI tạm ChatGPT tạo cùng ngày qua cầu nối Codex — bốn id ANH_TAM —, có nhãn "Ảnh minh họa", tới khi có ảnh
 * chụp thật. Lối vào, thang máy không bao giờ là ảnh AI (ảnh AI làm khách đi tìm dễ lạc).
 * Từ 07/12/2026 cả bốn là ảnh dự phòng (mục du_phong, không dựng cỡ): ảnh quầy quay-chon-bo không trang nào dùng; thẻ
 * Mua thịt về (hướng A, chủ quán: ảnh thật, không nhãn trên ảnh) dùng ảnh chụp thật của trang Các phần thịt bò theo bảng
 * ANH_GOI (web/src/lib/anh-goi.ts) hay khung trống.
 *
 * File này đọc MÃ NGUỒN (không cần trình duyệt). Số đo trên trang đã dựng nằm ở
 * web/kiem-tra/do-giao-dien.mjs (phép đo anh, nhanKhay, trangChu, thucDon). Bất biến:
 *
 *   1. Danh mục ảnh (web/src/lib/anh.ts): đúng bảy id; ảnh AI nào cũng mang cờ minhHoa; alt đủ vi,
 *      en, ko, tả đúng ảnh ChatGPT tạo ngày 11/10/2026 — không còn chữ của bộ ảnh cũ (vỉ gang, hương
 *      thảo, muối hạt, đĩa đá, bốn chén sốt), không chữ cấm, không nói đây là ảnh của quán, không kể
 *      tên món phụ, không chữ về than, lửa, khói.
 *   2. danh-sach.json: nguồn ghi đúng sự thật (ChatGPT qua Codex, 11/10/2026 — không còn job id của
 *      công cụ cũ); không khung nào đòi bề rộng lớn hơn vùng cắt của ảnh gốc (không phóng to).
 *   3. Ảnh đã dựng khớp với chỗ dùng: khung nào component gọi thì đã dựng, khung nào đã dựng thì có
 *      component gọi (không file ảnh chết trong repo); không PNG gốc nào lọt vào web/public/anh. Bài kiến thức
 *      (/kien-thuc, 15/12/2026): một chỗ gọi HinhKienThuc.astro, id và khung đọc từ các file bài (BAI_KIEN_THUC);
 *      chỉ ảnh không mang cờ minhHoa.
 *   4. Nhãn "Ảnh minh họa": component <Anh> tự gắn; chữ đủ ba thứ tiếng; cỡ chữ không dưới sàn 13px;
 *      đọc được trên MỌI vùng ảnh — kể cả vùng trắng tinh vẫn ≥ 4,5 : 1. Không component nào tự viết
 *      <img> trỏ vào /anh/.
 *   5. Bốn quyết định của Khánh: hai dải tối còn nguyên; câu chính đúng từng chữ ở ba thứ tiếng;
 *      trang chủ đủ bảy khối theo thứ tự (khối thứ tám là chân trang của layout); hai ảnh bữa ăn ở
 *      đúng khối; Đến Beeftown chỉ có ảnh chụp thật; thẻ Mua thịt về chỉ dùng ba ảnh chụp thật của bảng ANH_GOI,
 *      không ảnh minh họa nào; ảnh quầy tạm không nơi nào gọi.
 *   6. Thẻ "Cách đọc nhãn khay": năm trường theo thứ tự, chỉ tên trường — không giá trị mẫu, không
 *      mã vạch giả; không nghiêng, không bóng đổ, không mã màu viết thẳng (nền lấy từ bảng màu).
 *   7. Ảnh món của trang Thực đơn (từ 07/12/2026, Khánh: "Lấy các ảnh trong menu đi"): 24 ảnh mon-menu-…,
 *      21 ảnh trong menu in, 1 ảnh trong menu QR (rau cuốn), 2 ảnh quán chụp 24/10 (F04, F09 — ảnh thật,
 *      minhHoa false); mỗi ảnh một khung 1x1 (160, 320, 480, 800); ANH_CUA_MON ghép đúng 24 mã món; đồ uống
 *      không ảnh; ảnh cuốn menu bản sáng (mon-…, uong-…) và sot-cham đã bỏ khỏi repo. Trang Thực đơn
 *      không gắn nhãn lên từng ảnh món (nhanChung) mà ghi MỘT dòng chung "Ảnh món là ảnh minh họa." sau
 *      nhóm cuối có ảnh; alt của ảnh món là tên món của trang. Từ 14/12/2026 22 món đang bán dùng ảnh ChatGPT vẽ lại
 *      từ ảnh quán chụp, nền trắng, không nhãn (Khánh quyết; nguồn ghi đúng là ChatGPT vẽ lại); F19, F26 tạm gỡ.
 *   8. Ảnh màn đầu trang chủ (PageSpeed 15/12/2026): đọc ảnh, khung và sizes ở KhoiMoDau.astro, tính bản Chrome chọn
 *      trên tám màn hình (Lighthouse di động và máy tính, các điện thoại phổ biến) — không quá 1,15 lần cỡ cần.
 *   9. Ảnh gói của trang Mua thịt về (30/12/2026, Khánh duyệt bản thử rồi quyết "Đưa lên web luôn"): sáu ảnh goi-… (miếng thịt
 *      thật của quán trên nền đen, public/anh-goi), một ảnh màn đầu tải ngay và năm ảnh thẻ của bảng ANH_THE; ảnh khay có tem cân
 *      (ANH_GOI) nằm trong hộp chi tiết.
 *   8b. Ảnh của bài kiến thức (15/12/2026): mọi hình của mọi bài, sizes của HinhKienThuc.astro, cùng luật 1,15 lần.
 *
 * Từ 07/12/2026 (bản mẫu A Khánh duyệt), "Bò tại quầy" ở Thực đơn là thẻ trắng (.the) trên nền kem, không
 * còn dải tối. Trang chủ hướng A (Khánh chọn 07/12/2026): màn đầu là MỘT ảnh thật (dau-trang-cat-bo, ảnh T10 của bếp;
 * từ 14/12/2026 dau-trang-ban-nuong, bàn nướng đầy món của thư viện ảnh của quán, dau-trang-cat-bo thành ảnh dự phòng),
 * dải tối "Quầy chọn bò" và dải đỏ "Đi đông người" rời trang chủ; hero-vi-gas, bo-van-mo-can, bua-an-cung-ban thành
 * ảnh dự phòng. Từ 08/12/2026 khối Cả bữa của trang chủ là sáu ô món có ảnh và giá (ảnh món của ANH_CUA_MON, dòng
 * chung «Ảnh món là ảnh minh họa.» như trang Thực đơn): mon-an-chia-se thành ảnh dự phòng, trang chủ không còn ảnh
 * minh họa nào ngoài ảnh món.
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC, 'web');
const SRC = join(WEB, 'src');
const nap = f => import(pathToFileURL(join(SRC, 'lib', f)).href);
const { DANH_MUC_ANH } = await nap('anh.ts');
const { ANH_TAO_SAN } = await nap('anh-tao-san.ts');
const { ANH_GOI, ANH_THE } = await nap('anh-goi.ts');
const { BAI_KIEN_THUC, CO_ANH_BAI, cacHinh } = await nap('kien-thuc.ts');
const { chu, NGON_NGU } = await nap('chu.ts');
const { timChuoiCam } = await nap('chuoi-cam.js');

const { ok: ghi, nhom, ketThuc } = taoBoDem('BEEFTOWN — ẢNH, NHÃN "ẢNH MINH HỌA", THẺ ĐỌC NHÃN KHAY, BỐ CỤC TRANG CHỦ');
/** Như ok() của kho-chung.mjs, và trả về kết quả để dùng trong điều kiện (ok() gốc không trả gì). */
const ok = (ten, dieuKien, chiTiet = '') => { ghi(ten, !!dieuKien, chiTiet ?? ''); return !!dieuKien; };
const tuGoc = p => relative(GOC, p).split(sep).join('/');
const doc = (...p) => readFileSync(join(...p), 'utf8');
const boChuThichCss = css => css.replace(/\/\*[\s\S]*?\*\//g, '');
/** Khối <style> của một file .astro, đã bỏ chú thích. */
const kieuCua = nguon => boChuThichCss((nguon.match(/<style[^>]*>([\s\S]*?)<\/style>/g) ?? []).join('\n').replace(/<\/?style[^>]*>/g, ''));
/** Phần template của một file .astro: sau khối --- … ---, trước <script> và <style>; đã bỏ chú thích JSX và HTML. */
const mauCua = nguon => nguon.replace(/^---[\s\S]*?\n---/, '').replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
  .replace(/<script[^>]*>[\s\S]*?<\/script>/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<!--[\s\S]*?-->/g, '');

// Sáu ảnh ChatGPT tạo ngày 11/10/2026 còn trong danh mục và 24 ảnh món của trang Thực đơn — chép tay, KHÔNG đọc
// từ anh.ts: thêm, bớt hay đổi cờ của một ảnh mà không sửa ở đây thì phép thử đỏ. Thêm ảnh CHỤP THẬT (minhHoa:
// false) thì thêm vào ANH_THAT. (sot-cham bỏ ngày 07/12/2026; bo-cat-lat thành ảnh dự phòng.)
const ANH_CHATGPT = ['hero-vi-gas', 'bo-van-mo-can', 'bo-cat-lat', 'mon-an-chia-se', 'bua-an-cung-ban', 'bo-xeo-vi'];
// Ảnh món của trang Thực đơn (07/12/2026, Khánh: "Lấy các ảnh trong menu đi", "Có thể ưu tiên ảnh thật nếu có
// angle tốt"): mã món → id. Từ 12/12/2026 (Khánh: "Bạn bắt đầu replace các ảnh trong thư viện vào nhé"): 13 ảnh quán chụp
// 11/12/2026 lấy từ thư viện ảnh của quán (F04, F09 thay ảnh quán chụp 24/10/2026; F27 thêm sau lời "ChatGPT vẽ món thiếu"),
// 1 khung hình cắt từ video quán quay món (F29, Khánh 12/12/2026: "Có video thì cắt"), 9 ảnh ChatGPT vẽ theo ảnh món trong
// menu in / menu QR và kiểu ảnh quán chụp (Khánh 12/12/2026: "ChatGPT vẽ món thiếu"). Ảnh quán cân màu bằng code cùng ngày.
// Đồ uống không có ảnh.
const MON_ANH = {
  F03: 'mon-menu-tartare', F01: 'mon-menu-caesar', F24: 'mon-menu-salad-bo', F04: 'mon-menu-com-trung-ca',
  F19: 'mon-menu-com-tron-bo-song', F05: 'mon-menu-com-tron-han', F06: 'mon-menu-com-chien', F25: 'mon-menu-mi-y-bulgogi',
  F09: 'mon-menu-mi-y-bo-bam', F26: 'mon-menu-mi-y-tom', F10: 'mon-menu-mien-xao', F11: 'mon-menu-mi-lanh',
  F12: 'mon-menu-canh-kimchi', F27: 'mon-menu-canh-mala', F13: 'mon-menu-canh-tuong-dau', F28: 'mon-menu-khoai-tay',
  F30: 'mon-menu-kem', F29: 'mon-menu-banh-gao', S02: 'mon-menu-rau-cuon', S03: 'mon-menu-sot-pho-mai',
  S04: 'mon-menu-sot-tare', S05: 'mon-menu-sot-ssamjang', S06: 'mon-menu-dau-ot', S07: 'mon-menu-kimchi',
};
const ANH_MON = Object.values(MON_ANH);
// Từ 14/12/2026 (Khánh: "Duyệt, vẽ đủ 24"; "Không, đừng ghi ảnh minh họa", "Vì nó vẫn là ảnh tôi chụp mà, chỉ là chỉnh cho
// đồng bộ") 22 món đang bán dùng ảnh ChatGPT VẼ LẠI TỪ ẢNH QUÁN CHỤP của chính món đó: nền trắng, file gốc <id>.png 1200 × 1200
// không kênh trong suốt (không "tach_nen" trong danh-sach.json) → minhHoa: false (Khánh quyết), tachNen: true (món trên nền
// trắng, tấm chi tiết hiện trọn). Nguồn phải ghi thật: ChatGPT vẽ lại, ảnh mẫu nào, lời Khánh.
const ANH_MON_VE_LAI = ['mon-menu-tartare', 'mon-menu-caesar', 'mon-menu-salad-bo', 'mon-menu-com-trung-ca', 'mon-menu-com-tron-han',
  'mon-menu-com-chien', 'mon-menu-mi-y-bulgogi', 'mon-menu-mi-y-bo-bam', 'mon-menu-mien-xao', 'mon-menu-mi-lanh', 'mon-menu-canh-kimchi',
  'mon-menu-canh-tuong-dau', 'mon-menu-khoai-tay', 'mon-menu-canh-mala', 'mon-menu-kem', 'mon-menu-banh-gao', 'mon-menu-rau-cuon',
  'mon-menu-sot-pho-mai', 'mon-menu-sot-tare', 'mon-menu-sot-ssamjang', 'mon-menu-dau-ot', 'mon-menu-kimchi'];
// Ảnh mẫu của kimchi, bốn loại sốt và rau cuốn: ảnh bộ rau cuốn trong thư mục 02_Kimchi (Khánh 14/12/2026: "Hình như kimchi và 4
// loại sốt có ảnh đó bạn kiếm lại").
const ANH_MON_BO_SOT = ['mon-menu-rau-cuon', 'mon-menu-sot-pho-mai', 'mon-menu-sot-tare', 'mon-menu-sot-ssamjang', 'mon-menu-dau-ot',
  'mon-menu-kimchi'];
const ANH_MON_NEN_TRANG = ANH_MON_VE_LAI;   // tachNen: true trong anh.ts
const ANH_MON_TACH_NEN = [];   // ảnh có kênh trong suốt ("tach_nen"): không ảnh món nào từ 14/12/2026 (lần hai)
const ANH_MON_THAT = ANH_MON_VE_LAI;   // minhHoa: false
// F19, F26: tạm gỡ khỏi trang ngày 14/12/2026 (chưa có ảnh quán chụp), giữ ảnh ChatGPT vẽ 12/12/2026 theo menu in, có nhãn.
const ANH_MON_MINH_HOA = ANH_MON.filter(id => !ANH_MON_THAT.includes(id));
// Ảnh cũ đã bỏ ngày 07/12/2026: không id nào, không file nào trong web/public/anh còn mang các tiền tố này.
const TIEN_TO_DA_BO = /^(?:mon-(?!menu-|an-chia-se)|uong-|sot-cham)/;
// Bốn ảnh tạm ChatGPT tạo ngày 10/11/2026 (qua cầu nối Codex): quầy và ba ảnh sản phẩm trang Mua thịt về. Ba ảnh có thịt
// (quầy, thịt mát, thịt đông lạnh) sửa lại ngày 11/11/2026 thành skin-pack trên khay đen — file gốc mới thay file cũ cùng tên.
const ANH_TAM = ['quay-chon-bo', 'mua-thit-mat', 'mua-thit-dong-lanh', 'mua-kim-chi'];
// Ảnh mang cờ minhHoa: true (trang ghi "Ảnh minh họa" — trên ảnh, hoặc dòng chung của trang Thực đơn).
const ANH_AI = [...ANH_CHATGPT, ...ANH_MON_MINH_HOA, ...ANH_TAM];
// Sáu ảnh CHỤP THẬT của trang Các phần thịt bò (Khánh quyết 23/11/2026: ảnh thật, không nhãn "Ảnh minh họa") → minhHoa: false.
// Từ 12/12/2026 năm ảnh là khay của chính quán, lấy từ thư viện ảnh của quán (ANH_KHAY_QUAN; số tiền trên tem cân đã làm mờ vì
// trang không công bố giá bò tại quầy); ảnh còn lại là ảnh của người khác, giấy phép cho dùng lại, không đòi ghi tên
// (ANH_PHAN_BO_WEB; web/cong-cu/anh/NGUON-ANH-PHAN-BO.md). Ảnh diềm thăn bò chỉnh bằng AI (CC BY 2.0) và khối nguồn ảnh cuối
// trang bỏ cùng ngày. (04/12/2026: bỏ phan-bo-ba-chi cùng mục Ba chỉ bò, quán không còn bán. 21/12/2026: bỏ phan-bo-la-galbi
// cùng mục LA Galbi — Khánh: "La GalBi không bán".)
const ANH_KHAY_QUAN = ['phan-bo-dau-than-ngoai', 'phan-bo-de-suon', 'phan-bo-diem-than', 'phan-bo-nac-vai', 'phan-bo-loi-vai-nguyen-gan'];
const ANH_PHAN_BO_WEB = ['phan-bo-loi-vai'];
const ANH_THAT = [...ANH_KHAY_QUAN, ...ANH_PHAN_BO_WEB];
// Ảnh phần bò CHƯA có bản 200 / 320 px (PageSpeed 14/12/2026): file gốc của ảnh Pixabay không có trên máy lúc dựng.
// Không thêm id mới vào đây — ảnh phần bò mới phải dựng đủ 200, 320, 400, 640 (nhóm 2).
const PHAN_BO_CHUA_BAN_NHO = ['phan-bo-loi-vai'];
// Ảnh tủ thịt của quán (thư viện ảnh của quán, chụp 07/12/2026): bước 3 "Ba bước tới bàn" của trang Đến Beeftown từ 12/12/2026.
const ANH_TU_THIT = ['quay-tu-thit'];
// Ảnh CHỤP THẬT TẠI BEEFTOWN (của chính quán), 63 Hồ Tùng Mậu, 01/12/2026: mat-tien (khối Địa chỉ và lối lên của trang Đến
// Beeftown); tu-ben-kia-duong và bien-hieu (bước 1 và 2 của "Ba bước tới bàn", 07/12/2026). minhHoa: false; alt được nói đây là
// Beeftown và có số nhà, nhưng KHÔNG ghi số tầng (dòng chữ nhỏ trên biển ghi tầng khác với "tầng 3" của mọi chữ công khai).
// bien-hieu chụp hai tầng treo biển, không thấy GS25 nên alt của nó không nói GS25.
const ANH_QUAN = ['mat-tien', 'tu-ben-kia-duong', 'bien-hieu'];
const ANH_KHONG_THAY_GS25 = ['bien-hieu'];
// Ảnh CHỤP THẬT TRONG BẾP BEEFTOWN (bếp gửi, ảnh T10 của bộ ảnh thật đã chọn): màn đầu trang chủ từ 07/12 tới 14/12/2026
// (hướng A), nay là ảnh dự phòng. minhHoa: false, không nhãn; alt đã duyệt tả cảnh (dao cắt lát khối bò trên thớt đỏ), KHÔNG
// gọi tên phần thịt (bếp chưa xác nhận) và không nói đây là ảnh của quán — theo các luật câu tả như ảnh món.
const ANH_BEP = ['dau-trang-cat-bo'];
// Ảnh màn đầu trang chủ từ 14/12/2026 (Khánh: "Tôi nghĩ ảnh này cần thay về ảnh nướng và các phần ăn", "Chọn A"): ảnh chụp
// thật của thư viện ảnh của quán (Beeftown_Footage/03_MonAn/2026-12-11_BanDayMon_Anh10.jpg), bàn nướng đầy món nhìn từ trên
// xuống. minhHoa: false, không nhãn; alt tả cảnh theo các luật câu tả như ảnh món (không nói là ảnh của quán, không đếm món,
// không kể món phụ, không tên phần thịt). Đổi ảnh màn đầu là đổi id: trình duyệt giữ /anh/ một ngày theo tên file.
const ANH_DAU_TRANG = ['dau-trang-ban-nuong'];
// Hình số liệu của bài kiến thức (/kien-thuc, 15/12/2026; lib/kien-thuc.ts): tranh màu nước ChatGPT vẽ, chữ và số dựng bằng
// code, minhHoa: false (tranh màu nước không giống ảnh chụp). Khung 4:5, dựng đúng cỡ của bài (CO_ANH_BAI). Alt vi chép từng chữ
// alt trong file bài; alt nói hình so cái gì (số nằm ở bảng số gập dưới hình), nên không theo luật câu tả ảnh món (đếm, món phụ).
const ANH_KIEN_THUC = ['kt-thit-bo-mat-tam-thit', 'kt-thit-bo-mat-nhiet-do'];
// Ảnh chính của bài kiến thức lấy từ kho ảnh miễn phí (24/12/2026; Khánh: "Có thể tìm ảnh mạng, không cần ghi minh hoạ nhé",
// "Tìm ảnh"): ảnh chụp thật của người khác, giấy phép dùng thương mại không cần ghi tên, minhHoa: false, không nhãn. Id bắt đầu
// bằng "bai-", file ở thư mục riêng public/anh-bai (trần 8 MB riêng). Nguồn: web/cong-cu/anh/NGUON-ANH-BAI.md. Khung theo ảnh.
const ANH_BAI_MANG_KHUNG = {
  'bai-uop-thit': '3x2', 'bai-cac-phan-thit': '3x2', 'bai-bo-tai': '4x5',
  // Đợt 3 (25/12/2026): thêm ảnh Pixabay (Pixabay Content License, cũng không cần ghi tên).
  'bai-de-suon': '3x2', 'bai-ap-chao': '3x2', 'bai-tu-mat': '3x2', 'bai-loi-vai': '3x2', 'bai-dau-than-va-than-ngoai': '3x2',
  // Đợt 4 (27/12/2026, bài lên từ 02/01/2027): hai ảnh Unsplash, hai ảnh Pixabay.
  'bai-ten-phan-thit': '3x2', 'bai-chon-thit': '3x2', 'bai-van-mo': '3x2', 'bai-bo-an-co': '3x2',
};
const ANH_BAI_MANG = Object.keys(ANH_BAI_MANG_KHUNG);
// Ảnh chính của bài kiến thức là ảnh chụp thật của quán (thư viện ảnh của quán), cũng ở public/anh-bai (25/12/2026): alt chỉ tả
// cảnh như ảnh món (không nói là của quán), nguồn trỏ đúng file của thư viện ảnh.
const ANH_BAI_QUAN_KHUNG = { 'bai-nuong-han-quoc': '3x2', 'bai-khay-diem-than': '4x3' };
const ANH_BAI_QUAN = Object.keys(ANH_BAI_QUAN_KHUNG);
// Ảnh gói của trang Mua thịt về (30/12/2026, Khánh duyệt bản thử): miếng thịt THẬT của quán cắt khỏi khay bằng tay, đặt lên nền
// đen, không qua công cụ tạo ảnh → minhHoa: false, không nhãn. Id bắt đầu bằng "goi-", thư mục riêng public/anh-goi (trần 8 MB
// riêng). Nguồn: web/cong-cu/anh/NGUON-ANH-GOI.md. Alt chỉ tả cảnh như ảnh món.
const ANH_GOI_DEN_KHUNG = {
  'goi-dau-trang': '3x2',
  'goi-dau-than-ngoai': '4x3', 'goi-diem-than': '4x3', 'goi-loi-vai-nguyen-gan': '4x3', 'goi-de-suon': '4x3', 'goi-nac-vai': '4x3',
};
const ANH_GOI_DEN = Object.keys(ANH_GOI_DEN_KHUNG);
// Ảnh đang đặt trên trang và khung của từng ảnh. Ảnh dự phòng (chưa đặt ở đâu nên không dựng): mon-an-chia-se (rời
// trang chủ 08/12/2026, khối Cả bữa đổi sang ô món), dau-trang-cat-bo (rời màn đầu trang chủ 14/12/2026), hero-vi-gas, bo-van-mo-can, bua-an-cung-ban (rời trang chủ
// 07/12/2026), quay-chon-bo (rời màn đầu trang chủ và bước 3 Đến Beeftown 07/12/2026), bo-xeo-vi, bo-cat-lat (cùng đợt
// ảnh menu mới của trang Thực đơn, 07/12/2026), mua-thit-mat, mua-thit-dong-lanh, mua-kim-chi (ảnh tạm cũ của thẻ
// Mua thịt về, chuyển sang đây ngày 07/12/2026).
const ANH_DU_PHONG = ['dau-trang-cat-bo', 'mon-an-chia-se', 'hero-vi-gas', 'bo-van-mo-can', 'bua-an-cung-ban', 'quay-chon-bo', 'bo-xeo-vi',
  'bo-cat-lat', 'mua-thit-mat', 'mua-thit-dong-lanh', 'mua-kim-chi'];
const ANH_DA_DAT = {
  // Màn đầu trang chủ: dải 5:2 dưới 600px, khung 4:5 từ 600px (CSS giữ dải 5:2 tới 899px).
  'dau-trang-ban-nuong': ['5x2', '4x5'],
  // Ảnh món của trang Thực đơn: một khung vuông 1x1 cho ô lưới, ảnh nhỏ hàng Bộ sốt và tấm chi tiết món.
  ...Object.fromEntries(ANH_MON.map(id => [id, ['1x1']])),
  // Trang Các phần thịt bò (AnhPhanBo.astro): sáu ảnh thật 4:3; ba trong số đó cũng ở thẻ Mua thịt về (ANH_GOI), cùng khung.
  ...Object.fromEntries(ANH_THAT.map(id => [id, ['4x3']])),
  // Mặt tiền (LenTang3 anhMatTien): dọc 4:5.
  'mat-tien': ['4x5'],
  // Ba ảnh của "Ba bước tới bàn" (trang Đến Beeftown; bước 1, 2 từ 07/12/2026, bước 3 tủ thịt từ 12/12/2026): 4:3.
  'tu-ben-kia-duong': ['4x3'], 'bien-hieu': ['4x3'], 'quay-tu-thit': ['4x3'],
  // Hình số liệu của bài kiến thức: dọc 4:5.
  ...Object.fromEntries(ANH_KIEN_THUC.map(id => [id, ['4x5']])),
  // Ảnh chính của bài kiến thức từ kho ảnh miễn phí (public/anh-bai).
  ...Object.fromEntries(ANH_BAI_MANG.map(id => [id, [ANH_BAI_MANG_KHUNG[id]]])),
  ...Object.fromEntries(ANH_BAI_QUAN.map(id => [id, [ANH_BAI_QUAN_KHUNG[id]]])),
  // Trang Mua thịt về (public/anh-goi): ảnh màn đầu và năm ảnh thẻ.
  ...Object.fromEntries(ANH_GOI_DEN.map(id => [id, [ANH_GOI_DEN_KHUNG[id]]])),
};
// Cỡ thật của các file gốc (để ngoài repo) — chép tay từ file. Bảy PNG của ChatGPT; 24 ảnh món của trang Thực đơn
// (22 ảnh ChatGPT vẽ lại từ ảnh quán chụp, PNG nền trắng vuông 1200 px từ 14/12/2026; 2 ảnh ChatGPT vẽ 12/12/2026 vuông 1024 px).
const CO_GOC = {
  // Ảnh thật T10 của bếp, bản 1500 × 2000 trong bộ ảnh thật đã chọn (tên gốc theo id: <id>.jpg).
  'dau-trang-cat-bo.jpg': [1500, 2000],
  // Ảnh màn đầu từ 14/12/2026: BanDayMon_Anh10 (2624 × 3936) thu về 1600 × 2400, sRGB, không EXIF.
  'dau-trang-ban-nuong.jpg': [1600, 2400],
  'hero-vi-gas-16x9.png': [1672, 941], 'hero-vi-gas-4x5.png': [1122, 1402], 'bo-van-mo-can-4x5.png': [1122, 1402],
  'bo-cat-lat-3x2.png': [1536, 1024], 'bo-xeo-vi-4x3.png': [1448, 1086],
  'mon-an-chia-se-3x2.png': [1536, 1024], 'bua-an-cung-ban-3x2.png': [1536, 1024],
  ...Object.fromEntries(ANH_MON.map(id => ANH_MON_VE_LAI.includes(id) ? [`${id}.png`, [1200, 1200]] : [`${id}.jpg`, [1024, 1024]])),
  // Bốn PNG của ChatGPT: kim chi ngày 10/11/2026; quầy, thịt mát, thịt đông lạnh bản skin-pack ngày 11/11/2026 (cùng cỡ).
  'quay-chon-bo-4x3.png': [1448, 1086], 'mua-thit-mat-4x3.png': [1448, 1086], 'mua-thit-dong-lanh-4x3.png': [1448, 1086],
  'mua-kim-chi-4x3.png': [1448, 1086],
  // Sáu ảnh gốc 4:3 của trang Các phần thịt bò (NGUON-ANH-PHAN-BO.md): năm khay của quán cắt 1600 × 1200 (12/12/2026),
  // lõi vai bò cắt từ ảnh của người khác.
  'phan-bo-dau-than-ngoai-4x3.jpg': [1600, 1200], 'phan-bo-de-suon-4x3.jpg': [1600, 1200], 'phan-bo-diem-than-4x3.jpg': [1600, 1200],
  'phan-bo-nac-vai-4x3.jpg': [1600, 1200], 'phan-bo-loi-vai-nguyen-gan-4x3.jpg': [1600, 1200], 'phan-bo-loi-vai-4x3.jpg': [810, 608],
  // Tủ thịt của quán (thư viện ảnh của quán, 07/12/2026), cắt 4:3.
  'quay-tu-thit-4x3.jpg': [1600, 1200],
  // Ảnh chụp mặt tiền 01/12/2026, nguyên cỡ (dọc 3:4).
  'mat-tien-3x4.jpg': [1500, 2000],
  // Hai ảnh chụp 01/12/2026: nhìn từ bên kia đường (vùng 4:3 cắt sẵn từ file 2000 × 1235), biển hiệu nguyên cỡ.
  'tu-ben-kia-duong-4x3.jpg': [1288, 966], 'bien-hieu-4x3.jpg': [2000, 1500],
  // Hai hình số liệu của bài 1 kiến thức (15/12/2026): PNG 2160 × 2700 của bộ infographic, đúng 4:5.
  'kt-thit-bo-mat-tam-thit-4x5.png': [2160, 2700], 'kt-thit-bo-mat-nhiet-do-4x5.png': [2160, 2700],
  // Ảnh chính của bài từ kho ảnh miễn phí (24/12/2026): bản hiện trên trang gốc chụp bằng trình duyệt cloud (NGUON-ANH-BAI.md).
  'bai-uop-thit-3x2.png': [1080, 720], 'bai-cac-phan-thit-3x2.png': [1080, 720],
  'bai-bo-tai-4x5.png': [1584, 1984],
  // Đợt 3 (25/12/2026): sáu ảnh kho chụp hay ghép thành 1080 × 720; ảnh quán là bản 1341 × 894 đã đăng lên hồ sơ Google.
  'bai-de-suon-3x2.png': [1080, 720], 'bai-khay-diem-than-4x3.png': [1600, 1200], 'bai-ap-chao-3x2.png': [1080, 720], 'bai-tu-mat-3x2.png': [1080, 720],
  'bai-loi-vai-3x2.png': [1080, 720], 'bai-dau-than-va-than-ngoai-3x2.png': [1080, 720], 'bai-nuong-han-quoc-3x2.png': [1341, 894],
  // Đợt 4 (27/12/2026): bốn ảnh kho chụp bằng trình duyệt cloud, cắt 3:2, thu về 1080 × 720.
  'bai-ten-phan-thit-3x2.png': [1080, 720], 'bai-chon-thit-3x2.png': [1080, 720], 'bai-van-mo-3x2.png': [1080, 720], 'bai-bo-an-co-3x2.png': [1080, 720],
  // Ảnh gói của trang Mua thịt về (30/12/2026): miếng thịt trên nền đen, dựng sẵn đúng khung.
  'goi-dau-trang-3x2.png': [1080, 720],
  'goi-dau-than-ngoai-4x3.png': [1080, 810], 'goi-de-suon-4x3.png': [720, 540], 'goi-diem-than-4x3.png': [720, 540],
  'goi-loi-vai-nguyen-gan-4x3.png': [720, 540], 'goi-nac-vai-4x3.png': [840, 630],
};

// ===========================================================================
await nhom('1 · DANH MỤC ẢNH: ĐÚNG CÁC ID ĐÃ DUYỆT, CỜ MINH HỌA, ALT BA THỨ TIẾNG TẢ ĐÚNG ẢNH', async () => {
  const idKhai = (doc(SRC, 'lib', 'anh.ts').match(/export\s+type\s+IdAnh\s*=\s*([^;]+);/)?.[1].match(/'([^']+)'/g) ?? []).map(s => s.slice(1, -1));
  const mong = [...ANH_AI, ...ANH_THAT, ...ANH_QUAN, ...ANH_TU_THIT, ...ANH_BEP, ...ANH_DAU_TRANG, ...ANH_MON_THAT, ...ANH_KIEN_THUC, ...ANH_BAI_MANG, ...ANH_BAI_QUAN, ...ANH_GOI_DEN].sort();
  ok(`IdAnh khai đúng ${mong.length} id: ${mong.join(', ')}`, JSON.stringify([...idKhai].sort()) === JSON.stringify(mong), idKhai.join(', '));
  ok('DANH_MUC_ANH có đúng các id đó', JSON.stringify(Object.keys(DANH_MUC_ANH).sort()) === JSON.stringify(mong), Object.keys(DANH_MUC_ANH).join(', '));

  // Chữ của bộ ảnh cũ (tạo ngày 06/10/2026, không còn dùng): ảnh mới không có vỉ gang, hương thảo, muối
  // hạt, đĩa đá, và chỉ có ba chén sốt.
  const CHU_ANH_CU = /vỉ gang|\bgang\b|cast[- ]iron|무쇠|hương thảo|rosemary|로즈메리|muối hạt|coarse salt|굵은 소금|đĩa đá|stone plate|돌 접시|bốn chén|four small|네 가지/iu;
  // Alt tả món: không nói đây là ảnh của quán, không kể tên món phụ (trang không hứa món phụ nào).
  const NOI_LA_CUA_QUAN = /beeftown|tại quán|của quán|nhà hàng|chụp tại|our restaurant|at the restaurant|our (?:table|grill|counter)|매장|저희|우리 (?:가게|매장)/iu;
  const TEN_MON_PHU = /kim ?chi|김치|banchan|반찬|rau trộn|giá đỗ|namul|나물|canh rong biển|seaweed|미역/iu;
  // Than, lửa, khói: Beeftown nướng vỉ gas (THUONG-HIEU.md mục 2). "Hơi" (steam, 김) thì được.
  const THAN_LUA_KHOI = { vi: /(?<![\p{L}])(?:than|lửa|khói|củi)(?![\p{L}])/iu, en: /\b(?:flames?|fire|smok\w*|charcoal|embers?|coals?)\b/i, ko: /불꽃|연기|숯|화로|장작/u };
  const CHU_VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
  // Số tầng (ảnh của quán không được ghi: biển ghi tầng khác với chữ công khai).
  const SO_TANG = { vi: /tầng\s*\d/iu, en: /\bfloor\s*\d|\d+(?:st|nd|rd|th)\s+floor/i, ko: /\d\s*층/u };
  // Số lượng món: alt không đếm "ba chén sốt", "bốn lát bò"… — set sốt và món thật chưa chốt số loại, ảnh là
  // ảnh minh họa. "Một" / "a" / "한" làm mạo từ ("một bàn tay", "a plate") thì được; "a pair of tongs" là một chiếc kẹp.
  const SO_LUONG = {
    // Tiếng Việt: số đi liền một danh từ đếm món — "chín" (đã chín), "năm" (năm trước), "ba" đứng riêng thì không bắt.
    vi: /\d|(?<![\p{L}])(?:hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s+(?:chén|đĩa|dĩa|bát|tô|lát|miếng|món|loại|phần|khay|ly|cốc|vị|thứ|chiếc|cái)(?![\p{L}])/iu,
    en: /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|dozen|trio)\b/i,
    ko: /\d|(?<![가-힣])(?:두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s?(?:가지|개|접시|그릇|종지|종류|장|점|조각|잔|병)/u,
  };

  for (const id of mong) {
    const mt = DANH_MUC_ANH[id];
    if (!ok(`${id}: có trong danh mục`, !!mt)) continue;
    ok(`${id}: ${ANH_AI.includes(id) ? 'ảnh minh họa → minhHoa: true (trang gắn "Ảnh minh họa")'
      : ANH_KIEN_THUC.includes(id) ? 'hình số liệu (tranh màu nước, chữ dựng bằng code) → minhHoa: false' : 'ảnh chụp thật → minhHoa: false'}`,
       mt.minhHoa === ANH_AI.includes(id), `minhHoa = ${mt.minhHoa}`);
    if (ANH_MON.includes(id)) {
      // Ảnh món của trang Thực đơn: alt là TÊN MÓN (trang đưa tên món của cơ sở dữ liệu vào <Anh alt>; alt ở đây là
      // tên lúc dựng, dùng khi ảnh hiện ở nơi khác) — không tả cảnh, nên không theo các luật câu tả bên dưới.
      for (const nn of NGON_NGU) {
        const a = mt.alt?.[nn];
        if (!ok(`${id} [${nn}]: alt là tên món — có chữ, 2–60 ký tự, không dấu chấm cuối`, typeof a === 'string' && a.length >= 2 && a.length <= 60
          && a.trim() === a && !a.endsWith('.'), JSON.stringify(a))) continue;
        ok(`${id} [${nn}]: không chữ cấm`, timChuoiCam(a).length === 0, timChuoiCam(a).map(c => c.tim_thay).join(' | '));
        // Chữ chỉ tiếng Việt có (ă, ơ, ư, dấu nặng, hỏi, ngã…) — "Rosé" của tên món tiếng Anh thì được.
        if (nn !== 'vi') ok(`${id} [${nn}]: không lẫn chữ Việt`, !/[ăâđơưạảãầấậẩẫằắặẳẵẹẻẽềếệểễịỉĩọỏõồốộổỗờớợởỡụủũừứựửữỳỵỷỹ]/iu.test(a), a);
      }
      continue;
    }
    if (ANH_KIEN_THUC.includes(id)) {
      // Hình số liệu của bài kiến thức: alt vi là chữ đã duyệt của file bài (HinhKienThuc đưa hinh.alt vào <Anh alt>).
      const altBai = BAI_KIEN_THUC.flatMap(cacHinh).filter(h => h.anh === id).map(h => h.alt);
      ok(`${id}: có trong một bài của BAI_KIEN_THUC, alt vi chép đúng từng chữ alt của file bài`,
         altBai.length > 0 && altBai.every(a => a === mt.alt?.vi), `${altBai.join(' | ')} · ${mt.alt?.vi}`);
      for (const nn of NGON_NGU) {
        const a = mt.alt?.[nn];
        ok(`${id} [${nn}]: alt dài 30–220 ký tự, kết thúc bằng dấu chấm, không chữ cấm, không dấu gạch (-, –, —)`,
           typeof a === 'string' && a.length >= 30 && a.length <= 220 && a.trim() === a && a.endsWith('.') && timChuoiCam(a).length === 0
             && !/[-–—]/.test(a), JSON.stringify(a));
      }
      ok(`${id}: alt tiếng Anh không lẫn chữ Việt; alt tiếng Hàn là chữ Hàn, văn 해요체 (kết thúc "요.")`,
         !CHU_VIET.test(mt.alt?.en ?? 'ă') && /[가-힣]/.test(mt.alt?.ko ?? '') && /요\.$/.test(mt.alt?.ko ?? '') && !CHU_VIET.test(mt.alt?.ko ?? 'ă'),
         `${mt.alt?.en} · ${mt.alt?.ko}`);
      continue;
    }
    if (ANH_BAI_MANG.includes(id) || ANH_BAI_QUAN.includes(id)) {
      const KHUNG_BAI = { ...ANH_BAI_MANG_KHUNG, ...ANH_BAI_QUAN_KHUNG };
      // Ảnh chính của bài từ kho ảnh: alt vi là chữ của file bài (HinhKienThuc đưa hinh.alt vào <Anh alt>), và đúng ảnh
      // chính của đúng một bài; các luật câu tả ảnh món bên dưới vẫn áp dụng (không nói là của quán, không đếm…).
      const altBai = BAI_KIEN_THUC.filter(b => b.anhChinh?.anh === id).map(b => b.anhChinh.alt);
      ok(`${id}: là ảnh chính của đúng một bài, alt vi chép đúng từng chữ alt của file bài, khung ${KHUNG_BAI[id]}`,
         altBai.length === 1 && altBai[0] === mt.alt?.vi && BAI_KIEN_THUC.find(b => b.anhChinh?.anh === id).anhChinh.khung === KHUNG_BAI[id],
         `${altBai.join(' | ')} · ${mt.alt?.vi}`);
    }
    for (const nn of NGON_NGU) {
      const a = mt.alt?.[nn];
      const ten = `${id} [${nn}]`;
      if (!ok(`${ten}: có alt, dài 30–220 ký tự, kết thúc bằng dấu chấm`, typeof a === 'string' && a.length >= 30 && a.length <= 220 && a.trim() === a && a.endsWith('.'), JSON.stringify(a))) continue;
      ok(`${ten}: không còn chữ của bộ ảnh cũ (vỉ gang, hương thảo, muối hạt, đĩa đá, bốn chén sốt)`, !CHU_ANH_CU.test(a), a.match(CHU_ANH_CU)?.[0]);
      ok(`${ten}: không chữ cấm`, timChuoiCam(a).length === 0, timChuoiCam(a).map(c => c.tim_thay).join(' | '));
      if (ANH_QUAN.includes(id)) {
        // Ảnh của chính quán: gọi đúng Beeftown, và GS25 khi trong ảnh thấy GS25 (điều khách dùng để nhận ra chỗ); không số tầng nào.
        const thayGs25 = !ANH_KHONG_THAY_GS25.includes(id);
        ok(`${ten}: ảnh của quán — alt gọi tên Beeftown, ${thayGs25 ? 'và GS25' : 'không nói GS25 (ảnh không thấy GS25)'}, không ghi số tầng`,
           /Beeftown/.test(a) && /GS25/.test(a) === thayGs25 && !SO_TANG[nn].test(a), a);
        continue;
      }
      if (ANH_KHAY_QUAN.includes(id) || ANH_TU_THIT.includes(id)) {
        // Khay và tủ thịt của chính quán (thư viện ảnh của quán, 12/12/2026): alt gọi tên Beeftown, không số tầng, không than, lửa, khói.
        ok(`${ten}: ảnh của quán — alt gọi tên Beeftown, không ghi số tầng, không chữ về than, lửa, khói`,
           /Beeftown/.test(a) && !SO_TANG[nn].test(a) && !THAN_LUA_KHOI[nn].test(a), a);
        continue;
      }
      ok(`${ten}: tả món — không nói đây là ảnh của quán`, !NOI_LA_CUA_QUAN.test(a), a.match(NOI_LA_CUA_QUAN)?.[0]);
      // mua-kim-chi: kim chi là CHÍNH sản phẩm khách đặt ở trang Mua thịt về, không phải món phụ — alt phải gọi tên nó.
      if (id === 'mua-kim-chi') ok(`${ten}: ảnh sản phẩm kim chi — alt gọi đúng tên hàng khách đặt`, TEN_MON_PHU.test(a), a);
      else ok(`${ten}: không kể tên món phụ nào (trang không hứa món phụ)`, !TEN_MON_PHU.test(a), a.match(TEN_MON_PHU)?.[0]);
      ok(`${ten}: không chữ về than, lửa, khói`, !THAN_LUA_KHOI[nn].test(a), a.match(THAN_LUA_KHOI[nn])?.[0]);
      ok(`${ten}: không ghi số lượng món (ba chén, bốn lát…) — món và set sốt thật chưa chốt số loại`, !SO_LUONG[nn].test(a), a.match(SO_LUONG[nn])?.[0]);
    }
    // Tên đường giữ đúng chữ Việt có dấu ở mọi thứ tiếng (như địa chỉ trên trang) — bỏ ra trước khi dò chữ Việt lẫn vào.
    const boTenDuong = s => (s ?? 'ă').replace(/Hồ Tùng Mậu/g, '');
    ok(`${id}: alt tiếng Anh không lẫn chữ Việt; alt tiếng Hàn là chữ Hàn, văn 해요체 (kết thúc "요.")`,
       !CHU_VIET.test(boTenDuong(mt.alt?.en)) && /[가-힣]/.test(mt.alt?.ko ?? '') && /요\.$/.test(mt.alt?.ko ?? '') && !CHU_VIET.test(boTenDuong(mt.alt?.ko)),
       `${mt.alt?.en} · ${mt.alt?.ko}`);
  }
  // Alt tiếng Việt của hai ảnh bước 1 và 2: lời đã duyệt, chép từng chữ (07/12/2026).
  for (const [id, loi] of [
    ['tu-ben-kia-duong', 'Mặt tiền số 63 Hồ Tùng Mậu nhìn từ bên kia đường, biển đỏ Beeftown ở trên cùng, cửa hàng GS25 ở tầng trệt.'],
    ['bien-hieu', 'Biển đỏ Beeftown và biển Nhà hàng bò nướng ở hai tầng trên cùng, nhìn từ dưới đường.'],
  ]) ok(`${id}: alt tiếng Việt đúng từng chữ`, DANH_MUC_ANH[id]?.alt?.vi === loi, DANH_MUC_ANH[id]?.alt?.vi);
  // Ảnh màn đầu trang chủ: alt tiếng Việt đúng từng chữ lời văn đã duyệt (vòng 2, alt-anh-dau-trang, bản A).
  ok('dau-trang-cat-bo: alt tiếng Việt đúng lời đã duyệt «Cận cảnh dao cắt lát khối thịt bò tươi có vân mỡ trên thớt đỏ.»',
     DANH_MUC_ANH['dau-trang-cat-bo']?.alt?.vi === 'Cận cảnh dao cắt lát khối thịt bò tươi có vân mỡ trên thớt đỏ.', DANH_MUC_ANH['dau-trang-cat-bo']?.alt?.vi);
  ok('dau-trang-cat-bo: alt en, ko không có dấu gạch (-, –, —)', ['en', 'ko'].every(nn => !/[-–—]/.test(DANH_MUC_ANH['dau-trang-cat-bo']?.alt?.[nn] ?? '—')));
  // Ảnh màn đầu từ 14/12/2026: alt do ChatGPT viết (cầu nối Codex, bản A), Claude bỏ chữ đếm chén sốt; chép từng chữ.
  ok('dau-trang-ban-nuong: alt tiếng Việt đúng từng chữ «Bàn ăn nhìn từ trên xuống, bếp nướng âm bàn ở giữa có bò đang nướng và các chén sốt inox, xung quanh là mì lạnh và cơm trộn.»',
     DANH_MUC_ANH['dau-trang-ban-nuong']?.alt?.vi === 'Bàn ăn nhìn từ trên xuống, bếp nướng âm bàn ở giữa có bò đang nướng và các chén sốt inox, xung quanh là mì lạnh và cơm trộn.',
     DANH_MUC_ANH['dau-trang-ban-nuong']?.alt?.vi);
  ok('dau-trang-ban-nuong: alt vi, en, ko không có dấu gạch (-, –, —)', NGON_NGU.every(nn => !/[-–—]/.test(DANH_MUC_ANH['dau-trang-ban-nuong']?.alt?.[nn] ?? '—')));
  // Phép dò phải thật sự bắt được chữ sai — thử ngay trên các alt của bộ ảnh cũ.
  const ALT_CU = ['Những lát bò có vân mỡ được gắp lên vỉ gang đặt trên bếp gas giữa bàn, bên cạnh chén sốt và rau.',
    'Close-up of a raw beef cut with fine white marbling, beside rosemary and coarse salt.', '어두운 돌 접시 위에 가지런히 놓인 얇은 마블링 소고기.',
    'Bốn chén sốt chấm nhỏ, rau xanh và kimchi đặt cạnh vỉ nướng.', '무쇠 그릴 위에서 노릇하게 익어 가는 소고기와 피어오르는 김.'];
  ok(`Phép dò chữ của bộ ảnh cũ bắt được cả ${ALT_CU.length} alt cũ`, ALT_CU.every(a => CHU_ANH_CU.test(a)), ALT_CU.filter(a => !CHU_ANH_CU.test(a)).join(' | '));
  ok('Phép dò số lượng món bắt được "Ba chén sốt", "năm lát bò", "Three small bowls", "소스 세 가지"; không bắt nhầm "Một bàn tay", "đang chín", "năm trước", "a pair of tongs", "한 덩이"',
     SO_LUONG.vi.test('Ba chén sốt chấm đặt trước đĩa bò.') && SO_LUONG.vi.test('năm lát bò') && SO_LUONG.en.test('Three small bowls of dipping sauce.') && SO_LUONG.ko.test('접시 앞에 소스 세 가지가 놓여 있어요.')
       && SO_LUONG.ko.test('소스 3종') && !SO_LUONG.vi.test('Một bàn tay cầm kẹp, lát bò đang chín trên vỉ, như năm trước.') && !SO_LUONG.en.test('A plate, with a pair of tongs beside it.') && !SO_LUONG.ko.test('두툼한 생 소고기 한 덩이, 자세히 보여요.'));
  ok('Phép dò than, lửa, khói không bắt nhầm "then", "than" tiếng Anh, "thang", "hơi nóng"',
     !THAN_LUA_KHOI.en.test('then enjoy it, rather than wait') && !THAN_LUA_KHOI.vi.test('đi thang máy, một làn hơi nóng') && THAN_LUA_KHOI.vi.test('nướng than') && THAN_LUA_KHOI.en.test('over an open flame'));
});

// ===========================================================================
const danhSach = JSON.parse(doc(WEB, 'cong-cu', 'anh', 'danh-sach.json'));
const KHUNG = { '16x9': [16, 9], '4x5': [4, 5], '3x2': [3, 2], '4x3': [4, 3], '1x1': [1, 1], '5x2': [5, 2] };
/** Bề rộng vùng cắt của một khung trên ảnh gốc — cùng công thức với vung_cat() của tao-co-anh.py. */
const rongVungCat = ([rongGoc, caoGoc], [rx, ry]) => (rongGoc * ry > caoGoc * rx ? caoGoc * rx / ry : rongGoc);

await nhom('2 · danh-sach.json: NGUỒN ĐÚNG SỰ THẬT, KHÔNG PHÓNG TO ẢNH GỐC', async () => {
  const daDat = Object.keys(danhSach.anh ?? {});
  const duPhong = Object.keys(danhSach.du_phong ?? {});
  ok(`Mục "anh" (dựng cỡ) là đúng ${Object.keys(ANH_DA_DAT).length} ảnh đang đặt trên trang`,
     JSON.stringify([...daDat].sort()) === JSON.stringify(Object.keys(ANH_DA_DAT).sort()), daDat.join(', '));
  ok(`Mục "du_phong" (không dựng cỡ) giữ ảnh chưa đặt ở trang nào: ${ANH_DU_PHONG.join(', ')}`, JSON.stringify(duPhong) === JSON.stringify(ANH_DU_PHONG), duPhong.join(', '));
  ok('tao-co-anh.py nhận khung 5x2 (dải màn đầu trang chủ trên điện thoại)', /KHUNG_HOP_LE = \{[^}]*'5x2': \(5, 2\)/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py')));
  ok('Hai mục cộng lại là đủ mọi id của danh mục, không id nào nằm ở cả hai',
     JSON.stringify([...daDat, ...duPhong].sort()) === JSON.stringify(Object.keys(DANH_MUC_ANH).sort()) && !daDat.some(i => duPhong.includes(i)));

  const nguyenVan = doc(WEB, 'cong-cu', 'anh', 'danh-sach.json');
  ok('Không còn dấu vết của nguồn cũ: tên công cụ cũ, tên mô hình, job id dạng UUID',
     !/higgsfield|nano_banana|ung_vien|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(nguyenVan),
     nguyenVan.match(/higgsfield|nano_banana|ung_vien|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0]);
  for (const [id, mt] of [...Object.entries(danhSach.anh ?? {}), ...Object.entries(danhSach.du_phong ?? {})]) {
    const nguon = `${mt.nguon?.tu ?? ''} · ${mt.nguon?.cong_cu ?? ''}`;
    if (ANH_TAM.includes(id)) {
      ok(`${id}: nguồn ghi ChatGPT (qua Codex), tạo ngày 10/11/2026; mô tả nói rõ đây là ảnh tạm`,
         /ChatGPT/.test(mt.nguon?.cong_cu ?? '') && /Codex/.test(mt.nguon?.cong_cu ?? '') && /10\/11\/2026/.test(mt.nguon?.cong_cu ?? '')
           && typeof mt.mo_ta === 'string' && /ảnh tạm/.test(mt.mo_ta), JSON.stringify(mt.nguon));
    } else if (ANH_BEP.includes(id)) {
      ok(`${id}: nguồn ghi ảnh chụp thật trong bếp Beeftown (T10); không ChatGPT / Codex; có mô tả`,
         /^Ảnh chụp thật trong bếp Beeftown/.test(mt.nguon?.cong_cu ?? '') && /T10/.test(nguon + (mt.nguon?.da_chon ?? '')) && !/ChatGPT|Codex/.test(nguon)
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    } else if (ANH_DAU_TRANG.includes(id)) {
      ok(`${id}: nguồn ghi đúng file của thư viện ảnh của quán (BanDayMon_Anh10), ảnh chụp tại quán, không ChatGPT / Codex; lời Khánh 14/12/2026; có mô tả`,
         /Beeftown_Footage\/03_MonAn\/2026-12-11_BanDayMon_Anh10\.jpg/.test(mt.nguon?.tu ?? '') && /^ảnh chụp tại quán, không qua công cụ tạo ảnh/.test(mt.nguon?.cong_cu ?? '')
           && !/ChatGPT|Codex/.test(nguon) && /Khánh 14\/12\/2026/.test(mt.nguon?.da_chon ?? '') && /Chọn A/.test(mt.nguon?.da_chon ?? '')
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    } else if (ANH_QUAN.includes(id)) {
      ok(`${id}: nguồn ghi ảnh chụp thật tại 63 Hồ Tùng Mậu, ngày 01/12/2026; không ChatGPT / Codex; có mô tả`,
         /Ảnh chụp thật tại 63 Hồ Tùng Mậu, 01\/12\/2026/.test(mt.nguon?.cong_cu ?? '') && !/ChatGPT|Codex/.test(nguon)
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    } else if (ANH_KHAY_QUAN.includes(id) || ANH_TU_THIT.includes(id)) {
      // Thư viện ảnh của quán (12/12/2026): nguồn trỏ đúng file trên Drive và lời Khánh, không ChatGPT / Codex; ảnh khay ghi
      // việc làm mờ số tiền trên tem (trang không công bố giá bò tại quầy).
      const khay = ANH_KHAY_QUAN.includes(id);
      ok(`${id}: nguồn ghi thư viện ảnh của quán (Beeftown_Footage/01_ThitBo), ảnh chụp tại quán, lời Khánh 12/12/2026${khay ? '; số tiền trên tem đã làm mờ' : ''}`,
         /^Thư viện ảnh của quán \(Google Drive Beeftown_Footage\/01_ThitBo\/2026-12-\d\d_\w+\.jpg\)/.test(mt.nguon?.tu ?? '')
           && /^ảnh chụp tại quán, không qua công cụ tạo ảnh/.test(mt.nguon?.cong_cu ?? '') && (!khay || /số tiền trên tem cân .*làm mờ/.test(mt.nguon?.cong_cu ?? ''))
           && /Bạn bắt đầu replace các ảnh trong thư viện vào nhé/.test(mt.nguon?.da_chon ?? '') && !/ChatGPT|Codex/.test(nguon)
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    } else if (ANH_PHAN_BO_WEB.includes(id)) {
      // Ảnh chụp thật của người khác: nguồn trỏ tới tệp ghi tác giả và giấy phép, không nhận vơ là ảnh AI.
      ok(`${id}: nguồn ghi ảnh chụp thật, giấy phép cho dùng lại, trỏ tới NGUON-ANH-PHAN-BO.md; không ghi ChatGPT / Codex`,
         /ảnh chụp thật/i.test(mt.nguon?.cong_cu ?? '') && /NGUON-ANH-PHAN-BO\.md/.test(mt.nguon?.cong_cu ?? '') && !/ChatGPT|Codex/.test(nguon)
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    } else if (ANH_MON.includes(id)) {
      // Ảnh món của trang Thực đơn (07/12/2026): nguồn nói đúng nơi lấy ảnh và lời Khánh chọn; mô tả gọi đúng mã món.
      const ma = Object.keys(MON_ANH).find(k => MON_ANH[k] === id);
      const tu = mt.nguon?.tu ?? '';
      const daChon = mt.nguon?.da_chon ?? '';
      // Ảnh vẽ lại (14/12/2026): nguồn nói THẬT — ảnh mẫu là ảnh quán chụp nào trong thư viện ảnh của quán, ChatGPT vẽ lại
      // (không ghi "không qua công cụ tạo ảnh"), và lời Khánh quyết không nhãn. Ảnh mẫu của kimchi, bốn sốt, rau cuốn ở 02_Kimchi.
      const thuMuc = ANH_MON_BO_SOT.includes(id) ? '02_Kimchi\\/2026-12-11_BoRauCuon4Sot_Anh\\d+\\.jpg' : '03_MonAn\\/\\d{4}-\\d{2}-\\d{2}_\\w+_(?:Anh\\d+\\.jpg|Clip\\d+\\.mp4)';
      ok(ANH_MON_VE_LAI.includes(id)
          ? `${id}: nguồn ghi ảnh mẫu trong thư viện ảnh của quán, ChatGPT vẽ lại ngày 14/12/2026, không nhãn do Khánh quyết ("Không, đừng ghi ảnh minh họa")`
          : `${id}: nguồn ghi ChatGPT vẽ 12/12/2026 theo ảnh món trong menu in, ảnh minh họa, Khánh "ChatGPT vẽ món thiếu"`,
         (ANH_MON_VE_LAI.includes(id)
           ? new RegExp(`^Thư viện ảnh của quán \\(Google Drive Beeftown_Footage\\/${thuMuc}\\): .*ảnh mẫu đưa cho ChatGPT`).test(tu)
             && /^ChatGPT vẽ lại ngày 14\/12\/2026 \(cầu nối Codex[^)]*\) từ ảnh quán chụp/.test(mt.nguon?.cong_cu ?? '')
             && !/không qua công cụ tạo ảnh/.test(nguon)
             && /Không, đừng ghi ảnh minh họa/.test(daChon) && /vẫn là ảnh tôi chụp/.test(daChon) && /Duyệt, vẽ đủ 24/.test(daChon)
             && /14\/12\/2026/.test(daChon) && (!ANH_MON_BO_SOT.includes(id) || /kimchi và 4 loại sốt có ảnh/.test(daChon))
           : /^ChatGPT vẽ ngày 12\/12\/2026 \(cầu nối Codex[^)]*\): món và chén bát theo ảnh món trong menu in của quán/.test(tu)
             && /^ChatGPT/.test(mt.nguon?.cong_cu ?? '') && /ảnh minh họa/.test(mt.nguon?.cong_cu ?? '')
             && /ChatGPT vẽ món thiếu/.test(daChon) && /12\/12\/2026/.test(daChon))
           && /ChatGPT/.test(nguon), JSON.stringify(mt.nguon));
      ok(`${id}: mô tả gọi đúng tên và mã món ${ma} (${DANH_MUC_ANH[id]?.alt?.vi})`,
         typeof mt.mo_ta === 'string' && mt.mo_ta.startsWith(`${DANH_MUC_ANH[id]?.alt?.vi} (${ma}):`), mt.mo_ta);
    } else if (ANH_BAI_MANG.includes(id)) {
      // Ảnh kho miễn phí của bài kiến thức (24/12/2026): nguồn ghi trang gốc https của kho, tác giả, ngày kiểm giấy phép,
      // tệp nguồn NGUON-ANH-BAI.md, không qua công cụ tạo ảnh, và lời Khánh.
      ok(`${id}: nguồn ghi kho ảnh miễn phí (trang gốc https, tác giả), giấy phép kiểm ngày 24, 25 hay 27/12/2026, trỏ tới NGUON-ANH-BAI.md, không ChatGPT / Codex, lời Khánh 24/12/2026; mô tả trỏ tới bài`,
         /^Kho ảnh miễn phí, trang gốc https:\/\/(?:www\.pexels\.com\/photo\/|unsplash\.com\/photos\/|pixabay\.com\/photos\/)\S+ \(tác giả [^)]+\)/.test(mt.nguon?.tu ?? '')
           && /không cần ghi tên, kiểm trên trang của ảnh ngày 2[457]\/12\/2026 — web\/cong-cu\/anh\/NGUON-ANH-BAI\.md; không qua công cụ tạo ảnh$/.test(mt.nguon?.cong_cu ?? '')
           && /Có thể tìm ảnh mạng, không cần ghi minh hoạ nhé/.test(mt.nguon?.da_chon ?? '')
           && !/ChatGPT|Codex/.test(nguon) && /\/kien-thuc\/[a-z0-9]+(?:-[a-z0-9]+)*/.test(mt.mo_ta ?? ''), JSON.stringify(mt.nguon));
      const bai = BAI_KIEN_THUC.find(b => b.anhChinh?.anh === id);
      ok(`${id}: file bài ghi nguồn ảnh kho miễn phí, cùng trang gốc với danh-sach.json, tác giả có trong nguồn`,
         bai?.anhChinh.nguonAnh.giayPhep === 'kho-anh-mien-phi' && (mt.nguon?.tu ?? '').includes(`trang gốc ${bai.anhChinh.nguonAnh.trangGoc} (tác giả ${bai.anhChinh.nguonAnh.tacGia})`)
           && bai.anhChinh.nguonAnh.ghiTenTrenTrang !== true, JSON.stringify(bai?.anhChinh.nguonAnh));
    } else if (ANH_BAI_QUAN.includes(id)) {
      // Ảnh chụp thật của quán làm ảnh chính bài kiến thức (25/12/2026): nguồn trỏ đúng file của thư viện ảnh, không ChatGPT /
      // Codex; file bài ghi ảnh quán, tác giả Beeftown, không trang gốc.
      ok(`${id}: nguồn ghi thư viện ảnh của quán (Beeftown_Footage), ảnh chụp tại quán, lời Khánh; mô tả trỏ tới bài`,
         /^Thư viện ảnh của quán \(Google Drive Beeftown_Footage\/0\d_\w+\/2026-12-\d\d_\w+\.jpg\)/.test(mt.nguon?.tu ?? '')
           && /^ảnh chụp tại quán, không qua công cụ tạo ảnh/.test(mt.nguon?.cong_cu ?? '') && /Khánh \d\d\/12\/2026/.test(mt.nguon?.da_chon ?? '')
           && !/ChatGPT|Codex/.test(nguon) && /\/kien-thuc\/[a-z0-9]+(?:-[a-z0-9]+)*/.test(mt.mo_ta ?? ''), JSON.stringify(mt.nguon));
      const bai = BAI_KIEN_THUC.find(b => b.anhChinh?.anh === id);
      ok(`${id}: file bài ghi ảnh quán, tác giả Beeftown, không trang gốc`,
         bai?.anhChinh.nguonAnh.giayPhep === 'anh-quan' && bai.anhChinh.nguonAnh.tacGia === 'Beeftown' && !bai.anhChinh.nguonAnh.trangGoc, JSON.stringify(bai?.anhChinh.nguonAnh));
    } else if (ANH_GOI_DEN.includes(id)) {
      // Miếng thịt trên nền đen (30/12/2026): nguồn nói thật — ảnh chụp tại quán, cắt tay, tệp nguồn, lời Khánh; không ChatGPT / Codex.
      ok(`${id}: nguồn ghi thư viện ảnh của quán, ảnh chụp tại quán cắt khỏi khay bằng tay, trỏ tới NGUON-ANH-GOI.md, lời Khánh 30/12/2026; mô tả nói chỗ dùng`,
         /^Thư viện ảnh của quán/.test(mt.nguon?.tu ?? '') && /^ảnh chụp tại quán, không qua công cụ tạo ảnh: miếng thịt cắt khỏi khay/.test(mt.nguon?.cong_cu ?? '')
           && /NGUON-ANH-GOI\.md/.test(mt.nguon?.cong_cu ?? '') && /Khánh 30\/12\/2026/.test(mt.nguon?.da_chon ?? '') && /Đưa lên web luôn/.test(mt.nguon?.da_chon ?? '')
           && !/ChatGPT|Codex/.test(nguon) && /ảnh chụp thật của quán/.test(mt.mo_ta ?? '') && /trang Mua thịt về/.test(mt.mo_ta ?? ''), JSON.stringify(mt.nguon));
    } else if (ANH_KIEN_THUC.includes(id)) {
      // Hình số liệu của bài kiến thức: nguồn nói thật — bộ infographic của bài (ngoài repo), tranh ChatGPT vẽ, chữ dựng bằng
      // code, lời Khánh duyệt bài; mô tả trỏ tới đường dẫn bài.
      ok(`${id}: nguồn ghi bộ infographic của bài, tranh màu nước ChatGPT vẽ, chữ và số dựng bằng code, lời Khánh duyệt bài; mô tả trỏ tới bài`,
         /^Bộ infographic của bài/.test(mt.nguon?.tu ?? '') && /^(?:ba )?tranh màu nước ChatGPT vẽ ngày \d\d\/\d\d\/2026/.test(mt.nguon?.cong_cu ?? '')
           && /chữ, số, logo và khung dựng bằng code/.test(mt.nguon?.cong_cu ?? '') && /^Khánh duyệt bài \d+ ngày \d\d\/\d\d\/2026/.test(mt.nguon?.da_chon ?? '')
           && /\/kien-thuc\/[a-z0-9]+(?:-[a-z0-9]+)*/.test(mt.mo_ta ?? ''), JSON.stringify(mt.nguon));
    } else {
      ok(`${id}: nguồn ghi ChatGPT (qua Codex), tạo ngày 11/10/2026; có mô tả`,
         /ChatGPT/.test(mt.nguon?.cong_cu ?? '') && /Codex/.test(mt.nguon?.cong_cu ?? '') && /11\/10\/2026/.test(mt.nguon?.cong_cu ?? '')
           && typeof mt.mo_ta === 'string' && mt.mo_ta.length > 20, JSON.stringify(mt.nguon));
    }
    ok(`${id}: mô tả không còn chữ của bộ ảnh cũ`, !/vỉ gang|hương thảo|muối hạt|đĩa đá|bốn chén/iu.test(mt.mo_ta ?? ''), mt.mo_ta);
    const tachNen = mt.tach_nen;
    // Từ 07/12/2026 không ảnh nào tách nền (ảnh món tách nền của cuốn menu cũ đã bỏ); 14 ảnh món tách nền bằng code ngày 14/12/2026
    // được thay cùng ngày bằng ảnh vẽ lại nền trắng (không kênh trong suốt). ANH_MON_TACH_NEN giữ đường này cho lần sau.
    if (ANH_MON_TACH_NEN.includes(id)) ok(`${id}: khai "tach_nen" (ảnh tách nền)`, !!tachNen, JSON.stringify(tachNen));
    else ok(`${id}: không khai "tach_nen" (ảnh có nền: cắt theo khung)`, !tachNen, JSON.stringify(tachNen));
    for (const [tenKhung, k] of Object.entries(mt.khung ?? {})) {
      const goc = k.goc ?? mt.goc;
      const co = CO_GOC[goc];
      const noi = `${id} / ${tenKhung}`;
      const tenDung = ANH_MON_TACH_NEN.includes(id) || ANH_MON_VE_LAI.includes(id) ? goc === `${id}.png`
        : ANH_MON.includes(id) || ANH_BEP.includes(id) || ANH_DAU_TRANG.includes(id) ? goc === `${id}.jpg` : goc.startsWith(`${id}-`);
      if (!ok(`${noi}: file gốc ${goc} là một trong các ảnh đã biết cỡ, tên đúng quy ước (<id>-<khung>.<đuôi>; ảnh món, ảnh bếp: <id>.jpg; ảnh món vẽ lại nền trắng: <id>.png)`,
              !!co && tenDung && !!KHUNG[tenKhung], goc)) continue;
      if (tachNen) {
        // Khung có thể khai "tach_nen" riêng (le, duoi) đè lên mục chung — như tao-co-anh.py (tach_nen_cua_khung).
        const tachNenKhung = { ...tachNen, ...(k.tach_nen ?? {}) };
        ok(`${noi}: "tach_nen" riêng của khung (nếu có) chỉ khai le, duoi`,
           k.tach_nen === undefined || (typeof k.tach_nen === 'object' && Object.keys(k.tach_nen).length > 0
             && Object.keys(k.tach_nen).every(x => x === 'le' || x === 'duoi')), JSON.stringify(k.tach_nen));
        // Ảnh tách nền không cắt: khung dựng quanh phần có hình, đúng cỡ điểm ảnh của ảnh gốc. Phần có hình không
        // lớn hơn ảnh gốc, nên khung không bao giờ rộng hơn khung dựng quanh CẢ ảnh gốc — bề rộng xuất vượt mức
        // đó là phóng to. (tao-co-anh.py còn kiểm sát hơn, theo đúng phần có hình.)
        const [rx, ry] = KHUNG[tenKhung];
        const rongToiDa = Math.ceil(Math.max(co[0] / (1 - 2 * tachNenKhung.le), co[1] / (1 - tachNenKhung.le - tachNenKhung.duoi) * rx / ry));
        ok(`${noi}: bề rộng lớn nhất ${Math.max(...k.rong)}px không vượt khung dựng quanh ảnh gốc (${rongToiDa}px) — không phóng to`,
           Array.isArray(k.rong) && k.rong.length >= 2 && Math.max(...k.rong) <= rongToiDa, JSON.stringify(k.rong));
        ok(`${noi}: ảnh tách nền không có điểm lấy nét (không cắt)`, k.fx === undefined && k.fy === undefined);
        // Dải trống ở đáy đủ chỗ cho nhãn: nhãn cao ~24px (chữ 13px, dòng 1,4, đệm 3px) và khung nhỏ nhất trên trang
        // rộng ~250px (thẻ hai cột ở màn 600px; ly signature ~170px khung 4:5) → dải ≥ 12 % chiều cao khung.
        // Ảnh thật (minhHoa false) không có nhãn nào: dải đáy chỉ cần bằng lề, để món nằm giữa khung.
        if (DANH_MUC_ANH[id]?.minhHoa !== false) {
          ok(`${noi}: dải trống ở đáy (duoi ${tachNenKhung.duoi}) ≥ 12 % chiều cao khung — nhãn "Ảnh minh họa" nằm dưới món, không đè lên món`,
             tachNenKhung.duoi >= 0.12 && tachNenKhung.le >= 0 && tachNenKhung.le <= 0.1, JSON.stringify(tachNenKhung));
        } else {
          ok(`${noi}: ảnh thật không nhãn — lề ${tachNenKhung.le} và dải đáy ${tachNenKhung.duoi} trong 0..0,1, dải đáy không nhỏ hơn lề`,
             tachNenKhung.le >= 0 && tachNenKhung.le <= 0.1 && tachNenKhung.duoi >= tachNenKhung.le && tachNenKhung.duoi <= 0.1,
             JSON.stringify(tachNenKhung));
        }
        if (ANH_MON.includes(id)) ok(`${noi}: ảnh món dựng đúng bốn bề rộng 160, 320, 480, 800 (ô lưới hai đến bốn cột, ô Bữa ăn cùng nhau 177 đến 230 px, tấm chi tiết 560 px)`,
          tenKhung === '1x1' && JSON.stringify(k.rong) === '[160,320,480,800]', JSON.stringify(k.rong));
      } else {
        const rongCat = Math.floor(rongVungCat(co, KHUNG[tenKhung]));
        ok(`${noi}: bề rộng lớn nhất ${Math.max(...k.rong)}px không vượt vùng cắt ${rongCat}px của ảnh gốc (không phóng to)`,
           Array.isArray(k.rong) && k.rong.length >= 2 && Math.max(...k.rong) <= rongCat, JSON.stringify(k.rong));
        ok(`${noi}: điểm lấy nét fx, fy nằm trong 0..1`, [k.fx ?? 0.5, k.fy ?? 0.5].every(v => typeof v === 'number' && v >= 0 && v <= 1), `${k.fx}, ${k.fy}`);
        if (ANH_MON.includes(id)) ok(`${noi}: ảnh món dựng đúng bốn bề rộng 160, 320, 480, 800 (ô lưới hai đến bốn cột, ô Bữa ăn cùng nhau 177 đến 230 px, tấm chi tiết 560 px)`,
          tenKhung === '1x1' && JSON.stringify(k.rong) === '[160,320,480,800]', JSON.stringify(k.rong));
      }
      // PageSpeed 14/12/2026: ô gói ở trang chủ rộng 104 / 128 px mà bản nhỏ nhất là 400 px. Luật cho MỌI ảnh phan-bo-*
      // đang đặt trên trang, cả ảnh khay chụp thêm về sau: khung 4x3 dựng 200, 320, 400, 640. Ngoại lệ duy nhất là
      // PHAN_BO_CHUA_BAN_NHO, phải giữ đúng [400, 640] — có lại file gốc và dựng được bản nhỏ thì xóa id khỏi danh sách đó.
      // Nằm ngoài if/else tách nền: ảnh dựng lại kiểu tách nền vẫn phải theo luật này.
      // Ảnh khay làm ảnh của bài kiến thức (vd. ảnh chính của bài 1, 15/12/2026): thêm đúng các cỡ của bài (CO_ANH_BAI),
      // không bớt cỡ nào của trang phần thịt — trình duyệt vẫn chọn theo sizes của từng trang.
      if (id.startsWith('phan-bo-') && danhSach.anh?.[id] && tenKhung === '4x3') {
        const ngoaiLe = PHAN_BO_CHUA_BAN_NHO.includes(id);
        const coBai = BAI_KIEN_THUC.flatMap(cacHinh).some(h => h.anh === id && h.khung === tenKhung);
        const mongRong = [...new Set([...(ngoaiLe ? [400, 640] : [200, 320, 400, 640]), ...(coBai ? CO_ANH_BAI : [])])].sort((a, b) => a - b);
        ok(ngoaiLe
             ? `${noi}: ảnh chưa có file gốc trên máy dựng giữ đúng 400, 640 (dựng được 200, 320 thì bỏ id khỏi PHAN_BO_CHUA_BAN_NHO)${coBai ? ', thêm cỡ của bài' : ''}`
             : `${noi}: ảnh phần bò dựng bốn bề rộng 200, 320, 400, 640 — ô gói trang chủ (104 / 128 px) không phải tải bản 400${coBai ? `; ảnh của bài kiến thức: thêm ${CO_ANH_BAI.join(', ')}` : ''}`,
           JSON.stringify(k.rong) === JSON.stringify(mongRong), `${JSON.stringify(k.rong)} (mong ${JSON.stringify(mongRong)})`);
      }
    }
  }
  for (const [id, cacKhung] of Object.entries(ANH_DA_DAT)) {
    ok(`${id}: danh-sach.json khai đúng các khung ${cacKhung.join(', ')}`,
       JSON.stringify(Object.keys(danhSach.anh?.[id]?.khung ?? {}).sort()) === JSON.stringify([...cacKhung].sort()), Object.keys(danhSach.anh?.[id]?.khung ?? {}).join(', '));
  }
});

// ===========================================================================
// File công khai: mọi .astro ngoài khu nội bộ (cùng danh sách với test-cong-khai-giao-dien.mjs).
const NOI_BO = ['pages/noi-bo/', 'components/kho/', 'layouts/Kho.astro', 'layouts/NoiBo.astro',
  'components/SucKhoeHeThong.astro', 'components/BanDoChucNang.astro', 'components/OTimChucNang.astro'];
const moiAstro = thu => readdirSync(join(SRC, thu), { withFileTypes: true }).flatMap(d => {
  const duong = thu ? `${thu}/${d.name}` : d.name;
  return d.isDirectory() ? moiAstro(duong) : d.name.endsWith('.astro') ? [duong] : [];
});
const congKhai = moiAstro('').filter(f => !NOI_BO.some(n => f.startsWith(n)));
/** Mọi chỗ gọi <Anh …> trong một file: { id, khung, khungNho, uuTien, nhanChung } — và idDong / altDong khi id,
 *  alt là biểu thức ({idAnh}, {m.ten}) thay vì chữ thẳng (chỉ ảnh món, id lấy từ ANH_CUA_MON). */
function choGoiAnh(nguon) {
  return [...mauCua(nguon).matchAll(/<Anh\b([\s\S]*?)\/>/g)].map(m => {
    const tt = ten => m[1].match(new RegExp(`\\b${ten}="([^"]*)"`))?.[1] ?? null;
    const dong = ten => m[1].match(new RegExp(`\\b${ten}=\\{([^}]*)\\}`))?.[1] ?? null;
    return { id: tt('id'), khung: tt('khung'), khungNho: tt('khungNho'), uuTien: /\buuTien\b/.test(m[1]), thayBang: tt('thayBang'), alt: tt('alt'),
             idDong: dong('id'), khungDong: dong('khung'), khungNhoDong: dong('khungNho'), altDong: dong('alt'), uuTienDong: dong('uuTien'),
             nhanChung: /\bnhanChung\b/.test(m[1]) };
  });
}
const goiAnh = congKhai.flatMap(f => choGoiAnh(doc(SRC, f)).map(g => ({ ...g, file: f })));
// Ảnh món: ThucDonO.astro (ô lưới) và TrangThucDon.astro (hàng Bộ sốt) gọi <Anh id={idAnh} khung="1x1"> với
// idAnh = ANH_CUA_MON[mã món]; từ 08/12/2026 cả BuaAnCungNhau.astro (ô món của trang chủ, idAnh do chonMonTrangChu
// của lib/mon-trang-chu.ts lấy từ ANH_CUA_MON).
const { ANH_CUA_MON } = await nap('anh.ts');
const goiAnhChuThang = goiAnh.filter(g => !g.idDong && !g.khungDong);
// Ảnh khay có tem cân, bảng ANH_GOI: hộp chi tiết của thẻ Mua thịt về (từ 30/12/2026, <Anh id={idKhay} khung="4x3" …> với
// idKhay = anhGoi(sanPham)) và ô gói của khối Mua thịt về trang chủ (U6c, 08/12/2026: idAnh do chonGoiTrangChu của
// lib/trang-chu.ts lấy bằng anhGoi).
const FILE_ANH_GOI = { 'components/MuaThitThe.astro': 'idKhay', 'components/MuaThitTrangChu.astro': 'idAnh' };
const laAnhGoi = g => !!g.idDong && FILE_ANH_GOI[g.file] === g.idDong;
const goiAnhGoi = goiAnh.filter(laAnhGoi);
// Miếng thịt trên nền đen, bảng ANH_THE: ảnh của thẻ và ảnh đầu của hộp chi tiết, idAnh = anhThe(sanPham).
const laAnhThe = g => g.file === 'components/MuaThitThe.astro' && g.idDong === 'idAnh';
const goiAnhThe = goiAnh.filter(laAnhThe);
// Bài kiến thức (/kien-thuc, 15/12/2026): HinhKienThuc.astro gọi <Anh id={hinh.anh} khung={hinh.khung} alt={hinh.alt}>, id và
// khung lấy từ file bài (BAI_KIEN_THUC của lib/kien-thuc.ts) — kiểm được qua cacHinh, như ANH_GOI ở trên.
const FILE_ANH_BAI = ['components/HinhKienThuc.astro'];
const laAnhBai = g => FILE_ANH_BAI.includes(g.file) && g.idDong === 'hinh.anh';
const goiAnhBai = goiAnh.filter(laAnhBai);
const hinhBai = BAI_KIEN_THUC.flatMap(cacHinh);
const goiAnhMon = goiAnh.filter(g => (g.idDong || g.khungDong) && !laAnhGoi(g) && !laAnhThe(g) && !laAnhBai(g));
/** Mọi chỗ gọi; chỗ gọi của trang Mua thịt về mở thành từng id của ANH_GOI, ANH_THE, chỗ gọi của bài kiến thức thành từng hình của bài. */
const goiAnhMo = goiAnh.flatMap(g => (laAnhGoi(g) ? Object.values(ANH_GOI).map(id => ({ ...g, id }))
  : laAnhThe(g) ? Object.values(ANH_THE).map(id => ({ ...g, id }))
  : laAnhBai(g) ? hinhBai.map(h => ({ ...g, id: h.anh, khung: h.khung })) : [g]));

await nhom('3 · ẢNH ĐÃ DỰNG KHỚP VỚI CHỖ DÙNG; KHÔNG ẢNH CHẾT, KHÔNG PNG GỐC', async () => {
  ok(`Trang công khai gọi <Anh> ở ${goiAnhChuThang.length} chỗ ghi id và khung bằng chữ thẳng (kiểm được)`,
     goiAnhChuThang.length >= 7 && goiAnhChuThang.every(g => g.id && g.khung), goiAnhChuThang.filter(g => !g.id || !g.khung).map(g => g.file).join(', '));
  // Ngoài thẻ Mua thịt về (kiểm ngay dưới), chỗ gọi bằng biểu thức chỉ được là ảnh món: ô lưới (ThucDonO.astro) và hàng Bộ sốt (TrangThucDon.astro) của trang
  // Thực đơn, id={idAnh} với const idAnh = ANH_CUA_MON[m.ma], khung "1x1" viết thẳng, alt={m.ten} (tên món của trang),
  // nhanChung (dòng chung thay nhãn trên ảnh); và ô món của trang chủ (BuaAnCungNhau.astro, từ 08/12/2026), id={idAnh}
  // từ chonMonTrangChu (ANH_CUA_MON), khung "1x1", alt="" (tên món đã là chữ của link: trình đọc màn hình đọc một lần),
  // nhanChung (dòng chung dưới các ô) — nhờ vậy khung của ảnh món đọc được từ ANH_CUA_MON.
  const FILE_ANH_MON_TD = ['components/ThucDonO.astro', 'components/TrangThucDon.astro'];
  const FILE_ANH_MON = [...FILE_ANH_MON_TD, 'components/BuaAnCungNhau.astro'];
  const anhMonTd = goiAnhMon.filter(g => FILE_ANH_MON_TD.includes(g.file));
  const anhMonTc = goiAnhMon.filter(g => g.file === 'components/BuaAnCungNhau.astro');
  ok(`Ngoài thẻ Mua thịt về, chỉ ThucDonO.astro, TrangThucDon.astro (alt={m.ten}) và BuaAnCungNhau.astro (alt="") gọi <Anh> bằng biểu thức, id={idAnh} khung="1x1" nhanChung (${goiAnhMon.length} chỗ)`,
     goiAnhMon.length === 3 && JSON.stringify(goiAnhMon.map(g => g.file).sort()) === JSON.stringify([...FILE_ANH_MON].sort())
       && goiAnhMon.every(g => g.idDong === 'idAnh' && g.khung === '1x1' && !g.khungDong && !g.khungNho && !g.khungNhoDong && g.nhanChung)
       && anhMonTd.every(g => g.altDong === 'm.ten') && anhMonTc.length === 1 && anhMonTc[0].alt === '' && !anhMonTc[0].altDong
       && FILE_ANH_MON_TD.every(f => /const idAnh = ANH_CUA_MON\[m\.ma\];/.test(doc(SRC, f))
         && /import \{ ANH_CUA_MON(?:, GHI_ANH_MON_MINH_HOA)?(?:, nhomGhiAnhMinhHoa)? \} from '\.\.\/lib\/anh'/.test(doc(SRC, f)))
       && /\{cacO\.map\(\(\{ mon, nhomMa, idAnh \}\) =>/.test(doc(SRC, 'components', 'BuaAnCungNhau.astro'))
       && /const idAnh = ANH_CUA_MON\[ma\];/.test(doc(SRC, 'lib', 'mon-trang-chu.ts')),
     goiAnhMon.map(g => `${g.file}: id={${g.idDong}} khung=${g.khung} alt=${g.altDong ? `{${g.altDong}}` : JSON.stringify(g.alt)} ${g.nhanChung ? 'nhanChung' : ''}`).join(' | '));
  ok('Chỗ gọi bằng biểu thức còn lại: HAI chỗ dùng bảng ANH_GOI — hộp chi tiết của MuaThitThe.astro (idKhay = anhGoi(sanPham)) và ô gói trang chủ MuaThitTrangChu.astro (idAnh từ chonGoiTrangChu, bằng anhGoi; alt="", không tải ngay) — và HAI chỗ dùng bảng ANH_THE ở MuaThitThe.astro (idAnh = anhThe(sanPham): thẻ, hộp); khung "4x3" chữ thẳng, không khung nhỏ, không hình thay',
     goiAnh.filter(g => g.idDong || g.khungDong).length === goiAnhMon.length + goiAnhGoi.length + goiAnhThe.length + goiAnhBai.length
       && goiAnhGoi.length === 2 && JSON.stringify(goiAnhGoi.map(g => g.file).sort()) === JSON.stringify(Object.keys(FILE_ANH_GOI).sort()) && goiAnhThe.length === 2
       && [...goiAnhGoi, ...goiAnhThe].every(g => g.khung === '4x3' && !g.khungNho && !g.khungNhoDong && !g.thayBang)
       && /const idKhay = anhGoi\(sanPham\);/.test(doc(SRC, 'components', 'MuaThitThe.astro')) && /const idAnh = anhThe\(sanPham\);/.test(doc(SRC, 'components', 'MuaThitThe.astro'))
       && goiAnhGoi.some(g => g.file === 'components/MuaThitTrangChu.astro' && g.alt === '' && !g.altDong && !g.uuTien && !g.uuTienDong)
       && /\{khoi\.oGoi\.map\(\(\{ sanPham, idAnh, goiGia, motGoi \}\) =>/.test(doc(SRC, 'components', 'MuaThitTrangChu.astro'))
       && /const idAnh = anhGoi\(sp\);/.test(doc(SRC, 'lib', 'trang-chu.ts')),
     goiAnhGoi.map(g => `${g.file}: id={${g.idDong}} khung=${g.khung} khungNho=${g.khungNho} thayBang=${g.thayBang}`).join(' | '));
  ok('Bài kiến thức: đúng MỘT chỗ gọi, HinhKienThuc.astro, id={hinh.anh} khung={hinh.khung} alt={hinh.alt}; uuTien={uuTien} (chỉ ảnh chính của bài, xem dưới), không bỏ nhãn (nhanChung), không khung nhỏ, không hình thay',
     goiAnhBai.length === 1 && goiAnhBai.every(g => g.khungDong === 'hinh.khung' && g.altDong === 'hinh.alt' && !g.khung && g.uuTienDong === 'uuTien'
       && !g.nhanChung && !g.khungNho && !g.khungNhoDong && !g.thayBang),
     goiAnhBai.map(g => `${g.file}: id={${g.idDong}} khung={${g.khungDong}} alt={${g.altDong}}`).join(' | '));
  const nhanChungNgoai = goiAnh.filter(g => g.nhanChung && !FILE_ANH_MON.includes(g.file));
  ok('Chỉ ảnh món (trang Thực đơn và ô món của trang chủ) bỏ nhãn trên ảnh (nhanChung) — mọi ảnh khác vẫn tự gắn "Ảnh minh họa"', nhanChungNgoai.length === 0,
     nhanChungNgoai.map(g => `${g.file}: ${g.id}`).join(' | '));
  const dung = new Set([
    ...goiAnhChuThang.flatMap(g => [`${g.id} ${g.khung}`, ...(g.khungNho ? [`${g.id} ${g.khungNho}`] : [])]),
    ...(goiAnhMon.length ? Object.values(ANH_CUA_MON).map(id => `${id} 1x1`) : []),
    ...goiAnhGoi.flatMap(g => Object.values(ANH_GOI).map(id => `${id} ${g.khung}`)),
    ...goiAnhThe.flatMap(g => Object.values(ANH_THE).map(id => `${id} ${g.khung}`)),
    ...(goiAnhBai.length ? hinhBai.map(h => `${h.anh} ${h.khung}`) : []),
  ]);
  const daDung = new Set(Object.entries(ANH_TAO_SAN).flatMap(([id, k]) => Object.keys(k).map(ten => `${id} ${ten}`)));
  const chuaDung = [...dung].filter(d => !daDung.has(d));
  const chet = [...daDung].filter(d => !dung.has(d));
  ok(`Khung nào component gọi thì đã dựng cỡ (${dung.size} khung) — không chỗ nào rơi về khung đồ họa`, chuaDung.length === 0, chuaDung.join(' | '));
  ok(`Khung nào đã dựng thì có component gọi (${daDung.size} khung) — không file ảnh chết trong repo`, daDung.size > 0 && chet.length === 0, chet.join(' | '));
  const mong = Object.entries(ANH_DA_DAT).flatMap(([id, k]) => k.map(ten => `${id} ${ten}`)).sort();
  ok('anh-tao-san.ts có đúng các ảnh và khung đang đặt trên trang', JSON.stringify([...daDung].sort()) === JSON.stringify(mong), [...daDung].sort().join(' | '));
  for (const [id, cacKhung] of Object.entries(ANH_TAO_SAN)) for (const [ten, co] of Object.entries(cacKhung)) {
    const [rx, ry] = KHUNG[ten] ?? [0, 1];
    ok(`${id} ${ten}: cỡ ${co.rong} × ${co.cao} đúng tỷ lệ khung, bề rộng lớn nhất là cỡ cuối trong danh sách`,
       Math.abs(co.cao - co.rong * ry / rx) <= 1 && co.rong === co.cac.at(-1) && co.cac.length >= 2, JSON.stringify(co));
  }
  const tep = existsSync(join(WEB, 'public', 'anh')) ? readdirSync(join(WEB, 'public', 'anh')) : [];
  const la = tep.filter(f => !/\.(avif|webp)$/.test(f));
  ok(`web/public/anh chỉ có .avif và .webp (${tep.length} file) — không PNG gốc, không file tạm`, tep.length > 0 && la.length === 0, la.join(', '));
  // Dung lượng: mỗi file ≤ 300 KB, cả thư mục ≤ 8 MB (đợt ảnh món 07/12/2026 thay bộ ảnh cũ, không làm thư mục phình ra).
  const coTep = tep.map(f => [f, statSync(join(WEB, 'public', 'anh', f)).size]);
  const tong = coTep.reduce((t, [, n]) => t + n, 0);
  const to = coTep.filter(([, n]) => n > 300 * 1024);
  ok(`web/public/anh: mỗi file ≤ 300 KB`, to.length === 0, to.map(([f, n]) => `${f} ${Math.round(n / 1024)} KB`).join(', '));
  ok(`web/public/anh: cả thư mục ${(tong / 1024 / 1024).toFixed(2).replace('.', ',')} MB ≤ 8 MB`, tong <= 8 * 1024 * 1024, String(tong));
  const cu = tep.filter(f => TIEN_TO_DA_BO.test(f));
  ok('web/public/anh: không còn file của ảnh cũ đã bỏ (mon-… của cuốn menu bản sáng, uong-…, sot-cham)', cu.length === 0, cu.slice(0, 6).join(', '));
  const gitPng = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'web/public/anh', 'web/cong-cu/anh'], { cwd: GOC, encoding: 'utf8' })
    .split('\n').filter(f => /\.(png|jpe?g)$/i.test(f));
  ok('Git không thấy ảnh gốc (PNG, JPG) nào trong web/public/anh và web/cong-cu/anh', gitPng.length === 0, gitPng.join(', '));

  // Thư mục ảnh của bài kiến thức (24/12/2026): chỉ ảnh "bai-…", cùng luật file, trần 8 MB riêng; ảnh "bai-…" không nằm ở public/anh.
  const THU_MUC_BAI = join(WEB, 'public', 'anh-bai');
  const tepBai = existsSync(THU_MUC_BAI) ? readdirSync(THU_MUC_BAI) : [];
  ok(`web/public/anh-bai chỉ có .avif và .webp của ảnh "bai-…" (${tepBai.length} file)`, tepBai.length > 0 && tepBai.every(f => /^bai-[a-z0-9-]+-\d+x\d+-\d+\.(avif|webp)$/.test(f)),
     tepBai.filter(f => !/^bai-[a-z0-9-]+-\d+x\d+-\d+\.(avif|webp)$/.test(f)).join(', '));
  ok('web/public/anh không có file của ảnh "bai-…" (ảnh bài ở thư mục riêng)', !tep.some(f => f.startsWith('bai-')), tep.filter(f => f.startsWith('bai-')).join(', '));
  const coTepBai = tepBai.map(f => [f, statSync(join(THU_MUC_BAI, f)).size]);
  const tongBai = coTepBai.reduce((t, [, n]) => t + n, 0);
  ok('web/public/anh-bai: mỗi file ≤ 300 KB', coTepBai.every(([, n]) => n <= 300 * 1024), coTepBai.filter(([, n]) => n > 300 * 1024).map(([f]) => f).join(', '));
  ok(`web/public/anh-bai: cả thư mục ${(tongBai / 1024 / 1024).toFixed(2).replace('.', ',')} MB ≤ 8 MB (trần riêng)`, tongBai <= 8 * 1024 * 1024, String(tongBai));
  ok('lib/anh.ts: thuMucAnh đưa id "goi-…" vào /anh-goi/, id "bai-…" vào /anh-bai/, id khác vào /anh/; duongDanAnh dùng thuMucAnh',
     /export function thuMucAnh\(id: IdAnh\): 'anh' \| 'anh-bai' \| 'anh-goi' \{\s*if \(id\.startsWith\('goi-'\)\) return 'anh-goi';\s*return id\.startsWith\('bai-'\) \? 'anh-bai' : 'anh';/.test(doc(SRC, 'lib', 'anh.ts'))
       && /return `\/\$\{thuMucAnh\(id\)\}\/\$\{id\}-\$\{khung\}-\$\{rong\}\.\$\{duoi\}`;/.test(doc(SRC, 'lib', 'anh.ts')));
  ok('tao-co-anh.py: id "bai-…" xuất vào public/anh-bai, trần 8 MB tính riêng từng thư mục',
     /THU_MUC_RA_BAI = THU_MUC_WEB \/ 'public' \/ 'anh-bai'/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py'))
       && /TIEN_TO_ANH_BAI = 'bai-'/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py'))
       && /for ten, t in tong\.items\(\):\s*if t > TOI_DA_TONG:/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py')));
  const gitPngBai = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'web/public/anh-bai'], { cwd: GOC, encoding: 'utf8' })
    .split('\n').filter(f => f && !/\.(avif|webp)$/.test(f));
  ok('Git chỉ thấy .avif và .webp trong web/public/anh-bai', gitPngBai.length === 0, gitPngBai.join(', '));

  // Thư mục ảnh gói của trang Mua thịt về (30/12/2026): chỉ ảnh "goi-…", cùng luật file, trần 8 MB riêng.
  const THU_MUC_GOI = join(WEB, 'public', 'anh-goi');
  const tepGoi = existsSync(THU_MUC_GOI) ? readdirSync(THU_MUC_GOI) : [];
  const dungTenGoi = f => /^goi-[a-z0-9-]+-\d+x\d+-\d+\.(avif|webp)$/.test(f);
  ok(`web/public/anh-goi chỉ có .avif và .webp của ảnh "goi-…" (${tepGoi.length} file)`, tepGoi.length > 0 && tepGoi.every(dungTenGoi), tepGoi.filter(f => !dungTenGoi(f)).join(', '));
  ok('web/public/anh và web/public/anh-bai không có file của ảnh "goi-…"', ![...tep, ...tepBai].some(f => f.startsWith('goi-')));
  const coTepGoi = tepGoi.map(f => [f, statSync(join(THU_MUC_GOI, f)).size]);
  const tongGoi = coTepGoi.reduce((t, [, n]) => t + n, 0);
  ok('web/public/anh-goi: mỗi file ≤ 300 KB', coTepGoi.every(([, n]) => n <= 300 * 1024), coTepGoi.filter(([, n]) => n > 300 * 1024).map(([f]) => f).join(', '));
  ok(`web/public/anh-goi: cả thư mục ${(tongGoi / 1024 / 1024).toFixed(2).replace('.', ',')} MB ≤ 8 MB (trần riêng)`, tongGoi <= 8 * 1024 * 1024, String(tongGoi));
  ok('tao-co-anh.py: id "goi-…" xuất vào public/anh-goi',
     /THU_MUC_RA_GOI = THU_MUC_WEB \/ 'public' \/ 'anh-goi'/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py')) && /TIEN_TO_ANH_GOI = 'goi-'/.test(doc(WEB, 'cong-cu', 'anh', 'tao-co-anh.py')));
  const gitPngGoi = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'web/public/anh-goi'], { cwd: GOC, encoding: 'utf8' })
    .split('\n').filter(f => f && !/\.(avif|webp)$/.test(f));
  ok('Git chỉ thấy .avif và .webp trong web/public/anh-goi', gitPngGoi.length === 0, gitPngGoi.join(', '));
});

// ===========================================================================
/** Độ sáng tương đối và tỷ lệ tương phản theo WCAG 2.2; màu là [r, g, b] 0–255. */
const doSang = ([r, g, b]) => {
  const k = [r, g, b].map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
};
const tuongPhan = (a, b) => { const [s, t] = [doSang(a), doSang(b)].sort((x, y) => y - x); return (s + 0.05) / (t + 0.05); };
const TRANG = [255, 255, 255], DEN = [0, 0, 0], NEN_NHAT = [244, 244, 244];   // bảng 22/10/2026: --kem, --than, --kem-sau

await nhom('4 · NHÃN "ẢNH MINH HỌA": TỰ GẮN, ĐỦ BA THỨ TIẾNG, ĐỌC ĐƯỢC TRÊN MỌI VÙNG ẢNH', async () => {
  const anh = doc(SRC, 'components', 'Anh.astro');
  ok('Anh.astro: ảnh minh họa thì có <figcaption class="chu-thich-anh"> ngay trong <figure> của ảnh — trừ khi nơi gọi ghi nhanChung (dòng chung của trang Thực đơn)',
     /\{minhHoa && <figcaption class="chu-thich-anh">\{t\.anhMinhHoa\}<\/figcaption>\}/.test(anh) && /const minhHoa = DANH_MUC_ANH\[id\]\.minhHoa && !nhanChung;/.test(anh)
       && /nhanChung = false/.test(anh));
  ok('Nhãn đủ ba thứ tiếng: "Ảnh minh họa" · "Illustrative image" · "연출 이미지"',
     chu('vi').anhMinhHoa === 'Ảnh minh họa' && chu('en').anhMinhHoa === 'Illustrative image' && chu('ko').anhMinhHoa === '연출 이미지',
     NGON_NGU.map(nn => chu(nn).anhMinhHoa).join(' · '));

  const ck = boChuThichCss(doc(SRC, 'styles', 'cong-khai.css'));
  const nhan = ck.match(/\.ck \.chu-thich-anh\s*\{([^}]*)\}/)?.[1] ?? '';
  const co = nhan.match(/font-size:\s*(?:(\d+)px|var\(--co-(ti|nho)\))/);
  const coPx = co ? (co[1] ? Number(co[1]) : co[2] === 'ti' ? 13 : 14) : 0;
  ok(`Nhãn: cỡ chữ ${coPx}px — không dưới sàn 13px của trang công khai`, coPx >= 13, nhan.trim().replace(/\s+/g, ' '));
  const nen = nhan.match(/background:\s*rgba\(\s*0,\s*0,\s*0,\s*(0?\.\d+|1)\s*\)/);
  const doDuc = nen ? Number(nen[1]) : 0;
  ok('Nhãn: chữ trắng trên nền đen có độ trong (màu của bảng), nằm tuyệt đối trong khung ảnh',
     /color:\s*var\(--kem\)/.test(nhan) && !!nen && /position:\s*absolute/.test(nhan), nhan.trim().replace(/\s+/g, ' '));
  // Vùng ảnh phía sau nhãn có thể sáng tới đâu cũng được — tệ nhất là trắng tinh. Nền nhãn pha lên vùng đó:
  const tren = mau => DEN.map((v, i) => v * doDuc + mau[i] * (1 - doDuc));
  const [trenTrang, trenXam] = [tuongPhan(TRANG, tren(TRANG)), tuongPhan(TRANG, tren(NEN_NHAT))];
  ok(`Nhãn đọc được trên mọi vùng ảnh: trên vùng trắng tinh ${trenTrang.toFixed(2).replace('.', ',')} : 1, trên vùng xám nhạt F4 ${trenXam.toFixed(2).replace('.', ',')} : 1 (cần ≥ 4,5 : 1)`,
     trenTrang >= 4.5 && trenXam >= 4.5, `độ đục của nền nhãn: ${doDuc}`);

  const tuViet = congKhai.filter(f => f !== 'components/Anh.astro' && /["'`(]\/anh(?:-bai|-goi)?\//.test(mauCua(doc(SRC, f))));
  ok('Không component công khai nào tự viết đường dẫn /anh/…, /anh-bai/…, /anh-goi/… — ảnh chỉ đi qua <Anh> (nhãn không thể bị quên)', tuViet.length === 0, tuViet.join(', '));
  ok('Anh.astro: ảnh ưu tiên tải ngay (eager, fetchpriority="high"), mọi ảnh khác lazy; luôn có width, height, alt',
     /loading=\{uuTien \? 'eager' : 'lazy'\}/.test(anh) && /fetchpriority=\{uuTien \? 'high' : 'auto'\}/.test(anh)
       && /width=\{lon\.rong\}/.test(anh) && /height=\{lon\.cao\}/.test(anh) && /alt=\{alt \?\? altAnh\(id, ngonNgu\)\}/.test(anh));
  // Bốn chỗ gọi ảnh ưu tiên, mỗi trang tối đa một ảnh tải ngay: trang chủ là ảnh thật dau-trang-ban-nuong (14/12/2026,
  // thay dau-trang-cat-bo của 07/12/2026, ảnh đó thay hero-vi-gas; luôn); trang Thực đơn là ảnh
  // của ô món ĐẦU TIÊN có ảnh — ThucDonO nhận uuTien từ TrangThucDon, nơi chỉ đúng một mã món (monUuTien) được bật, hàng
  // Bộ sốt không bao giờ tải ngay; trang Mua thịt về là ảnh màn đầu goi-dau-trang (từ 30/12/2026, trước đó là ảnh của thẻ đầu
  // tiên), mọi ảnh thẻ lazy — đếm trên trang dựng: thu-day-du nhóm 12. Trang bài kiến thức (15/12/2026): ảnh chính của bài, ngay dưới
  // tiêu đề và đoạn mở đầu (phần tử LCP trên điện thoại) — HinhKienThuc nhận uuTien, TrangBaiKienThuc chỉ bật cho anhChinh,
  // hình trong thân bài lazy.
  const uuTien = goiAnh.filter(g => g.uuTien);
  const trangBai = doc(SRC, 'components', 'TrangBaiKienThuc.astro');
  const trangMua = doc(SRC, 'components', 'TrangMuaThitVe.astro');
  const tdNguon = doc(SRC, 'components', 'TrangThucDon.astro');
  ok('Bốn chỗ gọi ảnh ưu tiên (uuTien), mỗi trang tối đa một ảnh: dau-trang-ban-nuong trong KhoiMoDau.astro (luôn); ô món ThucDonO.astro (uuTien={uuTien}); ảnh màn đầu goi-dau-trang của TrangMuaThitVe.astro (luôn); hình của bài HinhKienThuc.astro (uuTien={uuTien})',
     uuTien.length === 4 && uuTien.some(g => g.id === 'dau-trang-ban-nuong' && g.file === 'components/KhoiMoDau.astro' && g.uuTienDong === null)
       && uuTien.some(g => g.file === 'components/HinhKienThuc.astro' && g.uuTienDong === 'uuTien')
       && uuTien.some(g => g.file === 'components/ThucDonO.astro' && g.uuTienDong === 'uuTien')
       && uuTien.some(g => g.id === 'goi-dau-trang' && g.file === 'components/TrangMuaThitVe.astro' && g.uuTienDong === 'true')
       && (trangMua.match(/uuTien=/g) ?? []).length === 1,
     uuTien.map(g => `${g.file}: ${g.id ?? g.idDong} uuTien=${g.uuTienDong ?? 'true'}`).join(' | '));
  ok('TrangBaiKienThuc.astro: chỉ ảnh chính của bài được uuTien (<HinhKienThuc hinh={bai.anhChinh} uuTien />), hình trong thân bài không',
     trangBai.includes('<HinhKienThuc hinh={bai.anhChinh} uuTien />') && trangBai.includes('<HinhKienThuc hinh={k.hinh} />')
       && (trangBai.match(/<HinhKienThuc\b/g) ?? []).length === 2 && (trangBai.match(/\buuTien\b/g) ?? []).length === 1);
  // Từ 0143 (26/12/2026) có khối Giá bò đứng trước thì ô món nằm dưới màn đầu: không ảnh nào tải ngay.
  ok('TrangThucDon.astro: chỉ món đầu tiên có ảnh được uuTien (monUuTien; có khối Giá bò thì không món nào), hàng Bộ sốt không uuTien',
     tdNguon.includes('const monUuTien = coGiaBo ? null : td.monAn.flatMap(n => n.mon).find(m => !!ANH_CUA_MON[m.ma])?.ma ?? null;')
       && tdNguon.includes('<ThucDonO mon={m} ngonNgu={ngonNgu} uuTien={m.ma === monUuTien} />')
       && (tdNguon.match(/uuTien=/g) ?? []).length === 1);
});

// ===========================================================================
await nhom('5 · QUYẾT ĐỊNH CỦA KHÁNH (11/10/2026, 07/12/2026): THẺ BÒ TẠI QUẦY, CÂU CHÍNH, THỨ TỰ KHỐI, ẢNH THẬT MÀN ĐẦU, ẢNH BỮA ĂN', async () => {
  const lopCua = (file, mauMo) => mauCua(doc(SRC, 'components', file)).match(mauMo)?.[1] ?? '';
  // Hướng A (07/12/2026): dải tối "Quầy chọn bò" và dải đỏ "Đi đông người" rời trang chủ — bản mẫu Khánh duyệt không có.
  const trangChuNguon = mauCua(doc(SRC, 'components', 'TrangRaMat.astro'));
  ok('Trang chủ không còn dải tối "Quầy chọn bò" và dải đỏ "Đi đông người": QuayChonBo.astro, DiCungNhom.astro đã xoá, TrangRaMat không gọi',
     !existsSync(join(SRC, 'components', 'QuayChonBo.astro')) && !existsSync(join(SRC, 'components', 'DiCungNhom.astro'))
       && !/QuayChonBo|DiCungNhom|\bbe-toi\b|\bbe-do\b/.test(trangChuNguon));
  // Bản mẫu A (07/12/2026): "Bò tại quầy" là khối cuối của trang Thực đơn, một thẻ trắng .the trên nền kem của trang
  // (div.td be-kem) — không còn dải tối. Thẻ không bao giờ có giá (ThucDonNhom khongGia).
  const tdMau = mauCua(doc(SRC, 'components', 'TrangThucDon.astro'));
  const boTaiQuay = tdMau.match(/<section id="bo-tai-quay" class="([^"]*)"/)?.[1] ?? '';
  const theQuay = tdMau.slice(tdMau.indexOf('<section id="bo-tai-quay"')).match(/<div class="([^"]*)"/g)?.slice(0, 2) ?? [];
  ok('Thực đơn, "Bò tại quầy": thẻ trắng .the td-quay trong khung, trên nền kem của trang (div.td be-kem) — không còn dải tối',
     !/\bbe-toi\b/.test(boTaiQuay) && JSON.stringify(theQuay) === JSON.stringify(['<div class="khung"', '<div class="the td-quay"'])
       && /<div class="td be-kem">/.test(tdMau) && !/\bbe-toi\b/.test(tdMau), `${boTaiQuay} · ${theQuay.join(' ')}`);
  ok('Thực đơn, "Bò tại quầy": nhóm bò trong thẻ không bao giờ có giá (ThucDonNhom … khongGia)',
     /<ThucDonNhom nhom=\{n\} ngonNgu=\{ngonNgu\} ghiChu=\{c\.ghiTaiQuay\} khongGia \/>/.test(tdMau));
  ok('"Cả bữa" vẫn bề mặt be-kem-dam (nền kem đậm) — khối duy nhất khác nền của trang chủ',
     /\bbe-kem-dam\b/.test(lopCua('BuaAnCungNhau.astro', /<section class="([^"]*)"[^>]*aria-labelledby="bacn-tieu-de"/)));
  // Bảng 22/10/2026, đen làm điểm nhấn (QĐ4 ngày 25/10/2026): cả hai dải chân trang là bề mặt đen. Đầu trang trắng
  // từ 07/12/2026 (bản mẫu A Khánh duyệt) — bề mặt be-trang, như thanh điều hướng đáy. Chữ, nút, vòng focus đổi theo
  // biến của bề mặt, không viết màu riêng.
  const dauTrang = mauCua(doc(SRC, 'components', 'DauTrang.astro')).match(/<header class="([^"]*)"/)?.[1] ?? '';
  const chanTrang = mauCua(doc(SRC, 'components', 'ChanTrang.astro'));
  const [ctChinh, ctDay] = [/<div class="(ct-chinh[^"]*)"/, /<div class="(ct-day[^"]*)"/].map(m => chanTrang.match(m)?.[1] ?? '');
  ok('Hai dải chân trang (ChanTrang.astro: ct-chinh, ct-day) là bề mặt đen be-toi',
     [ctChinh, ctDay].every(l => /\bbe-toi\b/.test(l) && !/\bbe-(?:do|kem|trang)/.test(l)), `${ctChinh} · ${ctDay}`);
  ok('Đầu trang (DauTrang.astro) là bề mặt trắng be-trang (bản mẫu A, 07/12/2026)',
     /\bbe-trang\b/.test(dauTrang) && !/\bbe-(?:do|kem|toi)/.test(dauTrang), dauTrang);

  // Câu chính — câu chính cho khách của THUONG-HIEU.md, Khánh đưa lên màn đầu ngày 12/11/2026 (thay câu "Chọn phần
  // bò bạn thích…" của brief 06/10/2026). Chép tay, kể cả dấu cách không ngắt ( ) đang giữ "rành bò",
  // "giá trước", "먼저 확인하세요" trên một dòng.
  const CAU_CHINH = {
    vi: 'Không cần rành bò. Chọn theo gu, thấy giá trước.',
    en: 'No need to be a beef expert. Pick what you like, see the price first.',
    ko: '소고기를 잘 몰라도 괜찮아요. 취향대로 고르고, 가격은 먼저 확인하세요.',
  };
  for (const nn of NGON_NGU) ok(`[${nn}] Câu chính của trang chủ đúng từng chữ (Khánh, 12/11/2026): "${CAU_CHINH[nn].replaceAll(' ', ' ')}"`, chu(nn).cauChinh === CAU_CHINH[nn], chu(nn).cauChinh);
  const kmdNguon = doc(SRC, 'components', 'KhoiMoDau.astro');
  ok('KhoiMoDau.astro: câu chính là <h1> của trang chủ — t.cauChinh tách theo câu, mỗi câu một khối, câu sau màu nhấn',
     kmdNguon.includes('const cauChinh = t.cauChinh.split(/(?<=[.!?])\\s+/u);')
       && kmdNguon.includes(`<h1 id="kmd-tieu-de"><span class="hieu">{t.dongHieu}</span><span class="an-chu">.</span>{' '}{cauChinh.map((cau, i) => <>{i > 0 && ' '}<span class:list={['kmd-cau', { 'kmd-cau-nhan': i > 0 }]}>{cau}</span></>)}</h1>`));
  for (const nn of NGON_NGU) ok(`[${nn}] Câu chính có đúng hai câu (hai dòng của h1)`, chu(nn).cauChinh.split(/(?<=[.!?])\s+/u).length === 2, chu(nn).cauChinh);
  // Tagline: dải đỏ dưới hai ảnh minh họa của màn đầu rời trang cùng hai ảnh (07/12/2026); tagline còn đúng một chỗ, dòng hiệu
  // của khối ba bước — mắt thấy và trình đọc màn hình đọc một lần.
  const kmdMau = mauCua(kmdNguon);
  const baBuoc = mauCua(doc(SRC, 'components', 'BaBuoc.astro'));
  ok('KhoiMoDau.astro: không còn dải tagline (kmd-khau-hieu) và hai chú thích có số của hai ảnh minh họa cũ (kmd-chu-anh, t.anhQuay, t.anhNuong)',
     !/kmd-khau-hieu|kmd-chu-anh|anhQuay|anhNuong|khauHieu/.test(kmdNguon) && NGON_NGU.every(nn => chu(nn).anhQuay === undefined && chu(nn).anhNuong === undefined));
  ok('BaBuoc.astro: dòng hiệu đọc tagline (THUONG_HIEU.khauHieu, lang="en"), không aria-hidden — đây là lần đọc duy nhất',
     /<p class="hieu"><span lang="en">\{THUONG_HIEU\.khauHieu\}<\/span><\/p>/.test(baBuoc));

  const trangChu = mauCua(doc(SRC, 'components', 'TrangRaMat.astro'));
  const thuTu = [...trangChu.matchAll(/<(KhoiMoDau|BaBuoc|QuayChonBo|BuaAnCungNhau|DiCungNhom|MuaThitTrangChu|LenTang3|NhanKhay|CauHoi)\b/g)].map(m => m[1]);
  ok('Trang chủ (hướng A) đủ khối theo thứ tự: màn đầu → cả bữa → ba bước → mua thịt về (chỉ khi trang đó nhận đơn, U6c) → tầng 3 → cách đọc nhãn khay (gấp) → câu hỏi (sau đó là chân trang)',
     thuTu.join(' ') === 'KhoiMoDau BuaAnCungNhau BaBuoc MuaThitTrangChu LenTang3 NhanKhay CauHoi', thuTu.join(' '));

  const o = (id, file) => goiAnh.some(g => g.id === id && g.file === `components/${file}`);
  // Khối "Cả bữa, cho cả bàn" (08/12/2026): chỉ ảnh món của các ô (biểu thức, xem nhóm 3) — ảnh bữa ăn mon-an-chia-se
  // rời trang chủ, thành ảnh dự phòng: không component nào gọi.
  ok('Khối "Cả bữa, cho cả bàn" (BuaAnCungNhau.astro) không còn ảnh cố định nào; mon-an-chia-se không component nào gọi (ảnh dự phòng)',
     !goiAnh.some(g => g.file === 'components/BuaAnCungNhau.astro' && g.id) && !goiAnh.some(g => g.id === 'mon-an-chia-se')
       && !o('mon-an-chia-se', 'BuaAnCungNhau.astro'),
     goiAnh.filter(g => g.id === 'mon-an-chia-se' || (g.file === 'components/BuaAnCungNhau.astro' && g.id)).map(g => `${g.file}: ${g.id}`).join(' | '));
  // Ba ảnh minh họa rời trang chủ ngày 07/12/2026 — thành ảnh dự phòng: không component nào gọi.
  ok('hero-vi-gas, bo-van-mo-can, bua-an-cung-ban không còn component nào gọi (ảnh dự phòng)',
     !goiAnh.some(g => ['hero-vi-gas', 'bo-van-mo-can', 'bua-an-cung-ban'].includes(g.id)),
     goiAnh.filter(g => ['hero-vi-gas', 'bo-van-mo-can', 'bua-an-cung-ban'].includes(g.id)).map(g => `${g.file}: ${g.id}`).join(' | '));
  // Màn đầu hướng A (07/12/2026): MỘT ảnh thật của bếp, ảnh tải ngay duy nhất của trang chủ — dải 5:2 trên điện thoại, 4:5 từ 600px.
  const anhManDau = goiAnh.filter(g => g.file === 'components/KhoiMoDau.astro');
  ok('Màn đầu: đúng một ảnh — dau-trang-ban-nuong (4:5, dải 5:2 dưới 600px, ưu tiên), ảnh thật (minhHoa false, không nhãn)',
     anhManDau.length === 1 && anhManDau[0].id === 'dau-trang-ban-nuong' && anhManDau[0].khung === '4x5' && anhManDau[0].khungNho === '5x2'
       && anhManDau[0].uuTien && DANH_MUC_ANH['dau-trang-ban-nuong']?.minhHoa === false,
     anhManDau.map(g => `${g.id} ${g.khung}/${g.khungNho} ${g.uuTien ? 'uuTien' : ''} ${g.thayBang}`).join(' | '));
  // Trang chủ không còn ảnh minh họa cố định nào (08/12/2026): năm ảnh AI quay-chon-bo, hero-vi-gas, bo-van-mo-can,
  // mon-an-chia-se, bua-an-cung-ban đều rời trang chủ; ảnh món của các ô đi qua ANH_CUA_MON (nhóm 3), cùng dòng chung.
  const fileTrangChu = ['KhoiMoDau', 'BuaAnCungNhau', 'BaBuoc', 'LenTang3', 'NhanKhay', 'CauHoi', 'TrangRaMat'].map(c => `components/${c}.astro`);
  const minhHoaTrangChu = goiAnh.filter(g => fileTrangChu.includes(g.file) && g.id && DANH_MUC_ANH[g.id]?.minhHoa);
  ok('Trang chủ: không ảnh minh họa cố định nào; năm ảnh quay-chon-bo, hero-vi-gas, bo-van-mo-can, mon-an-chia-se, bua-an-cung-ban không còn ở trang chủ',
     minhHoaTrangChu.length === 0
       && !goiAnh.some(g => fileTrangChu.includes(g.file) && ['quay-chon-bo', 'hero-vi-gas', 'bo-van-mo-can', 'mon-an-chia-se', 'bua-an-cung-ban'].includes(g.id)),
     minhHoaTrangChu.map(g => `${g.file}: ${g.id}`).join(' | '));
  const anhTrangThucDon = goiAnh.filter(g => /^components\/(?:TrangThucDon|ThucDon\w+)\.astro$/.test(g.file));
  ok('Trang Thực đơn chỉ có ảnh món (ANH_CUA_MON), không ảnh không khí nào',
     anhTrangThucDon.length > 0 && anhTrangThucDon.every(g => g.idDong === 'idAnh' && !g.id),
     anhTrangThucDon.map(g => `${g.file}: ${g.id ?? `{${g.idDong}}`}`).join(' | '));

  // Đến Beeftown, "Ba bước tới bàn" (bản mẫu A6, 07/12/2026): bước 1 và 2 là ảnh chụp thật của quán; bước 3 chỉ có chữ tới
  // 12/12/2026, rồi ảnh tủ thịt thật quay-tu-thit. Không ảnh AI, không hình vẽ giữ chỗ nào trên trang.
  const den = mauCua(doc(SRC, 'components', 'TrangDenBeeftown.astro'));
  const anhDen = goiAnh.filter(g => g.file === 'components/TrangDenBeeftown.astro');
  const buocDen = den.match(/<li class="db-muc the">[\s\S]*?<\/li>/g) ?? [];
  ok('Đến Beeftown: đúng ba bước, mỗi bước một thẻ trắng li.db-muc.the', buocDen.length === 3, `${buocDen.length} thẻ`);
  ok('Đến Beeftown: bước 1 là ảnh tu-ben-kia-duong, bước 2 là ảnh bien-hieu (hình thay lối vào), bước 3 là ảnh quay-tu-thit (hình thay quầy) — 4:3, lazy; không ảnh nào khác',
     JSON.stringify(anhDen.map(g => g.id)) === '["tu-ben-kia-duong","bien-hieu","quay-tu-thit"]'
       && anhDen.every(g => g.khung === '4x3' && !g.uuTien && g.thayBang === (g.id === 'quay-tu-thit' ? 'quay' : 'loi-vao'))
       && /<Anh id="tu-ben-kia-duong"/.test(buocDen[0] ?? '') && /<Anh id="bien-hieu"/.test(buocDen[1] ?? ''), anhDen.map(g => `${g.id} ${g.khung} ${g.thayBang}`).join(' | '));
  ok('Đến Beeftown: bước 3 mở đầu bằng ảnh tủ thịt quay-tu-thit trong div.db-anh như hai bước kia, rồi chữ của bước; không hình giữ chỗ, không khung trống',
     !!buocDen[2] && buocDen[2].includes('{c.b3TieuDe}') && /<li class="db-muc the">\s*<div class="db-anh"><Anh id="quay-tu-thit"/.test(buocDen[2])
       && !/<(?:KhungAnh|img|picture|figure|svg)\b/.test(buocDen[2]), buocDen[2] ?? 'không thấy bước 3');
  ok('Đến Beeftown: không còn KhungAnh nào trên trang, không ảnh AI nào (mọi <Anh> minhHoa: false)',
     !/<KhungAnh\b/.test(den) && anhDen.length > 0 && anhDen.every(g => DANH_MUC_ANH[g.id]?.minhHoa === false) && !den.includes('anhMinhHoa'));
  ok('Đến Beeftown: ba bước đứng trên nền kem sáng của trang (section.muc.be-kem.db-buoc), không còn dải đen',
     /<section class="muc be-kem db-buoc"/.test(den) && !/\bbe-toi\b/.test(den));
  // Trang Mua thịt về: từ 30/12/2026 thẻ là miếng thịt trên nền đen (bảng ANH_THE), hộp chi tiết thêm ảnh khay thật có tem cân
  // theo bảng ANH_GOI (năm gói, đều là khay của quán; dòng LA Galbi bỏ 21/12/2026); gói khác là khung trống (div aria-hidden,
  // không chữ). Không ảnh minh họa, không nhãn. Không bao giờ: phan-bo-loi-vai (ảnh đã lóc gân, gói còn gân), ba ảnh dự phòng mua-….
  const the = mauCua(doc(SRC, 'components', 'MuaThitThe.astro'));
  const anhThe = goiAnh.filter(g => g.file === 'components/MuaThitThe.astro');
  ok('MuaThitThe.astro: bảng ANH_GOI đúng năm dòng — ribeye with cap → phan-bo-dau-than-ngoai, outside skirt → phan-bo-diem-than, top blade → phan-bo-loi-vai-nguyen-gan, galbisal → phan-bo-de-suon, chuck eye roll → phan-bo-nac-vai (la galbi bỏ 21/12/2026)',
     JSON.stringify(ANH_GOI) === JSON.stringify({ 'ribeye with cap': 'phan-bo-dau-than-ngoai', 'outside skirt': 'phan-bo-diem-than',
       'top blade': 'phan-bo-loi-vai-nguyen-gan', 'galbisal': 'phan-bo-de-suon', 'chuck eye roll': 'phan-bo-nac-vai' }),
     JSON.stringify(ANH_GOI));
  ok('Bảng ANH_THE có đúng năm khóa của ANH_GOI, mỗi khóa trỏ tới miếng thịt của cùng phần đó (goi-<x> ↔ phan-bo-<x>)',
     JSON.stringify(Object.keys(ANH_THE)) === JSON.stringify(Object.keys(ANH_GOI)) && Object.entries(ANH_THE).every(([k, id]) => id.replace(/^goi-/, 'phan-bo-') === ANH_GOI[k]),
     JSON.stringify(ANH_THE));
  const CAM_O_THE = ['phan-bo-loi-vai', ...ANH_DU_PHONG];
  ok('MuaThitThe.astro: ba chỗ <Anh> — thẻ và ảnh đầu của hộp từ ANH_THE, ảnh khay của hộp từ ANH_GOI —, đều là ảnh chụp thật minhHoa: false nên không nhãn; không khi nào gọi lõi vai (flat iron) hay ảnh dự phòng; không KhungAnh',
     anhThe.length === 3 && anhThe.filter(laAnhThe).length === 2 && anhThe.filter(laAnhGoi).length === 1
       && Object.values(ANH_THE).every(id => ANH_GOI_DEN.includes(id) && DANH_MUC_ANH[id]?.minhHoa === false) && Object.values(ANH_GOI).every(id => ANH_THAT.includes(id) && DANH_MUC_ANH[id]?.minhHoa === false && !CAM_O_THE.includes(id))
       && !/<KhungAnh\b/.test(the) && CAM_O_THE.every(id => !the.includes(id)), anhThe.map(g => `${g.idDong} ${g.khung}`).join(' | '));
  ok('Thẻ Mua thịt về: không ảnh thì khung trống aria-hidden (div, không chữ, không hình thay của <Anh>; chỉ brandmark đỏ bằng <img> alt rỗng)',
     /\{idAnh \? \(\s*<Anh id=\{idAnh\}[^>]*\/>\s*\) : \(\s*<div class="mtv-anh-trong" aria-hidden="true" data-mtv-anh-trong><img src="\/thuong-hieu\/dau-bo-do\.svg" width="177" height="169" alt="" \/><\/div>\s*\)\}/.test(the));
  const NOI_DUOC = {
    // Ba ảnh CHỤP THẬT của "Ba bước tới bàn" (07/12/2026; tủ thịt ở bước 3 từ 12/12/2026) — không ảnh AI nào ở trang này.
    'components/TrangDenBeeftown.astro': ['tu-ben-kia-duong', 'bien-hieu', 'quay-tu-thit'],
    // Màn đầu trang chủ (hướng A, 07/12/2026): ảnh thật, không phải ảnh AI — từ 14/12/2026 bàn nướng đầy món của quán.
    'components/KhoiMoDau.astro': ANH_DAU_TRANG,
    // Trang Mua thịt về: chỉ ảnh CHỤP THẬT của quán — khay có tem cân của bảng ANH_GOI (12/12/2026), miếng thịt trên nền đen của
    // bảng ANH_THE và ảnh màn đầu (30/12/2026) — không ảnh AI nào.
    'components/MuaThitThe.astro': [...Object.values(ANH_GOI), ...Object.values(ANH_THE)],
    'components/TrangMuaThitVe.astro': ['goi-dau-trang'],
    // Ô gói của khối Mua thịt về trang chủ (U6c, 08/12/2026): cùng các ảnh chụp thật của bảng ANH_GOI, không khung trống.
    'components/MuaThitTrangChu.astro': Object.values(ANH_GOI),
    // Sáu ảnh CHỤP THẬT (không phải ảnh AI) của trang Các phần thịt bò — Khánh quyết 23/11/2026; năm khay của quán từ 12/12/2026.
    'components/AnhPhanBo.astro': ANH_THAT,
    // Ảnh chụp thật mặt tiền (không phải ảnh AI) — khối Địa chỉ và lối lên, chỉ trang Đến Beeftown (anhMatTien).
    'components/LenTang3.astro': ['mat-tien'],
    // Bài kiến thức (15/12/2026): chỉ ảnh không mang cờ minhHoa (ảnh chụp thật, hình số liệu). Muốn đặt ảnh AI vào bài thì
    // Khánh quyết trước, rồi sửa dòng này.
    'components/HinhKienThuc.astro': hinhBai.map(h => h.anh).filter(id => DANH_MUC_ANH[id]?.minhHoa === false),
  };
  const ngoaiHaiTrang = goiAnhMo.filter(g => !['BuaAnCungNhau', 'TrangThucDon', 'ThucDonO'].some(c => g.file === `components/${c}.astro`)
    && !NOI_DUOC[g.file]?.includes(g.id));
  ok('Ảnh nào cũng ở đúng chỗ: ảnh minh họa chỉ ở trang chủ và Thực đơn; Đến Beeftown và thẻ Mua thịt về chỉ ảnh chụp thật', ngoaiHaiTrang.length === 0,
     ngoaiHaiTrang.map(g => `${g.file}: ${g.id}`).join(' | '));
  // Quán đóng thịt bằng skin-pack trên khay đen (Khánh xác nhận 11/11/2026): ba ảnh tạm có thịt vẽ đúng như thế, alt
  // ba thứ tiếng nói skin-pack và khay đen — không còn "túi hút chân không" hay khay nhựa trong.
  const ANH_CO_THIT = ['quay-chon-bo', 'mua-thit-mat', 'mua-thit-dong-lanh'];
  const SKIN_PACK_KHAY_DEN = {
    vi: a => /skin-pack/.test(a) && /khay đen/u.test(a) && !/túi|nhựa trong|khay trong/u.test(a),
    en: a => /skin-pack/i.test(a) && /\bblack (?:skin-pack )?trays?\b/i.test(a) && !/\bbag\b|clear (?:plastic )?trays?|transparent trays?/i.test(a),
    ko: a => /스킨팩/u.test(a) && /검은 트레이/u.test(a) && !/봉지|투명 트레이|투명 용기/u.test(a),
  };
  const sai = ANH_CO_THIT.flatMap(id => NGON_NGU.filter(nn => !SKIN_PACK_KHAY_DEN[nn](DANH_MUC_ANH[id]?.alt?.[nn] ?? '')).map(nn => `${id} [${nn}]`));
  ok('Ảnh có thịt (quay-chon-bo, mua-thit-mat, mua-thit-dong-lanh): alt ba thứ tiếng nói skin-pack trên khay đen — như quán đóng (Khánh, 11/11/2026)',
     sai.length === 0, sai.join(', '));
  ok('Ảnh tạm và ảnh dự phòng (mục du_phong: quay-chon-bo, ba ảnh mua-…) không trang nào gọi',
     goiAnhMo.filter(g => ANH_TAM.includes(g.id)).every(g => NOI_DUOC[g.file]?.includes(g.id))
       && goiAnhMo.every(g => !ANH_DU_PHONG.includes(g.id)), goiAnhMo.filter(g => ANH_DU_PHONG.includes(g.id)).map(g => `${g.file}: ${g.id}`).join(' | '));
  // Ảnh quầy tạm rời cả hai chỗ (07/12/2026): dự phòng, không nơi nào gọi, không còn file đã dựng.
  const quayConDung = readdirSync(join(WEB, 'public', 'anh')).filter(f => f.startsWith('quay-chon-bo-'));
  ok('quay-chon-bo là ảnh dự phòng: không component nào gọi, nằm ở "du_phong" của danh-sach.json, không còn file đã dựng và không còn dòng trong anh-tao-san.ts',
     !goiAnh.some(g => g.id === 'quay-chon-bo') && !!danhSach.du_phong?.['quay-chon-bo'] && !danhSach.anh?.['quay-chon-bo']
       && quayConDung.length === 0 && !doc(SRC, 'lib', 'anh-tao-san.ts').includes("'quay-chon-bo'"),
     [...goiAnh.filter(g => g.id === 'quay-chon-bo').map(g => g.file), ...quayConDung].join(', '));
  ok('Chỗ của ảnh AI khi chưa dựng cỡ không bao giờ là hình lối vào hay thang máy (thayBang chỉ khay / ban-nuong; quầy chỉ cho quay-chon-bo và ảnh tủ thịt thật quay-tu-thit)',
     goiAnh.every(g => [null, 'khay', 'ban-nuong'].includes(g.thayBang) || (g.thayBang === 'quay' && ['quay-chon-bo', 'quay-tu-thit'].includes(g.id))
       || (g.thayBang === 'loi-vao' && ANH_QUAN.includes(g.id))),
     goiAnh.map(g => g.thayBang).join(', '));
});

// ===========================================================================
await nhom('6 · THẺ "CÁCH ĐỌC NHÃN KHAY": NĂM TRƯỜNG THEO THỨ TỰ, KHÔNG GIÁ TRỊ MẪU, THẲNG, PHẲNG', async () => {
  const nguon = doc(SRC, 'components', 'NhanKhay.astro');
  const mau = mauCua(nguon);
  const kieu = kieuCua(nguon);
  ok('Năm trường đọc theo thứ tự: tên phần cắt → giá mỗi 100g → trọng lượng → thành tiền → ngày đóng gói',
     /const KHOA = \['ten', 'gia100', 'can', 'giaCuoi', 'ngay'\] as const;/.test(nguon));
  // Tên trường — chép tay ở ba thứ tiếng. Dòng 4 đổi 05/12/2026 từ "Giá cuối" sang "Thành tiền"
  // (VAT xuôi: giá trên nhãn chưa gồm VAT; chữ khớp tem cân thật).
  const TRUONG = [
    ['ten', 'Tên phần cắt', 'Cut', '부위'], ['gia100', 'Giá / 100g', 'Price / 100g', '100g당 가격'], ['can', 'Trọng lượng', 'Weight', '중량'],
    ['giaCuoi', 'Thành tiền', 'Tray price', '트레이 가격'], ['ngay', 'Ngày đóng gói', 'Packed on', '포장일'],
  ];
  // Từ 05/12/2026 nhãn khay không còn nói "đã gồm VAT": giá trên nhãn chưa gồm VAT.
  ok('Lời giải thích thành tiền nói "chưa gồm VAT", không còn "đã gồm VAT" / "VAT included" / "포함돼 있어요"',
     /giaCuoi: \{ vi: 'Số tiền của đúng khay này, chưa gồm VAT\.'/.test(nguon)
     && !/đã gồm VAT|VAT included|부가세가 포함돼 있어요/.test(nguon.replace(/\/\*[\s\S]*?\*\//g, '')));
  for (const [khoa, vi, en, ko] of TRUONG) {
    const dong = nguon.match(new RegExp(`\\n\\s*${khoa}:\\s*\\{ vi: '([^']*)', en: '([^']*)', ko: '([^']*)' \\},`));
    ok(`Trường ${khoa}: "${vi}" · "${en}" · "${ko}"`, !!dong && dong[1] === vi && dong[2] === en && dong[3] === ko, dong?.slice(1).join(' · '));
  }
  // Mọi chữ khai trong thẻ: không con số nào ngoài "100g" của tên trường, không đơn vị tiền.
  const chuKhai = [...nguon.matchAll(/(?:vi|en|ko): '([^']*)'/g)].map(m => m[1]);
  const coSo = chuKhai.filter(c => /\d/.test(c.replace(/100g/g, '')) || /₫|vnđ|vnd|\bđ\b|원\b|000/i.test(c));
  ok(`Thẻ chỉ ghi tên trường và lời giải thích (${chuKhai.length} câu): không giá trị mẫu, không số tiền, không ngày, không trọng lượng`, chuKhai.length === 33 && coSo.length === 0, coSo.join(' | '));
  ok('Template của thẻ không viết thẳng con số nào ngoài số thứ tự của trường (i + 1)', !/>[^<{]*\d[^<{]*</.test(mau), mau.match(/>[^<{]*\d[^<{]*</)?.[0]);
  ok('Không còn thanh giá trị giả và mã vạch giả (nk-gach, nk-ma-vach)', !/nk-gach|nk-ma-vach|repeating-linear-gradient/.test(nguon));
  ok('Thẻ đặt thẳng: không transform, không rotate', !/\btransform\s*:|\brotate\s*[:(]/.test(kieu), kieu.match(/[^;{}]*(?:transform|rotate)[^;{}]*/)?.[0]?.trim());
  ok('Thẻ phẳng: không box-shadow, không filter', !/box-shadow|drop-shadow|\bfilter\s*:/.test(kieu), kieu.match(/[^;{}]*(?:shadow|filter)[^;{}]*/)?.[0]?.trim());
  ok('Thẻ không viết thẳng mã màu nào: màu chỉ qua biến của bảng', !/#[0-9a-f]{3,8}\b/i.test(kieu), kieu.match(/#[0-9a-f]{3,8}\b/i)?.[0]);
  ok('Thẻ là nội dung đọc được (không aria-hidden trên thẻ) và dùng lớp .the của hệ giao diện (thẻ sáng trên dải đen, viền mảnh)',
     /class="nk-the the"/.test(mau) && !/class="nk-the[^"]*"[^>]*aria-hidden/.test(mau));
  // Logo chính bản đỏ (bộ 21/10/2026, cùng tên file với logo cũ nhưng nội dung mới) trên thẻ trắng — đỏ trên trắng đúng
  // guideline trang 4. width / height khai đúng tỷ lệ viewBox của CHÍNH file (không chép 446 × 124 của logo cũ).
  const theLogo = mau.match(/<img\b[^>]*\ssrc="\/thuong-hieu\/logo-ngang-do\.svg"[^>]*>/)?.[0] ?? '';
  const [rongLogo, caoLogo] = [/\swidth="(\d+(?:\.\d+)?)"/, /\sheight="(\d+(?:\.\d+)?)"/].map(m => Number(theLogo.match(m)?.[1] ?? 0));
  const vbLogo = doc(WEB, 'public', 'thuong-hieu', 'logo-ngang-do.svg').match(/<svg\b[^>]*\sviewBox\s*=\s*["']([^"']+)["']/)?.[1].trim().split(/[\s,]+/).map(Number) ?? [];
  const dungTiLe = (r, c) => r > 0 && c > 0 && vbLogo.length === 4 && Math.abs((r / c) / (vbLogo[2] / vbLogo[3]) - 1) <= 0.01;
  ok('Logo trên thẻ: logo chính đỏ logo-ngang-do.svg cho thẻ trắng, width / height đúng tỷ lệ viewBox (±1 %), width ≥ 160, alt rỗng (đứng cạnh tiêu đề của thẻ)',
     !!theLogo && /\salt=""/.test(theLogo) && rongLogo >= 160 && dungTiLe(rongLogo, caoLogo), theLogo || 'không thấy <img src="/thuong-hieu/logo-ngang-do.svg">');
  ok('…phép tỷ lệ bắt được cỡ 446 × 124 của logo cũ và nhận 446 × 101', !dungTiLe(446, 124) && dungTiLe(446, 101));
  // Trang chủ (từ 07/12/2026): thẻ GẤP (gap — <details> đóng sẵn, tiêu đề là <summary>); trang Thực đơn: thẻ mở sẵn như trước.
  ok('Trang chủ (TrangRaMat, thẻ gấp: gap) và trang Thực đơn (Bò tại quầy, thẻ mở sẵn) dùng chung một thẻ',
     mauCua(doc(SRC, 'components', 'TrangRaMat.astro')).includes('<NhanKhay ngonNgu={ngonNgu} gap />')
       && mauCua(doc(SRC, 'components', 'TrangThucDon.astro')).includes('<NhanKhay ngonNgu={ngonNgu} />'));
  ok('Thẻ gấp: <details> không có open (đóng sẵn), <summary> là tiêu đề của thẻ (h2), cùng năm trường và logo như thẻ mở',
     /\{gap \? \(\s*<div class:list=\{\['nhan-khay', 'nk-gap', 'cau-hoi', lop\]\}>\s*<details>\s*<summary><h2 class="nk-tieu-de">\{giai\.tieuDe\}<\/h2>/.test(mau)
       && !/<details[^>]*\bopen\b/.test(mau) && (mau.match(/\{KHOA\.map\(/g) ?? []).length === 2 && (mau.match(/logo-ngang-do\.svg/g) ?? []).length === 2);
});

// ===========================================================================
await nhom('7 · ẢNH MÓN CỦA TRANG THỰC ĐƠN (ẢNH TRONG MENU CỦA QUÁN, 07/12/2026): BẢNG GHÉP MÃ MÓN, MỘT DÒNG CHUNG THAY NHÃN', async () => {
  // Mã món → ảnh, chép tay ở đầu file (MON_ANH): 18 món ăn và 6 món của Bộ sốt; đồ uống (D…) không có ảnh.
  ok(`ANH_CUA_MON ghép đúng ${Object.keys(MON_ANH).length} mã món với ảnh của món đó`,
     JSON.stringify(Object.entries(ANH_CUA_MON).sort()) === JSON.stringify(Object.entries(MON_ANH).sort()),
     Object.entries(ANH_CUA_MON).filter(([ma, id]) => MON_ANH[ma] !== id).map(([ma, id]) => `${ma} → ${id}`).join(', ')
       || Object.keys(MON_ANH).filter(ma => !ANH_CUA_MON[ma]).join(', '));
  ok('Đồ uống không có ảnh: mọi mã trong ANH_CUA_MON là món ăn (F…) hoặc Bộ sốt (S…)', Object.keys(ANH_CUA_MON).every(ma => /^[FS]\d{2}$/.test(ma)),
     Object.keys(ANH_CUA_MON).filter(ma => !/^[FS]\d{2}$/.test(ma)).join(', '));
  ok('Mỗi món một ảnh riêng: không ảnh nào dùng cho hai mã món', new Set(Object.values(ANH_CUA_MON)).size === Object.keys(ANH_CUA_MON).length);
  for (const [ma, id] of Object.entries(ANH_CUA_MON)) {
    const co = ANH_TAO_SAN[id]?.['1x1'];
    ok(`${ma}: ảnh ${id} khai khung 1x1 trong danh-sach.json và đã dựng 160, 320, 480, 800 px`,
       !!danhSach.anh?.[id]?.khung?.['1x1'] && !!co && JSON.stringify(co.cac) === '[160,320,480,800]' && co.rong === 800 && co.cao === 800, JSON.stringify(co));
  }
  for (const id of ANH_MON) {
    const thuc = ANH_MON_THAT.includes(id);
    const tach = ANH_MON_NEN_TRANG.includes(id);
    ok(`${id}: ${thuc ? 'vẽ lại từ ảnh quán chụp, không nhãn (Khánh 14/12/2026) — minhHoa: false' : 'ảnh trong menu — minhHoa: true'}, ${tach ? 'tachNen: true (nền trắng)' : 'không tachNen'}`,
       DANH_MUC_ANH[id]?.minhHoa === !thuc && (tach ? DANH_MUC_ANH[id]?.tachNen === true : DANH_MUC_ANH[id]?.tachNen === undefined),
       JSON.stringify(DANH_MUC_ANH[id] && { ...DANH_MUC_ANH[id], alt: '…' }));
  }
  const cuTrongDanhMuc = Object.keys(DANH_MUC_ANH).filter(id => TIEN_TO_DA_BO.test(id));
  ok('Danh mục không còn ảnh cũ đã bỏ ngày 07/12/2026 (mon-… của cuốn menu bản sáng, uong-…, sot-cham)', cuTrongDanhMuc.length === 0, cuTrongDanhMuc.join(', '));
  ok('Hai component cũ của lưới ảnh (ThucDonNhomAnh.astro, ThucDonMon.astro) đã bỏ',
     !existsSync(join(SRC, 'components', 'ThucDonNhomAnh.astro')) && !existsSync(join(SRC, 'components', 'ThucDonMon.astro')));

  // Dòng chung thay nhãn trên từng ảnh (Khánh 07/12/2026; THIET-KE.md mục 7): đúng chữ ở ba thứ tiếng, đứng ngay sau
  // nhóm CUỐI có ảnh (món ăn rồi Bộ sốt), nên trên trang chỉ hiện một lần và không hiện khi không nhóm nào có ảnh.
  // Từ 08/12/2026 chữ nằm ở MỘT hằng GHI_ANH_MON_MINH_HOA (lib/anh.ts) cho trang Thực đơn và ô món của trang chủ —
  // không component nào giữ bản chép riêng.
  const td = doc(SRC, 'components', 'TrangThucDon.astro');
  const GHI_ANH = { vi: 'Ảnh món là ảnh minh họa.', en: 'Dish photos are for illustration.', ko: '요리 사진은 연출 이미지예요.' };
  const { GHI_ANH_MON_MINH_HOA } = await nap('anh.ts');
  const khaiGhi = GHI_ANH_MON_MINH_HOA ?? {};
  ok(`Dòng chung đúng chữ (GHI_ANH_MON_MINH_HOA, lib/anh.ts): "${GHI_ANH.vi}" · "${GHI_ANH.en}" · "${GHI_ANH.ko}"`,
     khaiGhi.vi === GHI_ANH.vi && khaiGhi.en === GHI_ANH.en && khaiGhi.ko === GHI_ANH.ko && Object.isFrozen(khaiGhi),
     [khaiGhi.vi, khaiGhi.en, khaiGhi.ko].join(' · '));
  // Bỏ chú thích (/* */, //, {/* */}, <!-- -->) trước khi tìm: chú thích được nhắc tới chữ, mã thì không.
  const boChuThich = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const banChep = congKhai.filter(f => Object.values(GHI_ANH).some(c => boChuThich(doc(SRC, f)).includes(c)));
  ok('Không component nào chép chữ dòng chung — trang Thực đơn và trang chủ cùng in GHI_ANH_MON_MINH_HOA[ngonNgu]',
     banChep.length === 0 && /GHI_ANH_MON_MINH_HOA\[ngonNgu\]/.test(doc(SRC, 'components', 'BuaAnCungNhau.astro')), banChep.join(', '));
  // Nhóm nào mang dòng chung: nhomGhiAnhMinhHoa (lib/anh.ts) — dòng chỉ có khi ít nhất một ảnh món hiện ra là ảnh
  // minh họa (minhHoa: true), và đứng sau nhóm CUỐI có ảnh; chỉ ảnh quán chụp (F04, F09) thì không dòng nào.
  const { nhomGhiAnhMinhHoa } = await nap('anh.ts');
  const nhomThu = (ma, ...cacMa) => ({ ma, mon: cacMa.map(x => ({ ma: x })) });
  const thuGhi = cacNhom => typeof nhomGhiAnhMinhHoa === 'function' ? nhomGhiAnhMinhHoa(cacNhom) : 'không có hàm';
  ok('nhomGhiAnhMinhHoa: không ảnh món nào (món không có trong ANH_CUA_MON, đồ uống) → null',
     thuGhi([nhomThu('salad', 'X99'), nhomThu('do-uong', 'D01')]) === null, String(thuGhi([nhomThu('salad', 'X99')])));
  ok('nhomGhiAnhMinhHoa: chỉ ảnh quán chụp (F04, F09) → null, không dòng chung',
     thuGhi([nhomThu('com', 'F04'), nhomThu('mi-y', 'F09'), nhomThu('canh', 'X99')]) === null,
     String(thuGhi([nhomThu('com', 'F04'), nhomThu('mi-y', 'F09')])));
  ok('nhomGhiAnhMinhHoa: có một ảnh minh họa → mã nhóm cuối có ảnh (kể cả khi nhóm đó chỉ có ảnh quán chụp)',
     thuGhi([nhomThu('mi-y', 'F26'), nhomThu('com', 'F04'), nhomThu('canh', 'X99')]) === 'com'
       && thuGhi([nhomThu('com', 'F19'), nhomThu('goi-them', 'S03')]) === 'goi-them',
     `${thuGhi([nhomThu('mi-y', 'F26'), nhomThu('com', 'F04'), nhomThu('canh', 'X99')])} · ${thuGhi([nhomThu('com', 'F19'), nhomThu('goi-them', 'S03')])}`);
  ok('nhomGhiAnhMinhHoa: mười ba ảnh quán chụp 11/12/2026 (F03, F01, F24, F05, F06, F25, F10, F11, F12, F13, F28 cùng F04, F09) và khung hình video F29 → null',
     thuGhi([nhomThu('salad', 'F03', 'F01', 'F24'), nhomThu('com', 'F04', 'F05', 'F06'), nhomThu('mi-y', 'F25', 'F09'),
       nhomThu('mien', 'F10', 'F11'), nhomThu('canh', 'F12', 'F13'), nhomThu('an-vat', 'F28', 'F29')]) === null);
  ok('TrangThucDon.astro: dòng chung đặt theo nhomGhiAnhMinhHoa (món ăn rồi Bộ sốt), đúng hai chỗ in, không tự tính lại',
     /const nhomGhiAnh = nhomGhiAnhMinhHoa\(\[\.\.\.td\.monAn, \.\.\.nhomSot\]\);/.test(td)
       && (td.match(/\{n\.ma === nhomGhiAnh && <p class="nho td-ghi-anh" data-td-ghi-anh>\{GHI_ANH_MON_MINH_HOA\[ngonNgu\]\}<\/p>\}/g) ?? []).length === 2
       && (td.match(/GHI_ANH_MON_MINH_HOA/g) ?? []).length === 3 && !/c\.ghiAnh|nhomCuoiCoAnh/.test(td));
  // Đường tách nền trong <Anh> và cong-khai.css: từ 14/12/2026 dùng cho 22 ảnh món nền trắng của trang Thực đơn.
  const ck = boChuThichCss(doc(SRC, 'styles', 'cong-khai.css'));
  const khungTach = ck.match(/\.ck \.anh\.tach-nen\s*\{([^}]*)\}/)?.[1] ?? '';
  ok('cong-khai.css: khung .anh.tach-nen (nếu sau này có ảnh tách nền) trong suốt', /background:\s*transparent/.test(khungTach), khungTach.trim());
  const anhAstro = doc(SRC, 'components', 'Anh.astro');
  ok('Anh.astro: ảnh tachNen thì khung thêm lớp tach-nen (đọc từ DANH_MUC_ANH, nơi dùng không quên được)',
     /const tachNen = DANH_MUC_ANH\[id\]\.tachNen === true;/.test(anhAstro) && /tachNen \? 'tach-nen'/.test(anhAstro));
  // Tấm chi tiết món cắt ảnh vuông thành 4:3; ảnh tách nền đặt đồ đựng chiếm gần trọn ô nên cắt thì mất mép đĩa trên, dưới.
  const chiTiet = doc(SRC, 'components', 'ThucDonChiTiet.astro');
  ok('ThucDonChiTiet.astro: ảnh tách nền hiện trọn trong tấm (object-fit: contain trên nền trắng --kem), không cắt 4:3',
     /oAnh\.classList\.toggle\('tach-nen', !!o\.querySelector\('\[data-td-o-anh\] \.anh\.tach-nen'\)\)/.test(chiTiet)
       && /\.ck \.td-tam-anh\.tach-nen \{ background: var\(--kem\); \}/.test(chiTiet)
       && /\.ck \.td-tam-anh\.tach-nen img \{ object-fit: contain; \}/.test(chiTiet));
  const dungO =congKhai.filter(f => /<ThucDonO\b/.test(mauCua(doc(SRC, f))));
  ok('ThucDonO (ô món có ảnh) chỉ nằm ở trang Thực đơn (TrangThucDon.astro)', JSON.stringify(dungO) === JSON.stringify(['components/TrangThucDon.astro']), dungO.join(', '));
});

// Nhóm 8 và 8b dùng chung: bề rộng hiển thị theo sizes, cách trình duyệt chọn trong srcset, các màn hình đo.
// Bề rộng hiển thị (px CSS) theo sizes ở một khung nhìn: điều kiện min/max-width, min/max-height; độ dài px, vw,
// calc(100vw - Npx). Gặp cú pháp khác thì trả null (phép kiểm đỏ, không đoán).
const doDai = (s, rong) => {
  s = s.trim();
  let m;
  if ((m = s.match(/^(\d+(?:\.\d+)?)px$/))) return Number(m[1]);
  if ((m = s.match(/^(\d+(?:\.\d+)?)vw$/))) return rong * Number(m[1]) / 100;
  if ((m = s.match(/^calc\(100vw - (\d+)px\)$/))) return rong - Number(m[1]);
  return null;
};
// Điều kiện phải chỉ gồm các vế min/max-width/height nối bằng "and"; vế khác (orientation, resolution…) → null.
const VE = /\((min|max)-(width|height):\s*(\d+)px\)/g;
const dieuKien = (c, rong, cao) => {
  if (c.replace(VE, '').replace(/\band\b/g, '').trim() !== '') return null;
  return [...c.matchAll(VE)].every(([, mm, chieu, so]) => {
    const v = chieu === 'width' ? rong : cao;
    return mm === 'min' ? v >= Number(so) : v <= Number(so);
  });
};
const beRongHien = (sizes, rong, cao) => {
  for (const phan of sizes.split(/,(?![^(]*\))/)) {
    const m = phan.trim().match(/^((?:\([^)]*\)\s*(?:and\s*)?)*)\s*(.+)$/);
    if (!m) return null;
    const khop = m[1] ? dieuKien(m[1], rong, cao) : true;
    if (khop === null) return null;
    if (khop) return doDai(m[2], rong);
  }
  return null;
};
// Cách trình duyệt chọn trong srcset theo w: mật độ = bề rộng file / bề rộng theo sizes; lấy bản ĐẦU TIÊN có mật độ ≥
// mật độ màn hình (Chromium 156 và Safari). Đo thật 15/12/2026: ở 412 px @1,75 Chromium lấy 800 dù có 640 (mật độ 1,72,
// thiếu chút ít) — bản mô phỏng cũ lùi về bản nhỏ hơn theo trung bình nhân, sai, nên PR #276 đạt mà PSI vẫn báo 800.
// kiem-tra/trinh-duyet.mjs đo lại bằng Chromium thật trên CI.
const chonChrome = (cac, hien, dpr) => cac.find(w => w / hien >= dpr) ?? cac.at(-1);
// Lighthouse (Moto G Power) và các điện thoại, máy tính phổ biến. Bản trình duyệt chọn không lớn hơn cỡ cần quá 15 % —
// Lighthouse gắn cờ khi file to hơn chỗ hiện và phần thừa đáng kể.
// Hai dòng Lighthouse theo PSI ngày 15/12/2026 (Lighthouse 13.7.0): ảnh chụp toàn trang rộng 412 px (máy "moto g power
// (2022)") và 1350 px (máy tính). PSI không trả mật độ; 1,75 và 1 là giả lập mặc định của Lighthouse, khớp phần thừa
// ~13 KiB PSI báo cho bản 800. PageSpeed đổi máy giả lập thì sửa hai dòng đó.
const MAN_HINH = [
  ['Lighthouse di động 412×823 @1,75', 412, 823, 1.75], ['Android 360×800 @3', 360, 800, 3], ['iPhone 390×844 @3', 390, 844, 3],
  ['iPhone SE 375×667 @2', 375, 667, 2], ['Pixel 412×915 @2,625', 412, 915, 2.625], ['iPhone Pro Max 430×932 @3', 430, 932, 3],
  ['Lighthouse máy tính 1350×940 @1', 1350, 940, 1], ['Máy tính 1440×900 @2', 1440, 900, 2],
];

// PageSpeed 15/12/2026: điện thoại đo của Lighthouse (412 px, mật độ 1,75) hiện dải 5:2 rộng 372 px, cần ảnh 651 px, mà
// bản gần nhất chỉ có 480 và 800 nên tải bản 800 ("Cải thiện việc phân phối hình ảnh", ~13 KiB). Luật đọc ẢNH, KHUNG và
// sizes đang dùng ở KhoiMoDau.astro — đổi ảnh màn đầu về sau vẫn phải theo — rồi tính bản Chrome chọn trên vài màn hình.
await nhom('8 · ẢNH MÀN ĐẦU TRANG CHỦ: TRÌNH DUYỆT CHỌN BẢN VỪA CỠ HIỂN THỊ (PageSpeed 15/12/2026)', async () => {
  const kmd = doc(SRC, 'components', 'KhoiMoDau.astro');
  // Ảnh màn đầu = thẻ <Anh> có uuTien (ảnh tải ngay duy nhất của màn đầu), không phải thẻ <Anh> đầu tiên của file.
  const theUuTien = (kmd.match(/<Anh\s[^>]*\/>/g) ?? []).filter(t => /\buuTien\b/.test(t));
  ok('KhoiMoDau.astro: đúng một thẻ <Anh> có uuTien (ảnh màn đầu)', theUuTien.length === 1, String(theUuTien.length));
  const the = theUuTien.length === 1 ? theUuTien[0] : '';
  const thuocTinh = ten => the.match(new RegExp(`\\b${ten}=(?:"([^"]*)"|\\{(\\d+)\\})`))?.slice(1).find(v => v !== undefined);
  const id = thuocTinh('id'), khung = thuocTinh('khung'), khungNho = thuocTinh('khungNho') ?? khung;
  const mocNho = Number(thuocTinh('mocNho') ?? 600), sizes = thuocTinh('sizes') ?? '100vw';
  ok(`KhoiMoDau.astro: đọc được ảnh màn đầu (${id}), khung ${khung} / ${khungNho}, mốc ${mocNho}, sizes`,
     !!id && !!khung && !!ANH_TAO_SAN[id]?.[khung] && !!ANH_TAO_SAN[id]?.[khungNho] && sizes !== '100vw', the);

  for (const [ten, rong, cao, dpr] of MAN_HINH) {
    const kh = rong < mocNho ? khungNho : khung;
    const cac = [...(ANH_TAO_SAN[id]?.[kh]?.cac ?? [])].sort((a, b) => a - b);
    const hien = beRongHien(sizes, rong, cao);
    const can = hien === null ? null : Math.round(hien * dpr);
    const chon = hien === null || !cac.length ? null : chonChrome(cac, hien, dpr);
    ok(`${ten}: ${id} / ${kh} hiện ${hien === null ? '?' : Math.round(hien)} px, cần ${can ?? '?'} px → trình duyệt chọn bản ${chon ?? '?'} (không quá ${can ? Math.round(can * 1.15) : '?'})`,
       chon !== null && chon <= can * 1.15, `các bản: ${cac.join(', ')}`);
  }
});

// Bài kiến thức (15/12/2026): mọi ảnh của bài, ảnh chính lẫn hình trong thân bài, nằm trong cột chữ với sizes của
// HinhKienThuc.astro. Cùng luật với ảnh màn đầu: trên tám màn hình, bản trình duyệt chọn không lớn hơn cỡ cần quá 15 %
// (Lighthouse tải cả hình trong thân bài khi nó nằm gần màn đầu). Cỡ dựng của bài: CO_ANH_BAI (lib/kien-thuc.ts).
await nhom('8b · ẢNH CỦA BÀI KIẾN THỨC: TRÌNH DUYỆT CHỌN BẢN VỪA CỠ HIỂN THỊ (PageSpeed 15/12/2026)', async () => {
  const hkt = doc(SRC, 'components', 'HinhKienThuc.astro');
  const sizes = hkt.match(/const SIZES_HINH = '([^']+)';/)?.[1] ?? null;
  ok(`HinhKienThuc.astro: đọc được sizes của cột chữ (${sizes}) và <Anh> dùng đúng nó, không khung nhỏ`,
     !!sizes && /<Anh\s[^>]*\bsizes=\{SIZES_HINH\}/.test(hkt) && !/<Anh\s[^>]*\bkhungNho=/.test(hkt));
  const hinh = BAI_KIEN_THUC.flatMap(b => cacHinh(b).map(h => [b.duong, h]));
  ok(`Có hình để đo: ${hinh.length} hình của ${BAI_KIEN_THUC.length} bài`, hinh.length > 0);
  const daDo = new Set();
  for (const [duong, h] of hinh) {
    if (daDo.has(`${h.anh}/${h.khung}`)) continue;
    daDo.add(`${h.anh}/${h.khung}`);
    const cac = [...(ANH_TAO_SAN[h.anh]?.[h.khung]?.cac ?? [])].sort((a, b) => a - b);
    for (const [ten, rong, cao, dpr] of MAN_HINH) {
      const hien = sizes ? beRongHien(sizes, rong, cao) : null;
      const can = hien === null ? null : Math.round(hien * dpr);
      const chon = hien === null || !cac.length ? null : chonChrome(cac, hien, dpr);
      ok(`${duong}, ${h.anh} / ${h.khung}, ${ten}: hiện ${hien === null ? '?' : Math.round(hien)} px, cần ${can ?? '?'} px → trình duyệt chọn bản ${chon ?? '?'} (không quá ${can ? Math.round(can * 1.15) : '?'})`,
         chon !== null && chon <= can * 1.15, `các bản: ${cac.join(', ')}`);
    }
  }
});

process.exit(ketThuc('ẢNH, NHÃN "ẢNH MINH HỌA", THẺ ĐỌC NHÃN KHAY, BỐ CỤC TRANG CHỦ'));
