/**
 * BEEFTOWN — TRỢ LÝ TRANG: KHÔNG HÀNG ĐÔNG LẠNH, KHÔNG LA GALBI
 * ==============================================================
 *
 *     node test/test-tro-ly-trang-khong-dong-lanh.mjs
 *
 * Khánh 07/12/2026: "Quên đấy chúng tôi không giao thịt đông lạnh nhé" — trang Mua thịt về giao tận nơi nên không liệt
 * kê hàng đông lạnh (luật giaoDuoc của web/src/lib/mua-thit-ve.ts, PR #243). Khánh 21/12/2026: "La GalBi không bán" —
 * Trang bỏ kiến thức LA Galbi và mọi đoạn chat mẫu gợi ý nó (bản 07/12/2026 bán nó như thịt mát). Trợ lý Trang (Edge
 * Function tro-ly-trang) đọc menu riêng từ database, nên giữ cùng luật ở lớp của mình (giaoDuoc của trang.ts):
 *
 *   1. docMenu (vi, ko) bỏ sản phẩm bao_quan = 'dong_lanh' dù database vẫn cho hiện → khối dữ liệu của lượt không có
 *      tên, khóa gói, giá của nó. Thịt mát vẫn đủ.
 *   2. Câu trả lời của Claude (hay câu cũ trả lại khi bấm đúp) có thẻ hay dòng đơn của gói đông lạnh → trang không nhận
 *      thẻ, không nhận dòng đơn đó; thẻ và dòng đơn dẻ sườn bò (mát) vẫn nhận, thẻ gọi là thịt mát.
 *   3. Lời dặn cố định (vi, ko): không kiến thức, không dòng, không đoạn chat mẫu nào về LA Galbi (trừ dòng bảng tên
 *      khách gọi của tieng-viet-trang.ts); không dòng nào nói cấp đông, rã đông, ngăn đá; có đúng một dòng dặn quán không
 *      giao thịt đông lạnh.
 *   4. Đoạn chat mẫu: số gói vẫn đúng dòng luật "mỗi người 1,5 gói"; mọi tin của Trang qua máy kiểm của hàm (kiemTin).
 *
 * Không gọi Claude thật (Claude giả như test-tro-ly-trang-ham.mjs), không database thật, không mạng.
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const HAM = join(GOC, 'crm', 'supabase', 'functions', 'tro-ly-trang');
const nap = p => import(pathToFileURL(p).href);
const xuLy = await nap(join(HAM, 'xu-ly.ts'));
const trang = await nap(join(HAM, 'trang.ts'));

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRỢ LÝ TRANG: KHÔNG HÀNG ĐÔNG LẠNH, KHÔNG LA GALBI');

const NGUON = 'https://beeftown.vn';
const NGON_NGU = ['vi', 'ko'];

// Menu database trả: một gói đông lạnh (sản phẩm thử) ĐANG BÁN, không tạm hết, giá dễ nhận (177.000) — như database
// vẫn cho hiện; bốn gói thịt mát như trang Mua thịt về từ 21/12/2026.
const MA_DONG = 'thit-thu-dong-lanh';
const dong = (ma, ten, baoQuan, gia, them = {}) => ({
  san_pham_ma: ma, loai: 'thit', don_vi: 'goi', bao_quan: baoQuan, ten, ten_vi: ten, mo_ta: null, cach_dung: null,
  so_gam: 150, gia, tam_het: false, ...them,
});
const MENU = [
  dong('ribeye-with-cap', 'Ribeye with Cap', 'mat', 300000),
  dong('outside-skirt', 'Outside Skirt', 'mat', 210000),
  dong('top-blade', 'Top Blade', 'mat', 165000),
  dong('galbisal', 'Galbisal', 'mat', 190000),
  dong(MA_DONG, 'Thịt thử đông lạnh', 'dong_lanh', 177000),
  dong('kim-chi-cai-thao', 'Kim chi cải thảo', 'giu_lanh', 90000, { loai: 'kim_chi', don_vi: 'hop', so_gam: 500 }),
];
const MA_GIAO_DUOC = MENU.filter(d => d.bao_quan !== 'dong_lanh').map(d => d.san_pham_ma);
const CHU_GOI_DONG = /thit-thu-dong-lanh|Thịt thử|177\.000/i;

function dbGia(moLuot = { duoc: true, luot: 1, lich_su: [], menu: MENU, so_hoc: [] }) {
  const goi = [];
  const rpc = async (ten, thamSo) => {
    goi.push({ ten, thamSo });
    if (ten === 'tro_ly_mo_luot') return { data: moLuot, error: null };
    if (ten === 'tro_ly_ghi_luot') return { data: true, error: null };
    return { data: null, error: { message: 'không có hàm' } };
  };
  return { rpc, goi };
}
function claudeGia(tra) {
  const goi = [];
  const f = async thamSo => {
    goi.push(structuredClone(thamSo));
    return {
      stop_reason: 'end_turn',
      usage: { input_tokens: 40, output_tokens: 120, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
      content: [{ type: 'text', text: JSON.stringify(tra) }],
    };
  };
  return { f, goi };
}
const yc = than => new Request('https://bzf.supabase.co/functions/v1/tro-ly-trang', {
  method: 'POST',
  headers: { 'Content-Type': 'text/plain;charset=UTF-8', Origin: NGUON, 'x-forwarded-for': '192.0.2.10' },
  body: JSON.stringify({ cuoc: crypto.randomUUID(), ma_tin: crypto.randomUUID(), ...than }),
});
const chay = async (req, mt) => { const r = await xuLy.xuLyYeuCau(req, { ghiLog: () => {}, ...mt }); return { r, j: await r.json().catch(() => null) }; };

/** Một câu trả lời "lỡ" có thẻ và dòng đơn của gói đông lạnh, cạnh thẻ và dòng đơn thịt mát (có dẻ sườn bò). */
const traLoiLo = tin => ({
  tin: [tin], the: [MA_DONG, 'ribeye-with-cap', 'galbisal'],
  don: [{ khoa: `${MA_DONG}_150`, so_goi: 2 }, { khoa: 'ribeye-with-cap_150', so_goi: 4 }, { khoa: 'galbisal_150', so_goi: 2 }],
  chot: true, chuyen_nguoi: false, cau_chua_biet: '',
});
const TRA_LOI_LO = { vi: traLoiLo('Dạ em gợi ý đầu thăn ngoại còn nắp ạ.'), ko: traLoiLo('립아이 캡을 추천드려요.') };
const TIN_KHACH = { vi: 'nhà 4 người, thích thịt mềm', ko: '4명인데 부드러운 고기 추천해 주세요' };

// ===========================================================================
await nhom('1 · MENU CỦA TRANG (docMenu) VÀ KHỐI DỮ LIỆU CỦA LƯỢT — vi / ko', async () => {
  ok('Luật một chỗ: trang.ts có giaoDuoc (cùng luật giaoDuoc của web/src/lib/mua-thit-ve.ts)',
     typeof trang.giaoDuoc === 'function' && trang.giaoDuoc('dong_lanh') === false && trang.giaoDuoc('mat') === true && trang.giaoDuoc('giu_lanh') === true);
  for (const nn of NGON_NGU) {
    const menu = trang.docMenu(MENU, nn);
    ok(`HỒI QUY đông lạnh [${nn}]: docMenu không có sản phẩm đông lạnh dù database cho hiện`,
       !menu.some(sp => sp.baoQuan === 'dong_lanh' || sp.ma === MA_DONG), menu.map(sp => `${sp.ma}:${sp.baoQuan}`).join(', '));
    ok(`[${nn}] Thịt mát và kim chi đang bán vẫn đủ`,
       JSON.stringify(menu.map(sp => sp.ma).sort()) === JSON.stringify([...MA_GIAO_DUOC].sort()), menu.map(sp => sp.ma).join(', '));
    const du = trang.duLieuLuot(menu, [], true);
    ok(`HỒI QUY đông lạnh [${nn}]: khối dữ liệu của lượt không có tên, khóa gói, giá của gói đông lạnh; có dẻ sườn bò`,
       !CHU_GOI_DONG.test(du) && !/đông lạnh/i.test(du) && du.includes('ribeye-with-cap_150') && du.includes('galbisal_150'), du);
  }
});

// ===========================================================================
await nhom('2 · CÂU TRẢ LỜI CÓ GÓI ĐÔNG LẠNH KHÔNG THÀNH THẺ HAY DÒNG ĐƠN — vi / ko', async () => {
  for (const nn of NGON_NGU) {
    const c = claudeGia(TRA_LOI_LO[nn]);
    const { r, j } = await chay(yc({ tin: TIN_KHACH[nn], ...(nn === 'ko' ? { nn: 'ko' } : {}) }), { goiClaude: c.f, rpc: dbGia().rpc });
    ok(`[${nn}] Lượt chạy được (200)`, r.status === 200 && j?.ok === true, JSON.stringify(j));
    ok(`HỒI QUY đông lạnh [${nn}]: không thẻ cho gói đông lạnh; thẻ thịt mát và dẻ sườn bò vẫn có`,
       Array.isArray(j?.the) && !j.the.some(t => t.ma === MA_DONG) && j.the.some(t => t.ma === 'ribeye-with-cap') && j.the.some(t => t.ma === 'galbisal'),
       JSON.stringify(j?.the));
    const theLg = j?.the?.find(t => t.ma === 'galbisal');
    ok(`HỒI QUY thịt mát [${nn}]: thẻ dẻ sườn bò là thịt mát, không chữ đông lạnh, cấp đông, rã đông`,
       !!theLg && !/đông|냉동|해동/.test(JSON.stringify(theLg)) && (nn === 'ko' ? theLg.loai === '냉장육' : theLg.loai === 'Thịt mát'),
       JSON.stringify(theLg));
    ok(`HỒI QUY đông lạnh [${nn}]: không dòng đơn cho gói đông lạnh; dòng thịt mát và dẻ sườn bò có tên, không dòng nào tên rỗng`,
       Array.isArray(j?.don) && !j.don.some(d => d.khoa.startsWith(`${MA_DONG}_`))
         && j.don.some(d => d.khoa === 'ribeye-with-cap_150' && d.so_goi === 4) && j.don.some(d => d.khoa === 'galbisal_150' && d.so_goi === 2)
         && j.don.every(d => typeof d.ten === 'string' && d.ten.length > 0), JSON.stringify(j?.don));
    const duLieu = c.goi[0]?.system?.[1]?.text ?? '';
    ok(`HỒI QUY đông lạnh [${nn}]: khối dữ liệu gửi Claude không có gói đông lạnh`,
       duLieu.length > 0 && !CHU_GOI_DONG.test(duLieu), duLieu.slice(0, 400));

    // Bấm đúp: database trả câu cũ (ghi trước khi có luật) — trang dựng lại từ menu hiện tại, vẫn không có gói đông lạnh.
    const cu = { duoc: false, ly_do: 'da_tra_loi', tra_loi: TRA_LOI_LO[nn], menu: MENU };
    const { j: jCu } = await chay(yc({ tin: TIN_KHACH[nn], ...(nn === 'ko' ? { nn: 'ko' } : {}) }), { goiClaude: claudeGia(TRA_LOI_LO[nn]).f, rpc: dbGia(cu).rpc });
    ok(`HỒI QUY đông lạnh [${nn}]: câu cũ trả lại (bấm đúp) cũng không có thẻ, dòng đơn đông lạnh`,
       jCu?.ok === true && !jCu.the.some(t => t.ma === MA_DONG) && !jCu.don.some(d => d.khoa.startsWith(`${MA_DONG}_`)) && jCu.don.length === 2,
       JSON.stringify(jCu));
  }
});

// ===========================================================================
const L = trang.LOI_DAY_CO_DINH;
const DONG = L.split('\n');
const CHU_DONG = /cấp đông|rã đông|ngăn đá|đông lạnh|냉동|해동/i;
const DAN = /không giao thịt đông lạnh/;

await nhom('3 · LỜI DẶN CỐ ĐỊNH (vi / ko): KHÔNG LA GALBI, KHÔNG HÀNG ĐÔNG LẠNH', async () => {
  // Khánh 21/12/2026: "La GalBi không bán". Dòng bảng tên khách gọi ("- LA Galbi → sườn bò cắt ngang ướp sẵn", BANG_TU của
  // tieng-viet-trang.ts) ở lại: nó chỉ dạy cách gọi tên bằng tiếng Việt khi khách gõ, và giữ máy kiểm tiếng Việt.
  ok('PHẦN THỊT (kiến thức của quầy) không còn LA Galbi', !('la-galbi' in trang.PHAN_THIT), Object.keys(trang.PHAN_THIT).join(', '));
  const nhacLaGalbi = DONG.filter(d => /LA ?Galbi|LA갈비|sườn bò cắt ngang|la-galbi|hàng ướp sẵn/i.test(d) && d !== '- LA Galbi → sườn bò cắt ngang ướp sẵn');
  ok('Lời dặn cố định (vi, ko) không dòng nào, không tin mẫu nào nhắc LA Galbi, LA갈비, sườn bò cắt ngang, hàng ướp sẵn (trừ dòng bảng tên)',
     nhacLaGalbi.length === 0, nhacLaGalbi.join(' | '));
  ok('Dòng dẻ sườn bò chưa ướp vẫn còn (không gọi là sườn ướp)', L.includes('Dẻ sườn bò là thịt mát, chưa ướp — không gọi là sườn ướp.'));
  ok('Không mục PHẦN THỊT nào là thịt đông lạnh',
     Object.values(trang.PHAN_THIT).every(p => p.loai !== 'Thịt đông lạnh' && !CHU_DONG.test(JSON.stringify(p))));
  const em = DONG.filter(d => d.startsWith('Em: '));
  ok('HỒI QUY đông lạnh: không tin mẫu nào của Trang (vi, ko) nói đông lạnh, cấp đông, rã đông, ngăn đá',
     em.length >= 15 && em.every(d => !CHU_DONG.test(d)), em.filter(d => CHU_DONG.test(d)).join(' | '));
  ok('Đoạn chat mẫu gia đình có bé (vi) và khách Hàn 4 người (ko) gợi ý 6 gói đầu thăn ngoại còn nắp, không gói khác',
     em.some(d => /6 gói đầu thăn ngoại/.test(d) && /don: ribeye-with-cap_150 6\]/.test(d)) && em.some(d => /립아이 캡 6팩/.test(d) && /don: ribeye-with-cap_150 6\]/.test(d)));
  const dan = DONG.filter(d => DAN.test(d));
  ok('Có đúng một dòng dặn: quán không giao thịt đông lạnh, trang Mua thịt về chỉ có thịt mát và kim chi, không dặn rã đông',
     dan.length === 1 && /chỉ có thịt mát và kim chi/.test(dan[0]) && /không dặn rã đông/.test(dan[0]), dan.join(' | '));
  // Lời dặn gửi Claude không mang tên người hay ngày quyết định (Trang có thể nhắc lại với khách): ghi công để ở chú
  // thích mã. Dựng đúng ba khối system của xu-ly.ts (lời dặn cố định, dữ liệu của lượt, khối ngôn ngữ) cho vi và ko.
  const coTen = NGON_NGU.map(nn => [L, trang.duLieuLuot(trang.docMenu(MENU, nn), [], true), trang.khoiNgonNgu(nn)].join('\n'))
    .flatMap(s => s.split('\n')).filter(d => /Khánh/.test(d));
  ok('Lời dặn dựng cho Claude (vi, ko: lời dặn cố định, dữ liệu của lượt, khối ngôn ngữ) không có tên "Khánh"',
     coTen.length === 0, coTen.join(' | '));
  // Mọi dòng còn chữ đông lạnh, rã đông phải là: dòng dặn ở trên, các dòng chung của tiếng Hàn (bảng từ của quầy 냉동육,
  // dịch đúng dữ liệu) hay luật cấm đổi chữ mẹo nướng — không dòng nào nói một món là hàng đông lạnh.
  const conLai = DONG.filter(d => CHU_DONG.test(d)).filter(d =>
    !DAN.test(d)
    && !/^- Từ của quầy: gói = 팩/.test(d)
    && !/^- Đổi chữ trong mẹo nướng, cách rã đông/.test(d)
    && !/^- PHẦN THỊT, CHUNG, CÁCH TRẢ TIỀN, ĐÃ HỌC THÊM viết bằng tiếng Việt/.test(d));
  ok('HỒI QUY đông lạnh: ngoài các dòng trên, không dòng nào của lời dặn nói đông lạnh, cấp đông, rã đông, ngăn đá',
     conLai.length === 0, conLai.join(' | '));
});

// ===========================================================================
await nhom('4 · ĐOẠN CHAT MẪU: SỐ GÓI ĐÚNG LUẬT, TIN QUA MÁY KIỂM CỦA HÀM', async () => {
  const goiTheoNguoi = n => Math.ceil(n * 1.5);
  // Tách lời dặn thành từng đoạn mẫu ("Mẫu 3 (…):" / "Mẫu tiếng Hàn 1 (…):").
  const mau = [];
  for (const d of DONG) {
    if (/^Mẫu (tiếng Hàn )?\d+ \(/.test(d)) mau.push({ ten: d, dong: [] });
    else if (mau.length && /^(Khách|Em): /.test(d)) mau.at(-1).dong.push(d);
  }
  ok('Tìm thấy các đoạn mẫu tiếng Việt và tiếng Hàn', mau.filter(m => /tiếng Hàn/.test(m.ten)).length >= 4 && mau.length >= 16, String(mau.length));
  for (const m of mau) {
    const ko = /tiếng Hàn/.test(m.ten);
    let nguoi = 0;
    for (const d of m.dong) {
      if (d.startsWith('Khách: ')) { nguoi = Math.max(nguoi, trang.soNguoiKhachNoi(d.slice(7))); continue; }
      const json = d.match(/\[([^\]]*)\]\s*$/)?.[1] ?? '';
      const chu = d.slice(4).replace(/\s*\[[^\]]*\]$/, '').split('||');
      const k = trang.kiemTin(chu, ko ? 'ko' : 'vi');
      ok(`${m.ten} — "${chu[0].slice(0, 40)}…": qua máy kiểm của hàm (không chữ nước ngoài, không chữ cấm)`,
         k.ngoai.length === 0 && k.cam.length === 0, JSON.stringify(k));
      const don = json.match(/don: ([^;\]]*)/)?.[1];
      if (don && nguoi > 0 && nguoi < 9) {
        const tong = don.split(',').reduce((s, x) => s + Number(x.trim().split(/\s+/)[1] ?? 0), 0);
        ok(`${m.ten}: ${nguoi} người → ${goiTheoNguoi(nguoi)} gói theo dòng luật, "don" ghi ${tong}`, tong === goiTheoNguoi(nguoi));
        ok(`${m.ten}: mọi khóa gói trong "don" là phần thịt mát của quầy`,
           don.split(',').every(x => { const khoa = x.trim().split(/\s+/)[0]; return trang.PHAN_THIT[khoa.slice(0, khoa.lastIndexOf('_'))]?.loai === 'Thịt mát'; }), don);
      }
    }
  }
});

process.exit(ketThuc('Trợ lý Trang: không hàng đông lạnh, không LA Galbi'));
