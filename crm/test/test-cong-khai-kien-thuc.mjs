/**
 * TRANG CÔNG KHAI — MỤC BÀI KIẾN THỨC (/kien-thuc, từ 15/12/2026)
 * ==============================================================
 * Chạy: node test/test-cong-khai-kien-thuc.mjs
 *
 * Mục bài kiến thức về thịt bò (chuỗi bài SEO và AI trích dẫn cùng anh John, kế hoạch 15/12/2026). Khung lên trước, bài
 * sau: chữ bài cho khách đi qua cầu nối GPT, Claude biên tập, Khánh duyệt — không bài nào viết tay trong repo. Bất biến:
 *
 *   1. Danh sách bài thật (BAI_KIEN_THUC của web/src/lib/kien-thuc.ts): mọi bài đạt kiemTraBai (ảnh đã dựng đúng cỡ của
 *      bài); file trong lib/bai-kien-thuc/ nào cũng có trong danh sách; không mã web nào nạp bài mẫu của kiểm thử.
 *   2. Bài mẫu (bai-kien-thuc-mau.mjs, chữ giả, nguồn giả) đạt kiemTraBai; mỗi kiểu bài hỏng bị bắt đúng lỗi: gạch ngang,
 *      chữ cấm (cả số ngày ủ không mã nguồn), mã nguồn thiếu hay thừa, link trỏ ra ngoài trang có thật, ngày không có thật, hình số
 *      liệu không có bảng, ảnh chưa dựng hay sai cỡ, ảnh mạng không ghi trang gốc, mã nguồn ở chỗ in thẳng…
 *   3. Chữ trong đoạn: [K5] thành mã nguồn, [chữ](/duong) thành link, ngoặc vuông khác giữ nguyên.
 *   4. Ngày đăng theo giờ Việt Nam (23:50 và 00:10): bài chưa tới ngày không lên trang, không vào sitemap.
 *   5. Chưa có bài nào thì /kien-thuc và /kien-thuc/<gì cũng được> là trang 404 và sitemap không có dòng nào của mục.
 *   6. JSON-LD Article (tác giả Beeftown hay người viết có tên, nhà phát hành có logo, ảnh có người chụp, nguồn) và
 *      BreadcrumbList; trang chỉ tiếng Việt không khai hreflang; og:type article kèm ngày.
 *   7. Chữ cố định của mục: chép tay ở đây (sửa một chữ ở lib phải sửa ở đây: chữ mới cần Khánh duyệt), không gạch
 *      ngang, không chữ cấm.
 *   8. File của mục không bị .gitignore chặn.
 *   9. Số ngày ủ (Khánh quyết 15/12/2026): qua khi cùng câu hay cùng ô bảng có mã của một nguồn trong bài (nguồn của
 *      Beeftown không link cũng được); không mã, mã ở câu khác, chỗ in thẳng, tên tài liệu nguồn: bị chặn; trang khác
 *      (cả bộ quét bản build) vẫn chặn; chữ cấm khác không đổi.
 *  10. Link tới mục từ trang khác (15/12/2026): chân trang (cột Thông tin, "Kiến thức thịt bò"), hàng menu đầu trang trên
 *      máy tính ("Kiến thức", ngay trước Đến Beeftown) và cuối khối hỏi đáp trang Các phần thịt bò ("Đọc thêm" + tiêu đề bài). Chỉ trang tiếng Việt, chỉ khi có bài đã tới ngày đăng (không link tới
 *      trang 404), chỉ chữ đã duyệt; không file nào khác của web đặt link tới mục mà chưa qua đây. Trang đã dựng:
 *      web/kiem-tra/trinh-duyet.mjs nhóm 1 (cột Thông tin) và nhóm 14 (dòng Đọc thêm, chiều cao ở 390px).
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';
import { datGio, traGio } from './dong-ho-gia.mjs';
import { BAI_MAU, CO_ANH_MAU, saoBaiMau } from './bai-kien-thuc-mau.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC, 'web');
const SRC = join(WEB, 'src');
const LIB = join(SRC, 'lib');
const nap = f => import(pathToFileURL(join(LIB, f)).href);
const doc = (...p) => readFileSync(join(...p), 'utf8');

const kt = await nap('kien-thuc.ts');
const {
  BAI_KIEN_THUC, CHU_KIEN_THUC, CO_ANH_BAI, DUONG_DAN_KIEN_THUC, baiDaDang, timBai, urlSitemapKienThuc, kiemTraBai, tachDong,
  neoNguon, ngayKieuViet, baiJsonLd, vetDuongJsonLd, tieuDeTrangBai, cacHinh, hinhDaiDien, BAI_DOC_THEM_PHAN_BO, baiDocThemPhanBo,
} = kt;
const { CAP_DUONG_DAN } = await nap('chu.ts');
const { coAnh } = await nap('anh.ts');
const { timChuoiCam } = await nap('chuoi-cam.js');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRANG CÔNG KHAI: BÀI KIẾN THỨC');
const GOC_WEB = 'https://beeftown.vn';
const coMau = () => CO_ANH_MAU;
const loiCua = (bai, cacBai = [bai], traCo = coMau) => kiemTraBai(bai, cacBai, traCo);

// ===========================================================================
await nhom('1 · DANH SÁCH BÀI THẬT: MỌI BÀI ĐẠT, KHÔNG BÀI MẪU NÀO LỌT LÊN TRANG', async () => {
  for (const bai of BAI_KIEN_THUC) {
    const loi = kiemTraBai(bai);
    ok(`Bài "${bai.duong}" đạt kiemTraBai (ảnh đã dựng đúng ${CO_ANH_BAI.join(', ')})`, loi.length === 0, loi.join(' | '));
  }
  ok(`BAI_KIEN_THUC có ${BAI_KIEN_THUC.length} bài, đường dẫn không trùng`,
     new Set(BAI_KIEN_THUC.map(b => b.duong)).size === BAI_KIEN_THUC.length);
  ok('Bài mẫu của kiểm thử không có trong BAI_KIEN_THUC', !BAI_KIEN_THUC.some(b => b.duong === BAI_MAU.duong));
  const lib = doc(LIB, 'kien-thuc.ts');
  ok('lib/kien-thuc.ts không nạp gì từ crm/ (bài mẫu chỉ ở kiểm thử)', !/from\s+['"][^'"]*crm\//.test(lib) && !lib.includes('bai-kien-thuc-mau'));
  const thuMucBai = join(LIB, 'bai-kien-thuc');
  const tepBai = existsSync(thuMucBai) ? readdirSync(thuMucBai).filter(f => f.endsWith('.ts')) : [];
  const chuaNap = tepBai.filter(f => !lib.includes(`./bai-kien-thuc/${f}`));
  ok(`File bài nào trong lib/bai-kien-thuc/ cũng được nạp vào BAI_KIEN_THUC (${tepBai.length} file)`, chuaNap.length === 0, chuaNap.join(', '));
  ok(`Ảnh của bài dựng đúng ba bề rộng ${CO_ANH_BAI.join(', ')} (cột chữ 760px: máy đo Lighthouse di động, máy tính, điện thoại màn nét; luật cỡ ở test-cong-khai-anh nhóm 8b)`,
     JSON.stringify(CO_ANH_BAI) === '[720,800,1080]');
});

// ===========================================================================
await nhom('2 · BÀI MẪU ĐẠT; BÀI HỎNG BỊ BẮT ĐÚNG LỖI', async () => {
  const loiMau = loiCua(BAI_MAU);
  ok('Bài mẫu (mọi kiểu khối, ba nguồn, hình số liệu có bảng) đạt kiemTraBai', loiMau.length === 0, loiMau.join(' | '));
  ok('Bài mẫu là bài đủ kiểu khối: đoạn, mục, mục nhỏ, danh sách, danh sách đánh số, bảng, hình số liệu, hỏi đáp',
     ['doan', 'muc', 'muc-nho', 'danh-sach', 'bang', 'hinh', 'hoi-dap'].every(l => BAI_MAU.noiDung.some(k => k.loai === l))
       && BAI_MAU.noiDung.some(k => k.loai === 'danh-sach' && k.danhSo));

  /** [tên, sửa bài mẫu, chữ phải có trong một lỗi, (cacBai), (traCoAnh)] */
  const HONG = [
    ['gạch nối trong đoạn trả lời ngay', b => { b.sapo = 'Thịt mát - thịt tươi [V2].'; }, 'gạch ngang'],
    ['gạch dài trong chữ của link', b => { b.noiDung[0].chu = 'Xem [Các phần — thịt bò](/phan-thit-bo) [K5].'; }, 'gạch ngang'],
    ['gạch ngắn trong ô bảng', b => { b.noiDung[4].bang.hang[0][1] = '0–4°C'; }, 'gạch ngang'],
    ['gạch nối trong alt ảnh', b => { b.anhChinh.alt = 'Tủ thịt - quầy'; }, 'gạch ngang'],
    ['chữ cấm (tên giống bò quán không bán)', b => { b.noiDung[2].chu = 'Bò wagyu ngon nhất [V2].'; }, 'chữ cấm'],
    ['số ngày ủ không mã nguồn', b => { b.noiDung[2].chu = 'Thịt ủ 21 ngày mềm hơn.'; }, 'chữ cấm "ủ 21 ngày"'],
    ['số ngày ủ, mã nguồn ở câu khác của đoạn', b => { b.noiDung[2].chu = 'Thịt được ủ ướt 21 ngày. Câu sau có mã [V2].'; }, 'chữ cấm "ủ ướt 21 ngày"'],
    ['số tuần ủ không mã nguồn (đoạn số ngày ủ của bài mẫu bỏ mã)', b => { b.noiDung[10].chu = 'Thịt mẫu được ủ ít nhất 2 tuần.'; }, 'chữ cấm "ủ ít nhất 2 tuần"'],
    ['số ngày ủ với mã không có trong danh sách nguồn', b => { b.noiDung[2].chu = 'Thịt ủ 21 ngày [Z9].'; }, 'chữ cấm "ủ 21 ngày"'],
    ['số ngày ủ trong ô bảng, mã nguồn ở ô bên cạnh', b => { b.noiDung[4].bang.hang[0] = ['Ủ ướt 21 ngày', '0 đến 4°C [V2]']; }, 'chữ cấm "Ủ ướt 21 ngày"'],
    ['số ngày ủ trong tiêu đề bài (in thẳng, không mang được mã)', b => { b.tieuDe = 'Thịt ủ ướt 21 ngày'; }, 'chữ cấm "ủ ướt 21 ngày"'],
    ['số ngày ủ trong thẻ mô tả', b => { b.moTa = 'Bài mẫu cho kiểm thử: thịt được ủ ướt 21 ngày, chỉ dùng trong kiểm thử khung bài.'; }, 'chữ cấm "ủ ướt 21 ngày"'],
    ['số ngày ủ trong tên mục', b => { b.noiDung[1].chu = 'Ủ ướt 21 ngày'; }, 'chữ cấm "Ủ ướt 21 ngày"'],
    ['số ngày ủ trong câu hỏi', b => { b.noiDung[9].cau[0].hoi = 'Thịt ủ 3 tuần có mềm hơn?'; }, 'chữ cấm "ủ 3 tuần"'],
    ['số ngày ủ trong alt ảnh', b => { b.anhChinh.alt = 'Thịt ủ 21 ngày trong tủ'; }, 'chữ cấm "ủ 21 ngày"'],
    ['câu có mã nguồn vẫn bị chặn chữ cấm khác (wagyu)', b => { b.noiDung[10].chu = 'Bò wagyu được ủ ít nhất 2 tuần [B1].'; }, 'chữ cấm "wagyu"'],
    ['số ngày ủ trong tên tài liệu nguồn (danh sách nguồn theo luật chung)', b => { b.nguon[3].tieuDe = 'Thời gian ủ 21 ngày'; }, 'trong nguồn B1'],
    ['mã nguồn không có trong danh sách nguồn', b => { b.noiDung[0].chu += ' [Z9]'; }, 'mã nguồn [Z9] không có'],
    ['nguồn có trong danh sách mà bài không dẫn', b => { b.nguon.push({ ma: 'X1', tieuDe: 'Thừa', noiPhatHanh: 'Mẫu', nam: 2020 }); }, 'không dẫn chỗ nào'],
    ['bảng dẫn mã không có nguồn', b => { b.noiDung[4].bang.nguon = ['Y7']; }, 'bảng số dẫn mã Y7'],
    ['link tới trang không có', b => { b.noiDung[0].chu = 'Xem [trang lạ](/khong-co) [K5].'; }, 'không trỏ tới trang có thật'],
    ['link http (không https)', b => { b.noiDung[0].chu = 'Xem [trang](http://example.org) [K5].'; }, 'không trỏ tới trang có thật'],
    ['link bản tiếng Anh (mục chỉ tiếng Việt)', b => { b.noiDung[0].chu = 'Xem [cuts](/en/beef-cuts) [K5].'; }, 'không trỏ tới trang có thật'],
    ['ngày đăng không có thật (31/02)', b => { b.ngayDang = '2026-02-31'; }, 'ngày đăng'],
    ['ngày sửa trước ngày đăng', b => { b.ngaySua = '2026-12-14'; }, 'ngày sửa trước ngày đăng'],
    ['thẻ mô tả quá ngắn', b => { b.moTa = 'Ngắn quá.'; }, 'thẻ mô tả dài'],
    ['thẻ mô tả quá dài', b => { b.moTa = 'Chữ mẫu '.repeat(25); }, 'thẻ mô tả dài'],
    ['đường dẫn có chữ hoa', b => { b.duong = 'Bai-Mau'; }, 'đường dẫn'],
    ['đường dẫn có dấu', b => { b.duong = 'thịt-mát'; }, 'đường dẫn'],
    ['hình số liệu không có bảng số', b => { delete b.noiDung[5].hinh.bangSo; }, 'thiếu bảng số'],
    ['ảnh thiếu alt', b => { b.anhChinh.alt = ' '; }, 'thiếu alt'],
    ['ảnh mạng (cc0) không ghi trang gốc', b => { delete b.anhChinh.nguonAnh.trangGoc; }, 'trang gốc'],
    ['ảnh thiếu tên người chụp', b => { b.anhChinh.nguonAnh.tacGia = ''; }, 'nguồn ảnh thiếu'],
    ['ảnh ghi ngày chụp không có thật', b => { b.anhChinh.nguonAnh.ngay = '2026-13-01'; }, 'nguồn ảnh thiếu'],
    ['mã nguồn trong tiêu đề mục (in thẳng, sẽ hiện "[K5]" trơn)', b => { b.noiDung[1].chu = 'Mục mẫu [K5]'; }, 'in thẳng'],
    ['link trong câu hỏi của hỏi đáp', b => { b.noiDung[9].cau[0].hoi = 'Xem [đây](/phan-thit-bo)?'; }, 'in thẳng'],
    ['mã nguồn trong alt', b => { b.anhChinh.alt = 'Ảnh [K5]'; }, 'in thẳng'],
    ['id mục trùng', b => { b.noiDung[8].id = 'muc-mau'; }, 'trùng hay giẫm'],
    ['link neo tới mục không có trong bài', b => { b.noiDung[7].muc[1] = 'Quay lại [mục lạ](#muc-la)'; }, 'không trỏ tới mục nào'],
    ['link neo tới mục đã đổi id', b => { b.noiDung[1].id = 'muc-moi'; }, 'không trỏ tới mục nào'],
    ['id mục giẫm neo của danh sách nguồn', b => { b.noiDung[1].id = 'nguon-k5'; b.noiDung[7].muc[1] = 'Bước hai'; }, 'trùng hay giẫm'],
    ['id mục có dấu', b => { b.noiDung[1].id = 'mục'; b.noiDung[7].muc[1] = 'Bước hai'; }, 'id mục'],
    ['bảng có hàng thiếu ô', b => { b.noiDung[4].bang.hang[1] = ['Loại B']; }, 'không đủ'],
    ['bảng không ghi nguồn của số', b => { b.noiDung[4].bang.nguon = []; b.noiDung[2].chu += ' [V2]'; }, 'chưa ghi mã nguồn'],
    ['mã nguồn sai dạng', b => { b.nguon[0].ma = 'k5'; }, 'sai dạng'],
    ['chữ cấm trong tên tài liệu nguồn (bộ quét bản build quét cả danh sách nguồn)', b => { b.nguon[0].tieuDe = 'Beef aged for 21 days'; }, 'trong nguồn K5'],
    ['năm của nguồn ở tương lai', b => { b.nguon[1].nam = 2099; }, 'không hợp lý'],
    ['link nguồn không https', b => { b.nguon[0].lienKet = 'http://example.org/k5'; }, 'link phải là https'],
    ['người viết có link không https', b => { b.nguoiViet = { ten: 'Người mẫu', url: 'http://example.org' }; }, 'https'],
    ['người viết không có tên', b => { b.nguoiViet = { ten: ' ' }; }, 'không có tên'],
  ];
  for (const [ten, sua, phaiCo, cacBai, traCo] of HONG) {
    const bai = saoBaiMau(b => { sua(b); return b; });
    const loi = loiCua(bai, cacBai ?? [bai], traCo ?? coMau);
    ok(`Bắt được: ${ten}`, loi.some(l => l.includes(phaiCo)), loi.join(' | ') || '(không lỗi nào)');
  }
  const trung = saoBaiMau();
  ok('Bắt được: hai bài cùng đường dẫn', loiCua(trung, [trung, saoBaiMau()]).some(l => l.includes('trùng với bài khác')));
  ok('Bắt được: ảnh chưa dựng cỡ (không có trong anh-tao-san.ts)', loiCua(saoBaiMau(), undefined, () => null).some(l => l.includes('chưa dựng cỡ')));
  ok('Bắt được: ảnh dựng cỡ của trang khác (400, 640, 960), không phải cỡ của bài',
     loiCua(saoBaiMau(), undefined, () => ({ ...CO_ANH_MAU, cac: [400, 640, 960] })).some(l => l.includes('bài cần 720/800/1080')));
  ok('Bắt được: ảnh thiếu một cỡ của bài (720, 800, không có 1080)',
     loiCua(saoBaiMau(), undefined, () => ({ ...CO_ANH_MAU, cac: [720, 800] })).some(l => l.includes('bài cần 720/800/1080')));
  ok('Ảnh dùng chung với trang khác (ảnh khay phan-bo-…: 200, 320, 400, 640 của trang Các phần thịt bò cộng 720, 800, 1080 của bài): không lỗi cỡ',
     !loiCua(saoBaiMau(), undefined, () => ({ ...CO_ANH_MAU, cac: [200, 320, 400, 640, 720, 800, 1080] })).some(l => l.includes('bài cần')));
  ok('Bắt được: ảnh không có trong DANH_MUC_ANH', loiCua(saoBaiMau(b => { b.anhChinh.anh = 'anh-khong-co'; return b; })).some(l => l.includes('DANH_MUC_ANH')));

  // Chữ được phép: dấu trừ (−18°C, U+2212), khoảng số viết bằng chữ "đến", link tới mục khác và tới bài khác.
  const baiKhac = saoBaiMau(b => { b.duong = 'bai-khac'; return b; });
  const linkBai = saoBaiMau(b => { b.noiDung[0].chu = 'Xem [bài khác](/kien-thuc/bai-khac), [mục](/kien-thuc) và [đường](/den-beeftown#loi-vao) [K5].'; return b; });
  ok('Link tới bài khác của mục, tới trang mục, tới neo của trang tiếng Việt có thật: hợp lệ', loiCua(linkBai, [linkBai, baiKhac]).length === 0,
     loiCua(linkBai, [linkBai, baiKhac]).join(' | '));
  ok('Link tới bài không có trong danh sách: lỗi', loiCua(linkBai, [linkBai]).some(l => l.includes('/kien-thuc/bai-khac')));
  ok('Dấu trừ (−18°C) và "0 đến 4°C" không phải gạch ngang: bài mẫu dùng cả hai mà vẫn đạt',
     BAI_MAU.noiDung.some(k => k.loai === 'doan' && k.chu.includes('−18°C') && k.chu.includes('0 đến 4°C')) && loiMau.length === 0);
  ok('Tên tài liệu trong danh sách nguồn được giữ nguyên chữ của người ta (kể cả gạch nối của số hiệu tiêu chuẩn)',
     BAI_MAU.nguon.some(n => /\d-\d/.test(n.tieuDe)) && loiMau.length === 0);
});

// ===========================================================================
await nhom('3 · CHỮ TRONG ĐOẠN: MÃ NGUỒN, LINK, NGOẶC VUÔNG THƯỜNG', async () => {
  const j = x => JSON.stringify(x);
  ok('"a [K5] b": chữ, mã nguồn, chữ (khoảng trắng nằm trong mảnh chữ)',
     j(tachDong('a [K5] b')) === j([{ loai: 'chu', chu: 'a ' }, { loai: 'nguon', ma: 'K5' }, { loai: 'chu', chu: ' b' }]));
  ok('"[K5][Q13]": hai mã nguồn liền nhau', j(tachDong('[K5][Q13]')) === j([{ loai: 'nguon', ma: 'K5' }, { loai: 'nguon', ma: 'Q13' }]));
  ok('"xem [Các phần thịt bò](/phan-thit-bo)." : link với chữ và đường dẫn',
     j(tachDong('xem [Các phần thịt bò](/phan-thit-bo).')) === j([{ loai: 'chu', chu: 'xem ' }, { loai: 'link', chu: 'Các phần thịt bò', href: '/phan-thit-bo' }, { loai: 'chu', chu: '.' }]));
  ok('"[K5](/x)": là link, không phải mã nguồn', j(tachDong('[K5](/x)')) === j([{ loai: 'link', chu: 'K5', href: '/x' }]));
  ok('"[ghi chú]" và "[k5]": ngoặc vuông thường giữ nguyên là chữ', j(tachDong('[ghi chú] [k5]')) === j([{ loai: 'chu', chu: '[ghi chú] [k5]' }]));
  ok('Chữ không có gì đặc biệt: một mảnh chữ', j(tachDong('Thịt mát.')) === j([{ loai: 'chu', chu: 'Thịt mát.' }]));
  ok('Neo của mã nguồn: #nguon-q13', neoNguon('Q13') === 'nguon-q13');
  ok('Ngày in kiểu Việt: 2026-12-05 → 05/12/2026', ngayKieuViet('2026-12-05') === '05/12/2026');
  const dong = doc(SRC, 'components', 'DongKienThuc.astro');
  ok('DongKienThuc.astro: cả dòng map viết trên MỘT dòng (compressHTML bỏ khoảng trắng cạnh thẻ nội dòng ở đầu, cuối dòng)',
     /^\{tachDongHien\(chu\)\.map\(m => .*<span class="kt-ma" data-nguon=\{m\.ma\}><\/span>.*linkDaLen\(m\.href\) \? <a href=\{m\.href\}>\{m\.chu\}<\/a> : m\.chu\)\}$/m.test(dong));
  const bangSrc = doc(SRC, 'components', 'BangKienThuc.astro'), nguonSrc = doc(SRC, 'components', 'NguonKienThuc.astro');
  ok('Mã nguồn không có trong HTML trả về (23/12/2026: Google và trợ lý AI đọc cả phần ẩn): thẻ mã rỗng, không link #nguon-…, không in [{m.ma}]; bảng không còn dòng "Nguồn:", danh sách nguồn không in mã',
     !/<a class="kt-ma"/.test(dong) && !/\[\{m\.ma\}\]/.test(dong) && !/hidden/.test(dong.split('---').pop())
       && !/kt-bang-nguon|bang\.nguon\.map/.test(bangSrc) && !/kt-ma-nguon|\[\{n\.ma\}\]/.test(nguonSrc));
});

// ===========================================================================
await nhom('4 · NGÀY ĐĂNG THEO GIỜ VIỆT NAM; THỨ TỰ BÀI', async () => {
  const mai = saoBaiMau(b => { b.duong = 'bai-ngay-mai'; b.ngayDang = '2026-12-16'; b.ngaySua = '2026-12-16'; return b; });
  const ds = [BAI_MAU, mai];
  ok('Bài có ngày đăng sau hôm nay: không lên danh sách, không tìm thấy (trang 404)',
     baiDaDang(ds, '2026-12-15').length === 1 && timBai('bai-ngay-mai', ds, '2026-12-15') === null);
  ok('Tới ngày đăng: lên danh sách, mới nhất trước', JSON.stringify(baiDaDang(ds, '2026-12-16').map(b => b.duong)) === '["bai-ngay-mai","bai-mau-kiem-thu"]');
  datGio('2026-12-15T16:50:00Z');   // 23:50 ngày 15/12 giờ Việt Nam
  try { ok('23:50 ngày 15/12 giờ VN: bài đăng ngày 16/12 chưa lên', baiDaDang(ds).length === 1 && timBai('bai-ngay-mai', ds) === null); } finally { traGio(); }
  datGio('2026-12-15T17:10:00Z');   // 00:10 ngày 16/12 giờ Việt Nam (máy chủ UTC vẫn là 15/12)
  try { ok('00:10 ngày 16/12 giờ VN (UTC còn 15/12): bài đăng ngày 16/12 đã lên', baiDaDang(ds).length === 2 && timBai('bai-ngay-mai', ds)?.duong === 'bai-ngay-mai'); } finally { traGio(); }
  ok('Đường dẫn so đúng từng chữ: /kien-thuc/Bai-mau-kiem-thu không phải bài', timBai('Bai-mau-kiem-thu', ds, '2026-12-20') === null);
  ok('Đường dẫn rỗng: không có bài', timBai(undefined, ds, '2026-12-20') === null && timBai('', ds, '2026-12-20') === null);
  const cungNgay = [saoBaiMau(b => { b.duong = 'b'; b.tieuDe = 'Bò mát'; return b; }), saoBaiMau(b => { b.duong = 'a'; b.tieuDe = 'Ăn ngon'; return b; })];
  ok('Cùng ngày đăng: xếp theo tiêu đề kiểu Việt (Ă trước B)', JSON.stringify(baiDaDang(cungNgay, '2026-12-20').map(b => b.duong)) === '["a","b"]');
  ok('<title> của bài: tiêu đề | Beeftown, hay tieuDeTrang khi bài khai riêng',
     tieuDeTrangBai(BAI_MAU) === `${BAI_MAU.tieuDe} | Beeftown` && tieuDeTrangBai({ ...BAI_MAU, tieuDeTrang: 'Riêng' }) === 'Riêng');
  ok('Hình đại diện: hình đầu bài; không có thì hình đầu tiên trong nội dung',
     hinhDaiDien(BAI_MAU)?.anh === 'quay-tu-thit' && hinhDaiDien(saoBaiMau(b => { delete b.anhChinh; return b; }))?.anh === 'mat-tien');
  ok('cacHinh: hình đầu bài rồi hình trong nội dung', JSON.stringify(cacHinh(BAI_MAU).map(h => h.anh)) === '["quay-tu-thit","mat-tien"]');
});

// ===========================================================================
await nhom('5 · CHƯA CÓ BÀI THÌ 404 VÀ KHÔNG VÀO SITEMAP; CÓ BÀI THÌ VÀO SITEMAP', async () => {
  ok('Không bài nào: sitemap không có dòng nào của mục', urlSitemapKienThuc(GOC_WEB, [], '2026-12-20').length === 0);
  ok('Chỉ có bài chưa tới ngày đăng: sitemap vẫn không có dòng nào', urlSitemapKienThuc(GOC_WEB, [BAI_MAU], '2026-12-14').length === 0);
  const dong = urlSitemapKienThuc(GOC_WEB, [BAI_MAU], '2026-12-20');
  ok('Có bài: hai dòng, /kien-thuc (lastmod = ngày sửa mới nhất) và từng bài (lastmod = ngày sửa của bài)',
     dong.length === 2 && dong[0].includes(`<loc>${GOC_WEB}/kien-thuc</loc>`) && dong[0].includes('<lastmod>2026-12-16</lastmod>')
       && dong[1].includes(`<loc>${GOC_WEB}/kien-thuc/bai-mau-kiem-thu</loc>`) && dong[1].includes('<lastmod>2026-12-16</lastmod>'), dong.join('\n'));
  ok('Dòng sitemap của mục không khai xhtml:link (chỉ tiếng Việt)', dong.every(d => !d.includes('xhtml:link')));
  const sitemap = doc(SRC, 'pages', 'sitemap.xml.ts');
  ok('pages/sitemap.xml.ts nối dòng của mục sau các trang ba thứ tiếng', /const kienThuc = urlSitemapKienThuc\(goc\);/.test(sitemap) && sitemap.includes('[url, ...kienThuc].join'));
  ok('Mục không nằm trong bảng đường dẫn ba thứ tiếng CAP_DUONG_DAN (không bản en, ko)', !CAP_DUONG_DAN.some(cap => cap.some(d => d.includes('kien-thuc'))));
  const mucTrang = doc(SRC, 'pages', 'kien-thuc', 'index.astro');
  const baiTrang = doc(SRC, 'pages', 'kien-thuc', '[duong].astro');
  ok('/kien-thuc: chưa có bài đã tới ngày đăng thì trả trang 404 thật (Astro.rewrite, mã 404)',
     /const cacBai = baiDaDang\(\);\nif \(cacBai\.length === 0\) return Astro\.rewrite\('\/404'\);/.test(mucTrang));
  ok('/kien-thuc/<đường dẫn>: không khớp bài đã tới ngày đăng thì trả trang 404 thật',
     /const bai = timBai\(Astro\.params\.duong\);\nif \(!bai\) return Astro\.rewrite\('\/404'\);/.test(baiTrang));
  ok('Hai trang của mục khai motThuTieng (chỉ tiếng Việt); trang bài khai baiViet và anhRieng',
     /\bmotThuTieng\b/.test(mucTrang) && /\bmotThuTieng\b/.test(baiTrang) && /baiViet=\{\{ ngayDang: bai\.ngayDang, ngaySua: bai\.ngaySua \}\}/.test(baiTrang)
       && /anhRieng=\{anhRieng\}/.test(baiTrang));
  ok('Không trang nào khác của web link tới /kien-thuc khi mục còn rỗng (không link tới trang 404)', BAI_KIEN_THUC.length > 0
     || !['components', 'layouts', 'pages'].some(thu => (function quet(d) {
       return readdirSync(d, { withFileTypes: true }).some(f => f.isDirectory() ? (f.name !== 'kien-thuc' && quet(join(d, f.name)))
         : /\.(astro|ts)$/.test(f.name) && !/KienThuc\.astro$/.test(f.name) && /href=["{`'][^"'`]*\/kien-thuc/.test(readFileSync(join(d, f.name), 'utf8')));
     })(join(SRC, thu))));
});

// ===========================================================================
await nhom('6 · DỮ LIỆU CÓ CẤU TRÚC VÀ THẺ CHIA SẺ', async () => {
  ok('Không biết tên miền: không khai Article, không BreadcrumbList', baiJsonLd(BAI_MAU, '') === null && vetDuongJsonLd('', []) === null);
  const a = baiJsonLd(BAI_MAU, GOC_WEB);
  const url = `${GOC_WEB}/kien-thuc/bai-mau-kiem-thu`;
  ok('Article: @id, url, mainEntityOfPage, headline, description, inLanguage vi, ngày đăng và ngày sửa của file bài',
     a?.['@type'] === 'Article' && a['@id'] === `${url}#bai` && a.url === url && a.mainEntityOfPage === url && a.headline === BAI_MAU.tieuDe
       && a.description === BAI_MAU.moTa && a.inLanguage === 'vi' && a.datePublished === '2026-12-15' && a.dateModified === '2026-12-16', JSON.stringify(a));
  ok('Tác giả mặc định là Beeftown (Organization)', a?.author?.['@type'] === 'Organization' && a.author.name === 'Beeftown' && a.author.url === `${GOC_WEB}/`);
  ok('Nhà phát hành: Beeftown có logo 180 × 180', a?.publisher?.name === 'Beeftown' && a.publisher.logo?.url === `${GOC_WEB}/thuong-hieu/bieu-tuong-180.png`
     && a.publisher.logo.width === 180 && a.publisher.logo.height === 180);
  ok('Nhà phát hành và tác giả mặc định mang @id của nhà hàng (Trang.astro idNhaHang): bài và quán là một nơi', a?.publisher?.['@id'] === `${GOC_WEB}/#nha-hang` && a?.author?.['@id'] === `${GOC_WEB}/#nha-hang`, JSON.stringify([a?.publisher, a?.author]));
  ok('Bài thuộc trang web (isPartOf #trang-web, cùng @id với WebSite của layout)', a?.isPartOf?.['@id'] === `${GOC_WEB}/#trang-web`
     && doc(SRC, 'layouts', 'Trang.astro').includes('#trang-web'));
  ok('citation: mỗi nguồn một CreativeWork có tên, nơi phát hành, năm, link khi có',
     a?.citation?.length === 4 && a.citation[0].name === 'Sample study for tests' && a.citation[0].url === 'https://example.org/k5'
       && a.citation[0].publisher?.name === 'Sample journal' && a.citation[0].datePublished === '2023' && a.citation[0].inLanguage === 'en'
       && !('url' in a.citation[2]) && !('inLanguage' in a.citation[2]));
  ok('citation: nguồn của Beeftown (B1, thông tin của quán) khai nhà phát hành Beeftown, không url',
     a?.citation?.[3]?.publisher?.name === 'Beeftown' && !('url' in (a?.citation?.[3] ?? {})) && a?.citation?.[3]?.datePublished === '2026');
  const coChinh = coAnh('quay-tu-thit', '4x3');
  ok('image: ảnh đã dựng của bài (webp lớn nhất), kèm cỡ, alt, tên người chụp, giấy phép CC0',
     a?.image?.[0]?.url?.startsWith(`${GOC_WEB}/anh/`) && a.image[0].url.endsWith('.webp') && a.image[0].width === coChinh.rong
       && a.image[0].height === coChinh.cao && a.image[0].caption === BAI_MAU.anhChinh.alt && a.image[0].creditText === 'Người chụp mẫu'
       && a.image[0].license === 'https://creativecommons.org/publicdomain/zero/1.0/' && !('license' in (a.image[1] ?? {})), JSON.stringify(a?.image));
  ok('Không khai thứ trang không có: không wordCount, không đánh giá', a && !('wordCount' in a) && !('aggregateRating' in a) && !('review' in a));
  const nguoi = baiJsonLd(saoBaiMau(b => { b.nguoiViet = { ten: 'Người mẫu', vaiTro: 'Chuyên gia mẫu', url: 'https://example.org/nguoi' }; return b; }), GOC_WEB);
  ok('Có người viết: tác giả là Person có chức danh, link, làm cho Beeftown',
     nguoi?.author?.['@type'] === 'Person' && nguoi.author.name === 'Người mẫu' && nguoi.author.jobTitle === 'Chuyên gia mẫu'
       && nguoi.author.url === 'https://example.org/nguoi' && nguoi.author.worksFor?.name === 'Beeftown', JSON.stringify(nguoi?.author));
  const v = vetDuongJsonLd(GOC_WEB, [{ ten: 'Trang chủ', duong: '/' }, { ten: CHU_KIEN_THUC.tenMuc, duong: DUONG_DAN_KIEN_THUC }]);
  ok('BreadcrumbList: vị trí 1, 2, … và đường dẫn tuyệt đối', v?.['@type'] === 'BreadcrumbList' && v.itemListElement.length === 2
     && v.itemListElement[1].position === 2 && v.itemListElement[1].item === `${GOC_WEB}/kien-thuc` && v.itemListElement[0].item === `${GOC_WEB}/`);

  const trang = doc(SRC, 'layouts', 'Trang.astro');
  ok('Layout: trang chỉ một thứ tiếng không khai hreflang (cả x-default); canonical vẫn khai',
     trang.includes('{!motThuTieng && NGON_NGU.map(n => <link rel="alternate" hreflang={n}') && trang.includes('{!motThuTieng && <link rel="alternate" hreflang="x-default"')
       && /<link rel="canonical"/.test(trang));
  ok('Layout: bài viết có og:type article và article:published_time / article:modified_time',
     trang.includes(`<meta property="og:type" content={baiViet ? 'article' : 'website'} />`)
       && trang.includes('{baiViet && <meta property="article:published_time" content={baiViet.ngayDang} />}')
       && trang.includes('{baiViet && <meta property="article:modified_time" content={baiViet.ngaySua} />}'));
  ok('Layout: Meta Pixel gọi mọi bài là "kien-thuc" (đường dẫn bài có "/", sai dạng tên trang)',
     trang.includes("tenTrangPixel(baiViet ? '/kien-thuc' : banCua('vi'))"));
  ok('Layout: og:image là ảnh của bài khi có (anhRieng), không thì ảnh chia sẻ chung',
     trang.includes('const anhOg = anhRieng ?? anhChiaSe;') && trang.includes('<meta property="og:image" content={anhOg.url} />'));
  const baiTp = doc(SRC, 'components', 'TrangBaiKienThuc.astro');
  ok('Trang bài in Article và BreadcrumbList qua jsonTrongScript (không chèn chuỗi JSON thô)',
     /\{jsonBai && <script type="application\/ld\+json" set:html=\{jsonTrongScript\(jsonBai\)\} is:inline><\/script>\}/.test(baiTp)
       && /set:html=\{jsonTrongScript\(jsonVet\)\}/.test(baiTp));
  ok('Trang bài link tới Các phần thịt bò, và tới Mua thịt về khi trang đó đang mở (cùng công tắc với đầu trang)',
     baiTp.includes('href="/phan-thit-bo"') && baiTp.includes('{muaVeMo && <li><a class="lien-ket" href="/mua-thit-ve">') && baiTp.includes('const muaVeMo = muaThitVeMo(nd);'));
  ok('Trang bài: đường dẫn vụn Trang chủ › Kiến thức thịt bò, h1 là tiêu đề bài, ngày trong <time datetime>',
     baiTp.includes('<h1 id="kt-tieu-de">{bai.tieuDe}</h1>') && baiTp.includes('<time datetime={bai.ngayDang}>') && baiTp.includes('aria-label={c.vetDuong}'));
  const hinhTp = doc(SRC, 'components', 'HinhKienThuc.astro');
  ok('Hình số liệu: bảng số dạng chữ gập dưới hình (<details>), cùng bảng của bài', /<details class="kt-gap">\s*<summary>\{c\.xemBangSo\}<\/summary>/.test(hinhTp)
     && hinhTp.includes('<BangKienThuc bang={hinh.bangSo} />'));
  ok('Tên người chụp chỉ in khi bài khai ghiTenTrenTrang (không in lên ảnh)', /hinh\.nguonAnh\.ghiTenTrenTrang/.test(hinhTp));
  const nguonTp = doc(SRC, 'components', 'NguonKienThuc.astro');
  ok('Danh sách nguồn: <ol>, mỗi nguồn có id neo (#nguon-k5), mã, tên tài liệu, nơi phát hành, năm',
     /<ol\b/.test(nguonTp) && nguonTp.includes('id={neoNguon(n.ma)}') && nguonTp.includes('n.noiPhatHanh') && nguonTp.includes('n.nam'));
});

// ===========================================================================
await nhom('7 · CHỮ CỐ ĐỊNH CỦA MỤC (CHỜ KHÁNH DUYỆT)', async () => {
  // Chép tay: sửa một chữ ở lib/kien-thuc.ts mà không sửa ở đây thì phép thử đỏ. Chữ mới cần Khánh duyệt.
  const DUYET = {
    tenMuc: 'Kiến thức thịt bò',
    // Nhãn trên hàng menu đầu trang: Khánh 15/12/2026 "Có, thêm vào menu" (mục "Kiến thức").
    tenMenu: 'Kiến thức',
    tieuDeTrangMuc: 'Kiến thức thịt bò | Beeftown',
    moTaTrangMuc: 'Bài viết của Beeftown về thịt bò: thịt mát, ủ thịt và cách giữ thịt ở nhà. Số liệu nào cũng ghi nguồn.',
    vetDuong: 'Bạn đang ở',
    dangNgay: 'Đăng ngày',
    capNhat: 'Cập nhật',
    nguon: 'Nguồn',
    xemBangSo: 'Xem số liệu dạng bảng',
    anh: 'Ảnh',
    docThem: 'Đọc thêm',
  };
  ok('Chữ cố định đúng từng chữ với danh sách liệt kê trong mô tả PR', JSON.stringify(CHU_KIEN_THUC) === JSON.stringify(DUYET), JSON.stringify(CHU_KIEN_THUC));
  const gach = Object.values(CHU_KIEN_THUC).filter(s => /[-–—]/u.test(s));
  ok('Chữ cố định không gạch ngang', gach.length === 0, gach.join(' | '));
  const cam = Object.values(CHU_KIEN_THUC).flatMap(s => timChuoiCam(s).map(c => `${c.tim_thay} trong "${s}"`));
  ok('Chữ cố định không chữ cấm', cam.length === 0, cam.join(' | '));
  const doDai = [...CHU_KIEN_THUC.moTaTrangMuc].length;
  ok(`Thẻ mô tả trang mục dài ${doDai} ký tự (50 đến 160)`, doDai >= 50 && doDai <= 160);
  ok('Thẻ mô tả trang mục không nói quán bán thịt đông lạnh', !/đông lạnh|cấp đông|rã đông/u.test(CHU_KIEN_THUC.moTaTrangMuc));
});

// ===========================================================================
await nhom('8 · FILE CỦA MỤC NẰM TRONG GIT', async () => {
  const tep = ['web/src/lib/kien-thuc.ts', 'web/src/pages/kien-thuc/index.astro', 'web/src/pages/kien-thuc/[duong].astro',
    ...['TrangBaiKienThuc', 'TrangMucKienThuc', 'DongKienThuc', 'BangKienThuc', 'HinhKienThuc', 'NguonKienThuc'].map(c => `web/src/components/${c}.astro`),
    'crm/test/bai-kien-thuc-mau.mjs', 'crm/test/test-cong-khai-kien-thuc.mjs', 'web/src/lib/bai-kien-thuc/bai-moi.ts'];
  // git check-ignore --no-index: theo luật .gitignore, kể cả file đã có trong git. Mã 0 = bị chặn, mã 1 = không bị chặn.
  const biChan = f => { try { execFileSync('git', ['check-ignore', '-q', '--no-index', f], { cwd: GOC, stdio: 'ignore' }); return true; } catch { return false; } };
  const chan = tep.filter(biChan);
  ok('.gitignore (danh sách cho phép) không chặn file nào của mục, kể cả file bài sau này trong lib/bai-kien-thuc/', chan.length === 0, chan.join(', '));
  ok('Mọi file của mục có trên đĩa', tep.slice(0, -1).every(f => existsSync(join(GOC, f))), tep.filter(f => !existsSync(join(GOC, f))).join(', '));
});

// ===========================================================================
await nhom('9 · SỐ NGÀY Ủ: CÓ MÃ NGUỒN TRONG BÀI THÌ QUA, KHÔNG MÃ THÌ CHẶN, TRANG KHÁC VẪN CHẶN', async () => {
  // Khánh quyết 15/12/2026 ("Cho nới luật nhé"): chỉ mẫu số ngày ủ, chỉ chữ bài kiến thức, chỉ khi cùng câu (cùng ô bảng)
  // có mã của một nguồn trong danh sách nguồn của bài. Bài mẫu có đủ ba chỗ: đoạn [B1], ô bảng số [K5], nguồn B1 không link.
  const loiMau = loiCua(BAI_MAU);
  ok('Có mã nguồn thì qua: bài mẫu có "ủ ít nhất 2 tuần [B1]" (đoạn) và "Ủ ướt 21 ngày [K5]" (ô bảng số) mà vẫn đạt kiemTraBai',
     JSON.stringify(BAI_MAU).includes('ủ ít nhất 2 tuần [B1]') && JSON.stringify(BAI_MAU).includes('Ủ ướt 21 ngày [K5]') && loiMau.length === 0,
     loiMau.join(' | '));
  ok('Nguồn của Beeftown khai được: mã B1, nơi phát hành Beeftown, không link, đạt kiemTraBai',
     BAI_MAU.nguon.some(n => n.ma === 'B1' && n.noiPhatHanh === 'Beeftown' && !n.lienKet) && loiMau.length === 0);
  const QUA = [
    ['đoạn trả lời ngay (sapo)', b => { b.sapo = 'Thịt mẫu được ủ ướt 21 ngày [K5]. Câu thứ hai [V2].'; }],
    ['dòng danh sách', b => { b.noiDung[3].muc[0] = 'Ủ khô 2 tháng [Q13]'; }],
    ['chú thích hình', b => { b.noiDung[5].hinh.chuThich = 'Thịt ủ 14 đến 21 ngày [Q13]'; }],
    ['câu trả lời của hỏi đáp', b => { b.noiDung[9].cau[0].dap = 'Thịt mẫu được ủ hai tuần [K5].'; }],
    ['đoạn, mã đứng trước số trong cùng câu', b => { b.noiDung[2].chu = 'Theo [V2], thịt được ủ 21 ngày.'; }],
    ['đoạn có cả link và mã', b => { b.noiDung[0].chu = 'Xem [Các phần thịt bò](/phan-thit-bo): thịt ủ 3 tuần [K5].'; }],
  ];
  for (const [ten, sua] of QUA) {
    const loi = loiCua(saoBaiMau(b => { sua(b); return b; }));
    ok(`Có mã nguồn thì qua: số ngày ủ trong ${ten}`, loi.length === 0, loi.join(' | '));
  }

  // Hàm dùng chung (web/src/lib/chuoi-cam.js): ngoại lệ chỉ ở timChuoiCamBai; timChuoiCam của mọi trang không nhìn mã nguồn.
  const { timChuoiCamBai } = await nap('chuoi-cam.js');
  const cau = 'Thịt bò Việt Nam của quán được ủ ít nhất 2 tuần [B1].';
  ok('timChuoiCamBai: cùng câu có mã của bài → sạch', timChuoiCamBai(cau, ['B1']).length === 0);
  ok('timChuoiCamBai: không mã → bị chặn', timChuoiCamBai('Thịt được ủ ít nhất 2 tuần.', ['B1']).length > 0);
  ok('timChuoiCamBai: mã không thuộc bài → bị chặn', timChuoiCamBai(cau, ['K5']).length > 0);
  ok('timChuoiCamBai: mã ở câu sau → bị chặn', timChuoiCamBai('Thịt được ủ 21 ngày. Câu sau [B1].', ['B1']).length > 0);
  ok('timChuoiCamBai: mã ở dòng khác (ô bảng khác) → bị chặn', timChuoiCamBai('Ủ ướt 21 ngày\n29,75 N [B1]', ['B1']).length > 0);
  ok('timChuoiCamBai: chữ cấm khác trong câu có mã vẫn bị chặn (Wagyu, giá, ngon nhất)',
     ['Wagyu ủ 21 ngày [B1].', 'Thịt ủ 21 ngày ngon nhất [B1].', 'Thịt ủ 21 ngày giá 450.000 đ [B1].'].every(s => timChuoiCamBai(s, ['B1']).length > 0));
  ok('timChuoiCamBai: "[A5]" là mã nguồn của bài thì không bị coi là grade A5', timChuoiCamBai('Nghiên cứu mẫu [A5].', ['A5']).length === 0);
  ok('timChuoiCam (mọi trang khác): câu có mã nguồn vẫn bị chặn', timChuoiCam(cau).length > 0);

  // Bộ quét bản build (npm run quet): trang bài dùng ngoại lệ, mọi trang khác (kể cả /kien-thuc) dùng luật chung.
  const { laBaiKienThuc, chuCamBaiKienThuc, chuHienRa, boTienDaChot } = await import(pathToFileURL(join(WEB, 'kiem-tra', 'chu-hien-ra.mjs')).href);
  const trangBai = (doan, nguon = 'Câu trả lời mẫu bằng văn bản') => `<!doctype html><html lang="vi"><head><title>Bài mẫu | Beeftown</title>`
    + `<meta name="description" content="Mô tả mẫu"></head><body><main><h1>Bài mẫu</h1>${doan}`
    + `<section class="kt-nguon" aria-labelledby="kt-h-nguon" data-astro-cid-x><h2 id="kt-h-nguon">Nguồn</h2><ol>`
    + `<li id="nguon-b1" data-astro-cid-x><span class="kt-ma-nguon" data-astro-cid-x>[B1]</span> <cite>${nguon}</cite>. Beeftown, 2026.</li>`
    + `</ol></section></main></body></html>`;
  const ma = '<a class="kt-ma" href="#nguon-b1" aria-label="Nguồn B1" data-astro-cid-y>[B1]</a>';
  const quet = (html, duong) => (laBaiKienThuc(duong) ? chuCamBaiKienThuc(html) : timChuoiCam(chuHienRa(boTienDaChot(html, duong))));
  ok('laBaiKienThuc: chỉ /kien-thuc/<bài>; không /kien-thuc, không trang khác, không /en',
     laBaiKienThuc('/kien-thuc/bai-mau') && laBaiKienThuc('/kien-thuc/bai-mau/') && !laBaiKienThuc('/kien-thuc')
       && !laBaiKienThuc('/phan-thit-bo') && !laBaiKienThuc('/en/kien-thuc/bai-mau') && !laBaiKienThuc('/kien-thuc/a/b'));
  ok('Bản build, trang bài: số ngày ủ cùng câu với mã nguồn → sạch',
     quet(trangBai(`<p>Thịt được ủ ít nhất 2 tuần ${ma}.</p>`), '/kien-thuc/bai-mau').length === 0);
  ok('Bản build, trang bài: số ngày ủ không mã → bị chặn',
     quet(trangBai('<p>Thịt được ủ ít nhất 2 tuần.</p>'), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: mã ở đoạn sau, không chấm câu → bị chặn (mỗi thẻ khối là một câu)',
     quet(trangBai(`<h2>Ủ ướt 21 ngày</h2><p>Đoạn sau ${ma}</p>`), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: mã ở ô bảng bên cạnh → bị chặn',
     quet(trangBai(`<table><tr><th>Ủ ướt 21 ngày</th><td>29,75 N ${ma}</td></tr></table>`), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: mã không có trong danh sách nguồn của trang → bị chặn',
     quet(trangBai('<p>Thịt được ủ 21 ngày <a class="kt-ma" href="#nguon-k9">[K9]</a>.</p>'), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: tên tài liệu trong danh sách nguồn có số ngày ủ → bị chặn (không nhờ mã của chính dòng nguồn)',
     quet(trangBai(`<p>Thịt được ủ ít nhất 2 tuần ${ma}.</p>`, 'Thời gian ủ 21 ngày'), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang khác: cùng câu có mã vẫn bị chặn (/phan-thit-bo, /kien-thuc, /)',
     ['/phan-thit-bo', '/kien-thuc', '/'].every(d => quet(trangBai(`<p>Thịt được ủ ít nhất 2 tuần ${ma}.</p>`), d).length > 0));

  // Bộ quét dựa vào cách trang bài dựng mã và danh sách nguồn: ghim ở đây để sửa component thì phép thử đỏ.
  const quetMa = doc(WEB, 'kiem-tra', 'quet-chuoi-cam.mjs');
  ok('quet-chuoi-cam.mjs: trang bài quét bằng chuCamBaiKienThuc, trang khác bằng timChuoiCam(chuHienRa(boTienDaChot(…)))',
     /laBaiKienThuc\(duong\)\s*\?\s*chuCamBaiKienThuc\(html\)\s*:\s*timChuoiCam\(chuHienRa\(boTienDaChot\(html, duong\)\)\)/.test(quetMa));
  ok('NguonKienThuc.astro: danh sách nguồn là <section class="kt-nguon">, mỗi dòng <li id={neoNguon(n.ma)}> (bộ quét đọc mã của bài từ neo này)',
     /<section class="kt-nguon"/.test(doc(SRC, 'components', 'NguonKienThuc.astro')) && /<li id=\{neoNguon\(n\.ma\)\}>/.test(doc(SRC, 'components', 'NguonKienThuc.astro')));
  ok('DongKienThuc.astro: mã nguồn in thành thẻ rỗng <span class="kt-ma" data-nguon=…></span> (không có chữ [K5] trong HTML)',
     /<span class="kt-ma" data-nguon=\{m\.ma\}><\/span>/.test(doc(SRC, 'components', 'DongKienThuc.astro')));
  ok('Bản build, trang bài: thẻ mã rỗng cùng câu mở ngoại lệ (bộ quét đổi thẻ lại thành [B1])',
     quet(trangBai('<p>Thịt được ủ ít nhất 2 tuần<span class="kt-ma" data-nguon="B1" data-astro-cid-y></span>.</p>'), '/kien-thuc/bai-mau').length === 0);
  ok('Bản build, trang bài: thẻ mã của nguồn không có trong danh sách nguồn không mở ngoại lệ',
     quet(trangBai('<p>Thịt được ủ ít nhất 2 tuần<span class="kt-ma" data-nguon="K9"></span>.</p>'), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: thẻ khác có data-nguon (không phải class kt-ma) không mở ngoại lệ',
     quet(trangBai('<p>Thịt được ủ ít nhất 2 tuần<span class="khac" data-nguon="B1"></span>.</p>'), '/kien-thuc/bai-mau').length > 0);
  ok('Bản build, trang bài: thẻ mã ở câu khác không mở ngoại lệ cho câu này',
     quet(trangBai('<p>Thịt được ủ ít nhất 2 tuần.</p><p>Xem thêm<span class="kt-ma" data-nguon="B1"></span>.</p>'), '/kien-thuc/bai-mau').length > 0);

  // Thư mục hàm của trợ lý Trang giữ bản chép đúng từng byte (test-tro-ly-trang-ham.mjs): mẫu mới đi cùng.
  ok('Bản chép chuoi-cam.js của trợ lý Trang giống web/src/lib/chuoi-cam.js',
     doc(LIB, 'chuoi-cam.js') === doc(GOC, 'crm', 'supabase', 'functions', 'tro-ly-trang', 'chuoi-cam.js'));
});

// ===========================================================================
await nhom('10 · LINK TỚI MỤC TỪ TRANG KHÁC: CHÂN TRANG, MENU ĐẦU TRANG VÀ TRANG CÁC PHẦN THỊT BÒ, CHỈ TIẾNG VIỆT, KHÔNG BAO GIỜ TỚI 404', async () => {
  // Chân trang: cột Thông tin.
  const chan = doc(SRC, 'components', 'ChanTrang.astro');
  ok('Chân trang: link chỉ khi trang tiếng Việt VÀ có bài đã tới ngày đăng (baiDaDang: cùng điều kiện với trang /kien-thuc và sitemap)',
     chan.includes("const coKienThuc = ngonNgu === 'vi' && baiDaDang().length > 0;")
       && chan.includes("import { CHU_KIEN_THUC, DUONG_DAN_KIEN_THUC, baiDaDang } from '../lib/kien-thuc';"));
  const thongTin = /<nav class="ct-cot" aria-labelledby="ct-thong-tin">([\s\S]*?)<\/nav>/.exec(chan)?.[1] ?? '';
  ok('Chân trang: link nằm trong cột Thông tin, ngay sau Các phần thịt bò và trước Tuyển dụng; chữ là tên mục đã duyệt (CHU_KIEN_THUC.tenMuc), href /kien-thuc',
     /<li><a href=\{duongDanTuongUng\('\/phan-thit-bo', ngonNgu\)\}>\{t\.phanThitBo\}<\/a><\/li>\s*\{coKienThuc && <li><a href=\{DUONG_DAN_KIEN_THUC\}>\{CHU_KIEN_THUC\.tenMuc\}<\/a><\/li>\}\s*<li><a href=\{duongDanTuongUng\('\/tuyen-dung', ngonNgu\)\}>/.test(thongTin)
       && CHU_KIEN_THUC.tenMuc === 'Kiến thức thịt bò' && DUONG_DAN_KIEN_THUC === '/kien-thuc', thongTin);
  ok('Chân trang: chỉ một chỗ nhắc mục (không thêm cột, nhóm hay link thứ hai)', (chan.match(/DUONG_DAN_KIEN_THUC/g) ?? []).length === 2);

  // Menu đầu trang (hàng link từ 1080px): mục Kiến thức, Khánh 15/12/2026 "Có, thêm vào menu". Điện thoại: thanh đáy giữ
  // năm ô (Khánh chọn cùng ngày), không có mục này.
  const dau = doc(SRC, 'components', 'DauTrang.astro');
  ok('Menu đầu trang: mục chỉ khi trang tiếng Việt VÀ có bài đã tới ngày đăng (cùng điều kiện với chân trang)',
     dau.includes("const coKienThuc = ngonNgu === 'vi' && baiDaDang().length > 0;")
       && dau.includes("import { CHU_KIEN_THUC, DUONG_DAN_KIEN_THUC, baiDaDang } from '../lib/kien-thuc';"));
  ok('Menu đầu trang: nhãn là chữ Khánh duyệt (CHU_KIEN_THUC.tenMenu = "Kiến thức"), href /kien-thuc, đứng ngay trước Đến Beeftown',
     CHU_KIEN_THUC.tenMenu === 'Kiến thức'
       && dau.includes('const kienThuc = coKienThuc ? [{ url: DUONG_DAN_KIEN_THUC, chu: CHU_KIEN_THUC.tenMenu, duong: DUONG_DAN_KIEN_THUC }] : [];')
       && dau.includes("const iDenQuan = cacTrang.findIndex(m => m.duong === duongDanTuongUng('/den-beeftown', ngonNgu));")
       && dau.includes('[...cacTrang.slice(0, iDenQuan), ...kienThuc, ...cacTrang.slice(iDenQuan)]'));
  ok('Menu đầu trang: thanh đáy điện thoại không có mục (vẫn năm ô)', !doc(SRC, 'components', 'DieuHuongDay.astro').includes('kien-thuc')
     && !doc(SRC, 'lib', 'trang-cong-khai.ts').includes('kien-thuc'));

  // Trang Các phần thịt bò: dòng Đọc thêm cuối khối hỏi đáp.
  const pb = doc(SRC, 'components', 'TrangPhanBo.astro');
  ok('Các phần thịt bò: dòng "Đọc thêm" chỉ ở trang tiếng Việt, bài lấy từ baiDocThemPhanBo (đã tới ngày đăng); không bài thì không in',
     pb.includes("const baiDocThem = ngonNgu === 'vi' ? baiDocThemPhanBo() : [];") && pb.includes('{baiDocThem.length > 0 && ('));
  ok('Các phần thịt bò: tiêu đề dòng là chữ đã duyệt CHU_KIEN_THUC.docThem ("Đọc thêm"), mỗi bài một link .lien-ket tới duongDanBai, chữ link là tiêu đề bài',
     /<nav class="pb-bai" aria-labelledby="pb-h-bai">\s*<h3 id="pb-h-bai">\{CHU_KIEN_THUC\.docThem\}<\/h3>/.test(pb) && CHU_KIEN_THUC.docThem === 'Đọc thêm'
       && pb.includes('{baiDocThem.map(b => <li><a class="lien-ket" href={duongDanBai(b)}>{b.tieuDe}<BieuTuong ten="mui-ten" /></a></li>)}'));
  const iCauHoi = pb.indexOf('<div class="cau-hoi">'), iDocThem = pb.indexOf('<nav class="pb-bai"'), iMoi = pb.indexOf('<section class="muc be-do pb-moi"');
  ok('Các phần thịt bò: dòng "Đọc thêm" nằm trong khối hỏi đáp, sau danh sách câu hỏi, trước khối đặt bàn',
     iCauHoi > -1 && iDocThem > iCauHoi && iDocThem < iMoi && !pb.slice(iCauHoi, iDocThem).includes('</section>'));
  ok(`BAI_DOC_THEM_PHAN_BO (${BAI_DOC_THEM_PHAN_BO.join(', ')}): mỗi đường dẫn là một bài có trong BAI_KIEN_THUC, không trùng, một đến ba bài (trần chiều cao ở 390px)`,
     BAI_DOC_THEM_PHAN_BO.length >= 1 && BAI_DOC_THEM_PHAN_BO.length <= 3 && new Set(BAI_DOC_THEM_PHAN_BO).size === BAI_DOC_THEM_PHAN_BO.length
       && BAI_DOC_THEM_PHAN_BO.every(d => BAI_KIEN_THUC.some(b => b.duong === d)));
  ok('baiDocThemPhanBo: trước ngày đăng của mọi bài thì rỗng (trang bài còn 404); sau đó đủ bài, đúng thứ tự danh sách; không có bài nào thì rỗng',
     baiDocThemPhanBo(BAI_KIEN_THUC, '2000-01-01').length === 0
       && JSON.stringify(baiDocThemPhanBo(BAI_KIEN_THUC, '2999-12-31').map(b => b.duong)) === JSON.stringify(BAI_DOC_THEM_PHAN_BO)
       && baiDocThemPhanBo([], '2999-12-31').length === 0);
  const sau = BAI_KIEN_THUC.map(b => ({ ...b, ngayDang: '2999-12-31', ngaySua: '2999-12-31' }));
  ok('baiDocThemPhanBo: bài trong danh sách mà chưa tới ngày đăng thì không lên', baiDocThemPhanBo(sau, '2026-12-20').length === 0);

  // Chỗ đặt link tới mục: chỉ hai chỗ trên (đã có điều kiện tiếng Việt và bài đã đăng). Chỗ mới phải qua nhóm này trước.
  const choLink = [];
  for (const thu of ['components', 'layouts', 'pages']) {
    (function quet(d) {
      for (const f of readdirSync(d, { withFileTypes: true })) {
        if (f.isDirectory()) { if (f.name !== 'kien-thuc') quet(join(d, f.name)); continue; }
        if (!/\.(astro|ts)$/.test(f.name) || /KienThuc\.astro$/.test(f.name)) continue;
        const ma = readFileSync(join(d, f.name), 'utf8');
        if (/href=\{[^}]*(?:DUONG_DAN_KIEN_THUC|duongDanBai|\/kien-thuc)[^}]*\}|href=["'][^"']*\/kien-thuc|url:\s*(?:DUONG_DAN_KIEN_THUC|duongDanBai)/.test(ma)) choLink.push(f.name);
      }
    })(join(SRC, thu));
  }
  ok('Chỉ ChanTrang.astro, DauTrang.astro và TrangPhanBo.astro đặt link tới mục (ngoài các trang của chính mục)',
     JSON.stringify(choLink.sort()) === JSON.stringify(['ChanTrang.astro', 'DauTrang.astro', 'TrangPhanBo.astro']), choLink.join(', '));
});

// ===========================================================================
await nhom('11 · CHỈ BÀI ĐÃ DUYỆT MỚI TỰ LÊN; LINK SANG BÀI CHƯA LÊN; INDEXNOW NGÀY ĐĂNG (23/12/2026)', async () => {
  const { linkDaLen } = kt;
  const chuaDuyet = saoBaiMau(b => { b.duong = 'bai-chua-duyet'; delete b.duyet; return b; });
  const ds = [BAI_MAU, chuaDuyet];
  ok('Bài không có duyet: không bao giờ lên, kể cả sau ngày đăng (404, không danh sách, không sitemap)',
     baiDaDang(ds, '2999-12-31').length === 1 && timBai('bai-chua-duyet', ds, '2999-12-31') === null
       && !urlSitemapKienThuc('https://beeftown.vn', ds, '2999-12-31').some(u => u.includes('bai-chua-duyet')));
  const dangChay = ['thit-bo-mat-la-gi', 'u-uot-thit-bo-la-gi', 'thit-bo-nong-hay-thit-bo-mat'];
  ok('Ba bài đang chạy (đã duyệt 15/12 và 21/12/2026) có duyet: gộp cổng duyệt không gỡ bài nào khỏi trang',
     dangChay.every(d => BAI_KIEN_THUC.find(b => b.duong === d)?.duyet?.loi.trim()) && dangChay.every(d => timBai(d, BAI_KIEN_THUC, '2026-12-23') !== null));
  console.log(`  (bài chưa duyệt, chưa lên: ${BAI_KIEN_THUC.filter(b => !b.duyet).map(b => b.duong).join(', ') || 'không có'})`);
  ok('kiemTraBai: ngày duyệt sau ngày đăng → lỗi', loiCua(saoBaiMau(b => { b.duyet = { ngay: '2026-12-20', loi: 'Duyệt' }; return b; })).some(l => l.includes('ngày duyệt sau ngày đăng')));
  ok('kiemTraBai: ngày duyệt không có thật → lỗi', loiCua(saoBaiMau(b => { b.duyet = { ngay: '2026-02-31', loi: 'Duyệt' }; return b; })).some(l => l.includes('ngày duyệt')));
  ok('kiemTraBai: thiếu câu trả lời khi duyệt → lỗi', loiCua(saoBaiMau(b => { b.duyet = { ngay: '2026-12-15', loi: ' ' }; return b; })).some(l => l.includes('câu Khánh trả lời')));
  ok('kiemTraBai: bài nháp chưa duyệt vẫn kiểm được (không lỗi vì thiếu duyet)', loiCua(chuaDuyet, ds).length === 0, loiCua(chuaDuyet, ds).join('; '));

  const mai = saoBaiMau(b => { b.duong = 'bai-ngay-mai'; b.ngayDang = '2026-12-16'; b.ngaySua = '2026-12-16'; return b; });
  const ds2 = [BAI_MAU, mai, chuaDuyet];
  ok('linkDaLen: link tới bài chưa tới ngày đăng → chưa lên; tới ngày → lên',
     !linkDaLen('/kien-thuc/bai-ngay-mai', ds2, '2026-12-15') && linkDaLen('/kien-thuc/bai-ngay-mai', ds2, '2026-12-16'));
  ok('linkDaLen: kèm #neo cũng xét theo bài; bài chưa duyệt không bao giờ lên', !linkDaLen('/kien-thuc/bai-ngay-mai#a', ds2, '2026-12-15') && !linkDaLen('/kien-thuc/bai-chua-duyet', ds2, '2999-12-31'));
  ok('linkDaLen: trang khác, https và #neo trong bài luôn lên', linkDaLen('/phan-thit-bo', ds2, '2026-12-15') && linkDaLen('https://www.fsis.usda.gov/', ds2, '2026-12-15') && linkDaLen('#nguon-k5', ds2, '2026-12-15'));

  const inb = await nap('indexnow-bai-moi.ts');
  ok('CRON_BAI_MOI = "5 17 * * *" (00:05 giờ Việt Nam) và có trong wrangler.toml', inb.CRON_BAI_MOI === '5 17 * * *'
     && JSON.parse(doc(WEB, 'wrangler.toml').match(/^crons = (\[.*\])$/m)?.[1] ?? '[]').includes(inb.CRON_BAI_MOI));
  ok('Khóa IndexNow trùng cong-cu/indexnow.mjs và file công khai public/<khóa>.txt',
     doc(WEB, 'cong-cu', 'indexnow.mjs').includes(`'${inb.KHOA_INDEXNOW}'`) && doc(WEB, 'public', `${inb.KHOA_INDEXNOW}.txt`).trim() === inb.KHOA_INDEXNOW);
  ok('urlBaiMoi: chỉ bài lên đúng hôm nay cùng /kien-thuc; ngày khác rỗng; bài chưa duyệt không vào',
     JSON.stringify(inb.urlBaiMoi('2026-12-16', ds2)) === JSON.stringify(['https://beeftown.vn/kien-thuc/bai-ngay-mai', 'https://beeftown.vn/kien-thuc'])
       && inb.urlBaiMoi('2026-12-17', ds2).length === 0 && inb.urlBaiMoi('2026-12-15', [chuaDuyet]).length === 0);
  const goi = [];
  const fetchGia = trang => async (url, tc) => { goi.push({ url, body: JSON.parse(tc.body) }); return { status: trang.shift() }; };
  const tl1 = await inb.baoIndexNowBaiMoi(fetchGia([202]), '2026-12-16', ds2);
  ok('baoIndexNowBaiMoi: gửi api.indexnow.org một lần, đúng host, khóa, urlList', goi.length === 1 && goi[0].url === 'https://api.indexnow.org/indexnow'
     && goi[0].body.host === 'beeftown.vn' && goi[0].body.key === inb.KHOA_INDEXNOW && goi[0].body.urlList.length === 2 && tl1.includes('đã nhận'));
  goi.length = 0;
  const tl2 = await inb.baoIndexNowBaiMoi(fetchGia([500, 200]), '2026-12-16', ds2);
  ok('baoIndexNowBaiMoi: api.indexnow.org hỏng thì gửi www.bing.com/indexnow', goi.length === 2 && goi[1].url === 'https://www.bing.com/indexnow' && tl2.includes('www.bing.com'));
  goi.length = 0;
  const tl3 = await inb.baoIndexNowBaiMoi(fetchGia([]), '2026-12-17', ds2);
  ok('baoIndexNowBaiMoi: không có bài mới thì không gửi gì', goi.length === 0 && tl3 === 'không có bài mới');
  const tl4 = await inb.baoIndexNowBaiMoi(async () => { throw new Error('mạng'); }, '2026-12-16', ds2);
  ok('baoIndexNowBaiMoi: lỗi mạng không ném ra ngoài', tl4.startsWith('không gửi được'));
  const w = doc(SRC, 'worker.ts');
  ok('worker.ts: cron bài mới chỉ chạy baoIndexNowBaiMoi (waitUntil) rồi dừng, trước hai việc cũ',
     /if \(dieuKhien\?\.cron === CRON_BAI_MOI\) \{\s*ctx\.waitUntil\(baoIndexNowBaiMoi\(\)\);\s*return;\s*\}/.test(w)
       && w.indexOf('CRON_BAI_MOI)') < w.indexOf('dongBoTatCa(env)'));
});

// ===========================================================================
await nhom('12 · MÃ NGUỒN ẨN KHÔNG ĐỂ LẠI KHOẢNG TRẮNG TRƯỚC DẤU CÂU (23/12/2026)', async () => {
  const { tachDongHien, chuKhachDoc } = kt;
  const hien = chu => tachDongHien(chu).map(m => (m.loai === 'nguon' ? '' : m.chu)).join('');
  const j = x => JSON.stringify(x);
  ok('tachDongHien: "âm 1,5°C [V2]." → chữ hiện "âm 1,5°C." (mã vẫn còn, khoảng trắng trước mã bỏ)',
     hien('âm 1,5°C [V2].') === 'âm 1,5°C.' && tachDongHien('âm 1,5°C [V2].').some(m => m.loai === 'nguon' && m.ma === 'V2'));
  ok('tachDongHien: hai mã liền nhau "[Q45] [Q50]" → không còn mảnh chỉ có khoảng trắng',
     j(tachDongHien('nghỉ 3 phút [Q45] [Q50].')) === j([{ loai: 'chu', chu: 'nghỉ 3 phút' }, { loai: 'nguon', ma: 'Q45' }, { loai: 'nguon', ma: 'Q50' }, { loai: 'chu', chu: '.' }]));
  ok('tachDongHien: mã giữa câu giữ khoảng trắng của chữ sau ("abc [K5] và xyz" → "abc và xyz")', hien('abc [K5] và xyz') === 'abc và xyz');
  ok('tachDongHien: link rồi mã → link giữ, khoảng trắng trước mã bỏ',
     j(tachDongHien('[bài](/kien-thuc/a) [K5].').map(m => m.loai)) === j(['link', 'nguon', 'chu']));
  ok('tachDongHien: đoạn không có mã giữ nguyên như tachDong', j(tachDongHien('Thịt mát, [chữ](/a) nhé.')) === j(tachDong('Thịt mát, [chữ](/a) nhé.')));
  const loi = [];
  for (const b of BAI_KIEN_THUC) {
    for (const c of chuKhachDoc(b)) {
      const h = hien(c);
      if (/\s[.,;:!?)]/.test(h) || /\s{2,}/.test(h) || /\s$/.test(h)) loi.push(`${b.duong}: "${h.slice(0, 80)}"`);
    }
    for (const c of [b.tieuDe, b.moTa, b.tieuDeTrang ?? '']) if (/\[[A-Z]{1,3}\d{1,3}\]/.test(c)) loi.push(`${b.duong}: mã trong tiêu đề hay mô tả`);
  }
  ok(`Mọi bài (${BAI_KIEN_THUC.length}, cả bài chờ ngày đăng): chữ khách thấy không có khoảng trắng trước dấu câu, hai khoảng trắng liền, khoảng trắng cuối; tiêu đề, mô tả (thẻ mô tả, JSON-LD) không có mã`,
     loi.length === 0, loi.slice(0, 5).join(' | '));
});

process.exit(ketThuc('BÀI KIẾN THỨC'));
