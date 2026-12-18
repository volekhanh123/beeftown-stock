/**
 * BEEFTOWN — MÀN ĐẦU MỚI (ĐỢT 1 CỦA ĐỀ XUẤT GIAO DIỆN 12/11/2026): HỎI BÀN NHANH, THANH ĐIỀU HƯỚNG ĐÁY ĐIỆN THOẠI
 * =========================================================================================================
 *
 *     node test/test-cong-khai-man-dau.mjs
 *
 * Khánh duyệt ngày 12/11/2026:
 *   · Màn đầu: khi form hỏi bàn mở, hai ô chọn — ngày đến (14 ngày tới, giờ Việt Nam) và số người (1–8) — rồi
 *     "Hỏi bàn" gửi GET sang /dat-ban?ngay=…&so_khach=…#hb-gio. Trang Hỏi bàn chọn sẵn số người đó.
 *   · (Thay ngày 07/12/2026) Thanh hành động cũ nhường chỗ cho thanh điều hướng đáy năm ô — bản mẫu A Khánh duyệt
 *     07/12/2026: Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán, ở mọi trang công khai dưới 1080px.
 *
 * Bất biến:
 *   1. ngayHoiNhanh: 14 ngày liền nhau kể từ hôm nay THEO GIỜ VIỆT NAM — 23:50 và 00:10 giờ VN là hai ngày khác
 *      nhau; qua tháng, qua năm đúng; nhãn ba thứ tiếng đúng thứ trong tuần, ngày-tháng không trùng nhau.
 *   2. soKhachTuUrl: chỉ nhận số nguyên 1–8; mọi thứ khác về 2 như ô số người trước đây.
 *   3. dieuHuongDay: đúng năm ô, đúng thứ tự, link và nhãn đúng thứ tiếng; đúng một ô đang xem ở sáu trang chính
 *      (Các phần thịt bò → ô Thực đơn, aria-current="true"); trang khác và đường dẫn lạ không ô nào đang xem.
 *   4. Mã nguồn: form của màn đầu là GET tới nút chính + #hb-gio với đúng tên ô của trang Hỏi bàn; trang Hỏi bàn
 *      chọn sẵn số người từ địa chỉ và lựa chọn đó thắng bản nháp đã lưu; layout gắn thanh điều hướng sau chân
 *      trang; thanh trắng, link thường, ẩn từ 1080px và trên màn thấp; thanh giỏ Mua thịt về đứng ngay trên nó.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';
import { datGio, traGio } from './dong-ho-gia.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'src');
const nap = f => import(pathToFileURL(join(WEB, 'lib', f)).href);
const doc = (...p) => readFileSync(join(WEB, ...p), 'utf8');
const {
  ngayHoiNhanh, nhanSoKhach, soKhachTuUrl, dieuHuongDay, nutMoDau, SO_NGAY_HOI_NHANH, SO_KHACH_HOI_NHANH, SO_KHACH_MAC_DINH,
} = await nap('trang-cong-khai.ts');
const { chu, duongDanTuongUng, NGON_NGU } = await nap('chu.ts');
const { docNoiDung } = await nap('noi-dung.ts');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — MÀN ĐẦU MỚI: HỎI BÀN NHANH, THANH ĐIỀU HƯỚNG ĐÁY ĐIỆN THOẠI');
const NEN = await docNoiDung('vi', null);
const nd = (them = {}) => ({ ...NEN, ...structuredClone(them) });

// ===========================================================================
await nhom('1 · NGÀY CHỌN ĐƯỢC Ở MÀN ĐẦU: 14 NGÀY THEO GIỜ VIỆT NAM, NHÃN BA THỨ TIẾNG', async () => {
  const vi = ngayHoiNhanh('vi', '2026-11-12');
  ok('Đúng 14 ngày, ngày đầu là hôm nay', vi.length === SO_NGAY_HOI_NHANH && SO_NGAY_HOI_NHANH === 14 && vi[0].iso === '2026-11-12', vi.map(n => n.iso).join(' '));
  ok('Liền nhau, không trùng, đúng khuôn YYYY-MM-DD',
     vi.every((n, i) => /^\d{4}-\d{2}-\d{2}$/.test(n.iso) && (i === 0 || Date.parse(n.iso) - Date.parse(vi[i - 1].iso) === 86_400_000)));
  // 12/11/2026 là thứ Năm.
  ok('[vi] Hôm nay / Ngày mai / tên thứ, ngày dd/mm có số 0 đứng trước',
     vi[0].chu === 'Hôm nay, 12/11' && vi[1].chu === 'Ngày mai, 13/11' && vi[2].chu === 'Thứ Bảy, 14/11' && vi[3].chu === 'Chủ nhật, 15/11'
       && vi[4].chu === 'Thứ Hai, 16/11', vi.slice(0, 5).map(n => n.chu).join(' | '));
  const en = ngayHoiNhanh('en', '2026-11-12');
  ok('[en] Today / Tomorrow / "Saturday, 14 November" — tên thứ, tên tháng viết đủ', en[0].chu === 'Today, 12 November' && en[1].chu === 'Tomorrow, 13 November'
       && en[2].chu === 'Saturday, 14 November' && en[6].chu === 'Wednesday, 18 November',
     en.slice(0, 3).map(n => n.chu).join(' | '));
  const ko = ngayHoiNhanh('ko', '2026-11-12');
  ok('[ko] 오늘 / 내일 / "11월 14일 토요일" — 요일 viết đủ', ko[0].chu === '오늘, 11월 12일' && ko[1].chu === '내일, 11월 13일' && ko[2].chu === '11월 14일 토요일',
     ko.slice(0, 3).map(n => n.chu).join(' | '));
  for (const nn of NGON_NGU) {
    const ds = ngayHoiNhanh(nn, '2026-11-12');
    ok(`[${nn}] Nhãn 14 ngày không trùng nhau, không rỗng`, new Set(ds.map(n => n.chu)).size === 14 && ds.every(n => n.chu.trim()));
  }
  // Qua tháng và qua năm: 25/12/2026 → 07/01/2027. 01/01/2027 là thứ Sáu.
  const cuoiNam = ngayHoiNhanh('vi', '2026-12-25');
  const tet = cuoiNam.find(n => n.iso === '2027-01-01');
  ok('Qua năm: 01/01/2027 có trong danh sách, nhãn "Thứ Sáu, 01/01"', tet?.chu === 'Thứ Sáu, 01/01' && cuoiNam.at(-1).iso === '2027-01-07', tet?.chu ?? 'không thấy');
  // Năm nhuận: 28/02/2028 → 29/02/2028 có thật; 2027 thì không.
  ok('Năm nhuận: sau 28/02/2028 là 29/02/2028; sau 28/02/2027 là 01/03/2027 (không có ngày 29/02/2027)',
     ngayHoiNhanh('vi', '2028-02-28')[1].iso === '2028-02-29' && ngayHoiNhanh('vi', '2027-02-28')[1].iso === '2027-03-01');

  // Giờ Việt Nam: 23:50 ngày 12/11 và 00:10 ngày 13/11 (giờ VN) là hai ngày khác nhau dù cùng một ngày UTC.
  try {
    datGio('2026-11-12T16:50:00Z');   // 23:50 giờ VN, 12/11
    const truoc = ngayHoiNhanh('vi');
    datGio('2026-11-12T17:10:00Z');   // 00:10 giờ VN, 13/11
    const sau = ngayHoiNhanh('vi');
    ok('23:50 giờ VN: ngày đầu là 12/11 ("Hôm nay, 12/11")', truoc[0].iso === '2026-11-12' && truoc[0].chu === 'Hôm nay, 12/11', truoc[0].chu);
    ok('00:10 giờ VN: ngày đầu là 13/11 ("Hôm nay, 13/11") — không tự cộng giờ, không lấy ngày UTC',
       sau[0].iso === '2026-11-13' && sau[0].chu === 'Hôm nay, 13/11', sau[0].chu);
  } finally { traGio(); }
});

// ===========================================================================
await nhom('2 · SỐ NGƯỜI: NHÃN BA THỨ TIẾNG, ĐỌC TỪ ĐỊA CHỈ TRANG HỎI BÀN', async () => {
  ok('Số người chọn được 1–8, mặc định 2 — như ô số người của trang Hỏi bàn',
     JSON.stringify(SO_KHACH_HOI_NHANH) === '[1,2,3,4,5,6,7,8]' && SO_KHACH_MAC_DINH === 2);
  ok('[vi] "1 người", "2 người"', nhanSoKhach(1, 'vi') === '1 người' && nhanSoKhach(2, 'vi') === '2 người');
  ok('[en] "1 guest", "2 guests"', nhanSoKhach(1, 'en') === '1 guest' && nhanSoKhach(2, 'en') === '2 guests');
  ok('[ko] "1명", "8명"', nhanSoKhach(1, 'ko') === '1명' && nhanSoKhach(8, 'ko') === '8명');
  const BANG = [['4', 4], ['1', 1], ['8', 8], [' 3 ', 3], ['08', 8], [null, 2], [undefined, 2], ['', 2], ['0', 2], ['9', 2], ['12', 2],
    ['4.5', 2], ['-3', 2], ['1e1', 2], ['abc', 2], ['４', 2], ['3abc', 2]];
  const sai = BANG.filter(([v, mong]) => soKhachTuUrl(v) !== mong).map(([v, mong]) => `${JSON.stringify(v)} → ${soKhachTuUrl(v)} (cần ${mong})`);
  ok('soKhachTuUrl: chỉ số nguyên 1–8 viết bằng chữ số; trống, 0, 9+, số lẻ, chữ, chữ số toàn khổ → 2', sai.length === 0, sai.join(' | '));
});

// ===========================================================================
await nhom('3 · THANH ĐIỀU HƯỚNG ĐÁY ĐIỆN THOẠI: NĂM Ô, Ô ĐANG XEM', async () => {
  const THU_TU = ['/', '/thuc-don', '/mua-thit-ve', '/dat-ban', '/den-beeftown'];
  const NHAN_VI = ['Trang chủ', 'Thực đơn', 'Mua về', 'Đặt bàn', 'Đến quán'];
  const SAU_TRANG = ['/', '/thuc-don', '/mua-thit-ve', '/dat-ban', '/den-beeftown', '/phan-thit-bo'];
  for (const nn of NGON_NGU) {
    const t = chu(nn);
    const duong = v => duongDanTuongUng(v, nn);
    const nen = dieuHuongDay(nn, duong('/'));
    ok(`[${nn}] Đúng năm ô, đúng thứ tự Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán, link đúng thứ tiếng`,
       nen.length === 5 && nen.every((m, i) => m.url === duong(THU_TU[i])), nen.map(m => m.url).join(' '));
    ok(`[${nn}] Nhãn lấy từ chu.ts (trangChu, thucDon, muaVe, datBan, denQuan), không rỗng`,
       nen.map(m => m.chu).join('|') === [t.trangChu, t.thucDon, t.muaVe, t.datBan, t.denQuan].join('|') && nen.every(m => m.chu.trim()),
       nen.map(m => m.chu).join(' | '));
    ok(`[${nn}] Biểu tượng: nha, thuc-don, tui, lich, ghim`, nen.map(m => m.bieuTuong).join(',') === 'nha,thuc-don,tui,lich,ghim');
    for (const v of SAU_TRANG) {
      const ds = dieuHuongDay(nn, duong(v));
      const dang = ds.filter(m => m.hienTai);
      const ky = v === '/phan-thit-bo' ? { url: duong('/thuc-don'), hienTai: 'true' } : { url: duong(v), hienTai: 'page' };
      ok(`[${nn}] ${duong(v)}: đúng một ô có aria-current — ${ky.url} (${ky.hienTai})`,
         dang.length === 1 && dang[0].url === ky.url && dang[0].hienTai === ky.hienTai, JSON.stringify(dang));
      ok(`[${nn}] ${duong(v)}/ (dấu "/" cuối) vẫn đánh dấu như ${duong(v)}`,
         v === '/' || JSON.stringify(dieuHuongDay(nn, `${duong(v)}/`)) === JSON.stringify(ds));
    }
    // Trang con của Mua thịt về (kết quả thanh toán VNPay — đường dẫn thật của từng thứ tiếng, chép tay): ô Mua về là MỤC
    // chứa trang, không phải chính trang đó → aria-current="true", không "page".
    const ketQua = { vi: '/mua-thit-ve/ket-qua', en: '/en/buy-meat/result', ko: '/ko/buy-meat/result' }[nn];
    for (const con of [ketQua, `${ketQua}/`, `${duong('/mua-thit-ve')}/trang-con-khac`]) {
      const dangCon = dieuHuongDay(nn, con).filter(m => m.hienTai);
      ok(`[${nn}] Trang con của Mua thịt về ${con} → đúng một ô: Mua về, aria-current="true" (không "page")`,
         dangCon.length === 1 && dangCon[0].url === duong('/mua-thit-ve') && dangCon[0].hienTai === 'true', JSON.stringify(dangCon));
    }
    // "page" CHỈ ở đúng năm trang của năm ô: duyệt mọi đường dẫn đã thử ở trên và dưới.
    const moiDuong = [...SAU_TRANG.map(duong), ketQua, ...['/tuyen-dung', '/quyen-rieng-tu', '/xoa-du-lieu'].map(duong), '/404'];
    const coPage = moiDuong.filter(v => dieuHuongDay(nn, v).some(m => m.hienTai === 'page'));
    ok(`[${nn}] aria-current="page" chỉ ở đúng năm trang của năm ô`,
       JSON.stringify(coPage.sort()) === JSON.stringify(THU_TU.map(duong).sort()), JSON.stringify(coPage));
    for (const v of ['/tuyen-dung', '/quyen-rieng-tu', '/xoa-du-lieu']) {
      ok(`[${nn}] ${duong(v)}: thanh vẫn đủ năm ô, không ô nào đang xem`, dieuHuongDay(nn, duong(v)).filter(m => m.hienTai).length === 0);
    }
    // duongDanTuongUng đưa đường dẫn lạ về trang chủ — trang 404 không được đánh dấu ô Trang chủ.
    for (const la of [`${duong('/')}/khong-co`.replace('//', '/'), `${duong('/thuc-don')}-cu`]) {
      ok(`[${nn}] Đường dẫn lạ ${la}: không ô nào đang xem`, dieuHuongDay(nn, la).filter(m => m.hienTai).length === 0);
    }
    ok(`[${nn}] Tên thanh (dieuHuongChinh) và "Gọi" có ở ba thứ tiếng`, !!t.dieuHuongChinh.trim() && !!t.goi.trim());
  }
  ok('[vi] Nhãn đúng chữ Khánh duyệt: Trang chủ, Thực đơn, Mua về, Đặt bàn, Đến quán; tên thanh "Điều hướng chính"; nút "Gọi"',
     dieuHuongDay('vi', '/').map(m => m.chu).join('|') === NHAN_VI.join('|') && chu('vi').dieuHuongChinh === 'Điều hướng chính' && chu('vi').goi === 'Gọi');
  // Thanh không đọc nội dung (form, hotline, công tắc Mua thịt về): ở MỌI trang — chính, con, chính sách, lạ — vẫn đúng năm
  // ô, cùng đường dẫn và nhãn; chỉ ô đang xem đổi.
  for (const nn of NGON_NGU) {
    const goc = dieuHuongDay(nn, duongDanTuongUng('/', nn)).map(m => `${m.url} ${m.chu} ${m.bieuTuong}`).join('|');
    const thu = ['/', '/thuc-don', '/phan-thit-bo', '/mua-thit-ve', '/tuyen-dung', '/quyen-rieng-tu'].map(v => duongDanTuongUng(v, nn))
      .concat(['/404', '/khong-co-trang-nay', `${duongDanTuongUng('/mua-thit-ve', nn)}/ket-qua`]);
    const lech = thu.filter(v => dieuHuongDay(nn, v).map(m => `${m.url} ${m.chu} ${m.bieuTuong}`).join('|') !== goc);
    ok(`[${nn}] Thanh luôn đủ năm ô, cùng đường dẫn và nhãn ở ${thu.length} trang (chính, con, chính sách, lạ)`, lech.length === 0, lech.join(', '));
  }
});

// ===========================================================================
await nhom('4 · MÃ NGUỒN: FORM MÀN ĐẦU, TRANG HỎI BÀN, LAYOUT, THANH ĐIỀU HƯỚNG', async () => {
  const kmd = doc('components', 'KhoiMoDau.astro');
  ok('Màn đầu: thanh hỏi bàn nhanh chỉ khi form mở (formHoiBanMo), không thì hai nút của nutMoDau như trước',
     kmd.includes('const hoiNhanh = formHoiBanMo(nd);') && /\{hoiNhanh \? \(/.test(kmd) && kmd.includes("<div class=\"hang-nut kmd-nut\">"));
  ok('Màn đầu: form GET tới nút chính (trang Hỏi bàn) + #hb-gio, có tên cho trình đọc màn hình',
     kmd.includes('<form class="kmd-nut kmd-hoi" method="get" action={`${nut[0].url}#hb-gio`} aria-label={t.hoiBanNhanh}>'));
  ok('Màn đầu: hai ô chọn có nhãn (label for) — ngay (ngayHoiNhanh, chọn sẵn hôm nay) và so_khach (1–8, chọn sẵn 2)',
     kmd.includes('<label for="kmd-ngay">{t.ngayDen}</label>') && kmd.includes('<select id="kmd-ngay" name="ngay">')
       && kmd.includes('<label for="kmd-so-khach">{t.soNguoi}</label>') && kmd.includes('<select id="kmd-so-khach" name="so_khach">')
       && kmd.includes('const ngayChon = hoiNhanh ? ngayHoiNhanh(ngonNgu) : [];') && kmd.includes('selected={n === SO_KHACH_MAC_DINH}'));
  // Hướng A (07/12/2026): dải đặt bàn nhanh chỉ còn MỘT nút — nút gửi; đường sang Thực đơn là ô lối tắt phía trên.
  const form = /<form class="kmd-nut kmd-hoi"[\s\S]*?<\/form>/.exec(kmd)?.[0] ?? '';
  ok('Màn đầu: dải đặt bàn nhanh có đúng một nút — nút gửi (nut[0], "Đặt bàn"), không nút viền thứ hai trong form',
     (form.match(/<button\b/g) ?? []).length === 1 && form.includes('<button type="submit" class="nut nut-chinh">{nut[0].chu}</button>')
       && !form.includes('nut-vien') && !form.includes('nut[1]') && !/<a\b/.test(form), form ? '' : 'không thấy form');
  ok('Màn đầu: dải mở bằng ô ẩn nguồn khách (PR #247) rồi dòng t.phuDatBan, hai ô chọn và nút gửi nằm chung .kmd-chon',
     /<form class="kmd-nut kmd-hoi"[^>]*>\s*\{Object\.entries\(nguonTuDiaChi\(Astro\.url\)\)\.map\(\(\[k, v\]\) => v && <input type="hidden" name=\{k\} value=\{v\} \/>\)\}\s*<p class="kmd-hoi-dau">\{t\.phuDatBan\}<\/p>\s*<div class="kmd-chon">[\s\S]*name="ngay"[\s\S]*name="so_khach"[\s\S]*<button type="submit"[^>]*>\{nut\[0\]\.chu\}<\/button>\s*<\/div>\s*<\/form>/.test(form));
  const mo = nutMoDau(nd({ form_dat_ban_dang_mo: true }), 'vi');
  ok('Khi form mở, nut[0] là "Hỏi bàn" tới /dat-ban và nut[1] là "Khám phá thực đơn" — form màn đầu gửi đúng trang',
     mo[0].url === '/dat-ban' && mo[0].kieu === 'chinh' && mo[1].url === '/thuc-don', JSON.stringify(mo));

  const datBan = doc('components', 'TrangDatBan.astro');
  // Bố cục 07/12/2026: số người là chip radio (cùng lưới với khung giờ) thay ô chọn — cùng tên so_khach, cùng giá trị 1 đến 8.
  ok('Trang Hỏi bàn: chip số người dùng tên so_khach (đúng tên màn đầu gửi), giá trị SO_KHACH_HOI_NHANH, chọn sẵn soKhachTuUrl(?so_khach=); không còn ô chọn',
     datBan.includes("const soKhachXin = Astro.url.searchParams.get('so_khach');") && datBan.includes('const soKhachChon = soKhachTuUrl(soKhachXin);')
       && datBan.includes('{SO_KHACH_HOI_NHANH.map(n => (')
       && datBan.includes('<input type="radio" name="so_khach" value={n} checked={n === soKhachChon} required />')
       && !datBan.includes('<select id="hb-so-khach"'));
  ok('Trang Hỏi bàn: ngày đọc từ ?ngay= (pages/dat-ban.astro → tinhTrangDatBan), khung giờ có id hb-gio',
     doc('pages', 'dat-ban.astro').includes("Astro.url.searchParams.get('ngay')") && datBan.includes('id="hb-gio"'));
  ok('Trang Hỏi bàn: số người HỢP LỆ khách vừa chọn ở màn đầu thắng bản nháp đã lưu; số lạ thì bản nháp vẫn được điền lại',
     datBan.includes('const soKhachTuDiaChi = soKhachXin !== null && soKhachChon === Number(soKhachXin.trim());')
       && datBan.includes("data-chon-tu-dia-chi={soKhachTuDiaChi ? '' : undefined}")
       // Một hàm điền bản nháp cho cả form có sẵn lúc mở trang và form dựng tại chỗ (trang mở ở ngày hết chỗ): cùng luật.
       && datBan.includes(`if (f.querySelector('[data-o="so_khach"]')?.hasAttribute('data-chon-tu-dia-chi')) continue;`)
       && datBan.includes('if (form && daLuu) dienLaiBanNhap(form, daLuu, ngayDangHien);')
       && datBan.includes('if (banNhap) dienLaiBanNhap(moi, banNhap, ngay);'));
  ok('Trang Hỏi bàn: đổi ngày (form GET) mang số người theo — ô ẩn so_khach, script ghi số đang chọn trước khi gửi',
     datBan.includes('{soKhachTuDiaChi && <input type="hidden" name="so_khach" value={soKhachChon} data-so-khach-giu />}')
       && datBan.includes("if (giuSoKhach && o?.so_khach) giuSoKhach.value = o.so_khach;"));

  const trang = doc('layouts', 'Trang.astro');
  ok('Trang.astro: thanh điều hướng đáy đứng ngay sau chân trang; ThanhHanhDong không còn',
     /<ChanTrang [^>]*\/>\s*\{\/\*[^*]*\*\/\}\s*<DieuHuongDay ngonNgu=\{ngonNgu\} duongDan=\{duongDan\} \/>/.test(trang) && !trang.includes('ThanhHanhDong'));
  ok('ThanhHanhDong.astro đã xoá (thanh điều hướng đáy thay nó)', !existsSync(join(WEB, 'components', 'ThanhHanhDong.astro')));
  const dhd = doc('components', 'DieuHuongDay.astro');
  ok('DieuHuongDay.astro: <nav> bề mặt trắng be-trang, tên t.dieuHuongChinh, danh sách từ dieuHuongDay()',
     dhd.includes('<nav class="dieu-huong-day be-trang" aria-label={t.dieuHuongChinh}>') && dhd.includes('const muc = dieuHuongDay(ngonNgu, duongDan);'));
  ok('DieuHuongDay.astro: mỗi ô là link thường, aria-current, biểu tượng + chữ; không <script>',
     dhd.includes('<a href={m.url} aria-current={m.hienTai}><BieuTuong ten={m.bieuTuong} /><span>{m.chu}</span></a>') && !dhd.includes('<script'));
  ok('DieuHuongDay.astro: dính đáy (sticky), đệm env(safe-area-inset-bottom), chỉ ẩn từ 1080px — màn thấp (cao ≤ 500px) VẪN có thanh',
     /\.dieu-huong-day \{\s*position: sticky; bottom: 0;/.test(dhd) && dhd.includes('padding-bottom: env(safe-area-inset-bottom, 0px);')
       && /@media \(min-width: 1080px\) \{\s*\.dieu-huong-day \{ display: none; \}/.test(dhd) && !/max-height: 500px\)[^{]*\{\s*\.dieu-huong-day \{ display: none/.test(dhd));
  ok('DieuHuongDay.astro: màn thấp từ 540px rộng — biểu tượng cạnh chữ, ô 48px (thanh 49px)',
     /@media \(min-width: 540px\) and \(max-height: 500px\) \{\s*a \{ flex-direction: row;[^}]*min-height: 48px;/.test(dhd));
  ok('DieuHuongDay.astro: biểu tượng 24px, chữ 13px (--co-ti), ô cao 63px + nét kẻ 1px (vùng chạm ≥ 48px)',
     dhd.includes('a :global(svg) { width: 24px; height: 24px;') && dhd.includes('font-size: var(--co-ti)') && dhd.includes('min-height: 63px'));
  ok('DieuHuongDay.astro: ô đang xem khác bằng chữ đậm và vạch đỏ, không chỉ bằng màu',
     dhd.includes('a[aria-current] { color: var(--nhan); font-weight: 800; }') && /a\[aria-current\]::before \{[^}]*height: 3px;/.test(dhd));
  const css = readFileSync(join(WEB, 'styles', 'cong-khai.css'), 'utf8');
  ok('cong-khai.css: --cao-dhd = chiều cao thanh ở từng mốc — 64px dưới 1080px, 49px ở màn thấp từ 540px rộng, 0 từ 1080px; scroll-padding-bottom theo nó',
     css.includes('html:has(body.ck) { --cao-dhd: 0px; }') && css.includes('@media (max-width: 1079.98px) {')
       && /--cao-dhd: calc\(64px \+ env\(safe-area-inset-bottom, 0px\)\);\s*scroll-padding-bottom: calc\(var\(--cao-dhd\) \+ 12px\);/.test(css)
       && /@media \(max-width: 1079\.98px\) and \(min-width: 540px\) and \(max-height: 500px\) \{\s*html:has\(body\.ck\) \{ --cao-dhd: calc\(49px \+ env\(safe-area-inset-bottom, 0px\)\); \}/.test(css));
  ok('Thanh giỏ của Mua thịt về đứng ngay trên thanh điều hướng (bottom: var(--cao-dhd))',
     doc('components', 'TrangMuaThitVe.astro').includes('position: sticky; bottom: var(--cao-dhd, 0px);'));
  ok('In: thanh điều hướng đáy không in', /@media print \{[\s\S]*?\.dieu-huong-day[\s\S]*?display: none/.test(css));
  // Trang Đến Beeftown: "Chỉ đường" và Gọi ngay phần mở đầu (thanh hành động cũ từng lo hai nút này trên điện thoại).
  const den = doc('components', 'TrangDenBeeftown.astro');
  const moDauDen = den.slice(den.indexOf('<section class="mo-dau-trang'), den.indexOf('</section>', den.indexOf('<section class="mo-dau-trang')));
  ok('Đến Beeftown: phần mở đầu có nút "Chỉ đường" (link Maps đã công bố) và nút Gọi (hotline đã công bố), mỗi nút chỉ khi đã công bố',
     /\{lh\.maps && <a class="nut nut-chinh" href=\{lh\.maps\} rel="noopener"><span>\{t\.chiDuong\}<\/span><BieuTuong ten="mui-ten" \/><\/a>\}/.test(moDauDen)
       && /\{lh\.goi && lh\.hotline && <a [^>]*href=\{lh\.goi\}><BieuTuong ten="dien-thoai" \/><span>\{t\.goi\}<\/span><\/a>\}/.test(moDauDen)
       && moDauDen.indexOf('db-nut-dau') > moDauDen.indexOf('<h1'));
});

process.exit(ketThuc('MÀN ĐẦU MỚI: HỎI BÀN NHANH, THANH ĐIỀU HƯỚNG ĐÁY ĐIỆN THOẠI'));
