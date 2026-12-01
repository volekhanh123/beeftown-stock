/**
 * THẺ GOOGLE (gtag.js) CỦA GOOGLE ADS — beeftown.vn cho Google Ads biết ai tới trang từ quảng cáo Google
 * ==================================================================================================
 * Khánh giao 01/12/2026 (email "Thiết lập thẻ Google trên trang web của bạn" của Google Ads: tài khoản 249-464-6711
 * chưa thấy thẻ nào trên beeftown.vn). Mã thẻ AW-18599576014. Mã là chuỗi công khai — nằm trong mã trang của mọi web
 * dùng thẻ — nên để thẳng ở đây, không qua biến môi trường: trang dựng đúng cả khi CI build không có .env.
 *
 * ĐỢT NÀY CHỈ CÓ THẺ GỐC. Thẻ gốc tự gửi một lượt xem trang (page_view) mỗi lần mở trang: Google Ads dùng nó để đếm
 * người tới từ quảng cáo (cookie _gcl_au giữ mã lượt bấm gclid) và gom danh sách người đã ghé trang để quảng cáo lại.
 * Chưa có sự kiện chuyển đổi nào (đặt bàn, bấm gọi / Zalo, đặt mua thịt): mỗi sự kiện cần một "hành động chuyển đổi"
 * tạo trong Google Ads, có nhãn riêng dạng AW-18599576014/<nhãn>. Khánh tạo xong thì đợt sau gửi chúng ở đúng những chỗ
 * Meta Pixel đang gửi Contact, InitiateCheckout, Lead (lib/meta-pixel.ts) — và sửa trang Quyền riêng tư cùng PR.
 *
 * GẮN Ở ĐÂU. Như Meta Pixel: chỉ khung trang công khai (layouts/Trang.astro), trong <head>, ngay trước mã Meta Pixel,
 * một lần cho mọi trang vi / en / ko — trừ trang 404 (khongLapChiMuc). Không gắn ở /noi-bo, kho, /hook, /mini-app,
 * Beeftown Cân, Mini App Zalo (crm/test/test-cong-khai-google-tag.mjs giữ).
 *
 * KHÔNG HỎI ĐỒNG Ý, NÊN KHÔNG GỬI THÔNG TIN CÁ NHÂN NÀO (cùng quyết định Khánh chốt cho Meta Pixel 27/10/2026):
 *   · gtag('config') chỉ có mã thẻ — không user_data, không allow_enhanced_conversions. Trong Google Ads, "Chuyển đổi
 *     nâng cao" (Enhanced conversions) và "dữ liệu do người dùng cung cấp" của thẻ Google phải GIỮ TẮT: bật thì thẻ tự
 *     đọc email, số điện thoại trong form gửi cho Google — trang Quyền riêng tư không còn đúng.
 *   · URL không mang số điện thoại: form có ô cá nhân là POST (test-cong-khai-meta-pixel.mjs nhóm 4 giữ cho cả hai thẻ).
 *   Trang Quyền riêng tư (vi / en / ko) ghi đúng những gì Google nhận.
 *
 * TẢI SAU TRANG (như fbevents.js của Meta Pixel, rà soát SEO 23/11/2026: script quảng cáo không được tranh băng thông
 * với ảnh đầu trang). Bản Google đưa có hai khối: <script async src=gtag.js> rồi khối nội tuyến dựng dataLayer, gtag(),
 * gtag('js'), gtag('config'). Ở đây khối nội tuyến giữ nguyên từng chữ; thẻ <script src> bỏ đi, thay bằng đoạn chèn
 * gtag.js sau sự kiện `load` của cửa sổ, rồi requestIdleCallback (hạn 2,5 giây) hoặc, trình duyệt không có hàm đó,
 * 200 ms. gtag.js tải xong thì tự đọc lại toàn bộ dataLayer theo thứ tự — không lệnh nào mất. Đổi lại: khách rời trang
 * TRƯỚC sự kiện `load` thì lượt đó không có page_view (giống Meta Pixel; chấp nhận). Không có <noscript>: Google không
 * đưa bản nào cho Google Ads.
 *
 * gtag.js TẢI HỎNG (chặn quảng cáo, mất mạng): gtag() chỉ đẩy lệnh vào mảng dataLayer, không gọi mạng, không ném lỗi —
 * trang, form hỏi bàn, Mua thịt về chạy như không có thẻ. Kiểm thử trình duyệt chặn Google ở mọi trang
 * (kiem-tra/chan-meta.mjs, MAU_GOOGLE): CI không gửi lượt nào lên tài khoản Google Ads thật.
 *
 * File thuần (không import gì), như meta-pixel.ts.
 */

/** Mã thẻ Google của tài khoản Google Ads Beeftown (249-464-6711). */
export const MA_THE_GOOGLE = 'AW-18599576014';

/** Địa chỉ gtag.js của một mã thẻ — đúng địa chỉ Google đưa trong mã gốc. */
export function urlGtag(id: string = MA_THE_GOOGLE): string {
  return `https://www.googletagmanager.com/gtag/js?id=${id}`;
}

/**
 * Mã gốc thẻ Google (Google Ads → "Thiết lập thẻ Google" → "Cài đặt thẻ Google trong mã trang web của bạn"), khối nội
 * tuyến đúng từng chữ — chỉ thay mã thẻ và MỘT chỗ khác với bản Google đưa: dòng `<script async src=gtag.js></script>`
 * (tải gtag.js ngay lúc đọc <head>) được thay bằng đoạn chèn gtag.js sau sự kiện `load` của cửa sổ, đặt cuối khối nội
 * tuyến (xem "TẢI SAU TRANG" ở đầu file). gtag.js được chèn trước thẻ <script> đầu tiên của trang — đúng cách mã Meta
 * Pixel chèn fbevents.js. Trang.astro in nguyên khối này trong <head>; kiểm thử so nó với bản Google đưa.
 */
export function khoiMaTheGoogle(id: string = MA_THE_GOOGLE): string {
  if (!/^AW-\d{9,11}$/.test(id)) throw new Error(`Mã thẻ Google không đúng dạng: ${id}`);
  return `<!-- Google tag (gtag.js) -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '${id}');
  !function(w,d,t,s){t=d.createElement('script');t.async=!0;
  t.src='${urlGtag(id)}';
  var c=function(){s=d.getElementsByTagName('script')[0];s.parentNode.insertBefore(t,s)},
  g=function(){w.requestIdleCallback?w.requestIdleCallback(c,{timeout:2500}):w.setTimeout(c,200)};
  d.readyState==='complete'?g():w.addEventListener('load',g)}(window,document);
</script>`;
}
