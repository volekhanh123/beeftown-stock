/**
 * PHÉP ĐO THÀNH PHẦN VÀ KHUNG TRANG — dùng chung cho trinh-duyet.mjs và thu-day-du.mjs
 * =================================================================================
 *
 * Quy tắc thành phần của đợt redesign (PR 2: đầu trang, chân trang, nút, thẻ, câu hỏi thường gặp, ô
 * nhập, biểu tượng, cỡ chữ và lưới) đo NGAY TRÊN TRANG ĐÃ DỰNG, không đọc CSS: một quy tắc CSS viết
 * đúng mà bị quy tắc khác đè thì đọc mã vẫn thấy đúng, còn khách thì thấy sai.
 *
 * page.evaluate(doGiaoDien) chờ trang đứng yên (choDungYen: không đo giữa lúc nút, link đang chuyển màu) rồi đo
 * (doKhiDungYen). Hai hàm chạy TRONG trang nên phải tự đủ: mọi hằng nằm trong thân hàm. Trả về
 * { tên phép đo: [chỗ sai…] } — mảng rỗng là đạt. PHEP_DO ghi tên từng phép đo cho dòng ok(…).
 *
 * PR 3 (trang chủ và thực đơn) thêm bốn phép đo: anh (ảnh và nhãn "Ảnh minh họa"), nhanKhay (thẻ "Cách đọc
 * nhãn khay"), trangChu (màn đầu và các khối của trang chủ), thucDon (trang Thực đơn) — và gỡ hai ngoại lệ
 * PR 2 để lại cho nó: thẻ nhãn khay nay cũng bị đo màu nền, biểu tượng của nhãn món nay cũng 24px.
 * Không còn ngoại lệ nào trong file này.
 */

export const PHEP_DO = {
  vungCham: 'nút, link điều hướng, link chân trang, summary, ô nhập, ô chọn giờ cao ≥ 48px',
  dauTrang: 'đầu trang nền trắng, cao 64px (dưới 1080px) / 80px (từ 1080px), rộng hết cửa sổ; không menu danh mục; điều hướng 15–16px và nút Đặt bàn từ 1080px; logo phụ đỏ chu-beeftown-do ≥ 148px (≥ 176px từ 1080px; dưới 400px: brandmark đỏ dau-bo-do ≥ 48px), đúng tỷ lệ',
  dieuHuongDay: 'thanh điều hướng đáy: dưới 1080px (cả màn thấp) nền trắng, dính đáy, đứng sau chân trang; đúng 5 link, mỗi link biểu tượng 24px + nhãn ≥ 13px nằm trong ô, cao ≥ 48px, không tràn ngang; nhiều nhất một ô đang xem (link tới chính trang này thì là nó, aria-current="page"; ô của mục chứa trang thì "true"), đậm ≥ 700 và có vạch; --cao-dhd đúng chiều cao thanh, scroll-padding-bottom chừa đủ; từ 1080px thì ẩn',
  ngonNgu: 'bộ chọn ngôn ngữ: ở mọi bề rộng một nút quả địa cầu ghi mã VI / EN / KO trên thanh; danh sách đủ 3 thứ tiếng, thứ tiếng đang xem đánh dấu bằng chữ đậm và nét gạch (không chỉ bằng màu)',
  nenTrongBang: 'mọi màu nền (kể cả dải màu background-image và phần tử giả ::before / ::after) thuộc bảng 22/10/2026 và hai nền kem ấm 07/12/2026 của trang công khai; body nền kem ấm FAF4EA, html kem ấm hoặc trong suốt; ô đánh dấu tự vẽ',
  nut: 'nút: bo 4px, đệm ngang 20px, đúng màu theo bề mặt; mỗi nhóm nút một nút chính; nút Thêm của thẻ gói Mua thịt về đỏ chữ trắng, chữ 16px, cao ≥ 48px, chữ nằm trọn trong nút',
  the: 'thẻ: nền trắng hoặc xám nhạt F4, đệm 20px (điện thoại) / 24px, viền mảnh, không bóng đổ; thẻ khác màu nền phía sau hoặc viền tương phản ≥ 1,35 : 1',
  cauHoi: 'câu hỏi thường gặp: mỗi hàng cao ≥ 56px, bấm được trên toàn chiều rộng, có biểu tượng mở/đóng',
  bieuTuong: 'biểu tượng: 24px, nét 1,5px, đỏ trên nền sáng, trắng trên đỏ, trắng hoặc đỏ trên đen, đi kèm nhãn chữ',
  chu: 'chữ và lưới: chỉ Montserrat, chữ chạy 16/24px, h1 32/38 → 48/56px (tiếng Hàn cùng cỡ, dòng 1,28: 32/41 → 48/61px), lề điện thoại clamp(20px, 5vw, 40px) — 20px tới màn 400px, khung ≤ 1200px, khoảng cách khối 48–64 / 72–96px',
  chanTrang: 'chân trang: hai dải đen (dải chính và dải pháp nhân), logo chính trắng logo-ngang-trang ≥ 160px đúng tỷ lệ, không hoa văn chữ, không tem, chữ ≥ 14px, điện thoại chia link 2 cột; nhóm Chính sách đủ 9 link, từ 360px ít nhất 2 cột',
  anh: 'ảnh: ảnh AI nào cũng có nhãn "Ảnh minh họa" nhìn thấy, đọc được — trừ ảnh món của trang Thực đơn (không nhãn trên ảnh, một dòng chung của trang); nhãn của ảnh tách nền không che món (0 điểm ảnh đặc dưới nhãn); không bóng đổ; đúng tỷ lệ khung; không chữ, logo hay phần tử nào đè lên ảnh; mỗi trang nhiều nhất một ảnh tải ngay (màn đầu trang chủ, ô món đầu tiên của Thực đơn)',
  nhanKhay: 'thẻ "Cách đọc nhãn khay": đặt thẳng, không bóng đổ, nền trắng hoặc F4, đủ 5 trường theo thứ tự, chỉ tên trường (không giá trị mẫu), đủ lớn để đọc; logo chính đỏ ≥ 160px đúng tỷ lệ',
  trangChu: 'trang chủ (hướng A, 07/12/2026): đủ 6 khối theo thứ tự, nền kem ấm FAF4EA / EFE5D3, không còn Quầy chọn bò hay Đi cùng nhóm; màn đầu một ảnh thật tải ngay (dải 5:2 dưới 900px, 4:5 cột trái từ 900px), không chữ hay logo trên ảnh, địa điểm → câu chính → dòng dẫn → ô lối tắt (cao ≥ 56px) → dải đặt bàn một nút; tagline đọc đúng một lần; ba bước kết thúc bằng link Các phần thịt bò; cả bữa: không ảnh bữa ăn, không danh sách nhóm món, ô món 6 / 4 / 0 (2 cột dưới 900px, 3 cột từ 900px, ảnh vuông, alt rỗng, nút sau ô trên điện thoại); thẻ nhãn khay và câu hỏi gấp sẵn',
  thucDon: 'thực đơn (bản mẫu A, 07/12/2026): các khối theo thứ tự Giá bò (khi đọc được giá: thẻ trắng, mỗi hàng ảnh khay, tên, giá) → nhóm món → Bộ sốt → Đồ uống → Bò tại quầy (khối cuối, thẻ trắng có thẻ đọc nhãn khay, không giá, không ảnh); hàng chip "Các phần của thực đơn" dính dưới đầu trang, mỗi chip một khối theo đúng thứ tự, cao ≥ 48px, nhiều nhất một chip aria-current; lưới món 2 cột dưới 768px, 3 cột tới 1080px, 4 cột từ 1080px, ô ảnh vuông, chữ không tràn; Bộ sốt là hàng có ảnh nhỏ vuông ≥ 56px; Đồ uống chỉ chữ, không ảnh; giá chỉ trong <span data-tien> dạng "239.000 đ"; có ảnh món minh họa thì đúng một dòng "Ảnh món là ảnh minh họa." (không có thì không dòng nào); không dòng VAT',
  oForm: 'form: nhãn, ô nhập, ô chọn, nút không đè lên nhau',
  logoDungNen: 'logo bộ 21/10/2026 đúng bản cho nền (bản trắng trên đen / đỏ, bản đỏ / đen trên nền sáng), không đặt trên ảnh, không kéo giãn; lockup ≥ 160px, brandmark ≥ 48px; không còn hình của bộ cũ (lớp nen-van-mo, net, trang-tri, net-goc; nền hay mặt nạ trỏ /thuong-hieu/)',
};

/**
 * CHỜ TRANG ĐỨNG YÊN — chạy TRONG trang (page.evaluate), tự đủ. doGiaoDien chờ bằng hàm này ngay trước khi đo; phép
 * thử nào tự đọc màu ngay sau khi bấm (ô chọn giờ vừa chọn, câu lỗi vừa hiện) thì gọi page.evaluate(choDungYen) trước.
 *
 * Nút, link, ô chọn của trang công khai đổi màu bằng chuyển màu (transition 180ms, --nhanh của cong-khai.css). Đọc màu
 * giữa lúc đang chuyển thì được màu nửa chừng, ngoài bảng — rgb(253, 253, 253) là khung hình đầu của nút phụ đổi từ
 * trắng sang xám E2 khi con trỏ vừa tới: phép đo đỏ mà trang không sai (thu-day-du.mjs nhóm 12 khi máy bận, 15/11/2026).
 * Chờ cứng một khoảng cũng không chắc: máy càng bận, chuyển màu càng bắt đầu muộn. Hàm này chờ có điều kiện:
 *   1. Qua hai khung hình. Bố cục đổi dưới con trỏ đứng yên (hộp chọn vừa mở phủ lên chỗ con trỏ, trang vừa cuộn)
 *      thì trình duyệt chỉ tính lại :hover ở khung hình kế tiếp — chuyển màu do việc đó sinh ra chưa có trước khung
 *      hình ấy. Ép bố cục trước, để khung hình đầu tiên đã tính lại được.
 *   2. Hỏi document.getAnimations() (hàm này tự cập nhật kiểu, nên thấy cả chuyển màu vừa sinh ra): còn hoạt cảnh có hồi
 *      kết nào đang chạy (chuyển màu, hoạt cảnh CSS không lặp mãi) thì chờ nó xong (Animation.finished), rồi lại bước 1
 *      — xong chuyển màu này có thể lộ ra chuyển màu khác. Hoạt cảnh lặp mãi không có hồi kết nên không chờ.
 * Đồng hồ là hoạt cảnh rỗng (không keyframe — không đổi gì trên trang), không phải requestAnimationFrame hay setTimeout:
 * trong page.evaluate của trang TẮT JavaScript (trinh-duyet.mjs nhóm 5) hai thứ đó không bao giờ chạy, còn
 * Animation.finished vẫn về. Hạn 5 giây — gần ba mươi lần một lần chuyển màu. Trả về [] khi trang đã đứng yên; quá hạn
 * thì trả về các hoạt cảnh còn chạy (chuỗi 'không có khung hình mới' nếu trang không vẽ khung hình nào) — doGiaoDien ghi
 * chúng thành chỗ sai ở MỌI phép đo, nên trang chưa đứng yên không bao giờ đạt, mà các kiểm tra sau vẫn chạy tiếp.
 */
export async function choDungYen() {
  const HAN_MS = 5000, TEN = 'choDungYen';
  const goc = document.documentElement;
  const dongHo = ms => Object.assign(goc.animate([], { duration: ms }), { id: TEN });
  const han = dongHo(HAN_MS);
  // finally hủy đồng hồ hạn — finished của nó bị từ chối (AbortError): coi như hết hạn, không để lỗi đó lọt ra ngoài.
  const hetHan = han.finished.then(() => true, () => true);
  /** true nếu tới hạn trước khi `viec` xong. */
  const quaHan = viec => Promise.race([viec.then(() => false), hetHan]);
  try {
    // Hai khung hình chỉ cần ở lượt đầu: chuyển màu xong không đổi bố cục, nên không sinh :hover mới phải chờ tính lại.
    goc.getBoundingClientRect();
    if (await quaHan(dongHo(1).finished) || await quaHan(dongHo(1).finished)) return ['không có khung hình mới'];
    for (;;) {
      const dangChay = document.getAnimations().filter(a => a.id !== TEN && a.playState === 'running'
        && a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime));
      if (!dangChay.length) return [];
      if (await quaHan(Promise.allSettled(dangChay.map(a => a.finished)))) return dangChay;
    }
  } finally {
    han.cancel();
  }
}

/**
 * Mọi phép đo, đồng bộ — chạy trong trang ngay sau choDungYen (doGiaoDien ở cuối file ghép hai hàm). `conChay`: thứ
 * choDungYen trả về; không rỗng thì mọi phép đo ghi thêm một chỗ sai "trang chưa đứng yên" (mô tả bằng moTa bên dưới).
 */
function doKhiDungYen(conChay = []) {
  const RONG = innerWidth;
  const DIEN_THOAI = RONG < 600, MAY_TINH = RONG >= 1024;
  // Lề hai bên của khung trang — chép tay từ THIET-KE.md mục 4 (`--le`): clamp(20px, 5vw, 40px). Tới màn 400px
  // là 20px (điện thoại thường); từ đó lề lớn dần theo 5 % bề rộng (430px: 21,5px; 599px: 30px), tới 40px ở 800px.
  const LE = Math.min(40, Math.max(20, RONG * 0.05));
  const NGON_NGU = document.documentElement.lang;
  const hien = el => {
    const k = el.getBoundingClientRect();
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && k.width > 0 && k.height > 0;
  };
  const moTa = el => {
    const chu = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const lop = typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
    return `<${el.tagName.toLowerCase()}${lop}>${chu ? ` «${chu}»` : ''}`;
  };
  const so = v => parseFloat(v) || 0;
  const mau = s => {
    const m = /^rgba?\(([^)]+)\)$/.exec(String(s).trim());
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    const [r, g, b] = p.slice(0, 3).map(Number);
    const a = p[3] === undefined ? 1 : p[3].endsWith('%') ? parseFloat(p[3]) / 100 : Number(p[3]);
    return [r, g, b, a].some(Number.isNaN) ? null : { r, g, b, a };
  };
  const bo = c => (c ? `${c.r},${c.g},${c.b}` : '');
  // Bảng màu của trang công khai (THUONG-HIEU.md mục 1 và 4): bảng 22/10/2026 cùng màu pha màn hình 25/10/2026 —
  // chép tay, KHÔNG đọc CSS của trang. VIEN_O, CHU_PHU là màu viền / chữ, không phải màu nền: BANG (màu nền được
  // phép) không có hai màu đó — danh sách cho phép chỉ được bớt.
  const TRANG = '255,255,255', NEN_NHAT = '244,244,244', VACH = '226,226,226';
  // Hai nền kem ấm, CHỈ trang công khai (Khánh duyệt 07/12/2026, "Giữ nhận diện, làm ấm hơn"): nền trang và khối phụ.
  const KEM_AM = '250,244,234', KEM_AM_SAU = '239,229,211';
  const DO = '189,0,0', DO_DAM = '143,0,0', DEN = '0,0,0';
  const VIEN_O = '118,118,118', CHU_PHU = '85,85,85';
  const BANG = new Set([TRANG, NEN_NHAT, VACH, KEM_AM, KEM_AM_SAU, DO, DO_DAM, DEN]);
  const NEN_SANG = new Set([TRANG, NEN_NHAT, VACH, KEM_AM, KEM_AM_SAU]);
  const NEN_DO = new Set([DO, DO_DAM]);
  const NEN_TOI = new Set([DEN]);
  // Tỷ lệ viewBox của bộ logo 21/10/2026 — chép tay (hàm chạy trong trang, không đọc được file);
  // test-cong-khai-giao-dien.mjs nhóm 7 gác ba hằng này với viewBox của file thật.
  const TI_LE_LOGO = { 'logo-ngang': 579 / 131, 'chu-beeftown': 430 / 61, 'dau-bo': 177 / 169 };
  // Bề rộng tối thiểu: lockup (logo-ngang-*) 160px, brandmark (dau-bo-*) 48px là luật giữ từ bộ 09/10/2026 (guideline
  // 21/10/2026 không ghi cỡ tối thiểu). Logo phụ (chu-beeftown-*) là tài sản mới: 148px, 176px từ màn 1080px — đủ một
  // ô đầu bò khoảng trống trong thanh đầu trang 64 / 80px (guideline trang 3). Ngưỡng mới cho tài sản mới, không hạ 160.
  const LOCKUP_TOI_THIEU = 160, BRANDMARK_TOI_THIEU = 48, LOGO_PHU_TOI_THIEU = RONG >= 1080 ? 176 : 148;
  /** Tên gốc của một file logo (logo-ngang, chu-beeftown, dau-bo) và bản màu (do, den, trang); không phải logo → null. */
  const logoCua = src => {
    const m = /\/thuong-hieu\/(logo-ngang|chu-beeftown|dau-bo)-(do|den|trang)\.svg(?:$|[?#])/.exec(src ?? '');
    return m ? { goc: m[1], ban: m[2] } : null;
  };
  /** Màu nền gần như đặc đầu tiên phía sau một phần tử (nền nhuộm nhạt thì đi tiếp lên trên). */
  const nenSau = el => {
    for (let e = el; e; e = e.parentElement) {
      const c = mau(getComputedStyle(e).backgroundColor);
      if (c && c.a >= 0.5) return bo(c);
    }
    return '';
  };
  /** Độ sáng tương đối và tỷ lệ tương phản theo WCAG 2.2; màu là [r, g, b] 0–255. */
  const doSang = ([r, g, b]) => {
    const k = [r, g, b].map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
  };
  const tuongPhan = (a, b) => {
    const [sang, toi] = [doSang(a), doSang(b)].sort((x, y) => y - x);
    return (sang + 0.05) / (toi + 0.05);
  };
  // Viền thẻ nhạt nhất còn coi là "nhìn thấy": ngưỡng 1,35 : 1 giữ từ bảng 09/10/2026 (khi đó vạch than 16 % trên
  // thẻ kem cho 1,40 : 1). Không lấy 3 : 1 của WCAG 1.4.11: mức đó dành cho ranh giới của thứ bấm được (ô nhập —
  // viền --vien-o 4,54 : 1); thẻ chỉ gom nội dung. Với bảng 22/10/2026, vạch E2 trên trắng chỉ 1,30 : 1 — dưới
  // ngưỡng: thẻ trắng không được đặt trên nền trắng; .the trên nền trắng là F4 (khác nền phía sau).
  const VIEN_THE_TOI_THIEU = 1.35;
  const beMat = el => {
    const b = el.closest('.be-do, .be-toi, .be-kem, .be-kem-sau, .be-kem-dam, .be-trang');
    return !b ? 'sang' : b.classList.contains('be-do') ? 'do' : b.classList.contains('be-toi') ? 'toi' : 'sang';
  };
  const moi = chon => [...document.querySelectorAll(chon)];
  const kq = {};

  // --- 1. Vùng chạm ---------------------------------------------------------------------------
  const CHAM = [
    '.nut', 'nav a', 'footer a', '.doi-ngon-ngu', 'summary', '.lien-ket', '.dt-logo', '.kmd-dia-chi', '[role="tab"]',
    'button', 'select', 'textarea', 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])',
    '.hb-chip-o', '.hb-chon-ngay', '.o-chon', '.hb-dong-y',
  ].join(', ');
  // Nút / link "phủ cả thẻ" (::after tuyệt đối, inset 0 — vd. nút mở tấm chi tiết của ô món ThucDonO): vùng chạm là
  // cả khối chứa ::after (offsetParent), không phải hộp chữ của nút.
  const vungChamCua = el => {
    const sau = getComputedStyle(el, '::after');
    const phu = sau.content !== 'none' && sau.position === 'absolute' && ['top', 'right', 'bottom', 'left'].every(c => sau[c] === '0px');
    return (phu && el.offsetParent ? el.offsetParent : el).getBoundingClientRect();
  };
  kq.vungCham = moi(CHAM)
    .filter(el => hien(el) && !el.closest('[aria-hidden="true"], .bo-qua'))
    .filter(el => vungChamCua(el).height < 47.5)
    .map(el => `${moTa(el)} cao ${vungChamCua(el).height.toFixed(1)}px`);

  // --- 2. Đầu trang -----------------------------------------------------------------------------
  kq.dauTrang = [];
  const dau = document.querySelector('header.dau-trang');
  if (!dau) kq.dauTrang.push('không có <header class="dau-trang">');
  else {
    const cao = dau.getBoundingClientRect().height;
    const mong = RONG >= 1080 ? 80 : 64;
    if (Math.abs(cao - mong) > 0.6) kq.dauTrang.push(`cao ${cao.toFixed(1)}px, cần ${mong}px`);
    // Đầu trang trắng từ 07/12/2026 (bản mẫu A Khánh duyệt; trước đó đen).
    if (bo(mau(getComputedStyle(dau).backgroundColor)) !== TRANG) kq.dauTrang.push(`nền ${getComputedStyle(dau).backgroundColor}, cần trắng`);
    // Thanh rộng hết bề ngang cửa sổ (trừ thanh cuộn thật nếu có). Hẹp hơn nghĩa là trang đang chừa một dải
    // trống bên phải: scrollbar-gutter: stable làm Chromium chừa 15px cả khi không có thanh cuộn nào chiếm
    // chỗ (trình duyệt của kiểm thử và của máy chụp ảnh) — mọi ảnh chụp có một dải trắng thừa, mọi phép đo lệch 15px.
    const rongDau = dau.getBoundingClientRect().width;
    if (Math.abs(rongDau - document.documentElement.clientWidth) > 0.5) {
      kq.dauTrang.push(`thanh rộng ${rongDau.toFixed(1)}px trong cửa sổ ${document.documentElement.clientWidth}px — trang đang chừa một dải trống bên phải`);
    }
    // Thanh trắng cao 64 / 80px: logo phụ ĐỎ (chữ BEEFTOWN, không tagline — tagline của lockup quá nhỏ ở cỡ này),
    // rộng ≥ 148px (≥ 176px từ 1080px) để chừa đủ khoảng trống guideline. Thanh chỉ được đổi sang brandmark đỏ
    // (đầu bò, ≥ 48px — luật giữ từ bộ 09/10/2026) khi màn dưới 400px — không đủ chỗ cạnh nút ngôn ngữ và nút Gọi.
    const logo = [...dau.querySelectorAll('.dt-logo img')].filter(hien);
    if (logo.length !== 1) kq.dauTrang.push(`cần đúng một logo hiện trên thanh, thấy ${logo.length}`);
    else {
      const k = logo[0].getBoundingClientRect();
      const src = logo[0].getAttribute('src') ?? '';
      // Tỷ lệ của bộ logo lấy từ viewBox (TI_LE_LOGO — khung số nguyên tach-logo.mjs ghi, cùng số với thẻ <img>).
      const tiLe = logoCua(src) ? TI_LE_LOGO[logoCua(src).goc]
        : logo[0].naturalWidth && logo[0].naturalHeight ? logo[0].naturalWidth / logo[0].naturalHeight
        : Number(logo[0].getAttribute('width')) / Number(logo[0].getAttribute('height'));
      const laLogoPhu = /\/chu-beeftown-do\.svg$/.test(src);
      if (laLogoPhu && (RONG < 400 || k.width < LOGO_PHU_TOI_THIEU - 0.5)) {
        kq.dauTrang.push(`logo phụ rộng ${k.width.toFixed(1)}px ở màn ${RONG}px — cần ≥ ${LOGO_PHU_TOI_THIEU}px từ 400px (dưới 400px dùng brandmark)`);
      }
      if (!laLogoPhu && (RONG >= 400 || k.width < BRANDMARK_TOI_THIEU - 0.5 || !/\/dau-bo-do\.svg$/.test(src))) {
        kq.dauTrang.push(`từ 400px thanh dùng logo phụ đỏ chu-beeftown-do.svg; dưới 400px là brandmark đỏ dau-bo-do.svg ≥ 48px — thấy ${src} rộng ${k.width.toFixed(1)}px`);
      }
      if (Math.abs(k.width / k.height - tiLe) > 0.03) kq.dauTrang.push(`logo bị kéo giãn: ${k.width.toFixed(1)} × ${k.height.toFixed(1)}`);
    }
    // Menu "Danh mục" bỏ ngày 07/12/2026: dưới 1080px thanh điều hướng đáy thay nó (phép đo dieuHuongDay).
    if (dau.querySelector('.menu-gon, [class^="mg-"], [class*=" mg-"]')) kq.dauTrang.push('đầu trang còn menu danh mục (menu-gon / mg-…)');
    const dieuHuong = [...dau.querySelectorAll('.dt-nav a')].filter(hien);
    const hoiBan = dau.querySelector('.dt-hoi-ban');
    if (RONG >= 1080) {
      if (dieuHuong.length < 3) kq.dauTrang.push(`chỉ ${dieuHuong.length} mục điều hướng hiện trên thanh`);
      for (const a of dieuHuong) {
        const co = so(getComputedStyle(a).fontSize);
        if (co < 15 || co > 16) kq.dauTrang.push(`${moTa(a)} cỡ ${co}px, cần 15–16px`);
      }
      if (!hoiBan || !hien(hoiBan)) kq.dauTrang.push('từ 1080px nút Đặt bàn phải hiện ngay trên thanh');
    } else {
      if (dieuHuong.length) kq.dauTrang.push(`dưới 1080px hàng điều hướng vẫn hiện (${dieuHuong.length} link) — thanh điều hướng đáy thay nó`);
      // Nút "Gọi" (chỉ khi hotline đã công bố): có chữ cạnh biểu tượng, link tel:.
      const goi = dau.querySelector('.dt-goi');
      if (goi && hien(goi) && (!/^tel:/.test(goi.getAttribute('href') ?? '') || !goi.textContent.trim())) kq.dauTrang.push(`${moTa(goi)}: nút Gọi phải là link tel: có chữ`);
    }
  }

  // --- 2b. Thanh điều hướng đáy (DieuHuongDay.astro) ------------------------------------------------
  // Năm ô cố định (Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán), bản mẫu A Khánh duyệt 07/12/2026. Thanh là
  // khung của trang như đầu trang: dính đáy khi cuộn, đứng ngay sau chân trang ở cuối trang (không che chữ nào), và
  // scroll-padding-bottom của <html> chừa đủ chỗ để neo và Tab không dừng dưới nó.
  kq.dieuHuongDay = [];
  const dhd = document.querySelector('nav.dieu-huong-day');
  // Mọi màn dưới 1080px có thanh, kể cả màn thấp (điện thoại xoay ngang — đầu trang ở đó không còn link nào).
  const coThanh = RONG < 1080;
  if (!dhd) kq.dieuHuongDay.push('không có <nav class="dieu-huong-day">');
  else if (!coThanh) {
    if (hien(dhd)) kq.dieuHuongDay.push(`thanh điều hướng đáy hiện ở màn ${RONG} × ${innerHeight}px — chỉ dưới 1080px`);
  } else if (!hien(dhd)) kq.dieuHuongDay.push(`thanh điều hướng đáy không hiện ở màn ${RONG} × ${innerHeight}px`);
  else {
    const sai = c => kq.dieuHuongDay.push(c);
    const cs = getComputedStyle(dhd);
    if (cs.position !== 'sticky' || so(cs.bottom) !== 0) sai(`thanh phải dính đáy (sticky, bottom 0) — thấy ${cs.position}, bottom ${cs.bottom}`);
    if (bo(mau(cs.backgroundColor)) !== TRANG) sai(`nền ${cs.backgroundColor}, cần trắng`);
    if (dhd.parentElement !== document.body) sai('thanh phải là con trực tiếp của <body> (dính theo cả trang)');
    const chanTrang = document.querySelector('footer');
    if (!chanTrang || !(chanTrang.compareDocumentPosition(dhd) & Node.DOCUMENT_POSITION_FOLLOWING)) sai('thanh phải đứng sau chân trang — cuối trang nó không được che chữ của chân trang');
    if (!dhd.getAttribute('aria-label')?.trim()) sai('thanh không có tên (aria-label)');
    const link = [...dhd.querySelectorAll('a')];
    if (link.length !== 5) sai(`cần đúng 5 link, thấy ${link.length}`);
    const kd = dhd.getBoundingClientRect();
    const dem = so(getComputedStyle(document.documentElement).scrollPaddingBottom);
    if (dem < kd.height + 11.5) sai(`scroll-padding-bottom của <html> ${dem}px — cần ≥ chiều cao thanh ${kd.height.toFixed(1)}px + 12px`);
    // --cao-dhd (thanh giỏ Mua thịt về đứng trên nó, scroll-padding-bottom theo nó) phải bằng ĐÚNG chiều cao thật của
    // thanh ở mốc này: đo giá trị đã tính bằng một hộp tạm cao var(--cao-dhd).
    const hopDo = document.createElement('div');
    hopDo.style.cssText = 'position:absolute;visibility:hidden;width:1px;height:var(--cao-dhd)';
    document.body.append(hopDo);
    const caoDhd = hopDo.getBoundingClientRect().height;
    hopDo.remove();
    if (Math.abs(caoDhd - kd.height) > 0.5) sai(`--cao-dhd ${caoDhd}px khác chiều cao thật của thanh ${kd.height.toFixed(1)}px`);
    const hang = dhd.querySelector('ul');
    if (hang && hang.scrollWidth > hang.clientWidth + 0.5) sai(`năm ô tràn ngang (${hang.scrollWidth} > ${hang.clientWidth}px)`);
    for (const a of link) {
      const k = a.getBoundingClientRect();
      const nhan = a.querySelector('span');
      const hinh = a.querySelector('svg');
      if (k.height < 47.5) sai(`${moTa(a)} cao ${k.height.toFixed(1)}px, cần ≥ 48px`);
      if (!nhan || !nhan.textContent.trim() || !hien(nhan)) sai(`${moTa(a)} không có nhãn chữ`);
      else {
        if (so(getComputedStyle(nhan).fontSize) < 13) sai(`${moTa(a)} nhãn cỡ ${getComputedStyle(nhan).fontSize}, cần ≥ 13px`);
        const kn = nhan.getBoundingClientRect();
        if (kn.left < k.left - 0.5 || kn.right > k.right + 0.5 || kn.top < k.top - 0.5 || kn.bottom > k.bottom + 0.5) sai(`${moTa(a)} nhãn tràn ra ngoài ô`);
      }
      if (!hinh) sai(`${moTa(a)} không có biểu tượng`);
      else {
        const kh = hinh.getBoundingClientRect();
        if (Math.abs(kh.width - 24) > 0.5 || Math.abs(kh.height - 24) > 0.5) sai(`${moTa(a)} biểu tượng ${kh.width.toFixed(1)} × ${kh.height.toFixed(1)}px, cần 24px`);
      }
    }
    const dang = link.filter(a => a.hasAttribute('aria-current'));
    const duongNay = location.pathname.length > 1 ? location.pathname.replace(/\/$/, '') : location.pathname;
    const linkNay = link.find(a => new URL(a.href).pathname === duongNay);
    if (dang.length > 1) sai(`${dang.length} ô mang aria-current — nhiều nhất một`);
    if (linkNay && (dang.length !== 1 || dang[0] !== linkNay || linkNay.getAttribute('aria-current') !== 'page')) {
      sai(`trang ${duongNay}: ô ${moTa(linkNay)} phải mang aria-current="page" (và là ô duy nhất)`);
    }
    // Không ô nào là chính trang này: ô được đánh dấu (nếu có) là MỤC chứa trang — aria-current="true", không "page".
    if (!linkNay && dang.length === 1 && dang[0].getAttribute('aria-current') !== 'true') {
      sai(`trang ${duongNay}: ô ${moTa(dang[0])} không phải trang này — aria-current phải là "true", thấy "${dang[0].getAttribute('aria-current')}"`);
    }
    for (const a of dang) {
      const vach = getComputedStyle(a, '::before');
      if (Number(getComputedStyle(a).fontWeight) < 700) sai(`ô đang xem ${moTa(a)} phải đậm ≥ 700`);
      if (vach.content === 'none' || so(vach.height) < 2) sai(`ô đang xem ${moTa(a)} thiếu vạch đánh dấu (không chỉ khác bằng màu)`);
    }
  }

  // --- 3. Bộ chọn ngôn ngữ ----------------------------------------------------------------------
  // Trên thanh (từ 768px): MỘT nút quả địa cầu ghi mã thứ tiếng đang xem (VI / EN / KO), bấm thì thả xuống danh sách
  // ba thứ tiếng (Khánh quyết 23/11/2026). Danh sách đo cả khi đang đóng — thứ tự, mục đang xem, link — vì nội dung
  // của <details> đóng vẫn có kiểu tính được; trong bảng danh mục điện thoại là hàng ba thứ tiếng như trước.
  kq.ngonNgu = [];
  const nutNgonNgu = moi('details.dt-ngon-ngu').filter(hien);
  {
    // Từ 07/12/2026 (menu danh mục điện thoại bỏ) nút ngôn ngữ ở trên thanh ở MỌI bề rộng.
    const tren = nutNgonNgu.filter(d => d.closest('.dt-phai'));
    const nutNN = tren[0]?.querySelector(':scope > summary');
    if (tren.length !== 1 || !nutNN || !hien(nutNN)) kq.ngonNgu.push('nút ngôn ngữ phải hiện ngay trên thanh đầu trang');
    else {
      const ma = nutNN.querySelector('.dt-ma-nn');
      if (!ma || !hien(ma) || ma.textContent.trim() !== NGON_NGU.toUpperCase()) {
        kq.ngonNgu.push(`nút ngôn ngữ phải ghi mã thứ tiếng đang xem «${NGON_NGU.toUpperCase()}» — thấy «${ma?.textContent.trim() ?? ''}»`);
      }
      if (!nutNN.querySelector('svg[viewBox="0 0 24 24"]')) kq.ngonNgu.push('nút ngôn ngữ thiếu biểu tượng quả địa cầu');
    }
  }
  if (moi('ul.dt-ngon-ngu').length) kq.ngonNgu.push('thanh đầu trang còn in ba thứ tiếng liền nhau (ul.dt-ngon-ngu) — từ 23/11/2026 là một nút thả xuống');
  const boChon = nutNgonNgu.map(d => d.querySelector('.dt-nn-bang')).filter(Boolean);
  for (const u of boChon) {
    const muc = [...u.querySelectorAll('.doi-ngon-ngu')];
    const ten = `${moTa(u)}:`;
    if (muc.map(m => m.getAttribute('lang')).join(',') !== 'vi,en,ko') kq.ngonNgu.push(`${ten} cần đủ vi, en, ko theo thứ tự — thấy ${muc.map(m => m.getAttribute('lang')).join(',')}`);
    const dangXem = muc.filter(m => m.getAttribute('aria-current') === 'true');
    if (dangXem.length !== 1 || dangXem[0].getAttribute('lang') !== NGON_NGU) {
      kq.ngonNgu.push(`${ten} cần đúng một mục aria-current="true" mang lang="${NGON_NGU}"`);
      continue;
    }
    const net = m => {
      const cs = getComputedStyle(m);
      const vien = so(cs.borderBottomWidth) >= 2 && (mau(cs.borderBottomColor)?.a ?? 0) > 0;
      return vien || cs.textDecorationLine.includes('underline');
    };
    const dam = m => Number(getComputedStyle(m).fontWeight);
    if (dam(dangXem[0]) < 700) kq.ngonNgu.push(`${ten} thứ tiếng đang xem phải in đậm (font-weight ${dam(dangXem[0])})`);
    if (!net(dangXem[0])) kq.ngonNgu.push(`${ten} thứ tiếng đang xem phải có nét gạch`);
    for (const m of muc.filter(x => x !== dangXem[0])) {
      if (m.tagName !== 'A' || !m.getAttribute('href') || !m.getAttribute('hreflang')) kq.ngonNgu.push(`${ten} ${moTa(m)} phải là link có hreflang`);
      if (dam(m) >= dam(dangXem[0])) kq.ngonNgu.push(`${ten} ${moTa(m)} đậm bằng mục đang xem — không phân biệt được bằng chữ`);
      if (net(m)) kq.ngonNgu.push(`${ten} ${moTa(m)} cũng có nét gạch — không phân biệt được bằng nét`);
    }
    for (const m of muc) if (so(getComputedStyle(m).fontSize) < 14) kq.ngonNgu.push(`${ten} ${moTa(m)} cỡ ${getComputedStyle(m).fontSize}, cần ≥ 14px`);
  }

  // --- 4. Màu nền trong bảng ------------------------------------------------------------------------
  // Nền khách nhìn thấy đến từ ba chỗ: background-color, background-image (dải màu — gradient) và phần tử
  // giả ::before / ::after. Đo cả ba: tô một màu ngoài bảng (kem cũ, trắng ngà, xám lạ) bằng linear-gradient hay
  // bằng một ::before phủ kín thì background-color của phần tử vẫn đúng bảng màu mà khách vẫn thấy màu lạ.
  const nenLa = new Map();
  const ghiNenLa = (chuoi, noi) => { if (!nenLa.has(chuoi)) nenLa.set(chuoi, noi); };
  const xetNen = (cs, noi) => {
    const chuoi = cs.backgroundColor;
    const c = mau(chuoi);
    if (c ? (c.a > 0 && !BANG.has(bo(c))) : chuoi !== 'transparent') ghiNenLa(chuoi, noi);
    const anh = cs.backgroundImage;
    if (!anh || anh === 'none') return;
    // File ảnh và SVG (url(…)) không đo ở đây: màu của SVG thương hiệu kiểm ở test-cong-khai-giao-dien nhóm 3.
    const dai = anh.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, '');
    // Trình duyệt ghi màu đã tính thành rgb(…) / rgba(…); màu ở hệ khác (oklch, lab, color(…)) không so
    // được với bảng màu chép tay nên coi là màu lạ.
    for (const m of dai.match(/(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\([^()]*\)/g) ?? []) {
      const d = mau(m);
      if (d ? (d.a > 0 && !BANG.has(bo(d))) : true) ghiNenLa(`${m} (trong background-image)`, noi);
    }
  };
  // Nền hay mặt nạ trỏ /thuong-hieu/ (hình của bộ cũ đặt bằng CSS) gom ngay trong vòng này — mục 15 đọc lại, khỏi
  // duyệt cả trang và gọi getComputedStyle thêm một lượt.
  const nenTroThuongHieu = [];
  const xetThuongHieu = (cs, noi) => {
    const trong = `${cs.backgroundImage} ${cs.maskImage ?? ''} ${cs.webkitMaskImage ?? ''}`;
    if (/\/thuong-hieu\//.test(trong)) nenTroThuongHieu.push(`${noi.slice(0, 50)}: nền / mặt nạ trỏ ${trong.match(/\/thuong-hieu\/[^"')]+/)?.[0]}`);
  };
  for (const el of [document.documentElement, document.body, ...document.body.querySelectorAll('*')]) {
    if (el !== document.documentElement && !hien(el)) continue;
    const cs = getComputedStyle(el);
    xetNen(cs, moTa(el));
    xetThuongHieu(cs, moTa(el));
    for (const gia of ['::before', '::after']) {
      const csGia = getComputedStyle(el, gia);
      // content none / normal: phần tử giả không được sinh ra.
      if (csGia.content === 'none' || csGia.content === 'normal' || csGia.display === 'none') continue;
      xetNen(csGia, `${moTa(el)}${gia}`);
      xetThuongHieu(csGia, `${moTa(el)}${gia}`);
    }
    if (el.matches('input[type="file"]')) xetNen(getComputedStyle(el, '::file-selector-button'), `${moTa(el)}::file-selector-button`);
  }
  kq.nenTrongBang = [...nenLa].map(([m, el]) => `${m} ở ${el}`);
  // Nền trang công khai là kem ấm từ 07/12/2026 (trước đó trắng, QĐ4 25/10/2026): body nền FAF4EA; html kem ấm hoặc
  // trong suốt (nền của body phủ cả khung nhìn).
  const [nenHtml, nenBody] = [mau(getComputedStyle(document.documentElement).backgroundColor), mau(getComputedStyle(document.body).backgroundColor)];
  if (!nenBody || nenBody.a < 1 || bo(nenBody) !== KEM_AM) kq.nenTrongBang.push(`body nền ${getComputedStyle(document.body).backgroundColor}, cần kem ấm FAF4EA`);
  if (nenHtml && nenHtml.a > 0 && bo(nenHtml) !== KEM_AM) kq.nenTrongBang.push(`html nền ${getComputedStyle(document.documentElement).backgroundColor}, cần kem ấm hoặc trong suốt`);
  // Ô đánh dấu, ô chọn một vẽ kiểu hệ thống thì màu do trình duyệt tự chọn mà getComputedStyle không thấy: ô nào
  // còn hiện ra thì phải là ô tự vẽ (appearance: none) bằng token của bảng.
  for (const o of moi('input[type="checkbox"], input[type="radio"]').filter(hien)) {
    if (o.closest('[aria-hidden="true"]')) continue;
    if (getComputedStyle(o).appearance !== 'none') kq.nenTrongBang.push(`${moTa(o)} name="${o.name}" vẽ kiểu hệ thống`);
  }

  // --- 5. Nút -----------------------------------------------------------------------------------
  kq.nut = [];
  for (const n of moi('.nut').filter(hien)) {
    const cs = getComputedStyle(n);
    const ten = moTa(n);
    if (so(cs.borderTopLeftRadius) !== 4) kq.nut.push(`${ten} bo góc ${cs.borderTopLeftRadius}, cần 4px`);
    const dem = so(cs.paddingLeft);
    if (n.classList.contains('nut-nho') ? dem < 16 : Math.abs(dem - 20) > 0.5) kq.nut.push(`${ten} đệm ngang ${cs.paddingLeft}, cần 20px`);
    if (so(cs.fontSize) < 15) kq.nut.push(`${ten} chữ ${cs.fontSize}, cần ≥ 15px`);
    if (n.getAttribute('aria-busy') === 'true' || n.disabled) continue;
    const be = beMat(n);
    const [nen, chu, vien] = [bo(mau(cs.backgroundColor)), bo(mau(cs.color)), bo(mau(cs.borderTopColor))];
    const nenTrong = (mau(cs.backgroundColor)?.a ?? 0) === 0;
    if (n.classList.contains('nut-chinh')) {
      const mong = be === 'do' ? [TRANG, DO_DAM] : [DO, TRANG];
      if (nen !== mong[0] || chu !== mong[1]) kq.nut.push(`${ten} (nút chính, bề mặt ${be}) nền ${cs.backgroundColor} chữ ${cs.color}`);
    } else if (n.classList.contains('nut-vien')) {
      if (be === 'sang' && (nen !== TRANG || nenTrong || chu !== DO || vien !== DO)) {
        kq.nut.push(`${ten} (nút phụ trên nền sáng) cần nền trắng, chữ và viền đỏ — nền ${cs.backgroundColor} chữ ${cs.color} viền ${cs.borderTopColor}`);
      }
      if (be !== 'sang' && (chu !== TRANG || vien !== TRANG)) {
        kq.nut.push(`${ten} (nút phụ, bề mặt ${be}) cần chữ và viền trắng — chữ ${cs.color} viền ${cs.borderTopColor}`);
      }
      if (so(cs.borderTopWidth) < 1) kq.nut.push(`${ten} (nút phụ) không có viền`);
    }
  }
  // Nút Thêm của thẻ gói trang Mua thịt về (MuaThitThe.astro, 30/12/2026): không mang .nut vì đệm ngang 20px không vừa thẻ hai cột
  // trên điện thoại, nên đo riêng ở đây — vẫn là màu, góc và cỡ chữ của nút chính.
  for (const n of moi('.mtv-them').filter(hien)) {
    const cs = getComputedStyle(n);
    const k = n.getBoundingClientRect();
    const ten = moTa(n);
    if (n.classList.contains('nut')) kq.nut.push(`${ten} (nút Thêm) mang cả lớp .nut`);
    if (so(cs.borderTopLeftRadius) !== 4) kq.nut.push(`${ten} (nút Thêm) bo góc ${cs.borderTopLeftRadius}, cần 4px`);
    if (so(cs.fontSize) !== 16 || Number(cs.fontWeight) !== 700) kq.nut.push(`${ten} (nút Thêm) chữ ${cs.fontSize} đậm ${cs.fontWeight}, cần 16px đậm 700`);
    if (![DO, DO_DAM].includes(bo(mau(cs.backgroundColor))) || bo(mau(cs.color)) !== TRANG) kq.nut.push(`${ten} (nút Thêm) nền ${cs.backgroundColor} chữ ${cs.color}, cần đỏ chữ trắng`);
    if (k.height < 47.5) kq.nut.push(`${ten} (nút Thêm) cao ${k.height.toFixed(1)}px, cần ≥ 48px`);
    for (const c of [...n.children].filter(x => !x.classList.contains('an-chu'))) {
      const kc = c.getBoundingClientRect();
      if (kc.left < k.left - 0.5 || kc.right > k.right + 0.5 || kc.top < k.top - 0.5 || kc.bottom > k.bottom + 0.5) kq.nut.push(`${ten} (nút Thêm): chữ «${c.textContent.trim()}» tràn ra ngoài nút`);
    }
  }
  for (const h of moi('.hang-nut').filter(hien)) {
    const chinh = [...h.querySelectorAll('.nut-chinh')].filter(hien);
    if (chinh.length > 1) kq.nut.push(`nhóm nút có ${chinh.length} nút chính: ${chinh.map(moTa).join(' · ')}`);
  }

  // --- 6. Thẻ -----------------------------------------------------------------------------------
  kq.the = [];
  for (const t of moi('.the, .hb-the, .lt3-gon').filter(hien)) {
    const cs = getComputedStyle(t);
    const ten = moTa(t).slice(0, 60);
    if (cs.boxShadow !== 'none') kq.the.push(`${ten} có bóng đổ ${cs.boxShadow}`);
    if (![TRANG, NEN_NHAT].includes(bo(mau(cs.backgroundColor)))) kq.the.push(`${ten} nền ${cs.backgroundColor}, cần trắng hoặc xám nhạt F4`);
    // Ô món có ảnh — lưới Thực đơn (.the.tdo, bản mẫu A 07/12/2026) và ô món trang chủ (.the.bacn-o, 08/12/2026):
    // ảnh vuông tràn mép trên, nên thẻ đệm 0 và phần chữ (.tdo-chu / .bacn-o-chu) đệm 12px dưới 600px, 16px từ 600px
    // — ô hai cột ở màn 320px chỉ rộng ~132px. Thẻ khác: đệm 20 / 24px. Ô món thiếu phần chữ thì đo chính thẻ (hỏng).
    // Ô gói của khối Mua thịt về trang chủ (.the.mtt-o, U6c 08/12/2026): ảnh 4:3 tràn mép trái, cùng luật ô ảnh. Thẻ gói của
    // trang Mua thịt về (.the.mtv-the, 30/12/2026): ảnh 4:3 tràn mép trên (thẻ rộng hết hàng: mép trái), cùng luật ô ảnh.
    const laO = ['tdo', 'bacn-o', 'mtt-o', 'mtv-the'].some(l => t.classList.contains(l));
    const chuO = laO ? t.querySelector(':scope > .tdo-chu, :scope > .bacn-o-chu, :scope > .mtt-o-chu, :scope > .mtv-the-chu') : null;
    const csDem = chuO ? getComputedStyle(chuO) : cs;
    const mong = laO ? (DIEN_THOAI ? 12 : 16) : DIEN_THOAI ? 20 : 24;
    if (laO && (so(cs.paddingRight) > 0.5 || so(cs.paddingBottom) > 0.5)) kq.the.push(`${ten} (ô có ảnh tràn mép) đệm ${cs.padding} — ảnh tràn mép nên thẻ đệm 0`);
    if (Math.abs(so(csDem.paddingRight) - mong) > 0.5 || Math.abs(so(csDem.paddingBottom) - mong) > 0.5) {
      kq.the.push(`${ten}${laO ? ' phần chữ' : ''} đệm phải ${csDem.paddingRight}, dưới ${csDem.paddingBottom} — cần ${mong}px`);
    }
    const canh = ['Top', 'Right', 'Bottom', 'Left'].filter(c => so(cs[`border${c}Width`]) >= 1 && (mau(cs[`border${c}Color`])?.a ?? 0) > 0);
    if (!canh.length) kq.the.push(`${ten} không có viền hay nét nào tách khỏi nền`);
    // Thẻ phải nhìn ra là thẻ: nền của nó khác nền phía sau, HOẶC có một nét viền đủ rõ trên nền phía sau.
    // Thẻ trắng nằm trên trắng với viền E2 (1,30 : 1) thì mọi số đo khác vẫn đạt mà khách không thấy thẻ.
    const nenThe = mau(cs.backgroundColor);
    const nenNgoai = nenSau(t.parentElement);
    if (nenThe && nenNgoai && bo(nenThe) === nenNgoai) {
      const ngoai = nenNgoai.split(',').map(Number);
      const ro = Math.max(0, ...canh.map(c => {
        const v = mau(cs[`border${c}Color`]);
        // Viền có độ trong vẽ đè lên nền của chính thẻ (background-clip: border-box) — pha ra màu mắt thấy.
        return tuongPhan(['r', 'g', 'b'].map(k => v[k] * v.a + nenThe[k] * (1 - v.a)), ngoai);
      }));
      if (ro < VIEN_THE_TOI_THIEU) {
        kq.the.push(`${ten} cùng màu với nền phía sau (rgb(${nenNgoai})) mà viền chỉ tương phản ${ro.toFixed(2)} : 1 — cần ≥ ${VIEN_THE_TOI_THIEU} : 1 hoặc nền khác nền phía sau`);
      }
    }
  }

  // --- 7. Câu hỏi thường gặp --------------------------------------------------------------------
  kq.cauHoi = [];
  for (const s of moi('.cau-hoi summary').filter(hien)) {
    const k = s.getBoundingClientRect();
    const khung = s.closest('.cau-hoi').getBoundingClientRect();
    if (k.height < 55.5) kq.cauHoi.push(`${moTa(s)} cao ${k.height.toFixed(1)}px`);
    if (k.width < khung.width - 1) kq.cauHoi.push(`${moTa(s)} rộng ${k.width.toFixed(0)}px, khối rộng ${khung.width.toFixed(0)}px`);
    if (![...s.querySelectorAll('svg')].some(hien)) kq.cauHoi.push(`${moTa(s)} không có biểu tượng mở/đóng`);
    if (getComputedStyle(s).cursor !== 'pointer') kq.cauHoi.push(`${moTa(s)} con trỏ không phải bàn tay`);
  }

  // --- 8. Biểu tượng (bộ BieuTuong.astro: lưới 24, nét 1,5) ---------------------------------------
  kq.bieuTuong = [];
  for (const s of moi('svg[viewBox="0 0 24 24"][stroke-width]').filter(hien)) {
    const k = s.getBoundingClientRect();
    const noi = moTa(s.parentElement).slice(0, 50);
    if (Math.abs(k.width - 24) > 0.5 || Math.abs(k.height - 24) > 0.5) {
      kq.bieuTuong.push(`biểu tượng trong ${noi} cỡ ${k.width.toFixed(1)} × ${k.height.toFixed(1)}px, cần 24px`);
    }
    const duong = s.querySelector('path');
    const csD = duong ? getComputedStyle(duong) : null;
    if (!csD || csD.vectorEffect !== 'non-scaling-stroke' || so(csD.strokeWidth) < 1.5 || so(csD.strokeWidth) > 2) {
      kq.bieuTuong.push(`biểu tượng trong ${noi}: nét ${csD?.strokeWidth} (${csD?.vectorEffect}) — cần 1,5–2px không co theo cỡ`);
    }
    const chu = bo(mau(getComputedStyle(s).color));
    const nen = nenSau(s);
    if (NEN_SANG.has(nen) && ![DO, DO_DAM].includes(chu)) kq.bieuTuong.push(`biểu tượng trong ${noi} trên nền sáng màu rgb(${chu}), cần đỏ`);
    if (NEN_DO.has(nen) && chu !== TRANG) kq.bieuTuong.push(`biểu tượng trong ${noi} trên nền đỏ màu rgb(${chu}), cần trắng`);
    // Trên nền đen: trắng, hoặc đỏ (đỏ trên đen 3,16 : 1 — đủ 3 : 1 cho hình mang nghĩa, không đủ cho chữ thường).
    if (NEN_TOI.has(nen) && ![TRANG, DO].includes(chu)) kq.bieuTuong.push(`biểu tượng trong ${noi} trên nền đen màu rgb(${chu}), cần trắng hoặc đỏ`);
    const bam = s.closest('a, button, summary');
    if (bam && !bam.textContent.trim()) kq.bieuTuong.push(`biểu tượng hành động trong ${moTa(bam)} không có nhãn chữ`);
  }

  // --- 9. Chữ và lưới ---------------------------------------------------------------------------
  kq.chu = [];
  const csThan = getComputedStyle(document.body);
  if (csThan.fontSize !== '16px' || csThan.lineHeight !== '24px') kq.chu.push(`chữ chạy ${csThan.fontSize}/${csThan.lineHeight}, cần 16px/24px`);
  const phongLa = new Set();
  const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = di.nextNode(); n; n = di.nextNode()) {
    const el = n.parentElement;
    if (!n.nodeValue.trim() || !el || el.closest('script, style, noscript, template') || !hien(el)) continue;
    const phong = getComputedStyle(el).fontFamily;
    if (!/^["']?Montserrat["']?\s*(,|$)/.test(phong)) phongLa.add(`${moTa(el).slice(0, 40)}: ${phong.slice(0, 40)}`);
  }
  for (const el of moi('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea, button').filter(hien)) {
    const phong = getComputedStyle(el).fontFamily;
    if (!/^["']?Montserrat["']?\s*(,|$)/.test(phong)) phongLa.add(`${moTa(el).slice(0, 40)}: ${phong.slice(0, 40)}`);
  }
  kq.chu.push(...[...phongLa].slice(0, 4).map(p => `phông không phải Montserrat — ${p}`));
  const h1 = document.querySelector('h1');
  if (h1 && hien(h1)) {
    const cs = getComputedStyle(h1);
    const [co, dong] = [so(cs.fontSize), so(cs.lineHeight)];
    const ghi = `h1 ${co.toFixed(1)}/${dong.toFixed(1)}px`;
    // Cỡ chữ h1 như nhau ở cả ba thứ tiếng: 32px tới 390px, 48px từ 1366px, ở giữa chạy đều. Chỉ chiều cao
    // dòng khác: vi / en 1,17 (32/38 → 48/56px); tiếng Hàn 1,28 (32/41 → 48/61px) vì Hangul cao kín ô chữ,
    // dòng 1,17 thì hai dòng chạm nhau (cong-khai.css: .ck:lang(ko) :is(h1, h2, h3)). Không còn ngoại lệ
    // nào cho tiếng Hàn về cỡ chữ.
    const tiLeDong = NGON_NGU === 'ko' ? 1.28 : 1.17;
    const mongDong = c => `${c}/${Math.round(c * tiLeDong)}px`;
    if (RONG <= 390) {
      if (Math.abs(co - 32) > 0.6 || Math.abs(dong - 32 * tiLeDong) > 1) kq.chu.push(`${ghi} — điện thoại cần ${mongDong(32)}`);
    } else if (RONG >= 1366) {
      if (Math.abs(co - 48) > 0.6 || Math.abs(dong - 48 * tiLeDong) > 1) kq.chu.push(`${ghi} — máy tính cần ${mongDong(48)}`);
    } else if (co < 32 || co > 48 || Math.abs(dong / co - tiLeDong) > 0.02) {
      kq.chu.push(`${ghi} — cần cỡ trong khoảng 32–48px, dòng cao ${String(tiLeDong).replace('.', ',')} lần cỡ chữ`);
    }
    for (const h2 of moi('main h2').filter(hien)) {
      if (so(getComputedStyle(h2).fontSize) >= co) kq.chu.push(`${moTa(h2)} cỡ ${getComputedStyle(h2).fontSize} không nhỏ hơn h1 (${co}px)`);
    }
  }
  for (const k of moi('.khung, .khung-hep').filter(hien)) {
    const r = k.getBoundingClientRect();
    if (r.width > 1200.5) kq.chu.push(`${moTa(k).slice(0, 30)} rộng ${r.width.toFixed(0)}px > 1200px`);
    if (DIEN_THOAI && Math.abs(r.left - LE) > 0.6) kq.chu.push(`${moTa(k).slice(0, 30)} lề trái ${r.left.toFixed(1)}px, màn ${RONG}px cần ${LE.toFixed(1)}px (clamp(20px, 5vw, 40px): 20px tới màn 400px)`);
  }
  for (const m of moi('.muc').filter(hien)) {
    const cs = getComputedStyle(m);
    for (const [ten, v] of [['trên', so(cs.paddingTop)], ['dưới', so(cs.paddingBottom)]]) {
      if (v === 0) continue;   // khối nối liền khối trước (đầu trang con + thân)
      if (DIEN_THOAI && (v < 48 || v > 64)) kq.chu.push(`${moTa(m).slice(0, 30)} đệm ${ten} ${v}px, điện thoại cần 48–64px`);
      if (MAY_TINH && (v < 72 || v > 96)) kq.chu.push(`${moTa(m).slice(0, 30)} đệm ${ten} ${v}px, máy tính cần 72–96px`);
    }
  }

  // --- 10. Chân trang -----------------------------------------------------------------------------
  kq.chanTrang = [];
  const chan = document.querySelector('footer');
  if (!chan) kq.chanTrang.push('không có <footer>');
  else {
    if (document.querySelector('.hoa-van-chu')) kq.chanTrang.push('còn hoa văn chữ BEEFTOWN (.hoa-van-chu)');
    const chinh = chan.querySelector('.ct-chinh'), day = chan.querySelector('.ct-day');
    if (!chinh || bo(mau(getComputedStyle(chinh).backgroundColor)) !== DEN) kq.chanTrang.push('dải chính không phải nền đen');
    if (!day || bo(mau(getComputedStyle(day).backgroundColor)) !== DEN) kq.chanTrang.push('dải pháp nhân không phải nền đen');
    const logo = chan.querySelector('img[src$="/thuong-hieu/logo-ngang-trang.svg"]');
    if (!logo || !hien(logo)) kq.chanTrang.push('không thấy logo chính trắng (logo-ngang-trang.svg)');
    else {
      const k = logo.getBoundingClientRect();
      if (k.width < LOCKUP_TOI_THIEU - 0.5 || Math.abs(k.width / k.height - TI_LE_LOGO['logo-ngang']) > 0.03) {
        kq.chanTrang.push(`logo ${k.width.toFixed(1)} × ${k.height.toFixed(1)}px — cần ≥ ${LOCKUP_TOI_THIEU}px (luật giữ từ bộ 09/10/2026), đúng tỷ lệ 579 / 131`);
      }
    }
    if (chan.querySelector('img[src*="tem-tron"]')) kq.chanTrang.push('chân trang còn tem tròn (tem-tron) — một bề mặt một dấu thương hiệu');
    const nho = new Set();
    const diChan = document.createTreeWalker(chan, NodeFilter.SHOW_TEXT);
    for (let n = diChan.nextNode(); n; n = diChan.nextNode()) {
      const el = n.parentElement;
      if (!n.nodeValue.trim() || !el || el.closest('[aria-hidden="true"], .an-chu') || !hien(el)) continue;
      if (so(getComputedStyle(el).fontSize) < 14) nho.add(`«${n.nodeValue.trim().slice(0, 30)}» ${getComputedStyle(el).fontSize}`);
    }
    kq.chanTrang.push(...[...nho].slice(0, 4).map(c => `chữ dưới 14px: ${c}`));
    const cot = [...chan.querySelectorAll('nav.ct-cot')].filter(hien);
    if (cot.length !== 2) kq.chanTrang.push(`cần 2 cột link (nav.ct-cot), thấy ${cot.length}`);
    else if (DIEN_THOAI) {
      const [a, b] = cot.map(c => c.getBoundingClientRect());
      if (Math.abs(a.top - b.top) > 1 || b.left - a.left < 100) kq.chanTrang.push('điện thoại: hai nhóm link phải đứng cạnh nhau thành 2 cột');
    }
    // Nhóm CHÍNH SÁCH (Khánh giao 16/11/2026): chín link — tám trang chính sách và Quyền riêng tư — không thành một
    // cột dài 9 × 48px: từ 360px ít nhất hai cột (link chỉ được một cột ở 320px, lề 20px còn 280px).
    const cs = chan.querySelector('nav.ct-chinh-sach');
    const linkCs = cs ? [...cs.querySelectorAll('a')].filter(hien) : [];
    if (!cs || !hien(cs) || linkCs.length !== 9) kq.chanTrang.push(`nhóm Chính sách (nav.ct-chinh-sach) cần 9 link hiện ra, thấy ${linkCs.length}`);
    else if (RONG >= 360 && new Set(linkCs.map(a => Math.round(a.getBoundingClientRect().left))).size < 2) {
      kq.chanTrang.push('nhóm Chính sách: từ 360px chín link phải xếp ít nhất 2 cột');
    }
  }

  // --- 11. Ảnh và nhãn "Ảnh minh họa" -------------------------------------------------------------
  // Mọi ảnh của trang công khai đi qua component <Anh>: <figure class="anh"> chứa <picture> và, với ảnh AI,
  // <figcaption class="chu-thich-anh">. Sáu id đầu là ảnh ChatGPT tạo ngày 11/10/2026; bốn id cuối là ảnh tạm 10/11/2026 —
  // chép tay, KHÔNG đọc danh mục của trang: gỡ cờ minhHoa của một ảnh thì nhãn biến mất và phép đo này đỏ. Ảnh món của trang
  // Thực đơn (mon-menu-…, 07/12/2026) KHÔNG có nhãn trên ảnh: trang ghi một dòng chung (phép đo thucDon kiểm dòng đó).
  kq.anh = [];
  const ANH_AI = new RegExp('/anh/(?:' + [
    'hero-vi-gas', 'bo-van-mo-can', 'bo-cat-lat', 'mon-an-chia-se', 'bua-an-cung-ban', 'bo-xeo-vi',
    // Bốn ảnh tạm ChatGPT tạo ngày 10/11/2026: quầy (dự phòng từ 07/12/2026) và ảnh sản phẩm Mua thịt về.
    'quay-chon-bo', 'mua-thit-mat', 'mua-thit-dong-lanh', 'mua-kim-chi',
  ].join('|') + ')-\\d+x\\d+-\\d+\\.(?:avif|webp)(?:$|[?#])');
  // Ảnh CHỤP THẬT của người khác (trang Các phần thịt bò, Khánh quyết 23/11/2026): KHÔNG nhãn "Ảnh minh họa" (nhãn chỉ dành
  // cho ảnh AI); vẫn đo alt, bóng đổ, tỷ lệ, lấp đúng khung, không phần tử nào đè lên ảnh. Chép tay như ANH_AI.
  // Cộng ảnh chụp thật tại Beeftown: mat-tien, tu-ben-kia-duong, bien-hieu (63 Hồ Tùng Mậu, 01/12/2026 — trang Đến
  // Beeftown), quay-tu-thit (tủ thịt, bước 3 trang Đến Beeftown từ 12/12/2026) và dau-trang-ban-nuong (bàn nướng đầy món, màn đầu
  // trang chủ từ 14/12/2026; trước đó dau-trang-cat-bo, ảnh bếp T10). Từ 12/12/2026 năm ảnh phan-bo-… (kể cả phan-bo-loi-vai-nguyen-gan) là khay của chính quán.
  const ANH_THAT = new RegExp('/anh/(?:' + ['phan-bo-dau-than-ngoai', 'phan-bo-de-suon', 'phan-bo-diem-than', 'phan-bo-nac-vai', 'phan-bo-loi-vai', 'phan-bo-loi-vai-nguyen-gan', 'mat-tien', 'tu-ben-kia-duong', 'bien-hieu', 'quay-tu-thit', 'dau-trang-ban-nuong'].join('|')
    + ')-\\d+x\\d+-\\d+\\.(?:avif|webp)(?:$|[?#])');
  // Hình số liệu của bài kiến thức (kt-…, bài 1 ngày 15/12/2026): nền tranh màu nước ChatGPT vẽ, chữ và số dựng bằng code,
  // minhHoa: false trong DANH_MUC_ANH (không phải ảnh giống thật) — không nhãn "Ảnh minh họa", đo như ảnh chụp thật.
  // Chép tay như ANH_THAT (crm/test/test-cong-khai-anh.mjs: ANH_KIEN_THUC).
  const ANH_HINH_BAI = new RegExp('/anh/(?:' + ['kt-thit-bo-mat-tam-thit', 'kt-thit-bo-mat-nhiet-do'].join('|')
    + ')-\\d+x\\d+-\\d+\\.(?:avif|webp)(?:$|[?#])');
  // Ảnh chính của bài kiến thức (id bai-…, thư mục riêng /anh-bai/, 24 và 25/12/2026): ảnh chụp thật, minhHoa: false,
  // không nhãn (Khánh 24/12/2026: "không cần ghi minh hoạ"). Đo như ảnh chụp thật. Chép tay như ANH_THAT
  // (crm/test/test-cong-khai-anh.mjs: ANH_BAI_MANG_KHUNG, ANH_BAI_QUAN_KHUNG). Thiếu ở đây thì bài lên ngày nào, phép đo đỏ ngày đó.
  const ANH_BAI = new RegExp('/anh-bai/(?:' + ['bai-uop-thit', 'bai-cac-phan-thit', 'bai-bo-tai', 'bai-nuong-han-quoc', 'bai-de-suon',
    'bai-khay-diem-than', 'bai-ap-chao', 'bai-tu-mat', 'bai-loi-vai', 'bai-dau-than-va-than-ngoai',
    'bai-ten-phan-thit', 'bai-chon-thit', 'bai-van-mo', 'bai-bo-an-co'].join('|')
    + ')-\\d+x\\d+-\\d+\\.(?:avif|webp)(?:$|[?#])');
  // Ảnh gói của trang Mua thịt về (id goi-…, thư mục riêng /anh-goi/, 30/12/2026): miếng thịt thật của quán trên nền đen, minhHoa:
  // false, không nhãn. Đo như ảnh chụp thật. Chép tay như ANH_THAT (crm/test/test-cong-khai-anh.mjs: ANH_GOI_DEN_KHUNG).
  const ANH_GOI_DEN = new RegExp('/anh-goi/(?:' + ['goi-dau-trang', 'goi-dau-than-ngoai', 'goi-diem-than', 'goi-loi-vai-nguyen-gan', 'goi-de-suon', 'goi-nac-vai'].join('|')
    + ')-\\d+x\\d+-\\d+\\.(?:avif|webp)(?:$|[?#])');
  // Ảnh món của trang Thực đơn (24 id mon-menu-…, khung vuông): không nhãn trên ảnh, alt là tên món (ngắn).
  const ANH_MON_MENU = /\/anh\/mon-menu-[a-z-]+-1x1-\d+\.(?:avif|webp)(?:$|[?#])/;
  const NHAN_ANH = { vi: 'Ảnh minh họa', en: 'Illustrative image', ko: '연출 이미지' };
  // Phần trên của trang mà đầu trang dính và hàng chip của Thực đơn (dính dưới đầu trang) che.
  const cheTrenTrang = () => Math.max(document.querySelector('header.dau-trang')?.getBoundingClientRect().bottom ?? 0,
    document.querySelector('.td-chip')?.getBoundingClientRect().bottom ?? 0) + 2;
  // Nút trong suốt của ô món (ThucDonO: <button class="tdo-mo">, ::after phủ cả ô để chạm đâu cũng mở tấm chi tiết)
  // nằm trên ảnh của chính ô đó — đó là ô, không phải phần tử đè lên ảnh.
  const laNutCuaO = (tc, f) => tc.matches('.tdo-mo') && !!tc.closest('.tdo')?.contains(f);
  const cuonDau = scrollY;
  const veCho = y => scrollTo({ top: y, left: 0, behavior: 'instant' });
  for (const a of moi('img').filter(i => /\/anh(?:-bai|-goi)?\//.test(i.getAttribute('src') ?? ''))) {
    if (!a.closest('figure.anh')) kq.anh.push(`${a.getAttribute('src')} không nằm trong <figure class="anh"> — ảnh phải đi qua component Anh`);
  }
  const khungAnh = moi('figure.anh');
  for (const f of khungAnh) {
    const a = f.querySelector('img');
    const ten = (a?.getAttribute('src') ?? '').replace(/^.*\/anh(?:-bai|-goi)?\//, '').replace(/-\d+\.(?:avif|webp).*$/, '') || moTa(f);
    if (!a) { kq.anh.push(`${ten}: <figure class="anh"> không có <img>`); continue; }
    const laAnhMon = ANH_MON_MENU.test(a.getAttribute('src') ?? '');
    // Ô món của trang chủ (a.bacn-o, 08/12/2026): tên món đã là chữ của link — ảnh alt RỖNG để trình đọc màn hình đọc
    // tên một lần; alt có chữ ở đó là đọc hai lần.
    // Ô gói của khối Mua thịt về trang chủ (a.mtt-o, U6c 08/12/2026): cùng luật, tên gói đã là chữ của link.
    const trongOTrangChu = laAnhMon && !!a.closest('a.bacn-o')?.querySelector('.bacn-o-ten')?.textContent.trim();
    const trongOGoi = /\/anh\/phan-bo-/.test(a.getAttribute('src') ?? '') && !!a.closest('a.mtt-o')?.querySelector('.mtt-o-ten')?.textContent.trim();
    if (trongOTrangChu || trongOGoi) { if (a.getAttribute('alt') !== '') kq.anh.push(`${ten}: ảnh trong ô ${trongOGoi ? 'gói' : 'món'} của trang chủ phải alt="" (tên đã là chữ của link)`); }
    else if ((a.getAttribute('alt') ?? '').trim().length < (laAnhMon ? 2 : 20)) kq.anh.push(`${ten}: alt quá ngắn hoặc rỗng${laAnhMon ? ' (ảnh món: alt là tên món)' : ''}`);
    const laHinhBai = ANH_HINH_BAI.test(a.getAttribute('src') ?? '');
    if ([ANH_THAT, ANH_BAI, ANH_GOI_DEN].some(re => re.test(a.getAttribute('src') ?? '')) || laHinhBai || laAnhMon) {
      if (f.querySelector('figcaption.chu-thich-anh')) {
        kq.anh.push(laAnhMon ? `${ten}: ảnh món (trang Thực đơn, ô món trang chủ) mà có nhãn trên ảnh — trang ghi một dòng chung "Ảnh món là ảnh minh họa."`
          : `${ten}: ${laHinhBai ? 'hình số liệu của bài kiến thức' : 'ảnh chụp thật'} mà có nhãn "${NHAN_ANH[NGON_NGU]}" — nhãn chỉ dành cho ảnh AI giống thật`);
      }
      if (!hien(f)) continue;
      const [kf, csF, ka] = [f.getBoundingClientRect(), getComputedStyle(f), a.getBoundingClientRect()];
      if (csF.boxShadow !== 'none' || getComputedStyle(a).boxShadow !== 'none' || /drop-shadow/.test(`${csF.filter}${getComputedStyle(a).filter}`)) kq.anh.push(`${ten}: ảnh có bóng đổ`);
      if (csF.transform !== 'none' || csF.rotate !== 'none') kq.anh.push(`${ten}: ảnh bị xoay / biến dạng (${csF.transform})`);
      if (a.complete && a.naturalWidth > 0 && Math.abs(ka.width / ka.height - a.naturalWidth / a.naturalHeight) > 0.02) kq.anh.push(`${ten}: hiện ${ka.width.toFixed(0)} × ${ka.height.toFixed(0)}px, file ảnh ${a.naturalWidth} × ${a.naturalHeight} — sai tỷ lệ`);
      if (Math.abs(ka.width - kf.width) > 1 || Math.abs(ka.height - kf.height) > 1) kq.anh.push(`${ten}: ảnh không lấp đúng khung`);
      veCho(scrollY + kf.top + kf.height / 2 - innerHeight / 2);
      const k3 = f.getBoundingClientRect();
      const cheT = cheTrenTrang();
      const t3 = document.querySelector('.dieu-huong-day');
      const kt3 = t3 && hien(t3) ? t3.getBoundingClientRect() : null;
      const cheD = kt3 && kt3.top < innerHeight ? kt3.top - 2 : innerHeight - 1;
      const tr3 = Math.max(k3.top, cheT), du3 = Math.min(k3.bottom, cheD);
      if (du3 - tr3 > 40) {
        for (const [tx, ty] of [[0.5, 0.5], [0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) {
          const tc = document.elementFromPoint(k3.left + k3.width * tx, tr3 + (du3 - tr3) * ty);
          if (tc && !f.contains(tc) && !laNutCuaO(tc, f) && !tc.closest(':popover-open, dialog[open]')) { kq.anh.push(`${ten}: ${moTa(tc).slice(0, 50)} đè lên ảnh`); break; }
        }
      }
      continue;
    }
    if (!ANH_AI.test(a.getAttribute('src') ?? '')) { kq.anh.push(`${ten}: không thuộc danh sách ảnh đã biết — ảnh chụp thật mới thì thêm vào phép đo này`); continue; }
    const nhan = f.querySelector('figcaption.chu-thich-anh');
    if (!nhan) { kq.anh.push(`${ten}: ảnh AI không có nhãn "${NHAN_ANH[NGON_NGU]}"`); continue; }
    if (nhan.textContent.trim() !== NHAN_ANH[NGON_NGU]) kq.anh.push(`${ten}: nhãn ghi «${nhan.textContent.trim()}», cần «${NHAN_ANH[NGON_NGU]}»`);
    if (!hien(f)) continue;   // khối đang ẩn (tab thực đơn khác): chỉ cần có nhãn trong mã
    const [kf, kn, csN, csF] = [f.getBoundingClientRect(), nhan.getBoundingClientRect(), getComputedStyle(nhan), getComputedStyle(f)];
    if (!hien(nhan)) kq.anh.push(`${ten}: nhãn không hiện ra`);
    if (kn.left < kf.left - 0.5 || kn.right > kf.right + 0.5 || kn.top < kf.top - 0.5 || kn.bottom > kf.bottom + 0.5) kq.anh.push(`${ten}: nhãn nằm ngoài khung ảnh`);
    if (so(csN.fontSize) < 13) kq.anh.push(`${ten}: nhãn cỡ ${csN.fontSize}, cần ≥ 13px`);
    // Ảnh tách nền: nhãn không che món. Vẽ ảnh đang hiện lên canvas đúng cỡ khung rồi đếm điểm ảnh ĐẶC (độ đục
    // ≥ 50 %) nằm dưới nhãn — phải là 0: nhãn chỉ được nằm trong dải trống tao-co-anh.py chừa ở đáy khung (bóng
    // đổ mờ dưới 50 % không tính). Ảnh có nền thì nhãn luôn nằm trên ảnh — luật của nó là nền riêng ở dưới.
    if (f.classList.contains('tach-nen') && a.complete && a.naturalWidth > 0 && hien(nhan)) {
      const [w, h] = [Math.round(kf.width), Math.round(kf.height)];
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(a, 0, 0, w, h);
      const [x0, y0] = [Math.max(0, Math.floor(kn.left - kf.left)), Math.max(0, Math.floor(kn.top - kf.top))];
      const [x1, y1] = [Math.min(w, Math.ceil(kn.right - kf.left)), Math.min(h, Math.ceil(kn.bottom - kf.top))];
      if (x1 > x0 && y1 > y0) {
        const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        let dac = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] >= 128) dac++;
        if (dac) kq.anh.push(`${ten}: nhãn "${NHAN_ANH[NGON_NGU]}" che món — ${dac} điểm ảnh đặc (độ đục ≥ 50 %) dưới nhãn (${((dac / (d.length / 4)) * 100).toFixed(1)} %)`);
      }
    }
    // Nhãn có nền riêng (đen có độ trong) nên đọc được trên vùng ảnh nào cũng vậy: tính tương phản của chữ
    // với nền nhãn pha lên vùng ảnh SÁNG NHẤT có thể (trắng tinh).
    const [chuN, nenN] = [mau(csN.color), mau(csN.backgroundColor)];
    if (!chuN || !nenN || nenN.a < 0.5) kq.anh.push(`${ten}: nhãn không có nền riêng (${csN.backgroundColor}) — chữ nằm thẳng trên ảnh thì không chắc đọc được`);
    else {
      const tren = ['r', 'g', 'b'].map(k => nenN[k] * nenN.a + 255 * (1 - nenN.a));
      const tp = tuongPhan([chuN.r, chuN.g, chuN.b], tren);
      if (tp < 4.5) kq.anh.push(`${ten}: nhãn chỉ ${tp.toFixed(2)} : 1 trên vùng ảnh sáng nhất, cần ≥ 4,5 : 1`);
    }
    if (csF.boxShadow !== 'none' || getComputedStyle(a).boxShadow !== 'none' || /drop-shadow/.test(`${csF.filter}${getComputedStyle(a).filter}`)) kq.anh.push(`${ten}: ảnh có bóng đổ`);
    if (csF.transform !== 'none' || csF.rotate !== 'none') kq.anh.push(`${ten}: ảnh bị xoay / biến dạng (${csF.transform})`);
    // Nền chờ của khung (lúc ảnh chưa về) phải là màu của bảng — phép đo nenTrongBang kiểm; ở đây kiểm khung giữ
    // đúng tỷ lệ của file ảnh đang hiện, không kéo giãn.
    const ka = a.getBoundingClientRect();
    if (a.complete && a.naturalWidth > 0 && Math.abs(ka.width / ka.height - a.naturalWidth / a.naturalHeight) > 0.02) {
      kq.anh.push(`${ten}: hiện ${ka.width.toFixed(0)} × ${ka.height.toFixed(0)}px, file ảnh ${a.naturalWidth} × ${a.naturalHeight} — sai tỷ lệ`);
    }
    if (Math.abs(ka.width - kf.width) > 1 || Math.abs(ka.height - kf.height) > 1) kq.anh.push(`${ten}: ảnh ${ka.width.toFixed(0)} × ${ka.height.toFixed(0)}px không lấp đúng khung ${kf.width.toFixed(0)} × ${kf.height.toFixed(0)}px`);
    // Không logo, chữ hay phần tử nào đè lên ảnh: đưa ảnh vào giữa màn hình rồi hỏi trình duyệt phần tử trên
    // cùng ở năm điểm — phải là chính ảnh hoặc nhãn của nó. (Đầu trang dính che phần trên: lấy điểm trong vùng nhìn thấy.)
    // Hộp đang mở ở lớp trên cùng (popover, dialog — vd. hộp chọn gói của Mua thịt về) cố ý che cả trang phía sau:
    // điểm rơi vào hộp đó không tính. Ảnh của thẻ dưới hộp vẫn được đo lúc hộp đóng (thu-day-du.mjs đo cả hai lượt).
    veCho(scrollY + kf.top + kf.height / 2 - innerHeight / 2);
    const k2 = f.getBoundingClientRect();
    const cheTren = cheTrenTrang();
    // Thanh điều hướng đáy điện thoại (DieuHuongDay.astro) cũng là khung của trang như đầu trang dính: lấy điểm phía
    // trên nó. Thanh đứng ở cuối trang (sau chân trang) thì không che gì — chỉ tính khi nó đang trong màn.
    const thd = document.querySelector('.dieu-huong-day');
    const kthd = thd && hien(thd) ? thd.getBoundingClientRect() : null;
    const cheDuoi = kthd && kthd.top < innerHeight ? kthd.top - 2 : innerHeight - 1;
    const tren2 = Math.max(k2.top, cheTren), duoi2 = Math.min(k2.bottom, cheDuoi);
    if (duoi2 - tren2 > 40) {
      for (const [tx, ty] of [[0.5, 0.5], [0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) {
        const tc = document.elementFromPoint(k2.left + k2.width * tx, tren2 + (duoi2 - tren2) * ty);
        if (tc && !f.contains(tc) && !laNutCuaO(tc, f) && !tc.closest(':popover-open, dialog[open]')) { kq.anh.push(`${ten}: ${moTa(tc).slice(0, 50)} đè lên ảnh`); break; }
      }
    }
  }
  veCho(cuonDau);
  // Mỗi trang nhiều nhất một ảnh tải ngay; mọi ảnh khác lazy. Ảnh tải ngay phải có fetchpriority="high" và là ảnh màn
  // đầu trang chủ, ảnh của ô món ĐẦU TIÊN có ảnh của trang Thực đơn, hoặc ảnh màn đầu của trang Mua thịt về (.mtv-dau-anh, từ
  // 30/12/2026; trước đó là ảnh của gói đầu tiên) — ảnh đó phải nằm trong màn đầu khi chưa cuộn — hoặc ảnh chính của bài kiến
  // thức (.kt-anh-chinh, 15/12/2026: ngay dưới tiêu đề và đoạn mở đầu, thường là phần tử LCP trên điện thoại). (Ảnh của tấm chi tiết món chỉ có khi tấm mở.)
  const taiNgay = khungAnh.filter(f => !f.closest('dialog')).map(f => f.querySelector('img')).filter(a => a && a.getAttribute('loading') !== 'lazy');
  if (taiNgay.length > 1) kq.anh.push(`${taiNgay.length} ảnh tải ngay — mỗi trang nhiều nhất một ảnh tải ngay`);
  const oCoAnhDau = document.querySelector('.tdo-co-anh');
  for (const a of taiNgay) {
    if (a.getAttribute('fetchpriority') !== 'high') kq.anh.push(`${a.getAttribute('src')}: tải ngay mà không có fetchpriority="high"`);
    const dauMuaThit = a.closest('.mtv-dau-anh') && a === document.querySelector('.mtv-dau-anh img');
    const anhChinhBai = a.closest('.kt-anh-chinh') && a === document.querySelector('.kt-anh-chinh img');
    if (!a.closest('.kmd') && !(oCoAnhDau && oCoAnhDau.contains(a)) && !dauMuaThit && !anhChinhBai) kq.anh.push(`${a.getAttribute('src')}: tải ngay nhưng không phải ảnh màn đầu trang chủ, ô món đầu tiên của Thực đơn, ảnh màn đầu của Mua thịt về hay ảnh chính của bài kiến thức`);
    if (dauMuaThit && a.getBoundingClientRect().top + scrollY >= innerHeight) kq.anh.push(`${a.getAttribute('src')}: ảnh màn đầu Mua thịt về tải ngay mà nằm ngoài màn đầu`);
  }
  for (const a of khungAnh.map(f => f.querySelector('img')).filter(a => a && a.getAttribute('loading') === 'lazy')) {
    if (a.getAttribute('fetchpriority') === 'high') kq.anh.push(`${a.getAttribute('src')}: lazy mà lại fetchpriority="high"`);
  }

  // --- 12. Thẻ "Cách đọc nhãn khay" (NhanKhay.astro) ------------------------------------------------
  kq.nhanKhay = [];
  const DUONG = location.pathname.replace(/\/$/, '') || '/';
  const LA_TRANG_CHU = ['/', '/en', '/ko'].includes(DUONG);
  const LA_THUC_DON = ['/thuc-don', '/en/menu', '/ko/menu'].includes(DUONG);
  // Tên năm trường — chép tay, đúng thứ tự in trên nhãn khay (brief 06/10/2026).
  const TRUONG_NHAN = {
    vi: ['Tên phần cắt', 'Giá / 100g', 'Trọng lượng', 'Thành tiền', 'Ngày đóng gói'],
    en: ['Cut', 'Price / 100g', 'Weight', 'Tray price', 'Packed on'],
    ko: ['부위', '100g당 가격', '중량', '트레이 가격', '포장일'],
  }[NGON_NGU] ?? [];
  const theNhan = moi('.nk-the');
  if ((LA_TRANG_CHU || LA_THUC_DON) && theNhan.length !== 1) kq.nhanKhay.push(`trang này cần đúng một thẻ đọc nhãn khay, thấy ${theNhan.length}`);
  for (const t of theNhan) {
    const cs = getComputedStyle(t);
    if (t.closest('[aria-hidden="true"]')) kq.nhanKhay.push('thẻ bị aria-hidden — trình đọc màn hình không đọc được năm trường');
    const dong = [...t.querySelectorAll('ol > li')];
    const tenTruong = dong.map(d => (d.querySelector('.nk-ten')?.textContent ?? '').trim());
    if (JSON.stringify(tenTruong) !== JSON.stringify(TRUONG_NHAN)) kq.nhanKhay.push(`cần 5 trường theo thứ tự ${TRUONG_NHAN.join(' → ')} — thấy ${tenTruong.join(' → ') || 'không dòng nào'}`);
    // Chỉ tên trường và lời giải thích: chữ số trong thẻ chỉ gồm số thứ tự 1–5 và "100" của "Giá / 100g".
    const chuSo = t.textContent.replace(/\D/g, '');
    if (chuSo !== '12100345') kq.nhanKhay.push(`thẻ có con số ngoài số thứ tự và "100g" (dãy chữ số: ${chuSo}) — không được có giá trị mẫu`);
    if (/[₫]|vnđ|vnd|\d\s?đ\b/i.test(t.textContent)) kq.nhanKhay.push('thẻ có số tiền');
    if (!hien(t)) continue;
    if (cs.transform !== 'none' || cs.rotate !== 'none') kq.nhanKhay.push(`thẻ bị nghiêng (transform ${cs.transform}, rotate ${cs.rotate})`);
    if (cs.boxShadow !== 'none' || cs.filter !== 'none') kq.nhanKhay.push(`thẻ có bóng đổ (${cs.boxShadow}; filter ${cs.filter})`);
    if (![TRANG, NEN_NHAT].includes(bo(mau(cs.backgroundColor)))) kq.nhanKhay.push(`thẻ nền ${cs.backgroundColor}, cần trắng hoặc F4`);
    if (!['Top', 'Right', 'Bottom', 'Left'].every(c => so(cs[`border${c}Width`]) >= 1 && so(cs[`border${c}Width`]) <= 2)) kq.nhanKhay.push('thẻ cần viền mảnh 1–2px ở cả bốn cạnh');
    const k = t.getBoundingClientRect();
    const rongToiThieu = MAY_TINH ? 640 : Math.min(RONG - 2 * LE, 520);
    if (k.width < rongToiThieu - 0.5) kq.nhanKhay.push(`thẻ rộng ${k.width.toFixed(0)}px, màn ${RONG}px cần ≥ ${rongToiThieu.toFixed(0)}px để đọc được`);
    let duoiTruoc = -Infinity;
    for (const d of dong) {
      const ten = d.querySelector('.nk-ten');
      const kd = d.getBoundingClientRect();
      if (!ten || !hien(ten)) { kq.nhanKhay.push(`dòng «${d.textContent.trim().slice(0, 30)}» không hiện tên trường`); continue; }
      if (so(getComputedStyle(ten).fontSize) < 16 || Number(getComputedStyle(ten).fontWeight) < 600) kq.nhanKhay.push(`tên trường «${ten.textContent.trim()}» cỡ ${getComputedStyle(ten).fontSize}, đậm ${getComputedStyle(ten).fontWeight} — cần ≥ 16px, đậm`);
      for (const con of d.querySelectorAll('span, strong, p')) {
        if (hien(con) && con.children.length === 0 && con.textContent.trim().length > 3 && so(getComputedStyle(con).fontSize) < 15) kq.nhanKhay.push(`«${con.textContent.trim().slice(0, 30)}» cỡ ${getComputedStyle(con).fontSize}, cần ≥ 15px`);
      }
      if (kd.top < duoiTruoc - 0.5) kq.nhanKhay.push(`dòng «${ten.textContent.trim()}» không nằm dưới dòng trước — năm trường phải đọc từ trên xuống`);
      duoiTruoc = kd.bottom;
    }
    const logo = t.querySelector('img');
    if (logo && hien(logo)) {
      const kl = logo.getBoundingClientRect();
      if (!/\/thuong-hieu\/logo-ngang-do\.svg$/.test(logo.getAttribute('src') ?? '')) kq.nhanKhay.push(`logo trên thẻ là ${logo.getAttribute('src')} — thẻ trắng dùng logo chính đỏ logo-ngang-do.svg`);
      if (kl.width < LOCKUP_TOI_THIEU - 0.5 || Math.abs(kl.width / kl.height - TI_LE_LOGO['logo-ngang']) > 0.03) kq.nhanKhay.push(`logo trên thẻ ${kl.width.toFixed(1)} × ${kl.height.toFixed(1)}px — lockup ≥ ${LOCKUP_TOI_THIEU}px (luật giữ từ bộ 09/10/2026), đúng tỷ lệ`);
    }
  }

  // --- 13. Trang chủ hướng A (Khánh chọn 07/12/2026): sáu khối, màn đầu, ba bước, cả bữa, thẻ gấp ----------------
  kq.trangChu = [];
  const HAI_COT = RONG >= 900;
  const giao = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
  const coAnh = (khoi, id) => [...(khoi?.querySelectorAll('figure.anh img') ?? [])].find(a => (a.getAttribute('src') ?? '').includes(`/anh/${id}-`)) ?? null;
  if (LA_TRANG_CHU) {
    const sai = c => kq.trangChu.push(c);
    // Sáu khối theo thứ tự hướng A; nền theo bảng 22/10/2026 và hai nền kem ấm 07/12/2026: khối sáng kem ấm FAF4EA,
    // "Cả bữa" (.be-kem-dam) kem sâu EFE5D3. Không còn dải đen (Quầy chọn bò) hay dải đỏ (Đi cùng nhóm).
    // Khối «Mua thịt về» (U6c, 08/12/2026, bản mẫu A1: sau ba bước, trước tầng 3, nền kem như hai khối đó) chỉ có khi
    // trang Mua thịt về nhận đơn (thu-day-du.mjs nhóm 20 kiểm khi nào): có thì đúng chỗ, đúng nền, và main thêm một khối.
    const coMtt = !!document.querySelector('main section.mtt');
    const KHOI = [['màn đầu', '.kmd', KEM_AM], ['cả bữa', '.bacn', KEM_AM_SAU], ['ba bước', '#trai-nghiem', KEM_AM],
      ...(coMtt ? [['mua thịt về', '.mtt', KEM_AM]] : []),
      ['tầng 3', '#tang-3', KEM_AM], ['cách đọc nhãn khay', '.tc-nhan-khay', KEM_AM], ['câu hỏi', '.ch', KEM_AM], ['chân trang', 'footer', null]];
    let truoc = -Infinity;
    for (const [ten, chon, nen] of KHOI) {
      const el = document.querySelector(ten === 'chân trang' ? 'footer' : `main ${chon}`);
      if (!el || !hien(el)) { sai(`thiếu khối ${ten} (${chon})`); continue; }
      const dinh = el.getBoundingClientRect().top + scrollY;
      if (dinh < truoc - 0.5) sai(`khối ${ten} đứng sai thứ tự`);
      truoc = dinh;
      if (nen && bo(mau(getComputedStyle(el).backgroundColor)) !== nen) sai(`khối ${ten} nền ${getComputedStyle(el).backgroundColor}, cần rgb(${nen})`);
    }
    const soKhoi = [...document.querySelectorAll('main > section')].length;
    const soKhoiMong = coMtt ? 7 : 6;
    if (soKhoi !== soKhoiMong) sai(`main có ${soKhoi} khối, cần đúng ${soKhoiMong}${coMtt ? ' (có khối Mua thịt về)' : ''} (sau đó là chân trang)`);
    if (coMtt) {
      // Khối Mua thịt về: ô gói là link cả ô cao ≥ 48px, cách nhau ≥ 8px; ảnh 4:3 rộng ≥ 104px (bản mẫu A1: ảnh 104px
      // đặt trong ô, cách mép trái và mép trên như nhau, 8 đến 16px), nằm trọn trong ô; «Xem các gói» là link chữ gạch
      // chân của khung (.lien-ket), không khung nút; không chữ trên ảnh.
      const mtt = document.querySelector('main section.mtt');
      const cacO = [...mtt.querySelectorAll('.mtt-goi > li > a.mtt-o')].filter(hien);
      cacO.forEach((a, i) => {
        const k = a.getBoundingClientRect();
        if (k.height < 48 - 0.5) sai(`ô gói ${i + 1} cao ${k.height.toFixed(1)}px — vùng chạm cần ≥ 48px`);
        const img = a.querySelector('img');
        const ki = img?.getBoundingClientRect();
        const le = ki ? [ki.left - k.left, ki.top - k.top] : [];
        if (!ki || ki.width < 104 - 0.5 || Math.abs(ki.width / ki.height - 4 / 3) > 0.03 || Math.abs(le[0] - le[1]) > 1.5
          || le.some(x => x < 8 || x > 17.5) || ki.bottom > k.bottom - 7.5) {
          sai(`ô gói ${i + 1}: ảnh phải 4:3, rộng ≥ 104px, cách mép trái và mép trên như nhau 8 đến 16px, nằm trọn trong ô (${ki ? `trái ${le[0].toFixed(1)}, trên ${le[1].toFixed(1)}, dưới ${(k.bottom - ki.bottom).toFixed(1)}, ${ki.width.toFixed(1)} × ${ki.height.toFixed(1)}px` : 'không ảnh'})`);
        }
        const sau = cacO[i + 1]?.getBoundingClientRect();
        if (sau) {
          const khe = Math.max(sau.top - k.bottom, sau.left - k.right);
          if (khe < 8 - 0.5) sai(`ô gói ${i + 1} và ${i + 2} cách ${khe.toFixed(1)}px — cần ≥ 8px`);
        }
      });
      const xem = [...mtt.querySelectorAll('a:not(.mtt-o)')].filter(hien);
      if (xem.length !== 1 || !xem[0].classList.contains('lien-ket') || xem[0].classList.contains('nut')) sai(`khối Mua thịt về: cần đúng một link chữ .lien-ket («Xem các gói»), thấy ${xem.map(moTa).join(' · ')}`);
      if (mtt.querySelector('figcaption, .chu-thich-anh')) sai('khối Mua thịt về: có chữ trên ảnh gói (chủ quán: không ghi chú trên ảnh)');
    }
    if (document.querySelector('main .qcb, main .dcn')) sai('còn khối Quầy chọn bò (.qcb) hay Đi cùng nhóm (.dcn) — hướng A đã bỏ');

    // Màn đầu: ảnh → địa điểm → h1 → dòng dẫn → ô lối tắt → dải đặt bàn nhanh (hay hai nút) → hàng thông tin.
    const kmd = document.querySelector('.kmd');
    const h1 = kmd?.querySelector('h1'), dan = kmd?.querySelector('.kmd-dan'), nut = kmd?.querySelector('.kmd-nut');
    const hinh = kmd?.querySelector('.kmd-hinh'), tin = kmd?.querySelector('.kmd-thong-tin'), diaDiem = kmd?.querySelector('.kmd-dia-diem');
    const loiTat = kmd?.querySelector('.kmd-loi-tat'), chuCot = kmd?.querySelector('.kmd-chu');
    const anhDau = coAnh(kmd, 'dau-trang-ban-nuong');
    // Câu chính cho khách (THUONG-HIEU.md), Khánh đưa lên màn đầu ngày 12/11/2026.
    const CAU_CHINH = {
      vi: 'Không cần rành bò. Chọn theo gu, thấy giá trước.',
      en: 'No need to be a beef expert. Pick what you like, see the price first.',
      ko: '소고기를 잘 몰라도 괜찮아요. 취향대로 고르고, 가격은 먼저 확인하세요.',
    }[NGON_NGU];
    if (!kmd || !h1 || !dan || !nut || !hinh || !diaDiem || !loiTat || !chuCot) sai('màn đầu thiếu một trong: câu chính, dòng dẫn, ô lối tắt, nút / dải đặt bàn, hình, địa điểm');
    else {
      // Từ 24/11/2026 h1 mở đầu bằng dòng hiệu (loại hình, span.hieu) và dấu chấm ẩn (span.an-chu); phần còn lại là câu chính.
      const h1BoHieu = h1.cloneNode(true);
      h1BoHieu.querySelectorAll('.hieu, .an-chu').forEach(e => e.remove());
      if (h1BoHieu.textContent.replace(/\s+/g, ' ').trim() !== CAU_CHINH) sai(`câu chính «${h1BoHieu.textContent.trim()}» — phải giữ nguyên «${CAU_CHINH}»`);
      if (!h1.querySelector(':scope > .hieu')) sai('h1 phải mở đầu bằng dòng hiệu loại hình (span.hieu)');
      if ([...kmd.querySelectorAll('figure.anh')].length !== 1) sai(`màn đầu có ${kmd.querySelectorAll('figure.anh').length} ảnh — hướng A chỉ một ảnh`);
      if (kmd.querySelector('.kmd-khau-hieu, .kmd-chu-thich, figcaption')) sai('màn đầu còn dải tagline hay chú thích ảnh — hướng A không chữ trên / dưới ảnh');
      if (!anhDau || !hien(anhDau)) sai('màn đầu không có ảnh dau-trang-ban-nuong');
      else {
        const [kh1, kdan, kloi, knut, kanh, kdd, kchu] = [h1, dan, loiTat, nut, anhDau, diaDiem, chuCot].map(e => e.getBoundingClientRect());
        if (anhDau.getAttribute('loading') !== 'eager' || anhDau.getAttribute('fetchpriority') !== 'high') sai('ảnh màn đầu phải tải ngay: loading="eager", fetchpriority="high"');
        if (kanh.top + scrollY >= innerHeight) sai(`ảnh màn đầu bắt đầu ở ${(kanh.top + scrollY).toFixed(0)}px, dưới màn hình đầu (${innerHeight}px)`);
        // Hình chính là ảnh; không logo, logo phụ, brandmark nào trong màn đầu (đầu trang đã có logo).
        if (kmd.querySelector('img[src*="/thuong-hieu/"]')) sai('màn đầu đặt hình thương hiệu (logo, logo phụ, brandmark) trong khối — không đặt logo cạnh hay trên ảnh');
        // Không gì đè lên ảnh.
        for (const e of kmd.querySelectorAll('.kmd-chu *')) if (hien(e) && giao(e.getBoundingClientRect(), kanh)) { sai(`«${e.textContent.trim().slice(0, 30)}» đè lên ảnh màn đầu`); break; }
        const tiLe = kanh.width / kanh.height;
        if (!HAI_COT) {
          // Dưới 900px: ảnh là dải thấp 5:2 trên cùng, rồi phần chữ xếp dọc.
          if (Math.abs(tiLe - 2.5) > 0.05) sai(`màn ${RONG}px: ảnh màn đầu tỷ lệ ${tiLe.toFixed(2)} — dưới 900px là dải 5:2`);
          const thuTu = [['ảnh', kanh], ['địa điểm', kdd], ['câu chính', kh1], ['dòng dẫn', kdan], ['ô lối tắt', kloi], ['nút / dải đặt bàn', knut]];
          for (let i = 1; i < thuTu.length; i++) {
            if (thuTu[i][1].top < thuTu[i - 1][1].bottom - 0.5) sai(`màn ${RONG}px: ${thuTu[i][0]} phải nằm dưới ${thuTu[i - 1][0]}`);
          }
        } else {
          // Từ 900px: ảnh 4:5 cột trái, mọi phần chữ cột phải.
          if (Math.abs(tiLe - 0.8) > 0.03) sai(`máy tính: ảnh màn đầu tỷ lệ ${tiLe.toFixed(2)} — từ 900px là khung 4:5`);
          if (kanh.right > kchu.left + 0.5) sai('máy tính: ảnh bên trái, phần chữ bên phải');
          const thuTu = [['địa điểm', kdd], ['câu chính', kh1], ['dòng dẫn', kdan], ['ô lối tắt', kloi], ['nút / dải đặt bàn', knut]];
          for (let i = 1; i < thuTu.length; i++) {
            if (thuTu[i][1].top < thuTu[i - 1][1].bottom - 0.5) sai(`máy tính: ${thuTu[i][0]} phải nằm dưới ${thuTu[i - 1][0]}`);
          }
        }
        if (tin && hien(tin) && tin.getBoundingClientRect().top < knut.bottom - 0.5) sai('hàng thông tin phải nằm dưới nút / dải đặt bàn');
      }

      // Ô lối tắt: một hay hai ô, mỗi ô là một link bao cả ô, cao ≥ 56px; hai ô thì ngang hàng, cùng cỡ; một ô thì
      // chiếm cả hàng. Tên và dòng phụ nằm trong ô.
      const o = [...loiTat.querySelectorAll(':scope > li')].filter(hien);
      const oLink = o.map(li => li.querySelector(':scope > a.kmd-o'));
      if (o.length < 1 || o.length > 2 || oLink.some(a => !a)) sai(`ô lối tắt: cần 1 hoặc 2 ô, mỗi ô một link a.kmd-o — thấy ${o.length}`);
      else {
        const ko = oLink.map(a => a.getBoundingClientRect()), khang = loiTat.getBoundingClientRect();
        for (const [i, a] of oLink.entries()) {
          if (ko[i].height < 56 - 0.5) sai(`ô lối tắt «${a.textContent.trim()}» cao ${ko[i].height.toFixed(0)}px, cần ≥ 56px`);
          if (!a.querySelector('.kmd-o-ten') || !a.querySelector('.kmd-o-phu')) sai(`ô lối tắt «${a.textContent.trim()}» thiếu tên hay dòng phụ`);
        }
        if (o.length === 2 && (Math.abs(ko[0].top - ko[1].top) > 1 || Math.abs(ko[0].height - ko[1].height) > 1 || ko[0].right > ko[1].left + 0.5)) sai('hai ô lối tắt phải ngang hàng, cùng chiều cao');
        if (o.length === 1 && Math.abs(ko[0].width - khang.width) > 1) sai('một ô lối tắt thì ô chiếm cả hàng');
      }
      // Dải đặt bàn nhanh (form mở): dòng mở rồi hai ô chọn và đúng một nút gửi — không nút viền thứ hai.
      const form = kmd.querySelector('form.kmd-hoi');
      if (form) {
        const nutForm = [...form.querySelectorAll('button, a.nut')];
        if (nutForm.length !== 1 || nutForm[0].type !== 'submit') sai(`dải đặt bàn nhanh cần đúng một nút gửi — thấy ${nutForm.length}`);
        if (!form.querySelector(':scope > .kmd-hoi-dau') || form.firstElementChild !== form.querySelector(':scope > .kmd-hoi-dau')) sai('dải đặt bàn nhanh phải mở bằng dòng .kmd-hoi-dau');
      }

      // Tagline: trình đọc màn hình đọc ĐÚNG MỘT lần trên đầu trang chủ — ở dòng hiệu khối ba bước (màn đầu không còn dải).
      const TAGLINE = 'Pick it, grill it, love it!';
      const docDuoc = goc => {
        let chu = '';
        const di = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
        for (let n = di.nextNode(); n; n = di.nextNode()) if (!n.parentElement.closest('[aria-hidden="true"]')) chu += ` ${n.nodeValue}`;
        return chu.replace(/\s+/g, ' ');
      };
      const soLanDoc = [kmd, document.querySelector('#trai-nghiem')].filter(Boolean).map(docDuoc).join(' ').split(TAGLINE).length - 1;
      if (soLanDoc !== 1) sai(`trình đọc màn hình đọc tagline ${soLanDoc} lần ở màn đầu và khối ba bước — cần đúng 1 lần`);
    }

    // Địa điểm và hàng thông tin ở màn đầu. Địa chỉ và câu chỉ đường là MỘT cặp dính nhau (.kmd-dia-diem, trên h1 từ
    // 07/12/2026) ở mọi trạng thái (chưa có ngày mở, sắp mở, đã mở; dòng trạng thái ngắn hay dài hai câu). Hàng thông
    // tin (.kmd-thong-tin: ngày mở, dòng trạng thái, theo dõi) chỉ có khi có ít nhất một dòng; ngày mở không gãy giữa
    // chừng; các ô không đè nhau, không ra ngoài khung.
    if (diaDiem) {
      const [dc, loiLen] = ['.kmd-dia-chi', '.kmd-loi-len'].map(c => diaDiem.querySelector(c));
      const [ngayMo, trangThai, theoDoi] = ['.kmd-ngay', '.kmd-trang-thai', '.kmd-theo-doi'].map(c => tin?.querySelector(c) ?? null);
      // Dòng trạng thái là TÙY CHỌN từ 23/11/2026: chỉ có khi chủ công bố dong_trang_thai (không còn câu dự phòng).
      if (![dc, loiLen].every(e => e && hien(e)) || (trangThai && !hien(trangThai))) sai('màn đầu thiếu địa chỉ hoặc câu chỉ đường (hay dòng trạng thái có mà bị ẩn)');
      else {
        const [kdc, kloi] = [dc, loiLen].map(e => e.getBoundingClientRect());
        const khe = kloi.top - kdc.bottom;
        if (khe < -10 || khe > 8) sai(`câu chỉ đường cách đáy dòng địa chỉ ${khe.toFixed(0)}px — phải dính ngay dưới địa chỉ (−10 đến 8px) ở mọi trạng thái`);
        const [chuDc, veDau] = [dc.querySelector(':scope > span'), loiLen.querySelector('span')];
        if (chuDc && veDau && Math.abs(veDau.getBoundingClientRect().left - chuDc.getBoundingClientRect().left) > 1) sai('câu chỉ đường không thẳng mép trái với chữ địa chỉ');
        // Số dòng chữ của một phần tử: gom các hộp dòng theo mép trên (lệch dưới 6px là cùng một dòng).
        const soDong = el => {
          const vung = document.createRange(); vung.selectNodeContents(el);
          const dinh = [];
          for (const o of vung.getClientRects()) if (o.width >= 1 && !dinh.some(d => Math.abs(d - o.top) < 6)) dinh.push(o.top);
          return dinh.length;
        };
        if (ngayMo && hien(ngayMo)) {
          const dam = ngayMo.querySelector('strong');
          if (!dam || soDong(dam) !== 1) sai(`ngày mở «${dam?.textContent.trim() ?? ''}» gãy thành ${dam ? soDong(dam) : 0} dòng — ngày phải nằm trên một dòng`);
          if (HAI_COT && soDong(ngayMo) !== 1) sai(`máy tính: dòng «${ngayMo.textContent.replace(/\s+/g, ' ').trim()}» gãy thành ${soDong(ngayMo)} dòng`);
          if (HAI_COT && trangThai && ngayMo.getBoundingClientRect().bottom > trangThai.getBoundingClientRect().top + 0.5) sai('máy tính: ngày mở phải nằm trên dòng trạng thái');
        }
        const o = [['địa chỉ', dc], ['câu chỉ đường', loiLen], ['ngày mở', ngayMo], ['dòng trạng thái', trangThai], ['liên kết theo dõi', theoDoi]]
          .filter(([, e]) => e && hien(e)).map(([ten, e]) => [ten, e.getBoundingClientRect()]);
        const khop = kmd.querySelector('.kmd-chu').getBoundingClientRect();
        for (const [ten, k] of o) {
          if (k.left < khop.left - 1 || k.right > khop.right + 1) sai(`${ten} ở màn đầu tràn ra ngoài cột chữ (${k.left.toFixed(0)}–${k.right.toFixed(0)}px, cột ${khop.left.toFixed(0)}–${khop.right.toFixed(0)}px)`);
        }
        // Địa chỉ và câu chỉ đường cố ý sát nhau (vùng chạm 48px của địa chỉ trùm xuống vài px) — không tính cặp đó.
        for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
          if (o[i][0] === 'địa chỉ' && o[j][0] === 'câu chỉ đường') continue;
          if (giao(o[i][1], o[j][1])) sai(`${o[i][0]} và ${o[j][0]} ở hàng thông tin đè lên nhau`);
        }
      }
    }

    // Ba bước: 3 bước, 3 biểu tượng; điện thoại xếp dọc cách nhau khoảng 24px; máy tính 3 cột.
    const buoc = [...document.querySelectorAll('#trai-nghiem .bb-buoc > li')].filter(hien);
    if (buoc.length !== 3) sai(`ba bước: thấy ${buoc.length} bước`);
    else {
      const kb = buoc.map(b => b.getBoundingClientRect());
      if (buoc.some(b => ![...b.querySelectorAll('svg')].some(hien) || !b.querySelector('h3'))) sai('ba bước: mỗi bước cần một biểu tượng và một tiêu đề');
      if (DIEN_THOAI) {
        for (let i = 1; i < 3; i++) {
          const khe = kb[i].top - kb[i - 1].bottom;
          if (Math.abs(kb[i].left - kb[0].left) > 1 || khe < 16 || khe > 32) sai(`ba bước, điện thoại: bước ${i + 1} cách bước ${i} ${khe.toFixed(0)}px (cần xếp dọc, khoảng 24px)`);
        }
      } else if (HAI_COT) {
        if (Math.abs(kb[0].top - kb[1].top) > 1 || Math.abs(kb[1].top - kb[2].top) > 1 || !(kb[0].right <= kb[1].left + 1 && kb[1].right <= kb[2].left + 1)) sai('ba bước, máy tính: phải là 3 cột ngang hàng');
      }
      // Trang trí không lấn nội dung: số thứ tự không cao quá ba lần tiêu đề của bước, nét trang trí không chạm chữ.
      for (const b of buoc) {
        const [soLon, tieuDe] = [b.querySelector('.bb-so'), b.querySelector('h3')];
        if (soLon && tieuDe && so(getComputedStyle(soLon).fontSize) > 3.6 * so(getComputedStyle(tieuDe).fontSize)) sai(`ba bước: số «${soLon.textContent}» cỡ ${getComputedStyle(soLon).fontSize} lấn tiêu đề ${getComputedStyle(tieuDe).fontSize} (cần ≤ 3,6 lần)`);
      }
    }

    // Khối ba bước kết thúc bằng link «Xem các phần thịt bò» (sau danh sách ba bước).
    const linkPhanBo = document.querySelector('#trai-nghiem .bb-phan-bo a.lien-ket');
    const dsBuoc = document.querySelector('#trai-nghiem .bb-buoc');
    if (!linkPhanBo || !hien(linkPhanBo)) sai('ba bước: thiếu link «Xem các phần thịt bò» ở cuối khối');
    else if (dsBuoc && linkPhanBo.getBoundingClientRect().top < dsBuoc.getBoundingClientRect().bottom - 0.5) sai('ba bước: link «Xem các phần thịt bò» phải nằm sau danh sách ba bước');

    // Cả bữa (08/12/2026): nhãn, tiêu đề, câu dẫn, ô món (chỉ khi thực đơn đã công bố), nút "Xem thực đơn". Không ảnh
    // bữa ăn, không danh sách nhóm món. Ô món: 2 cột dưới 900px, 3 cột (bốn ô: 4 cột) từ 900px, ảnh vuông, cùng hàng cao
    // bằng nhau, mỗi ô một link; điện thoại: nút sau ô món.
    const bacn = document.querySelector('.bacn');
    const [danB, nutB] = [bacn?.querySelector('.dan'), bacn?.querySelector('a.nut')];
    if (!danB || !nutB) sai('cả bữa: thiếu câu dẫn hoặc nút thực đơn');
    if (bacn?.querySelector('.bacn-nhom, .bacn-luat') || coAnh(bacn, 'mon-an-chia-se')) sai('cả bữa: còn danh sách nhóm món, câu luật rượu bia hoặc ảnh bữa ăn (đã rời trang chủ)');
    const oMon = [...(bacn?.querySelectorAll('.bacn-mon > li > a.bacn-o') ?? [])];
    if (oMon.length && ![4, 6].includes(oMon.length)) sai(`cả bữa: ${oMon.length} ô món — chỉ được 6, 4 hoặc 0`);
    if (oMon.length) {
      const k = oMon.map(a => a.getBoundingClientRect());
      const cot = new Set(k.map(r => Math.round(r.left))).size;
      const cotMong = innerWidth < 900 ? 2 : oMon.length === 4 ? 4 : 3;
      if (cot !== cotMong) sai(`cả bữa: ô món ${cot} cột ở ${innerWidth}px — phải ${cotMong}`);
      const hang = Object.values(Object.groupBy(k, r => Math.round(r.top)));
      if (hang.some(h => Math.max(...h.map(r => r.height)) - Math.min(...h.map(r => r.height)) > 1)) sai('cả bữa: ô món cùng hàng không cao bằng nhau');
      for (const a of oMon) {
        const anh = a.querySelector('.anh')?.getBoundingClientRect();
        if (!anh || Math.abs(anh.width - anh.height) > 1) sai(`cả bữa: ảnh ô «${a.querySelector('.bacn-o-ten')?.textContent.trim()}» không vuông`);
        if (a.querySelectorAll('a, button').length) sai('cả bữa: trong ô món có link hay nút lồng nhau');
      }
      if (innerWidth < 900 && nutB && nutB.getBoundingClientRect().top < Math.max(...k.map(r => r.bottom)) - 0.5) sai('cả bữa: điện thoại — nút thực đơn phải đứng sau các ô món');
    } else if (nutB) {
      // Không ô món (thực đơn rỗng): lời mở rồi nút, cách nhau đúng một khoảng hàng của lưới — không cộng khoảng của
      // các vùng ô món, dòng ảnh minh họa đang rỗng.
      const luoi = bacn.querySelector('.bacn-luoi'), mo = bacn.querySelector('.bacn-mo');
      const khoang = nutB.getBoundingClientRect().top - (mo?.getBoundingClientRect().bottom ?? 0);
      const rowGap = parseFloat(getComputedStyle(luoi).rowGap) || 0;
      if (khoang > rowGap + 1) sai(`cả bữa: không ô món, lời mở cách nút ${khoang.toFixed(0)}px — chỉ được một khoảng hàng (${rowGap}px)`);
    }

    // Cách đọc nhãn khay: thẻ gấp, đóng sẵn; dòng tiêu đề (summary) là vùng chạm ≥ 56px.
    const nkGap = document.querySelector('main .tc-nhan-khay .nk-gap details');
    if (!nkGap) sai('cách đọc nhãn khay: trang chủ cần thẻ gấp <details> (NhanKhay gap)');
    else {
      if (nkGap.open) sai('cách đọc nhãn khay: thẻ gấp phải đóng sẵn khi tải trang');
      const tom = nkGap.querySelector(':scope > summary');
      if (!tom || tom.getBoundingClientRect().height < 56 - 0.5) sai(`cách đọc nhãn khay: dòng tiêu đề cao ${tom?.getBoundingClientRect().height.toFixed(0)}px, cần ≥ 56px`);
    }
    const moSan = [...document.querySelectorAll('main .ch details')].filter(d => d.open).length;
    if (moSan) sai(`câu hỏi: ${moSan} câu mở sẵn khi tải trang — mọi câu đóng sẵn`);
  }

  // --- 14. Trang Thực đơn (bản mẫu A, 07/12/2026) -------------------------------------------------------
  kq.thucDon = [];
  if (LA_THUC_DON) {
    const sai = x => kq.thucDon.push(x);
    const td = document.querySelector('.td');
    const khoi = [...(td?.querySelectorAll(':scope > .td-khoi') ?? [])];
    const idKhoi = khoi.map(k => k.id);
    // Thứ tự khối: Giá bò (chỉ khi đọc được giá, luôn đứng đầu) → các nhóm món (nhom-…, hoặc lời giới thiệu mon-an khi chưa
    // công bố món) → Bộ sốt (nhom-…) → Đồ uống → Bò tại quầy cuối cùng.
    const khoiGiua = idKhoi.slice(idKhoi[0] === 'gia-bo' ? 1 : 0, -2);
    if (idKhoi.at(-1) !== 'bo-tai-quay' || idKhoi.at(-2) !== 'do-uong' || !khoiGiua.length
      || !khoiGiua.every(id => /^nhom-/.test(id) || id === 'mon-an')) sai(`thứ tự khối sai: ${idKhoi.join(' → ')}`);
    // Giá bò: thẻ trắng, mỗi hàng một ảnh khay, một tên và một giá; giá không bị cắt hay xuống dòng.
    const theGia = document.querySelector('#gia-bo .the.gb');
    if (idKhoi[0] === 'gia-bo') {
      if (!theGia || bo(mau(getComputedStyle(theGia).backgroundColor)) !== TRANG) sai('"Giá bò": phải là thẻ trắng (.the.gb)');
      const hang = [...document.querySelectorAll('#gia-bo .gb-hang')];
      if (!hang.length) sai('"Giá bò": khối hiện mà không có hàng nào');
      for (const h of hang) {
        const g = h.querySelector('.gb-gia');
        if (!h.querySelector('figure.anh img') || !h.querySelector('.gb-ten')?.textContent.trim() || !g) sai(`"Giá bò": hàng ${h.dataset.giaBo} thiếu ảnh, tên hoặc giá`);
        else if (g.getBoundingClientRect().right > h.getBoundingClientRect().right + 0.5 || g.scrollWidth > g.clientWidth + 1) sai(`"Giá bò": giá của ${h.dataset.giaBo} tràn khỏi hàng`);
      }
    }
    // Bò tại quầy: thẻ trắng có thẻ đọc nhãn khay, không giá, không ảnh, không khung vẽ khay.
    const quay = document.getElementById('bo-tai-quay');
    const theQuay = quay?.querySelector('.the.td-quay');
    if (!theQuay || bo(mau(getComputedStyle(theQuay).backgroundColor)) !== TRANG) sai('"Bò tại quầy": phải là thẻ trắng (.the.td-quay)');
    const nenQuay = quay ? mau(getComputedStyle(quay).backgroundColor) : null;
    if (nenQuay && nenQuay.a > 0 && NEN_TOI.has(bo(nenQuay))) sai('"Bò tại quầy" còn nền đen — bản mẫu A là thẻ trắng trên nền kem');
    if (!quay?.querySelector('.nk-the')) sai('"Bò tại quầy": thiếu thẻ đọc nhãn khay');
    if (quay?.querySelector('[data-tien], .mon-gia')) sai('"Bò tại quầy": có phần tử giá');
    if (quay?.querySelector('figure.anh, .khung-anh')) sai('"Bò tại quầy": có ảnh hoặc khung vẽ — khối này chỉ chữ và thẻ');
    // Hàng chip: đúng một, nhãn "Các phần của thực đơn" theo thứ tiếng, dính dưới đầu trang (top 0 khi màn thấp),
    // mỗi chip trỏ một khối, đúng thứ tự khối; chip cao ≥ 48px; nhiều nhất một chip aria-current="true".
    const NHAN_CHIP = { vi: 'Các phần của thực đơn', en: 'Menu sections', ko: '메뉴 구성' }[NGON_NGU];
    const chip = document.querySelectorAll('nav.td-chip');
    if (chip.length !== 1) sai(`cần đúng một hàng chip (nav.td-chip), thấy ${chip.length}`);
    else {
      const nav = chip[0];
      if (nav.getAttribute('aria-label') !== NHAN_CHIP) sai(`hàng chip: aria-label «${nav.getAttribute('aria-label')}», cần «${NHAN_CHIP}»`);
      const csN = getComputedStyle(nav);
      const topMong = innerHeight <= 500 ? 0 : (document.querySelector('header.dau-trang')?.getBoundingClientRect().height ?? 0);
      if (csN.position !== 'sticky' || Math.abs(so(csN.top) - topMong) > 1) sai(`hàng chip: phải dính (sticky) ở top ${topMong}px, thấy ${csN.position} top ${csN.top}`);
      const link = [...nav.querySelectorAll('a')];
      const dich = link.map(l => (l.getAttribute('href') ?? '').replace(/^#/, ''));
      if (JSON.stringify(dich) !== JSON.stringify(idKhoi)) sai(`chip trỏ ${dich.join(', ')} — cần đúng các khối theo thứ tự ${idKhoi.join(', ')}`);
      for (const l of link) {
        const id = (l.getAttribute('href') ?? '').slice(1);
        const h2 = document.getElementById(id)?.querySelector('h2');
        if (!l.textContent.trim()) sai(`chip #${id} không có chữ`);
        else if (/^nhom-/.test(id) && h2 && l.textContent.trim() !== h2.textContent.trim()) sai(`chip «${l.textContent.trim()}» khác tên nhóm «${h2.textContent.trim()}»`);
        if (hien(l) && l.getBoundingClientRect().height < 47.5) sai(`chip «${l.textContent.trim()}» cao ${l.getBoundingClientRect().height.toFixed(1)}px, cần ≥ 48px`);
      }
      const dangXem = link.filter(l => l.getAttribute('aria-current'));
      if (dangXem.length > 1 || dangXem.some(l => l.getAttribute('aria-current') !== 'true')) sai(`hàng chip: ${dangXem.length} chip aria-current — nhiều nhất một, giá trị "true"`);
      const ds = nav.querySelector('.td-chip-ds');
      if (ds && !['auto', 'scroll'].includes(getComputedStyle(ds).overflowX)) sai('hàng chip: danh sách phải cuộn ngang trong hàng (overflow-x auto)');
    }
    // Lưới món: 2 cột dưới 768px, 3 cột tới 1080px, 4 cột từ 1080px; ô ảnh vuông; chữ không tràn khỏi ô.
    const cotMong = RONG < 768 ? 2 : RONG < 1080 ? 3 : 4;
    for (const luoi of moi('.td-luoi').filter(hien)) {
      const o = [...luoi.querySelectorAll(':scope > .tdo')];
      const cot = new Set(o.map(x => Math.round(x.getBoundingClientRect().left))).size;
      if (cot !== Math.min(cotMong, o.length)) sai(`lưới «${luoi.dataset.tdNhom}»: ${cot} cột, cần ${Math.min(cotMong, o.length)} ở ${RONG}px`);
      for (const x of o) {
        const ten = (x.querySelector('[data-td-o-ten]')?.textContent ?? '').trim().slice(0, 30);
        if (!ten) sai('ô món không có tên');
        const ka = x.querySelector('.tdo-anh')?.getBoundingClientRect();
        if (ka && Math.abs(ka.width - ka.height) > 1) sai(`ô «${ten}»: ảnh ${ka.width.toFixed(1)} × ${ka.height.toFixed(1)}px — phải vuông`);
        const ko = x.getBoundingClientRect();
        for (const e of x.querySelectorAll('.tdo-chu, .tdo-chu > *')) {
          const k = e.getBoundingClientRect();
          if (!hien(e)) continue;
          if (e.scrollWidth > e.clientWidth + 1 || k.right > ko.right + 1 || k.left < ko.left - 1) { sai(`ô «${ten}»: chữ tràn khỏi ô (${moTa(e).slice(0, 40)})`); break; }
        }
      }
    }
    // Bộ sốt: ảnh nhỏ vuông ≥ 56px bên trái chữ.
    for (const h of moi('.td-sot-hang').filter(hien)) {
      const ka = h.querySelector('.td-sot-anh')?.getBoundingClientRect();
      const ten = (h.querySelector('.td-sot-ten')?.textContent ?? '').trim();
      if (ka && (ka.width < 55.5 || Math.abs(ka.width - ka.height) > 1)) sai(`hàng sốt «${ten}»: ảnh ${ka.width.toFixed(1)} × ${ka.height.toFixed(1)}px — cần vuông, ≥ 56px`);
    }
    // Đồ uống chỉ chữ.
    if (document.getElementById('do-uong')?.querySelector('figure.anh, .khung-anh')) sai('"Đồ uống": có ảnh — đồ uống chỉ là hàng chữ');
    // Giá: mỗi phần tử giá đúng một <span data-tien> dạng "239.000 đ" — chỗ duy nhất bộ quét chữ cấm miễn.
    for (const g of document.querySelectorAll('.tdo-gia, .td-sot-gia, .mon-gia, .gb-gia')) {
      if (!(g.children.length === 1 && g.firstElementChild.matches('span[data-tien]') && /^\d{1,3}(?:\.\d{3})+ đ$/.test(g.textContent.trim()))) {
        sai(`phần tử giá không đúng dạng <span data-tien>239.000 đ</span>: «${g.textContent.trim()}»`);
      }
    }
    // Không dòng VAT chung cho món (brief 07/12/2026). Lời giải thích "thành tiền" của thẻ đọc nhãn khay nói về VAT của
    // tem khay — không tính; dòng "Giá đã gồm 8% VAT." của khối Giá bò nói về giá bò trong khối, không phải giá món.
    const chuTd = td ? td.cloneNode(true) : null;
    chuTd?.querySelectorAll('.nk-the, #gia-bo').forEach(e => e.remove());
    if (/\bVAT\b|부가세/.test(chuTd?.textContent ?? '')) sai('trang Thực đơn có dòng VAT chung cho món — bản mẫu A không có');
    // Dòng chung "Ảnh món là ảnh minh họa.": có ảnh món minh họa (mọi ảnh mon-menu trừ hai ảnh quán chụp) thì đúng một
    // dòng, đứng sau ảnh món cuối cùng; không có thì không dòng nào.
    const GHI_ANH = { vi: 'Ảnh món là ảnh minh họa.', en: 'Dish photos are for illustration.', ko: '요리 사진은 연출 이미지예요.' }[NGON_NGU];
    const anhMinhHoa = moi('.td figure.anh img').filter(i => ANH_MON_MENU.test(i.getAttribute('src') ?? '')
      && !/\/anh\/mon-menu-(?:com-trung-ca|mi-y-bo-bam)-/.test(i.getAttribute('src') ?? ''));
    const ghi = moi('[data-td-ghi-anh]');
    if (anhMinhHoa.length && ghi.length !== 1) sai(`có ${anhMinhHoa.length} ảnh món minh họa mà có ${ghi.length} dòng "${GHI_ANH}" — cần đúng một`);
    if (!anhMinhHoa.length && ghi.length) sai(`không ảnh món minh họa nào mà vẫn có dòng "${GHI_ANH}"`);
    if (ghi.length === 1) {
      if (ghi[0].textContent.trim() !== GHI_ANH) sai(`dòng chung ghi «${ghi[0].textContent.trim()}», cần «${GHI_ANH}»`);
      if (!hien(ghi[0])) sai('dòng chung về ảnh minh họa không hiện');
      const anhCuoi = moi('.td figure.anh').at(-1);
      if (anhCuoi && (anhCuoi.compareDocumentPosition(ghi[0]) & Node.DOCUMENT_POSITION_FOLLOWING) === 0) sai('dòng chung đứng trước ảnh món cuối cùng — phải sau nhóm cuối có ảnh');
      if (so(getComputedStyle(ghi[0]).fontSize) < 13) sai(`dòng chung cỡ ${getComputedStyle(ghi[0]).fontSize}, cần ≥ 13px`);
    }
  }

  // --- 15. Logo đúng bản cho nền; không còn hình của bộ cũ ------------------------------------------------
  // Guideline 21/10/2026 trang 4: bản đỏ / đen trên nền sáng (đầu bò trắng), bản trắng trên đỏ và đen (đầu bò khoét lộ
  // nền); không đổi màu ngoài ba bản, không kéo giãn, không đặt lên ảnh. Bộ hình cũ (vân mỡ, hương thảo, steak, tem
  // tròn, chữ lặp) bỏ hết (quyết định 26/10/2026): không phần tử nào còn lớp trang trí của nó, không nền hay mặt nạ
  // nào trỏ /thuong-hieu/ (logo chỉ đặt bằng <img>).
  kq.logoDungNen = [];
  for (const anhLogo of moi('img[src*="/thuong-hieu/"]').filter(hien)) {
    const src = anhLogo.getAttribute('src') ?? '';
    const ten = src.replace(/^.*\/thuong-hieu\//, '');
    const logo = logoCua(src);
    if (!logo) { kq.logoDungNen.push(`${ten}: không phải file của bộ logo 21/10/2026 (logo-ngang / chu-beeftown / dau-bo × do / den / trang)`); continue; }
    if (anhLogo.closest('figure.anh')) kq.logoDungNen.push(`${ten}: logo nằm trong khung ảnh — không đặt logo lên ảnh`);
    const nen = nenSau(anhLogo);
    if (logo.ban === 'trang' && !NEN_TOI.has(nen) && !NEN_DO.has(nen)) kq.logoDungNen.push(`${ten}: bản trắng trên nền rgb(${nen}) — bản trắng chỉ trên đen hoặc đỏ`);
    if (logo.ban !== 'trang' && !NEN_SANG.has(nen)) kq.logoDungNen.push(`${ten}: bản ${logo.ban === 'do' ? 'đỏ' : 'đen'} trên nền rgb(${nen}) — trên đen / đỏ dùng bản trắng`);
    const k = anhLogo.getBoundingClientRect();
    if (Math.abs(k.width / k.height - TI_LE_LOGO[logo.goc]) > 0.03) kq.logoDungNen.push(`${ten}: bị kéo giãn ${k.width.toFixed(1)} × ${k.height.toFixed(1)}px (tỷ lệ cần ${TI_LE_LOGO[logo.goc].toFixed(3)})`);
    const toiThieu = { 'logo-ngang': LOCKUP_TOI_THIEU, 'dau-bo': BRANDMARK_TOI_THIEU, 'chu-beeftown': LOGO_PHU_TOI_THIEU }[logo.goc];
    // Logo phụ dưới 360px được thay bằng brandmark (đầu trang) — chỉ đo logo đang hiện.
    if (k.width < toiThieu - 0.5) kq.logoDungNen.push(`${ten}: rộng ${k.width.toFixed(1)}px, cần ≥ ${toiThieu}px`);
  }
  for (const el of moi('.nen-van-mo, .net, .trang-tri, .net-goc, .hoa-van-chu')) kq.logoDungNen.push(`${moTa(el).slice(0, 50)}: lớp trang trí của bộ hình cũ`);
  // Nền / mặt nạ trỏ /thuong-hieu/: gom ở vòng duyệt của mục 4 (nenTroThuongHieu).
  kq.logoDungNen.push(...nenTroThuongHieu);

  // --- 16. Form: nhãn, ô, nút không đè lên nhau ------------------------------------------------------
  // Lỗi thật 23/11/2026: ô "Ngày đến" và "Số người" của đặt bàn nhanh (màn đầu trang chủ) nằm chồng đúng một chỗ từ
  // 600px — tên vùng lưới của bố cục điện thoại (grid-area: ngay / nguoi) lọt sang lưới hai cột không khai tên vùng,
  // nên cả hai ô rơi vào cùng một cột ngầm; hai nhãn in đè thành "Sốngười Ngàyđến". Mọi phép đo khác đều đạt (ô vẫn cao
  // 48px, nền trắng, viền đúng màu) — phải đo vị trí. Trong mỗi form: không hai phần tử nhìn thấy nào (nhãn, ô nhập, ô
  // chọn, nút) đè lên nhau; phần tử nằm trong phần tử kia (nhãn bọc ô đánh dấu) thì không tính. Hộp mỏng dưới 2px (chữ
  // chỉ cho trình đọc màn hình, ô thật nằm dưới hình tự vẽ) bỏ qua. Hộp nổi (popover đang mở, dialog đang mở — hộp chọn
  // gói của Mua thịt về) CỐ Ý nằm đè lên phần trang phía dưới: chỉ so hai phần tử cùng một lớp (cùng hộp nổi, hoặc cùng
  // nằm ngoài mọi hộp nổi).
  kq.oForm = [];
  const lopNoi = el => el.closest(':popover-open, dialog[open]');
  for (const form of moi('form').filter(hien)) {
    const phan = [...form.querySelectorAll('label, input:not([type="hidden"]), select, textarea, button, a.nut')]
      .filter(el => hien(el) && Math.min(el.getBoundingClientRect().width, el.getBoundingClientRect().height) >= 2);
    for (let i = 0; i < phan.length; i++) {
      for (let j = i + 1; j < phan.length; j++) {
        const [a, b] = [phan[i], phan[j]];
        if (a.contains(b) || b.contains(a) || lopNoi(a) !== lopNoi(b)) continue;
        if (giao(a.getBoundingClientRect(), b.getBoundingClientRect())) {
          kq.oForm.push(`${moTa(form).slice(0, 30)}: ${moTa(a).slice(0, 50)} đè lên ${moTa(b).slice(0, 50)}`);
        }
      }
    }
  }

  if (conChay.length) {
    const ten = a => (typeof a === 'string' ? a
      : `${a.effect?.target ? moTa(a.effect.target).slice(0, 50) : '(không rõ phần tử)'}${a.effect?.pseudoElement ?? ''} ${a.transitionProperty ?? a.animationName ?? 'hoạt cảnh'}`);
    const chuaYen = `trang chưa đứng yên sau hạn chờ của choDungYen — còn chạy: ${conChay.slice(0, 5).map(ten).join(' · ')}; số đo có thể là màu nửa chừng`;
    for (const khoa of Object.keys(kq)) kq[khoa].unshift(chuaYen);
  }
  return kq;
}

/**
 * page.evaluate(doGiaoDien): chờ trang đứng yên rồi đo trong CÙNG một lượt chạy — từ lúc choDungYen thấy không còn gì
 * chạy tới lúc đo xong không có khung hình nào chen vào, nên không chuyển màu nào kịp bắt đầu giữa chừng. Là chuỗi biểu
 * thức chứ không phải hàm: hàm đưa vào page.evaluate chỉ mang theo thân của chính nó, không gọi được hàm khác của file
 * này — ghép mã của hai hàm tự đủ thành một biểu thức thì được. Trả về { tên phép đo: [chỗ sai…] }.
 */
export const doGiaoDien = `(async () => (${doKhiDungYen})(await (${choDungYen})()))()`;
