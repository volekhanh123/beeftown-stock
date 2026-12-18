/**
 * SỔ NGUỒN KHÁCH TRONG THẺ TRÌNH DUYỆT (Khánh 18/12/2026: "Duyệt, làm PR" cho đề xuất A của audit giữ nguồn khách,
 * GEO_TRACKING\DE_XUAT_PHASE2_2026-12-18\08_AUDIT_NGUON_KHACH_DatBan.md; database: migration 0135).
 *
 * Trước đây trang Đặt bàn chỉ chép utm_* của CHÍNH địa chỉ của nó vào form: khách vào trang chủ, thực đơn, bài viết
 * trước rồi mới bấm Đặt bàn, hay đổi ngôn ngữ, thì database ghi trống; trang dẫn tới không được lưu ở đâu.
 *
 * GHI (layouts/Trang.astro gọi ghiLuotVao() ở mỗi trang công khai, lúc mở trang):
 *   · địa chỉ có utm_source / utm_medium / utm_campaign → nguồn đó, cách "utm";
 *   · không utm nhưng trang dẫn tới (document.referrer) là trang NGOÀI → tên miền trang đó (bỏ "www."), medium
 *     "referral", cách "referrer". Chỉ tên miền: không đường dẫn, không chuỗi tìm kiếm;
 *   · không có cả hai (gõ thẳng, bookmark, ứng dụng bỏ referrer, đi giữa các trang của beeftown.vn, về từ cổng
 *     thanh toán VNPay) → KHÔNG ghi gì:
 *     lượt trực tiếp không bao giờ đè nguồn đã có, và không bao giờ bị đoán thành AI hay kênh nào khác.
 *   Sổ nằm ở sessionStorage, khóa 'bt-nguon': { dau, gan } — nguồn ĐẦU TIÊN của thẻ (ghi một lần) và nguồn GẦN NHẤT.
 *   Mất khi đóng thẻ; không cookie; không gửi tới GA4, Meta hay Google (trang Quyền riêng tư nói đúng điều này).
 *
 * GỬI (TrangDatBan.astro gọi dienNguonVaoForm(form) lúc khách bấm gửi form hỏi bàn): utm_* là nguồn gần nhất — utm trên
 * địa chỉ trang đặt bàn thắng sổ —, nguon_cach, nguon_dau_*, nguon_dau_cach, trang_gioi_thieu (tên miền trang ngoài của
 * lượt vào gần nhất). Tắt JavaScript: chỉ còn utm_* của địa chỉ như trước (máy chủ dựng ô ẩn, nguon_cach "utm").
 *
 * Xếp nhóm (ChatGPT, Google, Tripadvisor…) làm ở khâu hiện ra (tenNguon, hộp thư /noi-bo/dat-ban), không ở đây.
 *
 * File này không import gì: chạy được cả trong trình duyệt (gói nhỏ), máy chủ và kiểm thử node.
 */

export const KHOA_SO_NGUON = 'bt-nguon';
/** Tối đa 100 ký tự mỗi giá trị nguồn — database cắt cùng mức (0121 cho utm_*, 0135 cho nguon_dau_*). */
export const NGUON_TOI_DA = 100;

export type CachNguon = 'utm' | 'referrer';
export const CACH_NGUON: readonly CachNguon[] = ['utm', 'referrer'];

/** Một lượt vào có nguồn. ref: tên miền trang NGOÀI đã dẫn khách tới ở lượt vào đó (null khi không có). */
export type NguonGhi = {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  cach: CachNguon;
  ref: string | null;
  luc: number;
};
export type SoNguon = { dau: NguonGhi | null; gan: NguonGhi | null };
export const SO_RONG: SoNguon = Object.freeze({ dau: null, gan: null }) as SoNguon;

/** Một giá trị nguồn đã làm sạch: bỏ ký tự điều khiển, cắt khoảng trắng hai đầu, tối đa 100 ký tự; rỗng thì null. */
export function chuNguon(giaTri: unknown): string | null {
  const s = String(giaTri ?? '').replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim();
  // Cắt theo ký tự (code point), không cắt đôi một emoji.
  return [...s].slice(0, NGUON_TOI_DA).join('').trim() || null;
}

/** "utm" / "referrer" giữ nguyên; mọi thứ khác (kể cả hoa thường lẫn lộn, chữ lạ) → null. */
export function chuCach(giaTri: unknown): CachNguon | null {
  return giaTri === 'utm' || giaTri === 'referrer' ? giaTri : null;
}

/**
 * Tên miền của một địa chỉ http(s), chữ thường, bỏ "www." đầu: "https://www.Google.com.vn/search?q=x" → "google.com.vn".
 * Địa chỉ trống, sai, không phải http(s), tên miền có ký tự lạ → null. Không bao giờ trả đường dẫn hay chuỗi tìm kiếm.
 */
export function tenMien(diaChi: unknown): string | null {
  if (typeof diaChi !== 'string' || !diaChi) return null;
  let u: URL;
  try { u = new URL(diaChi); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const h = u.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  return h && h.length <= 253 && /^[a-z0-9.-]+$/.test(h) && !h.startsWith('.') ? h : null;
}

/** Một tên miền đã lưu (ô ẩn trang_gioi_thieu, mục ref của sổ): đúng dạng tenMien trả ra thì giữ, khác → null. */
export function chuTenMien(giaTri: unknown): string | null {
  const s = String(giaTri ?? '').trim();
  return s && tenMien(`https://${s}/`) === s ? s : null;
}

/**
 * Trang ngoài KHÔNG phải nguồn khách: cổng thanh toán VNPay (lib/vnpay.ts) đưa khách mua thịt về lại trang kết quả —
 * coi như đi trong beeftown.vn, không ghi đè nguồn thật của lượt vào.
 */
const KHONG_PHAI_NGUON = /(^|\.)(vnpay\.vn|vnpayment\.vn)$/;

/** Hai tên miền là cùng một trang (bỏ "www." hai bên): beeftown.vn và www.beeftown.vn là một. */
function cungTrang(a: string, b: string) {
  return a.replace(/^www\./, '') === b.toLowerCase().replace(/^www\./, '');
}

/** Nguồn của lượt mở trang `url` với trang dẫn tới `referrer`; không có nguồn thì null. Hàm thuần. */
export function nguonCuaLuotVao(url: URL, referrer: string, luc = Date.now()): NguonGhi | null {
  const source = chuNguon(url.searchParams.get('utm_source'));
  const medium = chuNguon(url.searchParams.get('utm_medium'));
  const campaign = chuNguon(url.searchParams.get('utm_campaign'));
  const mien = tenMien(referrer);
  const ref = mien && !cungTrang(mien, url.hostname) && !KHONG_PHAI_NGUON.test(mien) ? mien : null;
  if (source || medium || campaign) return { source, medium, campaign, cach: 'utm', ref, luc };
  if (ref) return { source: ref, medium: 'referral', campaign: null, cach: 'referrer', ref, luc };
  return null;
}

/** Một mục của sổ đọc từ sessionStorage — ai cũng sửa được sessionStorage, nên làm sạch lại như lượt vào mới. */
function mucHopLe(x: unknown): NguonGhi | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const cach = chuCach(o.cach);
  const source = chuNguon(o.source), medium = chuNguon(o.medium), campaign = chuNguon(o.campaign);
  if (!cach || !(source || medium || campaign)) return null;
  const ref = chuTenMien(o.ref);
  return { source, medium, campaign, cach, ref, luc: typeof o.luc === 'number' && Number.isFinite(o.luc) ? o.luc : 0 };
}

/** Đọc sổ từ chữ JSON đã lưu; hỏng, trống → sổ rỗng. */
export function docSo(chu: string | null | undefined): SoNguon {
  if (!chu) return SO_RONG;
  try {
    const o = JSON.parse(chu) as { dau?: unknown; gan?: unknown } | null;
    const dau = mucHopLe(o?.dau), gan = mucHopLe(o?.gan);
    return dau || gan ? { dau: dau ?? gan, gan: gan ?? dau } : SO_RONG;
  } catch {
    return SO_RONG;
  }
}

const cungNguon = (a: NguonGhi, b: NguonGhi) =>
  a.source === b.source && a.medium === b.medium && a.campaign === b.campaign && a.cach === b.cach;

/**
 * Sổ sau một lượt vào. Không nguồn → sổ y nguyên (trả CHÍNH object cũ). Nguồn đầu tiên ghi một lần; nguồn gần nhất là
 * lượt vào mới nhất có nguồn. Ngoại lệ: utm giống hệt nguồn gần nhất mà lượt này không có trang ngoài dẫn tới — chính
 * nguồn đó được mang tiếp trong beeftown.vn (form hỏi bàn nhanh ở màn đầu chép utm sang /dat-ban, nút ngày, tải lại) —
 * giữ bản cũ, để không mất tên miền trang ngoài của lượt vào thật.
 */
export function ghiVaoSo(so: SoNguon, moi: NguonGhi | null): SoNguon {
  if (!moi) return so;
  if (so.gan && !moi.ref && cungNguon(so.gan, moi)) return so;
  return { dau: so.dau ?? moi, gan: moi };
}

export const O_NGUON_MOI = ['nguon_cach', 'nguon_dau_source', 'nguon_dau_medium', 'nguon_dau_campaign', 'nguon_dau_cach', 'trang_gioi_thieu'] as const;
export type ONguon = 'utm_source' | 'utm_medium' | 'utm_campaign' | (typeof O_NGUON_MOI)[number];

/**
 * Giá trị các ô ẩn nguồn của form hỏi bàn lúc gửi. Hàm thuần.
 *   `form`: ba ô utm_* đang có trên form (máy chủ dựng từ địa chỉ trang, hoặc bản nháp điền lại sau lỗi).
 *   `diaChiCoUtm`: địa chỉ trang đặt bàn mang dù một khóa utm_*.
 * Ô utm trống → nguồn gần nhất của sổ. Ô utm có sẵn → giữ (địa chỉ thắng sổ); cách và tên miền trang ngoài lấy từ sổ khi
 * sổ ghi đúng nguồn đó, không thì cách là "utm" nếu địa chỉ mang utm, còn lại để trống (không rõ, không đoán).
 */
export function oNguonCuaForm(
  so: SoNguon, form: { utm_source: string; utm_medium: string; utm_campaign: string }, diaChiCoUtm: boolean,
): Record<ONguon, string> {
  const ra = {} as Record<ONguon, string>;
  const g = so.gan;
  const coSan = { source: chuNguon(form.utm_source), medium: chuNguon(form.utm_medium), campaign: chuNguon(form.utm_campaign) };
  if (!coSan.source && !coSan.medium && !coSan.campaign) {
    ra.utm_source = g?.source ?? '';
    ra.utm_medium = g?.medium ?? '';
    ra.utm_campaign = g?.campaign ?? '';
    ra.nguon_cach = g?.cach ?? '';
    ra.trang_gioi_thieu = g?.ref ?? '';
  } else {
    ra.utm_source = coSan.source ?? '';
    ra.utm_medium = coSan.medium ?? '';
    ra.utm_campaign = coSan.campaign ?? '';
    const khop = !!g && g.source === coSan.source && g.medium === coSan.medium && g.campaign === coSan.campaign;
    ra.nguon_cach = khop ? g.cach : diaChiCoUtm ? 'utm' : '';
    ra.trang_gioi_thieu = khop ? g.ref ?? '' : '';
  }
  const d = so.dau;
  ra.nguon_dau_source = d?.source ?? '';
  ra.nguon_dau_medium = d?.medium ?? '';
  ra.nguon_dau_campaign = d?.campaign ?? '';
  ra.nguon_dau_cach = d?.cach ?? '';
  return ra;
}

// ---------------------------------------------------------------------------
// Trình duyệt
// ---------------------------------------------------------------------------

function docSoCuaThe(): SoNguon {
  try { return docSo(sessionStorage.getItem(KHOA_SO_NGUON)); } catch { return SO_RONG; }
}

/** Ghi lượt mở trang hiện tại vào sổ. Bộ nhớ bị chặn (chế độ riêng tư) thì thôi, trang không lỗi. */
export function ghiLuotVao(): void {
  try {
    const so = docSoCuaThe();
    const sau = ghiVaoSo(so, nguonCuaLuotVao(new URL(location.href), document.referrer));
    if (sau !== so) sessionStorage.setItem(KHOA_SO_NGUON, JSON.stringify(sau));
  } catch { /* không giữ được thì thôi */ }
}

/** Điền các ô ẩn nguồn của form hỏi bàn ngay trước khi gửi. Ô nào form không có thì bỏ qua. */
export function dienNguonVaoForm(f: HTMLFormElement): void {
  const giaTri = (ten: string) => {
    const o = f.elements.namedItem(ten);
    return o instanceof HTMLInputElement ? o.value : '';
  };
  const thamSo = new URLSearchParams(location.search);
  const diaChiCoUtm = ['utm_source', 'utm_medium', 'utm_campaign'].some(k => thamSo.has(k));
  const ra = oNguonCuaForm(docSoCuaThe(),
    { utm_source: giaTri('utm_source'), utm_medium: giaTri('utm_medium'), utm_campaign: giaTri('utm_campaign') }, diaChiCoUtm);
  for (const [ten, v] of Object.entries(ra)) {
    const o = f.elements.namedItem(ten);
    if (o instanceof HTMLInputElement && o.type === 'hidden') o.value = v;
  }
}

// ---------------------------------------------------------------------------
// Tên hiện cho nhân viên (hộp thư /noi-bo/dat-ban)
// ---------------------------------------------------------------------------

/** Khóa utm_source quen thuộc (không phân biệt hoa thường). */
const TEN_NGUON: Record<string, string> = {
  tiktok: 'TikTok', google: 'Google', facebook: 'Facebook', fb: 'Facebook', instagram: 'Instagram', ig: 'Instagram',
  messenger: 'Messenger', zalo: 'Zalo', youtube: 'YouTube', threads: 'Threads', tripadvisor: 'Tripadvisor',
  chatgpt: 'ChatGPT', perplexity: 'Perplexity', gemini: 'Gemini', copilot: 'Copilot', bing: 'Bing',
};
/** Tên miền (trang dẫn tới, hay utm_source=chatgpt.com) → tên. Đúng thứ tự: gemini.google.com đứng trước google.*. */
const TEN_MIEN: [RegExp, string][] = [
  [/(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/, 'ChatGPT'],
  [/(^|\.)perplexity\.ai$/, 'Perplexity'],
  [/(^|\.)gemini\.google\.com$/, 'Gemini'],
  [/(^|\.)copilot\.microsoft\.com$/, 'Copilot'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/, 'Google'],
  [/(^|\.)facebook\.com$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)tripadvisor\.[a-z.]+$/, 'Tripadvisor'],
  [/(^|\.)zalo\.me$/, 'Zalo'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)youtube\.com$/, 'YouTube'],
  [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)foody\.vn$/, 'Foody'],
];

/** Tên hiện của một utm_source / tên miền: khóa quen, tên miền quen, hay nguyên chữ (đã làm sạch). */
export function tenNguon(goc: string): string {
  const khoa = goc.toLowerCase();
  // Object.hasOwn: ?utm_source=constructor / __proto__ không được lấy thành viên của Object.prototype.
  if (Object.hasOwn(TEN_NGUON, khoa)) return TEN_NGUON[khoa];
  const mien = /^[a-z0-9.-]+\.[a-z]{2,}$/.test(khoa) ? khoa.replace(/^www\./, '') : null;
  return (mien && TEN_MIEN.find(([m]) => m.test(mien))?.[1]) || goc;
}
