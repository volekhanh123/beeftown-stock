/**
 * QUYẾT ĐỊNH CỦA TRANG CÔNG KHAI — nút nào, dẫn đi đâu, địa chỉ nào
 * =================================================================
 * Gom về một chỗ để kiểm thử được, thay vì rải điều kiện trong từng component.
 *
 * Nguyên tắc chung (web/README.md): dữ kiện CHỈ THÊM vào trang. Chưa công bố
 * Facebook thì không có nút Facebook; chưa có Maps thì không có nút Chỉ đường —
 * một nút dẫn tới hư không tệ hơn là không có nút.
 */
import { DIA_CHI_MAN_DAU, DIA_CHI_NHA_HANG, DIA_CHI_PHAN, chu, duongDanTuongUng, type BaThuTieng } from './chu.ts';
import { muaThitVeMo } from './dich-dat-hang.ts';
import { congNgay, homNayVn, laNgayCoThat } from './gio-vn.ts';
import type { NgonNgu, NoiDung } from './noi-dung.ts';

/**
 * Chỉ nhận đường dẫn http(s). Cổng nội dung do người gõ tay: một "javascript:…"
 * hay "data:…" gõ nhầm (hoặc cố ý) không được thành href trên trang công khai.
 */
export function urlAnToan(u: string | null | undefined): string | null {
  if (typeof u !== 'string' || !u.trim()) return null;
  try {
    const x = new URL(u.trim());
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null;
  } catch {
    return null;
  }
}

export interface LienHe {
  facebook: string | null;
  maps: string | null;
  instagram: string | null;
  tiktok: string | null;
  zalo: string | null;
  /** Câu để hiện, như đã công bố (có thể kèm chú thích: "0909 123 456 (Zalo)"). */
  hotline: string | null;
  /** "tel:…" chỉ gồm + và chữ số, lấy từ phần số ở đầu câu đã công bố. */
  goi: string | null;
  /** "mailto:…" — chỉ khi trông đúng là một địa chỉ email. */
  thu: string | null;
}

/**
 * Hotline đã công bố → { câu để hiện, số để gọi }. Câu phải BẮT ĐẦU bằng một số điện
 * thoại (chữ số, dấu cách, + . - ( ), ít nhất 8 chữ số); sau số được phép có chú thích,
 * cách số một dấu cách: "0909 123 456 (Zalo)", "1900 1234 – nhánh 2". Câu không mở đầu
 * bằng số ("gọi 0912…", "tel:…", "<script>…") hay số dính chữ ("0912;rm") thì bỏ hẳn.
 */
function docHotline(giaTri: unknown): { hien: string; so: string } | null {
  if (typeof giaTri !== 'string') return null;
  const cau = giaTri.trim();
  const m = /^(\+?[\d().-]+(?:\s+[\d().-]+)*)(?:\s+\S.*)?$/u.exec(cau);
  if (!m) return null;
  const so = m[1].replace(/[\s().-]/g, '');
  return so.replace(/\D/g, '').length >= 8 ? { hien: cau, so } : null;
}

export function lienHe(nd: NoiDung): LienHe {
  const hotline = docHotline(nd.hotline);
  const email = typeof nd.email_lien_he === 'string' && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(nd.email_lien_he.trim())
    ? nd.email_lien_he.trim() : null;
  return {
    facebook: urlAnToan(nd.facebook_url),
    maps: urlAnToan(nd.google_maps_url),
    instagram: urlAnToan(nd.instagram_url),
    tiktok: urlAnToan(nd.tiktok_url),
    zalo: urlAnToan(nd.zalo_oa_url),
    hotline: hotline?.hien ?? null,
    goi: hotline ? `tel:${hotline.so}` : null,
    thu: email ? `mailto:${email}` : null,
  };
}

/**
 * Link viết đánh giá của Google Business Profile (g.page, lấy từ GBP đã xác minh 23/11/2026). Cố định trong mã: link
 * công khai, không đổi theo công bố nội dung; in ở chân MỌI trang công khai và ở trang Đến Beeftown.
 */
export const LINK_DANH_GIA_GOOGLE = 'https://g.page/r/CYQQxkRqfr6eEBM/review';

/**
 * Khoảng chi tiêu mỗi người, đúng lời Khánh 24/11/2026 ("giá: 300.000–500.000 đ/người") — JSON-LD `priceRange`, một giá trị
 * cho cả ba thứ tiếng. Không nói VAT, đồ uống hay phần gồm trong giá: Khánh chưa nói. Ngoại lệ tương ứng của danh sách chữ cấm:
 * KHOANG_GIA_DA_DUYET (chuoi-cam.js).
 */
export const KHOANG_GIA_MOI_NGUOI = '300.000–500.000 VND';

/**
 * Hai ảnh CHỤP THẬT của quán cho `image` của JSON-LD Restaurant (GEO 23/12/2026): mặt tiền 63 Hồ Tùng Mậu và tủ thịt ở quầy —
 * bản webp 960px đã dựng, đang hiện ở trang Đến Beeftown (lib/anh.ts mat-tien, quay-tu-thit). Dựng lại ảnh mà đổi cỡ thì sửa ở đây.
 */
export const ANH_QUAN_JSON_LD = ['/anh/mat-tien-4x5-960.webp', '/anh/quay-tu-thit-4x3-960.webp'] as const;

/**
 * Số gọi ("tel:0961245124", "tel:+84961245124") → dạng E.164 cho JSON-LD ("+84961245124"). Google và các máy đọc
 * dữ liệu có cấu trúc muốn mã quốc gia; trên trang số vẫn in đúng như đã công bố ("0961 245 124"). Số trong nước bắt đầu
 * bằng 0 thì thay 0 bằng +84; đã có "+" thì giữ. Số không có dạng nào trong hai dạng đó (đầu số tổng đài "1900…") không
 * có dạng E.164 để đoán — trả lại chữ số như đã công bố, đúng như trước đây.
 */
export function soDienThoaiE164(goi: string | null | undefined): string | null {
  if (typeof goi !== 'string' || !goi.startsWith('tel:')) return null;
  const so = goi.slice('tel:'.length);
  const chuSo = so.replace(/\D/g, '');
  if (chuSo.length < 8) return null;
  if (so.startsWith('+')) return `+${chuSo}`;
  if (chuSo.startsWith('84') && chuSo.length >= 11) return `+${chuSo}`;
  if (chuSo.startsWith('0')) return `+84${chuSo.slice(1)}`;
  return so;
}

/** Địa chỉ in trên trang: bản công bố trong /noi-bo nếu có, không thì địa chỉ cố định. */
export function diaChi(nd: NoiDung): string {
  const congBo = typeof nd.dia_chi_hien_thi === 'string' ? nd.dia_chi_hien_thi.trim() : '';
  return congBo || DIA_CHI_NHA_HANG;
}

/**
 * Địa chỉ tách theo dấu phẩy, để in từng cụm không gãy giữa chừng ("Hồ Tùng / Mậu",
 * "Tầng / 3"). Mỗi cụm mang theo dấu phẩy của nó (chu) và khoảng trắng đứng sau (cach):
 * ghép lại là ĐÚNG NGUYÊN VĂN địa chỉ, như diaChi() và JSON-LD in. Cụm dài quá (bản công
 * bố không có dấu phẩy) thì giu = false — để trình duyệt tự xuống dòng, không tràn ngang.
 * Mọi chỗ in địa chỉ theo cụm dùng chung hàm này (một ngưỡng, một cách tách).
 */
export function cumDiaChi(dc: string): { chu: string; cach: string; giu: boolean }[] {
  return [...dc.matchAll(/([^,]*,?)(\s*)/gu)]
    .filter(m => m[0] !== '')
    .map(m => ({ chu: m[1], cach: m[2], giu: m[1].length <= 25 }));
}

/**
 * Địa chỉ không có "Tầng 3" ở đầu — cho chỗ đã in chữ "Tầng 3" đậm ngay trước (menu gọn,
 * màn đầu). Vẫn đi qua diaChi(): bản công bố trong /noi-bo phải tới được MỌI chỗ in địa chỉ,
 * không thì một trang hiện hai địa chỉ khác nhau.
 *
 * Bỏ "Tầng 3" xong mà hết chữ (bản công bố gõ dở: "Tầng 3,") thì trả lại cả bản công bố —
 * dòng địa chỉ không bao giờ rỗng.
 */
export function diaChiSauTang(nd: NoiDung): string {
  const dayDu = diaChi(nd);
  return dayDu.replace(/^\s*tầng\s*3\s*[,·–-]\s*/iu, '') || dayDu;
}

/**
 * Địa chỉ ngắn nhất, cho dòng địa chỉ ở màn đầu trang chủ: sau chữ "Tầng 3" đậm chỉ còn số
 * nhà, tên đường, khu vực, thành phố. Chưa có bản công bố: DIA_CHI_MAN_DAU ("63 Hồ Tùng Mậu, Quận 1 cũ,
 * TP.HCM" — Khánh duyệt 18/12/2026: màn đầu giữ khu vực Quận 1 cũ, địa chỉ đầy đủ ở chỗ khác thì có phường,
 * không có khu vực). Bản công bố trong /noi-bo có ghi phường ("…, phường X, …" hay
 * "…, P. X, …") thì bỏ vế phường đi — dòng đó phải nằm gọn trên điện thoại; khối địa chỉ, chân
 * trang và JSON-LD vẫn in đủ bản công bố.
 *   · Chỉ bỏ khi "phường" mở đầu một vế (đứng sau dấu phẩy): tên đường có chữ "Phường" thì giữ.
 *   · "P." đứng trước một con số là số phòng ("P.301"), không phải phường: giữ. Phường đánh số
 *     thì bản công bố viết đủ chữ "phường 12".
 *   · Bỏ xong mà hết chữ thì trả lại diaChiSauTang() — không bao giờ rỗng.
 */
export function diaChiManDau(nd: NoiDung): string {
  const congBo = typeof nd.dia_chi_hien_thi === 'string' ? nd.dia_chi_hien_thi.trim() : '';
  if (!congBo) return DIA_CHI_MAN_DAU;
  const sauTang = diaChiSauTang(nd);
  return sauTang.replace(/,\s*(?:phường\s+|p\.(?!\s*\d)\s*)[^,]+/iu, '') || sauTang;
}

/**
 * Địa chỉ cho JSON-LD (schema.org PostalAddress). Chưa công bố: tách đúng từ địa chỉ cố
 * định. Có bản công bố: đó là cả một dòng do người gõ, nên để nguyên ở streetAddress và
 * KHÔNG thêm phường / thành phố lần nữa (Google đọc thành địa chỉ lặp).
 *
 * addressLocality là phường: "Phường Sài Gòn" (Khánh xác nhận 12/12/2026, DIA_CHI_PHAN trong
 * lib/chu.ts), viết hoa chữ đầu như một trường riêng. Không có trường quận ("Quận 1 cũ" chỉ in trên
 * trang và thẻ mô tả) vì schema.org không có chỗ cho quận.
 */
export function diaChiCoCauTruc(nd: NoiDung): Record<string, string> {
  const congBo = typeof nd.dia_chi_hien_thi === 'string' ? nd.dia_chi_hien_thi.trim() : '';
  if (congBo) return { '@type': 'PostalAddress', streetAddress: congBo, addressCountry: 'VN' };
  return {
    '@type': 'PostalAddress',
    streetAddress: DIA_CHI_PHAN.duong,
    addressLocality: DIA_CHI_PHAN.phuong.charAt(0).toUpperCase() + DIA_CHI_PHAN.phuong.slice(1),
    addressRegion: DIA_CHI_PHAN.thanhPho,
    addressCountry: 'VN',
  };
}

/**
 * Tọa độ của quán, lấy từ chấm ghim đã xác minh của Google Business Profile (ftid 0x31752fe62229595b:0x9ebe7e6a44c61084,
 * kiểm 23/11/2026 — cùng nơi với link Maps đã công bố). Chỉ dùng cho JSON-LD; không in ra trang.
 */
export const TOA_DO_QUAN = { vido: 10.7718087, kinhdo: 106.7039074 } as const;

/**
 * `geo` của JSON-LD Restaurant (schema.org GeoCoordinates). Cùng cổng với `hasMap`: JSON-LD chỉ khai điều đã công bố,
 * nên chỉ khi chủ đã công bố link Google Maps (khóa google_maps_url của /noi-bo, qua lienHe — link không an toàn thì
 * coi như chưa công bố). Chưa công bố → null, trang không có trường `geo`.
 */
export function toaDoCoCauTruc(nd: NoiDung): Record<string, unknown> | null {
  if (!lienHe(nd).maps) return null;
  return { '@type': 'GeoCoordinates', latitude: TOA_DO_QUAN.vido, longitude: TOA_DO_QUAN.kinhdo };
}

/**
 * JSON để in vào <script type="application/ld+json">. JSON.stringify không thoát "<",
 * nên một mô tả gõ trong /noi-bo có "</script>" sẽ đóng thẻ sớm và phần sau thành HTML.
 * \u003c đọc lại vẫn là "<".
 */
export function jsonTrongScript(duLieu: unknown): string {
  return JSON.stringify(duLieu).replace(/</g, '\\u003c');
}

/**
 * NGÀY KHAI TRƯƠNG (khóa ngay_khai_truong của /noi-bo, nếu chủ có công bố) so với hôm nay (giờ Việt Nam, lib/gio-vn.ts):
 * chỉ để màn đầu chọn "Đón bạn từ <ngày>" hay "Mở cửa từ <ngày>". Trang chạy như một nhà hàng đang hoạt động (Khánh quyết
 * 23/11/2026): không công bố ngày thì không có dòng nào về giai đoạn ra mắt — không câu "đang chuẩn bị đón bạn", không
 * câu "Khai trương …" trong thẻ mô tả.
 *   · chua_co — chưa công bố, hoặc không phải một ngày có thật trên lịch ("2026-02-31", chữ lạ);
 *   · sap_mo  — ngày đó CHƯA tới (mai trở đi);
 *   · da_mo   — ngày đó là hôm nay hoặc đã qua.
 * `homNay` chỉ để kiểm thử.
 */
export function tinhTrangKhaiTruong(nd: NoiDung, homNay: string = homNayVn()): 'chua_co' | 'sap_mo' | 'da_mo' {
  const ngay = nd.ngay_khai_truong;
  const m = typeof ngay === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(ngay) : null;
  if (!ngay || !m || !laNgayCoThat(+m[1], +m[2], +m[3])) return 'chua_co';
  return ngay <= homNay ? 'da_mo' : 'sap_mo';
}

/** Dòng trạng thái ở màn đầu: CHỈ câu chủ đã công bố (dong_trang_thai, bỏ khoảng trắng hai đầu); chưa công bố thì không có dòng. */
export function dongTrangThai(nd: NoiDung): string | null {
  const congBo = typeof nd.dong_trang_thai === 'string' ? nd.dong_trang_thai.trim() : '';
  return congBo || null;
}

/** Form hỏi bàn trên web đang mở (công tắc). Trang /dat-ban còn hỏi lịch trống. */
export function formHoiBanMo(nd: NoiDung): boolean {
  return nd.form_dat_ban_dang_mo === true;
}

/** Có ít nhất một kênh thật để hỏi bàn: form, Facebook, hotline hoặc email. */
export function coKenhHoiBan(nd: NoiDung): boolean {
  const lh = lienHe(nd);
  return formHoiBanMo(nd) || !!(lh.facebook || lh.goi || lh.thu);
}

/**
 * Mô tả (meta description, og:description) của trang hỏi bàn. `moDuoc` là của tinhTrangDatBan()
 * (lib/dat-ban.ts) — form dựng được không: công tắc tắt, chưa nối database, không còn chỗ, đọc lịch
 * hỏng đều là KHÔNG, và khi đó TrangDatBan hiện thẻ "chưa mở". Không dựng được form thì mô tả không
 * hứa "gửi yêu cầu, nhà hàng gọi lại" — kết quả Google và ô xem trước link trên Facebook nói đúng
 * điều trang nói (kiểm site thật 07/10/2026: form đóng mà mô tả vẫn hứa). Lượt vừa gửi xong thì
 * thẻ "đã nhận" thay thẻ "chưa mở", nhưng kết quả đó đến từ cookie của riêng một khách — trình quét
 * link không bao giờ thấy; mô tả theo moDuoc nói đúng tình trạng lúc trang được đọc.
 */
export function moTaTrangHoiBan(ngonNgu: NgonNgu, moDuoc: boolean): string {
  const t = chu(ngonNgu);
  return moDuoc ? t.moTaHoiBan : t.moTaHoiBanChuaMo;
}

/**
 * Mô tả (meta description, og:description) của trang Mua thịt về. `mo` do file vỏ tính: trạng thái trang là 'mo'
 * hoặc 'het_quay' (trang liệt kê gói kèm giá). Chưa mở, chưa nối database hay đọc menu lỗi thì mô tả nói đúng điều
 * trang nói — chưa mở — không hứa gửi đơn (khuôn moTaTrangHoiBan).
 *
 * `traVnpay` (file vỏ truyền `vnpay !== null`): Worker đã cài đủ bí mật VNPay thì trang ghi "Giá gói đã gồm phí giao",
 * "Trả trước qua VNPay", "Quán gọi hẹn giờ giao sau khi bạn trả tiền" — mô tả nói đúng ba điều đó. Chưa cài thì trang
 * ghi quán báo phí giao và gọi xác nhận đơn, và mô tả giữ câu cũ. Mô tả luôn theo điều trang đang nói (rà soát SEO
 * 23/11/2026: câu "quán gọi lại xác nhận tổng tiền, phí giao" từng đi cùng trang ghi giá đã gồm phí giao).
 */
export function moTaTrangMuaThit(ngonNgu: NgonNgu, mo: boolean, traVnpay: boolean = false): string {
  const t = chu(ngonNgu);
  if (!mo) return t.moTaMuaThitChuaMo;
  return traVnpay ? t.moTaMuaThitVnpay : t.moTaMuaThit;
}

export interface Nut {
  url: string;
  chu: string;
  kieu: 'chinh' | 'vien';
}

/**
 * Hai nút của màn hình đầu — thứ bậc theo mức sẵn sàng mở cửa (brief mục 5):
 *  · form hỏi bàn đang mở → "Hỏi bàn" là nút chính, "Khám phá thực đơn" phụ;
 *  · chưa mở → "Khám phá thực đơn" chính; "Hỏi bàn" phụ NẾU có kênh thật để hỏi
 *    (Facebook, hotline, email — trang /dat-ban chỉ khách sang đó), không thì nút
 *    phụ dẫn sang "Đến Beeftown" — đừng bắt khách đi một quãng để đọc lời từ chối.
 */
export function nutMoDau(nd: NoiDung, ngonNgu: NgonNgu): Nut[] {
  const t = chu(ngonNgu);
  const hoiBan = { url: duongDanTuongUng('/dat-ban', ngonNgu), chu: t.datBan };
  const thucDon = { url: duongDanTuongUng('/thuc-don', ngonNgu), chu: t.khamPhaThucDon };
  if (formHoiBanMo(nd)) return [{ ...hoiBan, kieu: 'chinh' }, { ...thucDon, kieu: 'vien' }];
  const phu = coKenhHoiBan(nd)
    ? hoiBan
    : { url: duongDanTuongUng('/den-beeftown', ngonNgu), chu: t.xemDuongLen };
  return [{ ...thucDon, kieu: 'chinh' }, { ...phu, kieu: 'vien' }];
}

/**
 * Mục điều hướng chính, theo thứ tự của brief. Bốn mục; năm khi trang Mua thịt về mở (công tắc hiệu lực của
 * database, dich-dat-hang.ts) — "Mua thịt về" đứng ngay sau "Thực đơn", "Hỏi bàn" vẫn là mục cuối. Không có `nd`
 * (trang không đọc nội dung) thì bốn mục: điều hướng không bao giờ dẫn tới một trang đang "chưa mở".
 */
export function dieuHuong(ngonNgu: NgonNgu, nd?: NoiDung): { url: string; chu: string; duong: string }[] {
  const t = chu(ngonNgu);
  const trangChu = duongDanTuongUng('/', ngonNgu);
  const muc = (duongViet: string, chuMuc: string) => {
    const duong = duongDanTuongUng(duongViet, ngonNgu);
    return { url: duong, chu: chuMuc, duong };
  };
  return [
    { url: `${trangChu}#trai-nghiem`, chu: t.traiNghiem, duong: trangChu },
    muc('/thuc-don', t.thucDon),
    ...(nd && muaThitVeMo(nd) ? [muc('/mua-thit-ve', t.muaThitVe)] : []),
    muc('/den-beeftown', t.denBeeftown),
    muc('/dat-ban', t.datBan),
  ];
}

/**
 * THANH HỎI BÀN NHANH Ở MÀN ĐẦU (KhoiMoDau.astro) — Khánh duyệt 12/11/2026
 * ==========================================================================
 * Khi form hỏi bàn đang mở, màn đầu không chỉ có nút "Hỏi bàn" mà có hai ô chọn: ngày đến và số người.
 * Bấm "Hỏi bàn" là form GET sang /dat-ban?ngay=…&so_khach=…#hb-gio: trang Hỏi bàn mở đúng ngày đó, cuộn
 * tới khung giờ còn trống, ô số người chọn sẵn. Không cần JavaScript. Giờ thì KHÔNG chọn ở màn đầu: khung
 * giờ còn trống đọc từ database ở trang Hỏi bàn — màn đầu không đoán.
 *
 * Ngày: 14 ngày kể từ hôm nay theo giờ Việt Nam (như cacNgayToi của lib/dat-ban.ts): "Hôm nay, 12/11",
 * "Thứ Bảy, 14/11" · "Today, 12 November", "Saturday, 14 November" · "오늘, 11월 12일", "11월 14일 토요일".
 * Tên thứ, tên tháng viết đủ — không viết tắt (Codex rà câu chữ 12/11/2026). Trong 14 ngày tới không có hai
 * ngày trùng ngày-tháng, nên nhãn không cần năm.
 */
export const SO_NGAY_HOI_NHANH = 14;
/** Số người chọn được ở màn đầu — đúng như ô số người của trang Hỏi bàn (1–8; từ 9 người nhắn quán). */
export const SO_KHACH_HOI_NHANH = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const SO_KHACH_MAC_DINH = 2;

const THU: BaThuTieng<readonly string[]> = {
  vi: ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
};
const HOM_NAY: BaThuTieng = { vi: 'Hôm nay', en: 'Today', ko: '오늘' };
const NGAY_MAI: BaThuTieng = { vi: 'Ngày mai', en: 'Tomorrow', ko: '내일' };
const THANG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const hai = (n: number) => String(n).padStart(2, '0');
/** Nhãn một ngày: `ten` là "Hôm nay" / "Ngày mai" hoặc tên thứ; `thu` là tên thứ (tiếng Hàn in sau ngày). */
const VIET_NGAY: BaThuTieng<(ten: string, thu: string, ngay: number, thang: number, dacBiet: boolean) => string> = {
  vi: (ten, _thu, ngay, thang) => `${ten}, ${hai(ngay)}/${hai(thang)}`,
  en: (ten, _thu, ngay, thang) => `${ten}, ${ngay} ${THANG_EN[thang - 1]}`,
  ko: (ten, thu, ngay, thang, dacBiet) => (dacBiet ? `${ten}, ${thang}월 ${ngay}일` : `${thang}월 ${ngay}일 ${thu}`),
};

export interface NgayChon { iso: string; chu: string; }

/** 14 ngày chọn được ở màn đầu, ngày đầu là hôm nay theo giờ Việt Nam. `homNay` chỉ để kiểm thử. */
export function ngayHoiNhanh(ngonNgu: NgonNgu, homNay: string = homNayVn()): NgayChon[] {
  return Array.from({ length: SO_NGAY_HOI_NHANH }, (_, i) => {
    const iso = congNgay(homNay, i);
    const [nam, thang, ngay] = iso.split('-').map(Number);
    // Thứ tính trên lịch (UTC của chính ngày đó), không qua múi giờ của máy chủ.
    const thu = THU[ngonNgu][new Date(Date.UTC(nam, thang - 1, ngay)).getUTCDay()];
    const ten = i === 0 ? HOM_NAY[ngonNgu] : i === 1 ? NGAY_MAI[ngonNgu] : thu;
    return { iso, chu: VIET_NGAY[ngonNgu](ten, thu, ngay, thang, i < 2) };
  });
}

const NHAN_SO_KHACH: BaThuTieng<(n: number) => string> = {
  vi: n => `${n} người`,
  en: n => (n === 1 ? '1 guest' : `${n} guests`),
  ko: n => `${n}명`,
};
export function nhanSoKhach(n: number, ngonNgu: NgonNgu): string {
  return NHAN_SO_KHACH[ngonNgu](n);
}

/**
 * Số người khách đã chọn ở màn đầu (?so_khach= của trang Hỏi bàn) → số chọn sẵn ở ô số người. Chỉ nhận số
 * nguyên 1–8 viết bằng chữ số; trống, lạ ("4.5", "9", "abc", "1e1") thì về mặc định 2 — ô vẫn như trước.
 */
export function soKhachTuUrl(v: string | null | undefined): number {
  if (typeof v !== 'string' || !/^\d{1,2}$/.test(v.trim())) return SO_KHACH_MAC_DINH;
  const n = Number(v.trim());
  return (SO_KHACH_HOI_NHANH as readonly number[]).includes(n) ? n : SO_KHACH_MAC_DINH;
}

/**
 * THANH ĐIỀU HƯỚNG ĐÁY ĐIỆN THOẠI (DieuHuongDay.astro) — bản mẫu A, Khánh duyệt 07/12/2026
 * ======================================================================================
 * Thay thanh hành động "Đặt bàn / Gọi / Chỉ đường" (12/11/2026) và menu "Danh mục" của đầu trang: dưới 1080px mọi trang
 * dùng layouts/Trang.astro có cùng năm ô, cùng thứ tự — Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán. Mỗi ô là
 * một link thường (chạy không cần JavaScript), luôn có đủ năm ô: năm trang đó luôn dựng được, kể cả khi chưa nối
 * database (trang Mua thịt về khi chưa mở thì nói chưa mở). "Gọi" nằm ở đầu trang, "Chỉ đường" ở trang Đến Beeftown
 * và chân trang.
 *
 * Ô đang xem (`hienTai`): 'page' khi đang ở ĐÚNG trang của ô; 'true' khi đang ở một trang nằm TRONG mục của ô (mục hiện
 * hành, không phải "trang này" — trình đọc màn hình không nói sai tên trang): trang Các phần thịt bò → ô Thực đơn (như
 * bản mẫu tô ô Thực đơn ở trang đó), trang con của Mua thịt về (kết quả thanh toán…) → ô Mua về. Trang khác (chính
 * sách, tuyển dụng, 404) không ô nào được đánh dấu. `duongDan` là
 * đường dẫn của trang như Trang.astro nhận ("/", "/en/menu", "/mua-thit-ve/ket-qua"…).
 */
export type BieuTuongDieuHuong = 'nha' | 'thuc-don' | 'tui' | 'lich' | 'ghim';
export interface MucDieuHuongDay {
  url: string;
  chu: string;
  bieuTuong: BieuTuongDieuHuong;
  hienTai: 'page' | 'true' | undefined;
}

const O_DIEU_HUONG_DAY: { duong: string; khoa: 'trangChu' | 'thucDon' | 'muaVe' | 'datBan' | 'denQuan'; bieuTuong: BieuTuongDieuHuong }[] = [
  { duong: '/', khoa: 'trangChu', bieuTuong: 'nha' },
  { duong: '/thuc-don', khoa: 'thucDon', bieuTuong: 'thuc-don' },
  { duong: '/mua-thit-ve', khoa: 'muaVe', bieuTuong: 'tui' },
  { duong: '/dat-ban', khoa: 'datBan', bieuTuong: 'lich' },
  { duong: '/den-beeftown', khoa: 'denQuan', bieuTuong: 'ghim' },
];

export function dieuHuongDay(ngonNgu: NgonNgu, duongDan: string): MucDieuHuongDay[] {
  const t = chu(ngonNgu);
  // duongDanTuongUng trả trang chủ cho đường dẫn nó không biết (404, trang con): đi một vòng sang tiếng Việt rồi về lại
  // phải ra đúng đường dẫn cũ, không thì đó không phải một trong các trang của thanh — chỉ còn xét trang con của Mua
  // thịt về (/mua-thit-ve/…, /en/buy-meat/…).
  const sach = duongDan.length > 1 ? duongDan.replace(/\/$/, '') : duongDan;
  const duongViet = duongDanTuongUng(sach, 'vi');
  const biet = duongDanTuongUng(duongViet, ngonNgu) === sach;
  const goiMua = duongDanTuongUng('/mua-thit-ve', ngonNgu);
  // Đúng trang của một ô → 'page'; mục chứa trang (không phải chính trang đó) → 'true'.
  const trang = biet ? duongViet : null;
  const muc = sach.startsWith(`${goiMua}/`) ? '/mua-thit-ve' : trang === '/phan-thit-bo' ? '/thuc-don' : null;
  return O_DIEU_HUONG_DAY.map(o => ({
    url: duongDanTuongUng(o.duong, ngonNgu),
    chu: t[o.khoa],
    bieuTuong: o.bieuTuong,
    hienTai: trang === o.duong ? 'page' : muc === o.duong ? 'true' : undefined,
  }));
}
