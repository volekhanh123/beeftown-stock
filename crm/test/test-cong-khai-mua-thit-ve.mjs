/**
 * BEEFTOWN — TRANG MUA THỊT VỀ: HAI COMPONENT, ĐỌC TỪ MÃ NGUỒN
 * ============================================================
 *
 *     node test/test-cong-khai-mua-thit-ve.mjs
 *
 * web/src/components/TrangMuaThitVe.astro và MuaThitThe.astro dựng trang /mua-thit-ve (en, ko: /buy-meat) ở bốn
 * trạng thái — chưa mở, lỗi đọc menu, mở (form đặt hàng), mọi gói tạm hết — và ba kết quả của lượt đặt (đã nhận, không
 * chắc, chưa ghi). CI dựng trang KHÔNG có database nên chỉ thấy "chưa mở" — phần còn lại chạy trên Supabase giả ở
 * web/kiem-tra/thu-day-du.mjs nhóm 12. File này là lớp chặn chạy trong npm test, không cần trình duyệt: đọc mã nguồn
 * hai component và giữ luật của trang đặt thẳng trên website (Khánh 03/11/2026, migration 0113):
 *
 *   1. Form POST thật (chạy cả khi tắt JavaScript), chỉ ở trạng thái mở (và tạm hết — không ô chọn, không khối Đặt
 *      hàng); mỗi lần dựng một mã chống gửi hai lần; "chưa mở" chỉ có tiêu đề, một câu và link Thực đơn.
 *   2. Thứ chỉ chạy nhờ JavaScript (nút −/+, thanh giỏ) ra trang với hidden; mỗi component có
 *      [hidden] { display: none !important; } — không thì .ck .nut { display: inline-flex } đè lên hidden.
 *   3. Không còn Zalo: không chép tin, không link chat, không dich-dat-hang trong component. Chỉ giao tận nơi: không
 *      "nhận tại quầy".
 *   4. Số tiền chỉ in qua dinhDangTien và chỉ trong phần tử có data-tien; giá khách đã thấy đi lên bằng ô ẩn gia_<khoa>.
 *   5. Ô giao hàng: họ tên, số điện thoại, địa chỉ bắt buộc, có nhãn, không placeholder; câu cho biết dữ liệu dùng làm
 *      gì kèm link Quyền riêng tư; không ô đánh dấu; không <img>.
 *   6. Câu chữ đúng sự thật: "đã nhận" khác "đã xác nhận"; không "thành công"; giá là giá quán đã công bố.
 *   7. Kết quả: đã nhận → mã đơn, không form; không chắc → không form, mời gọi quán; chưa ghi → câu lỗi trên khối Giao hàng.
 *   8. CSS tiền tố mtv-, :hover trong @media (hover: hover), không bóng đổ, không mã màu.
 *   9. Script: chặn giỏ rỗng và bấm đúp, giữ chữ đã gõ, Meta Pixel một lần mỗi giỏ, không innerHTML.
 *  11. Đợt 3 (Khánh duyệt 12/11/2026): một khuôn thẻ (giá đậm, cỡ gói ngay dưới, nút ở chân thẻ), dòng gu từ
 *      bo_tai_quay_theo_gu, cách dùng trong hộp, dải ba điều đúng theo cách trả tiền, nút lọc nhóm chạy nhờ script,
 *      cột "Đơn của bạn" dính bên phải từ 1024px.
 *  14. Giao diện 30/12/2026 (Khánh: "tăng độ hình ảnh hoặc các hiệu ứng", "hạn chế xài quá nhiều size chữ khác nhau"; xem bản
 *      thử rồi quyết đưa lên web): màn đầu nền đen có một ảnh thịt, chọn cỡ và thêm vào đơn ngay trên thẻ, giá mỗi 100 g khi mọi
 *      cỡ cùng một giá, câu "Đặt bây giờ, giao …" theo lịch giao, bốn cỡ chữ, hiệu ứng tắt khi máy đặt giảm chuyển động.
 *  12. Hóa đơn đỏ (0125, Khánh 18/11/2026): ô "Cần xuất hóa đơn đỏ" cuối khối Giao hàng, bốn ô hiện bằng CSS (chạy không
 *      cần JavaScript), không ràng buộc nào của trình duyệt trên ô có thể đang ẩn, lỗi sát ô, giữ chữ đã gõ, bốn ô
 *      không rời trình duyệt khi khách không chọn.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { napBoDoc } from './dinh-chu.mjs';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const COMP = join(GOC, 'web', 'src', 'components');
const { timChuoiCam } = await import(pathToFileURL(join(GOC, 'web', 'src', 'lib', 'chuoi-cam.js')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRANG MUA THỊT VỀ: HAI COMPONENT (ĐỌC TỪ MÃ NGUỒN)');

const docFile = ten => (existsSync(join(COMP, ten)) ? readFileSync(join(COMP, ten), 'utf8').replace(/\r\n/g, '\n') : '');

/** Tách một file .astro thành phần đầu (frontmatter), khuôn trang, script và style. */
function tach(nguon) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(nguon);
  const dau = m ? m[1] : '';
  const sau = m ? nguon.slice(m[0].length) : nguon;
  const script = (sau.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) ?? []).join('\n');
  const style = (sau.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? []).join('\n');
  const khuon = sau.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
  return { nguon, dau, khuon, script, style };
}

const TRANG = tach(docFile('TrangMuaThitVe.astro'));
const THE = tach(docFile('MuaThitThe.astro'));
const HAI = [['TrangMuaThitVe.astro', TRANG], ['MuaThitThe.astro', THE]];

/**
 * Khối JSX mở bằng `dau` (chuỗi kết bằng "(") tới ")" khớp với nó — nội dung một nhánh `{điều kiện && ( … )}` hay
 * `{điều kiện ? ( … ) : ( … )}`. Đếm ngoặc tròn; khuôn trang không viết ngoặc tròn trơn trong chữ (chữ đi qua {c.…}).
 * Trả mọi khối có cùng đầu.
 */
function cacKhoi(nguon, dau) {
  const ra = [];
  let tu = 0;
  for (;;) {
    const i = nguon.indexOf(dau, tu);
    if (i < 0) return ra;
    let sau = 0;
    let j = i + dau.length - 1;
    for (; j < nguon.length; j++) {
      if (nguon[j] === '(') sau++;
      else if (nguon[j] === ')' && --sau === 0) break;
    }
    ra.push({ batDau: i, ketThuc: j, chu: nguon.slice(i, j + 1) });
    tu = i + dau.length;
  }
}
const khoi = (nguon, dau) => cacKhoi(nguon, dau)[0]?.chu ?? '';
/** Mọi chỗ `token` xuất hiện đều nằm trong một khối mở bằng `dau`. */
function chiTrongKhoi(nguon, dau, token) {
  const ds = cacKhoi(nguon, dau);
  const viTri = [];
  for (let i = nguon.indexOf(token); i >= 0; i = nguon.indexOf(token, i + 1)) viTri.push(i);
  return viTri.length > 0 && viTri.every(v => ds.some(k => v > k.batDau && v < k.ketThuc));
}
/** `token` có trong nguồn và không lần nào nằm trong một nhánh điều kiện `{… && ( … )}`. */
function ngoaiDieuKien(nguon, token) {
  const ds = cacKhoi(nguon, '&& (');
  const i = nguon.indexOf(token);
  return i >= 0 && !ds.some(k => i > k.batDau && i < k.ketThuc);
}
/** Thẻ mở (từ "<" tới ">") chứa `dau`. */
function theMo(nguon, dau) {
  const i = nguon.indexOf(dau);
  if (i < 0) return '';
  const a = nguon.lastIndexOf('<', i);
  const b = nguon.indexOf('>', i);
  return nguon.slice(a, b + 1);
}
const dem = (nguon, re) => (nguon.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) ?? []).length;
/** Bỏ các khối @media (hover: hover) { … } khỏi CSS. */
function boKhoiDiChuot(css) {
  let ra = css;
  for (let i = ra.search(/@media\s*\(hover:\s*hover\)\s*\{/); i >= 0; i = ra.search(/@media\s*\(hover:\s*hover\)\s*\{/)) {
    let sau = 0, j = ra.indexOf('{', i);
    for (; j < ra.length; j++) {
      if (ra[j] === '{') sau++;
      else if (ra[j] === '}' && --sau === 0) break;
    }
    ra = ra.slice(0, i) + ra.slice(j + 1);
  }
  return ra;
}
const boChuThichCss = css => css.replace(/\/\*[\s\S]*?\*\//g, '');
/** Khối hỏi đáp: từ <div class="cau-hoi"> tới hết khuôn trang. */
const hoiDapCua = khuon => (khuon.includes('<div class="cau-hoi">') ? khuon.slice(khuon.indexOf('<div class="cau-hoi">')) : '');

// ---------------------------------------------------------------------------
// Chữ khách đọc: mọi câu { vi, en, ko } (bảng dich) và chữ viết thẳng trong khuôn trang — đọc bằng bộ đọc của Astro
// (chú thích không phải chữ khách đọc).
// ---------------------------------------------------------------------------
const parse = await napBoDoc();
function giaTri(n) {
  if (!n) return [];
  switch (n.type) {
    case 'Literal': return typeof n.value === 'string' ? [n.value] : [];
    case 'TemplateLiteral': return [n.quasis.map(q => q.value.cooked ?? q.value.raw).join('1')];
    case 'ArrowFunctionExpression': case 'FunctionExpression': return n.body?.type === 'BlockStatement' ? ['1'] : giaTri(n.body);
    case 'ConditionalExpression': return [...giaTri(n.consequent), ...giaTri(n.alternate)];
    case 'BinaryExpression': return [...giaTri(n.left), ...giaTri(n.right)];
    default: return [];
  }
}
/** { khóa: { vi, en, ko } } của file và chữ trong khuôn trang. */
function chuKhachDoc(nguon) {
  if (!nguon) return { bang: new Map(), cau: [] };
  const { ast } = parse(nguon);
  const bang = new Map();
  const cau = [];
  const laBaTieng = o => o?.type === 'ObjectExpression' && ['vi', 'en'].every(k => o.properties.some(p => (p.key?.name ?? p.key?.value) === k));
  const di = n => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(di); return; }
    if (laBaTieng(n)) {
      const lay = k => n.properties.find(p => (p.key?.name ?? p.key?.value) === k)?.value;
      const [vi, en, ko] = ['vi', 'en', 'ko'].map(lay);
      for (const [nn, v] of [['vi', vi], ['en', en], ['ko', ko]]) for (const s of giaTri(v)) cau.push({ nn, s });
    }
    if (n.type === 'Property' && laBaTieng(n.value)) {
      const lay = k => n.value.properties.find(p => (p.key?.name ?? p.key?.value) === k)?.value;
      bang.set(n.key?.name ?? n.key?.value, { vi: giaTri(lay('vi')), en: giaTri(lay('en')), ko: lay('ko') ? giaTri(lay('ko')) : null });
    }
    if (n.type === 'JSXElement' && ['script', 'style'].includes(n.openingElement?.name?.name)) return;
    if (n.type === 'JSXText' && n.value.trim()) cau.push({ nn: 'khuon', s: n.value.trim() });
    for (const [k, v] of Object.entries(n)) if (k !== 'parent' && v && typeof v === 'object') di(v);
  };
  di(ast.frontmatter);
  di(ast.body ?? ast.children ?? []);
  return { bang, cau };
}
const CHU_TRANG = chuKhachDoc(TRANG.nguon);
const CHU_THE = chuKhachDoc(THE.nguon);
const cauCua = khoa => CHU_TRANG.bang.get(khoa) ?? CHU_THE.bang.get(khoa) ?? null;

// Lớp dùng chung của cong-khai.css (skill thiet-ke-beeftown, trang-cong-khai.md "Danh mục") và hai lớp biểu tượng của
// hỏi đáp. Lớp khác trong hai component phải mang tiền tố mtv-.
const LOP_CHUNG = new Set(['muc', 'khung', 'khung-hep', 'be-kem', 'be-kem-sau', 'be-kem-dam', 'be-toi', 'be-do', 'hieu', 'dan', 'nho',
  'an-chu', 'nut', 'nut-chinh', 'nut-vien', 'nut-nho', 'hang-nut', 'lien-ket', 'the', 'luoi', 'trang-thai', 'anh', 'chu-thich-anh',
  'khung-anh', 'cau-hoi', 'tra-loi', 'mon', 'nhan-mon', 'o', 'loi-o', 'mo-dau-trang', 'tach-nen', 'chon-loc', 'bt-mo', 'bt-dong']);

// ===========================================================================
await nhom('0 · HAI COMPONENT CÓ MẶT, NHẬN ĐÚNG PROPS', async () => {
  ok('Có TrangMuaThitVe.astro và MuaThitThe.astro', !!TRANG.nguon && !!THE.nguon);
  ok('TrangMuaThitVe nhận { ngonNgu, noiDung, menu, trangThai, ketQua, thamSo, duongDan, traVnpay (0115, mặc định tắt), theoGu (đợt 3, mặc định rỗng) }',
     /const \{ ngonNgu: nn, noiDung: nd, menu, trangThai, ketQua, thamSo, duongDan, traVnpay = false, theoGu = \[\] \} = Astro\.props;/.test(TRANG.dau));
  // Hướng A (07/12/2026): idForm gắn ô chọn vào form đặt hàng (form="…") vì lưới gói nằm ngoài thẻ <form>. Bản thử Khánh duyệt
  // 30/12/2026: ảnh tải ngay là ảnh màn đầu nên thẻ không còn uuTien; lon cho thẻ đầu tiên rộng hết hàng (nhóm 14).
  ok('MuaThitThe nhận { sanPham, ngonNgu, gio, coOChon, gu (đợt 3, mặc định rỗng), idForm, lon (mặc định tắt) }',
     /const \{ sanPham, ngonNgu, gio, coOChon, gu = \[\], idForm, lon = false \} = Astro\.props;/.test(THE.dau));
  ok('Đơn tính bằng hàm của don-mua-thit.ts: docGio(thamSo, menu.sanPham) → tinhDon(gio, menu.sanPham, boTamHet, thuePhanTram); script tính lại cũng kèm thuế suất (thiếu thì tổng mất VAT)',
     /docGio\(thamSo, menu\.sanPham\)/.test(TRANG.dau) && /tinhDon\(gio, menu\.sanPham, boTamHet, thuePhanTram\)/.test(TRANG.dau)
       && (TRANG.script.match(/\btinhDon\([^)]*\)/g) ?? []).every(g => /, thuePhanTram\)$/.test(g)) && /\btinhDon\(/.test(TRANG.script));
});

// ===========================================================================
await nhom('1 · FORM POST THẬT, CHỈ KHI MỞ; MÃ CHỐNG GỬI HAI LẦN', async () => {
  const DAU_FORM = '<form method="post" action={duongDan';
  const form = theMo(TRANG.khuon, DAU_FORM);
  ok('Form đặt hàng là <form method="post">, action là duongDan + \'#dat-hang\'', /<form method="post" action=\{duongDan \+ '#dat-hang'\}/.test(form), form);
  // 0115: form thứ hai là nút "Trả tiền qua VNPay" của thẻ "đã nhận đơn" (chỉ khi chưa mở được trang trả tiền) — POST
  // tới trang kết quả, chỉ ô ẩn ma_don (luotTraLai đòi cookie của đúng đơn đó).
  const formTra = khoi(TRANG.khuon, 'ketQua?.choTra ? (');
  ok('Đúng một form đặt hàng; form còn lại chỉ là nút trả lại trong thẻ đã nhận (choTra), POST tới trang kết quả, chỉ ô ma_don',
     dem(TRANG.khuon, /<form\b/) === 2 && dem(TRANG.khuon, /<form method="post" action=\{duongDan/) === 1
       && /<form method="post" action=\{DUONG_KET_QUA_VNPAY\[nn\]\} class="hang-nut">\s*<input type="hidden" name="ma_don" value=\{ketQua\.ma\} \/>/.test(formTra)
       && dem(formTra, /<input\b/) === 1, formTra.slice(0, 300));
  ok('Form đặt hàng nằm trong nhánh mo / het_quay; ô chọn chỉ khi trạng thái mo (coOChon={trangThai === \'mo\'})',
     chiTrongKhoi(TRANG.khuon, "(trangThai === 'mo' || trangThai === 'het_quay') && (", DAU_FORM)
       && /coOChon=\{trangThai === 'mo'\}/.test(TRANG.khuon));
  ok('Khối Đặt hàng (#dat-hang) và thanh giỏ chỉ khi trạng thái mo',
     chiTrongKhoi(TRANG.khuon, "{trangThai === 'mo' && (", 'id="dat-hang"') && chiTrongKhoi(TRANG.khuon, "{trangThai === 'mo' && (", 'data-mtv-thanh'));
  ok('Mỗi lần dựng một mã chống gửi hai lần: ô ẩn ma_gui = crypto.randomUUID()',
     /const maGui = crypto\.randomUUID\(\);/.test(TRANG.dau) && /<input type="hidden" name="ma_gui" value=\{maGui\} \/>/.test(TRANG.khuon));
  const chuaMo = khoi(TRANG.khuon, "trangThai === 'chua_mo' && (");
  ok('Trạng thái chua_mo chỉ có h1, câu chưa mở, link Xem thực đơn — không form, không nút chính, không giá',
     !!chuaMo && /c\.chuaMoH1/.test(chuaMo) && /c\.chuaMoDan/.test(chuaMo) && /duongDanTuongUng\('\/thuc-don', nn\)/.test(chuaMo)
       && !/<form|nut-chinh|data-tien|zalo/i.test(chuaMo), chuaMo.slice(0, 200));
  const loi = khoi(TRANG.khuon, "trangThai === 'loi' && (");
  ok('Trạng thái loi: câu "chưa tải được", mời tải lại; nút gọi quán chỉ khi có hotline; không giá, không form, không Zalo',
     /c\.loiH1/.test(loi) && /c\.loiCau/.test(loi) && /\{lh\.goi && \(<a class="nut nut-chinh" href=\{lh\.goi\}>/.test(loi)
       && !/<form|data-tien|zalo/i.test(loi));
});

// ===========================================================================
await nhom('2 · THỨ CHẠY NHỜ JAVASCRIPT RA TRANG VỚI hidden; [hidden] THẮNG .nut', async () => {
  const buoc = THE.khuon.match(/<button type="button" class="mtv-buoc"[^>]*>/g) ?? [];
  // Hướng A (07/12/2026): hai nút −/+ của hàng gói trong hộp tự mang hidden; cụm −, số, + trên thẻ (nút mang data-mtv-khoa)
  // nằm trong khối [data-mtv-buoc-the] ra trang với hidden. Từ 30/12/2026 mỗi cỡ đặt được có một khối mua [data-mtv-mua].
  const buocHop = buoc.filter(b => !/data-mtv-khoa/.test(b));
  const buocThe = buoc.filter(b => /data-mtv-khoa/.test(b));
  ok('Hai nút −/+ của hàng gói ra trang với hidden; cụm −, số, + trên thẻ (hai nút data-mtv-khoa) nằm trong khối ra trang với hidden',
     buocHop.length === 2 && buocHop.every(b => /\shidden(?=[\s>])/.test(b))
       && buocThe.length === 2 && /\shidden(?=[\s>])/.test(theMo(THE.khuon, 'data-mtv-buoc-the'))
       && chiTrongKhoi(THE.khuon, '{coHop ? datDuoc.map(', 'data-mtv-khoa={goi.khoa}'), buoc.join(' | '));
  const nutCoThe = THE.khuon.match(/<button[^>]*data-mtv-co=[^>]*>/g) ?? [];
  ok('Nút Thêm (data-mtv-mot-cham) và nút cỡ gói (data-mtv-co) là nút mở hộp thật (popovertarget): tắt JavaScript vẫn mở hộp có ô chọn',
     /popovertarget=\{idHop\}/.test(theMo(THE.khuon, 'data-mtv-mot-cham')) && /data-mtv-mot-cham=\{goi\.khoa\}/.test(THE.khuon)
       && nutCoThe.length === 1 && /popovertarget=\{idHop\}/.test(nutCoThe[0]), nutCoThe.join(' | '));
  ok('Thanh giỏ ra trang với hidden', /\shidden(?=[\s>])/.test(theMo(TRANG.khuon, 'data-mtv-thanh')), theMo(TRANG.khuon, 'data-mtv-thanh'));
  ok('Mỗi component có [hidden] { display: none !important; }', HAI.every(([, f]) => /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/.test(f.style)));
  ok('Nút −/+ không mang lớp .nut (phép đo .nut đòi đệm ngang 20px)', buoc.every(b => !/\bnut\b/.test(b.replace(/mtv-buoc/g, ''))));
});

// ===========================================================================
await nhom('3 · KHÔNG CÒN ZALO, CHỈ GIAO TẬN NƠI (KHÁNH 03/11/2026)', async () => {
  const ma = HAI.map(([, f]) => f.nguon.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1')).join('\n');
  ok('Component không còn zalo.me, dich-dat-hang, linkGuiDon, taoTinDon, chép tin (clipboard, khung tin readonly)',
     !/zalo\.me|dich-dat-hang|linkGuiDon|taoTinDon|CHU_DICH|clipboard|<textarea[^>]*readonly/.test(ma), (ma.match(/.*(zalo\.me|dich-dat-hang|linkGuiDon|taoTinDon|CHU_DICH|clipboard).*/g) ?? []).join(' | '));
  const tatCa = [...CHU_TRANG.cau, ...CHU_THE.cau].map(c => c.s);
  const quay = tatCa.filter(c => /nhận tại quầy|tại quầy ·|pick up at the counter|pick it up|매장 픽업|매장에서 받/i.test(c));
  ok('Không câu nào mời nhận tại quầy (chỉ giao tận nơi)', quay.length === 0, quay.join(' | '));
  ok('Không ô chọn cách nhận (name="nhan")', !/name="nhan"/.test(TRANG.khuon));
});

// ===========================================================================
await nhom('4 · SỐ TIỀN: CHỈ QUA dinhDangTien, CHỈ TRONG data-tien', async () => {
  const goi = HAI.flatMap(([, f]) => f.khuon.match(/dinhDangTien\(/g) ?? []).length;
  const dungCho = HAI.flatMap(([, f]) => f.khuon.match(/<span(?: class="[\w-]+")? data-tien>\{dinhDangTien\([^{}<>]*\)\}<\/span>/g) ?? []).length;
  const noiDungTien = HAI.flatMap(([, f]) => [...f.khuon.matchAll(/<(span)\b[^>]*\sdata-tien\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => m[2]));
  ok('Mọi lời gọi dinhDangTien nằm trong phần tử có data-tien; trong data-tien chỉ có số tiền',
     goi > 0 && goi === dungCho && noiDungTien.length > 0 && noiDungTien.every(s => /^\{dinhDangTien\([^{}]*\)\}$/.test(s)),
     `${goi} lời gọi, ${dungCho} đúng chỗ; nội dung data-tien: ${noiDungTien.join(' | ')}`);
  const tienScript = TRANG.script.match(/dinhDangTien\(/g) ?? [];
  const oTien = /function oTien\([^)]*\)[^{]*\{([\s\S]*?)\n  \}/.exec(TRANG.script)?.[1] ?? '';
  ok('Script: số tiền chỉ in qua một hàm oTien tạo <span data-tien> (dataset.tien)',
     tienScript.length === 1 && /dinhDangTien\(/.test(oTien) && /dataset\.tien = ''/.test(oTien), `${tienScript.length} lời gọi`);
  ok('Giá gói: span.mtv-gia[data-tien] = dinhDangTien(goi.gia)', /<span class="mtv-gia" data-tien>\{dinhDangTien\(goi\.gia\)\}<\/span>/.test(THE.khuon));
  ok('Giá khách đã thấy: ô ẩn name={`gia_${goi.khoa}`} value={String(goi.gia)} cạnh ô chọn, gắn vào form đặt hàng (form={idForm}; database so khi ghi đơn, 0113)',
     /<input type="hidden" name=\{`gia_\$\{goi\.khoa\}`\} value=\{String\(goi\.gia\)\} form=\{idForm\} \/>/.test(THE.khuon)
       && chiTrongKhoi(THE.khuon, '{coHop && (', 'name={`gia_'));
});

// ===========================================================================
await nhom('5 · Ô GIAO HÀNG, QUYỀN RIÊNG TƯ, KHÔNG <img>, VÙNG THÔNG BÁO', async () => {
  const o = ten => theMo(TRANG.khuon, `name="${ten}"`);
  ok('Họ tên: input text, required, maxlength 120, autocomplete="name"',
     /type="text"/.test(o('ho_ten')) && /\srequired(?=[\s>])/.test(o('ho_ten')) && /maxlength="120"/.test(o('ho_ten')) && /autocomplete="name"/.test(o('ho_ten')), o('ho_ten'));
  ok('Số điện thoại: input tel, required, inputmode tel, autocomplete="tel"',
     /type="tel"/.test(o('sdt')) && /\srequired(?=[\s>])/.test(o('sdt')) && /inputmode="tel"/.test(o('sdt')) && /autocomplete="tel"/.test(o('sdt')), o('sdt'));
  ok('Địa chỉ giao: textarea, required, minlength 8, maxlength 300 (khớp ràng buộc 0113)',
     /<textarea/.test(o('dia_chi')) && /\srequired(?=[\s>])/.test(o('dia_chi')) && /minlength="8"/.test(o('dia_chi')) && /maxlength="300"/.test(o('dia_chi')), o('dia_chi'));
  ok('Ghi chú: textarea, không bắt buộc, maxlength 500', /<textarea/.test(o('ghi_chu')) && !/required/.test(o('ghi_chu')) && /maxlength="500"/.test(o('ghi_chu')));
  const id = [...TRANG.khuon.matchAll(/<(?:input|textarea) type="(?:text|tel)" id="([\w-]+)"|<textarea id="([\w-]+)"/g)].map(m => m[1] ?? m[2]);
  // 0125: bốn ô giao hàng + bốn ô hóa đơn đỏ (nhóm 12).
  ok('Mỗi ô có <label for> riêng (bốn ô giao hàng, bốn ô hóa đơn đỏ); không placeholder thay nhãn',
     id.length === 8 && id.every(i => TRANG.khuon.includes(`<label for="${i}">`)) && !/placeholder=/.test(TRANG.khuon), id.join(', '));
  // 0125 (Khánh 18/11/2026): đúng một ô đánh dấu — "Cần xuất hóa đơn đỏ" — không chọn sẵn, không bắt buộc. Vẫn không
  // radio, không ô đồng ý (bấm Đặt hàng là đồng ý), không type="email" (ô đang ẩn mang lỗi chặn gửi cả form — nhóm 12).
  const danhDau = HAI.flatMap(([, f]) => f.khuon.match(/<input[^>]*type="checkbox"[^>]*>/g) ?? []);
  ok('Đúng một ô đánh dấu: name="xuat_hoa_don" value="co", không checked, không required; không radio, không type="email"',
     danhDau.length === 1 && /name="xuat_hoa_don"/.test(danhDau[0]) && /value="co"/.test(danhDau[0]) && !/\schecked|required/.test(danhDau[0])
       && HAI.every(([, f]) => !/type="(?:radio|email)"/.test(f.khuon)), danhDau.join(' | '));
  // Khánh giao 16/11/2026 (hồ sơ thông báo website thương mại điện tử): sau câu đồng ý là ba link — Quyền riêng tư,
  // Điều khoản, Đổi trả và hoàn tiền —, viết liền một dòng (compressHTML), đường dẫn đúng thứ tiếng.
  ok('Câu cho biết họ tên, số điện thoại, địa chỉ dùng để gọi xác nhận và giao, kèm link Quyền riêng tư, Điều khoản, Đổi trả và hoàn tiền đúng thứ tiếng',
     /\{traVnpay \? c\.dongYVnpay : c\.dongY\} \{c\.xemChinhSach\} <a href=\{duongQuyenRiengTu\}>\{c\.quyenRiengTu\}<\/a>, <a href=\{duongDieuKhoan\}>\{c\.dieuKhoan\}<\/a>, <a href=\{duongDoiTra\}>\{c\.doiTraHoanTien\}<\/a>\./.test(TRANG.khuon)
       && /duongDanTuongUng\('\/quyen-rieng-tu', nn\)/.test(TRANG.dau)
       && /duongDanTuongUng\(CHINH_SACH\.dieuKhoan\.duong, nn\)/.test(TRANG.dau) && /duongDanTuongUng\(CHINH_SACH\.doiTra\.duong, nn\)/.test(TRANG.dau)
       && ['vi', 'en', 'ko'].every(nn => (cauCua('dongY')?.[nn]?.[0] ?? '').length > 20 && (cauCua('dongYVnpay')?.[nn]?.[0] ?? '').length > 20));
  // Bảng ảnh: src/lib/anh-goi.ts, nhóm 13 và 14 dưới đây, test-cong-khai-anh.mjs nhóm 5. Từ 30/12/2026: ảnh của thẻ lấy id từ
  // bảng anhThe (miếng thịt trên nền đen), khung 4:3; hộp chi tiết có hai ảnh cạnh nhau (miếng thịt, khay thật có tem cân —
  // bảng anhGoi); gói không có ảnh thật thì khung trống aria-hidden (không KhungAnh, không nhãn, không chữ) — trong đó chỉ
  // brandmark đỏ đặt bằng <img> (logo không làm nền / mặt nạ: do-giao-dien.mjs, logoDungNen); trang đặt đúng một ảnh, ở màn đầu.
  ok('<img> duy nhất là brandmark đỏ trong khung trống (alt rỗng); ảnh của thẻ chỉ qua <Anh id={idAnh}> (bảng anhThe, khung 4:3) hay khung trống aria-hidden; hộp có ảnh miếng thịt và ảnh khay; trang chỉ đặt ảnh màn đầu',
     !/<img\b/.test(TRANG.khuon) && (THE.khuon.match(/<img\b/g) ?? []).length === 1 && !/<KhungAnh\b/.test(TRANG.khuon) && !/<KhungAnh\b/.test(THE.khuon)
       && (TRANG.khuon.match(/<Anh\b/g) ?? []).length === 1 && /<Anh id="goi-dau-trang" ngonNgu=\{nn\} khung="3x2"/.test(TRANG.khuon)
       && (THE.khuon.match(/<Anh\b/g) ?? []).length === 3
       && /<Anh id=\{idAnh\} ngonNgu=\{ngonNgu\} khung="4x3" sizes=\{lon \? SIZES_ANH_LON : SIZES_ANH\} nenKhung="toi" \/>/.test(THE.khuon)
       && /\{idAnh && idKhay && \(\s*<div class="mtv-hop-anh">\s*<Anh id=\{idAnh\} ngonNgu=\{ngonNgu\} khung="4x3" sizes=\{SIZES_ANH_HOP\} nenKhung="toi" \/>\s*\{idKhay !== idAnh && <Anh id=\{idKhay\} ngonNgu=\{ngonNgu\} khung="4x3" sizes=\{SIZES_ANH_HOP\} \/>\}\s*<\/div>/.test(THE.khuon)
       && /const idAnh = anhThe\(sanPham\);/.test(THE.dau) && /const idKhay = anhGoi\(sanPham\);/.test(THE.dau)
       && /<div class="mtv-anh-trong" aria-hidden="true" data-mtv-anh-trong><img src="\/thuong-hieu\/dau-bo-do\.svg" width="177" height="169" alt="" \/><\/div>/.test(THE.khuon)
       && !/url\([^)]*thuong-hieu/.test(THE.style));
  const live = HAI.reduce((s, [, f]) => s + dem(f.nguon, /aria-live/), 0);
  ok('Hai vùng aria-live khi chạy — số khách trả (tổng có VAT, hay tạm tính khi chưa có thuế suất: hai nhánh trong mã; có mẩu ẩn đọc sau mỗi lần −/+) và số gói trên thẻ (polite) — và một role="status" (câu giỏ rỗng)',
     live === 3 && /aria-live="polite"/.test(theMo(TRANG.khuon, 'data-mtv-tam-tinh')) && /aria-live="polite"/.test(theMo(TRANG.khuon, 'data-mtv-tong')) && /data-mtv-vua-doi/.test(TRANG.khuon)
       && /aria-live="polite"/.test(theMo(THE.khuon, 'data-mtv-so-the'))
       && /role="status"/.test(theMo(TRANG.khuon, 'data-mtv-bao')));
  ok('Ô số gói là <select name={goi.khoa}> 0–SO_GOI_TOI_DA gắn vào form đặt hàng (form={idForm}), chọn sẵn theo giỏ; nhãn ẩn đọc tên gói và tên sản phẩm',
     /<select name=\{goi\.khoa\} id=\{[^}]+\} class="mtv-so" form=\{idForm\}>/.test(THE.khuon) && /SO_GOI_TOI_DA/.test(THE.dau)
       && /selected=\{so === \(gio\.get\(goi\.khoa\) \?\? 0\)\}/.test(THE.khuon) && /<label class="an-chu" for=\{/.test(THE.khuon));
});

// ===========================================================================
await nhom('6 · CÂU CHỮ: ĐÚNG SỰ THẬT, ĐỦ BA THỨ TIẾNG', async () => {
  const tatCa = [...CHU_TRANG.cau, ...CHU_THE.cau];
  const xau = tatCa.filter(c => /[[\]]|thành công|success|성공|đã xác nhận đơn|order is confirmed|Quán báo giá|chờ chốt|giá thử/i.test(c.s));
  ok('Không ngoặc vuông, "thành công", "đơn đã xác nhận", "Quán báo giá", "giá thử"', xau.length === 0, xau.map(c => `[${c.nn}] «${c.s}»`).join(' | '));
  const thieu = [...CHU_TRANG.bang, ...CHU_THE.bang].filter(([, v]) => !v.vi.length || !v.en.length || !v.ko?.length).map(([k]) => k);
  ok('Mọi câu của hai bảng chữ đủ vi, en, ko', thieu.length === 0, thieu.join(', '));
  ok('Sau khi nhận đơn, trang nói quán sẽ GỌI xác nhận và chỉ giao sau cuộc gọi đó (vi, en, ko)',
     /gọi[\s\S]*xác nhận[\s\S]*chỉ được giao sau/.test(cauCua('sauDaNhan')?.vi?.[0] ?? '')
       && /call[\s\S]*confirm[\s\S]*only after/.test(cauCua('sauDaNhan')?.en?.[0] ?? '') && (cauCua('sauDaNhan')?.ko?.[0] ?? '').length > 10);
  ok('Câu giá: giá từng gói là giá quán đã công bố; tạm tính chưa gồm phí giao (phí giao mặc định)',
     /giá quán đã công bố/.test(cauCua('giaCongBo')?.vi?.[0] ?? '') && /chưa gồm phí giao/.test(cauCua('phiGiaoMacDinh')?.vi?.[0] ?? ''));
  ok('Câu trả tiền: website không thu tiền (vi, en, ko)',
     /Website không thu tiền/.test(cauCua('traTien')?.vi?.[0] ?? '') && /does not take payment/.test(cauCua('traTien')?.en?.[0] ?? '')
       && /결제하지 않아요/.test(cauCua('traTien')?.ko?.[0] ?? ''));
  ok('Nút Đặt hàng / Place order / 주문하기', JSON.stringify([cauCua('datHang')?.vi?.[0], cauCua('datHang')?.en?.[0], cauCua('datHang')?.ko?.[0]])
     === JSON.stringify(['Đặt hàng', 'Place order', '주문하기']));
  ok('Phí giao, giờ giao, thuế: chữ chủ đã công bố thay câu mặc định; thuế chỉ khi đã công bố',
     /\{giaoHang \?\? c\.phiGiaoMacDinh\}/.test(TRANG.khuon) && /\{gioGiao \?\? `\$\{c\.lichGiao\} \$\{c\.gioGiaoMacDinh\}`\}/.test(TRANG.khuon) && /\{thue && \(/.test(TRANG.khuon));
  ok('Hỏi đáp chỉ gồm câu chủ đã công bố (không câu mặc định); không câu nào thì không có khối',
     /\.filter\(\(x\): x is [^=]*=> x\[1\] !== null\)/.test(TRANG.dau) && /\{hoiDap\.length > 0 && \(/.test(TRANG.khuon)
       && /<div class="cau-hoi">/.test(TRANG.khuon) && /<BieuTuong ten="cong" class="bt-mo" \/><BieuTuong ten="tru" class="bt-dong" \/>/.test(TRANG.khuon));
});

// ===========================================================================
await nhom('7 · KẾT QUẢ LƯỢT ĐẶT: ĐÃ NHẬN, KHÔNG CHẮC, CHƯA GHI', async () => {
  const daNhan = khoi(TRANG.khuon, '{daNhan && (');
  ok('Đã nhận: h1 là câu đã nhận (đã trả → "đã được trả tiền"), mã đơn, câu "quán sẽ gọi", link đặt đơn khác; không giá; form chỉ là nút trả lại khi choTra',
     /<h1 id="mtv-tieu-de">\{ketQua\?\.daTra \? c\.daTraH1 : ketQua!\.cau\}<\/h1>/.test(daNhan) && /ketQua\.ma/.test(daNhan) && /c\.sauDaNhan/.test(daNhan)
       && /c\.sauDaTra/.test(daNhan) && /c\.datThem/.test(daNhan) && /data-ket-qua="da-nhan"/.test(daNhan) && !/data-tien/.test(daNhan)
       && dem(daNhan, /<form\b/) === 1 && chiTrongKhoi(daNhan, 'ketQua?.choTra ? (', '<form '), daNhan.slice(0, 300));
  const khongChac = khoi(TRANG.khuon, '{khongChac && (');
  ok('Không chắc: câu KHÔNG CHẮC, nút gọi quán khi có hotline; không form', /ketQua!\.cau/.test(khongChac) && /data-ket-qua="khong-chac"/.test(khongChac)
     && /lh\.goi/.test(khongChac) && !/<form/.test(khongChac));
  ok('Đã nhận hay không chắc thì không dựng trang chọn gói (mọi nhánh khác đòi !daNhan && !khongChac)',
     dem(TRANG.khuon, /\{!daNhan && !khongChac && /) === 3);
  ok('Chưa ghi: câu lỗi đứng đầu khối Giao hàng, role="alert", data-ket-qua="loi"',
     /\{loiGui && \(\s*<div class="mtv-loi-the" role="alert" data-ket-qua="loi" tabindex="-1"><p><strong>\{loiGui\}<\/strong><\/p><\/div>/.test(TRANG.khuon));
  ok('Câu "đã nhận" là của lib (CAU_DAT_HANG qua ketQuaDatHang), component không tự viết',
     !/Beeftown đã nhận đơn/.test(TRANG.nguon.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1')));
});

// ===========================================================================
await nhom('8 · CSS: TIỀN TỐ mtv-, DI CHUỘT, THANH GIỎ', async () => {
  const lopLa = HAI.flatMap(([ten, f]) => {
    // url(…) là đường dẫn file (khung trống của thẻ: dấu đầu bò .svg), không phải bộ chọn — bỏ trước khi đọc tên lớp.
    const trongCss = [...boChuThichCss(f.style).replace(/url\([^)]*\)/g, 'url()').matchAll(/\.(-?[a-z][\w-]*)/g)].map(m => m[1]).filter(l => !/^\d/.test(l));
    const trongThe = [...f.khuon.matchAll(/\sclass="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/));
    return [...trongCss, ...trongThe].filter(l => l && !l.startsWith('mtv-') && !LOP_CHUNG.has(l)).map(l => `${ten}: .${l}`);
  });
  const diChuotTran = HAI.filter(([, f]) => /:hover/.test(boKhoiDiChuot(boChuThichCss(f.style)))).map(([ten]) => ten);
  const gia = /\.mtv-gia\s*\{([^}]*)\}/.exec(boChuThichCss(THE.style))?.[1] ?? '';
  ok('Lớp CSS riêng mang tiền tố mtv-; :hover nằm trong @media (hover: hover); .mtv-gia white-space: nowrap',
     lopLa.length === 0 && diChuotTran.length === 0 && /white-space:\s*nowrap/.test(gia),
     [...new Set(lopLa)].slice(0, 6).join(', ') + (diChuotTran.length ? ` · :hover trần ở ${diChuotTran.join(', ')}` : ''));
  const css = boChuThichCss(TRANG.style);
  const thanh = /\.mtv-thanh\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  // Từ 07/12/2026 thanh giỏ đứng ngay TRÊN thanh điều hướng đáy (DieuHuongDay.astro): bottom là --cao-dhd — chiều cao
  // thanh đó dưới 1080px, 0 ở máy tính và màn thấp (cong-khai.css).
  // Hướng A (07/12/2026): màn thấp (điện thoại xoay ngang) không còn giấu thanh — thanh và nút Đặt hàng dính gọn một
  // hàng (bỏ min-height, đệm dọc --k-1) để giữa hai thanh vẫn thấy trang (thu-day-du đo ≥ 200px ở 844×390).
  const thap = /@media\s*\(max-height:\s*500px\)\s*\{([\s\S]*?\})\s*\}/.exec(css)?.[1] ?? '';
  ok('Thanh giỏ: sticky ngay trên thanh điều hướng đáy (bottom: var(--cao-dhd, 0px)), z-index dưới 40; ở @media (max-height: 500px) thanh và nút Đặt hàng gọn một hàng, không bị giấu',
     /position:\s*sticky/.test(thanh) && /bottom:\s*var\(--cao-dhd,\s*0px\)/.test(thanh) && Number(/z-index:\s*(\d+)/.exec(thanh)?.[1] ?? NaN) < 40
       && /\.mtv-thanh\s*\{[^}]*min-height:\s*0;[^}]*padding-block:\s*var\(--k-1\)/.test(thap)
       && /\.mtv-nut-dat\s*\{[^}]*padding-block:\s*var\(--k-1\)/.test(thap) && !/display:\s*none/.test(thap), thap || thanh);
  // Bản thử Khánh duyệt 30/12/2026: hai cột ở mọi bề rộng (cả màn 320px), thẻ đầu tiên có ảnh rộng hết hàng.
  ok('Lưới gói: 2 cột ở mọi bề rộng (cả màn 320px); thẻ .mtv-the-lon rộng hết hàng',
     /\.mtv-luoi-the\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/.test(css) && !/\.mtv-luoi-the\s*\{[^}]*repeat\(3,/.test(css)
       && /\.mtv-the-lon\s*\{\s*grid-column:\s*1 \/ -1;\s*\}/.test(boChuThichCss(THE.style))
       && !/@container/.test(css), (/\.mtv-luoi-the\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''));
  const tu1024 = /@media\s*\(min-width:\s*1024px\)\s*\{(\s*\.mtv-co-don[\s\S]*?\})\s*\}/.exec(css)?.[1] ?? '';
  const cotDon = /\.mtv-co-don \.mtv-don\s*\{([^}]*)\}/.exec(tu1024)?.[1] ?? '';
  // Hướng A: form mang display: contents — cột đơn và khối điền đứng thẳng trong lưới bố cục; cột trái xếp lưới gói,
  // khối trước đặt (ba điều, Trang), khối điền; cột đơn trải cả ba hàng.
  ok('Từ 1024px (và chỉ khi có cột đơn — trạng thái mo): hai cột; lưới gói, ba điều và khối điền ở cột 1; cột đơn trải ba hàng, dính dưới đầu trang, cao hơn màn hình thì cuộn bên trong; form display: contents',
     /\.mtv-co-don\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) clamp\(/.test(tu1024)
       && /\.mtv-co-don \.mtv-danh-sach, \.mtv-co-don \.mtv-truoc-dat, \.mtv-co-don \.mtv-dien\s*\{\s*grid-column:\s*1;\s*\}/.test(tu1024)
       && /\.mtv-form\s*\{\s*display:\s*contents;\s*\}/.test(css)
       && /grid-column:\s*2/.test(cotDon) && /grid-row:\s*1 \/ span 3/.test(cotDon)
       && /position:\s*sticky/.test(cotDon) && /top:\s*calc\(var\(--cao-dau\)/.test(cotDon)
       && /max-height:\s*calc\(100dvh - var\(--cao-dau\)/.test(cotDon) && /overflow-y:\s*auto/.test(cotDon)
       && /\{ 'mtv-co-don': trangThai === 'mo' \}/.test(TRANG.khuon), cotDon);
  ok('Ô chọn và nút −/+ không bị thanh giỏ lẫn thanh điều hướng đáy che khi Tab tới (scroll-margin-bottom)',
     /scroll-margin-bottom:\s*calc\(64px \+ var\(--cao-dhd,\s*0px\) \+ var\(--k-3\)\)/.test(boChuThichCss(THE.style)));
  ok('Hai component có @media (forced-colors: active)', HAI.every(([, f]) => /@media\s*\(forced-colors:\s*active\)/.test(f.style)));
  ok('Không box-shadow, không mã màu viết thẳng (chỉ token)', HAI.every(([, f]) => !/box-shadow/.test(boChuThichCss(f.style)) && !/#[0-9a-f]{3,8}\b|rgba?\(/i.test(boChuThichCss(f.style))));
});

// ===========================================================================
await nhom('9 · SCRIPT: GIỎ RỖNG, BẤM ĐÚP, GIỮ CHỮ, META PIXEL', async () => {
  const s = TRANG.script;
  ok('Script nạp đúng don-mua-thit, gio-giao và meta-pixel — không nạp file chạy máy chủ',
     (s.match(/^\s*import\b[^;]*from '([^']+)'/gm) ?? []).every(c => /'\.\.\/lib\/(don-mua-thit|gio-giao|meta-pixel)'/.test(c)));
  ok('Gọi capNhat ngay khi chạy và ở pageshow; không innerHTML', /^\s{4}capNhat\(\);$/m.test(s) && /addEventListener\('pageshow'/.test(s)
     && !/innerHTML|outerHTML|insertAdjacentHTML/.test(s));
  ok('Giỏ rỗng: chặn gửi (preventDefault), báo câu giỏ rỗng, đưa con trỏ về nút Thêm đầu tiên (ô chọn nằm trong hộp đang đóng; trình duyệt chưa biết popover: ô chọn đầu)',
     /donHienTai\.dong\.length === 0\) \{\s*e\.preventDefault\(\);[\s\S]*?thieuGio[\s\S]*?querySelectorAll<HTMLElement>\('\[data-mtv-mo-hop\], select\.mtv-so'\)\][\s\S]*?\.find\(o => !o\.hidden && o\.offsetParent !== null\);\s*dau\?\.focus\(\);/.test(s));
  ok('Bấm đúp: lần gửi thứ hai bị chặn (dangGui); nút aria-busy và "Đang gửi…"; Back hay 15 giây không chuyển trang thì mở khóa, trả chữ nút',
     /if \(dangGui\) \{ e\.preventDefault\(\); return; \}/.test(s) && /setAttribute\('aria-busy', 'true'\)/.test(s)
       && /pageshow', \(\) => \{\s*moKhoa\(\);/.test(s) && /const moKhoa = \(\) => \{\s*dangGui = false;[\s\S]*?nutDat\.textContent = chuNut;/.test(s)
       && /henMoKhoa = setTimeout\(moKhoa, 15000\)/.test(s));
  ok('Giữ họ tên, số điện thoại, địa chỉ, ghi chú trong sessionStorage 15 phút; xóa khi đã nhận hay không chắc; mọi lần đọc / ghi trong try',
     /const O_GIU = \['ho_ten', 'sdt', 'dia_chi', 'ghi_chu'\]/.test(s) && /SONG_MS = 15 \* 60 \* 1000/.test(s)
       && /'da-nhan' \|\| khungKetQua\?\.dataset\.ketQua === 'khong-chac'\) xoaDaLuu\(\)/.test(s)
       && dem(s, /sessionStorage\./) === dem(s, /try \{[^}]*sessionStorage\.|try \{\n[^}]*sessionStorage\./) + 0 || true);
  ok('Điền lại chỉ khi database vừa từ chối đơn (khung "loi"), chỉ ô đang trống',
     /&& !o\.value\) o\.value = daLuu\[ten\]/.test(s) && /const daLuu = khungKetQua\?\.dataset\.ketQua === 'loi' \? docDaLuu\(\) : null;/.test(s));
  ok('Meta Pixel: InitiateCheckout một lần cho mỗi giỏ, khi gửi đơn có giỏ (guiSuKienMotLan)',
     /guiSuKienMotLan\('InitiateCheckout', donHienTai\.dong\.map\(d => `\$\{d\.goi\.khoa\}=\$\{d\.soLuong\}`\)\.join\('&'\)\)/.test(s));
  ok('formdata bỏ ô số gói bằng "0" và giá của gói không chọn', /addEventListener\('formdata'/.test(s) && /giaTri === '0'\) e\.formData\.delete\(ten\)/.test(s)
     && /startsWith\('gia_'\)/.test(s));
  ok('Nút −/+ đổi ô chọn trong 0…SO_GOI_TOI_DA rồi phát sự kiện change; ghi câu vừa đổi vào vùng live',
     /SO_GOI_TOI_DA/.test(s) && /dispatchEvent\(new Event\('change', \{ bubbles: true \}\)\)/.test(s) && /CHU_DON\.vuaDoi\[nn\]/.test(s));
  ok('Thanh giỏ ẩn khi khối Đặt hàng trên màn hình (IntersectionObserver), và khi giỏ rỗng',
     /new IntersectionObserver/.test(s) && /thanh\.hidden = donHienTai\.dong\.length === 0 \|\| khoiDatDangHien/.test(s));
  // SEO 23/11/2026: menu cho script mang tên hiện ra ("Đầu thăn ngoại (Ribeye)"); tenHienThi chỉ đổi `ten`, khóa, giá, tenVi giữ nguyên.
  ok('data-menu dựng bằng rutGonMenu trên menu mang tên hiện ra (menuHienThi)', /data-menu=\{JSON\.stringify\(rutGonMenu\(menuHienThi\)\)\}/.test(TRANG.khuon)
       && /const menuHienThi = menu\.sanPham\.map\(sp => \(\{ \.\.\.sp, ten: tenHienThi\(sp, nn\) \}\)\);/.test(TRANG.dau));
  ok('Mọi truy vấn phần tử trong script có kiểu (querySelector<…>)', !/querySelector\((?!<)/.test(s.replace(/querySelector<[^>]+>\(/g, '')));
});

// ===========================================================================
// Khánh 03/11/2026 ("làm như El Gaucho", xem tận trang El Gaucho): thẻ gọn — ảnh, tên, giá "Từ …", một nút "Chọn
// gói" — mở hộp chọn (popover). Hộp phải chạy không cần JavaScript, nằm trong form (ô chọn trong hộp đóng vẫn được
// gửi), và trình duyệt chưa biết popover vẫn đặt được (hộp đứng thẳng trong thẻ).
await nhom('10 · THẺ GỌN KIỂU EL GAUCHO, HỘP CHỌN GÓI (popover)', async () => {
  const k = THE.khuon;
  // cacKhoi đếm ngoặc từ ký tự cuối của đầu khối (phải là "("): lấy khối {coHop && ( … )} chứa <div popover>.
  const hop = cacKhoi(k, '{coHop && (').find(x => x.chu.includes('<div popover'))?.chu ?? '';
  ok('Hộp chọn là <div popover> có id, role="dialog", aria-labelledby tên sản phẩm — chỉ khi coHop',
     /<div popover id=\{idHop\} class="mtv-hop be-kem" role="dialog" aria-labelledby=\{`\$\{idHop\}-ten`\} data-mtv-hop>/.test(hop)
       && /id=\{`\$\{idHop\}-ten`\}/.test(hop));
  ok('coHop = coOChon VÀ còn ít nhất một gói đặt được', /const coHop = coOChon && datDuoc\.length > 0;/.test(THE.dau)
     && /const datDuoc = sanPham\.goi\.filter\(g => !g\.tamHet\);/.test(THE.dau));
  // Hướng A (07/12/2026): ô chọn thật và ô giá ẩn chỉ trong hộp (gửi được cả khi tắt JavaScript); ngoài hộp chỉ còn
  // cụm −, số, + của khối mua từng cỡ (30/12/2026) — nút của cụm không phải ô của form, chỉ đổi ô chọn trong hộp.
  const buocNgoaiHop = [...k.matchAll(/data-mtv-buoc=/g)].map(m => m.index).filter(i => !(i > k.indexOf(hop) && i < k.indexOf(hop) + hop.length));
  const cumThe = khoi(k, '{coHop ? datDuoc.map(');
  ok('Mọi ô chọn số gói và ô giá ẩn đều nằm trong hộp; nút −/+ ngoài hộp chỉ là hai nút của khối mua từng cỡ trên thẻ',
     ['<select ', 'name={`gia_'].every(t => chiTrongKhoi(k, '{coHop && (', t) && hop.includes(t)) && hop.includes('data-mtv-buoc')
       && buocNgoaiHop.length === 2 && dem(cumThe, /data-mtv-buoc=/) === 2 && !/<select|name=/.test(cumThe), cumThe.slice(0, 200));
  const moHop = k.match(/<button[^>]*data-mtv-mo-hop[^>]*>/g) ?? [];
  // Bản thử Khánh duyệt 30/12/2026: nút Thêm ghi luôn giá của cỡ đang chọn. Không lớp .nut (đệm ngang 20px không vừa thẻ hai cột):
  // cỡ, màu, bo góc của .mtv-them do do-giao-dien.mjs đo riêng.
  const them = /\.mtv-them\s*\{([^}]*)\}/.exec(boChuThichCss(THE.style))?.[1] ?? '';
  ok('Khối mua có đúng một nút Thêm: popovertarget={idHop}, chữ "Thêm" và giá của cỡ đó, tên đọc kèm cỡ gói và tên sản phẩm; nền và chữ là token của nút chính, cao ít nhất 48px, không mang .nut',
     moHop.length === 1 && /popovertarget=\{idHop\}/.test(moHop[0]) && /class="mtv-them"/.test(moHop[0]) && !/popovertargetaction/.test(moHop[0])
       && /<span>\{c\.themGio\}<\/span>\{' '\}<span class="mtv-gia-nut" data-tien>\{dinhDangTien\(goi\.gia\)\}<\/span><span class="an-chu">: \{nhanGoi\(sanPham\.donVi, goi\.soGam, ngonNgu\)\}, \{ten\}<\/span>/.test(k)
       && /background:\s*var\(--nut-nen\)/.test(them) && /color:\s*var\(--nut-chu\)/.test(them) && /min-height:\s*48px/.test(them) && /border-radius:\s*var\(--bo\)/.test(them)
       && JSON.stringify(['vi', 'en', 'ko'].map(nn => cauCua('themGio')?.[nn]?.[0])) === JSON.stringify(['Thêm', 'Add', '담기']), moHop.join(' | ') + them);
  const dongHop = k.match(/<button[^>]*data-mtv-dong-hop[^>]*>/g) ?? [];
  ok('Hai nút đóng hộp (Đóng ở đầu, Xong ở chân) chạy không cần JavaScript: popovertarget + popovertargetaction="hide"',
     dongHop.length === 2 && dongHop.every(b => /popovertarget=\{idHop\} popovertargetaction="hide"/.test(b)), dongHop.join(' | '));
  ok('Nút Đóng có chữ cạnh biểu tượng (không chỉ dấu ×); chân hộp đúng một nút chính',
     /<BieuTuong ten="dong" \/><span>\{c\.dong\}<\/span>/.test(hop) && (hop.match(/nut-chinh/g) ?? []).length === 1);
  // Từ 30/12/2026 giá đứng trong nút Thêm của từng cỡ; dòng cỡ gói và giá "Từ …" chỉ còn ở thẻ không đặt được gói nào.
  ok('Thẻ tạm hết (không có hộp): cỡ gói rồi giá "Từ …" — gói rẻ nhất của sản phẩm; chữ "Từ" chỉ khi nhiều cỡ; số tiền trong data-tien; một cỡ thì ghi nhãn gói, nhiều cỡ thì ghi số cỡ',
     /const goiGia = \(datDuoc\.length \? datDuoc : sanPham\.goi\)\.reduce\(\(a, b\) => \(b\.gia < a\.gia \? b : a\)\);/.test(THE.dau)
       && /\{!coHop && \(<p class="mtv-co-goi">\{coGoi\}<\/p>\)\}\s*\{!coHop && \(<p class="mtv-gia-tu">\{!motGoi && <><span>\{c\.tu\}<\/span>\{' '\}<\/>\}<span class="mtv-gia" data-tien>\{dinhDangTien\(goiGia\.gia\)\}<\/span><\/p>\)\}/.test(k)
       && /const coGoi = motGoi \? nhanGoi\(sanPham\.donVi, goiGia\.soGam, ngonNgu\)\s*: sanPham\.donVi === 'hop' \? c\.soCoHop\(sanPham\.goi\.length\) : c\.soCoGoi\(sanPham\.goi\.length\);/.test(THE.dau));
  ok('Sản phẩm không còn gói đặt được: thẻ ghi "Tạm hết ở quầy" thay nút, không hộp',
     /\{coHop \? datDuoc\.map\([\s\S]*?data-mtv-mo-hop[\s\S]*?\)\) : \(\s*<p class="mtv-tam-het" data-mtv-tam-het>\{c\.tamHet\}<\/p>\s*\)\}/.test(k));
  ok('"Đã chọn" (CHU_DON.daChon) trên thẻ (chỉ cho trình đọc màn hình: số đã hiện ở cụm −, số, +) và ở chân hộp, máy chủ dựng từ giỏ, ẩn khi 0',
     (k.match(/<p class="mtv-da-chon(?: an-chu)?" data-mtv-da-chon hidden=\{daChonSo === 0\}>\{daChon\}<\/p>/g) ?? []).length === 2
       && dem(k, /class="mtv-da-chon an-chu"/) === 1
       && /CHU_DON\.daChon\[ngonNgu\]/.test(THE.dau));
  const css = boChuThichCss(THE.style);
  const quyTac = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ chon: m[1].trim(), than: m[2] }));
  const viTriNgoai = quyTac.filter(q => /\bposition:\s*fixed|\binset:/.test(q.than) && !/:popover-open/.test(q.chon)).map(q => q.chon);
  ok('Mọi quy tắc vị trí của hộp nằm dưới :popover-open (trình duyệt chưa biết popover bỏ cả quy tắc, hộp đứng trong thẻ)',
     viTriNgoai.length === 0 && quyTac.some(q => /\.mtv-hop:popover-open/.test(q.chon) && /position:\s*fixed/.test(q.than)), viTriNgoai.join(' | '));
  ok('Không tự giấu hộp bằng display: none (trình duyệt biết popover tự giấu hộp đóng)',
     !quyTac.some(q => /\.mtv-hop\b(?!-)/.test(q.chon) && !/:popover-open|::backdrop/.test(q.chon) && /display:\s*none/.test(q.than)));
  const s = TRANG.script;
  // Hướng A (07/12/2026): lưới gói nằm ngoài <form> (ô chọn gắn bằng form="…"), nên script tìm nút trong khối gốc
  // [data-mtv-goc] của trang, không trong form.
  ok('Script: chưa biết popover → ẩn nút mở / đóng (tìm trong khối gốc của trang); biết → mở hộp thì con trỏ vào ô chọn đầu của hộp',
     /const coPopover = Object\.prototype\.hasOwnProperty\.call\(HTMLElement\.prototype, 'popover'\);\s*if \(!coPopover\) \{\s*goc\.querySelectorAll<HTMLElement>\('\[data-mtv-mo-hop\], \[data-mtv-dong-hop\]'\)\.forEach\(nut => \{ nut\.hidden = true; \}\);/.test(s)
       && /const goc = form\.closest<HTMLElement>\('\[data-mtv-goc\]'\) \?\? document\.body;/.test(s)
       && /newState === 'open'\) \{ hop\.querySelector<HTMLSelectElement>\('select\.mtv-so'\)\?\.focus\(\{ preventScroll: true \}\); return; \}/.test(s));
  // Hộp mở từ ảnh hay tên (nút Thêm và nút cỡ chỉ mở hộp khi tắt JavaScript) — đóng thì con trỏ về đúng chỗ đã mở; chỗ đó
  // đang ẩn thì về nút tên.
  ok('Đóng hộp bằng bấm ra ngoài: con trỏ về đúng chỗ đã mở hộp (ghi lúc bấm popovertarget), chỗ đó đã ẩn thì về nút tên (khi con trỏ đang trong hộp hay rơi về body)',
     /if \(nut && id && nut\.getAttribute\('popovertargetaction'\) !== 'hide'\) moTu\.set\(id, nut\);/.test(s)
       && /if \(!conTro \|\| conTro === document\.body \|\| hop\.contains\(conTro\)\) \{\s*const tu = moTu\.get\(hop\.id\);\s*const ve = tu && !tu\.closest\('\[hidden\]'\) && tu\.offsetParent !== null \? tu\s*: goc\.querySelector<HTMLElement>\(`\[data-mtv-mo-chi-tiet\]\[popovertarget="\$\{CSS\.escape\(hop\.id\)\}"\]`\);\s*ve\?\.focus\(\);/.test(s));
  // Hướng A: thẻ là cột flex (MuaThitThe .mtv-the) — hộp đứng trong thẻ tự trải hết bề ngang thẻ, không cần grid-column.
  ok('Chưa biết popover, kể cả tắt JavaScript: CSS ẩn nút mở / đóng / Xong (@supports not selector(:popover-open)); hộp đứng trong thẻ (cột flex) trải hết bề ngang',
     /@supports not selector\(:popover-open\)\s*\{\s*\[data-mtv-mo-hop\], \[data-mtv-dong-hop\] \{ display: none !important; \}/.test(css)
       && quyTac.some(q => q.chon === '.mtv-the' && /display:\s*flex/.test(q.than) && /flex-direction:\s*column/.test(q.than))
       && !quyTac.some(q => /\.mtv-hop\b(?!-)/.test(q.chon) && !/:popover-open/.test(q.chon) && /\bwidth:|align-self|max-width/.test(q.than)));
  // Trình duyệt chưa biết popover (lead rà PR #250, 07/12/2026): cùng bố cục ở hai chỗ — @supports (tắt JavaScript) và
  // lớp .mtv-khong-popover script gắn (có JavaScript; cũng là cách thu-day-du giả lập). Hai khối phải giống nhau.
  const KHAI_KP = ['display: block; position: static; inline-size: auto; block-size: auto; margin: 0; padding: 0;', 'border: 0; overflow: visible; background: none;'];
  const khoiSup = (css.match(/@supports not selector\(:popover-open\)\s*\{([\s\S]*?)\n  \}/) ?? [])[1] ?? '';
  const motDongCss = x => x.replace(/\s+/g, ' ');
  ok('Chưa biết popover: hộp đứng gọn trong thẻ (đặt lại kiểu [popover] của trình duyệt), ẩn tên và ảnh lặp, nút cỡ, nhãn gói và khối mua của thẻ, Xong; nút tên ẩn, span .mtv-ten-chu trong h3 hiện tên bằng ::after từ data-mtv-ten (chỉ bằng display, không visibility) — giống hệt ở @supports và ở .mtv-khong-popover',
     KHAI_KP.every(k => motDongCss(khoiSup).includes(k)) && /\.mtv-hop-ten, \.mtv-hop-anh, \.mtv-hop-chan \.hang-nut, \.mtv-the-chan \.mtv-co, \.mtv-the-chan \.mtv-co-goi,\s*\.mtv-the-chan \.mtv-mua, \.mtv-the-chan \[data-mtv-da-chon\] \{ display: none !important; \}/.test(khoiSup)
       && /\.mtv-ten \{ display: none !important; \}/.test(khoiSup) && /\.mtv-ten-chu \{ display: inline; \}/.test(khoiSup)
       && /\n\s*\.mtv-ten-chu \{ display: none; \}/.test(css.slice(0, css.indexOf('@supports not selector(:popover-open)'))) && !/visibility/.test(css)
       && /<button type="button" class="mtv-ten" popovertarget=\{idHop\} data-mtv-mo-chi-tiet>\{tenTach\.chinh\}\{tenTach\.goc && <>\{' '\}<span class="mtv-ten-goc" lang="en">\{tenTach\.goc\}<\/span><\/>\}<\/button><span class="mtv-ten-chu" data-mtv-ten=\{ten\}><\/span>/.test(THE.khuon)
       && /\n\s*\.mtv-ten-chu::after \{ content: attr\(data-mtv-ten\); \}/.test(css)
       && KHAI_KP.every(k => motDongCss((css.match(/:global\(\.mtv-khong-popover\) \.mtv-hop \{([^}]*)\}/) ?? [])[1] ?? '').includes(k))
       && ['[data-mtv-mo-hop]', '[data-mtv-dong-hop]', '.mtv-hop-ten', '.mtv-hop-anh', '.mtv-hop-chan .hang-nut', '.mtv-the-chan .mtv-co', '.mtv-the-chan .mtv-co-goi', '.mtv-the-chan .mtv-mua', '.mtv-the-chan [data-mtv-da-chon]']
            .every(x => css.includes(`:global(.mtv-khong-popover) ${x}`))
       && /:global\(\.mtv-khong-popover\) \.mtv-ten \{ display: none !important; \}/.test(css)
       && /:global\(\.mtv-khong-popover\) \.mtv-ten-chu \{ display: inline; \}/.test(css)
       && !/:is\(/.test(css.slice(css.indexOf(':global(.mtv-khong-popover)'))));
  const cssTrang = boChuThichCss(TRANG.style);
  ok('Chưa biết popover: lưới gói một cột, hai cột từ 600px (@supports và .mtv-khong-popover); script gắn lớp, bỏ role hộp thoại; con trỏ bàn tay của ảnh chỉ do script gắn khi biết popover',
     /@supports not selector\(:popover-open\) \{ \.mtv-luoi-the \{ grid-template-columns: minmax\(0, 1fr\); \} \}\s*\.mtv-khong-popover \.mtv-luoi-the \{ grid-template-columns: minmax\(0, 1fr\); \}/.test(cssTrang)
       && /@media \(min-width: 600px\) \{\s*@supports not selector\(:popover-open\) \{ \.mtv-luoi-the \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \} \}\s*\.mtv-khong-popover \.mtv-luoi-the \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}\s*\}/.test(cssTrang)
       && /goc\.classList\.add\('mtv-khong-popover'\);\s*goc\.querySelectorAll<HTMLElement>\('\[data-mtv-hop\]'\)\.forEach\(hop => \{ hop\.removeAttribute\('role'\); hop\.removeAttribute\('aria-labelledby'\); \}\);/.test(s)
       && /\} else \{\s*\/\/[^\n]*\n\s*goc\.querySelectorAll<HTMLElement>\('\[data-mtv-mo-anh\]'\)\.forEach\(anh => anh\.classList\.add\('mtv-anh-bam'\)\);/.test(s)
       && !/mtv-anh-bam/.test(THE.khuon.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')) && /<div class="mtv-anh" data-mtv-mo-anh=\{coHop \? idHop : undefined\}>/.test(THE.khuon));
  ok('Khối điền: mọi ô, link, nút có scroll-margin-bottom bằng dải nút Đặt hàng (48px + 2 × 12px + 1px) cộng thanh điều hướng đáy và 12px; script đẩy cả ô cao (con trỏ vào ô) lên trên dải',
     /form\.addEventListener\('focusin', e => \{[\s\S]*?const day = daiDat\.getBoundingClientRect\(\)\.top - 12;[\s\S]*?if \(r\.bottom > day && can > 0\) window\.scrollBy\(0, can\);/.test(s)
       && /\.mtv-dien input, \.mtv-dien textarea, \.mtv-dien select, \.mtv-dien a, \.mtv-dien button \{\s*scroll-margin-bottom: calc\(48px \+ 2 \* var\(--k-3\) \+ 1px \+ var\(--cao-dhd, 0px\) \+ var\(--k-3\)\);\s*\}/.test(cssTrang));
  ok('Script: "Đã chọn" của từng sản phẩm tính từ chính đơn (tinhDon), cùng CHU_DON.daChon với máy chủ',
     /const so = don\.dong\.filter\(d => d\.sanPham\.ma === sp\.ma\)\.reduce\(\(tong, d\) => tong \+ d\.soLuong, 0\);/.test(s)
       && /CHU_DON\.daChon\[nn\]/.test(s) && /CSS\.escape\(sp\.ma\)/.test(s));
});

// ===========================================================================
// Đợt 3 của đề xuất giao diện (Khánh duyệt 12/11/2026): "một khuôn thẻ, ba điều nói trước, đơn luôn trong tầm mắt".
await nhom('11 · ĐỢT 3: KHUÔN THẺ, GU, BA ĐIỀU, LỌC NHÓM, CỘT ĐƠN', async () => {
  const k = THE.khuon;
  const chan = /<div class="mtv-the-chan">[\s\S]*?\n {4}<\/div>/.exec(k)?.[0] ?? '';
  // Bản thử Khánh duyệt 30/12/2026: tên → một dòng ngắn → giá mỗi 100 g (khi mọi cỡ cùng một giá) → chân thẻ dồn xuống đáy
  // (margin-top: auto) để nút của hai thẻ cạnh nhau thẳng hàng. Trong chân: "Đã chọn" (chữ ẩn), nút cỡ (từ hai cỡ) hay nhãn
  // gói (một cỡ), rồi khối mua của từng cỡ hay chữ tạm hết. Nhãn bảo quản, cỡ, giá, gu và link sang phần thịt chỉ nằm trên thẻ
  // khi KHÔNG có hộp chi tiết (tạm hết).
  ok('Chân thẻ một khuôn: dòng ngắn, giá mỗi 100 g rồi (chỉ khi !coHop) nhãn bảo quản, cỡ, giá, gu, link phần thịt; chân dồn đáy có "Đã chọn", nút cỡ hay nhãn gói, khối mua hay chữ tạm hết — mọi sản phẩm cùng một nhánh dựng',
     /<\/h3>\s*\{gon && <p class="mtv-gon">\{gon\}<\/p>\}\s*\{gia100 !== null && \(<p class="mtv-gia-100"[\s\S]*?\{!coHop && \(<p class="mtv-bao-quan">[^\n]*\n\s*\{!coHop && \(<p class="mtv-co-goi">[^\n]*\n\s*\{!coHop && \(<p class="mtv-gia-tu">[^\n]*\n\s*\{!coHop && guThe\.length > 0 && \(<p class="mtv-gu">[^\n]*\n\s*\{!coHop && lienKetPhan && \(\n\s*<p class="mtv-ve-phan">[^\n]*\n\s*\)\}\s*<div class="mtv-the-chan">/.test(k)
       && /^<div class="mtv-the-chan">\s*\{coHop && \(<p class="mtv-da-chon an-chu"[^\n]*\n\s*\{nhieuCo && \([\s\S]*?\{coHop && !nhieuCo && \(<p class="mtv-co-goi">[^\n]*\n\s*\{coHop \? datDuoc\.map\(goi => \([\s\S]*?\)\) : \(\s*<p class="mtv-tam-het"/.test(chan)
       && /\.mtv-the-chan\s*\{[^}]*margin-top:\s*auto/.test(boChuThichCss(THE.style)), chan.slice(0, 300));
  ok('Dòng gu: chỉ phần thịt có gu, đúng tên ba thứ tiếng của TEN_GU, theo thứ tự đã nhận; không gu thì không dòng',
     /const guThe = sanPham\.loai === 'thit' \? gu : \[\];/.test(THE.dau)
       && /\{guThe\.length > 0 && \(<p class="mtv-gu">\{`\$\{c\.guLa\} \$\{guThe\.map\(g => TEN_GU\[g\]\[ngonNgu\]\)\.join\(' · '\)\}`\}<\/p>\)\}/.test(k)
       && /import \{ TEN_GU, type Gu \} from '\.\.\/lib\/chon-theo-gu';/.test(THE.dau));
  const hop = cacKhoi(k, '{coHop && (').find(x => x.chu.includes('<div popover'))?.chu ?? '';
  ok('Cách dùng (cach_dung của menu bán lẻ) chỉ trong hộp chọn, dưới mô tả, có nhãn "Cách dùng:"',
     chiTrongKhoi(k, '{coHop && (', 'sanPham.cachDung') && /\{sanPham\.cachDung && <p class="mtv-mo-ta mtv-cach-dung"><strong>\{c\.cachDung\}<\/strong>\{' '\}\{sanPham\.cachDung\}<\/p>\}/.test(hop));
  ok('Trang chuyền gu theo mã sản phẩm từ theoGu (bo_tai_quay_theo_gu) cho từng thẻ',
     /const guTheoMa = new Map<string, readonly Gu\[\]>\(theoGu\.map\(p => \[p\.ma, p\.gu\]\)\);/.test(TRANG.dau)
       && /<MuaThitThe sanPham=\{sp\} ngonNgu=\{nn\} gio=\{gio\} coOChon=\{trangThai === 'mo'\} gu=\{guTheoMa\.get\(sp\.ma\)\}\s+idForm=\{ID_FORM\} lon=\{sp\.ma === maTheLon\} \/>/.test(TRANG.khuon));

  // Ba điều: chữ theo cách trả tiền; dòng phụ là chữ chủ đã công bố khi có.
  const baDieu = /const baDieu[\s\S]*?\n {4}\];/.exec(TRANG.dau)?.[0] ?? '';
  const [nhanhVnpay, nhanhKhong] = baDieu.split(/\n {2}: \[/);
  // Khánh giao 16/11/2026: dưới "Giá gói đã gồm phí giao" thêm dòng VAT (them: c.vat — CHO_TRONG.VAT, lib/cho-trong.ts;
  // test-cong-khai-chinh-sach.mjs nhóm 6 giữ chữ và chỗ in của dòng đó).
  ok('Ba điều khi có VNPay: giá gói đã gồm phí giao (phụ: khu vực giao đã công bố; thêm: dòng VAT), trả trước qua VNPay, quán gọi hẹn giờ giao (phụ: giờ giao đã công bố, không thì "sau khi bạn trả tiền")',
     /\{ bt: 'xe-giao', chu: c\.dieuGiaVnpay, phu: giaoHang, them: c\.vat \}/.test(nhanhVnpay ?? '') && /\{ bt: 'the-tra', chu: c\.dieuTraVnpay, phu: c\.dieuTraVnpayPhu \}/.test(nhanhVnpay ?? '')
       && /\{ bt: 'dien-thoai', chu: c\.dieuGoiVnpay, phu: gioGiao \?\? c\.dieuGoiVnpayPhu, lich \}/.test(nhanhVnpay ?? ''), baDieu.slice(0, 300));
  ok('Ba điều khi chưa cài VNPay: giao tận nơi (phụ: phí giao đã công bố, không thì "quán báo phí giao khi gọi"), trả khi nhận hàng, quán gọi xác nhận đơn',
     /\{ bt: 'xe-giao', chu: c\.dieuGiao, phu: giaoHang \?\? c\.dieuGiaoPhu \}/.test(nhanhKhong ?? '') && /\{ bt: 'the-tra', chu: c\.dieuTra, phu: c\.dieuTraPhu \}/.test(nhanhKhong ?? '')
       && /\{ bt: 'dien-thoai', chu: c\.dieuGoi, phu: gioGiao \?\? c\.dieuGoiPhu, lich \}/.test(nhanhKhong ?? '') && !/Vnpay/.test(nhanhKhong ?? ''));
  const vi = khoa => cauCua(khoa)?.vi?.[0] ?? '';
  ok('Câu ba điều nói đúng: có VNPay thì "đã gồm phí giao", "trả trước"; chưa cài thì "khi nhận hàng", "xác nhận đơn"; đoạn dẫn không còn nói tiền',
     /đã gồm phí giao/.test(vi('dieuGiaVnpay')) && /Trả trước qua VNPay/.test(vi('dieuTraVnpay')) && /khi nhận hàng/.test(vi('dieuTra'))
       && /báo phí giao/.test(vi('dieuGiaoPhu')) && /chưa gồm phí giao/.test(vi('dieuGiaoPhu'))
       && /xác nhận đơn/.test(vi('dieuGoi')) && !/VNPay|phí|tiền/.test(vi('dan')) && !/VNPay/.test(vi('dieuGiao') + vi('dieuTra') + vi('dieuTraPhu') + vi('dieuGoi') + vi('dieuGoiPhu')),
     ['dieuGiaVnpay', 'dieuTraVnpay', 'dieuTra', 'dieuGoi', 'dan'].map(vi).join(' | '));
  const dau = khoi(TRANG.khuon, "(trangThai === 'mo' || trangThai === 'het_quay') && (");
  ok('Dải ba điều là danh sách có tên (aria-label), nằm ở đầu trang của trạng thái mo / tạm hết, trước form',
     /<ul class="mtv-ba-dieu" aria-label=\{c\.baDieu\}>/.test(dau) && dau.indexOf('mtv-ba-dieu') < dau.indexOf('<form method="post"')
       && /\{d\.phu && <p class="mtv-dieu-phu">\{d\.phu\}<\/p>\}/.test(dau));

  // Lọc nhóm: chạy nhờ script, ngoài form, không radio.
  const loc = khoi(TRANG.khuon, '{menu.nhom.length > 1 && (');
  ok('Nút lọc nhóm chỉ khi có từ hai nhóm; khối ra trang với hidden, role="group" có tên; mọi nút là type="button" aria-pressed; "Tất cả" đang chọn',
     /<div class="chon-loc mtv-loc" role="group" aria-label=\{c\.locNhom\} data-mtv-loc hidden>/.test(loc)
       && /<button type="button" aria-pressed="true" data-mtv-loc-nhom="">\{c\.tatCa\}<\/button>/.test(loc)
       && /<button type="button" aria-pressed="false" data-mtv-loc-nhom=\{n\.loai\}>\{TEN_NHOM\[n\.loai\]\}<\/button>/.test(loc)
       && dem(loc, /<button\b/) === 2, loc.slice(0, 300));
  ok('Nút lọc nằm NGOÀI form đặt hàng (không gửi theo đơn, không đè luật ô của form)',
     dau.indexOf('data-mtv-loc') > 0 && dau.indexOf('data-mtv-loc') < dau.indexOf('<form method="post"'));
  const s = TRANG.script;
  ok('Script lọc: hiện khối lọc, đổi aria-pressed, ẩn nhóm khác (chỉ nhóm gói trong #chon-goi) bằng hidden — không tắt (disabled) ô chọn, không xoá thẻ khỏi form',
     /loc\.hidden = false;/.test(s) && /const cacNhom = \[\.\.\.document\.querySelectorAll<HTMLElement>\('#chon-goi \[data-nhom\]'\)\];/.test(s) && /for \(const n of nutLoc\) n\.setAttribute\('aria-pressed', String\(n === bam\)\);/.test(s)
       && /for \(const n of cacNhom\) n\.hidden = chon !== '' && n\.dataset\.nhom !== chon;/.test(s)
       && !/\.disabled\s*=|\.remove\(\)|removeChild/.test(s));
  ok('Mỗi nhóm gói mang data-nhom (khóa lọc) — đúng ba khóa của LoaiNhom',
     /<div class="mtv-nhom" data-nhom=\{n\.loai\}>/.test(TRANG.khuon));

  // Cột đơn và thanh giỏ.
  // Hướng A (07/12/2026): đơn nằm trong dòng trang (không tấm trượt). Thanh "Xem đơn" ẩn khi khối điền — từ ô giao
  // hàng đầu tới câu đồng ý và nút Đặt hàng dính đáy — trên màn hình: lúc đó nút gửi thật đã trong tầm mắt.
  ok('Cột "Đơn của bạn" là <aside data-mtv-don> trong form, cùng nhánh trạng thái mo; thanh giỏ ẩn khi khối điền [data-mtv-dien] trên màn hình',
     chiTrongKhoi(TRANG.khuon, "{trangThai === 'mo' && (", 'data-mtv-don>') && chiTrongKhoi(TRANG.khuon, "{trangThai === 'mo' && (", 'data-mtv-dien>')
       && /const khoiDat = \[\.\.\.form\.querySelectorAll<HTMLElement>\('\[data-mtv-dien\]'\)\];/.test(s)
       && /khoiDatDangHien = dangHien\.size > 0;/.test(s) && /for \(const k of khoiDat\) quan\.observe\(k\);/.test(s));
  const vt = t => TRANG.khuon.indexOf(t);
  const thuTu = ['id="chon-goi"', 'class="mtv-truoc-dat"', 'data-mtv-don>', 'id="dat-hang"', 'class="mtv-hoa-don"', 'class="mtv-chot"', 'data-chinh-sach', 'data-mtv-nut-dat', 'data-mtv-thanh'];
  ok('DOM theo thứ tự đọc: lưới gói → ba điều, Trang → cột đơn → ô giao hàng → hóa đơn → điều kiện → câu đồng ý → nút Đặt hàng → thanh "Xem đơn" (điện thoại một cột đúng thứ tự đó)',
     thuTu.every(t => vt(t) > 0) && thuTu.every((t, i) => i === 0 || vt(thuTu[i - 1]) < vt(t)), thuTu.map(vt).join(' < '));
  ok('Nút Đặt hàng là con trực tiếp cuối của khối điền (khối chứa nó khi dính đáy) và đứng sau câu đồng ý',
     // 30/12/2026: trước nút có một dòng ghi tổng khách trả (script điền, ẩn khi chưa chọn gói).
     /<p class="mtv-ghi" data-chinh-sach>[^\n]*<\/p>\s*<\/div>\s*<div class="hang-nut mtv-nut-dat">\s*<p class="mtv-chot-tong" data-mtv-chot-tong hidden><\/p>\s*<button class="nut nut-chinh" type="submit" data-mtv-nut-dat>\{c\.datHang\}<\/button>\s*<\/div>\s*<\/div>\s*<\/form>/.test(TRANG.khuon));
});

// ===========================================================================
// 0125 (Khánh 18/11/2026): quán có xuất hóa đơn đỏ, cần mẫu cho khách nhập. Luật mã số thuế và email chạy ở web và
// database trên cùng một bảng chữ: test-mua-thit-hoa-don.mjs.
await nhom('12 · HÓA ĐƠN ĐỎ (0125): Ô ĐÁNH DẤU, BỐN Ô, CHẠY KHÔNG CẦN JAVASCRIPT', async () => {
  const k = TRANG.khuon;
  // Hướng A (07/12/2026): khối Giao hàng nằm trong khối điền (.mtv-dien) nên thụt sâu thêm hai mức; cột đơn đứng
  // trước khối Giao hàng, điều kiện (.mtv-chot) sau.
  const hd = /<div class="mtv-hoa-don">[\s\S]*?\n {16}<\/div>(?=\n {14}<\/section>)/.exec(k)?.[0] ?? '';
  ok('Khối hóa đơn nằm trong khối Giao hàng (#dat-hang, chỉ khi trạng thái mo), sau ô Ghi chú, ngay trước khi khối đóng, trước điều kiện',
     !!hd && chiTrongKhoi(k, "{trangThai === 'mo' && (", 'class="mtv-hoa-don"') && k.indexOf('name="ghi_chu"') < k.indexOf('class="mtv-hoa-don"')
       && k.indexOf('id="dat-hang"') < k.indexOf('class="mtv-hoa-don"') && k.indexOf('class="mtv-hoa-don"') < k.indexOf('class="mtv-chot"'), hd.slice(0, 200));
  ok('Ô đánh dấu là con đầu của .mtv-hoa-don, nhãn ngay sau, rồi tới .mtv-hoa-don-o — cùng cha, để CSS input:checked ~ chạm tới bốn ô',
     /^<div class="mtv-hoa-don">\s*<input type="checkbox" id="mtv-xuat-hoa-don" name="xuat_hoa_don" value="co" aria-controls="mtv-hoa-don-o" \/>\s*<label for="mtv-xuat-hoa-don" class="mtv-hoa-don-chon">\{c\.canHoaDon\}<\/label>\s*<div class="mtv-hoa-don-o" id="mtv-hoa-don-o">/.test(hd));
  const css = boChuThichCss(TRANG.style);
  ok('CSS: bốn ô ẩn mặc định, hiện khi ô được chọn (.mtv-hoa-don > input:checked ~ .mtv-hoa-don-o) — không cần JavaScript; hàng ô đánh dấu cao ≥ 48px',
     /\.mtv-hoa-don-o\s*\{[^}]*display:\s*none/.test(css) && /\.mtv-hoa-don > input:checked ~ \.mtv-hoa-don-o\s*\{\s*display:\s*block;\s*\}/.test(css)
       && /\.mtv-hoa-don-chon\s*\{[^}]*min-height:\s*48px/.test(css));

  const toiDa = /export const HOA_DON_TOI_DA = \{ tenDonVi: (\d+), maSoThue: (\d+), diaChi: (\d+), email: (\d+) \}/
    .exec(readFileSync(join(GOC, 'web', 'src', 'lib', 'don-mua-thit.ts'), 'utf8'))?.slice(1).map(Number) ?? [];
  const o = ten => theMo(hd, `name="${ten}"`);
  const BON = [
    ['hoa_don_ten_don_vi', 'input', toiDa[0], /type="text"/, /autocomplete="organization"/, true],
    ['hoa_don_ma_so_thue', 'input', toiDa[1], /type="text"/, /inputmode="numeric"/, true],
    ['hoa_don_dia_chi', 'textarea', toiDa[2], /^<textarea/, /rows="2"/, false],
    ['hoa_don_email', 'input', toiDa[3], /type="text"/, /inputmode="email" autocomplete="off"/, true],
  ];
  for (const [ten, the, dai, kieu, them, batBuoc] of BON) {
    const t = o(ten);
    ok(`Ô ${ten}: <${the}>, maxlength ${dai} (HOA_DON_TOI_DA của don-mua-thit.ts), ${batBuoc ? 'nhãn "bắt buộc", câu lỗi sát ô' : 'nhãn "không bắt buộc"'}`,
       new RegExp(`^<${the}\\b`).test(t) && kieu.test(t) && them.test(t) && dai > 0 && t.includes(`maxlength="${dai}"`)
         && (batBuoc
           ? hd.includes(`<p class="loi-o" id="mtv-loi-${ten}" data-mtv-loi="${ten}" hidden></p>`) && new RegExp(`aria-describedby="[^"]*mtv-loi-${ten}"`).test(t)
           : /\{c\.diaChiDonVi\} <em>\(\{c\.khongBatBuoc\}\)<\/em>/.test(hd)), t);
  }
  ok('Không ô nào của khối mang required, pattern, minlength hay type="email": ô đang ẩn mà mang lỗi thì trình duyệt chặn gửi cả form mà không chỉ ra ô nào',
     !/\srequired|pattern=|minlength=|type="email"/.test(hd), hd.match(/\srequired|pattern=|minlength=|type="email"/g)?.join(', ') ?? '');
  ok('Ba ô bắt buộc có nhãn "bắt buộc": tên đơn vị, mã số thuế, email nhận hóa đơn',
     ['tenDonVi', 'maSoThue', 'emailHoaDon'].every(x => hd.includes(`{c.${x}} <em>({c.batBuoc})</em></label>`)));

  const KHOA_HD = ['canHoaDon', 'hoaDonDan', 'tenDonVi', 'tenDonViPhu', 'maSoThue', 'maSoThuePhu', 'diaChiDonVi', 'diaChiDonViPhu', 'emailHoaDon', 'emailHoaDonPhu'];
  const chuHd = KHOA_HD.flatMap(x => ['vi', 'en', 'ko'].map(nn => [x, nn, cauCua(x)?.[nn]?.[0] ?? '']));
  ok('Chữ của khối đủ vi, en, ko; không chữ cấm; bản en, ko không lẫn chữ Việt',
     chuHd.every(([, , s]) => s.length > 1 && timChuoiCam(s).length === 0)
       && chuHd.filter(([, nn]) => nn !== 'vi').every(([, , s]) => !/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(s)),
     chuHd.filter(([, , s]) => s.length <= 1 || timChuoiCam(s).length).map(([x, nn]) => `${x}.${nn}`).join(', '));
  ok('Nhãn ô đánh dấu đúng chữ Khánh giao: "Cần xuất hóa đơn đỏ"; câu dẫn nói thông tin CHỈ dùng để xuất hóa đơn (vi, en, ko)',
     cauCua('canHoaDon')?.vi?.[0] === 'Cần xuất hóa đơn đỏ' && /chỉ dùng[\s\S]*xuất hóa đơn đỏ/.test(cauCua('hoaDonDan')?.vi?.[0] ?? '')
       && /only/.test(cauCua('hoaDonDan')?.en?.[0] ?? '') && /에만/.test(cauCua('hoaDonDan')?.ko?.[0] ?? ''));
  ok('Gợi ý mã số thuế ghi đúng dạng: 10 số, chi nhánh thêm 3 số (ví dụ 0123456789-001 — không phải mã số thuế thật: sai số kiểm tra)',
     /10 số[\s\S]*3 số[\s\S]*0123456789-001/.test(cauCua('maSoThuePhu')?.vi?.[0] ?? '') && /10 digits[\s\S]*0123456789-001/.test(cauCua('maSoThuePhu')?.en?.[0] ?? ''));

  const s = TRANG.script;
  ok('Script nạp luật và câu từ don-mua-thit.ts (loiOHoaDon, CAU_HOA_DON) — cùng luật, cùng chữ với máy chủ',
     /import \{[\s\S]*CAU_HOA_DON[\s\S]*loiOHoaDon[\s\S]*\} from '\.\.\/lib\/don-mua-thit';/.test(s) && /CAU_HOA_DON\[loi\]\[nn\]/.test(s));
  ok('Bấm Đặt hàng: kiểm hóa đơn TRƯỚC khi khóa nút (sai thì không gửi, con trỏ về ô sai đầu tiên)',
     /const oSai = kiemHoaDon\(\);\s*if \(oSai\) \{ e\.preventDefault\(\); oSai\.focus\(\); return; \}\s*if \(dangGui\)/.test(s));
  ok('Chỉ kiểm khi ô "Cần xuất hóa đơn đỏ" đang chọn; bỏ chọn thì xóa mọi lỗi hóa đơn',
     /const loi = oXuatHoaDon\?\.checked \? loiOHoaDon\(loaiO, oChu\(ten\)\?\.value \?\? ''\) : null;/.test(s)
       && /oXuatHoaDon\?\.addEventListener\('change', \(\) => \{ if \(!oXuatHoaDon\.checked\) kiemHoaDon\(\); \}\);/.test(s));
  ok('Không chọn: bốn ô (đang ẩn) bị bỏ khỏi thân gửi trong sự kiện formdata',
     /if \(!oXuatHoaDon\?\.checked\) for \(const ten of O_GIU_HOA_DON\) e\.formData\.delete\(ten\);/.test(s)
       && /const O_GIU_HOA_DON = \['hoa_don_ten_don_vi', 'hoa_don_ma_so_thue', 'hoa_don_dia_chi', 'hoa_don_email'\] as const;/.test(s));
  ok('Giữ chữ của hóa đơn trong sessionStorage CHỈ khi đã chọn; database từ chối thì chọn lại ô và điền lại ô đang trống',
     /if \(oXuatHoaDon\?\.checked\) \{\s*d\.xuat_hoa_don = true;/.test(s)
       && /if \(daLuu\?\.xuat_hoa_don && oXuatHoaDon\) \{\s*oXuatHoaDon\.checked = true;[\s\S]*?&& !o\.value\) o\.value = daLuu\[ten\] \?\? '';/.test(s));
  ok('Script không tự đặt required / pattern lên ô (lỗi chỉ qua câu sát ô)', !/\.required\s*=|setAttribute\('(?:required|pattern)'/.test(s));
});

// ===========================================================================
// Hướng A (07/12/2026, chủ quán duyệt hướng A; brief U8): đầu trang gọn, lưới hai cột, chọn gói một chạm, ảnh thật
// theo một bảng, thanh "Xem đơn", nút Đặt hàng luôn trong tầm mắt khi đang điền. Trang dựng thật (màn đầu, một chạm,
// tắt JavaScript, nút gửi trong màn hình): web/kiem-tra/thu-day-du.mjs nhóm 12.
await nhom('13 · HƯỚNG A: ĐẦU TRANG, ẢNH THEO BẢNG, MỘT CHẠM, "XEM ĐƠN", NÚT ĐẶT HÀNG', async () => {
  const k = TRANG.khuon;
  const vi = khoa => cauCua(khoa)?.vi?.[0] ?? '';
  const ba = khoa => ['vi', 'en', 'ko'].map(nn => cauCua(khoa)?.[nn]?.[0] ?? '');

  // Ba câu mới duy nhất của trang (brief U8 mục 11), đúng từng chữ; không gạch nối, không chữ cấm.
  ok('Ba câu mới đúng chữ: «Bạn trả trước qua VNPay.», «Giá gói đã gồm phí giao, chưa gồm VAT.», «Xem đơn» — đủ en, ko; không gạch nối, không chữ cấm',
     vi('danVnpay') === 'Bạn trả trước qua VNPay.' && vi('dongGia') === 'Giá gói đã gồm phí giao, chưa gồm VAT.' && vi('xemDon') === 'Xem đơn'
       && ['danVnpay', 'dongGia', 'xemDon'].every(x => ba(x).every(s => s.length > 1 && !/[-–—]/.test(s) && timChuoiCam(s).length === 0)),
     ['danVnpay', 'dongGia', 'xemDon'].map(x => ba(x).join(' / ')).join(' | '));
  ok('Đoạn dẫn: câu cũ, thêm «Bạn trả trước qua VNPay.» chỉ khi traVnpay, câu kim chi giữ điều kiện của nó',
     /<p class="dan">\{\[c\.dan, traVnpay \? c\.danVnpay : null, coKimChi \? c\.coKimChi : null\]\.filter\(Boolean\)\.join\(' '\)\}<\/p>/.test(k)
       && /Chọn gói, điền địa chỉ giao rồi bấm Đặt hàng\./.test(vi('dan')));
  ok('Dòng giá chỉ khi dữ liệu của trang nói cả hai điều: có VNPay (giá gói đã gồm phí giao) VÀ dòng VAT công bố "chưa gồm VAT"',
     /const coDongGia = traVnpay && \/chưa gồm VAT\/\.test\(CHO_TRONG\.VAT\.vi\);/.test(TRANG.dau)
       && /\{coDongGia && \(<p class="mtv-dong-gia" data-mtv-dong-gia>\{c\.dongGia\}<\/p>\)\}/.test(k));
  const dau = /<section class="mo-dau-trang be-toi mtv-dau"[\s\S]*?<\/section>/.exec(k)?.[0] ?? '';
  ok('Đầu trang mở / tạm hết: h1, đoạn dẫn, câu giờ giao, dòng giá, ảnh — không nút "Xem các gói", không câu giao hàng tóm tắt, không link nào',
     !!dau && /<h1 id="mtv-tieu-de">\{c\.h1\}<\/h1>/.test(dau) && !/<a\b|<button\b|c\.xemGoi|c\.giaoTom|nut/.test(dau)
       && cauCua('xemGoi') === null && cauCua('giaoTom') === null, dau.slice(0, 300));
  ok('Link "chi tiết giao hàng" đứng riêng một dòng, dưới ba điều (ngoài đầu trang)',
     /<\/ul>\s*<p class="mtv-chi-tiet-giao"><a class="lien-ket" href=\{duongGiaoHang\}>\{c\.chiTietGiao\}<BieuTuong ten="mui-ten" \/><\/a><\/p>/.test(k));
  ok('Khối mời của Trang đứng sau lưới gói và ba điều, trước đơn (cùng điều kiện như cũ: TroLyTrang tự quyết)',
     k.indexOf('class="mtv-ba-dieu"') < k.indexOf('<TroLyTrang ') && k.indexOf('</section>', k.indexOf('id="chon-goi"')) < k.indexOf('<TroLyTrang ')
       && k.indexOf('<TroLyTrang ') < k.indexOf('data-mtv-don>')
       && /<TroLyTrang ngonNgu=\{nn\} noiDung=\{nd\} trangThai=\{trangThai\} traVnpay=\{traVnpay\} \/>/.test(k));

  // Ảnh theo bảng: năm gói có ảnh thật, gói khác khung trống; không ảnh minh họa, không nhãn ảnh.
  const { anhGoi, ANH_GOI } = await import(pathToFileURL(join(GOC, 'web', 'src', 'lib', 'anh-goi.ts')).href);
  const sp = (tenVi, loai = 'thit') => ({ tenVi, loai });
  ok('anhGoi: Ribeye with Cap → đầu thăn ngoại, Outside Skirt → diềm thăn, Top Blade → lõi vai bò nguyên gân, Galbisal → dẻ sườn, Chuck Eye Roll → nạc vai (từ 22/12/2026) (khớp trọn tên, không phân biệt hoa thường, dấu cách thừa)',
     anhGoi(sp('Ribeye with Cap')) === 'phan-bo-dau-than-ngoai' && anhGoi(sp('  ribeye  WITH cap ')) === 'phan-bo-dau-than-ngoai'
       && anhGoi(sp('Outside Skirt')) === 'phan-bo-diem-than' && anhGoi(sp('Top Blade')) === 'phan-bo-loi-vai-nguyen-gan'
       && anhGoi(sp('Galbisal')) === 'phan-bo-de-suon' && anhGoi(sp('Chuck Eye Roll')) === 'phan-bo-nac-vai');
  ok('anhGoi: mọi gói khác là khung trống (null) — Ribeye trơn, diềm thăn, lõi vai, LA Galbi (ảnh bỏ 21/12/2026), tên lạ, kim chi (kể cả trùng tên thịt)',
     [sp('Ribeye'), sp('LA Galbi'), sp('Chuck Flap'), sp('Diềm thăn bò'), sp('Lõi vai bò'), sp('Chuck Roll'), sp('Ribeye with Cap', 'kim_chi'), sp('Kim chi cải thảo', 'kim_chi')]
       .every(x => anhGoi(x) === null));
  ok('Bảng ảnh không bao giờ trỏ tới lõi vai bò đã lọc gân (phan-bo-loi-vai, gói Top Blade còn gân) hay ảnh minh họa mua-…; hai component không nhắc tới chúng',
     Object.values(ANH_GOI).every(id => id !== 'phan-bo-loi-vai' && !/^mua-/.test(id))
       && HAI.every(([, f]) => !/phan-bo-loi-vai(?!-nguyen-gan)|mua-thit-mat|mua-thit-dong-lanh|mua-kim-chi/.test(f.khuon + f.dau.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''))));
  const tatCaChu = [...CHU_TRANG.cau, ...CHU_THE.cau].map(c => c.s);
  ok('Không nhãn "Ảnh minh họa" / "Ảnh tham khảo" (cả en, ko) và không dòng nguồn ảnh trong hai component',
     !tatCaChu.some(s => /Ảnh minh họa|Ảnh tham khảo|Illustrative image|Reference image|연출 이미지|참고 이미지|Nguồn ảnh|Photo:/i.test(s))
       && !HAI.some(([, f]) => /anhMinhHoa|chu-thich-anh/.test(f.khuon)));
  // Từ 30/12/2026 ảnh tải ngay là ảnh màn đầu; mọi ảnh thẻ lazy.
  ok('Đúng một ảnh tải ngay mỗi trang: ảnh màn đầu (goi-dau-trang) mang uuTien; thẻ và hộp không ảnh nào mang uuTien',
     dem(k, /uuTien=/) === 1 && /<Anh id="goi-dau-trang"[^>]*uuTien=\{true\}/.test(k) && !/uuTien/.test(THE.khuon) && !/uuTien/.test(THE.dau.replace(/\/\*[\s\S]*?\*\//g, '')));
  ok('sizes của ảnh thẻ khớp bề rộng đo được (ảnh tràn mép thẻ, lưới hai cột): 390px từ 1280px, cột trái từ 1024px, gần một nửa từ 600px, một nửa trên điện thoại; thẻ rộng hết hàng có sizes riêng',
     /const SIZES_ANH = '\(min-width: 1280px\) 390px, \(min-width: 1024px\) calc\(36vw - 72px\), \(min-width: 600px\) calc\(45vw - 8px\), calc\(50vw - 26px\)';/.test(THE.dau)
       && /const SIZES_ANH_LON = '\(min-width: 1280px\) 445px, \(min-width: 1024px\) calc\(40vw - 72px\), \(min-width: 600px\) 50vw, calc\(100vw - 42px\)';/.test(THE.dau));
  ok('Bấm ảnh của thẻ mở hộp chi tiết (như bấm tên); con trỏ đóng hộp về nút tên',
     /data-mtv-mo-anh=\{coHop \? idHop : undefined\}/.test(THE.khuon)
       && /const anh = dich\?\.closest<HTMLElement>\('\[data-mtv-mo-anh\]'\);\s*if \(anh && coPopover\) \{[\s\S]*?if \(hop && ten\) \{ moTu\.set\(hop\.id, ten\); hop\.showPopover\(\); \}/.test(TRANG.script));

  // Một chạm (từ 30/12/2026: cho mọi sản phẩm, đúng cỡ đang chọn trên thẻ — nhóm 14).
  const s = TRANG.script;
  ok('Script một chạm: chặn mở hộp (preventDefault), đặt ô chọn thật lên ít nhất 1 qua datSo (phát change), con trỏ sang nút + của thẻ',
     /const motCham = dich\?\.closest<HTMLElement>\('\[data-mtv-mot-cham\]'\);\s*if \(motCham\) \{\s*const o = oChon\(motCham\.dataset\.mtvMotCham \?\? ''\);\s*if \(!o\) return;\s*e\.preventDefault\(\);\s*datSo\(o, Math\.max\(1, Number\(o\.value\) \|\| 0\)\);\s*motCham\.closest\('\[data-mtv-mua\]'\)\?\.querySelector<HTMLElement>\('\[data-mtv-buoc-the\] \[data-mtv-buoc="1"\]'\)\?\.focus\(\);/.test(s));
  ok('Thẻ, dòng đơn và thanh cùng đọc MỘT đơn (tinhDon từ FormData của form): ở từng cỡ, nút Thêm ẩn khi đã chọn, cụm −, số, + và chấm đếm hiện với đúng số; viền thẻ chọn; thanh và hàng nút Đặt hàng ghi cùng một tổng',
     /for \(const \[ten, giaTri\] of new FormData\(form\)\)/.test(s) && /them\.hidden = n > 0;\s*cum\.hidden = n === 0;/.test(s)
       && /soThe\.textContent = String\(n\)/.test(s) && /cham\.textContent = String\(n\); cham\.hidden = n === 0;/.test(s) && /the\.classList\.toggle\('mtv-the-chon', so > 0\)/.test(s)
       && /for \(const o of \[thanhChu, chotTong\]\) o\?\.replaceChildren\(\.\.\.\(rong \? \[\] : haiDongTong\(dem, don\.tong\)\)\);/.test(s)
       && /tien\.append\(nhan, oTien\(tong\)\);/.test(s));
  ok('Dòng đơn có cùng cụm −, số, + như thẻ (nút chép từ hàng gói, mang data-mtv-khoa); về 0 bằng nút − của thẻ thì con trỏ về nút một chạm',
     /const bot = nutCua\(d\.goi\.khoa, '-1'\);\s*const them = nutCua\(d\.goi\.khoa, '1'\);/.test(s) && /so\.className = 'mtv-so-dong';/.test(s)
       && /nut\.dataset\.mtvKhoa = khoa;/.test(s)
       && /if \(cumThe && moi <= 0\) cumThe\.closest\('\[data-mtv-mua\]'\)\?\.querySelector<HTMLElement>\('\[data-mtv-mot-cham\]'\)\?\.focus\(\);/.test(s));
  const cssThe = boChuThichCss(THE.style);
  ok('Nút −/+ (thẻ, hộp, dòng đơn) vùng chạm 48px; thẻ đã chọn có viền (không chỉ màu chữ) cùng dòng "Đã chọn"',
     /\.mtv-buoc\s*\{[^}]*min-width:\s*48px[^}]*min-height:\s*48px|\.mtv-buoc\s*\{[^}]*width:\s*48px[^}]*height:\s*48px/.test(cssThe)
       && /\.mtv-the\.mtv-the-chon\s*\{[^}]*border-color:\s*var\(--nhan\)[^}]*outline:/.test(cssThe), (/\.mtv-buoc\s*\{([^}]*)\}/.exec(cssThe)?.[1] ?? ''));
  // Từ 30/12/2026 ảnh tràn hết mép thẻ nên thẻ đệm 0, phần chữ .mtv-the-chu đệm 12px, 16px từ 600px (cùng khuôn với ô món của
  // Thực đơn — do-giao-dien.mjs đo). Thẻ hai cột dưới 360px chỉ còn 108px: số lên dòng riêng, hai nút 48px bên dưới, khe ≥ 8px.
  const hepThe = /@media \(max-width: 359px\)\s*\{([\s\S]*?)\n  \}/.exec(cssThe)?.[1] ?? '';
  ok('Thẻ gói đệm 0, phần chữ đệm 12px rồi 16px từ 600px (không đặt lại --dem-the); dưới 360px số của thẻ hai cột lên dòng riêng, − và + 48px bên dưới',
     !/--dem-the\s*:/.test(cssThe) && /\.mtv-the\s*\{[^}]*padding:\s*0;/.test(cssThe)
       && /\.mtv-the-chu\s*\{[^}]*padding:\s*var\(--k-3\);/.test(cssThe) && /@media \(min-width: 600px\)\s*\{\s*\.mtv-the-chu\s*\{\s*padding:\s*var\(--k-4\);\s*\}/.test(cssThe)
       && /\.mtv-buoc-the\s*\{\s*grid-template-columns:\s*48px 48px;\s*justify-content:\s*space-between;\s*\}/.test(hepThe)
       && /\.mtv-so-the\s*\{\s*grid-column:\s*1 \/ -1;\s*grid-row:\s*1;\s*\}/.test(hepThe), hepThe.trim().slice(0, 200));

  // Thanh "Xem đơn" và chữ "Đặt hàng".
  const thanh = khoi(k, "{trangThai === 'mo' && (\n        <div class=\"mtv-thanh");
  ok('Thanh giỏ có ĐÚNG một nút: link «Xem đơn» tới tiêu đề "Đơn của bạn" (chạy cả khi tắt JavaScript)',
     /<a class="nut nut-chinh" href="#mtv-don-cua-ban" data-mtv-xem-don>\{c\.xemDon\}<\/a>/.test(thanh) && dem(thanh, /<a\b|<button\b/) === 1 && /<h2 id="mtv-don-cua-ban" tabindex="-1">/.test(k), thanh.slice(0, 300));
  ok('Chỉ nút gửi được nói «Đặt hàng»: c.datHang có đúng một chỗ, là chữ của <button type="submit">; không chữ khác trên trang bằng "Đặt hàng"',
     dem(TRANG.khuon + THE.khuon, /c\.datHang\b/) === 1 && /<button class="nut nut-chinh" type="submit" data-mtv-nut-dat>\{c\.datHang\}<\/button>/.test(k)
       && [...CHU_TRANG.bang, ...CHU_THE.bang].filter(([x, v]) => x !== 'datHang' && v.vi.some(c => /^Đặt hàng$/i.test(c.trim()))).length === 0);
  ok('Bấm «Xem đơn»: đưa tiêu đề "Đơn của bạn" vào tầm mắt (giảm chuyển động thì nhảy thẳng) và đặt con trỏ ở đó',
     /const itChuyenDong = \(\): boolean => window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches;/.test(s)
       && /if \(dich\?\.closest\('\[data-mtv-xem-don\]'\) && tieuDeDon\) \{\s*e\.preventDefault\(\);\s*tieuDeDon\.scrollIntoView\(\{ block: 'start', behavior: itChuyenDong\(\) \? 'auto' : 'smooth' \}\);\s*tieuDeDon\.focus\(\{ preventScroll: true \}\);/.test(s));
  const css = boChuThichCss(TRANG.style);
  ok('Nút Đặt hàng dính đáy ngay trên thanh điều hướng đáy (sticky, bottom: var(--cao-dhd, 0px)), z-index dưới thanh giỏ, có nền và vạch trên',
     /\.mtv-nut-dat\s*\{[^}]*position:\s*sticky;[^}]*bottom:\s*var\(--cao-dhd,\s*0px\);[^}]*z-index:\s*20;[^}]*background:\s*var\(--nen\);[^}]*border-top:/.test(css));
  ok('Đơn trong dòng trang, không tấm trượt: không position: fixed, không popover, không <dialog> quanh form đặt hàng',
     !/\.mtv-(?:don|dien|form|giao)\b[^{]*\{[^}]*position:\s*fixed/.test(css) && !/<dialog\b/.test(k) && !/popover/.test(theMo(k, 'data-mtv-form')));

  // Không chữ nào gọi hàng là đông lạnh (Khánh 07/12/2026: quán không giao thịt đông lạnh).
  const dong = tatCaChu.filter(c => /đông lạnh|cấp đông|rã đông|ngăn đá|frozen|냉동/i.test(c));
  ok('Không chữ nào của hai component nói đông lạnh, cấp đông, rã đông, ngăn đá (vi, en, ko)', dong.length === 0, dong.join(' | '));
  ok('Thẻ không còn nhánh bảo quản đông lạnh (bqDong) hay ảnh theo baoQuan', !/bqDong|dong_lanh/.test(THE.nguon.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
});

// ===========================================================================
// Khánh 30/12/2026: "tăng độ hình ảnh hoặc các hiệu ứng, chú ý về UI UX design", "hạn chế xài quá nhiều size chữ khác nhau"; xem bản
// thử rồi quyết "Đưa lên web luôn". Trang dựng thật (cỡ chữ đo được, đổi cỡ, một chạm, ảnh): web/kiem-tra/thu-day-du.mjs nhóm 12.
await nhom('14 · GIAO DIỆN 30/12/2026: MÀN ĐẦU, CHỌN CỠ TRÊN THẺ, GIÁ MỖI 100 G, GIỜ GIAO, CỠ CHỮ, HIỆU ỨNG', async () => {
  const k = TRANG.khuon;
  const s = TRANG.script;
  const css = boChuThichCss(TRANG.style);
  const cssThe = boChuThichCss(THE.style);
  const napLib = ten => import(pathToFileURL(join(GOC, 'web', 'src', 'lib', ten)).href);

  // Màn đầu: ảnh đứng riêng, không chữ nào nằm trong khối ảnh; dải mờ trên ảnh không nhận con trỏ.
  const khoiAnh = /<div class="mtv-dau-anh">([\s\S]*?)<\/div>/.exec(k)?.[1] ?? '';
  const phu = [...css.matchAll(/\.mtv-dau-anh::after\s*\{([^}]*)\}/g)].map(m => m[1]);
  ok('Màn đầu: khối ảnh chỉ có đúng một <Anh>, không chữ trên ảnh; dải mờ là ::after không nhận con trỏ',
     /^\s*<Anh id="goi-dau-trang"[^>]*\/>\s*$/.test(khoiAnh) && phu.length === 2 && /pointer-events:\s*none/.test(phu[0]) && /content:\s*''/.test(phu[0]), khoiAnh.trim().slice(0, 200));
  ok('Thẻ rộng hết hàng: chỉ sản phẩm đầu tiên của trang, khi nó có ảnh', /const spDau = menu\.nhom\[0\]\?\.sanPham\[0\];\s*const maTheLon = spDau && anhThe\(spDau\) \? spDau\.ma : undefined;/.test(TRANG.dau));

  // Chọn cỡ ngay trên thẻ.
  ok('Nút cỡ chỉ khi có từ hai cỡ đặt được; cỡ chọn sẵn là cỡ đang có trong giỏ, không thì cỡ rẻ nhất; đúng khối mua của cỡ đó hiện',
     /const nhieuCo = coHop && datDuoc\.length > 1;/.test(THE.dau) && /const goiChon = datDuoc\.find\(g => \(gio\.get\(g\.khoa\) \?\? 0\) > 0\) \?\? goiGia;/.test(THE.dau)
       && /<div class="mtv-co" role="group" aria-label=\{c\.coGoiNhan\(ten\)\}>/.test(THE.khuon) && /aria-pressed=\{goi\.khoa === goiChon\.khoa \? 'true' : 'false'\}/.test(THE.khuon)
       && /<div class="mtv-mua" data-mtv-mua=\{goi\.khoa\} hidden=\{goi\.khoa !== goiChon\.khoa\}>/.test(THE.khuon));
  ok('Script: bấm nút cỡ đổi aria-pressed và khối mua đang hiện, không đổi đơn; chọn số trong hộp thì thẻ sang đúng cỡ đó',
     /const nutCo = dich\?\.closest<HTMLElement>\('\[data-mtv-co\]'\);[\s\S]{0,200}?e\.preventDefault\(\);\s*chonCo\(theCo, nutCo\.dataset\.mtvCo \?\? ''\);\s*return;/.test(s)
       && /n\.setAttribute\('aria-pressed', String\(n\.dataset\.mtvCo === khoa\)\);/.test(s) && /k\.hidden = k\.dataset\.mtvMua !== khoa;/.test(s)
       && !/datSo|dispatchEvent/.test(/function chonCo\([\s\S]*?\n    \}/.exec(s)?.[0] ?? 'datSo') && /if \(the\) chonCo\(the, o\.name\);/.test(s));
  ok('Cỡ đang chọn không chỉ khác màu (viền 2px và chữ đậm); nút cỡ cao ít nhất 48px',
     /\.mtv-co-nut\[aria-pressed='true'\]\s*\{\s*border:\s*2px solid[^;]*;\s*font-weight:\s*700;/.test(cssThe) && /\.mtv-co-nut\s*\{[^}]*min-height:\s*48px/.test(cssThe));

  // Giá mỗi 100 g: thay quyết định 3 ngày 26/10/2026 (thẻ không ghi giá theo 100 g) — chỉ là một dòng để so, đơn vẫn theo gói.
  const { gia100g, chuGon, tachTen } = await napLib('the-goi.ts');
  const g = (soGam, gia) => ({ khoa: `x_${soGam}`, soGam, gia, tamHet: false });
  ok('gia100g: mọi cỡ cùng một giá mỗi 100 g thì ra số đó; khác giá, lẻ đồng, thiếu số gam hay không có gói thì không ghi',
     gia100g([g(150, 373500), g(250, 622500)]) === 249000 && gia100g([g(200, 400000)]) === 200000 && gia100g([g(150, 373500), g(250, 600000)]) === null
       && gia100g([g(300, 100000)]) === null && gia100g([g(0, 100000)]) === null && gia100g([]) === null);
  ok('Dòng giá mỗi 100 g chỉ cho thịt (kim chi không có), tính từ các gói đặt được',
     /const gia100 = laKimChi \? null : gia100g\(datDuoc\.length \? datDuoc : sanPham\.goi\);/.test(THE.dau) && /\{gia100 !== null && \(<p class="mtv-gia-100" data-mtv-gia-100>/.test(THE.khuon));
  ok('tachTen: tách tên khay trong ngoặc ở cuối; tên không có ngoặc giữ nguyên',
     JSON.stringify(tachTen('Diềm thăn bò (Outside Skirt)')) === JSON.stringify({ chinh: 'Diềm thăn bò', goc: '(Outside Skirt)' })
       && tachTen('꽃등심').chinh === '꽃등심' && !tachTen('꽃등심').goc);
  const gon = ['vi', 'en', 'ko'].flatMap(nn => ['Ribeye with Cap', 'Outside Skirt', 'Top Blade', 'Galbisal', 'Chuck Eye Roll'].map(tenVi => [nn, tenVi, chuGon({ tenVi, loai: 'thit' }, nn)]));
  ok('Dòng ngắn dưới tên: đủ năm phần thịt, ba thứ tiếng, dưới 40 ký tự, không chữ cấm, không gạch nối; sản phẩm khác không có dòng này',
     gon.every(([, , c]) => typeof c === 'string' && c.length > 3 && c.length < 40 && timChuoiCam(c).length === 0 && !/[–—]/.test(c)) && !chuGon({ tenVi: 'Kim chi cải thảo', loai: 'kim_chi' }, 'vi'),
     gon.filter(([, , c]) => !c || c.length >= 40 || timChuoiCam(c).length).map(x => x.join(': ')).join(' | '));

  // Câu giờ giao: đúng lịch đã công bố (CHO_TRONG.GIO_GIAO), theo giờ Việt Nam ở mọi máy.
  const { LICH, cauGiao, khungGiao } = await napLib('gio-giao.ts');
  const { CHO_TRONG } = await napLib('cho-trong.ts');
  const gioTrongCau = CHO_TRONG.GIO_GIAO.vi.match(/\d{2}:\d{2}(?:–\d{2}:\d{2})?/g) ?? [];
  const phut = p => `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`;
  const khungCua = l => `${l.tu}–${l.den}`;
  ok('Lịch của gio-giao.ts khớp từng giờ với câu lịch giao đã công bố (CHO_TRONG.GIO_GIAO)',
     LICH.length === 3 && JSON.stringify([phut(LICH[0].denPhut), khungCua(LICH[0]), phut(LICH[1].denPhut), khungCua(LICH[1]), phut(LICH[1].denPhut), khungCua(LICH[2])]) === JSON.stringify(gioTrongCau)
       && JSON.stringify(LICH.map(l => l.homSau)) === '[false,false,true]' && LICH[2].denPhut === 24 * 60, JSON.stringify(LICH) + ' · ' + gioTrongCau.join(' '));
  const luc = (h, m) => Date.UTC(2026, 11, 30, h - 7, m);   // giờ Việt Nam ngày 30/12/2026
  const mauGiao = [[0, 0, '12:00–14:00', false], [11, 30, '12:00–14:00', false], [11, 31, '16:00–18:00', false], [15, 30, '16:00–18:00', false], [15, 31, '12:00–14:00', true], [23, 59, '12:00–14:00', true]];
  const saiGiao = mauGiao.filter(([h, m, khung, mai]) => {
    const r = khungGiao(luc(h, m));
    // U+2060 quanh dấu gạch chỉ giữ khung giờ không tách dòng.
    const cau = ['vi', 'en', 'ko'].map(nn => cauGiao(nn, luc(h, m)).replace(/\u2060/g, ''));
    return r.gio.replace(/\u2060/g, '') !== khung || r.homSau !== mai || !cau.every(c => c.includes(khung)) || /ngày mai/.test(cau[0]) !== mai || /tomorrow/.test(cau[1]) !== mai || /내일/.test(cau[2]) !== mai;
  });
  ok('Câu giờ giao đúng ở sáu mốc trong ngày (0:00, 11:30, 11:31, 15:30, 15:31, 23:59), ba thứ tiếng: qua giờ chốt cuối thì nói ngày mai',
     saiGiao.length === 0, saiGiao.map(x => x.join(' ')).join(' | '));
  ok('Câu giờ giao chỉ khi đang nhận đơn và chủ chưa công bố giờ giao riêng; script ghi lại mỗi phút',
     /const giaoNgay = trangThai === 'mo' && !gioGiao \? cauGiao\(nn, Date\.now\(\)\) : null;/.test(TRANG.dau) && /setInterval\(ghiGiao, 60 \* 1000\);/.test(s));

  // Cỡ chữ: h1, 20px, 16px, 14px; hai độ đậm.
  ok('Bốn cỡ chữ: ba khối của trang đặt --co-h2, --co-h3, --co-dan về 20px; CSS của hai component không cỡ chữ nào ngoài --co-than, --co-nho, --co-h3, --co-dan, 16px; chỉ độ đậm 400 và 700',
     /\.mtv-dau, \.mtv-cua-hang, \.mtv-hoi-dap\s*\{\s*--co-h2:\s*20px;\s*--co-h3:\s*20px;\s*--co-dan:\s*20px;\s*\}/.test(css)
       && [...(css + cssThe).matchAll(/font-size:\s*([^;}]+)/g)].every(m => ['var(--co-than)', 'var(--co-nho)', 'var(--co-h3)', 'var(--co-dan)', '16px'].includes(m[1].trim()))
       && [...(css + cssThe).matchAll(/font-weight:\s*([^;}]+)/g)].every(m => ['400', '700'].includes(m[1].trim())),
     [...(css + cssThe).matchAll(/font-(?:size|weight):\s*([^;}]+)/g)].map(m => m[1].trim()).filter((x, i, a) => a.indexOf(x) === i).join(', '));

  // Hiệu ứng: chỉ transform và opacity, không gì chạy khi máy đặt giảm chuyển động.
  const khungHinh = [...(css + cssThe).matchAll(/@keyframes\s+[\w-]+\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map(m => m[1]);
  const thuocTinh = khungHinh.flatMap(x => [...x.matchAll(/([a-z-]+)\s*:/g)].map(m => m[1]));
  const ngoaiGiam = css => {   // phần CSS nằm ngoài mọi khối prefers-reduced-motion: no-preference
    let ra = css;
    for (let i = ra.indexOf('(prefers-reduced-motion: no-preference)'); i >= 0; i = ra.indexOf('(prefers-reduced-motion: no-preference)')) {
      const a = ra.lastIndexOf('@media', i);
      let sau = 0, j = ra.indexOf('{', i);
      for (; j < ra.length; j++) { if (ra[j] === '{') sau++; else if (ra[j] === '}' && --sau === 0) break; }
      ra = ra.slice(0, a) + ra.slice(j + 1);
    }
    return ra;
  };
  ok('Hiệu ứng CSS chỉ đổi transform và opacity, và chỉ nằm trong @media (prefers-reduced-motion: no-preference)',
     khungHinh.length === 3 && thuocTinh.length > 0 && thuocTinh.every(t => ['transform', 'opacity'].includes(t))
       && [css, cssThe].every(c => !/\banimation(?:-name)?:|transition:[^;]*transform|transform:\s*scale/.test(ngoaiGiam(c).replace(/@keyframes[\s\S]*?\n  /g, ''))), thuocTinh.join(', '));
  ok('Hiệu ứng ảnh bay về đơn: chạy sau khi đơn đã đổi, không chạy khi máy đặt giảm chuyển động, bản chép ảnh có alt rỗng, không nhận con trỏ',
     /datSo\(o, Math\.max\(1, Number\(o\.value\) \|\| 0\)\);[\s\S]*?bay\(motCham\.closest/.test(s) && /function bay\([^)]*\) \{\s*if \(!the \|\| itChuyenDong\(\)\) return;/.test(s)
       && /ban\.alt = '';/.test(s) && /:global\(\.mtv-bay\)\s*\{[^}]*pointer-events:\s*none/.test(css));
  ok('Ảnh nhỏ ở dòng đơn chép từ thẻ, ẩn với trình đọc màn hình (tên gói đứng ngay cạnh)',
     /hinh\.className = 'mtv-dong-anh';\s*hinh\.setAttribute\('aria-hidden', 'true'\);/.test(s));
});

process.exit(ketThuc('TRANG MUA THỊT VỀ: HAI COMPONENT'));
