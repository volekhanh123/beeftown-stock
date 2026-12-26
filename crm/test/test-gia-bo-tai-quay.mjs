/**
 * BEEFTOWN — GIÁ BÒ TẠI QUẦY Ở TRANG THỰC ĐƠN (0139)
 * ==================================================
 *
 *     node test/test-gia-bo-tai-quay.mjs
 *
 * Trang /thuc-don (vi, en, ko) có khối "Giá bò mỗi 100g". Giá đọc từ kho_mat_hang.gia_ban_kg — giá Beeftown Cân gửi
 * xuống cân, chưa gồm VAT — qua gia_bo_tai_quay_cong_khai() (anon); trang cộng VAT theo mức của ngày (lib/thue-vat.ts).
 *
 * Bất biến:
 *   1. Hàm công khai chỉ trả mã cân và giá mỗi 100g của phần cắt đang dùng, có mã cân, có giá; không tồn, không giá vốn,
 *      không tên nội bộ. Anon gọi được hàm, vẫn không đọc được bảng. Đổi giá trong kho thì hàm trả giá mới ngay.
 *   2. Web (lib/gia-bo-quay.ts): chỉ phần có trong PHAN_THEO_MA_CAN; dòng lạ, giá gõ nhầm bị bỏ; giá thấp trước; không bao
 *      giờ ném lỗi — lỗi, ném, hết giờ, chưa nối database đều ra danh sách rỗng (trang không có khối).
 *   3. Thuế: giá in ra = giá trong kho cộng đúng mức VAT đang ghi ở dòng dưới tiêu đề; mức thuế chỉ viết ở lib/thue-vat.ts;
 *      sang 00:00 ngày 01/01/2027 giờ Việt Nam thì 8% thành 10%.
 *   4. Trang: khối đứng đầu, chỉ khi có giá; không con số nào viết trong mã; giá chỉ nằm trong <span data-tien>; đủ ba thứ
 *      tiếng, không chữ cấm.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, taoClientPg } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WEB = join(GOC, 'web', 'src');
const nap = f => import(pathToFileURL(join(WEB, 'lib', f)).href);
const doc = (...p) => readFileSync(join(WEB, ...p), 'utf8');
const { PHAN_THEO_MA_CAN, cauVat, GIA_THAP_NHAT, GIA_CAO_NHAT, locGiaBo, docGiaBoQuay } = await nap('gia-bo-quay.ts');
const { MUC_VAT_MON_AN, vatMonAn, gomVat } = await nap('thue-vat.ts');
const { homNayVn } = await nap('gio-vn.ts');
const { PHAN_BO } = await nap('phan-bo.ts');
const { timChuoiCam } = await nap('chuoi-cam.js');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — GIÁ BÒ TẠI QUẦY Ở TRANG THỰC ĐƠN (0139)');
const { db, duoi, duoiAnon } = await dungDatabase();
const clientCua = await taoClientPg({ db, duoi, duoiAnon });

// Giá THỬ, không phải giá thật của quán.
const them = (ma, loai, ma_can, gia, dang_dung = true) => db.query(
  `insert into kho_mat_hang (ma, ten, loai, ma_can, gia_ban_kg, dang_dung) values ($1, $2, $3, $4, $5, $6)`,
  [ma, `Thử ${ma}`, loai, ma_can, gia, dang_dung]);
await them('TG-DE-SUON', 'phan_cat', '1018', 1410000);
await them('TG-DAU-THAN', 'phan_cat', '1011', 2510000);
await them('TG-FLAT', 'phan_cat', '1017', 1810000);
await them('TG-NGUNG', 'phan_cat', '1012', 690000, false);
await them('TG-CHUA-GIA', 'phan_cat', '1016', null);
await them('TG-GIA-0', 'phan_cat', '1019', 0);
await them('TG-GIA-LE', 'phan_cat', '1020', 1710005);
await them('TG-VUN', 'phu_pham', '1014', 250000);
await them('TG-TANG', 'tang', '1099', 900000);
await them('TG-KHONG-MA', 'phan_cat', null, 990000);

const congKhai = async () => (await duoiAnon('select * from gia_bo_tai_quay_cong_khai()', [])).rows ?? [];

// ===========================================================================
await nhom('1 · HÀM CÔNG KHAI: ĐÚNG HAI CỘT, ĐÚNG PHẦN ĐANG BÁN, ĐÚNG GIÁ TRONG KHO', async () => {
  const dong = await congKhai();
  ok('Anon gọi được; mỗi dòng đúng hai cột ma_can, gia_100g (không tồn, không giá vốn, không tên nội bộ)',
     dong.length > 0 && dong.every(d => Object.keys(d).sort().join() === 'gia_100g,ma_can'), JSON.stringify(dong));
  ok('Đúng ba phần: đang dùng, là phần cắt, có mã cân, có giá, giá chia hết cho 10; giá mỗi 100g = giá mỗi kg chia 10',
     JSON.stringify(dong.map(d => [d.ma_can, Number(d.gia_100g)])) === JSON.stringify([['1011', 251000], ['1017', 181000], ['1018', 141000]]),
     JSON.stringify(dong));
  const bang = await duoiAnon('select ma from kho_mat_hang', []);
  ok('Anon vẫn không đọc được bảng kho_mat_hang', !!bang.loi && /permission denied/i.test(bang.loi), bang.loi ?? JSON.stringify(bang.rows));
  await db.query(`update kho_mat_hang set gia_ban_kg = 1430000 where ma = 'TG-DE-SUON'`);
  ok('Đổi giá trong kho → hàm trả giá mới ngay', Number((await congKhai()).find(d => d.ma_can === '1018')?.gia_100g) === 143000);
  await db.query(`update kho_mat_hang set dang_dung = false where ma = 'TG-DE-SUON'`);
  ok('Ngừng dùng mặt hàng → dòng biến mất', !(await congKhai()).some(d => d.ma_can === '1018'));
  await db.query(`update kho_mat_hang set dang_dung = true, gia_ban_kg = 1410000 where ma = 'TG-DE-SUON'`);
});

// ===========================================================================
await nhom('2 · WEB: CHỈ PHẦN CÓ TRONG BẢNG, BỎ DÒNG LẠ VÀ GIÁ GÕ NHẦM, KHÔNG BAO GIỜ NÉM LỖI', async () => {
  const that = await docGiaBoQuay(clientCua('anon'));
  ok('Database thật, vai anon: dẻ sườn rồi đầu thăn ngoại (giá thấp trước); lõi vai bò mã 1017 không lên trang',
     JSON.stringify(that.map(b => [b.id, b.gia])) === JSON.stringify([['de-suon', 141000], ['dau-than-ngoai', 251000]]), JSON.stringify(that));
  const d = (ma_can, gia_100g) => ({ ma_can, gia_100g });
  ok('Mã lạ, mã là số, khóa của Object ("constructor"), dòng rác → bỏ',
     locGiaBo([d('9014', 25000), d(1011, 251000), d('constructor', 251000), null, 'x', 5, [], {}]).length === 0);
  ok(`Giá dưới ${GIA_THAP_NHAT}, trên ${GIA_CAO_NHAT}, số lẻ, chữ, null → bỏ dòng, dòng tốt vẫn giữ`,
     JSON.stringify(locGiaBo([d('1011', 9900), d('1016', 1990000), d('1018', 141000.5), d('1019', '251000'), d('1020', 171000), d('1011', null)]).map(b => b.id)) === '["loi-vai-nguyen-gan"]');
  ok('Hai dòng cùng mã → giữ dòng tốt đầu tiên', JSON.stringify(locGiaBo([d('1019', 9900), d('1019', 251000), d('1019', 260000)]).map(b => b.gia)) === '[251000]');
  ok('Cùng giá → theo thứ tự của lib/phan-bo.ts', JSON.stringify(locGiaBo([d('1019', 251000), d('1011', 251000)]).map(b => b.id)) === '["dau-than-ngoai","nac-vai"]');
  for (const v of [null, undefined, 'x', { a: 1 }, []]) ok(`Dữ liệu ${JSON.stringify(v) ?? 'undefined'} → []`, locGiaBo(v).length === 0);

  const log = [];
  const cu = console.error;
  console.error = (...a) => log.push(a.join(' '));
  try {
    ok('Chưa nối database (client null) → [], không log', (await docGiaBoQuay(null)).length === 0 && log.length === 0);
    const loi = await docGiaBoQuay({ rpc: async () => ({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } }) });
    ok('Chưa chạy 0139 (PGRST202) → [], đúng một dòng log [gia-bo]', loi.length === 0 && log.length === 1 && log[0].startsWith('[gia-bo]'), log.join(' | '));
    const nem = await docGiaBoQuay({ rpc: () => { throw new Error('fetch failed'); } });
    ok('Mất mạng (ném lỗi) → [], thêm một dòng log', nem.length === 0 && log.length === 2, log.join(' | '));
    const cham = await docGiaBoQuay({ rpc: () => new Promise(() => {}) }, 30);
    ok('Hết giờ → [], thêm một dòng log', cham.length === 0 && log.length === 3 && /hết giờ/.test(log[2]), log.join(' | '));
    const la = await docGiaBoQuay({ rpc: async () => ({ data: { x: 1 }, error: null }) });
    ok('Trả thứ không phải danh sách → [], thêm một dòng log', la.length === 0 && log.length === 4, log.join(' | '));
  } finally { console.error = cu; }
});

// ===========================================================================
await nhom('3 · THUẾ: MỘT CHỖ GHI MỨC THUẾ, ĐỔI ĐÚNG NGÀY, GIÁ CỘNG ĐÚNG', async () => {
  ok('26/12/2026 và 31/12/2026: 8%; 01/01/2027 trở đi: 10%',
     vatMonAn('2026-12-26') === 8 && vatMonAn('2026-12-31') === 8 && vatMonAn('2027-01-01') === 10 && vatMonAn('2027-06-30') === 10);
  ok('Đổi mức đúng nửa đêm giờ Việt Nam (16:59:59 và 17:00:00 UTC ngày 31/12/2026)',
     vatMonAn(homNayVn(Date.UTC(2026, 11, 31, 16, 59, 59))) === 8 && vatMonAn(homNayVn(Date.UTC(2026, 11, 31, 17, 0, 0))) === 10);
  ok('Không truyền ngày → mức của hôm nay giờ Việt Nam', vatMonAn() === vatMonAn(homNayVn()));
  ok('Ngày trước dòng đầu của bảng → vẫn ra một mức thuế, không ném lỗi', vatMonAn('2020-01-01') === MUC_VAT_MON_AN[0].phanTram);
  ok('Bảng mức thuế: ngày YYYY-MM-DD tăng dần, phần trăm là số nguyên 1 đến 20',
     MUC_VAT_MON_AN.every((m, i) => /^\d{4}-\d{2}-\d{2}$/.test(m.tuNgay) && Number.isInteger(m.phanTram) && m.phanTram >= 1 && m.phanTram <= 20
       && (i === 0 || MUC_VAT_MON_AN[i - 1].tuNgay < m.tuNgay)), JSON.stringify(MUC_VAT_MON_AN));
  ok('Cộng thuế: 141.000 → 152.280 (8%), 155.100 (10%); 251.000 → 271.080, 276.100; số lẻ làm tròn tới đồng',
     gomVat(141000, 8) === 152280 && gomVat(141000, 10) === 155100 && gomVat(251000, 8) === 271080 && gomVat(251000, 10) === 276100 && gomVat(141005, 8) === 152285);
  const thanh = doc('components', 'GiaBoTaiQuay.astro');
  ok('Component: một biến vat dùng cho cả giá và dòng ghi mức thuế, dòng đó đứng ngay dưới tiêu đề',
     (thanh.match(/vatMonAn\(/g) ?? []).length === 1 && thanh.includes('const vat = vatMonAn();') && thanh.includes('gomVat(b.gia, vat)')
       && /<h2 id="gb-tieu-de">\{c\.tieuDe\}<\/h2>\s*<p class="gb-vat" data-vat=\{vat\}>\{cauVat\(vat\)\[ngonNgu\]\}<\/p>/.test(thanh));
  ok('Component và lib giá bò không tự gõ mức thuế (8%, 10%, 1.08, 1.1)',
     !/\b(?:8|10)\s?%|\b1[.,](?:08|1)\b/.test((thanh + doc('lib', 'gia-bo-quay.ts')).replace(/\/\*[\s\S]*?\*\//g, '')));
});

// ===========================================================================
await nhom('4 · MÃ NGUỒN VÀ CÂU CHỮ', async () => {
  const idPhanBo = PHAN_BO.map(p => p.id);
  ok('Mọi phần trong PHAN_THEO_MA_CAN có mục ở lib/phan-bo.ts, không trùng; mã cân bốn chữ số',
     Object.values(PHAN_THEO_MA_CAN).every(id => idPhanBo.includes(id)) && new Set(Object.values(PHAN_THEO_MA_CAN)).size === Object.keys(PHAN_THEO_MA_CAN).length
       && Object.keys(PHAN_THEO_MA_CAN).every(m => /^[1-9]\d{3}$/.test(m)), JSON.stringify(PHAN_THEO_MA_CAN));
  const thanh = doc('components', 'GiaBoTaiQuay.astro');
  const lib = doc('lib', 'gia-bo-quay.ts');
  ok('Không giá nào viết trong mã (component, lib): giá chỉ đến từ database',
     !/\d{2,3}[.,]\d{3}\s*(?:đ|VND|동)/.test(thanh + lib) && !/\b(?:139|169|199|249)[._]?000\b/.test(thanh + lib));
  ok('Giá chỉ in một chỗ, trong <span data-tien>, qua gomVat rồi dinhDangGia',
     (thanh.match(/dinhDangGia\(/g) ?? []).length === 1 && thanh.includes('<p class="gb-gia"><span data-tien>{dinhDangGia(gomVat(b.gia, vat))}</span></p>'));
  const td = doc('components', 'TrangThucDon.astro');
  const viTri = s => td.indexOf(s);
  ok('TrangThucDon: khối Giá bò đứng trước mọi nhóm món, chỉ khi có giá; nút "Giá bò" đứng đầu hàng nút cùng điều kiện',
     viTri('{coGiaBo && <GiaBoTaiQuay ngonNgu={ngonNgu} giaBo={giaBo} />}') > viTri('<div class="td be-kem">')
       && viTri('{coGiaBo && <GiaBoTaiQuay ') < viTri('{coMonAn ? td.monAn.map(')
       && /const cacNut = \[\n\s*\.\.\.\(coGiaBo \? \[\{ id: 'gia-bo', ten: c\.tabGia \}\] : \[\]\),/.test(td)
       && td.includes('const coGiaBo = giaBo.length > 0;'));
  for (const tep of ['thuc-don.astro', 'en/menu.astro', 'ko/menu.astro']) {
    const s = doc('pages', ...tep.split('/'));
    ok(`pages/${tep}: đọc giá song song với thực đơn (docGiaBoQuay trong Promise.all), truyền giaBo`,
       /Promise\.all\(\[[^\]]*docGiaBoQuay\(\)\]\)/.test(s) && s.includes('giaBo={giaBo}'));
  }
  // Mỗi khóa chữ của khối và câu VAT: đủ ba thứ tiếng, không chữ cấm, bản tiếng Việt không dấu gạch dài.
  const chuKhoi = [...thanh.matchAll(/(\w+): \{\s*vi: '([^']+)',\s*en: '([^']+)',\s*ko: '([^']+)',?\s*\}/g)].map(m => ({ khoa: m[1], vi: m[2], en: m[3], ko: m[4] }));
  ok('Khối có năm khóa chữ (tiêu đề, "mỗi 100g", nhãn khay, còn khay, link)', chuKhoi.map(x => x.khoa).join() === 'tieuDe,moi,nhan,ghi,cachChon', chuKhoi.map(x => x.khoa).join());
  for (const x of [...chuKhoi, { khoa: 'cauVat 8%', ...cauVat(8) }, { khoa: 'cauVat 10%', ...cauVat(10) }]) {
    ok(`Chữ "${x.khoa}": đủ ba thứ tiếng, ko là chữ Hàn, không chữ cấm, không gạch dài`,
       /[가-힣]/.test(x.ko) && timChuoiCam([x.vi, x.en, x.ko].join(' | ')).length === 0 && !/[–—]/.test(x.vi + x.en + x.ko), JSON.stringify(x));
  }
  ok('Dòng VAT ghi đúng mức được truyền vào, ở cả ba thứ tiếng', [8, 10].every(p => Object.values(cauVat(p)).every(s => s.includes(`${p}%`))) && cauVat(8).vi === 'Giá đã gồm 8% VAT.');
  ok('Câu nhãn khay khớp thẻ đọc nhãn khay: số trên nhãn chưa gồm VAT, ba thứ tiếng',
     /chưa gồm VAT/.test(chuKhoi[2].vi) && /before VAT/.test(chuKhoi[2].en) && /부가세 별도/.test(chuKhoi[2].ko) && /chưa gồm VAT/.test(doc('components', 'NhanKhay.astro')));
  ok('Dòng dẫn đầu trang Thực đơn có chữ "quán nướng Hàn Quốc" (en "Korean BBQ", ko "고기구이")',
     /vi: 'Beeftown là quán nướng Hàn Quốc:/.test(td) && /en: 'Beeftown is a Korean BBQ restaurant:/.test(td) && /ko: 'Beeftown은 한국식 고기구이 식당이에요\./.test(td));
});

process.exit(ketThuc('GIÁ BÒ TẠI QUẦY Ở TRANG THỰC ĐƠN (0139)'));
