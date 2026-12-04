/**
 * BEEFTOWN KHO — QUÉT NHÃN CÂN VÀO TỒN (không qua pha lóc)
 * ========================================================
 *
 *     node test/test-kho-quet-ton-dau.mjs
 *
 * Trang /noi-bo/kho/cai-dat/quet-ton-dau (Khánh 04/12/2026: "Cho tôi quét hàng loạt lên nhé, mở 1 cổng riêng").
 * Logic thuần ở web/src/lib/kho/quet-ton-dau.ts; ghi qua đúng kho_luu_ton_dau_ky của Tồn đầu kỳ (không hàm mới).
 *
 *   1–6. Hàm thuần: mỗi nhãn một gói, kg cộng theo gram; trừ bì mỗi gói; nhãn hỏng, mã lạ, món ngừng dùng; cùng một
 *        mã quét nhiều lần (tính đủ, liệt kê); ô mã, mã giảm giá; hạn = ngày + hạn mặc định (qua tháng, qua năm);
 *        nơi phải là kho / quầy đang dùng; món không đếm gói; quá nhiều mã; giá vốn chỉ người xem giá.
 *   7.   Trang: chặn quyền nhap như database, form xác nhận có ma_gui, giá chỉ khi xem giá, ô menu, mục hướng dẫn.
 *   8.   Database thật (PGlite, mọi migration): kết quả quét → kho_luu_ton_dau_ky — thủ kho (chờ duyệt), quản lý (tự
 *        duyệt, tồn quầy đúng kg đã trừ bì, đúng số gói, đúng hạn), bấm hai lần một lượt, NV quầy / vai khác chi nhánh
 *        / chưa đăng nhập bị từ chối. Cuối cùng kho_doi_soat_ton() rỗng.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dungDatabase, taoBoDem, UID, maGui } from './kho-chung.mjs';
import {
  xemTruocQuetTonDau, ganGiaQuet, O_GIA_QUET, TOI_DA_NHAN_MOT_LUOT, BI_TOI_DA_GRAM,
} from '../../web/src/lib/kho/quet-ton-dau.ts';
import { dongGuiTonDau, docDongGuiTonDau } from '../../web/src/lib/kho/thiet-lap.ts';
import { tinhSoKiemTra } from '../../web/src/lib/kho/ma-vach.ts';
import { MUC_KHO } from '../../web/src/lib/kho/dieu-huong.ts';
import { MUC_HUONG_DAN } from '../../web/src/lib/kho/huong-dan.ts';

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN KHO — QUÉT NHÃN CÂN VÀO TỒN');

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TRANG = join(GOC, 'web', 'src', 'pages', 'noi-bo', 'kho', 'cai-dat', 'quet-ton-dau.astro');

/** Nhãn cân mẫu 2XCCCCCWWWWWK: "20" + mã hàng 5 số + gram 5 số + số kiểm tra. */
const nhan = (maCan, gram, dau = '20') => {
  const muoiHai = `${dau}${String(maCan).padStart(5, '0')}${String(gram).padStart(5, '0')}`;
  return muoiHai + tinhSoKiemTra(muoiHai);
};

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const MH = [
  { id: id(1), ma: 'C-RIB-STEAK', ten: 'Đầu thăn ngoại', loai: 'phan_cat', dem_goi: true, don_vi_goi: 'gói', han_dung_ngay: 4, dang_dung: true, ma_can: '1011' },
  { id: id(2), ma: 'FLAT-IRON', ten: 'Lõi vai bò', loai: 'phan_cat', dem_goi: true, don_vi_goi: 'gói', han_dung_ngay: 4, dang_dung: true, ma_can: '1017' },
  { id: id(3), ma: 'P-VUN-XAY', ten: 'Bò vụn xay', loai: 'phu_pham', dem_goi: false, don_vi_goi: 'khay', han_dung_ngay: 2, dang_dung: true, ma_can: '1014' },
  { id: id(4), ma: 'UPPER-SIRLOIN', ten: 'Thăn mông bò', loai: 'phan_cat', dem_goi: true, don_vi_goi: 'gói', han_dung_ngay: 4, dang_dung: false, ma_can: '1015' },
  { id: id(5), ma: 'KHONG-HAN', ten: 'Món chưa có hạn', loai: 'phan_cat', dem_goi: true, don_vi_goi: 'gói', han_dung_ngay: null, dang_dung: true, ma_can: '1030' },
  { id: id(6), ma: 'TANG-NAC', ten: 'Nạc vai nguyên tảng', loai: 'tang', dem_goi: true, don_vi_goi: 'tảng', han_dung_ngay: 30, dang_dung: true, ma_can: null },
];
const VT = [
  { id: id(101), ten: 'Kho lạnh', loai: 'kho', dang_dung: true },
  { id: id(102), ten: 'Quầy thịt', loai: 'quay', dang_dung: true },
  { id: id(103), ten: 'Hàng chờ hủy', loai: 'cho_huy', dang_dung: true },
  { id: id(104), ten: 'Quầy cũ', loai: 'quay', dang_dung: false },
];
const NGAY = '2026-12-04';
const ctx = (them = {}) => ({ matHang: MH, viTri: VT, viTriId: id(102), ngay: NGAY, ...them });
const dongCua = (kq, ma) => kq.dong.find(d => d.ma_mat_hang === ma);

// ===========================================================================
await nhom('1 · MỖI NHÃN MỘT GÓI, KG CỘNG THEO GRAM', async () => {
  const o = [nhan(1011, 452), nhan(1011, 1310), nhan(1017, 100), nhan(1011, 238), nhan(1017, 200)].join('\n');
  const kq = xemTruocQuetTonDau(o, ctx());
  ok('Không lỗi, 2 món theo thứ tự quét thấy lần đầu', kq.loi.length === 0 && kq.dong.map(d => d.ma_mat_hang).join() === 'C-RIB-STEAK,FLAT-IRON',
     kq.loi.join(' | '));
  ok('Đầu thăn ngoại: 3 gói, 2,000 kg', dongCua(kq, 'C-RIB-STEAK').so_goi === 3 && dongCua(kq, 'C-RIB-STEAK').so_kg === 2);
  ok('Lõi vai: 0,1 + 0,2 = 0,3 kg đúng (cộng theo gram, không 0,30000000000000004)', dongCua(kq, 'FLAT-IRON').so_kg === 0.3);
  ok('Đếm: 5 mã, 5 gói', kq.soMa === 5 && kq.soGoi === 5);
  ok('Mọi dòng vào nơi đã chọn, số thứ tự 1, 2', kq.dong.every(d => d.vi_tri_id === id(102) && d.ten_vi_tri === 'Quầy thịt')
    && kq.dong.map(d => d.stt).join() === '1,2');
  ok('Không gửi giá, không gửi hạn tay (database tự tính hạn mặc định)', kq.dong.every(d => d.don_gia_kg === null && d.han_dung === null));
  const dan = xemTruocQuetTonDau(`${nhan(1011, 452)}, ${nhan(1011, 500)}  ${nhan(1017, 300)};${nhan(1017, 300)}`, ctx());
  ok('Dán nhiều mã cách nhau bằng dấu phẩy / khoảng trắng / chấm phẩy vẫn đọc', dan.soMa === 4 && dan.soGoi === 4);
  const trong = xemTruocQuetTonDau('  \n \n', ctx());
  ok('Ô trống: 0 mã, không dòng', trong.soMa === 0 && trong.dong.length === 0);
});

// ===========================================================================
await nhom('2 · TRỪ BÌ MỖI GÓI', async () => {
  const o = [nhan(1011, 452), nhan(1011, 1310), nhan(1014, 520)].join('\n');
  const kq = xemTruocQuetTonDau(o, ctx({ biGram: 20 }));
  ok('Đầu thăn: (452 − 20) + (1310 − 20) = 1,722 kg', dongCua(kq, 'C-RIB-STEAK').so_kg === 1.722, String(dongCua(kq, 'C-RIB-STEAK')?.so_kg));
  ok('Vụn xay: 520 − 20 = 0,5 kg', dongCua(kq, 'P-VUN-XAY').so_kg === 0.5);
  ok('Không ghi bì = không trừ', dongCua(xemTruocQuetTonDau(o, ctx()), 'C-RIB-STEAK').so_kg === 1.762);
  const nhe = xemTruocQuetTonDau([nhan(1011, 20), nhan(1011, 19), nhan(1011, 21)].join('\n'), ctx({ biGram: 20 }));
  ok('Nhãn nhẹ hơn hoặc bằng bì → báo hỏng, không tính; nhãn 21 g còn 1 g', nhe.nhanHong.length === 2
    && nhe.nhanHong.every(h => /bì 20 g/.test(h.loi)) && dongCua(nhe, 'C-RIB-STEAK')?.so_kg === 0.001 && dongCua(nhe, 'C-RIB-STEAK')?.so_goi === 1,
    JSON.stringify(nhe.nhanHong));
  for (const bi of [-1, BI_TOI_DA_GRAM + 1, 2.5, Number.NaN]) {
    const sai = xemTruocQuetTonDau(o, ctx({ biGram: bi }));
    ok(`Bì ${bi} → chặn, không dòng nào`, sai.loi.length === 1 && /Bì mỗi gói/.test(sai.loi[0]) && sai.dong.length === 0);
  }
  ok(`Bì ${BI_TOI_DA_GRAM} g vẫn nhận`, xemTruocQuetTonDau(nhan(1011, 1310), ctx({ biGram: BI_TOI_DA_GRAM })).loi.length === 0);
  ok('Câu lỗi bì có bản tiếng Anh', /tare per pack/i.test(xemTruocQuetTonDau(o, ctx({ biGram: -1 }), 'en').loi[0]));
});

// ===========================================================================
await nhom('3 · NHÃN HỎNG, MÃ LẠ, MÓN NGỪNG DÙNG, NHÃN TRÙNG', async () => {
  const hong = nhan(1011, 452).slice(0, 12) + ((Number(nhan(1011, 452)[12]) + 1) % 10);
  const o = [hong, '12345', nhan(1011, 452, '99'), nhan(1011, 0), nhan(1015, 400), nhan(1015, 410), nhan(9999, 100),
    nhan(1011, 452), nhan(1011, 452), nhan(1011, 452), nhan(1017, 300)].join('\n');
  const kq = xemTruocQuetTonDau(o, ctx());
  ok('4 nhãn không đọc được (số kiểm tra, không 13 số, đầu mã lạ, 0 gram)', kq.nhanHong.length === 4,
     JSON.stringify(kq.nhanHong));
  ok('Lý do rõ từng nhãn', /số kiểm tra/.test(kq.nhanHong[0].loi) && /13 số/.test(kq.nhanHong[1].loi) && /nhãn cân/.test(kq.nhanHong[2].loi)
    && /bằng 0/.test(kq.nhanHong[3].loi));
  ok('Món đã ngừng (Thăn mông 1015) và mã không ai dùng → mã lạ, đếm gói', kq.maLa.length === 2
    && kq.maLa.find(m => m.maCan === '1015')?.soGoi === 2 && kq.maLa.find(m => m.maCan === '9999')?.soGoi === 1, JSON.stringify(kq.maLa));
  ok('Nhãn hỏng / mã lạ không chặn món còn lại', kq.loi.length === 0 && kq.dong.length === 2);
  ok('Cùng một mã quét 3 lần: tính đủ 3 gói và được liệt kê', dongCua(kq, 'C-RIB-STEAK').so_goi === 3
    && kq.trung.length === 1 && kq.trung[0].lan === 3 && kq.trung[0].tenMon === 'Đầu thăn ngoại' && kq.trung[0].ma === nhan(1011, 452));
  const en = xemTruocQuetTonDau(o, ctx(), 'en');
  ok('Lý do nhãn hỏng theo tiếng Anh ở màn tiếng Anh', /check digit/i.test(en.nhanHong[0].loi));
  ok('Mã có số 0 đầu ("01011" trên nhãn) khớp ma_can "1011"', nhan(1011, 452).slice(2, 7) === '01011' && dongCua(kq, 'C-RIB-STEAK'));
});

// ===========================================================================
await nhom('4 · Ô MÃ, MÃ GIẢM GIÁ, MẪU MÃ VẠCH CỦA CHI NHÁNH', async () => {
  const oMa = [{ mat_hang_id: id(2), so_o: 1, ma_can: '2001' }];
  const maGiam = [{ mat_hang_id: id(1), phan_tram: 30, ma_can: '3001' }];
  const kq = xemTruocQuetTonDau([nhan(2001, 250), nhan(3001, 400), nhan(1011, 100)].join('\n'), ctx({ oMa, maGiam }));
  ok('Nhãn ô mã → món của ô; nhãn mã giảm → món đó, cộng chung với mã của chính món',
     dongCua(kq, 'FLAT-IRON')?.so_kg === 0.25 && dongCua(kq, 'C-RIB-STEAK')?.so_goi === 2 && dongCua(kq, 'C-RIB-STEAK')?.so_kg === 0.5);
  ok('Không truyền ô mã thì nhãn ô mã là mã lạ', xemTruocQuetTonDau(nhan(2001, 250), ctx()).maLa.length === 1);
  const muoiHai = `21${'01011'}${'00452'}`;
  const ma21 = muoiHai + tinhSoKiemTra(muoiHai);
  ok('Mẫu "21XCCCCCWWWWWK" của chi nhánh: đọc nhãn đầu 21', xemTruocQuetTonDau(ma21, ctx({ mau: '21CCCCCWWWWWK' })).dong.length === 1
    && xemTruocQuetTonDau(ma21, ctx({ mau: '20CCCCCWWWWWK' })).nhanHong.length === 1);
  const tien = xemTruocQuetTonDau(nhan(1011, 452), ctx({ mau: '2XCCCCCPPPPPK' }));
  ok('Mẫu in tiền (không có kg) → nhãn không dùng được, báo rõ', tien.nhanHong.length === 1 && /trọng lượng/.test(tien.nhanHong[0].loi));
});

// ===========================================================================
await nhom('5 · HẠN DÙNG, NƠI ĐỂ, MÓN KHÔNG ĐẾM GÓI, GIỚI HẠN', async () => {
  const kq = xemTruocQuetTonDau([nhan(1011, 300), nhan(1014, 500), nhan(1014, 700)].join('\n'), ctx());
  ok('Hạn = ngày ghi + hạn mặc định (4 ngày)', dongCua(kq, 'C-RIB-STEAK').han_se_dung === '2026-12-08');
  ok('Qua năm: 31/12 + 4 ngày = 04/01 năm sau', dongCua(xemTruocQuetTonDau(nhan(1011, 300), ctx({ ngay: '2026-12-31' })), 'C-RIB-STEAK')
    .han_se_dung === '2027-01-04');
  ok('Qua tháng 2: 27/02/2027 + 2 ngày = 01/03', dongCua(xemTruocQuetTonDau(nhan(1014, 300), ctx({ ngay: '2027-02-27' })), 'P-VUN-XAY')
    .han_se_dung === '2027-03-01');
  ok('Món không đếm gói (vụn xay): số gói 0, kg cộng đủ', dongCua(kq, 'P-VUN-XAY').so_goi === 0 && dongCua(kq, 'P-VUN-XAY').so_kg === 1.2);
  const khongHan = xemTruocQuetTonDau([nhan(1030, 300), nhan(1011, 300)].join('\n'), ctx());
  ok('Món chưa có hạn mặc định → chặn, câu nêu tên món', khongHan.loi.length === 1 && /^Món chưa có hạn: chưa cài hạn/.test(khongHan.loi[0]));
  for (const [ten, v] of [['chưa chọn', null], ['hàng chờ hủy', id(103)], ['quầy đã ngừng', id(104)], ['id lạ', id(999)]]) {
    const r = xemTruocQuetTonDau(nhan(1011, 300), ctx({ viTriId: v }));
    ok(`Nơi ${ten} → chặn, không dòng`, r.dong.length === 0 && r.loi.some(l => /Chọn quầy hoặc kho/.test(l)));
  }
  ok('Kho lạnh cũng nhận', xemTruocQuetTonDau(nhan(1011, 300), ctx({ viTriId: id(101) })).dong[0]?.ten_vi_tri === 'Kho lạnh');
  const qua = Array.from({ length: TOI_DA_NHAN_MOT_LUOT + 1 }, () => nhan(1011, 300)).join('\n');
  const r = xemTruocQuetTonDau(qua, ctx());
  ok(`Quá ${TOI_DA_NHAN_MOT_LUOT} nhãn một lượt → chặn`, r.dong.length === 0 && r.loi.length === 1);
  ok(`Đúng ${TOI_DA_NHAN_MOT_LUOT} nhãn vẫn nhận`, xemTruocQuetTonDau(
    Array.from({ length: TOI_DA_NHAN_MOT_LUOT }, () => nhan(1011, 300)).join('\n'), ctx()).dong[0]?.so_goi === TOI_DA_NHAN_MOT_LUOT);
});

// ===========================================================================
await nhom('6 · DÒNG GỬI DATABASE VÀ GIÁ VỐN', async () => {
  const kq = xemTruocQuetTonDau([nhan(1011, 452), nhan(1014, 500)].join('\n'), ctx());
  const gui = dongGuiTonDau(kq.dong);
  ok('Dòng gửi chỉ các khóa kho_luu_ton_dau_ky nhận, không giá, không hạn', gui.every(g =>
    Object.keys(g).sort().join() === 'mat_hang_id,so_goi,so_kg,vi_tri_id'));
  ok('Đọc lại từ ô ẩn (người không xem giá): y hệt', JSON.stringify(docDongGuiTonDau(JSON.stringify(gui), false)) === JSON.stringify(gui));
  const ten = idMon => MH.find(m => m.id === idMon)?.ten ?? '?';
  const form = new Map([[`${O_GIA_QUET}0`, '450.000'], [`${O_GIA_QUET}1`, '']]);
  const co = ganGiaQuet(gui, form, true, ten);
  ok('Người xem giá: "450.000" → 450000; ô trống → không gửi giá', co.loi.length === 0 && co.gui[0].don_gia_kg === 450000
    && !('don_gia_kg' in co.gui[1]));
  const khong = ganGiaQuet(gui, form, false, ten);
  ok('Người không xem giá: mọi ô giá bị bỏ', khong.loi.length === 0 && khong.gui.every(g => !('don_gia_kg' in g)));
  const sai = ganGiaQuet(gui, new Map([[`${O_GIA_QUET}1`, 'abc']]), true, ten);
  ok('Giá gõ sai → câu lỗi theo tên món, không gắn giá nào', sai.loi.length === 1 && /^Bò vụn xay: giá "abc"/.test(sai.loi[0])
    && sai.gui.every(g => !('don_gia_kg' in g)));
  ok('Câu lỗi giá có bản tiếng Anh', /must be an amount/.test(ganGiaQuet(gui, new Map([[`${O_GIA_QUET}0`, 'x']]), true, ten, 'en').loi[0]));
});

// ===========================================================================
await nhom('7 · TRANG, MENU, HƯỚNG DẪN', async () => {
  const s = readFileSync(TRANG, 'utf8');
  const dau = s.slice(s.indexOf('---') + 3, s.indexOf('\n---', 4));
  ok('Chặn quyền nhap (đúng quyền database kiểm)', /if \(!k\.duoc\('nhap'\)\) return Astro\.redirect\('\/noi-bo\/kho', 302\);/.test(dau));
  ok('Không <script> riêng của trang (camera nằm trong QuetMa)', !/<script/i.test(s) && /<QuetMa /.test(s));
  ok('Bọc <Kho>, có <h1>, <BaoKho>', /<Kho k=\{k\}/.test(s) && /<h1>/.test(s) && /<BaoKho/.test(s));
  ok('Xác nhận mang ma_gui, ghi qua luuTonDauKy, thành công thì chuyenHuong', /name="ma_gui" value=\{maGui\}/.test(s)
    && /luuTonDauKy\(k\.client, k\.chiNhanh\.id, maGui, ngay, gia\.gui\)/.test(s) && /return chuyenHuong\(Astro,/.test(s));
  ok('Mã gửi mới chỉ ở lượt xem trước (crypto.randomUUID), lượt xác nhận giữ mã cũ',
     (s.match(/crypto\.randomUUID\(\)/g) ?? []).length === 1 && /maGui = String\(form\.get\('ma_gui'\)/.test(s));
  const html = s.slice(s.indexOf('\n---', 4) + 4);
  const cotGia = [...html.matchAll(/\{t\.cotGia\}|O_GIA_QUET\}\$\{i\}/g)];
  ok('Cột và ô giá vốn chỉ khi xem giá', cotGia.length === 2 && cotGia.every(m => /coGia &&/.test(html.slice(Math.max(0, m.index - 200), m.index))),
     String(cotGia.length));
  ok('Ô nhập cỡ chữ 16px, cao ≥ 48px', /\.qt-o \{[^}]*font-size: 16px[^}]*min-height: 48px/.test(s) && /\.qt-bi \{[^}]*font-size: 16px[^}]*min-height: 48px/.test(s));
  ok('Không bẫy {x.length && …}', !/\{\s*[a-zA-Z_.]+\.length\s*&&/.test(s));
  const muc = MUC_KHO.find(m => m.link === '/noi-bo/kho/cai-dat/quet-ton-dau');
  ok('Ô menu dưới Tồn kho, cùng quyền nhap với dòng chặn', muc?.cha === 'ton' && muc.quyen.join() === 'nhap');
  const hd = MUC_HUONG_DAN.find(m => m.id === 'quet-ton-dau');
  ok('Mục hướng dẫn "quet-ton-dau" có thật, link về trang', /huongDan="quet-ton-dau"/.test(s) && hd?.link?.href === '/noi-bo/kho/cai-dat/quet-ton-dau');
  const td = readFileSync(join(dirname(TRANG), 'ton-dau.astro'), 'utf8');
  ok('Trang Tồn đầu kỳ có lối sang trang quét', /href="\/noi-bo\/kho\/cai-dat\/quet-ton-dau"/.test(td));
});

// ===========================================================================
await nhom('8 · DATABASE THẬT: QUÉT → kho_luu_ton_dau_ky', async () => {
  const { db, cnA, cnB, duoi, duoiAnon } = await dungDatabase();
  const homNay = (await db.query(`select hom_nay_vn()::text as d`)).rows[0].d;
  await duoi(UID.qlA, `select kho_khoi_tao($1)`, [cnA.id]);
  await duoi(UID.qlB, `select kho_khoi_tao($1)`, [cnB.id]);
  await duoi(UID.qlA, `select kho_tao_danh_muc_mau()`);
  await db.query(`update kho_mat_hang set ma_can = '1011' where ma = 'C-NACVAI'`);
  await db.query(`update kho_mat_hang set ma_can = '1014' where ma = 'P-MO'`);
  const vtA = Object.fromEntries((await db.query(`select loai, id from kho_vi_tri where chi_nhanh_id = $1`, [cnA.id])).rows.map(r => [r.loai, r.id]));

  // Thủ kho đọc danh mục đúng như docMonTonDau (RLS cho đọc ma_can, không cột tiền).
  const docMon = async uid => (await duoi(uid, `select id, ma, ten, loai, dem_goi, don_vi_goi, han_dung_ngay, dang_dung, ma_can
    from kho_mat_hang order by loai, thu_tu, ten`)).rows.map(r => ({ ...r, han_dung_ngay: r.han_dung_ngay === null ? null : Number(r.han_dung_ngay) }));
  const docVt = async uid => (await duoi(uid, `select id, ten, loai, dang_dung from kho_vi_tri where chi_nhanh_id = $1`, [cnA.id])).rows;
  const monTk = await docMon(UID.thuKhoA);
  ok('Thủ kho đọc được mã cân của món', monTk.find(m => m.ma === 'C-NACVAI')?.ma_can === '1011');
  const luuTon = (uid, ma, dong, cn = cnA.id) => duoi(uid,
    `select kho_luu_ton_dau_ky(p_chi_nhanh_id => $1, p_ma_gui => $2, p_ngay => $3::date, p_dong => $4::jsonb) as kq`,
    [cn, ma, homNay, JSON.stringify(dong)]);
  const tonQuay = async ma => (await db.query(
    `select coalesce(sum(t.so_kg), 0)::float as kg, coalesce(sum(t.so_goi), 0)::int as goi from kho_ton t join kho_mat_hang m on m.id = t.mat_hang_id
     where t.vi_tri_id = $1 and m.ma = $2`, [vtA.quay, ma])).rows[0];

  // Thủ kho: quét 3 khay nạc vai + 1 khay mỡ, bì 20 g → chờ duyệt (thủ kho không duyệt phiếu nhập).
  const xemTk = xemTruocQuetTonDau([nhan(1011, 452), nhan(1011, 520), nhan(1011, 520), nhan(1014, 820)].join('\n'),
    { matHang: monTk, viTri: await docVt(UID.thuKhoA), viTriId: vtA.quay, ngay: homNay, biGram: 20 });
  ok('Xem trước của thủ kho: 2 món, không lỗi', xemTk.loi.length === 0 && xemTk.dong.length === 2, xemTk.loi.join(' | '));
  const guiTk = ganGiaQuet(dongGuiTonDau(xemTk.dong), new Map([[`${O_GIA_QUET}0`, '999000']]), false, () => '').gui;
  const tk = await luuTon(UID.thuKhoA, maGui(), guiTk);
  ok('Thủ kho ghi được → một phiếu TD- ở quầy, chờ duyệt', tk.loi === null && tk.rows[0].kq.phieu.length === 1
    && tk.rows[0].kq.phieu[0].vi_tri_id === vtA.quay && tk.rows[0].kq.phieu[0].trang_thai === 'cho_duyet', tk.loi ?? JSON.stringify(tk.rows?.[0]?.kq));
  ok('Chưa duyệt thì chưa vào tồn quầy', (await tonQuay('C-NACVAI')).kg === 0);

  // Quản lý (tự duyệt bật trong cài đặt): vào tồn ngay.
  const monQl = await docMon(UID.qlA);
  const xemQl = xemTruocQuetTonDau([nhan(1011, 452), nhan(1011, 520), nhan(1011, 520), nhan(1014, 820)].join('\n'),
    { matHang: monQl, viTri: await docVt(UID.qlA), viTriId: vtA.quay, ngay: homNay, biGram: 20 });
  const gia = ganGiaQuet(dongGuiTonDau(xemQl.dong), new Map([[`${O_GIA_QUET}0`, '420.000']]), true, () => '');
  const ma = maGui();
  const ql = await luuTon(UID.qlA, ma, gia.gui);
  ok('Quản lý ghi được → phiếu đã duyệt', ql.loi === null && ql.rows[0].kq.phieu[0]?.trang_thai === 'da_duyet', ql.loi ?? JSON.stringify(ql.rows?.[0]?.kq));
  const nac = await tonQuay('C-NACVAI');
  ok('Tồn quầy nạc vai = (452 + 520 + 520 − 3 × 20) g = 1,432 kg, 3 gói', nac.kg === 1.432 && nac.goi === 3, JSON.stringify(nac));
  ok('Tồn quầy mỡ = 0,8 kg (không đếm gói)', (await tonQuay('P-MO')).kg === 0.8);
  const { rows: lo } = await db.query(`select m.ma, l.han_dung::text as han, l.nguon, g.gia_tri::float as gia_tri
    from kho_phieu_nhap_dong d join kho_lo l on l.id = d.lo_id join kho_mat_hang m on m.id = l.mat_hang_id join kho_lo_gia g on g.lo_id = l.id
    join kho_phieu_nhap p on p.id = d.phieu_nhap_id where p.ma_gui_chung = $1`, [ma]);
  const loNac = lo.find(x => x.ma === 'C-NACVAI');
  ok('Lô nguồn tồn đầu kỳ, hạn database = hạn trang đã hiện', lo.length === 2 && lo.every(x => x.nguon === 'ton_dau')
    && loNac?.han === dongCua(xemQl, 'C-NACVAI').han_se_dung, JSON.stringify(lo));
  ok('Giá vốn lô = kg × giá đã gõ (1,432 × 420.000)', loNac?.gia_tri === 601440, String(loNac?.gia_tri));
  const lai = await luuTon(UID.qlA, ma, gia.gui);
  ok('Bấm Xác nhận hai lần (cùng ma_gui): trả phiếu cũ, không cộng lần hai',
     lai.loi === null && lai.rows[0].kq.da_co === true && (await tonQuay('C-NACVAI')).kg === 1.432);

  // Quyền: đúng như dòng chặn của trang.
  const nv = await luuTon(UID.nvQuayA, maGui(), gia.gui);
  ok('NV quầy (không có quyền nhap) bị từ chối', nv.loi !== null && /không được nhập tồn đầu kỳ/.test(nv.loi), nv.loi ?? 'ghi được');
  const kt = await luuTon(UID.keToanA, maGui(), gia.gui);
  ok('Kế toán (không có quyền nhap) bị từ chối', kt.loi !== null, kt.loi ?? 'ghi được');
  const khac = await luuTon(UID.qlB, maGui(), gia.gui, cnA.id);
  ok('Quản lý chi nhánh khác bị từ chối', khac.loi !== null, khac.loi ?? 'ghi được');
  const sangB = await luuTon(UID.qlB, maGui(), gia.gui, cnB.id);
  ok('Quầy của chi nhánh A gửi vào chi nhánh B bị từ chối', sangB.loi !== null && /kho hoặc quầy đang dùng/.test(sangB.loi), sangB.loi ?? 'ghi được');
  const nghi = await luuTon(UID.nghiViec, maGui(), gia.gui);
  ok('Nhân sự đã nghỉ bị từ chối', nghi.loi !== null, nghi.loi ?? 'ghi được');
  const anon = await duoiAnon(`select kho_luu_ton_dau_ky(p_chi_nhanh_id => $1, p_ma_gui => $2, p_ngay => $3::date, p_dong => $4::jsonb)`,
    [cnA.id, maGui(), homNay, JSON.stringify(gia.gui)]);
  ok('Chưa đăng nhập bị từ chối', anon.loi !== null);
  const thuKhoGia = await luuTon(UID.thuKhoA, maGui(), gia.gui);
  ok('Thủ kho gửi kèm giá (ô ẩn bị sửa tay) → database từ chối', thuKhoGia.loi !== null && /không điền giá/.test(thuKhoGia.loi), thuKhoGia.loi ?? 'ghi được');

  const { rows: ds } = await db.query(`select * from kho_doi_soat_ton()`);
  ok('kho_doi_soat_ton() rỗng', ds.length === 0, JSON.stringify(ds));
});

process.exit(ketThuc('QUÉT NHÃN CÂN VÀO TỒN'));
