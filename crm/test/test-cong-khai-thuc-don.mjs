/**
 * BEEFTOWN — THỰC ĐƠN TRÊN TRANG CÔNG KHAI (web/src/lib/thuc-don.ts + web/THUC-DON.md)
 * ===================================================================================
 *
 *     node test/test-cong-khai-thuc-don.mjs
 *
 * Trang /thuc-don, /en/menu, /ko/menu đọc món qua thuc_don_cong_khai() (0011, 0036). Bất biến:
 *
 *   1. docThucDon() không bao giờ ném lỗi: chưa nối database → rỗng, không log; database
 *      lỗi / mạng ném lỗi → rỗng và ĐÚNG MỘT dòng log "[thuc-don]". Gọi đúng hàm, đúng ngôn ngữ.
 *   2. nhomThucDon(): giá null → không có vùng giá; nhóm "xem giá tại quầy" → KHÔNG BAO GIỜ có
 *      giá, kể cả khi database lỡ trả; món sống thiếu câu cảnh báo → bị bỏ; dòng hỏng → bị bỏ.
 *   3. Nhãn "Món sống" / "Có cồn" đủ vi, en, ko; dinhDangGia viết số kiểu Việt kèm "đ" (125.000 đ).
 *   4. MIGRATION 0129 (thực đơn chốt 01/12/2026) VÀ CÁC KHỐI SQL CỦA web/THUC-DON.md, theo thứ tự trong
 *      file, trên database có đủ migration (PGlite), gọi thuc_don_cong_khai() dưới vai anon như trang thật:
 *      công tắc tắt → rỗng; chỉ bật thực đơn → 29 món không cồn; bật cả rượu → đúng 33 món của bảng giá
 *      chép tay từ thuc_don.toml, đúng thứ tự, đúng giá từng đồng; không soju, không lẩu, không món đã tắt
 *      (25 món của 0096 thu hồi kèm lý do, nhóm soju / lẩu tắt); F03, F19 có cảnh báo ba thứ tiếng; trang
 *      tiếng Anh không còn chữ Việt; JSON-LD Menu (thucDonJsonLd) đúng kiểu, đúng 33 món và giá VND; CHECK
 *      mới cho công bố khi chưa có mô tả nhưng vẫn chặn [ngoặc vuông], tên rỗng, món sống thiếu cảnh báo;
 *      soju công bố lại vẫn không lên trang; chạy lại các khối và cả file 0129 không đổi gì (sửa tay còn
 *      nguyên); SQL thu hồi / tắt làm món biến mất. anon gọi được hàm nhưng KHÔNG đọc thẳng được bảng.
 *   5. KHÓA CHỮ: CẢ 33 dòng thuc_don_cong_khai() ở ba thứ tiếng trùng TỪNG CHỮ, từng cờ, đúng thứ tự với dữ
 *      liệu giả MON_MAU của web/kiem-tra/gia-supabase.mjs (thu-day-du vẽ trang từ đó) — sửa một chữ ở
 *      migration mà không sửa MON_MAU là đỏ. CAU_NHOM (câu dưới tên nhóm, web/src/lib/thuc-don.ts) so với
 *      bản chép tay, mọi khóa phải là mã nhóm đang dùng của 0129.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIB = join(GOC, 'web', 'src', 'lib');
const { docThucDon, nhomThucDon, dinhDangGia, thucDonJsonLd, NHAN_MON, THUC_DON_RONG, CAU_NHOM } =
  await import(pathToFileURL(join(LIB, 'thuc-don.ts')).href);
const { timChuoiCam } = await import(pathToFileURL(join(LIB, 'chuoi-cam.js')).href);
// Dữ liệu giả của thu-day-du (MON_MAU): các dòng thuc_don_cong_khai() mà trình duyệt được cho xem.
const { thucDon: thucDonGia, MON_MAU } = await import(pathToFileURL(join(GOC, 'web', 'kiem-tra', 'gia-supabase.mjs')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — THỰC ĐƠN TRÊN TRANG CÔNG KHAI');

/** Chạy fn, gom mọi dòng console.error trong lúc đó. */
async function ghiLog(fn) {
  const cu = console.error;
  const dong = [];
  console.error = (...a) => dong.push(a.join(' '));
  try { return { kq: await fn(), dong }; } finally { console.error = cu; }
}
const laRong = td => td === THUC_DON_RONG || (td && !td.coMon && !td.boTaiQuay.length && !td.monAn.length && !td.doUong.length);

/** Một dòng thuc_don_cong_khai() — đủ 15 cột như 0036. */
const dong = (them = {}) => ({
  nhom_ma: 'salad', nhom_ten: 'Salad & khai vị', nhom_loai: 'khai_vi', xem_gia_tai_quay: false,
  mon_ma: 'F01', ten: 'Salad Caesar', mo_ta: 'Xà lách romaine.', gia: null, muc_cay: null,
  co_con: false, la_mon_song: false, canh_bao: null, khau_phan: null, phien_ban: 'v1.0', cap_nhat_ngay: '2026-10-01',
  ...them,
});
const tatCaMon = td => [...td.boTaiQuay, ...td.monAn, ...td.doUong].flatMap(n => n.mon);

// ===========================================================================
await nhom('1 · docThucDon: KHÔNG BAO GIỜ NÉM LỖI, LỖI THÌ ĐÚNG MỘT DÒNG LOG', async () => {
  let r = await ghiLog(() => docThucDon('vi', null));
  ok('Chưa nối database → thực đơn rỗng', laRong(r.kq));
  ok('Chưa nối database → không log (đó là trạng thái bình thường)', r.dong.length === 0, r.dong.join(' | '));

  const loi = { rpc: async () => ({ data: null, error: { code: 'PGRST002', message: 'Could not query the database for the schema cache' } }) };
  r = await ghiLog(() => docThucDon('en', loi));
  ok('Database trả lỗi → rỗng', laRong(r.kq));
  ok('Database trả lỗi → đúng một dòng log [thuc-don] có mã lỗi', r.dong.length === 1 && /\[thuc-don\].*PGRST002/.test(r.dong[0]), r.dong.join(' | '));

  const nem = { rpc: async () => { throw new Error('fetch failed'); } };
  r = await ghiLog(() => docThucDon('ko', nem));
  ok('Mạng ném lỗi → rỗng, không ném ra ngoài', laRong(r.kq));
  ok('Mạng ném lỗi → đúng một dòng log [thuc-don]', r.dong.length === 1 && /\[thuc-don\].*fetch failed/.test(r.dong[0]), r.dong.join(' | '));

  const nemChuoi = { rpc: async () => { throw 'ECONNRESET'; } };
  r = await ghiLog(() => docThucDon('vi', nemChuoi));
  ok('Ném thứ không phải Error → vẫn rỗng, một dòng log', laRong(r.kq) && r.dong.length === 1, r.dong.join(' | '));

  for (const nn of ['vi', 'en', 'ko']) {
    let goi = null;
    const tot = { rpc: async (ham, ts) => { goi = { ham, ts }; return { data: [dong()], error: null }; } };
    r = await ghiLog(() => docThucDon(nn, tot));
    ok(`[${nn}] Gọi đúng thuc_don_cong_khai với p_ngon_ngu = '${nn}', không tham số nào khác`,
       goi?.ham === 'thuc_don_cong_khai' && JSON.stringify(goi?.ts) === JSON.stringify({ p_ngon_ngu: nn }), JSON.stringify(goi));
    ok(`[${nn}] Database trả dữ liệu → có món, không log`, r.kq.coMon === true && r.dong.length === 0, r.dong.join(' | '));
  }

  r = await ghiLog(() => docThucDon('vi', { rpc: async () => ({ data: null, error: null }) }));
  ok('Database trả null (công tắc tắt) → rỗng, không log', laRong(r.kq) && r.dong.length === 0);
});

// ===========================================================================
await nhom('2 · nhomThucDon: GIÁ, NHÓM XEM GIÁ TẠI QUẦY, MÓN SỐNG, DÒNG HỎNG', async () => {
  let td = nhomThucDon([dong({ gia: null })]);
  ok('gia null → mon.gia null (không có vùng giá)', td.monAn[0]?.mon[0]?.gia === null, JSON.stringify(td.monAn[0]?.mon[0]));

  td = nhomThucDon([dong({ gia: '125000' })]);
  ok('Giá đã duyệt (PostgREST trả bigint dạng chuỗi) → số 125000', td.monAn[0]?.mon[0]?.gia === 125000);

  for (const g of [-1, 'abc', NaN, Infinity, undefined]) {
    td = nhomThucDon([dong({ gia: g })]);
    ok(`Giá hỏng ${String(g)} → null`, td.monAn[0]?.mon[0]?.gia === null);
  }

  td = nhomThucDon([dong({ nhom_ma: 'bo-tai-quay', nhom_ten: 'Bò tại quầy', nhom_loai: 'thit_bo', xem_gia_tai_quay: true, mon_ma: 'B01', ten: 'Thăn lưng', gia: 259000 })]);
  ok('Nhóm xem giá tại quầy mà database lỡ trả giá 259000 → vẫn null', td.boTaiQuay[0]?.mon[0]?.gia === null, JSON.stringify(td.boTaiQuay[0]?.mon[0]));
  td = nhomThucDon([dong({ nhom_ma: 'goi-them', nhom_loai: 'goi_them', xem_gia_tai_quay: true, mon_ma: 'S01', ten: 'Set sốt', gia: 69000 })]);
  ok('Bất kỳ nhóm nào có xem_gia_tai_quay → không giá (không chỉ nhóm bò)', td.boTaiQuay[0]?.mon[0]?.gia === null);

  td = nhomThucDon([
    dong({ mon_ma: 'F03', ten: 'Bò sống trộn kiểu Hàn', la_mon_song: true, canh_bao: null }),
    dong({ mon_ma: 'F03b', ten: 'Bò sống 2', la_mon_song: true, canh_bao: '   ' }),
    dong({ mon_ma: 'F03c', ten: 'Bò sống 3', la_mon_song: true, canh_bao: 'Món dùng thịt bò sống.' }),
  ]);
  const mon = tatCaMon(td);
  ok('Món sống thiếu câu cảnh báo (null hoặc toàn khoảng trắng) → bị bỏ', mon.length === 1 && mon[0].ma === 'F03c', mon.map(m => m.ma).join(','));
  ok('Món sống có cảnh báo → giữ, kèm laMonSong và câu cảnh báo', mon[0]?.laMonSong === true && mon[0]?.canhBao === 'Món dùng thịt bò sống.');

  td = nhomThucDon([
    dong({ ten: null }), dong({ ten: '   ' }), dong({ nhom_loai: 'la_lam' }), null, 'rác',
    dong({ mon_ma: 'F02', ten: 'Salad bò nướng' }),
  ]);
  ok('Dòng không tên, loại nhóm lạ, dòng rác → bị bỏ, dòng tốt vẫn giữ', tatCaMon(td).map(m => m.ma).join(',') === 'F02',
     tatCaMon(td).map(m => m.ma).join(','));

  for (const v of [null, undefined, [], 'không phải mảng', { a: 1 }]) {
    ok(`Dữ liệu ${JSON.stringify(v) ?? 'undefined'} → thực đơn rỗng`, laRong(nhomThucDon(v)));
  }

  td = nhomThucDon([
    dong({ nhom_ma: 'goi-them', nhom_ten: 'Gọi thêm', nhom_loai: 'goi_them', mon_ma: 'S01', ten: 'Set sốt gọi thêm' }),
    dong({ nhom_ma: 'bo-tai-quay', nhom_ten: 'Bò tại quầy', nhom_loai: 'thit_bo', xem_gia_tai_quay: true, mon_ma: 'B01', ten: 'Thăn lưng' }),
    dong({ mon_ma: 'F01', ten: 'Salad Caesar' }),
    dong({ nhom_ma: 'com', nhom_ten: 'Cơm', nhom_loai: 'mon_chinh', mon_ma: 'F06', ten: 'Cơm chiên kimchi' }),
    dong({ mon_ma: 'F02', ten: 'Salad bò nướng' }),
    dong({ nhom_ma: 'khong-con', nhom_ten: 'Không cồn', nhom_loai: 'do_uong', mon_ma: 'D09', ten: 'Nước cam' }),
    dong({ nhom_ma: 'highball', nhom_ten: 'Highball', nhom_loai: 'do_uong', mon_ma: 'D02', ten: 'Highball cổ điển', co_con: true }),
  ]);
  ok('Ba phần: gọi thêm + thịt bò → Bò tại quầy; khai vị + món chính → Món ăn; đồ uống → Đồ uống',
     td.boTaiQuay.map(n => n.ma).join() === 'goi-them,bo-tai-quay' && td.monAn.map(n => n.ma).join() === 'salad,com'
       && td.doUong.map(n => n.ma).join() === 'khong-con,highball',
     JSON.stringify([td.boTaiQuay, td.monAn, td.doUong].map(p => p.map(n => n.ma))));
  ok('Món cùng nhóm gom về một nhóm, giữ thứ tự database trả', td.monAn[0].mon.map(m => m.ma).join() === 'F01,F02');
  ok('coMon, coDoUongCoCon, phienBan, capNhatNgay đọc đúng',
     td.coMon && td.coDoUongCoCon && td.phienBan === 'v1.0' && td.capNhatNgay === '2026-10-01');
  ok('Không món có cồn → coDoUongCoCon = false', nhomThucDon([dong()]).coDoUongCoCon === false);
});

// ===========================================================================
await nhom('3 · NHÃN MÓN ĐỦ BA THỨ TIẾNG, SỐ KIỂU VIỆT', async () => {
  for (const [khoa, nhan] of Object.entries(NHAN_MON)) {
    ok(`Nhãn ${khoa}: đủ vi, en, ko, không rỗng`, ['vi', 'en', 'ko'].every(nn => typeof nhan[nn] === 'string' && nhan[nn].trim()),
       JSON.stringify(nhan));
    ok(`Nhãn ${khoa}: bản tiếng Hàn là chữ Hàn, bản tiếng Anh không dấu Việt`,
       /[가-힣]/.test(nhan.ko) && !/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(nhan.en), JSON.stringify(nhan));
    ok(`Nhãn ${khoa}: không chữ cấm`, timChuoiCam(Object.values(nhan).join(' | ')).length === 0);
  }
  ok('Chỉ hai nhãn có căn cứ trong database (Món sống, Có cồn) — không tự thêm chay / cay / dị ứng',
     JSON.stringify(Object.keys(NHAN_MON).sort()) === JSON.stringify(['coCon', 'monSong']), Object.keys(NHAN_MON).join(','));
  for (const [so, mong] of [[125000, '125.000 đ'], [1000000, '1.000.000 đ'], [999, '999 đ'], [0, '0 đ'], [69000, '69.000 đ'], [1234.6, '1.235 đ']]) {
    ok(`dinhDangGia(${so}) = "${mong}"`, dinhDangGia(so) === mong, dinhDangGia(so));
  }
});

// ===========================================================================
// web/THUC-DON.md: mỗi khối ```sql đứng ngay sau <!-- sql:tên -->. Thứ tự khối trong file = thứ tự Khánh chạy.
const HUONG_DAN = readFileSync(join(GOC, 'web', 'THUC-DON.md'), 'utf8');
const KHOI = Object.fromEntries([...HUONG_DAN.matchAll(/<!--\s*sql:([a-z0-9-]+)\s*-->\s*```sql\n([\s\S]*?)```/g)].map(m => [m[1], m[2]]));
const COT_DONG_THUC_DON = [...readFileSync(join(LIB, 'thuc-don.ts'), 'utf8')
  .match(/export interface DongThucDon \{([\s\S]*?)\n\}/)?.[1].matchAll(/^\s+([a-z_]+):/gm) ?? []].map(m => m[1]);
// Tìm theo tên, không theo số: PR khác gộp trước thì số migration này có thể phải đánh lại.
const THU_MUC_MIGRATION = join(GOC, 'crm', 'supabase', 'migrations');
const SQL_0129 = readFileSync(join(THU_MUC_MIGRATION, readdirSync(THU_MUC_MIGRATION).find(f => /^\d{4}_thuc_don_chot_gia\.sql$/.test(f))), 'utf8');

/**
 * Thực đơn chốt 01/12/2026 — CHÉP TAY từ file sự thật thuc_don.toml (bảng giá John 30/11, 36 món; 3 soju không công
 * khai): [mã, nhóm, tên tiếng Việt, giá]. Thứ tự = thứ tự trang (nhóm, rồi món). Sai một giá, một tên ở migration là đỏ.
 */
const THUC_DON_CHOT = [
  ['S02', 'goi-them', 'Rau cuốn', 20000], ['S03', 'goi-them', 'Sốt phô mai', 15000], ['S04', 'goi-them', 'Sốt Tare Nhật Bản', 15000],
  ['S05', 'goi-them', 'Sốt Ssamjang Hàn Quốc', 15000], ['S06', 'goi-them', 'Dầu ớt cay', 15000], ['S07', 'goi-them', 'Kimchi', 25000],
  ['F03', 'salad', 'Tartare bò hoa tuyết', 239000], ['F01', 'salad', 'Caesar Salad', 89000], ['F24', 'salad', 'Salad bò', 109000],
  ['F04', 'com', 'Cơm trứng cá phô mai', 137000], ['F19', 'com', 'Cơm trộn bò sống cay', 169000],
  ['F05', 'com', 'Cơm trộn Hàn Quốc', 139000], ['F06', 'com', 'Cơm chiên kimchi bò', 129000],
  ['F25', 'mi-y', 'Mì Ý sốt kem bò Bulgogi', 127000], ['F09', 'mi-y', 'Mì Ý bò bằm sốt cà chua', 133000],
  ['F26', 'mi-y', 'Mì Ý tôm sốt kem cà chua', 135000],
  ['F10', 'mien-mi', 'Miến xào chảo nóng', 129000], ['F11', 'mien-mi', 'Mì lạnh cay đặc trưng', 119000],
  ['F12', 'canh', 'Canh kimchi', 132000], ['F27', 'canh', 'Canh đậu phụ mala', 137000], ['F13', 'canh', 'Canh tương đậu', 137000],
  ['F28', 'mon-them', 'Khoai tây chiên kimchi bò', 99000], ['F30', 'mon-them', 'Kem', 49000], ['F29', 'mon-them', 'Bánh gạo phô mai', 99000],
  ['D13', 'do-uong-signature', 'Milky Cloud Makgeolli', 79000], ['D01', 'do-uong-signature', 'Strawberry Crush', 79000],
  ['D29', 'do-uong-signature', 'Ruby Rouge', 79000], ['D16', 'bia', 'Bia tươi Sapporo', 79000],
  ['D30', 'khong-con', 'Ade dâu', 63000], ['D31', 'khong-con', 'Ade yuzu', 63000],
  ['D24', 'nuoc-ngot', 'Cola', 30000], ['D25', 'nuoc-ngot', 'Cola không đường', 30000], ['D27', 'nuoc-suoi', 'Nước không ga', 15000],
];
const MA_CHOT = THUC_DON_CHOT.map(m => m[0]);
const CO_CON = ['D13', 'D01', 'D29', 'D16'];
const KHONG_CON = MA_CHOT.filter(m => !CO_CON.includes(m));
const SOJU = ['D18', 'D19', 'D20'];
/** Món / tên đã tắt (FABi Deactive 30/11) hay không công khai — không được có ở bất kỳ trang, thứ tiếng nào. */
const TEN_CAM = /lẩu|hot pot|전골|soju|소주|toowoomba|highball|bia chai|bottled beer|nước ép|juice|soda chanh|nước có ga|sparkling|set 4 sốt|signature set|makgeolli truyền thống|original makgeolli/i;
/** 25 món của 0096 không còn trong thực đơn chốt. */
const THU_HOI_0129 = ['S01', 'F15', 'F16', 'F20', 'F21', 'F22', 'F08', 'F07', 'F14', 'F23', 'F18', 'D14', 'D02', 'D15', 'D17',
  'D21', 'D09', 'D22', 'D10', 'D23', 'D26', 'D28', ...SOJU];
const CANH_BAO = {
  vi: 'Món có thịt bò sống. Người đang mang thai, trẻ nhỏ, người lớn tuổi nên hỏi nhân viên trước khi gọi.',
  en: 'Contains raw beef. If you are pregnant, or ordering for a child or an older guest, please ask our staff first.',
  ko: '생소고기가 들어간 메뉴예요. 임산부, 어린이, 어르신은 주문 전에 직원에게 문의해 주세요.',
};
/** Câu dưới tên nhóm — chép tay (3 nhóm × 3 thứ tiếng), như CANH_BAO. */
const CAU_NHOM_CHEP_TAY = {
  salad: { vi: 'Ăn xen giữa các lượt bò.', en: 'Between rounds of beef.', ko: '고기 사이사이에 곁들여 드세요.' },
  canh: { vi: 'Ăn kèm bò nướng.', en: 'To go with your grilled beef.', ko: '구운 고기와 함께 드세요.' },
  com: { vi: 'Kết bữa bằng một món cơm.', en: 'Finish with a rice dish.', ko: '식사는 밥 요리로 마무리해 보세요.' },
};
/** Chữ mẫu chép tay từ toml — sai một chữ trong migration là đỏ. [ngôn ngữ, mã, tên nhóm, tên món, mô tả]. */
const MAU = [
  ['vi', 'F03', 'Tartare & Salad', 'Tartare bò hoa tuyết', 'Tartare từ phần thịt bụng bò tươi, trộn cùng sốt đặc trưng và phủ phô mai bào mịn, mang đến hương vị đậm đà, tinh tế.'],
  ['vi', 'F27', 'Canh Hàn Quốc', 'Canh đậu phụ mala', null],
  ['vi', 'S07', 'Bộ sốt', 'Kimchi', 'Kimchi nhà làm gọi riêng.'],
  ['en', 'F11', 'Noodles', 'Signature Spicy Cold Noodles', 'Chewy Korean noodles tossed in our signature sweet, tangy, and spicy sauce.'],
  ['en', 'D29', 'Signature drinks', 'Ruby Rouge', 'Wine cocktail. Deep berry, bright acidity, soft sweetness.'],
  ['en', 'S03', 'Sauces & sides', 'Cheese Fondue', 'Sauce, ordered separately.'],
  ['ko', 'F12', '찌개', '김치찌개', 'A rich and spicy Korean stew made with aged kimchi and tender pork.'],
  ['ko', 'F28', 'Sides & dessert', 'Beef Kimchi Fries', null],
];

await nhom('4 · MIGRATION 0129 VÀ CÁC KHỐI SQL CỦA web/THUC-DON.md (PGlite, vai anon như trang thật)', async () => {
  const CAN = ['kiem-danh-muc', 'kiem-cong-tac', 'bat-thuc-don', 'bat-do-uong-co-con', 'kiem', 'thu-hoi-mon', 'tat-do-uong-co-con', 'tat-thuc-don'];
  ok(`THUC-DON.md có đúng ${CAN.length} khối SQL đánh dấu <!-- sql:… -->, đúng thứ tự chạy`,
     JSON.stringify(Object.keys(KHOI)) === JSON.stringify(CAN),
     `thiếu: ${CAN.filter(k => !KHOI[k]).join(', ')} · thừa: ${Object.keys(KHOI).filter(k => !CAN.includes(k)).join(', ')}`);
  if (CAN.some(k => !KHOI[k])) return;
  const tatCaSql = Object.values(KHOI).join('\n');
  ok('Các khối đánh dấu KHÔNG đặt giá, không duyệt giá, không duyệt độ cay (giá đã nằm trong migration 0129)',
     !/\bgia(_de_xuat|_da_duyet|_duyet_luc)?\s*=/.test(tatCaSql) && !/\bmuc_cay(_da_duyet)?\s*=/.test(tatCaSql), tatCaSql.match(/\bgia\w*\s*=.*/)?.[0]);
  ok('Các khối không xóa dòng nào (thu hồi bằng trạng thái)', !/\bdelete\b|\btruncate\b|\bdrop\b/i.test(tatCaSql));
  ok('Migration 0129 không có câu delete / truncate', !/^\s*(delete|truncate)\b/im.test(SQL_0129));

  const { db, duoiAnon } = await dungDatabase();
  const chay = async ten => { await db.exec(KHOI[ten]); };
  const COT = 'nhom_ma, nhom_ten, nhom_loai, xem_gia_tai_quay, mon_ma, ten, mo_ta, gia, muc_cay, co_con, la_mon_song, canh_bao, khau_phan, phien_ban, cap_nhat_ngay';
  /** Đúng như trang gọi: vai anon, và ngày là chuỗi như PostgREST trả về. */
  const xem = async (nn = 'vi') => {
    const r = await duoiAnon(`select ${COT.replace('cap_nhat_ngay', 'cap_nhat_ngay::text as cap_nhat_ngay')} from thuc_don_cong_khai($1)`, [nn]);
    if (r.loi) throw new Error(`anon gọi thuc_don_cong_khai lỗi: ${r.loi}`);
    return r.rows;
  };
  const ma = rows => rows.map(r => r.mon_ma).join(',');
  const trangThai = async m => (await db.query(`select trang_thai from mon_an where ma = $1`, [m])).rows[0]?.trang_thai;

  const tuDau = await xem();
  ok('Database vừa cài (đủ migration, có 0129): chưa bật công tắc → thực đơn rỗng', tuDau.length === 0, `${tuDau.length} món`);

  // ---- Bước 0 · Bước 1 -------------------------------------------------------
  const { rows: [dm] } = await db.query(KHOI['kiem-danh-muc']);
  ok('Khối "kiem-danh-muc" ra đúng 13 nhóm dùng · 8 nhóm tắt · 33 món công bố · 35 thu hồi · 0 nháp · 33 có giá · 0 soju mở',
     [dm.nhom_dang_dung, dm.nhom_da_tat, dm.mon_da_cong_bo, dm.mon_da_thu_hoi, dm.mon_nhap, dm.mon_co_gia, dm.soju_con_mo].map(Number).join() === '13,8,33,35,0,33,0',
     JSON.stringify(dm));
  const { rows: ct } = await db.query(KHOI['kiem-cong-tac']);
  ok('Khối "kiem-cong-tac": hai công tắc, đều tắt trên database mới', ct.length === 2 && ct.every(r => r.dang_bat === false), JSON.stringify(ct));

  const { rows: thuHoi } = await db.query(`select ma, can_xac_nhan from mon_an where ma = any($1) and trang_thai = 'da_thu_hoi'`, [THU_HOI_0129]);
  ok('25 món của 0096 không còn bán (lẩu, món tắt trên FABi, ba soju) ở da_thu_hoi, mỗi món có lý do',
     thuHoi.length === 25 && thuHoi.every(r => (r.can_xac_nhan ?? '').length > 10), `${thuHoi.length} món`);
  const { rows: nhomTat } = await db.query(`select ma from nhom_mon where not dang_dung order by ma`);
  ok('Nhóm Lẩu, Soju, Highball, Makgeolli, Món đặc trưng và nhóm "Đã tắt" đều tắt',
     ['da-tat', 'dac-trung', 'highball', 'lau', 'makgeolli', 'soju'].every(m => nhomTat.some(g => g.ma === m)), nhomTat.map(g => g.ma).join(','));
  const { rows: [{ n: thuHoiNhomMo }] } = await db.query(`select count(*)::int as n from mon_an m join nhom_mon g on g.id = m.nhom_mon_id
    where m.trang_thai = 'da_thu_hoi' and g.dang_dung`);
  ok('Không món đã thu hồi nào còn trong nhóm đang dùng (công bố nhầm cũng không lên trang)', thuHoiNhomMo === 0, `${thuHoiNhomMo} món`);
  const { rows: gia } = await db.query(`select ma, gia, gia_da_duyet, gia_de_xuat from mon_an where ma = any($1)`, [MA_CHOT]);
  const saiGia = THUC_DON_CHOT.filter(([m, , , g]) => {
    const r = gia.find(x => x.ma === m);
    return !r || Number(r.gia) !== g || r.gia_da_duyet !== true || r.gia_de_xuat !== null;
  }).map(([m]) => m);
  ok('33 món: giá đã duyệt đúng từng đồng với bảng giá chép tay từ toml, không còn giá đề xuất', saiGia.length === 0, saiGia.join(','));

  // ---- Bước 2 · bật thực đơn ------------------------------------------------
  await chay('bat-thuc-don');
  const tatRuou = await xem();
  ok('Chỉ bật hien_thuc_don → đúng 29 món không cồn, đúng thứ tự; ba ly signature và bia ẩn', ma(tatRuou) === KHONG_CON.join(), ma(tatRuou));
  await chay('bat-do-uong-co-con');
  const trang = {};
  for (const nn of ['vi', 'en', 'ko']) trang[nn] = await xem(nn);
  for (const nn of ['vi', 'en', 'ko']) {
    ok(`[${nn}] Bật hai công tắc → đúng 33 món của thực đơn chốt, đúng thứ tự nhóm và món`, ma(trang[nn]) === MA_CHOT.join(), ma(trang[nn]));
    ok(`[${nn}] Giá từng món đúng bảng chép tay (bigint, đã duyệt)`,
       trang[nn].every((r, i) => Number(r.gia) === THUC_DON_CHOT[i]?.[3]), JSON.stringify(trang[nn].map(r => r.gia)));
    const lo = trang[nn].filter(r => TEN_CAM.test([r.nhom_ten, r.ten, r.mo_ta].join(' ')) || SOJU.includes(r.mon_ma) || THU_HOI_0129.includes(r.mon_ma));
    ok(`[${nn}] Không soju, không lẩu, không món đã tắt (tên, nhóm, mô tả)`, lo.length === 0, lo.map(r => r.mon_ma).join(','));
  }
  const vi = trang.vi;
  ok('Tên tiếng Việt đúng từng chữ bảng chép tay', vi.every((r, i) => r.ten === THUC_DON_CHOT[i]?.[2] && r.nhom_ma === THUC_DON_CHOT[i]?.[1]),
     vi.filter((r, i) => r.ten !== THUC_DON_CHOT[i]?.[2]).map(r => r.ten).join(' · '));
  ok('Đúng bốn đồ uống có cồn: ba ly signature và bia Sapporo', vi.filter(r => r.co_con).map(r => r.mon_ma).join() === CO_CON.join());
  ok(`thuc_don_cong_khai trả đúng ${COT_DONG_THUC_DON.length} cột của DongThucDon (web/src/lib/thuc-don.ts)`,
     COT_DONG_THUC_DON.length === 15 && JSON.stringify(Object.keys(vi[0] ?? {}).sort()) === JSON.stringify([...COT_DONG_THUC_DON].sort()),
     `${Object.keys(vi[0] ?? {}).join(',')} ↔ ${COT_DONG_THUC_DON.join(',')}`);
  ok('Phiên bản v3.0, ngày cập nhật 01/12/2026', vi.every(r => r.phien_ban === 'v3.0' && r.cap_nhat_ngay === '2026-12-01'),
     JSON.stringify([vi[0]?.phien_ban, vi[0]?.cap_nhat_ngay]));
  for (const [nn, m, nhomTen, ten, moTaMau] of MAU) {
    const r = trang[nn].find(x => x.mon_ma === m);
    ok(`[${nn}] ${m}: tên nhóm, tên món, mô tả đúng từng chữ (ô trống → null, tiếng Hàn chưa dịch → lùi về tiếng Anh)`,
       r?.nhom_ten === nhomTen && r?.ten === ten && r?.mo_ta === moTaMau, JSON.stringify([r?.nhom_ten, r?.ten, r?.mo_ta]));
  }
  for (const nn of ['vi', 'en', 'ko']) {
    const s = trang[nn].filter(r => r.la_mon_song);
    ok(`[${nn}] Đúng F03, F19 là món sống, câu cảnh báo đúng thứ tiếng của trang`,
       ma(s) === 'F03,F19' && s.every(r => r.canh_bao === CANH_BAO[nn]), JSON.stringify(s.map(r => [r.mon_ma, r.canh_bao])));
  }
  // Chỉ chữ riêng của tiếng Việt (ă â đ ê ô ơ ư và khối dấu chồng U+1EA0–U+1EF9): "Rosé" là chữ Pháp, hợp lệ.
  const chuViet = /[ăâđêôơưĂÂĐÊÔƠƯẠ-ỹ]/;
  const lotViet = trang.en.filter(r => chuViet.test([r.nhom_ten, r.ten, r.mo_ta, r.canh_bao].join(' ')));
  ok('Trang tiếng Anh: không còn chữ Việt có dấu (mọi tên, mô tả có bản tiếng Anh)', lotViet.length === 0, lotViet.map(r => r.mon_ma).join(','));
  const chuTrang = Object.values(trang).flat()
    .map(r => [r.nhom_ten, r.ten, r.mo_ta, r.canh_bao].filter(Boolean).join(' · ')).join('\n');
  const cam = timChuoiCam(chuTrang);
  ok('Mọi chữ thực đơn ba thứ tiếng: không chữ cấm (số tiền, so sánh nhất, than…)', cam.length === 0, cam.map(c => c.tim_thay).join(' | '));

  // Dòng database → thư viện của trang → JSON-LD Menu.
  const td = nhomThucDon(vi);
  ok('Dòng thật qua nhomThucDon: Bộ sốt ở dải Bò tại quầy, 18 món ăn, 9 đồ uống, mọi món có giá',
     td.boTaiQuay.map(n => n.ma).join() === 'goi-them' && td.monAn.flatMap(n => n.mon).length === 18
       && td.doUong.flatMap(n => n.mon).length === 9 && tatCaMon(td).every(m => typeof m.gia === 'number' && m.gia > 0),
     JSON.stringify([td.boTaiQuay, td.monAn, td.doUong].map(p => p.map(n => n.ma))));
  for (const nn of ['vi', 'en', 'ko']) {
    const url = `https://beeftown.vn${nn === 'vi' ? '/thuc-don' : `/${nn}/menu`}`;
    const j = thucDonJsonLd(nhomThucDon(trang[nn]), nn, url);
    const muc = (j?.hasMenuSection ?? []).flatMap(s => s.hasMenuItem.map(i => ({ ...i, section: s })));
    ok(`[${nn}] JSON-LD: một Menu, @id ${url}#thuc-don, MenuSection/MenuItem/Offer đúng kiểu`,
       j?.['@type'] === 'Menu' && j?.['@context'] === 'https://schema.org' && j?.url === url && j?.['@id'] === `${url}#thuc-don`
         && j.hasMenuSection.every(s => s['@type'] === 'MenuSection' && s.hasMenuItem.length > 0)
         && muc.every(i => i['@type'] === 'MenuItem' && i.offers?.['@type'] === 'Offer' && i.offers.priceCurrency === 'VND'),
       JSON.stringify(j).slice(0, 300));
    ok(`[${nn}] JSON-LD: đúng 33 món, giá trùng giá database từng món`,
       muc.length === 33 && muc.every((i, k) => i.name === trang[nn][k].ten && i.offers.price === Number(trang[nn][k].gia)),
       `${muc.length} món`);
    const chuJson = JSON.stringify(j);
    ok(`[${nn}] JSON-LD: không soju, không lẩu, không món đã tắt, không chữ cấm, câu bò "giá theo khay"`,
       !TEN_CAM.test(chuJson) && timChuoiCam(chuJson).length === 0 && /khay|tray|트레이/.test(j.description), timChuoiCam(chuJson).map(c => c.tim_thay).join());
  }
  ok('JSON-LD: thực đơn rỗng → không có khối Menu', thucDonJsonLd(THUC_DON_RONG, 'vi', 'https://beeftown.vn/thuc-don') === null);
  ok('JSON-LD: không biết tên miền → không @id, không url (không bịa địa chỉ)',
     (j => j && !('@id' in JSON.parse(JSON.stringify(j))) && !('url' in JSON.parse(JSON.stringify(j))))(thucDonJsonLd(td, 'vi', null)));

  // ---- Khóa chữ: database ≡ dữ liệu giả của trang (MON_MAU), từng dòng, từng cột ----------
  ok('MON_MAU của gia-supabase.mjs đúng 33 món, cùng thứ tự với database', MON_MAU.map(m => m.ma).join() === MA_CHOT.join(), MON_MAU.map(m => m.ma).join());
  /** Các ô khác nhau giữa dòng database và dòng giả (đủ 15 cột, theo thứ tự). */
  const lechVoiGia = (that, gia_) => {
    const sai = [];
    if (that.length !== gia_.length) sai.push(`${that.length} dòng ≠ ${gia_.length} dòng`);
    for (let i = 0; i < Math.max(that.length, gia_.length); i++) {
      for (const k of COT_DONG_THUC_DON) {
        const a = k === 'gia' && that[i]?.[k] != null ? Number(that[i][k]) : that[i]?.[k] ?? null;
        if (JSON.stringify(a) !== JSON.stringify(gia_[i]?.[k] ?? null)) {
          sai.push(`dòng ${i + 1} (${that[i]?.mon_ma ?? '—'} / ${gia_[i]?.mon_ma ?? '—'}) ${k}: «${that[i]?.[k]}» ≠ «${gia_[i]?.[k]}»`);
        }
      }
    }
    return sai;
  };
  for (const nn of ['vi', 'en', 'ko']) {
    const sai = lechVoiGia(await xem(nn), thucDonGia('day-du', nn));
    ok(`[${nn}] Cả 33 dòng thuc_don_cong_khai() trùng từng chữ dữ liệu giả MON_MAU (nhóm, mã, tên, mô tả, giá, mức cay, cảnh báo, cờ, phiên bản)`,
       sai.length === 0, sai.slice(0, 4).join(' | '));
  }
  ok('CAU_NHOM (web/src/lib/thuc-don.ts) đúng từng chữ bản chép tay: 3 nhóm × 3 thứ tiếng',
     JSON.stringify(CAU_NHOM) === JSON.stringify(CAU_NHOM_CHEP_TAY), JSON.stringify(CAU_NHOM));
  const { rows: nhomDung } = await db.query(`select ma from nhom_mon where dang_dung`);
  const khoaLa = Object.keys(CAU_NHOM).filter(k => !nhomDung.some(g => g.ma === k));
  ok('Mọi khóa của CAU_NHOM là mã nhóm đang dùng của 0129', Object.keys(CAU_NHOM).length > 0 && khoaLa.length === 0, khoaLa.join(','));

  // ---- Chạy lại: các khối và cả file 0129 -------------------------------------
  const chup = async () => JSON.stringify(await Promise.all(['vi', 'en', 'ko'].map(xem)));
  const truoc = await chup();
  const loiChayLai = [];
  for (const k of ['kiem-danh-muc', 'kiem-cong-tac', 'bat-thuc-don', 'bat-do-uong-co-con', 'kiem']) await chay(k).catch(e => loiChayLai.push(`${k}: ${e.message}`));
  ok('Chạy lại các khối đọc và khối bật lần hai → không khối nào lỗi', loiChayLai.length === 0, loiChayLai.join(' | '));
  ok('…và ba trang ra y hệt lần đầu (từng món, từng chữ)', (await chup()) === truoc);
  const { rows: [{ n: soDangCongBo }] } = await db.query(
    `select count(*)::int as n from noi_dung_cong_bo where khoa in ('hien_thuc_don', 'hien_do_uong_co_con') and trang_thai = 'da_cong_bo'`);
  ok('…mỗi công tắc vẫn đúng một bản đang công bố', soDangCongBo === 2, `${soDangCongBo} bản`);

  // Sửa tay ở /noi-bo rồi chạy lại cả file 0129: phần dữ liệu bỏ qua, chỗ đã sửa còn nguyên.
  await db.query(`update mon_an set mo_ta_vi = 'Bếp vừa chốt mô tả.' where ma = 'F27'`);
  const loi0129 = await db.exec(SQL_0129).then(() => null, e => e.message);
  const { rows: [f27] } = await db.query(`select mo_ta_vi from mon_an where ma = 'F27'`);
  ok('Chạy lại cả file 0129 sau khi sửa tay → không lỗi, mô tả vừa sửa còn nguyên, vẫn 33 món',
     loi0129 === null && f27.mo_ta_vi === 'Bếp vừa chốt mô tả.' && (await xem()).length === 33, loi0129 ?? f27.mo_ta_vi);
  await db.query(`update mon_an set mo_ta_vi = null where ma = 'F27'`);

  // ---- CHECK mới: công bố được khi chưa có mô tả; vẫn chặn chữ chờ và món sống thiếu cảnh báo ------------
  const loiNgoac = await db.query(`update mon_an set mo_ta_vi = '[Chờ bếp chốt]' where ma = 'F28'`).then(() => null, e => e.message);
  ok('Món đang công bố mà mô tả còn [ngoặc vuông] → database chặn (mon_an_cong_bo_phai_sach)', /mon_an_cong_bo_phai_sach/.test(loiNgoac ?? ''), loiNgoac ?? 'GHI ĐƯỢC');
  const loiTen = await db.query(`update mon_an set ten_vi = '' where ma = 'F28'`).then(() => null, e => e.message);
  ok('Món đang công bố mà tên rỗng → database chặn', /mon_an_cong_bo_phai_sach/.test(loiTen ?? ''), loiTen ?? 'GHI ĐƯỢC');
  const loiSong = await db.query(`update mon_an set canh_bao = null where ma = 'F03'`).then(() => null, e => e.message);
  ok('Món sống đang công bố mà bỏ câu cảnh báo → database chặn', /mon_an_cong_bo_phai_sach/.test(loiSong ?? ''), loiSong ?? 'GHI ĐƯỢC');
  const loiSoju = await db.query(`update mon_an set trang_thai = 'da_cong_bo' where ma = 'D18'`).then(() => null, e => e.message);
  ok('Ai đó công bố lại một soju (database cho, vì chỉ có tên) → trang VẪN không có soju: nhóm soju đã tắt',
     loiSoju === null && !(await xem()).some(r => SOJU.includes(r.mon_ma)), loiSoju ?? '');
  await db.query(`update mon_an set trang_thai = 'da_thu_hoi' where ma = 'D18'`);
  const loiCam = await db.query(`update mon_an set trang_thai = 'da_cong_bo' where ma in ('D09', 'D17', 'S01')`).then(() => null, e => e.message);
  ok('Công bố nhầm nước ép cam, bia chai, Set 4 sốt (đã tắt trên FABi, chỉ có tên) → trang VẪN không có: nhóm "Đã tắt"',
     loiCam === null && !(await xem()).some(r => ['D09', 'D17', 'S01'].includes(r.mon_ma)), loiCam ?? '');
  await db.query(`update mon_an set trang_thai = 'da_thu_hoi' where ma in ('D09', 'D17', 'S01')`);

  // ---- Gỡ -------------------------------------------------------------------
  const rKiem = await db.query(KHOI.kiem);
  ok('Khối "kiem" chạy được: 33 dòng, cột gia có số ở mọi dòng', rKiem.rows.length === 33 && rKiem.rows.every(r => Number(r.gia) > 0), `${rKiem.rows.length} dòng`);

  await chay('thu-hoi-mon');
  ok('SQL thu hồi một món → F03 biến mất khỏi trang, món khác còn', ma(await xem()) === MA_CHOT.filter(m => m !== 'F03').join(), ma(await xem()));
  ok('Món thu hồi vẫn còn trong database (da_thu_hoi), không bị xóa', (await trangThai('F03')) === 'da_thu_hoi');
  await db.query(`update mon_an set trang_thai = 'da_cong_bo' where ma = 'F03'`);
  ok('Công bố lại → F03 trở lại đúng chỗ', ma(await xem()) === MA_CHOT.join());

  await chay('tat-do-uong-co-con');
  ok('Tắt công tắc rượu → ba ly signature và bia ẩn, dữ liệu còn nguyên', ma(await xem()) === KHONG_CON.join() && (await trangThai('D01')) === 'da_cong_bo');
  for (const nn of ['vi', 'en', 'ko']) {
    const sai = lechVoiGia(await xem(nn), thucDonGia('khong-con-tat', nn));
    ok(`[${nn}] Công tắc rượu tắt: 29 dòng trùng từng chữ kịch bản khong-con-tat của dữ liệu giả`, sai.length === 0, sai.slice(0, 4).join(' | '));
  }

  await chay('tat-thuc-don');
  ok('SQL tắt thực đơn → mọi món biến mất khỏi trang (vi, en, ko)',
     (await xem('vi')).length === 0 && (await xem('en')).length === 0 && (await xem('ko')).length === 0);
  ok('Món vẫn ở trạng thái đã công bố — bật lại công tắc là hiện lại',
     (await db.query(`select count(*)::int as n from mon_an where trang_thai = 'da_cong_bo'`)).rows[0].n === 33);

  // ---- Quyền: hàm thì gọi được, bảng thì không ---------------------------
  for (const bang of ['mon_an', 'nhom_mon', 'phien_ban_thuc_don']) {
    const r = await duoiAnon(`select * from ${bang} limit 1`);
    ok(`anon select thẳng bảng ${bang} → bị từ chối`, r.loi !== null && /permission denied/i.test(r.loi), r.loi ?? `đọc được ${r.rows?.length} dòng`);
  }
  const sua = await duoiAnon(`update mon_an set trang_thai = 'da_cong_bo' where ma = 'D19'`);
  ok('anon không tự công bố được món (kể cả soju)', sua.loi !== null, sua.loi ?? 'SỬA ĐƯỢC');
});

process.exit(ketThuc('THỰC ĐƠN TRÊN TRANG CÔNG KHAI'));
