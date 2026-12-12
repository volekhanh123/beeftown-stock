/**
 * BEEFTOWN — TRANG "CÁC PHẦN THỊT BÒ" (/phan-thit-bo, /en/beef-cuts, /ko/beef-cuts)
 * =================================================================================
 *
 *     node test/test-cong-khai-phan-bo.mjs
 *
 * Trang trụ cột cho người đang tìm tên các phần thịt ("đầu thăn ngoại", "dẻ sườn bò là phần nào"). Chữ nằm ở
 * web/src/lib/phan-bo.ts, trang ở web/src/components/TrangPhanBo.astro. File này gác điều Khánh đã quyết
 * ngày 23/11/2026 và điều tài liệu đào tạo cấm:
 *
 *   1. Tên tiếng Việt: sáu phần bò ở quầy Khánh chốt 04/12/2026 (đầu thăn ngoại, nạc vai bò, diềm thăn bò, lõi vai bò,
 *      lõi vai bò nguyên gân, dẻ sườn bò) cộng gói LA Galbi; không "thăn vai", không Thăn mông bò (ngừng bán 04/12/2026),
 *      không ba chỉ bò (bỏ 04/12/2026). Bản tiếng Hàn dùng tên Hàn, bản tiếng Anh dùng tên Anh.
 *   2. Chữ không được viết: giống bò / cấp hạng / xuất xứ (Wagyu, MB9, A5, Úc, Hanwoo), số ngày ủ, giá, "bếp từ",
 *      than, Chimasal (chưa chốt tên); không câu so sánh nhất (cả danh sách chữ cấm của trang công khai).
 *   3. Lõi vai (04/12/2026): hai phần của cùng một khối cơ — lõi vai bò (Flat iron) đã lọc gân giữa, lõi vai bò nguyên gân
 *      (Oyster blade) còn gân. Tài liệu đào tạo tự mâu thuẫn về gân (mục 05 "đã loại bỏ", mục 09 "ăn được sau khi ủ"):
 *      trang chỉ nói gân còn hay đã lọc, không nói gì về ủ; phần nguyên gân dặn hỏi nhân viên quầy khay được cắt thế nào.
 *   4. Ba thứ tiếng đủ: mọi chuỗi có vi, en, ko; bản Hàn có chữ Hàn, bản Anh không lẫn chữ Việt có dấu ngoài tên riêng.
 *   5. Đường dẫn: dòng trong CAP_DUONG_DAN (sitemap và hreflang theo đó), ba file trang khai đúng đường dẫn,
 *      tiêu đề và mô tả đúng cỡ.
 *   6. Ảnh: bảy ảnh CHỤP THẬT (minhHoa: false — không nhãn "Ảnh minh họa", Khánh quyết 23/11/2026). Từ 12/12/2026 năm phần
 *      là ảnh khay của chính quán (thư viện ảnh của quán; alt gọi tên Beeftown), lõi vai bò và LA Galbi là ảnh của người
 *      khác (alt không nói là ảnh của quán). Lõi vai bò nguyên gân có ảnh khay riêng, không mượn ảnh flat iron đã lọc gân.
 *      Khối nguồn ảnh cuối trang bỏ cùng ngày (ảnh diềm thăn CC BY 2.0 đã thay; Khánh 07/12/2026: "Rồi nguồn ảnh không cần
 *      note đâu"); nguồn từng ảnh ghi trong web/cong-cu/anh/NGUON-ANH-PHAN-BO.md.
 *   7. Trang: một h1, mỗi phần có neo (#pb-la-galbi được trang Mua thịt về trỏ tới), hỏi đáp có câu "Dẻ sườn bò là phần nào?", tên ngoại ngữ có thuộc tính lang.
 *   9. Trang gọn một nửa (07/12/2026, bản mẫu A4 Khánh duyệt): hàng chip một link #pb-<id> mỗi phần, tên hàng «Các phần thịt
 *      bò»; mỗi thẻ hiện sẵn ảnh, tên, tên gọi khác, "Cảm giác khi ăn", "Hợp với ai", link gói, gập "Nằm ở đâu", "Ăn ra
 *      sao", "Cách nướng" và dòng riêng dưới «Xem thêm» / «Thu gọn» (<details>, chạy khi tắt JavaScript); "Chọn phần thịt
 *      theo khẩu vị" gập chung một lần; hình con bò bỏ hẳn (file, <defs>, hình trong thẻ, dòng nguồn). Trang đã dựng:
 *      web/kiem-tra/trinh-duyet.mjs nhóm 14 (không mất câu nào, chip dính, nhảy đúng chỗ, bàn phím, tắt JavaScript, chiều cao).
 *  10. Hỏi đáp có cấu trúc (12/12/2026, bản soát SEO): một khối JSON-LD FAQPage, câu hỏi và câu trả lời trùng NGUYÊN chữ
 *      đang hiện ở mục "Câu hỏi thường gặp", đúng thứ tiếng của trang, không thêm câu nào.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC, 'web');
const SRC = join(WEB, 'src');
const nap = f => import(pathToFileURL(join(SRC, 'lib', f)).href);
const doc = (...p) => readFileSync(join(...p), 'utf8');
const { PHAN_BO, CHU_PHAN_BO, hoiDapJsonLd } = await nap('phan-bo.ts');
const { CAP_DUONG_DAN, NGON_NGU } = await nap('chu.ts');
const { DANH_MUC_ANH } = await nap('anh.ts');
const { timChuoiCam } = await nap('chuoi-cam.js');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRANG CÁC PHẦN THỊT BÒ');

// Chép tay ở đây, KHÔNG đọc từ phan-bo.ts: sửa nhầm một tên ở đó thì phép thử này đỏ.
// Lõi vai bò = Flat iron, Lõi vai bò nguyên gân = Oyster blade: bảng giá Khánh chốt 04/12/2026.
const TEN_VI = { 'dau-than-ngoai': 'Đầu thăn ngoại', 'de-suon': 'Dẻ sườn bò', 'diem-than': 'Diềm thăn bò', 'nac-vai': 'Nạc vai bò', 'loi-vai': 'Lõi vai bò',
  'loi-vai-nguyen-gan': 'Lõi vai bò nguyên gân', 'la-galbi': 'LA Galbi (sườn bò cắt ngang)' };
const TEN_EN = { 'dau-than-ngoai': 'Ribeye', 'de-suon': 'Rib finger', 'diem-than': 'Outside skirt', 'nac-vai': 'Chuck eye roll', 'loi-vai': 'Flat iron',
  'loi-vai-nguyen-gan': 'Oyster blade', 'la-galbi': 'LA galbi (flanken-cut short ribs)' };
const TEN_KO = { 'dau-than-ngoai': '꽃등심', 'de-suon': '갈비살', 'diem-than': '안창살', 'nac-vai': '윗등심', 'loi-vai': '플랫아이언', 'loi-vai-nguyen-gan': '부채살',
  'la-galbi': 'LA갈비' };
// Sáu phần bò ở quầy (Khánh chốt 04/12/2026): đều phải có mục trên trang.
const SAU_PHAN_QUAY = ['dau-than-ngoai', 'nac-vai', 'diem-than', 'loi-vai', 'loi-vai-nguyen-gan', 'de-suon'];
// Ảnh của từng phần (12/12/2026: phần nào cũng có ảnh; lõi vai bò nguyên gân hết khung chờ khay).
const ANH_CUA_PHAN = {
  'dau-than-ngoai': 'phan-bo-dau-than-ngoai', 'de-suon': 'phan-bo-de-suon', 'diem-than': 'phan-bo-diem-than',
  'nac-vai': 'phan-bo-nac-vai', 'loi-vai': 'phan-bo-loi-vai', 'loi-vai-nguyen-gan': 'phan-bo-loi-vai-nguyen-gan', 'la-galbi': 'phan-bo-la-galbi',
};
const CO_ANH = Object.values(ANH_CUA_PHAN);
// Năm ảnh khay của chính quán (thư viện ảnh của quán, 12/12/2026); hai ảnh còn lại là ảnh của người khác.
const ANH_KHAY_QUAN = ['phan-bo-dau-than-ngoai', 'phan-bo-de-suon', 'phan-bo-diem-than', 'phan-bo-nac-vai', 'phan-bo-loi-vai-nguyen-gan'];
const CHU_VIET_CO_DAU = /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

/** Mọi chuỗi trong một cây dữ liệu, kèm đường đi tới nó. */
function moiChuoi(x, duong = '') {
  if (typeof x === 'string') return [[duong, x]];
  if (Array.isArray(x)) return x.flatMap((v, i) => moiChuoi(v, `${duong}[${i}]`));
  if (x && typeof x === 'object') return Object.entries(x).flatMap(([k, v]) => moiChuoi(v, duong ? `${duong}.${k}` : k));
  return [];
}
const TAT_CA = [...moiChuoi(PHAN_BO, 'PHAN_BO'), ...moiChuoi(CHU_PHAN_BO, 'CHU_PHAN_BO')];
const CHU_TRANG = TAT_CA;
/** Chuỗi của một thứ tiếng: đường đi kết thúc bằng .vi / .en / .ko. */
const theoNgon = nn => CHU_TRANG.filter(([d]) => d.endsWith(`.${nn}`));

await nhom('1 · TÊN TIẾNG VIỆT, HÀN, ANH CỦA CÁC PHẦN THỊT', async () => {
  ok('Đúng bảy mục, theo thứ tự trang: đầu thăn ngoại, dẻ sườn bò, diềm thăn bò, nạc vai bò, lõi vai bò, lõi vai bò nguyên gân, LA Galbi',
     JSON.stringify(PHAN_BO.map(p => p.id)) === JSON.stringify(Object.keys(TEN_VI)), PHAN_BO.map(p => p.id).join(', '));
  ok('Sáu phần bò ở quầy Khánh chốt 04/12/2026 đều có mục: đầu thăn ngoại, nạc vai bò, diềm thăn bò, lõi vai bò, lõi vai bò nguyên gân, dẻ sườn bò',
     SAU_PHAN_QUAY.every(id => PHAN_BO.some(p => p.id === id)), SAU_PHAN_QUAY.filter(id => !PHAN_BO.some(p => p.id === id)).join(', '));
  for (const p of PHAN_BO) {
    ok(`${p.id}: tên Việt "${TEN_VI[p.id]}", tên Anh "${TEN_EN[p.id]}", tên Hàn "${TEN_KO[p.id]}", có phiên âm Latin của tên Hàn`,
       p.ten.vi === TEN_VI[p.id] && p.ten.en === TEN_EN[p.id] && p.ten.ko === TEN_KO[p.id] && /^[A-Za-z][A-Za-z ()-]+$/.test(p.ten.en) && /^[A-Za-z ]+$/.test(p.hanLatin),
       JSON.stringify(p.ten) + ' ' + p.hanLatin);
  }
  ok('Bảng so sánh có đúng một hàng cho mỗi mục, cùng thứ tự trang', JSON.stringify(Object.keys(CHU_PHAN_BO.bang)) === JSON.stringify(PHAN_BO.map(p => p.id)),
     Object.keys(CHU_PHAN_BO.bang).join(', '));
  ok('Mỗi mục có chữ "Nằm ở đâu" đủ ba thứ tiếng (hình con bò bỏ ngày 07/12/2026: chữ là chỗ duy nhất nói vị trí)',
     PHAN_BO.every(p => NGON_NGU.every(nn => (p.noi[nn] ?? '').length > 30)), PHAN_BO.filter(p => !NGON_NGU.every(nn => (p.noi[nn] ?? '').length > 30)).map(p => p.id).join(', '));
  const moiChu = TAT_CA.map(([, c]) => c).join('\n');
  ok('Không nhắc Thăn mông bò (ngừng bán 04/12/2026) hay ba chỉ bò (mục bỏ 04/12/2026: quầy không bán, trang Mua thịt về không còn gói)',
     !/thăn mông|upper sirloin|top sirloin|ba chỉ|short plate|우삼겹|usamgyeop/i.test(moiChu), moiChu.match(/thăn mông|upper sirloin|top sirloin|ba chỉ|short plate|우삼겹|usamgyeop/i)?.[0]);
  const toanVi = theoNgon('vi').map(([, c]) => c).join('\n');
  ok('Không chỗ nào viết "thăn vai" (mỗi nơi dùng cho một phần khác nhau: top blade, T-bone, ribeye — Khánh dặn tránh)',
     !/thăn vai/i.test(toanVi) && !/thăn vai/i.test(TAT_CA.map(([, c]) => c).join('\n')));
  ok('Đầu thăn ngoại luôn có chữ "đầu": câu hỏi đáp nói thẳng "thăn ngoại" không có chữ "đầu" là striploin',
     /striploin/.test(CHU_PHAN_BO.hoi[1].d.vi) && /striploin/.test(CHU_PHAN_BO.hoi[1].d.en) && /đầu/.test(CHU_PHAN_BO.hoi[1].d.ko));
  ok('Chimasal / yukhoe CHƯA có trong trang (chưa chốt tên tiếng Việt cho phần thịt này)',
     !/chimasal|치마살|yukhoe|육회|flank steak/i.test(TAT_CA.map(([, c]) => c).join('\n')));
  ok('Tên Hàn của các phần chỉ xuất hiện như tên gọi khác / bản Hàn; trang tiếng Việt không dùng chúng làm tiêu đề',
     PHAN_BO.every(p => p.ten.vi !== p.ten.ko && !/[가-힣]/.test(p.ten.vi)));
});

await nhom('2 · CHỮ KHÔNG ĐƯỢC VIẾT', async () => {
  const gop = TAT_CA.map(([, c]) => c).join('\n');
  ok('Không giống bò, cấp hạng, xuất xứ: Wagyu, MB9, A5, Hanwoo, Úc, Australia, 호주',
     !/wagyu|와규|\bMB\s?9\b|\bA5\b|hanwoo|한우|\bÚc\b|australia|호주|nhập khẩu|imported/i.test(gop));
  ok('Không số ngày ủ, không phần trăm, không giá tiền, không khối lượng khay (nhãn khay ghi)',
     !/\d+\s?ngày|\d+\s?days?|\d+\s?일|\d+\s?%|\d[\d.,]*\s?(đ\b|vnđ|vnd|₫|\bg\b|gram|kg)/i.test(gop), gop.match(/\d+\s?ngày|\d+\s?%|\d[\d.,]*\s?(đ\b|vnđ|vnd|₫|\bg\b|gram|kg)/i)?.[0]);
  ok('Bàn nướng là vỉ gas: không "bếp từ", không than, củi, khói, charcoal, 숯',
     !/bếp từ|induction|than hoa|than củi|charcoal|\bcủi\b|khói|smoke|숯/i.test(gop), gop.match(/bếp từ|than hoa|khói|smoke/i)?.[0]);
  ok('Không claim so sánh nhất hay lợi thế giá: ngon nhất, tốt nhất, best, rẻ hơn, 최고…',
     !/ngon nhất|tốt nhất|số một|\bbest\b|\bthe best\b|rẻ hơn|cheaper|최고|가성비/i.test(gop));
  const bi = CHU_TRANG.flatMap(([d, c]) => timChuoiCam(c).map(m => `${d}: ${m.tim_thay}`));
  ok('Qua đúng danh sách chữ cấm của trang công khai (src/lib/chuoi-cam.js) — chuỗi nào cũng sạch', bi.length === 0, bi.join(' | '));
  // Tên các trang ảnh kho bị cấm in lên trang (chuoi-cam.js). Khối nguồn ảnh bỏ ngày 12/12/2026: không còn chuỗi nguon….
  ok('Không còn chữ của khối nguồn ảnh (nguonTieuDe, nguonDan, nguonDiemThan…) và không chuỗi nào in tên trang ảnh kho',
     !Object.keys(CHU_PHAN_BO).some(k => /^nguon/.test(k)) && !/unsplash|pexels|pixabay|shutterstock|wikimedia|creativecommons/i.test(TAT_CA.map(([, c]) => c).join('\n')),
     Object.keys(CHU_PHAN_BO).filter(k => /^nguon/.test(k)).join(', '));
});

await nhom('3 · LÕI VAI BÒ (FLAT IRON) VÀ LÕI VAI BÒ NGUYÊN GÂN (OYSTER BLADE) — 04/12/2026', async () => {
  const loi = PHAN_BO.find(p => p.id === 'loi-vai');
  const gan = PHAN_BO.find(p => p.id === 'loi-vai-nguyen-gan');
  if (!ok('Có cả hai mục, lõi vai bò nguyên gân đứng ngay sau lõi vai bò', !!loi && !!gan && PHAN_BO.indexOf(gan) === PHAN_BO.indexOf(loi) + 1)) return;
  // Tài liệu đào tạo tự mâu thuẫn về gân sau khi ủ, và chưa ai xác nhận việc ủ cho hàng trong ngày: không câu nào về ủ.
  const VE_U = /ăn được|edible|aged|ageing|aging|숙성|(?<!\p{L})ủ(?!\p{L})/iu;
  const LOC = { vi: /lọc bỏ gân/, en: /sinew is cut away/, ko: /힘줄을 떼어 낸/ };
  const CON = { vi: /giữ nguyên dải gân/, en: /sinew through the middle left in/, ko: /힘줄을 그대로 두었어요/ };
  const QUAY = { vi: /nhân viên quầy/, en: /counter staff/, ko: /정육 코너 직원/ };
  for (const nn of NGON_NGU) {
    const c = [loi, gan].flatMap(p => [p.noi[nn], p.an[nn], p.nuong[nn], p.hop[nn], CHU_PHAN_BO.bang[p.id][nn]]).join(' ');
    ok(`[${nn}] hai phần lõi vai không nói gì về ủ hay "ăn được sau khi ủ"`, !VE_U.test(c), c.match(VE_U)?.[0]);
    ok(`loi-vai [${nn}]: nói rõ dải gân giữa đã được lọc bỏ (flat iron)`, LOC[nn].test(loi.noi[nn]), loi.noi[nn]);
    ok(`loi-vai-nguyen-gan [${nn}]: nói rõ còn nguyên dải gân giữa (oyster blade) và dặn hỏi nhân viên quầy khay được cắt thế nào`,
       CON[nn].test(gan.noi[nn]) && QUAY[nn].test(gan.noi[nn]), gan.noi[nn]);
  }
  ok('Hỏi đáp có câu "Lõi vai bò và lõi vai bò nguyên gân khác nhau thế nào?" (bản Anh, Hàn gọi flat iron / oyster blade, 플랫아이언 / 부채살)',
     CHU_PHAN_BO.hoi.some(q => q.h.vi === 'Lõi vai bò và lõi vai bò nguyên gân khác nhau thế nào?' && /flat iron/i.test(q.h.en) && /oyster blade/i.test(q.h.en)
       && /플랫아이언/.test(q.h.ko) && /부채살/.test(q.h.ko)));
  // Trước 07/12/2026 hình con bò tô hai phần cùng một vùng; hình đã bỏ, chữ "Nằm ở đâu" của cả hai nói cùng một khối cơ.
  const BA_VAI = { vi: /khối cơ gần xương bả vai ở chân trước/, en: /muscle near the shoulder blade of the front leg/, ko: /앞다리 어깨뼈 가까이에 있는 근육/ };
  ok('Hai phần cùng một khối cơ ở bả vai: dòng "Nằm ở đâu" của cả hai nói khối cơ gần xương bả vai ở chân trước, ba thứ tiếng',
     NGON_NGU.every(nn => BA_VAI[nn].test(loi.noi[nn]) && BA_VAI[nn].test(gan.noi[nn])));
});

await nhom('4 · BA THỨ TIẾNG ĐỦ', async () => {
  const thieu = TAT_CA.filter(([d]) => /\.(vi|en|ko)$/.test(d)).filter(([, c]) => c.trim() === '').map(([d]) => d);
  ok('Mọi chuỗi vi / en / ko đều có chữ', thieu.length === 0, thieu.join(', '));
  const khongDu = [];
  const lanChuoi = (x, duong) => {
    if (x && typeof x === 'object' && !Array.isArray(x)) {
      const k = Object.keys(x);
      if (k.includes('vi') || k.includes('en') || k.includes('ko')) { if (!(k.includes('vi') && k.includes('en') && k.includes('ko'))) khongDu.push(duong); return; }
      for (const [a, v] of Object.entries(x)) lanChuoi(v, duong ? `${duong}.${a}` : a);
    } else if (Array.isArray(x)) x.forEach((v, i) => lanChuoi(v, `${duong}[${i}]`));
  };
  lanChuoi(PHAN_BO, 'PHAN_BO'); lanChuoi(CHU_PHAN_BO, 'CHU_PHAN_BO');
  ok('Mọi nhóm chữ khai đủ cả ba thứ tiếng — không thiếu một thứ tiếng nào', khongDu.length === 0, khongDu.join(', '));
  ok('Bản Hàn: mọi chuỗi có chữ Hàn (trừ nguồn ảnh) và viết 해요체 ở các câu dài',
     theoNgon('ko').filter(([, c]) => c.length > 40).every(([, c]) => /[가-힣]/.test(c) && /요[.?]?$|요\)?$/.test(c.trim())),
     theoNgon('ko').filter(([, c]) => c.length > 40 && !/요[.?]?$/.test(c.trim())).map(([d]) => d).join(', '));
  // Bản Anh không lẫn chữ Việt có dấu, trừ tên riêng: tên đặt trong ngoặc kép (“đầu thăn ngoại”, “diềm bụng”) và tên
  // tiếng Việt của các phần thịt (đứng cạnh tên Anh, vd. "Rib finger (galbisal in Korean, dẻ sườn bò in Vietnamese)").
  // Tên dài khớp trước ("lõi vai bò nguyên gân" trước "lõi vai bò"), ngoặc trong tên là chữ thường, không phải nhóm regex.
  const tenViet = new RegExp(Object.values(TEN_VI).map(t => t.toLowerCase()).sort((a, b) => b.length - a.length)
    .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  const anLanViet = theoNgon('en').filter(([, c]) => CHU_VIET_CO_DAU.test(c.replace(/“[^”]*”/g, '').replace(tenViet, '')));
  ok('Bản Anh không lẫn chữ Việt có dấu ngoài tên đặt trong ngoặc kép', anLanViet.length === 0, anLanViet.map(([d]) => d).join(', '));
});

await nhom('5 · ĐƯỜNG DẪN, TIÊU ĐỀ, MÔ TẢ', async () => {
  const dong = CAP_DUONG_DAN.find(c => c[0] === '/phan-thit-bo');
  ok('CAP_DUONG_DAN có dòng /phan-thit-bo ↔ /en/beef-cuts ↔ /ko/beef-cuts (sitemap và hreflang theo bảng này)',
     !!dong && dong[1] === '/en/beef-cuts' && dong[2] === '/ko/beef-cuts', JSON.stringify(dong));
  const FILE = { vi: ['pages', 'phan-thit-bo.astro'], en: ['pages', 'en', 'beef-cuts.astro'], ko: ['pages', 'ko', 'beef-cuts.astro'] };
  for (const nn of NGON_NGU) {
    const f = join(SRC, ...FILE[nn]);
    if (!ok(`${nn}: có file trang ${FILE[nn].join('/')}`, existsSync(f))) continue;
    const s = doc(f);
    const duong = s.match(/duongDan="([^"]+)"/)?.[1];
    const tieuDe = s.match(/tieuDe="([^"]+)"/)?.[1] ?? '';
    const moTa = s.match(/moTa="([^"]+)"/)?.[1] ?? '';
    ok(`${nn}: đường dẫn ${dong?.[NGON_NGU.indexOf(nn)]}, nạp TrangPhanBo với đúng thứ tiếng`,
       duong === dong?.[NGON_NGU.indexOf(nn)] && new RegExp(`<TrangPhanBo ngonNgu="${nn}"`).test(s) && new RegExp(`docNoiDung\\('${nn}'\\)`).test(s), duong);
    ok(`${nn}: tiêu đề kết thúc " — Beeftown", mô tả 80–170 ký tự (cùng kiểu các trang khác)`,
       / — Beeftown$/.test(tieuDe) && moTa.length >= 80 && moTa.length <= 170, `${tieuDe.length} / ${moTa.length}`);
  }
  const viS = doc(SRC, 'pages', 'phan-thit-bo.astro');
  ok('Tiêu đề tiếng Việt có ba cụm khóa: đầu thăn ngoại, dẻ sườn bò, diềm thăn bò',
     /đầu thăn ngoại/.test(viS) && /dẻ sườn bò/.test(viS) && /diềm thăn bò/.test(viS));
});

await nhom('6 · ẢNH: CHỤP THẬT, KHÔNG NHÃN, NGUỒN GHI TRONG REPO', async () => {
  for (const p of PHAN_BO) {
    const id = ANH_CUA_PHAN[p.id];
    if (id === null) continue; // chưa có ảnh: khung chờ, kiểm ở dưới
    const mt = DANH_MUC_ANH[id];
    if (ANH_KHAY_QUAN.includes(id)) {
      ok(`${id}: ảnh khay chụp tại quán (minhHoa: false), alt đủ ba thứ tiếng, gọi tên Beeftown và tem cân của quán`,
         !!mt && mt.minhHoa === false && ['vi', 'en', 'ko'].every(nn => typeof mt.alt?.[nn] === 'string' && /Beeftown/.test(mt.alt[nn]))
           && /tem cân/.test(mt.alt?.vi ?? '') && /scale label/.test(mt.alt?.en ?? ''), JSON.stringify(mt));
      continue;
    }
    ok(`${id}: ảnh chụp thật của người khác (minhHoa: false), alt đủ ba thứ tiếng, không nói đây là ảnh của quán`,
       !!mt && mt.minhHoa === false && ['vi', 'en', 'ko'].every(nn => typeof mt.alt?.[nn] === 'string')
         && !/Beeftown|của quán|ảnh chụp tại|taken at/i.test(Object.values(mt.alt ?? {}).join(' ')), JSON.stringify(mt));
  }
  const goi = doc(SRC, 'components', 'AnhPhanBo.astro');
  ok(`AnhPhanBo.astro gọi đúng ${CO_ANH.length} id ảnh, theo thứ tự trang, khung 4:3, hình thay là khay`,
     JSON.stringify([...goi.matchAll(/<Anh id="([^"]+)" ngonNgu=\{ngonNgu\} khung="4x3" sizes=\{sizes\} thayBang="khay" \/>/g)].map(m => m[1]))
       === JSON.stringify(CO_ANH));
  ok('Lõi vai bò nguyên gân có ảnh khay riêng (phan-bo-loi-vai-nguyen-gan), không mượn ảnh lõi vai bò đã lọc gân; AnhPhanBo không còn khung chờ KhungAnh',
     /\{phan === 'loi-vai-nguyen-gan' && <Anh id="phan-bo-loi-vai-nguyen-gan" /.test(goi) && !/phan === 'loi-vai-nguyen-gan' && <Anh id="phan-bo-loi-vai"/.test(goi)
       && !/<KhungAnh\b|import KhungAnh/.test(goi) && /부채살/.test(DANH_MUC_ANH['phan-bo-loi-vai-nguyen-gan']?.alt?.ko ?? ''));
  const trang = doc(SRC, 'components', 'TrangPhanBo.astro');
  // Phần template: bỏ khối --- … ---, <style> và chú thích (chú thích đầu file nhắc chuyện nhãn).
  const mauTrang = trang.replace(/^---[\s\S]*?\n---/, '').replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  ok('Trang không tự gắn nhãn "Ảnh minh họa" (t.anhMinhHoa) — ảnh thật không có nhãn đó; chữ của trang cũng không có',
     !/anhMinhHoa|<figcaption class="chu-thich-anh"/.test(mauTrang) && !/minh họa|Illustrative|연출/i.test(JSON.stringify(CHU_PHAN_BO)));
  ok('Trang không in khối nguồn ảnh (bỏ 12/12/2026): không chữ nguon…, không CC BY, không link giấy phép hay trang gốc của ảnh',
     !/nguon|CC BY|creativecommons|wikimedia/i.test(mauTrang), mauTrang.match(/nguon\w*|CC BY|creativecommons|wikimedia/i)?.[0]);
  ok('phan-bo.ts không còn NGUON_ANH_DIEM_THAN (trang gốc, giấy phép của ảnh diềm thăn cũ)', !doc(SRC, 'lib', 'phan-bo.ts').includes('NGUON_ANH_DIEM_THAN'));
  const tep = doc(WEB, 'cong-cu', 'anh', 'NGUON-ANH-PHAN-BO.md');
  ok('web/cong-cu/anh/NGUON-ANH-PHAN-BO.md ghi nguồn của từng id ảnh, việc làm mờ số tiền trên tem, và ảnh đã thay (diềm thăn CC BY 2.0)',
     CO_ANH.every(id => tep.includes('`' + id + '`')) && /làm mờ/.test(tep) && /CC BY 2\.0/.test(tep));
  const duongTam = join(WEB, 'public');
  ok('Tệp nguồn ảnh nằm ngoài public/ (tên kho ảnh không lên trang)', !existsSync(join(duongTam, 'NGUON-ANH-PHAN-BO.md')));
});

await nhom('7 · TRANG: MỘT H1, MỖI PHẦN CÓ NEO, HỎI ĐÁP, LANG CỦA TÊN NGOẠI NGỮ', async () => {
  const trang = doc(SRC, 'components', 'TrangPhanBo.astro');
  ok('Đúng một <h1> trong component', (trang.match(/<h1\b/g) ?? []).length === 1);
  ok('Mỗi phần thịt là một <section> có neo #pb-<id> và aria-labelledby; bảng so sánh trỏ tới đúng các neo đó',
     /id=\{`pb-\$\{p\.id\}`\}/.test(trang) && /aria-labelledby=\{`pb-h-\$\{p\.id\}`\}/.test(trang) && /href=\{`#pb-\$\{p\.id\}`\}/.test(trang));
  ok('Tên gọi khác đánh dấu thứ tiếng của từng tên: <span lang={k.ng}>', /<span lang=\{k\.ng\}>/.test(trang));
  ok('Hỏi đáp dùng <details> / <summary> (mở được khi tắt JavaScript), có câu "Dẻ sườn bò là phần nào?"',
     /<details>/.test(trang) && /<summary>/.test(trang) && CHU_PHAN_BO.hoi.some(q => q.h.vi === 'Dẻ sườn bò là phần nào?'));
  ok('Nút Đặt bàn chỉ khi có kênh thật (coKenhHoiBan); Xem thực đơn luôn có — cùng cách trang Đến Beeftown',
     /coKenh && <a class="nut nut-chinh" href=\{duongDanTuongUng\('\/dat-ban', ngonNgu\)\}>\{t\.datBan\}<\/a>/.test(trang) && /duongDanTuongUng\('\/thuc-don', ngonNgu\)/.test(trang));
  // Hình con bò (krypt, CC0) bỏ ngày 07/12/2026 theo bản mẫu A4: không file, không <defs>, không hình trong thẻ, không chữ của hình.
  ok('Hình con bò đã bỏ: không còn lib/so-do-con-bo.ts, trang không nạp nó, không <svg>/<use> hay #pb-con / #pb-vung-<id>, không chú thích, nhãn hay dòng nguồn của hình',
     !existsSync(join(SRC, 'lib', 'so-do-con-bo.ts')) && !/so-do-con-bo|<svg|<use |pb-con-bo|pb-vung-|#pb-con\b/.test(trang)
       && !('hinhConBo' in CHU_PHAN_BO) && !('viTri' in CHU_PHAN_BO) && !('nguonConBo' in CHU_PHAN_BO)
       && !/krypt|openclipart|con bò nhìn nghiêng|cow diagram|소 그림/i.test(TAT_CA.map(([, c]) => c).join('\n')));
  const nuong = CHU_PHAN_BO.nuong.map(m => m.vi).join(' ');
  ok('Phần "nướng chung" chỉ có điều tài liệu đào tạo nêu: nói trước mức chín, nếm thử, chuyển ra rìa vỉ, lật thịt, nhờ nhân viên nướng giúp',
     CHU_PHAN_BO.nuong.length === 5 && /(mức|độ) chín/.test(nuong) && /nếm/.test(nuong) && /rìa vỉ/.test(nuong) && /nhân viên nướng giúp/.test(nuong));
});

await nhom('8 · GÓI MUA VỀ: LA GALBI, RIBEYE CÒN NẮP (23/11/2026); MỤC BA CHỈ BÒ BỎ 04/12/2026', async () => {
  const trang = doc(SRC, 'components', 'TrangPhanBo.astro');
  const id = ten => PHAN_BO.find(p => p.id === ten);
  // Từ 07/12/2026 không còn hình pb-vung-<id> (hình con bò bỏ); không link nào trỏ tới nó.
  ok('Neo cố định cho trang Mua thịt về: #pb-la-galbi (section id = pb-<id>; tiêu đề pb-h-<id>) — KHÔNG đổi tên',
     !!id('la-galbi') && /id=\{`pb-\$\{p\.id\}`\}/.test(trang) && /id=\{`pb-h-\$\{p\.id\}`\}/.test(trang));
  ok('Không còn mục ba chỉ bò (04/12/2026: quầy không bán, trang Mua thịt về không có gói ba chỉ bò)', !id('ba-chi'));
  ok('Ribeye còn nắp: ghi chú nằm TRONG phần đầu thăn ngoại (them), ba thứ tiếng, nhắc tên "Ribeye with Cap" và phần nắp',
     NGON_NGU.every(nn => /Ribeye with Cap/i.test(id('dau-than-ngoai').them?.chu[nn] ?? '')) && id('dau-than-ngoai').coGoiMuaVe === true);
  // 07/12/2026 · Khánh: "LA Galbi không phải đông lạnh nhé, bỏ vụ bán đông lạnh đi" (chọn: bán như thịt mát). LA Galbi
  // là thịt mát, vẫn bán trên trang Mua thịt về: thẻ có lại dòng "Mua về nhà", link và câu mở đầu như trước PR #243
  // (9a9220a), chỉ bỏ chữ cấp đông / frozen / 냉동.
  ok('LA Galbi: sườn bò cắt ngang xương (flanken), có xương, đã ướp sẵn — đúng mô tả của quán trên trang Mua thịt về',
     /cắt ngang/.test(id('la-galbi').noi.vi) && /flanken/i.test(id('la-galbi').noi.vi) && /đã ướp sẵn, dễ ăn cho cả nhà/.test(id('la-galbi').an.vi)
       && /còn xương, đã ướp sẵn\./.test(id('la-galbi').them?.chu.vi ?? ''));
  const laGalbiChu = JSON.stringify([id('la-galbi'), CHU_PHAN_BO.bang['la-galbi']]);
  ok('HỒI QUY LA Galbi mát: thẻ và hàng bảng LA Galbi (vi / en / ko) không chữ cấp đông, rã đông, ngăn đá, frozen, 냉동',
     !/cấp đông|rã đông|ngăn đá|đông lạnh|frozen|thaw|냉동|해동/i.test(laGalbiChu), laGalbiChu);
  ok('HỒI QUY LA Galbi mát: thẻ LA Galbi có lại dòng "Mua về nhà" (them, ba thứ tiếng) và link sang trang Mua thịt về (coGoiMuaVe)',
     id('la-galbi').coGoiMuaVe === true && id('la-galbi').them?.nhan.vi === 'Mua về nhà'
       && NGON_NGU.every(nn => (id('la-galbi').them?.chu[nn] ?? '').length > 20));
  ok('HỒI QUY LA Galbi mát: câu mở đầu lại nói LA Galbi và đầu thăn ngoại bán trên trang Mua thịt về (vi / en / ko)',
     CHU_PHAN_BO.quay.vi.endsWith('Trang cũng giới thiệu hai món bán trên trang Mua thịt về: LA Galbi (sườn bò cắt ngang) và đầu thăn ngoại còn nắp.')
       && /sold through Take home: LA galbi and ribeye with cap\.$/.test(CHU_PHAN_BO.quay.en) && /포장 구매에서 판매하는 LA갈비/.test(CHU_PHAN_BO.quay.ko),
     JSON.stringify(CHU_PHAN_BO.quay));
  ok('Link sang trang Mua thịt về chỉ khi trang đó đang mở (muaThitVeMo, cùng công tắc với mục menu) và chỉ ở phần có gói',
     /import \{ muaThitVeMo \} from '\.\.\/lib\/dich-dat-hang'/.test(trang) && /p\.coGoiMuaVe && muaVeMo &&/.test(trang) && /duongDanTuongUng\('\/mua-thit-ve', ngonNgu\)/.test(trang)
       && PHAN_BO.filter(p => p.coGoiMuaVe).map(p => p.id).join() === 'dau-than-ngoai,la-galbi', PHAN_BO.filter(p => p.coGoiMuaVe).map(p => p.id).join());
  ok('Bảng so sánh và hỏi đáp có LA galbi và ribeye còn nắp (hàng bảng ba thứ tiếng; câu hỏi LA galbi, ribeye còn nắp); không còn câu hỏi ba chỉ bò',
     NGON_NGU.every(nn => (CHU_PHAN_BO.bang['la-galbi']?.[nn] ?? '').length > 20)
       && ['LA Galbi (sườn bò cắt ngang) là gì?', 'Đầu thăn ngoại còn nắp (Ribeye with Cap) là gì?'].every(h => CHU_PHAN_BO.hoi.some(q => q.h.vi.startsWith(h)))
       && !CHU_PHAN_BO.hoi.some(q => /ba chỉ/i.test(q.h.vi)));
});

await nhom('9 · TRANG GỌN MỘT NỬA (07/12/2026, BẢN MẪU A4): CHIP, THẺ HIỆN ĐIỀU CHÍNH, CHI TIẾT GẬP', async () => {
  const trang = doc(SRC, 'components', 'TrangPhanBo.astro');
  const mau = trang.replace(/^---[\s\S]*?\n---/, '').replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').replace(/<script>[\s\S]*?<\/script>/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  // Nhãn nút gập: chữ Việt đã duyệt (bộ lời văn giao diện 07/12/2026, bản A); bản Anh, Hàn chép tay.
  ok('Nút gập: «Xem thêm» / «Thu gọn»; en «Show more» / «Show less»; ko «더 보기» / «접기» — không dấu gạch, không chữ cấm',
     JSON.stringify(CHU_PHAN_BO.xemThem) === JSON.stringify({ vi: 'Xem thêm', en: 'Show more', ko: '더 보기' })
       && JSON.stringify(CHU_PHAN_BO.thuGon) === JSON.stringify({ vi: 'Thu gọn', en: 'Show less', ko: '접기' })
       && NGON_NGU.every(nn => ![CHU_PHAN_BO.xemThem[nn], CHU_PHAN_BO.thuGon[nn]].some(c => /[-–—]/.test(c) || timChuoiCam(c).length)));
  const tom = '><span class="pb-mo">{c.xemThem[ngonNgu]}</span><span class="pb-thu">{c.thuGon[ngonNgu]}</span></summary>';
  ok('Ba nút gập (đoạn mở đầu thứ hai, khối chọn nhanh, chi tiết mỗi thẻ) cùng một <summary> hai chữ; nút trong thẻ kèm tên phần thịt cho trình đọc màn hình (aria-describedby); CSS đổi chữ theo [open] — chạy cả khi tắt JavaScript',
     mau.split('<summary' + tom).length - 1 === 2 && mau.split('<summary aria-describedby={`pb-h-${p.id}`}' + tom).length - 1 === 1
       &&/\.pb-gap > summary \.pb-thu, \.pb-gap\[open\] > summary \.pb-mo \{ display: none; \}/.test(trang)
       && /\.pb-gap\[open\] > summary \.pb-thu \{ display: inline; \}/.test(trang) && /min-height: var\(--cham\)/.test(trang));
  ok('Mở đầu: h1 và đoạn dẫn hiện; đoạn "Ở Beeftown, bạn chọn khay…" gập',
     /<p class="dan">\{c\.dan\[ngonNgu\]\}<\/p>\s*<details class="pb-gap">\s*<summary>[\s\S]*?<\/summary>\s*<p class="pb-quay">\{c\.quay\[ngonNgu\]\}<\/p>\s*<\/details>/.test(mau));
  ok('Hàng chip ngay sau mở đầu: <nav> tên «Các phần thịt bò» (c.hieu), mỗi phần một link thường #pb-<id> theo PHAN_BO; nhãn = tên của trang, bỏ phần trong ngoặc ("LA Galbi")',
     CHU_PHAN_BO.hieu.vi === 'Các phần thịt bò' && /<\/section>\s*<nav class="pb-chip be-kem" aria-label=\{c\.hieu\[ngonNgu\]\}>/.test(mau)
       && /\{PHAN_BO\.map\(p => <li><a href=\{`#pb-\$\{p\.id\}`\} data-pb-chip=\{p\.id\}>\{tenChip\(p\)\}<\/a><\/li>\)\}/.test(mau)
       && /const tenChip = \(p: PhanBo\) => p\.ten\[ngonNgu\]\.replace\(\/\\s\*\\\(\.\*\\\)\\s\*\$\/, ''\);/.test(trang)
       && PHAN_BO.find(p => p.id === 'la-galbi').ten.vi.replace(/\s*\(.*\)\s*$/, '') === 'LA Galbi');
  ok('Hàng chip dính: dưới đầu trang (top: var(--cao-dau)), màn thấp ≤ 500px ở mép trên; neo và Tab chừa thêm chiều cao hàng chip (scroll-padding-top)',
     /\.pb-chip \{ position: sticky; top: var\(--cao-dau\);/.test(trang) && /@media \(max-height: 500px\) \{ \.pb-chip \{ top: 0; \} \}/.test(trang)
       && /scroll-padding-top: calc\(var\(--cao-dau\) \+ var\(--pb-cao-chip\) \+ 12px\)/.test(trang) && /overflow-x: auto/.test(trang));
  ok('Chip đang xem tính lại cả khi mở / đóng «Xem thêm» (sự kiện toggle), và chỗ chừa theo chiều cao thật của hàng chip khi chữ to (ResizeObserver đặt --pb-cao-chip)',
     /document\.addEventListener\('toggle', hen, true\)/.test(trang)
       && /new ResizeObserver\(\(\) => document\.documentElement\.style\.setProperty\('--pb-cao-chip'/.test(trang));
  // Thẻ: phần hiện sẵn đứng TRƯỚC <details>; phần gập nằm TRONG nó.
  const the = mau.slice(mau.indexOf('{PHAN_BO.map((p, i) => ('));
  const truoc = the.slice(0, the.indexOf('<details class="pb-gap pb-chi-tiet">'));
  const trong = the.slice(the.indexOf('<details class="pb-gap pb-chi-tiet">'), the.indexOf('</details>'));
  ok('Thẻ hiện sẵn: ảnh (AnhPhanBo), tên h2, tên gọi khác, "Cảm giác khi ăn" (hàng của bảng so sánh), "Hợp với ai", link gói Mua thịt về',
     ['<AnhPhanBo phan={p.id}', '<h2 id={`pb-h-${p.id}`}>', 'class="pb-ten-khac"', '<dt>{c.cotAn[ngonNgu]}</dt>', '<dd>{c.bang[p.id][ngonNgu]}</dd>',
       '<dt>{c.nhanHop[ngonNgu]}</dt>', '{c.xemGoi[ngonNgu]}', 'data-pb-mua-goi={p.id}'].every(x => truoc.includes(x)) && CHU_PHAN_BO.cotAn.vi === 'Cảm giác khi ăn');
  ok('Thẻ gập dưới «Xem thêm»: "Nằm ở đâu", "Ăn ra sao", "Cách nướng" và dòng riêng của phần (them) — không dòng nào trong số đó hiện sẵn',
     ['{c.nhanNoi[ngonNgu]}', '{p.noi[ngonNgu]}', '{c.nhanAn[ngonNgu]}', '{p.an[ngonNgu]}', '{c.nhanNuong[ngonNgu]}', '{p.nuong[ngonNgu]}', '{p.them.nhan[ngonNgu]}', '{p.them.chu[ngonNgu]}']
       .every(x => trong.includes(x) && !truoc.includes(x)));
  ok('Link chung "Xem gói trên trang Mua thịt về" giữ đúng điều kiện cũ: chỉ ở phần có dòng riêng (them), có gói, trang Mua thịt về mở, chưa có link tới đúng gói',
     /\{p\.them && \(\s*<>\{p\.coGoiMuaVe && muaVeMo && !goiTheoPhan\[p\.id\] && <p class="pb-them">/.test(truoc));
  const chon = mau.slice(mau.indexOf('<section class="muc be-kem-dam pb-chon"'), mau.indexOf('</section>', mau.indexOf('pb-chon')));
  const chonGap = chon.slice(chon.indexOf('<details'));
  ok('"Chọn phần thịt theo khẩu vị": tiêu đề hiện; đoạn dẫn, bảng so sánh, ghi chú dưới bảng, "Hai thứ nên nhìn trên khay" gập chung trong MỘT <details>',
     chon.indexOf('<h2 id="pb-h-chon">') < chon.indexOf('<details') && (chon.match(/<details/g) ?? []).length === 1
       && ['{c.chonDan[ngonNgu]}', '<table class="pb-bang">', '{c.bangGhiChu[ngonNgu]}', '{c.docTieuDe[ngonNgu]}'].every(x => chonGap.includes(x)));
  ok('Không còn khối nguồn ảnh cuối trang (bỏ 12/12/2026), không còn dòng nguồn của hình con bò: trang kết thúc ở dải đặt bàn',
     !/c\.nguon|pb-nguon|nguonConBo/.test(mau) && !/nguonConBo/.test(trang));
});

// ===========================================================================
await nhom('10 · HỎI ĐÁP CÓ CẤU TRÚC (FAQPAGE, 12/12/2026)', async () => {
  for (const nn of NGON_NGU) {
    const ld = hoiDapJsonLd(nn, `https://beeftown.vn/x-${nn}`);
    ok(`${nn}: FAQPage, đủ ${CHU_PHAN_BO.hoi.length} câu, mỗi câu trùng nguyên chữ câu hỏi và câu trả lời đang hiện trên trang`,
       ld['@context'] === 'https://schema.org' && ld['@type'] === 'FAQPage' && ld.inLanguage === nn
         && ld.mainEntity.length === CHU_PHAN_BO.hoi.length
         && ld.mainEntity.every((m, i) => m['@type'] === 'Question' && m.name === CHU_PHAN_BO.hoi[i].h[nn]
           && m.acceptedAnswer['@type'] === 'Answer' && m.acceptedAnswer.text === CHU_PHAN_BO.hoi[i].d[nn]));
    ok(`${nn}: @id và url theo đường dẫn của trang`, ld.url === `https://beeftown.vn/x-${nn}` && ld['@id'] === `https://beeftown.vn/x-${nn}#hoi-dap`);
  }
  const khongUrl = JSON.parse(JSON.stringify(hoiDapJsonLd('vi', null)));
  ok('Không có địa chỉ trang (bản dựng không có Astro.site): không @id, không url, vẫn đủ hỏi đáp',
     !('@id' in khongUrl) && !('url' in khongUrl) && khongUrl.mainEntity.length === CHU_PHAN_BO.hoi.length);
  ok('Chữ trong JSON-LD không có chuỗi cấm của trang công khai (cùng danh sách với chữ hiện ra)',
     NGON_NGU.every(nn => !timChuoiCam(JSON.stringify(hoiDapJsonLd(nn, null))).length));
  const trang = doc(SRC, 'components', 'TrangPhanBo.astro');
  ok('TrangPhanBo.astro in MỘT thẻ application/ld+json cho hỏi đáp, qua jsonTrongScript, url là gốc trang + đường dẫn Phần thịt bò của đúng thứ tiếng',
     (trang.match(/type="application\/ld\+json"/g) ?? []).length === 1
       && trang.includes('<script type="application/ld+json" set:html={jsonTrongScript(jsonHoiDap)} is:inline></script>')
       && trang.includes("const jsonHoiDap = hoiDapJsonLd(ngonNgu, gocTrang ? gocTrang + duongDanTuongUng('/phan-thit-bo', ngonNgu) : null);"));
});

process.exit(ketThuc('TRANG CÁC PHẦN THỊT BÒ'));
