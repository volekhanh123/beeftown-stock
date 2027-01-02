/**
 * BEEFTOWN — MUA THỊT VỀ KHÔNG GIAO THỊT ĐÔNG LẠNH (web/src/lib/mua-thit-ve.ts, dat-hang-mua-thit.ts)
 * ================================================================================================
 *
 *     node test/test-mua-thit-khong-giao-dong-lanh.mjs
 *
 * Khánh 07/12/2026: "Quên đấy chúng tôi không giao thịt đông lạnh nhé". Trang Mua thịt về là trang giao tận nơi (trả
 * trước qua VNPay), nên một sản phẩm bán lẻ lưu `bao_quan = 'dong_lanh'` và đang bán KHÔNG được liệt kê, không được
 * đặt. Kiểm thử tái hiện lỗi (đỏ trên main 9a9220a): database PGlite thật có một gói thịt mát, một hộp kim chi và một
 * gói đông lạnh bịa ("Thịt thử đông lạnh", không phải hàng của quán), cả ba Đang bán, giá đã chốt, công tắc bật — rồi
 * đọc qua đúng các hàm trang công khai dùng. Outside Skirt (thịt mát, có mục diềm thăn bò ở trang Các phần thịt bò) lên
 * trang, có link, đặt được — nó thay gói LA Galbi của bản 07/12/2026 (Khánh 21/12/2026: "La GalBi không bán").
 *
 *   1. Trang vi / en / ko: không sản phẩm đông lạnh, không nhóm (nên không nút lọc) "Thịt đông lạnh", không JSON-LD
 *      Product cho nó, trang Các phần thịt bò không trỏ tới gói đó, không câu hỏi "Bảo quản thịt đông lạnh"; thịt mát và
 *      kim chi đang bán vẫn đủ. Kho, cân, màn nội bộ không đổi: database vẫn trả dòng đông lạnh.
 *   2. Đơn POST có gói đông lạnh: bị từ chối đúng câu của gói không còn bán (ba thứ tiếng), không dòng đơn, không đường
 *      dẫn VNPay; đơn chỉ có thịt mát vẫn đi tiếp sang VNPay.
 *   3. mat-mang: không đọc được menu khi đặt → "CHƯA được ghi nhận", không gọi tao_don_mua_thit.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, taoClientPg, maGui, UID } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC, 'web', 'src');
const nap = f => import(pathToFileURL(join(WEB, 'lib', f)).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — MUA THỊT VỀ KHÔNG GIAO THỊT ĐÔNG LẠNH');
const MTV = await nap('mua-thit-ve.ts');
const XL = await nap('xu-ly-form.ts');
const DH = await nap('dat-hang-mua-thit.ts');
const V = await nap('vnpay.ts');

const NGON_NGU = ['vi', 'en', 'ko'];
const DUONG = { vi: '/mua-thit-ve', en: '/en/buy-meat', ko: '/ko/buy-meat' };
const VNPAY_TRANG = {
  cauHinh: {
    maTmn: 'BTWEB001', khoaBiMat: 'KHOABIMATTHU0123456789ABCDEFGHIJ', email: 'may-vnpay@beeftown.test',
    matKhau: 'mat-khau-may-dai-12345', ipIpn: [...V.IP_IPN_THU], moiTruong: 'thu', cong: V.CONG_VNPAY_THU,
  },
  duongVe: 'https://beeftown.vn/mua-thit-ve/ket-qua',
};

// ---------------------------------------------------------------------------
// Database: thịt mát (có Outside Skirt), kim chi, Thịt thử đông lạnh (bịa) — Đang bán, giá đã chốt; một gói sẽ ngừng bán để
// lấy câu mẫu
// ---------------------------------------------------------------------------
const { db, duoi, duoiAnon } = await dungDatabase();
const anon = (await taoClientPg({ db, duoi, duoiAnon }))('anon');
const goi = async (uid, sql, p = []) => {
  const r = await (uid === 'anon' ? duoiAnon(sql, p) : duoi(uid, sql, p));
  return { ...r, kq: r.rows?.[0]?.r };
};
const nghi = () => new Promise(xong => setTimeout(xong, 3));
const doc = async id => (await goi(UID.chu, `select ban_le_danh_sach(null, $1) as r`, [id])).kq?.[0];
async function luu(id, duLieu) {
  await nghi();
  const sp = await doc(id);
  const r = await goi(UID.chu, `select ban_le_luu_san_pham($1, $2::timestamptz, $3::jsonb) as r`, [id, sp.updated_at, JSON.stringify(duLieu)]);
  if (r.loi || r.kq?.ok !== true) throw new Error(`không lưu được ${sp?.ma}: ${r.loi ?? JSON.stringify(r.kq)}`);
}
async function chot(id) {
  await nghi();
  const sp = await doc(id);
  const r = await goi(UID.chu, `select ban_le_chot_gia($1, $2::timestamptz, $3::jsonb) as r`, [id, sp.updated_at, JSON.stringify(sp.gia_de_chot)]);
  if (r.loi || r.kq?.ok !== true) throw new Error(`không chốt được giá: ${r.loi ?? JSON.stringify(r.kq)}`);
}
async function sanPham(ma, ten, baoQuan, thuTu, loai = 'thit') {
  const cach = loai === 'kim_chi' ? 'theo_hop' : 'theo_can';
  const t = await goi(UID.chu, `select ban_le_tao_san_pham($1, $2, $3, $4, $5) as r`, [maGui(), ma, ten, loai, cach]);
  if (t.loi || !t.kq?.id) throw new Error(`không tạo được ${ma}: ${t.loi}`);
  if (loai === 'kim_chi') {
    await luu(t.kq.id, { trang_thai: 'dang_ban', thu_tu: thuTu, goi: [{ so_gam: 500, gia_rieng: 79000 }] });
  } else {
    const { rows: [mh] } = await db.query(
      `insert into kho_mat_hang (ma, ten, loai, dem_goi, gia_ban_kg) values ($1, $1, 'phan_cat', false, 900000) returning id`, [ma.toUpperCase()]);
    await luu(t.kq.id, { mat_hang_id: mh.id, trang_thai: 'dang_ban', thu_tu: thuTu, bao_quan: baoQuan });
  }
  await chot(t.kq.id);
  return t.kq.id;
}

await sanPham('ribeye-with-cap', 'Ribeye with Cap', 'mat', 1);
await sanPham('thit-thu-dong-lanh', 'Thịt thử đông lạnh', 'dong_lanh', 2);
await sanPham('kim-chi-cai-thao', 'Kim chi cải thảo', null, 3, 'kim_chi');
const idNgung = await sanPham('thit-ngung', 'Top Blade', 'giu_lanh', 4);
await sanPham('outside-skirt', 'Outside Skirt', 'mat', 5);
await goi(UID.chu, `select dat_noi_dung('hien_mua_thit_ve', p_bool := true, p_cong_bo := true) as r`);
// Chủ đã công bố câu hỏi đáp bảo quản đông lạnh: trang vẫn không được hiện nó.
await goi(UID.chu, `select dat_noi_dung('mua_thit_bao_quan_dong_lanh', p_text := 'Rã đông trong ngăn mát.', p_cong_bo := true) as r`);

const { rows: dongDb } = await duoiAnon(`select * from mua_thit_ve_cong_khai('vi', 'q1')`);
const giaCua = ma => { const d = dongDb.find(x => x.san_pham_ma === ma); return d ? { khoa: `${ma}_${d.so_gam}`, gia: Number(d.gia) } : null; };
const DONG = giaCua('thit-thu-dong-lanh');
const SKIRT = giaCua('outside-skirt');
const RIBEYE = giaCua('ribeye-with-cap');
const NGUNG = giaCua('thit-ngung');

let thuTu = 0;
function formDon(goiDat) {
  const f = new URLSearchParams({
    ma_gui: maGui(), ho_ten: 'Lê Thị Mai', sdt: `09${String(40000000 + ++thuTu).slice(-8)}`, dia_chi: '7 Pasteur, phường Sài Gòn', dong_y: 'co',
  });
  for (const g of goiDat) { f.set(g.khoa, '1'); f.set(`gia_${g.khoa}`, String(g.gia)); }
  return f;
}
const yeuCau = (body, duong) => new Request(`https://beeftown.vn${duong}`, {
  method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': `203.0.113.${++thuTu % 250 + 1}` },
});
const demDon = async () => Number((await db.query(`select count(*) n from don_mua_thit`)).rows[0].n);
const demLanTra = async () => Number((await db.query(`select count(*) n from thanh_toan_vnpay_web`)).rows[0].n);

// ===========================================================================
await nhom('0 · DỰNG DỮ LIỆU: database vẫn bán gói đông lạnh (kho, cân, màn nội bộ không đổi)', async () => {
  ok('mua_thit_ve_cong_khai vẫn trả dòng Thịt thử đông lạnh bao_quan = dong_lanh (luật nằm ở web, không ở database)',
     dongDb.some(d => d.san_pham_ma === 'thit-thu-dong-lanh' && d.bao_quan === 'dong_lanh'), JSON.stringify(dongDb.map(d => d.san_pham_ma)));
  ok('Outside Skirt là thịt mát trong database thử: dòng bao_quan = mat', dongDb.some(d => d.san_pham_ma === 'outside-skirt' && d.bao_quan === 'mat'));
  ok('Có đủ gói thịt mát, Outside Skirt, gói đông lạnh và gói sẽ ngừng bán để đặt thử', !!DONG && !!SKIRT && !!RIBEYE && !!NGUNG);
});

// ===========================================================================
await nhom('1 · TRANG CÔNG KHAI vi / en / ko KHÔNG LIỆT KÊ HÀNG ĐÔNG LẠNH', async () => {
  for (const nn of NGON_NGU) {
    const menu = await MTV.docMuaThitVe(nn, anon);
    const tt = MTV.trangThaiMuaThit(true, menu);
    ok(`[${nn}] HỒI QUY đông lạnh: sản phẩm đông lạnh đang bán không có trong danh sách gói của trang`,
       menu.tinhTrang === 'co' && !menu.sanPham.some(sp => sp.ma === 'thit-thu-dong-lanh' || sp.baoQuan === 'dong_lanh'),
       menu.sanPham.map(sp => `${sp.ma}:${sp.baoQuan}`).join(', '));
    ok(`[${nn}] Thịt mát (có Outside Skirt), giữ lạnh và kim chi đang bán vẫn đủ trên trang`,
       ['ribeye-with-cap', 'outside-skirt', 'kim-chi-cai-thao', 'thit-ngung'].every(ma => menu.sanPham.some(sp => sp.ma === ma)) && tt === 'mo');
    ok(`[${nn}] HỒI QUY đông lạnh: không nhóm, không nút lọc "Thịt đông lạnh" (nút lọc dựng từ menu.nhom)`,
       menu.nhom.every(n => n.loai !== 'dong_lanh' && n.sanPham.every(sp => sp.baoQuan !== 'dong_lanh')),
       menu.nhom.map(n => n.loai).join(', '));
    const json = MTV.sanPhamJsonLd(menu, tt, 'Beeftown', nn,
      { goc: 'https://beeftown.vn', duongTrang: DUONG[nn], duongDoiTra: '/doi-tra-hoan-tien', phiGiaoDaGom: true });
    const sku = (json?.['@graph'] ?? []).map(p => p.sku);
    ok(`[${nn}] HỒI QUY đông lạnh: JSON-LD không có Product cho gói đông lạnh, vẫn có thịt mát và Outside Skirt`,
       !sku.includes('thit-thu-dong-lanh') && sku.includes('ribeye-with-cap') && sku.includes('outside-skirt'), sku.join(', '));
    const lienKet = MTV.duongGoiTheoPhan(menu, tt, nn);
    ok(`[${nn}] HỒI QUY đông lạnh: trang Các phần thịt bò không trỏ tới gói đông lạnh, vẫn trỏ tới gói thịt mát; diềm thăn bò trỏ tới gói Outside Skirt`,
       !Object.values(lienKet).some(u => u.includes('goi-thit-thu-dong-lanh')) && 'dau-than-ngoai' in lienKet
         && lienKet['diem-than']?.endsWith('#goi-outside-skirt'),
       JSON.stringify(lienKet));
  }
  const trang = readFileSync(join(WEB, 'components', 'TrangMuaThitVe.astro'), 'utf8');
  ok('HỒI QUY đông lạnh: trang Mua thịt về không còn câu hỏi bảo quản thịt đông lạnh (dù chủ đã công bố câu trả lời)',
     !trang.includes('mua_thit_bao_quan_dong_lanh') && !/Bảo quản thịt đông lạnh|store frozen beef|냉동 소고기는/.test(trang));
  ok('Trang Mua thịt về không còn nhãn nhóm "Thịt đông lạnh" / "Frozen beef" / "냉동 소고기"',
     !/Thịt đông lạnh|Frozen beef|냉동 소고기/.test(trang));
});

// ===========================================================================
await nhom('2 · ĐƠN CÓ GÓI ĐÔNG LẠNH BỊ TỪ CHỐI NHƯ GÓI KHÔNG CÒN BÁN', async () => {
  await luu(idNgung, { trang_thai: 'tam_ngung' });
  for (const nn of NGON_NGU) {
    const ngung = await XL.luotDatHang(yeuCau(formDon([NGUNG]), DUONG[nn]), anon, DUONG[nn], nn, VNPAY_TRANG);
    const truoc = { don: await demDon(), tra: await demLanTra() };
    const l = await XL.luotDatHang(yeuCau(formDon([DONG]), DUONG[nn]), anon, DUONG[nn], nn, VNPAY_TRANG);
    ok(`[${nn}] Câu mẫu: gói đã ngừng bán bị database từ chối`, ngung.ketQua.ok === false && !!ngung.ketQua.loi, ngung.ketQua.loi ?? '');
    ok(`[${nn}] HỒI QUY đông lạnh: đơn có gói đông lạnh bị từ chối đúng câu của gói không còn bán`,
       l.ketQua.ok === false && l.ketQua.loi === ngung.ketQua.loi && l.ketQua.khongChac !== true, l.ketQua.loi ?? JSON.stringify(l.ketQua));
    ok(`[${nn}] HỒI QUY đông lạnh: không dòng đơn, không lần trả, không đường dẫn VNPay`,
       await demDon() === truoc.don && await demLanTra() === truoc.tra && !l.sangVnpay && !l.traVnpay && !/vnpay/i.test(l.ve),
       `${l.ve}`);
    const tron = await XL.luotDatHang(yeuCau(formDon([RIBEYE, DONG]), DUONG[nn]), anon, DUONG[nn], nn, VNPAY_TRANG);
    ok(`[${nn}] Giỏ có cả thịt mát lẫn đông lạnh: cũng bị từ chối, không ghi gì`,
       tron.ketQua.ok === false && tron.ketQua.loi === ngung.ketQua.loi && await demDon() === truoc.don && !tron.sangVnpay);
  }
  const mat = await XL.luotDatHang(yeuCau(formDon([RIBEYE]), DUONG.vi), anon, DUONG.vi, 'vi', VNPAY_TRANG);
  ok('Đơn chỉ có thịt mát vẫn được ghi và sang VNPay', mat.ketQua.ok === true && mat.sangVnpay === true && /vnpay/i.test(mat.ve),
     JSON.stringify(mat.ketQua));
  const skirt = await XL.luotDatHang(yeuCau(formDon([SKIRT]), DUONG.vi), anon, DUONG.vi, 'vi', VNPAY_TRANG);
  ok('Đơn có Outside Skirt (thịt mát) được ghi và sang VNPay', skirt.ketQua.ok === true && skirt.sangVnpay === true && /vnpay/i.test(skirt.ve),
     JSON.stringify(skirt.ketQua));
});

// ===========================================================================
await nhom('3 · MẤT MẠNG KHI ĐỌC MENU LÚC ĐẶT (mat-mang)', async () => {
  for (const [ten, hong] of [
    ['ném lỗi mạng', async () => { throw new TypeError('fetch failed'); }],
    ['database trả 500', async () => ({ data: null, error: { message: 'internal error', code: 'XX000' } })],
  ]) {
    const goiDb = [];
    const client = { rpc: (h, t) => { goiDb.push(h); return h === 'mua_thit_ve_cong_khai' ? hong() : anon.rpc(h, t); } };
    const truoc = await demDon();
    const cu = console.error; console.error = () => {};
    let kq;
    try { kq = await DH.guiDonMuaThit(client, DH.docDonGui(formDon([RIBEYE])), null, 'vi'); } finally { console.error = cu; }
    ok(`Đọc menu ${ten}: "CHƯA được ghi nhận", không gọi tao_don_mua_thit, không dòng đơn`,
       kq.ok === false && kq.cau === DH.CAU_DAT_HANG.chuaGhi.vi && !goiDb.includes('tao_don_mua_thit') && await demDon() === truoc,
       `${kq.cau} · ${goiDb.join(', ')}`);
  }
});

await nhom('4 · GHI CHÚ CHO NHÂN VIÊN Ở /noi-bo/ban-le (vi / en)', async () => {
  const BL = await nap('ban-le-noi-bo.ts');
  const g = BL.GHI_CHU_DONG_LANH;
  ok('GHI_CHU_DONG_LANH có đủ vi và en: sản phẩm đông lạnh không hiện ở trang Mua thịt về vì quán không giao thịt đông lạnh',
     g?.vi === 'Sản phẩm đông lạnh không hiện ở trang Mua thịt về vì quán không giao thịt đông lạnh.'
       && g?.en === 'Frozen products are not shown on the Take home page because we do not deliver frozen meat.',
     JSON.stringify(g));
  ok('Loại bảo quản đông lạnh vẫn có ở màn nội bộ (chọn được, tên vi / en)', BL.TEN_BAO_QUAN.dong_lanh?.vi === 'Đông lạnh' && BL.TEN_BAO_QUAN.dong_lanh?.en === 'Frozen');
  const sua = readFileSync(join(WEB, 'pages', 'noi-bo', 'ban-le', '[id].astro'), 'utf8');
  const ds = readFileSync(join(WEB, 'pages', 'noi-bo', 'ban-le', 'index.astro'), 'utf8');
  ok('Trang sửa sản phẩm: dòng ghi chú nằm ngay trong ô Bảo quản, theo thứ tiếng của nhân viên',
     /<span>\{t\.baoQuan\}<\/span>\s*<small data-ghi-chu-dong-lanh>\{GHI_CHU_DONG_LANH\[nn\]\}<\/small>\s*<select name="bao_quan">/.test(sua));
  ok('Danh sách sản phẩm: sản phẩm đông lạnh có dòng ghi chú ngay dưới dòng bảo quản',
     /\{TEN_BAO_QUAN\[sp\.bao_quan\][^\n]*\n\s*\{sp\.bao_quan === 'dong_lanh' && <p class="bl-phu" data-ghi-chu-dong-lanh>\{GHI_CHU_DONG_LANH\[nn\]\}<\/p>\}/.test(ds));
});

await nhom('5 · CÂU TĨNH: CHÍNH SÁCH BÁN HÀNG KHÔNG CÒN NÓI BÁN THỊT ĐÔNG LẠNH QUA WEB', async () => {
  const cs = readFileSync(join(WEB, 'lib', 'chinh-sach.ts'), 'utf8');
  ok('vi: đúng câu "Hàng bán qua web: thịt bò mát và kim chi cải thảo hộp 500 g."; không còn câu cũ',
     cs.includes("'Hàng bán qua web: thịt bò mát và kim chi cải thảo hộp 500 g.'") && !/thịt bò đông lạnh và kim chi/.test(cs));
  ok('en / ko: không còn frozen beef / 냉동 소고기 trong câu hàng bán qua web',
     cs.includes("'Sold on the website: chilled beef and napa cabbage kimchi in 500 g boxes.'")
       && cs.includes("'웹사이트에서 판매하는 상품은 냉장 소고기, 500 g 통 배추김치예요.'") && !/frozen beef/.test(cs) && !/냉동 소고기/.test(cs));
});

process.exit(ketThuc('Mua thịt về không liệt kê và không nhận đơn hàng đông lạnh'));
