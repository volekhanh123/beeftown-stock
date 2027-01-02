/**
 * KIỂM THỬ TRANG CÔNG KHAI KHI ĐÃ NỐI DATABASE — trạng thái "đầy đủ"
 * ==================================================================
 *
 *     npm run thu-day-du                 ← bật Supabase giả + astro dev, chạy thử
 *     npm run thu-day-du -- --chup       ← chụp thêm toàn trang mọi route × 5 cỡ × (rong, day-du)
 *                                          vào kiem-tra/anh-chup/<kịch bản>/ (không commit)
 *     npm run thu-day-du -- --chi 2,3    ← chỉ chạy nhóm 2 và 3 (sửa nhanh một chỗ — nhóm 0 luôn chạy; gõ sai
 *                                          số nhóm thì đỏ: kiem-tra/chon-nhom.mjs)
 *     npm run thu-day-du -- --phan 2/3   ← phần 2 trong 3 phần (PHAN_CI bên dưới). CI chạy ba phần trên ba máy
 *                                          cùng lúc (kiem-thu.yml, job web-day-du): cộng lại đúng cả bộ.
 *
 * trinh-duyet.mjs chạy KHÔNG có database — trạng thái CI giữ đúng nhất. Nhưng phần
 * lớn chỗ hỏng thật nằm ở trạng thái còn lại: Facebook / Maps đã công bố, thực đơn
 * đã công bố, form hỏi bàn đang mở, database báo lỗi, mạng đứt giữa chừng. File này
 * dựng đủ các trạng thái đó bằng kiem-tra/gia-supabase.mjs (PostgREST giả, cổng
 * 54331) và astro dev (cổng 4353) với PUBLIC_SUPABASE_URL trỏ vào server giả.
 *
 * Bất biến:
 *   1. day-du: nút chính màn đầu là "Hỏi bàn" và dẫn tới /dat-ban đúng thứ tiếng; có
 *      link Facebook đã công bố, có nút Chỉ đường; thực đơn hiện món mẫu, nhãn Món
 *      sống kèm câu cảnh báo, nhãn Có cồn, giá đã duyệt CHỈ trong [data-tien] (không số tiền nào
 *      khác); /dat-ban có form và
 *      khung giờ, meta description / og:description là câu "gửi yêu cầu, nhà hàng gọi
 *      lại" (chu.ts moTaHoiBan) và đoạn mở đầu nói nhà hàng gọi lại.
 *   2. Bấm đúp "Gửi yêu cầu" → tao_dat_ban được gọi ĐÚNG MỘT lần; trang sau nói "đã
 *      nhận", không bao giờ "thành công".
 *   3. Database trả 500 hoặc mạng đứt giữa chừng → KHÔNG BAO GIỜ "đã nhận"; có khung
 *      lỗi; họ tên và số điện thoại khách đã gõ được điền lại. Database từ chối (hết
 *      bàn) → câu của database hiện ra, đúng thứ tiếng.
 *   4. rong (nối database, chưa công bố gì): không nút Facebook, không Chỉ đường; nút
 *      chính màn đầu là "Khám phá thực đơn". dat-ban-dong (form tắt): /dat-ban không có
 *      form; meta description / og:description là câu "chưa mở" (chu.ts moTaHoiBanChuaMo),
 *      cả mô tả lẫn đoạn mở đầu không hứa "gửi yêu cầu, nhà hàng gọi lại" (kiểm site thật
 *      07/10/2026). dat-ban-sap (database sập giữa lượt gửi, trang sau không dựng được form):
 *      khung "KHÔNG CHẮC đã ghi" hiện, và cả trang không nói "bạn chưa gửi được" hay "chưa mở hỏi
 *      bàn trực tuyến" — câu đó cãi khung lỗi, khách tin là chưa gửi và gửi lại thành hai bản.
 *   5. Mọi trang công khai × (rong, day-du, dat-ban-dong) ở 360 và 1440 px: HTTP 200,
 *      không tràn ngang, không lỗi JavaScript; thành phần và khung trang đúng quy tắc
 *      của đợt redesign (phép đo ở do-giao-dien.mjs — cùng bộ với trinh-duyet.mjs, nhưng
 *      ở đây trang có form, nút Chỉ đường, kênh liên hệ).
 *   7. dia-chi-cong-bo (khóa dia_chi_hien_thi đã công bố trong /noi-bo): bản công bố thay
 *      địa chỉ cố định trong mã ở MỌI chỗ in địa chỉ nhà hàng — khối địa chỉ, chân trang,
 *      câu hỏi thường gặp, bước 1 của trang Đến Beeftown, menu gọn, JSON-LD; màn đầu trang
 *      chủ in bản đó và bỏ vế phường; dòng pháp nhân không đổi. Về lại kịch bản chưa công
 *      bố địa chỉ thì trang in lại địa chỉ cố định.
 *      7c — trang Đến Beeftown (07/12/2026) ở day-du, gio-cong-bo, rong, dat-ban-dong × vi/en/ko: bước 1, 2 có ảnh chụp
 *      thật, bước 3 ảnh tủ thịt thật (12/12/2026), không ảnh minh họa; hỏi đáp gập sẵn đúng bộ câu của từng trạng thái, mở được cả khi tắt
 *      JavaScript; ba bước trên nền sáng; tiêu đề, mô tả, dữ liệu cấu trúc giữ nguyên.
 *   8. Form hỏi bàn (day-du) và form nộp hồ sơ (tuyen-dung-mo) ở 390 và 1440 px: ô một
 *      dòng (kể cả ô ngày) cao đúng 48px, ô nhiều dòng ≥ 48px, chữ 16px, nền trắng, viền
 *      #767676; nhãn 14–16px đặt trên ô, không placeholder; thẻ form nền xám nhạt #F4F4F4;
 *      ô giờ đang chọn nền đỏ chữ trắng; gửi thiếu thì có câu lỗi bằng chữ màu #8F0000 và
 *      tiêu điểm vào ô sai.
 *   9. Form nộp hồ sơ (tuyen-dung-mo / -dut / -loi): bấm đúp khi database chậm → nop_ho_so_ung_tuyen
 *      đúng một lần, nút khóa "Đang gửi…"; mạng đứt → khung "KHÔNG CHẮC", không form, không nút mời
 *      nộp; database từ chối → câu của database, quay về ?vi_tri=<mã>, chữ đã gõ được điền lại, ô đồng
 *      ý không tích sẵn; file CV quá 5MB → câu lỗi sát ô, không gửi.
 *  10. Màn đầu trang chủ ở ba trạng thái của khóa ngay_khai_truong — chưa có ngày (day-du), sắp
 *       mở (sap-mo: "Đón bạn từ …"), đã mở (da-mo: "Mở cửa từ …"), hai trạng thái sau kèm dòng
 *       trạng thái dài hai câu — × vi/en/ko × 390, 900, 1024, 1440 px: câu chỉ đường dính ngay
 *       dưới dòng địa chỉ, ngày nằm trên một dòng, không ô nào tràn khung, không cuộn ngang.
 *  11. Trang Thực đơn (bản mẫu A, 07/12/2026; day-du = 33 món của migration 0129, có giá) ở 320 → 1440 px
 *       (vi; en, ko ở 390 và 1440): các khối theo thứ tự nhóm món → Bộ sốt → Đồ uống → Bò tại quầy, hàng chip trỏ
 *       đúng các khối; mọi món của dữ liệu giả hiện đúng tên ở đúng khối; món có ảnh (ANH_CUA_MON) thì ảnh vuông, alt
 *       là tên món, không nhãn trên ảnh; đồ uống không ảnh; món sống có nhãn và câu cảnh báo; câu dưới tên nhóm đúng
 *       chữ; giá đúng trong [data-tien], bò tại quầy không giá, không số tiền nào khác; đúng một dòng "Ảnh món là ảnh
 *       minh họa." ở khối cuối có ảnh (không ảnh thì không dòng nào); một ảnh tải ngay; JSON-LD Menu đọc được; không
 *       cuộn ngang; đủ các phép đo của do-giao-dien.mjs. Tấm chi tiết (390, 1440; en, ko): mở bằng nút của ô, modal,
 *       một ảnh 4:3 chỉ tải lúc mở, focus ở trong tấm, trang sau không cuộn, đóng bằng Escape / bấm nền / Đóng / nút
 *       quay lại, focus về nút đã mở. Tắt JavaScript: mô tả và cảnh báo hiện trong ô, không nút chết. rong: không món,
 *       không dòng chung, không Menu. khong-con-tat (công tắc đồ uống có cồn tắt): ba ly signature, nhãn Có cồn, dòng
 *       luật rượu đều không hiện. thuc-don-thu-suc: món không ảnh, tên và mô tả rất dài, giá bảy chữ số, nhóm lạ chưa
 *       có câu — không tràn, vẫn đạt mọi phép đo.
 *  12. Trang Mua thịt về — khách đặt thẳng trên website, chỉ giao tận nơi (0113; kịch bản mua-thit-* của
 *       gia-supabase.mjs, menu thử MENU_THU — giá THỬ). Mở (vi/en/ko × 390, 1440 px): đủ gói đúng nhóm, đúng giá trong
 *       [data-tien], ô giao hàng có nhãn, nút Đặt hàng; không Zalo, không "nhận tại quầy"; điều hướng năm mục; không
 *       tràn ngang. Thẻ (30/12/2026): ảnh, tên, dòng ngắn, giá mỗi 100 g, nút cỡ, nút "Thêm {giá}" một chạm; tên và ảnh mở
 *       hộp chi tiết (popover: con trỏ vào ô chọn đầu, nằm trọn trong màn, Esc đóng, chạy cả khi tắt JavaScript); trong phần
 *       thân nhiều nhất bốn cỡ chữ. Chọn gói (nút + và ô chọn trong hộp), "Đã chọn" trên thẻ, "Đơn của bạn" đúng từng dòng của
 *       lib, điền ô, Đặt hàng → tao_don_mua_thit
 *       nhận đúng giỏ, giá đã thấy, họ tên…; trang "đã nhận" có mã, không form; địa chỉ trang không mang dữ liệu khách.
 *       Bấm đúp (database chậm) → một lần gọi. Giỏ rỗng → không gọi. Tắt JavaScript → vẫn đặt được. Database từ chối
 *       (mua-thit-dat-loi) → câu lỗi đúng thứ tiếng, giỏ và ô liên hệ điền lại. Mất mạng (mua-thit-dat-dut) → "không
 *       chắc", không form. Thanh giỏ dính đáy khi có gói. mua-thit-het-quay, -loi / -dut / -treo (trả lời trong 6 giây),
 *       chưa mở (rong, day-du, mua-thit-rong, -lech): không form, không giá. mua-thit-khong-zalo: vẫn mở (0113).
 *       mua-thit-het-quay × vi/en/ko × 320 → 768px: không cuộn ngang, link sang phần thịt trên thẻ nằm trong thẻ.
 *       Hóa đơn đỏ (0125, vi/en/ko): bốn ô ẩn tới khi chọn "Cần xuất hóa đơn đỏ" (CSS — cả khi tắt JavaScript), hàng ô
 *       đánh dấu cao ≥ 48px; chọn mà để trống → ba câu lỗi sát ô, không gọi database; đủ → p_hoa_don đã chuẩn hóa; gõ
 *       dở rồi bỏ chọn → không p_hoa_don; database từ chối → ô được chọn lại, chữ đã gõ điền lại, địa chỉ trang sạch.
 *       Kiểm cả chính phép đo giao diện: nút vừa hết di chuột mà còn đang chuyển màu (kéo dài 1,5 giây cho chắc) thì
 *       phép đo chờ xong rồi mới đo (do-giao-dien.mjs: choDungYen); nền nút đứng yên ở màu ngoài bảng vẫn bị báo.
 *  13. Meta Pixel (src/lib/meta-pixel.ts; Meta bị chặn ở mọi context — chan-meta.mjs). Hỏi bàn: Lead đúng một lần,
 *       chỉ sau khi database trả mã (cả khi bấm đúp), chỉ kèm content_name và language — không họ tên, số điện thoại,
 *       mã; tải lại thẻ "đã nhận" không thành Lead thứ hai; database 500, mạng đứt, database từ chối → không Lead;
 *       địa chỉ trang sau khi gửi không mang họ tên hay số điện thoại. Bấm số điện thoại, link Zalo đã công bố →
 *       Contact. Back về thẻ "đã nhận" lấy từ bộ nhớ đệm → không Lead thứ hai. Mua thịt về: Đặt hàng có giỏ → đúng một
 *       InitiateCheckout trước khi chuyển trang, giỏ rỗng thì không; không lời gọi nào mang dữ liệu khách hay mã đơn.
 *  14. Trang đăng nhập nội bộ, đăng nhập KHÔNG thành thật (Supabase Auth giả của gia-supabase.mjs: sai mật khẩu, quá
 *       hạn mức, cắt kết nối; vi và en): lượt POST trả 303, trang báo lỗi là lượt GET không vào bộ đệm, câu lỗi đúng
 *       từng chữ (câu bận nói rõ không phải do sai mật khẩu), email điền lại, ô mật khẩu trống; F5, Quay lại + F5, Tiến
 *       + F5 không gửi lượt POST nào và Supabase không nhận thêm lượt đăng nhập nào; F5 trên trang lỗi là form trống.
 *  15. "Hệ thống đang bận" ĐÚNG LÚC GỬI FORM (Supabase Auth giả trả 429 cho lượt kiểm phiên — gia-supabase.mjs,
 *       traLoiAuth; vi và en): gửi refresh token ở form Cài đặt Zalo → lượt POST nhận trang 503 như cũ, trang đó tự
 *       thay mục lịch sử của nó bằng GET /noi-bo/chua-ghi (cùng chữ, nút về trang vừa gửi); lịch sử không còn mục nào
 *       của lượt POST; F5, Quay lại, Tiến + F5 không gửi lại token, trang báo không hỏi Supabase (issue #194, đợt 3).
 *  16. Khu nội bộ với ĐĂNG NHẬP THẬT qua Supabase Auth giả (gia-supabase.mjs: đăng nhập, /user, làm mới token, /logout
 *       có phạm vi, phiên thu hồi được; bảng nhan_su có một quản lý). Chromium BẢN ĐẦY ĐỦ có bfcache như nhóm 4 của
 *       trinh-duyet.mjs, nhưng không route nào (route tắt bộ nhớ đệm HTTP, và lúc đó chính trình duyệt gửi lại form khi
 *       bấm Quay lại — chan-meta.mjs, moChromiumKhongRoute). Đăng nhập bằng form; trang NoiBo (/noi-bo/dao-tao) và trang
 *       Kho (/noi-bo/kho/huong-dan) có đúng một thẻ script[data-dau-phien] mang đúng dấu trình duyệt đang giữ; đối chứng:
 *       trình duyệt có bfcache với chính trang đó. Bấm nút Đăng xuất thật (Auth giả nhận đúng một /logout phạm vi local;
 *       trang giấu ngay lúc gửi) rồi Quay lại → bản hiện lại là bản đã giấu và không được cho hiện, trang được xin lại
 *       bằng GET, máy chủ đưa về trang đăng nhập. Phiên bị thu hồi ở Auth giả rồi Quay lại về trang kết quả của form sửa
 *       tên video (lượt POST bị từ chối, trang dựng lại ngay) → KHÔNG lượt POST nào ra mạng (đếm bằng DevTools Protocol:
 *       lượt trả từ bộ nhớ đệm, hay chỉ tra bộ nhớ đệm, không tính) — với Chromium (nghe Clear-Site-Data của trả lời kết
 *       thúc phiên: trang "xác nhận gửi lại form" của trình duyệt), với trình duyệt không nghe lệnh đó (giả bằng cookie:
 *       trang được xin lại bằng GET), và khi đã đăng nhập lại trước khi Quay lại (form cũ không chạy dưới phiên mới).
 *       Thịt bán mỗi ngày (/noi-bo/thit-ban, 0142) ở 390 và 320 px: chữ, số, giờ Việt Nam, không tràn ngang; ba nút Tiếng
 *       Việt, English, 한국어 đổi cả tên thịt và ngày, mở lại vẫn nhớ; database lỗi → "chưa đọc được", không số nào.
 *       Hiệu suất quảng cáo (/noi-bo/quang-cao) với Worker quảng cáo giả (gia-quang-cao/, nối bằng service binding thật):
 *       quản lý bị đưa về /noi-bo; chủ thấy tổng, từng kênh, đặt bàn theo nguồn, bảng 7 ngày ở 390 và 320 px, ba thứ
 *       tiếng, không tràn ngang; Facebook chưa nối → tổng nói chưa gồm; Worker hỏng → "chưa đọc được", không số nào.
 *  18. Đổi ngày ở trang Đặt bàn (vi/en/ko; lịch riêng từng ngày của gia-supabase.mjs): gõ ngày bằng bàn phím, không bấm
 *       "Xem ngày này" → khung giờ của ngày đó hiện, không tải lại trang lần nào, con trỏ ở yên ô ngày; số người, họ tên,
 *       số điện thoại, dịp, ghi chú, ô nhận tin còn nguyên, giờ của ngày cũ bị bỏ; địa chỉ trang mang ngày mới, không
 *       mang chữ khách gõ. Ngày hết chỗ: câu hết chỗ trong form, gửi không đi. Mất mạng lúc tải khung giờ: ô ngày lệch
 *       khung giờ → gửi không đi, con trỏ về ô ngày; có mạng lại → yêu cầu mang đúng ngày đang thấy. Trang mở ở ngày hết
 *       chỗ → đổi ngày thì form hiện, gửi được. Thẻ "đã nhận" có nút nhắn tin (cùng link, cùng chữ với khung lỗi).
 *       Bản nháp 15 phút mang ngày Y: trang có ?ngay=X (hỏi bàn nhanh, link, đổi tại chỗ rồi tải lại) giữ X, gửi mang X;
 *       chỉ trang lỗi (đường dẫn trơn) mới về Y. Ô ngày trống / ngoài khoảng: gửi không đi, câu "chọn ngày" sẵn có sát ô.
 *  19. Nguồn khách (utm_source / utm_medium / utm_campaign) tới tao_dat_ban: có nguồn + đổi ngày, không nguồn (trống),
 *       hỏi bàn nhanh của trang chủ đã mang nguồn, tắt JavaScript + "Xem ngày này"; nguồn dài có thẻ HTML thành chữ trơn
 *       100 ký tự; database 500 rồi gửi lại vẫn mang nguồn, khung lỗi không đổi. Ba khóa đi thành bộ: địa chỉ mang một
 *       khóa thì không lấy hai khóa kia từ bản nháp của lượt vào trước.
 *  19b. Sổ nguồn của thẻ (0135, lib/so-nguon.ts), 1366 px: ChatGPT → trang chủ / Thực đơn / bài viết / hỏi bàn nhanh /
 *       đổi ngôn ngữ → Đặt bàn giữ chatgpt.com (cách utm, trang dẫn tới chatgpt.com); Google, Tripadvisor không utm →
 *       tên miền, cách referrer; vào thẳng → mọi cột trống; nguồn đầu tiên giữ khi có lượt sau; thẻ mới là sổ mới.
 *  20. Trang chủ hướng A (Khánh chọn 07/12/2026) ở 390 × 844 — rong, day-du, dat-ban-dong, mua-thit-mo, -nam-goi,
 *       -het-quay, -loi × vi/en/ko: ô lối tắt Thực đơn luôn có, ô Mua thịt về chỉ khi trang đó nhận đơn, dòng phụ «5 gói
 *       bò, mỗi gói 150 g» chỉ với năm gói bò 150 g; dải đặt bàn nhanh (form mở) mở bằng «Gửi ngày, giờ, số người», GET
 *       như trước, đúng một nút gửi; đúng một ảnh tải ngay (dau-trang-ban-nuong), không ảnh nào của bốn ảnh minh họa đã bỏ;
 *       một h1, JSON-LD đọc được, không lỗi JavaScript. Bấm ô Mua thịt về → /mua-thit-ve. Thẻ nhãn khay và câu hỏi đóng
 *       sẵn, Enter mở / đóng. Màn đầu 390 × 844: hai ô lối tắt trên thanh điều hướng đáy (vi: cả nút gửi). Chưa cuộn
 *       (412 × 823 máy đo PageSpeed, 360 × 740, 390 × 844): thanh không đè lên thứ bấm được nào, kể cả link Theo dõi. Khối «Mua
 *       thịt về» (U6c) chỉ khi trang đó nhận đơn, giữa ba bước và tầng 3: hai ô gói có ảnh thật, tên / cỡ / giá y như
 *       thẻ trang Mua thịt về, link tới #goi-<mã> có thật; không câu gọi hẹn, không dòng giá khi chưa có VNPay (như trang
 *       đó); không chữ đông lạnh trên trang chủ. Bấm ô gói → đúng thẻ gói.
 *  22. Đầu trang trên điện thoại (08/12/2026): mọi trang dùng .mo-dau-trang × 320 → 599px đệm 24px trên, 16px dưới,
 *       dòng cuối không lề dưới; 600 → 1440px đệm như trước (Các phần thịt bò, Mua thịt về có trị riêng); màn đầu trang
 *       chủ không đổi; 390 × 844 hàng ảnh món đầu của Thực đơn nằm trọn trên thanh điều hướng đáy (vi/en/ko).
 *
 * Hỏng thì ảnh chụp nằm ở kiem-tra/anh-loi/day-du/ (CI tải lên cùng artifact của
 * trinh-duyet.mjs).
 */

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as cho } from 'node:timers/promises';
import { batMayGia, LIEN_HE_THU, MON_MAU, MON_THU_SUC, DIA_CHI_CONG_BO_THU, NGAY_DA_MO_THU, TRANG_THAI_THU, ngaySapMoThu,
  menuMuaThitVe, boTaiQuayTheoGu, GIO_NHAN_THU, GIAO_HANG_THU, THUE_SUAT_THU, NHAN_VIEN_THU, THIT_BAN_THU, VIDEO_THU } from './gia-supabase.mjs';
import { timChuoiCam } from '../src/lib/chuoi-cam.js';
import { chuHienRa, boTienDaChot } from './chu-hien-ra.mjs';
import { taoChonNhom } from './chon-nhom.mjs';
import { choDungYen, doGiaoDien, PHEP_DO } from './do-giao-dien.mjs';
import { moChromium, moChromiumKhongRoute, ghiPixel, docHangDoi, suKienTrong } from './chan-meta.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const ANH_LOI = join(WEB, 'kiem-tra', 'anh-loi', 'day-du');
const ANH_CHUP = join(WEB, 'kiem-tra', 'anh-chup');
const CONG_GIA = 54331;
const CONG_WEB = 4353;
const CONG_QUANG_CAO = 4354;
const CHUP = process.argv.includes('--chup');

// Câu chữ đọc từ chính thư viện của trang (Node ≥ 22.18 đọc thẳng .ts) — đổi chữ ở lib
// thì phép thử đổi theo, không phải chép tay hai nơi.
const { CAP_DUONG_DAN, NGON_NGU, chu, duongDanTuongUng, cauLoiDatabase, DIA_CHI_MAN_DAU, DIA_CHI_NHA_HANG, PHAP_NHAN } =
  await import(pathToFileURL(join(WEB, 'src', 'lib', 'chu.ts')).href);
const { NHAN_MON, CAU_NHOM, dinhDangGia } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'thuc-don.ts')).href);
/** Giá đã duyệt in trên trang Thực đơn: đúng một số tiền "239.000 đ" (dinhDangGia) — bộ quét chữ cấm miễn đúng dạng đó. */
const MOT_GIA = /^\d{1,3}(?:\.\d{3})+ đ$/;
/** Bỏ các số tiền đúng dạng giá đã duyệt khỏi chữ đã hiện (innerText) trước khi quét chữ cấm; dạng khác vẫn bị báo. */
const boGiaDaDuyet = chu => chu.replace(/(?<![\p{N}.,])\d{1,3}(?:\.\d{3})+[ \u00a0]đ(?![\p{L}\p{N}])/gu, ' ');
const { ANH_CUA_MON, DANH_MUC_ANH } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'anh.ts')).href);
const { congNgay, homNayVn } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'gio-vn.ts')).href);
const { dinhDangNgay } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'noi-dung.ts')).href);
// Trang Mua thịt về (nhóm 12): đơn mong đợi tính bằng chính lib của trang từ dữ liệu giả.
const { nhomMuaThitVe, chiaNhom } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'mua-thit-ve.ts')).href);
// Tên hiện trên thẻ gói và dòng đơn: tên Việt / Hàn kèm tên khay trong ngoặc, và link sang trang Các phần thịt bò.
const { tenHienThi, lienKetPhanThit } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'ten-phan-thit.ts')).href);
const { CHU_DON, CAU_HOA_DON, dinhDangTien, docGio, nhanGoi, tinhDon } =
  await import(pathToFileURL(join(WEB, 'src', 'lib', 'don-mua-thit.ts')).href);
const { CAU_DAT_HANG } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'dat-hang-mua-thit.ts')).href);
const { CAU_DAT_BAN } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'dat-ban.ts')).href);
const { TEN_GU } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'chon-theo-gu.ts')).href);
// Dòng ngắn dưới tên thẻ gói ("Thớ mềm, nhiều vân mỡ").
const { chuGon } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'the-goi.ts')).href);
// Khu nội bộ (nhóm 16): câu báo của form sửa video, đọc từ chính thư viện của trang.
const { CAU: CAU_VIDEO } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'video-dao-tao.ts')).href);

/** Playwright của web/; máy không cài thì dùng bản cài chung của máy. */
function napPlaywright() {
  try { return createRequire(join(WEB, 'package.json'))('playwright'); }
  catch { return createRequire('/opt/node-tools/node_modules/')('playwright'); }
}
const { chromium } = napPlaywright();

// ---------------------------------------------------------------------------
// Bộ đếm — cùng kiểu trinh-duyet.mjs và các file test của crm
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
// --chi 1,3: chỉ chạy các nhóm này (chon-nhom.mjs; nhóm 0 luôn chạy) — để sửa nhanh một chỗ.
// --phan i/3: một phần của bộ (CI, ba máy cùng lúc — 15/12/2026, Khánh: "Làm cả ba"). PHAN_CI xếp các nhóm lâu nhất vào
// phần 1 và 2 (đo lượt CI ngày 14/12/2026: nhóm 12 ≈ 2 phút 50, nhóm 5 ≈ 1 phút 10; nhóm 11, 18, 21, 17 ≈ 1 phút mỗi
// nhóm); phần 3 là MỌI nhóm còn lại, cả nhóm thêm về sau — không cần xếp, không bao giờ bị sót. Phần nào chạy quá lâu
// thì chuyển nhóm sang phần khác; nhóm nào cũng tự đặt kịch bản của Supabase giả (datKichBan) nên chạy riêng được.
// Thêm hay bớt một phần: sửa cả matrix `phan` và số "/3" trong kiem-thu.yml (crm/test/test-web-chon-nhom.mjs giữ khớp).
// Gõ sai (thiếu số, có mục không phải số, sai số phần): dừng ngay, chưa bật Supabase giả hay astro dev.
const PHAN_CI = [['5', '12'], ['11', '17', '18', '21']];
const CHON_NHOM = taoChonNhom(process.argv, { luonChay: ['0'], chiaPhan: PHAN_CI });
if (CHON_NHOM.loi) { console.error(`\x1b[31m${CHON_NHOM.loi}\x1b[0m`); process.exit(1); }
async function nhom(ten, fn) {
  if (!CHON_NHOM.chay(ten)) return;
  console.log(`\n\x1b[1m${ten}\x1b[0m`);
  try { await fn(); } catch (e) { ok(`${ten} chạy được đến cuối`, false, e.stack || e.message); }
}

// ---------------------------------------------------------------------------
// astro dev với biến môi trường trỏ vào Supabase giả
// ---------------------------------------------------------------------------
async function song(goc) {
  try { return (await fetch(goc, { signal: AbortSignal.timeout(5000) })).ok; } catch { return false; }
}

/**
 * Cấu hình tạm: y hệt astro.config.mjs, cộng hai điều — thư mục cache Vite riêng (không
 * giành node_modules/.vite với một astro dev khác đang chạy trên máy) và tắt thanh công
 * cụ dev (nó không có trên trang thật, chỉ thêm lỗi console không liên quan).
 */
function taoCauHinhTam() {
  const thuMuc = mkdtempSync(join(tmpdir(), 'beeftown-thu-day-du-'));
  const tep = join(thuMuc, 'astro.config.mjs');
  writeFileSync(tep, `import goc from ${JSON.stringify(pathToFileURL(join(WEB, 'astro.config.mjs')).href)};
export default { ...goc, devToolbar: { enabled: false }, vite: { ...(goc.vite ?? {}), cacheDir: ${JSON.stringify(join(thuMuc, 'vite'))} } };
`);
  return { thuMuc, tep };
}

/** File .env nào trong web/ có khai PUBLIC_SUPABASE_URL — để báo khi biến môi trường không thắng. */
function envCoSupabase() {
  return ['.env', '.env.local', '.env.development', '.env.development.local']
    .filter(f => existsSync(join(WEB, f)) && /^\s*PUBLIC_SUPABASE_URL\s*=/m.test(readFileSync(join(WEB, f), 'utf8')));
}

async function batAstro(gocGia) {
  const goc = `http://127.0.0.1:${CONG_WEB}`;
  if (await song(goc)) throw new Error(`Cổng ${CONG_WEB} đang bận — tắt máy chủ cũ rồi chạy lại`);
  const cauHinh = taoCauHinhTam();
  const nhatKy = [];
  // --ignore-lock: chạy tiền cảnh, không đụng khóa .astro/dev.json của astro dev khác trên máy
  // (Astro 7 tự chuyển sang chạy ngầm khi đoán là bị máy gọi, và lúc đó không tắt được bằng kill).
  // --config: Astro ghép đường dẫn này vào sau thư mục gốc (path.join), nên phải là đường dẫn tương đối.
  const p = spawn(process.execPath, [join(WEB, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'dev',
    '--port', String(CONG_WEB), '--host', '127.0.0.1', '--ignore-lock', '--config', relative(WEB, cauHinh.tep)], {
    cwd: WEB,
    env: { ...process.env, PUBLIC_SUPABASE_URL: gocGia, PUBLIC_SUPABASE_ANON_KEY: 'khoa-thu' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  });
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { nhatKy.push(String(d)); if (nhatKy.length > 80) nhatKy.shift(); });
  for (let i = 0; i < 120; i++) {
    if (await song(goc)) return { p, goc, cauHinh, nhatKy };
    if (p.exitCode !== null) break;
    await cho(1000);
  }
  tatAstro({ p, cauHinh });
  throw new Error(`astro dev không lên ở cổng ${CONG_WEB}. Nhật ký cuối:\n${nhatKy.join('').slice(-3000)}`);
}

/** Worker quảng cáo giả (gia-quang-cao/). Lên TRƯỚC astro dev để binding SO_QUANG_CAO nối vào nó ngay từ đầu. */
async function batQuangCaoGia() {
  const goc = `http://127.0.0.1:${CONG_QUANG_CAO}`;
  if (await song(goc)) throw new Error(`Cổng ${CONG_QUANG_CAO} đang bận — tắt máy chủ cũ rồi chạy lại`);
  const nhatKy = [];
  const p = spawn(process.execPath, [join(WEB, 'node_modules', 'wrangler', 'bin', 'wrangler.js'), 'dev',
    '--config', join(WEB, 'kiem-tra', 'gia-quang-cao', 'wrangler.jsonc'), '--port', String(CONG_QUANG_CAO), '--ip', '127.0.0.1'],
    { cwd: WEB, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' });
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { nhatKy.push(String(d)); if (nhatKy.length > 40) nhatKy.shift(); });
  for (let i = 0; i < 60; i++) {
    if (await song(goc)) return { p, nhatKy };
    if (p.exitCode !== null) break;
    await cho(1000);
  }
  tatAstro({ p });
  throw new Error(`Worker quảng cáo giả không lên ở cổng ${CONG_QUANG_CAO}. Nhật ký cuối:\n${nhatKy.join('').slice(-2000)}`);
}

function tatAstro(may) {
  const p = may?.p;
  if (p?.pid && p.exitCode === null) {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { stdio: 'ignore' });
    else { try { process.kill(-p.pid, 'SIGTERM'); } catch { p.kill('SIGTERM'); } }
  }
  if (may?.cauHinh) rmSync(may.cauHinh.thuMuc, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
const TRANG = CAP_DUONG_DAN.flat();
const ngonNguCua = duong => (duong.startsWith('/en') ? 'en' : duong.startsWith('/ko') ? 'ko' : 'vi');
// "접수되었는지 … 알 수 없어요" (KHÔNG CHẮC đã nhận chưa — lib/xu-ly-form.ts) là câu đúng khi mạng đứt,
// không phải lời báo đã nhận: loại nó ra khỏi mẫu tiếng Hàn.
const CHU_DA_NHAN = { vi: /đã nhận/i, en: /\breceived\b/i, ko: /접수되었(?!는지)/ };
const BAT_KY_DA_NHAN = /đã nhận|\breceived\b|접수되었(?!는지)/i;
const CHU_THANH_CONG = /thành công|\bsuccess|성공/i;
// Lời hứa của form hỏi bàn: gửi yêu cầu trên trang, nhà hàng gọi lại — chép tay, như
// crm/test/test-cong-khai-hoi-ban-dong.mjs. Form đóng thì mô tả và đoạn mở đầu không được nói câu này.
const HUA_FORM = { vi: /gọi lại|gửi yêu cầu/i, en: /call you back|(?<!cannot )send (?:a|your)(?: table)? request/i, ko: /전화드려요|전화로 안내|문의를 보내 주세요|요청을 보내 주세요/ };
const HUA_GOI_LAI = { vi: /gọi lại/i, en: /call you back/i, ko: /전화드려요|전화로 안내/ };
// "Bạn chưa gửi được yêu cầu", "chưa mở đặt bàn trực tuyến" (trước 23/11/2026: "hỏi bàn") — đúng khi database đã từ chối, sai khi
// KHÔNG CHẮC đã ghi (nhóm 4). Gồm cả cách nói "không gửi được" khác của trang (CAU_DAT_BAN.chuaGhi…).
const CHUA_GUI_DUOC = {
  vi: /chưa gửi được|không gửi được|chưa mở (?:hỏi|đặt) bàn/i,
  en: /cannot send|could not (?:be )?sen[dt]|not open yet/i,
  ko: /보낼 수 없어요|보내지 못했어요|받지 않아요/,
};
const DANG_GUI = { vi: 'Đang gửi…', en: 'Sending…', ko: '보내는 중…' };
const KHOA_LUU = 'bt-hoi-ban';
const KHOA_NUT = 'thu-day-du-nut-gui';   // nhóm 2: trạng thái nút lúc vừa gửi, giữ qua lần chuyển trang
const KHACH = { ho_ten: 'Khách Thử', sdt: '0912345678' };
const thuong = s => s.toLocaleLowerCase('vi');
const tenTep = duong => duong.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-') || 'goc';

let mayGia = null;
let mayWeb = null;
let mayQuangCao = null;
let trinhDuyet = null;
for (const tin of ['SIGINT', 'SIGTERM']) {
  process.on(tin, async () => { tatAstro(mayWeb); tatAstro(mayQuangCao); await mayGia?.dong(); process.exit(130); });
}

console.log('\x1b[1m\nBEEFTOWN — TRANG CÔNG KHAI KHI ĐÃ NỐI DATABASE (Supabase giả)\x1b[0m');
console.log('='.repeat(60));
rmSync(ANH_LOI, { recursive: true, force: true });

try {
  mayGia = await batMayGia({ cong: CONG_GIA, kichBan: 'day-du' });
  const coEnv = envCoSupabase();
  if (coEnv.length) console.log(`  (web/${coEnv.join(', web/')} có PUBLIC_SUPABASE_URL — biến môi trường phải thắng; kiểm ngay dưới đây)`);
  if (CHON_NHOM.chay('16 ·')) mayQuangCao = await batQuangCaoGia();   // chỉ nhóm 16 dùng
  console.log('Bật astro dev…');
  mayWeb = await batAstro(mayGia.goc);
  const goc = mayWeb.goc;
  console.log(`Trang: ${goc}`);

  // Lần tải đầu của mỗi trang, Vite còn tối ưu thư viện và có thể trả lỗi giữa chừng:
  // tải mỗi trang tới khi được 200 rồi mới bắt đầu đếm.
  for (const duong of TRANG) {
    for (let lan = 0; lan < 5 && !(await song(goc + duong)); lan++) await cho(1500);
  }

  // =========================================================================
  await nhom('0 · BIẾN MÔI TRƯỜNG TỚI ĐƯỢC TRANG', async () => {
    mayGia.datKichBan('day-du');
    await fetch(goc + '/');
    const dem = mayGia.dem();
    if (!ok('PUBLIC_SUPABASE_URL của lệnh chạy thắng web/.env: trang chủ gọi noi_dung_cong_khai của Supabase giả',
            (dem.noi_dung_cong_khai ?? 0) >= 1,
            `server giả không nhận lượt gọi nào${coEnv.length ? ` — web/${coEnv.join(', web/')} đang thắng biến môi trường` : ''}`)) {
      throw new Error('Trang không nói chuyện với Supabase giả — mọi kiểm tra sau đều vô nghĩa');
    }
  });
  if (hong) throw new Error('dừng');

  trinhDuyet = await moChromium(chromium);
  const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const chupLoi = async ten => {
    mkdirSync(ANH_LOI, { recursive: true });
    await page.screenshot({ path: join(ANH_LOI, `${ten.replace(/[^a-z0-9-]+/gi, '_')}.png`), fullPage: true }).catch(() => {});
  };
  const chuTrang = async (chon = 'body') => (await page.locator(chon).first().innerText().catch(() => '')) ?? '';
  const moTaTrang = () => page.evaluate(() => ({
    moTa: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    og: document.querySelector('meta[property="og:description"]')?.getAttribute('content') ?? '',
    dan: document.querySelector('main p.dan')?.textContent?.trim() ?? '',
  }));
  // Nút chính của màn đầu: link, hoặc (form hỏi bàn mở, 12/11/2026) nút gửi của hỏi bàn nhanh — khi đó "dẫn tới"
  // là action của form.
  const nutChinhMoDau = () => page.evaluate(() => {
    const a = document.querySelector('main .kmd .nut.nut-chinh');
    if (!a) return null;
    const toi = a.tagName === 'BUTTON' ? a.form?.action : a.href;
    return { chu: a.textContent.trim().replace(/\s+/g, ' '), duong: toi ? new URL(toi).pathname : null, gui: a.tagName === 'BUTTON' };
  });

  /** Điền form hỏi bàn như khách: bấm chọn giờ, chọn số người, gõ họ tên và số điện thoại. */
  async function dienForm() {
    const nhan = page.locator('form[data-hoi-ban] label:has(input[name="gio"]:not([disabled]))').first();
    if (await nhan.count()) await nhan.click();
    else await page.locator('form[data-hoi-ban] input[name="gio"]:not([disabled])').first().check({ force: true });
    // Số người: chip radio (bố cục 07/12/2026) — bấm chip 2 như khách.
    const soKhach = page.locator('form[data-hoi-ban] label:has(input[name="so_khach"][value="2"])');
    if (await soKhach.count()) await soKhach.click();
    await page.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
    await page.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
  }
  const nutGui = () => page.locator('form[data-hoi-ban] [type="submit"]').first();
  /** Bỏ bản nháp 15 phút của form hỏi bàn (sessionStorage chung mọi thứ tiếng của thẻ này). Bản nháp mang ngày của
   *  lượt trước: trang mở ra sẽ tự tải khung giờ của ngày đó — kiểm thử nào cần trang mở ở hôm nay thì gọi trước. */
  const boBanNhap = () => page.evaluate(() => sessionStorage.removeItem('bt-hoi-ban')).catch(() => {});

  /** Gửi form (bấm một lần hoặc bấm đúp) và chờ trang sau khi gửi tải xong. */
  async function gui({ dup = false } = {}) {
    const sau = page.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
    if (dup) await nutGui().dblclick();
    else await nutGui().click();
    await sau;
    await page.waitForLoadState('networkidle').catch(() => {});
    await cho(300);
  }

  // =========================================================================
  await nhom('1 · ĐÃ CÔNG BỐ ĐỦ (day-du): NÚT, LIÊN KẾT, THỰC ĐƠN, FORM', async () => {
    mayGia.datKichBan('day-du');
    for (const nn of NGON_NGU) {
      const t = chu(nn);
      const trangChu = duongDanTuongUng('/', nn);
      await page.goto(goc + trangChu, { waitUntil: 'load' });
      const nut = await nutChinhMoDau();
      const tot = [
        ok(`${trangChu}: nút chính màn đầu là "${t.datBan}" và dẫn tới ${duongDanTuongUng('/dat-ban', nn)}`,
           nut?.chu === t.datBan && nut?.duong === duongDanTuongUng('/dat-ban', nn), JSON.stringify(nut)),
        ok(`${trangChu}: form mở → nút chính là nút gửi của hỏi bàn nhanh (ô ngày, ô số người)`,
           nut?.gui === true && await page.locator('main .kmd form.kmd-hoi select[name="ngay"]').count() === 1
             && await page.locator('main .kmd form.kmd-hoi select[name="so_khach"]').count() === 1),
        ok(`${trangChu}: có link Facebook đã công bố`,
           await page.locator(`a[href="${LIEN_HE_THU.facebook_url}"]`).count() > 0),
        ok(`${trangChu}: có nút "${t.chiDuong}" dẫn tới Maps đã công bố`,
           await page.locator(`a[href="${LIEN_HE_THU.google_maps_url}"]`).filter({ hasText: t.chiDuong }).count() > 0),
      ];
      if (tot.includes(false)) await chupLoi(`day-du${trangChu}`);

      // Hỏi bàn nhanh (12/11/2026): chọn ngày thứ ba và 4 người ở màn đầu, bấm "Hỏi bàn" → trang Hỏi bàn đúng thứ
      // tiếng mở đúng ngày đó, ô số người chọn sẵn 4.
      const ngayChon = await page.locator('main .kmd select[name="ngay"] option').nth(2).getAttribute('value');
      await page.selectOption('main .kmd select[name="ngay"]', ngayChon);
      await page.selectOption('main .kmd select[name="so_khach"]', '4');
      await Promise.all([page.waitForLoadState('load'), page.waitForURL(u => new URL(u).pathname === duongDanTuongUng('/dat-ban', nn)),
        page.click('main .kmd form.kmd-hoi button[type="submit"]')]);
      const diaChi = new URL(page.url());
      const totHoiNhanh = [
        ok(`${trangChu}: hỏi bàn nhanh → ${duongDanTuongUng('/dat-ban', nn)}?ngay=${ngayChon}&so_khach=4#hb-gio`,
           diaChi.searchParams.get('ngay') === ngayChon && diaChi.searchParams.get('so_khach') === '4' && diaChi.hash === '#hb-gio', page.url()),
        ok(`${trangChu}: trang Đặt bàn mở đúng ngày đã chọn và chip số người 4 chọn sẵn`,
           await page.locator('form[data-doi-ngay] input[name="ngay"]').getAttribute('value') === ngayChon
             && await page.locator('form[data-hoi-ban] input[name="so_khach"]:checked').getAttribute('value').catch(() => null) === '4'),
      ];
      if (totHoiNhanh.includes(false)) await chupLoi(`hoi-nhanh${trangChu}`);

      const thucDon = duongDanTuongUng('/thuc-don', nn);
      await page.goto(goc + thucDon, { waitUntil: 'load' });
      // Có JavaScript thì ba phần là ba tab — chữ của tab chưa mở không hiện (innerText không
      // có). Bấm lần lượt từng tab như khách rồi gom chữ đã hiện.
      let chu_ = await chuTrang();
      // Bản mẫu A (07/12/2026): một trang dài, không tab. Mô tả và câu cảnh báo của món ở tấm chi tiết: mở tấm của món
      // sống (F03) như khách rồi gom chữ của tấm.
      const f03 = MON_MAU.find(m => m.laMonSong);
      await page.locator('.tdo').filter({ has: page.locator('[data-td-o-ten]', { hasText: f03.ten[nn] }) }).locator('.tdo-mo').click();
      await page.waitForSelector('dialog.td-tam[open]');
      chu_ += '\n' + await chuTrang('dialog.td-tam[open]');
      await page.keyboard.press('Escape');
      // Sự kiện close của <dialog> đến sau phím Escape (bất đồng bộ); tấm đóng thì bỏ phần đã chép (giá, mô tả). Chờ việc đó
      // xong rồi mới đếm giá: máy nhanh (CI) đếm ngay thì còn giá của tấm. Không xong trong 5 giây thì phép đếm dưới đây đỏ.
      await page.waitForFunction(() => !document.querySelector('dialog.td-tam[open]')
        && !document.querySelector('dialog.td-tam [data-tien]'), null, { timeout: 5000 }).catch(() => {});
      // Chữ ẩn cũng không được có số tiền: đọc cả DOM (bỏ script, style, và đúng các giá đã duyệt trong [data-tien]).
      const { chuDom, giaThay } = await page.evaluate(() => {
        const giaThay = [...document.querySelectorAll('[data-tien]')].map(e => e.textContent.trim());
        const b = document.body.cloneNode(true);
        b.querySelectorAll('script, style, template, [data-tien]').forEach(x => x.remove());
        return { chuDom: b.textContent, giaThay };
      });
      const thieuMon = MON_MAU.filter(m => !chu_.includes(m.ten[nn])).map(m => m.ten[nn]);
      const cam = timChuoiCam(boGiaDaDuyet(chu_) + '\n' + chuDom);
      const giaMong = MON_MAU.map(m => dinhDangGia(m.gia)).sort();
      const tot2 = [
        ok(`${thucDon}: hiện đủ tên món mẫu`, thieuMon.length === 0, `thiếu: ${thieuMon.join(', ')}`),
        // innerText trả chữ ĐÃ qua text-transform (nhãn in hoa) — so không phân biệt hoa thường.
        ok(`${thucDon}: nhãn "${NHAN_MON.monSong[nn]}" kèm câu cảnh báo của món sống (tấm chi tiết)`,
           thuong(chu_).includes(thuong(NHAN_MON.monSong[nn])) && chu_.includes(f03.canhBao[nn])),
        ok(`${thucDon}: nhãn "${NHAN_MON.coCon[nn]}"`, thuong(chu_).includes(thuong(NHAN_MON.coCon[nn]))),
        ok(`${thucDon}: ngoài giá đã duyệt trong [data-tien], KHÔNG một số tiền nào, không chữ cấm (timChuoiCam)`, cam.length === 0,
           cam.map(c => c.tim_thay).join(' · ')),
        ok(`${thucDon}: đúng ${giaMong.length} giá đã duyệt, mỗi giá một phần tử [data-tien] dạng "239.000 đ", khớp giá từng món`,
           giaThay.every(g => MOT_GIA.test(g)) && JSON.stringify([...giaThay].sort()) === JSON.stringify(giaMong)
             && await page.locator('.tdo-gia, .td-sot-gia, .mon-gia').count() === giaMong.length,
           giaThay.join(', ')),
        ok(`${thucDon}: không có chữ "chờ duyệt"`, !/chờ duyệt|pending approval|승인\s?대기/i.test(chu_ + chuDom)),
      ];
      if (tot2.includes(false)) await chupLoi(`day-du${thucDon}`);

      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      const soGio = await page.locator('form[data-hoi-ban] input[type="radio"][name="gio"]').count();
      if (!ok(`${hoiBan}: có form hỏi bàn với khung giờ để chọn`,
              await page.locator('form[data-hoi-ban]').count() === 1 && soGio > 0, `${soGio} khung giờ`)) {
        await chupLoi(`day-du${hoiBan}`);
      }
      const mt = await moTaTrang();
      ok(`${hoiBan}: form mở → meta description và og:description là câu "gửi yêu cầu, nhà hàng gọi lại" (moTaHoiBan)`,
         !!chu(nn).moTaHoiBan && mt.moTa === chu(nn).moTaHoiBan && mt.og === chu(nn).moTaHoiBan, `«${mt.moTa}»`);
      ok(`${hoiBan}: form mở → đoạn mở đầu nói nhà hàng gọi lại`, HUA_GOI_LAI[nn].test(mt.dan), `«${mt.dan}»`);
    }
  });

  // =========================================================================
  await nhom('2 · BẤM HAI LẦN "GỬI YÊU CẦU" → ĐÚNG MỘT YÊU CẦU, TRANG SAU NÓI "ĐÃ NHẬN"', async () => {
    // Database trả lời chậm (1,5 giây — như mạng 4G): lượt gửi đầu còn đang chạy ở máy chủ thì
    // khách bấm lần nữa. Không có gì chặn thì trình duyệt bỏ lượt đầu, gửi lượt hai — và máy chủ
    // nhận CẢ HAI. Bấm bằng chuột thật tại chỗ cái nút (không qua locator), nên nút đã khóa
    // hay chưa thì cú bấm vẫn tới — đúng như ngón tay khách.
    for (const nn of NGON_NGU) {
      for (const cach of ['bấm đúp', 'bấm lần hai sau 0,3 giây']) {
        const hoiBan = duongDanTuongUng('/dat-ban', nn);
        mayGia.datKichBan('day-du', { cham: 1500 });
        await page.goto(goc + hoiBan, { waitUntil: 'load' });
        await dienForm();
        await nutGui().scrollIntoViewIfNeeded();
        const hop = await nutGui().boundingBox();
        const [x, y] = [hop.x + hop.width / 2, hop.y + hop.height / 2];
        // Trạng thái nút NGAY sau khi trang xử lý lượt submit đầu: một listener gắn SAU script của
        // trang (nên chạy sau nó, cùng nhịp) chép lại vào sessionStorage — còn nguyên qua lần chuyển
        // trang. Đọc bằng evaluate sau cú bấm thì đua với lần chuyển trang: Chromium giữ evaluate tới
        // khi trang mới tới, ngữ cảnh cũ mất, phép thử hỏng mà nút chẳng sai gì.
        await page.evaluate(k => {
          sessionStorage.removeItem(k);
          document.querySelector('form[data-hoi-ban]')?.addEventListener('submit', () => {
            if (sessionStorage.getItem(k)) return;   // chỉ lượt đầu
            const b = document.querySelector('form[data-hoi-ban] [type="submit"]');
            sessionStorage.setItem(k, JSON.stringify(b && { tat: b.disabled, ban: b.getAttribute('aria-busy'), chu: b.textContent.trim() }));
          });
        }, KHOA_NUT);
        const sau = page.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
        if (cach === 'bấm đúp') await page.mouse.dblclick(x, y);
        else { await page.mouse.click(x, y); await cho(300); await page.mouse.click(x, y); }
        await sau;
        const nut = await page.evaluate(k => {
          const v = sessionStorage.getItem(k);
          sessionStorage.removeItem(k);
          try { return JSON.parse(v ?? 'null'); } catch { return { loi: v }; }
        }, KHOA_NUT);
        await page.waitForLoadState('networkidle').catch(() => {});
        await cho(1000);   // lượt thứ hai (nếu lọt) cần thêm chừng ấy để tới database

        const dem = mayGia.dem().tao_dat_ban ?? 0;
        const chu_ = await chuTrang();
        const nhan = `${hoiBan} (${cach})`;
        const tot = [
          ok(`${nhan}: đang gửi thì nút bị khóa, aria-busy="true", chữ "${DANG_GUI[nn]}"`,
             nut?.tat === true && nut?.ban === 'true' && nut?.chu.includes(DANG_GUI[nn]), JSON.stringify(nut)),
          ok(`${nhan}: tao_dat_ban được gọi ĐÚNG MỘT lần`, dem === 1, `${dem} lần`),
          ok(`${nhan}: trang sau khi gửi có khung "đã nhận"`,
             await page.locator('[data-ket-qua="da-nhan"]').count() === 1 && CHU_DA_NHAN[nn].test(chu_), chu_.slice(0, 200)),
          ok(`${nhan}: không có chữ "thành công"/"success"/"성공", không chữ cấm`,
             !CHU_THANH_CONG.test(chu_) && timChuoiCam(chu_).length === 0, chu_.match(CHU_THANH_CONG)?.[0]),
          ok(`${nhan}: tiêu điểm ở khung "đã nhận"`,
             await page.evaluate(() => document.activeElement?.getAttribute('data-ket-qua')) === 'da-nhan'),
          ok(`${nhan}: đã nhận thì bản lưu tạm (sessionStorage) bị xóa`,
             await page.evaluate(k => sessionStorage.getItem(k), KHOA_LUU) === null),
        ];
        if (tot.includes(false)) await chupLoi(`bam-hai-lan${hoiBan}-${cach === 'bấm đúp' ? 'dup' : 'cach'}`);
      }
    }
  });

  // =========================================================================
  await nhom('3 · DATABASE 500 / MẠNG ĐỨT: KHÔNG BAO GIỜ "ĐÃ NHẬN"; 500 ĐIỀN LẠI Ô, KHÔNG CHẮC THÌ KHÔNG', async () => {
    for (const kichBan of ['dat-ban-500', 'dat-ban-dut']) {
      // 500 có mã lỗi của database (XX000): giao dịch đã hủy, "chưa ghi" là đúng — điền lại ô để khách gửi lại.
      // Mạng đứt: KHÔNG CHẮC đã ghi chưa (lib/xu-ly-form.ts) — câu bảo khách nhắn hỏi, đừng gửi lại; điền sẵn
      // mọi ô (cả giờ) thì gửi lại chỉ còn một cú bấm và nhà hàng nhận hai bản. Nên xóa bản lưu, ô để trống.
      const khongChac = kichBan === 'dat-ban-dut';
      for (const nn of NGON_NGU) {
        const hoiBan = duongDanTuongUng('/dat-ban', nn);
        mayGia.datKichBan(kichBan);
        await page.goto(goc + hoiBan, { waitUntil: 'load' });
        await dienForm();
        await gui();
        const chu_ = await chuTrang();
        const o = await page.evaluate(() => ({
          ho_ten: document.querySelector('form[data-hoi-ban] [name="ho_ten"]')?.value ?? null,
          sdt: document.querySelector('form[data-hoi-ban] [name="sdt"]')?.value ?? null,
          gio: document.querySelector('form[data-hoi-ban] input[name="gio"]:checked')?.value ?? null,
        }));
        const luu = await page.evaluate(k => { try { return JSON.parse(sessionStorage.getItem(k) ?? 'null'); } catch { return 'hỏng'; } }, KHOA_LUU);
        const nhan = `${kichBan} ${hoiBan}`;
        const tot = [
          ok(`${nhan}: KHÔNG có "đã nhận" / "received" / "접수되었"`,
             !BAT_KY_DA_NHAN.test(chu_) && await page.locator('[data-ket-qua="da-nhan"]').count() === 0,
             chu_.match(BAT_KY_DA_NHAN)?.[0]),
          ok(`${nhan}: không có chữ "thành công"/"success"/"성공"`, !CHU_THANH_CONG.test(chu_), chu_.match(CHU_THANH_CONG)?.[0]),
          ok(`${nhan}: có khung lỗi (role="alert", data-ket-qua="${khongChac ? 'khong-chac' : 'loi'}")`,
             await page.locator(`[role="alert"][data-ket-qua="${khongChac ? 'khong-chac' : 'loi'}"]`).count() === 1),
          ok(`${nhan}: tiêu điểm ở khung lỗi`,
             await page.evaluate(() => document.activeElement?.getAttribute('data-ket-qua')) === (khongChac ? 'khong-chac' : 'loi')),
          ...(khongChac ? [
            ok(`${nhan}: KHÔNG CHẮC đã ghi → không điền lại họ tên, số điện thoại, giờ (gửi lại không còn là một cú bấm)`,
               !o.ho_ten && !o.sdt && !o.gio, JSON.stringify(o)),
            ok(`${nhan}: KHÔNG CHẮC đã ghi → bản lưu tạm bị xóa`, luu === null, JSON.stringify(luu)),
          ] : [
            ok(`${nhan}: họ tên và số điện thoại đã gõ được điền lại`,
               o.ho_ten === KHACH.ho_ten && o.sdt === KHACH.sdt, JSON.stringify(o)),
            ok(`${nhan}: bản lưu tạm không giữ ô đồng ý nhận tin`,
               !!luu && typeof luu === 'object' && !Object.keys(luu).some(k => /dong_y/.test(k)), JSON.stringify(luu)),
          ]),
          ok(`${nhan}: gửi một lần → tao_dat_ban một lần (không tự gửi lại)`, (mayGia.dem().tao_dat_ban ?? 0) === 1,
             `${mayGia.dem().tao_dat_ban ?? 0} lần`),
        ];
        if (tot.includes(false)) await chupLoi(`${kichBan}${hoiBan}`);
      }
    }

    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('dat-ban-loi');
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      await dienForm();
      await gui();
      const khung = await chuTrang('[data-ket-qua="loi"]');
      const cau = nn === 'vi' ? 'đã hết bàn'
        : cauLoiDatabase('Khung giờ 18:00:00 ngày 2030-01-01 đã hết bàn', nn, '(câu chung)');
      const tot = [
        ok(`dat-ban-loi ${hoiBan}: câu từ chối của database hiện trong khung lỗi, đúng thứ tiếng ("${cau}")`,
           khung.includes(cau), khung.slice(0, 200)),
        ok(`dat-ban-loi ${hoiBan}: KHÔNG có "đã nhận"`, !BAT_KY_DA_NHAN.test(await chuTrang())),
      ];
      if (tot.includes(false)) await chupLoi(`dat-ban-loi${hoiBan}`);
    }

    // Đổi ngày: chữ đã gõ đi theo sang ngày mới, nhưng GIỜ thì không — giờ chọn cho ngày cũ mà hiện như đã
    // chọn ở ngày mới thì khách gửi một giờ mình chưa từng chọn cho ngày đó.
    mayGia.datKichBan('day-du');
    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      // Bản nháp của thứ tiếng trước mang ngày mai: không bỏ thì trang mở thẳng ở ngày mai, "đổi" sang ngày mai
      // không đổi gì, và giờ vừa chọn (cho chính ngày mai) bị tính nhầm là giờ của ngày cũ.
      await boBanNhap();
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      await dienForm();
      const homNay = await page.locator('form[data-doi-ngay] input[name="ngay"]').getAttribute('min');
      ok(`đổi ngày ${hoiBan}: trang mở ở hôm nay (điều kiện của phép thử)`,
         await page.locator('form[data-hoi-ban] input[type="hidden"][name="ngay"]').inputValue() === homNay);
      const ngayMoi = congNgay(homNay, 1);
      // Ô lịch ẩn khi ngày là hôm nay (ba nút ngày): "Ngày khác" mở nó, rồi đổi ngày bằng nút "Xem ngày này" như trước.
      await page.locator('[data-ngay-nhanh="khac"]').click();
      await page.fill('form[data-doi-ngay] input[name="ngay"]', ngayMoi);
      const sau = page.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
      await page.locator('form[data-doi-ngay] [type="submit"]').click();
      await sau;
      await cho(300);
      const o = await page.evaluate(() => ({
        ngay: document.querySelector('form[data-hoi-ban] input[type="hidden"][name="ngay"]')?.value ?? null,
        ho_ten: document.querySelector('form[data-hoi-ban] [name="ho_ten"]')?.value ?? null,
        gio: document.querySelector('form[data-hoi-ban] input[name="gio"]:checked')?.value ?? null,
      }));
      const tot = [
        ok(`đổi ngày ${hoiBan}: trang mới ở ngày ${ngayMoi}`, o.ngay === ngayMoi, JSON.stringify(o)),
        ok(`đổi ngày ${hoiBan}: họ tên đã gõ đi theo sang ngày mới`, o.ho_ten === KHACH.ho_ten, JSON.stringify(o)),
        ok(`đổi ngày ${hoiBan}: giờ chọn ở ngày cũ KHÔNG được chọn sẵn ở ngày mới`, o.gio === null, JSON.stringify(o)),
      ];
      if (tot.includes(false)) await chupLoi(`doi-ngay${hoiBan}`);
    }
  });

  // =========================================================================
  await nhom('4 · NỐI DATABASE NHƯNG CHƯA CÔNG BỐ GÌ (rong) · FORM ĐANG TẮT (dat-ban-dong) · SẬP GIỮA LƯỢT GỬI (dat-ban-sap)', async () => {
    mayGia.datKichBan('rong');
    for (const nn of NGON_NGU) {
      const t = chu(nn);
      const trangChu = duongDanTuongUng('/', nn);
      await page.goto(goc + trangChu, { waitUntil: 'load' });
      const nut = await nutChinhMoDau();
      const tot = [
        ok(`rong ${trangChu}: nút chính màn đầu là "${t.khamPhaThucDon}"`,
           nut?.chu === t.khamPhaThucDon && nut?.duong === duongDanTuongUng('/thuc-don', nn), JSON.stringify(nut)),
        ok(`rong ${trangChu}: không có nút / link Facebook`, await page.locator('a[href*="facebook.com"]').count() === 0),
        ok(`rong ${trangChu}: không có nút "${t.chiDuong}"`,
           await page.locator('a').filter({ hasText: new RegExp(`^\\s*${t.chiDuong}\\s*$`) }).count() === 0
             && await page.locator('a[href*="maps."]').count() === 0),
      ];
      if (tot.includes(false)) await chupLoi(`rong${trangChu}`);
    }

    mayGia.datKichBan('dat-ban-dong');
    for (const nn of NGON_NGU) {
      const t = chu(nn);
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      const chu_ = await chuTrang();
      const tot = [
        ok(`dat-ban-dong ${hoiBan}: không có form hỏi bàn`, await page.locator('form[data-hoi-ban]').count() === 0),
        ok(`dat-ban-dong ${hoiBan}: chỉ sang Facebook đã công bố`,
           /facebook/i.test(chu_) && await page.locator(`main a[href="${LIEN_HE_THU.facebook_url}"]`).count() > 0),
      ];
      const mt = await moTaTrang();
      tot.push(
        ok(`dat-ban-dong ${hoiBan}: meta description và og:description là câu "chưa mở" (moTaHoiBanChuaMo)`,
           !!t.moTaHoiBanChuaMo && mt.moTa === t.moTaHoiBanChuaMo && mt.og === t.moTaHoiBanChuaMo, `«${mt.moTa}»`),
        ok(`dat-ban-dong ${hoiBan}: mô tả không hứa gửi yêu cầu / gọi lại`,
           !HUA_FORM[nn].test(mt.moTa) && !HUA_FORM[nn].test(mt.og), mt.moTa.match(HUA_FORM[nn])?.[0]),
        ok(`dat-ban-dong ${hoiBan}: đoạn mở đầu không hứa gửi yêu cầu / gọi lại`,
           !!mt.dan && !HUA_FORM[nn].test(mt.dan), `«${mt.dan}»`),
      );
      const trangChu = duongDanTuongUng('/', nn);
      await page.goto(goc + trangChu, { waitUntil: 'load' });
      const nut = await nutChinhMoDau();
      tot.push(ok(`dat-ban-dong ${trangChu}: nút chính "${t.khamPhaThucDon}", "${t.datBan}" lùi xuống nút phụ (vẫn có kênh để hỏi)`,
        nut?.chu === t.khamPhaThucDon
          && await page.locator(`main a.nut.nut-vien[href="${duongDanTuongUng('/dat-ban', nn)}"]`).count() > 0,
        JSON.stringify(nut)));
      if (tot.includes(false)) await chupLoi(`dat-ban-dong${hoiBan}`);
    }

    // Form vừa đóng (hay đọc lịch hỏng) đúng lúc khách gửi: câu trả lời cho lượt gửi đó — kể cả "không chắc
    // đã ghi" — vẫn phải hiện, không bị thay im lặng bằng "chưa mở hỏi bàn trực tuyến".
    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('day-du');
      // Không bỏ bản nháp (ngày mai, từ nhóm 3) thì trang tự tải khung giờ ngày mai — lượt tải đó có thể tới sau khi
      // form đã đóng, và trang đổi sang thẻ "chưa mở" trước cả lượt gửi đang thử.
      await boBanNhap();
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      await dienForm();
      mayGia.datKichBan('dat-ban-dong');
      await gui();
      const { dan } = await moTaTrang();
      const tot = [
        ok(`dat-ban-dong (đóng giữa chừng) ${hoiBan}: khung lỗi của lượt gửi vẫn hiện`,
           await page.locator('[role="alert"][data-ket-qua]').count() === 1),
        ok(`dat-ban-dong (đóng giữa chừng) ${hoiBan}: KHÔNG có "đã nhận"`, !BAT_KY_DA_NHAN.test(await chuTrang())),
        // Database đã từ chối (form đóng) — chưa ghi gì, nên "bạn chưa gửi được", "chưa mở" là đúng.
        ok(`dat-ban-dong (đóng giữa chừng) ${hoiBan}: database đã từ chối → đoạn mở đầu vẫn nói chưa gửi được`,
           CHUA_GUI_DUOC[nn].test(dan), `«${dan}»`),
        ok(`dat-ban-dong (đóng giữa chừng) ${hoiBan}: database đã từ chối → thẻ vẫn có tiêu đề "chưa mở"`,
           await page.locator('.hb-chua-mo h2').count() === 1),
      ];
      if (tot.includes(false)) await chupLoi(`dat-ban-dong-giua-chung${hoiBan}`);
    }

    // Database sập đúng lúc khách gửi: tao_dat_ban không trả lời (KHÔNG CHẮC đã ghi — lib/xu-ly-form.ts),
    // và trang sau khi gửi cũng không đọc được lịch nên hiện thẻ "chưa mở" thay cho form. Khung lỗi bảo
    // "đừng gửi lại, nhắn Facebook để kiểm tra"; câu nào trên trang nói "bạn chưa gửi được" hay "chưa mở
    // hỏi bàn trực tuyến" cũng cãi khung lỗi — khách tin là chưa gửi và hỏi lại, nhà hàng nhận hai bản.
    // Câu đoạn mở đầu chép tay (chép từ code thì sửa code là kiểm thử đổi theo).
    const DAN_KHONG_CHAC = {
      vi: 'Cách liên hệ Beeftown lúc này ở ngay bên dưới.',
      en: 'Here is how to reach Beeftown for now.',
      ko: '지금 Beeftown에 연락하는 방법은 바로 아래에서 확인해 주세요.',
    };
    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('day-du');
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      await dienForm();
      mayGia.datKichBan('dat-ban-sap');
      await gui();
      const { dan } = await moTaTrang();
      const chuMain = await chuTrang('main');
      const tot = [
        ok(`dat-ban-sap ${hoiBan}: trang sau khi gửi không có form (đúng trạng thái thẻ "chưa mở")`,
           await page.locator('form[data-hoi-ban]').count() === 0),
        ok(`dat-ban-sap ${hoiBan}: khung "KHÔNG CHẮC đã ghi" hiện (role="alert", data-ket-qua="khong-chac")`,
           await page.locator('[role="alert"][data-ket-qua="khong-chac"]').count() === 1),
        ok(`dat-ban-sap ${hoiBan}: đoạn mở đầu là câu trung tính «${DAN_KHONG_CHAC[nn]}»`, dan === DAN_KHONG_CHAC[nn], `«${dan}»`),
        ok(`dat-ban-sap ${hoiBan}: cả trang KHÔNG nói "chưa gửi được" / "chưa mở đặt bàn" (cãi khung "không chắc, đừng gửi lại")`,
           !!chuMain && !CHUA_GUI_DUOC[nn].test(chuMain), chuMain.match(CHUA_GUI_DUOC[nn])?.[0]),
        ok(`dat-ban-sap ${hoiBan}: thẻ không có tiêu đề "chưa mở" (h2), vẫn có nút sang Facebook đã công bố để kiểm tra`,
           await page.locator('.hb-chua-mo h2').count() === 0
             && await page.locator(`.hb-chua-mo a[href="${LIEN_HE_THU.facebook_url}"]`).count() === 1),
        ok(`dat-ban-sap ${hoiBan}: KHÔNG có "đã nhận"`, !BAT_KY_DA_NHAN.test(await chuTrang())),
        ok(`dat-ban-sap ${hoiBan}: gửi một lần → tao_dat_ban một lần (không tự gửi lại)`, (mayGia.dem().tao_dat_ban ?? 0) === 1,
           `${mayGia.dem().tao_dat_ban ?? 0} lần`),
      ];
      if (tot.includes(false)) await chupLoi(`dat-ban-sap${hoiBan}`);
    }
  });

  // =========================================================================
  await nhom(`5 · ${TRANG.length} TRANG × 3 KỊCH BẢN Ở 360 VÀ 1440 PX`, async () => {
    for (const kichBan of ['rong', 'day-du', 'dat-ban-dong']) {
      mayGia.datKichBan(kichBan);
      for (const rong of [360, 1440]) {
        const c = await trinhDuyet.newContext({ viewport: { width: rong, height: rong < 600 ? 740 : 900 } });
        for (const duong of TRANG) {
          const p = await c.newPage();
          const loiJs = [];
          p.on('pageerror', e => loiJs.push(e.message));
          p.on('console', m => { if (m.type() === 'error' && (m.location().url || goc).startsWith(goc)) loiJs.push(m.text()); });
          const r = await p.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
          const kq = await p.evaluate(() => ({ rong: document.documentElement.scrollWidth, khung: innerWidth }));
          const gd = await p.evaluate(doGiaoDien);
          const saiGd = Object.keys(PHEP_DO).flatMap(khoa => (gd[khoa] ?? ['không đo được']).map(c => `[${khoa}] ${c}`));
          const nhan = `${kichBan} ${duong} · ${rong}px`;
          const tot = [
            ok(`${nhan}: HTTP 200`, r?.status() === 200, `HTTP ${r?.status()}`),
            ok(`${nhan}: không tràn ngang`, kq.rong <= kq.khung + 1, `rộng ${kq.rong}px > khung ${kq.khung}px`),
            ok(`${nhan}: không lỗi JavaScript`, loiJs.length === 0, loiJs.slice(0, 3).join(' | ')),
            ok(`${nhan}: thành phần và khung trang đúng quy tắc (${Object.keys(PHEP_DO).length} phép đo của do-giao-dien.mjs)`,
               saiGd.length === 0, saiGd.slice(0, 5).join(' | ')),
          ];
          if (tot.includes(false)) {
            mkdirSync(ANH_LOI, { recursive: true });
            await p.screenshot({ path: join(ANH_LOI, `${kichBan}-${tenTep(duong)}-${rong}.png`), fullPage: true }).catch(() => {});
          }
          await p.close();
        }
        await c.close();
      }
    }
  });

  // =========================================================================
  // Địa chỉ trên trang có hai nguồn: bản công bố trong /noi-bo và, khi chưa công bố, địa chỉ cố định
  // trong mã. Đổi địa chỉ trong /noi-bo mà một chỗ vẫn in bản trong mã thì một trang hiện hai địa chỉ.
  await nhom('7 · ĐỊA CHỈ ĐÃ CÔNG BỐ (dia-chi-cong-bo) TỚI ĐƯỢC MỌI CHỖ IN ĐỊA CHỈ; MÀN ĐẦU BỎ VẾ PHƯỜNG', async () => {
    const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
    const chuCua = async chon => motDong(await page.locator(chon).first().innerText().catch(() => ''));
    const CONG_BO = DIA_CHI_CONG_BO_THU;
    const SAU_TANG = CONG_BO.replace(/^Tầng 3, /, '');                // phần sau "Tầng 3" (diaChiSauTang)
    const MAN_DAU = SAU_TANG.replace(', phường Thử', '');             // màn đầu: bản ngắn, bỏ vế phường
    ok(`Địa chỉ thử "${CONG_BO}" khác địa chỉ cố định trong mã "${DIA_CHI_NHA_HANG}", và có một vế phường để thử`,
       CONG_BO !== DIA_CHI_NHA_HANG && !CONG_BO.includes(DIA_CHI_NHA_HANG) && SAU_TANG !== CONG_BO && MAN_DAU !== SAU_TANG
         && MAN_DAU === '63 Hồ Tùng Mậu, TP. Hồ Chí Minh');
    const jsonLd = () => page.evaluate(() => {
      try { return JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null')?.address ?? null; }
      catch { return null; }
    });

    mayGia.datKichBan('dia-chi-cong-bo');
    for (const nn of NGON_NGU) {
      const t = chu(nn);
      const trangChu = duongDanTuongUng('/', nn);
      await page.goto(goc + trangChu, { waitUntil: 'load' });
      const manDau = await chuCua('main .kmd-dia-chi');
      const khoi = await chuCua('main .lt3 .lt3-dc');
      const chan = await chuCua('footer address p[lang="vi"]');
      const ld = await jsonLd();
      const chuChan = motDong(await chuTrang('footer'));
      const tot = [
        ok(`dia-chi-cong-bo ${trangChu}: màn đầu in "${t.tang3} · ${MAN_DAU}" — bản công bố, đã bỏ vế phường`,
           manDau === `${t.tang3} · ${MAN_DAU}`, manDau),
        ok(`dia-chi-cong-bo ${trangChu}: khối địa chỉ in nguyên bản công bố`, khoi === CONG_BO, khoi),
        ok(`dia-chi-cong-bo ${trangChu}: chân trang in nguyên bản công bố`, chan === CONG_BO, chan),
        ok(`dia-chi-cong-bo ${trangChu}: JSON-LD để cả bản công bố ở streetAddress, không thêm trường phường / thành phố`,
           JSON.stringify(ld) === JSON.stringify({ '@type': 'PostalAddress', streetAddress: CONG_BO, addressCountry: 'VN' }), JSON.stringify(ld)),
        ok(`dia-chi-cong-bo ${trangChu}: nút sao chép địa chỉ chép bản công bố`,
           await page.locator('main [data-sao-chep]').first().getAttribute('data-sao-chep') === CONG_BO),
        ok(`dia-chi-cong-bo ${trangChu}: cả trang không còn in địa chỉ cố định trong mã ("${DIA_CHI_NHA_HANG}")`,
           !motDong(await chuTrang()).includes(DIA_CHI_NHA_HANG)),
        ok(`dia-chi-cong-bo ${trangChu}: dòng địa chỉ pháp nhân không đổi theo bản công bố`, chuChan.includes(PHAP_NHAN.diaChi)),
        ok(`dia-chi-cong-bo ${trangChu}: câu chỉ đường vẫn đi kèm địa chỉ ở màn đầu và chân trang`,
           motDong(await chuTrang('main .kmd-loi-len')) === t.loiLen && chuChan.includes(t.loiLen)),
      ];
      // Câu hỏi thường gặp: mở câu "ở tầng mấy" rồi đọc.
      const cauHoi = page.locator('main details').filter({ hasText: CONG_BO }).first();
      tot.push(ok(`dia-chi-cong-bo ${trangChu}: câu hỏi thường gặp in bản công bố kèm câu chỉ đường`,
        await cauHoi.count() === 1 && motDong(await cauHoi.evaluate(el => { el.open = true; return el.innerText; })).includes(`${CONG_BO}. ${t.loiLen}`)));
      // Menu gọn của đầu trang (từng in "Tầng 3 · …") bỏ ngày 07/12/2026: đầu trang không còn in địa chỉ nào.
      tot.push(ok(`dia-chi-cong-bo ${trangChu}: đầu trang không in địa chỉ (menu gọn đã bỏ; địa chỉ ở khối "Đến Beeftown" của chân trang)`,
        !motDong(await chuTrang('header')).includes(SAU_TANG)));
      if (tot.includes(false)) await chupLoi(`dia-chi-cong-bo${trangChu}`);

      const denBeeftown = duongDanTuongUng('/den-beeftown', nn);
      await page.goto(goc + denBeeftown, { waitUntil: 'load' });
      const tot2 = [
        ok(`dia-chi-cong-bo ${denBeeftown}: khối "Địa chỉ và lối lên" in nguyên bản công bố`, await chuCua('main .lt3 .lt3-dc') === CONG_BO, await chuCua('main .lt3 .lt3-dc')),
        ok(`dia-chi-cong-bo ${denBeeftown}: bước 1 in nguyên bản công bố sau "Địa chỉ đầy đủ"`,
           (await chuCua('main .db-muc:nth-child(1) .db-chu p')).endsWith(CONG_BO), await chuCua('main .db-muc:nth-child(1) .db-chu p')),
        ok(`dia-chi-cong-bo ${denBeeftown}: JSON-LD để cả bản công bố ở streetAddress`, (await jsonLd())?.streetAddress === CONG_BO, JSON.stringify(await jsonLd())),
      ];
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      await page.goto(goc + hoiBan, { waitUntil: 'load' });
      tot2.push(ok(`dia-chi-cong-bo ${hoiBan}: khối địa chỉ bản gọn in nguyên bản công bố`, await chuCua('main .lt3-gon .lt3-dc') === CONG_BO, await chuCua('main .lt3-gon .lt3-dc')));
      if (tot2.includes(false)) await chupLoi(`dia-chi-cong-bo${denBeeftown}`);
    }

    // Gỡ bản công bố (về day-du: dia_chi_hien_thi là null) → trang in lại địa chỉ cố định trong mã, ở cùng các chỗ đó.
    mayGia.datKichBan('day-du');
    await page.goto(goc + '/', { waitUntil: 'load' });
    ok(`day-du /: chưa công bố địa chỉ → khối địa chỉ, chân trang, JSON-LD in địa chỉ cố định "${DIA_CHI_NHA_HANG}"; màn đầu in "${DIA_CHI_MAN_DAU}" (khu vực Quận 1 cũ, không phường)`,
       DIA_CHI_MAN_DAU === '63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM' && await chuCua('main .kmd-dia-chi') === `${chu('vi').tang3} · ${DIA_CHI_MAN_DAU}`
         && await chuCua('main .lt3 .lt3-dc') === DIA_CHI_NHA_HANG && await chuCua('footer address p[lang="vi"]') === DIA_CHI_NHA_HANG
         && DIA_CHI_NHA_HANG.startsWith((await jsonLd())?.streetAddress ?? '?') && !motDong(await chuTrang()).includes('phường Thử'),
       [await chuCua('main .kmd-dia-chi'), await chuCua('main .lt3 .lt3-dc'), await chuCua('footer address p[lang="vi"]'), JSON.stringify(await jsonLd())].join(' | '));
  });

  // =========================================================================
  // Bảng màu chép tay (THUONG-HIEU.md mục 1 và 4) — phép thử không đọc CSS của trang.
  const MAU = { trang: 'rgb(255, 255, 255)', nenNhat: 'rgb(244, 244, 244)', do: 'rgb(189, 0, 0)', doDam: 'rgb(143, 0, 0)' };
  /** Đo ô nhập và nhãn của các form khớp `chon` (chạy TRONG trang). */
  const doO = chon => {
    const TRANG = 'rgb(255, 255, 255)', VIEN = 'rgb(118, 118, 118)';
    const hien = el => { const k = el.getBoundingClientRect(); return el.checkVisibility() && k.width > 0 && k.height > 0; };
    const o = [...document.querySelectorAll(chon)]
      .flatMap(f => [...f.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), select, textarea')])
      .filter(e => hien(e) && !e.closest('[aria-hidden="true"]'));
    const oSai = [], nhanSai = [];
    for (const e of o) {
      const cs = getComputedStyle(e), k = e.getBoundingClientRect(), ten = e.name || e.id;
      // Ô một dòng (chữ, số điện thoại, ngày, ô chọn) cao ĐÚNG 48px — ô ngày của Chromium tự cao thêm 2px nếu
      // không ghim chiều cao, đứng cạnh nút 48px thì lệch nhau. Ô nhiều dòng (textarea) thì từ 48px trở lên.
      if (e.tagName === 'TEXTAREA' ? k.height < 47.5 : Math.abs(k.height - 48) > 0.5) {
        oSai.push(`${ten} (${e.tagName.toLowerCase()}${e.type ? ` ${e.type}` : ''}) cao ${k.height.toFixed(1)}px`);
      }
      if (cs.fontSize !== '16px') oSai.push(`${ten} chữ ${cs.fontSize}`);
      if (cs.backgroundColor !== TRANG) oSai.push(`${ten} nền ${cs.backgroundColor}`);
      if (cs.borderTopColor !== VIEN || cs.borderTopWidth !== '1px') oSai.push(`${ten} viền ${cs.borderTopWidth} ${cs.borderTopColor}`);
      if (e.hasAttribute('placeholder')) nhanSai.push(`${ten} dùng placeholder`);
      // Nhãn: <label for>, hoặc <span> đầu của <label> bọc ngoài ô (form nộp hồ sơ).
      const nhan = (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) || e.closest('label')?.querySelector(':scope > span');
      if (!nhan || !hien(nhan)) { nhanSai.push(`${ten} không có nhãn nhìn thấy`); continue; }
      const co = parseFloat(getComputedStyle(nhan).fontSize);
      if (co < 14 || co > 16) nhanSai.push(`nhãn của ${ten} cỡ ${co}px`);
      if (nhan.getBoundingClientRect().bottom > k.top + 0.5) nhanSai.push(`nhãn của ${ten} không nằm trên ô`);
    }
    return { soO: o.length, coNgay: o.some(e => e.type === 'date'), oSai, nhanSai };
  };

  // =========================================================================
  // Giờ mở cửa (23/11/2026): JSON-LD khai giờ thì khách phải đọc được giờ đó — chân trang và khối "Địa chỉ và lối lên" in cùng
  // khung giờ, cùng hai công tắc. Bộ nhớ 60 giây của gio-mo-cua.ts nằm trong server dev: kịch bản có giờ chạy SAU các kịch bản
  // không có giờ, và "chi nhánh chưa chốt" (cần bỏ bộ nhớ) kiểm ở crm/test/test-cong-khai-seo.mjs nhóm 4c.
  await nhom('7b · GIỜ MỞ CỬA HIỆN TRÊN TRANG: CHỈ KHI CẢ HAI CÔNG TẮC BẬT, CÙNG GIỜ VỚI JSON-LD, KHÔNG THÊM LỜI GỌI DATABASE', async () => {
    const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
    const docGio = () => page.evaluate(() => {
      let ld = null;
      try { ld = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null'); } catch { /* không có */ }
      return {
        chan: [...document.querySelectorAll('footer .ct-gio')].map(e => e.textContent.trim()),
        khoi: [...document.querySelectorAll('main .lt3 .lt3-gio')].map(e => e.textContent.trim()),
        ld: (ld?.openingHoursSpecification ?? []).map(x => `${x.opens}–${x.closes}`),
      };
    });
    const TRANG_GIO = nn => ['/', '/den-beeftown', '/dat-ban'].map(d => duongDanTuongUng(d, nn));

    // Công tắc nội dung tắt (day-du: null; gio-tat: null dù chi nhánh đã chốt): không giờ ở đâu, không gọi database lần hai.
    for (const kb of ['day-du', 'gio-tat']) {
      mayGia.datKichBan(kb);
      const truoc = mayGia.dem().chi_nhanh_cong_khai ?? 0;
      const sai = [];
      for (const nn of NGON_NGU) for (const d of TRANG_GIO(nn)) {
        await page.goto(goc + d, { waitUntil: 'load' });
        const g = await docGio();
        if (g.chan.length || g.khoi.length || g.ld.length) sai.push(`${d}: ${JSON.stringify(g)}`);
      }
      ok(`${kb}: cổng giờ tắt → chân trang, khối địa chỉ, JSON-LD không có giờ nào`, sai.length === 0, sai.slice(0, 2).join(' | '));
      ok(`${kb}: cổng giờ tắt → không một lời gọi chi_nhanh_cong_khai`, (mayGia.dem().chi_nhanh_cong_khai ?? 0) === truoc, `${(mayGia.dem().chi_nhanh_cong_khai ?? 0) - truoc} lời gọi`);
    }

    // Cả hai công tắc bật: giờ do database trả (11:00–14:00, 17:00–23:00), in đúng chữ của từng thứ tiếng.
    mayGia.datKichBan('gio-cong-bo');
    const truoc = mayGia.dem().chi_nhanh_cong_khai ?? 0;
    const MONG = { vi: 'Mở cửa mỗi ngày: 11:00–14:00 và 17:00–23:00', en: 'Open every day: 11:00–14:00 and 17:00–23:00', ko: '매일 영업: 11:00–14:00, 17:00–23:00' };
    let soTrang = 0;
    for (const nn of NGON_NGU) {
      for (const d of TRANG_GIO(nn)) {
        await page.goto(goc + d, { waitUntil: 'load' });
        soTrang++;
        const g = await docGio();
        const coKhoi = !d.includes('dat-ban') && !d.includes('book');   // trang đặt bàn chỉ có bản gọn (không in giờ ở khối)
        ok(`${d}: chân trang có đúng một dòng "${MONG[nn]}"`, JSON.stringify(g.chan.map(motDong)) === JSON.stringify([MONG[nn]]), JSON.stringify(g.chan));
        ok(`${d}: ${coKhoi ? `khối "Địa chỉ và lối lên" có đúng một dòng "${MONG[nn]}"` : 'khối địa chỉ bản gọn không in giờ'}`,
           JSON.stringify(g.khoi.map(motDong)) === JSON.stringify(coKhoi ? [MONG[nn]] : []), JSON.stringify(g.khoi));
        ok(`${d}: JSON-LD khai đúng hai khung đang in trên trang (11:00–14:00, 17:00–23:00)`, JSON.stringify(g.ld) === JSON.stringify(['11:00–14:00', '17:00–23:00']), JSON.stringify(g.ld));
      }
    }
    // Chân trang, khối địa chỉ và JSON-LD cùng một lượt xem → một lần đọc; bộ nhớ 60 giây gánh phần còn lại.
    const goi = (mayGia.dem().chi_nhanh_cong_khai ?? 0) - truoc;
    ok(`Giờ in ở chân trang, khối địa chỉ và JSON-LD cùng một lần đọc mỗi lượt xem: ${soTrang} lượt xem chỉ ${goi} lời gọi chi_nhanh_cong_khai (bộ nhớ 60 giây)`, goi >= 1 && goi <= 2, `${goi} lời gọi`);

    // Không mở ca trưa (0131, quán tạm nghỉ trưa từ 07/12/2026): trang đặt bàn chỉ có khung tối. Lịch đặt bàn đọc mỗi lượt
    // (không qua bộ nhớ 60 giây). Câu giờ ở chân trang và JSON-LD lúc này còn là bản nhớ của gio-cong-bo — phần chỉ ca tối của
    // chúng kiểm ở crm/test/test-cong-khai-seo.mjs nhóm 4c và crm/test/test-dat-ban-ca-trua.mjs (database thật).
    mayGia.datKichBan('gio-khong-trua');
    for (const nn of NGON_NGU) {
      const d = duongDanTuongUng('/dat-ban', nn);
      await page.goto(goc + d, { waitUntil: 'load' });
      const g = await page.evaluate(() => ({
        trua: document.querySelectorAll('#hb-buoi-trua').length,
        toi: document.querySelectorAll('#hb-buoi-toi').length,
        gio: [...document.querySelectorAll('form[data-hoi-ban] input[name="gio"]')].map(e => e.value.slice(0, 5)),
      }));
      ok(`gio-khong-trua ${d}: không nhóm "Buổi trưa", không giờ trưa nào; giờ tối vẫn đủ (17:30…20:00)`,
         g.trua === 0 && g.toi === 1 && g.gio.length > 0 && g.gio.every(x => x >= '17:00') && g.gio[0] === '17:30', JSON.stringify(g));
    }
  });

  // =========================================================================
  // Đến Beeftown theo bản mẫu A6 (07/12/2026): "Ba bước tới bàn" ra khỏi dải đen, bước 1 và 2 là ảnh chụp thật, bước 3 chỉ
  // có chữ tới 12/12/2026 rồi có ảnh tủ thịt thật (quay-tu-thit); hỏi đáp gập sẵn. Bộ câu hỏi và điều kiện hiện từng câu giữ
  // như trang chữ-hiện-sẵn trước đó.
  await nhom('7c · ĐẾN BEEFTOWN: ẢNH THẬT Ở CẢ BA BƯỚC, KHÔNG ẢNH MINH HỌA, HỎI ĐÁP GẬP SẴN ĐÚNG BỘ CÂU', async () => {
    const ALT_VI = [
      'Mặt tiền số 63 Hồ Tùng Mậu nhìn từ bên kia đường, biển đỏ Beeftown ở trên cùng, cửa hàng GS25 ở tầng trệt.',
      'Biển đỏ Beeftown và biển Nhà hàng bò nướng ở hai tầng trên cùng, nhìn từ dưới đường.',
      'Hai tủ mát cửa kính của Beeftown đặt sát bức tường gạch, các ngăn xếp những khay thịt bò.',
    ];
    const CAU = { gio: 'Beeftown mở cửa mấy giờ?', gia: 'Ăn ở Beeftown khoảng bao nhiêu tiền?', len: 'Lên Beeftown bằng lối nào?',
      xe: 'Gửi xe ở đâu?', dat: 'Đặt bàn thế nào?', dau: 'Beeftown này ở đâu?' };
    const BO_CAU = { 'day-du': ['gia', 'len', 'xe', 'dat', 'dau'], 'gio-cong-bo': ['gio', 'gia', 'len', 'xe', 'dat', 'dau'],
      rong: ['gia', 'len', 'xe', 'dau'], 'dat-ban-dong': ['gia', 'len', 'xe', 'dat', 'dau'] };
    const doc7c = () => page.evaluate(() => {
      const gon = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const hd = document.querySelector('main .db-hoi-dap');
      return {
        cau: [...hd.querySelectorAll('.cau-hoi > details > summary')].map(gon),
        dap: [...hd.querySelectorAll('.cau-hoi .tra-loi')].map(gon),
        mo: hd.querySelectorAll('details[open]').length,
        hien: [...hd.querySelectorAll('.tra-loi')].filter(e => e.checkVisibility()).length,
        thapNhat: Math.min(...[...hd.querySelectorAll('summary')].map(e => e.getBoundingClientRect().height)),
        giuCho: document.querySelectorAll('main figcaption, main .chu-thich-anh, main .khung-anh').length,
        chuMain: document.querySelector('main').textContent,
        buoc: [...document.querySelectorAll('main .db-ds > li')].map(li => ({
          the: li.classList.contains('the'),
          hinh: li.querySelectorAll('img, picture, figure, svg').length,
          anh: [...li.querySelectorAll('img')].map(i => ({ alt: i.alt, tai: i.loading, nguon: i.getAttribute('src'),
            rong: i.getAttribute('width'), cao: i.getAttribute('height') })),
        })),
      };
    });

    for (const [kb, bo] of Object.entries(BO_CAU)) {
      mayGia.datKichBan(kb);
      for (const nn of NGON_NGU) {
        const duong = duongDanTuongUng('/den-beeftown', nn);
        await page.goto(goc + duong, { waitUntil: 'load' });
        const h = await doc7c();
        const tot = [
          ok(`${kb} ${duong}: hỏi đáp đúng ${bo.length} câu như trước${nn === 'vi' ? ', đúng chữ và thứ tự' : ''}`,
             nn === 'vi' ? JSON.stringify(h.cau) === JSON.stringify(bo.map(k => CAU[k])) : h.cau.length === bo.length, JSON.stringify(h.cau)),
          ok(`${kb} ${duong}: câu hỏi đóng sẵn — không câu trả lời nào đang hiện; mỗi hàng bấm cao ≥ 56px`,
             h.cau.length > 0 && h.mo === 0 && h.hien === 0 && h.thapNhat >= 55.5, `mở ${h.mo}, hiện ${h.hien}, hàng thấp nhất ${h.thapNhat}px`),
          ok(`${kb} ${duong}: không ảnh minh họa, không nhãn "${chu(nn).anhMinhHoa}", không hình giữ chỗ nào trên trang`,
             h.giuCho === 0 && !h.chuMain.includes(chu(nn).anhMinhHoa), `${h.giuCho} nhãn / hình giữ chỗ`),
        ];
        if (kb === 'day-du') {
          const [b1, b2, b3] = h.buoc;
          tot.push(
            ok(`${duong}: ba bước là ba thẻ; mỗi bước một ảnh chụp thật (tu-ben-kia-duong, bien-hieu, quay-tu-thit; tải lười, giữ chỗ bằng width/height)`,
               h.buoc.length === 3 && h.buoc.every(b => b.the) && [b1, b2, b3].every(b => b.anh.length === 1 && b.anh[0].tai === 'lazy' && +b.anh[0].rong > 0 && +b.anh[0].cao > 0)
                 && b1.anh[0].nguon.startsWith('/anh/tu-ben-kia-duong-4x3-') && b2.anh[0].nguon.startsWith('/anh/bien-hieu-4x3-')
                 && b3.anh[0].nguon.startsWith('/anh/quay-tu-thit-4x3-'), JSON.stringify(h.buoc)),
            ok(`${duong}: alt ba ảnh ${nn === 'vi' ? 'đúng từng chữ' : 'có chữ, khác nhau, không gạch ngang'}`,
               nn === 'vi' ? JSON.stringify([b1?.anh[0]?.alt, b2?.anh[0]?.alt, b3?.anh[0]?.alt]) === JSON.stringify(ALT_VI)
                 : [b1, b2, b3].every(b => (b?.anh[0]?.alt ?? '').length > 30 && !/[–—-]/.test(b.anh[0].alt)) && new Set([b1, b2, b3].map(b => b.anh[0].alt)).size === 3,
               `${b1?.anh[0]?.alt} · ${b2?.anh[0]?.alt} · ${b3?.anh[0]?.alt}`),
          );
        }
        if (nn === 'vi' && kb !== 'rong') {
          const dat = h.dap[bo.indexOf('dat')] ?? '';
          const mong = kb === 'dat-ban-dong'
            ? 'Bạn báo cho Beeftown ngày, giờ và số người. Nhà hàng kiểm tra rồi liên hệ để xác nhận — bàn chỉ được giữ sau khi nhà hàng xác nhận với bạn.'
            : 'Bạn gửi yêu cầu ở trang Đặt bàn. Nhà hàng kiểm tra tình trạng bàn rồi liên hệ để xác nhận. Bàn chỉ được giữ sau khi nhà hàng xác nhận với bạn.';
          tot.push(ok(`${kb} ${duong}: câu trả lời đặt bàn đúng bản của trạng thái form, vẫn kèm dòng hotline`, dat.startsWith(mong) && dat.includes('Cần hỏi nhanh? Gọi hotline:'), dat));
        }
        if (nn === 'vi') tot.push(ok(`${kb} ${duong}: câu giá "Khoảng 300.000 đến 500.000 đ/người."`, h.dap[bo.indexOf('gia')] === 'Khoảng 300.000 đến 500.000 đ/người.', h.dap[bo.indexOf('gia')]));
        if (tot.includes(false)) await chupLoi(`den-beeftown-${kb}-${nn}`);
      }
    }

    mayGia.datKichBan('day-du');
    await page.goto(goc + '/den-beeftown', { waitUntil: 'load' });
    // Mở bằng chuột và bằng bàn phím: <details> của trình duyệt, không cần mã.
    const cauDau = page.locator('main .db-hoi-dap summary').first();
    await cauDau.click();
    const moChuot = await page.locator('main .db-hoi-dap details[open] .tra-loi').first().isVisible();
    await cauDau.press('Enter');
    const dongPhim = await page.locator('main .db-hoi-dap details[open]').count() === 0;
    ok('/den-beeftown: câu hỏi mở bằng bấm, đóng lại bằng phím Enter', moChuot && dongPhim, `mở ${moChuot}, đóng ${dongPhim}`);
    const khongJs = await trinhDuyet.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const trangKhongJs = await khongJs.newPage();
    await trangKhongJs.goto(goc + '/den-beeftown', { waitUntil: 'load' });
    await trangKhongJs.locator('main .db-hoi-dap summary').first().click();
    ok('/den-beeftown khi tắt JavaScript: vẫn mở được câu hỏi', await trangKhongJs.locator('main .db-hoi-dap details[open] .tra-loi').first().isVisible());
    await khongJs.close();

    // Ba bước trên nền sáng: nền kem của trang, thẻ trắng, mọi chữ ≥ 4,5 : 1.
    const mauBuoc = await page.evaluate(() => {
      const so = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
      const doSang = m => { const [r, g, b] = m.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const khoi = document.querySelector('main .db-buoc');
      const chu = [...khoi.querySelectorAll('.hieu, h2, h3, p, .db-so')].map(e => {
        const nen = getComputedStyle(e.closest('.the') ?? khoi).backgroundColor;
        const [a, b] = [doSang(so(getComputedStyle(e).color)), doSang(so(nen))].sort((x, y) => y - x);
        return { chu: e.textContent.trim().slice(0, 20), tp: (a + 0.05) / (b + 0.05) };
      });
      return { nen: getComputedStyle(khoi).backgroundColor, the: [...khoi.querySelectorAll('.db-muc')].map(e => getComputedStyle(e).backgroundColor), chu };
    });
    ok('/den-beeftown: ba bước trên nền kem rgb(250, 244, 234), thẻ trắng', mauBuoc.nen === 'rgb(250, 244, 234)' && mauBuoc.the.length === 3 && mauBuoc.the.every(m => m === 'rgb(255, 255, 255)'), `${mauBuoc.nen} · ${mauBuoc.the.join(' ')}`);
    ok('/den-beeftown: chữ của khối ba bước đạt tương phản ≥ 4,5 : 1', mauBuoc.chu.length >= 11 && mauBuoc.chu.every(c => c.tp >= 4.5),
       mauBuoc.chu.filter(c => c.tp < 4.5).map(c => `${c.chu} ${c.tp.toFixed(2)}`).join(' | ') || `${mauBuoc.chu.length} đoạn chữ`);

    // Tiêu đề trang, mô tả và dữ liệu cấu trúc không đổi theo đợt này; hỏi đáp không được chép vào dữ liệu cấu trúc.
    const seo = await page.evaluate(() => ({
      title: document.title,
      moTa: document.querySelector('meta[name="description"]')?.content,
      chinhTac: document.querySelector('link[rel="canonical"]')?.href,
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n'),
    }));
    ok('/den-beeftown: tiêu đề, mô tả, canonical giữ nguyên; dữ liệu cấu trúc không có FAQPage / Question',
       seo.title === 'Beeftown | quán nướng Hàn Quốc 63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM'
         && seo.moTa === 'Beeftown là quán nướng Hàn Quốc ở tầng 3, 63 Hồ Tùng Mậu, Quận 1 cũ, TP.HCM. Lối vào riêng ngay cạnh GS25, đi thang máy lên tầng 3.'
         && seo.chinhTac === 'https://beeftown.vn/den-beeftown' && seo.ld.includes('"Restaurant"') && !/FAQPage|"Question"/.test(seo.ld),
       JSON.stringify({ ...seo, ld: seo.ld.length }));
  });

  await nhom('8 · THÀNH PHẦN CỦA FORM Ở 390 VÀ 1440 PX: Ô NHẬP, Ô CHỌN GIỜ, THẺ, CÂU LỖI', async () => {
    for (const rong of [390, 1440]) {
      await page.setViewportSize({ width: rong, height: 900 });
      const doTheoQuyTac = async nhan => {
        // Con trỏ còn nằm ở chỗ vừa bấm trên trang trước: đưa nó ra góc, không thì nút nằm dưới con trỏ đứng yên ở
        // màu "di chuột" và bị đo nhầm. Chuyển màu về màu thường (180ms) thì doGiaoDien tự chờ xong (choDungYen).
        await page.mouse.move(0, 0);
        const gd = await page.evaluate(doGiaoDien);
        return Object.entries(PHEP_DO).map(([khoa, ten]) =>
          ok(`${nhan}: ${ten}`, gd[khoa]?.length === 0, (gd[khoa] ?? ['không đo được']).slice(0, 4).join(' | ')));
      };

      mayGia.datKichBan('day-du');
      for (const nn of NGON_NGU) {
        const hoiBan = duongDanTuongUng('/dat-ban', nn);
        // Bản nháp các nhóm trước để lại (họ tên, giờ đã chọn — giữ 15 phút) sẽ điền sẵn form: xóa rồi mới mở
        // trang, để form ở đúng trạng thái của một khách vừa tới.
        await page.goto(goc + hoiBan, { waitUntil: 'load' });
        await page.evaluate(k => sessionStorage.removeItem(k), KHOA_LUU);
        await page.goto(goc + hoiBan, { waitUntil: 'load' });
        const nhan = `${hoiBan} · ${rong}px`;
        const tot = await doTheoQuyTac(nhan);
        // Ô lịch nằm sau nút "Ngày khác", dịp và ghi chú trong phần "Thông tin thêm" (bố cục 07/12/2026): mở cả hai như
        // khách rồi mới đo đủ năm ô.
        if (await page.locator('[data-ngay-nhanh="khac"]').count()) await page.locator('[data-ngay-nhanh="khac"]').click();
        if (await page.locator('details.hb-them:not([open]) > summary').count()) await page.locator('details.hb-them > summary').click();
        const o = await page.evaluate(doO, 'form[data-hoi-ban], form[data-doi-ngay]');
        tot.push(ok(`${nhan}: ${o.soO} ô nhập, ô chọn — ô một dòng (kể cả ô ngày) cao đúng 48px, chữ 16px, nền trắng, viền 1px #767676`,
          o.soO >= 5 && o.coNgay && o.oSai.length === 0, `${o.coNgay ? '' : 'không thấy ô ngày · '}${o.oSai.slice(0, 4).join(' | ')}`));
        tot.push(ok(`${nhan}: mỗi ô có nhãn 14–16px đặt trên ô, không ô nào dùng placeholder thay nhãn`,
          o.nhanSai.length === 0, o.nhanSai.slice(0, 4).join(' | ')));
        // Thẻ form là thẻ .the của khung trang: trắng trên nền kem (07/12/2026; trước đó xám nhạt #F4F4F4).
        const nenThe = await page.locator('.hb-the').first().evaluate(el => getComputedStyle(el).backgroundColor);
        tot.push(ok(`${nhan}: thẻ form nền trắng (thẻ .the của khung trang), không còn xám nhạt #F4F4F4`, nenThe === MAU.trang, nenThe));

        const chip = page.locator('form[data-hoi-ban] .hb-chip-o:has(input:not([disabled]))').first();
        const doChip = () => chip.locator('span').evaluate(sp => {
          const cs = getComputedStyle(sp);
          return { nen: cs.backgroundColor, chu: cs.color, cao: sp.getBoundingClientRect().height, co: cs.fontSize };
        });
        const truoc = await doChip();
        await chip.click();
        await page.evaluate(choDungYen);   // ô đổi màu trong 180ms: đọc khi đã đổi xong, không chờ cứng
        const sau = await doChip();
        tot.push(ok(`${nhan}: ô giờ cao ≥ 48px, chữ 16px; chưa chọn nền trắng, đang chọn nền đỏ chữ trắng`,
          truoc.cao >= 47.5 && truoc.co === '16px' && truoc.nen === MAU.trang && sau.nen === MAU.do && sau.chu === MAU.trang,
          JSON.stringify({ truoc, sau })));

        // Gửi khi họ tên và số điện thoại còn trống: lỗi bằng chữ, sát ô, màu #8F0000 — đọc màu khi trang đã đứng yên.
        await nutGui().click();
        await page.evaluate(choDungYen);
        const loi = await page.evaluate(() => ({
          cau: [...document.querySelectorAll('form[data-hoi-ban] .loi-o')].filter(p => !p.hidden)
            .map(p => ({ chu: p.textContent.trim(), mau: getComputedStyle(p).color })),
          vien: [...document.querySelectorAll('form[data-hoi-ban] :is(input, select, textarea)[aria-invalid="true"]')]
            .map(e => getComputedStyle(e).borderTopColor),
          tieuDiem: (() => {
            const a = document.activeElement, cs = getComputedStyle(a);
            return { ten: a.getAttribute('name'), vong: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 };
          })(),
        }));
        tot.push(ok(`${nhan}: gửi thiếu họ tên và số điện thoại → 2 câu lỗi bằng chữ màu #8F0000, 2 ô sai viền #8F0000`,
          loi.cau.length === 2 && loi.cau.every(c => c.chu.length > 5 && c.mau === MAU.doDam)
            && loi.vien.length === 2 && loi.vien.every(v => v === MAU.doDam), JSON.stringify(loi)));
        tot.push(ok(`${nhan}: tiêu điểm vào ô sai đầu tiên (họ tên), vòng focus nhìn thấy (≥ 2px)`,
          loi.tieuDiem.ten === 'ho_ten' && loi.tieuDiem.vong, JSON.stringify(loi.tieuDiem)));
        tot.push(ok(`${nhan}: form báo lỗi vẫn giữ màu nền trong bảng 22/10/2026, không tràn ngang`,
          (await page.evaluate(doGiaoDien)).nenTrongBang.length === 0
            && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)));
        if (tot.includes(false)) await chupLoi(`thanh-phan${hoiBan}-${rong}`);
      }

      mayGia.datKichBan('tuyen-dung-mo');
      for (const nn of NGON_NGU) {
        const tuyenDung = duongDanTuongUng('/tuyen-dung', nn);
        await page.goto(goc + tuyenDung, { waitUntil: 'load' });
        const nhan = `tuyen-dung-mo ${tuyenDung} · ${rong}px`;
        if (!ok(`${nhan}: có thẻ vị trí thật và form nộp hồ sơ`,
                await page.locator('form.form-nop').count() === 1 && await page.locator('.the.vi-tri').count() === 2)) {
          await chupLoi(`thanh-phan${tuyenDung}-${rong}`);
          continue;
        }
        const tot = await doTheoQuyTac(nhan);
        const o = await page.evaluate(doO, 'form.form-nop');
        tot.push(ok(`${nhan}: ${o.soO} ô nhập, ô chọn — ô một dòng cao đúng 48px, chữ 16px, nền trắng, viền 1px #767676`,
          o.soO >= 6 && o.oSai.length === 0, o.oSai.slice(0, 4).join(' | ')));
        tot.push(ok(`${nhan}: mỗi ô có nhãn 14–16px đặt trên ô, không ô nào dùng placeholder thay nhãn`,
          o.nhanSai.length === 0, o.nhanSai.slice(0, 4).join(' | ')));
        if (tot.includes(false)) await chupLoi(`thanh-phan${tuyenDung}-${rong}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  // Form nộp hồ sơ cùng khuôn với form hỏi bàn (rà soát nợ kỹ thuật 11/10/2026): chặn bấm đúp, lượt gửi
  // KHÔNG CHẮC không mời gửi lại (không dựng form dưới câu "đừng gửi lại"), database từ chối thì quay về
  // đúng vị trí đã chọn và điền lại chữ đã gõ, file CV quá 5MB báo sát ô trước khi gửi.
  await nhom('9 · FORM NỘP HỒ SƠ: BẤM ĐÚP, MẤT MẠNG, DATABASE TỪ CHỐI, CV QUÁ 5MB', async () => {
    const UNG_VIEN = { ho_ten: 'Ứng Viên Thử', sdt: '0912345680', vi_tri: 'SANH-THU' };
    const KHOA_UT = 'bt-ung-tuyen';
    const nutNop = () => page.locator('form.form-nop [type="submit"]').first();
    async function dienHoSo() {
      await page.selectOption('form.form-nop select[name="vi_tri"]', UNG_VIEN.vi_tri);
      await page.fill('form.form-nop [name="ho_ten"]', UNG_VIEN.ho_ten);
      await page.fill('form.form-nop [name="sdt"]', UNG_VIEN.sdt);
      await page.locator('form.form-nop input[name="dong_y"]').check({ force: true });
    }
    async function moTrang(duong) {
      await page.goto(goc + duong, { waitUntil: 'load' });
      await page.evaluate(k => sessionStorage.removeItem(k), KHOA_UT);
      await page.goto(goc + duong, { waitUntil: 'load' });
    }
    async function guiHoSo() {
      const sau = page.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
      await nutNop().click();
      await sau;
      await page.waitForLoadState('networkidle').catch(() => {});
      await cho(300);
    }

    for (const nn of NGON_NGU) {
      const tuyenDung = duongDanTuongUng('/tuyen-dung', nn);

      // --- Bấm đúp khi database trả lời chậm: đúng một lượt nộp ---------------------------------
      for (const cach of ['bấm đúp', 'bấm lần hai sau 0,3 giây']) {
        mayGia.datKichBan('tuyen-dung-mo', { cham: 1500 });
        await moTrang(tuyenDung);
        await dienHoSo();
        await nutNop().scrollIntoViewIfNeeded();
        const hop = await nutNop().boundingBox();
        const [x, y] = [hop.x + hop.width / 2, hop.y + hop.height / 2];
        await page.evaluate(k => {
          sessionStorage.removeItem(k);
          document.querySelector('form.form-nop')?.addEventListener('submit', () => {
            if (sessionStorage.getItem(k)) return;
            const b = document.querySelector('form.form-nop [type="submit"]');
            sessionStorage.setItem(k, JSON.stringify(b && { tat: b.disabled, ban: b.getAttribute('aria-busy'), chu: b.textContent.trim() }));
          });
        }, KHOA_NUT);
        // Không có gì chặn lần bấm thứ hai thì trình duyệt hủy lượt chuyển trang đầu (ERR_ABORTED):
        // bắt lại để phép thử báo đỏ ở các kiểm tra dưới, không làm sập cả lượt chạy.
        const sau = page.waitForNavigation({ waitUntil: 'load', timeout: 30000 })
          .catch(() => page.waitForLoadState('load'));
        if (cach === 'bấm đúp') await page.mouse.dblclick(x, y);
        else { await page.mouse.click(x, y); await cho(300); await page.mouse.click(x, y); }
        await sau;
        await page.waitForLoadState('networkidle').catch(() => {});
        const nut = await page.evaluate(k => {
          const v = sessionStorage.getItem(k);
          sessionStorage.removeItem(k);
          try { return JSON.parse(v ?? 'null'); } catch { return { loi: v }; }
        }, KHOA_NUT).catch(e => ({ loi: e.message }));
        await cho(1000);
        const dem = mayGia.dem().nop_ho_so_ung_tuyen ?? 0;
        const chu_ = await chuTrang();
        const nhan = `${tuyenDung} nộp hồ sơ (${cach})`;
        const tot = [
          ok(`${nhan}: đang gửi thì nút bị khóa, aria-busy="true", chữ "${DANG_GUI[nn]}"`,
             nut?.tat === true && nut?.ban === 'true' && nut?.chu.includes(DANG_GUI[nn]), JSON.stringify(nut)),
          ok(`${nhan}: nop_ho_so_ung_tuyen được gọi ĐÚNG MỘT lần`, dem === 1, `${dem} lần`),
          ok(`${nhan}: trang sau có thẻ "đã nhận" kèm mã hồ sơ`,
             await page.locator('[data-ket-qua="da-nhan"]').count() === 1 && /BT-UV-2610-/.test(chu_) && CHU_DA_NHAN[nn].test(chu_), chu_.slice(0, 200)),
          ok(`${nhan}: không có chữ "thành công"/"success"/"성공", không chữ cấm`,
             !CHU_THANH_CONG.test(chu_) && timChuoiCam(chu_).length === 0, chu_.match(CHU_THANH_CONG)?.[0]),
          ok(`${nhan}: tiêu điểm ở thẻ "đã nhận"; bản giữ tạm bị xóa`,
             await page.evaluate(() => document.activeElement?.getAttribute('data-ket-qua')) === 'da-nhan'
               && await page.evaluate(k => sessionStorage.getItem(k), KHOA_UT) === null),
        ];
        if (tot.includes(false)) await chupLoi(`ho-so-bam-hai-lan${tuyenDung}-${cach === 'bấm đúp' ? 'dup' : 'cach'}`);
      }

      // --- Mạng đứt giữa lượt gửi: KHÔNG CHẮC — không dựng lại form, không mời nộp -------------
      mayGia.datKichBan('tuyen-dung-dut');
      await moTrang(tuyenDung);
      await dienHoSo();
      await guiHoSo();
      {
        const chuMain = await chuTrang('main');
        const nhan = `tuyen-dung-dut ${tuyenDung}`;
        const tot = [
          ok(`${nhan}: khung "KHÔNG CHẮC đã ghi" hiện (role="alert", data-ket-qua="khong-chac")`,
             await page.locator('[role="alert"][data-ket-qua="khong-chac"]').count() === 1),
          ok(`${nhan}: KHÔNG dựng form nộp hồ sơ dưới câu "đừng gửi lại"`, await page.locator('form.form-nop').count() === 0),
          ok(`${nhan}: không nút "Nộp hồ sơ" ở đầu trang, không nút "Ứng tuyển vị trí này" trên thẻ`,
             await page.locator('main a.nut[href="#nop-ho-so"]').count() === 0 && await page.locator('.td-nut-the').count() === 0),
          ok(`${nhan}: vẫn có nút sang Facebook đã công bố để kiểm tra`,
             await page.locator(`#nop-ho-so a[href="${LIEN_HE_THU.facebook_url}"]`).count() === 1),
          ok(`${nhan}: KHÔNG có "đã nhận" / "received" / "접수되었"`, !BAT_KY_DA_NHAN.test(chuMain), chuMain.match(BAT_KY_DA_NHAN)?.[0]),
          ok(`${nhan}: tiêu điểm ở khung "không chắc"; bản giữ tạm bị xóa (gửi lại không còn là một cú bấm)`,
             await page.evaluate(() => document.activeElement?.getAttribute('data-ket-qua')) === 'khong-chac'
               && await page.evaluate(k => sessionStorage.getItem(k), KHOA_UT) === null),
          ok(`${nhan}: gửi một lần → nop_ho_so_ung_tuyen một lần (không tự gửi lại)`, (mayGia.dem().nop_ho_so_ung_tuyen ?? 0) === 1,
             `${mayGia.dem().nop_ho_so_ung_tuyen ?? 0} lần`),
        ];
        if (tot.includes(false)) await chupLoi(`tuyen-dung-dut${tuyenDung}`);
      }

      // --- Database từ chối (chưa ghi gì): quay về đúng vị trí, điền lại chữ đã gõ ---------------
      mayGia.datKichBan('tuyen-dung-loi');
      await moTrang(tuyenDung);
      await dienHoSo();
      await guiHoSo();
      {
        const o = await page.evaluate(() => ({
          vi_tri: document.querySelector('form.form-nop select[name="vi_tri"]')?.value ?? null,
          ho_ten: document.querySelector('form.form-nop [name="ho_ten"]')?.value ?? null,
          sdt: document.querySelector('form.form-nop [name="sdt"]')?.value ?? null,
          dong_y: document.querySelector('form.form-nop input[name="dong_y"]')?.checked ?? null,
        }));
        const khung = await chuTrang('[data-ket-qua="loi"]');
        const cau = nn === 'vi' ? 'Vị trí này đã hết hạn nhận hồ sơ' : cauLoiDatabase('Vị trí này đã hết hạn nhận hồ sơ', nn, '(câu chung)');
        const nhan = `tuyen-dung-loi ${tuyenDung}`;
        const tot = [
          ok(`${nhan}: câu từ chối của database hiện trong khung lỗi, đúng thứ tiếng ("${cau}")`, khung.includes(cau), khung.slice(0, 200)),
          ok(`${nhan}: URL quay về ?vi_tri=${UNG_VIEN.vi_tri}#nop-ho-so`,
             new URL(page.url()).searchParams.get('vi_tri') === UNG_VIEN.vi_tri && new URL(page.url()).hash === '#nop-ho-so', page.url()),
          ok(`${nhan}: vị trí, họ tên, số điện thoại đã chọn / đã gõ được điền lại; ô đồng ý KHÔNG tích sẵn`,
             o.vi_tri === UNG_VIEN.vi_tri && o.ho_ten === UNG_VIEN.ho_ten && o.sdt === UNG_VIEN.sdt && o.dong_y === false, JSON.stringify(o)),
          ok(`${nhan}: KHÔNG có "đã nhận"`, !BAT_KY_DA_NHAN.test(await chuTrang('main'))),
        ];
        if (tot.includes(false)) await chupLoi(`tuyen-dung-loi${tuyenDung}`);
      }

      // --- File CV lớn hơn 5MB: báo sát ô, không gửi ------------------------------------------
      mayGia.datKichBan('tuyen-dung-mo');
      await moTrang(tuyenDung);
      await dienHoSo();
      await page.setInputFiles('form.form-nop input[name="cv"]', {
        name: 'CV-qua-lon.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024 + 1024, 0x25),
      });
      await nutNop().click();
      await cho(800);
      {
        const loiCv = await page.evaluate(() => {
          const p = document.querySelector('form.form-nop [data-loi="cv"]');
          const o = document.querySelector('form.form-nop input[name="cv"]');
          return { hien: !!p && !p.hidden, chu: p?.textContent?.trim() ?? '', mau: p ? getComputedStyle(p).color : '',
                   sai: o?.getAttribute('aria-invalid'), tieuDiem: document.activeElement?.getAttribute('name') };
        });
        const nhan = `CV quá 5MB ${tuyenDung}`;
        const tot = [
          ok(`${nhan}: không gửi (nop_ho_so_ung_tuyen 0 lần, vẫn ở trang form)`,
             (mayGia.dem().nop_ho_so_ung_tuyen ?? 0) === 0 && await page.locator('form.form-nop').count() === 1),
          ok(`${nhan}: câu lỗi sát ô CV, màu #8F0000, nói 5MB; ô CV aria-invalid, tiêu điểm vào ô CV`,
             loiCv.hien && /5MB/.test(loiCv.chu) && loiCv.mau === MAU.doDam && loiCv.sai === 'true' && loiCv.tieuDiem === 'cv',
             JSON.stringify(loiCv)),
          ok(`${nhan}: nút gửi không bị khóa (gửi được sau khi chọn file khác)`,
             await nutNop().evaluate(b => !b.disabled && b.getAttribute('aria-busy') !== 'true')),
        ];
        if (tot.includes(false)) await chupLoi(`cv-qua-lon${tuyenDung}`);
      }
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  // Màn đầu trang chủ có ba trạng thái theo khóa ngay_khai_truong: chưa có ngày, sắp mở ("Đón bạn từ …"),
  // đã mở ("Mở cửa từ …"). CI không có database nên trinh-duyet.mjs chỉ thấy trạng thái đầu; hai trạng thái
  // sau là thứ khách thấy thật quanh ngày mở. Dòng trạng thái thử dài hai câu: ô trạng thái cao hơn cặp
  // địa chỉ + câu chỉ đường — đúng lúc hàng thông tin dễ lệch nhất.
  await nhom('10 · MÀN ĐẦU TRANG CHỦ THEO NGÀY KHAI TRƯƠNG: CHƯA CÓ NGÀY, SẮP MỞ (sap-mo), ĐÃ MỞ (da-mo) Ở 390, 900, 1024, 1440 PX', async () => {
    const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
    const homNay = homNayVn();
    const TRANG_THAI = [['day-du', null], ['sap-mo', ngaySapMoThu()], ['da-mo', NGAY_DA_MO_THU]];
    ok(`Ngày thử: sap-mo ${ngaySapMoThu()} sau hôm nay ${homNay} (giờ Việt Nam), da-mo ${NGAY_DA_MO_THU} đã qua; dòng trạng thái thử dài hai câu`,
       ngaySapMoThu() > homNay && NGAY_DA_MO_THU <= homNay
         && Object.values(TRANG_THAI_THU).every(c => (c.match(/[.!?](\s|$)/g) ?? []).length === 2 && timChuoiCam(c).length === 0));
    for (const rong of [390, 900, 1024, 1440]) {
      await page.setViewportSize({ width: rong, height: rong < 600 ? 844 : 900 });
      for (const [kichBan, ngay] of TRANG_THAI) {
        mayGia.datKichBan(kichBan);
        for (const nn of NGON_NGU) {
          const t = chu(nn);
          const duong = duongDanTuongUng('/', nn);
          const nhan = `${kichBan} ${duong} · ${rong}px`;
          const r = await page.goto(goc + duong, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const kq = await page.evaluate(() => {
            const chon = c => document.querySelector(`main .kmd ${c}`);
            const [tin, dc, loiLen, ngayMo, trangThai] = ['.kmd-thong-tin', '.kmd-dia-chi', '.kmd-loi-len', '.kmd-ngay', '.kmd-trang-thai'].map(chon);
            const chu = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
            const soDong = el => {
              if (!el) return 0;
              const vung = document.createRange(); vung.selectNodeContents(el);
              const dinh = [];
              for (const o of vung.getClientRects()) if (o.width >= 1 && !dinh.some(d => Math.abs(d - o.top) < 6)) dinh.push(o.top);
              return dinh.length;
            };
            const khop = tin?.getBoundingClientRect();
            return {
              khe: dc && loiLen ? loiLen.getBoundingClientRect().top - dc.getBoundingClientRect().bottom : null,
              loiLen: chu(loiLen), ngay: ngayMo ? chu(ngayMo) : null, trangThai: chu(trangThai),
              dongNgay: soDong(ngayMo?.querySelector('strong')), dongCaNgay: soDong(ngayMo),
              tran: tin ? [...tin.children].filter(e => { const k = e.getBoundingClientRect(); return k.left < khop.left - 1 || k.right > khop.right + 1 || k.right > innerWidth; }).map(e => e.className) : ['không thấy hàng thông tin'],
              rongTrang: document.documentElement.scrollWidth, khung: innerWidth,
            };
          });
          // Như nhóm 8: con trỏ còn nằm ở chỗ nhóm trước vừa bấm — đưa ra góc, không thì nút nằm dưới con trỏ bị đo ở
          // màu "di chuột". Chuyển màu về màu thường thì doGiaoDien tự chờ xong (choDungYen), không chờ cứng.
          await page.mouse.move(0, 0);
          const gd = await page.evaluate(doGiaoDien);
          const saiGd = Object.keys(PHEP_DO).flatMap(khoa => (gd[khoa] ?? ['không đo được']).map(c => `[${khoa}] ${c}`));
          const ngayMong = ngay ? `${ngay <= homNay ? t.moCuaTu : t.donBanTu} ${dinhDangNgay(ngay, nn)}` : null;
          const tot = [
            ok(`${nhan}: HTTP 200, không cuộn ngang, không ô nào của hàng thông tin tràn khung`,
               r?.status() === 200 && kq.rongTrang <= kq.khung + 1 && kq.tran.length === 0,
               `HTTP ${r?.status()}, rộng ${kq.rongTrang}px / khung ${kq.khung}px, tràn: ${kq.tran.join(', ') || 'không'}`),
            ok(ngayMong ? `${nhan}: dòng ngày ghi "${ngayMong}"` : `${nhan}: chưa công bố ngày → không có dòng ngày`, kq.ngay === ngayMong, String(kq.ngay)),
            ok(`${nhan}: ${kichBan === 'day-du' ? 'chưa công bố câu trạng thái → không có dòng trạng thái (không câu dự phòng)' : 'dòng trạng thái là câu hai câu đã công bố'}`,
               kq.trangThai === (TRANG_THAI_THU[kichBan] ?? ''), kq.trangThai),
            ok(`${nhan}: câu chỉ đường nguyên văn, dính ngay dưới dòng địa chỉ (cách đáy địa chỉ −10 đến 8px)`,
               kq.loiLen === t.loiLen && kq.khe !== null && kq.khe >= -10 && kq.khe <= 8, `cách ${kq.khe?.toFixed(1)}px · «${kq.loiLen}»`),
            ok(`${nhan}: thành phần và khung trang đúng quy tắc (${Object.keys(PHEP_DO).length} phép đo của do-giao-dien.mjs)`,
               saiGd.length === 0, saiGd.slice(0, 5).join(' | ')),
          ];
          if (ngay) {
            tot.push(ok(`${nhan}: ngày nằm trên một dòng${rong >= 900 ? ', cả dòng "… từ <ngày>" cũng một dòng' : ''}`,
              kq.dongNgay === 1 && (rong < 900 || kq.dongCaNgay === 1), `ngày ${kq.dongNgay} dòng, cả dòng ${kq.dongCaNgay} dòng`));
          }
          if (tot.includes(false)) await chupLoi(`man-dau-${kichBan}-${tenTep(duong)}-${rong}`);
        }
      }
    }
    // 23/11/2026 — trang chạy như nhà hàng đang hoạt động: ngày khai trương đã qua mà chủ không công bố câu trạng thái →
    // màn đầu ghi "Mở cửa từ …", không có dòng trạng thái nào (không câu "đang chuẩn bị đón bạn"), thẻ mô tả là câu nền.
    mayGia.datKichBan('da-mo-chua-doi-cau');
    for (const nn of NGON_NGU) {
      const t = chu(nn);
      const duong = duongDanTuongUng('/', nn);
      await page.goto(goc + duong, { waitUntil: 'load' });
      const kq = await page.evaluate(() => ({
        ngay: (document.querySelector('main .kmd .kmd-ngay')?.textContent ?? '').replace(/\s+/g, ' ').trim(),
        coTrangThai: !!document.querySelector('main .kmd .kmd-trang-thai'),
        chuManDau: (document.querySelector('main .kmd')?.innerText ?? '').replace(/\s+/g, ' '),
        moTa: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      }));
      ok(`da-mo-chua-doi-cau ${duong}: dòng "${t.moCuaTu} ${dinhDangNgay(NGAY_DA_MO_THU, nn)}" và không có dòng trạng thái nào`,
         kq.ngay === `${t.moCuaTu} ${dinhDangNgay(NGAY_DA_MO_THU, nn)}` && !kq.coTrangThai, JSON.stringify(kq).slice(0, 300));
      ok(`da-mo-chua-doi-cau ${duong}: thẻ mô tả là câu nền`, kq.moTa === t.moTaNgan, kq.moTa);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  // Trang Thực đơn sau khi Khánh bật thực đơn chốt 01/12/2026 (migration 0129). Ba phần là ba tab: bấm từng tab như
  // khách, cuộn cho ảnh lazy của phần vừa mở tải xong, rồi đo.
  await nhom('11 · THỰC ĐƠN ĐÃ CÔNG BỐ (BẢN MẪU A): TỪNG MÓN Ở ĐÚNG KHỐI, GIÁ, ẢNH VUÔNG, CHIP, TẤM CHI TIẾT, KHÔNG JAVASCRIPT, DÒNG CHUNG ẢNH MINH HỌA, MỌI BỀ RỘNG', async () => {
    // Khối của từng món trên trang (bản mẫu A, 07/12/2026): mỗi nhóm món và nhóm gọi thêm (Bộ sốt) một khối id
    // "nhom-<mã nhóm>"; đồ uống chung khối "do-uong"; bò tại quầy ở khối cuối "bo-tai-quay".
    const KHOI_CUA_NHOM = { 'bo-tai-quay': 'bo-tai-quay', 'do-uong-signature': 'do-uong', bia: 'do-uong',
      'khong-con': 'do-uong', 'nuoc-ngot': 'do-uong', 'nuoc-suoi': 'do-uong' };
    const khoiCua = m => KHOI_CUA_NHOM[m.nhom] ?? `nhom-${m.nhom}`;
    // Dòng chung thay nhãn trên từng ảnh món (Khánh 07/12/2026) — chép tay.
    const GHI_ANH = { vi: 'Ảnh món là ảnh minh họa.', en: 'Dish photos are for illustration.', ko: '요리 사진은 연출 이미지예요.' };
    // Mười bốn ảnh quán chụp và khung hình video bánh gạo (12/12/2026) là ảnh thật: chỉ chúng thì không cần dòng chung.
    const ANH_THAT_CUA_QUAN = ['mon-menu-tartare', 'mon-menu-caesar', 'mon-menu-salad-bo', 'mon-menu-com-trung-ca', 'mon-menu-com-tron-han',
      'mon-menu-com-chien', 'mon-menu-mi-y-bulgogi', 'mon-menu-mi-y-bo-bam', 'mon-menu-mien-xao', 'mon-menu-mi-lanh', 'mon-menu-canh-kimchi',
      'mon-menu-canh-tuong-dau', 'mon-menu-khoai-tay', 'mon-menu-banh-gao', 'mon-menu-canh-mala'];

    /** Cuộn hết trang cho ảnh lazy tải xong, về đầu; trả về mọi thứ cần đo của trang Thực đơn. */
    const docTrang = p => p.evaluate(async () => {
      // Chờ bằng hoạt cảnh rỗng, không setTimeout: trang TẮT JavaScript không chạy hẹn giờ nào (xem choDungYen của
      // do-giao-dien.mjs), mà Animation.finished vẫn về.
      const cho = ms => document.documentElement.animate([], { duration: ms }).finished;
      const cao = document.documentElement.scrollHeight;
      for (let y = 0; y < cao; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await cho(50); }
      for (let i = 0; i < 100; i++) {
        const dangCho = [...document.querySelectorAll('.td figure.anh img')].filter(a => a.checkVisibility() && !(a.complete && a.naturalWidth > 0));
        if (!dangCho.length) break;
        await cho(100);
      }
      scrollTo({ top: 0, behavior: 'instant' });
      const khoiCuaPt = e => e.closest('.td-khoi')?.id ?? '';
      const anhCua = f => {
        if (!f) return null;
        const i = f.querySelector('img'), k = f.getBoundingClientRect();
        return { src: i?.getAttribute('src') ?? '', alt: i?.getAttribute('alt') ?? '', nhan: !!f.querySelector('figcaption'),
          daVe: !!i?.complete && (i?.naturalWidth ?? 0) > 0, vuong: Math.abs(k.width - k.height) <= 1 };
      };
      const mon = [
        ...[...document.querySelectorAll('.tdo')].map(x => ({ loai: 'o', ten: (x.querySelector('[data-td-o-ten]')?.textContent ?? '').trim(),
          chu: x.innerText + '\n' + (x.querySelector('[data-td-o-them]')?.textContent ?? ''), chuHien: x.innerText,
          khoi: khoiCuaPt(x), anh: anhCua(x.querySelector('figure.anh')) })),
        ...[...document.querySelectorAll('.td-sot-hang')].map(x => ({ loai: 'sot', ten: (x.querySelector('.td-sot-ten')?.textContent ?? '').trim(),
          chu: x.innerText, chuHien: x.innerText, khoi: khoiCuaPt(x), anh: anhCua(x.querySelector('figure.anh')) })),
        ...[...document.querySelectorAll('.td-nhom .mon')].map(x => ({ loai: 'dong', ten: (x.querySelector('.mon-ten')?.textContent ?? '').trim(),
          chu: x.innerText, chuHien: x.innerText, khoi: khoiCuaPt(x), anh: anhCua(x.querySelector('figure.anh')) })),
      ];
      const khoi = [...document.querySelectorAll('.td > .td-khoi')];
      return {
        khoi: khoi.map(k => k.id),
        h2: Object.fromEntries(khoi.map(k => [k.id, (k.querySelector('h2')?.textContent ?? '').trim()])),
        cau: Object.fromEntries(khoi.filter(k => /^nhom-/.test(k.id)).map(k => [k.id, k.querySelector('.td-nhom-cau')?.textContent.trim() ?? null])),
        chip: [...document.querySelectorAll('nav.td-chip a')].map(a => ({ dich: (a.getAttribute('href') ?? '').replace(/^#/, ''), chu: a.textContent.trim() })),
        nhanChip: document.querySelector('nav.td-chip')?.getAttribute('aria-label') ?? null,
        mon,
        ghiAnh: [...document.querySelectorAll('[data-td-ghi-anh]')].map(e => ({ chu: e.textContent.trim(), hien: e.checkVisibility(), khoi: khoiCuaPt(e) })),
        // Ảnh tải ngay: ảnh của trang (/anh/, không tính logo SVG của đầu trang) không lazy, hoặc fetchpriority cao
        // (ảnh của tấm chi tiết chỉ có khi tấm mở).
        taiNgay: [...document.querySelectorAll('img')].filter(i => !i.closest('dialog, template') && (i.getAttribute('src') ?? '').startsWith('/anh/'))
          .filter(i => i.getAttribute('loading') !== 'lazy' || i.getAttribute('fetchpriority') === 'high').map(i => i.getAttribute('src') ?? ''),
        oDauCoAnh: document.querySelector('.tdo-co-anh img')?.getAttribute('src') ?? null,
        nutMo: document.querySelectorAll('.tdo-mo').length,
        soO: document.querySelectorAll('.tdo').length,
        giaPhanTu: document.querySelectorAll('.tdo-gia, .td-sot-gia, .mon-gia').length,
        giaDung: [...document.querySelectorAll('.tdo-gia, .td-sot-gia, .mon-gia')].every(g => g.children.length === 1 && g.firstElementChild.matches('span[data-tien]')
          && /^\d{1,3}(?:\.\d{3})+ đ$/.test(g.textContent.trim())),
        jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent),
        tran: document.documentElement.scrollWidth - innerWidth,
      };
    });
    /** Mọi đối tượng "@type" trong các khối JSON-LD (đi cả @graph); null nếu một khối không đọc được. */
    const kieuJsonLd = khoi => {
      try {
        const kieu = [];
        const di = x => { if (Array.isArray(x)) x.forEach(di); else if (x && typeof x === 'object') { if (x['@type']) kieu.push(x['@type']); Object.values(x).forEach(di); } };
        khoi.forEach(k => di(JSON.parse(k)));
        return kieu.flat();
      } catch { return null; }
    };

    // hong: tấm chi tiết không khởi động được dù có JavaScript — 'khong-dialog' (trình duyệt không có showModal) hay
    // 'script-tam-loi' (script của tấm ném lỗi trước khi gắn nút). Khi đó ô phải hiện sẵn chi tiết như khi tắt JavaScript.
    const LOI_THU_TAM = 'thử: script tấm chi tiết hỏng';
    const thu = async ({ kichBan, nn, rong, monMong, kiemThem = () => [], khongJs = false, hong = null }) => {
      mayGia.datKichBan(kichBan);
      const c = await trinhDuyet.newContext({ viewport: { width: rong, height: rong < 600 ? 800 : 900 }, javaScriptEnabled: !khongJs });
      if (hong === 'khong-dialog') await c.addInitScript(() => { delete HTMLDialogElement.prototype.showModal; });
      if (hong === 'script-tam-loi') {
        await c.addInitScript(loi => {
          const goc = Object.getOwnPropertyDescriptor(HTMLTemplateElement.prototype, 'content').get;
          Object.defineProperty(HTMLTemplateElement.prototype, 'content', {
            configurable: true,
            get() { if (this.hasAttribute('data-td-tam-mau')) throw new Error(loi); return goc.call(this); },
          });
        }, LOI_THU_TAM);
      }
      const chiTietTrongO = khongJs || !!hong;
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      const duong = duongDanTuongUng('/thuc-don', nn);
      const nhan = `${kichBan} ${duong} · ${rong}px${khongJs ? ' · TẮT JAVASCRIPT' : ''}${hong ? ` · ${hong === 'khong-dialog' ? 'KHÔNG showModal' : 'SCRIPT TẤM LỖI'}` : ''}`;
      try {
        await p.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
        await p.mouse.move(0, 0);
        const kq = await docTrang(p);
        const tot = [];
        // Phép đo giao diện cần JavaScript của trang đo (evaluate chạy được cả khi trang tắt JavaScript).
        const gd = await p.evaluate(doGiaoDien);
        const saiGd = Object.keys(PHEP_DO).flatMap(khoa => (gd[khoa] ?? ['không đo được']).map(x => `[${khoa}] ${x}`));
        tot.push(ok(`${nhan}: không cuộn ngang, đủ ${Object.keys(PHEP_DO).length} phép đo của do-giao-dien.mjs`, kq.tran <= 1 && saiGd.length === 0,
          [kq.tran > 1 ? `tràn ${kq.tran}px` : '', ...saiGd.slice(0, 4)].filter(Boolean).join(' | ')));

        // Khối và chip: các nhóm có món (món ăn rồi Bộ sốt) → Đồ uống → Bò tại quầy; chip đúng các khối, đúng thứ tự,
        // chữ chip của nhóm là tên nhóm; không có món nào thì khối giới thiệu "mon-an".
        const nhomMong = [...new Set(monMong.map(khoiCua).filter(k => /^nhom-/.test(k)))];
        const khoiNhom = kq.khoi.slice(0, -2);
        tot.push(ok(`${nhan}: các khối ${monMong.length ? 'đúng các nhóm có món' : '"mon-an" (giới thiệu)'} → do-uong → bo-tai-quay; Bộ sốt sau mọi nhóm món ăn`,
          kq.khoi.at(-2) === 'do-uong' && kq.khoi.at(-1) === 'bo-tai-quay'
            && (monMong.length ? JSON.stringify([...khoiNhom].sort()) === JSON.stringify([...nhomMong].sort()) : JSON.stringify(khoiNhom) === '["mon-an"]')
            && (!khoiNhom.includes('nhom-goi-them') || khoiNhom.at(-1) === 'nhom-goi-them'),
          kq.khoi.join(' → ')));
        tot.push(ok(`${nhan}: hàng chip "${kq.nhanChip}" trỏ đúng ${kq.khoi.length} khối theo thứ tự, chip của nhóm ghi tên nhóm`,
          JSON.stringify(kq.chip.map(x => x.dich)) === JSON.stringify(kq.khoi) && kq.chip.every(x => x.chu && (!/^nhom-/.test(x.dich) || x.chu === kq.h2[x.dich])),
          kq.chip.map(x => `${x.dich}: ${x.chu}`).join(' | ')));

        // Từng món: đúng tên, đúng khối; ảnh (nếu có trong ANH_CUA_MON) đúng file, vuông, alt là tên món, không nhãn
        // trên ảnh; đồ uống và món không có ảnh thì không ảnh; mô tả; giá đúng (bò tại quầy không bao giờ giá); món
        // sống có nhãn Món sống nhìn thấy và câu cảnh báo (trong ô, hoặc trong tấm chi tiết khi có JavaScript).
        for (const m of monMong) {
          const the = kq.mon.find(x => x.ten === m.ten[nn]);
          const a = ANH_CUA_MON[m.ma];
          const sai = !the ? ['không thấy món'] : [
            the.khoi !== khoiCua(m) ? `ở khối ${the.khoi}, cần ${khoiCua(m)}` : '',
            ...(a ? [!the.anh ? 'thiếu ảnh' : !the.anh.src.includes(`/anh/${a}-1x1-`) ? `ảnh ${the.anh.src}` : '',
              the.anh && the.anh.alt !== m.ten[nn] ? `alt «${the.anh?.alt}» — cần đúng tên món` : '',
              the.anh?.nhan ? 'có nhãn trên ảnh — trang Thực đơn ghi một dòng chung' : '',
              the.anh && !the.anh.vuong ? 'ảnh không vuông' : '', the.anh && !the.anh.daVe ? 'ảnh chưa tải về' : '']
              : [the.anh ? 'món không có trong ANH_CUA_MON mà có ảnh' : '']),
            m.moTa && !the.chu.includes(m.moTa[nn]) ? 'thiếu mô tả' : '',
            chiTietTrongO && m.moTa && !the.chuHien.includes(m.moTa[nn]) ? 'tấm chi tiết không chạy mà mô tả không hiện trong ô' : '',
            the.loai === 'o' && !chiTietTrongO && m.moTa && the.chuHien.includes(m.moTa[nn]) ? 'tấm chi tiết chạy mà mô tả vẫn hiện trong ô' : '',
            m.nhom === 'bo-tai-quay' ? (/\d{1,3}(?:\.\d{3})+ đ/.test(the.chu) ? 'bò tại quầy có giá' : '')
              : m.gia != null && !the.chu.includes(dinhDangGia(m.gia)) ? `thiếu giá ${dinhDangGia(m.gia)}` : '',
            m.laMonSong && !(thuong(the.chuHien).includes(thuong(NHAN_MON.monSong[nn])) && the.chu.includes(m.canhBao[nn])) ? 'món sống thiếu nhãn hoặc câu cảnh báo' : '',
            chiTietTrongO && m.laMonSong && !the.chuHien.includes(m.canhBao[nn]) ? 'tấm chi tiết không chạy mà câu cảnh báo không hiện trong ô' : '',
            the.loai === 'o' && !chiTietTrongO && m.laMonSong && the.chuHien.includes(m.canhBao[nn]) ? 'tấm chi tiết chạy mà câu cảnh báo vẫn hiện trong ô' : '',
          ].filter(Boolean);
          tot.push(ok(`${nhan} · ${m.ma} «${m.ten[nn]}»: đúng khối ${khoiCua(m)}${a ? ', ảnh vuông, alt là tên món, không nhãn trên ảnh' : ', không ảnh'}${m.laMonSong ? ', nhãn Món sống và câu cảnh báo' : ''}`,
            sai.length === 0, sai.join(' · ')));
        }
        tot.push(ok(`${nhan}: đúng ${monMong.length} món, không món lạ`, kq.mon.length === monMong.length, `thấy ${kq.mon.length}: ${kq.mon.map(x => x.ten).filter(t => !monMong.some(m => m.ten[nn] === t)).join(', ')}`));
        // Câu dưới tên nhóm: đúng chữ CAU_NHOM (Bộ sốt: câu gọi thêm của trang); nhóm không có trong CAU_NHOM thì không câu nào.
        for (const [idNhom, cau] of Object.entries(kq.cau)) {
          const ma = idNhom.replace(/^nhom-/, '');
          if (ma === 'goi-them') continue;
          const mong = CAU_NHOM[ma]?.[nn] ?? null;
          tot.push(ok(`${nhan} · nhóm ${ma}: ${mong ? `câu dưới tên nhóm «${mong}»` : 'không có câu dưới tên nhóm'}`, cau === mong, `thấy «${cau}»`));
        }
        tot.push(ok(`${nhan}: mọi phần tử giá chỉ chứa một <span data-tien> dạng "239.000 đ"`, kq.giaDung, `${kq.giaPhanTu} phần tử`));

        // Dòng chung "Ảnh món là ảnh minh họa.": có ảnh món minh họa thì đúng một dòng, nhìn thấy, ở khối cuối có ảnh;
        // không có thì không dòng nào.
        const coMinhHoa = kq.mon.some(x => x.anh && !ANH_THAT_CUA_QUAN.some(id => x.anh.src.includes(`/anh/${id}-`)));
        const khoiCuoiCoAnh = kq.khoi.filter(id => kq.mon.some(x => x.anh && x.khoi === id)).at(-1);
        tot.push(ok(coMinhHoa ? `${nhan}: đúng MỘT dòng "${GHI_ANH[nn]}", nhìn thấy, ở khối cuối có ảnh (${khoiCuoiCoAnh})`
          : `${nhan}: không ảnh món nào → không dòng "${GHI_ANH[nn]}"`,
          coMinhHoa ? kq.ghiAnh.length === 1 && kq.ghiAnh[0].chu === GHI_ANH[nn] && kq.ghiAnh[0].hien && kq.ghiAnh[0].khoi === khoiCuoiCoAnh : kq.ghiAnh.length === 0,
          JSON.stringify(kq.ghiAnh)));
        // Một ảnh tải ngay: ảnh của ô món đầu tiên có ảnh; không ảnh thì không ảnh nào tải ngay.
        tot.push(ok(`${nhan}: ${kq.oDauCoAnh ? 'đúng một ảnh tải ngay — ảnh của ô món đầu tiên có ảnh' : 'không ảnh nào tải ngay'}`,
          kq.oDauCoAnh ? kq.taiNgay.length === 1 && kq.taiNgay[0] === kq.oDauCoAnh : kq.taiNgay.length === 0, kq.taiNgay.join(', ')));
        // Nút mở tấm chi tiết: có JavaScript thì mỗi ô một nút; tắt JavaScript thì không nút nào (không nút chết),
        // chữ của tấm nằm sẵn trong ô.
        tot.push(ok(chiTietTrongO ? `${nhan}: không nút mở tấm chi tiết nào (không nút chết)` : `${nhan}: mỗi ô món một nút mở tấm chi tiết`,
          chiTietTrongO ? kq.nutMo === 0 : kq.nutMo === kq.soO, `${kq.nutMo} nút / ${kq.soO} ô`));
        const kieu = kieuJsonLd(kq.jsonLd);
        tot.push(ok(`${nhan}: JSON-LD đọc được; ${monMong.length ? 'có' : 'không có'} Menu`, kieu !== null && kieu.includes('Menu') === monMong.length > 0, JSON.stringify(kieu)));

        const chuCaTrang = await p.locator('main').first().innerText().catch(() => '');
        const cam = timChuoiCam(boGiaDaDuyet(chuCaTrang));
        tot.push(
          ok(`${nhan}: ngoài giá đã duyệt, KHÔNG một số tiền nào, không chữ cấm`, cam.length === 0, cam.map(x => x.tim_thay).join(' · ')),
          hong === 'script-tam-loi'
            ? ok(`${nhan}: lỗi JavaScript duy nhất là lỗi giả của phép thử`, loiJs.length > 0 && loiJs.every(x => x.includes(LOI_THU_TAM)), loiJs.slice(0, 3).join(' | '))
            : ok(`${nhan}: không lỗi JavaScript`, loiJs.length === 0, loiJs.slice(0, 3).join(' | ')),
          ...kiemThem(chuCaTrang),
        );
        if (tot.includes(false)) {
          mkdirSync(ANH_LOI, { recursive: true });
          await p.screenshot({ path: join(ANH_LOI, `thuc-don-${kichBan}-${nn}-${rong}${khongJs ? '-khong-js' : ''}${hong ? `-${hong}` : ''}.png`), fullPage: true }).catch(() => {});
        }
      } finally {
        await c.close();
      }
    };

    // Tấm chi tiết món: mở bằng nút của ô (món sống F03: có ảnh, mô tả, cảnh báo), giữ focus trong tấm, trang phía sau
    // không cuộn, đúng một ảnh (chỉ tải lúc mở); đóng bằng Escape, bấm nền, nút Đóng và nút quay lại của trình duyệt —
    // lần nào focus cũng về đúng nút đã mở, địa chỉ trang không đổi.
    const thuTam = async ({ nn, rong, giamChuyenDong = false }) => {
      mayGia.datKichBan('day-du');
      const c = await trinhDuyet.newContext({ viewport: { width: rong, height: rong < 600 ? 800 : 900 }, reducedMotion: giamChuyenDong ? 'reduce' : 'no-preference' });
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      const duong = duongDanTuongUng('/thuc-don', nn);
      const nhan = `tấm chi tiết ${duong} · ${rong}px${giamChuyenDong ? ' · GIẢM CHUYỂN ĐỘNG' : ''}`;
      const m = MON_MAU.find(x => x.laMonSong && ANH_CUA_MON[x.ma] && x.moTa);
      const idAnh = ANH_CUA_MON[m.ma];
      try {
        await p.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
        const diaChi = p.url();
        const nut = p.locator('.tdo').filter({ has: p.locator('[data-td-o-ten]', { hasText: m.ten[nn] }) }).locator('.tdo-mo');
        const dangMo = () => p.evaluate(() => !!document.querySelector('dialog.td-tam[open]'));
        const focusVeNut = () => p.evaluate(ten => document.activeElement?.matches('.tdo-mo') && document.activeElement.textContent.trim() === ten, m.ten[nn]);
        // Nhóm mong đợi trong tấm: tên nhóm của lưới chứa ô (data-td-nhom), cũng là h2 của khối.
        const nhomMong = await p.evaluate(ten => [...document.querySelectorAll('.tdo')].find(o => o.querySelector('[data-td-o-ten]')?.textContent.trim() === ten)
          ?.closest('[data-td-nhom]')?.getAttribute('data-td-nhom') ?? null, m.ten[nn]);
        // Cuộn tới ô rồi chờ mạng lặng: ảnh lazy của các ô khác tải xong trước khi đếm — từ đây ảnh mới nào cũng là của tấm.
        await nut.scrollIntoViewIfNeeded();
        await p.waitForLoadState('networkidle').catch(() => {});
        // Lặng = số tệp /anh/ đã tải đứng yên 600ms (tối đa 8 giây).
        await p.evaluate(async () => {
          const dem = () => performance.getEntriesByType('resource').filter(e => e.name.includes('/anh/')).length;
          let truoc = -1, yen = 0;
          for (let i = 0; i < 80 && yen < 6; i++) { const n = dem(); yen = n === truoc ? yen + 1 : 0; truoc = n; await new Promise(r => setTimeout(r, 100)); }
        });
        const anhTruoc = await p.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => /\/anh\//.test(n)));
        const mo = async () => { await nut.scrollIntoViewIfNeeded(); await nut.click(); await p.waitForSelector('dialog.td-tam[open]'); await p.waitForTimeout(350); };
        await mo();
        // Chuyển động lúc mở: tấm và nền mờ (::backdrop — quy tắc chung *, *::before, *::after của chung.css không chạm
        // tới) có animation; người dùng chọn giảm chuyển động thì cả hai không có.
        const hoatCanh = await p.evaluate(() => {
          const d = document.querySelector('dialog.td-tam[open]');
          return { tam: getComputedStyle(d).animationName, nen: getComputedStyle(d, '::backdrop').animationName };
        });
        ok(giamChuyenDong ? `${nhan}: giảm chuyển động → tấm và nền mờ không animation` : `${nhan}: tấm và nền mờ có animation lúc mở`,
          giamChuyenDong ? hoatCanh.tam === 'none' && hoatCanh.nen === 'none' : hoatCanh.tam !== 'none' && hoatCanh.nen !== 'none',
          JSON.stringify(hoatCanh));
        const tam = await p.evaluate(async () => {
          const d = document.querySelector('dialog.td-tam[open]');
          const anh = [...d.querySelectorAll('img')];
          for (let i = 0; i < 60 && anh[0] && !(anh[0].complete && anh[0].naturalWidth > 0); i++) await new Promise(r => setTimeout(r, 100));
          const hop = d.querySelector('.td-tam-anh')?.getBoundingClientRect();
          const dong = d.querySelector('.td-tam-dong button');
          const tenId = d.getAttribute('aria-labelledby');
          return {
            modal: d.matches(':modal'), chu: d.innerText, nhom: d.querySelector('[data-td-tam-nhom]')?.textContent.trim() ?? '',
            ten: tenId ? document.getElementById(tenId)?.textContent.trim() ?? '' : '',
            soAnh: anh.length, src: anh[0]?.currentSrc ?? '', daVe: !!anh[0]?.complete && (anh[0]?.naturalWidth ?? 0) > 0,
            tiLe: hop ? hop.width / hop.height : 0, focusTrong: d.contains(document.activeElement),
            cuon: getComputedStyle(document.documentElement).overflow, caoDong: dong?.getBoundingClientRect().height ?? 0,
            chuDong: dong?.textContent.trim() ?? '',
            anhMoi: performance.getEntriesByType('resource').map(e => e.name).filter(n => /\/anh\//.test(n)),
          };
        });
        const anhMoi = tam.anhMoi.filter(n => !anhTruoc.includes(n));
        ok(`${nhan}: mở tấm của «${m.ten[nn]}» — modal, tên (aria-labelledby), nhóm «${nhomMong}», giá, mô tả, nhãn Món sống, câu cảnh báo`,
           tam.modal && tam.ten === m.ten[nn] && tam.nhom === nhomMong && tam.chu.includes(dinhDangGia(m.gia)) && tam.chu.includes(m.moTa[nn])
             && thuong(tam.chu).includes(thuong(NHAN_MON.monSong[nn])) && tam.chu.includes(m.canhBao[nn]), tam.chu.slice(0, 200));
        ok(`${nhan}: đúng một ảnh trong tấm, khung 4:3, đã tải; lúc mở chỉ tải ảnh của chính món này`,
           tam.soAnh === 1 && tam.src.includes(`/anh/${idAnh}-1x1-`) && tam.daVe && Math.abs(tam.tiLe - 4 / 3) < 0.02
             && anhMoi.every(n => n.includes(`/anh/${idAnh}-1x1-`)), `${tam.soAnh} ảnh · ${tam.src} · tỷ lệ ${tam.tiLe.toFixed(3)} · tải thêm: ${anhMoi.join(', ')}`);
        ok(`${nhan}: focus vào trong tấm, trang phía sau không cuộn (html overflow hidden), nút "${tam.chuDong}" cao ${tam.caoDong.toFixed(0)}px ≥ 48px`,
           tam.focusTrong && tam.cuon === 'hidden' && tam.caoDong >= 47.5, `focus trong ${tam.focusTrong}, overflow ${tam.cuon}`);
        let giuFocus = true;
        for (let i = 0; i < 6; i++) {
          await p.keyboard.press('Tab');
          if (!await p.evaluate(() => document.querySelector('dialog.td-tam[open]')?.contains(document.activeElement) ?? false)) { giuFocus = false; break; }
        }
        ok(`${nhan}: Tab sáu lần — focus vẫn trong tấm`, giuFocus);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(350);
        ok(`${nhan}: Escape đóng tấm, focus về nút đã mở, địa chỉ trang không đổi`, !await dangMo() && await focusVeNut() && p.url() === diaChi, p.url());
        await mo();
        await p.mouse.click(4, 4);
        await p.waitForTimeout(350);
        ok(`${nhan}: bấm nền đóng tấm, focus về nút đã mở`, !await dangMo() && await focusVeNut() && p.url() === diaChi);
        await mo();
        await p.locator('dialog.td-tam[open] .td-tam-dong button').click();
        await p.waitForTimeout(350);
        ok(`${nhan}: nút Đóng đóng tấm, focus về nút đã mở`, !await dangMo() && await focusVeNut() && p.url() === diaChi);
        await mo();
        await p.goBack();
        await p.waitForTimeout(350);
        ok(`${nhan}: nút quay lại của trình duyệt đóng tấm, vẫn ở trang Thực đơn, focus về nút đã mở`,
           !await dangMo() && await focusVeNut() && p.url() === diaChi && await p.evaluate(() => getComputedStyle(document.documentElement).overflow !== 'hidden'), p.url());
        ok(`${nhan}: không lỗi JavaScript`, loiJs.length === 0, loiJs.slice(0, 3).join(' | '));
      } catch (e) {
        ok(`${nhan}: chạy được đến cuối`, false, e.message);
        mkdirSync(ANH_LOI, { recursive: true });
        await p.screenshot({ path: join(ANH_LOI, `thuc-don-tam-${nn}-${rong}.png`) }).catch(() => {});
      } finally {
        await c.close();
      }
    };

    const CO_DAY_DU = [[320, 'vi'], [360, 'vi'], [390, 'vi'], [430, 'vi'], [768, 'vi'], [1024, 'vi'], [1440, 'vi'],
      [390, 'en'], [1440, 'en'], [390, 'ko'], [1440, 'ko']];
    for (const [rong, nn] of CO_DAY_DU) {
      // Dữ liệu giả day-du: 33 món của thực đơn chốt 01/12/2026 — mọi món phải hiện ở đúng khối, đúng giá.
      await thu({ kichBan: 'day-du', nn, rong, monMong: MON_MAU });
    }
    for (const [rong, nn] of [[390, 'vi'], [1440, 'vi'], [390, 'en'], [390, 'ko']]) await thuTam({ nn, rong });
    await thuTam({ nn: 'vi', rong: 390, giamChuyenDong: true });
    // Tắt JavaScript: chữ của tấm chi tiết (mô tả, cảnh báo) nằm sẵn trong ô, không nút nào chết, chip vẫn là link.
    for (const [rong, nn] of [[390, 'vi'], [1440, 'en'], [390, 'ko']]) await thu({ kichBan: 'day-du', nn, rong, monMong: MON_MAU, khongJs: true });
    // Có JavaScript mà tấm không khởi động được (trình duyệt cũ không có showModal; script của tấm lỗi): ô hiện sẵn chi
    // tiết như khi tắt JavaScript, không nút chết.
    for (const [rong, nn, hong] of [[390, 'vi', 'khong-dialog'], [1440, 'en', 'khong-dialog'], [390, 'vi', 'script-tam-loi'], [390, 'ko', 'script-tam-loi']]) {
      await thu({ kichBan: 'day-du', nn, rong, monMong: MON_MAU, hong });
    }
    // Chưa công bố món nào: không ảnh món nào nên không dòng chung, không Menu JSON-LD, khối Bò tại quầy vẫn có.
    for (const [rong, nn] of [[390, 'vi'], [390, 'en'], [1440, 'ko']]) await thu({ kichBan: 'rong', nn, rong, monMong: [] });
    for (const [rong, nn] of [[390, 'vi'], [1440, 'vi'], [390, 'en'], [1440, 'ko']]) {
      const coCon = MON_MAU.filter(m => m.coCon);
      await thu({
        kichBan: 'khong-con-tat', nn, rong, monMong: MON_MAU.filter(m => !m.coCon),
        kiemThem: chuDoc => [
          ok(`khong-con-tat ${duongDanTuongUng('/thuc-don', nn)} · ${rong}px: công tắc đồ uống có cồn tắt → không ly signature, không bia, không nhãn "${NHAN_MON.coCon[nn]}", không dòng luật rượu`,
             !coCon.some(m => chuDoc.includes(m.ten[nn])) && !thuong(chuDoc).includes(thuong(NHAN_MON.coCon[nn])) && !chuDoc.includes(chu(nn).luatRuou),
             coCon.filter(m => chuDoc.includes(m.ten[nn])).map(m => m.ten[nn]).join(', ')),
        ],
      });
    }
    for (const [rong, nn] of [[320, 'vi'], [360, 'vi'], [390, 'vi'], [768, 'vi'], [1024, 'vi'], [1440, 'vi'], [390, 'ko'], [1440, 'ko'], [390, 'en']]) {
      await thu({ kichBan: 'thuc-don-thu-suc', nn, rong, monMong: [...MON_MAU, ...MON_THU_SUC] });
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  // Trang Mua thịt về khi đã nối database — khách đặt thẳng trên website (0113). Supabase giả trả menu thử MENU_THU
  // (giá THỬ) theo kịch bản mua-thit-* và ghi đơn (tao_don_mua_thit). Đơn mong đợi tính bằng CHÍNH lib của trang
  // (don-mua-thit.ts); câu "đã nhận" đọc từ dat-hang-mua-thit.ts. "Hiện / không hiện" đo bằng isVisible().
  // Câu cạnh nút Đặt hàng (Khánh giao 16/11/2026, hồ sơ thông báo website thương mại điện tử): ba link, chép tay.
  const LINK_DAT_HANG = {
    vi: [['/quyen-rieng-tu', 'Quyền riêng tư'], ['/dieu-khoan', 'Điều khoản'], ['/doi-tra-hoan-tien', 'Đổi trả và hoàn tiền']],
    en: [['/en/privacy', 'Privacy'], ['/en/terms', 'Terms'], ['/en/returns', 'Returns and refunds']],
    ko: [['/ko/privacy', '개인정보 처리방침'], ['/ko/terms', '이용약관'], ['/ko/returns', '교환·환불']],
  };
  const CAU_CHINH_SACH = {
    vi: { duoi: 'Xem Quyền riêng tư, Điều khoản, Đổi trả và hoàn tiền.' },
    en: { duoi: 'See Privacy, Terms, Returns and refunds.' },
    ko: { duoi: '자세한 내용: 개인정보 처리방침, 이용약관, 교환·환불.' },
  };
  await nhom('12 · MUA THỊT VỀ: CHỌN GÓI, ĐẶT HÀNG, BẤM ĐÚP, TẮT JAVASCRIPT, DATABASE TỪ CHỐI, MẤT MẠNG, BỀ RỘNG', async () => {
    const ba = (vi, en, ko) => ({ vi, en, ko });
    const TAM_HET = ba('Tạm hết ở quầy', 'Sold out at the counter for now', '지금은 매장에 재고가 없어요');
    const TU = ba('Từ', 'From', '최저');
    // Đợt 3: cỡ gói dưới giá, dòng gu, cách dùng trong hộp, dải ba điều (chưa cài VNPay — máy thử không có bí mật VNPay).
    const SO_CO = { goi: ba(n => `${n} cỡ gói`, n => `${n} pack sizes`, n => `팩 크기 ${n}가지`), hop: ba(n => `${n} cỡ hộp`, n => `${n} box sizes`, n => `통 크기 ${n}가지`) };
    const THEM = ba('Thêm', 'Add', '담기');
    const GU_LA = ba('Gu:', 'Taste:', '맛:');
    const CACH_DUNG = ba('Cách dùng:', 'How to use:', '드시는 방법:');
    const BA_DIEU = ba(['Giao tận nơi', 'Trả khi nhận hàng', 'Quán gọi xác nhận đơn'],
                       ['Delivered to your door', 'Pay on delivery', 'We call to confirm your order'],
                       ['원하시는 주소로 배달해요', '받으실 때 결제해요', '매장에서 전화로 주문을 확인해요']);
    // Không nhóm Thịt đông lạnh: quán không giao thịt đông lạnh (Khánh 07/12/2026) — "Thịt thử đông lạnh" (bịa) của menu
    // thử vẫn Đang bán trong database giả nhưng trang không liệt kê (giaoDuoc của mua-thit-ve.ts).
    const LOC = ba(['Tất cả', 'Thịt mát', 'Kim chi'], ['All', 'Chilled beef', 'Kimchi'], ['전체', '냉장 소고기', '김치']);
    const LOI_H1 = ba('Chưa tải được danh sách gói', 'We could not load the packs right now', '지금은 팩 목록을 불러오지 못했어요');
    const HET_QUAY = ba('Các gói đang tạm hết ở quầy.', 'Every pack is sold out at the counter for now.', '지금은 모든 팩이 매장에 재고가 없어요.');
    const DAT_HANG = ba('Đặt hàng', 'Place order', '주문하기');
    const KHONG_CHAC_H1 = ba('Chưa rõ đơn đã được ghi nhận', 'We are not sure your order was recorded', '주문 접수 여부를 확인하지 못했어요');
    const QUAY = /nhận tại quầy|pick up at the counter|매장 픽업/i;
    const KHACH_MUA = { ho_ten: 'Nguyễn Thị Hoa', sdt: '0912 345 678', dia_chi: '12 Nguyễn Huệ, phường Sài Gòn' };
    const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
    const duongMua = nn => duongDanTuongUng('/mua-thit-ve', nn);
    const menuCua = (kichBan, nn) => nhomMuaThitVe(menuMuaThitVe(kichBan, nn));
    const dongMong = (don, nn) => don.dong.map(d =>
      motDong(CHU_DON.dongDau[nn](tenHienThi(d.sanPham, nn), nhanGoi(d.sanPham.donVi, d.goi.soGam, nn), d.soLuong) + dinhDangTien(d.thanhTien)));
    const coDuLieuKhach = s => s.includes('0912') || s.includes('Hoa') || s.includes('Nguy');

    const mo = async (duong, { rong = 390, cao, js = true } = {}) => {
      const c = await trinhDuyet.newContext({ viewport: { width: rong, height: cao ?? (rong < 600 ? 844 : 900) }, javaScriptEnabled: js });
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      p.on('console', m => { if (m.type() === 'error' && (m.location().url || goc).startsWith(goc)) loiJs.push(m.text()); });
      const batDau = Date.now();
      const r = await p.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
      return { c, p, r, loiJs, thoiGian: Date.now() - batDau };
    };
    const chupP = async (p, ten) => {
      mkdirSync(ANH_LOI, { recursive: true });
      await p.screenshot({ path: join(ANH_LOI, `mua-thit-${ten.replace(/[^a-z0-9-]+/gi, '_')}.png`), fullPage: true }).catch(() => {});
    };
    const dieuHuong = async (p, nn) => ({
      // Hàng điều hướng của đầu trang (hiện từ 1080px, luôn có trong HTML) cùng nút Đặt bàn — thay năm mục của menu gọn
      // cũ (bỏ 07/12/2026). Thanh điều hướng đáy luôn đủ năm ô, kể cả khi Mua thịt về chưa mở (trang vẫn có). Mục Kiến thức
      // (chỉ trang tiếng Việt, 15/12/2026) không tính ở đây: trinh-duyet.mjs nhóm 1 kiểm nó.
      so: await p.locator('header .dt-nav li').count() - await p.locator('header .dt-nav a[href="/kien-thuc"]').count()
        + await p.locator('header a.dt-hoi-ban').count(),
      coMua: await p.locator(`header nav a[href="${duongMua(nn)}"]`).count() > 0,
    });
    // Thẻ bản 30/12/2026: ảnh hay khung trống, tên (nút mở hộp chi tiết), dòng ngắn, giá mỗi 100 g (khi mọi cỡ cùng một giá),
    // nút cỡ (từ hai cỡ đặt được, cỡ rẻ nhất chọn sẵn — dấu * ở đây) hay nhãn của gói duy nhất, rồi nút "Thêm {giá}" của cỡ
    // đang chọn; hàng gói, giá từng gói, ô chọn, gu, cách dùng, link sang phần thịt nằm trong hộp chi tiết (popover, đóng khi
    // mới vào trang). Thẻ không gói nào đặt được: cỡ, giá "Từ …" và chữ tạm hết ngay trên thẻ.
    const docThe = p => p.evaluate(() => [...document.querySelectorAll('#chon-goi article')].map(a => {
      const chu = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const hop = a.querySelector('[data-mtv-hop]');
      const co = n => [...n.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').replace(/\s+/g, ' ').trim();
      return {
        ten: chu(a.querySelector('h3')),
        lang: a.querySelector('h3')?.getAttribute('lang') ?? null,
        gon: chu(a.querySelector('.mtv-the-chu > .mtv-gon')),
        gia100: chu(a.querySelector('.mtv-the-chu > [data-mtv-gia-100]')),
        co: [...a.querySelectorAll('.mtv-the-chan [data-mtv-co]')].map(n => `${co(n)}${n.getAttribute('aria-pressed') === 'true' ? '*' : ''}`),
        nut: [...a.querySelectorAll('.mtv-the-chan [data-mtv-mo-hop]')].filter(n => n.checkVisibility()).map(n => `${n.dataset.mtvMotCham} ${chu(n)}`),
        lienKet: a.querySelector('.mtv-ve-phan a')?.getAttribute('href') ?? null,
        giaTu: chu(a.querySelector('.mtv-gia-tu')),
        tamHetThe: a.querySelector('.mtv-the-chan [data-mtv-tam-het]')?.textContent.trim() ?? null,
        hopDong: !hop || !hop.checkVisibility(),
        nhan: [...a.querySelectorAll('.mtv-goi .mtv-nhan-goi')].map(e => e.textContent.trim()),
        gia: [...a.querySelectorAll('.mtv-goi .mtv-gia[data-tien]')].map(e => e.textContent.trim()),
        tamHet: [...a.querySelectorAll('.mtv-goi [data-mtv-tam-het]')].map(e => e.textContent.trim()),
        o: [...a.querySelectorAll('select.mtv-so')].map(e => e.name),
        coGoi: chu(a.querySelector('.mtv-the-chu > .mtv-co-goi, .mtv-the-chan > .mtv-co-goi')),
        gu: a.querySelector('.mtv-gu')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
        cachDung: a.querySelector('[data-mtv-hop] .mtv-cach-dung')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
      };
    }));
    const theMong = (menu, nn, coOChon, kichBan) => chiaNhom(menu).flatMap(n => n.sanPham).map(sp => {
      const datDuoc = sp.goi.filter(g => !g.tamHet);
      const coHop = coOChon && datDuoc.length > 0;
      const re = (datDuoc.length ? datDuoc : sp.goi).reduce((a, b) => (b.gia < a.gia ? b : a));
      const gu = boTaiQuayTheoGu(kichBan, nn).find(x => x.san_pham_ma === sp.ma)?.gu ?? [];
      const moi100 = new Set((datDuoc.length ? datDuoc : sp.goi).map(g => (g.gia * 100) / g.soGam));
      return {
        ten: tenHienThi(sp, nn),
        // Tên đã đổi sang tên Việt / Hàn thì không còn là tên tiếng Việt lạc giữa trang khác: không lang="vi".
        lang: tenHienThi(sp, nn) === sp.ten && nn !== 'vi' && sp.ten === sp.tenVi ? 'vi' : null,
        gon: chuGon(sp, nn) ?? '',
        gia100: sp.loai === 'thit' && moi100.size === 1 ? `${dinhDangTien([...moi100][0])} / 100 g` : '',
        co: coHop && datDuoc.length > 1 ? datDuoc.map(g => `${g.soGam} g${g === re ? '*' : ''}`) : [],
        nut: coHop ? [`${re.khoa} ${THEM[nn]} ${dinhDangTien(re.gia)}: ${nhanGoi(sp.donVi, re.soGam, nn)}, ${tenHienThi(sp, nn)}`] : [],
        lienKet: lienKetPhanThit(sp, nn),
        giaTu: coHop ? '' : sp.goi.length === 1 ? dinhDangTien(re.gia) : `${TU[nn]} ${dinhDangTien(re.gia)}`,
        tamHetThe: coHop ? null : TAM_HET[nn],
        hopDong: true,
        nhan: coHop ? sp.goi.map(g => nhanGoi(sp.donVi, g.soGam, nn)) : [],
        gia: coHop ? sp.goi.map(g => dinhDangTien(g.gia)) : [],
        tamHet: coHop ? sp.goi.filter(g => g.tamHet).map(() => TAM_HET[nn]) : [],
        o: coHop ? datDuoc.map(g => g.khoa) : [],
        coGoi: coHop ? (datDuoc.length > 1 ? '' : nhanGoi(sp.donVi, datDuoc[0].soGam, nn))
          : sp.goi.length === 1 ? nhanGoi(sp.donVi, re.soGam, nn) : SO_CO[sp.donVi][nn](sp.goi.length),
        gu: sp.loai === 'thit' && gu.length ? `${GU_LA[nn]} ${gu.map(g => TEN_GU[g][nn]).join(' · ')}` : null,
        cachDung: coHop && sp.cachDung ? `${CACH_DUNG[nn]} ${sp.cachDung}` : null,
      };
    });
    /** Mở hộp chi tiết của thẻ có gói `khoa` bằng nút tên (popovertarget, chạy cả khi tắt JavaScript), làm `viec(hop)` trong
     *  hộp, rồi bấm Xong. */
    const trongHop = async (p, khoa, viec) => {
      const the = p.locator('#chon-goi article', { has: p.locator(`select.mtv-so[name="${khoa}"]`) });
      await the.locator('[data-mtv-mo-chi-tiet]').click();
      const hop = the.locator('[data-mtv-hop]');
      await hop.locator(`select.mtv-so[name="${khoa}"]`).waitFor({ state: 'visible', timeout: 5000 });
      await viec(hop);
      await hop.locator('.nut-chinh').click();
      await hop.waitFor({ state: 'hidden', timeout: 5000 });
    };
    const chonSo = (p, khoa, so) => trongHop(p, khoa, hop => hop.locator(`select.mtv-so[name="${khoa}"]`).selectOption(so));
    const moTaMeta = p => p.evaluate(() => document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '');
    const tranNgang = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    /** Điền ba ô liên hệ (bỏ qua ô đã có chữ khi giu = true). */
    const dien = async p => { for (const [ten, v] of Object.entries(KHACH_MUA)) await p.fill(`form[data-mtv-form] [name="${ten}"]`, v); };
    const nutDat = p => p.locator('form[data-mtv-form] [data-mtv-nut-dat]');
    const datVaCho = async (p, { dup = false } = {}) => {
      const nut = nutDat(p);
      await nut.scrollIntoViewIfNeeded();
      const hop = await nut.boundingBox();
      const sau = p.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
      if (dup) await p.mouse.dblclick(hop.x + hop.width / 2, hop.y + hop.height / 2);
      else await p.mouse.click(hop.x + hop.width / 2, hop.y + hop.height / 2);
      await sau;
      await p.waitForLoadState('networkidle').catch(() => {});
    };
    const goiDat = () => mayGia.nhatKy().filter(x => x.ham === 'tao_don_mua_thit');
    /** Dòng "Đơn của bạn": chữ của dòng rồi tiền — không đọc cụm −, số, + của dòng (hướng A), đọc số đó riêng ở docSoDong. */
    const docDong = p => p.locator('[data-mtv-dong-don] li').evaluateAll(ls => ls.map(li =>
      [li.querySelector('.mtv-dong-chu'), li.querySelector(':scope > [data-tien]')].map(e => e?.textContent ?? '').join('').replace(/\s+/g, ' ').trim()));
    const docSoDong = p => p.locator('[data-mtv-dong-don] li .mtv-so-dong').allInnerTexts();
    /** Chạy trong trang (napMotDongLink đặt vào window): chữ của link trên một dòng, mũi tên (svg) cùng dòng với chữ. Link có
     *  thể cao 48px (vùng chạm) nên không đo chiều cao link mà đo từng dòng của chữ. */
    function motDongLink(a) {
      const t = a && [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (!t) return false;
      const r = document.createRange(); r.selectNodeContents(t);
      const k = [...r.getClientRects()];
      const svg = a.querySelector('svg')?.getBoundingClientRect();
      const giua = svg ? svg.top + svg.height / 2 : k[0].top;
      return new Set(k.map(x => Math.round(x.top))).size === 1 && giua >= k[0].top - 4 && giua <= k[0].bottom + 4;
    }
    const napMotDongLink = p => p.evaluate(`window.motDongLink = ${motDongLink}`);

    // ---- mua-thit-mo: danh sách gói, ô giao hàng, không Zalo, không nhận tại quầy, bề rộng ----------------------
    mayGia.datKichBan('mua-thit-mo');
    for (const nn of NGON_NGU) {
      const menu = menuCua('mua-thit-mo', nn);
      for (const rong of [390, 1440]) {
        const { c, p, r, loiJs } = await mo(duongMua(nn), { rong });
        const nhan = `mua-thit-mo ${duongMua(nn)} · ${rong}px`;
        try {
          const the = await docThe(p);
          const chuChinh = await p.locator('main').innerText();
          const dh = await dieuHuong(p, nn);
          const tot = [
            ok(`${nhan}: HTTP 200, một h1, không lỗi JavaScript`, r?.status() === 200 && await p.locator('h1').count() === 1 && !loiJs.length,
               `HTTP ${r?.status()} ${loiJs.slice(0, 2).join(' | ')}`),
            ok(`${nhan}: thẻ đúng nhóm (tên, dòng ngắn, giá mỗi 100 g, nút cỡ với cỡ rẻ nhất chọn sẵn hay nhãn gói, một nút "${THEM[nn]}" mang giá của cỡ đó, hộp đóng); trong hộp đúng nhãn gói, giá trong [data-tien], gói tạm hết có giá không ô chọn`,
               JSON.stringify(the) === JSON.stringify(theMong(menu, nn, true, 'mua-thit-mo')),
               (() => { const m = theMong(menu, nn, true, 'mua-thit-mo'); const i = the.findIndex((t, j) => JSON.stringify(t) !== JSON.stringify(m[j]));
                        return i < 0 ? `${the.length} thẻ, cần ${m.length}` : `thẻ ${i}: thấy ${JSON.stringify(the[i])} · cần ${JSON.stringify(m[i])}`; })()),
            ok(`${nhan}: ô họ tên, số điện thoại, địa chỉ, ghi chú hiện và có nhãn; nút "${DAT_HANG[nn]}"`,
               (await Promise.all(['ho_ten', 'sdt', 'dia_chi', 'ghi_chu'].map(async ten => {
                 const o = p.locator(`form[data-mtv-form] [name="${ten}"]`);
                 const id = await o.getAttribute('id');
                 return await o.isVisible() && await p.locator(`label[for="${id}"]`).count() === 1;
               }))).every(Boolean) && motDong(await nutDat(p).innerText()) === DAT_HANG[nn]),
            ok(`${nhan}: không Zalo (không link chat, không khung chép đơn), không "nhận tại quầy"`,
               await p.locator('main a[href*="zalo.me"]').count() === 0 && await p.locator('main textarea[readonly]').count() === 0 && !QUAY.test(chuChinh)),
            ok(`${nhan}: điều hướng năm mục có Mua thịt về; meta description là câu mở`,
               dh.so === 5 && dh.coMua && await moTaMeta(p) === chu(nn).moTaMuaThit, `${dh.so} mục · ${await moTaMeta(p)}`),
            ok(`${nhan}: không tràn ngang`, await tranNgang(p) <= 0, `${await tranNgang(p)} px`),
            ok(`${nhan}: thanh giỏ chưa hiện khi giỏ rỗng`, !(await p.locator('[data-mtv-thanh]').isVisible())),
          ];
          // Phép đo giao diện của do-giao-dien.mjs trên trang đang mở (thẻ gọn), rồi lần nữa khi hộp chọn đang mở.
          const saiGd = async () => {
            const gd = await p.evaluate(doGiaoDien);
            return Object.keys(PHEP_DO).flatMap(khoa => (gd[khoa] ?? ['không đo được']).map(x => `[${khoa}] ${x}`));
          };
          const saiThe = await saiGd();
          tot.push(ok(`${nhan}: thẻ gọn đúng ${Object.keys(PHEP_DO).length} phép đo của do-giao-dien.mjs`, saiThe.length === 0, saiThe.slice(0, 5).join(' | ')));
          await p.locator('[data-mtv-mo-chi-tiet]').first().click();
          await p.locator('[data-mtv-hop]:popover-open').waitFor({ timeout: 5000 });
          // Nền mờ sau hộp không giữ con trỏ (popover không chặn trang phía sau): từ 600px hộp nằm giữa màn, con trỏ để lại chỗ
          // vừa bấm có thể nằm trên một nút của thẻ và giữ nút ở màu di chuột — đưa con trỏ ra góc rồi đo; doGiaoDien chờ hộp
          // trượt lên và nút chuyển màu xong (choDungYen).
          await p.mouse.move(0, 0);
          const saiHop = await saiGd();
          const tranHop = await tranNgang(p);
          tot.push(ok(`${nhan}: hộp chọn đang mở đúng ${Object.keys(PHEP_DO).length} phép đo, không tràn ngang`, saiHop.length === 0 && tranHop <= 0,
                      `${tranHop} px · ${saiHop.slice(0, 5).join(' | ')}`));
          await p.keyboard.press('Escape');
          // Đợt 3 · dải ba điều (chưa cài VNPay), dòng phụ thứ ba là giờ giao đã công bố.
          const dieu = (await p.locator('.mtv-ba-dieu .mtv-dieu').allInnerTexts()).map(motDong);
          const phuGio = motDong(await p.locator('.mtv-ba-dieu li').nth(2).locator('.mtv-dieu-phu').innerText().catch(() => ''));
          tot.push(ok(`${nhan}: dải ba điều — ${BA_DIEU[nn].join(' · ')}; dòng phụ thứ ba là giờ giao đã công bố`,
                      JSON.stringify(dieu) === JSON.stringify(BA_DIEU[nn]) && phuGio === motDong(GIO_NHAN_THU[nn]), `${JSON.stringify(dieu)} · ${phuGio}`));
          // Màn đầu (30/12/2026): một ảnh thịt thật, tiêu đề, câu dẫn (và dòng giá khi có) — không nút, không link. Ở 390 × 844
          // ảnh màn đầu nằm trọn trong màn và ảnh của thẻ đầu ló ra ít nhất 64px trên thanh điều hướng đáy khi chưa cuộn: khách
          // thấy ngay bên dưới còn gói thịt. Link "Chi tiết giao hàng" là một dòng riêng dưới dải ba điều. JSON-LD: mọi Product / Offer có sku và url có
          // neo có thật trong trang; máy thử chưa cài VNPay nên trang không in "Giá gói đã gồm phí giao" → không
          // shippingDetails. Chép tay.
          await napMotDongLink(p);
          const seoMua = await p.evaluate(() => {
            const dau = document.querySelector('.mtv-dau');
            const anhDau = dau?.querySelector('.mtv-dau-anh figure.anh')?.getBoundingClientRect();
            const day = document.querySelector('.dieu-huong-day');
            const tom = document.querySelector('.mtv-chi-tiet-giao');
            const khoi = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)).find(j => j['@graph']?.some(x => x['@type'] === 'Product'));
            const sp = khoi?.['@graph'].filter(x => x['@type'] === 'Product') ?? [];
            const offers = sp.flatMap(x => x.offers.map(o => ({ x, o })));
            return {
              dauKhongNut: !!dau && dau.querySelectorAll('a, button').length === 0,
              dauThe: document.querySelector('#chon-goi article')?.id,
              // Vị trí trên TRANG (cộng scrollY): các bước trước đã mở hộp chi tiết nên trang có thể đã cuộn. So với đỉnh thanh
              // điều hướng đáy (thanh dính đáy màn hình; không có thanh thì đáy màn hình).
              dayAnhDau: anhDau ? Math.round(anhDau.bottom + scrollY) : null,
              dinhAnhThe: Math.round((document.querySelector('#chon-goi article .mtv-anh')?.getBoundingClientRect().top ?? Infinity) + scrollY),
              dinhThanhDay: Math.round(day && day.checkVisibility() ? day.getBoundingClientRect().top : innerHeight),
              giaoTom: tom?.textContent.replace(/\s+/g, ' ').trim(), linkGiao: tom?.querySelector('a')?.getAttribute('href'),
              giaoMotDong: window.motDongLink(tom?.querySelector('a')),
              nSp: sp.length, nOffer: offers.length,
              neoDu: offers.length > 0 && sp.every(x => x.sku && document.getElementById(String(x.url).split('#')[1] ?? '#')) && offers.every(({ x, o }) => o.sku && o.url === x.url),
              coVanChuyen: JSON.stringify(khoi ?? {}).includes('shippingDetails'), doiTra: offers.every(({ o }) => o.hasMerchantReturnPolicy?.returnPolicyCategory === 'https://schema.org/MerchantReturnNotPermitted'),
            };
          });
          const CHI_TIET_GIAO = ba('Chi tiết giao hàng', 'Delivery details', '배달 안내 보기');
          tot.push(ok(`${nhan}: đầu trang có ảnh, không nút, không link${rong < 600 ? `; chưa cuộn thì ảnh màn đầu nằm trọn trong màn (đáy ${seoMua.dayAnhDau}px), ảnh của thẻ đầu (đỉnh ${seoMua.dinhAnhThe}px) ló ra ≥ 64px trên thanh điều hướng đáy (${seoMua.dinhThanhDay}px)` : ''}; thẻ đầu có neo goi-…; dòng "${CHI_TIET_GIAO[nn]}" một dòng, link ${duongDanTuongUng('/giao-hang', nn)}`,
                      seoMua.dauKhongNut && /^goi-/.test(seoMua.dauThe ?? '') && seoMua.dayAnhDau !== null
                        && (rong >= 600 || (seoMua.dayAnhDau <= seoMua.dinhThanhDay && seoMua.dinhAnhThe <= seoMua.dinhThanhDay - 64))
                        && seoMua.giaoTom === CHI_TIET_GIAO[nn] && seoMua.linkGiao === duongDanTuongUng('/giao-hang', nn) && seoMua.giaoMotDong,
                      JSON.stringify(seoMua)));
          tot.push(ok(`${nhan}: JSON-LD — mọi Product và Offer có sku, url có neo có thật trong trang; đổi trả có; chưa cài VNPay thì không phí giao`,
                      seoMua.nSp === menu.length && seoMua.nOffer === menu.reduce((n, sp) => n + sp.goi.length, 0) && seoMua.neoDu && seoMua.doiTra && !seoMua.coVanChuyen,
                      JSON.stringify(seoMua)));
          // Khánh giao 16/11/2026 · câu cạnh nút Đặt hàng: "Xem Quyền riêng tư, Điều khoản, Đổi trả và hoàn tiền." — ba link
          // đúng thứ tiếng, chữ liền (không dính ở chỗ ghép). Chép tay, không đọc lib/chinh-sach.ts.
          const cauCs = p.locator('.mtv-dien [data-chinh-sach]');
          const linkCs = await cauCs.locator('a').evaluateAll(as => as.map(a => [a.getAttribute('href'), a.textContent.trim()]));
          const chuCs = motDong(await cauCs.innerText().catch(() => ''));
          tot.push(ok(`${nhan}: câu cạnh nút Đặt hàng kết bằng "${CAU_CHINH_SACH[nn].duoi}", ba link ${LINK_DAT_HANG[nn].map(l => l[0]).join(', ')}`,
                      JSON.stringify(linkCs) === JSON.stringify(LINK_DAT_HANG[nn]) && chuCs.endsWith(CAU_CHINH_SACH[nn].duoi),
                      `${chuCs.slice(-120)} · ${JSON.stringify(linkCs)}`));
          // Đợt 3 · nút lọc nhóm (chạy nhờ script): "Kim chi" chỉ còn thẻ kim chi; "Tất cả" hiện lại hết.
          const nutLoc = p.locator('[data-mtv-loc] button');
          const chuLoc = (await nutLoc.allInnerTexts()).map(motDong);
          const theHien = () => p.evaluate(() => [...document.querySelectorAll('#chon-goi article')].filter(a => a.checkVisibility()).map(a => a.querySelector('h3')?.textContent.trim() ?? ''));
          await nutLoc.nth(2).click();
          const sauLoc = await theHien();
          const nhanLoc = await nutLoc.evaluateAll(ns => ns.map(n => n.getAttribute('aria-pressed')));
          const tranLoc = await tranNgang(p);
          await nutLoc.nth(0).click();
          const sauTatCa = await theHien();
          tot.push(ok(`${nhan}: nút lọc nhóm ${LOC[nn].join(' · ')} — "${LOC[nn][2]}" chỉ còn thẻ kim chi (aria-pressed đúng, không tràn ngang), "${LOC[nn][0]}" hiện lại đủ ${menu.length} thẻ`,
                      JSON.stringify(chuLoc) === JSON.stringify(LOC[nn])
                        && JSON.stringify(sauLoc) === JSON.stringify(menu.filter(sp => sp.loai === 'kim_chi').map(sp => sp.ten))
                        && JSON.stringify(nhanLoc) === '["false","false","true"]' && tranLoc <= 0 && sauTatCa.length === menu.length,
                      JSON.stringify({ chuLoc, sauLoc, nhanLoc, tranLoc, sauTatCa: sauTatCa.length })));
          if (rong === 1440) {
            // Hướng A · từ 1024px: cột "Đơn của bạn" bên phải lưới gói, dính dưới đầu trang khi cuộn qua lưới gói; chọn gói
            // rồi về đầu trang — thanh "Xem đơn" không hiện (cột đơn đã luôn trên màn hình). Ô giao hàng và nút Đặt hàng ở
            // cột trái dưới lưới gói: cuộn tới ô giao hàng đầu tiên thì nút Đặt hàng (dính đáy) đã trong màn hình.
            await chonSo(p, 'kim-chi-cai-thao_500', '1');
            await p.locator('#chon-goi .mtv-nhom').last().scrollIntoViewIfNeeded();
            await cho(250);
            const caoDau = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cao-dau')));
            const cot = await p.locator('[data-mtv-don]').boundingBox();
            const luoi = await p.locator('#chon-goi').boundingBox();
            await p.evaluate(() => window.scrollTo(0, 0));
            await cho(250);
            const thanhDau = await p.locator('[data-mtv-thanh]').isVisible();
            await p.locator('form[data-mtv-form] [name="ho_ten"]').scrollIntoViewIfNeeded();
            await cho(250);
            const oDau = await p.locator('form[data-mtv-form] [name="ho_ten"]').boundingBox();
            const nut = await p.locator('[data-mtv-nut-dat]').boundingBox();
            tot.push(ok(`${nhan}: cột "Đơn của bạn" bên phải lưới gói, dính dưới đầu trang (${caoDau}px) khi cuộn; thanh "Xem đơn" không hiện; cuộn tới ô họ tên thì nút Đặt hàng ở cột trái, trong màn hình`,
                        !!cot && !!luoi && !!nut && !!oDau && cot.x >= luoi.x + luoi.width && Math.abs(cot.y - (caoDau + 16)) <= 1
                          && nut.x + nut.width <= cot.x && oDau.y >= 0 && oDau.y + oDau.height <= 900
                          && nut.y >= 0 && nut.y + nut.height <= 900 + 0.5 && !thanhDau,
                        JSON.stringify({ cot, luoi, nut, oDau, caoDau, thanhDau })));
          }
          // Chữ cấm trên trang đã dựng: bỏ đúng số tiền đã chốt trong [data-tien] (chu-hien-ra.mjs), phần còn lại sạch.
          const cam = timChuoiCam(chuHienRa(boTienDaChot(await p.content(), duongMua(nn))));
          tot.push(ok(`${nhan}: không chữ cấm ngoài số tiền đã chốt trong [data-tien]`, cam.length === 0, cam.map(x => x.tim_thay).join(' | ')));
          if (tot.includes(false)) await chupP(p, `mo-${nn}-${rong}`);
        } finally {
          await c.close();
        }
      }
    }

    // ---- Phép đo giao diện chờ trang đứng yên (do-giao-dien.mjs: choDungYen) ------------------------------------------
    // Lỗi chập chờn 15/11/2026: máy bận, "hộp chọn đang mở" ở trên đỏ với nền nút rgb(253, 253, 253) — phép đo bắt đúng
    // khung hình đầu của chuyển màu trắng → xám E2 (180ms) lúc con trỏ còn trên nút "Chọn gói" cũ; trang không sai. Ở đây
    // kiểm chính phép đo, không phụ thuộc máy nhanh hay chậm: chuyển màu của nút kéo dài 1,5 giây, nên lúc gọi phép đo
    // nút CHẮC CHẮN đang giữa chừng — phép đo phải chờ xong rồi mới đo. Rồi nền nút đứng yên ở rgb(253, 253, 253): phép đo
    // vẫn phải báo — chờ không được làm cùn phép kiểm. Nút để thử là nút Đặt hàng (từ 30/12/2026; thẻ gói không còn nút .nut).
    {
      mayGia.datKichBan('mua-thit-mo');
      const { c, p } = await mo(duongMua('vi'), { rong: 1440 });
      const nhan = `mua-thit-mo ${duongMua('vi')} · 1440px · phép đo chờ trang đứng yên`;
      try {
        const saiGd = async () => {
          const gd = await p.evaluate(doGiaoDien);
          return Object.keys(PHEP_DO).flatMap(khoa => (gd[khoa] ?? ['không đo được']).map(x => `[${khoa}] ${x}`));
        };
        const nut = nutDat(p);
        const nenGoc = await nut.evaluate(n => getComputedStyle(n).backgroundColor);
        await p.addStyleTag({ content: '.ck .nut { transition-duration: 1500ms !important; }' });
        await nut.hover();
        await p.evaluate(choDungYen);   // nền đã sang màu di chuột (khác màu gốc): nút đang được di chuột
        const lucDiChuot = await nut.evaluate(n => `${n.matches(':hover')} ${getComputedStyle(n).backgroundColor}`);
        await p.mouse.move(0, 0);       // con trỏ rời nút: nền bắt đầu về màu gốc, mất 1,5 giây
        const giuaChung = await saiGd();
        await p.addStyleTag({ content: '.ck [data-mtv-nut-dat] { background-color: rgb(253, 253, 253) !important; transition: none !important; }' });
        const nenDungYen = await saiGd();
        const tot = [
          ok(`${nhan}: nút Đặt hàng vừa hết di chuột, nền đang về màu gốc (chuyển màu kéo dài 1,5 giây) — phép đo chờ xong rồi mới đo, đủ ${Object.keys(PHEP_DO).length} phép đo`,
             // Tiền đề: con trỏ thật sự đang trên nút và nền đã rời màu gốc — không thì lượt chuyển về không có gì để chờ.
             // Không ghi cứng màu di chuột: đổi token màu di chuột không được làm kiểm tra này đỏ.
             lucDiChuot.startsWith('true ') && lucDiChuot !== `true ${nenGoc}` && giuaChung.length === 0,
             `gốc ${nenGoc} · lúc di chuột: ${lucDiChuot} · ${giuaChung.slice(0, 3).join(' | ')}`),
          ok(`${nhan}: nền nút đứng yên ở rgb(253, 253, 253) — phép đo vẫn báo ở nenTrongBang và nut (chờ không làm cùn phép kiểm)`,
             nenDungYen.some(x => x.startsWith('[nenTrongBang] rgb(253, 253, 253) ở <button.nut.nut-chinh>'))
               && nenDungYen.some(x => x.startsWith('[nut] <button.nut.nut-chinh>') && x.includes('nền rgb(253, 253, 253)')),
             nenDungYen.slice(0, 3).join(' | ')),
        ];
        if (tot.includes(false)) await chupP(p, 'phep-do-cho-dung-yen');
      } finally {
        await c.close();
      }
    }

    // ---- Hướng A (07/12/2026), giao diện 30/12/2026: một chạm, đổi cỡ trên thẻ, "Xem đơn", nút Đặt hàng, hộp, ảnh ------
    // Gói một cỡ (Lõi vai bò 400 g): bấm "Thêm" là 1 gói — nút thành −, số, +; thẻ viền đỏ cùng câu "Đã chọn" cho trình đọc
    // màn hình; dòng đơn (có ảnh nhỏ) và thanh "Xem đơn" khớp; về 0 thì nút trở lại. Gói nhiều cỡ (Đầu thăn ngoại còn nắp):
    // bấm nút cỡ đổi cỡ và giá trên nút Thêm, một chạm đặt đúng cỡ đó, không mở hộp; tên và ảnh mở hộp chi tiết. Thanh chỉ một
    // nút "Xem đơn"; chỉ nút gửi mới mang chữ "Đặt hàng". Bấm "Xem đơn" xong nút Đặt hàng đã trong màn hình, và còn trong màn
    // hình khi từng ô giao hàng đang trên màn hình. Ảnh: hai bảng ảnh gói chép tay (lib/anh-goi.ts), khung trống cho mọi gói
    // khác, không nhãn ảnh, không ảnh cấm, đúng một ảnh tải ngay (ảnh màn đầu). Phần thân nhiều nhất bốn cỡ chữ; ngoài tiêu đề hai độ đậm.
    {
      const XEM_DON = ba('Xem đơn', 'View order', '주문 보기');
      // [miếng thịt trên nền đen của thẻ, khay có tem cân của hộp chi tiết]
      const ANH_GOI_THU = { 'ribeye with cap': ['goi-dau-than-ngoai', 'phan-bo-dau-than-ngoai'], 'outside skirt': ['goi-diem-than', 'phan-bo-diem-than'],
        'top blade': ['goi-loi-vai-nguyen-gan', 'phan-bo-loi-vai-nguyen-gan'], galbisal: ['goi-de-suon', 'phan-bo-de-suon'] };
      const ANH_CAM = /phan-bo-loi-vai-4x3|mua-thit-mat|mua-thit-dong-lanh|mua-kim-chi/;
      const chuanTen = t => t.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
      for (const nn of NGON_NGU) {
        mayGia.datKichBan('mua-thit-mo');
        const menu = menuCua('mua-thit-mo', nn);
        const { c, p, loiJs } = await mo(duongMua(nn));
        const nhan = `hướng A ${duongMua(nn)} · 390 × 844`;
        try {
          const anh = await p.evaluate(() => ({
            the: [...document.querySelectorAll('#chon-goi article')].map(a => {
              const img = a.querySelector('.mtv-anh figure.anh img');
              const id = i => i.getAttribute('src').match(/\/([a-z0-9-]+)-4x3-\d+\.\w+$/)?.[1] ?? i.getAttribute('src');
              return { ma: a.dataset.mtvThe, anh: img ? id(img) : null, hop: [...a.querySelectorAll('.mtv-hop-anh figure.anh img')].map(id),
                       trong: !!a.querySelector('.mtv-anh [data-mtv-anh-trong]'), lazy: [...a.querySelectorAll('figure.anh img')].every(i => i.getAttribute('loading') === 'lazy') };
            }),
            taiNgay: [...document.querySelectorAll('img[loading="eager"]')].map(i => i.getAttribute('src')),
            nhanAnh: document.querySelectorAll('#chon-goi figcaption, #chon-goi .chu-thich-anh').length,
            nguon: [...document.querySelectorAll('#chon-goi img, #chon-goi source')].map(e => `${e.getAttribute('src') ?? ''} ${e.getAttribute('srcset') ?? ''}`).join(' '),
          }));
          const sp = chiaNhom(menu).flatMap(n => n.sanPham);
          const anhMong = sp.map(x => (x.loai === 'thit' ? ANH_GOI_THU[chuanTen(x.tenVi)] ?? null : null));
          const anhDung = anh.the.length === sp.length && anh.the.every((t, i) => t.ma === sp[i].ma && t.anh === (anhMong[i]?.[0] ?? null)
            && JSON.stringify(t.hop) === JSON.stringify(anhMong[i] ?? []) && t.trong === !anhMong[i] && t.lazy);
          const tot = [
            ok(`${nhan}: ảnh gói đúng bảng (thẻ: ${Object.values(ANH_GOI_THU).map(x => x[0]).join(', ')}; hộp chi tiết: thêm ảnh khay), khung trống cho mọi gói khác, không nhãn ảnh, không ảnh cấm; đúng một ảnh tải ngay là ảnh màn đầu, ảnh gói tải sau`,
               anhMong.some(Boolean) && anhDung && anh.taiNgay.length === 1 && /\/anh-goi\/goi-dau-trang-3x2-\d+\.\w+$/.test(anh.taiNgay[0])
                 && anh.nhanAnh === 0 && !ANH_CAM.test(anh.nguon), JSON.stringify({ the: anh.the, taiNgay: anh.taiNgay, nhanAnh: anh.nhanAnh })),
          ];

          // Khánh 30/12/2026: "hạn chế xài quá nhiều size chữ khác nhau". Mọi chữ thấy được trong <main>: h1, 20, 16, 14px; đậm 400,
          // 700 (h1, h2 giữ độ đậm 800 của mọi trang).
          const chuTrang = () => p.evaluate(() => {
            const co = new Map(), dam = new Map();
            for (const e of document.querySelectorAll('main *')) {
              if (!e.checkVisibility() || e.closest('h1, .an-chu, script, style, option') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
              const cs = getComputedStyle(e);
              const ten = `${e.tagName.toLowerCase()}.${typeof e.className === 'string' ? e.className : ''}`;
              if (!co.has(cs.fontSize)) co.set(cs.fontSize, ten);
              if (!e.closest('h2') && !dam.has(cs.fontWeight)) dam.set(cs.fontWeight, ten);
            }
            return { co: [...co], dam: [...dam] };
          });
          const chu1 = await chuTrang();
          tot.push(ok(`${nhan}: ngoài h1 chỉ ba cỡ chữ 20, 16, 14px, ngoài tiêu đề chỉ hai độ đậm 400, 700 trong phần thân trang`,
            chu1.co.every(([x]) => ['20px', '16px', '14px'].includes(x)) && chu1.dam.every(([x]) => ['400', '700'].includes(x)), JSON.stringify(chu1)));

          // Một chạm.
          const theMot = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') });
          const nutMot = theMot.locator('[data-mtv-mot-cham]');
          const docMot = async () => ({
            nut: await nutMot.isVisible(),
            buoc: await theMot.locator('[data-mtv-buoc-the]').isVisible(),
            so: motDong(await theMot.locator('[data-mtv-so-the]').innerText().catch(() => '')),
            chon: await theMot.evaluate(a => a.classList.contains('mtv-the-chon')),
            // Câu "Đã chọn: …" của thẻ chỉ cho trình đọc màn hình (.an-chu): đọc hidden và chữ, không đọc cái mắt thấy.
            daChon: await theMot.locator('.mtv-the-chan [data-mtv-da-chon]').evaluate(e => (e.hidden ? null : e.textContent.replace(/\s+/g, ' ').trim())),
            hop: await theMot.locator('[data-mtv-hop]').isVisible(),
            o: await p.locator('select.mtv-so[name="top-blade_400"]').inputValue(),
            dong: await docDong(p),
            soDong: await docSoDong(p),
            anhDong: await p.locator('[data-mtv-dong-don] li .mtv-dong-anh img').evaluateAll(is => is.map(i => i.getAttribute('src').match(/\/([a-z0-9-]+)-4x3-/)?.[1] ?? '')),
            conTro: await p.evaluate(() => document.activeElement?.dataset?.mtvBuoc ?? document.activeElement?.tagName ?? null),
          });
          await nutMot.click();
          await cho(200);
          const sauMot = await docMot();
          const donMot = tinhDon(docGio([['top-blade_400', '1']], menu).gio, menu, 0, THUE_SUAT_THU);
          tot.push(ok(`${nhan}: một chạm (gói một cỡ) — 1 gói, nút thành −, 1, + (con trỏ sang +), thẻ viền đỏ cùng "${CHU_DON.daChon[nn](1, 0)}", dòng đơn đúng, có ảnh của gói, hộp không mở`,
            !sauMot.nut && sauMot.buoc && sauMot.so === '1' && sauMot.chon && sauMot.daChon === CHU_DON.daChon[nn](1, 0) && !sauMot.hop && sauMot.o === '1'
              && sauMot.conTro === '1' && JSON.stringify(sauMot.dong) === JSON.stringify(dongMong(donMot, nn)) && JSON.stringify(sauMot.soDong) === '["1"]'
              && JSON.stringify(sauMot.anhDong) === '["goi-loi-vai-nguyen-gan"]', JSON.stringify(sauMot)));
          await p.evaluate(() => window.scrollTo(0, 0));
          await cho(250);
          const thanh = await p.evaluate(() => {
            const t = document.querySelector('[data-mtv-thanh]');
            return { hien: !!t?.checkVisibility(), chu: t?.querySelector('[data-mtv-thanh-chu]')?.textContent.replace(/\s+/g, ' ').trim() ?? '',
                     nut: [...(t?.querySelectorAll('a, button, input') ?? [])].map(n => n.textContent.trim()) };
          });
          const datHangLa = await p.evaluate(chu => [...document.querySelectorAll('a, button, input[type="submit"], [role="button"]')]
            .filter(n => (n.textContent || n.value || '').includes(chu))
            .map(n => `${n.tagName.toLowerCase()}:${n.getAttribute('type') ?? ''}:${n.form ? n.form.id : ''}`), DAT_HANG[nn]);
          tot.push(ok(`${nhan}: thanh dính đáy hiện (1 gói, tổng có VAT ${dinhDangTien(donMot.tong)}) với đúng một nút "${XEM_DON[nn]}"; chỉ nút gửi mang chữ "${DAT_HANG[nn]}"`,
            thanh.hien && thanh.chu.includes(dinhDangTien(donMot.tong)) && JSON.stringify(thanh.nut) === JSON.stringify([XEM_DON[nn]])
              && datHangLa.length >= 1 && datHangLa.every(x => x === 'button:submit:mtv-dat'), JSON.stringify({ thanh, datHangLa })));

          // Về 0: bấm − của thẻ → nút "Thêm" trở lại (con trỏ về nút), thẻ hết viền đỏ, đơn trống.
          await theMot.locator('[data-mtv-buoc-the] [data-mtv-buoc="-1"]').click();
          await cho(200);
          const veKhong = await docMot();
          const conTroNut = await nutMot.evaluate(n => n === document.activeElement);
          tot.push(ok(`${nhan}: bấm − tới 0 — nút "${THEM[nn]}" trở lại (con trỏ trên nút), thẻ hết viền đỏ, không "Đã chọn", không dòng đơn`,
            veKhong.nut && !veKhong.buoc && !veKhong.chon && veKhong.daChon === null && veKhong.o === '0' && veKhong.dong.length === 0 && conTroNut,
            JSON.stringify({ veKhong, conTroNut })));

          // Một chạm rồi "Xem đơn": đơn vào tầm mắt, nút Đặt hàng trong màn hình không cần cuộn thêm, thanh ẩn.
          await nutMot.click();
          await cho(200);
          await p.evaluate(() => window.scrollTo(0, 0));
          await cho(250);
          await p.locator('[data-mtv-thanh] [data-mtv-xem-don]').click();
          await cho(600);
          const sauXem = await p.evaluate(() => {
            const n = document.querySelector('[data-mtv-nut-dat]')?.getBoundingClientRect();
            const day = document.querySelector('.dieu-huong-day');
            const dinh = day && day.checkVisibility() ? day.getBoundingClientRect().top : innerHeight;
            return { nut: n && [Math.round(n.top), Math.round(n.bottom)], dinh: Math.round(dinh), thanh: !!document.querySelector('[data-mtv-thanh]')?.checkVisibility(),
                     conTro: document.activeElement?.id || document.activeElement?.tagName };
          });
          tot.push(ok(`${nhan}: một chạm + "${XEM_DON[nn]}" — nút ${DAT_HANG[nn]} trong màn hình không cần cuộn, thanh ẩn, con trỏ ở tiêu đề đơn`,
            !!sauXem.nut && sauXem.nut[0] >= 0 && sauXem.nut[1] <= sauXem.dinh + 0.5 && !sauXem.thanh && sauXem.conTro === 'mtv-don-cua-ban',
            JSON.stringify(sauXem)));

          // Từng ô giao hàng đang giữa màn hình: nút Đặt hàng (dính đáy) cũng trong màn hình, không che ô đó.
          const oNhin = [];
          for (const ten of ['ho_ten', 'sdt', 'dia_chi', 'ghi_chu']) {
            const o = p.locator(`form[data-mtv-form] [name="${ten}"]`);
            await o.evaluate(e => e.scrollIntoView({ block: 'center' }));
            await cho(150);
            oNhin.push(await p.evaluate(ten => {
              const k = document.querySelector(`form[data-mtv-form] [name="${ten}"]`).getBoundingClientRect();
              const n = document.querySelector('[data-mtv-nut-dat]').getBoundingClientRect();
              const day = document.querySelector('.dieu-huong-day');
              const dinh = day && day.checkVisibility() ? day.getBoundingClientRect().top : innerHeight;
              return { ten, o: [Math.round(k.top), Math.round(k.bottom)], nut: [Math.round(n.top), Math.round(n.bottom)], dinh: Math.round(dinh) };
            }, ten));
          }
          tot.push(ok(`${nhan}: ô họ tên, số điện thoại, địa chỉ, ghi chú — ô nào đang trên màn hình thì nút ${DAT_HANG[nn]} cũng trong màn hình, không che ô`,
            oNhin.every(x => x.nut[0] >= 0 && x.nut[1] <= x.dinh + 0.5 && x.o[1] <= x.nut[0] + 0.5 && x.o[0] >= 0), JSON.stringify(oNhin)));

          // Gói nhiều cỡ (200 và 400 g): bấm nút cỡ đổi cỡ đang chọn và giá trên nút Thêm, không mở hộp, không đổi đơn; một chạm
          // đặt 1 gói của đúng cỡ đó, nút cỡ có chấm đếm; sang cỡ kia thì nút Thêm của cỡ kia, đơn giữ nguyên.
          await p.evaluate(() => window.scrollTo(0, 0));
          const theNhieu = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="ribeye-cap_200"]') });
          const nutCo = khoa => theNhieu.locator(`[data-mtv-co="${khoa}"]`);
          const docCo = () => theNhieu.evaluate(a => ({
            co: [...a.querySelectorAll('[data-mtv-co]')].map(n => `${n.dataset.mtvCo} ${n.getAttribute('aria-pressed')} ${n.querySelector('[data-mtv-co-so]').hidden ? '-' : n.querySelector('[data-mtv-co-so]').textContent}`).join(', '),
            nut: [...a.querySelectorAll('[data-mtv-mot-cham]')].filter(n => n.checkVisibility()).map(n => `${n.dataset.mtvMotCham} ${n.querySelector('[data-tien]').textContent.trim()}`).join(', '),
            buoc: [...a.querySelectorAll('[data-mtv-buoc-the]')].filter(n => n.checkVisibility()).map(n => n.querySelector('[data-mtv-so-the]').textContent.trim()).join(', '),
            o: [...a.querySelectorAll('select.mtv-so')].map(x => x.value).join(' '), chon: a.classList.contains('mtv-the-chon'), hop: a.querySelector('[data-mtv-hop]').checkVisibility(),
          }));
          const giaCo = soGam => dinhDangTien(menu.find(x => x.ma === 'ribeye-cap').goi.find(g => g.soGam === soGam).gia);
          const luc = { dau: await docCo() };
          await nutCo('ribeye-cap_400').click();
          luc.doi = await docCo();
          await theNhieu.locator('[data-mtv-mot-cham="ribeye-cap_400"]').click();
          await cho(200);
          luc.them = await docCo();
          await nutCo('ribeye-cap_200').click();
          luc.ve = await docCo();
          const lucMong = {
            dau: { co: 'ribeye-cap_200 true -, ribeye-cap_400 false -', nut: `ribeye-cap_200 ${giaCo(200)}`, buoc: '', o: '0 0', chon: false, hop: false },
            doi: { co: 'ribeye-cap_200 false -, ribeye-cap_400 true -', nut: `ribeye-cap_400 ${giaCo(400)}`, buoc: '', o: '0 0', chon: false, hop: false },
            them: { co: 'ribeye-cap_200 false -, ribeye-cap_400 true 1', nut: '', buoc: '1', o: '0 1', chon: true, hop: false },
            ve: { co: 'ribeye-cap_200 true -, ribeye-cap_400 false 1', nut: `ribeye-cap_200 ${giaCo(200)}`, buoc: '', o: '0 1', chon: true, hop: false },
          };
          tot.push(ok(`${nhan}: gói nhiều cỡ — nút cỡ đổi cỡ và giá trên nút "${THEM[nn]}", không mở hộp, không đổi đơn; một chạm đặt 1 gói 400 g, chấm đếm ở nút cỡ; về cỡ 200 g đơn giữ nguyên`,
            JSON.stringify(luc) === JSON.stringify(lucMong), JSON.stringify(luc)));

          // Hộp chi tiết: bấm tên mở, không đặt số; Esc đóng, con trỏ về tên. Bấm ảnh cũng mở; Xong đóng, con trỏ về tên.
          const nutTen = theNhieu.locator('[data-mtv-mo-chi-tiet]');
          await nutTen.click();
          await theNhieu.locator('[data-mtv-hop]:popover-open').waitFor({ timeout: 5000 }).catch(() => {});
          const moTen = { hop: await theNhieu.locator('[data-mtv-hop]').isVisible(), o: (await docCo()).o };
          await p.keyboard.press('Escape');
          await cho(200);
          const veNut = await nutTen.evaluate(n => n === document.activeElement);
          await theNhieu.locator('[data-mtv-mo-anh]').click();
          await theNhieu.locator('[data-mtv-hop]:popover-open').waitFor({ timeout: 5000 }).catch(() => {});
          const moAnh = await theNhieu.locator('[data-mtv-hop]').isVisible();
          await theNhieu.locator('[data-mtv-hop] .nut-chinh[data-mtv-dong-hop]').click();
          await cho(200);
          const veTen = await nutTen.evaluate(n => n === document.activeElement);
          tot.push(ok(`${nhan}: hộp chi tiết — bấm tên mở, không đặt số; Esc đóng, con trỏ về tên; bấm ảnh mở hộp, Xong đóng, con trỏ về tên`,
            moTen.hop && moTen.o === '0 1' && veNut && moAnh && veTen, JSON.stringify({ moTen, veNut, moAnh, veTen })));
          tot.push(ok(`${nhan}: không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 2).join(' | ')));
          if (tot.includes(false)) await chupP(p, `huong-a-${nn}`);
        } finally {
          await c.close();
        }
      }

      // Bề rộng 320, 360, 390: hai cột thẻ, không tràn ngang (kể cả khi hộp chi tiết mở và khi thẻ đang có −, số, +);
      // "Xem phần thịt này" trong hộp nằm trên một dòng; − và + của thẻ nằm trong thẻ, cách nhau ít nhất 8px.
      mayGia.datKichBan('mua-thit-mo');
      for (const rong of [320, 360, 390]) {
        const { c, p } = await mo(duongMua('vi'), { rong, cao: 780 });
        const nhan = `hướng A ${duongMua('vi')} · ${rong}px`;
        try {
          const cot = await p.evaluate(() => getComputedStyle(document.querySelector('.mtv-luoi-the')).gridTemplateColumns.split(' ').length);
          const tranDau = await tranNgang(p);
          const theNhieu = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="ribeye-cap_200"]') });
          await theNhieu.locator('[data-mtv-mo-chi-tiet]').click();
          await theNhieu.locator('[data-mtv-hop]:popover-open').waitFor({ timeout: 5000 }).catch(() => {});
          await napMotDongLink(p);
          const vePhan = await p.evaluate(() => window.motDongLink(document.querySelector('[data-mtv-hop]:popover-open .mtv-ve-phan a')));
          const tranHop = await tranNgang(p);
          await p.keyboard.press('Escape');
          const theMot = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') });
          await theMot.locator('[data-mtv-mot-cham]').click();
          await cho(200);
          const buoc = await theMot.evaluate(a => {
            const k = a.getBoundingClientRect();
            const [tru, cong] = [...a.querySelectorAll('[data-mtv-buoc-the] [data-mtv-buoc]')].map(b => b.getBoundingClientRect());
            return { trong: [tru, cong].every(b => b.left >= k.left && b.right <= k.right && b.width >= 47.5 && b.height >= 47.5),
                     cach: Math.round(Math.max(cong.left - tru.right, cong.top - tru.bottom)) };
          });
          const tranBuoc = await tranNgang(p);
          // Nút cỡ (thẻ Thăn ngoại có ba cỡ, chữ dài nhất "1000 g"): trong thẻ, 48 × 48px trở lên, không đè nhau, chữ một dòng.
          const nutCo = await p.evaluate(() => [...document.querySelectorAll('#chon-goi article')].filter(a => a.querySelector('[data-mtv-co]')).map(a => {
            const k = a.querySelector('.mtv-the-chu').getBoundingClientRect();
            const n = [...a.querySelectorAll('[data-mtv-co]')];
            const r = n.map(x => x.getBoundingClientRect());
            const motDong = x => { const v = document.createRange(); v.selectNodeContents(x.firstChild); return v.getClientRects().length === 1; };
            return { ma: a.dataset.mtvThe, so: n.length, dung: r.every((x, i) => x.left >= k.left && x.right <= k.right && x.width >= 47.5 && x.height >= 47.5
              && r.every((y, j) => i === j || x.right <= y.left || y.right <= x.left || x.bottom <= y.top || y.bottom <= x.top)) && n.every(motDong) };
          }));
          ok(`${nhan}: hai cột thẻ, không tràn ngang (lúc đầu, hộp chi tiết mở, thẻ đang có −/+); "Xem phần thịt này" một dòng; − và + 48px trong thẻ, cách ≥ 8px; nút cỡ ≥ 48px trong thẻ, không đè nhau`,
             cot === 2 && tranDau <= 0 && tranHop <= 0 && tranBuoc <= 0 && vePhan && buoc.trong && buoc.cach >= 8 && nutCo.length >= 2 && nutCo.every(x => x.dung),
             JSON.stringify({ cot, tranDau, tranHop, tranBuoc, vePhan, buoc, nutCo }));
        } finally {
          await c.close();
        }
      }

      // Điện thoại xoay ngang 844 × 390: thanh "Xem đơn" gọn một hàng — giữa đầu trang và thanh còn ≥ 200px trang; cuộn
      // tới ô giao hàng thì giữa đầu trang và nút Đặt hàng cũng còn ≥ 200px.
      {
        const { c, p } = await mo(duongMua('vi'), { rong: 844, cao: 390 });
        try {
          const theMot = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') });
          await theMot.locator('[data-mtv-mot-cham]').click();
          await cho(200);
          await p.evaluate(() => window.scrollTo(0, 400));
          await cho(250);
          const khe = sel => p.evaluate(sel => {
            const dau = document.querySelector('header').getBoundingClientRect();
            const duoi = document.querySelector(sel)?.getBoundingClientRect();
            return duoi && duoi.height ? Math.round(duoi.top - Math.max(0, dau.bottom)) : null;
          }, sel);
          const kheThanh = await khe('[data-mtv-thanh]');
          await p.locator('form[data-mtv-form] [name="ho_ten"]').evaluate(e => e.scrollIntoView({ block: 'center' }));
          await cho(250);
          const kheNut = await khe('[data-mtv-nut-dat]');
          ok(`hướng A ${duongMua('vi')} · 844 × 390: giữa đầu trang và thanh "Xem đơn" ≥ 200px trang; giữa đầu trang và nút Đặt hàng (khi ô giao hàng trên màn hình) ≥ 200px`,
             kheThanh >= 200 && kheNut >= 200, JSON.stringify({ kheThanh, kheNut }));
        } finally {
          await c.close();
        }
      }

      // Trình duyệt chưa biết popover (Safari / iOS tới 16.x, Chrome dưới 114, Firefox dưới 125): giả lập bằng cách xóa API
      // popover khỏi HTMLElement.prototype trước khi trang chạy. Chromium vẫn áp kiểu [popover] của nó (ẩn, fixed, viền,
      // đệm) — trang phải tự đặt lại bằng lớp script gắn khi coPopover = false (gương của @supports not selector(:popover-open)
      // khi tắt JavaScript). Mong đợi: lưới một cột, hộp đứng gọn trong thẻ, không tên / nhãn bảo quản lặp, không nút chết, không
      // con trỏ bàn tay trên ảnh, mỗi cỡ gói đúng một cụm chọn trong thẻ, không tràn ngang; chọn 1 thì gói có đúng một cụm −/+,
      // dòng đơn và thanh "Xem đơn" khớp; đơn gửi được. Ba bề rộng 390, 360, 320.
      const BO_POPOVER = () => { for (const k of ['popover', 'showPopover', 'hidePopover', 'togglePopover']) delete HTMLElement.prototype[k]; };
      const moKhongPopover = async (rong, cao = 844) => {
        const c = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
        await c.addInitScript(BO_POPOVER);
        const p = await c.newPage();
        const loiJs = [];
        p.on('pageerror', e => loiJs.push(e.message));
        await p.goto(goc + duongMua('vi'), { waitUntil: 'load', timeout: 60000 });
        return { c, p, loiJs };
      };
      /** Chạy trong trang: đo thẻ khi chưa biết popover. */
      const doKhongPopover = () => {
        const thay = e => !!e && e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
        const tuongTac = 'a[href], button, select, input, textarea, label, summary';
        const cacThe = [...document.querySelectorAll('#chon-goi article')];
        const saiThe = [];
        for (const a of cacThe) {
          const k = a.getBoundingClientRect();
          const ma = a.dataset.mtvThe;
          // Không gì rộng hơn thẻ.
          const tran = [...a.querySelectorAll('*')].filter(thay).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < k.left - 0.5 || r.right > k.right + 0.5); });
          if (tran.length) saiThe.push(`${ma}: ${tran.length} phần tử tràn thẻ (${tran[0].tagName}.${tran[0].className})`);
          // Tên và nhãn bảo quản đúng một lần.
          const ten = [...a.querySelectorAll('h3, .mtv-hop-ten')].filter(thay).length;
          const bq = [...a.querySelectorAll('.mtv-bao-quan')].filter(thay).length;
          if (ten !== 1 || bq !== 1) saiThe.push(`${ma}: tên ${ten} lần, nhãn bảo quản ${bq} lần`);
          // Không nút chết: mọi thứ thấy được mang popovertarget, mọi nút không phải −/+ hay lọc nhóm, mọi chỗ có con trỏ bàn
          // tay mà không nằm trong một phần tử tương tác.
          const chet = [...a.querySelectorAll('*')].filter(thay).filter(e =>
            e.hasAttribute('popovertarget') || (e.tagName === 'BUTTON' && !e.hasAttribute('data-mtv-buoc'))
              || (getComputedStyle(e).cursor === 'pointer' && !e.closest(tuongTac)));
          if (chet.length) saiThe.push(`${ma}: ${chet.length} chỗ bấm không làm gì (${chet[0].tagName}.${chet[0].className})`);
          // Mỗi cỡ gói đặt được: ô chọn thấy được, nằm trong hộp của thẻ, hộp nằm trong thẻ; đúng một cụm chọn (một ô, một +).
          for (const o of a.querySelectorAll('select.mtv-so')) {
            const hop = o.closest('[data-mtv-hop]');
            const r = o.getBoundingClientRect();
            const h = hop?.getBoundingClientRect();
            const cong = [...a.querySelectorAll('[data-mtv-buoc="1"]')].filter(thay).filter(b => (b.dataset.mtvKhoa ?? b.parentElement?.querySelector('select')?.name) === o.name).length;
            if (!thay(o) || !h || r.left < h.left - 0.5 || r.right > h.right + 0.5 || h.left < k.left - 0.5 || h.right > k.right + 0.5 || cong !== 1)
              saiThe.push(`${o.name}: ô ${thay(o) ? 'thấy' : 'ẩn'}, ${cong} nút +, ô ${Math.round(r.left)}–${Math.round(r.right)}, hộp ${h ? `${Math.round(h.left)}–${Math.round(h.right)}` : 'không'}, thẻ ${Math.round(k.left)}–${Math.round(k.right)}`);
          }
        }
        return { soThe: cacThe.length, cot: getComputedStyle(document.querySelector('.mtv-luoi-the')).gridTemplateColumns.split(' ').length,
                 tran: document.documentElement.scrollWidth - document.documentElement.clientWidth, saiThe };
      };
      for (const rong of [390, 360, 320]) {
        mayGia.datKichBan('mua-thit-mo');
        const menu = menuCua('mua-thit-mo', 'vi');
        const { c, p, loiJs } = await moKhongPopover(rong);
        const nhan = `chưa biết popover ${duongMua('vi')} · ${rong} × 844`;
        try {
          const dau = await p.evaluate(doKhongPopover);
          ok(`${nhan}: lưới một cột, không tràn ngang, mỗi thẻ: tên và nhãn bảo quản một lần, không chỗ bấm chết, không gì rộng hơn thẻ, mỗi cỡ gói một cụm chọn trong hộp của thẻ`,
             dau.soThe > 0 && dau.cot === 1 && dau.tran <= 0 && dau.saiThe.length === 0, JSON.stringify({ ...dau, saiThe: dau.saiThe.slice(0, 6) }));
          // Tên của thẻ (nút tên ẩn ở đây) hiện thành chữ và tới được trình đọc màn hình như tên của h3 — nội dung sinh
          // ::after của span .mtv-ten-chu, span đó đang hiện. textContent của h3 vẫn đúng một tên (không chép lần hai).
          const tenThe = await p.locator('#chon-goi article').evaluateAll(as => as.map(a => {
            const h = a.querySelector('h3');
            return { ten: (a.querySelector('.mtv-hop-ten') ?? h)?.textContent?.trim() ?? '', cao: h?.getBoundingClientRect().height ?? 0, chu: h?.textContent?.trim() ?? '' };
          }));
          const saiTen = [];
          for (const t of tenThe) {
            const so = await p.getByRole('heading', { level: 3, name: t.ten, exact: true }).count();
            if (!t.ten || so !== 1 || t.cao < 16 || t.chu !== t.ten) saiTen.push({ ...t, so });
          }
          ok(`${nhan}: tên mỗi thẻ hiện thành chữ và là tên của h3 cho trình đọc màn hình (đúng một tiêu đề mỗi tên); textContent của h3 đúng một tên`,
             tenThe.length > 0 && saiTen.length === 0, `${tenThe.length} thẻ · sai: ${JSON.stringify(saiTen.slice(0, 4))}`);
          const theMot = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') });
          // Ô chọn không thấy được thì chọn không được: ghi lại là hỏng, không làm đổ cả nhóm.
          const chonDuoc = await p.locator('select.mtv-so[name="top-blade_400"]').selectOption('1', { timeout: 5000 }).then(() => true).catch(() => false);
          await cho(250);
          const sau = await p.evaluate(doKhongPopover);
          const motCum = await theMot.evaluate(a => [...a.querySelectorAll('[data-mtv-buoc="1"], select.mtv-so')]
            .filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length);
          const { gio } = docGio([['top-blade_400', '1']], menu);
          const don = tinhDon(gio, menu, 0, THUE_SUAT_THU);
          const dongTrang = await docDong(p);
          await p.evaluate(() => window.scrollTo(0, 0));
          await cho(300);
          const thanh = { hien: await p.locator('[data-mtv-thanh]').isVisible(), chu: motDong(await p.locator('[data-mtv-thanh-chu]').innerText().catch(() => '')) };
          ok(`${nhan}: chọn 1 gói một cỡ — đúng một cụm (một ô, một +) trên thẻ, vẫn không tràn, dòng đơn đúng lib, thanh "Xem đơn" hiện đúng tổng có VAT`,
             chonDuoc && motCum === 2 && sau.tran <= 0 && sau.saiThe.length === 0 && JSON.stringify(dongTrang) === JSON.stringify(dongMong(don, 'vi'))
               && thanh.hien && thanh.chu.includes(CHU_DON.dem.vi(don.soGoi, don.soHop)) && thanh.chu.includes(dinhDangTien(don.tong)),
             JSON.stringify({ chonDuoc, motCum, tran: sau.tran, saiThe: sau.saiThe.slice(0, 4), dongTrang, thanh }));
          if (chonDuoc) {
            await dien(p);
            await datVaCho(p);
          }
          const goi = goiDat();
          ok(`${nhan}: đơn gửi được — tao_don_mua_thit đúng một lần, đúng giỏ, trang "đã nhận"; không lỗi JavaScript`,
             goi.length === 1 && JSON.stringify(goi[0].thamSo.p_gio) === JSON.stringify({ 'top-blade_400': 1 })
               && await p.locator('[data-ket-qua="da-nhan"]').count() === 1 && !loiJs.length,
             `${JSON.stringify(goi)} · ${loiJs.slice(0, 2).join(' | ')}`);
          if (dau.saiThe.length || sau.saiThe.length) await chupP(p, `khong-popover-${rong}`);
        } finally {
          await c.close();
        }
      }

      // Con trỏ không nằm dưới dải nút Đặt hàng dính đáy: 390 × 844, một gói đã chọn, ô hóa đơn đỏ mở; Tab từ ô giao hàng
      // đầu tiên tới link chính sách cuối — mỗi chỗ dừng không giao với dải nút Đặt hàng, không giao với thanh điều hướng đáy.
      {
        mayGia.datKichBan('mua-thit-mo');
        const { c, p } = await mo(duongMua('vi'));
        try {
          await p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') }).locator('[data-mtv-mot-cham]').click();
          await cho(200);
          await p.locator('#mtv-xuat-hoa-don').check();
          const cuoi = await p.locator('.mtv-dien [data-chinh-sach] a').last().evaluate(a => a.getAttribute('href'));
          // Bắt đầu từ nút + của dòng đơn (chỗ dừng ngay trước ô họ tên), Tab sang ô họ tên.
          await p.locator('[data-mtv-dong-don] [data-mtv-buoc="1"]').first().focus();
          const dung = [];
          for (let i = 0; i < 30; i++) {
            await p.keyboard.press('Tab');
            await cho(120);
            const x = await p.evaluate(() => {
              const e = document.activeElement;
              const r = e.getBoundingClientRect();
              const dai = document.querySelector('.mtv-nut-dat').getBoundingClientRect();
              const day = document.querySelector('.dieu-huong-day');
              const d = day && day.checkVisibility() ? day.getBoundingClientRect() : null;
              const giao = b => !!b && r.top < b.bottom && r.bottom > b.top && r.left < b.right && r.right > b.left;
              return { ten: e.id || e.getAttribute('name') || e.getAttribute('href') || e.tagName, trongDien: !!e.closest('[data-mtv-dien]'),
                       href: e.getAttribute('href'), o: [Math.round(r.top), Math.round(r.bottom)], dai: [Math.round(dai.top), Math.round(dai.bottom)],
                       sai: r.top < 0 || giao(dai) || giao(d) };
            });
            if (!x.trongDien) break;
            dung.push(x);
            if (x.href === cuoi) break;
          }
          const sai = dung.filter(x => x.sai);
          ok(`hướng A ${duongMua('vi')} · 390 × 844: Tab từ ô họ tên tới link chính sách cuối (ô hóa đơn đỏ mở) — mỗi chỗ dừng nằm trọn trên dải nút Đặt hàng và thanh điều hướng đáy`,
             dung.length >= 10 && dung[0].ten === 'mtv-ho-ten' && dung[dung.length - 1].href === cuoi && sai.length === 0,
             `${dung.length} chỗ dừng · sai: ${JSON.stringify(sai.slice(0, 4))}`);
        } finally {
          await c.close();
        }
      }
    }

    // ---- mua-thit-giao (đợt 3): khu vực / phí giao chủ đã công bố là dòng phụ của điều thứ nhất -----------------------
    mayGia.datKichBan('mua-thit-giao');
    for (const nn of NGON_NGU) {
      const { c, p } = await mo(duongMua(nn));
      try {
        const phuGiao = motDong(await p.locator('.mtv-ba-dieu li').first().locator('.mtv-dieu-phu').innerText().catch(() => ''));
        ok(`mua-thit-giao ${duongMua(nn)}: điều "${BA_DIEU[nn][0]}" có dòng phụ là chữ giao hàng chủ đã công bố`,
           phuGiao === motDong(GIAO_HANG_THU[nn]), phuGiao);
      } finally {
        await c.close();
      }
    }

    // ---- mua-thit-mo: chọn gói, đơn của bạn, thanh giỏ, đặt hàng, trang đã nhận ------------------------------------
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-mo');
      const menu = menuCua('mua-thit-mo', nn);
      const duong = duongMua(nn);
      const { c, p, loiJs } = await mo(duong);
      const nhan = `mua-thit-mo ${duong} · đặt hàng`;
      try {
        // Hộp chọn: mở bằng nút tên, con trỏ vào ô chọn đầu, bấm + hai lần, "Đã chọn" ở chân hộp, Xong đóng hộp.
        const theRibeye = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="ribeye-cap_200"]') });
        let hopMo = null;
        await trongHop(p, 'ribeye-cap_200', async hop => {
          // Con trỏ đọc khi hộp vừa mở, trước khi bấm + (bấm + thì con trỏ sang nút +). Script đưa con trỏ vào ô chọn ở
          // sự kiện toggle — trình duyệt XẾP HÀNG sự kiện này sau khi hộp hiện (chuẩn HTML), nên đọc ngay thì có lúc còn
          // null (máy CI chậm hơn: main đỏ sau PR #159). Đợi tối đa 3 giây cho con trỏ tới; không tới thì ghi null.
          await p.waitForFunction(() => document.activeElement?.getAttribute('name') === 'ribeye-cap_200', null, { timeout: 3000 }).catch(() => {});
          const focus = await p.evaluate(() => document.activeElement?.getAttribute('name') ?? null);
          const cong = hop.locator('select.mtv-so[name="ribeye-cap_200"] ~ [data-mtv-buoc="1"]');
          await cong.click();
          await cong.click();
          hopMo = {
            focus,
            daChon: motDong(await hop.locator('.mtv-hop-chan [data-mtv-da-chon]').innerText()),
            khung: await hop.boundingBox(),
          };
        });
        const daChonThe = await theRibeye.locator('.mtv-the-chan [data-mtv-da-chon]').evaluate(e => (e.hidden ? '' : e.textContent.replace(/\s+/g, ' ').trim()));
        const soThe = motDong(await theRibeye.locator('[data-mtv-mua="ribeye-cap_200"] [data-mtv-so-the]').innerText().catch(() => ''));
        // Esc đóng hộp (popover tự đóng) — ô chọn vẫn giữ số.
        await theRibeye.locator('[data-mtv-mo-chi-tiet]').click();
        await p.keyboard.press('Escape');
        const escDong = await theRibeye.locator('[data-mtv-hop]').isHidden();
        await chonSo(p, 'kim-chi-cai-thao_500', '1');
        const { gio } = docGio([['ribeye-cap_200', '2'], ['kim-chi-cai-thao_500', '1']], menu);
        const don = tinhDon(gio, menu, 0, THUE_SUAT_THU);
        const dongTrang = await docDong(p);
        const tamTinh = motDong(await p.locator('[data-mtv-tam-tinh]').innerText());
        const dongThue = motDong(await p.locator('[data-mtv-thue]').innerText());
        const dongTong = motDong(await p.locator('[data-mtv-tong]').innerText());
        await p.evaluate(() => window.scrollTo(0, 0));
        await cho(200);
        const thanhHien = await p.locator('[data-mtv-thanh]').isVisible();
        const thanhChu = motDong(await p.locator('[data-mtv-thanh-chu]').innerText().catch(() => ''));
        await p.locator('#dat-hang').scrollIntoViewIfNeeded();
        await cho(300);
        const thanhKhiODat = await p.locator('[data-mtv-thanh]').isVisible();
        await dien(p);
        await datVaCho(p);
        const url = new URL(p.url());
        const goi = goiDat();
        const ts = goi[0]?.thamSo ?? {};
        const tot = [
          ok(`${nhan}: hộp chọn mở bằng tên (con trỏ vào ô chọn đầu, nằm trọn trong màn 390px), "Đã chọn: 2 gói" ở chân hộp và trên thẻ, số 2 giữa − và + của thẻ, Esc đóng hộp`,
             hopMo?.focus === 'ribeye-cap_200' && hopMo.daChon === CHU_DON.daChon[nn](2, 0) && daChonThe === CHU_DON.daChon[nn](2, 0) && soThe === '2'
               && hopMo.khung && hopMo.khung.x >= 0 && hopMo.khung.x + hopMo.khung.width <= 390 + 0.5 && hopMo.khung.y >= 0 && hopMo.khung.y + hopMo.khung.height <= 844 + 0.5
               && escDong, JSON.stringify({ hopMo, daChonThe, soThe, escDong })),
          ok(`${nhan}: "Đơn của bạn" đúng từng dòng của lib; tạm tính ${dinhDangTien(don.tamTinh)}`,
             JSON.stringify(dongTrang) === JSON.stringify(dongMong(don, nn)) && tamTinh.endsWith(dinhDangTien(don.tamTinh)),
             `${JSON.stringify(dongTrang)} · ${tamTinh}`),
          ok(`${nhan}: VAT ${THUE_SUAT_THU}% ${dinhDangTien(don.tienThue)}, tổng ${dinhDangTien(don.tong)}; đơn gửi database kèm đúng thuế suất đã in`,
             dongThue.startsWith(CHU_DON.vat[nn](THUE_SUAT_THU)) && dongThue.endsWith(dinhDangTien(don.tienThue)) && dongTong.includes(CHU_DON.tong[nn])
               && dongTong.endsWith(dinhDangTien(don.tong)) && don.tong === don.tamTinh + don.tienThue && ts.p_thue_phan_tram === THUE_SUAT_THU,
             `${dongThue} · ${dongTong} · ${ts.p_thue_phan_tram}`),
          ok(`${nhan}: thanh giỏ hiện ở đầu trang khi có gói (đếm, tổng có VAT), ẩn khi khối Đặt hàng trên màn hình`,
             thanhHien && thanhChu.includes(dinhDangTien(don.tong)) && !thanhKhiODat, `${thanhHien} «${thanhChu}» · ${thanhKhiODat}`),
          ok(`${nhan}: tao_don_mua_thit đúng một lần, đúng giỏ, giá đã thấy, họ tên, số điện thoại, địa chỉ, thứ tiếng`,
             goi.length === 1 && JSON.stringify(ts.p_gio) === JSON.stringify({ 'ribeye-cap_200': 2, 'kim-chi-cai-thao_500': 1 })
               && ts.p_gia_da_xem?.['ribeye-cap_200'] === 400000 && ts.p_gia_da_xem?.['kim-chi-cai-thao_500'] === 90000
               && ts.p_ho_ten === KHACH_MUA.ho_ten && ts.p_sdt === KHACH_MUA.sdt && ts.p_dia_chi === KHACH_MUA.dia_chi
               && ts.p_ngon_ngu === nn && /^[0-9a-f-]{36}$/.test(ts.p_ma_gui ?? ''), JSON.stringify(goi)),
          ok(`${nhan}: trang "đã nhận" — h1 "${CAU_DAT_HANG.daNhan[nn]}", có mã đơn, không form`,
             motDong(await p.locator('h1').innerText()) === CAU_DAT_HANG.daNhan[nn]
               && /^[0-9A-Z]{6}$/.test(await p.locator('[data-ket-qua="da-nhan"]').getAttribute('data-ma') ?? '')
               && await p.locator('form[data-mtv-form]').count() === 0),
          ok(`${nhan}: địa chỉ trang sau khi đặt là đường dẫn trơn #da-nhan — không giỏ, không dữ liệu khách`,
             url.pathname === duong && url.search === '' && url.hash === '#da-nhan' && !coDuLieuKhach(decodeURIComponent(url.href)), url.href),
          ok(`${nhan}: không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 2).join(' | ')),
        ];
        const camDaNhan = timChuoiCam(chuHienRa(boTienDaChot(await p.content(), duong)));
        tot.push(ok(`${nhan}: trang "đã nhận" không chữ cấm`, camDaNhan.length === 0, camDaNhan.map(x => x.tim_thay).join(' | ')));
        await p.reload({ waitUntil: 'load' });
        tot.push(ok(`${nhan}: tải lại trang "đã nhận" (cookie dùng một lần) → trang chọn gói, không tạo đơn thứ hai`,
          await p.locator('form[data-mtv-form]').count() === 1 && goiDat().length === 1));
        if (tot.includes(false)) await chupP(p, `dat-${nn}`);
      } finally {
        await c.close();
      }
    }

    // ---- Bấm đúp khi database chậm: một lần gọi --------------------------------------------------------------------
    {
      mayGia.datKichBan('mua-thit-mo', { cham: 1500 });
      const { c, p } = await mo(duongMua('vi'));
      await chonSo(p, 'than-ngoai_400', '1');
      await dien(p);
      await datVaCho(p, { dup: true });
      ok('Bấm đúp Đặt hàng khi database chậm → tao_don_mua_thit đúng một lần, trang "đã nhận"',
         (mayGia.dem().tao_don_mua_thit ?? 0) === 1 && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify(mayGia.dem()));
      await c.close();
    }

    // ---- Giỏ rỗng: không gửi ---------------------------------------------------------------------------------------
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-mo');
      const { c, p } = await mo(duongMua(nn));
      await dien(p);
      await nutDat(p).click();
      await cho(400);
      ok(`${duongMua(nn)}: giỏ rỗng bấm Đặt hàng → không gọi database, ở lại trang, báo "${CHU_DON.donTrong[nn]}"`,
         (mayGia.dem().tao_don_mua_thit ?? 0) === 0 && new URL(p.url()).pathname === duongMua(nn)
           && motDong(await p.locator('[data-mtv-bao]').innerText()) === CHU_DON.donTrong[nn]);
      await c.close();
    }

    // ---- Tắt JavaScript: vẫn đặt được ------------------------------------------------------------------------------
    {
      mayGia.datKichBan('mua-thit-mo');
      const { c, p } = await mo(duongMua('vi'), { js: false });
      // Hộp chọn là popover mở bằng popovertarget: chạy không cần JavaScript.
      let buocHien = true;
      // Đợt 3: nút lọc nhóm chỉ chạy nhờ script — tắt JavaScript thì không có, mọi thẻ cùng hiện.
      const locKhongJs = await p.locator('[data-mtv-loc]').isVisible();
      const theKhongJs = await p.evaluate(() => [...document.querySelectorAll('#chon-goi article')].every(a => a.checkVisibility()));
      ok('Tắt JavaScript: không nút lọc nhóm, mọi thẻ cùng hiện', !locKhongJs && theKhongJs, JSON.stringify({ locKhongJs, theKhongJs }));
      await chonSo(p, 'top-blade_400', '2').catch(() => {});
      await trongHop(p, 'top-blade_400', async hop => { buocHien = await hop.locator('[data-mtv-buoc]').first().isVisible(); }).catch(() => {});
      // Không script thì nút "Thêm" và nút cỡ của thẻ vẫn là popovertarget — mở hộp chi tiết, số không đổi.
      const theMotKhongJs = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="top-blade_400"]') });
      await theMotKhongJs.locator('[data-mtv-mot-cham]').click().catch(() => {});
      const motChamKhongJs = { hop: await theMotKhongJs.locator('[data-mtv-hop]').isVisible(), buocThe: await theMotKhongJs.locator('[data-mtv-buoc-the]').isVisible(),
                               o: await p.locator('select.mtv-so[name="top-blade_400"]').inputValue() };
      await p.keyboard.press('Escape');
      const theNhieuKhongJs = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="ribeye-cap_200"]') });
      await theNhieuKhongJs.locator('[data-mtv-co="ribeye-cap_400"]').click().catch(() => {});
      const nutCoKhongJs = await theNhieuKhongJs.locator('[data-mtv-hop]').isVisible();
      await p.keyboard.press('Escape');
      ok('Tắt JavaScript: nút "Thêm" và nút cỡ của thẻ mở hộp chi tiết (popovertarget), số giữ nguyên, cụm −/+ của thẻ không hiện',
         motChamKhongJs.hop && !motChamKhongJs.buocThe && motChamKhongJs.o === '2' && nutCoKhongJs, JSON.stringify({ ...motChamKhongJs, nutCoKhongJs }));
      await dien(p);
      await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), nutDat(p).click()]);
      const ts = goiDat()[0]?.thamSo ?? {};
      ok('Tắt JavaScript: hộp chọn vẫn mở / đóng (popover), nút −/+ không hiện; chọn bằng ô chọn, đặt hàng được (form POST), trang "đã nhận"',
         !buocHien && JSON.stringify(ts.p_gio) === JSON.stringify({ 'top-blade_400': 2 }) && ts.p_gia_da_xem?.['top-blade_400'] === 360000
           && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify(ts));
      await c.close();
    }

    // ---- 0125 · Hóa đơn đỏ: bốn ô ẩn tới khi chọn ô; trống → lỗi sát ô, không gọi; đủ → p_hoa_don đã chuẩn hóa ------
    const HOA_DON_THU = { hoa_don_ten_don_vi: 'Công ty TNHH Thử Nghiệm', hoa_don_ma_so_thue: '0123 456 789', hoa_don_email: 'ketoan@example.com' };
    const dienHoaDon = async (p, o = HOA_DON_THU) => { for (const [ten, v] of Object.entries(o)) await p.fill(`form[data-mtv-form] [name="${ten}"]`, v); };
    const loiHoaDon = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-mtv-loi]')]
      .map(e => [e.dataset.mtvLoi, e.hidden ? null : e.textContent.trim()])));
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-mo');
      const { c, p, loiJs } = await mo(duongMua(nn));
      try {
        const oHd = p.locator('#mtv-hoa-don-o');
        const anLucDau = await oHd.isHidden();
        const hang = await p.locator('.mtv-hoa-don-chon').boundingBox();
        const tuVe = await p.locator('#mtv-xuat-hoa-don').evaluate(o => getComputedStyle(o).appearance);
        await chonSo(p, 'ribeye-cap_200', '1');
        await dien(p);
        await p.locator('#mtv-xuat-hoa-don').check();
        const hienKhiChon = await oHd.isVisible();
        await nutDat(p).click();
        await cho(300);
        const loi = await loiHoaDon(p);
        const conTro = await p.evaluate(() => document.activeElement?.getAttribute('name') ?? null);
        const goiKhiTrong = goiDat().length;
        await dienHoaDon(p);
        const loiTat = Object.values(await loiHoaDon(p)).every(v => v === null);
        await datVaCho(p);
        const ts = goiDat()[0]?.thamSo ?? {};
        const tot = [
          ok(`${duongMua(nn)}: bốn ô hóa đơn ẩn khi mới vào; ô đánh dấu tự vẽ, hàng cao ≥ 48px; chọn ô thì bốn ô hiện`,
             anLucDau && hang?.height >= 47.5 && tuVe === 'none' && hienKhiChon, JSON.stringify({ anLucDau, hang, tuVe, hienKhiChon })),
          ok(`${duongMua(nn)}: chọn mà để trống → ba câu lỗi sát ô đúng chữ (CAU_HOA_DON), con trỏ về ô tên đơn vị, không gọi database`,
             loi.hoa_don_ten_don_vi === CAU_HOA_DON.thieuTenDonVi[nn] && loi.hoa_don_ma_so_thue === CAU_HOA_DON.saiMaSoThue[nn]
               && loi.hoa_don_email === CAU_HOA_DON.thieuEmailHoaDon[nn] && conTro === 'hoa_don_ten_don_vi' && goiKhiTrong === 0,
             JSON.stringify({ loi, conTro, goiKhiTrong })),
          ok(`${duongMua(nn)}: sửa đúng thì lỗi tắt; Đặt hàng gửi p_hoa_don đã chuẩn hóa; trang "đã nhận"`,
             loiTat && JSON.stringify(ts.p_hoa_don) === JSON.stringify({ ten_don_vi: 'Công ty TNHH Thử Nghiệm', ma_so_thue: '0123456789', dia_chi: null, email: 'ketoan@example.com' })
               && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify(ts)),
          ok(`${duongMua(nn)}: hóa đơn đỏ — không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 2).join(' | ')),
        ];
        if (tot.includes(false)) await chupP(p, `hoa-don-${nn}`);
      } finally {
        await c.close();
      }
    }
    {
      // Gõ dở (mã số thuế sai dạng) rồi bỏ chọn: bốn ô ẩn không chặn gì, không chữ nào của hóa đơn rời trình duyệt.
      mayGia.datKichBan('mua-thit-mo');
      const { c, p } = await mo(duongMua('vi'));
      await chonSo(p, 'ribeye-cap_200', '1');
      await dien(p);
      await p.locator('#mtv-xuat-hoa-don').check();
      await dienHoaDon(p, { hoa_don_ma_so_thue: '12', hoa_don_email: 'ketoan@' });
      await p.locator('#mtv-xuat-hoa-don').uncheck();
      await datVaCho(p);
      const ts = goiDat()[0]?.thamSo ?? {};
      ok('Hóa đơn đỏ: gõ dở hai ô (sai dạng) rồi bỏ chọn → đặt được, lời gọi không mang p_hoa_don, trang "đã nhận"',
         goiDat().length === 1 && !('p_hoa_don' in ts) && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify(ts));
      await c.close();
    }
    {
      // Tắt JavaScript: CSS hiện bốn ô khi chọn; máy chủ đọc và chuẩn hóa (13 số liền → 10 số - 3 số).
      mayGia.datKichBan('mua-thit-mo');
      const { c, p } = await mo(duongMua('vi'), { js: false });
      const an = await p.locator('#mtv-hoa-don-o').isHidden();
      await chonSo(p, 'top-blade_400', '1').catch(() => {});
      await dien(p);
      await p.locator('#mtv-xuat-hoa-don').check();
      const hien = await p.locator('#mtv-hoa-don-o').isVisible();
      await dienHoaDon(p, { ...HOA_DON_THU, hoa_don_ma_so_thue: '0123456789001' });
      await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), nutDat(p).click()]);
      const ts = goiDat()[0]?.thamSo ?? {};
      ok('Tắt JavaScript: bốn ô hóa đơn ẩn tới khi chọn ô, chọn thì CSS hiện; đặt được, p_hoa_don đã chuẩn hóa ở máy chủ',
         an && hien && ts.p_hoa_don?.ma_so_thue === '0123456789-001' && ts.p_hoa_don?.ten_don_vi === HOA_DON_THU.hoa_don_ten_don_vi
           && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify({ an, hien, ts }));
      await c.close();
    }
    {
      // Database từ chối đơn có hóa đơn: về trang, ô được chọn lại, bốn ô hiện, chữ đã gõ điền lại; địa chỉ trang sạch.
      mayGia.datKichBan('mua-thit-dat-loi');
      const { c, p } = await mo(duongMua('vi'));
      await chonSo(p, 'ribeye-cap_200', '1');
      await dien(p);
      await p.locator('#mtv-xuat-hoa-don').check();
      await dienHoaDon(p);
      await datVaCho(p);
      const chon = await p.locator('#mtv-xuat-hoa-don').isChecked();
      const hien = await p.locator('#mtv-hoa-don-o').isVisible();
      const giaTri = await p.evaluate(() => ['hoa_don_ten_don_vi', 'hoa_don_ma_so_thue', 'hoa_don_email']
        .map(ten => document.querySelector(`form[data-mtv-form] [name="${ten}"]`)?.value ?? null));
      const diaChiTrang = decodeURIComponent(p.url());
      ok('Hóa đơn đỏ: database từ chối → ô "Cần xuất hóa đơn đỏ" chọn lại, bốn ô hiện, chữ đã gõ điền lại; địa chỉ trang không mang tên đơn vị, mã số thuế, email',
         chon && hien && JSON.stringify(giaTri) === JSON.stringify(Object.values(HOA_DON_THU)) && !/Thử|0123|ketoan|example/.test(diaChiTrang),
         JSON.stringify({ chon, hien, giaTri, diaChiTrang }));
      await c.close();
    }

    // ---- 07/12/2026 · Không giao thịt đông lạnh ----------------------------------------------------------------------
    // Database giả vẫn bán gói "Thịt thử đông lạnh" (bịa, không phải hàng của quán; database thật cũng trả hàng đông
    // lạnh nếu quầy ghi thế). Trang dựng thật: không thẻ, không ô chọn, không JSON-LD Product, không nút lọc hay chữ đông
    // lạnh. Đơn POST thẳng (trang cũ còn mở, hay gửi tay) có gói đó: bị từ chối đúng câu của gói không còn bán (so với gói
    // database từ chối thật) và database KHÔNG được gọi ghi đơn. Outside Skirt (thịt mát; thay gói LA Galbi ngày
    // 21/12/2026, quán không bán LA Galbi): có thẻ, có JSON-LD Product, và đơn POST có gói Outside Skirt đi tới database.
    const CHU_DONG = ba(/đông lạnh/i, /frozen/i, /냉동/);
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-mo');
      const duong = duongMua(nn);
      const { c, p, loiJs } = await mo(duong);
      const tren = await p.evaluate(() => ({
        the: !!document.getElementById('goi-thit-thu-dong-lanh') || !!document.querySelector('[name^="thit-thu-dong-lanh_"]'),
        jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent))
          .some(j => (j['@graph'] ?? []).some(x => x.sku === 'thit-thu-dong-lanh')),
        matThe: !!document.getElementById('goi-outside-skirt') && !!document.querySelector('[name="outside-skirt_400"]'),
        matJsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent))
          .some(j => (j['@graph'] ?? []).some(x => x.sku === 'outside-skirt')),
        loc: [...document.querySelectorAll('[data-mtv-loc-nhom]')].map(b => b.dataset.mtvLocNhom),
      }));
      const chuChinh = await p.locator('main').innerText();
      const guiThang = async khoa => {
        const r = await c.request.post(goc + duong, {
          maxRedirects: 0, headers: { origin: goc },
          form: { ma_gui: crypto.randomUUID(), [khoa]: '1', [`gia_${khoa}`]: '360000', ...KHACH_MUA },
        });
        await p.goto(new URL(r.headers().location ?? duong, goc).href, { waitUntil: 'load' });
        return motDong(await p.locator('[data-ket-qua="loi"]').innerText().catch(() => ''));
      };
      const truoc = goiDat().length;
      const cauDong = await guiThang('thit-thu-dong-lanh_400');
      const sauDong = goiDat().length;
      const cauKhongBan = await guiThang('khong-con-ban_400');
      const sauKhongBan = goiDat().length;
      const cauMat = await guiThang('outside-skirt_400');
      const datMat = goiDat().slice(sauKhongBan);
      const cau = cauLoiDatabase('Có gói trong đơn không còn bán, vui lòng tải lại trang và chọn lại', nn, '');
      const tot = [
        ok(`khong-giao-dong-lanh ${duong}: gói đông lạnh (bịa) đang bán trong database không có thẻ, ô chọn, JSON-LD Product; nút lọc chỉ Tất cả, Thịt mát, Kim chi; không chữ đông lạnh`,
           !tren.the && !tren.jsonLd && JSON.stringify(tren.loc) === '["","mat","kim_chi"]' && !/Thịt thử|Frozen test|시험 소고기/.test(chuChinh) && !CHU_DONG[nn].test(chuChinh),
           JSON.stringify(tren)),
        ok(`khong-giao-dong-lanh ${duong}: Outside Skirt (thịt mát) có thẻ, ô chọn outside-skirt_400 và JSON-LD Product; tên Outside Skirt trên trang`,
           tren.matThe && tren.matJsonLd && /Outside Skirt/.test(chuChinh), JSON.stringify(tren)),
        ok(`khong-giao-dong-lanh ${duong}: đơn POST có gói đông lạnh bị từ chối đúng câu của gói không còn bán; database không được gọi ghi đơn`,
           cau !== '' && cauDong === cau && cauKhongBan === cau && sauDong === truoc && sauKhongBan === truoc + 1,
           JSON.stringify({ cauDong, cauKhongBan, truoc, sauDong, sauKhongBan })),
        ok(`khong-giao-dong-lanh ${duong}: đơn POST có gói Outside Skirt tới database đúng một lần, đúng giỏ { outside-skirt_400: 1 }, không câu lỗi`,
           cauMat === '' && datMat.length === 1 && JSON.stringify(datMat[0]?.thamSo?.p_gio) === JSON.stringify({ 'outside-skirt_400': 1 }),
           JSON.stringify({ cauMat, datMat: datMat.map(d => d.thamSo?.p_gio) })),
        ok(`khong-giao-dong-lanh ${duong}: không lỗi JavaScript`, !loiJs.length, loiJs.join(' | ')),
      ];
      if (tot.includes(false)) await chupP(p, `dong-lanh-${nn}`);
      await c.close();
    }

    // ---- Database từ chối: câu lỗi, giỏ và ô liên hệ điền lại --------------------------------------------------------
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-dat-loi');
      const duong = duongMua(nn);
      const { c, p, loiJs } = await mo(duong);
      await chonSo(p, 'ribeye-cap_200', '2');
      await dien(p);
      await datVaCho(p);
      const url = new URL(p.url());
      const cau = cauLoiDatabase('Giá vừa đổi, vui lòng tải lại trang để xem giá mới', nn, '');
      const tot = [
        ok(`mua-thit-dat-loi ${duong}: câu lỗi của database đúng thứ tiếng trên khối Giao hàng`,
           motDong(await p.locator('[data-ket-qua="loi"]').innerText().catch(() => '')) === cau, await p.locator('[data-ket-qua="loi"]').innerText().catch(() => '—')),
        ok(`mua-thit-dat-loi ${duong}: giỏ chọn sẵn từ địa chỉ trang (chỉ khóa gói, số gói); ô liên hệ điền lại từ sessionStorage`,
           url.search === '?ribeye-cap_200=2' && await p.locator('select.mtv-so[name="ribeye-cap_200"]').inputValue() === '2'
             && await p.locator('[name="ho_ten"]').inputValue() === KHACH_MUA.ho_ten && await p.locator('[name="dia_chi"]').inputValue() === KHACH_MUA.dia_chi
             && !coDuLieuKhach(decodeURIComponent(url.href)), url.href),
        ok(`mua-thit-dat-loi ${duong}: không lỗi JavaScript`, !loiJs.length, loiJs.join(' | ')),
      ];
      if (tot.includes(false)) await chupP(p, `dat-loi-${nn}`);
      await c.close();
    }

    // ---- Mất mạng giữa chừng: KHÔNG CHẮC, không form ---------------------------------------------------------------
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-dat-dut');
      const { c, p } = await mo(duongMua(nn));
      await chonSo(p, 'ribeye-cap_200', '1');
      await dien(p);
      await datVaCho(p);
      ok(`mua-thit-dat-dut ${duongMua(nn)}: h1 "${KHONG_CHAC_H1[nn]}", câu không chắc, nút gọi quán, không form, không "đã nhận"`,
         motDong(await p.locator('h1').innerText()) === KHONG_CHAC_H1[nn] && await p.locator('[data-ket-qua="khong-chac"]').count() === 1
           && await p.locator('main a[href^="tel:"]').count() === 1 && await p.locator('form[data-mtv-form]').count() === 0
           && await p.locator('[data-ket-qua="da-nhan"]').count() === 0);
      await c.close();
    }

    // ---- Tạm hết ở quầy: giá, không form đặt hàng ------------------------------------------------------------------
    mayGia.datKichBan('mua-thit-het-quay');
    for (const nn of NGON_NGU) {
      const { c, p } = await mo(duongMua(nn));
      const the = await docThe(p);
      ok(`mua-thit-het-quay ${duongMua(nn)}: mọi thẻ có giá "Từ" và "${TAM_HET[nn]}", không nút cỡ, không nút Thêm, không hộp, không ô chọn, không khối Đặt hàng, có câu tạm hết`,
         JSON.stringify(the) === JSON.stringify(theMong(menuCua('mua-thit-het-quay', nn), nn, false, 'mua-thit-het-quay'))
           && await p.locator('#dat-hang').count() === 0 && (await p.locator('main').innerText()).includes(HET_QUAY[nn]));
      await c.close();
    }
    // Gói hết thì link sang phần thịt nằm ngay trên thẻ (thẻ hẹp): chữ phải xuống dòng trong thẻ, không đẩy trang cuộn
    // ngang (lỗi gặp 08/12/2026: 48px ở 320, 13px ở 390 bản tiếng Việt).
    for (const nn of NGON_NGU) {
      for (const rong of [320, 360, 390, 600, 768]) {
        const { c, p } = await mo(duongMua(nn), { rong });
        await p.evaluate(() => document.fonts.ready);
        const tran = await tranNgang(p);
        const link = await p.locator('.mtv-the-chu > .mtv-ve-phan a').evaluateAll(as => as.map(a => {
          const chu = a.closest('.mtv-the-chu');
          const mep = chu.getBoundingClientRect().right - parseFloat(getComputedStyle(chu).paddingRight);
          const qua = Math.max(a.getBoundingClientRect().right, a.querySelector('svg').getBoundingClientRect().right) - mep;
          return { ma: a.closest('.mtv-the').dataset.mtvThe, qua: Math.round(qua * 10) / 10, cao: Math.round(a.getBoundingClientRect().height) };
        }));
        ok(`mua-thit-het-quay ${duongMua(nn)} ${rong}px: không cuộn ngang; link sang phần thịt trên thẻ nằm trong thẻ (cả mũi tên), cao ≥ 48px`,
           tran <= 0 && link.length > 0 && link.every(l => l.qua <= 0.5 && l.cao >= 48), `tràn ${tran}px · ${JSON.stringify(link)}`);
        await c.close();
      }
    }

    // ---- Đọc menu lỗi / mất mạng / treo ----------------------------------------------------------------------------
    for (const kichBan of ['mua-thit-loi', 'mua-thit-dut', 'mua-thit-treo']) {
      mayGia.datKichBan(kichBan);
      for (const nn of NGON_NGU) {
        const { c, p, thoiGian } = await mo(duongMua(nn));
        const nhan = `${kichBan} ${duongMua(nn)}`;
        ok(`${nhan}: "${LOI_H1[nn]}", nút gọi quán, không form, không giá${kichBan === 'mua-thit-treo' ? ', trả lời trong 6 giây' : ''}`,
           motDong(await p.locator('h1').innerText()) === LOI_H1[nn] && await p.locator('main a.nut-chinh[href^="tel:"]').count() === 1
             && await p.locator('form').count() === 0 && await p.locator('[data-tien]').count() === 0 && (kichBan !== 'mua-thit-treo' || thoiGian < 6000),
           `${thoiGian} ms`);
        await c.close();
      }
    }

    // ---- Chưa mở; và mua-thit-khong-zalo (0113: mở dù chưa có link Zalo) -------------------------------------------
    for (const kichBan of ['rong', 'day-du', 'mua-thit-rong', 'mua-thit-lech', 'mua-thit-khong-zalo']) {
      mayGia.datKichBan(kichBan);
      for (const nn of NGON_NGU) {
        const { c, p, r, loiJs } = await mo(duongMua(nn));
        const nhan = `${kichBan} ${duongMua(nn)}`;
        const dh = await dieuHuong(p, nn);
        if (kichBan === 'mua-thit-khong-zalo') {
          ok(`${nhan}: trang mở — form đặt hàng, năm mục điều hướng`, await p.locator('form[data-mtv-form]').count() === 1 && dh.so === 5 && dh.coMua);
        } else {
          ok(`${nhan}: không form, không giá, không lỗi JavaScript${kichBan === 'mua-thit-lech' ? '' : '; điều hướng bốn mục; mô tả "chưa mở"'}`,
             r?.status() === 200 && await p.locator('form').count() === 0 && await p.locator('[data-tien]').count() === 0 && !loiJs.length
               && (kichBan === 'mua-thit-lech' || (dh.so === 4 && !dh.coMua && await moTaMeta(p) === chu(nn).moTaMuaThitChuaMo)),
             `${dh.so} mục · ${await moTaMeta(p)}`);
        }
        await c.close();
      }
    }

    // ---- SEO 24/11/2026 · từ trang Các phần thịt bò tới đúng gói ---------------------------------------------------------
    // Menu thử có Ribeye with Cap, Outside Skirt và Top Blade (ba phần có mục ở trang kia; Outside Skirt thay LA Galbi
    // ngày 21/12/2026, mục LA Galbi bỏ); "Thịt thử đông lạnh" không lên trang Mua thịt về và không thuộc phần nào; "Ba chỉ bò Mỹ" không có link (trang Các phần
    // thịt bò bỏ mục ba chỉ ngày 04/12/2026); mọi phần khác không có gói. Mỗi link bấm được: tới trang Mua thịt về cùng thứ tiếng, thẻ
    // gói có thật và hiện. Chưa mở (mua-thit-rong): không nút nào. Nhãn chép tay.
    const NUT_MUA_GOI = ba('Mua gói này về nhà', 'Buy this pack to take home', '이 팩 포장 구매하기');
    const TRANG_PHAN = ba('/phan-thit-bo', '/en/beef-cuts', '/ko/beef-cuts');
    for (const [kichBan, mong] of [['mua-thit-mo', [['dau-than-ngoai', 'ribeye-cap'], ['diem-than', 'outside-skirt'], ['loi-vai-nguyen-gan', 'top-blade']]], ['mua-thit-rong', []]]) {
      mayGia.datKichBan(kichBan);
      for (const nn of ['vi', 'en', 'ko']) {
        const { c, p, r } = await mo(TRANG_PHAN[nn], { rong: 390 });
        const nut = await p.locator('[data-pb-mua-goi]').evaluateAll(as => as.map(a => [a.dataset.pbMuaGoi, a.getAttribute('href'), a.textContent.trim()]));
        ok(`${kichBan} ${TRANG_PHAN[nn]}: ${mong.length ? `nút "${NUT_MUA_GOI[nn]}" ở ${mong.map(m => m[0]).join(', ')} (và chỉ ở đó), đúng neo ${duongMua(nn)}#goi-<mã>` : 'trang Mua thịt về chưa mở → không nút nào'}`,
           r?.status() === 200 && JSON.stringify(nut) === JSON.stringify(mong.map(([phan, ma]) => [phan, `${duongMua(nn)}#goi-${ma}`, NUT_MUA_GOI[nn]])), JSON.stringify(nut));
        for (const [phan, href] of nut.map(n => [n[0], n[1]])) {
          await p.locator(`[data-pb-mua-goi="${phan}"]`).click();
          await p.waitForURL(u => u.pathname === duongMua(nn) && u.hash === `#${href.split('#')[1]}`, { timeout: 15000 }).catch(() => {});
          const the = p.locator(`#${href.split('#')[1]}`);
          ok(`${kichBan} ${TRANG_PHAN[nn]}: bấm nút của ${phan} → ${href}, thẻ gói có thật và hiện`,
             p.url().endsWith(href) && await the.count() === 1 && await the.isVisible(), p.url());
          await p.goBack();
        }
        await c.close();
      }
    }

    // ---- Bề rộng hẹp có giỏ: không tràn ngang ----------------------------------------------------------------------
    mayGia.datKichBan('mua-thit-mo');
    for (const rong of [320, 360, 768, 1024]) {
      const { c, p } = await mo(`${duongMua('vi')}?ribeye-cap_200=2&than-lung-cat-day_400=1`, { rong });
      ok(`mua-thit-mo · ${rong}px, giỏ có gói (sản phẩm tên 120 ký tự): không tràn ngang; ô chọn từ địa chỉ trang`,
         await tranNgang(p) <= 0 && await p.locator('select.mtv-so[name="ribeye-cap_200"]').inputValue() === '2', `${await tranNgang(p)} px`);
      await c.close();
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  await nhom('13 · META PIXEL KHI ĐÃ NỐI DATABASE: LEAD CHỈ SAU KHI DATABASE NHẬN, CONTACT, ĐẶT MUA THỊT, ĐỊA CHỈ TRANG KHÔNG MANG SỐ ĐIỆN THOẠI', async () => {
    const thamSo = duong => ({ content_name: duongDanTuongUng(duong, 'vi').replace(/^\//, '') || 'trang-chu', language: ngonNguCua(duong) });
    const tenSuKien = lenh => suKienTrong(lenh).map(l => l[1]);
    /** Một context mới (sessionStorage sạch), Meta bị chặn: lời gọi fbq nằm trong hàng đợi của trang. */
    const moTrang = async () => {
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      return { c, p, loiJs };
    };
    const dienVaGui = async (p, { dup = false } = {}) => {
      const nhan = p.locator('form[data-hoi-ban] label:has(input[name="gio"]:not([disabled]))').first();
      if (await nhan.count()) await nhan.click();
      else await p.locator('form[data-hoi-ban] input[name="gio"]:not([disabled])').first().check({ force: true });
      await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
      await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
      const nut = p.locator('form[data-hoi-ban] [type="submit"]').first();
      await nut.scrollIntoViewIfNeeded();
      const hop = await nut.boundingBox();
      const sau = p.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
      if (dup) await p.mouse.dblclick(hop.x + hop.width / 2, hop.y + hop.height / 2);
      else await p.mouse.click(hop.x + hop.width / 2, hop.y + hop.height / 2);
      const traLoi = await sau;
      await p.waitForLoadState('networkidle').catch(() => {});
      await cho(dup ? 1000 : 300);
      return traLoi;
    };
    const coChuKhach = s => s.includes(KHACH.sdt) || s.includes(KHACH.sdt.slice(1)) || s.includes(KHACH.ho_ten);

    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      for (const dup of [false, true]) {
        mayGia.datKichBan('day-du', dup ? { cham: 1500 } : {});
        const { c, p, loiJs } = await moTrang();
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const truoc = tenSuKien(await p.evaluate(docHangDoi));
        const traLoi = await dienVaGui(p, { dup });
        const htmlDaNhan = await traLoi?.text().catch(() => '') ?? '';
        const lenh = await p.evaluate(docHangDoi);
        const ma = (await p.locator('[data-ket-qua="da-nhan"]').getAttribute('data-ma').catch(() => null)) ?? '';
        const diaChi = p.url();
        await p.reload({ waitUntil: 'load' });
        const sauTaiLai = tenSuKien(await p.evaluate(docHangDoi));
        // Bấm Back về trang "đã nhận" mà trình duyệt lấy trang từ bộ nhớ đệm (không qua bfcache — hay gặp ở trình duyệt
        // trong app Facebook, Zalo): cùng HTML đó dựng lại, script chạy lại. Giả bằng route trả đúng HTML máy chủ đã trả.
        await c.route(goc + hoiBan, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: htmlDaNhan }), { times: 1 });
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const veTuDem = { the: await p.locator(`[data-ket-qua="da-nhan"][data-ma="${ma}"]`).count(), ten: tenSuKien(await p.evaluate(docHangDoi)) };
        const nhan = `${hoiBan}${dup ? ' (bấm đúp, database chậm)' : ''}`;
        const tot = [
          ok(`${nhan}: trước khi gửi chỉ có PageView`, JSON.stringify(truoc) === '["PageView"]', JSON.stringify(truoc)),
          ok(`${nhan}: database trả mã → thẻ "đã nhận" và ĐÚNG MỘT Lead, chỉ kèm ${JSON.stringify(thamSo(hoiBan))}`,
             !!ma && (mayGia.dem().tao_dat_ban ?? 0) === 1
               && JSON.stringify(suKienTrong(lenh)) === JSON.stringify([['track', 'PageView'], ['track', 'Lead', thamSo(hoiBan)]]),
             `mã «${ma}», tao_dat_ban ${mayGia.dem().tao_dat_ban ?? 0} lần, ${JSON.stringify(suKienTrong(lenh))}`),
          ok(`${nhan}: không lời gọi fbq nào mang họ tên, số điện thoại, mã đặt bàn`,
             !coChuKhach(JSON.stringify(lenh)) && !(ma && JSON.stringify(lenh).includes(ma)), JSON.stringify(lenh)),
          ok(`${nhan}: địa chỉ trang sau khi gửi là đường dẫn trơn — không họ tên, không số điện thoại`,
             new URL(diaChi).pathname === hoiBan && new URL(diaChi).search === '' && !coChuKhach(decodeURIComponent(diaChi)), diaChi),
          ok(`${nhan}: tải lại trang (kết quả qua cookie dùng một lần) → không thẻ "đã nhận", không Lead thứ hai`,
             !sauTaiLai.includes('Lead'), JSON.stringify(sauTaiLai)),
          ok(`${nhan}: Back về trang "đã nhận" lấy từ bộ nhớ đệm (cùng HTML, script chạy lại) → thẻ hiện lại nhưng không Lead thứ hai`,
             !!ma && veTuDem.the === 1 && JSON.stringify(veTuDem.ten) === '["PageView"]', JSON.stringify(veTuDem)),
          ok(`${nhan}: không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 3).join(' | ')),
        ];
        if (tot.includes(false)) await p.screenshot({ path: join(ANH_LOI, `pixel-lead-${nn}${dup ? '-dup' : ''}.png`), fullPage: true }).catch(() => {});
        await c.close();
      }

      for (const kichBan of ['dat-ban-500', 'dat-ban-dut', 'dat-ban-loi']) {
        mayGia.datKichBan(kichBan);
        const { c, p } = await moTrang();
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        await dienVaGui(p);
        const ten = tenSuKien(await p.evaluate(docHangDoi));
        ok(`${kichBan} ${hoiBan}: database không xác nhận → không Lead, không thẻ "đã nhận"`,
           !ten.includes('Lead') && await p.locator('[data-ket-qua="da-nhan"]').count() === 0, JSON.stringify(ten));
        await c.close();
      }
    }

    // Contact với link ĐÃ CÔNG BỐ: số điện thoại (day-du) ở Đến Beeftown. (Mua thịt về không còn link Zalo OA từ 0113.)
    // Không rời trang khi bấm: chặn ở pha nổi bọt, sau listener pha capture của Trang.astro.
    const khongRoiTrang = p => p.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('day-du');
      const den = duongDanTuongUng('/den-beeftown', nn);
      const { c, p } = await moTrang();
      await p.goto(goc + den, { waitUntil: 'load' });
      await khongRoiTrang(p);
      await p.locator('main a[href^="tel:"]:visible').first().click();
      ok(`${den}: bấm số điện thoại đã công bố → Contact ${JSON.stringify(thamSo(den))}`,
         JSON.stringify(suKienTrong(await p.evaluate(docHangDoi)).at(-1)) === JSON.stringify(['track', 'Contact', thamSo(den)]),
         JSON.stringify(suKienTrong(await p.evaluate(docHangDoi))));
      await c.close();

    }

    // InitiateCheckout (0113): bấm Đặt hàng có giỏ là form POST (chuyển trang) — fbevents.js giả báo từng lời gọi về đây.
    // Giỏ rỗng: không. Có giỏ: đúng một lần trước khi chuyển trang, chỉ kèm tên trang và thứ tiếng — không họ tên, số
    // điện thoại, mã đơn. Trang "đã nhận" không gửi thêm sự kiện mua hàng nào.
    for (const nn of NGON_NGU) {
      mayGia.datKichBan('mua-thit-mo');
      const mua = duongDanTuongUng('/mua-thit-ve', nn);
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const lenh = await ghiPixel(c);
      const p = await c.newPage();
      const choThuVien = () => p.waitForFunction(() => typeof window.fbq?.callMethod === 'function', null, { timeout: 10000 }).catch(() => {});
      await p.goto(goc + mua, { waitUntil: 'load' });
      await choThuVien();
      for (const [ten, v] of Object.entries({ ho_ten: KHACH.ho_ten, sdt: KHACH.sdt, dia_chi: '12 Nguyễn Huệ, phường Sài Gòn' })) {
        await p.fill(`form[data-mtv-form] [name="${ten}"]`, v);
      }
      await p.locator('form[data-mtv-form] [data-mtv-nut-dat]').click();
      await cho(300);
      const sauRong = tenSuKien(lenh);
      // Hộp chi tiết (popover của thẻ): mở bằng tên, chọn số, Xong.
      const theRibeye = p.locator('#chon-goi article', { has: p.locator('select.mtv-so[name="ribeye-cap_200"]') });
      await theRibeye.locator('[data-mtv-mo-chi-tiet]').click();
      await theRibeye.locator('select.mtv-so[name="ribeye-cap_200"]').selectOption('2');
      await theRibeye.locator('[data-mtv-hop] .nut-chinh').click();
      await Promise.all([
        p.waitForNavigation({ waitUntil: 'load', timeout: 30000 }),
        p.locator('form[data-mtv-form] [data-mtv-nut-dat]').click(),
      ]);
      await choThuVien();
      const sauGui = tenSuKien(lenh);
      const goi = suKienTrong(lenh).filter(l => l[1] === 'InitiateCheckout');
      ok(`${mua}: giỏ rỗng bấm Đặt hàng → không InitiateCheckout`, JSON.stringify(sauRong) === '["PageView"]', JSON.stringify(sauRong));
      ok(`${mua}: có giỏ bấm Đặt hàng → đúng một InitiateCheckout trước khi chuyển trang, chỉ kèm ${JSON.stringify(thamSo(mua))}; trang "đã nhận" chỉ PageView`,
         JSON.stringify(sauGui) === '["PageView","InitiateCheckout","PageView"]'
           && JSON.stringify(goi[0]) === JSON.stringify(['track', 'InitiateCheckout', thamSo(mua)])
           && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, JSON.stringify(suKienTrong(lenh)));
      ok(`${mua}: không lời gọi fbq nào mang họ tên, số điện thoại, địa chỉ, mã đơn`,
         !/Khách Thử|0912345678|Nguyễn Huệ/.test(JSON.stringify(lenh))
           && !JSON.stringify(lenh).includes(await p.locator('[data-ket-qua="da-nhan"]').getAttribute('data-ma').catch(() => 'x') ?? 'x'));
      await c.close();
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  await nhom('14 · ĐĂNG NHẬP NỘI BỘ KHÔNG THÀNH (Supabase Auth giả): CÂU LỖI SAU MỘT LƯỢT GET, EMAIL ĐIỀN LẠI, LỊCH SỬ KHÔNG CÒN MỤC POST', async () => {
    // Rà soát vòng bốn của PR #188: trang đăng nhập báo lỗi ngay trong trả lời của lượt gửi form thì mục lịch sử đó
    // là một lượt POST giữ nguyên thân form (email, mật khẩu). Nay mọi lượt gửi trả 303 về GET /noi-bo/dang-nhap; câu
    // lỗi và email đã gõ đi qua cookie ngắn hạn (lib/phien.ts, guiFormDangNhap). Ở đây là đăng nhập không thành THẬT:
    // đã nối database nên trang hiện form thật, gõ và bấm như nhân viên; Supabase Auth giả trả sai mật khẩu / quá hạn
    // mức / cắt kết nối (gia-supabase.mjs, traLoiAuth) và ĐẾM số lượt đăng nhập nó nhận — F5, Quay lại, Tiến không
    // được thêm lượt nào. Bản build, bfcache, đo ở tầng mạng: trinh-duyet.mjs nhóm 4.
    const { CAU_DANG_NHAP_TAM } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'qua-tai.ts')).href);
    // "Sai mật khẩu" chép tay (câu cũ của trang, phải giữ nguyên chữ); hai câu bận lấy từ nguồn duy nhất của chúng.
    const CAU = { sai: { vi: 'Email hoặc mật khẩu không đúng.', en: 'Wrong email or password.' }, ...CAU_DANG_NHAP_TAM };
    for (const [nn, dauEmail, loai] of [['vi', 'sai', 'sai'], ['vi', 'ban', 'qua_tai'], ['vi', 'dut', 'mat_ket_noi'], ['en', 'sai', 'sai'], ['en', 'ban', 'qua_tai'], ['en', 'dut', 'mat_ket_noi']]) {
      const ten = `${nn} · ${loai}`;
      const email = `${dauEmail}@beeftown.test`;
      const matKhau = `Mk-${loai}-${Date.now()}-bi-mat`;
      mayGia.datKichBan('day-du');   // xóa bộ đếm
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const p = await c.newPage();
      const luot = [];
      p.on('request', r => {
        const u = new URL(r.url());
        if (u.origin === goc) luot.push({ cach: r.method(), duong: u.pathname + u.search, trang: r.isNavigationRequest(), than: r.postData() ?? '' });
      });
      const traLoiTrang = [];
      p.on('response', r => { if (r.request().isNavigationRequest() && new URL(r.url()).origin === goc) traLoiTrang.push({ cach: r.request().method(), duong: new URL(r.url()).pathname, ma: r.status(), dem: r.headers()['cache-control'] ?? '' }); });
      const hopThoai = [];
      p.on('dialog', d => { hopThoai.push(d.message()); d.dismiss().catch(() => {}); });
      const soLanDangNhap = () => mayGia.dem()['auth:dang_nhap'] ?? 0;
      const docTrang = () => p.evaluate(() => ({
        loi: document.querySelector('.nb-bao.loi')?.textContent?.trim() ?? null,
        email: document.querySelector('input[name="email"]')?.value ?? null,
        mk: document.querySelector('input[name="mat_khau"]')?.value ?? null,
      })).catch(() => ({}));
      const choYen = async () => { await p.waitForLoadState('load').catch(() => {}); await cho(400); };

      await p.goto(goc + `/noi-bo/dang-nhap?nn=${nn}`, { waitUntil: 'load' });   // đặt cookie ngôn ngữ, về /noi-bo/dang-nhap
      if (!ok(`${ten}: trang đăng nhập (đã nối database) hiện form thật`, await p.locator('form.nb-the input[name="mat_khau"]').count() === 1, p.url())) {
        await chupLoi(`dang-nhap-${nn}-${loai}`); await c.close(); continue;
      }
      await p.fill('input[name="email"]', email);
      await p.fill('input[name="mat_khau"]', matKhau);
      const moc = luot.length;
      await Promise.all([p.waitForNavigation({ timeout: 20_000 }), p.click('form.nb-the button[type="submit"]')]);
      await choYen();
      const sauGui = await docTrang();
      const post = luot.slice(moc).filter(l => l.trang && l.cach === 'POST');
      ok(`${ten}: Supabase Auth giả nhận đúng MỘT lượt đăng nhập; trình duyệt gửi đúng một lượt POST`, soLanDangNhap() === 1 && post.length === 1,
         `đăng nhập: ${soLanDangNhap()} · ${JSON.stringify(luot.slice(moc).filter(l => l.trang).map(l => `${l.cach} ${l.duong}`))}`);
      ok(`${ten}: RÀ SOÁT VÒNG BỐN — lượt POST trả 303, trang báo lỗi là lượt GET /noi-bo/dang-nhap (không no-store thì không đạt)`,
         JSON.stringify(traLoiTrang.slice(-2).map(t => `${t.cach} ${t.duong} ${t.ma}`)) === JSON.stringify(['POST /noi-bo/dang-nhap 303', 'GET /noi-bo/dang-nhap 200'])
         && /no-store/.test(traLoiTrang.at(-1)?.dem ?? '') && p.url() === goc + '/noi-bo/dang-nhap', `${JSON.stringify(traLoiTrang)} · ${p.url()}`);
      ok(`${ten}: câu lỗi đúng từng chữ (${nn})${loai === 'sai' ? '' : ' — nói rõ không phải do sai mật khẩu'}`, sauGui.loi === CAU[loai][nn], JSON.stringify(sauGui.loi));
      ok(`${ten}: email đã gõ được điền lại, ô mật khẩu trống; mật khẩu không nằm ở đâu trong trang`,
         sauGui.email === email && sauGui.mk === '' && !(await p.content()).includes(matKhau), JSON.stringify({ ...sauGui, mk: sauGui.mk === matKhau ? '(mật khẩu)' : sauGui.mk }));

      // F5 trên trang báo lỗi, Quay lại + F5, Tiến + F5: không lượt POST nào, Supabase không nhận thêm lượt đăng nhập nào.
      const moc2 = luot.length;
      await p.reload({ waitUntil: 'load' }).catch(() => {}); await choYen();
      const sauF5 = await docTrang();
      await p.evaluate(() => history.back()).catch(() => {}); await choYen();
      await p.reload({ waitUntil: 'load' }).catch(() => {}); await choYen();
      await p.evaluate(() => history.forward()).catch(() => {}); await choYen();
      await p.reload({ waitUntil: 'load' }).catch(() => {}); await choYen();
      const sau = luot.slice(moc2);
      ok(`${ten}: RÀ SOÁT VÒNG BỐN — F5, Quay lại + F5, Tiến + F5: không lượt POST nào, Supabase không nhận thêm lượt đăng nhập nào, không hộp thoại`,
         sau.filter(l => l.trang).length >= 3 && sau.every(l => l.cach !== 'POST' && !l.than.includes(matKhau)) && soLanDangNhap() === 1 && hopThoai.length === 0,
         `đăng nhập: ${soLanDangNhap()} · ${JSON.stringify(sau.filter(l => l.trang).map(l => `${l.cach} ${l.duong}`))} · hộp thoại: ${JSON.stringify(hopThoai)}`);
      ok(`${ten}: F5 trên trang báo lỗi là form trống — câu lỗi chỉ hiện một lần, email không còn`,
         sauF5.loi === null && sauF5.email === '' && sauF5.mk === '', JSON.stringify(sauF5));
      await c.close();
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  await nhom('15 · HỆ THỐNG BẬN ĐÚNG LÚC GỬI FORM (Supabase Auth giả bận): LỊCH SỬ KHÔNG CÒN MỤC POST, TOKEN KHÔNG BỊ GỬI LẠI', async () => {
    // Issue #194, đợt 3. Supabase bận đúng lúc bấm Lưu thì middleware trả trang 503 "hệ thống đang bận" làm trả lời của
    // lượt POST (lib/qua-tai.ts, trangQuaTai): mục lịch sử đó giữ nguyên thân form — ở đây là refresh token của Zalo
    // OA. Trang 503 vẫn giữ (lượt POST nhận trả lời lỗi nên trình duyệt còn bản lưu đệm của trang form — lời dặn "bấm
    // Quay lại rồi gửi lại" đúng; phần đó đo ở trinh-duyet.mjs nhóm 4), nhưng tự thay mục của nó bằng GET
    // /noi-bo/chua-ghi. Form gửi đi được dựng trên một trang công khai của chính website (trang 404 — không Meta Pixel,
    // không hỏi Supabase): lúc Supabase bận thì không trang nội bộ nào mở ra được để có form mà bấm. Cookie phiên đặt
    // thẳng, access token "ban-…" để Supabase Auth giả trả 429 cho lượt kiểm phiên (gia-supabase.mjs, traLoiAuth).
    const CAU = {
      vi: { chuaGhi: 'Thao tác vừa gửi CHƯA được ghi.', khongDangXuat: 'Bạn KHÔNG bị đăng xuất.', guiLai: 'Đợi vài giây, bấm nút Quay lại của trình duyệt rồi gửi lại.', taiLai: 'Tải lại trang' },
      en: { chuaGhi: 'What you just sent was NOT saved.', khongDangXuat: 'You have NOT been logged out.', guiLai: 'Wait a few seconds, press the browser Back button, then send it again.', taiLai: 'Reload the page' },
    };
    const DICH = '/noi-bo/zalo/cai-dat';
    for (const nn of ['vi', 'en']) {
      const ten = `${nn} · Cài đặt Zalo`;
      const token = `rt-zalo-thu-${nn}-${Date.now()}-bi-mat-AbCdEf0123456789`;
      mayGia.datKichBan('day-du');   // xóa bộ đếm
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      await c.addCookies([
        { name: 'bt_phien', value: encodeURIComponent(JSON.stringify({ access_token: `ban-${nn}-${Date.now()}`, refresh_token: 'rt-phien-thu' })), url: goc },
        { name: 'nb_ngon_ngu', value: nn, url: goc + '/noi-bo' },
      ]);
      const p = await c.newPage();
      const cdp = await c.newCDPSession(p);
      const luot = [];
      p.on('request', r => {
        const u = new URL(r.url());
        if (u.origin === goc) luot.push({ cach: r.method(), duong: u.pathname + u.search, trang: r.isNavigationRequest(), than: r.postData() ?? '' });
      });
      const traLoiTrang = [];
      p.on('response', r => { if (r.request().isNavigationRequest() && new URL(r.url()).origin === goc) traLoiTrang.push({ cach: r.request().method(), duong: new URL(r.url()).pathname, ma: r.status(), dem: r.headers()['cache-control'] ?? '' }); });
      const hopThoai = [];
      p.on('dialog', d => { hopThoai.push(d.message()); d.dismiss().catch(() => {}); });
      const soLanKiemPhien = () => mayGia.dem()['auth:kiem_phien'] ?? 0;
      const choYen = async () => { await p.waitForLoadState('load').catch(() => {}); await cho(500); };

      const DAU = '/khong-co-trang-nay-thu-ban';
      await p.goto(goc + DAU, { waitUntil: 'load' });
      await p.evaluate(({ dich, token }) => {
        document.body.innerHTML = `<form id="form-thu" method="POST" action="${dich}"><input type="hidden" name="viec" value="token">`
          + `<input type="password" name="refresh_token" value="${token}"><button id="nut-thu" type="submit">Lưu token</button></form>`;
      }, { dich: DICH, token });
      const moc = luot.length;
      await Promise.all([p.waitForURL(goc + '/noi-bo/chua-ghi', { timeout: 15_000 }).catch(() => {}), p.click('#nut-thu')]);
      await choYen();
      const post = luot.slice(moc).filter(l => l.trang && l.cach === 'POST');
      ok(`${ten}: Supabase Auth giả nhận đúng MỘT lượt kiểm phiên (của lượt POST); trình duyệt gửi đúng một lượt POST, mang token`,
         soLanKiemPhien() === 1 && post.length === 1 && post[0].duong === DICH && post[0].than.includes(token),
         `kiểm phiên: ${soLanKiemPhien()} · ${JSON.stringify(luot.slice(moc).filter(l => l.trang).map(l => `${l.cach} ${l.duong}`))}`);
      if (!ok(`${ten}: #194 — lượt POST nhận trang 503 như cũ, rồi trang đó tự thay bằng GET /noi-bo/chua-ghi (503, no-store)`,
         JSON.stringify(traLoiTrang.slice(-2).map(t => `${t.cach} ${t.duong} ${t.ma}`)) === JSON.stringify([`POST ${DICH} 503`, 'GET /noi-bo/chua-ghi 503'])
         && /no-store/.test(traLoiTrang.at(-1)?.dem ?? '') && p.url() === goc + '/noi-bo/chua-ghi', `${JSON.stringify(traLoiTrang)} · ${p.url()}`)) {
        await chupLoi(`ban-luc-gui-${nn}`);
        // Mã 500 ở đây là do máy chủ thử (astro dev), không do trang: nhật ký cuối lượt chạy thì đã trôi mất dòng nói vì sao.
        console.log(`Nhật ký astro dev lúc hỏng:\n${(mayWeb?.nhatKy ?? []).join('').slice(-3000)}`);
      }
      const trang = await p.evaluate(() => ({ chu: document.body?.innerText ?? '', link: document.querySelector('main a')?.getAttribute('href') ?? null, lang: document.documentElement.lang })).catch(() => ({}));
      ok(`${ten}: trang báo nói đúng từng chữ (${nn}): CHƯA ghi, KHÔNG bị đăng xuất, bấm Quay lại rồi gửi lại; nút "${CAU[nn].taiLai}" về ${DICH}`,
         Object.values(CAU[nn]).every(x => (trang.chu ?? '').includes(x)) && trang.link === DICH && trang.lang === nn, JSON.stringify(trang));
      ok(`${ten}: token không nằm ở đâu trong trang báo`, !(await p.content().catch(() => token)).includes(token));
      const ls = await cdp.send('Page.getNavigationHistory').catch(() => ({ entries: [] }));
      ok(`${ten}: #194 — lịch sử không còn mục nào của lượt POST (không mục form_submit, không mục ${DICH}): Quay lại là về trang trước, F5 không gửi lại form`,
         ls.entries.length >= 2 && ls.entries.every(e => e.transitionType !== 'form_submit' && new URL(e.url).pathname !== DICH)
         && new URL(ls.entries.at(-1).url).pathname === '/noi-bo/chua-ghi',
         JSON.stringify(ls.entries.map(e => `${e.url.replace(goc, '')} ${e.transitionType}`)));

      // F5 trên trang báo, Quay lại, Tiến + F5: không lượt POST nào, token không đi ra lần nữa, Supabase không bị hỏi thêm.
      const moc2 = luot.length;
      await p.reload({ waitUntil: 'load' }).catch(() => {}); await choYen();
      await p.evaluate(() => history.back()).catch(() => {}); await choYen();
      const sauLui = p.url();
      await p.evaluate(() => history.forward()).catch(() => {}); await choYen();
      await p.reload({ waitUntil: 'load' }).catch(() => {}); await choYen();
      const sau = luot.slice(moc2);
      ok(`${ten}: #194 — F5, Quay lại, Tiến + F5: không lượt POST nào, token không đi ra lần nào nữa, trang báo không hỏi Supabase, không hộp thoại`,
         sau.filter(l => l.trang).length >= 3 && sau.every(l => l.cach !== 'POST' && !l.than.includes(token) && !l.duong.includes(token))
         && soLanKiemPhien() === 1 && hopThoai.length === 0,
         `kiểm phiên: ${soLanKiemPhien()} · ${JSON.stringify(sau.filter(l => l.trang).map(l => `${l.cach} ${l.duong}`))} · hộp thoại: ${JSON.stringify(hopThoai)}`);
      ok(`${ten}: Quay lại từ trang báo về đúng trang có form (${DAU}), Tiến tới lại là trang báo`,
         sauLui === goc + DAU && p.url() === goc + '/noi-bo/chua-ghi', `${sauLui} → ${p.url()}`);
      await c.close();
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  await nhom('16 · NỘI BỘ: ĐĂNG NHẬP THẬT QUA AUTH GIẢ, BẤM ĐĂNG XUẤT RỒI QUAY LẠI; PHIÊN BỊ THU HỒI RỒI QUAY LẠI VỀ TRANG KẾT QUẢ CỦA FORM', async () => {
    // Cùng phép đo với nhóm 4 của trinh-duyet.mjs (bản build, không database: form Đăng xuất dựng tay trên trang đăng
    // nhập), ở đây với đăng nhập thật và trang nội bộ thật. Chromium BẢN ĐẦY ĐỦ (channel 'chromium', bỏ cờ
    // --disable-back-forward-cache của Playwright): bản rút gọn không có bfcache. KHÔNG route nào (moChromiumKhongRoute):
    // route tắt bộ nhớ đệm HTTP, và lúc đó chính trình duyệt gửi lại form khi bấm Quay lại — phép thử "không lượt POST
    // nào ra mạng" đo sai.
    let trinhDuyetBoNho = null;
    try {
      trinhDuyetBoNho = await moChromiumKhongRoute(chromium, { channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
    } catch (e) {
      ok('Mở được Chromium bản đầy đủ để thử nút Quay lại (thiếu thì: cd web && npx playwright install chromium)', false, String(e.message).split('\n')[0]);
      return;
    }
    /**
     * Mọi lời gọi vào trang đều có hạn: Playwright không đọc được một trang đang chờ lượt tải của chính nó, và mặc định
     * không có hạn. Hết hạn thì `undefined` — mọi phép so bên dưới so ĐÚNG giá trị mong đợi, nên "không đọc được" không
     * bao giờ thành đạt.
     */
    const coHan = (viec, hetMs = 5000) => {
      let hen;
      return Promise.race([
        Promise.resolve(viec).catch(() => undefined),
        new Promise(xong => { hen = setTimeout(() => xong(undefined), hetMs); }),
      ]).finally(() => clearTimeout(hen));
    };
    const trongTrang = (t, ham, thamSo) => coHan(t.evaluate(ham, thamSo));
    /** Chờ tới khi `dieuKien()` đúng, tối đa hetMs — không chờ cứng: máy CI chậm thì chờ lâu hơn, không đỏ oan. */
    const choDen = async (dieuKien, hetMs = 10_000) => {
      const het = Date.now() + hetMs;
      for (;;) {
        const dat = await dieuKien();
        if (dat || Date.now() >= het) return dat;
        await cho(100);
      }
    };

    // CHÍNH TRANG ghi lại (vào sessionStorage — còn qua lần chuyển trang, riêng từng tab; nhãn "b" + số ở ?buoc=):
    //   · hien — lúc trình duyệt báo trang hiện lại từ bộ nhớ quay lại (pageshow, tai nghe gắn trước mọi mã của trang):
    //            trang có đang bị giấu không. Mã của trang còn xét lại lúc thẻ hiện ra (visibilitychange — Chromium báo
    //            TRƯỚC pageshow), nên trang dấu không đổi thì lúc này đã được cho hiện lại; dấu đã đổi thì phải vẫn giấu;
    //   · giau — lần đầu trang bị giấu thì thân trang (<body>) đã được dựng chưa;
    //   · kieu — trình duyệt dựng từng tài liệu ở địa chỉ này theo kiểu nào, nối theo thứ tự (navigate, back_forward,
    //            reload). Trang hiện lại từ bfcache không phải tài liệu mới nên không thêm gì;
    //   · gui, roi, xet — lúc gửi một form, lúc trang RỜI đi, và lúc trang hiện lại từ bộ nhớ, SAU khi mã của trang đã
    //            chạy: trang có bị giấu không, mã của trang có cho nó hiện lại không. Gắn bằng danhDau sau khi trang tải
    //            xong — sự kiện chạy tai nghe theo thứ tự gắn, còn mã ghi ở đây chạy trước mọi mã của trang.
    const GHI_TRANG = () => {
      // Chỉ khung chính: mã này chạy ở mọi khung, kể cả khung YouTube bị chặn (trang lỗi, không có sessionStorage).
      if (window.top !== window) return;
      const nhan = () => 'b' + (new URLSearchParams(location.search).get('buoc') ?? '');
      const ghi = (ten, giaTri) => {
        try { sessionStorage.setItem(`thu:${nhan()}:${ten}`, giaTri); } catch { /* about:blank — không cần ghi */ }
      };
      try {
        ghi('kieu', `${sessionStorage.getItem(`thu:${nhan()}:kieu`) ?? ''}${performance.getEntriesByType('navigation')[0]?.type ?? '?'},`);
      } catch { /* như trên */ }
      window.addEventListener('pageshow', suKien => {
        if (suKien.persisted) ghi('hien', document.documentElement.style.visibility || 'hien');
      });
      let daGhi = false;
      new MutationObserver(() => {
        if (daGhi || document.documentElement?.style.visibility !== 'hidden') return;
        daGhi = true;
        ghi('giau', document.body ? 'co-than' : 'chua-co-than');
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
    };
    const danhDau = (t, nhan) => trongTrang(t, n => {
      window.__taiLieuCu = true;
      const ghi = ten => { try { sessionStorage.setItem(`thu:${n}:${ten}`, document.documentElement.style.visibility || 'hien'); } catch { /* bỏ qua */ } };
      window.addEventListener('submit', () => ghi('gui'));
      window.addEventListener('pagehide', () => ghi('roi'));
      window.addEventListener('pageshow', suKien => { if (suKien.persisted) ghi('xet'); });
    }, nhan);
    const ghiNhan = async (t, nhan) => (await trongTrang(t, n => Object.fromEntries(
      ['gui', 'roi', 'hien', 'xet', 'giau', 'kieu'].map(ten => [ten, sessionStorage.getItem(`thu:${n}:${ten}`)])), nhan)) ?? { khongDocDuoc: true };
    /** true = còn tài liệu cũ; false = tài liệu mới; undefined = không đọc được trang. */
    const conTaiLieuCu = t => trongTrang(t, () => window.__taiLieuCu === true);
    const dauTrongTrang = async t => (await trongTrang(t, () => {
      const the = document.querySelectorAll('script[data-dau-phien]');
      const khop = document.cookie.match(/(?:^|;\s*)bt_dau_phien=([^;]*)/);
      return { soThe: the.length, trongDau: document.head.querySelectorAll('script[data-dau-phien]').length,
        inVao: the[0]?.getAttribute('data-dau-phien') ?? null, cookie: khop ? khop[1] : '' };
    })) ?? { khongDocDuoc: true };

    /**
     * Mọi lượt dựng trang (Document) của tab tới web này, theo thứ tự, đọc từ DevTools Protocol của chính trình duyệt.
     * tuBoNhoDem: lượt đó được trả từ bộ nhớ đệm HTTP — KHÔNG ra mạng. loi: lượt hỏng, như trình duyệt báo; bấm Quay
     * lại về một trang kết quả POST mà bộ nhớ đệm không còn nó thì trình duyệt CHỈ tra bộ nhớ đệm, báo net::ERR_CACHE_MISS
     * và hiện trang "xác nhận gửi lại form" của nó — cũng không ra mạng. Sự kiện "request" của Playwright báo mọi loại như
     * nhau (lượt dựng lại từ bộ nhớ đệm hiện ra là một "POST" dù máy chủ không nhận gì), nên không dùng được.
     */
    const ghiMang = async (c, t) => {
      const ds = [];
      const theoId = new Map();
      const cdp = await c.newCDPSession(t);
      await cdp.send('Network.enable');
      cdp.on('Network.requestWillBeSent', e => {
        if (e.type !== 'Document' || !e.request.url.startsWith(goc)) return;
        const truoc = theoId.get(e.requestId);
        if (truoc && e.redirectResponse) truoc.tuBoNhoDem = !!e.redirectResponse.fromDiskCache;
        const u = new URL(e.request.url);
        const dong = { cach: e.request.method, duong: u.pathname + u.search, tuBoNhoDem: false };
        ds.push(dong);
        theoId.set(e.requestId, dong);
      });
      const tuBoNho = id => { const d = theoId.get(id); if (d) d.tuBoNhoDem = true; };
      cdp.on('Network.requestServedFromCache', e => tuBoNho(e.requestId));
      cdp.on('Network.responseReceived', e => { if (e.response.fromDiskCache || e.response.fromPrefetchCache) tuBoNho(e.requestId); });
      cdp.on('Network.loadingFailed', e => { const d = theoId.get(e.requestId); if (d) d.loi = e.errorText; });
      return ds;
    };
    const KHONG_CO_TRONG_BO_NHO_DEM = 'net::ERR_CACHE_MISS';
    const raMang = (ds, tu = 0) => ds.slice(tu).filter(d => !d.tuBoNhoDem && d.loi !== KHONG_CO_TRONG_BO_NHO_DEM);

    /** Một tab trong context mới: cookie, bộ nhớ quay lại, bộ nhớ đệm HTTP riêng. */
    const moTab = async () => {
      const c = await trinhDuyetBoNho.newContext({ viewport: { width: 1280, height: 800 } });
      await c.addInitScript(GHI_TRANG);
      const t = await c.newPage();
      const loiJs = [];
      t.on('pageerror', e => loiJs.push(e.message));
      // Lượt nào ra khỏi máy này mà nhận được trả lời (Meta, phông Google, khung YouTube…) — phải không có lượt nào.
      const raNgoai = [];
      c.on('requestfinished', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(goc)) raNgoai.push(r.url()); });
      const mang = await ghiMang(c, t);
      return { c, t, mang, loiJs, raNgoai };
    };
    /** Mốc của nhật ký Auth giả (số thứ tự lượt cuối) và các lượt từ sau mốc đó. */
    const mocAuth = () => mayGia.nhatKyAuth().at(-1)?.so ?? 0;
    const authTu = moc => mayGia.nhatKyAuth().filter(d => d.so > moc);
    /**
     * Đăng nhập như người dùng: gõ email, mật khẩu vào form của /noi-bo/dang-nhap, bấm nút — máy chủ đưa vào kho.
     * moTrang: false = điền form của trang đăng nhập đang mở (không thêm bước lịch sử). Trả mã phiên Auth giả vừa cấp.
     */
    const dangNhap = async (t, { moTrang = true } = {}) => {
      const moc = mocAuth();
      if (moTrang) await t.goto(goc + '/noi-bo/dang-nhap', { waitUntil: 'load', timeout: 30_000 });
      await t.fill('input[name="email"]', NHAN_VIEN_THU.email);
      await t.fill('input[name="mat_khau"]', NHAN_VIEN_THU.matKhau);
      await Promise.all([
        t.waitForURL(u => u.pathname === '/noi-bo/kho', { timeout: 30_000 }),
        t.click('form.nb-the button[type="submit"]'),
      ]);
      await t.waitForLoadState('load').catch(() => {});
      return authTu(moc).find(d => d.cua === 'token' && d.loai === 'password' && d.status === 200)?.phien ?? null;
    };
    // Hỏi theo một địa chỉ dưới /noi-bo: bt_dau_phien chỉ gửi dưới đường dẫn đó (Path=/noi-bo), bt_phien gửi ở mọi nơi.
    const cookieCua = async (c, ten) => (await c.cookies(goc + '/noi-bo/')).find(cookie => cookie.name === ten) ?? null;
    /** Cặp token cookie bt_phien đang giữ (Astro mã hóa giá trị cookie bằng encodeURIComponent). */
    const tokenCua = async c => {
      const cookie = await cookieCua(c, 'bt_phien');
      try { return cookie ? JSON.parse(decodeURIComponent(cookie.value)) : null; } catch { return null; }
    };
    /**
     * Bấm Quay lại rồi chờ yên. Lùi bằng history.back(): page.goBack() chờ sự kiện load, thứ không có khi trang hiện lại
     * từ bfcache. mongXinLai: chờ tới 10 giây cho một lượt GET tới đúng địa chỉ `duongCho` (đường dẫn + chuỗi hỏi, so
     * nguyên — `?buoc=1` không được khớp nhầm `?buoc=10`) ra mạng; không mong thì chờ 1 giây.
     * Rồi chờ thêm 1 giây: một vòng tải lại lặp, hay một lượt POST đi trễ, lộ ra trong lúc này. Chỉ chờ trang tải xong
     * khi có lượt nào ra mạng — trang hiện lại từ bfcache không có sự kiện load.
     */
    const luiVe = async (t, mang, duongCho, mongXinLai) => {
      const moc = mang.length;
      await trongTrang(t, () => { history.back(); });
      if (mongXinLai) await choDen(() => raMang(mang, moc).some(d => d.cach === 'GET' && d.duong === duongCho));
      else await cho(1000);
      if (raMang(mang, moc).length) {
        await t.waitForLoadState('load', { timeout: 10_000 }).catch(() => {});
        await choDen(async () => (await conTaiLieuCu(t)) === false, 5000);
      }
      await cho(1000);
      const ra = raMang(mang, moc);
      return {
        sau: mang.slice(moc), raMang: ra, url: t.url(), taiLieuCu: await conTaiLieuCu(t),
        xinLaiGet: ra.some(d => d.cach === 'GET' && d.duong === duongCho),
        postRaMang: ra.filter(d => d.cach === 'POST'),
      };
    };
    const chuTrang = async t => (await coHan(t.locator('body').innerText())) ?? '';
    const tom = x => JSON.stringify(x).slice(0, 600);

    async function thuNoiBo() {
      // Lần đầu mở một trang, astro dev còn dựng mã của nó (có khi tải lại trang giữa chừng): mở mỗi trang một lượt trước.
      {
        const { c, t } = await moTab();
        const trangThai = [];
        try {
          await dangNhap(t);
          for (const duong of ['/noi-bo/kho', '/noi-bo/dao-tao', '/noi-bo/kho/huong-dan', '/noi-bo/chuc-nang']) {
            let r = null;
            for (let lan = 0; lan < 3 && r?.status() !== 200; lan++) r = await t.goto(goc + duong, { waitUntil: 'load', timeout: 60_000 }).catch(() => null);
            trangThai.push(`${duong} ${r?.status() ?? 'không trả lời'}${new URL(t.url()).pathname === duong ? '' : ` → ${new URL(t.url()).pathname}`}`);
          }
        } finally { await coHan(c.close(), 10_000); }
        ok('Supabase giả đủ cho bốn trang nội bộ của nhóm này: đăng nhập thật rồi mở được kho, Video đào tạo, Hướng dẫn kho, Tất cả chức năng (200, không bị đưa đi chỗ khác)',
           trangThai.length === 4 && trangThai.every(s => / 200$/.test(s)), trangThai.join(' · '));
      }

      // ---- Thịt bán mỗi ngày (0142): trang dựng thật, chữ và số đúng, không tràn ngang ở điện thoại hẹp nhất ----------
      {
        const { c, t, loiJs } = await moTab();
        try {
          await dangNhap(t);
          const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
          const mo = async (ngay, rong) => {
            await t.setViewportSize({ width: rong, height: 844 });
            const r = await t.goto(goc + `/noi-bo/thit-ban${ngay ? `?ngay=${ngay}` : ''}`, { waitUntil: 'load', timeout: 60_000 });
            return { ma: r?.status(), chu: motDong(await t.locator('main').innerText()),
              tran: await t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) };
          };
          for (const rong of [390, 320]) {
            const x = await mo(THIT_BAN_THU.CO_THIT, rong);
            const phaiCo = ['09/12', '11/12', 'Thứ Năm 10/12/2026', '6 miếng 1,64 kg', 'Từ 3 hóa đơn, hóa đơn cuối lúc 21:05.',
              'Dẻ sườn bò (Finger Ribs) 4 miếng 0,44 kg 100 g 110 g × 2 120 g', 'Lõi vai bò nguyên gân (Oyster Blade) 2 miếng 1,2 kg 1.200 g chưa rõ gram'];
            const dat = ok(`Thịt bán mỗi ngày, ${rong}px: tổng, từng loại, từng mức gram đúng chữ; giờ hóa đơn là giờ Việt Nam; trang không tràn ngang`,
              x.ma === 200 && phaiCo.every(s => x.chu.includes(s)) && x.tran <= 0, `${x.ma} · tràn ${x.tran}px · ${x.chu.slice(0, 500)}`);
            if (!dat) {
              mkdirSync(ANH_LOI, { recursive: true });
              await t.screenshot({ path: join(ANH_LOI, `thit-ban-${rong}.png`), fullPage: true }).catch(() => {});
            }
          }
          // Bấm nút tiếng: đúng trang, đúng ngày đang xem; mở lại vẫn tiếng đó; bấm Tiếng Việt thì về tiếng Việt.
          for (const [nut, ma, dai, loai, tongChu] of [
            ['English', 'en', '10 December 2026', 'Finger Ribs 4 pieces 0.44 kg', '6 pieces 1.64 kg'],
            ['한국어', 'ko', '2026년 12월 10일', '갈비살 (Finger Ribs) 4조각 0.44 kg', '6조각 1.64 kg'],
          ]) {
            await mo(THIT_BAN_THU.CO_THIT, 320);
            await t.click(`.tb-tieng a:has-text("${nut}")`);
            await t.waitForSelector(`.tb[lang="${ma}"]`, { timeout: 30_000 });
            const x = await mo(THIT_BAN_THU.CO_THIT, 320);
            const conViet = /miếng|hóa đơn|Thứ |Xem|gram/.exec(x.chu.replace('Tiếng Việt', ''));
            ok(`Thịt bán mỗi ngày, bấm ${nut} (320px): tên thịt, ngày, đơn vị theo tiếng đó, mở lại vẫn nhớ, không còn chữ Việt, không tràn ngang`,
              [dai, loai, tongChu].every(s => x.chu.includes(s)) && !conViet && x.tran <= 0 && !t.url().includes('nn='), `tràn ${x.tran}px · còn «${conViet?.[0]}» · ${x.chu.slice(0, 500)}`);
          }
          await t.click('.tb-tieng a:has-text("Tiếng Việt")');
          await t.waitForSelector('.tb[lang="vi"]', { timeout: 30_000 });
          const veViet = await mo(THIT_BAN_THU.CO_THIT, 390);
          ok('Thịt bán mỗi ngày, bấm Tiếng Việt: về tiếng Việt', veViet.chu.includes('6 miếng 1,64 kg'), veViet.chu.slice(0, 200));
          const hong = await mo(THIT_BAN_THU.LOI, 390);
          ok('Thịt bán mỗi ngày, database trả 500: nói "chưa đọc được", không in số miếng nào',
             hong.ma === 200 && hong.chu.includes('Chưa đọc được số thịt bán.') && !/\d+ miếng/.test(hong.chu), hong.chu.slice(0, 300));
          const homNay = await mo('', 390);
          ok('Thịt bán mỗi ngày, mở không kèm ngày: hôm nay, chưa có hóa đơn thì nói vậy, và tự tải lại sau 5 phút',
             homNay.chu.includes('Hôm nay') && homNay.chu.includes('Chưa có hóa đơn nào.') && await t.locator('meta[http-equiv="refresh"][content="300"]').count() === 1
             && loiJs.length === 0, `${homNay.chu.slice(0, 300)} · ${loiJs.join(' | ')}`);
        } finally { await coHan(c.close(), 10_000); }
      }

      // ---- Hiệu suất quảng cáo: service binding thật tới Worker giả, chỉ chủ xem ---------------------------------------
      {
        const { c, t, loiJs } = await moTab();
        try {
          await dangNhap(t);
          const chan = await c.request.get(goc + '/noi-bo/quang-cao', { maxRedirects: 0 });
          ok('Hiệu suất quảng cáo: quản lý bị đưa về /noi-bo, không thấy trang', chan.status() === 302 && /\/noi-bo$/.test(chan.headers().location ?? ''), `${chan.status()} ${chan.headers().location}`);
          mayGia.suaBang('nhan_su', NHAN_VIEN_THU.nhanSuId, { vai_tro: 'chu_so_huu' });
          const mo = async (ngay, rong) => {
            await t.setViewportSize({ width: rong, height: 844 });
            const r = await t.goto(goc + `/noi-bo/quang-cao?ngay=${ngay}`, { waitUntil: 'load', timeout: 60_000 });
            return { ma: r?.status(), chu: (await t.locator('main').innerText()).replace(/\s+/g, ' ').trim(),
              tran: await t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) };
          };
          for (const rong of [390, 320]) {
            const x = await mo('2026-12-10', rong);
            const thieu = ['Thứ Năm 10/12/2026', 'Tổng chi 1.484.500 đ 1.600 lượt bấm 928 đ mỗi lượt 30 lượt chỉ đường 41.150 đ mỗi lượt',
              'Ngày trước đó, 09/12: 123.400 đ, 41 lượt bấm, 6 lượt chỉ đường.', 'Hiển thị 43.210', 'Khách nhắn tin 7',
              'Khách tự đặt bàn 2 yêu cầu Google Maps không rõ nguồn', '10/12 1.484.500 1.600 30 2', '09/12 123.400 41 6 0',
              'Cộng 1.607.900 1.641 36 2', 'Google ghi nhận 11 lượt trong 7 ngày này', 'Số đọc lúc 12:05.'].filter(s => !x.chu.includes(s));
            const dat = ok(`Hiệu suất quảng cáo, ${rong}px: tổng, từng kênh, đặt bàn theo nguồn, bảng 7 ngày đúng số; trang không tràn ngang`,
              x.ma === 200 && thieu.length === 0 && x.tran <= 0, `${x.ma} · tràn ${x.tran}px · thiếu «${thieu.join('» «')}» · ${x.chu.slice(0, 900)}`);
            if (!dat) {
              mkdirSync(ANH_LOI, { recursive: true });
              await t.screenshot({ path: join(ANH_LOI, `quang-cao-${rong}.png`), fullPage: true }).catch(() => {});
            }
          }
          for (const [nut, ma, chu] of [
            ['English', 'en', ['10 December 2026', 'Total spend 1,484,500 ₫ 1,600 clicks 928 ₫ each 30 directions taps', 'New chats 7', 'source unknown']],
            ['한국어', 'ko', ['2026년 12월 10일', '총 지출 1,484,500 ₫ 클릭 1,600회 1회당 928 ₫ 길찾기 30회', '새 메시지 7', '경로 미확인']],
          ]) {
            await t.click(`.qc-tieng a:has-text("${nut}")`);
            await t.waitForSelector(`.qc[lang="${ma}"]`, { timeout: 30_000 });
            const x = await mo('2026-12-10', 320);
            const conViet = /lượt|Thứ |Chi |Hiển|Khách|Ngày|bàn/.exec(x.chu.replace('Tiếng Việt', ''));
            ok(`Hiệu suất quảng cáo, bấm ${nut} (320px): chữ, ngày, tiền theo tiếng đó, mở lại vẫn nhớ, không còn chữ Việt, không tràn ngang`,
              chu.every(s => x.chu.includes(s)) && !conViet && x.tran <= 0, `tràn ${x.tran}px · còn «${conViet?.[0]}» · ${x.chu.slice(0, 700)}`);
          }
          await t.click('.qc-tieng a:has-text("Tiếng Việt")');
          await t.waitForSelector('.qc[lang="vi"]', { timeout: 30_000 });
          const chuaNoi = await mo('2026-12-11', 390);
          ok('Hiệu suất quảng cáo, Facebook chưa nối: nói vậy ở thẻ Facebook và ở khối tổng, số Google vẫn hiện',
             ['Tổng chi 0 đ', 'Chưa gồm Facebook.', 'Chưa nối số Facebook', 'Ngày này không chạy, không chi.', '10/12 1.234.500 1.500 30 2'].every(s => chuaNoi.chu.includes(s)), chuaNoi.chu.slice(0, 900));
          const hong = await mo('2026-12-12', 390);
          ok('Hiệu suất quảng cáo, Worker quảng cáo hỏng: nói "chưa đọc được", không số tiền nào, đặt bàn vẫn đọc được',
             hong.ma === 200 && hong.chu.includes('Chưa đọc được số quảng cáo. Đây không phải là số 0.') && !/\d đ/.test(hong.chu) && hong.chu.includes('0 yêu cầu')
             && loiJs.length === 0, `${hong.chu.slice(0, 700)} · ${loiJs.join(' | ')}`);
        } finally {
          mayGia.suaBang('nhan_su', NHAN_VIEN_THU.nhanSuId, { vai_tro: NHAN_VIEN_THU.vaiTro });
          await coHan(c.close(), 10_000);
        }
      }

      // ---- Bấm nút Đăng xuất thật trên một trang NoiBo và một trang Kho, rồi Quay lại ---------------------------------
      for (const { khung, duong, chonTen, moMenu, buoc } of [
        { khung: 'Trang NoiBo', duong: '/noi-bo/dao-tao', chonTen: 'header .nb-ten', moMenu: false, buoc: 1 },
        { khung: 'Trang Kho', duong: '/noi-bo/kho/huong-dan', chonTen: 'header .kho-nguoi-ten', moMenu: true, buoc: 3 },
      ]) {
        const { c, t, mang, loiJs, raNgoai } = await moTab();
        try {
          const phienId = await dangNhap(t);
          const tenKho = await chuTrang(t);
          ok(`${khung}: đăng nhập thật bằng form /noi-bo/dang-nhap → Auth giả cấp một phiên, máy chủ đưa vào kho, trang mang tên nhân viên`,
             !!phienId && new URL(t.url()).pathname === '/noi-bo/kho' && tenKho.includes(NHAN_VIEN_THU.hoTen) && !!(await cookieCua(c, 'bt_phien'))?.httpOnly,
             `${t.url()} · phiên ${phienId}`);
          const diaChi = `${duong}?buoc=${buoc}`;
          await t.goto(goc + diaChi, { waitUntil: 'load', timeout: 30_000 });
          await danhDau(t, `b${buoc}`);
          const dau = await dauTrongTrang(t);
          const ten = (await coHan(t.locator(chonTen).first().innerText())) ?? '';
          ok(`${khung} ${duong}: đúng một thẻ script[data-dau-phien], nằm trong <head>, mang đúng dấu trình duyệt đang giữ; trang mang tên người đăng nhập`,
             dau.soThe === 1 && dau.trongDau === 1 && dau.inVao === dau.cookie && ten.includes(NHAN_VIEN_THU.hoTen), tom({ ...dau, ten }));

          // Đối chứng: chính trang này vào được bfcache (khung YouTube bị chặn, mã HMR của astro dev không làm nó mất chỗ
          // trong bộ nhớ quay lại). Không có bfcache thì Quay lại nào cũng xin lại trang, và phép thử dưới đạt mà không đo gì.
          // Rời trang thì trang luôn được giấu (bản cất đi là bản đã giấu); dấu không đổi thì mã của trang cho nó hiện lại.
          await t.goto(goc + `/noi-bo/chuc-nang?buoc=${buoc + 1}`, { waitUntil: 'load', timeout: 30_000 });
          const doiChung = await luiVe(t, mang, diaChi, false);
          const ghiDc = await ghiNhan(t, `b${buoc}`);
          const hienGio = await trongTrang(t, () => document.documentElement.style.visibility);
          ok(`Đối chứng (${khung}): trình duyệt thử có bfcache với chính trang này — Quay lại bình thường đưa lại đúng trang cũ, không hỏi máy chủ; bản cất đi là bản đã giấu (rời trang là giấu), và mã của trang cho nó hiện lại vì dấu phiên không đổi`,
             doiChung.url === goc + diaChi && doiChung.taiLieuCu === true && doiChung.sau.length === 0
             && ghiDc.roi === 'hidden' && ghiDc.xet === 'hien' && hienGio === '',
             `${trinhDuyetBoNho.version()} · ${doiChung.url} · còn tài liệu cũ: ${doiChung.taiLieuCu} · lượt dựng trang: ${tom(doiChung.sau)} · ${tom(ghiDc)} · visibility «${hienGio}»`);

          const mocRa = mocAuth();
          if (moMenu) await t.click('header details.kho-nguoi > summary');
          await Promise.all([
            t.waitForURL(u => u.pathname === '/noi-bo/dang-nhap', { timeout: 30_000 }),
            t.click(moMenu ? 'header .kho-nguoi-menu form[action="/noi-bo/dang-xuat"] button[type="submit"]' : 'header form.nb-ai button[type="submit"]'),
          ]);
          await t.waitForLoadState('load').catch(() => {});
          const raAuth = authTu(mocRa).filter(d => d.cua === 'logout');
          const dauMoi = (await cookieCua(c, 'bt_dau_phien'))?.value ?? '';
          ok(`${khung}: bấm nút Đăng xuất thật → về trang đăng nhập; Auth giả nhận đúng một lượt /logout phạm vi local của chính phiên này, phiên hết sống; cookie phiên bị xóa, dấu phiên đổi`,
             raAuth.length === 1 && raAuth[0].pham_vi === 'local' && raAuth[0].phien === phienId && raAuth[0].status === 204
             && mayGia.phienAuth().find(p => p.id === phienId)?.conSong === false && !(await cookieCua(c, 'bt_phien'))
             && /^[0-9a-f-]{36}$/.test(dauMoi) && dauMoi !== dau.cookie,
             `${tom(raAuth)} · dấu ${dau.cookie || '(chưa có)'} → ${dauMoi}`);
          const roi = await ghiNhan(t, `b${buoc}`);
          ok(`${khung}: trang bị GIẤU ngay lúc gửi form Đăng xuất (trước khi máy chủ trả lời), và vẫn giấu lúc rời đi`,
             roi.gui === 'hidden' && roi.roi === 'hidden', tom(roi));

          const lui = await luiVe(t, mang, diaChi, true);
          const ghi = await ghiNhan(t, `b${buoc}`);
          const chu = await chuTrang(t);
          ok(`${khung}: bấm Quay lại sau khi Đăng xuất → bản hiện lại từ bộ nhớ quay lại vẫn bị GIẤU lúc trình duyệt báo nó hiện ra, và mã của trang KHÔNG cho nó hiện lại (dấu phiên đã đổi)`,
             ghi.hien === 'hidden' && ghi.xet === 'hidden', tom(ghi));
          ok(`${khung}: …trang được xin lại từ máy chủ (một lượt GET ra mạng, không lượt POST nào), máy chủ đưa về trang đăng nhập — trang cũ không còn, không còn tên nhân viên`,
             lui.xinLaiGet && lui.postRaMang.length === 0 && lui.taiLieuCu === false && new URL(lui.url).pathname === '/noi-bo/dang-nhap'
             && !chu.includes(NHAN_VIEN_THU.hoTen),
             `${lui.url} · còn tài liệu cũ: ${lui.taiLieuCu} · lượt dựng trang: ${tom(lui.sau)}`);
          ok(`${khung}: không lỗi JavaScript; không lượt nào ra khỏi máy này (Meta, phông Google, YouTube đều bị chặn ở tầng mạng)`,
             loiJs.length === 0 && raNgoai.length === 0, [...loiJs, ...raNgoai].slice(0, 3).join(' | '));
        } finally { await coHan(c.close(), 10_000); }
      }

      // ---- Phiên bị thu hồi ở Auth giả, rồi Quay lại về trang kết quả của một form -----------------------------------
      // Form sửa tên video: ghi được thì chuyển hướng 303 sang GET; KHÔNG ghi được thì trang dựng lại ngay trên lượt POST
      // (lib/gui-noi-bo.ts) — mục lịch sử của trang đó là một lượt POST, và trang đó không vào bfcache. Ở đây một quản lý
      // khác vừa sửa video (suaBang) nên database không ghi. Rồi phiên bị thu hồi ở Auth — người đó đăng xuất mọi máy từ
      // một máy khác, người quản trị xóa phiên: trình duyệt này không được báo gì, tới lượt mở trang kế tiếp máy chủ mới biết
      // (layPhien: /user 403, làm mới 400 → xoaToken: xóa cookie phiên, đổi dấu; trả lời mang Clear-Site-Data).
      //   · Chromium nghe Clear-Site-Data: bản lưu đệm của trang kết quả bị bỏ; bấm Quay lại thì trình duyệt chỉ tra bộ nhớ
      //     đệm, không thấy, và hiện trang "xác nhận gửi lại form" của nó — không gửi gì;
      //   · trình duyệt không nghe lệnh đó: bản lưu đệm còn; bấm Quay lại thì trình duyệt dựng lại trang kết quả từ nó (kiểu
      //     back_forward), dấu lệch — đoạn mã phải xin lại trang bằng GET, KHÔNG gửi lại form. Giả bằng cách tự đặt đúng hai
      //     cookie mà trả lời kết thúc phiên đặt (xóa cookie phiên, dấu mới — Path=/), như nhóm 4 của trinh-duyet.mjs: không
      //     gỡ được Clear-Site-Data khỏi trả lời thật — Chromium xử lý nó (cùng Set-Cookie) trước cả tầng chặn của DevTools,
      //     đã thử 15/11. Lượt mở trang kế tiếp không còn cookie phiên nên máy chủ chỉ đưa về trang đăng nhập, không kết
      //     thúc phiên nào nữa, không gửi Clear-Site-Data;
      //   · như cảnh trên, nhưng đăng nhập lại TRƯỚC khi Quay lại: form cũ mà bị gửi lại thì chạy dưới phiên mới, như của
      //     người đăng nhập sau (vòng rà soát bốn 14/11 đo được đúng lỗi này với bản trước của đoạn mã).
      for (const { canh, buoc, ngheXoa, dangNhapLai } of [
        { canh: 'Phiên bị thu hồi rồi Quay lại về trang kết quả của form (Chromium nghe Clear-Site-Data)', buoc: 10, ngheXoa: true, dangNhapLai: false },
        { canh: 'Phiên bị thu hồi rồi Quay lại về trang kết quả của form (trình duyệt không nghe Clear-Site-Data)', buoc: 20, ngheXoa: false, dangNhapLai: false },
        { canh: 'Phiên bị thu hồi, đăng nhập lại, rồi Quay lại về trang kết quả của form (trình duyệt không nghe Clear-Site-Data)', buoc: 30, ngheXoa: false, dangNhapLai: true },
      ]) {
        const { c, t, mang, loiJs, raNgoai } = await moTab();
        try {
          await dangNhap(t);
          const diaChi = `/noi-bo/dao-tao?buoc=${buoc}`;
          await t.goto(goc + diaChi, { waitUntil: 'load', timeout: 30_000 });
          const banKhac = mayGia.suaBang('video_dao_tao', VIDEO_THU.id, { tieu_de: `Bản người khác vừa sửa ${buoc}` });
          await t.click('details.vd-sua > summary');
          await t.fill('details.vd-sua form:not(.vd-xoa) input[name="tieu_de"]', `Tên tôi vừa gõ ${buoc}`);
          const mocGui = mang.length;
          const patchTruoc = mayGia.dem()['PATCH video_dao_tao'] ?? 0;
          await Promise.all([
            t.waitForNavigation({ waitUntil: 'load', timeout: 30_000 }),
            t.click('details.vd-sua form:not(.vd-xoa) button[type="submit"]'),
          ]);
          await danhDau(t, `b${buoc}`);
          const gui = mang.slice(mocGui);
          const bao = ((await coHan(t.locator('main .nb-bao.loi').first().innerText())) ?? '').trim();
          ok(`${canh}: gửi form sửa tên video khi người khác vừa sửa → database không ghi; trang kết quả dựng thẳng từ trả lời của lượt POST (ra mạng, không chuyển hướng), câu "${CAU_VIDEO.nguoiKhacSua.vi}"`,
             gui.length === 1 && gui[0].cach === 'POST' && gui[0].duong === diaChi && !gui[0].tuBoNhoDem && t.url() === goc + diaChi
             && bao === CAU_VIDEO.nguoiKhacSua.vi && (mayGia.dem()['PATCH video_dao_tao'] ?? 0) === patchTruoc + 1,
             `${tom(gui)} · «${bao}»`);

          const token = await tokenCua(c);
          const daThuHoi = token ? mayGia.thuHoiPhien(token.access_token) : 0;
          const dauCu = (await cookieCua(c, 'bt_dau_phien'))?.value ?? '';
          if (!ngheXoa) {
            await c.clearCookies({ name: 'bt_phien' });
            await c.addCookies([{ name: 'bt_dau_phien', value: crypto.randomUUID(), domain: '127.0.0.1', path: '/', sameSite: 'Lax' }]);
          }
          const mocThuHoi = mocAuth();
          await t.goto(goc + `/noi-bo/chuc-nang?buoc=${buoc + 1}`, { waitUntil: 'load', timeout: 30_000 });
          const auth = authTu(mocThuHoi);
          const dauMoi = (await cookieCua(c, 'bt_dau_phien'))?.value ?? '';
          const veDangNhap = new URL(t.url()).pathname === '/noi-bo/dang-nhap' && !(await cookieCua(c, 'bt_phien'))
            && /^[0-9a-f-]{36}$/.test(dauMoi) && dauMoi !== dauCu;
          const moTaDau = `thu hồi ${daThuHoi} · ${tom(auth)} · ${t.url()} · dấu ${dauCu || '(chưa có)'} → ${dauMoi}`;
          if (ngheXoa) {
            ok(`${canh}: Auth giả thu hồi phiên → lượt mở trang kế tiếp bị Auth từ chối (/user 403, làm mới token 400), máy chủ kết thúc phiên ở trình duyệt này: về trang đăng nhập, cookie phiên bị xóa, dấu phiên đổi`,
               daThuHoi === 1 && auth.some(d => d.cua === 'user' && d.status === 403)
               && auth.some(d => d.cua === 'token' && d.loai === 'refresh_token' && d.status === 400) && veDangNhap, moTaDau);
          } else {
            ok(`${canh}: Auth giả thu hồi phiên; trình duyệt mang đúng cookie của một trả lời kết thúc phiên (không cookie phiên, dấu mới) mà bộ nhớ đệm còn nguyên → lượt mở trang kế tiếp về trang đăng nhập, không hỏi Auth`,
               daThuHoi === 1 && auth.length === 0 && veDangNhap, moTaDau);
          }

          if (dangNhapLai) {
            await dangNhap(t, { moTrang: false });
            // Lùi một bước: trang đăng nhập — dựng dưới dấu mới nên hiện lại nguyên từ bộ nhớ quay lại, không làm gì. Bước
            // sau mới là trang kết quả của form.
            const buocDau = await luiVe(t, mang, '/noi-bo/dang-nhap', false);
            ok(`${canh}: (đăng nhập lại xong, lùi bước đầu: trang đăng nhập hiện lại nguyên từ bộ nhớ quay lại, không hỏi máy chủ)`,
               new URL(buocDau.url).pathname === '/noi-bo/dang-nhap' && buocDau.sau.length === 0, `${buocDau.url} · ${tom(buocDau.sau)}`);
          }
          const patchMoc = mayGia.dem()['PATCH video_dao_tao'] ?? 0;
          const lui = await luiVe(t, mang, diaChi, !ngheXoa);
          const ghi = await ghiNhan(t, `b${buoc}`);
          const chu = await chuTrang(t);
          const dauSau = await dauTrongTrang(t);
          const patchSau = mayGia.dem()['PATCH video_dao_tao'] ?? 0;
          ok(`${canh}: KHÔNG có lượt POST nào ra mạng — trình duyệt không gửi lại form`, lui.postRaMang.length === 0, tom(lui.sau));
          if (ngheXoa) {
            ok(`Đối chứng (${canh}): trả lời kết thúc phiên đã bỏ bản lưu đệm của trang kết quả — Quay lại chỉ tra bộ nhớ đệm và không thấy (${KHONG_CO_TRONG_BO_NHO_DEM}), không lượt nào ra mạng`,
               lui.sau.length === 1 && lui.sau[0].cach === 'POST' && lui.sau[0].duong === diaChi && lui.sau[0].loi === KHONG_CO_TRONG_BO_NHO_DEM
               && lui.raMang.length === 0, tom(lui.sau));
            ok(`${canh}: …tab hiện trang "xác nhận gửi lại form" của chính trình duyệt (địa chỉ không còn thuộc web), không phải trang cũ (không câu báo, không tên nhân viên, không đoạn mã của web); Supabase giả không nhận lượt sửa video nào`,
               !t.url().startsWith(goc) && dauSau.soThe !== 1 && !chu.includes(CAU_VIDEO.nguoiKhacSua.vi) && !chu.includes(NHAN_VIEN_THU.hoTen) && patchSau === patchMoc,
               `${t.url()} · «${chu.slice(0, 100)}» · ${tom(dauSau)} · PATCH ${patchMoc} → ${patchSau}`);
          } else {
            ok(`Đối chứng (${canh}): lùi về trang đó là một lượt DỰNG LẠI từ bộ nhớ đệm HTTP (POST không ra mạng, kiểu back_forward) — đúng cảnh mà một lệnh tải lại sẽ gửi lại form`,
               lui.sau[0]?.cach === 'POST' && lui.sau[0]?.duong === diaChi && lui.sau[0]?.tuBoNhoDem === true && /back_forward/.test(ghi.kieu ?? ''),
               `${tom(lui.sau)} · ${tom(ghi)}`);
            ok(`${canh}: …trang được xin lại bằng một lượt GET mới tới đúng địa chỉ, thân trang của bản cũ không bao giờ được dựng`,
               lui.xinLaiGet && ghi.giau === 'chua-co-than', `${tom(lui.sau)} · ${tom(ghi)}`);
            if (dangNhapLai) {
              ok(`${canh}: …form cũ KHÔNG chạy lại dưới phiên mới — Supabase giả không nhận lượt sửa video nào; trang là bản mới của phiên mới (tên video hiện giờ, không câu báo cũ)`,
                 patchSau === patchMoc && t.url() === goc + diaChi && chu.includes(banKhac.tieu_de)
                 && !chu.includes(CAU_VIDEO.nguoiKhacSua.vi) && !chu.includes(`Tên tôi vừa gõ ${buoc}`) && dauSau.soThe === 1 && dauSau.inVao === dauSau.cookie,
                 `${t.url()} · PATCH ${patchMoc} → ${patchSau} · ${tom(dauSau)}`);
            } else {
              ok(`${canh}: …máy chủ đưa về trang đăng nhập; chữ của trang cũ (câu báo, tên nhân viên) không còn; Supabase giả không nhận lượt sửa video nào`,
                 new URL(lui.url).pathname === '/noi-bo/dang-nhap' && !chu.includes(CAU_VIDEO.nguoiKhacSua.vi) && !chu.includes(NHAN_VIEN_THU.hoTen)
                 && patchSau === patchMoc, `${lui.url} · PATCH ${patchMoc} → ${patchSau}`);
            }
          }
          ok(`${canh}: không lỗi JavaScript; không lượt nào ra khỏi máy này`,
             loiJs.length === 0 && raNgoai.length === 0, [...loiJs, ...raNgoai].slice(0, 3).join(' | '));
        } finally { await coHan(c.close(), 10_000); }
      }
    }

    // Hạn cho cả nhóm: một lời gọi vào trình duyệt không trả lời thì nhóm này đỏ sau 4 phút, không treo cả bộ thử.
    let henKhoi;
    try {
      const ketCuc = await Promise.race([
        thuNoiBo().then(() => 'xong'),
        new Promise(xong => { henKhoi = setTimeout(() => xong('het-han'), 240_000); }),
      ]);
      if (ketCuc !== 'xong') ok('Nhóm 16 chạy xong trong 4 phút (không treo)', false, 'một lời gọi vào trình duyệt không trả lời');
    } finally {
      clearTimeout(henKhoi);
      await coHan(trinhDuyetBoNho.close(), 10_000);
    }
  });

  // =========================================================================
  await nhom('17 · TRỢ LÝ TRANG (0126): DÒNG TRỢ LÝ ẢO, NHỊP NHƯ NGƯỜI, THẺ ĐƠN DO TRANG TÍNH, CHO VÀO ĐƠN, MẤT MẠNG, NHÂN VIÊN NHẬN CHAT — 390 PX', async () => {
    const { CACH_DONG_AO, CACH_DONG_AO_CHON, CHU_TRO_LY, LOI_CHAO, dongAo, theDon } = await import(pathToFileURL(join(WEB, 'src', 'lib', 'tro-ly-trang.ts')).href);
    const dongMong = dongAo(CACH_DONG_AO_CHON, false);
    const chuDong = dongMong.dau.vi + dongMong.gach.vi;
    const motDong = s => (s ?? '').replace(/\s+/g, ' ').trim();
    const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage();
    const loiJs = [];
    p.on('pageerror', e => loiJs.push(e.message));
    const chupTrang = async ten => {
      const thuMuc = join(WEB, 'kiem-tra', 'anh-chup', 'tro-ly-trang');
      mkdirSync(thuMuc, { recursive: true });
      await p.screenshot({ path: join(thuMuc, `${ten}-390.png`) });
    };
    try {
      // Công tắc tắt (mua-thit-mo): không có gì của Trang.
      mayGia.datKichBan('mua-thit-mo');
      await p.goto(goc + '/mua-thit-ve', { waitUntil: 'load', timeout: 60000 });
      ok('Công tắc chưa bật (mua-thit-mo): trang không có khối Trang', await p.locator('[data-tlt]').count() === 0);
      // Bật: thẻ mời hiện nhờ script.
      mayGia.datKichBan('mua-thit-trang');
      await p.goto(goc + '/mua-thit-ve', { waitUntil: 'load', timeout: 60000 });
      const nutMo = p.locator('[data-tlt-mo]');
      ok('Bật (mua-thit-trang): thẻ mời "Nhắn Trang" hiện, không lỗi JavaScript', await nutMo.isVisible() && !loiJs.length, loiJs.join(' | '));
      const cao = await nutMo.evaluate(e => e.getBoundingClientRect().height);
      ok('Nút "Nhắn Trang" cao ít nhất 48px', cao >= 48, `${cao}px`);
      await chupTrang('1-the-moi');
      await p.goto(goc + '/en/buy-meat', { waitUntil: 'load', timeout: 60000 });
      ok('Trang tiếng Anh: chưa có Trang (tạm, chờ Khánh chọn)', await p.locator('[data-tlt]').count() === 0);
      // Trang tiếng Hàn (Khánh 23/11/2026 "Làm tiếng Hàn"): thẻ mời tiếng Hàn.
      await p.goto(goc + '/ko/buy-meat', { waitUntil: 'load', timeout: 60000 });
      ok('Trang tiếng Hàn: thẻ mời hiện, nút ghi bằng tiếng Hàn', await p.locator('[data-tlt-mo]').isVisible()
        && motDong(await p.locator('[data-tlt-mo]').innerText()) === CHU_TRO_LY.moNut.ko);
      await p.goto(goc + '/mua-thit-ve', { waitUntil: 'load', timeout: 60000 });

      await p.locator('[data-tlt-mo]').click();
      const hop = p.locator('[data-tlt-hop]');
      ok('Bấm "Nhắn Trang": khung mở toàn màn hình điện thoại', await hop.isVisible()
        && (await hop.evaluate(e => e.getBoundingClientRect().height)) >= 840);
      const dongAo1 = motDong(await p.locator('[data-tlt-ai-dong]').innerText());
      const kieuDong = await p.locator('[data-tlt-ai]').evaluate(e => { const k = getComputedStyle(e); return `${k.textDecorationLine} ${k.color} ${k.fontSize}`; });
      ok(`Đầu khung: tên Trang và đúng một dòng gạch dưới "${chuDong}" — hiện ngay khi mở, chữ nhỏ màu xám`, dongAo1 === chuDong
        && motDong(await p.locator('#tlt-ten').innerText()).startsWith('Trang') && /^underline /.test(kieuDong) && await p.locator('[data-tlt-ai]').isVisible(), `${dongAo1} · ${kieuDong}`);
      const bong = () => p.locator('.tlt-cua-trang .tlt-bong').allInnerTexts();
      ok('Hai tin chào hiện ngay, đúng chữ, không nhắc AI', JSON.stringify((await bong()).map(motDong)) === JSON.stringify(LOI_CHAO));
      const kieuBong = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.tlt-cua-trang .tlt-bong')); return `${s.backgroundColor} ${s.borderTopWidth} ${s.borderTopLeftRadius}`; });
      // Hướng A (07/12/2026): bong bóng Trang dùng token kem --kem-am (#FAF4EA) trên khung trắng, không còn xám F4.
      ok('Bong bóng do script dựng vẫn nhận CSS của khung: nền kem FAF4EA, viền 1px, góc 4px', kieuBong === 'rgb(250, 244, 234) 1px 4px', kieuBong);
      const caoDau = await p.locator('[data-tlt-ai-dong]').evaluate(e => Math.round(e.getBoundingClientRect().height));
      const caoNut = await p.locator('[data-tlt-ai]').evaluate(e => Math.round(e.getBoundingClientRect().height));
      ok('Dòng trợ lý ảo vừa hai dòng ở 390px, chỗ bấm cao ít nhất 24px (nút Đóng là biểu tượng vuông 48px, có nhãn ẩn)', caoDau <= 40 && caoNut >= 24
        && await p.locator('[data-tlt-dong] .an-chu').innerText() === CHU_TRO_LY.dong.vi, `dòng ${caoDau}px · chỗ bấm ${caoNut}px`);
      await chupTrang('2-loi-chao');
      // Bấm dòng gạch dưới: khung giải thích hiện (trợ lý ảo, gặp nhân viên, giá, tin được lưu và che, Quyền riêng tư).
      ok('Khung giải thích ẩn lúc mở', !(await p.locator('[data-tlt-ve]').isVisible()));
      await p.locator('[data-tlt-ai]').click();
      const ve = p.locator('[data-tlt-ve]');
      const chuVe = motDong(await ve.innerText());
      ok('Bấm dòng: khung giải thích hiện, aria-expanded = true; có "trợ lý ảo (AI)", cách gặp nhân viên, giá, tin được lưu và che',
        await ve.isVisible() && await p.locator('[data-tlt-ai]').getAttribute('aria-expanded') === 'true'
        && chuVe.includes(CHU_TRO_LY.veAi.vi) && chuVe.includes(CHU_TRO_LY.veGia.vi) && chuVe.includes(CHU_TRO_LY.veLuu.vi) && /gặp nhân viên/.test(chuVe), chuVe);
      ok('Chưa có nhân viên trực: không nói "đang theo dõi"', !chuVe.includes(CHU_TRO_LY.veTruc.vi));
      ok('Link Quyền riêng tư tới đúng mục chat', await ve.locator('a').getAttribute('href') === '/quyen-rieng-tu#tro-ly-trang');
      await chupTrang('8-giai-thich');
      await p.locator('[data-tlt-ai]').click();
      ok('Bấm lần nữa: khung giải thích đóng', !(await ve.isVisible()) && await p.locator('[data-tlt-ai]').getAttribute('aria-expanded') === 'false');
      // Ba cách ghi dòng cho Khánh chọn (ảnh 9-dong-cach-1/2/3): đổi chữ ngay trên trang rồi chụp, xong trả lại.
      for (const n of [1, 2, 3]) {
        await p.evaluate(([dau, gach]) => {
          document.querySelector('[data-tlt-ai-dau]').textContent = dau;
          document.querySelector('[data-tlt-ai]').textContent = gach;
        }, [CACH_DONG_AO[n].dau.vi, CACH_DONG_AO[n].gach.vi]);
        await chupTrang(`9-dong-cach-${n}`);
      }
      await p.evaluate(([dau, gach]) => {
        document.querySelector('[data-tlt-ai-dau]').textContent = dau;
        document.querySelector('[data-tlt-ai]').textContent = gach;
      }, [dongMong.dau.vi, dongMong.gach.vi]);

      // Lượt 1: nhịp như người — "Đã xem" và bong bóng sau 1–2 giây, tin đầu sau khoảng 10 giây.
      const batDau = Date.now();
      await p.locator('[data-tlt-o]').fill('nhà 2 người, thích mềm');
      await p.locator('[data-tlt-gui]').click();
      await p.locator('.tlt-da-xem').waitFor({ timeout: 4000 });
      const tDaXem = Date.now() - batDau;
      ok('"Đã xem" và bong bóng đang soạn hiện sau 1–2 giây; đầu khung ghi "đang soạn tin…", dòng trợ lý ảo vẫn nguyên',
        tDaXem >= 900 && tDaXem <= 3000 && await p.locator('.tlt-dang-go').isVisible() && await p.locator('[data-tlt-dang-soan]').isVisible()
        && motDong(await p.locator('[data-tlt-ai-dong]').innerText()) === chuDong, `${tDaXem} ms`);
      ok('Nút Gửi khóa khi đang chờ', await p.locator('[data-tlt-gui]').isDisabled());
      await chupTrang('3-dang-soan');
      await p.waitForFunction(n => document.querySelectorAll('.tlt-cua-trang .tlt-bong').length > n, LOI_CHAO.length + 1, { timeout: 20000 });
      const tTinDau = Date.now() - batDau;
      ok('Tin đầu sau lời chào hiện sau 9–12 giây (Edge Function giả trả ngay)', tTinDau >= 8800 && tTinDau <= 13000, `${tTinDau} ms`);
      await p.locator('.tlt-the').first().waitFor({ timeout: 10000 });
      await p.waitForTimeout(500);
      const ky = await p.evaluate(() => {
        const g = document.querySelector('[data-mtv-form]');
        return JSON.parse(g?.dataset.menu ?? '[]');
      });
      const td = theDon([{ khoa: 'ribeye-cap_200', so_goi: 2, ten: 'đầu thăn ngoại còn nắp' }, { khoa: 'than-ngoai_200', so_goi: 1, ten: 'thăn ngoại' }], ky, 'vi', THUE_SUAT_THU);
      const tongTrang = motDong(await p.locator('.tlt-tong [data-tien]').innerText());
      ok(`Thẻ đơn: trang tự tính tổng có VAT ${dinhDangTien(td.tong)} từ giá gói của menu (không lấy số từ Trang)`, tongTrang === dinhDangTien(td.tong), tongTrang);
      ok('Thẻ phần thịt: tên, tên trên nhãn, giá gói trong data-tien', /Đầu thăn ngoại còn nắp/.test(await p.locator('.tlt-the').first().innerText())
        && await p.locator('.tlt-the').first().locator('[data-tien]').count() >= 1);
      const kieuThe = await p.evaluate(() => {
        const t = document.querySelector('.tlt-the'), k = document.querySelector('.tlt-cua-khach .tlt-bong');
        return `${getComputedStyle(t).borderTopWidth} ${getComputedStyle(t.querySelector('ul')).listStyleType} ${getComputedStyle(k).backgroundColor}`;
      });
      ok('Thẻ có viền 1px, danh sách không chấm đầu dòng; bong bóng khách nền đen', kieuThe === '1px none rgb(0, 0, 0)', kieuThe);
      await p.evaluate(() => { const t = document.querySelector('[data-tlt-tin]'); t.scrollTop = t.scrollHeight; });
      await chupTrang('4-the-don');
      const tranNgangKhung = await p.evaluate(() => document.querySelector('[data-tlt-tin]').scrollWidth - document.querySelector('[data-tlt-tin]').clientWidth);
      ok('Khung không tràn ngang ở 390px', tranNgangKhung <= 0, `${tranNgangKhung}px`);

      // Cho vào đơn: ô chọn của form đặt hàng đổi như khách tự chọn, khung đóng, đơn của bạn có đúng dòng.
      await p.locator('.tlt-the button', { hasText: CHU_TRO_LY.choVaoDon.vi }).click();
      ok('"Cho vào đơn": khung đóng', !(await hop.isVisible()));
      const giaTri = await p.evaluate(() => [...document.querySelectorAll('select.mtv-so')].filter(s => s.value !== '0').map(s => `${s.name}=${s.value}`).sort().join('&'));
      ok('Ô chọn của form đặt hàng: ribeye-cap_200 = 2, than-ngoai_200 = 1', giaTri === 'ribeye-cap_200=2&than-ngoai_200=1', giaTri);
      const tamTinh = motDong(await p.locator('[data-mtv-tong] [data-tien]').innerText());
      ok('"Đơn của bạn" tính lại đúng tổng của thẻ', tamTinh === dinhDangTien(td.tong), tamTinh);
      await chupTrang('5-da-cho-vao-don');

      // Từ đây có nhân viên mở màn theo dõi (giả): mở lại khung thì khung hỏi lại 8 giây một lần (chưa ai trực: 30 giây).
      mayGia.troLyNhanVien({ viec: 'truc', bat: true });
      // Mất mạng: Edge Function giả trả 502 lần đầu → câu "chưa được trả lời" + Gửi lại cùng mã tin → trả lời.
      await p.locator('[data-tlt-mo]').click();
      // Mở lại khung lúc có người trực: dòng dưới tên Trang đổi sang cách đã chọn khi có người trực (Khánh chọn cách 3).
      const coTruc = dongAo(CACH_DONG_AO_CHON, true);
      const chuCoTruc = coTruc.dau.vi + coTruc.gach.vi;
      const doiDong = await p.waitForFunction(chu => (document.querySelector('[data-tlt-ai-dong]')?.textContent ?? '').replace(/\s+/g, ' ').trim() === chu,
        chuCoTruc, { timeout: 5000 }).then(() => true, () => false);
      ok(`Có nhân viên trực: dòng dưới tên Trang thành "${chuCoTruc}" ngay khi mở lại khung (chưa ai trực thì là "${chuDong}")`,
        doiDong && (CACH_DONG_AO_CHON !== 3 || (chuCoTruc === CACH_DONG_AO[3].gach.vi && chuDong === CACH_DONG_AO[1].gach.vi)),
        motDong(await p.locator('[data-tlt-ai-dong]').innerText()));
      await chupTrang('12-co-nhan-vien-truc');
      await p.locator('[data-tlt-o]').fill('lỗi mạng thử');
      await p.locator('[data-tlt-gui]').click();
      const heThong = p.locator('.tlt-he-thong', { hasText: CHU_TRO_LY.chuaTraLoi.vi });
      await heThong.waitFor({ timeout: 15000 });
      ok('502: câu hệ thống nói tin CHƯA được trả lời, có nút Gửi lại; không bong bóng nào của Trang được bịa',
        await heThong.locator('button', { hasText: CHU_TRO_LY.guiLai.vi }).isVisible());
      await chupTrang('6-chua-tra-loi');
      await heThong.locator('button').click();
      await p.waitForFunction(() => /nướng cho mấy người/.test(document.querySelector('[data-tlt-tin]')?.innerText ?? ''), null, { timeout: 15000 });
      const goiTroLy = mayGia.nhatKy().filter(d => d.ham === 'tro-ly-trang' && d.thamSo.than?.hanh_dong !== 'xem');
      const goiXem = mayGia.nhatKy().filter(d => d.ham === 'tro-ly-trang' && d.thamSo.than?.hanh_dong === 'xem');
      ok('Lệnh xem (khung hỏi lại): text/plain, không cookie, đúng bốn ô, cùng mã cuộc chat', goiXem.length >= 1
        && goiXem.every(d => /^text\/plain/.test(d.thamSo.loaiNoiDung) && !d.thamSo.coCookie
          && JSON.stringify(Object.keys(d.thamSo.than ?? {}).sort()) === JSON.stringify(['chi_nhanh', 'cuoc', 'hanh_dong', 'sau'])
          && d.thamSo.than.cuoc === goiTroLy[0]?.thamSo.than?.cuoc), JSON.stringify(goiXem.slice(0, 2).map(d => d.thamSo.than)));
      const hai = goiTroLy.slice(-2);
      // Sáu ô từ 23/11/2026: thêm nn — trang khách đang mở (trang tiếng Việt gửi "vi"), để Trang biết trả lời tiếng Hàn hay tiếng Việt.
      ok('Gửi lại dùng đúng mã tin cũ; lời gọi text/plain, không cookie, đủ sáu ô (nn = "vi" ở trang tiếng Việt)', hai.length === 2 && hai[0].thamSo.than?.ma_tin === hai[1].thamSo.than?.ma_tin
        && goiTroLy.every(d => /^text\/plain/.test(d.thamSo.loaiNoiDung) && !d.thamSo.coCookie && d.thamSo.than?.nn === 'vi'
          && JSON.stringify(Object.keys(d.thamSo.than ?? {}).sort()) === JSON.stringify(['chi_nhanh', 'cuoc', 'ma_tin', 'nn', 'tin', 'tra_truoc'])), JSON.stringify(hai.map(d => d.thamSo.than)));
      ok('Mọi lượt cùng một mã cuộc chat', new Set(goiTroLy.map(d => d.thamSo.than?.cuoc)).size === 1);

      // Hỏi người hay máy: nói thật + thẻ liên hệ quán (kênh đã công bố).
      await p.locator('[data-tlt-o]').fill('em là người hay máy');
      await p.locator('[data-tlt-gui]').click();
      await p.locator('.tlt-the', { hasText: CHU_TRO_LY.lienHe.vi }).waitFor({ timeout: 15000 });
      const theLh = p.locator('.tlt-the', { hasText: CHU_TRO_LY.lienHe.vi }).last();
      ok('Hỏi người hay máy: Trang nói "trợ lý ảo"; thẻ liên hệ có "Gọi quán" (hotline đã công bố), không giả nhân viên vào khung',
        /em là trợ lý ảo của Beeftown/.test(await p.locator('[data-tlt-tin]').innerText()) && await theLh.locator('a[href^="tel:"]').count() === 1);
      ok('Không tin nào của Trang có chữ AI, bot, tự động', (await p.locator('.tlt-cua-trang .tlt-bong').allInnerTexts()).every(t => !/(^|[^\p{L}])AI(?![\p{L}])|\bbot\b|tự động/u.test(t)));
      await chupTrang('7-nguoi-hay-may');

      // Nhân viên nhận chat (0126 mục 4b, nhân viên giả): khách thấy "… đã vào chat", tin nhân viên có nhãn riêng.
      mayGia.troLyNhanVien({ viec: 'truc', bat: true });
      mayGia.troLyNhanVien({ viec: 'nhan', ten: 'Minh' });
      const vao = p.locator('.tlt-he-thong', { hasText: CHU_TRO_LY.nhanVienVao.vi('Minh') });
      await vao.waitFor({ timeout: 15000 });
      ok('Nhân viên nhận: khung hỏi lại thấy trong ≤ 10 giây, câu "Minh, nhân viên Beeftown, đã vào chat."', await vao.count() === 1);
      ok('Đầu khung đổi sang nhân viên: chữ "M", tên Minh, dòng "Nhân viên Beeftown"; dòng trợ lý ảo ẩn (nhân viên không gõ dưới tên Trang)',
        motDong(await p.locator('[data-tlt-hinh]').innerText()) === 'M' && motDong(await p.locator('[data-tlt-ten]').innerText()) === 'Minh'
        && motDong(await p.locator('[data-tlt-nv-dong]').innerText()) === CHU_TRO_LY.nhanVien.vi && !(await p.locator('[data-tlt-ai-dong]').isVisible()));
      mayGia.troLyNhanVien({ viec: 'go', bat: true });
      await p.locator('.tlt-cua-nv.tlt-dang-go').waitFor({ timeout: 8000 });
      ok('Nhân viên đang gõ: bong bóng đang soạn của nhân viên, đầu khung ghi "đang soạn tin…"', await p.locator('[data-tlt-dang-soan]').isVisible());
      await chupTrang('10-nhan-vien-dang-go');
      mayGia.troLyNhanVien({ viec: 'gui', noi_dung: 'Dạ em Minh bên quán ạ. Anh/chị cần em hỗ trợ gì thêm không ạ?' });
      const tinNv = p.locator('.tlt-cua-nv .tlt-bong', { hasText: 'Dạ em Minh bên quán ạ' });
      await tinNv.waitFor({ timeout: 8000 });
      ok('Tin nhân viên hiện là tin của nhân viên: nhãn "Minh · Nhân viên Beeftown", viền đậm; hết bong bóng đang soạn',
        motDong(await p.locator('.tlt-nguoi-gui').last().innerText()) === `Minh · ${CHU_TRO_LY.nhanVien.vi}` && await p.locator('.tlt-dang-go').count() === 0
        && await tinNv.evaluate(e => getComputedStyle(e).borderTopColor) === 'rgb(0, 0, 0)');
      const truocGui = mayGia.nhatKy().filter(d => d.ham === 'tro-ly-trang' && d.thamSo.than?.hanh_dong !== 'xem').length;
      const tGui = Date.now();
      await p.locator('[data-tlt-o]').fill('giao quận 7 được không em');
      await p.locator('[data-tlt-gui]').click();
      await p.locator('.tlt-da-xem', { hasText: CHU_TRO_LY.daGui.vi }).waitFor({ timeout: 4000 });
      ok('Khách nhắn lúc nhân viên đang nhận: "Đã gửi" ngay (dưới 1,5 giây), không nhịp và bong bóng của Trang',
        Date.now() - tGui < 1500 && await p.locator('.tlt-cua-trang.tlt-dang-go').count() === 0
        && mayGia.nhatKy().filter(d => d.ham === 'tro-ly-trang' && d.thamSo.than?.hanh_dong !== 'xem').length === truocGui + 1, `${Date.now() - tGui} ms`);
      await p.waitForTimeout(700);
      ok('"Đã gửi" nằm trong khung nhìn (khung cuộn tới tin vừa gửi)', await p.locator('.tlt-da-xem').evaluate(e => { const r = e.getBoundingClientRect(), k = document.querySelector('[data-tlt-tin]').getBoundingClientRect(); return r.bottom <= k.bottom + 1 && r.top >= k.top; }));
      await chupTrang('11-nhan-vien-tra-loi');
      // Đóng khung: thôi hỏi lại; mở lại: hỏi ngay.
      await p.locator('[data-tlt-dong]').click();
      const xemKhiDong = mayGia.nhatKy().filter(d => d.thamSo?.than?.hanh_dong === 'xem').length;
      await p.waitForTimeout(6000);
      ok('Đóng khung: không hỏi lại nữa (6 giây, nhân viên đang nhận)', mayGia.nhatKy().filter(d => d.thamSo?.than?.hanh_dong === 'xem').length === xemKhiDong);
      await p.locator('[data-tlt-mo]').click();
      mayGia.troLyNhanVien({ viec: 'tra' });
      await p.locator('.tlt-he-thong', { hasText: CHU_TRO_LY.trangQuayLai.vi }).waitFor({ timeout: 8000 });
      ok('Trả lại cho Trang: "Trang tiếp tục hỗ trợ anh/chị.", đầu khung về Trang với dòng trợ lý ảo',
        motDong(await p.locator('[data-tlt-ten]').innerText()) === 'Trang' && await p.locator('[data-tlt-ai-dong]').isVisible()
        && !(await p.locator('[data-tlt-nv-dong]').isVisible()));
      await p.locator('[data-tlt-ai]').click();
      ok('Có nhân viên trực: khung giải thích nói "đang theo dõi", không còn câu chỉ cách liên hệ', await p.locator('[data-tlt-ve-truc]').isVisible()
        && !(await p.locator('[data-tlt-ve-gap]').isVisible()));
      await p.locator('[data-tlt-ai]').click();
      mayGia.troLyNhanVien({ viec: 'truc', bat: false });
      // Đóng bằng nút: trang phía sau cuộn lại được.
      await p.locator('[data-tlt-dong]').click();
      // Sự kiện close của <dialog> chạy ở tác vụ sau: chờ tới 2 giây.
      const hetKhoa = await p.waitForFunction(() => !document.documentElement.classList.contains('tlt-khoa'), null, { timeout: 2000 }).then(() => true, () => false);
      ok('Đóng khung: hết khóa cuộn trang', hetKhoa);
      ok('Cả nhóm không lỗi JavaScript', loiJs.length === 0, loiJs.join(' | '));
    } finally {
      await c.close();
      mayGia.datKichBan('day-du');
    }
  });

  // =========================================================================
  // Form hỏi bàn trong một context riêng (sessionStorage sạch): đọc ô, điền, gửi — dùng cho nhóm 18 và 19.
  const hoiBanTrong = p => {
    const ngayGui = () => p.locator('form[data-hoi-ban] input[type="hidden"][name="ngay"]').getAttribute('value').catch(() => null);
    return {
      /** Chờ khung giờ của form gửi thuộc về ngày `n` (ô ẩn ngay của form POST). */
      choNgay: n => p.waitForFunction(x => document.querySelector('form[data-hoi-ban] input[type="hidden"][name="ngay"]')?.value === x,
        n, { timeout: 10000 }).then(() => true, () => false),
      ngayGui,
      o: () => p.evaluate(() => {
        const f = document.querySelector('form[data-hoi-ban]');
        const gt = ten => f?.elements.namedItem(ten)?.value ?? null;
        return {
          oNgay: document.querySelector('#hb-ngay')?.value ?? null,
          ngay: f?.querySelector('input[type="hidden"][name="ngay"]')?.value ?? null,
          gio: [...(f?.querySelectorAll('input[name="gio"]') ?? [])].map(r => r.value),
          gioChon: f?.querySelector('input[name="gio"]:checked')?.value ?? null,
          hetCho: !!f?.querySelector('.hb-het-cho'),
          so_khach: gt('so_khach'), ho_ten: gt('ho_ten'), sdt: gt('sdt'), dip: gt('dip'), ghi_chu: gt('ghi_chu'),
          dong_y: f?.querySelector('#hb-dong-y')?.checked ?? null,
          tieuDiem: document.activeElement?.id ?? '',
        };
      }),
      /** Đặt ngày bằng ô lịch như khách: ô lịch đang ẩn (hôm nay, ngày mai) thì bấm "Ngày khác" trước. */
      datNgay: async n => {
        if (!(await p.locator('#hb-ngay').isVisible())) await p.locator('[data-ngay-nhanh="khac"]').click();
        await p.fill('#hb-ngay', n);
      },
      /** Mở phần "Thông tin thêm" (dịp, ghi chú, ô nhận tin) nếu đang đóng. */
      moThem: async () => {
        if (await p.locator('details.hb-them:not([open]) > summary').count()) await p.locator('details.hb-them > summary').click();
      },
      /** Bấm chip số người. */
      chonSoKhach: so => p.locator(`form[data-hoi-ban] label:has(input[name="so_khach"][value="${so}"])`).click(),
      chonGio: async gio => {
        const nhan = p.locator(`form[data-hoi-ban] label:has(input[name="gio"][value="${gio}"])`);
        if (await nhan.count()) await nhan.click();
        else await p.locator(`form[data-hoi-ban] input[name="gio"][value="${gio}"]`).check({ force: true });
      },
      /** Bấm "Gửi yêu cầu" và chờ trang sau tải xong (có chuyển trang). */
      gui: async () => {
        const sau = p.waitForNavigation({ waitUntil: 'load', timeout: 30000 });
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await sau;
        await p.waitForLoadState('networkidle').catch(() => {});
      },
    };
  };
  /** Tham số của lượt tao_dat_ban gần nhất mà Supabase giả nhận. */
  const goiDatBanCuoi = () => mayGia.nhatKy().filter(x => x.ham === 'tao_dat_ban').at(-1)?.thamSo ?? null;

  // =========================================================================
  await nhom('18 · ĐỔI NGÀY: KHUNG GIỜ ĐỔI NGAY KHÔNG CẦN BẤM, CHỮ ĐÃ ĐIỀN Ở LẠI, KHÔNG GỬI ĐƯỢC YÊU CẦU NGÀY CŨ', async () => {
    // Lỗi đo trên beeftown.vn ngày 07/12/2026: khách đổi ô ngày mà không bấm "Xem ngày này" thì yêu cầu vẫn gửi đi với
    // ngày cũ (mặc định hôm nay) — form gửi mang ngày của khung giờ đang hiện, không phải ngày khách thấy trong ô.
    // Lịch riêng từng ngày (gia-supabase.mjs, lich): ngày mai chỉ còn 18:00 và 19:00, ngày kia hết chỗ — khung giờ trên
    // trang cho biết nó thuộc về ngày nào.
    const homNay = homNayVn();
    const ngayMai = congNgay(homNay, 1), ngayKia = congNgay(homNay, 2), ngayBa = congNgay(homNay, 3);
    const ngayY = congNgay(homNay, 4), ngayZ = congNgay(homNay, 5);   // (e): ngày của bản nháp, ngày đổi tại chỗ
    const LICH = { [ngayMai]: ['18:00:00', '19:00:00'], [ngayKia]: [], [ngayY]: ['12:00:00', '17:30:00'], [ngayZ]: ['13:00:00'] };
    const CHU = { ...KHACH, dip: 'Sinh nhật thử', ghi_chu: 'Ghi chú thử: ngồi gần cửa sổ' };
    const coChuKhach = s => [CHU.ho_ten, CHU.sdt, CHU.sdt.slice(1), CHU.dip, CHU.ghi_chu].some(x => s.includes(x));
    const GIO_MAI = JSON.stringify(LICH[ngayMai]);

    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('day-du', { lich: LICH });
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      // Thứ tự ô ngày / tháng / năm của ô ngày theo ngôn ngữ của trình duyệt trên máy chạy thử: gõ thử vào một ô trống.
      const thu = await c.newPage();
      await thu.setContent('<input type="date" id="d">');
      await thu.focus('#d');
      await thu.keyboard.type('01022030');
      const mau = await thu.inputValue('#d');
      await thu.close();
      const go = n => { const [y, m, d] = n.split('-'); return mau === '2030-02-01' ? d + m + y : mau === '2030-01-02' ? m + d + y : y + m + d; };
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      const taiTrang = [];   // mọi lượt tải trang (điều hướng) kể từ lúc khách bắt đầu điền
      const hb = hoiBanTrong(p);
      try {
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        await hb.chonGio('11:00:00');
        await hb.chonSoKhach('4');
        await hb.moThem();
        for (const ten of ['ho_ten', 'sdt', 'dip', 'ghi_chu']) await p.fill(`form[data-hoi-ban] [name="${ten}"]`, CHU[ten]);
        await p.check('form[data-hoi-ban] #hb-dong-y');
        p.on('request', r => { if (r.isNavigationRequest() && r.frame() === p.mainFrame()) taiTrang.push(r.url()); });

        // (a) Gõ ngày mai bằng bàn phím vào ô ngày, như khách — không bấm "Xem ngày này". Ô lịch nằm sau nút "Ngày khác"
        // (bố cục 07/12/2026): bấm nút đó, con trỏ vào ô lịch.
        await p.locator('[data-ngay-nhanh="khac"]').click();
        await p.locator('#hb-ngay').focus();
        await p.keyboard.type(go(ngayMai), { delay: 120 });
        const daDoi = await hb.choNgay(ngayMai);
        const a = await hb.o();
        const tot = [
          ok(`${hoiBan}: gõ ngày ${ngayMai} bằng bàn phím → khung giờ trên trang là của ngày đó (${LICH[ngayMai].join(', ')}), form gửi mang đúng ngày đang thấy`,
             daDoi && a.oNgay === ngayMai && a.ngay === ngayMai && JSON.stringify(a.gio) === GIO_MAI, JSON.stringify(a)),
          ok(`${hoiBan}: gõ từng phím không tải lại trang lần nào`, taiTrang.length === 0, taiTrang.join(' | ')),
          ok(`${hoiBan}: số người, họ tên, số điện thoại, dịp, ghi chú, ô nhận tin vẫn nguyên sau khi đổi ngày`,
             a.so_khach === '4' && a.ho_ten === CHU.ho_ten && a.sdt === CHU.sdt && a.dip === CHU.dip && a.ghi_chu === CHU.ghi_chu
               && a.dong_y === true, JSON.stringify(a)),
          ok(`${hoiBan}: giờ đã chọn của ngày cũ bị bỏ — khách chọn lại giờ cho ngày mới`, a.gioChon === null, JSON.stringify(a)),
          ok(`${hoiBan}: con trỏ vẫn ở ô ngày (gõ tiếp được bằng bàn phím)`, a.tieuDiem === 'hb-ngay', a.tieuDiem),
          ok(`${hoiBan}: địa chỉ trang mang ngày mới và không mang họ tên, số điện thoại, dịp, ghi chú`,
             new URL(p.url()).searchParams.get('ngay') === ngayMai && !coChuKhach(decodeURIComponent(p.url())), p.url()),
        ];

        // (b) Ngày hết chỗ: khung giờ nói hết chỗ, các ô vẫn còn, bấm gửi không đi đâu.
        await hb.datNgay(ngayKia);
        const daDoiKia = await hb.choNgay(ngayKia);
        const demTruoc = mayGia.dem().tao_dat_ban ?? 0;
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(400);
        const b = await hb.o();
        tot.push(
          ok(`${hoiBan}: đổi sang ngày hết chỗ ${ngayKia} → không còn khung giờ nào, câu "hết chỗ" hiện trong form, các ô vẫn nguyên`,
             daDoiKia && b.gio.length === 0 && b.hetCho && b.ho_ten === CHU.ho_ten && b.ghi_chu === CHU.ghi_chu && b.dong_y === true, JSON.stringify(b)),
          ok(`${hoiBan}: ngày hết chỗ → bấm gửi không gọi database, con trỏ về ô ngày`,
             (mayGia.dem().tao_dat_ban ?? 0) === demTruoc && b.tieuDiem === 'hb-ngay', JSON.stringify(b)),
        );

        // (c) Mất mạng đúng lúc tải khung giờ của ngày mới: ô ngày đã là ngày khác, khung giờ còn của ngày cũ.
        await hb.datNgay(ngayMai);
        await hb.choNgay(ngayMai);
        await hb.chonGio('18:00:00');
        const chanTai = u => u.pathname === hoiBan && u.searchParams.get('ngay') === ngayBa;
        await p.route(chanTai, r => r.abort('internetdisconnected'));
        await hb.datNgay(ngayBa);
        await cho(1500);
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(600);
        const c_ = await hb.o();
        tot.push(ok(`${hoiBan}: ô ngày ${ngayBa} mà khung giờ còn của ${ngayMai} (tải không được) → yêu cầu KHÔNG gửi, con trỏ về ô ngày`,
          (mayGia.dem().tao_dat_ban ?? 0) === demTruoc && c_.ngay === ngayMai && c_.tieuDiem === 'hb-ngay' && taiTrang.length === 0,
          `${JSON.stringify(c_)} · tao_dat_ban ${mayGia.dem().tao_dat_ban ?? 0} · ${taiTrang.join(' | ')}`));
        await p.unroute(chanTai);

        // Có mạng lại: bấm gửi lần nữa vẫn bị chặn nhưng tải lại khung giờ; chọn giờ rồi gửi → đúng ngày đang thấy.
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        const daDoiBa = await hb.choNgay(ngayBa);
        await hb.chonGio('19:00:00');
        await hb.gui();
        const ts = goiDatBanCuoi();
        tot.push(
          ok(`${hoiBan}: có mạng lại → khung giờ của ${ngayBa}; yêu cầu gửi đi mang đúng ngày ${ngayBa}, giờ 19:00, 4 người, đủ chữ đã điền, ô nhận tin`,
             daDoiBa && (mayGia.dem().tao_dat_ban ?? 0) === demTruoc + 1 && ts?.p_ngay === ngayBa && ts?.p_gio === '19:00:00'
               && ts?.p_so_khach === 4 && ts?.p_ho_ten === CHU.ho_ten && ts?.p_sdt === CHU.sdt && ts?.p_dip === CHU.dip
               && ts?.p_ghi_chu === CHU.ghi_chu && ts?.p_dong_y === true, JSON.stringify(ts)),
          ok(`${hoiBan}: trang sau khi gửi có thẻ "đã nhận"; mọi địa chỉ trang đã đi qua không mang họ tên, số điện thoại, dịp, ghi chú`,
             await p.locator('[data-ket-qua="da-nhan"]').count() === 1 && !coChuKhach(decodeURIComponent([...taiTrang, p.url()].join(' '))),
             [...taiTrang, p.url()].join(' | ')),
          // Nút nhắn tin của thẻ "đã nhận": cùng link, cùng chữ với khung lỗi (nutNhanTin — Facebook đã công bố, t.nhanTin).
          ok(`${hoiBan}: thẻ "đã nhận" có nút "${chu(nn).nhanTin}" dẫn tới Facebook đã công bố`,
             await p.locator(`[data-ket-qua="da-nhan"] a.nut[href="${LIEN_HE_THU.facebook_url}"]`).filter({ hasText: chu(nn).nhanTin }).count() === 1),
        );

        // (d) Trang mở ở ngày hết chỗ (không có form gửi): chọn ngày khác → form hiện, gửi được, đúng ngày.
        await p.goto(`${goc}${hoiBan}?ngay=${ngayKia}`, { waitUntil: 'load' });
        const khongForm = await p.locator('form[data-hoi-ban]').count() === 0 && await p.locator('.hb-het-cho').count() === 1;
        await hb.datNgay(ngayMai);
        const coForm = await hb.choNgay(ngayMai);
        const d = await hb.o();
        await hb.chonGio('19:00:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', CHU.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', CHU.sdt);
        await hb.gui();
        const ts2 = goiDatBanCuoi();
        tot.push(ok(`${hoiBan}?ngay=${ngayKia} (hết chỗ, không có form) → chọn ${ngayMai}: form và khung giờ của ngày đó hiện, gửi đi đúng ngày`,
          khongForm && coForm && JSON.stringify(d.gio) === GIO_MAI && ts2?.p_ngay === ngayMai && ts2?.p_gio === '19:00:00'
            && await p.locator('[data-ket-qua="da-nhan"]').count() === 1, `${khongForm} ${JSON.stringify(d)} ${JSON.stringify(ts2)}`));

        // (e) Bản nháp 15 phút mang ngày Y (lượt gửi database từ chối, cùng thẻ trình duyệt). Ngày trên địa chỉ trang
        // (hỏi bàn nhanh của trang chủ, "Xem ngày này", đổi tại chỗ, link) là ngày khách chọn: bản nháp không được đè.
        // Chỉ trang không có ngày trên địa chỉ (đường dẫn trơn máy chủ trả về sau lỗi) mới lấy lại ngày của bản nháp.
        const GIO_Y = JSON.stringify(LICH[ngayY]), GIO_Z = JSON.stringify(LICH[ngayZ]);
        const taoNhapY = async () => {
          await p.goto(`${goc}${hoiBan}?ngay=${ngayY}`, { waitUntil: 'load' });
          await hb.chonGio('12:00:00');
          await p.fill('form[data-hoi-ban] [name="ho_ten"]', CHU.ho_ten);
          await p.fill('form[data-hoi-ban] [name="sdt"]', CHU.sdt);
          mayGia.datKichBan('dat-ban-500', { lich: LICH });
          await hb.gui();
          const coLoi = await p.locator('[data-ket-qua="loi"]').count() === 1;
          mayGia.datKichBan('day-du', { lich: LICH });
          return coLoi;
        };
        // (e·b) Trang lỗi (đường dẫn trơn): ngày của bản nháp quay lại cùng khung giờ của nó; gửi đi đúng ngày Y.
        const coLoiB = await taoNhapY();
        const daVeY = await hb.choNgay(ngayY);
        const eb = await hb.o();
        await hb.chonGio('17:30:00');
        await hb.gui();
        const tsB = goiDatBanCuoi();
        tot.push(ok(`${hoiBan}: bản nháp ngày ${ngayY}, trang lỗi không có ngày trên địa chỉ → ô ngày, khung giờ, ngày gửi đều là ${ngayY}; họ tên, số điện thoại điền lại; yêu cầu mang ${ngayY}`,
          coLoiB && daVeY && eb.oNgay === ngayY && eb.ngay === ngayY && JSON.stringify(eb.gio) === GIO_Y && eb.ho_ten === CHU.ho_ten
            && eb.sdt === CHU.sdt && eb.gioChon === null && tsB?.p_ngay === ngayY && tsB?.p_gio === '17:30:00',
          `${coLoiB} ${JSON.stringify(eb)} · ${JSON.stringify(tsB)}`));

        // (e·a) Bản nháp ngày Y, trang mở với ?ngay=X&so_khach=4 (hỏi bàn nhanh): X đứng yên, chữ đã gõ điền lại, gửi mang X.
        const coLoiA = await taoNhapY();
        await p.goto(`${goc}${hoiBan}?ngay=${ngayMai}&so_khach=4`, { waitUntil: 'load' });
        await cho(1500);   // lâu hơn CHO_GO_MS + một lượt tải: nếu script tự đổi sang Y thì đã đổi xong
        const ea = await hb.o();
        const diaChiA = p.url();
        // Trang đã tự đổi sang ngày khác thì không có 18:00 — không gửi (kiểm tra dưới hỏng), không treo cả nhóm.
        let tsA = null;
        if (ea.gio.includes('18:00:00')) {
          await hb.chonGio('18:00:00');
          await hb.gui();
          tsA = goiDatBanCuoi();
        }
        tot.push(ok(`${hoiBan}: bản nháp ngày ${ngayY}, trang mở ?ngay=${ngayMai}&so_khach=4 → ô ngày, khung giờ, ngày gửi vẫn là ${ngayMai}; 4 người; họ tên, số điện thoại điền lại; không giờ nào chọn sẵn; yêu cầu mang ${ngayMai}`,
          coLoiA && ea.oNgay === ngayMai && ea.ngay === ngayMai && JSON.stringify(ea.gio) === GIO_MAI && ea.so_khach === '4'
            && ea.ho_ten === CHU.ho_ten && ea.sdt === CHU.sdt && ea.gioChon === null
            && new URL(diaChiA).searchParams.get('ngay') === ngayMai && tsA?.p_ngay === ngayMai && tsA?.p_so_khach === 4,
          `${coLoiA} ${JSON.stringify(ea)} · ${diaChiA} · ${JSON.stringify(tsA)}`));

        // (e·c) Bản nháp ngày Y, đổi tại chỗ sang Z (địa chỉ thành ?ngay=Z), tải lại trang → Z đứng yên.
        const coLoiC = await taoNhapY();
        await hb.choNgay(ngayY);
        await hb.datNgay(ngayZ);
        const daDoiZ = await hb.choNgay(ngayZ);
        await p.reload({ waitUntil: 'load' });
        await cho(1500);
        const ec = await hb.o();
        tot.push(ok(`${hoiBan}: bản nháp ngày ${ngayY}, đổi tại chỗ sang ${ngayZ} rồi tải lại trang → ô ngày, khung giờ, ngày gửi vẫn là ${ngayZ}`,
          coLoiC && daDoiZ && new URL(p.url()).searchParams.get('ngay') === ngayZ && ec.oNgay === ngayZ && ec.ngay === ngayZ
            && JSON.stringify(ec.gio) === GIO_Z, `${coLoiC} ${daDoiZ} ${p.url()} ${JSON.stringify(ec)}`));

        // (f) Ô ngày trống (nút "Clear" của lịch trên iPhone) hay ngoài khoảng cho phép: bấm gửi không gửi, và nói vì sao —
        // câu "chọn ngày" sẵn có (CAU_DAT_BAN.thieuNgay) hiện sát ô ngày như các câu lỗi khác; ô ngày hợp lệ lại thì câu tắt.
        const gioDau = (await hb.o()).gio[0];
        if (gioDau) await hb.chonGio(gioDau);
        const toiDa =await p.locator('#hb-ngay').getAttribute('max');
        const loiNgay = () => p.evaluate(() => {
          const o = document.querySelector('#hb-ngay');
          const cau = document.querySelector('#loi-ngay');
          return {
            cau: cau && !cau.hidden ? cau.textContent.trim() : null,
            sai: o?.getAttribute('aria-invalid') ?? null,
            moTa: (o?.getAttribute('aria-describedby') ?? '').split(/\s+/).includes('loi-ngay'),
            tieuDiem: document.activeElement?.id ?? '',
          };
        });
        for (const [ten, gt] of [['trống', ''], [`quá ngày cuối (${congNgay(toiDa, 1)})`, congNgay(toiDa, 1)]]) {
          const demT = mayGia.dem().tao_dat_ban ?? 0;
          await hb.datNgay(gt);
          await cho(800);
          await p.locator('form[data-hoi-ban] [type="submit"]').click();
          await cho(400);
          const f = await loiNgay();
          tot.push(ok(`${hoiBan}: ô ngày ${ten} → bấm gửi không gọi database; câu "${CAU_DAT_BAN.thieuNgay[nn]}" hiện sát ô ngày (aria-invalid, aria-describedby), con trỏ về ô ngày`,
            (mayGia.dem().tao_dat_ban ?? 0) === demT && f.cau === CAU_DAT_BAN.thieuNgay[nn] && f.sai === 'true' && f.moTa && f.tieuDiem === 'hb-ngay',
            JSON.stringify(f)));
        }
        await hb.datNgay(ngayZ);
        await cho(800);
        const fHet = await loiNgay();
        tot.push(ok(`${hoiBan}: ô ngày hợp lệ lại (${ngayZ}) → câu "chọn ngày" tắt, hết aria-invalid`,
          fHet.cau === null && fHet.sai === null && !fHet.moTa, JSON.stringify(fHet)));

        tot.push(ok(`${hoiBan}: không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 3).join(' | ')));
        if (tot.includes(false)) await p.screenshot({ path: join(ANH_LOI, `doi-ngay-${nn}.png`), fullPage: true }).catch(() => {});
      } finally {
        await c.close();
      }
    }

    // (g) Bản nháp 15 phút giữ một giờ trưa (11:30), rồi quán tắt ca trưa (kịch bản gio-khong-trua, PR #249): trang mở
    // lại không có giờ trưa nào, không giờ nào chọn sẵn; bấm gửi không gọi database — yêu cầu không thể mang 11:30.
    {
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
      const p = await c.newPage();
      const hb = hoiBanTrong(p);
      try {
        mayGia.datKichBan('day-du');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        await hb.chonGio('11:30:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        mayGia.datKichBan('dat-ban-500');
        await hb.gui();
        const nhap = await p.evaluate(() => JSON.parse(sessionStorage.getItem('bt-hoi-ban') ?? 'null'));
        mayGia.datKichBan('gio-khong-trua');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        await cho(1000);
        const g = await hb.o();
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(400);
        const loiGio = await p.locator('#loi-gio').isVisible();
        ok(`/dat-ban: bản nháp giữ giờ trưa 11:30, quán tắt ca trưa → không giờ trưa nào trên trang, không giờ nào chọn sẵn, họ tên điền lại; bấm gửi không gọi database, câu "chọn giờ" hiện`,
           nhap?.gio === '11:30:00' && !g.gio.includes('11:30:00') && g.gio.length > 0 && g.gioChon === null && g.ho_ten === KHACH.ho_ten
             && (mayGia.dem().tao_dat_ban ?? 0) === 0 && loiGio,
           `${JSON.stringify(nhap && { ngay: nhap.ngay, gio: nhap.gio })} ${JSON.stringify(g)} · tao_dat_ban ${mayGia.dem().tao_dat_ban ?? 0}`);
      } finally {
        await c.close();
      }
    }
    mayGia.datKichBan('day-du');
  });

  // =========================================================================
  await nhom('19 · NGUỒN KHÁCH (utm_source, utm_medium, utm_campaign) ĐI THEO YÊU CẦU: ĐỔI NGÀY, HỎI BÀN NHANH, TẮT JAVASCRIPT', async () => {
    // Link "Tìm bàn" của Google Business sẽ mang ?utm_source=google&utm_medium=maps&utm_campaign=gbp. Trước đây form không
    // có ô nào mang ba khóa này nên mọi yêu cầu được ghi không có nguồn. Database cắt mỗi khóa còn 100 ký tự (0121).
    const NGUON = { utm_source: 'google', utm_medium: 'maps', utm_campaign: 'gbp' };
    const QS = new URLSearchParams(NGUON).toString();
    const RONG = { utm_source: null, utm_medium: null, utm_campaign: null };
    const nguonGui = ts => ts && { utm_source: ts.p_utm_source ?? null, utm_medium: ts.p_utm_medium ?? null, utm_campaign: ts.p_utm_campaign ?? null };
    const nguonTrenDiaChi = u => Object.fromEntries(Object.keys(NGUON).map(k => [k, new URL(u).searchParams.get(k)]));
    const homNay = homNayVn();
    const ngayMai = congNgay(homNay, 1);
    const moi = async (tuyChon = {}) => {
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, ...tuyChon });
      const p = await c.newPage();
      return { c, p, hb: hoiBanTrong(p) };
    };
    const dien = async (p, hb) => {
      await hb.chonGio('18:00:00');
      await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
      await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
    };

    for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      const trangChu = duongDanTuongUng('/', nn);
      mayGia.datKichBan('day-du');

      // (a) Có nguồn, có JavaScript, đổi ngày giữa chừng.
      let { c, p, hb } = await moi();
      try {
        await p.goto(`${goc}${hoiBan}?${QS}`, { waitUntil: 'load' });
        await hb.datNgay(ngayMai);
        const daDoi = await hb.choNgay(ngayMai);
        const diaChiSauDoi = p.url();
        await dien(p, hb);
        await hb.gui();
        const ts = goiDatBanCuoi();
        ok(`${hoiBan}?${QS} → đổi ngày (không tải lại trang) → yêu cầu ghi nguồn google / maps / gbp, đúng ngày ${ngayMai}`,
           daDoi && JSON.stringify(nguonGui(ts)) === JSON.stringify(NGUON) && ts?.p_ngay === ngayMai, JSON.stringify(ts));
        ok(`${hoiBan}: địa chỉ trang sau khi đổi ngày vẫn mang nguồn`, JSON.stringify(nguonTrenDiaChi(diaChiSauDoi)) === JSON.stringify(NGUON), diaChiSauDoi);

        // (b) Không nguồn, ở thẻ MỚI: ba cột để trống như trước. (Cùng thẻ thì từ 0135 sổ nguồn của thẻ giữ nguồn của lượt
        // vào trước — nhóm 19b.)
        const theMoi = await moi();
        try {
          await theMoi.p.goto(goc + hoiBan, { waitUntil: 'load' });
          await dien(theMoi.p, theMoi.hb);
          await theMoi.hb.gui();
        } finally {
          await theMoi.c.close();
        }
        ok(`${hoiBan} (thẻ mới, không có nguồn) → ba cột nguồn để trống`, JSON.stringify(nguonGui(goiDatBanCuoi())) === JSON.stringify(RONG),
           JSON.stringify(goiDatBanCuoi()));

        // (c) Vào từ hỏi bàn nhanh của trang chủ đã mang nguồn: ngày, số người và nguồn cùng sang trang Đặt bàn.
        await p.goto(`${goc}${trangChu}?${QS}`, { waitUntil: 'load' });
        const ngayChon = await p.locator('main .kmd select[name="ngay"] option').nth(2).getAttribute('value');
        await p.selectOption('main .kmd select[name="ngay"]', ngayChon);
        await p.selectOption('main .kmd select[name="so_khach"]', '4');
        await Promise.all([p.waitForURL(u => new URL(u).pathname === hoiBan), p.click('main .kmd form.kmd-hoi button[type="submit"]')]);
        const diaChiNhanh = p.url();
        await dien(p, hb);
        await hb.gui();
        const ts3 = goiDatBanCuoi();
        ok(`${trangChu}?${QS} → hỏi bàn nhanh → ${hoiBan}?ngay=…&so_khach=4&utm_… → yêu cầu ghi nguồn, đúng ngày và 4 người`,
           JSON.stringify(nguonTrenDiaChi(diaChiNhanh)) === JSON.stringify(NGUON) && JSON.stringify(nguonGui(ts3)) === JSON.stringify(NGUON)
             && ts3?.p_ngay === ngayChon && ts3?.p_so_khach === 4, `${diaChiNhanh} · ${JSON.stringify(ts3)}`);
      } finally {
        await c.close();
      }

      // (d) Tắt JavaScript: đổi ngày bằng nút "Xem ngày này" (form GET) mang nguồn theo; gửi ghi nguồn và đúng ngày.
      ({ c, p, hb } = await moi({ javaScriptEnabled: false }));
      try {
        await p.goto(`${goc}${hoiBan}?${QS}`, { waitUntil: 'load' });
        await hb.datNgay(ngayMai);
        await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.locator('form[data-doi-ngay] [type="submit"]').click()]);
        const diaChi = p.url();
        await dien(p, hb);
        await hb.gui();
        const ts = goiDatBanCuoi();
        ok(`${hoiBan} tắt JavaScript: "Xem ngày này" giữ nguồn trên địa chỉ trang; yêu cầu ghi nguồn và đúng ngày ${ngayMai}`,
           JSON.stringify(nguonTrenDiaChi(diaChi)) === JSON.stringify(NGUON) && new URL(diaChi).searchParams.get('ngay') === ngayMai
             && JSON.stringify(nguonGui(ts)) === JSON.stringify(NGUON) && ts?.p_ngay === ngayMai, `${diaChi} · ${JSON.stringify(ts)}`);
        // 0135: không JavaScript thì không có sổ nguồn — máy chủ ghi cách "utm" vì địa chỉ mang nguồn, nguồn đầu tiên trống.
        ok(`${hoiBan} tắt JavaScript: cách biết nguồn "utm" (máy chủ dựng), nguồn đầu tiên và trang dẫn tới để trống`,
           ts?.p_nguon_cach === 'utm' && ts?.p_nguon_dau_source == null && ts?.p_nguon_dau_cach == null && ts?.p_trang_gioi_thieu == null,
           JSON.stringify(ts));
      } finally {
        await c.close();
      }

      // (g) Nguồn của hai lượt vào không trộn: bản nháp mang google / maps / gbp (lượt gửi database từ chối), rồi khách vào
      // lại từ link chỉ có ?utm_source=facebook → ba ô nguồn đúng như địa chỉ (facebook, trống, trống), không lấy maps / gbp
      // của bản nháp. Ba khóa đi thành một bộ.
      ({ c, p, hb } = await moi());
      try {
        mayGia.datKichBan('dat-ban-500');
        await p.goto(`${goc}${hoiBan}?${QS}`, { waitUntil: 'load' });
        await dien(p, hb);
        await hb.gui();
        const coLoi = await p.locator('[data-ket-qua="loi"]').count() === 1;
        mayGia.datKichBan('day-du');
        await p.goto(`${goc}${hoiBan}?utm_source=facebook`, { waitUntil: 'load' });
        await cho(1000);
        const an = await p.evaluate(() => [...document.querySelectorAll('form[data-hoi-ban] input[name^="utm_"]')].map(i => [i.name, i.value]));
        await dien(p, hb);
        await hb.gui();
        const ts = goiDatBanCuoi();
        ok(`${hoiBan}: bản nháp có nguồn google / maps / gbp, vào lại bằng ?utm_source=facebook → ba ô nguồn là facebook / trống / trống; yêu cầu ghi facebook, hai cột kia để trống`,
           coLoi && JSON.stringify(an) === JSON.stringify([['utm_source', 'facebook'], ['utm_medium', ''], ['utm_campaign', '']])
             && JSON.stringify(nguonGui(ts)) === JSON.stringify({ utm_source: 'facebook', utm_medium: null, utm_campaign: null }),
           `${coLoi} ${JSON.stringify(an)} · ${JSON.stringify(ts && nguonGui(ts))}`);
      } finally {
        await c.close();
      }
    }

    // (e) Nguồn quá dài hay có thẻ HTML, ký tự điều khiển: chữ trơn, tối đa 100 ký tự, không thành HTML trên trang.
    const hoiBan = '/dat-ban';
    let { c, p, hb } = await moi();
    try {
      const dai = '<b>x</b>\u0007' + 'g'.repeat(300);
      await p.goto(`${goc}${hoiBan}?${new URLSearchParams({ utm_source: dai, utm_medium: '  maps  ' })}`, { waitUntil: 'load' });
      const o = await p.evaluate(() => ({
        an: [...document.querySelectorAll('form[data-hoi-ban] input[name^="utm_"]')].map(i => [i.name, i.type, i.value]),
        the: document.querySelectorAll('form b, .hb b').length,
      }));
      await dien(p, hb);
      await hb.gui();
      const ts = goiDatBanCuoi();
      ok(`${hoiBan}: nguồn 300+ ký tự có thẻ HTML và ký tự điều khiển → ô ẩn chữ trơn tối đa 100 ký tự, không thẻ HTML nào trên trang; database nhận đúng chữ đó`,
         o.an.length === 3 && o.an.every(([, type]) => type === 'hidden') && [...(o.an[0][2])].length === 100
           && o.an[0][2].startsWith('<b>x</b>g') && !/[\u0000-\u001f]/.test(o.an[0][2]) && o.an[1][2] === 'maps' && o.an[2][2] === ''
           && o.the === 0 && ts?.p_utm_source === o.an[0][2] && ts?.p_utm_medium === 'maps' && ts?.p_utm_campaign == null,
         `${JSON.stringify(o)} · ${JSON.stringify(ts && nguonGui(ts))}`);

      // (f) Database báo lỗi (500): trang quay về đường dẫn trơn, nhưng gửi lại vẫn mang nguồn (giữ cùng chữ đã gõ).
      mayGia.datKichBan('dat-ban-500');
      await p.goto(`${goc}${hoiBan}?${QS}`, { waitUntil: 'load' });
      await dien(p, hb);
      await hb.gui();
      const diaChiLoi = p.url();
      ok(`${hoiBan}: khung lỗi vẫn như cũ — câu "liên hệ thẳng" kèm link "${chu('vi').nhanTin}" tới Facebook đã công bố`,
         await p.locator(`[data-ket-qua="loi"] p.nho a[href="${LIEN_HE_THU.facebook_url}"]`).filter({ hasText: chu('vi').nhanTin }).count() === 1);
      mayGia.datKichBan('day-du');
      await hb.chonGio('18:00:00');
      await hb.gui();
      ok(`${hoiBan}: database 500 → trang lỗi không mang nguồn trên địa chỉ, nhưng gửi lại vẫn ghi nguồn google / maps / gbp`,
         new URL(diaChiLoi).search === '' && JSON.stringify(nguonGui(goiDatBanCuoi())) === JSON.stringify(NGUON),
         `${diaChiLoi} · ${JSON.stringify(goiDatBanCuoi())}`);
    } finally {
      await c.close();
      mayGia.datKichBan('day-du');
    }
  });

  // =========================================================================
  // Sổ nguồn của thẻ trình duyệt (Khánh 18/12/2026 "Duyệt, làm PR", migration 0135, lib/so-nguon.ts). Audit 18/12 đo trên
  // trang thật: khách từ ChatGPT vào trang chủ, thực đơn hay bài viết rồi mới bấm Đặt bàn, khách từ Google hay
  // Tripadvisor không có utm, khách đổi ngôn ngữ — database đều ghi trống. Nay layout ghi lượt vào có nguồn (utm, hay
  // trang NGOÀI dẫn tới) vào sessionStorage; form hỏi bàn gửi nguồn gần nhất, nguồn đầu tiên, cách biết nguồn, tên miền
  // trang dẫn tới. Vào thẳng thì mọi thứ trống: không đoán. Cùng các hành trình của audit (08_hanh_trinh), ở 1366 px.
  await nhom('19b · SỔ NGUỒN CỦA THẺ: CHATGPT → TRANG CHỦ / THỰC ĐƠN / BÀI VIẾT → ĐẶT BÀN, GOOGLE VÀ TRIPADVISOR KHÔNG UTM, ĐỔI NGÔN NGỮ, VÀO THẲNG', async () => {
    mayGia.datKichBan('day-du');
    const NGUON_MOI = ['p_utm_source', 'p_utm_medium', 'p_utm_campaign', 'p_nguon_cach', 'p_trang_gioi_thieu',
      'p_nguon_dau_source', 'p_nguon_dau_medium', 'p_nguon_dau_campaign', 'p_nguon_dau_cach'];
    const nguonGui = ts => ts && Object.fromEntries(NGUON_MOI.map(k => [k, ts[k] ?? null]));
    const CHATGPT = { p_utm_source: 'chatgpt.com', p_utm_medium: null, p_utm_campaign: null, p_nguon_cach: 'utm', p_trang_gioi_thieu: 'chatgpt.com',
      p_nguon_dau_source: 'chatgpt.com', p_nguon_dau_medium: null, p_nguon_dau_campaign: null, p_nguon_dau_cach: 'utm' };
    const theoTrang = (mien) => ({ p_utm_source: mien, p_utm_medium: 'referral', p_utm_campaign: null, p_nguon_cach: 'referrer',
      p_trang_gioi_thieu: mien, p_nguon_dau_source: mien, p_nguon_dau_medium: 'referral', p_nguon_dau_campaign: null, p_nguon_dau_cach: 'referrer' });
    const TRONG = Object.fromEntries(NGUON_MOI.map(k => [k, null]));

    /** Một thẻ mới; vào `vao` với trang dẫn tới `referer`; bấm lần lượt các link `buoc`; gửi form ở trang cuối. */
    const hanhTrinh = async (ten, { vao, referer, buoc = [], mong, them }) => {
      const c = await trinhDuyet.newContext({ viewport: { width: 1366, height: 900 } });
      const p = await c.newPage();
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      const duong = [];
      const ghi = () => { const u = new URL(p.url()); duong.push(u.pathname + u.search); };
      try {
        await p.goto(goc + vao, { waitUntil: 'load', referer });
        ghi();
        for (const chon of buoc) {
          const hien = p.locator(chon).filter({ visible: true });
          if (await hien.count()) await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 30000 }), hien.first().click()]);
          else {
            // Link nằm trong bảng gập (đổi ngôn ngữ ở 1366 px): đi theo href của nó, trang dẫn tới là trang đang mở —
            // đúng như trình duyệt khi bấm.
            const href = await p.locator(chon).first().getAttribute('href');
            await p.goto(new URL(href, p.url()).href, { waitUntil: 'load', referer: p.url() });
          }
          ghi();
        }
        if (them) await them(p);
        const hb = hoiBanTrong(p);
        await hb.chonGio('18:00:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        const demTruoc = mayGia.dem().tao_dat_ban ?? 0;
        await hb.gui();
        const ts = goiDatBanCuoi();
        ok(`${ten} (${duong.join(' → ')}): database nhận ${JSON.stringify(Object.fromEntries(Object.entries(mong).filter(([, v]) => v !== null)))}`,
           (mayGia.dem().tao_dat_ban ?? 0) === demTruoc + 1 && JSON.stringify(nguonGui(ts)) === JSON.stringify(mong),
           JSON.stringify(nguonGui(ts)));
        ok(`${ten}: không lỗi JavaScript`, loiJs.length === 0, loiJs.join(' | '));
      } finally {
        await c.close();
      }
    };

    const U = 'utm_source=chatgpt.com';
    await hanhTrinh('ChatGPT → trang chủ → nút Đặt bàn', { vao: `/?${U}`, referer: 'https://chatgpt.com/', buoc: ['a[href="/dat-ban"]'], mong: CHATGPT });
    await hanhTrinh('ChatGPT → trang chủ → Thực đơn → Đặt bàn', { vao: `/?${U}`, referer: 'https://chatgpt.com/',
      buoc: ['a[href="/thuc-don"]', 'a[href="/dat-ban"]'], mong: CHATGPT });
    await hanhTrinh('ChatGPT → bài kiến thức → Đặt bàn', { vao: `/kien-thuc/thit-bo-mat-la-gi?${U}`, referer: 'https://chatgpt.com/',
      buoc: ['a[href="/dat-ban"]'], mong: CHATGPT });
    await hanhTrinh('ChatGPT → trang chủ → thanh hỏi bàn nhanh (utm mang theo trên địa chỉ, vẫn giữ trang dẫn tới chatgpt.com)',
      { vao: `/?${U}`, referer: 'https://chatgpt.com/', buoc: ['main .kmd form.kmd-hoi button[type="submit"]'], mong: CHATGPT });
    await hanhTrinh('ChatGPT → /dat-ban có utm → đổi sang English', { vao: `/dat-ban?${U}`, referer: 'https://chatgpt.com/',
      buoc: ['a.doi-ngon-ngu[lang="en"]'], mong: CHATGPT });
    await hanhTrinh('ChatGPT → trang chủ → English → Book', { vao: `/?${U}`, referer: 'https://chatgpt.com/',
      buoc: ['a.doi-ngon-ngu[lang="en"]', 'a[href="/en/book"]'], mong: CHATGPT });
    await hanhTrinh('Google (không utm, chỉ trang dẫn tới https://www.google.com/search?q=…) → trang chủ → Đặt bàn',
      { vao: '/', referer: 'https://www.google.com/search?q=beeftown', buoc: ['a[href="/dat-ban"]'], mong: theoTrang('google.com') });
    await hanhTrinh('Tripadvisor (không utm) → /en/menu → Book', { vao: '/en/menu', referer: 'https://www.tripadvisor.com/Restaurant_Review-x',
      buoc: ['a[href="/en/book"]'], mong: theoTrang('tripadvisor.com') });
    await hanhTrinh('Vào thẳng /dat-ban (không utm, không trang dẫn tới) → mọi cột nguồn trống, không đoán', { vao: '/dat-ban', mong: TRONG });
    await hanhTrinh('ChatGPT trước, cùng thẻ sau đó vào từ link Facebook có utm → gần nhất Facebook, đầu tiên vẫn ChatGPT',
      { vao: `/?${U}`, referer: 'https://chatgpt.com/', mong: { ...CHATGPT, p_utm_source: 'facebook', p_utm_medium: 'social', p_trang_gioi_thieu: 'l.facebook.com' },
        them: async (p) => {
          await p.goto(`${goc}/thuc-don?utm_source=facebook&utm_medium=social`, { waitUntil: 'load', referer: 'https://l.facebook.com/' });
          await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.locator('a[href="/dat-ban"]').filter({ visible: true }).first().click()]);
        } });
    await hanhTrinh('Google Maps có utm, cùng thẻ vào lại /dat-ban không utm (gõ tay, bookmark) → vẫn google / maps / gbp',
      { vao: '/?utm_source=google&utm_medium=maps&utm_campaign=gbp', mong: { p_utm_source: 'google', p_utm_medium: 'maps', p_utm_campaign: 'gbp',
        p_nguon_cach: 'utm', p_trang_gioi_thieu: null, p_nguon_dau_source: 'google', p_nguon_dau_medium: 'maps', p_nguon_dau_campaign: 'gbp', p_nguon_dau_cach: 'utm' },
        them: async (p) => { await p.goto(`${goc}/dat-ban`, { waitUntil: 'load' }); } });

    // Thẻ mới là sổ mới: sessionStorage không sang thẻ khác, không cookie nào được đặt.
    const c = await trinhDuyet.newContext({ viewport: { width: 1366, height: 900 } });
    try {
      const p = await c.newPage();
      await p.goto(`${goc}/?${U}`, { waitUntil: 'load', referer: 'https://chatgpt.com/' });
      const so = await p.evaluate(() => sessionStorage.getItem('bt-nguon'));
      const p2 = await c.newPage();
      await p2.goto(`${goc}/dat-ban`, { waitUntil: 'load' });
      const so2 = await p2.evaluate(() => sessionStorage.getItem('bt-nguon'));
      const banh = (await c.cookies()).map(k => k.name);
      ok('sổ "bt-nguon" của thẻ ChatGPT có chatgpt.com; thẻ thứ hai mở thẳng /dat-ban không có sổ; nguồn không nằm trong cookie nào',
         /"source":"chatgpt.com"/.test(so ?? '') && /"ref":"chatgpt.com"/.test(so ?? '') && so2 === null && !banh.some(n => /nguon|^bt-/i.test(n)),
         `${so} · ${so2} · ${JSON.stringify(banh)}`);
    } finally {
      await c.close();
    }
  });

  // =========================================================================
  // Trang chủ hướng A (Khánh chọn 07/12/2026), phần 1: màn đầu đủ đường tới ba việc khách hay làm. Ô «Mua thịt về»
  // theo đúng công tắc và trạng thái trang Mua thịt về (lib/trang-chu.ts); dòng phụ «5 gói bò, mỗi gói 150 g» chỉ khi
  // dữ liệu có đúng năm gói bò 150 g (kịch bản mua-thit-nam-goi). Ảnh đầu là ảnh thật duy nhất tải ngay; năm ảnh minh
  // họa cũ không còn trên trang chủ; thẻ đọc nhãn khay và câu hỏi gấp sẵn, mở được bằng bàn phím. Phần 2 (08/12/2026):
  // khối Cả bữa có sáu ô món — tên, giá đúng thực đơn đã công bố của database giả (MON_MAU), mỗi ô một link tới nhóm
  // của món ở trang Thực đơn, dòng «Ảnh món là ảnh minh họa.»; thực đơn rỗng (kịch bản rong) → không ô, không dòng.
  await nhom('20 · TRANG CHỦ HƯỚNG A: Ô LỐI TẮT THEO DỮ LIỆU MUA THỊT VỀ, DẢI ĐẶT BÀN MỘT NÚT, MỘT ẢNH TẢI NGAY, THẺ GẤP, MÀN ĐẦU 390 PX', async () => {
    // Ô Mua thịt về mong đợi theo kịch bản (chép tay từ gia-supabase.mjs: công tắc hien_mua_thit_ve và menu của kịch bản).
    const O_MUA = { rong: null, 'day-du': null, 'dat-ban-dong': null, 'mua-thit-mo': 'chung', 'mua-thit-nam-goi': 'nam_goi_150',
      'mua-thit-het-quay': null, 'mua-thit-loi': null };
    const ANH_DA_BO = ['hero-vi-gas', 'quay-chon-bo', 'bo-van-mo-can', 'bua-an-cung-ban', 'mon-an-chia-se'];
    // Sáu ô món mong đợi khi thực đơn đã công bố: chép tay sáu ứng viên đầu của lib/mon-trang-chu.ts (đều có trong
    // MON_MAU, có giá, có ảnh, không món sống) — tên, giá, nhóm đọc từ MON_MAU của database giả, không từ trang.
    const O_MON = ['F04', 'F09', 'F10', 'F12', 'F05', 'F24'].map(ma => MON_MAU.find(m => m.ma === ma));
    const GHI_ANH = { vi: 'Ảnh món là ảnh minh họa.', en: 'Dish photos are for illustration.', ko: '요리 사진은 연출 이미지예요.' };
    // Khối Mua thịt về (U6c, 08/12/2026): chữ chép tay (vi: lời văn đã duyệt, bản A; en, ko: chữ của trang Mua thịt về
    // và hai chuỗi mới). Ô gói mong đợi: ba gói có ảnh thật trong dữ liệu giả (MENU_THU / MENU_NAM_GOI), thứ tự trang.
    const MTT = {
      hieu: { vi: 'Mua thịt về', en: 'Take home', ko: '포장 구매' },
      tieuDe: { vi: 'Thịt bò Beeftown, giao tận nơi', en: 'Beeftown beef, delivered to you', ko: 'Beeftown 소고기, 집까지 배달해 드려요' },
      xemGoi: { vi: 'Xem các gói', en: 'See the packs', ko: '팩 보기' },
    };
    const O_GOI = ['ribeye-cap', 'top-blade', 'outside-skirt'];
    await page.setViewportSize({ width: 390, height: 844 });
    try {
      for (const [kichBan, oMong] of Object.entries(O_MUA)) {
        mayGia.datKichBan(kichBan);
        for (const nn of NGON_NGU) {
          const t = chu(nn);
          const duong = duongDanTuongUng('/', nn);
          const nhan = `${kichBan} ${duong}`;
          const loiJs = [];
          const ngheLoi = e => loiJs.push(e.message);
          page.on('pageerror', ngheLoi);
          const r = await page.goto(goc + duong, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const kq = await page.evaluate(() => {
            const kmd = document.querySelector('main .kmd');
            const chu = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
            const form = kmd?.querySelector('form.kmd-hoi');
            return {
              o: [...(kmd?.querySelectorAll('.kmd-loi-tat > li > a.kmd-o') ?? [])].map(a => ({
                href: a.getAttribute('href'), ten: chu(a.querySelector('.kmd-o-ten')), phu: chu(a.querySelector('.kmd-o-phu')),
              })),
              form: form ? {
                dau: chu(form.querySelector(':scope > .kmd-hoi-dau')), action: form.getAttribute('action'), method: form.getAttribute('method'),
                ten: [...form.querySelectorAll('[name]')].map(e => e.getAttribute('name')),
                nut: [...form.querySelectorAll('button, a')].map(e => `${e.tagName.toLowerCase()}.${e.className}`),
              } : null,
              // Ảnh nội dung (/anh/) tải ngay; currentSrc: file trình duyệt thật sự chọn (dải 5:2 dưới 900px). Logo SVG của
              // đầu trang không tính.
              taiNgay: [...document.querySelectorAll('img[src*="/anh/"]')].filter(a => a.getAttribute('loading') !== 'lazy').map(a => a.currentSrc || a.getAttribute('src')),
              moiAnh: [...document.querySelectorAll('img, source')].map(e => `${e.getAttribute('src') ?? ''} ${e.getAttribute('srcset') ?? ''}`).join(' '),
              soH1: document.querySelectorAll('h1').length,
              moTa: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
              jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].every(s => { try { JSON.parse(s.textContent); return true; } catch { return false; } }),
              coQcbDcn: !!document.querySelector('.qcb, .dcn'),
              rongTrang: document.documentElement.scrollWidth, khung: innerWidth,
              bacn: (() => {
                const b = document.querySelector('main section.bacn');
                return b && {
                  o: [...b.querySelectorAll('.bacn-mon > li')].map(li => ({
                    soLink: li.querySelectorAll('a').length, href: li.querySelector('a')?.getAttribute('href') ?? '',
                    ten: chu(li.querySelector('.bacn-o-ten')), gia: chu(li.querySelector('[data-tien]')),
                    tenDoc: chu(li.querySelector('a')), alt: li.querySelector('img')?.getAttribute('alt'),
                    lazy: li.querySelector('img')?.getAttribute('loading') === 'lazy',
                  })),
                  ghi: [...b.querySelectorAll('[data-bacn-ghi-anh]')].map(chu),
                  nhanAnh: b.querySelectorAll('figcaption').length,
                  du: !!b.querySelector('.hieu') && !!b.querySelector('h2') && !!b.querySelector('.dan') && !!b.querySelector('a.nut'),
                  danhSachNhom: !!b.querySelector('.bacn-nhom, .bacn-luat'),
                };
              })(),
              // Khối Mua thịt về (U6c): có hay không, chỗ đứng, chữ, các ô gói.
              soMtt: document.querySelectorAll('main section.mtt').length,
              mtt: (() => {
                const b = document.querySelector('main section.mtt');
                return b && {
                  truoc: b.previousElementSibling?.id ?? '', sau: b.nextElementSibling?.id ?? '',
                  hieu: chu(b.querySelector('.hieu')), h2: chu(b.querySelector('h2')),
                  cauGoi: [...b.querySelectorAll('[data-mtt-cau-goi]')].map(chu), dongGia: [...b.querySelectorAll('[data-mtt-dong-gia]')].map(chu),
                  o: [...b.querySelectorAll('.mtt-goi > li')].map(li => ({
                    soLink: li.querySelectorAll('a').length, href: li.querySelector('a')?.getAttribute('href') ?? '',
                    ten: chu(li.querySelector('.mtt-o-ten')), co: chu(li.querySelector('.mtt-o-co')), gia: chu(li.querySelector('.mtt-o-gia')),
                    tien: chu(li.querySelector('.mtt-o-gia [data-tien]')), alt: li.querySelector('img')?.getAttribute('alt'),
                    lazy: li.querySelector('img')?.getAttribute('loading') === 'lazy', anh: li.querySelector('img')?.getAttribute('src') ?? '',
                  })),
                  xem: [...b.querySelectorAll('a:not(.mtt-o)')].map(a => [a.getAttribute('href'), chu(a), a.className]),
                  nhanAnh: b.querySelectorAll('figcaption').length,
                };
              })(),
              chuMain: (document.querySelector('main')?.textContent ?? '').replace(/\s+/g, ' '),
            };
          });
          // Thẻ của cùng gói trên trang Mua thịt về cùng thứ tiếng, cùng kịch bản (đọc HTML trang đó, không chép tay). Thẻ có nút
          // cỡ và giá của cỡ đang chọn; "2 cỡ gói" và "Từ …" của trang chủ so với các hàng gói trong hộp chi tiết của thẻ.
          const theMua = kq.mtt ? await page.evaluate(async ({ url, cacMa, tu, coGoi }) => {
            const html = await (await fetch(url)).text();
            const d = new DOMParser().parseFromString(html, 'text/html');
            const chu = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
            return { dongGia: !!d.querySelector('[data-mtv-dong-gia]'), the: cacMa.map(ma => {
              const t = d.getElementById(`goi-${ma}`);
              if (!t) return null;
              const hang = [...t.querySelectorAll('.mtv-goi')];
              const gia = hang.filter(h => h.querySelector('select')).map(h => chu(h.querySelector('[data-tien]')))
                .reduce((a, b) => (Number(b.replace(/\D/g, '')) < Number(a.replace(/\D/g, '')) ? b : a));
              return { ten: chu(t.querySelector('h3')), co: hang.length === 1 ? chu(hang[0].querySelector('.mtv-nhan-goi')) : coGoi.replace('#', String(hang.length)),
                       gia: hang.length === 1 ? gia : `${tu} ${gia}` };
            }) };
          }, { url: goc + duongDanTuongUng('/mua-thit-ve', nn), cacMa: kq.mtt.o.map(o => o.href.split('#goi-')[1] ?? ''),
               tu: { vi: 'Từ', en: 'From', ko: '최저' }[nn], coGoi: { vi: '# cỡ gói', en: '# pack sizes', ko: '팩 크기 #가지' }[nn] }) : null;
          const oMongDoi = [{ href: duongDanTuongUng('/thuc-don', nn), ten: t.xemMenu, phu: t.phuThucDon },
            ...(oMong ? [{ href: duongDanTuongUng('/mua-thit-ve', nn), ten: t.muaThitVe, phu: oMong === 'nam_goi_150' ? t.phuMuaThitNamGoi : t.phuMuaThitChung }] : [])];
          const tot = [
            ok(`${nhan}: HTTP 200, một h1, JSON-LD đọc được, không cuộn ngang, không lỗi JavaScript`,
               r?.status() === 200 && kq.soH1 === 1 && kq.jsonLd && kq.rongTrang <= kq.khung + 1 && loiJs.length === 0,
               `HTTP ${r?.status()}, h1 ${kq.soH1}, rộng ${kq.rongTrang}/${kq.khung}, lỗi: ${loiJs.join(' | ')}`),
            ok(`${nhan}: ô lối tắt ${oMong ? `Thực đơn + Mua thịt về (dòng phụ ${oMong})` : 'chỉ Thực đơn (trang Mua thịt về không nhận đơn)'}`,
               JSON.stringify(kq.o) === JSON.stringify(oMongDoi), JSON.stringify(kq.o)),
            ok(`${nhan}: ${kq.form ? 'dải đặt bàn nhanh mở bằng «' + t.phuDatBan + '», GET tới trang Đặt bàn #hb-gio với ngay và so_khach, đúng một nút gửi' : 'form hỏi bàn đóng: không dải đặt bàn nhanh'}`,
               !kq.form || (kq.form.dau === t.phuDatBan && kq.form.method === 'get' && kq.form.action === `${duongDanTuongUng('/dat-ban', nn)}#hb-gio`
                 && JSON.stringify(kq.form.ten) === '["ngay","so_khach"]' && JSON.stringify(kq.form.nut) === '["button.nut nut-chinh"]'),
               JSON.stringify(kq.form)),
            ok(`${nhan}: đúng một ảnh tải ngay, là ảnh đầu trang dau-trang-ban-nuong (dải 5:2 ở 390px)`,
               kq.taiNgay.length === 1 && /\/anh\/dau-trang-ban-nuong-5x2-/.test(kq.taiNgay[0]), kq.taiNgay.join(' | ')),
            ok(`${nhan}: không ảnh nào của ${ANH_DA_BO.join(', ')}; không khối Quầy chọn bò, Đi cùng nhóm`,
               !ANH_DA_BO.some(id => kq.moiAnh.includes(`/anh/${id}-`)) && !kq.coQcbDcn),
            (() => {
              const b = kq.bacn;
              const coMenu = kichBan !== 'rong';
              const mong = coMenu ? O_MON.map(m => ({ ten: m.ten[nn], gia: dinhDangGia(m.gia).replace(/\s+/g, ' '), href: `${duongDanTuongUng('/thuc-don', nn)}#nhom-${m.nhom}` })) : [];
              const thay = (b?.o ?? []).map(o => ({ ten: o.ten, gia: o.gia, href: o.href }));
              return ok(`${nhan}: khối Cả bữa ${coMenu ? 'sáu ô món đúng tên, giá, link nhóm của thực đơn; không dòng ảnh minh họa (từ 12/12/2026 cả sáu là ảnh quán chụp)' : 'không ô món, không dòng ảnh minh họa (thực đơn rỗng)'}; đủ nhãn, tiêu đề, câu dẫn, nút; không danh sách nhóm món`,
                !!b && b.du && !b.danhSachNhom && b.nhanAnh === 0 && JSON.stringify(thay) === JSON.stringify(mong)
                  && b.o.every(o => o.soLink === 1 && o.alt === '' && o.lazy && o.tenDoc === `${o.ten} ${o.gia}`)
                  && b.ghi.length === 0 && !b.ghi.includes(GHI_ANH[nn]),
                JSON.stringify(b));
            })(),
            ok(`${nhan}: thẻ mô tả có chữ`, kq.moTa.trim().length > 50, kq.moTa),
            ok(`${nhan}: ${oMong ? 'đúng một khối «Mua thịt về», giữa ba bước (#trai-nghiem) và tầng 3 (#tang-3)' : 'không khối «Mua thịt về» (trang Mua thịt về không nhận đơn)'}`,
               oMong ? kq.soMtt === 1 && kq.mtt.truoc === 'trai-nghiem' && kq.mtt.sau === 'tang-3' : kq.soMtt === 0, JSON.stringify({ so: kq.soMtt, truoc: kq.mtt?.truoc, sau: kq.mtt?.sau })),
            ...(oMong ? [
              ok(`${nhan}: khối Mua thịt về: nhãn, tiêu đề, link chữ «${MTT.xemGoi[nn]}» tới trang Mua thịt về; không câu gọi hẹn, không dòng giá khi chưa có VNPay (như trang Mua thịt về: ${theMua?.dongGia ? 'có' : 'không'} dòng giá)`,
                 kq.mtt.hieu === MTT.hieu[nn] && kq.mtt.h2 === MTT.tieuDe[nn]
                   && JSON.stringify(kq.mtt.xem) === JSON.stringify([[duongDanTuongUng('/mua-thit-ve', nn), MTT.xemGoi[nn], 'lien-ket']])
                   && kq.mtt.cauGoi.length === 0 && kq.mtt.dongGia.length === 0 && theMua?.dongGia === false && kq.mtt.nhanAnh === 0,
                 JSON.stringify(kq.mtt)),
              ok(`${nhan}: ba ô gói có ảnh thật (${O_GOI.join(', ')}), mỗi ô một link tới #goi-<mã> có trên trang Mua thịt về; tên, cỡ gói, giá y như thẻ trang đó; alt rỗng, tải sau`,
                 JSON.stringify(kq.mtt.o.map(o => o.href)) === JSON.stringify(O_GOI.map(ma => `${duongDanTuongUng('/mua-thit-ve', nn)}#goi-${ma}`))
                   && kq.mtt.o.every((o, i) => o.soLink === 1 && o.alt === '' && o.lazy && /\/anh\/phan-bo-/.test(o.anh) && o.tien.length > 0
                     && theMua.the[i] && o.ten === theMua.the[i].ten && o.co === theMua.the[i].co && o.gia === theMua.the[i].gia),
                 JSON.stringify({ o: kq.mtt.o, the: theMua?.the })),
            ] : []),
            ok(`${nhan}: không chữ đông lạnh nào trên trang chủ`, !/đông lạnh|cấp đông|rã đông|ngăn đá|frozen|냉동/i.test(kq.chuMain),
               (/.{0,40}(đông lạnh|cấp đông|rã đông|ngăn đá|frozen|냉동).{0,40}/i.exec(kq.chuMain) ?? [''])[0]),
          ];
          page.off('pageerror', ngheLoi);
          if (tot.includes(false)) await chupLoi(`huong-a-${kichBan}-${tenTep(duong)}`);
        }
      }

      // Bấm ô Mua thịt về như khách: tới đúng trang Mua thịt về.
      mayGia.datKichBan('mua-thit-nam-goi');
      await page.goto(goc + '/', { waitUntil: 'load' });
      await Promise.all([page.waitForURL(u => new URL(u).pathname === '/mua-thit-ve'), page.click('main .kmd a.kmd-o[href="/mua-thit-ve"]')]);
      ok('Bấm ô «Mua thịt về» ở màn đầu → trang /mua-thit-ve', new URL(page.url()).pathname === '/mua-thit-ve', page.url());
      // Bấm ô gói đầu của khối Mua thịt về như khách: tới đúng thẻ gói trên trang Mua thịt về (neo #goi-ribeye-cap).
      await page.goto(goc + '/', { waitUntil: 'load' });
      await Promise.all([page.waitForURL(u => new URL(u).pathname === '/mua-thit-ve'), page.click('main section.mtt a.mtt-o[data-mtt-o="ribeye-cap"]')]);
      const neo = await page.evaluate(() => ({ hash: location.hash, the: !!document.getElementById(location.hash.slice(1))?.matches('article.mtv-the') }));
      ok('Bấm ô gói Ribeye with Cap ở khối Mua thịt về → /mua-thit-ve#goi-ribeye-cap, đúng thẻ gói đó', neo.hash === '#goi-ribeye-cap' && neo.the, JSON.stringify(neo));

      // Thẻ gấp: đóng sẵn, mở và đóng lại bằng bàn phím (Tab tới dòng tiêu đề, Enter), như mọi <details>.
      mayGia.datKichBan('day-du');
      for (const nn of NGON_NGU) {
        const duong = duongDanTuongUng('/', nn);
        await page.goto(goc + duong, { waitUntil: 'load' });
        const dong = await page.evaluate(() => ({
          nk: document.querySelector('main .tc-nhan-khay .nk-gap details')?.open ?? null,
          ch: [...document.querySelectorAll('main .ch details')].map(d => d.open),
        }));
        ok(`${duong}: thẻ «Cách đọc nhãn khay» và ${dong.ch.length} câu hỏi đều đóng sẵn`,
           dong.nk === false && dong.ch.length >= 7 && dong.ch.every(o => o === false), JSON.stringify(dong));
        for (const [ten, chon] of [['Cách đọc nhãn khay', 'main .tc-nhan-khay .nk-gap details > summary'], ['câu hỏi đầu', 'main .ch details > summary']]) {
          const tom = page.locator(chon).first();
          await tom.focus();
          const coTieuDiem = await tom.evaluate(e => document.activeElement === e);
          await page.keyboard.press('Enter');
          const mo = await tom.evaluate(e => e.parentElement.open);
          await page.keyboard.press('Enter');
          const dongLai = await tom.evaluate(e => !e.parentElement.open);
          ok(`${duong}: ${ten} — nhận tiêu điểm bàn phím, Enter mở, Enter đóng`, coTieuDiem && mo && dongLai, `tiêu điểm ${coTieuDiem}, mở ${mo}, đóng ${dongLai}`);
        }
      }

      // Màn đầu ở 390 × 844 (form mở, day-du): hai ô lối tắt nằm trên thanh điều hướng đáy ở cả ba thứ tiếng; bản tiếng
      // Việt cả nút gửi của dải đặt bàn cũng nằm trên thanh. (Bản en, ko chữ dài hơn: nút gửi có thể nằm dưới — báo số đo.)
      for (const nn of NGON_NGU) {
        mayGia.datKichBan(nn === 'vi' ? 'mua-thit-nam-goi' : 'mua-thit-mo');
        const duong = duongDanTuongUng('/', nn);
        await page.goto(goc + duong, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const d = await page.evaluate(() => {
          const day = n => Math.round(document.querySelector(n)?.getBoundingClientRect().bottom ?? NaN);
          return { thanh: Math.round(document.querySelector('nav.dieu-huong-day')?.getBoundingClientRect().top ?? NaN),
            oTat: day('main .kmd .kmd-loi-tat'), nutGui: day('main .kmd form.kmd-hoi button[type="submit"]') };
        });
        ok(`${duong} · 390 × 844: hai ô lối tắt nằm trọn trên thanh điều hướng đáy${nn === 'vi' ? ', cả nút gửi của dải đặt bàn' : ''} (đáy ô ${d.oTat}px, nút gửi ${d.nutGui}px, thanh ${d.thanh}px)`,
           d.oTat <= d.thanh && (nn !== 'vi' || d.nutGui <= d.thanh), JSON.stringify(d));
      }

      // Lúc CHƯA CUỘN thanh điều hướng đáy không đè lên thứ bấm được nào của trang (PageSpeed 14/12/2026, target-size:
      // link «Theo dõi Beeftown» nằm dưới thanh ở 412 × 823; ở 360 × 740 thanh đè hai ô chọn của dải đặt bàn) — màn đầu
      // nằm trên thanh (KhoiMoDau.astro). Đủ dữ liệu như trang thật: form mở, có link Theo dõi. Bản không database:
      // trinh-duyet.mjs nhóm 5e (chín cỡ màn hình).
      mayGia.datKichBan('mua-thit-nam-goi');
      for (const [rong, cao] of [[412, 823], [360, 740], [390, 844]]) {
        await page.setViewportSize({ width: rong, height: cao });
        for (const nn of NGON_NGU) {
          const duong = duongDanTuongUng('/', nn);
          await page.goto(goc + duong, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const d = await page.evaluate(() => {
            const nav = document.querySelector('nav.dieu-huong-day');
            const che = [];
            for (const el of document.querySelectorAll('main :is(a[href], button, select, input:not([type="hidden"]), textarea, summary)')) {
              const k = el.getBoundingClientRect();
              const tren = Math.max(k.top, 0), duoi = Math.min(k.bottom, innerHeight);
              if (k.width === 0 || duoi <= tren || !el.checkVisibility()) continue;
              const bi = [0.1, 0.5, 0.9].flatMap(ty => [0.1, 0.5, 0.9].map(tx => document.elementFromPoint(k.left + k.width * tx, tren + (duoi - tren) * ty)))
                .filter(tc => tc && nav.contains(tc)).length;
              if (bi) che.push(`<${el.tagName.toLowerCase()}> «${el.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)}» ${Math.round(k.top)}–${Math.round(k.bottom)}px (${bi}/9 điểm)`);
            }
            const theoDoi = document.querySelector('.kmd-theo-doi a')?.getBoundingClientRect();
            return { che, theoDoi: theoDoi ? Math.round(theoDoi.top) : null, form: !!document.querySelector('.kmd form.kmd-hoi') };
          });
          ok(`${duong} · ${rong} × ${cao}, chưa cuộn: thanh điều hướng đáy không đè lên thứ bấm được nào (dải đặt bàn mở, link Theo dõi ở ${d.theoDoi}px)`,
             d.form && d.theoDoi !== null && d.che.length === 0, d.che.join(' | ') || JSON.stringify(d));
        }
      }
    } finally {
      await page.setViewportSize({ width: 390, height: 844 });
      mayGia.datKichBan('day-du');
    }
  });

  // =========================================================================
  // Bố cục trang Đặt bàn (U9b, 07/12/2026): form đứng đầu, ba nút chọn ngày nhanh, chip số người, phần không bắt buộc gập
  // trong một <details>. Chữ mới: bản A của vong_4 (4_LoiVan) cho tiếng Việt; tiếng Anh, tiếng Hàn viết trơn, không gạch ngang.
  const CHU_DB = {
    homNay: { vi: 'Hôm nay', en: 'Today', ko: '오늘' },
    ngayMai: { vi: 'Ngày mai', en: 'Tomorrow', ko: '내일' },
    ngayKhac: { vi: 'Ngày khác', en: 'Another day', ko: '다른 날짜' },
    them: { vi: 'Thông tin thêm (không bắt buộc)', en: 'More details (optional)', ko: '추가 정보 (선택)' },
    dangLay: { vi: 'Đang lấy khung giờ của ngày bạn chọn.', en: 'Getting the times for the day you chose.', ko: '선택하신 날짜의 시간대를 불러오고 있어요.' },
    loiDoiNgay: {
      vi: 'Bạn vừa đổi ngày. Vui lòng chọn khung giờ của ngày mới.',
      en: 'You just changed the date. Please choose a time for the new date.',
      ko: '날짜를 바꾸셨어요. 새 날짜의 시간대를 선택해 주세요.',
    },
  };
  /** Ba nút ngày, ô lịch, câu nhắc ngày (chạy TRONG trang). */
  const docChonNgay = () => {
    const hien = el => !!el && el.checkVisibility() && el.getBoundingClientRect().height > 0;
    const chon = [...document.querySelectorAll('[data-ngay-nhanh]')];
    const danh = chon.filter(a => a.getAttribute('aria-current') === 'date');
    const dau = a => getComputedStyle(a, '::after').content;
    return {
      chu: chon.map(a => a.textContent.trim()),
      danhDau: danh.map(a => a.textContent.trim()),
      // Nút đang chọn có dấu ✓ (::after), hai nút kia không: phân biệt được không cần nhìn màu.
      khongChiMau: danh.length === 1 && !['none', 'normal'].includes(dau(danh[0])) && chon.filter(a => !danh.includes(a)).every(a => ['none', 'normal'].includes(dau(a))),
      lich: hien(document.querySelector('#hb-ngay')),
      nutXem: hien(document.querySelector('form[data-doi-ngay] button[type="submit"]')),
      oNgay: document.querySelector('#hb-ngay')?.value ?? null,
      nhac: hien(document.querySelector('[data-ngay-truoc]')),
    };
  };
  /** Vị trí trên trang (tính từ đầu trang) và trong khung nhìn của các phần màn đầu (chạy TRONG trang). */
  const doManDau = () => {
    const k = sel => document.querySelector(sel)?.getBoundingClientRect() ?? null;
    const chip = [...document.querySelectorAll('form[data-hoi-ban] [data-cac-khung] .hb-chip-o')].map(e => e.getBoundingClientRect());
    const hang1 = chip.length ? chip.filter(r => Math.abs(r.top - chip[0].top) < 2) : [];
    const day = k('nav.dieu-huong-day');
    const nut = k('form[data-hoi-ban] button[type="submit"]');
    return {
      dayNav: day && getComputedStyle(document.querySelector('nav.dieu-huong-day')).display !== 'none' ? day.top : innerHeight,
      h1: k('main h1')?.bottom ?? null, dan: k('main p.dan')?.bottom ?? null, tieuDe: k('.hb-form .hb-tieu-de-the')?.bottom ?? null,
      chonNgay: Math.max(...[...document.querySelectorAll('[data-ngay-nhanh]')].map(a => a.getBoundingClientRect().bottom), -1),
      hang1: hang1.length ? Math.max(...hang1.map(r => r.bottom)) : null, soCot: hang1.length,
      nutGui: nut ? Math.round(nut.bottom + scrollY) : null,
      caoTrang: document.documentElement.scrollHeight,
    };
  };

  await nhom('21 · BỐ CỤC ĐẶT BÀN: FORM LÊN ĐẦU, BA NÚT NGÀY, CHIP SỐ NGƯỜI, PHẦN KHÔNG BẮT BUỘC GẬP LẠI, CÂU TRẠNG THÁI, MÀN ĐẦU', async () => {
    const homNay = homNayVn();
    const ngayMai = congNgay(homNay, 1), ngayKia = congNgay(homNay, 2), ngayBa = congNgay(homNay, 3);
    const LICH = { [ngayMai]: ['18:00:00', '19:00:00'], [ngayKia]: [], [ngayBa]: ['17:30:00', '20:00:00'] };
    const moi = async (tuyChon = {}) => {
      const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, ...tuyChon });
      const p = await c.newPage();
      p.setDefaultTimeout(8000);
      const loiJs = [];
      p.on('pageerror', e => loiJs.push(e.message));
      return { c, p, hb: hoiBanTrong(p), loiJs };
    };
    const nhapGia = (p, o) => p.evaluate(([k, o]) => sessionStorage.setItem(k, JSON.stringify({
      luc: Date.now(), ngay: '', gio: '', so_khach: '2', ho_ten: '', sdt: '', dip: '', ghi_chu: '',
      utm_source: '', utm_medium: '', utm_campaign: '', ...o })), [KHOA_LUU, o]);
    // Mỗi phần chạy riêng: một phần hỏng (thiếu phần tử ở mã cũ) không chặn các phần sau.
    const phan = async (ten, fn) => { try { await fn(); } catch (e) { ok(`${ten}: chạy được đến cuối`, false, e.message.split('\n')[0]); } };

    // (a) Thứ tự: thẻ form (hay thẻ kết quả, thẻ "chưa mở") đứng trước ba bước và khối tầng 3 — trong mã và trên màn hình.
    await phan('(a) thứ tự', async () => {
      const { c, p } = await moi();
      try {
        const thuTu = () => p.evaluate(() => {
          const chinh = document.querySelector('.hb-form, .hb-da-nhan, .hb-chua-mo');
          const ben = document.querySelector('.hb-ben');
          if (!chinh || !ben) return null;
          const a = chinh.getBoundingClientRect(), b = ben.getBoundingClientRect();
          return {
            truocTrongMa: !!(chinh.compareDocumentPosition(ben) & Node.DOCUMENT_POSITION_FOLLOWING),
            lt3SauBuoc: !!ben.querySelector('.hb-buoc') && !!ben.querySelector('.lt3, .lt3-gon')
              && !!(ben.querySelector('.hb-buoc').compareDocumentPosition(ben.querySelector('.lt3, .lt3-gon')) & Node.DOCUMENT_POSITION_FOLLOWING),
            aTren: a.top, bTren: b.top, aTrai: a.left, bTrai: b.left,
            order: [...document.querySelectorAll('main *')].filter(e => getComputedStyle(e).order !== '0').length,
          };
        });
        for (const [kb, ten] of [['day-du', 'form'], ['dat-ban-dong', 'thẻ "chưa mở"']]) {
          mayGia.datKichBan(kb);
          for (const rong of [390, 1440]) {
            await p.setViewportSize({ width: rong, height: rong === 390 ? 844 : 900 });
            await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
            const t = await thuTu();
            ok(`/dat-ban ${rong}px: ${ten} đứng trước "Đặt bàn diễn ra thế nào" và khối tầng 3, trong mã và trên màn hình${rong === 1440 ? ' (form cột trái)' : ''}; không CSS order`,
               !!t && t.truocTrongMa && t.lt3SauBuoc && t.order === 0
                 && (rong === 390 ? t.aTren < t.bTren : t.aTrai < t.bTrai && Math.abs(t.aTren - t.bTren) < 2), JSON.stringify(t));
          }
        }
        mayGia.datKichBan('day-du');
      } finally {
        await c.close();
      }
    });

    // (b) Ba nút ngày: đúng chữ; mỗi nút đưa khung giờ của ngày đó; yêu cầu gửi đi mang ngày đó; chữ đã gõ ở lại; đúng một nút
    // được đánh dấu (aria-current="date" và dấu ✓); ô lịch chỉ hiện khi "Ngày khác".
    await phan('(b) ba nút ngày', async () => { for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      const chuNut = [CHU_DB.homNay[nn], CHU_DB.ngayMai[nn], CHU_DB.ngayKhac[nn]];
      mayGia.datKichBan('day-du', { lich: LICH });
      const { c, p, hb, loiJs } = await moi();
      try {
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const s0 = await p.evaluate(docChonNgay);
        const tot = [ok(`${hoiBan}: ba nút ngày "${chuNut.join('", "')}"; mở trang trơn → "${chuNut[0]}" được đánh dấu (không chỉ bằng màu), ô lịch ẩn`,
          JSON.stringify(s0.chu) === JSON.stringify(chuNut) && JSON.stringify(s0.danhDau) === JSON.stringify([chuNut[0]]) && s0.khongChiMau && !s0.lich,
          JSON.stringify(s0))];
        const bam = async i => { if (await p.locator('[data-ngay-nhanh]').nth(i).count()) await p.locator('[data-ngay-nhanh]').nth(i).click(); };
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);

        // Ngày mai.
        await bam(1);
        const daMai = await hb.choNgay(ngayMai);
        const sMai = await p.evaluate(docChonNgay), oMai = await hb.o();
        tot.push(ok(`${hoiBan}: bấm "${chuNut[1]}" → khung giờ của ${ngayMai} (18:00, 19:00), "${chuNut[1]}" được đánh dấu, ô lịch ẩn, họ tên và số điện thoại vẫn nguyên`,
          daMai && JSON.stringify(oMai.gio) === JSON.stringify(LICH[ngayMai]) && JSON.stringify(sMai.danhDau) === JSON.stringify([chuNut[1]])
            && sMai.khongChiMau && !sMai.lich && oMai.ho_ten === KHACH.ho_ten && oMai.sdt === KHACH.sdt, JSON.stringify({ sMai, oMai })));
        if (oMai.gio.includes('19:00:00')) { await hb.chonGio('19:00:00'); await hb.gui(); }
        const tsMai = goiDatBanCuoi();
        tot.push(ok(`${hoiBan}: "${chuNut[1]}" → yêu cầu gửi tới database mang ngày ${ngayMai}, giờ 19:00`,
          tsMai?.p_ngay === ngayMai && tsMai?.p_gio === '19:00:00', JSON.stringify(tsMai)));

        // Hôm nay (từ trang đang ở ngày mai).
        await p.goto(`${goc}${hoiBan}?ngay=${ngayMai}`, { waitUntil: 'load' });
        const sQ = await p.evaluate(docChonNgay);
        tot.push(ok(`${hoiBan}?ngay=${ngayMai} → "${chuNut[1]}" được đánh dấu, ô lịch ẩn`,
          JSON.stringify(sQ.danhDau) === JSON.stringify([chuNut[1]]) && !sQ.lich, JSON.stringify(sQ)));
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await bam(0);
        const daNay = await hb.choNgay(homNay);
        const sNay = await p.evaluate(docChonNgay), oNay = await hb.o();
        tot.push(ok(`${hoiBan}: bấm "${chuNut[0]}" → khung giờ của hôm nay (11:00 trở đi), "${chuNut[0]}" được đánh dấu, ô lịch ẩn, họ tên vẫn nguyên`,
          daNay && oNay.gio[0] === '11:00:00' && JSON.stringify(sNay.danhDau) === JSON.stringify([chuNut[0]]) && !sNay.lich && oNay.ho_ten === KHACH.ho_ten,
          JSON.stringify({ sNay, oNay })));
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        if (oNay.gio.includes('18:30:00')) { await hb.chonGio('18:30:00'); await hb.gui(); }
        const tsNay = goiDatBanCuoi();
        tot.push(ok(`${hoiBan}: "${chuNut[0]}" → yêu cầu mang ngày ${homNay}, giờ 18:30`, tsNay?.p_ngay === homNay && tsNay?.p_gio === '18:30:00', JSON.stringify(tsNay)));

        // Ngày khác: ô lịch hiện (con trỏ vào ô), chọn ngày thứ ba → khung giờ của ngày đó, "Ngày khác" được đánh dấu.
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        await bam(2);
        const sMo = await p.evaluate(docChonNgay);
        const tieuDiem = await p.evaluate(() => document.activeElement?.id ?? '');
        tot.push(ok(`${hoiBan}: bấm "${chuNut[2]}" → ô lịch và nút "Xem ngày này" hiện, con trỏ vào ô lịch; ngày chưa đổi nên "${chuNut[0]}" vẫn được đánh dấu`,
          sMo.lich && sMo.nutXem && tieuDiem === 'hb-ngay' && JSON.stringify(sMo.danhDau) === JSON.stringify([chuNut[0]]), JSON.stringify({ sMo, tieuDiem })));
        if (sMo.lich) await p.fill('#hb-ngay', ngayBa);
        const daBa = await hb.choNgay(ngayBa);
        const sBa = await p.evaluate(docChonNgay), oBa = await hb.o();
        tot.push(ok(`${hoiBan}: chọn ${ngayBa} trên ô lịch → khung giờ của ngày đó (17:30, 20:00), "${chuNut[2]}" được đánh dấu, ô lịch vẫn hiện và ghi ${ngayBa}`,
          daBa && JSON.stringify(oBa.gio) === JSON.stringify(LICH[ngayBa]) && JSON.stringify(sBa.danhDau) === JSON.stringify([chuNut[2]])
            && sBa.khongChiMau && sBa.lich && sBa.oNgay === ngayBa && oBa.ho_ten === KHACH.ho_ten, JSON.stringify({ sBa, oBa })));
        if (oBa.gio.includes('20:00:00')) { await hb.chonGio('20:00:00'); await hb.gui(); }
        const tsBa = goiDatBanCuoi();
        tot.push(ok(`${hoiBan}: "${chuNut[2]}" → yêu cầu mang ngày ${ngayBa}, giờ 20:00`, tsBa?.p_ngay === ngayBa && tsBa?.p_gio === '20:00:00', JSON.stringify(tsBa)));

        // Ngày trên địa chỉ không phải hôm nay hay ngày mai → "Ngày khác" được đánh dấu, ô lịch hiện, ghi đúng ngày đó.
        await p.goto(`${goc}${hoiBan}?ngay=${ngayBa}`, { waitUntil: 'load' });
        const sDc = await p.evaluate(docChonNgay);
        tot.push(ok(`${hoiBan}?ngay=${ngayBa} → "${chuNut[2]}" được đánh dấu, ô lịch hiện, ghi ${ngayBa}`,
          JSON.stringify(sDc.danhDau) === JSON.stringify([chuNut[2]]) && sDc.lich && sDc.oNgay === ngayBa, JSON.stringify(sDc)));

        // Bản nháp 15 phút (trang lỗi, đường dẫn trơn): ngày của bản nháp quay lại → nút đánh dấu theo ngày đó; câu nhắc "ở ô
        // trên, bấm Xem ngày này" chỉ hiện khi ô lịch và nút đó đang hiện.
        for (const [ngayNhap, i, coLich] of [[ngayBa, 2, true], [ngayMai, 1, false]]) {
          await p.goto(goc + hoiBan, { waitUntil: 'load' });
          await nhapGia(p, { ngay: ngayNhap, ho_ten: KHACH.ho_ten });
          await p.route(u => new URL(u).pathname === hoiBan && new URL(u).searchParams.get('ngay') === ngayNhap,
            async r => { await cho(2500); await r.continue().catch(() => {}); });
          await p.goto(goc + hoiBan, { waitUntil: 'load' });
          const sNhap = await p.evaluate(docChonNgay);
          await p.unrouteAll({ behavior: 'wait' });
          tot.push(ok(`${hoiBan}: bản nháp mang ngày ${ngayNhap} → "${chuNut[i]}" được đánh dấu, ô lịch ${coLich ? 'hiện' : 'ẩn'}; câu nhắc "ở ô trên" ${coLich ? 'hiện cùng ô lịch' : 'không hiện'}`,
            JSON.stringify(sNhap.danhDau) === JSON.stringify([chuNut[i]]) && sNhap.lich === coLich && sNhap.nhac === (coLich && sNhap.nutXem)
              && (!sNhap.nhac || sNhap.lich), JSON.stringify(sNhap)));
          await hb.choNgay(ngayNhap);
          await p.evaluate(k => sessionStorage.removeItem(k), KHOA_LUU);
        }
        tot.push(ok(`${hoiBan}: không lỗi JavaScript`, !loiJs.length, loiJs.slice(0, 3).join(' | ')));
        if (tot.includes(false)) await p.screenshot({ path: join(ANH_LOI, `bo-cuc-ngay-${nn}.png`), fullPage: true }).catch(() => {});
      } finally {
        await c.close();
      }
    } });

    // (c) Tắt JavaScript: "Hôm nay", "Ngày mai" là link mang ngày, số người và nguồn của địa chỉ, tới #hb-gio; ô lịch luôn tới được.
    await phan('(c) tắt JavaScript', async () => {
      mayGia.datKichBan('day-du', { lich: LICH });
      const { c, p, hb } = await moi({ javaScriptEnabled: false });
      try {
        const QS = 'so_khach=4&utm_source=google&utm_medium=maps&utm_campaign=gbp';
        await p.goto(`${goc}/dat-ban?${QS}`, { waitUntil: 'load' });
        const s = await p.evaluate(docChonNgay);
        const link = await p.evaluate(() => [...document.querySelectorAll('[data-ngay-nhanh]')].map(a => a.getAttribute('href')));
        const dung = (h, n) => {
          if (!h) return false;
          const u = new URL(h, 'http://x');
          return u.pathname === '/dat-ban' && u.searchParams.get('ngay') === n && u.searchParams.get('so_khach') === '4' && u.hash === '#hb-gio'
            && u.searchParams.get('utm_source') === 'google' && u.searchParams.get('utm_medium') === 'maps' && u.searchParams.get('utm_campaign') === 'gbp';
        };
        ok('/dat-ban tắt JavaScript: "Hôm nay", "Ngày mai" dẫn tới ngày đó, giữ so_khach=4 và ba khóa utm, tới #hb-gio; ô lịch và "Xem ngày này" hiện sẵn',
           dung(link[0], homNay) && dung(link[1], ngayMai) && s.lich && s.nutXem, JSON.stringify({ link, s }));
        if (await p.locator('[data-ngay-nhanh]').nth(1).count()) {
          await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), p.locator('[data-ngay-nhanh]').nth(1).click()]);
        }
        const u = new URL(p.url());
        const o = await hb.o();
        const s2 = await p.evaluate(docChonNgay);
        ok(`/dat-ban tắt JavaScript: bấm "Ngày mai" → trang ngày ${ngayMai} (#hb-gio), khung 18:00, 19:00, 4 người chọn sẵn, "Ngày mai" được đánh dấu`,
           u.searchParams.get('ngay') === ngayMai && u.hash === '#hb-gio' && JSON.stringify(o.gio) === JSON.stringify(LICH[ngayMai])
             && o.so_khach === '4' && JSON.stringify(s2.danhDau) === JSON.stringify([CHU_DB.ngayMai.vi]), JSON.stringify({ url: p.url(), o, s2 }));
        const them = await p.evaluate(() => document.querySelector('details.hb-them')?.open ?? null);
        await hb.chonGio('18:00:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        if (await p.locator('details.hb-them > summary').count()) await p.locator('details.hb-them > summary').click();
        await p.fill('form[data-hoi-ban] [name="dip"]', 'Sinh nhật thử');
        await hb.gui();
        const ts = goiDatBanCuoi();
        ok('/dat-ban tắt JavaScript: phần "Thông tin thêm" đóng sẵn, mở bằng summary không cần script; yêu cầu mang ngày mai, 4 người, dịp đã gõ, nguồn',
           them === false && ts?.p_ngay === ngayMai && ts?.p_so_khach === 4 && ts?.p_dip === 'Sinh nhật thử' && ts?.p_utm_source === 'google', JSON.stringify(ts));
      } finally {
        await c.close();
      }
    });

    // (d) Chip số người: radio tên so_khach, mặc định 2, ?so_khach=4 chọn sẵn 4, luật bản nháp như cũ, gửi đúng số đã bấm.
    await phan('(d) chip số người', async () => {
      mayGia.datKichBan('day-du');
      const { c, p, hb } = await moi();
      try {
        const soKhach = () => p.evaluate(() => ({
          loai: [...document.querySelectorAll('form[data-hoi-ban] [name="so_khach"]')].map(e => `${e.tagName.toLowerCase()}:${e.type}`),
          gt: [...document.querySelectorAll('form[data-hoi-ban] input[type="radio"][name="so_khach"]')].map(e => e.value),
          chon: document.querySelector('form[data-hoi-ban] input[name="so_khach"]:checked')?.value ?? null,
        }));
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        const a = await soKhach();
        ok('/dat-ban: số người là 8 chip radio tên so_khach (1 đến 8), mặc định chọn 2',
           a.loai.length === 8 && a.loai.every(x => x === 'input:radio') && a.gt.join() === '1,2,3,4,5,6,7,8' && a.chon === '2', JSON.stringify(a));
        await p.goto(goc + '/dat-ban?so_khach=4', { waitUntil: 'load' });
        const b = await soKhach();
        await nhapGia(p, { so_khach: '6', ngay: homNay });
        await p.goto(goc + '/dat-ban?so_khach=4', { waitUntil: 'load' });
        const d = await soKhach();
        await p.goto(goc + '/dat-ban?so_khach=abc', { waitUntil: 'load' });
        const e = await soKhach();
        ok('/dat-ban: ?so_khach=4 → chip 4 chọn sẵn; bản nháp 6 + ?so_khach=4 → 4 (số trên địa chỉ thắng); bản nháp 6 + ?so_khach=abc → 6',
           b.chon === '4' && d.chon === '4' && e.chon === '6', JSON.stringify({ b: b.chon, d: d.chon, e: e.chon }));
        await p.evaluate(k => sessionStorage.removeItem(k), KHOA_LUU);
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        const nhan5 = p.locator('form[data-hoi-ban] label:has(input[name="so_khach"][value="5"])');
        if (await nhan5.count()) await nhan5.click();
        await hb.chonGio('18:00:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        await hb.gui();
        ok('/dat-ban: bấm chip 5 → yêu cầu gửi tới database mang 5 người', goiDatBanCuoi()?.p_so_khach === 5, JSON.stringify(goiDatBanCuoi()));

        // Lưới chip: 4 cột từ 360px, 3 cột dưới 360px; mỗi chip cao ≥ 48px, cách nhau ≥ 8px — cả giờ lẫn số người.
        for (const [rong, cot] of [[390, 4], [360, 4], [340, 3]]) {
          await p.setViewportSize({ width: rong, height: 844 });
          await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
          const l = await p.evaluate(() => [...document.querySelectorAll('form[data-hoi-ban] .hb-chip')].map(g => {
            const r = [...g.children].map(e => e.getBoundingClientRect());
            const hang1 = r.filter(x => Math.abs(x.top - r[0].top) < 2);
            const ngang = hang1.slice(1).map((x, i) => x.left - hang1[i].right);
            const doc = r.filter(x => x.top > r[0].top + 2).map(x => x.top - r[0].bottom);
            return { cot: hang1.length, so: r.length, thap: Math.min(...r.map(x => x.height)), cachNgang: Math.min(...ngang, 99), cachDoc: doc.length ? Math.min(...doc) : 99 };
          }));
          ok(`/dat-ban ${rong}px: ${l.length} lưới chip (giờ trưa, giờ tối, số người) — ${cot} cột, chip cao ≥ 48px, cách nhau ≥ 8px; không tràn ngang`,
             l.length === 3 && l.every(g => g.cot === Math.min(cot, g.so) && g.thap >= 47.5 && g.cachNgang >= 7.5 && g.cachDoc >= 7.5)
               && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), JSON.stringify(l));
        }
      } finally {
        await c.close();
      }
    });

    // (e) Phần không bắt buộc: một <details>, đóng sẵn, mở khi bản nháp mang dịp hay ghi chú; ô nhận tin không gửi từ phần đang
    // đóng; ba ô gửi đúng tên cũ; summary và hàng ô nhận tin cao ≥ 48px, cả hàng là vùng bấm.
    await phan('(e) phần gập', async () => {
      mayGia.datKichBan('day-du');
      const { c, p, hb } = await moi();
      try {
        const docThem = () => p.evaluate(() => {
          const d = [...document.querySelectorAll('form[data-hoi-ban] details')];
          const s = d[0]?.querySelector(':scope > summary');
          const hang = document.querySelector('#hb-dong-y')?.closest('label');
          return {
            so: d.length, mo: d[0]?.open ?? null, chu: s?.textContent.trim() ?? null,
            caoTom: s?.getBoundingClientRect().height ?? 0,
            ben: ['dip', 'ghi_chu', 'dong_y_nhan_tin'].every(n => !!d[0]?.querySelector(`[name="${n}"]`)),
            caoHang: hang?.getBoundingClientRect().height ?? 0,
            dongY: document.querySelector('#hb-dong-y')?.checked ?? null, batBuoc: document.querySelector('#hb-dong-y')?.required ?? null,
            tieuDiem: document.activeElement === s,
          };
        });
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        const a = await docThem();
        ok(`/dat-ban: đúng một <details> "${CHU_DB.them.vi}" chứa dịp, ghi chú, ô nhận tin; đóng sẵn; ô nhận tin không bắt buộc, không đánh dấu sẵn`,
           a.so === 1 && a.chu === CHU_DB.them.vi && a.mo === false && a.ben && a.dongY === false && a.batBuoc === false, JSON.stringify(a));
        if (a.so) await p.locator('details.hb-them > summary').click();
        const b = await docThem();
        ok('/dat-ban: summary cao ≥ 48px; hàng ô nhận tin (cả hàng là <label>) cao ≥ 48px', b.caoTom >= 47.5 && b.caoHang >= 47.5, JSON.stringify(b));
        // Bấm vào mép phải của hàng (không phải ô vuông): ô nhận tin đổi.
        const hang = p.locator('label:has(#hb-dong-y)');
        if (await hang.count()) {
          await hang.scrollIntoViewIfNeeded();
          const k = await hang.boundingBox();
          await p.mouse.click(k.x + k.width - 6, k.y + k.height / 2);
        }
        ok('/dat-ban: bấm mép phải của hàng ô nhận tin → ô được đánh dấu (nhãn phủ cả hàng)', (await docThem()).dongY === true);

        for (const [ten, o] of [['dịp', { dip: 'Sinh nhật thử' }], ['ghi chú', { ghi_chu: 'Ngồi gần cửa sổ' }]]) {
          await nhapGia(p, { ...o, ngay: homNay });
          await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
          const d = await docThem();
          ok(`/dat-ban: bản nháp mang ${ten} → phần "Thông tin thêm" mở sẵn`, d.mo === true, JSON.stringify(d));
          await p.evaluate(k => sessionStorage.removeItem(k), KHOA_LUU);
        }

        // Ô nhận tin đã đánh dấu, khách đóng phần gập rồi bấm gửi: không gửi, phần gập mở ra, con trỏ về summary. Bấm lại thì gửi.
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        await hb.chonGio('18:00:00');
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        if (await p.locator('details.hb-them > summary').count()) await p.locator('details.hb-them > summary').click();
        await p.fill('form[data-hoi-ban] [name="dip"]', 'Kỷ niệm thử');
        await p.fill('form[data-hoi-ban] [name="ghi_chu"]', 'Có trẻ nhỏ');
        await p.check('#hb-dong-y');
        if (await p.locator('details.hb-them > summary').count()) await p.locator('details.hb-them > summary').click();
        const demTruoc = mayGia.dem().tao_dat_ban ?? 0;
        const dongTruoc = (await docThem()).mo === false;
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(500);
        const e = await docThem();
        ok('/dat-ban: ô nhận tin đánh dấu trong phần đang đóng → bấm gửi không gọi database, phần gập mở ra, con trỏ về summary',
           dongTruoc && (mayGia.dem().tao_dat_ban ?? 0) === demTruoc && e.mo === true && e.tieuDiem, JSON.stringify({ dongTruoc, e }));
        if ((mayGia.dem().tao_dat_ban ?? 0) === demTruoc) await hb.gui();
        const ts = goiDatBanCuoi();
        ok('/dat-ban: bấm gửi lần nữa → yêu cầu mang dịp, ghi chú, đồng ý nhận tin (dip, ghi_chu, dong_y_nhan_tin như cũ)',
           (mayGia.dem().tao_dat_ban ?? 0) === demTruoc + 1 && ts?.p_dip === 'Kỷ niệm thử' && ts?.p_ghi_chu === 'Có trẻ nhỏ' && ts?.p_dong_y === true,
           JSON.stringify(ts));
      } finally {
        await c.close();
      }
    });

    // (f) Hai câu trạng thái: "Đang lấy khung giờ…" chỉ trong lúc tải khung giờ của ngày mới; "Bạn vừa đổi ngày…" là câu lỗi của ô
    // giờ khi bấm gửi lúc chưa chọn giờ sau khi đổi ngày làm mất giờ đã chọn — thay câu "chọn khung giờ" chung, không hiện cả hai.
    await phan('(f) hai câu trạng thái', async () => { for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('day-du', { lich: LICH });
      const { c, p, hb } = await moi();
      try {
        const trangThai = () => p.evaluate(() => [...document.querySelectorAll('main [role="status"]')].map(e => e.textContent.trim()).filter(Boolean));
        const cauLoiGio = () => p.evaluate(() => { const e = document.querySelector('#loi-gio'); return e && !e.hidden ? e.textContent.trim() : null; });
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const luc0 = await trangThai();
        await p.route(u => new URL(u).pathname === hoiBan && new URL(u).searchParams.get('ngay') === ngayMai,
          async r => { await cho(2000); await r.continue().catch(() => {}); });
        await hb.chonGio('17:30:00'); // hôm nay có 17:30, ngày mai (LICH) chỉ có 18:00 và 19:00: đổi ngày làm mất giờ đã chọn
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        if (await p.locator('[data-ngay-nhanh]').nth(1).count()) await p.locator('[data-ngay-nhanh]').nth(1).click();
        await cho(700);
        const dangTai = await trangThai();
        await hb.choNgay(ngayMai);
        await cho(200);
        const sau = await trangThai();
        await p.unrouteAll({ behavior: 'wait' });
        ok(`${hoiBan}: câu "${CHU_DB.dangLay[nn]}" chỉ hiện trong lúc tải khung giờ của ngày mới (không có lúc mở trang, mất khi tải xong)`,
           luc0.length === 0 && JSON.stringify(dangTai) === JSON.stringify([CHU_DB.dangLay[nn]]) && sau.length === 0, JSON.stringify({ luc0, dangTai, sau }));
        const demTruoc = mayGia.dem().tao_dat_ban ?? 0;
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(400);
        const loi1 = await cauLoiGio();
        const chuTrangMoi = await p.locator('main').innerText();
        ok(`${hoiBan}: đổi ngày làm mất giờ đã chọn, bấm gửi → không gửi; câu lỗi ô giờ là "${CHU_DB.loiDoiNgay[nn]}", không kèm "${CAU_DAT_BAN.thieuGio[nn]}"`,
           (mayGia.dem().tao_dat_ban ?? 0) === demTruoc && loi1 === CHU_DB.loiDoiNgay[nn]
           // Câu tiếng Hàn mới chứa nguyên câu cũ ("새 날짜의 시간대를 선택해 주세요."): bỏ câu mới ra rồi mới tìm câu cũ.
           && !chuTrangMoi.split(CHU_DB.loiDoiNgay[nn]).join('').includes(CAU_DAT_BAN.thieuGio[nn]), String(loi1));
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
        await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        await p.locator('form[data-hoi-ban] [type="submit"]').click();
        await cho(400);
        const loi2 = await cauLoiGio();
        ok(`${hoiBan}: không đổi ngày, bấm gửi lúc chưa chọn giờ → câu cũ "${CAU_DAT_BAN.thieuGio[nn]}", không phải câu "vừa đổi ngày"`,
           loi2 === CAU_DAT_BAN.thieuGio[nn], String(loi2));
      } finally {
        await c.close();
      }
    } });

    // (g) Màn đầu và số đo ở 390 × 844 và 360 × 740, ba thứ tiếng, ca tối thôi và đủ hai ca: tiêu đề, đoạn dẫn, tiêu đề thẻ,
    // ba nút ngày và cả hàng chip giờ đầu tiên nằm trên thanh điều hướng đáy (390 × 844); nút gửi (phần gập đóng) trong 1.688px.
    await phan('(g) màn đầu', async () => {
      const { c, p } = await moi();
      try {
        for (const kb of ['gio-khong-trua', 'day-du']) {
          mayGia.datKichBan(kb);
          for (const [rong, cao] of [[390, 844], [360, 740]]) {
            await p.setViewportSize({ width: rong, height: cao });
            for (const nn of NGON_NGU) {
              const hoiBan = duongDanTuongUng('/dat-ban', nn);
              await p.goto(goc + hoiBan, { waitUntil: 'load' });
              const d = await p.evaluate(doManDau);
              console.log(`      · đo ${kb} ${rong}×${cao} ${hoiBan}: hàng chip giờ đầu đáy ${d.hang1?.toFixed(0)} (thanh đáy ${d.dayNav.toFixed(0)}), nút gửi đáy ${d.nutGui}, trang cao ${d.caoTrang}`);
              if (rong === 390) {
                ok(`${kb} ${hoiBan} 390×844: tiêu đề, đoạn dẫn, tiêu đề thẻ, ba nút ngày, cả hàng chip giờ đầu nằm trên thanh điều hướng đáy`,
                   [d.h1, d.dan, d.tieuDe, d.chonNgay, d.hang1].every(x => typeof x === 'number' && x > 0 && x <= d.dayNav + 0.5), JSON.stringify(d));
              }
              if (rong === 390 && nn === 'vi') {
                ok(`${kb} ${hoiBan} 390×844: nút "Gửi yêu cầu" (phần gập đóng) kết thúc trong 1.688px (hai màn hình)`, d.nutGui !== null && d.nutGui <= 1688, JSON.stringify(d));
              }
            }
          }
        }
        mayGia.datKichBan('day-du');
      } finally {
        await c.close();
      }
    });

    // (h) Không mặt xám nhạt #F4F4F4 (--kem-sau) nào trên trang, ở mọi trạng thái: form, hết chỗ, lỗi, chưa mở, không chắc, đã nhận.
    await phan('(h) không #F4F4F4', async () => {
      const { c, p, hb } = await moi();
      try {
        const xam = () => p.evaluate(() => [...document.querySelectorAll('main, main *')]
          .filter(e => getComputedStyle(e).backgroundColor === 'rgb(244, 244, 244)').map(e => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}`));
        const dien = async () => {
          await hb.chonGio('18:00:00');
          await p.fill('form[data-hoi-ban] [name="ho_ten"]', KHACH.ho_ten);
          await p.fill('form[data-hoi-ban] [name="sdt"]', KHACH.sdt);
        };
        const sai = {};
        mayGia.datKichBan('day-du', { lich: LICH });
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        sai.form = await xam();
        await p.goto(`${goc}/dat-ban?ngay=${ngayKia}`, { waitUntil: 'load' });
        sai.hetCho = await xam();
        mayGia.datKichBan('dat-ban-500');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        await dien(); await hb.gui();
        sai.loi = (await p.locator('[data-ket-qua="loi"]').count()) ? await xam() : ['không thấy khung lỗi'];
        mayGia.datKichBan('dat-ban-dong');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        sai.chuaMo = (await p.locator('.hb-chua-mo').count()) ? await xam() : ['không thấy thẻ chưa mở'];
        mayGia.datKichBan('dat-ban-dut');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        if (await p.locator('form[data-hoi-ban]').count()) { await dien(); await hb.gui(); }
        sai.khongChac = (await p.locator('[data-ket-qua="khong-chac"]').count()) ? await xam() : ['không thấy khung không chắc'];
        mayGia.datKichBan('day-du');
        await p.goto(goc + '/dat-ban', { waitUntil: 'load' });
        await dien(); await hb.gui();
        sai.daNhan = (await p.locator('[data-ket-qua="da-nhan"]').count()) ? await xam() : ['không thấy thẻ đã nhận'];
        ok('/dat-ban: không phần nào nền #F4F4F4 ở form, hết chỗ, lỗi, chưa mở, không chắc, đã nhận',
           Object.values(sai).every(x => x.length === 0), JSON.stringify(sai));
      } finally {
        await c.close();
        mayGia.datKichBan('day-du');
      }
    });

    // (i) Lỗi có từ #247: lượt gửi trước bị lỗi máy chủ, trang về đường dẫn trơn (hôm nay) đúng lúc hôm nay hết chỗ — trang
    // chưa có form gửi. Bản nháp mang một ngày khác còn giờ: script tự tải ngày đó và dựng form tại chỗ. Form đó phải được
    // điền lại bản nháp như lúc mở trang: họ tên, số điện thoại, số người, dịp, ghi chú, nguồn, giờ (đúng ngày), phần gập mở.
    await phan('(i) bản nháp vào form dựng tại chỗ', async () => { for (const nn of NGON_NGU) {
      const hoiBan = duongDanTuongUng('/dat-ban', nn);
      mayGia.datKichBan('day-du', { lich: { ...LICH, [homNay]: [] } });
      const { c, p, hb, loiJs } = await moi();
      try {
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const hetChoLucMo = await p.locator('form[data-hoi-ban]').count() === 0;
        await nhapGia(p, {
          ngay: ngayBa, gio: '17:30:00', so_khach: '6', ho_ten: KHACH.ho_ten, sdt: KHACH.sdt, dip: 'Sinh nhật thử', ghi_chu: 'Ngồi gần cửa sổ',
          utm_source: 'thu-nhap', utm_medium: 'thu-kenh', utm_campaign: 'thu-dot',
        });
        await p.goto(goc + hoiBan, { waitUntil: 'load' });
        const daTai = await hb.choNgay(ngayBa);
        await cho(300);
        const o = await p.evaluate(() => {
          const f = document.querySelector('form[data-hoi-ban]');
          const gt = ten => f?.elements.namedItem(ten)?.value ?? null;
          return {
            ho_ten: gt('ho_ten'), sdt: gt('sdt'), so_khach: f?.querySelector('input[name="so_khach"]:checked')?.value ?? null,
            dip: gt('dip'), ghi_chu: gt('ghi_chu'), gio: f?.querySelector('input[name="gio"]:checked')?.value ?? null,
            utm: [gt('utm_source'), gt('utm_medium'), gt('utm_campaign')], mo: f?.querySelector('details.hb-them')?.open ?? null,
          };
        });
        ok(`${hoiBan}: hôm nay hết chỗ, bản nháp ngày ${ngayBa} → khung giờ tự tải; form dựng tại chỗ có lại họ tên, số điện thoại, 6 người, dịp, ghi chú, nguồn, giờ 17:30; phần gập mở`,
           hetChoLucMo && daTai && o.ho_ten === KHACH.ho_ten && o.sdt === KHACH.sdt && o.so_khach === '6' && o.dip === 'Sinh nhật thử'
           && o.ghi_chu === 'Ngồi gần cửa sổ' && o.gio === '17:30:00' && o.utm.join('|') === 'thu-nhap|thu-kenh|thu-dot' && o.mo === true,
           JSON.stringify({ hetChoLucMo, daTai, o }));
        const demTruoc = mayGia.dem().tao_dat_ban ?? 0;
        if (o.ho_ten) await hb.gui();
        const ts = goiDatBanCuoi();
        ok(`${hoiBan}: bấm gửi → yêu cầu tới database giả mang đúng ngày ${ngayBa}, 17:30, 6 người, họ tên, số điện thoại, dịp, ghi chú, nguồn`,
           (mayGia.dem().tao_dat_ban ?? 0) === demTruoc + 1 && ts?.p_ngay === ngayBa && ts?.p_gio === '17:30:00' && ts?.p_so_khach === 6
           && ts?.p_ho_ten === KHACH.ho_ten && ts?.p_sdt === KHACH.sdt && ts?.p_dip === 'Sinh nhật thử' && ts?.p_ghi_chu === 'Ngồi gần cửa sổ'
           && ts?.p_utm_source === 'thu-nhap' && ts?.p_utm_medium === 'thu-kenh' && ts?.p_utm_campaign === 'thu-dot', JSON.stringify(ts));
        ok(`${hoiBan}: không lỗi JavaScript (bản nháp vào form dựng tại chỗ)`, loiJs.length === 0, loiJs.join(' | '));
      } finally {
        await c.close();
        mayGia.datKichBan('day-du');
      }
    } });

    // (j) Nhãn ba nút ngày: tiếng Việt ở 390 và 360 px mỗi nút đúng một dòng chữ, cao ≥ 48px, cách nhau 8px, dấu ✓ không đè
    // chữ; ở 320 px và tiếng Anh / Hàn được xuống dòng nhưng không cắt chữ; không tràn ngang.
    await phan('(j) nhãn nút ngày một dòng', async () => {
      const { c, p } = await moi();
      try {
        const doNut = () => p.evaluate(() => {
          const nut = [...document.querySelectorAll('[data-ngay-nhanh]')];
          return {
            tran: document.documentElement.scrollWidth > innerWidth + 0.5,
            nut: nut.map(a => {
              const k = a.getBoundingClientRect();
              const r = document.createRange(); r.selectNodeContents(a);
              const dong = [...r.getClientRects()];
              const chu = r.getBoundingClientRect();
              const dau = getComputedStyle(a, '::after');
              const coDau = dau.content !== 'none' && dau.content !== 'normal';
              // Hộp của dấu ✓ (absolute, góc trên bên phải; line-height 1): từ top, right, width, cỡ chữ đã tính của ::after.
              const hop = coDau ? {
                phai: k.right - parseFloat(dau.right || '0'), trai: k.right - parseFloat(dau.right || '0') - parseFloat(dau.width || '0'),
                tren: k.top + parseFloat(dau.top || '0'), duoi: k.top + parseFloat(dau.top || '0') + parseFloat(dau.fontSize || '0'),
              } : null;
              return {
                chu: a.textContent.trim(), cao: Math.round(k.height * 10) / 10, trai: k.left, phai: k.right, tren: k.top, day: k.bottom,
                soDong: new Set(dong.map(x => Math.round(x.top))).size, cat: a.scrollWidth > a.clientWidth + 0.5,
                deDau: !!hop && dong.some(x => x.right > hop.trai + 0.5 && x.left < hop.phai - 0.5 && x.top < hop.duoi - 0.5 && x.bottom > hop.tren + 0.5),
              };
            }),
          };
        });
        for (const [rong, cao] of [[390, 844], [360, 740], [320, 640]]) {
          await p.setViewportSize({ width: rong, height: cao });
          for (const nn of NGON_NGU) {
            const hoiBan = duongDanTuongUng('/dat-ban', nn);
            for (const ngay of [homNay, ngayMai, ngayBa]) {
              await p.goto(`${goc}${hoiBan}?ngay=${ngay}`, { waitUntil: 'load' });
              const d = await doNut();
              // Khe giữa hai nút cạnh nhau: ngang nếu cùng hàng, dọc nếu nút sau xuống hàng mới (dưới 360px: hai cột).
              const khe = d.nut.slice(1).map((x, i) => Math.round((Math.abs(x.tren - d.nut[i].tren) < 1 ? x.trai - d.nut[i].phai : x.tren - d.nut[i].day) * 10) / 10);
              const chung = d.nut.length === 3 && !d.tran && d.nut.every(x => x.cao >= 47.5 && !x.cat && !x.deDau) && khe.every(k => k >= 7.5);
              if (nn === 'vi' && rong >= 360) {
                ok(`${hoiBan}?ngay=${ngay} ${rong}px: ba nút ngày mỗi nút một dòng chữ, cao ≥ 48px, cách 8px, dấu ✓ không đè chữ, không tràn ngang`,
                   chung && d.nut.every(x => x.soDong === 1), JSON.stringify({ khe, ...d }));
              } else {
                ok(`${hoiBan}?ngay=${ngay} ${rong}px: ba nút ngày không cắt chữ, cao ≥ 48px, cách 8px, dấu ✓ không đè chữ, không tràn ngang`,
                   chung, JSON.stringify({ khe, ...d }));
              }
            }
          }
        }
      } finally {
        await c.close();
      }
    });
  });

  // =========================================================================
  // Đầu trang trên điện thoại (U10, 08/12/2026): dưới 600px đầu trang con đệm 24px trên, 16px dưới và dòng cuối không
  // cộng thêm lề dưới; từ 600px y như trước. Số chép tay. Đo trên main 3196e23 ở 390 × 844: ảnh món đầu của Thực đơn
  // nằm 672–837px (en 700–865px), thanh điều hướng đáy ở 780px.
  await nhom('22 · ĐẦU TRANG TRÊN ĐIỆN THOẠI: ĐỆM 24 / 16px DƯỚI 600px, TỪ 600px NHƯ CŨ; HÀNG ẢNH MÓN ĐẦU NẰM TRỌN MÀN ĐẦU', async () => {
    // Đệm trên / dưới từ 600px (dưới 900px và từ 900px) — trị số của main trước U10, không đổi.
    const CHUNG = { vua: '64px 48px', rong: '64px 48px' };
    const TRANG_DAU = [
      { ten: 'Thực đơn', duong: '/thuc-don', kb: 'day-du', tu600: CHUNG },
      { ten: 'Thực đơn (en)', duong: '/en/menu', kb: 'day-du', tu600: CHUNG },
      { ten: 'Thực đơn (ko)', duong: '/ko/menu', kb: 'day-du', tu600: CHUNG },
      { ten: 'Đặt bàn', duong: '/dat-ban', kb: 'day-du', tu600: CHUNG },
      { ten: 'Đến Beeftown', duong: '/den-beeftown', kb: 'day-du', tu600: CHUNG },
      { ten: 'Đến Beeftown, chưa công bố gì', duong: '/den-beeftown', kb: 'rong', tu600: CHUNG },
      // Mua thịt về (30/12/2026): ảnh thịt tràn hết mép trên trên điện thoại nên đầu trang không đệm trên; từ 600px đệm nằm ở
      // phần chữ, ảnh cao hết đầu trang.
      { ten: 'Mua thịt về, đang nhận đơn', duong: '/mua-thit-ve', kb: 'mua-thit-nam-goi', duoi600: '0px 24px', tu600: { vua: '0px 0px', rong: '0px 0px' } },
      { ten: 'Mua thịt về, hết quầy', duong: '/mua-thit-ve', kb: 'mua-thit-het-quay', duoi600: '0px 24px', tu600: { vua: '0px 0px', rong: '0px 0px' } },
      { ten: 'Mua thịt về, chưa mở', duong: '/mua-thit-ve', kb: 'rong', tu600: CHUNG },
      { ten: 'Kết quả VNPay', duong: '/mua-thit-ve/ket-qua', kb: 'mua-thit-nam-goi', tu600: CHUNG },
      { ten: 'Các phần thịt bò', duong: '/phan-thit-bo', kb: 'day-du', tu600: { vua: '48px 24px', rong: '64px 32px' } },
      { ten: 'Tuyển dụng', duong: '/tuyen-dung', kb: 'day-du', tu600: CHUNG },
      { ten: 'Điều khoản', duong: '/dieu-khoan', kb: 'day-du', tu600: CHUNG },
      { ten: 'Trang không có', duong: '/khong-co-trang-nay', kb: 'day-du', tu600: CHUNG },
    ];
    const docDau = () => {
      const dau = document.querySelector('main .mo-dau-trang, main .kmd .kmd-luoi');
      if (!dau) return null;
      const cs = getComputedStyle(dau);
      const khung = dau.querySelector(':scope > .khung, :scope > .khung-hep');
      const cuoi = khung?.lastElementChild;
      return {
        dem: `${cs.paddingTop} ${cs.paddingBottom}`,
        leCuoi: cuoi ? getComputedStyle(cuoi).marginBottom : null,
        tran: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        tranDau: Math.max(...[...dau.querySelectorAll('*')].map(e => Math.round(e.getBoundingClientRect().right - document.documentElement.clientWidth))),
      };
    };
    const c = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage();
    try {
      for (const t of TRANG_DAU) {
        mayGia.datKichBan(t.kb);
        await p.goto(goc + t.duong, { waitUntil: 'load' });
        await p.evaluate(choDungYen);   // ảnh màn đầu của Mua thịt về vào trang bằng một nhịp phóng nhẹ: đo khi đã đứng yên
        const nho = [], lon = [];
        for (const rong of [320, 360, 390, 599, 600, 768, 899, 900, 1440]) {
          await p.setViewportSize({ width: rong, height: rong < 600 ? 844 : 900 });
          const d = await p.evaluate(docDau);
          if (rong < 600) nho.push({ rong, ...d });
          else lon.push({ rong, mong: rong < 900 ? t.tu600.vua : t.tu600.rong, ...d });
        }
        const demNho = t.duoi600 ?? '24px 16px';
        ok(`${t.ten} ${t.duong} · dưới 600px (320, 360, 390, 599): đầu trang đệm trên và dưới ${demNho}, dòng cuối không lề dưới, không tràn ngang`,
           nho.every(d => d.dem === demNho && d.leCuoi === '0px' && d.tran <= 0 && (!t.duoi600 || d.tranDau <= 0)), JSON.stringify(nho));
        ok(`${t.ten} ${t.duong} · từ 600px (600, 768, 899, 900, 1440): đệm đầu trang như trước (${t.tu600.vua}; từ 900px ${t.tu600.rong})`,
           lon.every(d => d.dem === d.mong), JSON.stringify(lon));
      }

      // Trang chủ: màn đầu là KhoiMoDau (đệm trên 12px — không có dải trống như đầu trang con), không đổi.
      mayGia.datKichBan('day-du');
      await p.goto(goc + '/', { waitUntil: 'load' });
      const chu_ = [];
      for (const [rong, mong] of [[390, '12px 48px'], [599, '12px 48px'], [600, '12px 48px'], [899, '12px 48px'], [900, '48px 48px'], [1440, '48px 48px']]) {
        await p.setViewportSize({ width: rong, height: rong < 600 ? 844 : 900 });
        chu_.push({ rong, mong, ...await p.evaluate(docDau) });
      }
      ok('Trang chủ /: đệm màn đầu như trước (12px trên, 48px dưới; từ 900px 48px)', chu_.every(d => d.dem === d.mong), JSON.stringify(chu_));

      // Màn đầu 390 × 844: hàng ảnh món đầu của Thực đơn nằm trọn trên thanh điều hướng đáy, chưa cuộn.
      await p.setViewportSize({ width: 390, height: 844 });
      for (const nn of NGON_NGU) {
        const duong = duongDanTuongUng('/thuc-don', nn);
        await p.goto(goc + duong, { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready);
        const d = await p.evaluate(() => {
          const anh = [...document.querySelectorAll('.td-luoi img')].map(a => a.getBoundingClientRect());
          const hang = anh.filter(r => Math.abs(r.top - anh[0]?.top) < 2);
          return {
            soAnh: hang.length, day: Math.round(Math.max(...hang.map(r => r.bottom))),
            thanh: Math.round(document.querySelector('nav.dieu-huong-day').getBoundingClientRect().top),
          };
        });
        ok(`${duong} · 390 × 844: hàng ảnh món đầu (2 ảnh) nằm trọn trên thanh điều hướng đáy khi chưa cuộn (đáy ảnh ${d.day}px, thanh ${d.thanh}px)`,
           d.soAnh === 2 && d.day <= d.thanh, JSON.stringify(d));
      }
    } finally {
      await c.close();
      mayGia.datKichBan('day-du');
    }
  });

  // =========================================================================
  if (CHUP) {
    await nhom('6 · CHỤP ẢNH TOÀN TRANG (--chup) → kiem-tra/anh-chup/', async () => {
      const CO = [360, 390, 768, 1024, 1440];
      let so = 0;
      const chupToanTrang = async (p, tep) => {
        // Cuộn hết trang cho ảnh lazy tải, rồi về đầu trang mới chụp.
        await p.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
          scrollTo(0, 0);
        });
        await p.waitForLoadState('networkidle').catch(() => {});
        await p.screenshot({ path: tep, fullPage: true });
        so++;
      };
      for (const kichBan of ['rong', 'day-du']) {
        const thuMuc = join(ANH_CHUP, kichBan);
        rmSync(thuMuc, { recursive: true, force: true });
        mkdirSync(thuMuc, { recursive: true });
        for (const rong of CO) {
          const c = await trinhDuyet.newContext({ viewport: { width: rong, height: rong < 600 ? 800 : 900 } });
          const p = await c.newPage();
          for (const duong of TRANG) {
            mayGia.datKichBan(kichBan);
            await p.goto(goc + duong, { waitUntil: 'load', timeout: 60000 });
            await chupToanTrang(p, join(thuMuc, `${tenTep(duong)}-${rong}.png`));
          }
          await c.close();
          // Hai trạng thái chỉ có sau khi gửi form: đã nhận, và máy chủ lỗi. dienForm / gui
          // làm việc trên trang chính, nên đổi cỡ trang chính rồi chụp trên đó.
          if (kichBan === 'day-du') {
            await page.setViewportSize({ width: rong, height: rong < 600 ? 800 : 900 });
            for (const [kb, duoi] of [['day-du', 'da-nhan'], ['dat-ban-500', 'loi-may-chu']]) {
              for (const nn of NGON_NGU) {
                const hoiBan = duongDanTuongUng('/dat-ban', nn);
                mayGia.datKichBan(kb);
                await page.goto(goc + hoiBan, { waitUntil: 'load' });
                await dienForm();
                await gui();
                await chupToanTrang(page, join(thuMuc, `${tenTep(hoiBan)}-${duoi}-${rong}.png`));
              }
            }
          }
        }
      }
      ok(`Đã chụp ${so} ảnh vào ${ANH_CHUP}`, so > 0);
    });
  }

  await ctx.close();
} catch (e) {
  if (e.message !== 'dừng') ok('Chạy được đến cuối', false, e.stack || e.message);
} finally {
  await trinhDuyet?.close().catch(() => {});
  tatAstro(mayWeb);
  tatAstro(mayQuangCao);
  await mayGia?.dong();
}
// --chi xin một số mà không nhóm nào mang số đó được chạy (gõ nhầm, nhóm 6 thiếu --chup), hay PHAN_CI ghi một nhóm
// bộ không còn: đỏ, không bao giờ đạt suông.
CHON_NHOM.baoNhomThieu(ok, 'nhóm chỉ chạy kèm cờ khác (nhóm 6: --chup)');

console.log('\n' + '='.repeat(60));
if (hong === 0) {
  console.log(`\x1b[32m\x1b[1mTẤT CẢ ${dat} KIỂM TRA TRẠNG THÁI ĐẦY ĐỦ ĐỀU ĐẠT${CHON_NHOM.ghiChu}\x1b[0m`);
} else {
  console.log(`\x1b[31m\x1b[1m${hong} HỎNG / ${dat + hong} KIỂM TRA${CHON_NHOM.ghiChu}\x1b[0m`);
  for (const l of loi) console.log(`  \x1b[31m· ${l}\x1b[0m`);
  if (existsSync(ANH_LOI)) console.log(`Ảnh chụp lúc hỏng: ${ANH_LOI}`);
  if (mayWeb?.nhatKy?.length) console.log(`\nNhật ký astro dev (cuối):\n${mayWeb.nhatKy.join('').slice(-2000)}`);
}
process.exit(hong === 0 ? 0 : 1);
