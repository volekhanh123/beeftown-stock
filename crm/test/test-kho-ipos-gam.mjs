/**
 * BEEFTOWN KHO — Món cân để đơn vị GAM trên FABi: kho đổi ra kg theo đơn vị của từng dòng (0130)
 * ==============================================================================================
 *
 *     node test/test-kho-ipos-gam.mjs
 *
 * Khánh muốn hóa đơn FABi in thịt bò theo gam ("120") thay vì kg ("0,12") — 05/12/2026. Hóa đơn in số lượng theo đơn
 * vị tính của món FABi, nên món bò trên FABi đổi từ "Kg" (unit_id KG) sang "Gram" (unit_id GR, đọc từ danh sách đơn
 * vị của FABi CMS); webhook iPOS DW khi đó gửi quantity 120, unit_id "GR". Hóa đơn ở đây dựng đúng dạng payload thật
 * và đi qua chính bộ đọc của web (phanTichHoaDon) rồi kho_ipos_nhan_callback. Phải đúng:
 *   · kho_ipos_kg_mot_don_vi_fabi: KG 1, GR 0,001, 100G / 100GR / LANG 0,1; hoa thường, khoảng trắng; đơn vị khác,
 *     không rõ → null; nội bộ (quản lý không gọi được);
 *   · dòng GR của món đếm khay: trừ đúng 1 khay, đúng kg tem (120 g = 0,12 kg), không hao hụt; bậc "mã món = mã cân"
 *     (0103) nhận dòng GR; hóa đơn trộn KG và GR cùng món đều đúng; lô về đúng 0/0;
 *   · không đổi hai lần: dòng GR thiếu hàng, thử lại khi có hàng → 0,2 kg (không phải 200 kg, không 0,0002 kg);
 *     dòng KG đã ghi không đổi khi thử lại;
 *   · món cân kg: 100G, LANG, GR, 100GR đổi đúng; ghép tay "theo kg" cũng đổi;
 *   · hủy hóa đơn GR → trả đúng khay, đúng kg;
 *   · không rõ đơn vị (không raw) hay đơn vị lạ ("GRAM") mà số lượng ≥ 20 → "Lỗi", câu nói rõ, không trừ; < 20 → kg
 *     như cũ; đơn vị KG số lớn → thiếu hàng như cũ (không vào lưới); GR dưới 1 (số kg lọt vào món gam) → "Lỗi";
 *   · web: hóa đơn quá lớn vẫn giữ sale_detail_id + unit_id từng dòng (không thông tin nào khác) → dòng GR vẫn đúng kg;
 *     hóa đơn lớn nhất mà web còn giữ raw đủ thì database cất được (0108 bỏ raw trên 32.000 byte jsonb);
 *   · món đếm khay ghép tay: GR luôn là khối lượng — chưa chọn "Bán theo" → kg (không thành 120 khay); "theo gói" →
 *     Lỗi, không trừ; cùng mã để KG thì vẫn đọc như trước;
 *   · kho_doi_soat_ton() rỗng.
 */

import { dungDatabase, taoBoDem, UID, maGui, UID_MAY_IPOS, themMayIpos } from './kho-chung.mjs';
import { phanTichHoaDon, TRUONG_IPOS } from '../../web/src/lib/kho/ipos.ts';
import { dichCau } from '../../web/src/lib/cau-noi-bo.ts';

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN KHO — iPOS: MÓN CÂN ĐỂ ĐƠN VỊ GAM TRÊN FABi');
const { db, cnA, cnB, duoi } = await dungDatabase();
await themMayIpos(db, cnA, cnB);
const MAY = UID_MAY_IPOS.mayIposA;

const homNay = (await db.query(`select hom_nay_vn()::text as d`)).rows[0].d;
const TU_LUC = new Date(Date.now() - 3 * 86400000).toISOString();

const MH = {};
let vt = {};

/** Nhãn cân EAN-13 theo mẫu mặc định 2XCCCCCWWWWWK (cân in gam ở 5 số trọng lượng). */
function nhan(maCan, kg) {
  const s = '20' + String(maCan).padStart(5, '0') + String(Math.round(kg * 1000)).padStart(5, '0');
  let t = 0;
  for (let i = 0; i < 12; i++) t += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
  return s + ((10 - t % 10) % 10);
}

async function nhapTonDau(dong, viTri) {
  const luu = await duoi(UID.qlA, `
    select * from kho_luu_phieu_nhap(
      p_id => null, p_chi_nhanh_id => $1, p_ma_gui => $2, p_phien_ban => null,
      p_loai => 'ton_dau', p_nha_cung_cap_id => null, p_vi_tri_id => $3, p_ngay_nhap => $4::date,
      p_so_hoa_don => null, p_ngay_hoa_don => null, p_han_thanh_toan => null,
      p_tien_thue => 0, p_chi_phi_khac => 0, p_ghi_chu => null, p_anh => '{}'::text[],
      p_truong_them => '{}'::jsonb, p_dong => $5::jsonb)`,
    [cnA.id, maGui(), viTri, homNay, JSON.stringify(dong)]);
  if (luu.loi) throw new Error(luu.loi);
  const p = luu.rows[0];
  for (const [sql, ts] of [[`select kho_gui_duyet_phieu_nhap($1, $2)`, [p.phieu_id, p.phien_ban_moi]],
                           [`select kho_duyet_phieu_nhap($1)`, [p.phieu_id]]]) {
    const r = await duoi(UID.qlA, sql, ts);
    if (r.loi) throw new Error(r.loi);
  }
  return (await db.query(`select l.* from kho_lo l join kho_phieu_nhap_dong d on d.id = l.phieu_nhap_dong_id
    where d.phieu_nhap_id = $1 order by d.thu_tu`, [p.phieu_id])).rows;
}

/** Pha lóc một tảng, quét tem từng khay (cân in gam). Trả lô ra của món cut (Ribeye 1011) ở quầy. */
async function phaLoc(loTang, khayKg) {
  const luu = await duoi(UID.thuKhoA, `
    select * from kho_luu_phien_pha(
      p_id => null, p_chi_nhanh_id => $1, p_ma_gui => $2, p_phien_ban => null,
      p_mat_hang_vao_id => $3, p_cong_thuc_id => null, p_ngay_pha => $4::date,
      p_ghi_chu => null, p_vao => $5::jsonb, p_ra => '[]'::jsonb)`,
    [cnA.id, maGui(), MH['T-THANNGOAI'].id, homNay, JSON.stringify([{ lo_id: loTang.id, vi_tri_id: vt.kho }])]);
  if (luu.loi) throw new Error(luu.loi);
  const id = luu.rows[0].phien_id;
  const q = await duoi(UID.thuKhoA, `select kho_quet_phien_pha(p_id => $1, p_ma_gui => $2, p_ma => $3::jsonb) as kq`,
    [id, maGui(), JSON.stringify(khayKg.map(kg => nhan(1011, kg)))]);
  if (q.loi) throw new Error(q.loi);
  const pb = (await db.query(`select phien_ban from kho_phien_pha where id = $1`, [id])).rows[0].phien_ban;
  const c = await duoi(UID.thuKhoA, `select kho_chot_phien_pha($1, $2)`, [id, pb]);
  if (c.loi) throw new Error(c.loi);
  return (await db.query(`select r.lo_id from kho_phien_pha_ra r where r.phien_pha_id = $1 and r.mat_hang_id = $2`,
    [id, MH['C-THANNGOAI'].id])).rows[0].lo_id;
}

const tonLo = async lo => {
  const r = (await db.query(`select coalesce(sum(so_goi), 0)::int goi, coalesce(sum(so_kg), 0) kg from kho_ton
    where lo_id = $1 and vi_tri_id = $2`, [lo, vt.quay])).rows[0];
  return { goi: r.goi, kg: Number(r.kg) };
};
const tonQuay = async ma => {
  const r = (await db.query(`select coalesce(sum(so_goi), 0)::int goi, coalesce(sum(so_kg), 0) kg from kho_ton
    where mat_hang_id = $1 and vi_tri_id = $2`, [MH[ma].id, vt.quay])).rows[0];
  return { goi: r.goi, kg: Number(r.kg) };
};
const gan = (a, b) => Math.abs(a - b) < 1e-9;

// ---- Hóa đơn iPOS DW đúng dạng FABi gửi thật, qua bộ đọc của web ------------------------------------------
let soHd = 0;
function gioFabi(phutTruoc) {
  const vn = new Date(Date.now() - phutTruoc * 60000 + 7 * 3600000);
  return { ngay: Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate()) / 1000 - 7 * 3600,
           gio: vn.getUTCHours(), phut: vn.getUTCMinutes() };
}
/** items: [{ ma, sl, donVi, ten?, gia? }] — gia là giá MỘT đơn vị FABi (gam: đồng/g). */
function hoaDonFabi(items, { saleId, datastate = 0 } = {}) {
  soHd += 1;
  const id = saleId ?? `SALE-GAM-${soHd}`;
  const g = gioFabi(10);
  return {
    sale_id: id, brand_id: 'BRAND-THU', store_id: 'STORE-THU', pos_type: 'POS_FABI', datastate,
    sale: { sale_id: id, store_id: 'STORE-THU', tran_no: `SLK${soHd}`, date_last: g.ngay, hour_last: g.gio, minute_last: g.phut },
    sale_detail: items.map((it, i) => ({
      sale_detail_id: `SD_${id}_${i}`, item_id: it.ma, description: it.ten ?? 'Đầu thăn ngoại (Ribeye)',
      unit_id: it.donVi, quantity: it.sl, price_org: it.gia ?? 2490, price_sale: it.gia ?? 2490,
      amount: Math.round(it.sl * (it.gia ?? 2490)), discount: 0,
    })),
  };
}
async function gui(hoaDon) {
  const r = await duoi(MAY, `select kho_ipos_nhan_callback($1, $2::jsonb) as kq`, [cnA.id, JSON.stringify(hoaDon)]);
  if (r.loi) throw new Error(r.loi);
  return (await db.query(`select d.* from kho_ipos_dong d join kho_ipos_hoa_don h on h.id = d.hoa_don_id
    where h.chi_nhanh_id = $1 and h.ma_hd = $2 order by d.khoa_dong`, [cnA.id, hoaDon.ma_hd])).rows;
}
async function ban(items, tuyChon) {
  const kq = phanTichHoaDon(hoaDonFabi(items, tuyChon));
  if (kq.loai !== 'hoa_don') throw new Error(kq.cau);
  return { dong: await gui(kq.hoaDon), maHd: kq.hoaDon.ma_hd };
}
const thuLai = () => duoi(MAY, `select kho_ipos_nhan_callback($1, '[]'::jsonb)`, [cnA.id]);
const dongTheoId = async id => (await db.query(`select * from kho_ipos_dong where id = $1`, [id])).rows[0];
const soCai = async id => (await db.query(`select * from kho_so_cai where chung_tu_loai = 'ban_hang' and chung_tu_id = $1
  order by created_at`, [id])).rows;
const tong = (ds, k) => ds.reduce((a, s) => a + Number(s[k]), 0);
async function doiSoat(ten) {
  const { rows } = await db.query(`select * from kho_doi_soat_ton()`);
  ok(`${ten}: tồn khớp sổ kho`, rows.length === 0, JSON.stringify(rows));
}

// ===========================================================================
await nhom('1 · CHUẨN BỊ: RIBEYE MÃ CÂN 1011 (ĐẾM KHAY), THỊT VỤN MÃ CÂN 1013 (KG) Ở QUẦY, TRỪ THEO iPOS', async () => {
  await duoi(UID.qlA, `select kho_khoi_tao($1)`, [cnA.id]);
  await duoi(UID.qlB, `select kho_khoi_tao($1)`, [cnB.id]);
  await duoi(UID.qlA, `select kho_tao_danh_muc_mau()`);
  await db.query(`update kho_mat_hang set ma_can = '1011', gia_ban_kg = 2490000, noi_de_sau_pha = 'quay' where ma = 'C-THANNGOAI'`);
  await db.query(`update kho_mat_hang set ma_can = '1013', gia_ban_kg = 250000 where ma = 'P-VUN'`);
  for (const r of (await db.query(`select * from kho_mat_hang`)).rows) MH[r.ma] = r;
  vt = Object.fromEntries((await db.query(`select loai, id from kho_vi_tri where chi_nhanh_id = $1`, [cnA.id])).rows.map(r => [r.loai, r.id]));
  await nhapTonDau([{ mat_hang_id: MH['P-VUN'].id, so_kg: 2, don_gia_kg: 150000 }], vt.quay);
  const chu = await duoi(UID.chu, `select kho_ipos_luu_cau_hinh($1, $2::jsonb)`, [cnA.id,
    JSON.stringify({ bat: true, pos_parent: 'BRAND-THU', pos_id: 'STORE-THU', vi_tri_ban_id: vt.quay })]);
  const cs = await duoi(UID.chu, `select kho_ipos_chuyen_sang($1, $2::timestamptz)`, [cnA.id, TU_LUC]);
  ok('Bật iPOS, trừ kho theo iPOS; quầy: thịt vụn 2 kg, chưa có khay Ribeye',
     chu.loi === null && cs.loi === null && gan((await tonQuay('P-VUN')).kg, 2) && (await tonQuay('C-THANNGOAI')).goi === 0,
     chu.loi ?? cs.loi ?? '');
});

// ===========================================================================
await nhom('2 · kho_ipos_kg_mot_don_vi_fabi: MÃ ĐƠN VỊ FABi → KG MỘT ĐƠN VỊ', async () => {
  const kg = async dv => {
    const v = (await db.query(`select kho_ipos_kg_mot_don_vi_fabi($1) as v`, [dv])).rows[0].v;
    return v === null ? null : Number(v);
  };
  ok('KG → 1; GR (Gram) → 0,001; 100G, 100GR ("1 Lạng (100gr)"), LANG → 0,1',
     await kg('KG') === 1 && await kg('GR') === 0.001 && await kg('100G') === 0.1 && await kg('100GR') === 0.1
     && await kg('LANG') === 0.1);
  ok('Hoa thường, khoảng trắng hai đầu: " gr " → 0,001, "kg" → 1',
     await kg(' gr ') === 0.001 && await kg('kg') === 1);
  ok('Đơn vị không phải cân nặng (HOP, MON, MG), rỗng, null → null',
     await kg('HOP') === null && await kg('MON') === null && await kg('MG') === null && await kg('') === null
     && await kg(null) === null);
  ok('Hàm nội bộ — quản lý không gọi được',
     /permission denied/.test((await duoi(UID.qlA, `select kho_ipos_kg_mot_don_vi_fabi('GR')`)).loi ?? ''));
});

// ===========================================================================
let loRib;
await nhom('3 · DÒNG GR THIẾU HÀNG, THỬ LẠI KHI CÓ HÀNG → ĐÚNG 0,2 KG (KHÔNG ĐỔI HAI LẦN)', async () => {
  const { dong: [d] } = await ban([{ ma: '01011', sl: 200, donVi: 'GR' }]);
  ok('"01011" 200 GR, quầy chưa có khay → thiếu hàng, lý do nói 0,2 kg, chưa ghi sổ',
     d.trang_thai === 'thieu_hang' && d.mat_hang_id === MH['C-THANNGOAI'].id && Number(d.so_kg) === 0.2
     && /\(0,2 kg\)/.test(d.ly_do ?? '') && (await soCai(d.id)).length === 0, JSON.stringify(d));

  const [tang] = await nhapTonDau([{ mat_hang_id: MH['T-THANNGOAI'].id, so_goi: 1, so_kg: 1.2, don_gia_kg: 900000 }], vt.kho);
  loRib = await phaLoc(tang, [0.2, 0.12, 0.245, 0.3]);
  const t0 = await tonLo(loRib);
  ok('Cắt tảng, quét 4 tem (200 · 120 · 245 · 300 g) → lô ở quầy 4 khay 0,865 kg', t0.goi === 4 && gan(t0.kg, 0.865), JSON.stringify(t0));

  const r = await thuLai();
  const d2 = await dongTheoId(d.id);
  const s2 = await soCai(d.id);
  ok('Thử lại → đã ghi: đúng 1 khay, −0,2 kg (không phải 200 kg hay 0,0002 kg), không dòng hao hụt',
     r.loi === null && d2.trang_thai === 'da_ghi' && d2.so_goi === 1 && Number(d2.so_kg) === 0.2
     && s2.length === 1 && s2[0].loai === 'ban' && Number(s2[0].so_kg) === -0.2 && s2[0].so_goi === -1,
     r.loi ?? JSON.stringify({ d2, s2 }));
  await doiSoat('Thiếu hàng rồi thử lại');
});

// ===========================================================================
let hdTron;
await nhom('4 · MỘT HÓA ĐƠN TRỘN KG VÀ GR CÙNG MÓN — MỖI DÒNG THEO ĐƠN VỊ CỦA NÓ, LÔ VỀ ĐÚNG 0', async () => {
  const kq = await ban([
    { ma: '01011', sl: 120, donVi: 'GR' },
    { ma: '01011', sl: 0.245, donVi: 'KG', gia: 2490000 },
    { ma: '01011', sl: 300, donVi: ' gr ' },
  ]);
  hdTron = kq.maHd;
  const [a, b, c] = kq.dong;
  const so = [await soCai(a.id), await soCai(b.id), await soCai(c.id)];
  ok('120 GR → 1 khay 0,12 kg; 0,245 KG (hóa đơn kiểu cũ) → 1 khay 0,245 kg; 300 " gr " → 1 khay 0,3 kg',
     [a, b, c].every(x => x.trang_thai === 'da_ghi' && x.so_goi === 1 && x.mat_hang_id === MH['C-THANNGOAI'].id)
     && Number(a.so_kg) === 0.12 && Number(b.so_kg) === 0.245 && Number(c.so_kg) === 0.3
     && tong(so[0], 'so_kg') === -0.12 && tong(so[1], 'so_kg') === -0.245 && tong(so[2], 'so_kg') === -0.3,
     JSON.stringify({ a, b, c, so }));
  const t = await tonLo(loRib);
  ok('Không dòng hao hụt nào; lô Ribeye về ĐÚNG 0 khay 0 kg',
     so.flat().every(s => s.loai === 'ban') && t.goi === 0 && t.kg === 0, JSON.stringify({ so, t }));

  const truoc = JSON.stringify(await soCai(b.id));
  await thuLai();
  ok('Thử lại không ghi lại dòng KG đã ghi (không đổi hai lần)',
     (await dongTheoId(b.id)).trang_thai === 'da_ghi' && JSON.stringify(await soCai(b.id)) === truoc);
  await doiSoat('Hóa đơn trộn đơn vị');
});

// ===========================================================================
await nhom('5 · MÓN CÂN KG (THỊT VỤN): 100G, LANG, GR, 100GR ĐỔI ĐÚNG · GHÉP TAY "THEO KG" CŨNG ĐỔI', async () => {
  const { dong } = await ban([
    { ma: '01013', sl: 2.5, donVi: '100G', ten: 'Thịt vụn' },
    { ma: '01013', sl: 1, donVi: 'LANG', ten: 'Thịt vụn' },
    { ma: '01013', sl: 150, donVi: 'GR', ten: 'Thịt vụn' },
    { ma: '01013', sl: 1, donVi: '100GR', ten: 'Thịt vụn' },
  ]);
  ok('2,5 × 100g → 0,25 kg; 1 lạng → 0,1 kg; 150 g → 0,15 kg; 1 × 100gr → 0,1 kg',
     dong.every(d => d.trang_thai === 'da_ghi' && d.mat_hang_id === MH['P-VUN'].id)
     && dong.map(d => Number(d.so_kg)).join() === '0.25,0.1,0.15,0.1', JSON.stringify(dong));
  ok('Quầy thịt vụn 2 − 0,6 = 1,4 kg', gan((await tonQuay('P-VUN')).kg, 1.4), JSON.stringify(await tonQuay('P-VUN')));

  await db.query(`insert into kho_ipos_ma_hang (chi_nhanh_id, ma_ipos, ten_ipos, kieu, mat_hang_id, don_vi_ban)
    values ($1, 'ITEM-VUN', 'Thịt vụn (món FABi riêng)', 'mon', $2, 'kg')`, [cnA.id, MH['P-VUN'].id]);
  const { dong: [g] } = await ban([{ ma: 'ITEM-VUN', sl: 200, donVi: 'GR', ten: 'Thịt vụn' }]);
  ok('Mã ITEM-VUN ghép tay "món, theo kg", đơn vị GR 200 → trừ 0,2 kg; quầy còn 1,2 kg',
     g.trang_thai === 'da_ghi' && Number(g.so_kg) === 0.2 && gan((await tonQuay('P-VUN')).kg, 1.2), JSON.stringify(g));
  await doiSoat('Món cân kg');
});

// ===========================================================================
await nhom('6 · HỦY HÓA ĐƠN CÓ DÒNG GR → TRẢ ĐÚNG KHAY, ĐÚNG KG', async () => {
  const huy = phanTichHoaDon(hoaDonFabi([
    { ma: '01011', sl: 120, donVi: 'GR' },
    { ma: '01011', sl: 0.245, donVi: 'KG', gia: 2490000 },
    { ma: '01011', sl: 300, donVi: ' gr ' },
  ], { saleId: hdTron, datastate: 2 }));
  const ds = await gui(huy.hoaDon);
  const t = await tonLo(loRib);
  ok('Hóa đơn hủy (datastate 2) → ba dòng đã hủy; lô Ribeye nhận lại 3 khay 0,665 kg',
     ds.every(d => d.trang_thai === 'da_huy') && t.goi === 3 && gan(t.kg, 0.665), JSON.stringify({ ds, t }));
  await doiSoat('Hủy hóa đơn gam');
});

// ===========================================================================
await nhom('7 · KHÔNG RÕ ĐƠN VỊ: ≥ 20 → LỖI, KHÔNG TRỪ · < 20 → KG NHƯ CŨ · KG SỐ LỚN → THIẾU HÀNG NHƯ CŨ', async () => {
  const khongRaw = async (maHd, sl) => gui({
    ma_hd: maHd, thoi_diem_ban: new Date(Date.now() - 600000).toISOString(), da_huy: false,
    dong: [{ khoa_dong: '0', ma_ipos: '01013', so_luong: sl, thanh_tien: 50000 }] });
  const truoc = (await tonQuay('P-VUN')).kg;
  const [l] = await khongRaw('KHONG-RAW-GAM-1', 250);
  ok('Hóa đơn không raw, "01013" số lượng 250 → Lỗi, câu nói rõ không trừ, không dòng sổ nào, tồn không đổi',
     l.trang_thai === 'loi'
     && l.ly_do === 'iPOS báo bán 250 "Thịt vụn" mà hóa đơn không ghi đơn vị — quá lớn để là kg (món trên FABi để theo gam?). Kho không trừ dòng này'
     && (await soCai(l.id)).length === 0 && gan((await tonQuay('P-VUN')).kg, truoc), JSON.stringify(l));
  ok('…câu lỗi có bản tiếng Anh',
     /^iPOS reports 250 of "Thịt vụn" sold but the bill has no unit/.test(dichCau('en', l.ly_do)), dichCau('en', l.ly_do));
  await thuLai();
  ok('…thử lại vẫn Lỗi, vẫn không trừ', (await dongTheoId(l.id)).trang_thai === 'loi' && (await soCai(l.id)).length === 0);

  const [k] = await khongRaw('KHONG-RAW-GAM-2', 0.25);
  ok('Hóa đơn không raw, số lượng 0,25 → kg như cũ: trừ 0,25 kg',
     k.trang_thai === 'da_ghi' && Number(k.so_kg) === 0.25 && gan((await tonQuay('P-VUN')).kg, truoc - 0.25), JSON.stringify(k));

  const { dong: [n] } = await ban([{ ma: '01013', sl: 25, donVi: 'KG', ten: 'Thịt vụn', gia: 250000 }]);
  ok('Đơn vị KG rõ ràng, 25 kg → không vào lưới: thiếu hàng như trước 0130', n.trang_thai === 'thieu_hang'
     && Number(n.so_kg) === 25, JSON.stringify(n));

  // Mã đơn vị lạ (không phải KG / GR / 100G / 100GR / LANG) với món ghép tay "theo kg" (ITEM-VUN, nhóm 5).
  const t1 = (await tonQuay('P-VUN')).kg;
  const { dong: [la] } = await ban([{ ma: 'ITEM-VUN', sl: 250, donVi: 'GRAM', ten: 'Thịt vụn' }]);
  ok('Đơn vị lạ "GRAM", ghép tay theo kg, số lượng 250 → Lỗi, câu nói rõ, không trừ (trước: trừ 250 kg)',
     la.trang_thai === 'loi'
     && la.ly_do === 'iPOS báo bán 250 "Thịt vụn" theo đơn vị GRAM — kho không đổi được đơn vị này ra kg, và số này quá lớn để là kg. Kho không trừ dòng này'
     && (await soCai(la.id)).length === 0 && gan((await tonQuay('P-VUN')).kg, t1), JSON.stringify(la));
  ok('…câu lỗi có bản tiếng Anh',
     dichCau('en', la.ly_do) === 'iPOS reports 250 of "Thịt vụn" sold in unit GRAM — stock cannot convert this unit to kg, and the number is too large to be kg. Stock was not deducted for this line',
     dichCau('en', la.ly_do));
  const { dong: [mon] } = await ban([{ ma: 'ITEM-VUN', sl: 0.3, donVi: 'MON', ten: 'Thịt vụn', gia: 250000 }]);
  ok('Đơn vị khác (MON), ghép tay theo kg, số lượng 0,3 → kg như trước 0130: trừ 0,3 kg',
     mon.trang_thai === 'da_ghi' && Number(mon.so_kg) === 0.3 && gan((await tonQuay('P-VUN')).kg, t1 - 0.3), JSON.stringify(mon));

  // Gam mà dưới 1: máy quầy đọc tem cân theo kg cho món để gam (600 g → 0,6 "GR").
  const t2 = (await tonQuay('P-VUN')).kg;
  const { dong: [nho] } = await ban([{ ma: '01013', sl: 0.6, donVi: 'GR', ten: 'Thịt vụn', gia: 250 }]);
  ok('"01013" 0,6 GR (số kg lọt vào món để gam) → Lỗi, câu nói rõ, không trừ (không thành 0,001 kg)',
     nho.trang_thai === 'loi'
     && nho.ly_do === 'iPOS báo bán 0,6 gam "Thịt vụn" — dưới 1 gam, giống số kg (máy quầy đọc tem cân theo kg?). Kho không trừ dòng này'
     && (await soCai(nho.id)).length === 0 && gan((await tonQuay('P-VUN')).kg, t2), JSON.stringify(nho));
  ok('…câu lỗi có bản tiếng Anh',
     dichCau('en', nho.ly_do) === 'iPOS reports 0,6 g of "Thịt vụn" sold — under 1 gram, looks like a kg figure (is the till reading scale labels as kg?). Stock was not deducted for this line',
     dichCau('en', nho.ly_do));
  await doiSoat('Không rõ đơn vị');
});

// ===========================================================================
await nhom('8 · WEB: HÓA ĐƠN QUÁ LỚN VẪN GIỮ ĐƠN VỊ TỪNG DÒNG → DÒNG GR VẪN ĐÚNG KG', async () => {
  const nho = phanTichHoaDon(hoaDonFabi([{ ma: '01013', sl: 100, donVi: 'GR', ten: 'Thịt vụn' }]));
  ok('Hóa đơn nhỏ: raw giữ đủ các khóa cho phép (có description, quantity)',
     nho.loai === 'hoa_don' && nho.hoaDon.raw?.sale_detail?.[0]?.description === 'Thịt vụn'
     && nho.hoaDon.raw.sale_detail[0].unit_id === 'GR' && nho.hoaDon.raw.sale?.tran_no !== undefined, JSON.stringify(nho.hoaDon?.raw));

  const nhieu = Array.from({ length: 150 }, (_, i) => ({
    ma: `ITEM-${String(i).padStart(4, '0')}`, sl: 1, donVi: 'MON', gia: 15000,
    ten: `Món ăn kèm số ${i} — rau cuốn, kim chi cải thảo, đậu hũ non, trứng hấp, canh tương đậu, cơm trắng` }));
  const lon = hoaDonFabi([...nhieu, { ma: '01013', sl: 150, donVi: 'GR', ten: 'Thịt vụn' }]);
  const kq = phanTichHoaDon(lon);
  const raw = kq.hoaDon?.raw;
  const khoaRaw = raw ? [...new Set(raw.sale_detail?.flatMap(d => Object.keys(d)) ?? [])].sort().join() : '';
  ok('Hóa đơn 151 dòng (raw đủ quá 20.000 ký tự) → raw chỉ còn sale_detail, mỗi dòng đúng sale_detail_id + unit_id',
     JSON.stringify({ sale_detail: lon.sale_detail }).length > TRUONG_IPOS.rawToiDa
     && kq.loai === 'hoa_don' && raw && Object.keys(raw).join() === 'sale_detail' && raw.sale_detail.length === 151
     && khoaRaw === 'sale_detail_id,unit_id' && raw.sale_detail[150].unit_id === 'GR',
     JSON.stringify({ khoaRaw, n: raw?.sale_detail?.length }));
  const truoc = (await tonQuay('P-VUN')).kg;
  const ds = await gui(kq.hoaDon);
  const g = ds.find(d => d.ma_ipos === '01013');
  ok('…gửi kho: dòng "01013" 150 GR trừ đúng 0,15 kg (không vào lưới "không rõ đơn vị")',
     g?.trang_thai === 'da_ghi' && Number(g.so_kg) === 0.15 && gan((await tonQuay('P-VUN')).kg, truoc - 0.15), JSON.stringify(g));
  const luu = (await db.query(`select raw from kho_ipos_hoa_don where chi_nhanh_id = $1 and ma_hd = $2`,
    [cnA.id, kq.hoaDon.ma_hd])).rows[0]?.raw;
  ok('…database cất raw gọn đó (151 dòng có unit_id)', luu?.sale_detail?.length === 151 && luu.sale_detail[150].unit_id === 'GR',
     JSON.stringify(luu)?.slice(0, 200));
  await doiSoat('Hóa đơn lớn');
});

// ===========================================================================
await nhom('9 · MÓN ĐẾM KHAY GHÉP TAY: GR LUÔN LÀ KHỐI LƯỢNG — CHƯA CHỌN "BÁN THEO" → KG · "THEO GÓI" → LỖI', async () => {
  await db.query(`insert into kho_ipos_ma_hang (chi_nhanh_id, ma_ipos, ten_ipos, kieu, mat_hang_id, don_vi_ban)
    values ($1, 'ITEM-RIB-GOI', 'Ribeye (ghép theo gói)', 'mon', $2, 'goi'),
           ($1, 'ITEM-RIB', 'Ribeye (ghép, chưa chọn bán theo)', 'mon', $2, null)`, [cnA.id, MH['C-THANNGOAI'].id]);
  const truoc = await tonLo(loRib);
  const { dong: [x] } = await ban([{ ma: 'ITEM-RIB-GOI', sl: 120, donVi: 'GR' }]);
  ok('Ghép tay "bán theo gói", FABi gửi 120 GR → Lỗi, câu nói rõ, không dòng sổ nào, lô không đổi (không thành 120 khay)',
     x.trang_thai === 'loi'
     && x.ly_do === `FABi bán "${MH['C-THANNGOAI'].ten}" theo đơn vị GR (khối lượng) mà Ghép món để bán theo gói — đổi "Bán theo" ở Ghép món thành kg`
     && (await soCai(x.id)).length === 0 && JSON.stringify(await tonLo(loRib)) === JSON.stringify(truoc), JSON.stringify(x));
  ok('…câu lỗi có bản tiếng Anh',
     dichCau('en', x.ly_do) === `FABi sells "${MH['C-THANNGOAI'].ten}" in GR (a weight) but Match dish has it sold by the pack — change "Sold by" in Match dish to kg`,
     dichCau('en', x.ly_do));

  const { dong: [y] } = await ban([{ ma: 'ITEM-RIB', sl: 120, donVi: 'GR' }]);
  ok('Ghép tay chưa chọn "Bán theo", 120 GR → đọc theo kg: đúng 1 khay 0,12 kg (trước 0130: 120 khay)',
     y.trang_thai === 'da_ghi' && y.so_goi === 1 && Number(y.so_kg) === 0.12, JSON.stringify(y));
  const { dong: [z] } = await ban([{ ma: 'ITEM-RIB', sl: 1, donVi: 'KG', gia: 2490000 }]);
  ok('…cùng mã mà FABi để KG, số lượng 1 → vẫn là 1 khay như trước 0130 (KG không đổi cách đọc)',
     z.trang_thai === 'da_ghi' && z.so_goi === 1, JSON.stringify(z));
  await doiSoat('Ghép tay món đếm khay');
});

// ===========================================================================
await nhom('10 · WEB ↔ DATABASE: RAW NÀO WEB GỬI CŨNG ĐƯỢC CẤT (0108 BỎ RAW TRÊN 32.000 BYTE JSONB)', async () => {
  // Dòng đủ mọi khóa rawGiu.dong, nhiều số (jsonb của số tốn hơn chữ) — trường hợp xấu nhất cho cỡ jsonb.
  const dongDu = (i, moTa) => ({ ma: `ITEM-${String(i).padStart(4, '0')}`, sl: 0.245, donVi: 'MON', gia: 2490000, ten: moTa });
  const themKhoa = hd => ({ ...hd, sale_detail: hd.sale_detail.map(d => ({ ...d, item_id_mapping: `${d.item_id}-M`,
    discount_amount: 123456, is_gift: 0, is_eat_with: 0, parent_item_id: '', package_id: '', promotion_id: '' })) });
  for (const [kieu, moTa] of [['tên ngắn, nhiều số', 'B'],
                               ['tên dài có dấu', 'Đầu thăn ngoại Úc ủ khô 21 ngày — phần đặc biệt của bếp trưởng']]) {
    let n = 1;
    const dung = k => themKhoa(hoaDonFabi([...Array.from({ length: k }, (_, i) => dongDu(i, moTa)),
      { ma: '01013', sl: 100, donVi: 'GR', ten: 'Thịt vụn' }]));
    while (phanTichHoaDon(dung(n + 1)).hoaDon.raw.sale !== undefined) n++;
    const kq = phanTichHoaDon(dung(n));
    const kyTu = JSON.stringify(kq.hoaDon.raw).length;
    const truoc = (await tonQuay('P-VUN')).kg;
    const ds = await gui(kq.hoaDon);
    const r = (await db.query(`select raw, pg_column_size(raw::text::jsonb) as c from kho_ipos_hoa_don where chi_nhanh_id = $1 and ma_hd = $2`,
      [cnA.id, kq.hoaDon.ma_hd])).rows[0];
    const g = ds.find(d => d.ma_ipos === '01013');
    ok(`Hóa đơn lớn nhất web còn giữ raw đủ (${kieu}: ${n + 1} dòng, ${kyTu} ký tự) → database cất raw (${r?.c} byte jsonb, dưới 32.000), dòng GR trừ 0,1 kg`,
       r?.raw?.sale !== undefined && r.c <= 32000 && r.raw.sale_detail?.length === n + 1 && g?.trang_thai === 'da_ghi'
       && Number(g.so_kg) === 0.1 && gan((await tonQuay('P-VUN')).kg, truoc - 0.1), JSON.stringify({ c: r?.c, g }));
    const lon = phanTichHoaDon(dung(n + 1));
    ok(`…thêm một dòng nữa → web chỉ giữ sale_detail_id + unit_id (raw gọn, ${JSON.stringify(lon.hoaDon.raw).length} ký tự)`,
       Object.keys(lon.hoaDon.raw).join() === 'sale_detail' && lon.hoaDon.raw.sale_detail.at(-1).unit_id === 'GR');
  }
  await doiSoat('Raw web gửi');
});

process.exit(ketThuc('iPOS: món cân để đơn vị gam trên FABi'));
