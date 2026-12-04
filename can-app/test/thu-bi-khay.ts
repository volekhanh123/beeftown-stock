/**
 * Kiểm thử Beeftown Cân 2.18 — bì khay đặt sẵn (cột 7 của dòng PLU, kg 3 số lẻ). Không cần cân thật, không cần kho thật:
 *   1. đổi gam ↔ cột 7 ("2,2" = 0,020 kg) như phần mềm của hãng;
 *   2. kế hoạch gửi: bì khác → "sửa", bằng → "giữ", hàng mới mang bì, không quản bì → cột 7 y nguyên, cờ trọng lượng cố định /
 *      bì % → không ghi bì và báo, bì sai → báo và giữ bì trên cân; đổi giá giữ nguyên byte cột 7;
 *   3. cài bì (bi-khay.json): mặc định 20 g, bì riêng theo món (cả ô mã "#" và mã giảm "~G"), số sai không lưu, nhân viên quầy
 *      không sửa được, file nằm ở thư mục dữ liệu (BEEFTOWN_CAN_DU_LIEU khi kiểm thử — không bao giờ Tài liệu thật);
 *   4. với cân giả hai chiều: bấm Gửi ghi bì và đọc lại so cả bì; tự gửi không đổi bì (chỉ nhắc); đổi giá giữ bì; đặt 0 g
 *      rồi Gửi là gỡ bì; cân bỏ qua bì thì báo rõ;
 *   5. máy chủ (/api/bi-khay), trang, hướng dẫn.
 *
 *     cd can-app && npx bun test/thu-bi-khay.ts
 *
 * test/thu.ts gọi `thuBiKhay(ok, …)`.
 */
import * as fs from 'node:fs';
import * as net from 'node:net';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  BI_KHAY_MAC_DINH_G, UngDung, biCuaHang, biSaiDonVi, chuanBiKhay, docPluDocLai, duongDanMacDinh, ganBiKhay, kiemDoiSangGam,
  maMonCuaDong, quyenCuaVai, soPluVuaGui, type DanhMucKho, type NguoiDung,
} from '../src/nghiep-vu.ts';
import { ghepFileUsb } from '../src/giao-thuc.ts';
import { moMayChu } from '../src/may-chu.ts';
import { docThongSo } from '../src/thong-so.ts';
import {
  COT_BI, biTuFile, biVaoFile, docFileCan, ghiFileCan, lapKeHoach, type HangKho,
} from '../../web/src/lib/kho/can-tma.ts';
import { chuoiByte, moCanGia } from './can-gia-hai-chieu.ts';
import { taoKhoGia } from './kho-gia.ts';

type Ok = (ten: string, dieuKien: boolean, chiTiet?: string) => void;
interface TroGiup { fileCan: (dong: string[]) => Uint8Array; plu: (so: number, ma: string, gia: string, ten: string) => string }

const SRC = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src');
const loiCua = async (f: () => Promise<unknown>) => { try { await f(); return ''; } catch (e) { return (e as Error).message; } };
const hang = (ma: string, ma_can: string, ten: string, gia_ban_kg: number, bi?: number): HangKho =>
  ({ ma, ma_can, ten, gia_ban_kg, dang_dung: true, ...(bi !== undefined ? { bi_khay_g: bi } : {}) });
/** Dòng PLU với cột `so` đổi thành `giaTri`. */
const doiCot = (dong: string, so: number, giaTri: string) => { const c = dong.split('\t'); c[so] = giaTri; return c.join('\t'); };
const TUY = { giuHangNgoaiKho: false, giuGioCan: true, soChuSoMa: 5 };
/** Cột 7 của PLU số `so` trong dữ liệu cân giả (null: không có PLU đó). */
const biTrenCan = (can: { du: { phan: Record<string, string[]> } }, so: number) =>
  (can.du.phan.PLU ?? []).map(d => d.split('\t')).find(c => Number(c[1]) === so)?.[COT_BI] ?? null;
const giaTrenCan = (can: { du: { phan: Record<string, string[]> } }, so: number) =>
  (can.du.phan.PLU ?? []).map(d => d.split('\t')).find(c => Number(c[1]) === so)?.[5] ?? null;

export async function thuBiKhay(ok: Ok, h: TroGiup): Promise<void> {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'beeftown-can-bi-khay-'));
  let soThuMuc = 0;
  const ddMoi = () => { soThuMuc++; return { cauHinh: path.join(tam, `appdata${soThuMuc}`), duLieu: path.join(tam, `tai-lieu${soThuMuc}`) }; };
  try {
    thuDoiDonVi(ok);
    thuKeHoach(ok, h);
    thuDocLaiGam(ok, h);
    thuDoiDonViGam(ok, h);
    await thuCaiBi(ok, ddMoi, tam);
    await thuVoiCan(ok, h, ddMoi);
    await thuDoiGamQuaCan(ok, h, ddMoi);
    await thuMayChuVaTrang(ok, ddMoi);
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}

// =============================================================================
// 1. GAM ↔ CỘT 7
// =============================================================================
function thuDoiDonVi(ok: Ok) {
  console.log('6p1 · 2.18 — bì khay: gam ↔ cột 7 (kg, 3 số lẻ, dạng "số,mũ" như phần mềm của hãng)');
  ok('20 g → "2,2" (0,020 kg — dạng gọn của hãng); 0 → "0,0"; 1.500 g → "15,1"; 25 g → "25,3"',
    biVaoFile(20) === '2,2' && biVaoFile(0) === '0,0' && biVaoFile(1500) === '15,1' && biVaoFile(25) === '25,3',
    [20, 0, 1500, 25].map(biVaoFile).join(' '));
  ok('Gam ngoài khoảng bị kẹp (âm → 0, quá 9.999 → 9.999 = 9,999 kg), số lẻ làm tròn', biVaoFile(-3) === '0,0' && biVaoFile(12345) === '9999,3'
    && biVaoFile(20.4) === '2,2');
  ok('Đọc cột 7: "2,2" và "20,3" đều là 20 g; "0,0" là 0; "15,1" là 1.500 g; chữ lạ / trống → không đọc được (null)',
    biTuFile('2,2') === 20 && biTuFile('20,3') === 20 && biTuFile('0,0') === 0 && biTuFile('15,1') === 1500
    && biTuFile('abc') === null && biTuFile('') === null && biTuFile(undefined) === null);
}

// =============================================================================
// 1b. 2.19 — ĐỌC LẠI CÂN KHI CÂN ĐỂ GAM (thông số 212 = 4)
// =============================================================================
function thuDocLaiGam(ok: Ok, h: TroGiup) {
  console.log('6p1b · 2.19 — đọc lại cân khi cân để gam: bì cột 7 "20,0" là 20 g ở cả bản gửi lẫn bản đọc lại');
  const dong = doiCot(h.plu(1, '10001', '845,1', 'Lõi vai bò Mỹ'), COT_BI, '20,0');
  const fG = docFileCan(ghepFileUsb('V3.14E8', { PLU: [dong], TMS: ['TMS\t202\t3\t', 'TMS\t203\t3\t', 'TMS\t211\t8\t', 'TMS\t212\t4\t'] }));
  const docLai = docPluDocLai([dong], fG);
  ok('docPluDocLai mang thông số 212 của file vừa gửi: bì đọc lại 20 g, khớp bản gửi — không báo nhầm "cân chưa nhận"',
    fG.khoiLuongTheoGam && fG.plu[0]?.bi === 20 && docLai[0]?.bi === 20 && soPluVuaGui(fG.plu, docLai).length === 0,
    JSON.stringify([fG.plu[0]?.bi, docLai[0]?.bi]));
  ok('Không có file (lechCaiDat — hai bên cùng đọc theo kg): vẫn khớp nhau; bỏ 212 khỏi bộ đọc thì lệch (20 g ≠ 20 kg)',
    soPluVuaGui(docPluDocLai([dong], null), docPluDocLai([dong], null)).length === 0
    && soPluVuaGui(fG.plu, docPluDocLai([dong], null)).length === 1);
}

// =============================================================================
// 1c. 2.19 — VỪA ĐỔI KG ↔ GAM: bì theo đơn vị cũ, chỉ đổi sang gam khi không còn đơn vị 1
// =============================================================================
function thuDoiDonViGam(ok: Ok, h: TroGiup) {
  console.log('6p1c · 2.19 — vừa đổi kg ↔ gam: bì theo đơn vị cũ thì tự gửi cũng ghi lại; chỉ đổi sang gam khi không còn đơn vị 1');
  const tms = (dv: string, gia100g = true) => ['TMS\t202\t3\t', 'TMS\t203\t3\t', `TMS\t211\t${gia100g ? '8' : '0'}\t`, `TMS\t212\t${dv}\t`];
  const p8 = (bi: string, so = 1, ma = '10001', ten = 'Lõi vai bò Mỹ') => doiCot(doiCot(h.plu(so, ma, '845,1', ten), 4, '8'), COT_BI, bi);
  // ghepFileUsb nhận chuỗi byte: tên tiếng Việt qua chuoiByte (UTF-8 → latin1) như dòng đọc từ cân.
  const file = (dong: string[], dv: string, gia100g = true) =>
    docFileCan(ghepFileUsb('V3.14E8', { PLU: dong.map(chuoiByte), TMS: tms(dv, gia100g) }));
  const fGamBiKg = file([p8('2,2')], '4'), fGamBiGam = file([p8('20,0')], '4'), fGamBi0 = file([p8('0,0')], '4');
  const fKgBiGam = file([p8('20,0')], '3'), fKgBiKg = file([p8('2,2')], '3');
  ok('biSaiDonVi: cân gam mà bì "2,2" (bì kg 20 g = 0,02 g) → sai; "20,0", "0,0" đúng. Cân kg mà bì "20,0" (= 20 kg) → sai; "2,2" đúng',
    biSaiDonVi(fGamBiKg.plu[0], fGamBiKg) && !biSaiDonVi(fGamBiGam.plu[0], fGamBiGam) && !biSaiDonVi(fGamBi0.plu[0], fGamBi0)
    && biSaiDonVi(fKgBiGam.plu[0], fKgBiGam) && !biSaiDonVi(fKgBiKg.plu[0], fKgBiKg),
    JSON.stringify([fGamBiKg, fGamBiGam, fGamBi0, fKgBiGam, fKgBiKg].map(f => [f.plu[0].cot[COT_BI], f.plu[0].bi])));
  const bk = chuanBiKhay({});
  const dm = [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000)];
  const tuGui = (f: ReturnType<typeof file>) => ganBiKhay(dm, bk, f);
  const gG = tuGui(fGamBiKg), gK = tuGui(fKgBiGam), g0 = tuGui(fGamBi0);
  ok('Tự gửi (ganBiKhay với file gốc): bì theo đơn vị cũ → gắn bì kho 20 g (ghi lại); bì 0 g đúng đơn vị → vẫn giữ như 2.18 (người bấm Gửi)',
    gG.giu.size === 0 && gG.hang[0].bi_khay_g === 20 && gK.giu.size === 0 && gK.hang[0].bi_khay_g === 20
    && g0.giu.has('LOI-VAI') && g0.hang[0].bi_khay_g === undefined, JSON.stringify([gG, gK, g0].map(g => [[...g.giu], g.hang[0].bi_khay_g])));
  const raG = docFileCan(ghiFileCan(fGamBiKg, lapKeHoach(fGamBiKg, gG.hang, TUY), TUY));
  const raK = docFileCan(ghiFileCan(fKgBiGam, lapKeHoach(fKgBiGam, gK.hang, TUY), TUY));
  ok('Kế hoạch ghi lại cột 7 đúng đơn vị: cân gam "2,2" → "20,0"; cân kg "20,0" → "2,2"; đơn vị 8 và giá không đổi',
    raG.plu[0].cot[COT_BI] === '20,0' && raK.plu[0].cot[COT_BI] === '2,2' && raG.plu[0].cachBan === '8' && raK.plu[0].cachBan === '8'
    && raG.plu[0].gia === fGamBiKg.plu[0].gia, `${raG.plu[0].cot[COT_BI]} ${raK.plu[0].cot[COT_BI]}`);

  const loi = (f: ReturnType<typeof file>) => { try { kiemDoiSangGam(f); return ''; } catch (e) { return (e as Error).message; } };
  const trong = doiCot(h.plu(8, '99999', '0,0', 'KHÔNG DÙNG (PLU trống)'), 4, '1');
  const mot = h.plu(2, '10004', '990,0', 'Thăn lưng bò Úc');
  const lGiaKg = loi(file([p8('2,2')], '3', false)), lMot = loi(file([p8('2,2'), mot], '3')), lDuoc = loi(file([p8('2,2'), trong], '3'));
  ok('kiemDoiSangGam: cân để giá theo kg (211 ≠ 8) → không cho; còn hàng đơn vị 1 có giá → không cho, nói PLU nào; '
    + 'chỉ hàng đơn vị 8 và dòng trống giá 0 (như cân của quán) → cho',
    /giá theo 100 g/.test(lGiaKg) && /1 hàng trên cân còn đơn vị 1 \(PLU 2 Thăn lưng bò Úc\)/.test(lMot) && lDuoc === '', JSON.stringify([lGiaKg, lMot, lDuoc]));
}

// =============================================================================
// 2. KẾ HOẠCH GỬI (can-tma.ts — dùng chung với trang Đồng bộ cân)
// =============================================================================
function thuKeHoach(ok: Ok, h: TroGiup) {
  console.log('6p2 · 2.18 — kế hoạch gửi: cột 7 theo bì khay của hàng kho');
  const p1 = h.plu(1, '10001', '845,0', 'Lõi vai bò Mỹ'), p2 = h.plu(2, '10003', '695,0', 'Gầu bò');
  const file = docFileCan(h.fileCan([p1, p2]));
  ok('Dòng PLU đọc ra bì (gam) từ cột 7', file.plu.every(p => p.bi === 0), JSON.stringify(file.plu.map(p => p.bi)));

  {
    const kh = lapKeHoach(file, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, 20), hang('GAU-BO', '10003', 'Gầu bò', 695000)], TUY);
    const d1 = kh.dong.find(d => d.maCan === '10001'), d2 = kh.dong.find(d => d.maCan === '10003');
    ok('Bì trên cân 0 g, kho 20 g → "sửa", bì 20 (trước 0); hàng không quản bì → "giữ", không có trường bì',
      d1?.loai === 'sua' && d1.bi === 20 && d1.biCu === 0 && d2?.loai === 'giu' && !('bi' in d2), JSON.stringify(kh.dong.map(d => [d.loai, d.bi, d.biCu])));
    const ra = docFileCan(ghiFileCan(file, kh, TUY));
    const c1 = ra.plu.find(p => p.so === 1)!.cot, c2 = ra.plu.find(p => p.so === 2)!.cot;
    const g1 = file.plu.find(p => p.so === 1)!.cot, g2 = file.plu.find(p => p.so === 2)!.cot;   // cột là chuỗi byte của file
    ok('File gửi: PLU 1 cột 7 = "2,2", các cột khác y nguyên; PLU 2 (không quản bì) y nguyên từng cột',
      c1[COT_BI] === '2,2' && c1.length === g1.length && c1.every((x, i) => i === COT_BI || x === g1[i]) && c2.join('\t') === g2.join('\t'),
      `${c1[COT_BI]} | ${c2[COT_BI]}`);
  }
  {
    const f20 = docFileCan(h.fileCan([doiCot(p1, COT_BI, '20,3'), doiCot(p2, COT_BI, '5,1')]));
    const kh = lapKeHoach(f20, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, 20), hang('GAU-BO', '10003', 'Gầu bò', 695000)], TUY);
    ok('Bì trên cân "20,3" = 20 g bằng kho → "giữ"; hàng không quản bì giữ bì 500 g của cân, không "sửa"',
      kh.dong.every(d => d.loai === 'giu') && !kh.coThayDoi, JSON.stringify(kh.dong.map(d => [d.loai, d.bi, d.biCu])));
    const khGia = lapKeHoach(f20, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 860000, 20), hang('GAU-BO', '10003', 'Gầu bò', 700000)], TUY);
    const ra = docFileCan(ghiFileCan(f20, khGia, TUY));
    ok('Đổi giá (bì không đổi): dòng gửi đi giữ nguyên byte cột 7 ("20,3", "5,1") — đổi giá không làm mất bì',
      khGia.dem.sua === 2 && ra.plu.find(p => p.so === 1)?.cot[COT_BI] === '20,3' && ra.plu.find(p => p.so === 2)?.cot[COT_BI] === '5,1'
      && ra.plu.find(p => p.so === 1)?.gia === 860000, JSON.stringify(ra.plu.map(p => [p.so, p.cot[COT_BI], p.gia])));
  }
  {
    const kh = lapKeHoach(file, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000), hang('GAU-BO', '10003', 'Gầu bò', 695000),
      hang('THAN-LUNG', '10004', 'Thăn lưng bò Úc', 990000, 20), hang('NAM', '10006', 'Nạm bò', 420000)], TUY);
    const ra = docFileCan(ghiFileCan(file, kh, TUY));
    const moi = ra.plu.find(p => p.ma === '10004'), khongBi = ra.plu.find(p => p.ma === '10006');
    ok('Hàng mới mang bì của kho (cột 7 "2,2", kế hoạch bì 20); hàng mới không quản bì → "0,0"',
      kh.dong.find(d => d.maCan === '10004')?.bi === 20 && moi?.cot[COT_BI] === '2,2' && khongBi?.cot[COT_BI] === '0,0',
      `${moi?.cot[COT_BI]} ${khongBi?.cot[COT_BI]}`);
  }
  for (const co of ['2', '4', '6']) {
    const fCo = docFileCan(h.fileCan([doiCot(p1, 65, co)]));
    const kh = lapKeHoach(fCo, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, 20)], TUY);
    const d = kh.dong[0];
    ok(`Cờ hàng (cột 65) = ${co} (trọng lượng cố định / bì %) → không ghi bì, "giữ", báo rõ`,
      d?.loai === 'giu' && !('bi' in d) && /trọng lượng cố định hay bì theo %/.test(d.canhBao ?? ''), JSON.stringify(d));
  }
  for (const sai of [10000, -1, 2.5]) {
    const kh = lapKeHoach(file, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, sai)], TUY);
    const d = kh.dong.find(x => x.maCan === '10001');
    ok(`Bì "${sai}" g không hợp lệ → báo, giữ bì đang có trên cân (không "sửa")`,
      d?.loai === 'giu' && !('bi' in d) && /Bì khay .* không hợp lệ/.test(d.canhBao ?? '') && /giữ nguyên bì/.test(d.canhBao ?? ''), JSON.stringify(d));
  }
  {
    const kh = lapKeHoach(file, [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, 20)], TUY, 'en');
    ok('Kế hoạch tiếng Anh (trang web): cờ hàng báo bằng tiếng Anh', /fixed weight or a percent tare/.test(
      lapKeHoach(docFileCan(h.fileCan([doiCot(p1, 65, '2')])), [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000, 20)], TUY, 'en').dong[0]?.canhBao ?? '')
      && kh.dong[0]?.bi === 20);
  }
}

// =============================================================================
// 3. CÀI BÌ (bi-khay.json)
// =============================================================================
async function thuCaiBi(ok: Ok, ddMoi: () => { cauHinh: string; duLieu: string }, tam: string) {
  console.log('6p3 · 2.18 — cài bì khay: mặc định 20 g, bì riêng theo món, số sai không lưu, quyền');
  ok('Đọc file bì: không có / hỏng → 20 g; số sai bị bỏ; 0 g là tắt bì (hợp lệ)',
    chuanBiKhay(null).macDinh === BI_KHAY_MAC_DINH_G && BI_KHAY_MAC_DINH_G === 20 && chuanBiKhay({ macDinh: -5 }).macDinh === 20
    && chuanBiKhay({ macDinh: '30' }).macDinh === 20 && chuanBiKhay({ macDinh: 0 }).macDinh === 0
    && JSON.stringify(chuanBiKhay({ macDinh: 20, rieng: { A: 5, B: -1, C: 'x', ' D': 3, E: 10000, F: 0 } }).rieng) === '{"A":5,"F":0}');
  const bk = { macDinh: 20, rieng: { 'LOI-VAI': 30, 'LOI-VAI#2': 40 } };
  ok('Bì của dòng: đúng mã dòng, rồi món (ô mã "#", mã giảm "~G"), rồi mặc định',
    biCuaHang(bk, 'LOI-VAI') === 30 && biCuaHang(bk, 'LOI-VAI#1') === 30 && biCuaHang(bk, 'LOI-VAI#2') === 40
    && biCuaHang(bk, 'LOI-VAI~G10') === 30 && biCuaHang(bk, 'GAU-BO') === 20 && maMonCuaDong('GAU-BO~G20') === 'GAU-BO');

  {
    const dd = ddMoi();
    const u = new UngDung(dd, { danhMuc: async () => ({ mauMaVach: '2XCCCCCWWWWWK', matHang: [] }) });
    ok('Chưa cài → 20 g cho mọi món; file bì ở thư mục dữ liệu (cùng file gốc), không ở thư mục cài đặt',
      JSON.stringify(u.biKhay()) === '{"macDinh":20,"rieng":{}}' && u.fileBiKhay === path.join(dd.duLieu, 'bi-khay.json')
      && !fs.existsSync(u.fileBiKhay));
    const luu = await u.luuBiKhay({ macDinh: '25', rieng: { 'GAU-BO': 45, 'LOI-VAI': '', 'NAM': null, 'BA-CHI': ' 0 ' } });
    ok('Lưu: số dạng chữ nhận được, ô trống = theo mặc định (không ghi), 0 g là không trừ khay cho món đó',
      JSON.stringify(luu) === '{"macDinh":25,"rieng":{"GAU-BO":45,"BA-CHI":0}}' && JSON.stringify(u.biKhay()) === JSON.stringify(luu),
      JSON.stringify(luu));
    const truoc = fs.readFileSync(u.fileBiKhay, 'utf8');
    const sai: [string, Record<string, unknown>][] = [
      ['âm', { macDinh: -1 }], ['quá 9.999 g', { macDinh: 10000 }], ['số lẻ', { macDinh: 2.5 }], ['chữ', { macDinh: '20g' }],
      ['thiếu', {}], ['bì riêng sai', { macDinh: 20, rieng: { 'GAU-BO': 12000 } }], ['mã món có dấu cách', { macDinh: 20, rieng: { ' GAU-BO': 5 } }],
      ['danh sách không đúng dạng', { macDinh: 20, rieng: [5] }],
    ];
    const loi: string[] = [];
    for (const [, b] of sai) loi.push(await loiCua(() => u.luuBiKhay(b)));
    ok('Số / mã sai (âm, quá 9.999 g, số lẻ, chữ, thiếu, bì riêng sai, mã có dấu cách, sai dạng) → báo "chưa lưu gì", file y nguyên',
      loi.every(l => /chưa lưu gì/.test(l)) && fs.readFileSync(u.fileBiKhay, 'utf8') === truoc, loi.join(' | '));
    fs.writeFileSync(u.fileBiKhay, 'không phải json');
    ok('File bì hỏng → đọc như chưa cài (20 g), không ném', u.biKhay().macDinh === 20);
  }
  {
    const g = taoKhoGia();
    const cn = { id: 'cn1', ma: 'q1', ten: 'Hàm Nghi' };
    const vai = (v: 'nhan_vien_quay' | 'quan_ly'): NguoiDung => ({ email: v + '@b', hoTen: v, vaiTro: v, chiNhanh: cn, cacChiNhanh: [cn], quyen: quyenCuaVai(v) });
    const nv = new UngDung(ddMoi(), { kho: g.kho, nguoi: vai('nhan_vien_quay') });
    const l = await loiCua(() => nv.luuBiKhay({ macDinh: 30 }));
    ok('Nhân viên quầy không sửa được bì khay (như Mẫu tem) — không ghi file', /chỉ dành cho quản lý hoặc chủ/.test(l) && !fs.existsSync(nv.fileBiKhay), l);
    const ql = new UngDung(ddMoi(), { kho: g.kho, nguoi: vai('quan_ly') });
    ok('Quản lý sửa được', (await ql.luuBiKhay({ macDinh: 30 })).macDinh === 30 && ql.biKhay().macDinh === 30);
  }
  {
    // Chương trình thật lấy thư mục dữ liệu từ duongDanMacDinh(): kiểm thử đặt BEEFTOWN_CAN_DU_LIEU (và APPDATA) vào thư mục tạm
    // — không bao giờ ghi vào Tài liệu\Beeftown Can thật.
    const cu = { duLieu: process.env.BEEFTOWN_CAN_DU_LIEU, appData: process.env.APPDATA };
    const duLieu = path.join(tam, 'du-lieu-bien-moi-truong');
    process.env.BEEFTOWN_CAN_DU_LIEU = duLieu;
    process.env.APPDATA = path.join(tam, 'appdata-bien-moi-truong');
    try {
      const u = new UngDung(duongDanMacDinh(), { danhMuc: async () => ({ mauMaVach: '2XCCCCCWWWWWK', matHang: [] }) });
      await u.luuBiKhay({ macDinh: 18 });
      ok('BEEFTOWN_CAN_DU_LIEU: bi-khay.json ghi vào thư mục đó (kiểm thử không chạm Tài liệu thật)',
        u.fileBiKhay === path.join(path.resolve(duLieu), 'bi-khay.json') && JSON.parse(fs.readFileSync(u.fileBiKhay, 'utf8')).macDinh === 18, u.fileBiKhay);
    } finally {
      if (cu.duLieu === undefined) delete process.env.BEEFTOWN_CAN_DU_LIEU; else process.env.BEEFTOWN_CAN_DU_LIEU = cu.duLieu;
      if (cu.appData === undefined) delete process.env.APPDATA; else process.env.APPDATA = cu.appData;
    }
  }
}

// =============================================================================
// 4. VỚI CÂN GIẢ HAI CHIỀU
// =============================================================================
async function thuVoiCan(ok: Ok, h: TroGiup, ddMoi: () => { cauHinh: string; duLieu: string }) {
  console.log('6p4 · 2.18 — bì khay với cân giả: bấm Gửi ghi bì, đọc lại so bì, tự gửi không đổi bì, gỡ bì');
  const NHANH = { choMs: 2000, choHangRaoMs: 2000, nghiBaoCaoMs: 1 };
  const P1 = h.plu(1, '10001', '845,0', 'Lõi vai bò Mỹ'), P2 = h.plu(2, '10003', '695,0', 'Gầu bò');
  let gia = { 'LOI-VAI': 845000, 'GAU-BO': 695000 };
  const dm = (): DanhMucKho => ({ mauMaVach: '2XCCCCCWWWWWK', matHang: [
    hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', gia['LOI-VAI']), hang('GAU-BO', '10003', 'Gầu bò', gia['GAU-BO']),
    hang('THAN-LUNG', '10004', 'Thăn lưng bò Úc', 990000),
  ] });
  const can = await moCanGia({ du: { phan: { PLU: [P1, P2].map(chuoiByte), TMS: ['TMS\t0\t28\t', 'TMS\t202\t3\t'] } } });
  try {
    const u = new UngDung(ddMoi(), { danhMuc: async () => dm(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0, 20] });
    u.luuCauHinh({ ipCan: '127.0.0.1', congCan: 1, congHaiChieu: can.cong, tuDatGio: false });
    u.ghiNhanFileTuCan(h.fileCan([P1, P2]));
    const soKhoiPlu = () => can.khoi.filter(k => k.lenh === 'DWL' && k.ten === 'PLU').length;

    // Vừa cập nhật lên 2.18: cân chưa có bì, chưa cài gì (mặc định 20 g). Tự gửi chạy trước khi ai mở thẻ Cân.
    u.luuCauHinh({ tuGui: true });
    const t1 = await u.tuGuiMotLan();
    ok('Mới cập nhật, tự gửi: hàng mới lên cân với bì 0 (như trước), hàng cũ không đổi bì; câu nhắc bấm Gửi để đổi bì 3 hàng',
      t1.daGui && biTrenCan(can, 3) === '0,0' && biTrenCan(can, 1) === '0,0' && biTrenCan(can, 2) === '0,0'
      && /Bì khay của 3 hàng khác cài đặt — tự gửi không đổi bì/.test(t1.cau) && /bấm Gửi xuống cân/.test(t1.cau), t1.cau);
    const t1b = await u.tuGuiMotLan();
    ok('Tự gửi lần sau: không gửi gì ("Cân đã khớp kho."), vẫn nhắc bì', !t1b.daGui && /^Cân đã khớp kho\. Bì khay của 3 hàng/.test(t1b.cau), t1b.cau);

    const x = await u.xemTruoc();
    ok('Xem trước: 3 hàng "sửa" bì 0 → 20 g, đếm 3 hàng đổi bì, trả bì đang cài', x.doiBi === 3 && x.biKhay.macDinh === 20
      && x.dong.filter(d => d.loai === 'sua' && d.bi === 20 && d.biCu === 0).length === 3, JSON.stringify(x.dong.map(d => [d.maCan, d.loai, d.bi, d.biCu])));
    const k = await u.guiXuongCan();
    ok('Bấm Gửi: cân nhận cột 7 "2,2" cả 3 hàng, giá không đổi; đọc lại khớp (xacNhan) — file gốc mang bì',
      k.xacNhan === true && [1, 2, 3].every(s => biTrenCan(can, s) === '2,2') && giaTrenCan(can, 1) === '845,0'
      && u.docTrenCan().size === 3 && docFileCan(new Uint8Array(fs.readFileSync(u.fileGoc))).plu.every(p => p.bi === 20),
      `${JSON.stringify(k.cauXacNhan ?? '')} ${[1, 2, 3].map(s => biTrenCan(can, s)).join(' ')}`);
    const x2 = await u.xemTruoc();
    ok('Sau khi gửi: mọi hàng "giữ", không còn hàng đổi bì', x2.doiBi === 0 && x2.dong.every(d => d.loai === 'giu'), JSON.stringify(x2.dem));
    const t2 = await u.tuGuiMotLan();
    ok('Tự gửi: "Cân đã khớp kho." (không nhắc bì nữa)', !t2.daGui && t2.cau === 'Cân đã khớp kho.', t2.cau);

    gia = { ...gia, 'LOI-VAI': 860000 };
    const t3 = await u.tuGuiMotLan();
    ok('Kho đổi giá → tự gửi giá mới, bì trên cân giữ "2,2"', t3.daGui && giaTrenCan(can, 1) === '860,0' && biTrenCan(can, 1) === '2,2'
      && !/Bì khay/.test(t3.cau), `${t3.cau} ${giaTrenCan(can, 1)} ${biTrenCan(can, 1)}`);

    const khoiTruoc = soKhoiPlu();
    await u.luuBiKhay({ macDinh: 30, rieng: { 'GAU-BO': 45 } });
    ok('Lưu bì mới: chưa gửi gì xuống cân', soKhoiPlu() === khoiTruoc);
    const t4 = await u.tuGuiMotLan();
    ok('Tự gửi sau khi đổi bì: không gửi, nhắc 3 hàng chờ bấm Gửi', !t4.daGui && soKhoiPlu() === khoiTruoc
      && /^Cân đã khớp kho\. Bì khay của 3 hàng khác cài đặt/.test(t4.cau), t4.cau);
    gia = { ...gia, 'GAU-BO': 700000 };
    const t5 = await u.tuGuiMotLan();
    ok('Kho đổi giá gầu bò lúc bì đang chờ: tự gửi giá, bì vẫn "2,2" (không đổi bì), vẫn nhắc',
      t5.daGui && giaTrenCan(can, 2) === '700,0' && biTrenCan(can, 2) === '2,2' && /Bì khay của 3 hàng/.test(t5.cau), t5.cau);

    const x3 = await u.xemTruoc();
    const bi = (ma: string) => x3.dong.find(d => d.maCan === ma)?.bi;
    ok('Xem trước: bì riêng gầu bò 45 g, món khác mặc định 30 g', bi('10003') === 45 && bi('10001') === 30 && bi('10004') === 30 && x3.doiBi === 3,
      JSON.stringify(x3.dong.map(d => [d.maCan, d.bi, d.biCu])));
    const k2 = await u.guiXuongCan();
    ok('Bấm Gửi: cân nhận bì 30 / 45 / 30 g ("3,2", "45,3", "3,2"), đọc lại khớp',
      k2.xacNhan === true && biTrenCan(can, 1) === '3,2' && biTrenCan(can, 2) === '45,3' && biTrenCan(can, 3) === '3,2',
      [1, 2, 3].map(s => biTrenCan(can, s)).join(' '));

    // Cân không lưu bì (giả sử firmware bỏ qua cột 7): đọc lại thấy lệch → không ghi nhận, nói rõ bì.
    await u.luuBiKhay({ macDinh: 20 });
    can.chanGhi = (_ten, dong, ap) => ap(dong.map(d => (d.startsWith('PLU\t') ? doiCot(d, COT_BI, '3,2') : d)));
    const goc0 = fs.readFileSync(u.fileGoc);
    const loi = await loiCua(() => u.guiXuongCan());
    ok('Cân bỏ qua bì → báo cân CHƯA nhận, nêu bì trên cân và bì gửi; không ghi nhận (file gốc y nguyên)',
      /CHƯA nhận/.test(loi) && /bì 30 g \(gửi .*bì 20 g\)/.test(loi) && Buffer.compare(fs.readFileSync(u.fileGoc), goc0) === 0, loi);
    can.chanGhi = null;
    await u.guiXuongCan();

    // Gỡ: đặt 0 g rồi bấm Gửi — tem lại tính cả khay như trước 2.18.
    await u.luuBiKhay({ macDinh: 0 });
    const k3 = await u.guiXuongCan();
    ok('Gỡ bì: mặc định 0 g, bấm Gửi → cân về "0,0" mọi hàng, đọc lại khớp',
      k3.xacNhan === true && [1, 2, 3].every(s => biTrenCan(can, s) === '0,0'), [1, 2, 3].map(s => biTrenCan(can, s)).join(' '));
  } finally {
    await can.dong();
  }

  // Tự gửi khi trên cân đã có bì: hàng mới lên cân với bì cài đặt (không chờ bấm Gửi).
  {
    const can2 = await moCanGia({ du: { phan: { PLU: [doiCot(P1, COT_BI, '2,2')].map(chuoiByte), TMS: ['TMS\t0\t28\t', 'TMS\t202\t3\t'] } } });
    try {
      const u = new UngDung(ddMoi(), { danhMuc: async () => dm(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0, 20] });
      u.luuCauHinh({ ipCan: '127.0.0.1', congCan: 1, congHaiChieu: can2.cong, tuDatGio: false, tuGui: true });
      u.ghiNhanFileTuCan(h.fileCan([doiCot(P1, COT_BI, '2,2')]));
      gia = { 'LOI-VAI': 845000, 'GAU-BO': 695000 };
      const t = await u.tuGuiMotLan();
      ok('Cân đã có bì (đã bấm Gửi một lần): tự gửi hàng mới mang bì 20 g ("2,2"), không nhắc',
        t.daGui && biTrenCan(can2, 2) === '2,2' && biTrenCan(can2, 3) === '2,2' && !/Bì khay/.test(t.cau), `${t.cau} ${biTrenCan(can2, 2)}`);
    } finally {
      await can2.dong();
    }
  }
  {
    const f = docFileCan(h.fileCan([P1]));
    const { hang: hs, giu } = ganBiKhay(dm().matHang, { macDinh: 20, rieng: {} }, f);
    ok('ganBiKhay (tự gửi): hàng trên cân bì khác → không gắn bì, đánh dấu chờ; không truyền file gốc (bấm Gửi) → gắn hết',
      hs.every(x => x.bi_khay_g === undefined) && giu.size === 3
      && ganBiKhay(dm().matHang, { macDinh: 20, rieng: {} }).hang.every(x => x.bi_khay_g === 20));
  }
}

// =============================================================================
// 4b. 2.19 — ĐỔI KG ↔ GAM VỚI CÂN GIẢ: 212 gửi riêng trước, bì ghi lại, không đi USB
// =============================================================================
async function thuDoiGamQuaCan(ok: Ok, h: TroGiup, ddMoi: () => { cauHinh: string; duLieu: string }) {
  console.log('6p4b · 2.19 — đổi kg ↔ gam với cân giả: gửi 212 riêng rồi mới số lẻ; cân chặn / không đọc lại được → dừng; bì ghi lại');
  const NHANH = { choMs: 2000, choHangRaoMs: 2000, nghiBaoCaoMs: 1 };
  // Như cân của quán: giá theo 100 g (211 = 8), hàng cân ký đơn vị 8, bì khay 20 g ("2,2" theo kg).
  const P1 = doiCot(doiCot(h.plu(1, '10001', '845,1', 'Lõi vai bò Mỹ'), 4, '8'), COT_BI, '2,2');
  const TMS = ['TMS\t0\t28\t', 'TMS\t202\t3\t', 'TMS\t211\t8\t', 'TMS\t212\t3\t', 'TMS\t200\t3\t', 'TMS\t201\t3\t', 'TMS\t208\t3\t'];
  const fileDau = new Uint8Array(Buffer.from(Buffer.from(h.fileCan([P1])).toString('latin1')
    .replace('TMS\t202\t3\t', TMS.slice(1).join('\r\n')), 'latin1'));
  const can = await moCanGia({ du: { phan: { PLU: [chuoiByte(P1)], TMS: TMS.slice() } } });
  const nghe = (s: net.Server) => new Promise<number>(r => s.listen(0, '127.0.0.1', () => r((s.address() as net.AddressInfo).port)));
  const motChieu = net.createServer(s => { s.on('data', () => {}); s.on('end', () => s.end()); });   // nhận 33571, không trả lời
  const congMotChieu = await nghe(motChieu);
  const tamDong = net.createServer(); const congDong = await nghe(tamDong); await new Promise<void>(r => tamDong.close(() => r()));
  try {
    const u = new UngDung(ddMoi(), {
      danhMuc: async () => ({ mauMaVach: '2XCCCCCWWWWWK', matHang: [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 845000)] }),
      mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0, 20],
    });
    u.luuCauHinh({ ipCan: '127.0.0.1', congCan: congMotChieu, congHaiChieu: can.cong, tuDatGio: false });
    u.ghiNhanFileTuCan(fileDau);
    const tsGoc = () => docThongSo(docFileCan(new Uint8Array(fs.readFileSync(u.fileGoc))));
    const tsCan = (id: number) => (can.du.phan.TMS ?? []).find(d => d.split('\t')[1] === String(id))?.split('\t')[2];
    const khoiTms = () => can.khoi.filter(k => k.lenh === 'DWL' && k.ten === 'TMS').map(k => k.dong);
    const GAM = { 212: '4', 201: '0', 200: '0', 208: '0' }, KG = { 212: '3', 201: '3', 200: '3', 208: '3' };

    // Cân chặn 212 (thông số ẩn 241 của hãng) mà nhận dòng khác.
    can.chanGhi = (_ten, dong, ap) => ap(dong.filter(d => !d.startsWith('TMS\t212\t')));
    const goc0 = fs.readFileSync(u.fileGoc);
    const l1 = await loiCua(() => u.suaThongSo({ thay: GAM }));
    can.chanGhi = null;
    ok('Cân chặn 212 → báo CHƯA nhận; chỉ gửi một khối có dòng 212, KHÔNG gửi số lẻ 201 / 200 / 208 (cân vẫn kg mà bỏ số lẻ thì '
      + '0,120 kg in 0, FABi 0 đ); file gốc y nguyên',
      /CHƯA nhận/.test(l1) && JSON.stringify(khoiTms()) === JSON.stringify([['TMS\t212\t4\t']]) && tsCan(201) === '3' && tsCan(208) === '3'
      && Buffer.compare(fs.readFileSync(u.fileGoc), goc0) === 0, `${l1} ${JSON.stringify(khoiTms())}`);

    const g = await u.suaThongSo({ thay: GAM });
    ok('Cân nhận: khối 212 trước, đọc lại khớp, rồi khối 200 / 201 / 208; file gốc 212 = 4, số lẻ 0',
      g.xacNhan && g.doi.join() === '200,201,208,212' && JSON.stringify(khoiTms().slice(1)) === JSON.stringify([['TMS\t212\t4\t'],
        ['TMS\t200\t0\t', 'TMS\t201\t0\t', 'TMS\t208\t0\t']]) && tsGoc().get(212) === '4' && tsGoc().get(201) === '0' && tsGoc().get(208) === '0',
      JSON.stringify([g, khoiTms()]));

    u.luuCauHinh({ tuGui: true });
    const t1 = await u.tuGuiMotLan();
    ok('Vừa sang gam, tự gửi: bì "2,2" (theo kg — 0,02 g dưới gam) ghi lại "20,0"; đơn vị 8, giá giữ nguyên',
      t1.daGui && biTrenCan(can, 1) === '20,0' && giaTrenCan(can, 1) === '845,1'
      && (can.du.phan.PLU ?? []).find(d => d.split('\t')[1] === '1')?.split('\t')[4] === '8', `${t1.cau} ${biTrenCan(can, 1)}`);

    // Về kg mà cổng hai chiều đóng: gửi được qua 33571 nhưng không đọc lại được → dừng, không gửi số lẻ, không ghi nhận.
    u.luuCauHinh({ congHaiChieu: congDong });
    const soKhoi = khoiTms().length;
    const goc1 = fs.readFileSync(u.fileGoc);
    const l2 = await loiCua(() => u.suaThongSo({ thay: KG }));
    u.luuCauHinh({ congHaiChieu: can.cong });
    ok('Đổi 212 mà không đọc lại được cân (cổng hai chiều đóng) → báo, chưa gửi 200, 201, 208, file gốc y nguyên',
      /chưa đọc lại được cân/.test(l2) && /chưa gửi thông số 200, 201, 208/.test(l2) && khoiTms().length === soKhoi
      && Buffer.compare(fs.readFileSync(u.fileGoc), goc1) === 0 && tsGoc().get(212) === '4', l2);

    const k = await u.suaThongSo({ thay: KG });
    const t2 = await u.tuGuiMotLan();
    ok('Về kg (cổng thông): 212 rồi số lẻ; tự gửi ghi bì "20,0" (= 20 kg dưới kg) lại thành "2,2"',
      k.xacNhan && tsGoc().get(212) === '3' && tsCan(201) === '3' && t2.daGui && biTrenCan(can, 1) === '2,2', `${t2.cau} ${biTrenCan(can, 1)}`);

    const l3 = await loiCua(() => u.taoFileUsbGoc({ thongSo: { 212: '4' } }));
    ok('Lưu file USB có đổi 212 → không cho (USB không đọc lại được); file USB các thông số khác vẫn lưu được',
      /không đi bằng USB/.test(l3) && (await u.taoFileUsbGoc({ thongSo: { 104: '4' } })).thongSo.join() === '104', l3);
  } finally {
    await can.dong();
    motChieu.close();
  }
}

// =============================================================================
// 5. MÁY CHỦ, TRANG, HƯỚNG DẪN
// =============================================================================
async function thuMayChuVaTrang(ok: Ok, ddMoi: () => { cauHinh: string; duLieu: string }) {
  console.log('6p5 · 2.18 — /api/bi-khay, thẻ Cân, hướng dẫn');
  const u = new UngDung(ddMoi(), { danhMuc: async () => ({ mauMaVach: '2XCCCCCWWWWWK', matHang: [] }) });
  const mc = moMayChu(u, { ma: 'bk', phienBan: 'thu', khiCoNhip: () => {}, khiDong: () => {} });
  try {
    const api = async (d: string, than?: unknown) => (await fetch(`http://127.0.0.1:${mc.port}${d}?t=bk`,
      { method: 'POST', body: JSON.stringify(than ?? {}), headers: { 'Content-Type': 'application/json' } })).json() as Promise<Record<string, unknown>>;
    const a = await api('/api/bi-khay');
    const b = await api('/api/bi-khay/luu', { macDinh: 'abc' });
    const c = await api('/api/bi-khay/luu', { macDinh: 22, rieng: { 'GAU-BO': 40 } });
    ok('/api/bi-khay trả bì đang cài; /api/bi-khay/luu số sai → ok false "chưa lưu gì"; đúng → lưu',
      a.ok === true && (a.biKhay as { macDinh: number }).macDinh === 20 && b.ok === false && /chưa lưu gì/.test(String(b.loi))
      && c.ok === true && u.biKhay().macDinh === 22 && u.biKhay().rieng['GAU-BO'] === 40, JSON.stringify([a, b, c]));
  } finally {
    mc.stop(true);
  }
  const trang = fs.readFileSync(path.join(SRC, 'giao-dien.html'), 'utf8');
  const hd = fs.readFileSync(path.join(SRC, 'huong-dan.html'), 'utf8');
  ok('Thẻ Cân có ô "Bì khay" (mặc định, bì riêng, nút Lưu gọi /api/bi-khay/luu), cột Bì ở Xem trước và Tất cả hàng, CSV có bì',
    /id="khung-bi-khay"/.test(trang) && /id="bi-mac-dinh"/.test(trang) && /bi-rieng/.test(trang) && /\/api\/bi-khay\/luu/.test(trang)
    && /Bì trên cân \(g\)/.test(trang) && /Bì khay cài \(g\)/.test(trang));
  ok('Hướng dẫn: mục Bì khay đặt sẵn, ghi rõ chưa thử trên cân thật, cách thử khay rỗng (-0.020) và cách gỡ (0 g)',
    /Bì khay đặt sẵn/.test(hd) && /Chưa thử trên cân thật/i.test(hd) && /-0\.020/.test(hd) && /0 g/.test(hd));
}
