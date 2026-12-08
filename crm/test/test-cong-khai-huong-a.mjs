/**
 * BEEFTOWN — TRANG CHỦ HƯỚNG A, PHẦN 1 VÀ 2 (Khánh chọn ngày 07/12/2026)
 * ========================================================================
 *
 *     node test/test-cong-khai-huong-a.mjs
 *
 * Trang chủ dựng lại theo hướng A: màn đầu đủ đường tới ba việc khách hay làm (xem món, mua thịt về, đặt bàn),
 * phần còn lại ngắn hơn. Bất biến:
 *
 *   1. Ô «Mua thịt về» của màn đầu (lib/trang-chu.ts → oMuaThitManDau): chỉ khi trang Mua thịt về đang nhận đơn
 *      (muaThitVeMo → trangThaiMuaThit = 'mo'). Dòng phụ «5 gói bò, mỗi gói 150 g» chỉ khi dữ liệu có đúng năm gói
 *      bò, gói nào cũng 150 g (kim chi không tính); mọi trường hợp khác dòng phụ chung — không in số dữ liệu không cho.
 *   2. Chữ mới tiếng Việt đúng nguyên văn lời văn đã duyệt (dòng dẫn, ba dòng phụ và bản B, alt ảnh đầu trang, câu
 *      trả lời g05, g06, g07); bản en, ko không dấu gạch ngang.
 *   3. Màn đầu: một ảnh thật duy nhất tải ngay (uuTien); hai ô lối tắt là link cả ô; dải đặt bàn nhanh mở bằng
 *      «Gửi ngày, giờ, số người», GET y như trước (action, tên ô), đúng một nút gửi, không nút viền.
 *   4. Thứ tự trang, khối gấp đóng sẵn (Cách đọc nhãn khay, câu hỏi), khối Quầy chọn bò và Đi cùng nhóm đã bỏ, link
 *      «Xem các phần thịt bò» ở cuối khối ba bước, mục #tang-3.
 *   5. Ba trang chủ (vi, en, ko) đọc nội dung, menu Mua thịt về và thực đơn song song, cùng một công thức cho ô Mua thịt
 *      về, cùng thực đơn cho các ô món.
 *   6. Khối «Cả bữa, cho cả bàn» (PHẦN 2, 08/12/2026): các ô món theo MỘT danh sách ứng viên (lib/mon-trang-chu.ts) —
 *      tên, giá đúng thực đơn đã công bố; sáu, bốn hoặc không ô; không món sống, không đồ uống có cồn, không bốn ảnh
 *      không khớp món, không quá hai món một nhóm; dòng «Ảnh món là ảnh minh họa.» theo hàm thuần, cùng hằng với trang
 *      Thực đơn; mỗi ô một link tới nhóm của món; câu dẫn g03; ba danh sách nhóm món và câu luật rượu bia rời trang chủ.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web');
const SRC = join(GOC, 'src');
const nap = (...p) => import(pathToFileURL(join(SRC, ...p)).href);
const doc = (...p) => readFileSync(join(SRC, ...p), 'utf8');
const co = (...p) => existsSync(join(SRC, ...p));
/** Phần template của một file .astro (sau dấu --- thứ hai): khai báo trong frontmatter không tính là "in ra". */
const template = s => s.slice(s.indexOf('---', 3) + 3);

const { oMuaThitManDau, SO_GOI_DONG_PHU, SO_GAM_DONG_PHU } = await nap('lib', 'trang-chu.ts');
const { trangThaiMuaThit, nhomMuaThitVe, chiaNhom } = await nap('lib', 'mua-thit-ve.ts');
const { muaThitVeMo } = await nap('lib', 'dich-dat-hang.ts');
const { chu, NGON_NGU } = await nap('lib', 'chu.ts');
const { DANH_MUC_ANH, ANH_CUA_MON, GHI_ANH_MON_MINH_HOA, coAnh } = await nap('lib', 'anh.ts');
const { nhomThucDon, idNhomThucDon, THUC_DON_RONG } = await nap('lib', 'thuc-don.ts');
const { MON_UNG_VIEN_TRANG_CHU, ANH_KHONG_KHOP_MON, chonMonTrangChu, coGhiAnhMinhHoaTrangChu } = await nap('lib', 'mon-trang-chu.ts');
const { menuMuaThitVe, thucDon: thucDonGia } = await import(pathToFileURL(join(GOC, 'kiem-tra', 'gia-supabase.mjs')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRANG CHỦ HƯỚNG A, PHẦN 1 VÀ 2');
const DAU_GACH = /[-–—]/;

// ---------------------------------------------------------------------------
// Menu dựng tay: mỗi sản phẩm một hay nhiều gói. tamHet = gói tạm hết ở quầy.
let soMa = 0;
const sp = (loai, goi) => {
  const ma = `sp-${++soMa}`;
  return {
    ma, loai, donVi: 'goi', baoQuan: 'mat', ten: ma, tenVi: ma, moTa: null, cachDung: null,
    goi: goi.map(([soGam, tamHet = false]) => ({ khoa: `${ma}:${soGam}`, soGam, gia: 200000, tamHet })),
  };
};
const menu = (sanPham, tinhTrang = 'co') => ({ tinhTrang, sanPham, nhom: chiaNhom(sanPham) });
const MO = { hien_mua_thit_ve: true };
const DONG = { hien_mua_thit_ve: false };
const o = (nd, m) => oMuaThitManDau(trangThaiMuaThit(muaThitVeMo(nd), m), m);
const namGoiBo = (them = []) => [...[1, 2, 3, 4, 5].map(() => sp('thit', [[150]])), ...them];

// ===========================================================================
await nhom('1 · Ô MUA THỊT VỀ CỦA MÀN ĐẦU: KHI NÀO HIỆN, DÒNG PHỤ NÀO (lib/trang-chu.ts)', async () => {
  ok(`Hằng của dòng phụ bản A: ${SO_GOI_DONG_PHU} gói, ${SO_GAM_DONG_PHU} g`, SO_GOI_DONG_PHU === 5 && SO_GAM_DONG_PHU === 150);
  ok('Trang Mua thịt về đóng (hien_mua_thit_ve khác true) → không ô, dù menu có đủ năm gói 150 g',
     o(DONG, menu(namGoiBo())) === null && o({}, menu(namGoiBo())) === null);
  ok('Đọc menu lỗi → không ô', o(MO, menu([], 'loi')) === null && o(MO, menu(namGoiBo(), 'loi')) === null);
  ok('Menu rỗng (database trả lời, không sản phẩm) hay chưa nối database → không ô',
     o(MO, menu([])) === null && o(MO, menu([], 'chua_noi')) === null);
  ok('Mọi gói tạm hết ở quầy (trang ở trạng thái het_quay) → không ô',
     o(MO, menu([1, 2, 3, 4, 5].map(() => sp('thit', [[150, true]])))) === null);
  ok('Đúng năm gói bò, gói nào cũng 150 g → dòng phụ «5 gói bò, mỗi gói 150 g» (nam_goi_150)', o(MO, menu(namGoiBo())) === 'nam_goi_150');
  ok('Năm gói 150 g, một gói tạm hết → vẫn nam_goi_150 (đếm gói trang liệt kê, không chỉ gói còn hàng)',
     o(MO, menu([...[1, 2, 3, 4].map(() => sp('thit', [[150]])), sp('thit', [[150, true]])])) === 'nam_goi_150');
  ok('Bốn gói 150 g → dòng phụ chung', o(MO, menu([1, 2, 3, 4].map(() => sp('thit', [[150]])))) === 'chung');
  ok('Sáu gói 150 g → dòng phụ chung', o(MO, menu([1, 2, 3, 4, 5, 6].map(() => sp('thit', [[150]])))) === 'chung');
  ok('Năm gói, một gói 200 g → dòng phụ chung',
     o(MO, menu([...[1, 2, 3, 4].map(() => sp('thit', [[150]])), sp('thit', [[200]])])) === 'chung');
  ok('Năm gói 150 g cộng một cỡ 300 g của cùng sản phẩm (sáu gói bò) → chung: đếm mọi gói bò, không chỉ gói 150 g',
     o(MO, menu([sp('thit', [[150], [300]]), ...[1, 2, 3, 4].map(() => sp('thit', [[150]]))])) === 'chung');
  ok('Năm gói bò 150 g + kim chi 500 g → vẫn nam_goi_150 (kim chi không phải bò)',
     o(MO, menu(namGoiBo([sp('kim_chi', [[500]])]))) === 'nam_goi_150');
  ok('Bốn gói bò 150 g + một gói kim chi 150 g → chung (kim chi không bù vào năm gói bò)',
     o(MO, menu([...[1, 2, 3, 4].map(() => sp('thit', [[150]])), sp('kim_chi', [[150]])])) === 'chung');
  const tuDong = rows => { const s = nhomMuaThitVe(rows); return menu(s); };
  ok('Kịch bản giả mua-thit-nam-goi của gia-supabase.mjs, qua đúng bộ đọc của trang (nhomMuaThitVe) → nam_goi_150',
     o(MO, tuDong(menuMuaThitVe('mua-thit-nam-goi'))) === 'nam_goi_150');
  ok('Kịch bản giả mua-thit-mo (nhiều cỡ gói) → dòng phụ chung', o(MO, tuDong(menuMuaThitVe('mua-thit-mo'))) === 'chung');
});

// ===========================================================================
await nhom('2 · CHỮ MỚI ĐÚNG NGUYÊN VĂN LỜI VĂN ĐÃ DUYỆT; BẢN EN, KO KHÔNG DẤU GẠCH', async () => {
  const vi = chu('vi');
  const DUYET = {
    gioiThieu: 'Chọn khay bò cắt sẵn ở quầy, xem giá trên nhãn, nhờ nhân viên gợi ý rồi cả bàn cùng nướng tại bàn.',
    phuThucDon: 'Bò, món ăn và đồ uống',
    phuMuaThitNamGoi: '5 gói bò, mỗi gói 150 g',
    phuMuaThitChung: 'Gói bò cho bữa ăn ở nhà',
    phuDatBan: 'Gửi ngày, giờ, số người',
  };
  for (const [k, cau] of Object.entries(DUYET)) ok(`chu.ts [vi] ${k}: «${cau}»`, vi[k] === cau, vi[k]);
  for (const nn of NGON_NGU.filter(n => n !== 'vi')) {
    const t = chu(nn);
    const sai = Object.keys(DUYET).filter(k => typeof t[k] !== 'string' || !t[k].trim() || DAU_GACH.test(t[k]) || t[k] === vi[k]);
    ok(`chu.ts [${nn}]: ${Object.keys(DUYET).length} chuỗi mới có bản ${nn} riêng, không dấu gạch`, sai.length === 0, sai.join(', '));
  }
  // Rà soát 08/12/2026: bản en cũ "freshly cut beef" là lời khẳng định độ tươi chưa ai xác nhận; bản vi chỉ nói «cắt sẵn».
  ok('chu.ts [en] gioiThieu: «cắt sẵn» là "precut", không nói "fresh" (chưa xác nhận)',
     chu('en').gioiThieu.includes('precut beef') && !/fresh/i.test(chu('en').gioiThieu), chu('en').gioiThieu);
  ok('chu.ts: chú thích hai ảnh của màn đầu cũ (anhQuay, anhNuong) đã bỏ ở cả ba thứ tiếng',
     NGON_NGU.every(nn => !('anhQuay' in chu(nn)) && !('anhNuong' in chu(nn))));

  const anh = DANH_MUC_ANH['dau-trang-cat-bo'];
  ok('Ảnh đầu trang (dau-trang-cat-bo): alt tiếng Việt nguyên văn «Cận cảnh dao cắt lát khối thịt bò tươi có vân mỡ trên thớt đỏ.», ảnh thật (không minh họa)',
     anh?.alt?.vi === 'Cận cảnh dao cắt lát khối thịt bò tươi có vân mỡ trên thớt đỏ.' && anh?.minhHoa === false, JSON.stringify(anh?.alt));
  ok('Ảnh đầu trang: alt en, ko có, không dấu gạch', ['en', 'ko'].every(nn => anh?.alt?.[nn]?.trim() && !DAU_GACH.test(anh.alt[nn])));

  const ch = doc('components', 'CauHoi.astro');
  const cauVi = k => new RegExp(`\\n  ${k}: \\{\\n    vi: '([^']*)'`).exec(ch)?.[1];
  const G = {
    d1: ['g05 (Ăn ở Beeftown thế nào?)', 'Bạn chọn phần bò tại quầy. Bò đã cắt và đóng khay sẵn, nhãn ghi rõ từng khay; cần thì nhân viên quầy tư vấn. Sau đó cả bàn cùng nướng trên vỉ gas đặt tại bàn, và gọi thêm món ăn, đồ uống từ thực đơn.'],
    d3: ['g06 (Nướng bằng gì?)', 'Mỗi bàn nướng có vỉ gas đặt ngay tại bàn, cả bàn cùng nướng theo ý mình.'],
    d5: ['g07 (Đặt bàn thế nào? form mở, có kênh nhắn)', 'Bạn gửi yêu cầu ở trang Đặt bàn hoặc nhắn cho Beeftown. Nhà hàng kiểm tra tình trạng bàn rồi liên hệ để xác nhận. Yêu cầu chỉ có hiệu lực sau cuộc gọi xác nhận đó.'],
  };
  for (const [k, [ten, cau]] of Object.entries(G)) ok(`CauHoi.astro ${k} = ${ten}, nguyên văn`, cauVi(k) === cau, cauVi(k));
  ok('CauHoi.astro: ba câu trả lời mới không dấu gạch ngang ở bản tiếng Việt', Object.keys(G).every(k => !DAU_GACH.test(cauVi(k) ?? '-')));
});

// ===========================================================================
await nhom('3 · MÀN ĐẦU: MỘT ẢNH TẢI NGAY, HAI Ô LỐI TẮT, DẢI ĐẶT BÀN NHANH (KhoiMoDau.astro)', async () => {
  const kmd = doc('components', 'KhoiMoDau.astro');
  const tp = template(kmd);
  const anh = [...tp.matchAll(/<Anh\s[^>]*>/g)].map(m => m[0]);   // \s: không bắt chữ "<Anh>" trong chú thích CSS
  ok('Màn đầu có đúng một ảnh: dau-trang-cat-bo, khung 4:5 từ 900px, dải 5:2 dưới 900px (mocNho={900}), uuTien, không chữ trên ảnh',
     anh.length === 1 && /id="dau-trang-cat-bo"/.test(anh[0]) && /khung="4x5"/.test(anh[0]) && /khungNho="5x2"/.test(anh[0]) && /mocNho=\{900\}/.test(anh[0]) && /\buuTien\b/.test(anh[0])
       && !/chuThich|nhan=/.test(anh[0]), anh.join(' | '));
  const HOME = ['KhoiMoDau', 'BuaAnCungNhau', 'BaBuoc', 'LenTang3', 'NhanKhay', 'CauHoi', 'TrangRaMat'];
  const uu = HOME.flatMap(f => [...template(doc('components', `${f}.astro`)).matchAll(/\buuTien\b/g)].map(() => f));
  ok('Cả trang chủ đúng MỘT chỗ uuTien (ảnh tải ngay duy nhất), ở màn đầu', uu.length === 1 && uu[0] === 'KhoiMoDau', uu.join(', '));

  ok('Thứ tự màn đầu: địa chỉ + câu chỉ đường → h1 → dòng dẫn (t.gioiThieu) → hai ô lối tắt → dải đặt bàn nhanh / hai nút → dòng dữ liệu',
     (() => {
       const vt = ['class="kmd-dia-chi"', '<p class="kmd-loi-len">', '<h1 id="kmd-tieu-de">', '<p class="dan kmd-dan">{t.gioiThieu}</p>',
         '<ul class="kmd-loi-tat"', '{hoiNhanh ? (', '<ul class="kmd-thong-tin">'].map(x => tp.indexOf(x));
       return vt.every((v, i) => v > -1 && (i === 0 || v > vt[i - 1]));
     })());
  ok('H1 giữ nguyên: dòng hiệu + dấu chấm ẩn + hai câu chính',
     tp.includes(`<h1 id="kmd-tieu-de"><span class="hieu">{t.dongHieu}</span><span class="an-chu">.</span>{' '}{cauChinh.map((cau, i) => <>{i > 0 && ' '}<span class:list={['kmd-cau', { 'kmd-cau-nhan': i > 0 }]}>{cau}</span></>)}</h1>`));

  ok('Ô Thực đơn luôn có: link /thuc-don đúng thứ tiếng, tên t.xemMenu, dòng phụ t.phuThucDon',
     kmd.includes("{ url: duongDanTuongUng('/thuc-don', ngonNgu), ten: t.xemMenu, phu: t.phuThucDon },"));
  ok('Ô Mua thịt về chỉ khi oMuaThit khác null; dòng phụ theo nam_goi_150 / chung',
     /\.\.\.\(oMuaThit \? \[\{\s*url: duongDanTuongUng\('\/mua-thit-ve', ngonNgu\), ten: t\.muaThitVe,\s*phu: oMuaThit === 'nam_goi_150' \? t\.phuMuaThitNamGoi : t\.phuMuaThitChung,\s*\}\] : \[\]\),/.test(kmd));
  ok('Mỗi ô là MỘT link bao cả ô (tên + dòng phụ bên trong thẻ a)',
     tp.includes('<li><a class="kmd-o" href={o.url}><span class="kmd-o-ten">{o.ten}</span><span class="kmd-o-phu">{giuSoDonVi(o.phu).map((m, i) => i % 2 ? <span class="kmd-lien">{m}</span> : m)}</span></a></li>'));
  // Ảnh chụp 390px ngày 08/12/2026: «mỗi gói 150 / g» gãy giữa số và đơn vị. Chạy đúng biểu thức của component trên ba bản.
  const reSo = kmd.match(/const giuSoDonVi = \(s: string\) => s\.split\((\/.+\/u)\);/);
  const tach = reSo ? s => s.split(new Function(`return ${reSo[1]}`)()) : () => [];
  ok('Dòng phụ ô Mua thịt về: «150 g» bọc chung một span không ngắt dòng (.kmd-lien), «5 gói» không bị bắt nhầm, chữ giữ nguyên',
     !!reSo && /\.kmd-lien \{ white-space: nowrap; \}/.test(kmd)
       && JSON.stringify(tach(chu('vi').phuMuaThitNamGoi)) === JSON.stringify(['5 gói bò, mỗi gói ', '150 g', ''])
       && JSON.stringify(tach(chu('en').phuMuaThitNamGoi)) === JSON.stringify(['5 beef packs, ', '150 g', ' each'])
       && JSON.stringify(tach(chu('ko').phuMuaThitNamGoi)) === JSON.stringify([chu('ko').phuMuaThitNamGoi])
       && JSON.stringify(tach(chu('vi').phuThucDon)) === JSON.stringify([chu('vi').phuThucDon]),
     reSo ? JSON.stringify(['vi', 'en', 'ko'].map(n => tach(chu(n).phuMuaThitNamGoi))) : 'không thấy giuSoDonVi');
  // Ảnh chụp 844 × 390 ngày 08/12/2026: dải 5:2 rộng hết màn cao ~320px, che cả màn đầu của điện thoại xoay ngang.
  ok('Màn thấp dưới 900px (cao ≤ 500px): dải ảnh hẹp lại tối đa 350px (cao ~140px như điện thoại dọc), không đổi tỷ lệ',
     /@media \(max-width: 899\.98px\) and \(max-height: 500px\) \{\s*\.kmd-hinh \{ max-width: 350px; \}\s*\}/.test(kmd));
  ok('Ô lối tắt cao ít nhất 56px (vùng chạm)', /\.kmd-o \{[^}]*min-height: 56px;/.test(kmd));

  const form = /<form class="kmd-nut kmd-hoi"[\s\S]*?<\/form>/.exec(tp)?.[0] ?? '';
  ok('Dải đặt bàn nhanh: GET y như trước — action {nut[0].url}#hb-gio, ô ngay và so_khach', form.includes('method="get" action={`${nut[0].url}#hb-gio`}')
     && form.includes('<select id="kmd-ngay" name="ngay">') && form.includes('<select id="kmd-so-khach" name="so_khach">')
     && (form.match(/\bname="/g) ?? []).length === 2);
  ok('Dải đặt bàn nhanh: ô ẩn nguồn khách (PR #247) rồi dòng t.phuDatBan («Gửi ngày, giờ, số người») — không chữ nào khác trước', /<form [^>]*>\s*\{Object\.entries\(nguonTuDiaChi\(Astro\.url\)\)\.map\(\(\[k, v\]\) => v && <input type="hidden" name=\{k\} value=\{v\} \/>\)\}\s*<p class="kmd-hoi-dau">\{t\.phuDatBan\}<\/p>/.test(form));
  ok('Dải đặt bàn nhanh: đúng một nút (nút gửi chính), không nút thứ hai, không nút viền',
     (form.match(/<button\b/g) ?? []).length === 1 && !/nut-vien|<a\b/.test(form));
  ok('Hai ô chọn giữ nhãn thật (label for) — chỉ ẩn bằng mắt trên điện thoại',
     form.includes('<label for="kmd-ngay">{t.ngayDen}</label>') && form.includes('<label for="kmd-so-khach">{t.soNguoi}</label>'));
  ok('Form đóng: vẫn hai nút của nutMoDau như trước', tp.includes("<a class:list={['nut', n.kieu === 'chinh' ? 'nut-chinh' : 'nut-vien']} href={n.url}>{n.chu}</a>"));
  ok('Màn đầu cũ đã bỏ: không chú thích ảnh có số, không dải tagline, không ảnh quay-chon-bo / hero-vi-gas',
     !/anhQuay|anhNuong|khauHieu|quay-chon-bo|hero-vi-gas/.test(tp));
});

// ===========================================================================
await nhom('4 · CẢ TRANG: THỨ TỰ, KHỐI GẤP, KHỐI ĐÃ BỎ, LINK CÁC PHẦN THỊT BÒ', async () => {
  const trm = doc('components', 'TrangRaMat.astro');
  const tp = template(trm);
  const thuTu = [...tp.matchAll(/<(KhoiMoDau|BuaAnCungNhau|BaBuoc|LenTang3|NhanKhay|CauHoi|QuayChonBo|DiCungNhom)\b/g)].map(m => m[1]);
  ok('TrangRaMat.astro: KhoiMoDau → BuaAnCungNhau → BaBuoc → LenTang3 → NhanKhay → CauHoi',
     thuTu.join(' ') === 'KhoiMoDau BuaAnCungNhau BaBuoc LenTang3 NhanKhay CauHoi', thuTu.join(' '));
  ok('Màn đầu nhận oMuaThit từ trang', tp.includes('<KhoiMoDau ngonNgu={ngonNgu} noiDung={noiDung} oMuaThit={oMuaThit} />'));
  ok('Mục #tang-3 bọc LenTang3', /<section class="muc be-kem" id="tang-3"[^>]*>[\s\S]*?<LenTang3 [\s\S]*?<\/section>/.test(tp));
  ok('Khối Quầy chọn bò và Đi cùng nhóm đã xóa (không file, không import)',
     !co('components', 'QuayChonBo.astro') && !co('components', 'DiCungNhom.astro') && !/QuayChonBo|DiCungNhom/.test(trm));

  ok('Cách đọc nhãn khay trên trang chủ là thẻ gấp (NhanKhay gap)', tp.includes('<NhanKhay ngonNgu={ngonNgu} gap />'));
  const nk = doc('components', 'NhanKhay.astro');
  const gap = /\{gap \? \([\s\S]*?\) : \(/.exec(nk)?.[0] ?? '';
  ok('NhanKhay gap: <details> đóng sẵn (không open), tiêu đề h2 trong <summary>',
     /<details>\s*<summary><h2 class="nk-tieu-de">\{giai\.tieuDe\}<\/h2>/.test(gap) && !/<details[^>]*\bopen\b/.test(gap), gap ? '' : 'không thấy nhánh gap');
  const ch = template(doc('components', 'CauHoi.astro'));
  const details = ch.match(/<details[^>]*>/g) ?? [];
  ok(`CauHoi: ${details.length} câu hỏi đều là <details> đóng sẵn`, details.length >= 7 && details.every(d => d === '<details>'), details.join(' '));

  const bb = doc('components', 'BaBuoc.astro');
  ok('Khối ba bước kết thúc bằng link «Xem các phần thịt bò» tới /phan-thit-bo đúng thứ tiếng',
     /<\/ol>\s*<p class="bb-phan-bo"><a class="lien-ket" href=\{duongDanTuongUng\('\/phan-thit-bo', ngonNgu\)\}>\{t\.xemPhanBo\}/.test(bb)
       && bb.includes("xemPhanBo: { vi: 'Xem các phần thịt bò', en: 'See the beef cuts', ko: '소고기 부위 보기' }"));
});

// ===========================================================================
await nhom('5 · BA TRANG CHỦ (vi, en, ko): ĐỌC SONG SONG, CÙNG CÔNG THỨC Ô MUA THỊT VỀ, CÙNG THỰC ĐƠN', async () => {
  // PHẦN 2 (08/12/2026): thực đơn đọc cùng lượt Promise.all (docThucDon không ném: lỗi → thực đơn rỗng, không ô món).
  for (const [nn, f] of [['vi', ['pages', 'index.astro']], ['en', ['pages', 'en', 'index.astro']], ['ko', ['pages', 'ko', 'index.astro']]]) {
    const s = doc(...f);
    ok(`${f.join('/')}: nội dung, menu Mua thịt về và thực đơn đọc bằng MỘT Promise.all; ô Mua thịt về theo oMuaThitManDau; cả hai truyền vào TrangRaMat`,
       s.includes(`const [noiDung, menuMuaThit, thucDon] = await Promise.all([docNoiDung('${nn}'), docMuaThitVe('${nn}'), docThucDon('${nn}')]);`)
         && (s.match(/await /g) ?? []).length === 1
         && s.includes('const oMuaThit = oMuaThitManDau(trangThaiMuaThit(muaThitVeMo(noiDung), menuMuaThit), menuMuaThit);')
         && /<TrangRaMat [^>]*oMuaThit=\{oMuaThit\} thucDon=\{thucDon\} \/>/.test(s));
  }
  ok('TrangRaMat.astro: nhận thucDon, đưa cho BuaAnCungNhau (khối không còn đọc noiDung)',
     /thucDon: ThucDon;/.test(doc('components', 'TrangRaMat.astro'))
       && template(doc('components', 'TrangRaMat.astro')).includes('<BuaAnCungNhau ngonNgu={ngonNgu} thucDon={thucDon} />'));
});

// ===========================================================================
// Thực đơn thử: ĐÚNG các dòng thuc_don_cong_khai() trả (gia-supabase.mjs, thucDon — crm/test/test-cong-khai-thuc-don.mjs
// so từng dòng với database thật), gom bằng chính nhomThucDon của trang.
const tdThu = (nn = 'vi', kichBan = 'day-du') => nhomThucDon(thucDonGia(kichBan, nn));
/** Thực đơn thử bỏ bớt các mã món (món rút khỏi thực đơn). */
const tdBo = (cacMa, nn = 'vi') => nhomThucDon(thucDonGia('day-du', nn).filter(d => !cacMa.includes(d.mon_ma)));
/** Thực đơn thử sửa một dòng (vd. giá chưa duyệt → null, món thành món sống). */
const tdSua = (ma, sua, nn = 'vi') => nhomThucDon(thucDonGia('day-du', nn).map(d => d.mon_ma === ma ? { ...d, ...sua } : d));
const maO = td => chonMonTrangChu(td).map(o => o.mon.ma);

await nhom('6 · KHỐI «CẢ BỮA, CHO CẢ BÀN»: Ô MÓN CÓ ẢNH VÀ GIÁ (lib/mon-trang-chu.ts, BuaAnCungNhau.astro)', async () => {
  // Danh sách ứng viên: một file, có thứ tự, dài hơn sáu; ảnh quán chụp đứng đầu; không món sống, không bốn ảnh lệch.
  const nguonDs = readFileSync(join(SRC, 'lib', 'mon-trang-chu.ts'), 'utf8');
  ok('MON_UNG_VIEN_TRANG_CHU: một danh sách đóng băng, hơn sáu mã, không trùng, mã nào cũng có ảnh trong ANH_CUA_MON',
     Object.isFrozen(MON_UNG_VIEN_TRANG_CHU) && MON_UNG_VIEN_TRANG_CHU.length > 6
       && new Set(MON_UNG_VIEN_TRANG_CHU).size === MON_UNG_VIEN_TRANG_CHU.length
       && MON_UNG_VIEN_TRANG_CHU.every(ma => !!ANH_CUA_MON[ma]), MON_UNG_VIEN_TRANG_CHU.join(' '));
  ok('Hai ứng viên đầu là hai món có ảnh quán chụp (minhHoa false): F04 Cơm trứng cá phô mai, F09 Mì Ý bò bằm sốt cà chua',
     JSON.stringify(MON_UNG_VIEN_TRANG_CHU.slice(0, 2)) === JSON.stringify(['F04', 'F09'])
       && MON_UNG_VIEN_TRANG_CHU.slice(0, 2).every(ma => DANH_MUC_ANH[ANH_CUA_MON[ma]].minhHoa === false)
       && MON_UNG_VIEN_TRANG_CHU.slice(2).every(ma => DANH_MUC_ANH[ANH_CUA_MON[ma]].minhHoa === true));
  const monSong = tdThu().monAn.flatMap(n => n.mon).filter(m => m.laMonSong).map(m => m.ma);
  ok(`Không món sống nào trong danh sách ứng viên (${monSong.join(', ')}: ô nhỏ không chứa nổi câu cảnh báo — luật Dòng món, THIET-KE.md)`,
     monSong.length >= 2 && !MON_UNG_VIEN_TRANG_CHU.some(ma => monSong.includes(ma)), monSong.join(', '));
  ok('ANH_KHONG_KHOP_MON: đúng bốn ảnh menu không còn khớp món (khoai tây, bánh gạo, canh mala, kem); không ứng viên nào dùng',
     JSON.stringify([...ANH_KHONG_KHOP_MON].sort()) === JSON.stringify(['mon-menu-banh-gao', 'mon-menu-canh-mala', 'mon-menu-kem', 'mon-menu-khoai-tay'])
       && !MON_UNG_VIEN_TRANG_CHU.some(ma => ANH_KHONG_KHOP_MON.has(ANH_CUA_MON[ma])));
  ok('Danh sách ứng viên nằm ở MỘT chỗ: BuaAnCungNhau.astro không ghi mã món nào, chỉ gọi chonMonTrangChu(thucDon)',
     !/\b[FSD]\d{2}\b/.test(doc('components', 'BuaAnCungNhau.astro').replace(/\/\*[\s\S]*?\*\//g, ''))
       && /const cacO = chonMonTrangChu\(thucDon\);/.test(doc('components', 'BuaAnCungNhau.astro'))
       && /export const MON_UNG_VIEN_TRANG_CHU/.test(nguonDs));

  // Sáu ô với thực đơn đã công bố: đúng sáu ứng viên đầu, tên và giá bằng dữ liệu của chính thực đơn, ba thứ tiếng.
  for (const nn of NGON_NGU) {
    const td = tdThu(nn);
    const cacO = chonMonTrangChu(td);
    const monTd = new Map(td.monAn.flatMap(n => n.mon.map(m => [m.ma, { ...m, nhom: n.ma }])));
    ok(`[${nn}] sáu ô: F04 F09 F10 F12 F05 F24; tên, giá, nhóm đúng như thực đơn (không chép, không tự viết)`,
       JSON.stringify(cacO.map(o => o.mon.ma)) === JSON.stringify(['F04', 'F09', 'F10', 'F12', 'F05', 'F24'])
         && cacO.every(o => o.mon === monTd.get(o.mon.ma) || (o.mon.ten === monTd.get(o.mon.ma).ten && o.mon.gia === monTd.get(o.mon.ma).gia))
         && cacO.every(o => o.nhomMa === monTd.get(o.mon.ma).nhom && o.idAnh === ANH_CUA_MON[o.mon.ma] && o.mon.gia > 0),
       cacO.map(o => `${o.mon.ma} ${o.mon.ten} ${o.mon.gia}`).join(' · '));
  }
  const sau = chonMonTrangChu(tdThu());
  ok('Sáu ô: không món sống, không có cồn, không ảnh lệch, ảnh đã dựng cỡ 1x1, không quá hai món một nhóm',
     sau.every(o => !o.mon.laMonSong && !o.mon.coCon && !ANH_KHONG_KHOP_MON.has(o.idAnh) && !!coAnh(o.idAnh, '1x1'))
       && Math.max(...Object.values(Object.groupBy(sau, o => o.nhomMa)).map(a => a.length)) <= 2);

  // Món rút khỏi thực đơn → ứng viên kế tiếp thế chỗ; điều kiện chặn từng món; luật hai món một nhóm.
  ok('Rút F10 → F25 (ứng viên kế tiếp) thế chỗ, không sửa code', JSON.stringify(maO(tdBo(['F10']))) === JSON.stringify(['F04', 'F09', 'F12', 'F05', 'F24', 'F25']), maO(tdBo(['F10'])).join(' '));
  ok('Món chưa có giá đã duyệt (gia null) không lên ô', !maO(tdSua('F04', { gia: null })).includes('F04'), maO(tdSua('F04', { gia: null })).join(' '));
  ok('Món sống (la_mon_song, có câu cảnh báo) không lên ô', !maO(tdSua('F12', { la_mon_song: true, canh_bao: 'Món có thịt bò sống.' })).includes('F12'));
  ok('Món có cồn không lên ô', !maO(tdSua('F05', { co_con: true })).includes('F05'));
  ok('Không quá hai món một nhóm: chỉ còn ứng viên nhóm Cơm và Mì Ý (thiếu F10, F12, F24, F13, F11, F01) → bốn ô, hai Cơm hai Mì Ý',
     JSON.stringify(maO(tdBo(['F10', 'F12', 'F24', 'F13', 'F11', 'F01']))) === JSON.stringify(['F04', 'F09', 'F05', 'F25']),
     maO(tdBo(['F10', 'F12', 'F24', 'F13', 'F11', 'F01'])).join(' '));
  ok('Ứng viên chỉ có ảnh lệch thì không lên ô (danh sách thử F28 F29 F27 F30 + bốn món hợp lệ → bốn ô hợp lệ)',
     JSON.stringify(chonMonTrangChu(tdThu(), ['F28', 'F29', 'F27', 'F30', 'F04', 'F09', 'F10', 'F12']).map(o => o.mon.ma)) === JSON.stringify(['F04', 'F09', 'F10', 'F12']));
  ok('Ứng viên không có ảnh, món không thuộc phần Món ăn (Bộ sốt, đồ uống) thì không lên ô',
     chonMonTrangChu(tdThu(), ['X99', 'S03', 'D30', 'D13']).length === 0);

  // Số ô: 6 · 4 (khi bốn hay năm món đủ điều kiện) · 0 (dưới bốn, thực đơn rỗng, đọc lỗi).
  const ds = MON_UNG_VIEN_TRANG_CHU;
  const conLai = n => tdBo(ds.slice(n));   // chỉ n ứng viên đầu còn trên thực đơn
  ok('Năm món đủ điều kiện → bốn ô (không ô lẻ)', chonMonTrangChu(conLai(5)).length === 4, String(chonMonTrangChu(conLai(5)).length));
  ok('Bốn món đủ điều kiện → bốn ô', chonMonTrangChu(conLai(4)).length === 4);
  ok('Ba món đủ điều kiện → không ô nào', chonMonTrangChu(conLai(3)).length === 0);
  ok('Thực đơn rỗng (công tắc tắt, đọc lỗi: THUC_DON_RONG; kịch bản rong) → không ô nào',
     chonMonTrangChu(THUC_DON_RONG).length === 0 && chonMonTrangChu(tdThu('vi', 'rong')).length === 0);

  // Dòng chung «Ảnh món là ảnh minh họa.»: hàm thuần, theo cờ minhHoa của ảnh đang hiện.
  ok('coGhiAnhMinhHoaTrangChu: sáu ô (có ảnh menu) → có dòng', coGhiAnhMinhHoaTrangChu(sau) === true);
  ok('coGhiAnhMinhHoaTrangChu: chỉ ảnh quán chụp (F04, F09) → không dòng; không ô nào → không dòng',
     coGhiAnhMinhHoaTrangChu([{ idAnh: ANH_CUA_MON.F04 }, { idAnh: ANH_CUA_MON.F09 }]) === false && coGhiAnhMinhHoaTrangChu([]) === false);
  ok('coGhiAnhMinhHoaTrangChu: một ảnh minh họa giữa các ảnh quán chụp → có dòng',
     coGhiAnhMinhHoaTrangChu([{ idAnh: ANH_CUA_MON.F04 }, { idAnh: ANH_CUA_MON.F10 }]) === true);

  // Markup của khối.
  const ba = doc('components', 'BuaAnCungNhau.astro');
  const tp = template(ba);
  ok('Mỗi ô là MỘT link tới nhóm của món trên trang Thực đơn (idNhomThucDon); tên món là chữ của link, ảnh alt rỗng',
     /<a class="the bacn-o" href=\{`\$\{urlThucDon\}#\$\{idNhomThucDon\(nhomMa\)\}`\} data-bacn-o=\{mon\.ma\}>/.test(tp)
       && /<Anh id=\{idAnh\} ngonNgu=\{ngonNgu\} khung="1x1" sizes=\{SIZES\} alt="" nhanChung \/>/.test(tp)
       && /<span class="bacn-o-ten">\{mon\.ten\}<\/span>/.test(tp)
       && (tp.match(/<a\b/g) ?? []).length === 2 && !/<button|<dialog|<details/.test(tp)
       && idNhomThucDon('com') === 'nhom-com' && /const idNhom = \(n: NhomMon\) => idNhomThucDon\(n\.ma\);/.test(doc('components', 'TrangThucDon.astro')));
  ok('Giá chỉ trong <span data-tien>, theo dinhDangGia như trang Thực đơn; không giá thì không phần tử giá',
     /\{mon\.gia !== null && <span class="bacn-o-gia"><span data-tien>\{dinhDangGia\(mon\.gia\)\}<\/span><\/span>\}/.test(tp));
  ok('Dòng ảnh minh họa: GHI_ANH_MON_MINH_HOA[ngonNgu] (cùng hằng trang Thực đơn), chỉ khi coGhiAnhMinhHoaTrangChu',
     /const ghiAnh = coGhiAnhMinhHoaTrangChu\(cacO\);/.test(ba)
       && /\{ghiAnh && <p class="nho bacn-ghi-anh" data-bacn-ghi-anh>\{GHI_ANH_MON_MINH_HOA\[ngonNgu\]\}<\/p>\}/.test(tp)
       && GHI_ANH_MON_MINH_HOA.vi === 'Ảnh món là ảnh minh họa.');
  ok('Không ô nào thì không danh sách ô; nhãn, tiêu đề, câu dẫn và nút Xem thực đơn luôn còn',
     /\{cacO\.length > 0 && \(\s*<ul class:list=\{\['bacn-mon'/.test(tp)
       && /<p class="hieu">\{t\.hieu\}<\/p>/.test(tp) && /<h2 id="bacn-tieu-de">/.test(tp) && /<p class="dan">\{t\.dan\}<\/p>/.test(tp)
       && /<a class="nut nut-chinh" href=\{urlThucDon\}>\{tChung\.xemMenu\}/.test(tp));
  ok('Câu dẫn vi đúng nguyên văn g03 (bo_gach → dung); en, ko giữ như trước, không dấu gạch',
     ba.includes("vi: 'Bên cạnh bò nướng, Beeftown có món ăn kiểu Hàn và kiểu Âu, có cả đồ uống để cả bàn cùng gọi, cùng chia.',")
       && ba.includes("en: 'Alongside the grill, Beeftown has Korean and Western dishes and drinks for the whole table to order and share.',")
       && !/Hàn – Âu/.test(ba) && !DAU_GACH.test(ba.match(/en: 'Alongside[^']*'/)?.[0] ?? '-'));
  ok('Ba danh sách nhóm món (Món ăn, Đồ uống, Gọi thêm) và câu luật rượu bia rời trang chủ; không công tắc đồ uống có cồn',
     !/bacn-nhom|MON_AN|DO_UONG|goiThem|luatRuou|setSot|hien_do_uong_co_con|nhomSalad/.test(ba)
       && NGON_NGU.every(nn => chu(nn).setSot === undefined) && NGON_NGU.every(nn => typeof chu(nn).luatRuou === 'string'));
  ok('Không ảnh minh họa cố định trong khối (mon-an-chia-se đã thành ảnh dự phòng)', !/<Anh id="/.test(tp) && !/mon-an-chia-se/.test(tp));
  ok('Điện thoại hai cột ô món; từ 900px ba cột (bốn ô thì bốn cột: không ô lẻ)',
     /\.bacn-mon \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/.test(ba)
       && /@media \(min-width: 900px\)[\s\S]*\.bacn-mon \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/.test(ba)
       && /\.bacn-mon\.bon-o \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); \}/.test(ba));
  // Ô món là ô ảnh như ô trang Thực đơn (do-giao-dien.mjs mục 6): thẻ đệm 0, phần chữ đệm 12px rồi 16px từ 600px.
  const csTd = doc('components', 'ThucDonO.astro');
  ok('Ô món trang chủ đệm như ô trang Thực đơn: thẻ đệm 0, phần chữ --k-3 (12px), từ 600px --k-4 (16px)',
     /\.bacn-o \{[^}]*padding: 0;/.test(ba)
       && /\.bacn-o-chu \{[^}]*padding: var\(--k-3\);/.test(ba)
       && /@media \(min-width: 600px\) \{ \.bacn-o-chu \{ padding: var\(--k-4\); \} \}/.test(ba)
       && /\.tdo-chu \{[^}]*padding: var\(--k-3\);/.test(csTd)
       && /@media \(min-width: 600px\) \{ \.tdo-chu \{ padding: var\(--k-4\); \} \}/.test(csTd));

  // Khoảng giữa khối tầng 3 và thẻ gấp «Cách đọc nhãn khay»: một khoảng đệm khối, không hai khoảng chồng nhau.
  ok('TrangRaMat: mục nhãn khay không đệm trên và dưới (padding-block: 0) — cách tầng 3 đúng một --muc-dem, sát khối câu hỏi',
     /\.tc-nhan-khay \{ padding-block: 0; \}/.test(doc('components', 'TrangRaMat.astro')));
});

process.exit(ketThuc('TRANG CHỦ HƯỚNG A, PHẦN 1 VÀ 2'));
