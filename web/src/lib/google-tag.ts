/**
 * THẺ GOOGLE (gtag.js) CỦA GOOGLE ADS — beeftown.vn cho Google Ads biết ai tới trang từ quảng cáo Google
 * ==================================================================================================
 * Khánh giao 01/12/2026 (email "Thiết lập thẻ Google trên trang web của bạn" của Google Ads: tài khoản 249-464-6711
 * chưa thấy thẻ nào trên beeftown.vn). Mã thẻ AW-18599576014. Mã là chuỗi công khai — nằm trong mã trang của mọi web
 * dùng thẻ — nên để thẳng ở đây, không qua biến môi trường: trang dựng đúng cả khi CI build không có .env.
 *
 * THẺ GỐC. Thẻ gốc tự gửi một lượt xem trang (page_view) mỗi lần mở trang: Google Ads dùng nó để đếm người tới từ
 * quảng cáo (cookie _gcl_au giữ mã lượt bấm gclid) và gom danh sách người đã ghé trang để quảng cáo lại.
 *
 * MỘT CHUYỂN ĐỔI: ĐẶT BÀN (Khánh giao 12/12/2026, cho chiến dịch "Beeftown Search Maps Giam20 13-20/12"). Hành động
 * chuyển đổi "Đặt bàn trên web beeftown.vn" trong Google Ads (loại Lượt đặt lịch hẹn, Chính, đếm Một, cửa sổ 90 ngày,
 * dùng cùng một giá trị), nhãn NHAN_CHUYEN_DOI_DAT_BAN. Gửi khi thẻ "đã nhận" của form đặt bàn hiện
 * (components/TrangDatBan.astro, cùng chỗ Meta Pixel gửi Lead và GA4 nhận generate_lead), một lần cho mỗi mã đặt bàn
 * trong thẻ trình duyệt — chỉ send_to, không giá trị, không transaction_id: mã đặt bàn không tới Google. Gọi điện và
 * chỉ đường từ quảng cáo đã được Google Ads tự đếm (hành động "Cuộc gọi từ quảng cáo", "Chỉ đường"), không cần mã ở đây.
 * Chưa có chuyển đổi cho bấm Zalo / Messenger, đặt mua thịt: thêm thì tạo hành động trong Google Ads, gửi ở đúng chỗ
 * Meta Pixel gửi Contact, InitiateCheckout (lib/meta-pixel.ts) — và sửa trang Quyền riêng tư cùng PR.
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
 * GOOGLE ANALYTICS 4 (GA4) — Khánh giao 12/12/2026 (rà soát SEO beeftown.vn, việc số 2): tài khoản "Beeftown", tài sản
 * "beeftown.vn", luồng web https://beeftown.vn, mã đo lường G-3RMB7GNTKV, do admin@beeftown.vn tạo. Đi chung khối mã gốc
 * trên: thêm đúng một dòng gtag('config', 'G-3RMB7GNTKV') ngay sau dòng của Google Ads — một gtag.js chở cả hai đích, như
 * Google hướng dẫn khi trang đã có thẻ Google. Đo lường nâng cao của luồng để mặc định (Bật): GA4 tự đếm lượt xem trang,
 * cuộn trang, bấm link ra trang khác, bắt đầu điền và gửi form (chỉ tên form, không chữ trong ô), tìm kiếm trên trang,
 * xem video, tải file. Thêm sáu sự kiện của Beeftown, chỉ gửi tới GA4 (send_to), không tham số nào:
 *   · generate_lead — thẻ "đã nhận" của form đặt bàn hiện (components/TrangDatBan.astro, cùng chỗ Meta Pixel gửi Lead),
 *     một lần cho mỗi mã đặt bàn trong thẻ trình duyệt; mã chỉ nằm trong sessionStorage, không tới Google.
 *   · bam_goi — bấm link gọi điện tel: (layouts/Trang.astro, cùng chỗ Meta Pixel gửi Contact).
 *   · bam_zalo, bam_messenger (Khánh 17/12/2026: "Gắn sự kiện bấm Zalo, Messenger vào GA4") — cùng chỗ bắt link với
 *     bam_goi, theo suKienGa4CuaLink dưới đây. Trang không có link m.me: nút nhắn tin ("Nhắn Beeftown", "Nhắn qua
 *     Facebook" của trợ lý Trang) mở Trang Facebook, nên link Facebook mang thuộc tính THUOC_TINH_NHAN_TIN mới tính là
 *     bam_messenger; link Facebook ở chân trang và "Theo dõi Beeftown" là theo dõi Trang, không tính.
 *   · bam_chi_duong (Khánh 18/12/2026: "Duyệt tạo PR riêng cho sự kiện bam_chi_duong bằng code") — bấm link mở Google
 *     Maps (nút "Chỉ đường" của chân trang, trang Đến Beeftown, khối lên tầng 3: link google_maps_url của /noi-bo, hôm nay
 *     là maps.app.goo.gl), cùng chỗ bắt link với bam_goi. CHỈ MỘT NGUỒN: trong GA4 KHÔNG tạo thêm quy tắc "Tạo sự kiện"
 *     bam_chi_duong từ sự kiện click (link_domain maps.app.goo.gl) — có quy tắc đó thì mỗi lần bấm thành hai
 *     bam_chi_duong. Sự kiện click của đo lường nâng cao vẫn có (tên khác, không đếm trùng bam_chi_duong).
 *   · bam_dat_ban (cùng ngày: "Tách rõ page_view trang đặt bàn và click nút đặt bàn") — bấm một link tới trang Đặt bàn
 *     (DUONG_DAT_BAN, cùng máy chủ với trang đang xem) hay gửi form GET tới trang đó (thanh hỏi bàn nhanh ở màn đầu trang
 *     chủ). Đứng trên chính trang Đặt bàn thì không tính (bấm "Hỏi bàn" ở đầu trang Đặt bàn chỉ là tải lại). Lượt xem trang
 *     Đặt bàn vẫn là page_view như mọi trang: phễu đọc page_view của DUONG_DAT_BAN và bam_dat_ban riêng.
 *   Trong GA4 (Quản trị → Sự kiện chính) generate_lead và bam_goi được đánh dấu là sự kiện chính (bam_goi từ 17/12).
 *   Giữ TẮT "Thu thập dữ liệu do người dùng cung cấp" và Google Signals của tài sản — cùng lý do với Chuyển đổi nâng
 *   cao ở trên.
 *
 * LƯỢT NỘI BỘ (Khánh 16/12/2026: "Lọc lượt truy cập nội bộ trong GA4 đi"). Máy nội bộ không tải gtag.js: đoạn chèn
 * gtag.js đứng sau `if(!LA_MAY_NOI_BO)`. Máy nội bộ = localStorage có KHOA_LUOT_NOI_BO (trình duyệt đã mở một trang
 * /noi-bo) hoặc máy thử (localhost, *.workers.dev). Ở đó dataLayer và gtag() vẫn dựng như mọi máy — sự kiện
 * cuối trang chỉ đẩy vào mảng, không ném lỗi — nhưng không lượt nào tới GA4 hay Google Ads (nhân viên đặt bàn thử không
 * thành chuyển đổi). Vì sao không gắn traffic_type cho bộ lọc của GA4, và vì sao theo máy chứ không theo IP: đầu file
 * lib/luot-noi-bo.ts. Khách dùng Google Dịch (*.translate.goog) vẫn được đếm; localStorage bị chặn thì tính như khách.
 *
 * File thuần (không import gì), như meta-pixel.ts.
 */

/** Mã thẻ Google của tài khoản Google Ads Beeftown (249-464-6711). */
export const MA_THE_GOOGLE = 'AW-18599576014';

/** Mã đo lường Google Analytics 4 của luồng web beeftown.vn (tài sản "beeftown.vn", tài khoản "Beeftown"). */
export const MA_GA4 = 'G-3RMB7GNTKV';

/**
 * Khóa localStorage đánh dấu máy nội bộ — trùng KHOA_LUOT_NOI_BO của lib/luot-noi-bo.ts (file này không import gì nên
 * chép lại; kiểm thử giữ hai chỗ khớp).
 */
export const KHOA_LUOT_NOI_BO = 'bt-luot-noi-bo';

/**
 * Biểu thức JS chạy ngay trong trang: true ở máy nội bộ (xem "LƯỢT NỘI BỘ" ở đầu file). localStorage bị chặn (duyệt riêng
 * tư, cài đặt) thì try/catch trả false — máy đó tính như máy khách, thẻ tải như cũ. 127.0.0.1 KHÔNG tính là máy thử: kiểm
 * thử trình duyệt (kiem-tra/trinh-duyet.mjs nhóm 12b) dựng trang ở 127.0.0.1 để chạy đúng đường của khách.
 */
export const LA_MAY_NOI_BO = `function(){try{return /^localhost$|\\.workers\\.dev$/.test(location.hostname)||!!localStorage.getItem('${KHOA_LUOT_NOI_BO}')}catch(e){return !1}}()`;

/** Địa chỉ gtag.js của một mã thẻ — đúng địa chỉ Google đưa trong mã gốc. */
export function urlGtag(id: string = MA_THE_GOOGLE): string {
  return `https://www.googletagmanager.com/gtag/js?id=${id}`;
}

/**
 * Mã gốc thẻ Google (Google Ads → "Thiết lập thẻ Google" → "Cài đặt thẻ Google trong mã trang web của bạn"), khối nội
 * tuyến đúng từng chữ — chỉ thay mã thẻ và MỘT chỗ khác với bản Google đưa: dòng `<script async src=gtag.js></script>`
 * (tải gtag.js ngay lúc đọc <head>) được thay bằng đoạn chèn gtag.js sau sự kiện `load` của cửa sổ, đặt cuối khối nội
 * tuyến (xem "TẢI SAU TRANG" ở đầu file), đứng sau `if(!LA_MAY_NOI_BO)` (xem "LƯỢT NỘI BỘ" ở đầu file). gtag.js được chèn
 * trước thẻ <script> đầu tiên của trang — đúng cách mã Meta Pixel chèn fbevents.js. Dòng gtag('config') thứ hai là của
 * GA4 (xem "GOOGLE ANALYTICS 4" ở đầu file) — y dòng cuối mã Google đưa cho luồng web. Trang.astro in nguyên khối này
 * trong <head>; kiểm thử so nó với bản Google đưa.
 */
export function khoiMaTheGoogle(id: string = MA_THE_GOOGLE, ga4: string = MA_GA4): string {
  if (!/^AW-\d{9,11}$/.test(id)) throw new Error(`Mã thẻ Google không đúng dạng: ${id}`);
  if (!/^G-[A-Z0-9]{10}$/.test(ga4)) throw new Error(`Mã đo lường GA4 không đúng dạng: ${ga4}`);
  return `<!-- Google tag (gtag.js) -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '${id}');
  gtag('config', '${ga4}');
  if(!${LA_MAY_NOI_BO})
  !function(w,d,t,s){t=d.createElement('script');t.async=!0;
  t.src='${urlGtag(id)}';
  var c=function(){s=d.getElementsByTagName('script')[0];s.parentNode.insertBefore(t,s)},
  g=function(){w.requestIdleCallback?w.requestIdleCallback(c,{timeout:2500}):w.setTimeout(c,200)};
  d.readyState==='complete'?g():w.addEventListener('load',g)}(window,document);
</script>`;
}

/** Nhãn hành động chuyển đổi "Đặt bàn trên web beeftown.vn" (Google Ads → Mục tiêu → Chuyển đổi, cách "Đoạn mã sự kiện"). */
export const NHAN_CHUYEN_DOI_DAT_BAN = 'AW-18599576014/_iGHCJ2x9ModEM6D_KRF';

/** Sáu sự kiện Beeftown gửi tới GA4 (xem "GOOGLE ANALYTICS 4" ở đầu file). */
export type SuKienGa4 = 'generate_lead' | 'bam_goi' | 'bam_zalo' | 'bam_messenger' | 'bam_chi_duong' | 'bam_dat_ban';

/**
 * Đường dẫn trang Đặt bàn ba thứ tiếng — chép hàng '/dat-ban' của CAP_DUONG_DAN (lib/chu.ts; file này không import gì,
 * kiểm thử giữ hai chỗ khớp).
 */
export const DUONG_DAT_BAN = ['/dat-ban', '/en/book', '/ko/book'] as const;

const laDuongDatBan = (duong: string) => (DUONG_DAT_BAN as readonly string[]).includes(duong.replace(/\/+$/, '') || '/');

/**
 * true khi dich (link hay action của form) là trang Đặt bàn cùng máy chủ với trangHienTai, và trangHienTai không phải
 * chính trang Đặt bàn. Đường dẫn tương đối đọc theo trangHienTai. Không đọc được URL nào: false.
 */
export function laBamDatBan(dich: string | null | undefined, trangHienTai: string | null | undefined): boolean {
  if (typeof dich !== 'string' || typeof trangHienTai !== 'string') return false;
  let hien: URL, toi: URL;
  try { hien = new URL(trangHienTai); toi = new URL(dich.trim(), hien); } catch { return false; }
  if (toi.protocol !== 'https:' && toi.protocol !== 'http:') return false;
  return toi.origin === hien.origin && laDuongDatBan(toi.pathname) && !laDuongDatBan(hien.pathname);
}

/**
 * Thuộc tính đánh dấu nút nhắn tin trỏ tới Trang Facebook (nutNhanTin của TrangDatBan, TrangTuyenDung, FormUngTuyen;
 * dòng Facebook của TrangDenBeeftown; "Nhắn qua Facebook" của TroLyTrang). Chỉ đổi nghĩa của link Facebook: trên link
 * email (nutNhanTin khi Trang chưa có Facebook) thì không làm gì.
 */
export const THUOC_TINH_NHAN_TIN = 'data-nhan-tin';

/**
 * Sự kiện GA4 của một link được bấm: tel: → bam_goi; zalo.me → bam_zalo; m.me, messenger.com → bam_messenger; link
 * Facebook là nút nhắn tin (nutNhanTin = link mang THUOC_TINH_NHAN_TIN) → bam_messenger; Google Maps (maps.app.goo.gl,
 * goo.gl/maps, maps.google.com, google.com/maps, google.com.vn/maps) → bam_chi_duong; trang Đặt bàn cùng máy chủ với
 * trangHienTai (laBamDatBan) → bam_dat_ban. Link khác (Facebook để theo dõi, email, link trong trang): null — GA4 tự
 * đếm link ra ngoài bằng đo lường nâng cao. Máy chủ so như suKienCuaLink của meta-pixel.ts: đúng tên hoặc tên con
 * (chat.zalo.me), không bao giờ "zalo.me.example.com". Không có trangHienTai thì không bao giờ ra bam_dat_ban.
 */
export function suKienGa4CuaLink(href: string | null | undefined, nutNhanTin = false, trangHienTai?: string | null):
  Exclude<SuKienGa4, 'generate_lead'> | null {
  if (typeof href !== 'string') return null;
  const lien = href.trim();
  if (/^tel:/i.test(lien)) return 'bam_goi';
  if (laBamDatBan(lien, trangHienTai)) return 'bam_dat_ban';
  let u: URL;
  try { u = new URL(lien); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const may = u.hostname.toLowerCase();
  const thuoc = (ten: string) => may === ten || may.endsWith('.' + ten);
  if (thuoc('zalo.me')) return 'bam_zalo';
  if (thuoc('m.me') || thuoc('messenger.com')) return 'bam_messenger';
  if (nutNhanTin && (thuoc('facebook.com') || thuoc('fb.com'))) return 'bam_messenger';
  const duongMaps = /^\/maps(\/|$)/i.test(u.pathname);
  if (thuoc('maps.app.goo.gl') || thuoc('maps.google.com')) return 'bam_chi_duong';
  if (duongMaps && (may === 'goo.gl' || may === 'google.com' || may === 'www.google.com' || may === 'google.com.vn' || may === 'www.google.com.vn')) {
    return 'bam_chi_duong';
  }
  return null;
}

/**
 * Sự kiện GA4 khi gửi một form: form GET tới trang Đặt bàn (thanh hỏi bàn nhanh ở màn đầu trang chủ) → bam_dat_ban,
 * như bấm link Đặt bàn. Form POST (form đặt bàn thật, đã có generate_lead), form tới trang khác: null.
 */
export function suKienGa4CuaForm(action: string | null | undefined, method: string | null | undefined,
  trangHienTai: string | null | undefined): 'bam_dat_ban' | null {
  if (String(method ?? 'get').trim().toLowerCase() !== 'get') return null;
  return laBamDatBan(action, trangHienTai) ? 'bam_dat_ban' : null;
}

/** Những gì guiSuKienGa4 đọc từ trình duyệt — kiểm thử truyền một bản giả. */
export interface MoiTruongGa4 {
  gtag?: unknown;
  sessionStorage?: Pick<Storage, 'getItem' | 'setItem'>;
}

const moiTruongGa4That = () => globalThis as unknown as MoiTruongGa4;

/**
 * Gửi một sự kiện của Beeftown tới GA4, chỉ tới GA4 (send_to), không tham số nào khác. Trả về true khi đã gọi gtag. Không
 * bao giờ ném lỗi: gtag không có (trang 404, khối mã gốc chưa chạy) hay ném lỗi thì trả false và trang chạy tiếp. gtag.js
 * bị chặn thì lệnh chỉ nằm trong dataLayer, không gọi mạng.
 */
export function guiSuKienGa4(ten: SuKienGa4, mt: MoiTruongGa4 = moiTruongGa4That()): boolean {
  try {
    const gtag = mt.gtag;
    if (typeof gtag !== 'function') return false;
    gtag('event', ten, { send_to: MA_GA4 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Gửi chuyển đổi đặt bàn tới Google Ads, chỉ tới hành động đặt bàn (send_to), không tham số nào khác — không giá trị,
 * không transaction_id. Trả về true khi đã gọi gtag. Không bao giờ ném lỗi, như guiSuKienGa4.
 */
export function guiChuyenDoiDatBan(mt: MoiTruongGa4 = moiTruongGa4That()): boolean {
  try {
    const gtag = mt.gtag;
    if (typeof gtag !== 'function') return false;
    gtag('event', 'conversion', { send_to: NHAN_CHUYEN_DOI_DAT_BAN });
    return true;
  } catch {
    return false;
  }
}

/**
 * Khóa sessionStorage giữ các lượt đã gửi của guiSuKienGa4MotLan và guiChuyenDoiDatBanMotLan (theo thẻ trình duyệt). Tên
 * giữ như cũ để lượt đã gửi trước bản này vẫn được nhớ.
 */
export const KHOA_GA4_DA_GUI = 'bt-ga4-da-gui';

/** Gọi gui() một lần cho mỗi lượt trong thẻ trình duyệt này; ghi lượt vào KHOA_GA4_DA_GUI khi gui() trả true. */
function motLan(luot: string, gui: () => boolean, mt: MoiTruongGa4): boolean {
  let daGui: string[] = [];
  try {
    const s = mt.sessionStorage?.getItem(KHOA_GA4_DA_GUI);
    const d: unknown = s ? JSON.parse(s) : [];
    if (Array.isArray(d)) daGui = d.filter((x): x is string => typeof x === 'string');
  } catch { /* không đọc được: như chưa gửi lượt nào */ }
  if (daGui.includes(luot)) return false;
  const daGoi = gui();
  if (daGoi) {
    try { mt.sessionStorage?.setItem(KHOA_GA4_DA_GUI, JSON.stringify([...daGui, luot].slice(-20))); } catch { /* không giữ được thì thôi */ }
  }
  return daGoi;
}

/**
 * Gửi sự kiện một lần cho mỗi khóa trong thẻ trình duyệt này (generate_lead: mã đặt bàn) — cùng lý do với
 * guiSuKienMotLan của meta-pixel.ts: bấm Back về trang "đã nhận" thì script chạy lại. Khóa không bao giờ tới Google.
 * Bộ nhớ bị chặn thì gửi như guiSuKienGa4. Trả về true khi lần này đã gọi gtag.
 */
export function guiSuKienGa4MotLan(ten: SuKienGa4, khoa: string, mt: MoiTruongGa4 = moiTruongGa4That()): boolean {
  return motLan(`${ten}:${khoa}`, () => guiSuKienGa4(ten, mt), mt);
}

/**
 * Chuyển đổi đặt bàn một lần cho mỗi mã đặt bàn trong thẻ trình duyệt này (như guiSuKienGa4MotLan) — Google Ads đếm
 * "Một" mỗi lượt bấm quảng cáo, nhưng tải lại trang "đã nhận" không được gửi thêm. Mã không bao giờ tới Google.
 */
export function guiChuyenDoiDatBanMotLan(maDatBan: string, mt: MoiTruongGa4 = moiTruongGa4That()): boolean {
  return motLan(`ads_dat_ban:${maDatBan}`, () => guiChuyenDoiDatBan(mt), mt);
}
