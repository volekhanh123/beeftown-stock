/**
 * KIỂM THỬ BẰNG TRÌNH DUYỆT THẬT — khách mở trang, bấm form
 * ==========================================================
 *
 *     npm run thu-trinh-duyet                    ← build lại, bật wrangler dev trên bản build, chạy thử
 *     npm run thu-trinh-duyet -- --khong-build   ← dùng dist/ có sẵn (CI: bước trước vừa build)
 *     npm run thu-trinh-duyet -- --url https://… ← chạy trên một trang đang chạy thật (chỉ phần xem trang)
 *     npm run thu-trinh-duyet -- --khong-build --chi 5,7   ← chỉ nhóm 5 và 7 (sửa nhanh một chỗ — CI chạy hết;
 *                                                            gõ sai số nhóm thì đỏ: kiem-tra/chon-nhom.mjs)
 *
 * Các phép thử khác đọc mã hoặc HTML. File này mở trang trong Chromium thật, ở ba cỡ
 * màn hình, giống khách đứng trước bạt cầm điện thoại — và chạy trên BẢN BUILD qua
 * wrangler dev (cùng workerd với Cloudflare), không phải astro dev.
 *
 * Chạy KHÔNG có database (CI không có web/.env). Đó chính là trạng thái cần giữ đúng
 * nhất: README gốc — "form chưa sẵn sàng thì ẩn hẳn", "không bao giờ báo đã nhận khi
 * chưa ghi được". Bất biến:
 *
 *   1. Mọi trang công khai (sitemap + danh sách cố định) ở 320, 360, 390, 430, 768, 800, 1024,
 *      1366, 1440 px: trả 200, không lỗi JavaScript, không tải hỏng tài nguyên của chính
 *      trang, không tràn ngang, đúng thuộc tính lang; chân trang có pháp nhân (tên công
 *      ty · mã số thuế, địa chỉ, điện thoại) bằng chữ, ngay dưới dòng ©. Thêm (brief 06/10/2026):
 *      đúng một <h1>; mọi <img> có width, height, alt (alt="" cho ảnh trang trí); ảnh
 *      minh họa nằm dưới màn hình đầu thì loading="lazy"; nút, link điều hướng, summary
 *      cao ≥ 48px; chữ trên nền màu đặc đủ tương phản (≥ 4,5:1, chữ lớn ≥ 3:1).
 *      Thành phần và khung trang (đợt redesign, PR 2 — phép đo ở do-giao-dien.mjs): đầu
 *      trang 64 / 80px, bộ chọn ngôn ngữ đánh dấu thứ tiếng đang xem bằng chữ và nét,
 *      màu nền trong bảng 22/10/2026, nút và thẻ đúng quy tắc, hàng câu hỏi ≥ 56px, biểu tượng 24px,
 *      chữ chạy 16/24px và h1 32/38 → 48/56px, chân trang không hoa văn và chữ ≥ 14px.
 *      Địa điểm (Khánh quyết 07/10 và 09/10/2026: tầng 3, 63 Hồ Tùng Mậu, lối vào
 *      riêng ngay cạnh GS25; có thang máy: Khánh xác nhận 11/10/2026): chân trang có "63 Hồ Tùng
 *      Mậu"; trang chủ, Đến Beeftown, Hỏi bàn in đúng từng chữ câu chỉ đường đang
 *      dùng TRONG nội dung chính (chữ của câu là Claude đề xuất, chờ Khánh duyệt);
 *      JSON-LD ghi streetAddress "Tầng 3, 63 Hồ Tùng Mậu", addressLocality "Phường Sài Gòn"
 *      (Khánh xác nhận 12/12/2026); ngoài dòng pháp nhân, cả trang không còn địa chỉ nào khác
 *      và không ghi tên phường, quận nào (trừ "phường Sài Gòn" và "Quận 1 cũ", Khánh quyết
 *      23/11/2026: chân trang ghi khu vực đó);
 *      không còn chữ về cầu thang bộ. Mẫu tìm chữ sai: mau-dia-diem.mjs.
 *      SEO 23/11/2026: mọi trang preload phông Montserrat tự phát (không stylesheet Google
 *      cho Montserrat), JSON-LD không khai giờ khi giờ chưa công bố, trang chủ có dòng hiệu
 *      đúng tiếng của trang. PageSpeed 14/12/2026: CSS nhúng trong trang, không file /_astro/*.css.
 *   2. Trang đặt bàn / tuyển dụng / Mua thịt về chưa có database: KHÔNG có form nào, không có chữ
 *      "thành công" / "success" / "성공". Trang hỏi bàn: meta description, og:description
 *      và đoạn mở đầu không hứa "gửi yêu cầu, nhà hàng gọi lại" khi form đóng.
 *   3. Gửi thẳng form đặt bàn (không qua giao diện): trang quay về báo lỗi, không bao
 *      giờ báo thành công. Gửi từ trang web khác (Origin lạ) bị từ chối 403.
 *   4. /noi-bo chuyển sang trang đăng nhập (cả đường dẫn lạ dưới /noi-bo — đã đăng nhập thì
 *      chúng hiện trang 404 NỘI BỘ, kiểm ở crm/test/test-noi-bo-khong-co.mjs vì cần database);
 *      hook iPOS không lộ lỗi nội bộ; khóa sai dạng vẫn là 404 chữ trơn của src/worker.ts.
 *      Mọi trả lời dưới /noi-bo cấm nhúng vào khung (frame-ancestors 'none', X-Frame-Options:
 *      DENY) và không vào bộ đệm dùng chung (private), không bị ép no-store; đăng xuất mang
 *      Clear-Site-Data: "cache"; trang công khai chỉ có bộ header chung (SAMEORIGIN…), không bị gắn gì của khu nội bộ.
 *      Bấm Đăng xuất rồi bấm Quay lại: trang cũ không hiện lại từ bộ nhớ quay lại của trình duyệt
 *      (bfcache) mà được xin lại từ máy chủ, và đã bị giấu từ lúc rời trang — thử bằng Chromium BẢN
 *      ĐẦY ĐỦ có bfcache bật, kèm một phép đối chứng là trình duyệt đó có bfcache thật; Quay lại bình
 *      thường thì vẫn giữ nguyên trang. Trả lời đăng xuất đổi cookie dấu phiên bt_dau_phien.
 *      Đăng nhập không thành (bản build không database: lần nào cũng không thành): lượt POST trả 303 về GET
 *      /noi-bo/dang-nhap, câu lỗi đi qua cookie bt_loi_dang_nhap (HttpOnly, Path=/noi-bo/dang-nhap, ≤ 60 giây, chỉ mã và
 *      email — không mật khẩu), trang mang cookie đó là no-store; F5, Quay lại / Tiến + F5 và tải lại từng mục lịch sử
 *      không gửi lượt POST nào, không lượt nào mang lại mật khẩu; bấm link rồi Quay lại thì ô mật khẩu đã trống.
 *   5. Thanh điều hướng đáy điện thoại (DieuHuongDay.astro, bản mẫu A Khánh duyệt 07/12/2026 —
 *      thay menu gọn "Danh mục" và thanh hành động cũ): ở sáu trang chính × ba thứ tiếng đúng năm
 *      ô, đúng thứ tự, nhãn và đường dẫn chép tay, đúng một ô đang xem (Các phần thịt bò → ô Thực
 *      đơn, aria-current="true"). Không che nội dung: cuối trang thanh đứng ngay sau chân trang;
 *      Tab qua mọi thứ bấm được thì thứ đang nhận tiêu điểm không nằm dưới thanh; Tab tới thanh có
 *      vòng focus; trang con của Mua thịt về → ô Mua về, aria-current="true". TẮT JavaScript các ô
 *      vẫn là link thường. Màn thấp (điện thoại xoay ngang, phóng to) VẪN có thanh: đủ năm nhãn,
 *      không tràn, --cao-dhd đúng chiều cao thật, Tab qua form Đặt bàn không bị che. Ẩn từ 1080px
 *      và khi in. 5e: trang chủ lúc chưa cuộn (PageSpeed 14/12/2026, target-size) — ở chín cỡ màn
 *      hình × ba thứ tiếng không thứ bấm được nào của trang nằm dưới thanh (màn đầu nằm trên thanh);
 *      cuộn qua màn đầu thì thanh lộ ra, bấm trúng ô của nó.
 *   6. Câu hỏi thường gặp: Enter và phím cách mở / đóng từng câu, vòng focus nhìn thấy.
 *   7. Màn cảm ứng ((hover: none)): con trỏ ở trên nút, link, hàng câu hỏi mà kiểu không
 *      đổi — chạm xong không còn màu di chuột; máy có chuột vẫn đổi kiểu khi di chuột;
 *      cả hai loại máy đổi màu nền khi đang nhấn nút (:active).
 *   8. Thanh cuộn kiểu cổ điển (chiếm 15px): không sinh cuộn ngang, khung nội dung cân giữa;
 *      mở danh sách ngôn ngữ không xô lệch đầu trang và khung nội dung.
 *   9. Đường dẫn lạ (/…, /en/…, /ko/…) ở 360 và 1366 px: mã 404, trang 404 của Beeftown
 *      đúng thứ tiếng theo tiền tố, có link về /, /en, /ko, chân trang công khai, không
 *      tràn ngang, noindex và không canonical / hreflang / JSON-LD, cùng các phép đo
 *      thành phần của nhóm 1 (do-giao-dien.mjs). Chạy cả với --url.
 *  10. Ảnh (trang chủ, Đến Beeftown; ảnh món của Thực đơn đo ở thu-day-du.mjs): ảnh về chậm
 *      thì khung vẫn giữ sẵn đúng chỗ, đúng cỡ — ảnh về trang không xô lệch; mọi ảnh
 *      tải về được và dùng đúng khung của cỡ màn hình (điện thoại / màn rộng). Nhãn
 *      "Ảnh minh họa", thẻ đọc nhãn khay, bố cục màn đầu và các khối của trang chủ,
 *      trang Thực đơn: bốn phép đo anh, nhanKhay, trangChu, thucDon của do-giao-dien.mjs,
 *      chạy ở mục 1 trên mọi trang × chín cỡ màn hình.
 *  11. Trang Thực đơn (bản mẫu A, 07/12/2026): một trang dài, hàng chip "Các phần của thực đơn" dính dưới
 *      đầu trang (sát mép trên khi màn thấp). Bấm từng chip như khách (390, 844 × 390 và 1440 px, ba thứ tiếng):
 *      khối dừng ngay dưới hàng chip, chip đó thành chip đang xem, đo lại cả trang ở trạng thái đã cuộn — và bỏ
 *      dính hàng chip đi thì phép đo phải đỏ. Bản build không database không có ảnh món nào (ảnh món, tấm chi
 *      tiết, dòng chung "ảnh minh họa": thu-day-du.mjs nhóm 11).
 *  12. Meta Pixel (src/lib/meta-pixel.ts). Mọi nhóm chạy với Meta bị chặn (chan-meta.mjs: CI không gửi lượt nào lên
 *      Pixel thật, và trang phải chạy đủ khi khách chặn quảng cáo). Mọi trang công khai có đúng một khối mã gốc, đúng
 *      từng chữ, cuối <head>; <body> mang tên trang; lời gọi fbq đúng init + PageView (trang Thực đơn thêm
 *      ViewContent), mỗi sự kiện chỉ kèm content_name và language. Bấm link tel:, Zalo, Messenger → Contact (cả bấm
 *      chuột giữa); link khác, chuột phải thì không. fbevents.js tải được (bản giả) thì nhận đủ lời gọi đã xếp hàng. Tắt JavaScript: ảnh noscript gọi đúng
 *      địa chỉ đo, trang vẫn đủ. Trang 404 không có pixel. Không lượt nào tới được Meta. Chạy cả với --url.
 * 12b. Thẻ Google của Google Ads (src/lib/google-tag.ts; gtag.js bị chặn ở mọi nhóm — chan-meta.mjs, MAU_GOOGLE). Mọi
 *      trang công khai có đúng một khối mã gốc, đúng từng chữ, ngay trước Meta Pixel; dataLayer đúng js + config Google
 *      Ads + config GA4; gtag.js được chèn một lần, xin sau sự kiện load. Bấm link tel: → một bam_goi, Zalo → một
 *      bam_zalo, Messenger hay nút nhắn tin trỏ tới Facebook (data-nhan-tin) → một bam_messenger, chỉ tới GA4 (link
 *      Facebook để theo dõi, link khác → không; 17/12/2026). Máy nội bộ (đã mở /noi-bo; máy thử localhost): không chèn, không xin gtag.js
 *      (lib/luot-noi-bo.ts, 16/12/2026). Tắt JavaScript: không lượt nào ra Google. Trang 404 không có thẻ. Không
 *      lượt nào tới được Google. Chạy cả với --url; `--chi 12` chạy cả nhóm này.
 *  13. Nút ngôn ngữ trên thanh đầu trang (390, 768 và 1440 px, có và TẮT JavaScript; Khánh quyết 23/11/2026, từ
 *      07/12/2026 có cả trên điện thoại): một nút quả địa cầu ghi mã VI / EN / KO, lúc đầu đóng; bấm thì thả xuống
 *      Tiếng Việt · English · 한국어 đúng thứ tự, thứ tiếng đang xem không phải link, hai thứ tiếng kia dẫn tới đúng
 *      trang tương ứng; danh sách nằm trọn trong màn hình, ngay dưới thanh, đạt các phép đo của do-giao-dien.mjs khi
 *      đang mở. Có JavaScript: Esc đóng và trả tiêu điểm, bấm ra ngoài thì đóng, Tab ra khỏi link cuối thì đóng. Bấm
 *      một thứ tiếng khác thì tới trang đó, nút ghi mã mới.
 *  14. Trang Các phần thịt bò gọn một nửa (07/12/2026, bản mẫu A4), ba thứ tiếng: mọi khối chữ của trang trước khi gọn
 *      (kiem-tra/chu-phan-thit-bo.json) còn nguyên, trừ hai chữ của hình con bò, ba chữ của khối nguồn ảnh (bỏ
 *      12/12/2026) và mười hai chữ của mục LA Galbi (bỏ 21/12/2026); cao tối đa 8.668 px ở 390 px
 *      (en 8.768) khi mọi thứ gập; hàng chip «Các phần thịt bò» đúng các phần, đúng thứ tự, link #pb-<id>; mỗi thẻ hiện
 *      sẵn ảnh, tên, tên gọi khác, "Cảm giác khi ăn", "Hợp với ai" và gập phần còn lại dưới «Xem thêm» / «Thu gọn»
 *      (Enter, phím cách); bảng so sánh gập, mở hết không tràn ngang ở 320 và 390 px. Bấm từng chip ở 390 × 844,
 *      844 × 390 và 1440 × 900: hàng chip dính dưới đầu trang (màn thấp: mép trên), tên phần thịt hiện giữa hàng chip
 *      và thanh đáy, đúng chip mang aria-current="true". Tắt JavaScript: chip và nút gập vẫn chạy.
 *
 * Hỏng thì ảnh chụp màn hình nằm ở kiem-tra/anh-loi/ (CI tải lên thành artifact).
 */

import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as cho } from 'node:timers/promises';
import { chromium } from 'playwright';
import { MAU_META, MAU_GOOGLE, moChromium, ghiPixel, docHangDoi, docDataLayer, suKienTrong } from './chan-meta.mjs';
import { TEN_DIA_CHI_KHAC, SO_NHA_KHAC, PHUONG_QUAN, CAU_THANG, boPhapNhan } from './mau-dia-diem.mjs';
import { choDungYen, doGiaoDien, PHEP_DO } from './do-giao-dien.mjs';
import { WEB, batMayChuBanBuild, tatMayChu } from './may-chu-ban-build.mjs';
import { taoChonNhom } from './chon-nhom.mjs';

// Meta Pixel (nhóm 12): ID và mã gốc đọc từ chính thư viện của trang — crm/test/test-cong-khai-meta-pixel.mjs so mã gốc
// đó với bản Meta đưa, đúng từng chữ. Tên trang thì chép quy tắc tay (bản tiếng Việt của đường dẫn, bỏ "/").
const { MA_PIXEL, khoiMaPixel } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'meta-pixel.ts')).href);
// Thẻ Google (nhóm 12b): cũng đọc từ chính thư viện — crm/test/test-cong-khai-google-tag.mjs so mã gốc với bản Google đưa.
const { MA_THE_GOOGLE, MA_GA4, khoiMaTheGoogle, urlGtag } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'google-tag.ts')).href);
const { duongDanTuongUng, chu } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'chu.ts')).href);

const ANH_LOI = join(WEB, 'kiem-tra', 'anh-loi');
const CONG = 4330;

// ---------------------------------------------------------------------------
// Bộ đếm — cùng kiểu các file test của crm
// ---------------------------------------------------------------------------
let dat = 0, hong = 0;
const loi = [];
function ok(ten, dieuKien, chiTiet = '') {
  if (dieuKien) { dat++; console.log(`  \x1b[32m✓\x1b[0m ${ten}`); }
  else {
    hong++; loi.push(ten + (chiTiet ? ` — ${chiTiet}` : ''));
    console.log(`  \x1b[31m✗ ${ten}\x1b[0m${chiTiet ? ` — ${chiTiet}` : ''}`);
  }
  return dieuKien;
}
/**
 * Chờ trang đứng yên trước khi tự đọc màu sau một cú di chuột, chạm, bấm (do-giao-dien.mjs: choDungYen — chờ có điều
 * kiện, không chờ cứng). Quá hạn mà còn chuyển màu chạy thì báo đỏ ngay, kể tên thuộc tính còn chạy: đọc màu nửa chừng
 * có thể vẫn "khác màu trước" và lọt qua phép kiểm. Đứng yên thì không thêm dòng nào.
 */
const LAY_CON_CHAY = `(async () => (await (${choDungYen})()).map(a => typeof a === 'string' ? a : a.transitionProperty ?? a.animationName ?? 'hoạt cảnh'))()`;
async function dungYen(page, nhan) {
  const conChay = await page.evaluate(LAY_CON_CHAY);
  if (conChay.length) ok(`${nhan}: trang đứng yên trong hạn chờ trước khi đọc màu`, false, `còn chạy: ${conChay.slice(0, 5).join(', ')}`);
}
// --chi 5,7: chỉ chạy các nhóm này (chon-nhom.mjs) — sửa nhanh một chỗ; CI chạy hết.
const CHON_NHOM = taoChonNhom(process.argv);
async function nhom(ten, fn) {
  if (!CHON_NHOM.chay(ten)) return;
  console.log(`\n\x1b[1m${ten}\x1b[0m`);
  try { await fn(); } catch (e) { ok(`${ten} chạy được đến cuối`, false, e.stack || e.message); }
}

// ---------------------------------------------------------------------------
// Máy chủ: bản build chạy trong wrangler dev (may-chu-ban-build.mjs, dùng chung với quet-chuoi-cam.mjs)
// ---------------------------------------------------------------------------
const batMayChu = () => batMayChuBanBuild({ cong: CONG, khongBuild: process.argv.includes('--khong-build') });

// Danh sách cố định có đủ mọi trang của CAP_DUONG_DAN, gồm tám trang chính sách (lib/chinh-sach.ts): sitemap hỏng
// thì vẫn thử đủ (crm/test/test-cong-khai-quet-gia.mjs nhóm 5 giữ).
async function danhSachTrang(goc) {
  const bo = new Set(['/', '/thuc-don', '/mua-thit-ve', '/phan-thit-bo', '/den-beeftown', '/dat-ban', '/tuyen-dung', '/quyen-rieng-tu', '/xoa-du-lieu',
    '/dieu-khoan', '/chinh-sach-gia', '/thanh-toan', '/giao-hang', '/doi-tra-hoan-tien', '/khieu-nai', '/dieu-kien-ban-hang', '/ho-tro',
    '/en', '/en/menu', '/en/buy-meat', '/en/beef-cuts', '/en/visit', '/en/book', '/en/jobs', '/en/privacy', '/en/data-deletion',
    '/en/terms', '/en/pricing', '/en/payment', '/en/delivery', '/en/returns', '/en/complaints', '/en/conditions', '/en/support',
    '/ko', '/ko/menu', '/ko/buy-meat', '/ko/beef-cuts', '/ko/visit', '/ko/book', '/ko/jobs', '/ko/privacy', '/ko/data-deletion',
    '/ko/terms', '/ko/pricing', '/ko/payment', '/ko/delivery', '/ko/returns', '/ko/complaints', '/ko/conditions', '/ko/support']);
  try {
    const xml = await (await fetch(new URL('/sitemap.xml', goc))).text();
    for (const m of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) bo.add(new URL(m[1]).pathname);
  } catch { console.log('  (không đọc được sitemap.xml — dùng danh sách cố định)'); }
  return [...bo].sort();
}

const ngonNguCua = duong => (duong.startsWith('/en') ? 'en' : duong.startsWith('/ko') ? 'ko' : 'vi');
/** Chữ của một khối viết liền một dòng: innerText xuống dòng ở mỗi khối, câu dài thì ở đâu cũng một dấu cách. */
const motDong = chu => chu.replace(/\s+/g, ' ').trim();

// Chân trang: ngay dưới dòng © là pháp nhân, bằng CHỮ trong HTML (không phải ảnh), tên công ty,
// địa chỉ và số điện thoại đúng từng ký tự ở cả ba thứ tiếng. Địa chỉ là trụ sở chính theo giấy chứng nhận
// đăng ký doanh nghiệp thay đổi lần 1 ngày 01/12/2026 (Khánh gửi 13/12/2026); số điện thoại khớp Thông tin
// doanh nghiệp trên Meta (sửa 26/10/2026). Chép tay ở đây, KHÔNG đọc PHAP_NHAN trong
// lib/chu.ts — sửa nhầm một ký tự ở đó thì phép thử này đỏ.
const DONG_BAN_QUYEN = /^© \d{4} Beeftown · Beef Specialty Restaurant$/;
const NHAN_MA_SO_THUE = { vi: 'Mã số thuế', en: 'Tax code', ko: '세금 코드' };
const NHAN_DIEN_THOAI = { vi: 'Điện thoại', en: 'Phone', ko: '전화' };
// Nhãn "Trụ sở công ty" đứng ngay dưới dòng © (SEO 24/11/2026), trên ba dòng pháp nhân — để Google không nhầm địa chỉ
// pháp nhân là nhà hàng.
const NHAN_TRU_SO = { vi: 'Trụ sở công ty', en: 'Company office', ko: '회사 사무소' };
const dongPhapNhan = nn => [
  NHAN_TRU_SO[nn],
  `CÔNG TY TNHH SLK GROUP · ${NHAN_MA_SO_THUE[nn]}: 0319712805`,
  '38 Đường 49-BTT, Phường Bình Trưng, Thành phố Hồ Chí Minh',
  `${NHAN_DIEN_THOAI[nn]}: 0961 245 124`,
];
// Dòng thứ tư dưới dòng ©: email (Khánh giao 16/11/2026; địa chỉ email còn chờ trả lời — chỉ so nhãn).
const NHAN_EMAIL = { vi: 'Email', en: 'Email', ko: '이메일' };
// Nhóm CHÍNH SÁCH của chân trang: tám trang chính sách rồi Quyền riêng tư, đúng thứ tự, đúng thứ tiếng. Chép tay.
const LINK_CHINH_SACH = {
  vi: ['/dieu-khoan', '/chinh-sach-gia', '/thanh-toan', '/giao-hang', '/doi-tra-hoan-tien', '/khieu-nai', '/dieu-kien-ban-hang', '/ho-tro', '/quyen-rieng-tu'],
  en: ['/en/terms', '/en/pricing', '/en/payment', '/en/delivery', '/en/returns', '/en/complaints', '/en/conditions', '/en/support', '/en/privacy'],
  ko: ['/ko/terms', '/ko/pricing', '/ko/payment', '/ko/delivery', '/ko/returns', '/ko/complaints', '/ko/conditions', '/ko/support', '/ko/privacy'],
};
// Cột Thông tin của chân trang: Các phần thịt bò đứng đầu (SEO 23/11/2026), rồi Tuyển dụng, Xóa dữ liệu. Chép tay.
// Trang tiếng Việt có thêm Kiến thức thịt bò (/kien-thuc) ngay sau Các phần thịt bò khi mục có bài đã tới ngày đăng, tức là
// khi sitemap có /kien-thuc (cùng điều kiện baiDaDang của lib/kien-thuc.ts): linkThongTin bên dưới.
const LINK_THONG_TIN = {
  vi: ['/phan-thit-bo', '/tuyen-dung', '/xoa-du-lieu'],
  en: ['/en/beef-cuts', '/en/jobs', '/en/data-deletion'],
  ko: ['/ko/beef-cuts', '/ko/jobs', '/ko/data-deletion'],
};
const linkThongTin = (nn, coKienThuc) => (nn === 'vi' && coKienThuc ? ['/phan-thit-bo', '/kien-thuc', '/tuyen-dung', '/xoa-du-lieu'] : LINK_THONG_TIN[nn]);
// Hàng menu đầu trang (hiện từ 1080px, luôn có trong HTML): trang tiếng Việt có mục Kiến thức (/kien-thuc) ngay trước Đến
// Beeftown khi mục có bài đã tới ngày đăng (sitemap có /kien-thuc) — Khánh 15/12/2026 "Có, thêm vào menu". Trang danh
// sách: aria-current="page"; trang bài: "true"; trang khác: không. Trang tiếng Anh, Hàn: không có mục.
const menuKienThucDung = (menu, nn, duong, coKienThuc) => {
  const i = menu.findIndex(m => m.href === '/kien-thuc');
  if (!(nn === 'vi' && coKienThuc)) return !menu.some(m => /\/kien-thuc/.test(m.href ?? ''));
  const mong = duong === '/kien-thuc' ? 'page' : duong.startsWith('/kien-thuc/') ? 'true' : null;
  return menu.filter(m => m.href === '/kien-thuc').length === 1 && menu[i + 1]?.href === '/den-beeftown' && menu[i].dang === mong;
};
// Dòng «Đọc thêm» cuối khối hỏi đáp của trang Các phần thịt bò (BAI_DOC_THEM_PHAN_BO của lib/kien-thuc.ts): chỉ trang tiếng
// Việt, chỉ bài đã tới ngày đăng (có trong sitemap). Chép tay.
const BAI_DOC_THEM_PHAN_BO = ['/kien-thuc/thit-bo-mat-la-gi'];
// Link «Xem các phần thịt bò» ở cuối khối ba bước (BaBuoc; trước 07/12/2026 ở dải Quầy chọn bò) — chỉ ở trang chủ.
const TRANG_CHU_BA = { '/': 'vi', '/en': 'en', '/ko': 'ko' };
const LINK_PHAN_BO_BA_BUOC = { vi: '/phan-thit-bo', en: '/en/beef-cuts', ko: '/ko/beef-cuts' };
/** Ba dòng ngay dưới dòng ©, đúng thứ tự. */
const coPhapNhan = (dongChan, iBanQuyen, phapNhan) =>
  iBanQuyen > -1 && phapNhan.every((dong, i) => dongChan[iBanQuyen + 1 + i] === dong);
// Trang Mua thịt về: chưa nối database là trạng thái "chưa mở" — không form chọn gói, không giá (bản thiết kế PR 2,
// mục 2.5). Trang có form khi mở kiểm ở thu-day-du.mjs nhóm 12 (Supabase giả).
const TRANG_FORM = ['/dat-ban', '/en/book', '/ko/book', '/tuyen-dung', '/en/jobs', '/ko/jobs', '/mua-thit-ve', '/en/buy-meat', '/ko/buy-meat'];
const TRANG_HOI_BAN = ['/dat-ban', '/en/book', '/ko/book'];
const CHU_THANH_CONG = /thành công|\bsuccess|성공/i;
// Lời hứa của form hỏi bàn: gửi yêu cầu trên trang, nhà hàng gọi lại. Form đóng thì mô tả và đoạn
// mở đầu không được nói câu này (kiểm site thật 07/10/2026) — chép tay, như crm/test/test-cong-khai-hoi-ban-dong.mjs.
const HUA_FORM = {
  vi: /gọi lại|gửi yêu cầu/i,
  en: /call you back|(?<!cannot )send (?:a|your)(?: table)? request/i,
  ko: /전화드려요|전화로 안내|문의를 보내 주세요/,
};
// Trang 404: một đường dẫn lạ cho mỗi thứ tiếng.
const TRANG_KHONG_CO = [['/khong-co-trang-nay', 'vi'], ['/en/khong-co', 'en'], ['/ko/khong-co', 'ko']];
const CO_MAN_HINH = [
  // 320px: điện thoại nhỏ nhất, và cũng là máy tính 1280px phóng to 400 % (WCAG 1.4.10 — không cuộn ngang).
  { ten: 'điện thoại nhỏ', width: 320, height: 568 },
  { ten: 'điện thoại', width: 360, height: 740 },
  { ten: 'điện thoại lớn', width: 390, height: 844 },
  // 430px: điện thoại rộng nhất đang bán. Từ 400px lề hai bên không còn là 20px mà lớn dần theo 5 % bề rộng
  // (--le: clamp(20px, 5vw, 40px)) — cỡ này giữ cho phép đo và trang không lệch nhau ở khoảng 400–599px.
  { ten: 'điện thoại rộng', width: 430, height: 932 },
  { ten: 'máy tính bảng dọc', width: 768, height: 1024 },
  { ten: 'máy tính bảng', width: 800, height: 1280 },
  { ten: 'máy tính bảng ngang', width: 1024, height: 768 },
  { ten: 'máy tính', width: 1366, height: 768 },
  { ten: 'màn rộng', width: 1440, height: 900 },
];

// Trang nói về đường lên tầng 3 phải in đúng từng chữ câu chỉ đường ngay trong nội dung chính — chân
// trang cũng có câu đó trên mọi trang, nên đọc <main>, không đọc cả trang. Chép tay ở đây, KHÔNG
// đọc lib/chu.ts — sửa nhầm một chữ ở đó thì phép thử này đỏ. Chữ của câu là Claude đề xuất, chờ
// Khánh duyệt: Khánh duyệt chữ khác thì sửa ở lib/chu.ts, ở đây và ở hai file test của crm cùng lúc.
const TRANG_LOI_LEN = ['/', '/en', '/ko', '/den-beeftown', '/en/visit', '/ko/visit', '/dat-ban', '/en/book', '/ko/book'];
const CAU_CHI_DUONG = {
  vi: 'Lối vào riêng ngay cạnh GS25, đi thang máy lên tầng 3.',
  en: 'Use our own entrance, right next to GS25, and take the lift to Floor 3.',
  ko: 'GS25 바로 옆 전용 입구로 들어와 엘리베이터로 3층까지 올라오세요.',
};
const DUONG_NHA_HANG = '63 Hồ Tùng Mậu';
const DIA_CHI_JSON_LD = 'Tầng 3, 63 Hồ Tùng Mậu';
const PHUONG_JSON_LD = 'Phường Sài Gòn';   // Khánh xác nhận 12/12/2026
// Mẫu tìm chữ sai về địa điểm nằm ở mau-dia-diem.mjs (dùng chung với hai file test của crm, có bảng
// câu thử). Sau khi bỏ dòng pháp nhân ở trên, cả trang không được còn tên đường, tên phường của địa
// chỉ khác — kể cả trong thẻ mô tả, JSON-LD, alt ảnh — và chữ khách đọc không được có vế phường / quận
// nào. Chạy với --url trên trang thật thì đây cũng là chỗ lộ ra một bản công bố (dia_chi_hien_thi,
// mo_ta_og… trong /noi-bo) còn ghi địa chỉ khác. Số nhà "11-21" chỉ tìm trong chữ khách đọc: trong
// HTML thô, nét vẽ SVG cũng có dãy số kiểu đó.

/**
 * Các phép đo thêm của một trang (chạy TRONG trang). Trả về danh sách chỗ sai của từng phép.
 * Tương phản: chỉ xét chữ mà mọi lớp nền phía sau là MÀU ĐẶC — gặp ảnh nền / gradient thì
 * bỏ qua (không tính được bằng màu); nền nửa trong suốt thì trộn dần với lớp bên dưới.
 */
function doTrang() {
  const hien = el => {
    const k = el.getBoundingClientRect();
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && k.width > 0 && k.height > 0;
  };

  const anhThieu = [...document.images]
    .filter(i => !i.hasAttribute('width') || !i.hasAttribute('height') || !i.hasAttribute('alt'))
    .map(i => `${i.getAttribute('src') ?? i.currentSrc} (thiếu ${['width', 'height', 'alt'].filter(a => !i.hasAttribute(a)).join(', ')})`);
  // Ngoại lệ hẹp: ảnh chính của bài kiến thức (.kt-anh-chinh, 15/12/2026) luôn tải ngay vì là phần tử LCP ở mọi điện thoại
  // từ 360 px; ở màn 320 × 568 nó lùi xuống dưới màn đầu chút ít, vẫn trong khoảng Chromium tải trước cả ảnh lazy (1250 px
  // dưới màn hình), nên tải ngay không tốn thêm byte nào. Xa hơn khoảng đó thì vẫn bị bắt.
  const anhKhongLazy = [...document.querySelectorAll('figure.anh img')]
    .filter(i => i.getBoundingClientRect().top + scrollY >= innerHeight && i.getAttribute('loading') !== 'lazy')
    .filter(i => !(i.closest('.kt-anh-chinh') && i.getBoundingClientRect().top + scrollY < innerHeight + 1250))
    .map(i => i.getAttribute('src') ?? i.currentSrc);

  // --- Tương phản (WCAG 2.2) ---
  const mau = s => {
    const m = /^rgba?\(([^)]+)\)$/.exec(String(s).trim());
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    const [r, g, b] = p.slice(0, 3).map(Number);
    const a = p[3] === undefined ? 1 : p[3].endsWith('%') ? parseFloat(p[3]) / 100 : Number(p[3]);
    return [r, g, b, a].some(Number.isNaN) ? null : { r, g, b, a };
  };
  const tron = (tren, duoi) => ({
    r: tren.r * tren.a + duoi.r * (1 - tren.a), g: tren.g * tren.a + duoi.g * (1 - tren.a),
    b: tren.b * tren.a + duoi.b * (1 - tren.a), a: 1,
  });
  const doSang = c => {
    const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const tiLe = (x, y) => { const [s, t] = [doSang(x), doSang(y)].sort((m, n) => n - m); return (s + 0.05) / (t + 0.05); };
  const nenCua = el => {
    const lop = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== 'none') return null;
      const c = mau(cs.backgroundColor);
      if (!c) return null;
      if (c.a > 0) { lop.push(c); if (c.a >= 1) break; }
    }
    return lop.reverse().reduce((nen, c) => tron(c, nen), { r: 255, g: 255, b: 255, a: 1 });
  };
  const tuongPhan = [];
  const daXet = new Set();
  const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = di.nextNode(); n; n = di.nextNode()) {
    const el = n.parentElement;
    if (!n.nodeValue.trim() || !el || daXet.has(el)) continue;
    daXet.add(el);
    if (el.closest('[aria-hidden="true"], script, style, noscript, template, .an-chu') || !hien(el)) continue;
    const cs = getComputedStyle(el);
    const chu = mau(cs.color);
    if (!chu || chu.a === 0) continue;
    const nen = nenCua(el);
    if (!nen) continue;
    let mo = 1;
    for (let e = el; e; e = e.parentElement) mo *= Number(getComputedStyle(e).opacity);
    const r = tiLe(tron({ ...chu, a: chu.a * mo }, nen), nen);
    const co = parseFloat(cs.fontSize);
    const can = co >= 24 || (co >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5;
    if (r + 0.005 < can) {
      tuongPhan.push(`«${n.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 40)}» ${r.toFixed(2)}:1 < ${can}:1 (${cs.color} trên rgb(${[nen.r, nen.g, nen.b].map(Math.round).join(', ')}), ${co}px)`);
    }
  }

  return {
    soH1: document.querySelectorAll('h1').length,
    anhThieu, anhKhongLazy, tuongPhan,
    chuChan: document.querySelector('footer')?.innerText ?? '',
    chuChinh: document.querySelector('main')?.innerText ?? '',
    // Mọi chữ khách hoặc máy tìm kiếm đọc được: tiêu đề, thẻ meta, JSON-LD, chữ hiện trong <body>, alt / aria-label / title.
    chuCaTrang: [
      document.title,
      ...[...document.querySelectorAll('meta[content]')].map(m => m.getAttribute('content')),
      ...[...document.querySelectorAll('script[type="application/ld+json"]')].map(k => k.textContent),
      document.body.innerText,
      ...[...document.querySelectorAll('[alt], [aria-label], [title]')].flatMap(e => ['alt', 'aria-label', 'title'].map(a => e.getAttribute(a))),
    ].filter(Boolean).join('\n'),
    // Cả HTML của trang — để đếm dòng pháp nhân và tìm địa chỉ khác ở chỗ không hiện thành chữ.
    htmlTrang: document.documentElement.outerHTML,
    // Hai bài tổng hợp quán nướng (Khánh duyệt 25/12/2026, lên 01/01/2027): các khối chữ trong thân bài KHÔNG nhắc Beeftown — chúng ghi địa chỉ của quán
    // khác. Phép đo địa chỉ bỏ đúng các khối này; đầu trang, chân trang, JSON-LD và khối nhắc Beeftown vẫn đo như mọi trang.
    // doTrang chạy trong trình duyệt (page.evaluate) nên không thấy hằng của file: danh sách chép tay ở đây.
    khoiQuanKhac: ['/kien-thuc/quan-nuong-quan-1', '/kien-thuc/quan-nuong-bo-mat-sai-gon'].includes(location.pathname)
      ? [...document.querySelectorAll('main article :is(p, li, dd, dt, td, th, h2, h3, caption)')]
        .filter(e => !/beeftown/i.test(e.innerText)).flatMap(e => [e.innerText, e.outerHTML]).filter(Boolean)
        .sort((a, b) => b.length - a.length)
      : [],
    diaChiJsonLd: (() => {
      try { return JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null')?.address ?? null; }
      catch { return null; }
    })(),
    // JSON-LD của nhà hàng có khai giờ mở cửa không (chỉ được khi giờ đã công bố — lib/gio-mo-cua.ts).
    coGioJsonLd: (() => {
      try { return 'openingHoursSpecification' in (JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null') ?? {}); }
      catch { return null; }
    })(),
    // SEO 23/11/2026: phông Montserrat tự phát (preload, không stylesheet Google cho Montserrat) và dòng hiệu của trang chủ.
    phongPreload: [...document.querySelectorAll('link[rel="preload"][as="font"]')].map(l => l.getAttribute('href')),
    coGoogleMontserrat: [...document.querySelectorAll('link[rel="stylesheet"]')].some(l => /family=Montserrat/.test(l.href)),
    // PageSpeed 14/12/2026: CSS của trang nhúng trong <head> (astro.config.mjs, build.inlineStylesheets) — không file
    // /_astro/*.css nào chặn hiển thị.
    cssRieng: [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.getAttribute('href') ?? '').filter(h => h.startsWith('/_astro/')),
    dongHieu: (document.querySelector('main .kmd .hieu')?.textContent ?? '').trim(),
  };
}

// ---------------------------------------------------------------------------
const i = process.argv.indexOf('--url');
const URL_NGOAI = i > -1 ? process.argv[i + 1] : null;
// --chi gõ sai (thiếu số, có mục không phải số): dừng ngay, chưa build, chưa bật máy chủ.
if (CHON_NHOM.loi) { console.error(`\x1b[31m${CHON_NHOM.loi}\x1b[0m`); process.exit(1); }

rmSync(ANH_LOI, { recursive: true, force: true });
// Ctrl+C giữa chừng: may-chu-ban-build.mjs tự tắt wrangler dev (nhóm tiến trình riêng) trước khi thoát.
console.log('\x1b[1m\nBEEFTOWN — KIỂM THỬ BẰNG TRÌNH DUYỆT THẬT\x1b[0m');
console.log('='.repeat(60));

let mayChu = null;
let trinhDuyet = null;
try {
  const goc = URL_NGOAI ?? (mayChu = await batMayChu()).goc;
  console.log(`Trang: ${goc}`);
  trinhDuyet = await moChromium(chromium);
  const trang = await danhSachTrang(goc);
  const chupLoi = async (page, ten) => {
    mkdirSync(ANH_LOI, { recursive: true });
    await page.screenshot({ path: join(ANH_LOI, `${ten.replace(/[^a-z0-9-]+/gi, '_')}.png`), fullPage: true }).catch(() => {});
  };

  // =========================================================================
  await nhom(`1 · ${trang.length} TRANG CÔNG KHAI Ở ${CO_MAN_HINH.length} CỠ MÀN HÌNH`, async () => {
    for (const co of CO_MAN_HINH) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: co.width, height: co.height } });
      for (const duong of trang) {
        const page = await ctx.newPage();
        const loiJs = [], taiHong = [];
        const cuaTrang = u => u.startsWith(goc);
        page.on('pageerror', e => loiJs.push(e.message));
        page.on('console', m => { if (m.type() === 'error' && cuaTrang(m.location().url || goc)) loiJs.push(m.text()); });
        page.on('requestfailed', r => { if (cuaTrang(r.url())) taiHong.push(`${r.url()} (${r.failure()?.errorText})`); });
        page.on('response', r => { if (cuaTrang(r.url()) && r.status() >= 400) taiHong.push(`${r.url()} HTTP ${r.status()}`); });

        const r = await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        const kq = await page.evaluate(() => {
          const chan = document.querySelector('footer');
          return {
            lang: document.documentElement.lang,
            rong: document.documentElement.scrollWidth,
            khung: window.innerWidth,
            // innerText: chỉ chữ thật sự hiện ra (ảnh, chữ bị ẩn không có ở đây), mỗi khối một dòng.
            dongChan: (chan?.innerText ?? '').split('\n').map(s => s.trim()).filter(Boolean),
            coChan: !!chan,
            linkChinhSach: [...(chan?.querySelectorAll('nav[aria-labelledby="ct-chinh-sach"] a') ?? [])].map(a => a.getAttribute('href')),
            linkThongTin: [...(chan?.querySelectorAll('nav[aria-labelledby="ct-thong-tin"] a') ?? [])].map(a => a.getAttribute('href')),
            menu: [...document.querySelectorAll('header .dt-nav a')].map(a => ({ href: a.getAttribute('href'), dang: a.getAttribute('aria-current') })),
            // Từ 1080px hàng menu hiện: mọi link nằm giữa logo và cụm nút bên phải, một dòng, cụm nút không ra khỏi màn hình.
            menuChat: (() => {
              const nav = document.querySelector('header .dt-nav');
              if (!nav || !nav.checkVisibility()) return null;
              const logo = document.querySelector('header .dt-logo').getBoundingClientRect();
              const phai = document.querySelector('header .dt-phai').getBoundingClientRect();
              const k = [...nav.querySelectorAll('a')].map(a => a.getBoundingClientRect());
              const sai = [];
              if (k[0].left < logo.right - 0.5) sai.push(`link đầu (${k[0].left.toFixed(0)}px) đè logo (${logo.right.toFixed(0)}px)`);
              if (k.at(-1).right > phai.left + 0.5) sai.push(`link cuối (${k.at(-1).right.toFixed(0)}px) đè cụm nút (${phai.left.toFixed(0)}px)`);
              if (phai.right > window.innerWidth + 0.5) sai.push(`cụm nút ra khỏi màn hình (${phai.right.toFixed(0)}px)`);
              if (k.some(r => Math.abs(r.top - k[0].top) > 0.5)) sai.push('link không cùng một dòng');
              return sai;
            })(),
            linkPhanBo: [...document.querySelectorAll('.bb-phan-bo a.lien-ket')].map(a => a.getAttribute('href')),
            // Có chữ trong HTML mà không đọc được thì cũng như không: bị ẩn, khung rỗng, chữ dưới 14px.
            chanAn: !!chan && [...chan.querySelectorAll('p')].some(p => {
              const k = p.getBoundingClientRect();
              return !p.checkVisibility({ opacityProperty: true, visibilityProperty: true })
                || k.width === 0 || k.height === 0 || parseFloat(getComputedStyle(p).fontSize) < 14;
            }),
          };
        });
        const nhan = `${duong} · ${co.ten} ${co.width}px`;
        const them = await page.evaluate(doTrang);
        const giaoDien = await page.evaluate(doGiaoDien);
        const iBanQuyen = kq.dongChan.findIndex(d => DONG_BAN_QUYEN.test(d));
        const phapNhan = dongPhapNhan(ngonNguCua(duong));
        // Chữ của trang sau khi bỏ dòng pháp nhân: tên đường / tên phường của địa chỉ khác tìm cả trong HTML thô,
        // số nhà và vế phường / quận chỉ tìm trong chữ khách đọc.
        const boQuanKhac = chuDo => them.khoiQuanKhac.reduce((c, k) => c.split(k).join('\n'), chuDo);
        const chuKhongPhapNhan = boQuanKhac(boPhapNhan(them.chuCaTrang, phapNhan[2]));
        const diaChiKhac = TEN_DIA_CHI_KHAC.tim(boQuanKhac(boPhapNhan(them.htmlTrang, phapNhan[2])))
          ?? TEN_DIA_CHI_KHAC.tim(chuKhongPhapNhan) ?? SO_NHA_KHAC.tim(chuKhongPhapNhan);
        const phuongQuan = PHUONG_QUAN.tim(chuKhongPhapNhan);
        const tot = [
          ok(`${nhan}: HTTP 200, đúng lang="${ngonNguCua(duong)}"`, r?.status() === 200 && kq.lang === ngonNguCua(duong),
             `HTTP ${r?.status()}, lang="${kq.lang}"`),
          ok(`${nhan}: không lỗi JavaScript, không tải hỏng`, !loiJs.length && !taiHong.length,
             [...loiJs, ...taiHong].slice(0, 3).join(' | ')),
          ok(`${nhan}: không tràn ngang`, kq.rong <= kq.khung + 1, `rộng ${kq.rong}px > khung ${kq.khung}px`),
          ok(`${nhan}: chân trang — ngay dưới dòng "© … Beeftown · Beef Specialty Restaurant" là pháp nhân SLK GROUP (tên, mã số thuế, địa chỉ, điện thoại), chữ HTML đúng từng ký tự, hiện trên màn hình`,
             kq.coChan && !kq.chanAn && coPhapNhan(kq.dongChan, iBanQuyen, phapNhan),
             !kq.coChan ? 'trang không có <footer>'
               : kq.chanAn ? 'một dòng chân trang bị ẩn hoặc chữ dưới 14px' : JSON.stringify(kq.dongChan)),
          ok(`${nhan}: chân trang — dòng "${NHAN_EMAIL[ngonNguCua(duong)]}: …" ngay dưới số điện thoại pháp nhân; nhóm Chính sách đủ 9 link đúng thứ tự, đúng thứ tiếng`,
             iBanQuyen > -1 && (kq.dongChan[iBanQuyen + 5] ?? '').startsWith(`${NHAN_EMAIL[ngonNguCua(duong)]}: `)
               && JSON.stringify(kq.linkChinhSach) === JSON.stringify(LINK_CHINH_SACH[ngonNguCua(duong)]),
             `${kq.dongChan[iBanQuyen + 5] ?? '(không có dòng)'} · ${kq.linkChinhSach.join(' ')}`),
          ok(`${nhan}: chân trang — cột Thông tin có link trang Các phần thịt bò đứng đầu, ${ngonNguCua(duong) === 'vi' && trang.includes('/kien-thuc') ? 'rồi Kiến thức thịt bò (chỉ trang tiếng Việt, mục có bài), ' : 'rồi '}Tuyển dụng, Xóa dữ liệu, đúng thứ tiếng`,
             JSON.stringify(kq.linkThongTin) === JSON.stringify(linkThongTin(ngonNguCua(duong), trang.includes('/kien-thuc'))), kq.linkThongTin.join(' ')),
          ok(`${nhan}: menu đầu trang — ${ngonNguCua(duong) === 'vi' && trang.includes('/kien-thuc') ? 'đúng một mục Kiến thức ngay trước Đến Beeftown, đánh dấu đang xem đúng trang' : 'không có mục Kiến thức (chỉ trang tiếng Việt, mục có bài)'}${kq.menuChat ? '; hàng menu một dòng, không đè logo hay cụm nút' : ''}`,
             menuKienThucDung(kq.menu, ngonNguCua(duong), duong, trang.includes('/kien-thuc')) && !kq.menuChat?.length,
             `${kq.menu.map(m => m.href + (m.dang ? `[${m.dang}]` : '')).join(' ')} ${kq.menuChat?.join(' | ') ?? ''}`),
          ok(`${nhan}: ${TRANG_CHU_BA[duong] ? 'khối ba bước kết thúc bằng đúng một link «Xem các phần thịt bò» sang trang Các phần thịt bò' : 'không có link cuối khối ba bước (chỉ trang chủ có)'}`,
             JSON.stringify(kq.linkPhanBo) === JSON.stringify(TRANG_CHU_BA[duong] ? [LINK_PHAN_BO_BA_BUOC[TRANG_CHU_BA[duong]]] : []), kq.linkPhanBo.join(' ')),
          ok(`${nhan}: đúng một <h1>`, them.soH1 === 1, `${them.soH1} thẻ h1`),
          ok(`${nhan}: mọi <img> có width, height, alt`, !them.anhThieu.length, them.anhThieu.slice(0, 3).join(' | ')),
          ok(`${nhan}: ảnh minh họa dưới màn hình đầu có loading="lazy"`, !them.anhKhongLazy.length, them.anhKhongLazy.slice(0, 3).join(' | ')),
          ...Object.entries(PHEP_DO).map(([khoa, ten]) =>
            ok(`${nhan}: ${ten}`, giaoDien[khoa]?.length === 0, (giaoDien[khoa] ?? ['không đo được']).slice(0, 4).join(' | '))),
          ok(`${nhan}: chân trang có địa chỉ "${DUONG_NHA_HANG}" kèm "phường Sài Gòn" (bản build không database; địa chỉ đầy đủ không còn vế "Quận 1 cũ", Khánh chốt 18/12/2026) và câu chỉ đường`,
             them.chuChan.includes(DUONG_NHA_HANG) && (URL_NGOAI || them.chuChan.includes('phường Sài Gòn'))
               && motDong(them.chuChan).includes(CAU_CHI_DUONG[ngonNguCua(duong)]),
             motDong(them.chuChan).slice(0, 200)),
          // SEO 23/11/2026: phông Montserrat tự phát (preload bộ latin, không stylesheet Google cho Montserrat); JSON-LD
          // chưa công bố giờ thì không có openingHoursSpecification; trang chủ có dòng hiệu đúng tiếng của trang.
          ok(`${nhan}: phông Montserrat tự phát — preload /phong/montserrat-5.3.0-latin-wght.woff2, không stylesheet Google cho Montserrat`,
             them.phongPreload.includes('/phong/montserrat-5.3.0-latin-wght.woff2') && !them.coGoogleMontserrat,
             `preload: ${them.phongPreload.join(', ') || '(không có)'} · stylesheet Google Montserrat: ${them.coGoogleMontserrat}`),
          ...(URL_NGOAI ? [] : [ok(`${nhan}: JSON-LD chưa công bố giờ phục vụ → không có openingHoursSpecification`, them.coGioJsonLd === false, String(them.coGioJsonLd))]),
          ...(URL_NGOAI ? [] : [ok(`${nhan}: CSS nhúng trong trang — không file /_astro/*.css chặn hiển thị (PageSpeed 14/12/2026)`,
              them.cssRieng.length === 0, them.cssRieng.join(', '))]),
          ...(duongDanTuongUng('/', ngonNguCua(duong)) === duong
            ? [ok(`${nhan}: dòng hiệu trên câu chính là "${chu(ngonNguCua(duong)).dongHieu}" (đúng tiếng của trang, không còn "Beef Specialty Restaurant")`,
                  them.dongHieu === chu(ngonNguCua(duong)).dongHieu && !/Beef Specialty/i.test(them.dongHieu), them.dongHieu)]
            : []),
          ...(TRANG_LOI_LEN.includes(duong)
            ? [ok(`${nhan}: nội dung chính in đúng từng chữ câu chỉ đường (lối vào riêng ngay cạnh GS25, thang máy lên tầng 3)`,
                  motDong(them.chuChinh).includes(CAU_CHI_DUONG[ngonNguCua(duong)]))]
            : []),
          // Trang thật (--url) có thể đang in bản công bố của /noi-bo: cả dòng đó nằm ở streetAddress, nên chỉ
          // đòi có "63 Hồ Tùng Mậu". Bản build không database thì phải đúng từng trường của địa chỉ cố định.
          ok(`${nhan}: JSON-LD ghi streetAddress "${DIA_CHI_JSON_LD}", addressLocality "${PHUONG_JSON_LD}"`,
             typeof them.diaChiJsonLd?.streetAddress === 'string'
               && (URL_NGOAI
                 ? them.diaChiJsonLd.streetAddress.includes(DUONG_NHA_HANG)
                 : them.diaChiJsonLd.streetAddress === DIA_CHI_JSON_LD && them.diaChiJsonLd.addressLocality === PHUONG_JSON_LD)
               && !TEN_DIA_CHI_KHAC.tim(JSON.stringify(them.diaChiJsonLd)) && !SO_NHA_KHAC.tim(JSON.stringify(them.diaChiJsonLd)),
             JSON.stringify(them.diaChiJsonLd)),
          ok(`${nhan}: ngoài dòng pháp nhân (có đúng một lần), cả trang không còn địa chỉ nào khác ${DUONG_NHA_HANG}`,
             them.htmlTrang.split(phapNhan[2]).length === 2 && !diaChiKhac,
             `dòng pháp nhân có ${them.htmlTrang.split(phapNhan[2]).length - 1} lần; thấy «${diaChiKhac ?? ''}»`),
          ok(`${nhan}: ngoài dòng pháp nhân, chữ khách đọc không ghi tên phường hay quận nào (trừ "Quận 1 cũ")`, !phuongQuan, `thấy «${phuongQuan ?? ''}»`),
          ok(`${nhan}: không còn chữ về cầu thang bộ, không câu nào nói không có thang máy`, !CAU_THANG.tim(them.chuCaTrang),
             CAU_THANG.tim(them.chuCaTrang) ?? ''),
          ok(`${nhan}: tương phản chữ ≥ 4,5:1 (chữ lớn ≥ 3:1) trên nền màu đặc`, !them.tuongPhan.length,
             them.tuongPhan.slice(0, 3).join(' | ')),
        ];
        if (tot.includes(false)) await chupLoi(page, `${duong}-${co.width}`);
        await page.close();
      }
      await ctx.close();
    }
  });

  // =========================================================================
  if (URL_NGOAI) {
    console.log('\n(Trang thật: bỏ qua mục 2–4 — chúng giả định chưa có database và gửi form thử.)');
  } else {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 360, height: 740 } });
    const page = await ctx.newPage();

    await nhom('2 · CHƯA CÓ DATABASE: FORM ẨN HẲN, KHÔNG BÁO THÀNH CÔNG', async () => {
      for (const duong of TRANG_FORM) {
        await page.goto(goc + duong);
        const soForm = await page.locator('form').count();
        const chu = await page.locator('body').innerText();
        ok(`${duong}: không có form nào (form chưa sẵn sàng thì ẩn hẳn)`, soForm === 0, `${soForm} form`);
        ok(`${duong}: không có chữ "thành công"/"success"/"성공"`, !CHU_THANH_CONG.test(chu), chu.match(CHU_THANH_CONG)?.[0]);
        if (TRANG_HOI_BAN.includes(duong)) {
          const hua = HUA_FORM[ngonNguCua(duong)];
          const moTa = await page.locator('meta[name="description"]').getAttribute('content') ?? '';
          const moTaOg = await page.locator('meta[property="og:description"]').getAttribute('content') ?? '';
          const dan = await page.locator('main p.dan').first().innerText().catch(() => '');
          ok(`${duong}: form đóng → meta description và og:description không hứa gửi yêu cầu / gọi lại`,
             !hua.test(moTa) && !hua.test(moTaOg), `«${moTa}»`);
          ok(`${duong}: form đóng → đoạn mở đầu không hứa gửi yêu cầu / gọi lại`, !!dan && !hua.test(dan), `«${dan}»`);
        }
      }
    });

    await nhom('3 · GỬI THẲNG FORM ĐẶT BÀN: BÁO LỖI, KHÔNG BAO GIỜ BÁO THÀNH CÔNG', async () => {
      for (const duong of ['/dat-ban', '/en/book', '/ko/book']) {
        await page.goto(goc + duong);
        const truoc = await page.locator('body').innerText();
        // Dựng form ngay trên trang rồi bấm gửi — giống kẻ gửi thẳng, hoặc trang cũ còn trong bộ nhớ đệm.
        await Promise.all([
          page.waitForNavigation(),
          page.evaluate(() => {
            const f = document.createElement('form');
            f.method = 'post'; f.action = location.pathname;
            for (const [k, v] of Object.entries({ ho_ten: 'Khách Thử', sdt: '0912345678', ngay: '2030-10-01', gio: '18:00', so_khach: '2' })) {
              const o = document.createElement('input'); o.name = k; o.value = v; f.appendChild(o);
            }
            document.body.appendChild(f); f.submit();
          }),
        ]);
        const sau = await page.locator('body').innerText();
        ok(`${duong}: gửi xong quay về đúng trang`, new URL(page.url()).pathname === duong, page.url());
        ok(`${duong}: không bao giờ báo thành công`, !CHU_THANH_CONG.test(sau), sau.match(CHU_THANH_CONG)?.[0]);
        // Đặt bàn đang đóng thì trang CỐ Ý bỏ câu lỗi của lần gửi và hiện khung "chưa mở đặt bàn" — cũng là
        // sự thật, và cũng chỉ đường sang Facebook. Không được là trang khác, trang trống hay form.
        if (!ok(`${duong}: trang sau khi gửi nói rõ chưa đặt được và chỉ đường sang Facebook`,
                /facebook/i.test(sau) && (sau === truoc || sau.length > truoc.length) && await page.locator('form').count() === 0,
                sau.slice(0, 160))) await chupLoi(page, `gui-thang${duong}`);
      }

      const r = await page.request.post(goc + '/dat-ban', {
        headers: { Origin: 'https://ke-la.example', 'Content-Type': 'application/x-www-form-urlencoded' },
        data: 'ho_ten=x&sdt=0912345678', maxRedirects: 0,
      });
      ok('Gửi từ trang web khác (Origin lạ) → 403', r.status() === 403, `HTTP ${r.status()}`);
    });

    await nhom('4 · KHU NỘI BỘ VÀ HOOK', async () => {
      const r = await page.goto(goc + '/noi-bo');
      ok('/noi-bo → trang đăng nhập (200)', r?.status() === 200 && new URL(page.url()).pathname === '/noi-bo/dang-nhap', page.url());
      for (const [cach, duong] of [['GET', '/hook/ipos/khong-dung'], ['POST', '/hook/ipos/khong-dung'], ['POST', '/hook/messenger']]) {
        const h = await page.request.fetch(goc + duong, { method: cach, data: cach === 'POST' ? '{}' : undefined, maxRedirects: 0 });
        const than = await h.text();
        ok(`${cach} ${duong}: từ chối (4xx/503), không lộ lỗi nội bộ`,
           (h.status() >= 400 && h.status() < 500) || h.status() === 503,
           `HTTP ${h.status()}`);
        ok(`${cach} ${duong}: thân trả lời không có dấu vết lỗi (stack, đường dẫn file)`,
           !/\bat [\w.<>]+ \(|node_modules|\.ts:\d+|Error:/.test(than), than.slice(0, 160));
      }
      // Nhánh riêng của src/worker.ts: khóa sai dạng → 404 chữ trơn, chặn TRƯỚC Astro. Trang 404 của
      // web không được thay câu trả lời này bằng HTML.
      const h = await page.request.get(goc + '/hook/ipos/a/b', { maxRedirects: 0 });
      const thanHook = await h.text();
      ok('GET /hook/ipos/a/b: vẫn là 404 chữ trơn "Không tìm thấy" của src/worker.ts, không phải trang 404 HTML',
         h.status() === 404 && thanHook === 'Không tìm thấy' && !/text\/html/i.test(h.headers()['content-type'] ?? ''),
         `HTTP ${h.status()}, ${h.headers()['content-type']}, «${thanHook.slice(0, 60)}»`);
      // Đường dẫn lạ dưới /noi-bo vẫn đi qua middleware: chưa đăng nhập thì về trang đăng nhập — trang 404
      // không mở ra cho người lạ biết đường dẫn nào có, đường dẫn nào không. Đủ các dạng middleware canh:
      // trong khu nội bộ, sâu trong kho, có / cuối, và tiền tố không có / (/noi-bo-…). Đã đăng nhập thì
      // /noi-bo/… hiện bản 404 NỘI BỘ — phần đó cần database, kiểm ở crm/test/test-noi-bo-khong-co.mjs.
      for (const duong of ['/noi-bo/khong-co-trang-nay', '/noi-bo/kho/khong-co-trang-nay/', '/noi-bo-khong-co-trang-nay']) {
        const nb = await page.request.get(goc + duong, { maxRedirects: 0 });
        ok(`GET ${duong} chưa đăng nhập → chuyển về /noi-bo/dang-nhap, không phải trang 404`,
           nb.status() === 302 && new URL(nb.headers().location ?? '', goc).pathname === '/noi-bo/dang-nhap',
           `HTTP ${nb.status()} → ${nb.headers().location}`);
      }
      // Header bảo vệ của khu nội bộ (rà soát 14/11/2026, lib/header-noi-bo.ts): mọi trả lời dưới /noi-bo — trang
      // đăng nhập (có và không có / cuối), lệnh chuyển hướng của người chưa đăng nhập — cấm trang khác nhúng vào
      // khung và không cho bộ đệm dùng chung giữ. KHÔNG ép no-store (bấm Quay lại sau trang "đang bận" phải còn form
      // đang gõ — lý do ở đầu lib/header-noi-bo.ts). Trang công khai thì không bị gắn gì.
      const camNhung = d => (d['content-security-policy'] ?? '').split(',').some(cs => /^frame-ancestors\s+'none'$/i.test(
        cs.split(';').map(l => l.trim()).find(l => /^frame-ancestors(\s|$)/i.test(l)) ?? '')) && d['x-frame-options'] === 'DENY';
      const rieng = d => /(^|,\s*)(private|no-store)\b/.test(d['cache-control'] ?? '');
      const tomDau = d => `cache-control: ${d['cache-control']} · csp: ${d['content-security-policy']} · x-frame-options: ${d['x-frame-options']}`;
      for (const duong of ['/noi-bo/dang-nhap', '/noi-bo/dang-nhap/', '/noi-bo/kho', '/noi-bo/khong-co-trang-nay']) {
        const nb = await page.request.get(goc + duong, { maxRedirects: 0 });
        ok(`GET ${duong}: cấm nhúng vào khung (frame-ancestors 'none', X-Frame-Options DENY), không vào bộ đệm dùng chung (private hoặc no-store)`,
           camNhung(nb.headers()) && rieng(nb.headers()), `HTTP ${nb.status()} · ${tomDau(nb.headers())}`);
      }
      const dn = (await page.request.get(goc + '/noi-bo/dang-nhap', { maxRedirects: 0 })).headers();
      ok('Trang đăng nhập không bị ép no-store', !/no-store/.test(dn['cache-control'] ?? ''), tomDau(dn));
      const ck = (await page.request.get(goc + '/', { maxRedirects: 0 })).headers();
      // Trang công khai chỉ có bộ header chung của Worker (lib/header-https.ts, SAMEORIGIN) — không có DENY / frame-ancestors / private của khu nội bộ.
      ok('Trang chủ công khai không bị gắn header của khu nội bộ (chỉ X-Frame-Options SAMEORIGIN chung)', !camNhung(ck) && !/private|no-store/.test(ck['cache-control'] ?? '')
         && !/frame-ancestors/.test(ck['content-security-policy'] ?? '') && ck['x-frame-options'] === 'SAMEORIGIN', tomDau(ck));
      ok('Trang chủ công khai có đủ bốn header bảo vệ chung và HSTS nguyên', ck['x-content-type-options'] === 'nosniff' && ck['referrer-policy'] === 'strict-origin-when-cross-origin'
         && (ck['permissions-policy'] ?? '').startsWith('camera=(self), microphone=()') && ck['strict-transport-security'] === 'max-age=31536000', JSON.stringify(ck));
      // Đăng xuất (chưa đăng nhập cũng gửi được: /noi-bo/dang-xuat mở cho mọi người): về trang đăng nhập, kèm lệnh
      // bảo trình duyệt bỏ bản lưu đệm và các trang đã nằm trong bộ nhớ quay lại của nó. Riêng trang vừa bấm Đăng
      // xuất thì lệnh này không gỡ được — khối "NÚT QUAY LẠI" ngay dưới.
      const ra = await page.request.post(goc + '/noi-bo/dang-xuat', {
        headers: { Origin: goc, 'Content-Type': 'application/x-www-form-urlencoded' }, data: '', maxRedirects: 0,
      });
      ok('POST /noi-bo/dang-xuat: 302 về trang đăng nhập, mang Clear-Site-Data: "cache" và header chống nhúng',
         ra.status() === 302 && new URL(ra.headers().location ?? '', goc).pathname === '/noi-bo/dang-nhap'
         && ra.headers()['clear-site-data'] === '"cache"' && camNhung(ra.headers()),
         `HTTP ${ra.status()} → ${ra.headers().location} · clear-site-data: ${ra.headers()['clear-site-data']} · ${tomDau(ra.headers())}`);

      // DẤU PHIÊN: trả lời đăng xuất đổi cookie bt_dau_phien — tín hiệu để trang nội bộ biết phiên đã kết thúc khi
      // trình duyệt đưa nó trở lại từ bộ nhớ (lib/phien.ts xoaToken). JavaScript phải đọc được nó, nên không HttpOnly.
      const cookieDat = ra.headersArray().filter(h => h.name.toLowerCase() === 'set-cookie').map(h => h.value);
      const dauPhien = cookieDat.find(c => c.startsWith('bt_dau_phien=')) ?? '';
      // Lệnh xóa cookie phiên phải mang ĐÚNG Path của lúc đặt (Path=/): mang Path khác thì trả lời trông vẫn đúng mà
      // trình duyệt giữ nguyên cookie (vòng bốn 14/11 — phép kiểm cũ chỉ nhìn "bt_phien=deleted"). Bản build thật là bản
      // PROD nên cookie dấu phải có Secure.
      const xoaPhien = cookieDat.find(c => c.startsWith('bt_phien=')) ?? '';
      ok('POST /noi-bo/dang-xuat: đặt dấu phiên mới (bt_dau_phien) — chuỗi ngẫu nhiên, Path=/, Secure, không HttpOnly; cookie phiên bị xóa bằng lệnh mang đúng Path=/',
         /^bt_dau_phien=[0-9a-f-]{36};/.test(dauPhien) && /;\s*Path=\/(;|$)/i.test(dauPhien) && /;\s*Secure(;|$)/i.test(dauPhien) && !/httponly/i.test(dauPhien)
         && /^bt_phien=(deleted)?;/.test(xoaPhien) && /;\s*Path=\/(;|$)/i.test(xoaPhien), cookieDat.join(' | ').slice(0, 300));

      // NÚT QUAY LẠI SAU KHI ĐĂNG XUẤT (rà soát 14/11/2026, vòng hai và ba). Header ở trên KHÔNG đủ: trang vừa bấm Đăng
      // xuất vẫn nằm trong bộ nhớ quay lại (bfcache) của trình duyệt, bấm Quay lại là hiện ra mà máy chủ không được
      // hỏi. Đoạn mã in thẳng vào đầu mọi trang nội bộ (components/SauDangXuat.astro, lib/sau-dang-xuat.js) so dấu
      // phiên máy chủ in vào trang với dấu trình duyệt đang giữ. Trang rời đi là giấu (lúc nào cũng vậy); lúc hiện lại,
      // dấu không đổi thì cho hiện, dấu đã khác thì vẫn giấu và xin lại trang từ máy chủ.
      //
      // Phải thử bằng Chromium BẢN ĐẦY ĐỦ: bản rút gọn mà chromium.launch() trần dùng không có bfcache, và Playwright
      // còn tắt bfcache bằng một cờ mặc định — thử ở đó thì lỗi này không bao giờ lộ (bản đầu của đợt vá đã kết luận
      // sai đúng vì vậy). Phép đối chứng đầu tiên bắt chính chuyện đó: trình duyệt thử không có bfcache là đỏ.
      // Bản build này không có database nên không đăng nhập được: form Đăng xuất được dựng ngay trên trang đăng nhập
      // — cùng khung NoiBo, cùng đoạn mã; lượt POST /noi-bo/dang-xuat (xóa cookie, đổi dấu) là của Worker thật.
      /**
       * Mọi lời gọi vào trang đều có hạn. Playwright KHÔNG đọc được một trang đang chờ lượt xin lại trang của chính nó
       * (máy chủ chưa trả lời): evaluate() không trả lời cho tới khi trang mới về, và mặc định không có hạn — bản đầu
       * của khối này treo cả bộ thử ở đúng chỗ đó. Hết hạn thì trả `undefined`: mọi phép so bên dưới so ĐÚNG giá trị
       * mong đợi (=== true, === 'hidden'…), nên "không đọc được" không bao giờ thành đạt.
       */
      const coHan = (viec, hetMs = 5000) => {
        let hen;
        return Promise.race([
          Promise.resolve(viec).catch(() => undefined),
          new Promise(xong => { hen = setTimeout(() => xong(undefined), hetMs); }),
        ]).finally(() => clearTimeout(hen));
      };
      const trongTrang = (t, ham, thamSo) => coHan(t.evaluate(ham, thamSo));
      const nghi = ms => new Promise(xong => setTimeout(xong, ms));
      /** Chờ tới khi `dieuKien()` đúng, tối đa hetMs — không chờ cứng: máy CI chậm thì chờ lâu hơn, không đỏ oan. */
      const choDen = async (dieuKien, hetMs = 10_000) => {
        const het = Date.now() + hetMs;
        for (;;) {
          const dat = await dieuKien();
          if (dat || Date.now() >= het) return dat;
          await nghi(100);
        }
      };
      /** Dấu phiên máy chủ in vào trang đang mở, và dấu trình duyệt đang giữ (đoạn mã của trang so đúng hai thứ này). */
      const dauTrongTrang = async t => (await trongTrang(t, () => {
        const the = document.querySelectorAll('head script[data-dau-phien]');
        const khop = document.cookie.match(/(?:^|;\s*)bt_dau_phien=([^;]*)/);
        const ma = the[0]?.textContent ?? '';
        return { soThe: the.length, inVao: the[0]?.getAttribute('data-dau-phien') ?? null, cookie: khop ? khop[1] : '',
                 coMa: ma.includes('bt_dau_phien=') && ma.includes("addEventListener('pagehide'") && ma.includes("addEventListener('pageshow'") };
      })) ?? { khongDocDuoc: true };
      /** Chạy một khối thử có hạn cho CẢ khối: một lời gọi nào đó của trình duyệt không trả lời thì khối đỏ, không treo. */
      const chayCoHan = async (ten, khoi, hetMs = 180_000) => {
        let hen;
        try {
          const ketCuc = await Promise.race([khoi().then(() => 'xong'), new Promise(xong => { hen = setTimeout(() => xong('het-han'), hetMs); })]);
          if (ketCuc !== 'xong') ok(`${ten} chạy xong trong ${hetMs / 60_000} phút`, false, 'hết hạn — trang tải chậm, hoặc một lời gọi vào trình duyệt không trả lời; cảnh đang chạy dở là cảnh ngay sau dòng cuối in ở trên');
        } finally {
          clearTimeout(hen);
        }
      };

      /**
       * Phông chữ của Google được trả lời TẠI CHỖ bằng một bảng kiểu rỗng (vòng bốn 14/11). Khối này mở vài chục trang,
       * route của Playwright tắt bộ đệm HTTP nên trang nào cũng xin lại phông (đo được 89 lượt), và đoạn mã cần thử đứng
       * sau thẻ phông trong <head> — mạng tới Google chậm là cả khối chậm theo, tới mức hết hạn dù mã không sai.
       */
      const phongChuTaiCho = c => c.route(u => /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname),
        tuyen => tuyen.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '' }).catch(() => {}));
      const dungFormDangXuat = t => trongTrang(t, () => {
        const f = document.createElement('form');
        f.method = 'POST'; f.setAttribute('action', '/noi-bo/dang-xuat');
        f.innerHTML = '<button type="submit" id="thu-dang-xuat">Đăng xuất</button>';
        document.body.appendChild(f);
      });
      const bamDangXuat = async (t, dau) => {
        await Promise.all([t.waitForURL(u => !u.search.includes(dau)), t.click('#thu-dang-xuat')]);
        await t.waitForLoadState('load');
      };

      let coBoNho = null;
      try {
        coBoNho = await moChromium(chromium, { channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
      } catch (e) {
        ok('Mở được Chromium bản đầy đủ để thử nút Quay lại (thiếu thì: cd web && npx playwright install chromium)', false, String(e.message).split('\n')[0]);
      }
      if (coBoNho) {
        const thuNutQuayLai = async () => {
          const ctxLui = await coBoNho.newContext();
          await phongChuTaiCho(ctxLui);
          const tab = await ctxLui.newPage();
          const dieuHuong = t => {
            const ds = [];
            t.on('request', r => { if (r.isNavigationRequest()) ds.push(new URL(r.url()).pathname + new URL(r.url()).search); });
            return ds;
          };
          const yeuCau = dieuHuong(tab);
          const taiFile = [];
          tab.on('request', r => { if (/sau-dang-xuat/.test(r.url())) taiFile.push(r.url()); });
          // CHÍNH TRANG ghi lại nó đang bị giấu hay hiện ở ba lúc (vào sessionStorage — còn qua lần chuyển trang, riêng
          // từng tab; nhãn là "b" + số ở ?buoc= của trang, để cảnh sau không đọc nhầm của cảnh trước):
          //   · hien — lúc trang hiện lại từ bộ nhớ, TRƯỚC khi đoạn mã của trang kịp chạy: 'hidden' ở đây nghĩa là trạng
          //            thái trình duyệt cất đi là trạng thái đã giấu (khung hình nào được vẽ ra thì đo riêng bằng quay màn
          //            hình — khối "KHUNG HÌNH KHI BẤM QUAY LẠI");
          //   · cho  — 0,6 giây sau đó, nếu trang cũ còn sống (máy chủ chưa trả lời lượt xin lại);
          //   · roi  — lúc trang RỜI đi, SAU khi đoạn mã của trang đã chạy;
          //   · giau — lần đầu trang bị giấu thì thân trang (<body>) đã được dựng chưa. Không ghi trạng thái tải của
          //            tài liệu: lệnh xin lại trang hủy việc đọc trang, và trình duyệt báo tài liệu "complete" ngay lúc đó;
          //   · kieu — trình duyệt dựng từng tài liệu ở địa chỉ này theo kiểu nào, nối theo thứ tự: "navigate" (mở
          //            thường), "back_forward" (bấm Quay lại mà phải dựng lại trang), "reload" (tải lại). Trang hiện
          //            lại từ bfcache không phải tài liệu mới nên không thêm gì.
          // Sự kiện gửi tới window chạy các tai nghe theo THỨ TỰ GẮN (cờ capture không đổi được thứ tự — đã thử: bản
          // đầu của khối này dựa vào cờ đó và đo nhầm). Nên tai nghe "hien" / "cho" gắn bằng addInitScript — chạy ở đầu
          // mỗi tài liệu mới, trước mọi mã của trang; tai nghe "roi" gắn bằng danhDau sau khi trang tải xong.
          await ctxLui.addInitScript(() => {
            const nhan = () => 'b' + (new URLSearchParams(location.search).get('buoc') ?? '');
            try {
              const khoa = `thu:${nhan()}:kieu`;
              sessionStorage.setItem(khoa, `${sessionStorage.getItem(khoa) ?? ''}${performance.getEntriesByType('navigation')[0]?.type ?? '?'},`);
            } catch { /* tài liệu chưa có địa chỉ thật (about:blank) — không cần ghi */ }
            // "Lúc hiện lại" = sự kiện ĐẾN TRƯỚC giữa visibilitychange (thẻ hiện ra) và pageshow: Chromium báo
            // visibilitychange trước pageshow khi đưa một trang ra từ bộ nhớ (đã đo), và đoạn mã của trang nghe cả hai.
            let daRoi = false;
            window.addEventListener('pagehide', () => { daRoi = true; });
            const ghiLucHien = () => {
              if (!daRoi) return;
              daRoi = false;
              const dangGiau = () => document.documentElement.style.visibility || 'hien';
              sessionStorage.setItem(`thu:${nhan()}:hien`, dangGiau());
              setTimeout(() => sessionStorage.setItem(`thu:${nhan()}:cho`, dangGiau()), 600);
            };
            document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ghiLucHien(); });
            window.addEventListener('pageshow', suKien => { if (suKien.persisted) ghiLucHien(); });
            let daGhi = false;
            new MutationObserver(() => {
              if (daGhi || document.documentElement?.style.visibility !== 'hidden') return;
              daGhi = true;
              sessionStorage.setItem(`thu:${nhan()}:giau`, document.body ? 'co-than' : 'chua-co-than');
            }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
          });
          const danhDau = (t, nhan) => trongTrang(t, n => {
            window.__taiLieuCu = true;
            window.addEventListener('pagehide', () => sessionStorage.setItem(`thu:${n}:roi`, document.documentElement.style.visibility || 'hien'));
          }, nhan);
          const ghiNhan = async (t, nhan) => (await trongTrang(t, n => Object.fromEntries(
            ['roi', 'hien', 'cho', 'giau', 'kieu'].map(ten => [ten, sessionStorage.getItem(`thu:${n}:${ten}`)])), nhan)) ?? { khongDocDuoc: true };
          /** true = còn tài liệu cũ; false = tài liệu mới; undefined = không đọc được trang. */
          const conTaiLieuCu = t => trongTrang(t, () => window.__taiLieuCu === true);
          /**
           * Bấm Quay lại rồi chờ trang về tới địa chỉ có `dau`. Lùi bằng history.back(): page.goBack() chờ sự kiện load,
           * thứ không có khi trang hiện lại từ bfcache. Trả:
           *   · taiLai    — sau khi quay về, trình duyệt có XIN LẠI trang đó từ máy chủ không. Mong xin lại thì chờ lượt
           *                 xin đó tới 10 giây; không mong thì chờ 1 giây yên lặng (lệnh xin lại, nếu có, phát lượt xin
           *                 ngay trong lúc trang hiện ra — không phụ thuộc máy chủ trả lời nhanh hay chậm);
           *   · taiLieuCu — trang đang hiện có còn là tài liệu cũ (còn dấu JavaScript đặt trước đó) không;
           *   · dauKhop   — trang đang hiện mang đúng dấu phiên trình duyệt đang giữ không. Sau một lần đăng xuất, chỉ
           *                 bản máy chủ VỪA dựng mới mang dấu mới: "có lượt xin trang" chưa đủ nói là máy chủ đã trả
           *                 lời (trình duyệt có thể tự trả bằng bản lưu đệm), dấu khớp thì đủ.
           */
          const lui = async (t, ds, dau, mongTaiLai) => {
            const moc = ds.length;
            await trongTrang(t, () => { history.back(); });
            await choDen(() => t.url().includes(dau));
            const xinLai = () => ds.slice(moc).some(y => y.includes(dau));
            if (mongTaiLai) await choDen(xinLai); else await nghi(1000);
            // Chỉ chờ trang tải xong khi nó ĐƯỢC xin lại. Trang hiện lại từ bfcache không có sự kiện load: chờ là chờ hết
            // hạn mặc định 30 giây của Playwright (vòng ba 14/11 đo được hai lần chờ như vậy ở bản đầu).
            if (xinLai()) {
              await t.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
              await choDen(async () => (await conTaiLieuCu(t)) === false);
            }
            const dauSau = await dauTrongTrang(t);
            return { taiLai: xinLai(), taiLieuCu: await conTaiLieuCu(t), veDung: t.url().includes(dau), nhan: JSON.stringify(ds.slice(moc)),
                     dauKhop: dauSau.soThe === 1 && dauSau.inVao === dauSau.cookie };
          };
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=1'); await danhDau(tab, 'b1');
          const dau1 = await dauTrongTrang(tab);
          ok('Trang đăng nhập (khung NoiBo): đoạn mã nằm ngay trong <head> (đúng một thẻ, có mã bên trong), mang dấu phiên máy chủ thấy; không tải file riêng nào',
             dau1.soThe === 1 && dau1.coMa === true && dau1.inVao === dau1.cookie && taiFile.length === 0, `${JSON.stringify(dau1)} · tải: ${taiFile.join(', ')}`);
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=2');
          const doiChung = await lui(tab, yeuCau, 'buoc=1', false);
          const ghi1 = await ghiNhan(tab, 'b1');
          const coBfcache = doiChung.veDung && doiChung.taiLieuCu === true && !doiChung.taiLai;
          ok('Đối chứng: trình duyệt thử có bfcache thật — Quay lại bình thường hiện lại đúng trang cũ, không hỏi máy chủ, không bị xin lại',
             coBfcache, `${coBoNho.version()} · ${tab.url()} · còn tài liệu cũ: ${doiChung.taiLieuCu} · máy chủ nhận: ${doiChung.nhan}`);
          // Trang rời đi là GIẤU, lúc nào cũng vậy (vòng bốn 14/11): bản trình duyệt cất vào bộ nhớ quay lại luôn là bản
          // đã giấu. Về lại mà dấu không đổi thì đoạn mã cho hiện ngay ("cho" = 0,6 giây sau lúc hiện lại).
          ok('RÀ SOÁT 14/11 (vòng bốn): …trang đó được GIẤU lúc rời (bản cất vào bộ nhớ là bản đã giấu) và HIỆN LẠI ngay khi quay về, vì không ai đăng xuất',
             ghi1.roi === 'hidden' && ghi1.hien === 'hidden' && ghi1.cho === 'hien'
             && (await trongTrang(tab, () => document.documentElement.style.visibility)) === '', JSON.stringify(ghi1));

          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=3'); await danhDau(tab, 'b3'); await dungFormDangXuat(tab);
          // Một cookie phiên nằm THẬT trong trình duyệt, đặt như ghiToken đặt (Path=/, HttpOnly). Bản build này không có
          // database nên không đăng nhập được; giá trị không cần đúng — điều cần biết là trình duyệt có BỎ cookie đó khi
          // nhận trả lời đăng xuất không. Lệnh xóa mang Path khác là trình duyệt giữ nguyên nó (vòng bốn 14/11).
          const cookiePhien = async () => (await ctxLui.cookies()).filter(c => c.name === 'bt_phien').map(c => c.path);
          await ctxLui.addCookies([{ name: 'bt_phien', value: encodeURIComponent(JSON.stringify({ access_token: 'thu', refresh_token: 'thu' })),
                                    url: goc + '/', httpOnly: true, sameSite: 'Lax' }]);
          const phienTruoc = await cookiePhien();
          await bamDangXuat(tab, 'buoc=3');
          const phienSau = await cookiePhien();
          ok('RÀ SOÁT 14/11 (vòng bốn): bấm Đăng xuất trong trình duyệt thật → cookie phiên (đặt với Path=/) KHÔNG còn trong trình duyệt',
             phienTruoc.join() === '/' && phienSau.length === 0, `trước: ${JSON.stringify(phienTruoc)} · sau: ${JSON.stringify(phienSau)}`);
          ok('Bấm Đăng xuất: về trang đăng nhập', new URL(tab.url()).pathname === '/noi-bo/dang-nhap' && new URL(tab.url()).search === '', tab.url());
          const dau3 = await dauTrongTrang(tab);
          ok('RÀ SOÁT 14/11 (vòng ba): đăng xuất đổi dấu phiên trong trình duyệt; trang đăng nhập sau đó mang đúng dấu mới',
             /^[0-9a-f-]{36}$/.test(dau3.cookie ?? '') && dau3.cookie !== dau1.cookie && dau3.inVao === dau3.cookie, `${dau1.cookie || '(chưa có)'} → ${JSON.stringify(dau3)}`);
          const roi3 = await ghiNhan(tab, 'b3');
          ok('RÀ SOÁT 14/11 (vòng ba): trang vừa bấm Đăng xuất đã bị GIẤU từ lúc rời đi', roi3.roi === 'hidden', JSON.stringify(roi3));
          // Bấm Quay lại, và GIỮ lượt xin lại ở máy chủ 1,5 giây (như khi máy chủ chậm). Trong lúc đó không hỏi được
          // trang từ ngoài (xem coHan), nên chính trang cũ ghi lại: lúc hiện lại nó giấu hay hiện, 0,6 giây sau thì sao.
          let tha;
          const giu = new Promise(xong => { tha = xong; });
          const laBuoc3 = u => u.search.includes('buoc=3');
          await tab.route(laBuoc3, async tuyen => { await giu; await tuyen.continue().catch(() => {}); });
          const moc3 = yeuCau.length;
          await trongTrang(tab, () => { history.back(); });
          const daXin = await choDen(() => yeuCau.slice(moc3).some(y => y.includes('buoc=3')));
          await nghi(1500);
          tha();
          await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
          await choDen(async () => (await conTaiLieuCu(tab)) === false);
          await tab.unroute(laBuoc3).catch(() => {});
          const ghi3 = await ghiNhan(tab, 'b3');
          ok('RÀ SOÁT 14/11 (vòng hai): bấm Đăng xuất rồi Quay lại — trình duyệt xin lại trang từ máy chủ thay vì chỉ lấy từ bộ nhớ',
             coBfcache && daXin === true, `máy chủ nhận sau khi lùi: ${JSON.stringify(yeuCau.slice(moc3))}`);
          ok('RÀ SOÁT 14/11 (vòng ba): bản hiện lại từ bộ nhớ là bản ĐÃ GIẤU — trước khi đoạn mã của trang kịp chạy — và vẫn bị giấu suốt lúc chờ máy chủ trả lời',
             ghi3.hien === 'hidden' && ghi3.cho === 'hidden', JSON.stringify(ghi3));
          const dauSau3 = await dauTrongTrang(tab);
          ok('…máy chủ trả lời xong: trang cũ được thay bằng trang MỚI từ máy chủ (mang dấu phiên hiện tại)',
             (await conTaiLieuCu(tab)) === false && tab.url().includes('buoc=3') && dauSau3.soThe === 1 && dauSau3.inVao === dauSau3.cookie,
             `${tab.url()} · ${JSON.stringify(dauSau3)}`);

          // Đăng xuất ở TAB KHÁC; tab này đang mở một trang tải từ trước, rời trang rồi Quay lại.
          const tabKia = await ctxLui.newPage();
          const yeuCauKia = dieuHuong(tabKia);
          await tabKia.goto(goc + '/noi-bo/dang-nhap?buoc=4'); await danhDau(tabKia, 'b4');
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=5'); await dungFormDangXuat(tab);
          await bamDangXuat(tab, 'buoc=5');
          await tabKia.goto(goc + '/noi-bo/dang-nhap?buoc=6');
          const roiKia = await ghiNhan(tabKia, 'b4');
          const tabKhac = await lui(tabKia, yeuCauKia, 'buoc=4', true);
          const ghi4 = await ghiNhan(tabKia, 'b4');
          ok('RÀ SOÁT 14/11 (vòng hai): đăng xuất ở tab khác, tab này rời trang rồi Quay lại — trang cũ bị giấu lúc rời, hiện lại là bản đã giấu, và được xin lại từ máy chủ',
             coBfcache && roiKia.roi === 'hidden' && ghi4.hien === 'hidden' && tabKhac.taiLai && tabKhac.taiLieuCu === false && tabKhac.dauKhop,
             `lúc rời: ${JSON.stringify(roiKia)} · lúc hiện lại: ${JSON.stringify(ghi4)} · còn tài liệu cũ: ${tabKhac.taiLieuCu} · dấu khớp: ${tabKhac.dauKhop} · máy chủ nhận sau khi lùi: ${tabKhac.nhan}`);

          // Trang ĐÃ NẰM trong bộ nhớ quay lại lúc tab khác đăng xuất (nó rời đi khi dấu chưa đổi). Hai lớp cùng lo:
          // Clear-Site-Data của trả lời đăng xuất gỡ nó khỏi bộ nhớ; còn sót thì nó nằm đó ở dạng ĐÃ GIẤU và đoạn mã của
          // trang xin lại nó lúc hiện ra. Đằng nào thì bấm Quay lại cũng phải hỏi lại máy chủ. Cảnh này một mình
          // Clear-Site-Data cũng làm xanh được — lớp thứ hai được thử riêng ở khối "TRÌNH DUYỆT KHÔNG NGHE LỆNH" bên dưới.
          await tabKia.goto(goc + '/noi-bo/dang-nhap?buoc=9'); await danhDau(tabKia, 'b9');
          await tabKia.goto(goc + '/noi-bo/dang-nhap?buoc=10');
          const roi9 = await ghiNhan(tabKia, 'b9');
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=11'); await dungFormDangXuat(tab);
          await bamDangXuat(tab, 'buoc=11');
          const daNam = await lui(tabKia, yeuCauKia, 'buoc=9', true);
          ok('Trang đã nằm trong bộ nhớ quay lại lúc tab khác đăng xuất (rời đi khi dấu chưa đổi — vẫn được giấu lúc rời) → Quay lại: trình duyệt hỏi lại máy chủ, không hiện bản cũ',
             coBfcache && roi9.roi === 'hidden' && daNam.taiLai && daNam.taiLieuCu === false && daNam.dauKhop,
             `lúc rời: ${JSON.stringify(roi9)} · còn tài liệu cũ: ${daNam.taiLieuCu} · dấu khớp: ${daNam.dauKhop} · máy chủ nhận sau khi lùi: ${daNam.nhan}`);

          // BẢN LƯU ĐỆM CŨ. Bấm Quay lại mà trình duyệt DỰNG LẠI trang từ bản HTML nó giữ — không hỏi máy chủ, không phải
          // bfcache. Chromium xóa bản đó khi nhận Clear-Site-Data của trả lời đăng xuất; trình duyệt không nghe lệnh ấy
          // thì còn. Ở đây đóng vai trình duyệt như vậy: lượt xin trang ĐẦU sau khi lùi được trả bằng đúng bản HTML cũ
          // (mang dấu cũ), các lượt sau đi tới máy chủ thật. Cảnh này chỉ có nghĩa khi lùi về trang là một lượt DỰNG LẠI
          // (kiểu "back_forward"), không phải lấy nguyên trang từ bfcache: trang được mở một kết nối WebRTC và gắn một
          // tai nghe unload — hai thứ làm Chromium không cất trang vào bfcache — và phép kiểm bên dưới TỰ XÁC NHẬN điều
          // đó bằng chuỗi kiểu tải trình duyệt báo (giữ một Web Lock thì không đủ: đã thử, trang vẫn vào bfcache).
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=12');
          const banCu = await coHan(tab.content());
          await trongTrang(tab, () => {
            try { window.__ketNoiThu = new RTCPeerConnection(); window.__ketNoiThu.createDataChannel('thu'); } catch { /* không có WebRTC */ }
            window.addEventListener('unload', () => {});
          });
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=13');
          await tabKia.goto(goc + '/noi-bo/dang-nhap?buoc=14'); await dungFormDangXuat(tabKia);
          await bamDangXuat(tabKia, 'buoc=14');
          let luotThu = 0;
          const laBuoc12 = u => u.search.includes('buoc=12');
          await tab.route(laBuoc12, async tuyen => {
            luotThu += 1;
            if (luotThu === 1 && typeof banCu === 'string') await tuyen.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: banCu }).catch(() => {});
            else await tuyen.continue().catch(() => {});
          });
          const moc12 = yeuCau.length;
          const luot12 = () => yeuCau.slice(moc12).filter(y => y.includes('buoc=12')).length;
          await trongTrang(tab, () => { history.back(); });
          await choDen(() => luot12() >= 2);
          await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
          await nghi(1000);   // một vòng xin lại lặp, nếu có, lộ ra trong một giây này
          await tab.unroute(laBuoc12).catch(() => {});
          const dau12 = await dauTrongTrang(tab);
          const ghi12 = await ghiNhan(tab, 'b12');
          ok('Đối chứng của cảnh "bản lưu đệm cũ": lùi về trang là một lượt DỰNG LẠI (kiểu back_forward), không phải bfcache; lượt xin lại sau đó là một lượt mở thường, không phải reload',
             ghi12.kieu === 'navigate,back_forward,navigate,', JSON.stringify(ghi12));
          ok('RÀ SOÁT 14/11 (vòng ba): bấm Quay lại mà trình duyệt đưa ra BẢN LƯU ĐỆM CŨ của trang → thân trang của bản đó không bao giờ được dựng, và trang được xin lại đúng một lần',
             typeof banCu === 'string' && luot12() === 2 && ghi12.giau === 'chua-co-than', `${luot12()} lượt xin trang · ${JSON.stringify(ghi12)}`);
          ok('…trang cuối cùng là bản mới từ máy chủ: mang đúng dấu trình duyệt đang giữ, không bị giấu',
             dau12.soThe === 1 && dau12.inVao === dau12.cookie && /^[0-9a-f-]{36}$/.test(dau12.cookie ?? '')
             && (await trongTrang(tab, () => document.documentElement.style.visibility)) === '', JSON.stringify(dau12));

          // ĐỊA CHỈ VIẾT KHÁC (vòng bốn 14/11). //noi-bo/… và /noi%2Dbo/… vẫn ra trang nội bộ, nhưng trình duyệt so Path của
          // cookie với đường dẫn THÔ: cookie dấu đặt Path=/noi-bo thì ở đó cả máy chủ lẫn đoạn mã đều đọc ra chuỗi rỗng,
          // luôn "khớp", và bấm Đăng xuất ở một trang như vậy rồi Quay lại là thấy lại nó. Cookie dấu nay có Path=/.
          for (const duongKhac of ['//noi-bo/dang-nhap?buoc=31', '/noi%2Dbo/dang-nhap?buoc=32']) {
            const traLoiKhac = await tab.goto(goc + duongKhac);
            const dauKhac = await dauTrongTrang(tab);
            ok(`RÀ SOÁT 14/11 (vòng bốn): ${duongKhac} — trang nội bộ mở qua địa chỉ viết khác vẫn thấy dấu phiên: máy chủ in đúng dấu trình duyệt đang giữ`,
               traLoiKhac?.status() === 200 && dauKhac.soThe === 1 && /^[0-9a-f-]{36}$/.test(dauKhac.cookie ?? '') && dauKhac.inVao === dauKhac.cookie,
               `HTTP ${traLoiKhac?.status()} · ${JSON.stringify(dauKhac)}`);
          }
          // …và nút Đăng xuất bấm ở một trang như vậy cũng giấu trang lúc rời, Quay lại là xin lại máy chủ. Địa chỉ ở đây
          // còn có phần sau dấu #: xin lại mà giữ phần đó thì trình duyệt coi là cuộn trong trang, không hỏi máy chủ, và
          // trang nằm lại ở trạng thái bị giấu; ghép "đường dẫn + tham số" thì //noi-bo/… thành địa chỉ của máy chủ khác.
          await tab.goto(goc + '//noi-bo/dang-nhap?buoc=33#cuoi-trang'); await danhDau(tab, 'b33'); await dungFormDangXuat(tab);
          await bamDangXuat(tab, 'buoc=33');
          const roi33 = await ghiNhan(tab, 'b33');
          const lui33 = await lui(tab, yeuCau, 'buoc=33', true);
          const sau33 = new URL(tab.url());
          ok('RÀ SOÁT 14/11 (vòng bốn): bấm Đăng xuất ở trang mở qua //noi-bo/…#… rồi Quay lại → trang bị giấu lúc rời và được xin lại từ CHÍNH máy chủ này (đúng tên miền, đúng đường dẫn), không nằm lại ở trạng thái bị giấu',
             roi33.roi === 'hidden' && lui33.taiLai && lui33.taiLieuCu === false && lui33.dauKhop
             && sau33.origin === goc && sau33.pathname === '//noi-bo/dang-nhap' && sau33.search === '?buoc=33'
             && (await trongTrang(tab, () => document.documentElement.style.visibility)) === '',
             `${tab.url()} · lúc rời: ${JSON.stringify(roi33)} · còn tài liệu cũ: ${lui33.taiLieuCu} · dấu khớp: ${lui33.dauKhop} · máy chủ nhận: ${lui33.nhan}`);

          // Trang tải SAU lần đăng xuất (như sau khi đăng nhập lại): Quay lại bình thường vẫn giữ nguyên trang —
          // bấm nhầm một link rồi quay lại, chữ đang gõ dở không mất.
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=7'); await danhDau(tab, 'b7');
          // Bản build này không có database nên trang đăng nhập không có ô nhập nào: dựng một ô rồi GÕ vào nó.
          await trongTrang(tab, () => { const o = document.createElement('input'); o.id = 'thu-o-dang-go'; document.body.appendChild(o); });
          await coHan(tab.fill('#thu-o-dang-go', 'chữ đang gõ dở'));
          await tab.goto(goc + '/noi-bo/dang-nhap?buoc=8');
          const sauDo = await lui(tab, yeuCau, 'buoc=7', false);
          const ghi7 = await ghiNhan(tab, 'b7');
          const chuDangGo = await trongTrang(tab, () => document.getElementById('thu-o-dang-go')?.value ?? null);
          ok('Trang tải sau lần đăng xuất: Quay lại bình thường vẫn hiện đúng trang cũ — không bị xin lại, không nằm lại ở trạng thái bị giấu, chữ đang gõ dở còn nguyên',
             sauDo.veDung && sauDo.taiLieuCu === true && !sauDo.taiLai && ghi7.roi === 'hidden' && ghi7.hien === 'hidden' && ghi7.cho === 'hien'
             && (await trongTrang(tab, () => document.documentElement.style.visibility)) === '' && chuDangGo === 'chữ đang gõ dở',
             `${tab.url()} · còn tài liệu cũ: ${sauDo.taiLieuCu} · ${JSON.stringify(ghi7)} · ô đang gõ: «${chuDangGo}» · máy chủ nhận: ${sauDo.nhan}`);
          await coHan(ctxLui.close(), 10_000);
        };
        // KHUNG HÌNH KHI BẤM QUAY LẠI (vòng bốn 14/11, đo bằng quay màn hình — CDP Page.startScreencast). Các phép kiểm ở
        // trên đọc trạng thái của trang (style.visibility); chúng không thấy điều người dùng thấy. Chromium đưa một trang
        // ra từ bộ nhớ quay lại bằng KHUNG HÌNH CUỐI nó đã vẽ cho trang đó, trước khi kịp dựng lại trang: trang chỉ giấu
        // lúc rời đi (pagehide) thì không còn lượt vẽ nào sau đó, và một khung hình của trang cũ vẫn hiện ra (đo được 6/8
        // lần bấm Quay lại sau khi đăng xuất). Trang cũ ở đây được phủ một ô XANH DƯƠNG kín màn hình trước khi rời;
        // khung hình nào có màu xanh đó là khung hình trang cũ được vẽ ra.
        const thuKhungHinh = async () => {
          const doMau = await (await coBoNho.newContext()).newPage();   // trang phụ: giải mã từng khung hình để đếm màu
          const tiLeXanh = anh => coHan(doMau.evaluate(async duLieu => {
            const hinh = new Image();
            hinh.src = 'data:image/jpeg;base64,' + duLieu;
            await hinh.decode();
            const giay = document.createElement('canvas');
            giay.width = hinh.width; giay.height = hinh.height;
            const but = giay.getContext('2d');
            but.drawImage(hinh, 0, 0);
            const diem = but.getImageData(0, 0, giay.width, giay.height).data;
            let xanh = 0;
            for (let i = 0; i < diem.length; i += 4) if (diem[i + 2] > 170 && diem[i] < 100 && diem[i + 1] < 100) xanh += 1;
            return xanh / (diem.length / 4);
          }, anh), 10_000);

          /**
           * Một cảnh. cach: 'khong-ai'   — không ai đăng xuất (đối chứng);
           *                 'tai-cho'    — bấm Đăng xuất NGAY trên trang đó (trả lời về sau 300 ms, như mạng thật);
           *                 'tab-khac'   — trang rời đi trước, tab khác đăng xuất, và lệnh Clear-Site-Data bị gỡ khỏi trả lời
           *                                (đóng vai trình duyệt không nghe lệnh đó — Chromium thì gỡ hẳn các trang này).
           */
          const quayLai = async cach => {
            const ctxK = await coBoNho.newContext({ viewport: { width: 800, height: 600 } });
            await phongChuTaiCho(ctxK);
            const lenhDaGo = [];
            await ctxK.route(u => u.pathname === '/noi-bo/dang-xuat', async tuyen => {
              if (cach === 'tab-khac') {
                const traLoi = await tuyen.fetch({ maxRedirects: 0 });
                const dau = { ...traLoi.headers() };
                lenhDaGo.push(dau['clear-site-data'] ?? null);
                delete dau['clear-site-data'];
                await tuyen.fulfill({ response: traLoi, headers: dau });
              } else {
                await nghi(300);
                await tuyen.continue().catch(() => {});
              }
            });
            // Gắn trước mọi mã của trang: ghi trang đang giấu hay hiện ở ĐÚNG lúc trình duyệt đưa nó ra từ bộ nhớ — sự
            // kiện đến trước giữa visibilitychange và pageshow (Chromium báo visibilitychange trước).
            await ctxK.addInitScript(() => {
              let daRoi = false;
              window.addEventListener('pagehide', () => { daRoi = true; });
              const ghi = () => {
                if (!daRoi) return;
                daRoi = false;
                sessionStorage.setItem('thu:luc-ve', document.documentElement.style.visibility || 'hien');
              };
              document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ghi(); });
              window.addEventListener('pageshow', suKien => { if (suKien.persisted) ghi(); });
            });
            const tabB = await ctxK.newPage();
            const xin = [];
            tabB.on('request', r => { if (r.isNavigationRequest()) xin.push(new URL(r.url()).search); });
            await tabB.goto(goc + '/noi-bo/dang-nhap?buoc=41');
            await trongTrang(tabB, () => {
              window.__taiLieuCu = true;
              const o = document.createElement('div');
              o.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgb(0,0,255)';
              document.body.appendChild(o);
            });
            if (cach === 'tai-cho') {
              await dungFormDangXuat(tabB);
              await coHan(tabB.$eval('#thu-dang-xuat', nut => { nut.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647'; }));
              await nghi(150);
              await bamDangXuat(tabB, 'buoc=41');
            } else {
              await nghi(150);
              await tabB.goto(goc + '/noi-bo/dang-nhap?buoc=42');
              if (cach === 'tab-khac') {
                const tabA = await ctxK.newPage();
                await tabA.goto(goc + '/noi-bo/dang-nhap?buoc=43'); await dungFormDangXuat(tabA);
                await bamDangXuat(tabA, 'buoc=43');
                await tabB.bringToFront();
              }
            }
            const cdp = await ctxK.newCDPSession(tabB);
            const khung = [];
            cdp.on('Page.screencastFrame', k => {
              khung.push({ luc: Date.now(), anh: k.data });
              cdp.send('Page.screencastFrameAck', { sessionId: k.sessionId }).catch(() => {});
            });
            await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 40, everyNthFrame: 1 });
            await nghi(300);
            const moc = xin.length;
            const luc0 = Date.now();
            await trongTrang(tabB, () => { setTimeout(() => history.back(), 30); });
            await choDen(() => tabB.url().includes('buoc=41'));
            const xinLai = () => xin.slice(moc).some(y => y.includes('buoc=41'));
            if (cach !== 'khong-ai') {
              await choDen(xinLai);
              await tabB.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
              await choDen(async () => (await trongTrang(tabB, () => window.__taiLieuCu === true)) === false);
            }
            await nghi(1200);   // đủ để mọi khung hình của lần hiện lại được gửi về
            await cdp.send('Page.stopScreencast').catch(() => {});
            const xanh = [];
            for (const k of khung.filter(k => k.luc >= luc0)) xanh.push({ ms: k.luc - luc0, xanh: Math.round((await tiLeXanh(k.anh) ?? -1) * 100) / 100 });
            const sau = (await trongTrang(tabB, () => ({
              lucVe: sessionStorage.getItem('thu:luc-ve'), conCu: window.__taiLieuCu === true, giau: document.documentElement.style.visibility,
            }))) ?? { khongDocDuoc: true };
            const dauSau = await dauTrongTrang(tabB);
            await coHan(ctxK.close(), 10_000);
            return { lenhDaGo, xinLai: xinLai(), nhan: JSON.stringify(xin.slice(moc)), khung: xanh, coXanh: xanh.filter(k => k.xanh > 0.5).length,
                     khongDoDuoc: xanh.filter(k => k.xanh < 0).length, ...sau, dauKhop: dauSau.soThe === 1 && dauSau.inVao === dauSau.cookie };
          };
          const tomKhung = kq => `${JSON.stringify({ ...kq, khung: undefined })} · khung hình: ${JSON.stringify(kq.khung.slice(0, 12))}`;

          const doiChungKhung = await quayLai('khong-ai');
          ok('Đối chứng của phép đo khung hình: không ai đăng xuất → Quay lại đưa trang cũ ra từ bộ nhớ (trạng thái đã giấu) rồi trang HIỆN LẠI — quay màn hình THẤY ô xanh của nó; máy chủ không bị hỏi',
             doiChungKhung.lucVe === 'hidden' && doiChungKhung.conCu === true && doiChungKhung.giau === '' && !doiChungKhung.xinLai
             && doiChungKhung.coXanh >= 1 && doiChungKhung.khongDoDuoc === 0, tomKhung(doiChungKhung));
          const taiCho = await quayLai('tai-cho');
          ok('Đối chứng: trang vừa bấm Đăng xuất thật sự nằm trong bộ nhớ quay lại — bấm Quay lại là trình duyệt đưa chính nó ra (không phải dựng lại)',
             taiCho.lucVe !== null && taiCho.lucVe !== undefined, tomKhung(taiCho));
          ok('RÀ SOÁT 14/11 (vòng bốn): bấm Đăng xuất rồi Quay lại → KHÔNG khung hình nào của trang cũ được vẽ ra (đo bằng quay màn hình — trang đã giấu từ lúc bấm nút)',
             taiCho.lucVe === 'hidden' && taiCho.coXanh === 0 && taiCho.khongDoDuoc === 0 && taiCho.khung.length >= 1, tomKhung(taiCho));
          ok('…và trang đó được xin lại từ máy chủ: trang cuối là bản mới, mang đúng dấu trình duyệt đang giữ, không bị giấu',
             taiCho.xinLai && taiCho.conCu === false && taiCho.dauKhop && taiCho.giau === '', `máy chủ nhận: ${taiCho.nhan} · ${tomKhung(taiCho)}`);

          // TRÌNH DUYỆT KHÔNG NGHE LỆNH Clear-Site-Data. Chromium gỡ mọi trang của khu này khỏi bộ nhớ quay lại khi nhận lệnh
          // đó (mọi trả lời kết thúc một phiên đều mang nó), nên ở Chromium trang rời đi TRƯỚC lần đăng xuất không bao giờ
          // được đưa ra lại — và phép kiểm "trang đã nằm trong bộ nhớ" ở trên xanh cả khi đoạn mã rỗng. Ở đây lệnh bị gỡ
          // (đóng vai trình duyệt không nghe lệnh): trang cất từ trước vẫn nằm trong bộ nhớ. Điều mã bảo đảm: trang đó được
          // cất ở trạng thái ĐÃ GIẤU (giấu ở mọi lần rời trang) và được xin lại, không tự hiện lại. Điều mã KHÔNG bảo đảm
          // được: Chromium có thể vẫn vẽ khung hình cuối của nó một lần (đo được 4/8) — không có lượt vẽ nào giữa lúc trang
          // biết mình rời đi và lúc trang bị cất. Trình duyệt dựng lại trang từ trạng thái đã cất thì không vẽ gì.
          const daCat = await quayLai('tab-khac');
          ok('Đối chứng: lệnh Clear-Site-Data đã bị gỡ khỏi trả lời đăng xuất, và trang cũ VẪN nằm trong bộ nhớ quay lại — bấm Quay lại là trình duyệt đưa chính bản đó ra',
             daCat.lenhDaGo.length === 1 && daCat.lenhDaGo[0] === '"cache"' && daCat.lucVe !== null && daCat.lucVe !== undefined, tomKhung(daCat));
          ok('RÀ SOÁT 14/11 (vòng bốn): trang cất vào bộ nhớ TRƯỚC lần đăng xuất, trình duyệt không nghe Clear-Site-Data → trang đó được cất ở trạng thái ĐÃ GIẤU, không tự hiện lại, và được xin lại từ máy chủ: trang cuối là bản mới',
             daCat.lucVe === 'hidden' && daCat.xinLai && daCat.conCu === false && daCat.dauKhop && daCat.giau === '', `máy chủ nhận: ${daCat.nhan} · ${tomKhung(daCat)}`);

          // TRANG KHÔNG RỜI ĐI THÌ KHÔNG BỊ GIẤU. Đoạn mã giấu trang ở mọi lần rời (pagehide). Những việc trông như rời
          // trang mà trang vẫn ở lại — tải một file, trả lời không có nội dung (204), link gọi điện, link mở tab mới, đổi
          // sang tab khác — không được làm trang biến mất: sau đó không có lần "hiện lại" nào để đoạn mã cho hiện.
          const ctxO = await coBoNho.newContext({ acceptDownloads: true });
          await phongChuTaiCho(ctxO);
          const daNhan = [];
          await ctxO.route(u => u.pathname === '/noi-bo/thu-tai-file', tuyen => {
            daNhan.push(`${tuyen.request().method()} tai-file`);
            return tuyen.fulfill({ status: 200, headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="thu.csv"' }, body: 'a,b\n1,2\n' });
          });
          await ctxO.route(u => u.pathname === '/noi-bo/thu-204', tuyen => { daNhan.push(`${tuyen.request().method()} 204`); return tuyen.fulfill({ status: 204, body: '' }); });
          const oLai = [];
          for (const [ten, chon, bangChung] of [
            ['bấm link tải file', '#thu-tai', kq => kq.taiVe.join() === 'thu.csv' && kq.nhan.join() === 'GET tai-file'],
            ['gửi form mà trả lời là một file tải về', '#thu-form-tai button', kq => kq.taiVe.join() === 'thu.csv' && kq.nhan.join() === 'POST tai-file'],
            ['bấm link mà máy chủ trả lời 204 (không có nội dung)', '#thu-204', kq => kq.nhan.join() === 'GET 204'],
            ['bấm link gọi điện (tel:)', '#thu-goi', kq => kq.suKien.includes('click:thu-goi')],
            ['bấm link mở tab mới', '#thu-tab-moi', kq => kq.tabMoi === 1],
          ]) {
            const t = await ctxO.newPage();   // mỗi cảnh một tab: sau link tel:, tab đó không còn nhận cú bấm nào nữa
            await t.goto(goc + '/noi-bo/dang-nhap?buoc=5' + oLai.length);
            await trongTrang(t, () => {
              window.__taiLieuCu = true; window.__soLanRoi = 0; window.__suKien = [];
              window.addEventListener('pagehide', () => { window.__soLanRoi += 1; });
              window.addEventListener('click', suKien => { window.__suKien.push('click:' + (suKien.target.id || suKien.target.closest('[id]')?.id)); }, true);
              const them = (id, html) => {
                const khoi = document.createElement('p');
                khoi.style.cssText = 'position:relative;z-index:99999;margin:8px;background:#fff';
                khoi.innerHTML = html;
                khoi.firstElementChild.id = id;
                document.body.insertBefore(khoi, document.body.firstChild);
              };
              them('thu-tai', '<a href="/noi-bo/thu-tai-file">tải file</a>');
              them('thu-form-tai', '<form method="POST" action="/noi-bo/thu-tai-file"><button>gửi form tải file</button></form>');
              them('thu-204', '<a href="/noi-bo/thu-204">không có nội dung</a>');
              them('thu-goi', '<a href="tel:0900000000">gọi</a>');
              them('thu-tab-moi', '<a href="/noi-bo/dang-nhap?buoc=59" target="_blank" rel="noopener">tab mới</a>');
            });
            daNhan.length = 0;
            const taiVe = [];
            t.on('download', d => taiVe.push(d.suggestedFilename()));
            const soTab = ctxO.pages().length;
            await coHan(t.click(chon, { timeout: 3000, noWaitAfter: true }));
            await nghi(900);
            const trong = (await trongTrang(t, () => ({ giau: document.documentElement.style.visibility, conCu: window.__taiLieuCu === true, roi: window.__soLanRoi, suKien: window.__suKien }))) ?? {};
            const kq = { ...trong, taiVe, nhan: [...daNhan], tabMoi: ctxO.pages().length - soTab };
            oLai.push({ ten, dat: kq.giau === '' && kq.conCu === true && kq.roi === 0 && bangChung({ suKien: [], ...kq }) === true, kq });
            await coHan(t.close(), 5000);
          }
          // Đổi sang tab khác rồi quay lại: trang bị che (visibilitychange) chứ không rời đi.
          const tDoi = await ctxO.newPage();
          await tDoi.goto(goc + '/noi-bo/dang-nhap?buoc=57');
          await trongTrang(tDoi, () => { window.__taiLieuCu = true; window.__soLanRoi = 0; window.__biChe = 0; window.addEventListener('pagehide', () => { window.__soLanRoi += 1; }); document.addEventListener('visibilitychange', () => { if (document.hidden) window.__biChe += 1; }); });
          const tKia = await ctxO.newPage();
          await tKia.goto(goc + '/noi-bo/dang-nhap?buoc=58'); await tKia.bringToFront(); await nghi(400);
          await tDoi.bringToFront(); await nghi(300);
          const doiTab = (await trongTrang(tDoi, () => ({ giau: document.documentElement.style.visibility, conCu: window.__taiLieuCu === true, roi: window.__soLanRoi, biChe: window.__biChe }))) ?? {};
          oLai.push({ ten: 'đổi sang tab khác rồi quay lại', dat: doiTab.giau === '' && doiTab.conCu === true && doiTab.roi === 0, kq: doiTab });
          await coHan(ctxO.close(), 10_000);
          for (const canh of oLai) {
            ok(`RÀ SOÁT 14/11 (vòng bốn): ${canh.ten} — trang không rời đi nên không bị giấu (việc đó có xảy ra thật, trang vẫn là trang cũ, không có lần rời nào)`,
               canh.dat, JSON.stringify(canh.kq));
          }
        };
        // Hạn cho cả khối: một lời gọi nào đó của trình duyệt không trả lời thì khối này đỏ sau 3 phút, không treo cả
        // bộ thử (và cả việc CI) tới khi bị hủy.
        try {
          await chayCoHan('Khối thử nút Quay lại', thuNutQuayLai);
          await chayCoHan('Khối thử khung hình khi Quay lại và trang không rời đi', thuKhungHinh, 150_000);
        } finally {
          await coHan(coBoNho.close(), 10_000);
        }
      }

      // TRANG KẾT QUẢ CỦA MỘT LẦN GỬI FORM KHÔNG BỊ GỬI LẠI (vòng bốn 14/11 — lỗi mức cao của chính bản trước). Trang nội bộ
      // báo lỗi của một lần gửi form ngay tại chỗ, trong trả lời của POST (trừ form đăng nhập từ đợt sửa lịch sử của nó —
      // cảnh "ĐĂNG NHẬP KHÔNG THÀNH" ngay dưới; trang kết quả ở đây vì vậy do batTrungGianPost dựng). Bấm Quay lại, Chromium
      // dựng lại trang đó từ bản lưu đệm HTTP (không phải bfcache, không hỏi máy chủ). Bản trước của đoạn mã thấy dấu
      // phiên đã đổi thì gọi location.reload() — và reload do MÃ gọi làm trình duyệt GỬI LẠI form mà không hỏi: đo được
      // một lần ghi dưới quyền người đăng nhập sau, và một lần đăng nhập lại dưới tên người trước. Nay đoạn mã xin lại
      // trang bằng một lượt GET.
      //
      // Trình duyệt ở đây mở TRẦN, không qua moChromium: route của Playwright tắt bộ đệm HTTP, mà cảnh này cần đúng bộ
      // đệm đó (trang nội bộ không nạp Meta Pixel nên không có gì phải chặn). Vì không có route, mọi lượt xin tài liệu
      // được đo ở tầng mạng qua CDP: phương thức, và có lấy từ bộ đệm hay đi ra mạng. Dấu phiên được đổi bằng cách đặt
      // thẳng cookie — như khi phiên kết thúc mà bản lưu đệm không bị xóa (trình duyệt không nghe Clear-Site-Data).
      let khongChan = null;
      try {
        khongChan = await chromium.launch({ channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
      } catch (e) {
        ok('Mở được Chromium bản đầy đủ (không chặn mạng) để thử trang kết quả gửi form', false, String(e.message).split('\n')[0]);
      }
      if (khongChan) {
        /**
         * Máy chủ nhỏ đứng trước Worker cho cảnh "trang kết quả gửi form": GET chuyển nguyên cho Worker; POST trả CHÍNH
         * trang Worker dựng cho địa chỉ đó, HTTP 200 — đúng hình dạng trang kết quả của các form nội bộ còn báo lỗi tại
         * chỗ. Cảnh này trước dùng thẳng form đăng nhập (trang duy nhất mở được khi chưa có database); nay lượt POST của
         * trang đó luôn trả 303, còn các form khác thì cần đăng nhập. Mã của trang, kể cả đoạn mã cần thử, vẫn là của bản
         * build; cookie không phân biệt cổng, nên dấu phiên trình duyệt giữ cho Worker cũng là dấu của máy chủ này.
         */
        const batTrungGianPost = async () => {
          const { createServer } = await import('node:http');
          const may = createServer(async (req, res) => {
            try {
              req.resume();
              await new Promise(xong => req.on('end', xong));   // bỏ thân form: máy chủ thật dựng lại trang, không ghi gì
              const tl = await fetch(goc + req.url, { redirect: 'manual', headers: req.headers.cookie ? { cookie: req.headers.cookie } : {} });
              const dau = {};
              tl.headers.forEach((v, k) => { if (!/^(content-encoding|content-length|transfer-encoding|connection|keep-alive|set-cookie)$/.test(k)) dau[k] = v; });
              const datCookie = tl.headers.getSetCookie();
              if (datCookie.length) dau['set-cookie'] = datCookie;
              res.writeHead(tl.status, dau);
              res.end(Buffer.from(await tl.arrayBuffer()));
            } catch (e) { res.writeHead(502); res.end(String(e?.message ?? e)); }
          });
          await new Promise(xong => may.listen(0, '127.0.0.1', xong));
          return { goc: `http://127.0.0.1:${may.address().port}`, dong: () => new Promise(xong => { may.closeAllConnections?.(); may.close(() => xong()); }) };
        };
        const thuGuiLaiForm = async () => {
          const trungGian = await batTrungGianPost();
          try { await thuGuiLaiFormQua(trungGian.goc); } finally { await coHan(trungGian.dong(), 5000); }
        };
        const thuGuiLaiFormQua = async gocForm => {
          const ctxForm = await khongChan.newContext();
          const tabForm = await ctxForm.newPage();
          const cdp = await ctxForm.newCDPSession(tabForm);
          await cdp.send('Network.enable');
          const luot = new Map();   // requestId → { cach, duong, tuDem } của mọi lượt xin TÀI LIỆU
          cdp.on('Network.requestWillBeSent', e => {
            if (e.type === 'Document') luot.set(e.requestId, { cach: e.request.method, duong: new URL(e.request.url).pathname + new URL(e.request.url).search, tuDem: false });
          });
          cdp.on('Network.responseReceived', e => { const l = luot.get(e.requestId); if (l && e.response.fromDiskCache === true) l.tuDem = true; });
          cdp.on('Network.requestServedFromCache', e => { const l = luot.get(e.requestId); if (l) l.tuDem = true; });
          const hopThoai = [];
          tabForm.on('dialog', d => { hopThoai.push(d.message()); d.dismiss().catch(() => {}); });
          const tom = ds => JSON.stringify(ds.map(l => `${l.cach} ${l.duong}${l.tuDem ? ' (từ bộ đệm)' : ''}`));

          await tabForm.goto(gocForm + '/noi-bo/dang-nhap?buoc=20');
          // Một form POST về chính địa chỉ này: máy chủ dựng trang kết quả tại chỗ (HTTP 200), như các form nội bộ báo lỗi.
          await trongTrang(tabForm, () => {
            const f = document.createElement('form');
            f.method = 'POST';
            f.innerHTML = '<input name="email" value=""><input name="mat_khau" value=""><button type="submit" id="thu-gui">Gửi</button>';
            document.body.appendChild(f);
          });
          await Promise.all([tabForm.waitForNavigation({ timeout: 15_000 }), tabForm.click('#thu-gui')]);
          await trongTrang(tabForm, () => { window.__ketQuaGuiForm = true; });
          const guiLanDau = [...luot.values()].filter(l => l.cach === 'POST' && !l.tuDem).length;
          await tabForm.goto(gocForm + '/noi-bo/dang-nhap?buoc=21');
          await ctxForm.addCookies([{ name: 'bt_dau_phien', value: crypto.randomUUID(), url: gocForm + '/' }]);
          luot.clear();
          await trongTrang(tabForm, () => { history.back(); });
          // Bản sửa: sau lượt dựng lại từ bộ đệm là một lượt GET ra mạng. Bản lỗi: là một lượt POST ra mạng — chờ lượt nào tới trước.
          await choDen(() => [...luot.values()].some(l => !l.tuDem));
          await tabForm.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
          await nghi(1000);   // một vòng xin lại lặp, nếu có, lộ ra trong một giây này
          const sau = [...luot.values()];
          const dungLaiTuDem = sau.filter(l => l.tuDem);
          const raMang = sau.filter(l => !l.tuDem);
          ok('Đối chứng của cảnh "trang kết quả gửi form": lần gửi đầu là đúng một lượt POST ra mạng; bấm Quay lại thì trình duyệt DỰNG LẠI trang đó từ bản lưu đệm, không hỏi máy chủ',
             guiLanDau === 1 && dungLaiTuDem.length === 1 && dungLaiTuDem[0].cach === 'POST' && dungLaiTuDem[0].duong.includes('buoc=20'), `gửi đầu: ${guiLanDau} · sau khi lùi: ${tom(sau)}`);
          ok('RÀ SOÁT 14/11 (vòng bốn): bấm Quay lại về trang KẾT QUẢ của một lần gửi form sau khi dấu phiên đổi → không lượt POST nào đi ra mạng (form không bị gửi lại), không hộp thoại nào',
             raMang.every(l => l.cach !== 'POST') && hopThoai.length === 0, `sau khi lùi: ${tom(sau)} · hộp thoại: ${JSON.stringify(hopThoai)}`);
          const dauForm = await dauTrongTrang(tabForm);
          ok('RÀ SOÁT 14/11 (vòng bốn): …trang được xin lại bằng đúng MỘT lượt GET, và trang cuối là bản mới từ máy chủ: mang đúng dấu trình duyệt đang giữ, không bị giấu',
             raMang.length === 1 && raMang[0].cach === 'GET' && raMang[0].duong === '/noi-bo/dang-nhap?buoc=20'
             && (await trongTrang(tabForm, () => window.__ketQuaGuiForm === true)) === false
             && dauForm.soThe === 1 && /^[0-9a-f-]{36}$/.test(dauForm.cookie ?? '') && dauForm.inVao === dauForm.cookie
             && (await trongTrang(tabForm, () => document.documentElement.style.visibility)) === '', `sau khi lùi: ${tom(sau)} · ${JSON.stringify(dauForm)}`);
          await coHan(ctxForm.close(), 10_000);
        };

        // ĐĂNG NHẬP KHÔNG THÀNH: LỊCH SỬ KHÔNG CÒN MỤC POST NÀO (rà soát vòng bốn của PR #188, đợt sửa trang đăng nhập).
        // Trang đăng nhập báo lỗi ngay trong trả lời của lượt gửi form thì mục lịch sử đó là một lượt POST giữ nguyên
        // thân form — email, mật khẩu: tải lại nó là gửi lại form. Nay lượt POST nào của trang cũng trả 303 về GET
        // /noi-bo/dang-nhap, câu lỗi đi qua cookie ngắn hạn (lib/phien.ts, guiFormDangNhap), và trang xóa ô mật khẩu lúc
        // rời đi. Bản build này không có database nên lần đăng nhập nào cũng không thành — đúng đường cần thử. Trang
        // không hiện form khi chưa có database: form được dựng ngay trên trang, giống form thật (cùng tên ô, POST,
        // không action — gửi về chính địa chỉ đang mở), rồi gõ và bấm như nhân viên. Cùng trình duyệt trần của cảnh
        // trên (bộ đệm HTTP, bfcache); mọi lượt xin — có thân hay không — đo ở tầng mạng qua CDP. Đăng nhập sai THẬT
        // (Supabase Auth giả, câu lỗi vi/en, email điền lại): thu-day-du.mjs nhóm 14.
        const DUONG_DN = '/noi-bo/dang-nhap';
        const EMAIL_THU = 'thu-lich-su@beeftown.test';
        const MK_THU = `Mk-${crypto.randomUUID().slice(0, 8)}-bi-mat`;
        /** Form giống form đăng nhập thật, dựng trên trang; `link`: thêm một link sang trang khác. */
        const dungFormDangNhap = (t, link) => trongTrang(t, l => {
          const f = document.createElement('form');
          f.method = 'POST';
          f.innerHTML = '<input type="email" name="email" required><input type="password" name="mat_khau" required>'
            + '<button type="submit" id="thu-dang-nhap">Đăng nhập</button>' + (l ? `<a id="thu-link" href="${l}">đi trang khác</a>` : '');
          document.body.appendChild(f);
        }, link);

        // Trả lời của máy chủ, đo thẳng bằng fetch của Node — không bộ cookie nào của trình duyệt xen vào.
        const thuTraLoiDangNhap = async () => {
          const r = await fetch(goc + DUONG_DN, {
            method: 'POST', redirect: 'manual',
            headers: { Origin: goc, 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ email: EMAIL_THU, mat_khau: MK_THU }).toString(),
          });
          const than = await r.text();
          const loiDn = r.headers.getSetCookie().find(c => c.startsWith('bt_loi_dang_nhap=')) ?? '';
          ok('RÀ SOÁT VÒNG BỐN: POST /noi-bo/dang-nhap không đăng nhập được → 303 về đúng /noi-bo/dang-nhap, không dựng trang; địa chỉ không mang email hay mật khẩu',
             r.status === 303 && r.headers.get('location') === DUONG_DN && than === '', `HTTP ${r.status} → ${r.headers.get('location')} · thân ${than.length} byte`);
          ok('RÀ SOÁT VÒNG BỐN: …câu lỗi đi qua cookie bt_loi_dang_nhap — HttpOnly, Secure, SameSite=Lax, Path=/noi-bo/dang-nhap, Max-Age ≤ 60 — không mang mật khẩu',
             /;\s*HttpOnly(;|$)/i.test(loiDn) && /;\s*Secure(;|$)/i.test(loiDn) && /;\s*SameSite=Lax(;|$)/i.test(loiDn)
             && /;\s*Path=\/noi-bo\/dang-nhap(;|$)/i.test(loiDn) && Number(loiDn.match(/;\s*Max-Age=(\d+)/i)?.[1] ?? 999) <= 60
             && !loiDn.includes(MK_THU) && !decodeURIComponent(loiDn).includes(MK_THU), loiDn || '(không có cookie lỗi)');
          const cap = loiDn.split(';')[0];
          let giaTri = null;
          try { giaTri = JSON.parse(decodeURIComponent(cap.slice('bt_loi_dang_nhap='.length))); } catch { /* để null */ }
          ok('…cookie chỉ mang mã của câu (bản build không database: "chua_noi_database") và email đã gõ',
             giaTri?.ma === 'chua_noi_database' && giaTri?.email === EMAIL_THU && Object.keys(giaTri).sort().join() === 'email,ma', JSON.stringify(giaTri));
          const g = await fetch(goc + DUONG_DN, { redirect: 'manual', headers: cap ? { Cookie: cap } : {} });
          await g.text();
          const xoa = g.headers.getSetCookie().find(c => c.startsWith('bt_loi_dang_nhap=')) ?? '';
          ok('RÀ SOÁT VÒNG BỐN: lượt GET mang cookie đó: 200, Cache-Control: no-store (trang lỗi của một lần gửi không vào bộ đệm), cookie bị xóa đúng Path',
             g.status === 200 && /no-store/.test(g.headers.get('cache-control') ?? '') && /;\s*Path=\/noi-bo\/dang-nhap(;|$)/i.test(xoa)
             && (/;\s*Max-Age=0(;|$)/i.test(xoa) || /Expires=Thu, 01 Jan 1970/i.test(xoa)), `HTTP ${g.status} · cache-control: ${g.headers.get('cache-control')} · ${xoa}`);
          const g2 = await fetch(goc + DUONG_DN, { redirect: 'manual' });
          await g2.text();
          ok('…GET không cookie: trang đăng nhập thường — không no-store, không đụng cookie lỗi',
             g2.status === 200 && !/no-store/.test(g2.headers.get('cache-control') ?? '') && !g2.headers.getSetCookie().some(c => c.startsWith('bt_loi_dang_nhap=')),
             `cache-control: ${g2.headers.get('cache-control')}`);
        };

        // Trình duyệt: gõ, gửi, rồi F5, Quay lại / Tiến + F5, và đi tới TỪNG mục lịch sử rồi tải lại mục đó.
        const thuLichSuDangNhap = async () => {
          const ctxDn = await khongChan.newContext();
          const tabDn = await ctxDn.newPage();
          const cdpDn = await ctxDn.newCDPSession(tabDn);
          await cdpDn.send('Network.enable');
          const luotDn = [];   // MỌI lượt xin của trang: { id, cach, duong, loai, than, tuDem, ma, toi }
          cdpDn.on('Network.requestWillBeSent', e => {
            if (e.redirectResponse) {   // lượt chuyển hướng dùng lại requestId; redirectResponse là trả lời của lượt TRƯỚC
              const truoc = luotDn.findLast(l => l.id === e.requestId);
              if (truoc) { truoc.ma = e.redirectResponse.status; truoc.toi = e.redirectResponse.headers?.location ?? e.redirectResponse.headers?.Location; }
            }
            const u = new URL(e.request.url);
            luotDn.push({ id: e.requestId, cach: e.request.method, duong: u.pathname + u.search, loai: e.type, than: e.request.postData ?? '', tuDem: false });
          });
          cdpDn.on('Network.responseReceived', e => { const l = luotDn.findLast(x => x.id === e.requestId); if (l) { l.ma ??= e.response.status; if (e.response.fromDiskCache) l.tuDem = true; } });
          cdpDn.on('Network.requestServedFromCache', e => { const l = luotDn.findLast(x => x.id === e.requestId); if (l) l.tuDem = true; });
          const hopThoaiDn = [];
          tabDn.on('dialog', d => { hopThoaiDn.push(`${d.type()}: ${d.message()}`); d.dismiss().catch(() => {}); });
          const taiLieu = ds => ds.filter(l => l.loai === 'Document');
          const tomDn = ds => JSON.stringify(taiLieu(ds).map(l => `${l.cach} ${l.duong}${l.tuDem ? ' (từ bộ đệm)' : ''}${l.ma ? ` → ${l.ma}` : ''}`));
          const choYen = async () => { await tabDn.waitForLoadState('load', { timeout: 10_000 }).catch(() => {}); await nghi(700); };

          await tabDn.goto(goc + DUONG_DN + '?buoc=70');
          await dungFormDangNhap(tabDn);
          await tabDn.fill('input[name="email"]', EMAIL_THU);
          await tabDn.fill('input[name="mat_khau"]', MK_THU);
          const moc0 = luotDn.length;
          await Promise.all([tabDn.waitForNavigation({ timeout: 15_000 }), tabDn.click('#thu-dang-nhap')]);
          await choYen();
          const gui = taiLieu(luotDn.slice(moc0));
          const post = gui.filter(l => l.cach === 'POST');
          ok('Đối chứng: lần gửi là đúng MỘT lượt POST ra mạng, mang email và mật khẩu đã gõ (form thật sự được gửi)',
             post.length === 1 && !post[0].tuDem && post[0].than.includes(encodeURIComponent(EMAIL_THU)) && post[0].than.includes(MK_THU), tomDn(luotDn.slice(moc0)));
          ok('RÀ SOÁT VÒNG BỐN: …máy chủ trả 303 về /noi-bo/dang-nhap, trình duyệt xin trang đó bằng GET; địa chỉ đang mở không mang email, mật khẩu',
             post[0]?.ma === 303 && post[0]?.toi === DUONG_DN && gui.at(-1)?.cach === 'GET' && gui.at(-1)?.duong === DUONG_DN
             && tabDn.url() === goc + DUONG_DN, `${tomDn(luotDn.slice(moc0))} · ${tabDn.url()}`);
          ok('…trang đang hiện không chứa mật khẩu ở đâu cả', (await trongTrang(tabDn, mk => !document.documentElement.outerHTML.includes(mk), MK_THU)) === true);

          const lichSu = await cdpDn.send('Page.getNavigationHistory');
          const cacMuc = lichSu.entries.filter(m => m.url.startsWith(goc));
          const viTri = async () => (await cdpDn.send('Page.getNavigationHistory').catch(() => ({}))).currentIndex;
          const viTriSauGui = lichSu.currentIndex;
          const moc1 = luotDn.length;
          let soLanTaiLai = 0;
          // Chỉ đếm lần tải lại thật sự xong: hết giờ mà vẫn đếm thì phép đối chứng đạt dù có mục chưa được tải lại.
          const taiLai = async () => { if (await tabDn.reload({ waitUntil: 'load', timeout: 15_000 }).then(() => true, () => false)) soLanTaiLai++; await choYen(); };
          await taiLai();
          await trongTrang(tabDn, () => { history.back(); }); await choYen();
          const daLui = (await viTri()) === viTriSauGui - 1 && tabDn.url().includes('buoc=70');
          const sauLui = await trongTrang(tabDn, () => [...document.querySelectorAll('input[type="password"]')].map(o => o.value));
          await taiLai();
          await trongTrang(tabDn, () => { history.forward(); }); await choYen();
          const daTien = (await viTri()) === viTriSauGui;
          await taiLai();
          for (const muc of cacMuc) {
            await cdpDn.send('Page.navigateToHistoryEntry', { entryId: muc.id }).catch(() => {});
            await choYen();
            await taiLai();
          }
          const sau = luotDn.slice(moc1);
          const coMatKhau = sau.filter(l => l.than.includes(MK_THU) || l.than.includes(encodeURIComponent(MK_THU)));
          ok('Đối chứng: lịch sử có đủ hai mục (trang đã gõ, trang sau khi gửi); Quay lại và Tiến tới đúng từng mục; mỗi lần tải lại là một lượt xin trang',
             cacMuc.length === 2 && daLui && daTien && soLanTaiLai === 3 + cacMuc.length && taiLieu(sau).length >= soLanTaiLai,
             `${cacMuc.length} mục · lùi: ${daLui} · tiến: ${daTien} · tải lại ${soLanTaiLai} lần · ${tomDn(sau)}`);
          ok('RÀ SOÁT VÒNG BỐN: lịch sử không còn mục POST nào — F5, Quay lại / Tiến + F5, tải lại từng mục: không lượt POST nào đi ra (kể cả lấy từ bộ đệm), không hộp thoại "gửi lại biểu mẫu"',
             sau.every(l => l.cach !== 'POST') && hopThoaiDn.length === 0, `${tomDn(sau)} · hộp thoại: ${JSON.stringify(hopThoaiDn)}`);
          ok('RÀ SOÁT VÒNG BỐN: …không lượt xin nào (mọi loại, không chỉ trang) mang lại mật khẩu đã gõ',
             coMatKhau.length === 0, JSON.stringify(coMatKhau.map(l => `${l.cach} ${l.duong}`)));
          ok('…Quay lại về trang đã gõ: không ô mật khẩu nào còn chữ', Array.isArray(sauLui) && sauLui.every(v => v === ''), JSON.stringify(sauLui));
          await coHan(ctxDn.close(), 10_000);
        };

        // Rời trang là xóa ô mật khẩu: gõ rồi bấm một link, Quay lại — trang về từ bfcache với chữ đã gõ, trừ mật khẩu.
        // (Sau lượt gửi form, Chromium 156 không giữ trang đã gõ trong bfcache; Safari, Firefox, bản Chromium sau thì
        // chưa chắc — lớp này không trông vào chuyện đó.)
        const thuXoaMatKhau = async () => {
          const ctxB = await khongChan.newContext();
          await phongChuTaiCho(ctxB);
          const tabB = await ctxB.newPage();
          await tabB.goto(goc + DUONG_DN + '?buoc=71');
          await dungFormDangNhap(tabB, DUONG_DN + '?buoc=72');
          await tabB.fill('input[name="email"]', EMAIL_THU);
          await tabB.fill('input[name="mat_khau"]', MK_THU);
          await trongTrang(tabB, () => { window.__trangCu = true; });
          await Promise.all([tabB.waitForURL(u => u.search.includes('buoc=72'), { timeout: 15_000 }), tabB.click('#thu-link')]);
          await tabB.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
          await trongTrang(tabB, () => { history.back(); });
          await choDen(() => tabB.url().includes('buoc=71'));
          await nghi(800);
          const ve = await trongTrang(tabB, () => ({
            cu: window.__trangCu === true,
            email: document.querySelector('input[name="email"]')?.value ?? null,
            mk: document.querySelector('input[name="mat_khau"]')?.value ?? null,
          }));
          ok('Đối chứng: bấm link rồi Quay lại — trang đăng nhập về từ bfcache, còn nguyên ô email đã gõ (trình duyệt giữ chữ đã gõ)',
             ve?.cu === true && ve?.email === EMAIL_THU, JSON.stringify(ve));
          ok('RÀ SOÁT VÒNG BỐN: …nhưng ô mật khẩu đã trống — trang xóa nó lúc rời đi',
             ve?.cu === true && ve?.mk === '', JSON.stringify({ ...ve, mk: ve?.mk === MK_THU ? '(mật khẩu đã gõ)' : ve?.mk }));
          await coHan(ctxB.close(), 10_000);
        };

        // HỆ THỐNG BẬN LÚC GỬI FORM (issue #194, đợt 3). Supabase bận đúng lúc bấm Lưu thì trả lời của lượt POST là
        // trang 503 "hệ thống đang bận" (lib/qua-tai.ts, trangQuaTai) — một mục lịch sử giữ nguyên thân form. Trang đó
        // vẫn là 503 (lượt POST nhận trả lời lỗi thì Chromium GIỮ bản lưu đệm của trang form; trả 303 thì nó bỏ, và
        // bấm Quay lại phải hỏi máy chủ đang bận — đo 16/11/2026, có và không có bfcache), nhưng tự thay mục của nó bằng
        // GET /noi-bo/chua-ghi (trangChuaGhi). Bản build không có database nên không bao giờ "bận": cảnh này dựng một máy
        // chủ nhỏ trả ĐÚNG hai trang mà mã của website dựng (nhập thẳng lib/qua-tai.ts), và một trang form nội bộ mang
        // đúng đoạn mã của khung (lib/sau-dang-xuat.js). Lời dặn của trang là "bấm Quay lại rồi gửi lại": phải về đúng
        // form, còn chữ đã gõ (trừ mật khẩu), không hỏi máy chủ. Qua middleware thật, Supabase Auth giả bận:
        // thu-day-du.mjs nhóm 15.
        const thuBanLucGui = async () => {
          // Trang báo trên CHÍNH bản build (Worker): middleware trả nó trước khi hỏi Supabase, nên bản không database
          // cũng có — 503, no-store, header bảo vệ của /noi-bo, nút "Tải lại trang" về trang trong cookie (lạ → /noi-bo).
          const bao = await fetch(goc + '/noi-bo/chua-ghi', { redirect: 'manual', headers: { cookie: 'bt_chua_ghi=%2Fnoi-bo%2Fkho%2Fxuat%3Floc%3Da' } });
          const thanBao = await bao.text();
          ok('#194: bản build — GET /noi-bo/chua-ghi là trang báo "CHƯA ghi" (503, no-store, không cho nhúng), nút về trang trong cookie',
             bao.status === 503 && /no-store/.test(bao.headers.get('cache-control') ?? '') && bao.headers.get('x-frame-options') === 'DENY'
             && thanBao.includes('CHƯA được ghi') && thanBao.includes('<a href="/noi-bo/kho/xuat?loc=a">') && !/<script/i.test(thanBao),
             `HTTP ${bao.status} · ${bao.headers.get('cache-control')} · ${(thanBao.match(/<a href="[^"]*"/) ?? [''])[0]}`);
          const baoLa = await (await fetch(goc + '/noi-bo/chua-ghi', { redirect: 'manual', headers: { cookie: 'bt_chua_ghi=%2F%2Fke-la.example%2Fx' } })).text();
          ok('…cookie lạ (//máy-khác) → nút về /noi-bo', baoLa.includes('<a href="/noi-bo">') && !baoLa.includes('ke-la'));
          const QT = await import(pathToFileURL(join(WEB, 'src', 'lib', 'qua-tai.ts')).href);
          const { readFileSync } = await import('node:fs');
          const maKhung = readFileSync(join(WEB, 'src', 'lib', 'sau-dang-xuat.js'), 'utf8');
          const MA = maKhung.slice(maKhung.indexOf('(function'));
          const DUONG_FORM = '/noi-bo/thu-ban';
          const CHU_GO = 'Thùng 1.000 g — đã cân, 1,5 kg vụn';
          const MK = 'Mk-thu-ban-' + Date.now();
          const nhatKyMay = [];   // mọi lượt máy chủ nhận: { cach, duong, than }
          const { createServer } = await import('node:http');
          const guiTraLoi = async (res, tl) => {
            const dau = {};
            tl.headers.forEach((v, k) => { if (k !== 'set-cookie') dau[k] = v; });
            const datCookie = tl.headers.getSetCookie();
            if (datCookie.length) dau['set-cookie'] = datCookie;
            res.writeHead(tl.status, dau);
            res.end(Buffer.from(await tl.arrayBuffer()));
          };
          const may = createServer((req, res) => {
            let than = '';
            req.setEncoding('utf8');
            req.on('data', c => { than += c; });
            req.on('end', async () => {
              try {
                const u = new URL(req.url, 'http://127.0.0.1');
                nhatKyMay.push({ cach: req.method, duong: u.pathname + u.search, than });
                const url = new URL(req.url, `http://${req.headers.host}`);
                if (u.pathname === DUONG_FORM && req.method === 'POST') return await guiTraLoi(res, QT.trangQuaTai('vi', true, url));
                if (u.pathname === DUONG_FORM) {
                  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private' });
                  return res.end(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><script data-dau-phien="">${MA}</script>`
                    + `<title>Form nội bộ thử</title></head><body><h1 id="form-thu">Form nội bộ thử</h1><form method="POST">`
                    + `<input name="ghi_chu" id="ghi_chu" type="text"><input name="mat_khau" id="mat_khau" type="password" autocomplete="off">`
                    + `<button id="nut-luu" type="submit">Lưu</button></form></body></html>`);
                }
                if (u.pathname === '/noi-bo/chua-ghi') {
                  // Như middleware: Astro đọc cookie đã giải mã (decodeURIComponent) rồi mới đưa cho trangChuaGhi.
                  const tho = (req.headers.cookie ?? '').split(/;\s*/).find(x => x.startsWith('bt_chua_ghi='))?.slice('bt_chua_ghi='.length);
                  let giaTri; try { giaTri = tho === undefined ? undefined : decodeURIComponent(tho); } catch { giaTri = undefined; }
                  return await guiTraLoi(res, QT.trangChuaGhi('vi', giaTri));
                }
                res.writeHead(404); res.end();
              } catch (e) { res.writeHead(500, { 'content-type': 'text/plain' }); res.end(String(e?.message ?? e)); }
            });
          });
          await new Promise(xong => may.listen(0, '127.0.0.1', xong));
          const gocBan = `http://127.0.0.1:${may.address().port}`;
          const ctxBan = await khongChan.newContext();
          try {
            const tab = await ctxBan.newPage();
            const cdp = await ctxBan.newCDPSession(tab);
            const hopThoai = [];
            tab.on('dialog', d => { hopThoai.push(`${d.type()}: ${d.message()}`); d.dismiss().catch(() => {}); });
            await tab.goto(gocBan + DUONG_FORM, { waitUntil: 'load' });
            await tab.fill('#ghi_chu', CHU_GO);
            await tab.fill('#mat_khau', MK);
            const moc = nhatKyMay.length;
            await Promise.all([tab.waitForURL(gocBan + '/noi-bo/chua-ghi', { timeout: 15_000 }).catch(() => {}), tab.click('#nut-luu')]);
            await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
            await nghi(500);
            const guiDi = nhatKyMay.slice(moc);
            const tom = ds => JSON.stringify(ds.map(l => `${l.cach} ${l.duong}`));
            ok('Đối chứng: lượt gửi là đúng MỘT lượt POST tới máy chủ, mang chữ đã gõ và mật khẩu (form thật sự được gửi)',
               guiDi.filter(l => l.cach === 'POST').length === 1 && guiDi[0]?.cach === 'POST' && guiDi[0].than.includes(encodeURIComponent(MK)),
               tom(guiDi));
            ok('#194: hệ thống bận lúc gửi — trang 503 của lượt POST tự thay bằng GET /noi-bo/chua-ghi; trang báo nói CHƯA ghi, nút "Tải lại trang" về đúng form',
               tab.url() === gocBan + '/noi-bo/chua-ghi' && guiDi.at(-1)?.cach === 'GET' && guiDi.at(-1)?.duong === '/noi-bo/chua-ghi'
               && (await trongTrang(tab, () => document.body.innerText.includes('CHƯA được ghi') && document.querySelector('main a')?.getAttribute('href'))) === DUONG_FORM,
               `${tab.url()} · ${tom(guiDi)}`);
            const ls = await coHan(cdp.send('Page.getNavigationHistory')) ?? { entries: [] };
            ok('#194: …lịch sử không còn mục nào của lượt POST (CDP: không mục form_submit) — F5 trên trang báo không thể gửi lại form',
               ls.entries.length >= 2 && ls.entries.every(e => e.transitionType !== 'form_submit')
               && new URL(ls.entries.at(-1).url).pathname === '/noi-bo/chua-ghi' && new URL(ls.entries.at(-2).url).pathname === DUONG_FORM,
               JSON.stringify(ls.entries.map(e => `${e.url.replace(gocBan, '')} ${e.transitionType}`)));

            // Lời dặn của trang: bấm Quay lại rồi gửi lại.
            const moc2 = nhatKyMay.length;
            await trongTrang(tab, () => { history.back(); });
            await choDen(() => tab.url() === gocBan + DUONG_FORM);
            await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
            await nghi(800);
            const lui = nhatKyMay.slice(moc2);
            const oForm = await trongTrang(tab, () => ({
              form: !!document.getElementById('form-thu'),
              chu: document.getElementById('ghi_chu')?.value ?? null,
              mk: document.getElementById('mat_khau')?.value ?? null,
              hien: document.documentElement.style.visibility,
            }));
            ok('#194: bấm Quay lại (lời dặn của trang) — về đúng form, KHÔNG hỏi máy chủ đang bận (bản lưu đệm của trang form còn nguyên)',
               tab.url() === gocBan + DUONG_FORM && oForm?.form === true && oForm?.hien === '' && lui.length === 0,
               `${tab.url()} · máy chủ nhận: ${tom(lui)} · ${JSON.stringify({ ...oForm, mk: oForm?.mk === MK ? '(mật khẩu)' : oForm?.mk })}`);
            ok('#194: …chữ đã gõ còn nguyên (gửi lại không phải gõ lại), ô mật khẩu trống',
               oForm?.chu === CHU_GO && oForm?.mk === '', JSON.stringify({ ...oForm, mk: oForm?.mk === MK ? '(mật khẩu)' : oForm?.mk }));

            // Tiến tới, F5: chỉ là lượt GET trang báo — không lượt POST nào, mật khẩu không đi ra lần nữa, không hộp thoại.
            await trongTrang(tab, () => { history.forward(); });
            await choDen(() => tab.url() === gocBan + '/noi-bo/chua-ghi');
            await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
            await coHan(tab.reload({ waitUntil: 'load' }), 10_000);
            await nghi(500);
            const sau = nhatKyMay.slice(moc2);
            ok('#194: Tiến tới, F5 — không lượt POST nào, mật khẩu không đi ra lần nữa, không hộp thoại "gửi lại biểu mẫu"',
               sau.length >= 1 && sau.every(l => l.cach === 'GET' && l.duong === '/noi-bo/chua-ghi' && !l.than.includes(MK) && !l.duong.includes(MK))
               && hopThoai.length === 0 && tab.url() === gocBan + '/noi-bo/chua-ghi',
               `${tom(sau)} · hộp thoại: ${JSON.stringify(hopThoai)} · ${tab.url()}`);
          } finally {
            await coHan(ctxBan.close(), 10_000);
            await coHan(new Promise(xong => { may.closeAllConnections?.(); may.close(() => xong()); }), 5000);
          }
        };

        // TRANG KHO DỰNG TẠI CHỖ TỰ XÓA THÂN FORM KHỎI LỊCH SỬ (issue #194, đợt 5 — Khánh chọn cách 2 ngày 16/11/2026). 31
        // trang kho báo lỗi (hay hiện bước xem trước, thêm dòng) ngay trong trả lời của lượt POST: chữ đã gõ theo từng dòng,
        // mã gửi, ảnh đã tải còn nguyên. Mục lịch sử của trả lời đó giữ thân form — F5, hay rời đi rồi Quay lại / Tiến tới
        // và F5, là gửi lại cả form. Khung Kho in vào <head> của trả lời lượt POST một đoạn mã (components/kho/
        // XoaThanPost.astro, mã ở lib/kho/xoa-than-post.js) thay mục đó bằng một mục cùng địa chỉ, không thân form. Trang
        // kho cần đăng nhập, bản build không có database: cảnh này dựng một máy chủ nhỏ trả trang form và trang báo lỗi tại
        // chỗ mang ĐÚNG đoạn mã đó, cùng đoạn mã của khung (lib/sau-dang-xuat.js) đúng thứ tự trong <head>, form gửi về
        // chính địa chỉ của nó, header như /noi-bo (private). Đối chứng: cùng trang không có đoạn mã — F5 là gửi lại (cảnh
        // này thấy được lỗi). Thẻ chỉ in ở lượt POST, khung in nó trước thẻ phông chữ: crm/test/test-kho-loi-chuyen-huong.mjs
        // nhóm 5.
        const thuLoiTaiChoKho = async () => {
          const { readFileSync, existsSync } = await import('node:fs');
          const TEP_XOA = join(WEB, 'src', 'lib', 'kho', 'xoa-than-post.js');
          ok('#194: có đoạn mã lib/kho/xoa-than-post.js (khung Kho in nó vào trả lời của lượt POST)', existsSync(TEP_XOA));
          if (!existsSync(TEP_XOA)) return;
          const maXoa = readFileSync(TEP_XOA, 'utf8');
          const MA_XOA = maXoa.slice(maXoa.indexOf('(function'));
          const maKhung = readFileSync(join(WEB, 'src', 'lib', 'sau-dang-xuat.js'), 'utf8');
          const MA_KHUNG = maKhung.slice(maKhung.indexOf('(function'));
          const DUONG = '/noi-bo/kho/thu-loi-tai-cho';
          const DUONG_DC = '/noi-bo/kho/thu-doi-chung';   // đối chứng: cùng trang, không có đoạn mã
          const DUONG_KHAC = '/noi-bo/kho/thu-trang-khac';
          const SO_GO = '1.250,5';
          const nhatKyMay = [];   // mọi lượt máy chủ nhận: { cach, duong, than }
          const trangKho = ({ laPost, coMa, so, maGui }) => '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu thử</title>'
            + (laPost && coMa ? `<script>${MA_XOA}</script>` : '')
            + `<script data-dau-phien="">${MA_KHUNG}</script></head><body>`
            + `<p id="bao">${laPost ? 'Chưa lưu được: dòng 2 chưa có giá nhập.' : ''}</p>`
            + `<form method="POST"><input name="so_luong" id="so_luong" value="${so}"><input type="hidden" name="ma_gui" value="${maGui}">`
            + `<button id="nut-luu" type="submit">Lưu</button></form><a id="sang-khac" href="${DUONG_KHAC}">Mặt hàng</a></body></html>`;
          const { createServer } = await import('node:http');
          const may = createServer((req, res) => {
            let than = '';
            req.setEncoding('utf8');
            req.on('data', c => { than += c; });
            req.on('end', () => {
              try {
                const u = new URL(req.url, 'http://127.0.0.1');
                nhatKyMay.push({ cach: req.method, duong: u.pathname + u.search, than });
                const dau = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private' };
                if (u.pathname === DUONG || u.pathname === DUONG_DC) {
                  // Như trang kho: lỗi thì dựng lại form ngay trong trả lời, với số vừa gửi và CÙNG mã gửi.
                  const laPost = req.method === 'POST';
                  const f = new URLSearchParams(than);
                  res.writeHead(200, dau);
                  return res.end(trangKho({ laPost, coMa: u.pathname === DUONG,
                    so: laPost ? (f.get('so_luong') ?? '').replace(/[<>"&]/g, '') : '',
                    maGui: laPost ? (f.get('ma_gui') ?? '').replace(/[^\w-]/g, '') : globalThis.crypto.randomUUID() }));
                }
                if (u.pathname === DUONG_KHAC) {
                  res.writeHead(200, dau);
                  return res.end('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Mặt hàng</title></head><body><h1 id="khac">Mặt hàng</h1></body></html>');
                }
                res.writeHead(404); res.end();
              } catch (e) { res.writeHead(500, { 'content-type': 'text/plain' }); res.end(String(e?.message ?? e)); }
            });
          });
          await new Promise(xong => may.listen(0, '127.0.0.1', xong));
          const gocKho = `http://127.0.0.1:${may.address().port}`;
          const ctxKho = await khongChan.newContext();
          try {
            const tab = await ctxKho.newPage();
            const hopThoai = [];
            tab.on('dialog', d => { hopThoai.push(`${d.type()}: ${d.message()}`); d.dismiss().catch(() => {}); });
            const tom = ds => JSON.stringify(ds.map(l => `${l.cach} ${l.duong}`));
            const coPost = ds => ds.some(l => l.cach === 'POST');
            const oTrang = async () => (await trongTrang(tab, () => ({
              duong: location.pathname + location.search, bao: document.getElementById('bao')?.textContent ?? null,
              so: document.getElementById('so_luong')?.value ?? null,
            }))) ?? { khongDocDuoc: true };
            /** Một bước (gửi form, F5, Quay lại…) và mọi lượt máy chủ nhận trong lúc đó. */
            const buoc = async lam => {
              const moc = nhatKyMay.length;
              await coHan(lam(), 15_000);
              await tab.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
              await nghi(400);
              return nhatKyMay.slice(moc);
            };
            /** Mở form, gõ số, bấm Lưu: trả lời là trang báo lỗi dựng tại chỗ (HTTP 200 của lượt POST). */
            const guiLoi = async duong => {
              await coHan(tab.goto(gocKho + duong + '?loc=a', { waitUntil: 'load' }), 15_000);
              await coHan(tab.fill('#so_luong', SO_GO));
              return buoc(() => Promise.all([tab.waitForNavigation({ timeout: 15_000 }), tab.click('#nut-luu')]));
            };
            const f5 = () => buoc(() => tab.reload({ waitUntil: 'load' }));
            const guiLai = ds => ds.some(l => l.cach === 'POST' && l.than.includes(encodeURIComponent(SO_GO)));

            // Đối chứng trước: không có đoạn mã thì F5 trên trang báo lỗi — và rời đi, Quay lại, F5 — gửi lại thân form.
            const guiDc = await guiLoi(DUONG_DC);
            const f5Dc = await f5();
            await guiLoi(DUONG_DC);
            await buoc(() => tab.click('#sang-khac'));
            const luiDc = await buoc(() => tab.goBack({ waitUntil: 'load' }));
            const luiF5Dc = await f5();
            ok('Đối chứng: trang báo lỗi tại chỗ KHÔNG có đoạn mã — F5 gửi lại nguyên thân form; rời đi, Quay lại, F5 cũng vậy (cảnh thử thấy được lỗi)',
               guiDc.filter(l => l.cach === 'POST').length === 1 && guiLai(f5Dc) && guiLai([...luiDc, ...luiF5Dc]),
               `gửi: ${tom(guiDc)} · F5: ${tom(f5Dc)} · Quay lại: ${tom(luiDc)} · F5: ${tom(luiF5Dc)}`);

            // Có đoạn mã (như trả lời của lượt POST trong khung Kho).
            const moc = nhatKyMay.length;
            const gui = await guiLoi(DUONG);
            const sauGui = await oTrang();
            ok('#194: trang báo lỗi vẫn dựng tại chỗ — đúng MỘT lượt POST, câu lỗi hiện, số vừa gõ còn nguyên trong ô',
               gui.filter(l => l.cach === 'POST').length === 1 && guiLai(gui) && sauGui.bao?.startsWith('Chưa lưu được') && sauGui.so === SO_GO,
               `${tom(gui)} · ${JSON.stringify(sauGui)}`);
            const f5Co = await f5();
            ok('#194: F5 trên trang báo lỗi — một lượt GET của chính trang, không gửi lại form',
               f5Co.length >= 1 && !coPost(f5Co) && f5Co.every(l => l.duong === DUONG + '?loc=a'), tom(f5Co));

            // Rời trang báo lỗi (bấm một link) rồi Quay lại về đó, F5; Tiến tới, Quay lại, F5.
            await guiLoi(DUONG);
            await buoc(() => tab.click('#sang-khac'));
            const lui = await buoc(() => tab.goBack({ waitUntil: 'load' }));
            const sauLui = await oTrang();
            const luiF5 = await f5();
            const tienLui = [...await buoc(() => tab.goForward({ waitUntil: 'load' })), ...await buoc(() => tab.goBack({ waitUntil: 'load' }))];
            const tienLuiF5 = await f5();
            ok('#194: rời trang báo lỗi, Quay lại về đó, F5 — rồi Tiến tới, Quay lại, F5 — không lượt POST nào, vẫn đúng địa chỉ của trang',
               !coPost([...lui, ...luiF5, ...tienLui, ...tienLuiF5]) && sauLui.duong === DUONG + '?loc=a',
               `Quay lại: ${tom(lui)} ${JSON.stringify(sauLui)} · F5: ${tom(luiF5)} · Tiến, Quay lại: ${tom(tienLui)} · F5: ${tom(tienLuiF5)}`);

            // Tiến tới về một trang báo lỗi (Quay lại về form trước nó, rồi Tiến), F5.
            await guiLoi(DUONG);
            await buoc(() => tab.goBack({ waitUntil: 'load' }));
            const tien = await buoc(() => tab.goForward({ waitUntil: 'load' }));
            const tienF5 = await f5();
            ok('#194: Quay lại về form rồi Tiến tới về trang báo lỗi, F5 — không lượt POST nào',
               !coPost([...tien, ...tienF5]), `Tiến: ${tom(tien)} · F5: ${tom(tienF5)}`);
            const tatCa = nhatKyMay.slice(moc);
            ok('#194: cả cảnh có đoạn mã: máy chủ nhận đúng ba lượt POST — ba lần bấm Lưu — không hộp thoại "gửi lại biểu mẫu"',
               tatCa.filter(l => l.cach === 'POST').length === 3 && hopThoai.length === 0,
               `${tom(tatCa.filter(l => l.cach === 'POST'))} · hộp thoại: ${JSON.stringify(hopThoai)}`);
          } finally {
            await coHan(ctxKho.close(), 10_000);
            await coHan(new Promise(xong => { may.closeAllConnections?.(); may.close(() => xong()); }), 5000);
          }
        };

        try {
          await chayCoHan('Khối thử trang kết quả gửi form', thuGuiLaiForm, 120_000);
          await chayCoHan('Khối thử trả lời của lượt đăng nhập không thành', thuTraLoiDangNhap, 60_000);
          await chayCoHan('Khối thử lịch sử sau khi đăng nhập không thành', thuLichSuDangNhap, 150_000);
          await chayCoHan('Khối thử xóa ô mật khẩu khi rời trang đăng nhập', thuXoaMatKhau, 60_000);
          await chayCoHan('Khối thử hệ thống bận lúc gửi form', thuBanLucGui, 90_000);
          await chayCoHan('Khối thử trang kho dựng tại chỗ tự xóa thân form', thuLoiTaiChoKho, 120_000);
        } finally {
          await coHan(khongChan.close(), 10_000);
        }
      }
    });
    await ctx.close();
  }

  // =========================================================================
  // Thanh điều hướng đáy điện thoại (DieuHuongDay.astro; bản mẫu A Khánh duyệt 07/12/2026 — thay menu "Danh mục" của
  // đầu trang và thanh hành động cũ). Nhãn, đường dẫn chép tay — KHÔNG đọc lib/chu.ts (cùng lý do với CAU_CHI_DUONG ở
  // trên): sửa nhầm một nhãn ở đó thì phép thử này đỏ. Ô đang xem của sáu trang chính: Các phần thịt bò thuộc Thực đơn
  // (aria-current="true" — trang không phải chính ô đó), năm trang kia là chính ô của nó (aria-current="page").
  const NHAN_DHD = {
    vi: ['Trang chủ', 'Thực đơn', 'Mua về', 'Đặt bàn', 'Đến quán'],
    en: ['Home', 'Menu', 'Take home', 'Book a table', 'Visit'],
    ko: ['홈', '메뉴', '포장 구매', '테이블 예약', '오시는 길'],
  };
  const LINK_DHD = {
    vi: ['/', '/thuc-don', '/mua-thit-ve', '/dat-ban', '/den-beeftown'],
    en: ['/en', '/en/menu', '/en/buy-meat', '/en/book', '/en/visit'],
    ko: ['/ko', '/ko/menu', '/ko/buy-meat', '/ko/book', '/ko/visit'],
  };
  const PHAN_THIT_BO = { vi: '/phan-thit-bo', en: '/en/beef-cuts', ko: '/ko/beef-cuts' };
  /** Sáu trang chính của một thứ tiếng → [đường dẫn, ô đang xem (chỉ số), giá trị aria-current]. */
  const SAU_TRANG = nn => [...LINK_DHD[nn].map((d, i) => [d, i, 'page']), [PHAN_THIT_BO[nn], 1, 'true']];
  const tieuDiem = page => page.evaluate(() => {
    const a = document.activeElement;
    const cs = a ? getComputedStyle(a) : null;
    return {
      trongThanh: !!a?.closest('.dieu-huong-day'), laCauHoi: !!a?.matches('.cau-hoi summary'),
      vong: !!cs && cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
      moTa: a ? `<${a.tagName.toLowerCase()}> ${a.textContent.trim().slice(0, 30)}` : 'không có',
    };
  });
  /** Năm ô của thanh: nhãn, đường dẫn, aria-current, có hiện. */
  const oThanh = page => page.evaluate(() => [...document.querySelectorAll('nav.dieu-huong-day a')].map(a => ({
    chu: a.querySelector('span')?.textContent.replace(/\s+/g, ' ').trim() ?? '', href: a.getAttribute('href'),
    hienTai: a.getAttribute('aria-current'), hien: a.checkVisibility(),
  })));

  await nhom('5 · THANH ĐIỀU HƯỚNG ĐÁY: NĂM Ô, MỘT Ô ĐANG XEM Ở SÁU TRANG CHÍNH × BA THỨ TIẾNG; KHÔNG CHE NỘI DUNG; TẮT JAVASCRIPT, MÁY TÍNH, MÀN THẤP, BẢN IN', async () => {
    // 5a. Sáu trang chính × ba thứ tiếng ở 390px: đúng năm ô, đúng thứ tự, đúng nhãn, đúng một ô đang xem.
    {
      const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      for (const nn of ['vi', 'en', 'ko']) {
        for (const [duong, viTri, hienTai] of SAU_TRANG(nn)) {
          await page.goto(goc + duong);
          const nhan = `${duong} · 390px`;
          const o = await oThanh(page);
          const dang = o.filter(m => m.hienTai !== null);
          const tot = [
            ok(`${nhan}: thanh có đúng 5 ô hiện ra, đúng thứ tự ${NHAN_DHD[nn].join(' · ')}, đúng đường dẫn`,
               o.length === 5 && o.every(m => m.hien) && o.map(m => m.chu).join('|') === NHAN_DHD[nn].join('|')
                 && o.map(m => m.href).join('|') === LINK_DHD[nn].join('|'), JSON.stringify(o)),
            ok(`${nhan}: đúng một ô mang aria-current — «${NHAN_DHD[nn][viTri]}» (aria-current="${hienTai}")`,
               dang.length === 1 && dang[0].chu === NHAN_DHD[nn][viTri] && dang[0].hienTai === hienTai, JSON.stringify(dang)),
          ];
          if (tot.includes(false)) await chupLoi(page, `dieu-huong-day${duong.replace(/\//g, '-') || '-'}-390`);
        }
        // Trang con của Mua thịt về (kết quả thanh toán): ô Mua về là MỤC chứa trang, không phải chính trang đó →
        // aria-current="true", không "page".
        const ketQua = { vi: '/mua-thit-ve/ket-qua', en: '/en/buy-meat/result', ko: '/ko/buy-meat/result' }[nn];
        await page.goto(goc + ketQua);
        const oCon = await oThanh(page);
        const dangCon = oCon.filter(m => m.hienTai !== null);
        if (!ok(`${ketQua} · 390px: đúng một ô mang aria-current — «${NHAN_DHD[nn][2]}» (aria-current="true": trang con của mục)`,
                oCon.length === 5 && dangCon.length === 1 && dangCon[0].chu === NHAN_DHD[nn][2] && dangCon[0].hienTai === 'true',
                JSON.stringify(dangCon))) await chupLoi(page, `dieu-huong-day${ketQua.replace(/\//g, '-')}-390`);
      }
      await ctx.close();
    }

    // 5b. Không che nội dung (có JavaScript): cuối trang, thanh đứng ngay sau chân trang; Tab qua mọi thứ bấm được của
    // nội dung chính và chân trang — thứ đang nhận tiêu điểm không bao giờ nằm dưới thanh (scroll-padding). Điện thoại
    // đứng 390 × 844 và màn thấp (844 × 390, 568 × 320): ở đó Tab qua cả form Đặt bàn — nút gửi cuối form không bị che
    // (chỉ Tab, không gửi).
    for (const [rong, cao, dsDuong] of [[390, 844, ['/', '/en/menu', '/ko/visit']], [844, 390, ['/', '/dat-ban']], [568, 320, ['/dat-ban']]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
      const page = await ctx.newPage();
      for (const duong of dsDuong) {
        await page.goto(goc + duong);
        const nhan = `${duong} · ${rong} × ${cao}px`;
        const cuoi = await page.evaluate(() => {
          scrollTo(0, document.documentElement.scrollHeight);
          const thanh = document.querySelector('nav.dieu-huong-day').getBoundingClientRect();
          const chan = document.querySelector('footer').getBoundingClientRect();
          return { thanhTren: thanh.top, thanhDuoi: thanh.bottom, chanDuoi: chan.bottom, cao: innerHeight };
        });
        const tot = [ok(`${nhan}: cuộn tới cuối — thanh đứng ngay sau chân trang, sát đáy màn hình, không đè lên dòng nào của chân trang`,
          Math.abs(cuoi.thanhTren - cuoi.chanDuoi) <= 1 && Math.abs(cuoi.thanhDuoi - cuoi.cao) <= 1, JSON.stringify(cuoi))];
        await page.evaluate(() => scrollTo(0, 0));
        await page.locator('body').focus().catch(() => {});
        const che = [];
        let soLan = 0;
        for (let i = 0; i < 80; i++) {
          await page.keyboard.press('Tab');
          const t = await page.evaluate(() => {
            const a = document.activeElement;
            if (!a || a === document.body) return null;
            if (a.closest('nav.dieu-huong-day')) return { het: true };
            if (a.closest('header')) return { boQua: true };
            const k = a.getBoundingClientRect();
            const thanh = document.querySelector('nav.dieu-huong-day').getBoundingClientRect();
            // Màn thấp: đầu trang không dính, cuộn đi thì đáy nó âm — khoảng trống bắt đầu từ mép trên màn hình.
            const dau = Math.max(0, document.querySelector('header.dau-trang')?.getBoundingClientRect().bottom ?? 0);
            // Thứ cao hơn khoảng giữa đầu trang và thanh (một <section> nhận tiêu điểm) không bao giờ vừa màn hình:
            // với nó, điều kiện là phần đầu của nó hiện ra trên thanh, không nằm hẳn dưới thanh.
            return { duoi: k.bottom, tren: k.top, vua: k.height <= thanh.top - dau, thanh: thanh.top, moTa: `<${a.tagName.toLowerCase()}> ${(a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 30)}` };
          });
          if (!t || t.het) break;
          if (t.boQua) continue;
          soLan++;
          if (t.vua ? t.duoi > t.thanh + 0.5 : t.tren > t.thanh - 24) che.push(`${t.moTa} (đáy ${t.duoi.toFixed(0)}px, thanh từ ${t.thanh.toFixed(0)}px)`);
        }
        tot.push(ok(`${nhan}: Tab qua ${soLan} thứ bấm được — không thứ nào đang nhận tiêu điểm bị thanh điều hướng đáy che`,
          soLan >= 5 && che.length === 0, che.slice(0, 4).join(' | ')));
        // Tab tới thanh: năm ô nối tiếp, ô nào cũng có vòng focus nhìn thấy (vòng nằm trong ô, không bị mép màn hình cắt).
        const qua = [];
        for (let i = 0; i < 5; i++) {
          const t = await tieuDiem(page);
          qua.push(t);
          await page.keyboard.press('Tab');
        }
        tot.push(ok(`${nhan}: Tab tới thanh — đi qua đủ 5 ô, ô nào cũng có vòng focus (≥ 2px)`,
          qua.every(t => t.trongThanh && t.vong), JSON.stringify(qua.map(t => [t.moTa, t.vong]))));
        if (tot.includes(false)) await chupLoi(page, `dieu-huong-day-che${duong.replace(/\//g, '-')}-${rong}x${cao}`);
      }
      await ctx.close();
    }

    // 5c. TẮT JavaScript (360px): năm ô vẫn là link thường — bấm "Thực đơn" thì tới trang Thực đơn, ô đó thành ô đang xem.
    {
      const ctx = await trinhDuyet.newContext({ viewport: { width: 360, height: 740 }, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(goc + '/');
      await Promise.all([page.waitForURL(u => new URL(u).pathname === '/thuc-don', { timeout: 15_000 }).catch(() => {}),
        page.locator('nav.dieu-huong-day a', { hasText: 'Thực đơn' }).click()]);
      const o = await oThanh(page);
      if (!ok('/ · 360px · TẮT JavaScript: bấm ô «Thực đơn» → tới /thuc-don, ô đó mang aria-current="page"',
              new URL(page.url()).pathname === '/thuc-don' && o.filter(m => m.hienTai === 'page').map(m => m.chu).join() === 'Thực đơn',
              `${page.url()} · ${JSON.stringify(o)}`)) await chupLoi(page, 'dieu-huong-day-khong-js');
      await ctx.close();
    }

    // 5d. Mọi màn dưới 1080px có thanh — kể cả màn thấp (cao ≤ 500px: điện thoại xoay ngang, máy tính phóng to), nơi đầu
    // trang không còn link nào. Ở mỗi cỡ: thanh dính đáy, đủ năm nhãn nằm trong ô, ô ≥ 48px, trang không tràn ngang,
    // --cao-dhd (thanh giỏ Mua thịt về và scroll-padding-bottom đọc nó) đúng chiều cao thật của thanh. Không có thanh: từ
    // 1080px (hàng điều hướng trên đầu trang), bản in. /en/menu: nhãn dài nhất ("Book a table").
    for (const [rong, cao, coThanh, ten] of [[1079, 900, true, 'ngay dưới mốc 1080px'], [1080, 900, false, 'mốc máy tính'], [1440, 900, false, 'màn rộng'],
      [667, 375, true, 'điện thoại nhỏ xoay ngang'], [844, 390, true, 'điện thoại xoay ngang'], [932, 430, true, 'điện thoại lớn xoay ngang'],
      [568, 320, true, 'điện thoại rất nhỏ xoay ngang'], [640, 360, true, 'máy tính 1280 × 720 phóng 200%'],
      [390, 500, true, 'màn cao 500px'], [390, 501, true, 'màn cao 501px']]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
      const page = await ctx.newPage();
      for (const duong of ['/thuc-don', '/en/menu']) {
        await page.goto(goc + duong);
        const d = await page.evaluate(() => {
          const nav = document.querySelector('nav.dieu-huong-day');
          const hien = !!nav && nav.checkVisibility();
          if (!hien) return { hien };
          const hop = document.createElement('div');
          hop.style.cssText = 'position:absolute;visibility:hidden;width:1px;height:var(--cao-dhd)';
          document.body.append(hop);
          const caoDhd = hop.getBoundingClientRect().height;
          hop.remove();
          const kn = nav.getBoundingClientRect();
          const o = [...nav.querySelectorAll('a')].map(a => {
            const k = a.getBoundingClientRect(), n = a.querySelector('span')?.getBoundingClientRect();
            return { chu: a.textContent.trim(), cao: Math.round(k.height * 10) / 10,
              trong: !!n && n.width > 0 && n.left >= k.left - 0.5 && n.right <= k.right + 0.5 && n.top >= k.top - 0.5 && n.bottom <= k.bottom + 0.5 };
          });
          return { hien, caoThanh: kn.height, caoDhd, day: kn.bottom, cuaSo: innerHeight, tranNgang: document.documentElement.scrollWidth > innerWidth, o };
        });
        const nhan = `${duong} · ${rong} × ${cao}px (${ten})`;
        if (!coThanh) { ok(`${nhan}: thanh điều hướng đáy ẩn`, !d.hien, JSON.stringify(d)); continue; }
        const tot = [
          ok(`${nhan}: thanh hiện, dính đáy màn hình, đủ năm ô, nhãn nằm trong ô, ô ≥ 48px`,
             d.hien && Math.abs(d.day - d.cuaSo) <= 1 && d.o.length === 5 && d.o.every(x => x.trong && x.cao >= 47.5), JSON.stringify(d)),
          ok(`${nhan}: trang không tràn ngang; --cao-dhd đúng chiều cao thật của thanh`,
             d.hien && !d.tranNgang && Math.abs(d.caoDhd - d.caoThanh) <= 0.5, `--cao-dhd ${d.caoDhd}px, thanh ${d.caoThanh}px, tràn ${d.tranNgang}`),
        ];
        if (tot.includes(false)) await chupLoi(page, `dieu-huong-day-${rong}x${cao}${duong.replace(/\//g, '-')}`);
      }
      await ctx.close();
    }
    {
      const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      await page.goto(goc + '/');
      await page.emulateMedia({ media: 'print' });
      ok('/ · 390px · bản in: thanh điều hướng đáy không in', !(await page.locator('nav.dieu-huong-day').isVisible()));
      await ctx.close();
    }

    // 5e. Trang chủ lúc CHƯA CUỘN — lúc PageSpeed (Lighthouse) đo vùng chạm (target-size): thanh không được đè lên thứ
    // bấm được nào của trang. 14/12/2026 ở 412 × 823 (máy đo của PageSpeed) link «Theo dõi Beeftown» nằm dưới thanh, vùng
    // chạm còn 15,6px; ở 360 × 740 và 375 × 667 thanh đè cả hai ô chọn ngày, số người. Sửa: màn đầu (.kmd) nằm trên thanh
    // (KhoiMoDau.astro). Chín điểm của mỗi link, nút, ô chọn trong <main> có phần nằm trong màn hình: điểm trên cùng phải
    // là chính nó. Rồi cuộn để đáy màn đầu lên quá thanh: thanh lộ ra ở đáy màn hình, bấm giữa ô Thực đơn trúng đúng ô đó.
    // Máy đo PageSpeed 412 × 823; điện thoại nhỏ, vừa, lớn; xoay ngang; máy tính bảng và ngay dưới mốc 1080px (màn đầu
    // ngắn hơn màn hình: thanh hiện ngay, vẫn không được đè lên thứ gì).
    for (const [rong, cao] of [[412, 823], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932], [844, 390], [768, 1024], [1079, 900]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, isMobile: rong < 900, hasTouch: rong < 900 });
      const page = await ctx.newPage();
      for (const nn of ['vi', 'en', 'ko']) {
        const duong = duongDanTuongUng('/', nn);
        await page.goto(goc + duong, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const d = await page.evaluate(() => {
          const nav = document.querySelector('nav.dieu-huong-day');
          const che = [];
          let dem = 0;
          for (const el of document.querySelectorAll('main :is(a[href], button, select, input:not([type="hidden"]), textarea, summary)')) {
            const k = el.getBoundingClientRect();
            const tren = Math.max(k.top, 0), duoi = Math.min(k.bottom, innerHeight);
            if (k.width === 0 || duoi <= tren || !el.checkVisibility()) continue;
            dem++;
            const diem = [0.1, 0.5, 0.9].flatMap(ty => [0.1, 0.5, 0.9].map(tx => document.elementFromPoint(k.left + k.width * tx, tren + (duoi - tren) * ty)));
            const bi = diem.filter(tc => tc && nav.contains(tc)).length;
            if (bi) che.push(`<${el.tagName.toLowerCase()}> «${el.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)}» ${Math.round(k.top)}–${Math.round(k.bottom)}px (${bi}/9 điểm)`);
          }
          const dinhThanh = innerHeight - nav.getBoundingClientRect().height;
          return { che, dem, cuonToi: Math.max(0, Math.ceil(document.querySelector('.kmd').getBoundingClientRect().bottom + scrollY - dinhThanh)) };
        });
        const nhan = `${duong} · ${rong} × ${cao}px`;
        const tot = [ok(`${nhan}, chưa cuộn: không thứ bấm được nào của trang nằm dưới thanh điều hướng đáy (${d.dem} thứ trong màn hình)`,
          d.dem >= 1 && d.che.length === 0, d.che.join(' | '))];
        // Cuộn qua màn đầu (thêm 40px), chờ hai khung hình: thanh lộ ra, ô Thực đơn bấm được.
        await page.evaluate(y => scrollTo(0, y + 40), d.cuonToi);
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const o = await page.evaluate(() => {
          const a = document.querySelectorAll('nav.dieu-huong-day a')[1];
          const k = a.getBoundingClientRect();
          return { trung: a.contains(document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2)), day: Math.round(k.bottom), cao: innerHeight };
        });
        tot.push(ok(`${nhan}: cuộn qua màn đầu — thanh lộ ra ở đáy màn hình, bấm giữa ô «${NHAN_DHD[nn][1]}» trúng ô đó`,
          o.trung && Math.abs(o.day - o.cao) <= 1, JSON.stringify(o)));
        if (tot.includes(false)) await chupLoi(page, `dieu-huong-day-man-dau-${nn}-${rong}x${cao}`);
      }
      await ctx.close();
    }
  });

  // =========================================================================
  await nhom('6 · CÂU HỎI THƯỜNG GẶP Ở 390 VÀ 1440 PX: BÀN PHÍM MỞ / ĐÓNG, BẤM ĐƯỢC TRÊN TOÀN CHIỀU RỘNG', async () => {
    for (const rong of [390, 1440]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: 900 } });
      const page = await ctx.newPage();
      for (const duong of ['/', '/en', '/ko']) {
        await page.goto(goc + duong);
        const nhan = `${duong} · ${rong}px`;
        // Chỉ khối Câu hỏi thường gặp (section.ch): từ 07/12/2026 thẻ gập «Cách đọc nhãn khay» đứng ngay trên, mượn kiểu
        // hàng .cau-hoi nhưng không có .tra-loi — nó có kiểm tra bàn phím riêng (thu-day-du.mjs nhóm 20).
        const cau = page.locator('section.ch .cau-hoi details');
        const soCau = await cau.count();
        const dangMo = () => cau.first().evaluate(d => d.open);
        if (!ok(`${nhan}: có câu hỏi thường gặp, lúc đầu đều đóng`,
                soCau >= 4 && await cau.evaluateAll(ds => ds.every(d => !d.open)), `${soCau} câu`)) continue;
        const tom = cau.first().locator('summary');
        await tom.focus();
        await page.keyboard.press('Enter');
        const tot = [
          ok(`${nhan}: Enter trên câu đầu → mở, thấy câu trả lời`, await dangMo() === true && await cau.first().locator('.tra-loi').isVisible()),
        ];
        const gd = await page.evaluate(doGiaoDien);
        tot.push(ok(`${nhan}: câu đang mở — ${PHEP_DO.cauHoi}`, gd.cauHoi.length === 0, gd.cauHoi.slice(0, 3).join(' | ')));
        tot.push(ok(`${nhan}: câu đang mở — ${PHEP_DO.bieuTuong}`, gd.bieuTuong.length === 0, gd.bieuTuong.slice(0, 3).join(' | ')));
        await page.keyboard.press('Space');
        tot.push(ok(`${nhan}: phím cách → đóng`, await dangMo() === false));
        await page.keyboard.press('Tab');
        const ke = await tieuDiem(page);
        tot.push(ok(`${nhan}: Tab → câu kế tiếp, vòng focus nhìn thấy (≥ 2px)`, ke.laCauHoi && ke.vong, JSON.stringify(ke)));
        // Bấm ở hai mép của hàng, không phải lên chữ: cả chiều rộng là vùng bấm.
        const hop = await tom.boundingBox();
        await page.mouse.click(hop.x + hop.width - 5, hop.y + hop.height / 2);
        tot.push(ok(`${nhan}: bấm ở mép phải của hàng → mở`, await dangMo() === true));
        const hopMo = await tom.boundingBox();
        await page.mouse.click(hopMo.x + hopMo.width * 0.8, hopMo.y + hopMo.height / 2);
        tot.push(ok(`${nhan}: bấm vào khoảng trống giữa hàng → đóng`, await dangMo() === false));
        if (tot.includes(false)) await chupLoi(page, `cau-hoi${duong}-${rong}`);
      }
      await ctx.close();
    }
  });

  // =========================================================================
  // Màu "di chuột" (:hover) chỉ dành cho máy có chuột. Trên màn cảm ứng, chạm xong thì trình duyệt vẫn coi
  // ngón tay "đang ở trên" phần tử: nút giữ màu di chuột cho tới khi khách chạm chỗ khác — ô vừa chạm của thanh
  // điều hướng đáy trông như đang được chọn. Playwright giả màn cảm ứng bằng hasTouch: (hover: none), và locator.hover()
  // vẫn đặt được :hover — đúng tình huống đó.
  await nhom('7 · MÀN CẢM ỨNG: CHẠM XONG KHÔNG CÒN MÀU DI CHUỘT; MÁY CÓ CHUỘT VẪN ĐỔI MÀU KHI DI CHUỘT VÀ KHI NHẤN', async () => {
    const kieu = el => {
      const cs = getComputedStyle(el);
      const [svg, con] = [el.querySelector('svg'), el.querySelector(':scope > span')];
      return [cs.backgroundColor, cs.color, cs.borderTopColor, cs.borderBottomColor, cs.textDecorationLine, cs.textDecorationThickness,
        svg ? getComputedStyle(svg).transform : '', con ? getComputedStyle(con).textDecorationLine : ''].join(' | ');
    };
    // [tên, bộ chọn, bề rộng cần để phần tử hiện ra]
    const PHAN_TU = [
      ['ô của thanh điều hướng đáy', 'nav.dieu-huong-day a:not([aria-current])', 390],
      ['nút chính', 'main .nut-chinh', 390],
      ['nút phụ', 'main .nut-vien', 390],
      ['liên kết có mũi tên', 'main .lien-ket', 390],
      ['hàng câu hỏi thường gặp', 'section.ch .cau-hoi summary', 390],
      ['hàng gập «Cách đọc nhãn khay»', '.nk-gap summary', 390],
      ['link chân trang', 'footer .ct-cot a', 390],
      ['dòng địa chỉ ở khối mở đầu', '.kmd-dia-chi', 390],
      ['ô lối tắt ở khối mở đầu', 'a.kmd-o', 390],
      ['link điều hướng trên thanh', '.dt-nav a:not([aria-current])', 1440],
      ['nút ngôn ngữ trên thanh', 'details.dt-ngon-ngu summary', 1440],
    ];
    for (const camUng of [true, false]) {
      for (const rong of [390, 1440]) {
        const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: 800 }, hasTouch: camUng });
        const page = await ctx.newPage();
        await page.goto(goc + '/');
        const loai = camUng ? 'màn cảm ứng' : 'máy có chuột';
        const nhan = `/ · ${rong}px · ${loai}`;
        const khongDiChuot = await page.evaluate(() => matchMedia('(hover: none)').matches);
        if (!ok(`${nhan}: trình duyệt báo ${camUng ? 'không' : 'có'} di chuột được ((hover: ${camUng ? 'none' : 'hover'}))`, khongDiChuot === camUng)) { await ctx.close(); continue; }
        for (const [ten, chon] of PHAN_TU.filter(p => p[2] === rong)) {
          const el = page.locator(chon).first();
          if (!ok(`${nhan}: thấy ${ten} (${chon})`, await el.count() > 0 && await el.isVisible())) continue;
          await page.mouse.move(0, 0);
          await el.scrollIntoViewIfNeeded();
          // Phần tử vừa rời con trỏ, trang vừa cuộn: chờ mọi chuyển màu (180ms) xong rồi mới đọc — choDungYen, không chờ cứng.
          await dungYen(page, nhan);
          const truoc = await el.evaluate(kieu);
          await el.hover();
          await dungYen(page, nhan);   // chuyển sang màu di chuột xong (máy có chuột) rồi mới đọc
          const [dangTren, sau] = [await el.evaluate(e => e.matches(':hover')), await el.evaluate(kieu)];
          if (camUng) {
            ok(`${nhan}: ${ten} — con trỏ đang ở trên (:hover) mà kiểu không đổi`, dangTren && sau === truoc, `:hover ${dangTren} · trước «${truoc}» · sau «${sau}»`);
          } else {
            ok(`${nhan}: ${ten} — di chuột lên thì đổi kiểu`, dangTren && sau !== truoc, `:hover ${dangTren} · «${sau}»`);
          }
        }
        // Nhấn giữ (:active) phải có phản hồi ở cả hai loại máy — trên màn cảm ứng đó là phản hồi duy nhất.
        // Chặn mọi cú bấm từ đây: thả chuột trên nút, trên ô của thanh không được chuyển trang.
        await page.evaluate(() => document.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, true));
        for (const [ten, chon] of [['nút chính', 'main .nut-chinh'], ['nút phụ', 'main .nut-vien'], ['ô của thanh điều hướng đáy', 'nav.dieu-huong-day a:not([aria-current])']]) {
          const el = page.locator(chon).first();
          if (!(await el.isVisible().catch(() => false))) continue;
          await page.mouse.move(0, 0);
          await el.scrollIntoViewIfNeeded();
          await dungYen(page, nhan);
          const truoc = await el.evaluate(e => getComputedStyle(e).backgroundColor);
          const hop = await el.boundingBox();
          await page.mouse.move(hop.x + hop.width / 2, hop.y + hop.height / 2);
          await page.mouse.down();
          await dungYen(page, nhan);   // đang giữ chuột: chuyển sang màu nhấn xong rồi mới đọc
          const [dangNhan, luc] = [await el.evaluate(e => e.matches(':active')), await el.evaluate(e => getComputedStyle(e).backgroundColor)];
          await page.mouse.up();
          ok(`${nhan}: ${ten} — đang nhấn (:active) thì nền đổi màu`, dangNhan && luc !== truoc, `:active ${dangNhan} · trước ${truoc} · lúc nhấn ${luc}`);
        }
        await ctx.close();
      }
    }
  });

  // =========================================================================
  // Máy có thanh cuộn kiểu cổ điển (Windows, chuột cắm vào Mac): thanh cuộn chiếm 15px bề ngang. Trang không được
  // tràn ngang, khung nội dung phải cân giữa trong phần còn lại. Menu "Danh mục" (từng khoá cuộn và phải bù 15px) bỏ
  // ngày 07/12/2026; danh sách ngôn ngữ không khoá cuộn — mở nó không được xô lệch gì.
  // Playwright mặc định giấu thanh cuộn, nên nhóm này mở một Chromium riêng có thanh cuộn thật.
  await nhom('8 · THANH CUỘN KIỂU CỔ ĐIỂN: KHÔNG CUỘN NGANG, KHUNG CÂN GIỮA; MỞ DANH SÁCH NGÔN NGỮ KHÔNG XÔ LỆCH TRANG', async () => {
    const coThanhCuon = await moChromium(chromium, { ignoreDefaultArgs: ['--hide-scrollbars'] });
    try {
      const do_ = page => page.evaluate(() => {
        const trai = chon => document.querySelector(chon)?.getBoundingClientRect().left ?? null;
        const phai = chon => document.querySelector(chon)?.getBoundingClientRect().right ?? null;
        const khung = document.querySelector('main .khung')?.getBoundingClientRect();
        return {
          thanhCuon: innerWidth - document.documentElement.clientWidth,
          bu: parseFloat(getComputedStyle(document.documentElement).paddingRight),
          tranNgang: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          logo: trai('.dt-logo'), cumPhai: phai('.dt-phai'), khungTrai: khung?.left ?? null,
          leTrai: khung ? khung.left : null, lePhai: khung ? document.documentElement.clientWidth - khung.right : null,
        };
      });
      for (const [rong, cao] of [[800, 1280], [1024, 768], [1440, 900]]) {
        const ctx = await coThanhCuon.newContext({ viewport: { width: rong, height: cao } });
        const page = await ctx.newPage();
        for (const duong of ['/', '/ko/book']) {
          await page.goto(goc + duong);
          const nhan = `${duong} · ${rong}px · thanh cuộn cổ điển`;
          const truoc = await do_(page);
          const tot = [
            ok(`${nhan}: trình duyệt có thanh cuộn chiếm chỗ thật (≥ 10px)`, truoc.thanhCuon >= 10, `${truoc.thanhCuon}px`),
            ok(`${nhan}: không cuộn ngang; khung nội dung cân giữa (lề trái bằng lề phải)`,
               truoc.tranNgang <= 0 && truoc.leTrai !== null && Math.abs(truoc.leTrai - truoc.lePhai) <= 1, JSON.stringify(truoc)),
          ];
          await page.locator('header details.dt-ngon-ngu summary').click();
          await dungYen(page, nhan);
          const sau = await do_(page);
          tot.push(ok(`${nhan}: mở danh sách ngôn ngữ — trang không khoá cuộn, logo, cụm nút bên phải và khung nội dung đứng nguyên chỗ, không cuộn ngang`,
            sau.thanhCuon === truoc.thanhCuon && sau.bu === 0 && sau.logo === truoc.logo && sau.cumPhai === truoc.cumPhai
              && sau.khungTrai === truoc.khungTrai && sau.tranNgang <= 0, `trước ${JSON.stringify(truoc)} · sau ${JSON.stringify(sau)}`));
          if (tot.includes(false)) await chupLoi(page, `thanh-cuon${duong}-${rong}`);
        }
        await ctx.close();
      }
    } finally {
      await coThanhCuon.close().catch(() => {});
    }
  });

  // =========================================================================
  // Kiểm site thật 07/10/2026: đường dẫn lạ trả đúng mã 404 nhưng HTML là mẫu mặc định của Astro —
  // lang="en", nền đen, không một link, không chữ Beeftown. Chạy cả với --url (kiểm beeftown.vn sau deploy).
  await nhom('9 · TRANG KHÔNG CÓ (404): MÃ 404, ĐÚNG THỨ TIẾNG, CÓ ĐƯỜNG VỀ TRANG CHỦ', async () => {
    for (const co of CO_MAN_HINH.filter(c => c.width === 360 || c.width === 1366)) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: co.width, height: co.height } });
      for (const [duong, nn] of TRANG_KHONG_CO) {
        const page = await ctx.newPage();
        const loiJs = [], taiHong = [];
        // Chính tài liệu trả 404 (đó là điều cần kiểm) — chỉ tài nguyên KHÁC của trang mới tính là tải hỏng.
        const taiNguyenCuaTrang = u => u.startsWith(goc) && new URL(u).pathname !== duong;
        page.on('pageerror', e => loiJs.push(e.message));
        page.on('requestfailed', r => { if (taiNguyenCuaTrang(r.url())) taiHong.push(`${r.url()} (${r.failure()?.errorText})`); });
        page.on('response', r => { if (taiNguyenCuaTrang(r.url()) && r.status() >= 400) taiHong.push(`${r.url()} HTTP ${r.status()}`); });

        const r = await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        const kq = await page.evaluate(() => {
          const chan = document.querySelector('footer');
          return {
            lang: document.documentElement.lang,
            tieuDe: document.title,
            rong: document.documentElement.scrollWidth,
            khung: window.innerWidth,
            linkChinh: [...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')),
            robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
            soCanonical: document.querySelectorAll('link[rel="canonical"]').length,
            soHreflang: document.querySelectorAll('link[rel="alternate"][hreflang]').length,
            soJsonLd: document.querySelectorAll('script[type="application/ld+json"]').length,
            dongChan: (chan?.innerText ?? '').split('\n').map(s => s.trim()).filter(Boolean),
          };
        });
        const them = await page.evaluate(doTrang);
        const giaoDien = await page.evaluate(doGiaoDien);
        const nhan = `${duong} · ${co.ten} ${co.width}px`;
        const iBanQuyen = kq.dongChan.findIndex(d => DONG_BAN_QUYEN.test(d));
        const phapNhan = dongPhapNhan(nn);
        const thieuLink = ['/', '/en', '/ko'].filter(d => !kq.linkChinh.includes(d));
        const tot = [
          ok(`${nhan}: HTTP 404 (không đổi thành 200)`, r?.status() === 404, `HTTP ${r?.status()}`),
          ok(`${nhan}: lang="${nn}" theo tiền tố đường dẫn`, kq.lang === nn, `lang="${kq.lang}"`),
          ok(`${nhan}: trang của Beeftown (tiêu đề có chữ Beeftown, đúng một <h1>)`,
             /Beeftown/.test(kq.tieuDe) && them.soH1 === 1, `«${kq.tieuDe}», ${them.soH1} thẻ h1`),
          ok(`${nhan}: nội dung chính có link về trang chủ của cả ba thứ tiếng (/, /en, /ko)`, thieuLink.length === 0,
             `thiếu ${thieuLink.join(', ')} — có ${JSON.stringify(kq.linkChinh)}`),
          ok(`${nhan}: chân trang công khai có pháp nhân SLK GROUP (tên, mã số thuế, địa chỉ, điện thoại)`,
             coPhapNhan(kq.dongChan, iBanQuyen, phapNhan),
             JSON.stringify(kq.dongChan).slice(0, 200)),
          ok(`${nhan}: không tràn ngang`, kq.rong <= kq.khung + 1, `rộng ${kq.rong}px > khung ${kq.khung}px`),
          ok(`${nhan}: noindex, không canonical, không hreflang, không JSON-LD (dựng không database — sẽ khai sai)`,
             /noindex/.test(kq.robots) && kq.soCanonical === 0 && kq.soHreflang === 0 && kq.soJsonLd === 0,
             `robots «${kq.robots}», ${kq.soCanonical} canonical, ${kq.soHreflang} hreflang, ${kq.soJsonLd} JSON-LD`),
          // Cùng các phép đo thành phần và khung trang với 24 trang ở nhóm 1 (do-giao-dien.mjs).
          ...Object.entries(PHEP_DO).map(([khoa, ten]) =>
            ok(`${nhan}: ${ten}`, giaoDien[khoa]?.length === 0, (giaoDien[khoa] ?? ['không đo được']).slice(0, 4).join(' | '))),
          ok(`${nhan}: tương phản chữ ≥ 4,5:1 (chữ lớn ≥ 3:1)`, !them.tuongPhan.length, them.tuongPhan.slice(0, 3).join(' | ')),
          ok(`${nhan}: không lỗi JavaScript, không tải hỏng`, !loiJs.length && !taiHong.length,
             [...loiJs, ...taiHong].slice(0, 3).join(' | ')),
        ];
        if (tot.includes(false)) await chupLoi(page, `khong-co${duong}-${co.width}`);
        await page.close();
      }
      await ctx.close();
    }
    // Prop khongLapChiMuc chỉ dành cho trang 404: trang thường vẫn giữ canonical và hreflang.
    const ctx = await trinhDuyet.newContext();
    const page = await ctx.newPage();
    await page.goto(goc + '/en/book', { waitUntil: 'load' });
    const thuong = await page.evaluate(() => ({
      robots: document.querySelectorAll('meta[name="robots"]').length,
      soCanonical: document.querySelectorAll('link[rel="canonical"]').length,
      soHreflang: document.querySelectorAll('link[rel="alternate"][hreflang]').length,
      soJsonLd: document.querySelectorAll('script[type="application/ld+json"]').length,
    }));
    // Hai khối JSON-LD từ 24/11/2026: Restaurant và WebSite.
    ok('/en/book (trang thường): vẫn có canonical, đủ 4 hreflang, JSON-LD (Restaurant + WebSite), không noindex',
       thuong.robots === 0 && thuong.soCanonical === 1 && thuong.soHreflang === 4 && thuong.soJsonLd === 2, JSON.stringify(thuong));
    await ctx.close();
  });

  // =========================================================================
  // Ảnh về chậm (3G, máy yếu): khung ảnh phải giữ sẵn đúng chỗ của ảnh — không thì cả trang xô xuống khi ảnh
  // về, khách đang đọc bị trượt mất dòng. Giữ mọi file /anh/ lại ở máy chủ giả (chưa trả), đo từng khung; thả
  // ra, cuộn hết trang cho ảnh lazy về, đo lại: khung nào cũng phải đứng nguyên chỗ, nguyên cỡ.
  await nhom('10 · ẢNH VỀ CHẬM: KHUNG GIỮ SẴN CHỖ, TRANG KHÔNG XÔ LỆCH; ẢNH VỀ ĐỦ, ĐÚNG KHUNG TỪNG CỠ MÀN HÌNH', async () => {
    // Chờ phông chữ xong (tối đa 5 giây) rồi mới đo: phông về sau thì chữ xuống dòng khác đi, vị trí các khung
    // đổi mà không phải do ảnh. Không dùng document.fonts.ready: Chromium giữ lời hứa đó tới khi trang tải
    // xong, mà ở lần đo đầu ảnh màn đầu đang bị giữ lại — trang chưa bao giờ "tải xong".
    const doKhung = page => page.evaluate(async () => {
      for (let i = 0; i < 50 && document.fonts.status !== 'loaded'; i++) await new Promise(r => setTimeout(r, 100));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return {
        caoTrang: document.documentElement.scrollHeight,
        soPhong: [...document.fonts].filter(f => f.status === 'loaded').length,
        khung: [...document.querySelectorAll('figure.anh')].map(f => {
          const k = f.getBoundingClientRect();
          const a = f.querySelector('img');
          return {
            id: (a?.getAttribute('src') ?? '').replace(/^.*\/anh\//, '').replace(/-\d+x\d+-\d+\.\w+$/, ''),
            trai: Math.round(k.left * 2) / 2, tren: Math.round((k.top + scrollY) * 2) / 2, rong: Math.round(k.width * 2) / 2, cao: Math.round(k.height * 2) / 2,
            hien: f.checkVisibility(), daVe: !!a && a.complete && a.naturalWidth > 0,
            file: (a?.currentSrc ?? '').replace(/^.*\/anh\//, ''),
            tiLeFile: a && a.naturalHeight ? a.naturalWidth / a.naturalHeight : null,
          };
        }),
      };
    });
    // Khung của từng ảnh theo bề rộng màn hình [dưới 600px, 600–899px, từ 900px]: thường dưới 600px là khung điện thoại
    // (khungNho), từ 600px khung chính; ảnh màn đầu trang chủ (mocNho={900}) giữ dải 5:2 tới hết 899px.
    const KHUNG_MONG = {
      'dau-trang-ban-nuong': ['5x2', '5x2', '4x5'],
      // mon-an-chia-se (khối Cả bữa) rời trang chủ 08/12/2026: khối đó là ô món, ảnh món chỉ hiện khi đã công bố món —
      // đo ở thu-day-du.mjs nhóm 20 (Supabase giả); bản build không database ở đây không có ô món nào.
      // Ảnh chụp thật mặt tiền (Đến Beeftown, khối Địa chỉ và lối lên): dọc 4:5 ở mọi cỡ màn.
      'mat-tien': ['4x5', '4x5', '4x5'],
      // Hai ảnh chụp thật của "Ba bước tới bàn" (Đến Beeftown, bước 1 và 2, 07/12/2026): 4:3 ở mọi cỡ màn.
      'tu-ben-kia-duong': ['4x3', '4x3', '4x3'], 'bien-hieu': ['4x3', '4x3', '4x3'],
      // Ảnh tủ thịt thật ở bước 3 (12/12/2026): 4:3 ở mọi cỡ màn.
      'quay-tu-thit': ['4x3', '4x3', '4x3'],
    };
    for (const [rong, cao] of [[390, 844], [768, 1024], [1440, 900]]) {
      // Trang Thực đơn (bản mẫu A, 07/12/2026) chỉ có ảnh món, và ảnh món chỉ hiện khi đã công bố món: đo ở
      // thu-day-du.mjs nhóm 11 (Supabase giả). Bản build không database ở đây không có ảnh nào trên trang đó.
      for (const duong of ['/', '/ko', '/den-beeftown']) {
        const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
        const page = await ctx.newPage();
        const nhan = `${duong} · ${rong}px`;
        let tha;
        const giu = new Promise(xong => { tha = xong; });
        const hong = [];
        page.on('response', r => { if (/\/anh\//.test(r.url()) && r.status() >= 400) hong.push(`${r.url()} HTTP ${r.status()}`); });
        await page.route('**/anh/**', async r => { await giu; await r.continue().catch(() => {}); });
        try {
          await page.goto(goc + duong, { waitUntil: 'domcontentloaded', timeout: 30000 });
          const truoc = await doKhung(page);
          tha();
          await page.waitForLoadState('load');
          await page.evaluate(async () => {
            for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); }
            scrollTo({ top: 0, behavior: 'instant' });
          });
          await page.waitForFunction(() => [...document.querySelectorAll('figure.anh img')].filter(a => a.checkVisibility()).every(a => a.complete && a.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
          const sau = await doKhung(page);
          const hienRa = sau.khung.filter(k => k.hien);
          const tot = [
            ok(`${nhan}: trang có ảnh (${hienRa.length} ảnh đang hiện), lúc ảnh chưa về chưa ảnh nào tải xong`,
               hienRa.length >= 1 && truoc.khung.length === sau.khung.length && truoc.khung.every(k => !k.daVe), JSON.stringify(truoc.khung.map(k => [k.id, k.daVe]))),
            // Vị trí theo chiều dọc và chiều cao trang chỉ so khi phông chữ không đổi giữa hai lần đo (phông về
            // muộn làm chữ xuống dòng khác — không phải lỗi của ảnh); bề rộng, chiều cao của khung thì luôn so.
            ok(`${nhan}: ảnh chưa về mà khung đã giữ sẵn đúng chỗ, đúng cỡ — ảnh về trang không xô lệch (cao trang ${truoc.caoTrang}px → ${sau.caoTrang}px)`,
               truoc.khung.every((k, i) => ['trai', 'rong', 'cao'].every(c => k[c] === sau.khung[i][c]))
                 && (truoc.soPhong !== sau.soPhong || (truoc.caoTrang === sau.caoTrang && truoc.khung.every((k, i) => k.tren === sau.khung[i].tren)))
                 && hienRa.every(k => k.rong > 100 && k.cao > 60),
               truoc.khung.map((k, i) => `${k.id} ${k.rong}×${k.cao}@${k.tren} → ${sau.khung[i]?.rong}×${sau.khung[i]?.cao}@${sau.khung[i]?.tren}`).join(' | ')),
            ok(`${nhan}: mọi ảnh đang hiện đều tải về được, không file nào hỏng`, hienRa.every(k => k.daVe) && hong.length === 0,
               [...hienRa.filter(k => !k.daVe).map(k => `${k.id} chưa về`), ...hong].join(' | ')),
            ok(`${nhan}: mỗi ảnh dùng đúng khung của cỡ màn hình này, khung hiện đúng tỷ lệ của file`,
               hienRa.every(k => k.file.startsWith(`${k.id}-${KHUNG_MONG[k.id]?.[rong < 600 ? 0 : rong < 900 ? 1 : 2]}-`) && Math.abs(k.rong / k.cao - k.tiLeFile) < 0.02),
               hienRa.map(k => `${k.file} trong khung ${k.rong}×${k.cao}`).join(' | ')),
          ];
          if (tot.includes(false)) await chupLoi(page, `anh-cham${duong}-${rong}`);
        } finally {
          tha();
          await ctx.close();
        }
      }
    }
  });

  // PageSpeed 15/12/2026: crm/test/test-cong-khai-anh.mjs nhóm 8 tính bản trình duyệt chọn bằng một mô hình; lần đầu mô
  // hình sai (lùi về bản nhỏ hơn theo trung bình nhân) nên PR #276 đạt mà Chromium thật vẫn tải bản 800 ở máy đo của
  // Lighthouse. Ở đây Chromium thật chọn: ảnh tải ngay (fetchpriority="high") của trang chủ, file nó lấy không quá 1,15 lần
  // bề rộng đang hiện × mật độ màn hình.
  await nhom('10b · ẢNH MÀN ĐẦU TRANG CHỦ: CHROMIUM THẬT TẢI BẢN VỪA CỠ HIỂN THỊ (PageSpeed 15/12/2026)', async () => {
    for (const [ten, rong, cao, dpr] of [['Lighthouse di động', 412, 823, 1.75], ['iPhone SE', 375, 667, 2], ['Android', 360, 800, 3],
      ['iPhone', 390, 844, 3], ['Pixel', 412, 915, 2.625], ['iPhone Pro Max', 430, 932, 3]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      try {
        await page.goto(goc + '/', { waitUntil: 'load', timeout: 30000 });
        const kq = await page.evaluate(() => {
          const a = [...document.querySelectorAll('img[fetchpriority="high"]')];
          return { so: a.length, file: (a[0]?.currentSrc ?? '').replace(/^.*\/anh\//, ''), hien: a[0]?.getBoundingClientRect().width ?? 0 };
        });
        const ban = Number(kq.file.match(/-(\d+)\.\w+$/)?.[1] ?? NaN);
        const can = Math.round(kq.hien * dpr);
        ok(`${ten} ${rong}×${cao} @${String(dpr).replace('.', ',')}: ảnh màn đầu hiện ${Math.round(kq.hien)} px, cần ${can} px → Chromium tải ${kq.file || '?'} (không quá ${Math.round(can * 1.15)})`,
           kq.so === 1 && ban >= can * 0.85 && ban <= can * 1.15, `${kq.so} ảnh fetchpriority="high"`);
      } finally {
        await ctx.close();
      }
    }
  });

  // Bài kiến thức (15/12/2026): cùng luật với ảnh màn đầu, đo bằng Chromium thật trên trang bài dựng. Ảnh chính của bài
  // là ảnh tải ngay duy nhất (fetchpriority="high", không lazy); mỗi hình trong thân bài lazy, cuộn tới thì tải. File
  // Chromium lấy cho từng ảnh: 0,85 đến 1,15 lần bề rộng đang hiện × mật độ màn hình (crm/test/test-cong-khai-anh.mjs nhóm
  // 8b tính cùng luật từ mã). Bài lấy từ sitemap: bài chưa tới ngày đăng thì chưa có gì để đo.
  await nhom('10c · ẢNH CỦA BÀI KIẾN THỨC: CHROMIUM THẬT TẢI BẢN VỪA CỠ HIỂN THỊ (PageSpeed 15/12/2026)', async () => {
    const cacBai = trang.filter(d => /^\/kien-thuc\/[a-z0-9-]+$/.test(d));
    if (!cacBai.length) { ok('Chưa bài kiến thức nào tới ngày đăng (sitemap không có /kien-thuc/<bài>): không có ảnh bài để đo', true); return; }
    for (const [ten, rong, cao, dpr] of [['Lighthouse di động', 412, 823, 1.75], ['iPhone SE', 375, 667, 2], ['Android', 360, 800, 3],
      ['iPhone', 390, 844, 3], ['Pixel', 412, 915, 2.625], ['iPhone Pro Max', 430, 932, 3]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      try {
        for (const duong of cacBai) {
          await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
          const dau = await page.evaluate(() => {
            const uu = [...document.querySelectorAll('img[fetchpriority="high"]')];
            const a = document.querySelector('.kt-anh-chinh img');
            return { so: uu.length, laAnhChinh: !!a && uu[0] === a, lazy: a?.getAttribute('loading') ?? null };
          });
          ok(`${ten} ${rong}×${cao}: ${duong} có đúng một ảnh tải ngay, là ảnh chính của bài (fetchpriority="high", không lazy)`,
             dau.so === 1 && dau.laAnhChinh && dau.lazy === 'eager', JSON.stringify(dau));
          const soAnh = await page.locator('.kt-hinh img').count();
          for (let i = 0; i < soAnh; i++) {
            const anh = page.locator('.kt-hinh img').nth(i);
            await anh.scrollIntoViewIfNeeded();
            await anh.evaluate(a => a.complete && a.naturalWidth > 0 ? null : new Promise(xong => { a.addEventListener('load', xong, { once: true }); a.addEventListener('error', xong, { once: true }); }));
            const kq = await anh.evaluate(a => ({ file: a.currentSrc.replace(/^.*\/anh\//, ''), hien: a.getBoundingClientRect().width }));
            const ban = Number(kq.file.match(/-(\d+)\.\w+$/)?.[1] ?? NaN);
            const can = Math.round(kq.hien * dpr);
            ok(`${ten} ${rong}×${cao} @${String(dpr).replace('.', ',')}: ${duong}, ảnh ${i + 1}/${soAnh} hiện ${Math.round(kq.hien)} px, cần ${can} px → Chromium tải ${kq.file || '?'} (0,85 đến 1,15 lần)`,
               ban >= can * 0.85 && ban <= can * 1.15);
          }
        }
      } finally {
        await ctx.close();
      }
    }
  });

  // =========================================================================
  // Trang Thực đơn (bản mẫu A, 07/12/2026): một trang dài, không tab; hàng chip "Các phần của thực đơn" dính dưới đầu
  // trang. Bản build không database: ba khối Món ăn (giới thiệu) → Đồ uống → Bò tại quầy, không ảnh nào. Bấm từng chip
  // như khách: khối dừng ngay dưới hàng chip (không bị đầu trang hay hàng chip che), chip đó thành chip đang xem, hàng chip
  // vẫn dính; đo lại cả trang ở trạng thái đã cuộn. Màn thấp (844 × 390): hàng chip dính sát mép trên.
  await nhom('11 · TRANG THỰC ĐƠN: BẤM TỪNG CHIP, KHỐI DỪNG DƯỚI HÀNG CHIP, CHIP ĐANG XEM; ĐO LẠI Ở 390, 844 × 390 VÀ 1440 PX', async () => {
    const KHOI_KHONG_DB = ['mon-an', 'do-uong', 'bo-tai-quay'];
    for (const [rong, cao] of [[390, 844], [844, 390], [1440, 900]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
      const page = await ctx.newPage();
      const loiJs = [];
      page.on('pageerror', e => loiJs.push(e.message));
      for (const duong of ['/thuc-don', '/en/menu', '/ko/menu']) {
        await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        const dau = await page.evaluate(() => ({
          chip: [...document.querySelectorAll('nav.td-chip a')].map(a => (a.getAttribute('href') ?? '').replace(/^#/, '')),
          anh: document.querySelectorAll('.td figure.anh').length, ghiAnh: document.querySelectorAll('[data-td-ghi-anh]').length,
        }));
        ok(`${duong} · ${rong} × ${cao}px: chưa công bố món — chip đúng ba khối ${KHOI_KHONG_DB.join(', ')}; không ảnh món, không dòng "ảnh minh họa"`,
           JSON.stringify(dau.chip) === JSON.stringify(KHOI_KHONG_DB) && dau.anh === 0 && dau.ghiAnh === 0, JSON.stringify(dau));
        for (const id of KHOI_KHONG_DB) {
          const nhan = `${duong} · ${rong} × ${cao}px · chip #${id}`;
          await page.locator(`nav.td-chip a[href="#${id}"]`).click();
          await page.mouse.move(0, 0);
          const d = await page.evaluate(async id => {
            // Chờ trang đứng yên (cuộn tới neo, chip đang xem cập nhật trong khung hình kế tiếp).
            let truoc = -1;
            for (let i = 0; i < 40 && truoc !== scrollY; i++) { truoc = scrollY; await new Promise(r => setTimeout(r, 50)); }
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const nav = document.querySelector('nav.td-chip'), k = document.getElementById(id).getBoundingClientRect();
            const kn = nav.getBoundingClientRect(), dauDuoi = document.querySelector('header.dau-trang')?.getBoundingClientRect().bottom ?? 0;
            return { hash: location.hash, tren: k.top, chipTren: kn.top, chipDuoi: kn.bottom, dauDuoi,
              cuoiTrang: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
              dangXem: [...nav.querySelectorAll('a[aria-current]')].map(a => `${a.getAttribute('href')}=${a.getAttribute('aria-current')}`) };
          }, id);
          const chipDinh = cao <= 500 ? Math.abs(d.chipTren) <= 1 : Math.abs(d.chipTren - d.dauDuoi) <= 1;
          const tot = [
            ok(`${nhan}: địa chỉ thành #${id}; khối dừng ngay dưới hàng chip (không bị che)${cao <= 500 ? ', hàng chip dính sát mép trên (màn thấp)' : ', hàng chip dính dưới đầu trang'}`,
               d.hash === `#${id}` && d.tren >= d.chipDuoi - 1 && (d.tren <= d.chipDuoi + 24 || d.cuoiTrang) && chipDinh,
               `khối ở ${d.tren.toFixed(1)}px, hàng chip ${d.chipTren.toFixed(1)}–${d.chipDuoi.toFixed(1)}px, đầu trang tới ${d.dauDuoi.toFixed(1)}px${d.cuoiTrang ? ', cuối trang' : ''}`),
            ok(`${nhan}: đúng một chip đang xem (aria-current="true") — chip vừa bấm${d.cuoiTrang ? ' (hoặc khối cuối, khi đã tới cuối trang)' : ''}`,
               d.dangXem.length === 1 && (d.dangXem[0] === `#${id}=true` || (d.cuoiTrang && d.dangXem[0] === '#bo-tai-quay=true')), d.dangXem.join(', ') || 'không chip nào'),
          ];
          const gd = await page.evaluate(doGiaoDien);
          const sai = Object.keys(PHEP_DO).flatMap(k => (gd[k] ?? ['không đo được']).map(c => `[${k}] ${c}`));
          tot.push(ok(`${nhan}: đủ ${Object.keys(PHEP_DO).length} phép đo của do-giao-dien.mjs ở trạng thái đã cuộn`, sai.length === 0, sai.slice(0, 5).join(' | ')));
          if (tot.includes(false)) await chupLoi(page, `chip${duong}-${id}-${rong}x${cao}`);
        }
        // Phép đo phải thật sự nhìn hàng chip: bỏ dính (position static) thì phép đo thucDon đỏ.
        const kieu = await page.addStyleTag({ content: 'nav.td-chip { position: static !important; }' });
        const gdBo = await page.evaluate(doGiaoDien);
        await kieu.evaluate(e => e.remove());
        ok(`${duong} · ${rong} × ${cao}px: bỏ dính hàng chip thì phép đo thucDon đỏ — phép đo có nhìn thấy hàng chip`,
           (gdBo.thucDon ?? []).some(c => /hàng chip/.test(c)), (gdBo.thucDon ?? []).slice(0, 3).join(' | ') || 'phép đo vẫn đạt');
      }
      ok(`Thực đơn · ${rong} × ${cao}px: không lỗi JavaScript`, loiJs.length === 0, loiJs.slice(0, 3).join(' | '));
      await ctx.close();
    }
  });

  // =========================================================================
  // Meta Pixel: mọi nhóm trên đã chạy với Meta bị chặn (chan-meta.mjs) — trang đủ khi khách chặn quảng cáo. Nhóm này
  // kiểm chính pixel. Chạy cả với --url (kiểm beeftown.vn sau deploy).
  await nhom('12 · META PIXEL: MÃ GỐC Ở MỌI TRANG CÔNG KHAI, SỰ KIỆN CHỈ KÈM TÊN TRANG VÀ THỨ TIẾNG, KHÔNG Ở TRANG 404', async () => {
    const MA_GOC = khoiMaPixel();
    const TRANG_THUC_DON = ['/thuc-don', '/en/menu', '/ko/menu'];
    // Như layouts/Trang.astro: bài kiến thức (chỉ tiếng Việt, không nằm trong CAP_DUONG_DAN) mang một tên cho cả mục,
    // 'kien-thuc', cả trang danh sách lẫn từng bài.
    const tenTrangMong = duong => /^\/kien-thuc(\/|$)/.test(duong) ? 'kien-thuc' : (duongDanTuongUng(duong, 'vi').replace(/^\//, '') || 'trang-chu');
    const thamSo = (duong, nn) => ({ content_name: tenTrangMong(duong), language: nn });
    const toiMeta = [];   // lượt nào tới được Meta (có trả lời) — phải rỗng
    const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
    ctx.on('requestfinished', r => { if (MAU_META.test(r.url())) toiMeta.push(r.url()); });

    for (const duong of trang) {
      const nn = ngonNguCua(duong);
      const page = await ctx.newPage();
      const loiJs = [];
      page.on('pageerror', e => loiJs.push(e.message));
      const html = await (await fetch(goc + duong)).text();
      const iMa = html.indexOf(MA_GOC);
      // Giữa mã gốc và </head> chỉ còn thứ Astro tự chèn khi build (CSS của trang, script module) — không thẻ nào của ta.
      const sauMa = iMa < 0 ? '' : html.slice(iMa + MA_GOC.length, html.indexOf('</head>'))
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>|<link\b[^>]*>|<script type="module"[^>]*>[\s\S]*?<\/script>/g, '').trim();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      const tenTrang = await page.evaluate(() => document.body.dataset.pixelTrang ?? null);
      const lenh = await page.evaluate(docHangDoi);
      const mong = [['init', MA_PIXEL], ['track', 'PageView'],
        ...(TRANG_THUC_DON.includes(duong) ? [['track', 'ViewContent', thamSo(duong, nn)]] : [])];
      const tot = [
        ok(`${duong}: đúng một khối mã gốc Meta Pixel, đúng từng chữ, cuối <head> (sau nó chỉ còn CSS, script Astro tự chèn)`,
           iMa > -1 && html.split(MA_GOC).length === 2 && iMa < html.indexOf('</head>') && sauMa === '',
           iMa < 0 ? 'không thấy mã gốc' : `sau mã gốc: «${sauMa.slice(0, 80)}»`),
        ok(`${duong}: <body data-pixel-trang="${tenTrangMong(duong)}">`, tenTrang === tenTrangMong(duong), String(tenTrang)),
        ok(`${duong}: lời gọi fbq đúng ${mong.map(l => l[1]).join(' + ')}${mong.length > 2 ? ' (chỉ content_name, language)' : ''} — không gì khác`,
           JSON.stringify(lenh) === JSON.stringify(mong), JSON.stringify(lenh)),
        ok(`${duong}: Meta bị chặn, trang không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 3).join(' | ')),
      ];
      if (tot.includes(false)) await chupLoi(page, `pixel${duong}`);
      await page.close();
    }

    // Contact: link dựng thẳng vào trang (bản build không database không có hotline, Zalo, Messenger). Bấm vào chữ
    // bên trong link cũng tính; link Trang Facebook, email, link trong trang thì không.
    const LINK = [
      ['tel:+84283822123', true], ['https://zalo.me/1234567890', true], ['https://oa.zalo.me/home', true],
      ['https://m.me/beeftown', true], ['https://www.messenger.com/t/beeftown', true],
      ['https://www.facebook.com/beeftown', false], ['mailto:thu@beeftown.example', false], ['/thuc-don', false],
      ['https://zalo.me.example.com/x', false],
    ];
    for (const duong of ['/den-beeftown', '/en/visit', '/ko/visit']) {
      const nn = ngonNguCua(duong);
      const page = await ctx.newPage();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      await page.evaluate(ds => {
        const hop = document.createElement('div');
        hop.id = 'thu-pixel';
        for (const [href] of ds) {
          const a = document.createElement('a');
          a.href = href;
          a.innerHTML = '<span>bấm</span>';
          // Không rời trang: chặn ở pha nổi bọt, SAU listener pha capture của Trang.astro.
          a.addEventListener('click', e => e.preventDefault());
          hop.append(a);
        }
        document.querySelector('main').prepend(hop);
      }, LINK);
      const sai = [];
      for (const [i, [href, laContact]] of LINK.entries()) {
        const truoc = suKienTrong(await page.evaluate(docHangDoi)).length;
        await page.evaluate(j => document.querySelectorAll('#thu-pixel a span')[j].click(), i);
        const moi = suKienTrong(await page.evaluate(docHangDoi)).slice(truoc);
        const dung = laContact
          ? moi.length === 1 && JSON.stringify(moi[0]) === JSON.stringify(['track', 'Contact', thamSo(duong, nn)])
          : moi.length === 0;
        if (!dung) sai.push(`${href}: ${JSON.stringify(moi)}`);
      }
      ok(`${duong}: bấm tel:, zalo.me, oa.zalo.me, m.me, messenger.com → một Contact mỗi lần (chỉ content_name, language); Trang Facebook, mailto, link trong trang, tên miền giả zalo.me.example.com → không`,
         sai.length === 0, sai.slice(0, 3).join(' | '));
      // Bấm chuột giữa (mở thẻ mới) chỉ phát auxclick: vẫn là Contact. Chuột phải (button 2) thì không.
      const truocGiua = suKienTrong(await page.evaluate(docHangDoi)).length;
      await page.evaluate(() => {
        const a = document.querySelectorAll('#thu-pixel a span')[1];   // https://zalo.me/…
        for (const nut of [1, 2]) a.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: nut }));
      });
      const giua = suKienTrong(await page.evaluate(docHangDoi)).slice(truocGiua);
      ok(`${duong}: bấm chuột giữa vào link Zalo → một Contact; chuột phải → không`,
         JSON.stringify(giua) === JSON.stringify([['track', 'Contact', thamSo(duong, nn)]]), JSON.stringify(giua));
      await page.close();
    }

    // fbevents.js tải được: lời gọi đã xếp hàng tới thư viện đủ, đúng thứ tự; lời gọi sau đó đi thẳng.
    {
      const ctxGhi = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const lenh = await ghiPixel(ctxGhi);
      for (const duong of TRANG_THUC_DON) {
        const nn = ngonNguCua(duong);
        const page = await ctxGhi.newPage();
        lenh.length = 0;
        // Thứ tự "sự kiện load của trang" và "lúc trình duyệt xin fbevents.js" (SEO 23/11/2026: tải sau trang).
        const thuTuTai = [];
        page.on('request', r => { if (/connect\.facebook\.net\/en_US\/fbevents\.js/.test(r.url())) thuTuTai.push('fbevents.js'); });
        page.on('load', () => thuTuTai.push('load'));
        await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        await page.waitForFunction(() => typeof window.fbq?.callMethod === 'function', null, { timeout: 10000 }).catch(() => {});
        await page.evaluate(() => {
          const a = Object.assign(document.createElement('a'), { href: 'tel:+84283822123', textContent: 'gọi' });
          a.addEventListener('click', e => e.preventDefault());
          document.querySelector('main').prepend(a);
          a.click();
        });
        await cho(200);
        const mong = [['init', MA_PIXEL], ['track', 'PageView'], ['track', 'ViewContent', thamSo(duong, nn)],
          ['track', 'Contact', thamSo(duong, nn)]];
        ok(`${duong}: fbevents.js tải được (bản giả) → nhận init, PageView, ViewContent đã xếp hàng rồi Contact khi bấm, đúng thứ tự`,
           JSON.stringify(lenh) === JSON.stringify(mong), JSON.stringify(lenh));
        ok(`${duong}: fbevents.js chỉ được xin SAU sự kiện load của trang, đúng một lần (không chặn dựng trang)`,
           JSON.stringify(thuTuTai) === JSON.stringify(['load', 'fbevents.js']), JSON.stringify(thuTuTai));
        await page.close();
      }
      await ctxGhi.close();
    }

    // Tắt JavaScript: ảnh noscript của mã gốc gọi đúng địa chỉ đo (bị chặn); ảnh nằm trong <head> nên trình duyệt mở
    // <body> sớm — <body> vẫn phải giữ lớp "ck" và tên trang, trang vẫn đủ.
    {
      const ctxTat = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
      ctxTat.on('requestfinished', r => { if (MAU_META.test(r.url())) toiMeta.push(r.url()); });
      for (const duong of ['/', '/en/menu', '/ko/book']) {
        const page = await ctxTat.newPage();
        const goiMeta = [];
        page.on('request', r => { if (MAU_META.test(r.url())) goiMeta.push(r.url()); });
        await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        const kq = await page.evaluate(() => ({
          lop: document.body.className, tenTrang: document.body.dataset.pixelTrang ?? null,
          soH1: document.querySelectorAll('h1').length, coChan: !!document.querySelector('footer'),
        }));
        ok(`${duong} (tắt JavaScript): chỉ ảnh noscript gọi Meta, đúng https://www.facebook.com/tr?id=${MA_PIXEL}&ev=PageView&noscript=1`,
           JSON.stringify(goiMeta) === JSON.stringify([`https://www.facebook.com/tr?id=${MA_PIXEL}&ev=PageView&noscript=1`]),
           JSON.stringify(goiMeta));
        ok(`${duong} (tắt JavaScript): <body class="ck" data-pixel-trang="${tenTrangMong(duong)}">, đúng một <h1>, có chân trang`,
           kq.lop.split(/\s+/).includes('ck') && kq.tenTrang === tenTrangMong(duong) && kq.soH1 === 1 && kq.coChan, JSON.stringify(kq));
        await page.close();
      }
      await ctxTat.close();
    }

    // Trang 404 (khongLapChiMuc): không mã gốc, không fbq, không tên trang; bấm link gọi điện không lỗi.
    for (const [duong] of TRANG_KHONG_CO) {
      const page = await ctx.newPage();
      const loiJs = [];
      page.on('pageerror', e => loiJs.push(e.message));
      const html = await (await fetch(goc + duong)).text();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      const kq = await page.evaluate(() => {
        const a = Object.assign(document.createElement('a'), { href: 'tel:+84283822123', textContent: 'gọi' });
        a.addEventListener('click', e => e.preventDefault());
        document.querySelector('main').prepend(a);
        a.click();
        return { fbq: typeof window.fbq, tenTrang: document.body.dataset.pixelTrang ?? null };
      });
      ok(`${duong} (404): không mã Meta Pixel, không fbq, không data-pixel-trang; bấm link tel: không lỗi`,
         !html.includes(MA_PIXEL) && !/facebook\.(?:net|com\/tr)|fbq\(/.test(html) && kq.fbq === 'undefined' && kq.tenTrang === null && !loiJs.length,
         `${JSON.stringify(kq)} ${loiJs.join(' | ')}`);
      await page.close();
    }

    ok('Không lượt nào tới được Meta trong cả nhóm (CI không gửi lượt đo nào lên Beeftown Pixel thật)', toiMeta.length === 0,
       toiMeta.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // =========================================================================
  // Thẻ Google của Google Ads (lib/google-tag.ts, 01/12/2026): mọi nhóm trên đã chạy với gtag.js bị chặn (chan-meta.mjs,
  // MAU_GOOGLE) — trang đủ khi khách chặn quảng cáo. Nhóm này kiểm chính thẻ. Chạy cả với --url (kiểm beeftown.vn sau
  // deploy). `--chi 12` chạy cả nhóm này.
  await nhom('12b · THẺ GOOGLE (GOOGLE ADS): MÃ GỐC Ở MỌI TRANG CÔNG KHAI, NGAY TRƯỚC META PIXEL, CHỈ js + config, gtag.js TẢI SAU TRANG, KHÔNG Ở TRANG 404', async () => {
    const MA_THE = khoiMaTheGoogle();
    const MA_PIXEL_GOC = khoiMaPixel();
    const toiGoogle = [];   // lượt nào tới được Google (có trả lời) — phải rỗng
    const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
    ctx.on('requestfinished', r => { if (MAU_GOOGLE.test(r.url())) toiGoogle.push(r.url()); });

    for (const duong of trang) {
      const page = await ctx.newPage();
      const loiJs = [];
      page.on('pageerror', e => loiJs.push(e.message));
      // Thứ tự "sự kiện load của trang" và "lúc trình duyệt xin gtag.js" (tải sau trang, như fbevents.js).
      const thuTuTai = [];
      page.on('request', r => { if (r.url() === urlGtag()) thuTuTai.push('gtag.js'); });
      page.on('load', () => thuTuTai.push('load'));
      const html = await (await fetch(goc + duong)).text();
      const iThe = html.indexOf(MA_THE), iPixel = html.indexOf(MA_PIXEL_GOC);
      const giua = iThe < 0 ? '' : html.slice(iThe + MA_THE.length, iPixel).trim();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      // gtag.js được chèn lúc trình duyệt rảnh sau load (hạn 2,5 giây): đợi thẻ <script> của nó có trong trang.
      await page.waitForFunction(u => [...document.scripts].some(s => s.src === u), urlGtag(), { timeout: 10000 }).catch(() => {});
      const lenh = await page.evaluate(docDataLayer);
      const soScript = await page.evaluate(u => [...document.scripts].filter(s => s.src === u).length, urlGtag());
      const tot = [
        ok(`${duong}: đúng một khối mã gốc thẻ Google, đúng từng chữ, trong <head>, ngay trước khối Meta Pixel`,
           iThe > -1 && html.split(MA_THE).length === 2 && iThe < iPixel && giua === '' && iPixel < html.indexOf('</head>'),
           iThe < 0 ? 'không thấy mã gốc' : `giữa hai khối: «${giua.slice(0, 80)}»`),
        ok(`${duong}: HTML không có thẻ <script src> nào của Google (gtag.js chỉ được chèn bằng mã)`,
           !/<script[^>]*\bsrc="https:\/\/www\.googletagmanager\.com/.test(html)),
        ok(`${duong}: dataLayer đúng js + config ${MA_THE_GOOGLE} + config ${MA_GA4} — không lệnh nào khác`,
           JSON.stringify(lenh) === JSON.stringify([['js', 'ngay'], ['config', MA_THE_GOOGLE], ['config', MA_GA4]]), JSON.stringify(lenh)),
        ok(`${duong}: gtag.js được chèn đúng một lần, chỉ được xin SAU sự kiện load của trang (không chặn dựng trang)`,
           soScript === 1 && JSON.stringify(thuTuTai) === JSON.stringify(['load', 'gtag.js']), `${soScript} · ${JSON.stringify(thuTuTai)}`),
        ok(`${duong}: gtag.js bị chặn, trang không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 3).join(' | ')),
      ];
      if (tot.includes(false)) await chupLoi(page, `the-google${duong}`);
      await page.close();
    }

    // GA4 (12/12/2026, thêm Zalo, Messenger 17/12/2026): bấm link tel: → đúng một bam_goi; Zalo → một bam_zalo; m.me hay
    // nút nhắn tin trỏ tới Facebook (data-nhan-tin) → một bam_messenger; chỉ tới GA4. Link Facebook để theo dõi, link
    // trong trang → không (GA4 tự đếm link ra ngoài bằng đo lường nâng cao, khi gtag.js tải được). Link dựng thẳng vào
    // trang như phần Contact của nhóm 12. Bấm chuột giữa (auxclick) như bấm thường.
    for (const duong of ['/den-beeftown', '/en/visit', '/ko/visit']) {
      const page = await ctx.newPage();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      // [href, có data-nhan-tin, sự kiện mong đợi]
      const LINK_GA4 = [['tel:+84283822123', false, 'bam_goi'], ['https://zalo.me/1234567890', false, 'bam_zalo'],
        ['https://m.me/beeftownvn', false, 'bam_messenger'], ['https://www.facebook.com/beeftownvn', true, 'bam_messenger'],
        ['https://www.facebook.com/beeftownvn', false, null], ['mailto:a@b.example', true, null], ['/thuc-don', false, null],
        ['https://maps.app.goo.gl/VLgAW3VuVDaRmyV19', false, 'bam_chi_duong'], ['/dat-ban', false, 'bam_dat_ban'], ['/en/book#hb-gio', false, 'bam_dat_ban']];
      await page.evaluate(ds => {
        const hop = document.createElement('div');
        hop.id = 'thu-ga4';
        for (const [href, nhanTin] of ds) {
          const a = document.createElement('a');
          a.href = href;
          if (nhanTin) a.setAttribute('data-nhan-tin', '');
          a.innerHTML = '<span>bấm</span>';
          a.addEventListener('click', e => e.preventDefault());
          a.addEventListener('auxclick', e => e.preventDefault());
          hop.append(a);
        }
        document.querySelector('main').prepend(hop);
      }, LINK_GA4);
      const sai = [];
      for (const [i, [href, nhanTin, suKien]] of LINK_GA4.entries()) {
        for (const nut of ['click', 'auxclick']) {
          const truoc = (await page.evaluate(docDataLayer)).filter(l => l[0] === 'event').length;
          await page.evaluate(([j, n]) => {
            const s = document.querySelectorAll('#thu-ga4 a span')[j];
            if (n === 'click') s.click();
            else s.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }));
          }, [i, nut]);
          const moi = (await page.evaluate(docDataLayer)).filter(l => l[0] === 'event').slice(truoc);
          const dung = suKien ? JSON.stringify(moi) === JSON.stringify([['event', suKien, { send_to: MA_GA4 }]]) : moi.length === 0;
          if (!dung) sai.push(`${nut} ${href}${nhanTin ? ' (nhắn tin)' : ''}: ${JSON.stringify(moi)}`);
        }
      }
      ok(`${duong}: bấm tel: → bam_goi, Zalo → bam_zalo, m.me và nút nhắn tin Facebook → bam_messenger, Google Maps → bam_chi_duong, link trang Đặt bàn → bam_dat_ban, một lần, chỉ tới ${MA_GA4}; Facebook để theo dõi, email, link trong trang khác → không`,
         sai.length === 0, sai.join(' | '));
      await page.close();
    }

    // Máy nội bộ (16/12/2026, lib/luot-noi-bo.ts): trình duyệt đã mở một trang /noi-bo thì ở trang công khai không chèn,
    // không xin gtag.js; dataLayer và gtag() vẫn dựng, không lỗi JavaScript. Khóa do chính trang /noi-bo/dang-nhap đã
    // build ghi, không gắn tay. Chạy cả với --url.
    {
      const ctxNoiBo = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctxNoiBo.newPage();
      const loiJs = [];
      page.on('pageerror', e => loiJs.push(e.message));
      let goiGoogle = [];
      page.on('request', r => { if (MAU_GOOGLE.test(r.url())) goiGoogle.push(r.url()); });
      await page.goto(goc + '/noi-bo/dang-nhap', { waitUntil: 'load', timeout: 30000 });
      const khoa = await page.evaluate(() => localStorage.getItem('bt-luot-noi-bo'));
      ok('/noi-bo/dang-nhap: trang nội bộ ghi khóa bt-luot-noi-bo = "1" vào localStorage', khoa === '1', String(khoa));
      for (const duong of ['/', '/en/menu', '/ko/book']) {
        goiGoogle = [];
        await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(3500); // quá hạn 2,5 giây của requestIdleCallback: máy khách đã chèn gtag.js từ lâu
        const lenh = await page.evaluate(docDataLayer);
        const soScript = await page.evaluate(u => [...document.scripts].filter(s => s.src === u).length, urlGtag());
        const coGtag = await page.evaluate(() => typeof window.gtag === 'function');
        const tot = ok(`${duong} ở máy đã mở /noi-bo: không chèn, không xin gtag.js, không lượt nào gọi Google; dataLayer vẫn js + config + config, gtag() có, không lỗi JavaScript`,
          soScript === 0 && goiGoogle.length === 0 && coGtag && !loiJs.length
            && JSON.stringify(lenh) === JSON.stringify([['js', 'ngay'], ['config', MA_THE_GOOGLE], ['config', MA_GA4]]),
          `${soScript} script · ${goiGoogle.join(' | ')} · ${JSON.stringify(lenh)} · ${loiJs.slice(0, 2).join(' | ')}`);
        if (!tot) await chupLoi(page, `the-google-noi-bo${duong}`);
      }
      await ctxNoiBo.close();
    }
    // Máy thử: cùng máy chủ, gọi bằng tên localhost (astro dev) thay vì 127.0.0.1 → không xin gtag.js dù chưa có khóa.
    if (!URL_NGOAI) {
      const ctxThu = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctxThu.newPage();
      const goiGoogle = [];
      page.on('request', r => { if (MAU_GOOGLE.test(r.url())) goiGoogle.push(r.url()); });
      const gocThu = goc.replace('//127.0.0.1:', '//localhost:');
      await page.goto(gocThu + '/', { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(3500);
      const kq = await page.evaluate(u => ({ soScript: [...document.scripts].filter(s => s.src === u).length,
        khoa: localStorage.getItem('bt-luot-noi-bo'), may: location.hostname }), urlGtag());
      ok(`${gocThu}/ (máy thử, chưa có khóa): không chèn, không xin gtag.js`,
         gocThu !== goc && kq.may === 'localhost' && kq.khoa === null && kq.soScript === 0 && goiGoogle.length === 0, JSON.stringify(kq));
      await ctxThu.close();
    }

    // Tắt JavaScript: thẻ Google không có <noscript> nào — không lượt nào ra Google.
    {
      const ctxTat = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
      for (const duong of ['/', '/en/menu', '/ko/book']) {
        const page = await ctxTat.newPage();
        const goiGoogle = [];
        page.on('request', r => { if (MAU_GOOGLE.test(r.url())) goiGoogle.push(r.url()); });
        await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
        ok(`${duong} (tắt JavaScript): không lượt nào gọi Google`, goiGoogle.length === 0, goiGoogle.join(' | '));
        await page.close();
      }
      await ctxTat.close();
    }

    // Trang 404 (khongLapChiMuc): không mã gốc, không dataLayer, không gtag, không xin gtag.js.
    for (const [duong] of TRANG_KHONG_CO) {
      const page = await ctx.newPage();
      const loiJs = [];
      const goiGoogle = [];
      page.on('pageerror', e => loiJs.push(e.message));
      page.on('request', r => { if (MAU_GOOGLE.test(r.url())) goiGoogle.push(r.url()); });
      const html = await (await fetch(goc + duong)).text();
      await page.goto(goc + duong, { waitUntil: 'load', timeout: 30000 });
      await cho(500);
      const kq = await page.evaluate(() => ({ dataLayer: typeof window.dataLayer, gtag: typeof window.gtag }));
      ok(`${duong} (404): không mã thẻ Google, không dataLayer, không gtag, không xin gtag.js`,
         !html.includes(MA_THE_GOOGLE) && !/googletagmanager|dataLayer|gtag\(/.test(html) && kq.dataLayer === 'undefined'
           && kq.gtag === 'undefined' && !goiGoogle.length && !loiJs.length,
         `${JSON.stringify(kq)} ${goiGoogle.join(' | ')} ${loiJs.join(' | ')}`);
      await page.close();
    }

    ok('Không lượt nào tới được Google trong cả nhóm (CI không gửi lượt nào lên tài khoản Google Ads thật)', toiGoogle.length === 0,
       toiGoogle.slice(0, 3).join(' | '));
    await ctx.close();
  });

  // =========================================================================
  // Nút ngôn ngữ trên thanh đầu trang (Khánh quyết 23/11/2026 — thay ba chữ in liền nhau; từ 07/12/2026 có ở mọi bề
  // rộng, menu "Danh mục" điện thoại bỏ): một nút quả địa cầu ghi mã thứ tiếng đang xem, bấm thì thả xuống ba thứ tiếng.
  // Là <details> nên tắt JavaScript vẫn mở / đóng được. Mã, tên thứ tiếng và đường dẫn tương ứng chép tay — không đọc
  // lib/chu.ts (cùng lý do với NHAN_DHD).
  const MA_NN = { vi: 'VI', en: 'EN', ko: 'KO' };
  const TEN_NN = ['Tiếng Việt', 'English', '한국어'];
  const BAN_CUA = { '/': ['/', '/en', '/ko'], '/en/menu': ['/thuc-don', '/en/menu', '/ko/menu'], '/ko/book': ['/dat-ban', '/en/book', '/ko/book'] };
  await nhom('13 · NÚT NGÔN NGỮ Ở 390, 768 VÀ 1440 PX: MỘT NÚT QUẢ ĐỊA CẦU THẢ XUỐNG BA THỨ TIẾNG; TẮT JAVASCRIPT VẪN MỞ / ĐÓNG; Esc, BẤM RA NGOÀI, TAB', async () => {
    for (const rong of [390, 768, 1440]) {
      for (const coJs of [false, true]) {
        const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: 900 }, javaScriptEnabled: coJs });
        const page = await ctx.newPage();
        for (const [duong, banKhac] of Object.entries(BAN_CUA)) {
          await page.goto(goc + duong);
          const nn = ngonNguCua(duong);
          const nhan = `${duong} · ${rong}px · ${coJs ? 'có' : 'TẮT'} JavaScript`;
          const hop = page.locator('header details.dt-ngon-ngu');
          const nut = hop.locator('summary');
          const bang = hop.locator('.dt-nn-bang');
          const mo = () => hop.evaluate(d => d.open).catch(() => null);
          const tot = [];
          if (!ok(`${nhan}: thanh có đúng một nút ngôn ngữ, lúc đầu đóng, ghi «${MA_NN[nn]}» cạnh quả địa cầu, danh sách chưa hiện`,
                  await hop.count() === 1 && await nut.isVisible() && await mo() === false && !(await bang.isVisible())
                    && motDong(await nut.locator('.dt-ma-nn').innerText()) === MA_NN[nn] && await nut.locator('svg').count() === 1,
                  await nut.innerText().catch(() => ''))) {
            await chupLoi(page, `nut-ngon-ngu${duong.replace(/\//g, '-')}-${rong}-${coJs ? 'js' : 'khong-js'}`);
            continue;
          }
          await nut.click();
          const muc = await bang.locator('.doi-ngon-ngu').evaluateAll(es => es.map(e => ({
            chu: e.textContent.trim(), the: e.tagName, href: e.getAttribute('href'), dangXem: e.getAttribute('aria-current') === 'true',
            hien: e.checkVisibility(),
          })));
          tot.push(ok(`${nhan}: bấm nút → mở, thấy ${TEN_NN.join(' · ')} đúng thứ tự`,
            await mo() === true && muc.length === 3 && muc.every(m => m.hien) && muc.map(m => m.chu).join('|') === TEN_NN.join('|'), JSON.stringify(muc)));
          const viTri = ['vi', 'en', 'ko'].indexOf(nn);
          tot.push(ok(`${nhan}: thứ tiếng đang xem không phải link (aria-current), hai thứ tiếng kia là link tới đúng trang tương ứng`,
            muc.every((m, i) => (i === viTri ? m.dangXem && m.the !== 'A' : !m.dangXem && m.the === 'A' && m.href === banKhac[i])), JSON.stringify(muc)));
          const khung = await page.evaluate(() => {
            const b = document.querySelector('header .dt-nn-bang').getBoundingClientRect();
            return { trai: b.left, phai: b.right, tren: b.top, day: document.querySelector('header.dau-trang').getBoundingClientRect().bottom,
              rong: document.documentElement.clientWidth, tran: document.documentElement.scrollWidth - innerWidth };
          });
          tot.push(ok(`${nhan}: danh sách nằm trọn trong màn hình, treo ngay dưới thanh đầu trang, không làm trang tràn ngang`,
            khung.trai >= 0 && khung.phai <= khung.rong + 0.5 && Math.abs(khung.tren - khung.day) <= 1.5 && khung.tran <= 1, JSON.stringify(khung)));
          const gd = await page.evaluate(doGiaoDien);
          for (const khoa of ['vungCham', 'dauTrang', 'ngonNgu', 'nenTrongBang', 'bieuTuong']) {
            tot.push(ok(`${nhan}: danh sách đang mở — ${PHEP_DO[khoa]}`, gd[khoa]?.length === 0, (gd[khoa] ?? ['không đo được']).slice(0, 4).join(' | ')));
          }
          if (coJs) {
            await page.keyboard.press('Escape');
            tot.push(ok(`${nhan}: Esc → đóng, tiêu điểm về nút ngôn ngữ`, await mo() === false && await nut.evaluate(s => document.activeElement === s)));
            await nut.click();
            // Góc dưới bên trái màn hình: chắc chắn ngoài danh sách (ở 768px danh sách che giữa câu tiêu đề).
            // Dưới 1080px góc đó là ô "Trang chủ" của thanh điều hướng đáy: bấm ngay trên thanh, không bấm vào thanh.
            const dayThanh = await page.evaluate(() => {
              const n = document.querySelector('nav.dieu-huong-day');
              return n?.checkVisibility() ? n.getBoundingClientRect().top : null;
            });
            await page.mouse.click(8, (dayThanh ?? page.viewportSize().height) - 8);
            tot.push(ok(`${nhan}: mở rồi bấm ra ngoài (góc dưới trang) → đóng`, await mo() === false));
            // Bàn phím: Enter mở, Tab đi qua hai link, Tab ra khỏi link cuối thì đóng (bảng không che phần tử vừa nhận tiêu điểm).
            await nut.focus();
            await page.keyboard.press('Enter');
            const diQua = [];
            for (let i = 0; i < 2; i++) {
              await page.keyboard.press('Tab');
              diQua.push(await page.evaluate(() => {
                const a = document.activeElement, cs = getComputedStyle(a);
                return { trong: !!a.closest('.dt-nn-bang'), vong: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 };
              }));
            }
            tot.push(ok(`${nhan}: Enter mở, Tab qua hai link — tiêu điểm trong danh sách, có vòng focus, danh sách còn mở`,
              diQua.every(t => t.trong && t.vong) && await mo() === true, JSON.stringify(diQua)));
            await page.keyboard.press('Tab');
            tot.push(ok(`${nhan}: Tab ra khỏi link cuối → danh sách đóng`, await mo() === false));
          } else {
            await nut.click();
            tot.push(ok(`${nhan}: bấm nút lần nữa → đóng`, await mo() === false && !(await bang.isVisible())));
          }
          // Bấm một thứ tiếng khác → tới đúng trang tương ứng, nút ở trang đó ghi mã mới.
          const khac = (viTri + 1) % 3;
          await nut.click();
          await Promise.all([page.waitForURL(u => new URL(u).pathname === banKhac[khac], { timeout: 15_000 }).catch(() => {}),
            bang.locator('a.doi-ngon-ngu', { hasText: TEN_NN[khac] }).click()]);
          tot.push(ok(`${nhan}: bấm «${TEN_NN[khac]}» → tới ${banKhac[khac]}, nút ghi «${Object.values(MA_NN)[khac]}», danh sách đóng`,
            new URL(page.url()).pathname === banKhac[khac] && motDong(await page.locator('header .dt-ma-nn').innerText()) === Object.values(MA_NN)[khac]
              && await mo() === false, page.url()));
          if (tot.includes(false)) await chupLoi(page, `nut-ngon-ngu${duong.replace(/\//g, '-')}-${rong}-${coJs ? 'js' : 'khong-js'}`);
        }
        await ctx.close();
      }
    }
  });

  // =========================================================================
  // Trang Các phần thịt bò gọn một nửa (07/12/2026, bản mẫu A4): chi tiết gập trong <details>, hàng chip dính, hình con bò
  // bỏ. Chữ chép tay (không đọc từ phan-bo.ts): sửa nhầm một nhãn ở đó thì nhóm này đỏ. Danh sách câu gốc:
  // kiem-tra/chu-phan-thit-bo.json (chụp trên khung trang trước khi trang gọn lại).
  await nhom('14 · TRANG CÁC PHẦN THỊT BÒ: KHÔNG MẤT CÂU NÀO, CHIP DÍNH ĐÚNG PHẦN, THẺ HIỆN ĐIỀU CHÍNH VÀ GẬP PHẦN CÒN LẠI, NÚT GẬP BẰNG BÀN PHÍM VÀ KHI TẮT JAVASCRIPT, CAO Ở 390 PX', async () => {
    const CHU_GOC = JSON.parse(readFileSync(join(WEB, 'kiem-tra', 'chu-phan-thit-bo.json'), 'utf8'));
    const TRANG_PB = { vi: '/phan-thit-bo', en: '/en/beef-cuts', ko: '/ko/beef-cuts' };
    const TEN_HANG = { vi: 'Các phần thịt bò', en: 'Beef cuts', ko: '소고기 부위' };
    const XEM_THEM = { vi: 'Xem thêm', en: 'Show more', ko: '더 보기' };
    const THU_GON = { vi: 'Thu gọn', en: 'Show less', ko: '접기' };
    // Mục LA Galbi bỏ ngày 21/12/2026 (Khánh: "La GalBi không bán"): sáu phần, không còn chip LA Galbi.
    const ID_PHAN = ['dau-than-ngoai', 'de-suon', 'diem-than', 'nac-vai', 'loi-vai', 'loi-vai-nguyen-gan'];
    const CHIP = {
      vi: ['Đầu thăn ngoại', 'Dẻ sườn bò', 'Diềm thăn bò', 'Nạc vai bò', 'Lõi vai bò', 'Lõi vai bò nguyên gân'],
      en: ['Ribeye', 'Rib finger', 'Outside skirt', 'Chuck eye roll', 'Flat iron', 'Oyster blade'],
      ko: ['꽃등심', '갈비살', '안창살', '윗등심', '플랫아이언', '부채살'],
    };
    // Dòng hiện sẵn / dòng gập của thẻ (nhãn <dt>); dòng riêng (them) chỉ ở phần có nó.
    const NHAN_HIEN = { vi: ['Cảm giác khi ăn', 'Hợp với ai'], en: ['Flavour and texture', 'Who it suits'], ko: ['먹었을 때 느낌', '추천 대상'] };
    const NHAN_GAP = { vi: ['Nằm ở đâu', 'Ăn ra sao', 'Cách nướng'], en: ['Where it comes from', 'Flavour and texture', 'How to grill'], ko: ['위치', '맛과 식감', '굽는 법'] };
    // Chiều cao tối đa ở 390 px khi mọi thứ gập (không database, như CI). Trang trước khi gọn: vi 16.845, en 17.438,
    // ko 16.033 px trên khung trang 07/12/2026 (17.375 px trên trang thật hôm đó). 08/12/2026 đầu trang trên điện thoại
    // gọn lại 32 px: đo vi 8.588, en 8.664, ko 8.233 px, trần hạ đúng 32 px.
    const CAO_TOI_DA = { vi: 8668, en: 8768, ko: 8668 };
    const SO_CAU_HOI = 10; // 8 câu tới 21/12/2026, bỏ câu "LA Galbi là gì"; 22/12/2026 thêm ba câu khách tìm trên Google
    const chuan = s => s.replace(/\s+/g, ' ').trim();
    const motTrang = page => page.evaluate(() => {
      const nav = document.querySelector('nav.pb-chip');
      return {
        tenHang: nav?.getAttribute('aria-label') ?? null,
        chip: [...(nav?.querySelectorAll('a') ?? [])].map(a => ({ chu: a.textContent.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href'), cao: a.getBoundingClientRect().height })),
        phan: [...document.querySelectorAll('main section.pb-phan')].map(s => s.id),
        cao: document.documentElement.scrollHeight,
        tran: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        chuMain: document.querySelector('main').textContent,
        h1: document.querySelectorAll('h1').length,
        capTieuDe: [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map(h => Number(h.tagName[1])),
        cauHoi: [...document.querySelectorAll('.cau-hoi details')].map(d => d.open),
        svgConBo: document.querySelectorAll('#pb-con, [id^="pb-vung-"], .pb-con-bo, main figure svg use').length,
        docThem: [...document.querySelectorAll('main nav.pb-bai')].map(n => ({
          ten: n.querySelector('h3')?.textContent.trim() ?? null,
          href: [...n.querySelectorAll('a')].map(a => a.getAttribute('href')),
          cao: Math.min(...[...n.querySelectorAll('a')].map(a => a.getBoundingClientRect().height)),
          trongHoiDap: !!n.closest('section')?.querySelector('.cau-hoi'),
        })),
      };
    });
    /** Thẻ của mỗi phần: thứ hiện sẵn, thứ trong <details>, trạng thái nút gập. */
    const theThe = page => page.evaluate(() => [...document.querySelectorAll('main section.pb-phan')].map(s => {
      const chi = s.querySelector('details.pb-chi-tiet');
      const hien = e => !!e && e.checkVisibility() && e.getBoundingClientRect().height > 0;
      const dlHien = [...s.querySelectorAll('dl')].find(d => !d.closest('details'));
      return {
        id: s.id,
        anh: hien(s.querySelector('.pb-anh figure, .pb-anh .khung-anh')),
        h2: hien(s.querySelector('h2')) && s.querySelector('h2').id === `pb-h-${s.id.slice(3)}`,
        tenKhac: hien(s.querySelector('.pb-ten-khac')),
        nhanHien: [...(dlHien?.querySelectorAll('dt') ?? [])].map(d => d.textContent.trim()),
        dongHien: [...(dlHien?.querySelectorAll(':scope > div') ?? [])].every(hien),
        coChiTiet: !!chi, dong: chi ? !chi.open : false,
        nhanGap: [...(chi?.querySelectorAll('dt') ?? [])].map(d => d.textContent.trim()),
        gapAn: [...(chi?.querySelectorAll('dl > div') ?? [])].every(d => !hien(d)),
        tom: chi ? { chu: chi.querySelector('summary').innerText.trim(), cao: chi.querySelector('summary').getBoundingClientRect().height } : null,
        // Mô tả của nút gập (aria-describedby) = tên phần thịt (h2 của thẻ): trình đọc màn hình nghe «Xem thêm» kèm tên.
        moTa: chi ? (document.getElementById(chi.querySelector('summary').getAttribute('aria-describedby') ?? '')?.textContent.trim() ?? '') : '',
        tenH2: s.querySelector('h2')?.textContent.trim() ?? '',
      };
    }));

    for (const nn of ['vi', 'en', 'ko']) {
      const duong = TRANG_PB[nn];
      // 14a. 390 × 844, có JavaScript: chữ, chip, thẻ, chiều cao, gập / mở bằng bàn phím.
      const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      await page.goto(goc + duong);
      const nhan = `${duong} · 390 × 844`;
      const t = await motTrang(page);
      const chuMain = chuan(t.chuMain);
      const mat = CHU_GOC[nn].filter(k => !chuMain.includes(k));
      const tot = [
        ok(`${nhan}: không mất câu nào — đủ ${CHU_GOC[nn].length} khối chữ của trang trước khi gọn (kiem-tra/chu-phan-thit-bo.json), gập hay không`,
           mat.length === 0, mat.slice(0, 3).join(' | ')),
        ok(`${nhan}: hình con bò đã bỏ — không <defs>, không hình trong thẻ, không chú thích và dòng nguồn của hình`,
           t.svgConBo === 0 && CHU_GOC.boDi[nn].every(k => !chuMain.includes(k)), `${t.svgConBo} phần tử`),
        ok(`${nhan}: khối nguồn ảnh cuối trang đã bỏ (12/12/2026) — không tiêu đề, không dòng tác giả, không dòng CC BY của ảnh diềm thăn cũ`,
           CHU_GOC.boDiNguonAnh[nn].length === 3 && CHU_GOC.boDiNguonAnh[nn].every(k => !chuMain.includes(k)),
           CHU_GOC.boDiNguonAnh[nn].filter(k => chuMain.includes(k)).join(' | ')),
        ok(`${nhan}: mục LA Galbi đã bỏ (21/12/2026) — không thẻ, không dòng so sánh, không câu hỏi đáp, không câu giới thiệu hai món Mua thịt về`,
           CHU_GOC.boDiLaGalbi[nn].length === 12 && CHU_GOC.boDiLaGalbi[nn].every(k => !chuMain.includes(k)) && !t.phan.includes('pb-la-galbi'),
           CHU_GOC.boDiLaGalbi[nn].filter(k => chuMain.includes(k)).join(' | ')),
        ok(`${nhan}: cao ${t.cao} px khi mọi thứ gập — tối đa ${CAO_TOI_DA[nn].toLocaleString('vi-VN')} px; không tràn ngang`,
           t.cao <= CAO_TOI_DA[nn] && t.tran <= 0, `${t.cao} px, tràn ${t.tran} px`),
        ...(() => {
          const mong = nn === 'vi' ? BAI_DOC_THEM_PHAN_BO.filter(d => trang.includes(d)) : [];
          const nd = t.docThem[0];
          return [ok(mong.length
            ? `${nhan}: cuối khối hỏi đáp đúng một dòng «Đọc thêm» với link ${mong.join(', ')} (bài kiến thức đã đăng), link cao ≥ 48 px`
            : `${nhan}: không có dòng «Đọc thêm» sang bài kiến thức (${nn === 'vi' ? 'chưa bài nào trong danh sách tới ngày đăng' : 'mục kiến thức chỉ có tiếng Việt'})`,
          mong.length
            ? t.docThem.length === 1 && nd.ten === 'Đọc thêm' && JSON.stringify(nd.href) === JSON.stringify(mong) && nd.cao >= 48 && nd.trongHoiDap
            : t.docThem.length === 0,
          JSON.stringify(t.docThem))];
        })(),
        ok(`${nhan}: một h1, không nhảy bậc tiêu đề; hỏi đáp vẫn ${SO_CAU_HOI} câu, đều gập`,
           t.h1 === 1 && t.capTieuDe.every((c, i) => i === 0 || c <= t.capTieuDe[i - 1] + 1)
             && t.cauHoi.length === SO_CAU_HOI && t.cauHoi.every(o => !o), `${t.h1} h1 · ${t.capTieuDe.join(',')} · ${t.cauHoi.length} câu`),
        ok(`${nhan}: hàng chip «${TEN_HANG[nn]}» — mỗi phần một chip, đúng thứ tự trang, nhãn ${CHIP[nn].join(' · ')}, link #pb-<id>, cao ≥ 48 px`,
           t.tenHang === TEN_HANG[nn] && JSON.stringify(t.phan) === JSON.stringify(ID_PHAN.map(id => `pb-${id}`))
             && JSON.stringify(t.chip.map(c => c.chu)) === JSON.stringify(CHIP[nn]) && JSON.stringify(t.chip.map(c => c.href)) === JSON.stringify(ID_PHAN.map(id => `#pb-${id}`))
             && t.chip.every(c => c.cao >= 48), JSON.stringify({ ten: t.tenHang, chip: t.chip, phan: t.phan })),
      ];
      const the = await theThe(page);
      tot.push(ok(`${nhan}: mỗi thẻ hiện sẵn ảnh, tên (h2), tên gọi khác, «${NHAN_HIEN[nn].join('» và «')}»; «${NHAN_GAP[nn].join('», «')}» và dòng riêng gập trong <details> đang đóng, nút ghi «${XEM_THEM[nn]}» (mô tả = tên phần thịt), cao ≥ 48 px`,
        the.length === ID_PHAN.length && the.every(x => x.anh && x.h2 && x.tenKhac && x.dongHien && JSON.stringify(x.nhanHien) === JSON.stringify(NHAN_HIEN[nn])
          && x.coChiTiet && x.dong && x.gapAn && JSON.stringify(x.nhanGap.slice(0, 3)) === JSON.stringify(NHAN_GAP[nn]) && x.nhanGap.length <= 4
          && x.tom.chu === XEM_THEM[nn] && x.tom.cao >= 48 && x.moTa !== '' && x.moTa === x.tenH2),
        JSON.stringify(the.filter(x => !(x.anh && x.h2 && x.tenKhac && x.dongHien && x.dong && x.gapAn && x.tom?.chu === XEM_THEM[nn] && x.tom?.cao >= 48)).slice(0, 2))));
      // Khối "Chọn phần thịt theo khẩu vị": tiêu đề hiện, đoạn dẫn + bảng + ghi chú + "Hai thứ nên nhìn trên khay" gập chung.
      const chon = await page.evaluate(() => {
        const s = document.querySelector('.pb-chon'), d = s?.querySelector('details');
        return { h2: !!s?.querySelector('h2')?.checkVisibility(), dong: !!d && !d.open, trong: !!d?.querySelector('table.pb-bang') && !!d?.querySelector('.pb-doc h3') && !!d?.querySelector('p.dan'),
          bangAn: !s?.querySelector('table.pb-bang')?.checkVisibility() };
      });
      tot.push(ok(`${nhan}: "Chọn phần thịt theo khẩu vị" — tiêu đề hiện; đoạn dẫn, bảng so sánh, ghi chú, "Hai thứ nên nhìn trên khay" gập chung trong một <details> đang đóng`,
        chon.h2 && chon.dong && chon.trong && chon.bangAn, JSON.stringify(chon)));
      // Bàn phím: tiêu điểm lên nút gập của thẻ thứ hai, Enter → mở, nút ghi «Thu gọn», các dòng gập hiện; phím cách → đóng.
      const tom = page.locator('#pb-de-suon details.pb-chi-tiet > summary');
      await tom.focus();
      const vong = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; });
      await page.keyboard.press('Enter');
      const moRa = await page.evaluate(() => {
        const d = document.querySelector('#pb-de-suon details.pb-chi-tiet');
        return { mo: d.open, chu: d.querySelector('summary').innerText.trim(), hien: [...d.querySelectorAll('dl > div')].every(x => x.checkVisibility()) };
      });
      await page.keyboard.press('Space');
      const dongLai = await page.locator('#pb-de-suon details.pb-chi-tiet').evaluate(d => !d.open && d.querySelector('summary').innerText.trim());
      tot.push(ok(`${nhan}: nút gập bằng bàn phím — vòng focus nhìn thấy; Enter mở, nút ghi «${THU_GON[nn]}», các dòng gập hiện; phím cách đóng, nút ghi lại «${XEM_THEM[nn]}»`,
        vong && moRa.mo && moRa.chu === THU_GON[nn] && moRa.hien && dongLai === XEM_THEM[nn], JSON.stringify({ vong, moRa, dongLai })));
      // Mở hết mọi <details> (cả bảng so sánh) ở 390 và 320 px: không tràn ngang.
      await page.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; }));
      const tran390 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await page.setViewportSize({ width: 320, height: 640 });
      const tran320 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      tot.push(ok(`${duong}: mở hết mọi phần gập (cả bảng so sánh) — không tràn ngang ở 390 và 320 px`, tran390 <= 0 && tran320 <= 0, `${tran390} / ${tran320} px`));
      if (tot.includes(false)) await chupLoi(page, `phan-thit-bo-${nn}-390`);
      await ctx.close();
    }

    // 14b. Chip dính và nhảy đúng chỗ: 390 × 844 (dưới đầu trang 64 px), 844 × 390 (màn thấp: mép trên), 1440 × 900 (dưới
    // đầu trang 80 px). Bấm từng chip: tên phần thịt (h2) nằm dưới hàng chip và trên thanh điều hướng đáy; script đánh
    // dấu đúng chip đó bằng aria-current="true".
    for (const [rong, cao, dinh] of [[390, 844, 64], [844, 390, 0], [1440, 900, 80]]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
      const page = await ctx.newPage();
      await page.goto(goc + '/phan-thit-bo');
      const nhan = `/phan-thit-bo · ${rong} × ${cao}`;
      const tot = [];
      for (const [i, id] of ID_PHAN.entries()) {
        await page.locator(`nav.pb-chip a[href="#pb-${id}"]`).click();
        await cho(150);
        const d = await page.evaluate(id => {
          const hang = document.querySelector('nav.pb-chip').getBoundingClientRect();
          const h = document.getElementById(`pb-h-${id}`).getBoundingClientRect();
          const dhd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cao-dhd')) || 0;
          return { hash: location.hash, dinhHang: Math.round(hang.top), dayHang: hang.bottom, tren: h.top, duoi: h.bottom, day: innerHeight - dhd,
            dang: [...document.querySelectorAll('nav.pb-chip a[aria-current]')].map(a => [a.getAttribute('href'), a.getAttribute('aria-current')]) };
        }, id);
        tot.push(ok(`${nhan}: bấm chip ${i + 1} (#pb-${id}) → hàng chip dính ở ${dinh} px; tên phần thịt nằm dưới hàng chip, trên thanh đáy; đúng chip đó mang aria-current="true"`,
          d.hash === `#pb-${id}` && d.dinhHang === dinh && d.tren >= d.dayHang && d.duoi <= d.day
            && d.dang.length === 1 && d.dang[0][0] === `#pb-${id}` && d.dang[0][1] === 'true', JSON.stringify(d)));
      }
      if (tot.includes(false)) await chupLoi(page, `phan-thit-bo-chip-${rong}x${cao}`);
      await ctx.close();
    }

    // 14c. Tắt JavaScript: chip vẫn nhảy đúng phần, nút gập vẫn mở / đóng (<details> của trình duyệt), chữ nút đổi bằng CSS.
    {
      const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(goc + '/phan-thit-bo');
      await page.locator('nav.pb-chip a[href="#pb-nac-vai"]').click();
      const nhay = await page.evaluate(() => {
        const h = document.getElementById('pb-h-nac-vai').getBoundingClientRect();
        return { hash: location.hash, tren: h.top, dayHang: document.querySelector('nav.pb-chip').getBoundingClientRect().bottom, duoi: h.bottom, cuaSo: innerHeight - 64 };
      });
      const tom = page.locator('#pb-nac-vai details.pb-chi-tiet > summary');
      await tom.click();
      const mo = await page.locator('#pb-nac-vai details.pb-chi-tiet').evaluate(d => ({ mo: d.open, chu: d.querySelector('summary').innerText.trim(), hien: d.querySelector('dl > div').checkVisibility() }));
      await tom.click();
      const dong = await page.locator('#pb-nac-vai details.pb-chi-tiet').evaluate(d => !d.open);
      const tot = [
        ok('/phan-thit-bo · tắt JavaScript: bấm chip Nạc vai bò → tới #pb-nac-vai, tên phần thịt dưới hàng chip, trên thanh đáy',
           nhay.hash === '#pb-nac-vai' && nhay.tren >= nhay.dayHang && nhay.duoi <= nhay.cuaSo, JSON.stringify(nhay)),
        ok('/phan-thit-bo · tắt JavaScript: bấm «Xem thêm» → mở, nút ghi «Thu gọn», dòng gập hiện; bấm lại → đóng',
           mo.mo && mo.chu === 'Thu gọn' && mo.hien && dong, JSON.stringify({ mo, dong })),
      ];
      if (tot.includes(false)) await chupLoi(page, 'phan-thit-bo-khong-js');
      await ctx.close();
    }
  });
} catch (e) {
  ok('Chạy được đến cuối', false, e.stack || e.message);
} finally {
  await trinhDuyet?.close().catch(() => {});
  tatMayChu(mayChu?.p);
}
// --chi xin một số mà không nhóm nào mang số đó được chạy (gõ nhầm, nhóm bị --url bỏ qua): đỏ, không bao giờ đạt suông.
CHON_NHOM.baoNhomThieu(ok, 'nhóm bị --url bỏ qua');

console.log('\n' + '='.repeat(60));
if (hong === 0) {
  console.log(`\x1b[32m\x1b[1mTẤT CẢ ${dat} KIỂM TRA TRÌNH DUYỆT ĐỀU ĐẠT${CHON_NHOM.ghiChu}\x1b[0m`);
} else {
  console.log(`\x1b[31m\x1b[1m${hong} HỎNG / ${dat + hong} KIỂM TRA${CHON_NHOM.ghiChu}\x1b[0m`);
  for (const l of loi) console.log(`  \x1b[31m· ${l}\x1b[0m`);
  if (existsSync(ANH_LOI)) console.log(`Ảnh chụp lúc hỏng: ${ANH_LOI}`);
}
process.exit(hong === 0 ? 0 : 1);
