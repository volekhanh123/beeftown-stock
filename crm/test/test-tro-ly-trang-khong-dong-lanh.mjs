/**
 * BEEFTOWN — TRỢ LÝ TRANG KHÔNG GỢI Ý VÀ KHÔNG CHO VÀO ĐƠN HÀNG ĐÔNG LẠNH
 * =======================================================================
 *
 *     node test/test-tro-ly-trang-khong-dong-lanh.mjs
 *
 * Khánh 07/12/2026: "Quên đấy chúng tôi không giao thịt đông lạnh nhé". Trang Mua thịt về giao tận nơi nên không liệt
 * kê hàng đông lạnh (luật giaoDuoc của web/src/lib/mua-thit-ve.ts). Trợ lý Trang (Edge Function tro-ly-trang) đọc menu
 * riêng từ database, nên giữ cùng luật ở lớp của mình (giaoDuoc của trang.ts — function không import được mã web):
 *
 *   1. docMenu (vi, ko) bỏ sản phẩm bao_quan = 'dong_lanh' dù database vẫn cho hiện → khối dữ liệu của lượt không có
 *      tên, khóa gói, giá của nó.
 *   2. Câu trả lời của Claude (hay câu cũ trả lại khi bấm đúp) có thẻ hay dòng đơn của gói đông lạnh → trang không nhận
 *      thẻ, không nhận dòng đơn đó.
 *   3. Lời dặn cố định (vi, ko): không dòng nào, không đoạn chat mẫu nào gợi ý, tính số gói hay cho vào đơn LA Galbi;
 *      có một dòng dặn quán không giao thịt đông lạnh và nói gì khi khách hỏi; không dòng nào nói nhà hàng có bán.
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

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — TRỢ LÝ TRANG KHÔNG GỢI Ý, KHÔNG CHO VÀO ĐƠN HÀNG ĐÔNG LẠNH');

const NGUON = 'https://beeftown.vn';
const NGON_NGU = ['vi', 'ko'];

// Menu database trả: gói LA Galbi đông lạnh ĐANG BÁN, không tạm hết, giá dễ nhận (177.000) — như database thật vẫn trả.
const dong = (ma, ten, baoQuan, gia, them = {}) => ({
  san_pham_ma: ma, loai: 'thit', don_vi: 'goi', bao_quan: baoQuan, ten, ten_vi: ten, mo_ta: null, cach_dung: null,
  so_gam: 150, gia, tam_het: false, ...them,
});
const MENU = [
  dong('ribeye-with-cap', 'Ribeye with Cap', 'mat', 300000),
  dong('outside-skirt', 'Outside Skirt', 'mat', 210000),
  dong('top-blade', 'Top Blade', 'mat', 165000),
  dong('galbisal', 'Galbisal', 'mat', 190000),
  dong('la-galbi', 'LA Galbi', 'dong_lanh', 177000),
  dong('kim-chi-cai-thao', 'Kim chi cải thảo', 'giu_lanh', 90000, { loai: 'kim_chi', don_vi: 'hop', so_gam: 500 }),
];
const MA_GIAO_DUOC = MENU.filter(d => d.bao_quan !== 'dong_lanh').map(d => d.san_pham_ma);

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

/** Một câu trả lời "lỡ" có thẻ và dòng đơn của gói đông lạnh, cạnh thẻ và dòng đơn thịt mát. */
const TRA_LOI_LO = {
  vi: { tin: ['Dạ em gợi ý đầu thăn ngoại còn nắp ạ.'], the: ['la-galbi', 'ribeye-with-cap'],
        don: [{ khoa: 'la-galbi_150', so_goi: 2 }, { khoa: 'ribeye-with-cap_150', so_goi: 4 }], chot: true, chuyen_nguoi: false, cau_chua_biet: '' },
  ko: { tin: ['립아이 캡을 추천드려요.'], the: ['la-galbi', 'ribeye-with-cap'],
        don: [{ khoa: 'la-galbi_150', so_goi: 2 }, { khoa: 'ribeye-with-cap_150', so_goi: 4 }], chot: true, chuyen_nguoi: false, cau_chua_biet: '' },
};
const TIN_KHACH = { vi: 'nhà 4 người, thích thịt mềm', ko: '4명인데 부드러운 고기 추천해 주세요' };

// ===========================================================================
await nhom('1 · MENU CỦA TRANG (docMenu) VÀ KHỐI DỮ LIỆU CỦA LƯỢT — vi / ko', async () => {
  ok('Luật một chỗ: trang.ts có giaoDuoc (cùng luật giaoDuoc của web/src/lib/mua-thit-ve.ts)',
     typeof trang.giaoDuoc === 'function' && trang.giaoDuoc('dong_lanh') === false && trang.giaoDuoc('mat') === true && trang.giaoDuoc('giu_lanh') === true);
  for (const nn of NGON_NGU) {
    const menu = trang.docMenu(MENU, nn);
    ok(`HỒI QUY đông lạnh [${nn}]: docMenu không có sản phẩm đông lạnh dù database cho hiện`,
       !menu.some(sp => sp.baoQuan === 'dong_lanh' || sp.ma === 'la-galbi'), menu.map(sp => `${sp.ma}:${sp.baoQuan}`).join(', '));
    ok(`[${nn}] Thịt mát và kim chi đang bán vẫn đủ`,
       JSON.stringify(menu.map(sp => sp.ma).sort()) === JSON.stringify([...MA_GIAO_DUOC].sort()), menu.map(sp => sp.ma).join(', '));
    const du = trang.duLieuLuot(menu, [], true);
    ok(`HỒI QUY đông lạnh [${nn}]: khối dữ liệu của lượt không có tên, khóa gói, giá của gói đông lạnh`,
       !/la-galbi|LA Galbi|LA갈비|cắt ngang|177\.000|đông lạnh/i.test(du) && du.includes('ribeye-with-cap_150'), du);
  }
});

// ===========================================================================
await nhom('2 · CÂU TRẢ LỜI CÓ GÓI ĐÔNG LẠNH KHÔNG THÀNH THẺ HAY DÒNG ĐƠN — vi / ko', async () => {
  for (const nn of NGON_NGU) {
    const c = claudeGia(TRA_LOI_LO[nn]);
    const { r, j } = await chay(yc({ tin: TIN_KHACH[nn], ...(nn === 'ko' ? { nn: 'ko' } : {}) }), { goiClaude: c.f, rpc: dbGia().rpc });
    ok(`[${nn}] Lượt chạy được (200)`, r.status === 200 && j?.ok === true, JSON.stringify(j));
    ok(`HỒI QUY đông lạnh [${nn}]: không thẻ cho gói đông lạnh; thẻ thịt mát vẫn có`,
       Array.isArray(j?.the) && !j.the.some(t => t.ma === 'la-galbi') && j.the.some(t => t.ma === 'ribeye-with-cap'), JSON.stringify(j?.the));
    ok(`HỒI QUY đông lạnh [${nn}]: không dòng đơn cho gói đông lạnh; dòng thịt mát có tên, không dòng nào tên rỗng`,
       Array.isArray(j?.don) && !j.don.some(d => /^la-galbi_/.test(d.khoa)) && j.don.some(d => d.khoa === 'ribeye-with-cap_150' && d.so_goi === 4)
         && j.don.every(d => typeof d.ten === 'string' && d.ten.length > 0), JSON.stringify(j?.don));
    const duLieu = c.goi[0]?.system?.[1]?.text ?? '';
    ok(`HỒI QUY đông lạnh [${nn}]: khối dữ liệu gửi Claude không có gói đông lạnh`,
       duLieu.length > 0 && !/la-galbi|LA Galbi|177\.000/.test(duLieu), duLieu.slice(0, 400));

    // Bấm đúp: database trả câu cũ (ghi trước khi có luật) — trang dựng lại từ menu hiện tại, vẫn không có gói đông lạnh.
    const cu = { duoc: false, ly_do: 'da_tra_loi', tra_loi: TRA_LOI_LO[nn], menu: MENU };
    const { j: jCu } = await chay(yc({ tin: TIN_KHACH[nn], ...(nn === 'ko' ? { nn: 'ko' } : {}) }), { goiClaude: claudeGia(TRA_LOI_LO[nn]).f, rpc: dbGia(cu).rpc });
    ok(`HỒI QUY đông lạnh [${nn}]: câu cũ trả lại (bấm đúp) cũng không có thẻ, dòng đơn đông lạnh`,
       jCu?.ok === true && !jCu.the.some(t => t.ma === 'la-galbi') && !jCu.don.some(d => /^la-galbi_/.test(d.khoa)) && jCu.don.length === 1, JSON.stringify(jCu));
  }
});

// ===========================================================================
const L = trang.LOI_DAY_CO_DINH;
const DONG = L.split('\n');
const CHU_DONG = /LA\s*Galbi|LA갈비|la-galbi|cắt ngang ướp|sườn bò ướp|sườn ướp|양념된\s*LA|đông lạnh|냉동|cấp đông|ướp sẵn/i;

await nhom('3 · LỜI DẶN CỐ ĐỊNH (vi / ko): KHÔNG GỢI Ý, KHÔNG ĐẾM, KHÔNG CHO VÀO ĐƠN HÀNG ĐÔNG LẠNH', async () => {
  ok('HỒI QUY đông lạnh: lời dặn không có mã la-galbi (Claude không thể ghi nó vào "the" hay "don" theo lời dặn)', !/la-galbi/.test(L));
  ok('HỒI QUY đông lạnh: PHẦN THỊT (kiến thức của quầy) không có mục LA Galbi, không mục nào là thịt đông lạnh',
     !('la-galbi' in trang.PHAN_THIT) && Object.values(trang.PHAN_THIT).every(p => p.loai !== 'Thịt đông lạnh'));
  const em = DONG.filter(d => d.startsWith('Em: '));
  ok('HỒI QUY đông lạnh: không tin mẫu nào của Trang (vi, ko) nhắc LA Galbi, sườn ướp, hàng đông lạnh',
     em.length >= 15 && em.every(d => !CHU_DONG.test(d)), em.filter(d => CHU_DONG.test(d)).join(' | '));
  ok('HỒI QUY đông lạnh: không dòng nào còn nói hàng ướp sẵn là sườn bò cắt ngang (cấp đông) để bán',
     !/Hàng ướp sẵn chỉ có/.test(L));
  const dan = DONG.filter(d => /không giao thịt đông lạnh/.test(d));
  ok('Có đúng một dòng dặn: quán không giao thịt đông lạnh, khách hỏi LA Galbi / LA갈비 / sườn ướp / thịt đông lạnh thì nói trang Mua thịt về không có, rồi gợi ý từ THỰC ĐƠN ĐANG BÁN',
     dan.length === 1 && /LA Galbi/.test(dan[0]) && /LA갈비/.test(dan[0]) && /Mua thịt về không có/.test(dan[0]) && /THỰC ĐƠN ĐANG BÁN/.test(dan[0]), dan.join(' | '));
  ok('Dòng dặn không hứa gì về nhà hàng: không nói nhà hàng có bán, cũng không nói đã ngừng bán',
     dan.length === 1 && /không nói nhà hàng có hay không bán/.test(dan[0]));
  // Mọi dòng còn nhắc chữ đông lạnh / LA Galbi phải là: dòng dặn ở trên, bảng từ (khách nói → em nói), dòng tên tiếng Hàn
  // khách gõ, danh sách chữ La-tinh được giữ trong câu tiếng Hàn, hay bảng từ của quầy tiếng Hàn (냉동육) — không dòng
  // nào khác (gợi ý, đếm gói, cho vào đơn).
  const conLai = DONG.filter(d => CHU_DONG.test(d)).filter(d =>
    !/không giao thịt đông lạnh/.test(d)
    && !/^- LA Galbi → /.test(d)
    && !/^- Khách gõ tên tiếng Hàn:/.test(d)
    && !/Chữ La-tinh chỉ được:/.test(d)
    && !/^- Từ của quầy: gói = 팩/.test(d)
    && !/^- Đổi chữ trong mẹo nướng, cách rã đông/.test(d));
  ok('HỒI QUY đông lạnh: ngoài các dòng trên, không dòng nào của lời dặn nhắc LA Galbi, sườn ướp hay hàng đông lạnh',
     conLai.length === 0, conLai.join(' | '));
  // Dòng dặn ở trên CẤM nói "đã ngừng bán" (nên có chữ đó); mọi dòng khác không được nói nhà hàng có bán hay đã ngừng bán.
  ok('Ngoài dòng dặn, không dòng nào nói LA Galbi bán ở nhà hàng, tại quầy, hay đã ngừng bán',
     !DONG.filter(d => !/không giao thịt đông lạnh/.test(d))
       .some(d => /LA Galbi|LA갈비/.test(d) && /(bán|có) (ở|tại) (quán|quầy|nhà hàng)|ngừng bán|không bán nữa|매장에서 (팔|판매)/.test(d)));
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
        ok(`${m.ten}: mọi khóa gói trong "don" là phần thịt của quầy (không gói đông lạnh)`,
           don.split(',').every(x => { const khoa = x.trim().split(/\s+/)[0]; return khoa.slice(0, khoa.lastIndexOf('_')) in trang.PHAN_THIT; }), don);
      }
    }
  }
});

process.exit(ketThuc('Trợ lý Trang không gợi ý và không cho vào đơn hàng đông lạnh'));
