/**
 * BEEFTOWN — THẺ GOOGLE (gtag.js) CỦA GOOGLE ADS TRÊN TRANG CÔNG KHAI (ĐỌC TỪ MÃ NGUỒN VÀ CHẠY THẲNG MÃ GỐC)
 * ====================================================================================================
 *
 *     node test/test-cong-khai-google-tag.mjs
 *
 * Khánh giao 01/12/2026: gắn thẻ Google của Google Ads (AW-18599576014, email "Thiết lập thẻ Google trên trang web của
 * bạn") lên beeftown.vn, như Meta Pixel — bật cho mọi người, không hỏi đồng ý, bù lại không gửi thông tin cá nhân nào
 * cho Google, và trang Quyền riêng tư nói đúng Google nhận gì. Thư viện: web/src/lib/google-tag.ts. Bất biến:
 *
 *   1. Khối nội tuyến đúng từng chữ bản Google đưa (chép tay dưới đây), chỉ khác một chỗ: thẻ <script async src=gtag.js>
 *      bỏ đi, thay bằng đoạn chèn gtag.js sau sự kiện load. gtag('config') chỉ có mã thẻ; không gtag('event'),
 *      gtag('set'), không user_data — sự kiện chỉ gửi từ script trang (nhóm 1c), không từ khối gốc.
 *   1b. gtag.js tải sau trang: lúc đọc <head> chỉ có dataLayer (js, config); chèn gtag.js sau load + lúc rảnh.
 *   2. Chỉ khung trang công khai Trang.astro in mã gốc, trong <head>, ngay trước Meta Pixel, trừ trang 404. Không ở
 *      /noi-bo, kho, /hook, /mini-app, Beeftown Cân, Mini App Zalo.
 *   3. Ba trang Quyền riêng tư: trong mục "Khi bạn xem trang web này", có đoạn thẻ Google kể đúng Google nhận gì, câu
 *      "không gửi cho Google", cách tắt quảng cáo cá nhân hóa — và chỉ kể đúng một chuyển đổi: gửi yêu cầu đặt bàn.
 *   4. Kiểm thử trình duyệt chặn gtag.js và mọi đường đo của Google (MAU_GOOGLE, web/kiem-tra/chan-meta.mjs) — CI không
 *      gửi lượt nào lên tài khoản Google Ads thật.
 *
 * GA4 (Khánh giao 12/12/2026, mã đo lường G-3RMB7GNTKV) đi chung khối mã gốc: đúng một dòng gtag('config', 'G-…') ngay
 * sau dòng của Google Ads (nhóm 1, 1b). Bốn sự kiện generate_lead (form đặt bàn "đã nhận", một lần mỗi mã), bam_goi
 * (bấm link tel:), bam_zalo, bam_messenger (bấm Zalo, Messenger hay nút nhắn tin trỏ tới Trang Facebook — Khánh
 * 17/12/2026) chỉ gửi tới GA4, không tham số nào khác (nhóm 1c). Trang Quyền riêng tư kể đúng GA4 nhận gì (nhóm 3).
 *
 * Lượt nội bộ (Khánh 16/12/2026: "Lọc lượt truy cập nội bộ trong GA4 đi"): đoạn chèn gtag.js đứng sau một dòng
 * `if(!…)`, chép tay ở DONG_CHAN dưới đây — máy đã mở một trang /noi-bo (localStorage có khóa bt-luot-noi-bo) và máy thử
 * (localhost, *.workers.dev) không tải gtag.js, nên GA4 lẫn Google Ads không nhận lượt nào từ đó; mọi máy
 * khác tải như cũ. Hai dòng config giữ y bản Google (nhóm 1). Chạy thử từng loại máy và chỗ ghi khóa (nhóm 1d).

Chuyển đổi đặt bàn của Google Ads (Khánh giao 12/12/2026, hành động "Đặt bàn trên web beeftown.vn"): cùng nhánh "đã
nhận" với generate_lead, một lần mỗi mã, chỉ send_to tới nhãn của hành động — không giá trị, không mã đặt bàn (nhóm 1c).
 *
 * Form có ô họ tên, số điện thoại là POST (URL không mang chúng): test-cong-khai-meta-pixel.mjs nhóm 4, chung cho cả hai
 * thẻ. Trang dựng thật: web/kiem-tra/trinh-duyet.mjs nhóm 12b.
 */

import vm from 'node:vm';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(GOC, 'web', 'src');
const nap = f => import(pathToFileURL(join(SRC, 'lib', f)).href);
const THE = await nap('google-tag.ts');
const LUOT = await nap('luot-noi-bo.ts');
const { timChuoiCam } = await nap('chuoi-cam.js');
const CHAN = await import(pathToFileURL(join(GOC, 'web', 'kiem-tra', 'chan-meta.mjs')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — THẺ GOOGLE (GOOGLE ADS) TRÊN TRANG CÔNG KHAI');

const doc = f => readFileSync(join(GOC, f), 'utf8').replace(/\r\n/g, '\n');
const tuGoc = p => relative(GOC, p).split(sep).join('/');
const moiFile = d => !existsSync(d) ? [] : readdirSync(d, { withFileTypes: true })
  .flatMap(x => x.isDirectory() ? (x.name === 'node_modules' ? [] : moiFile(join(d, x.name))) : [join(d, x.name)]);
/** Mã không chú thích: bỏ khối /* … *\/, dòng // …, chú thích {/* … *\/} của Astro. */
const boChuThich = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');

// Mã gốc thẻ Google, chép tay từ email của Google Ads 01/12/2026 ("Lựa chọn 2: Cài đặt thẻ Google trong mã trang web
// của bạn") — đúng từng ký tự, kể cả dòng trống trước gtag('config').
const MA_GOOGLE = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18599576014"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'AW-18599576014');
</script>`;

// Chỗ DUY NHẤT khác bản Google: dòng <script async src> bỏ đi; DOAN_HOAN chèn gtag.js sau load, đặt ngay sau config.
const DONG_GOOGLE = '<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18599576014"></script>\n';
const DONG_CONFIG = "  gtag('config', 'AW-18599576014');\n";
// Dòng của GA4: y dòng cuối mã Google đưa cho luồng web beeftown.vn (Quản trị → Luồng dữ liệu → Xem hướng dẫn về thẻ).
const DONG_GA4 = "  gtag('config', 'G-3RMB7GNTKV');\n";
// Máy nội bộ không tải gtag.js (16/12/2026): dòng này đứng ngay trước DOAN_HOAN. Chép tay — không suy từ THE.LA_MAY_NOI_BO.
const LA_MAY_NOI_BO = "function(){try{return /^localhost$|\\.workers\\.dev$/.test(location.hostname)||!!localStorage.getItem('bt-luot-noi-bo')}catch(e){return !1}}()";
const DONG_CHAN = `  if(!${LA_MAY_NOI_BO})\n`;
const DOAN_HOAN = `  !function(w,d,t,s){t=d.createElement('script');t.async=!0;
  t.src='https://www.googletagmanager.com/gtag/js?id=AW-18599576014';
  var c=function(){s=d.getElementsByTagName('script')[0];s.parentNode.insertBefore(t,s)},
  g=function(){w.requestIdleCallback?w.requestIdleCallback(c,{timeout:2500}):w.setTimeout(c,200)};
  d.readyState==='complete'?g():w.addEventListener('load',g)}(window,document);
`;

/** Chạy khối <script> của mã gốc trong một "cửa sổ" giả, ghi lại mọi thứ để kiểm thứ tự. */
function chayMaGoc(ma, { rIC = true, daTai = false, them = {} } = {}) {
  const nhatKy = { chen: [], hen: [], tren: {}, setTimeout: [] };
  const dauTien = { parentNode: { insertBefore: (moi, truoc) => { nhatKy.chen.push({ moi, truoc }); } } };
  const cuaSo = {
    addEventListener: (ten, fn) => { nhatKy.tren[ten] = fn; },
    setTimeout: (fn, ms) => { nhatKy.setTimeout.push({ fn, ms }); },
  };
  if (rIC) cuaSo.requestIdleCallback = (fn, tuyChon) => { nhatKy.hen.push({ fn, tuyChon }); };
  cuaSo.window = cuaSo;
  cuaSo.document = {
    readyState: daTai ? 'complete' : 'loading',
    createElement: ten => ({ ten }),
    getElementsByTagName: () => [dauTien],
  };
  Object.assign(cuaSo, them); // location, localStorage giả (nhóm 1d); không có thì như trình duyệt chặn cả hai
  const maJs = /<script>([\s\S]*?)<\/script>/.exec(ma)?.[1] ?? '';
  vm.runInNewContext(maJs, cuaSo);
  return { cuaSo, nhatKy, dauTien };
}

/** dataLayer thành mảng thường; ngày (Date của vm — khác realm nên không instanceof) thành 'ngay'. */
const hang = dl => (dl ?? []).map(a => Array.from(a, x => Object.prototype.toString.call(x) === '[object Date]' ? 'ngay' : x));

// ===========================================================================
await nhom('1 · MÃ GỐC ĐÚNG TỪNG CHỮ BẢN GOOGLE ĐƯA (TRỪ CHỖ HOÃN), ĐÚNG MÃ THẺ, KHÔNG DỮ LIỆU KHÁCH', async () => {
  ok('MA_THE_GOOGLE = AW-18599576014 (tài khoản Google Ads 249-464-6711)', THE.MA_THE_GOOGLE === 'AW-18599576014');
  ok('MA_GA4 = G-3RMB7GNTKV (luồng web beeftown.vn của tài sản GA4 "beeftown.vn")', THE.MA_GA4 === 'G-3RMB7GNTKV');
  ok('urlGtag() đúng địa chỉ gtag.js trong mã Google đưa', MA_GOOGLE.includes(`src="${THE.urlGtag()}"`), THE.urlGtag());
  const ma = THE.khoiMaTheGoogle();
  const maHoan = MA_GOOGLE.replace(DONG_GOOGLE, '').replace(DONG_CONFIG, DONG_CONFIG + DONG_GA4 + DONG_CHAN + DOAN_HOAN);
  const lech = [...ma].findIndex((c, i) => c !== maHoan[i]);
  ok('khoiMaTheGoogle() đúng từng ký tự mã Google đưa, chỉ khác hai chỗ: thêm dòng config của GA4, <script async src> thành đoạn chèn gtag.js sau load (máy nội bộ bỏ qua)',
     MA_GOOGLE.includes(DONG_GOOGLE) && MA_GOOGLE.includes(DONG_CONFIG) && ma === maHoan,
     lech >= 0 ? `lệch từ ký tự ${lech}: «${ma.slice(lech, lech + 40)}»` : `dài ${ma.length} / ${maHoan.length}`);
  ok('Bỏ đoạn hoãn, dòng chặn máy nội bộ và dòng GA4, đặt lại dòng <script async src> của Google thì ra đúng từng ký tự bản Google đưa',
     ma.replace(DOAN_HOAN, '').replace(DONG_CHAN, '').replace(DONG_GA4, '').replace('<!-- Google tag (gtag.js) -->\n', '<!-- Google tag (gtag.js) -->\n' + DONG_GOOGLE) === MA_GOOGLE);
  ok('Không thẻ <script src> nào trong HTML: gtag.js chỉ được chèn bằng mã, sau load', !/<script[^>]*\bsrc=/.test(ma));
  const js = /<script>([\s\S]*?)<\/script>/.exec(ma)[1];
  ok('Đúng hai gtag(\'config\'): Google Ads rồi GA4, mỗi dòng chỉ có mã — không tham số thứ ba (user_data, chuyển đổi nâng cao)',
     (js.match(/gtag\('config'/g) ?? []).length === 2 && js.includes("gtag('config', 'AW-18599576014');\n  gtag('config', 'G-3RMB7GNTKV');")
       && !/gtag\('config', '[^']*',/.test(js));
  ok('Dòng chặn máy nội bộ đúng từng chữ bản chép tay, ngay trước đoạn chèn gtag.js; LA_MAY_NOI_BO của lib khớp',
     THE.LA_MAY_NOI_BO === LA_MAY_NOI_BO && js.includes(DONG_CHAN + DOAN_HOAN) && (js.match(/\bif\(/g) ?? []).length === 1);
  ok('Không gtag(\'event\'), gtag(\'set\'), gtag(\'consent\') trong khối mã gốc — sự kiện GA4 gửi từ script cuối trang (nhóm 1c)',
     !/gtag\('(event|set|consent)'/.test(js));
  ok('Không chữ nào về dữ liệu khách: user_data, enhanced, email, phone, address',
     !/user_data|enhanced|email|phone|address/i.test(ma));
  let nem = 0;
  for (const sai of ['G-ABC1234567', "AW-1'); alert(1); //", 'AW-12', 'AW-123456789012', 'GTM-ABCDEF', '18599576014']) {
    try { THE.khoiMaTheGoogle(sai); } catch { nem++; }
  }
  ok('khoiMaTheGoogle() từ chối mã sai dạng (G-, GTM-, dấu nháy, quá ngắn, quá dài, thiếu AW-) — không chèn được gì vào script',
     nem === 6, `${nem}/6`);
  let nemGa4 = 0;
  for (const sai of ['AW-18599576014', "G-3RMB7GNTKV'); alert(1); //", 'G-123', 'G-3rmb7gntkv', 'UA-1234567-1', 'GTM-NF9FP5QW']) {
    try { THE.khoiMaTheGoogle(THE.MA_THE_GOOGLE, sai); } catch { nemGa4++; }
  }
  ok('khoiMaTheGoogle() từ chối mã GA4 sai dạng (AW-, dấu nháy, quá ngắn, chữ thường, UA-, GTM-)', nemGa4 === 6, `${nemGa4}/6`);
});

// ===========================================================================
await nhom('1b · gtag.js TẢI SAU TRANG; LỆNH TRONG dataLayer KHÔNG MẤT', async () => {
  const ID = THE.MA_THE_GOOGLE;
  const GA4 = THE.MA_GA4;
  const a = chayMaGoc(THE.khoiMaTheGoogle());
  ok('Lúc đọc <head>: có gtag và dataLayer = [js, config Google Ads, config GA4], gtag.js CHƯA được chèn',
     typeof a.cuaSo.gtag === 'function' && a.nhatKy.chen.length === 0
       && JSON.stringify(hang(a.cuaSo.dataLayer)) === JSON.stringify([['js', 'ngay'], ['config', ID], ['config', GA4]]), JSON.stringify(hang(a.cuaSo.dataLayer)));
  ok('Chờ đúng sự kiện load của cửa sổ — không đăng ký sự kiện nào khác, chưa hẹn giờ nào', Object.keys(a.nhatKy.tren).join() === 'load'
       && a.nhatKy.hen.length === 0 && a.nhatKy.setTimeout.length === 0);

  a.cuaSo.gtag('event', 'thu');
  ok('gtag() gọi trước khi gtag.js tải vẫn vào dataLayer, sau config, đúng thứ tự',
     JSON.stringify(hang(a.cuaSo.dataLayer)) === JSON.stringify([['js', 'ngay'], ['config', ID], ['config', GA4], ['event', 'thu']]));

  a.nhatKy.tren.load();
  ok('Sau load: requestIdleCallback với hạn 2500 ms, vẫn chưa chèn script', a.nhatKy.hen.length === 1 && a.nhatKy.hen[0].tuyChon?.timeout === 2500
       && a.nhatKy.chen.length === 0 && a.nhatKy.setTimeout.length === 0);
  a.nhatKy.hen[0].fn();
  const chen = a.nhatKy.chen[0];
  ok('Tới lúc rảnh: chèn đúng một script async, src là gtag.js của đúng mã thẻ, đặt trước thẻ script đầu tiên của trang',
     a.nhatKy.chen.length === 1 && chen.moi.ten === 'script' && chen.moi.async === true && chen.moi.src === THE.urlGtag()
       && chen.truoc === a.dauTien, JSON.stringify(chen?.moi));

  const b = chayMaGoc(THE.khoiMaTheGoogle(), { rIC: false });
  b.nhatKy.tren.load();
  ok('Không có requestIdleCallback: setTimeout 200 ms sau load, rồi chèn script', b.nhatKy.setTimeout.length === 1 && b.nhatKy.setTimeout[0].ms === 200
       && b.nhatKy.chen.length === 0 && (b.nhatKy.setTimeout[0].fn(), b.nhatKy.chen.length === 1 && b.nhatKy.chen[0].moi.src === THE.urlGtag()));

  const c = chayMaGoc(THE.khoiMaTheGoogle(), { daTai: true });
  ok('Trang đã tải xong: không đăng ký load, hẹn lúc rảnh ngay', Object.keys(c.nhatKy.tren).length === 0 && c.nhatKy.hen.length === 1
       && c.nhatKy.chen.length === 0);

  // Khối chạy trên một trang đã có dataLayer (một script khác dựng trước): giữ lệnh cũ, nối thêm.
  const d = chayMaGoc(THE.khoiMaTheGoogle());
  const maJs = /<script>([\s\S]*?)<\/script>/.exec(THE.khoiMaTheGoogle())[1];
  d.cuaSo.dataLayer = [['cu']];
  vm.runInNewContext(maJs.slice(0, maJs.indexOf(DONG_CHAN)), d.cuaSo); // bỏ dòng chặn máy nội bộ và đoạn chèn gtag.js
  ok('dataLayer có sẵn thì không bị thay: lệnh cũ còn, js + config nối sau',
     JSON.stringify(hang(d.cuaSo.dataLayer)) === JSON.stringify([['cu'], ['js', 'ngay'], ['config', ID], ['config', GA4]]), JSON.stringify(hang(d.cuaSo.dataLayer)));
});

// ===========================================================================
await nhom('1d · LƯỢT NỘI BỘ: MÁY ĐÃ MỞ /noi-bo VÀ MÁY THỬ KHÔNG TẢI gtag.js, MÁY KHÁCH TẢI NHƯ CŨ', async () => {
  const ID = THE.MA_THE_GOOGLE;
  const GA4 = THE.MA_GA4;
  const KHOA = 'bt-luot-noi-bo';
  ok(`Khóa đánh dấu là ${KHOA}, google-tag.ts và luot-noi-bo.ts khớp nhau`,
     THE.KHOA_LUOT_NOI_BO === KHOA && LUOT.KHOA_LUOT_NOI_BO === KHOA, `${THE.KHOA_LUOT_NOI_BO} / ${LUOT.KHOA_LUOT_NOI_BO}`);

  /** localStorage giả: co = khóa có sẵn; nem = mọi lệnh ném lỗi (duyệt riêng tư, chặn lưu trữ). */
  const kho = ({ co = [], nem = false } = {}) => {
    const m = new Map(co.map(k => [k, '1']));
    return {
      m,
      getItem: k => { if (nem) throw new Error('SecurityError'); return m.has(k) ? m.get(k) : null; },
      setItem: (k, v) => { if (nem) throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    };
  };
  /** Chạy khối mã gốc ở một máy (trang chưa tải xong), rồi cho tới load và lúc rảnh: gtag.js có được chèn không. */
  const chay = (hostname, ls) => {
    const { cuaSo, nhatKy } = chayMaGoc(THE.khoiMaTheGoogle(), { them: { location: { hostname }, ...(ls ? { localStorage: ls } : {}) } });
    const choLoad = Object.keys(nhatKy.tren).join();
    nhatKy.tren.load?.();
    nhatKy.hen.forEach(h => h.fn());
    cuaSo.gtag('event', 'generate_lead', { send_to: GA4 }); // sự kiện cuối trang vẫn gọi được, không ném lỗi
    return {
      choLoad, chen: nhatKy.chen.map(c => c.moi.src),
      dong: JSON.stringify(hang(cuaSo.dataLayer)),
    };
  };
  const DONG = JSON.stringify([['js', 'ngay'], ['config', ID], ['config', GA4], ['event', 'generate_lead', { send_to: GA4 }]]);
  const MAY = [
    ['beeftown.vn, máy khách (chưa mở /noi-bo)', 'beeftown.vn', kho(), true],
    ['beeftown.vn, máy đã mở /noi-bo', 'beeftown.vn', kho({ co: [KHOA] }), false],
    ['beeftown.vn, khóa khác tên (bt-ga4-da-gui)', 'beeftown.vn', kho({ co: ['bt-ga4-da-gui'] }), true],
    ['beeftown.vn, localStorage ném lỗi (tính như khách)', 'beeftown.vn', kho({ nem: true }), true],
    ['beeftown.vn, không có localStorage (tính như khách)', 'beeftown.vn', null, true],
    ['localhost (astro dev, kiểm thử)', 'localhost', kho(), false],
    ['127.0.0.1 (máy chủ của kiểm thử trình duyệt: phải chạy đường của khách)', '127.0.0.1', kho(), true],
    ['localhost:4321 có cổng vẫn là localhost (hostname không mang cổng)', 'localhost', kho(), false],
    ['beeftown.localhost (tên khác đuôi .localhost)', 'beeftown.localhost', kho(), true],
    ['bản xem trước *.workers.dev', 'beeftown.volekhanh.workers.dev', kho(), false],
    ['localhost, localStorage ném lỗi', 'localhost', kho({ nem: true }), false],
    ['khách dùng Google Dịch (*.translate.goog)', 'beeftown-vn.translate.goog', kho(), true],
    ['tên miền giống mà khác (localhost.example.com)', 'localhost.example.com', kho(), true],
    ['tên miền giống mà khác (workers.dev.example.com)', 'workers.dev.example.com', kho(), true],
  ];
  for (const [ten, host, ls, tai] of MAY) {
    const k = chay(host, ls);
    ok(`${ten}: ${tai ? 'chờ load rồi chèn đúng một gtag.js' : 'không chờ load, không chèn gtag.js — không lượt nào tới Google'}; dataLayer và gtag() vẫn dựng đủ`,
       (tai ? k.choLoad === 'load' && k.chen.join() === THE.urlGtag() : k.choLoad === '' && k.chen.length === 0) && k.dong === DONG,
       JSON.stringify(k));
  }

  // Phía ghi khóa: components/DanhDauLuotNoiBo.astro in LUOT.MA_DANH_DAU_LUOT_NOI_BO ở đầu mọi trang nội bộ.
  ok('Mã đánh dấu đúng từng chữ: ghi khóa = "1" trong try/catch, không làm gì khác',
     LUOT.MA_DANH_DAU_LUOT_NOI_BO === "try{localStorage.setItem('bt-luot-noi-bo','1')}catch(e){}", LUOT.MA_DANH_DAU_LUOT_NOI_BO);
  const ls = kho();
  vm.runInNewContext(LUOT.MA_DANH_DAU_LUOT_NOI_BO, { localStorage: ls });
  ok('Chạy mã đánh dấu: localStorage có khóa, giá trị "1"; trang công khai sau đó ở máy này không chèn gtag.js',
     ls.m.get(KHOA) === '1' && chay('beeftown.vn', ls).chen.length === 0);
  let nem = null;
  try { vm.runInNewContext(LUOT.MA_DANH_DAU_LUOT_NOI_BO, { localStorage: kho({ nem: true }) }); vm.runInNewContext(LUOT.MA_DANH_DAU_LUOT_NOI_BO, {}); }
  catch (e) { nem = e; }
  ok('localStorage ném lỗi hoặc không có: mã đánh dấu không ném lỗi (trang nội bộ chạy tiếp)', nem === null, String(nem));

  const tp = doc('web/src/components/DanhDauLuotNoiBo.astro');
  ok('DanhDauLuotNoiBo.astro: in thẳng MA_DANH_DAU_LUOT_NOI_BO (is:inline), import từ ../lib/luot-noi-bo.ts',
     /<script is:inline set:html=\{MA_DANH_DAU_LUOT_NOI_BO\}><\/script>/.test(tp)
       && /import \{ MA_DANH_DAU_LUOT_NOI_BO \} from '\.\.\/lib\/luot-noi-bo\.ts';/.test(tp));
  for (const khung of ['web/src/layouts/NoiBo.astro', 'web/src/layouts/Kho.astro']) {
    const m = doc(khung);
    const iHead = m.indexOf('<head>'), iDau = m.indexOf('<DanhDauLuotNoiBo />'), iSau = m.indexOf('<SauDangXuat />'), iHet = m.indexOf('</head>');
    ok(`${khung}: một <DanhDauLuotNoiBo /> trong <head>, ngay trước <SauDangXuat /> (dòng cuối <head>), không bọc điều kiện`,
       (m.match(/<DanhDauLuotNoiBo \/>/g) ?? []).length === 1 && iHead > -1 && iHead < iDau && iDau < iSau && iSau < iHet
         && /\n[ \t]*<DanhDauLuotNoiBo \/>\n[ \t]*<SauDangXuat \/>\n/.test(m)
         && /^import DanhDauLuotNoiBo from '\.\.\/components\/DanhDauLuotNoiBo\.astro';$/m.test(m),
       `${iHead} · ${iDau} · ${iSau} · ${iHet}`);
  }
  const congKhai = ['web/src/layouts/Trang.astro', ...moiFile(join(SRC, 'pages')).map(tuGoc).filter(f => !f.startsWith('web/src/pages/noi-bo/'))]
    .filter(f => /\.(astro|ts)$/.test(f) && /DanhDauLuotNoiBo|MA_DANH_DAU_LUOT_NOI_BO|luot-noi-bo/.test(boChuThich(doc(f))));
  ok('Trang công khai (Trang.astro, trang ngoài /noi-bo) không bao giờ ghi khóa: khách không thành nội bộ', congKhai.length === 0, congKhai.join(', '));
});

// ===========================================================================
await nhom('1c · SÁU SỰ KIỆN GA4 (generate_lead, bam_goi, bam_zalo, bam_messenger, bam_chi_duong, bam_dat_ban) VÀ CHUYỂN ĐỔI ĐẶT BÀN CỦA GOOGLE ADS — CHỈ send_to, KHÔNG NÉM LỖI', async () => {
  // [href, sự kiện khi là link thường, sự kiện khi là nút nhắn tin (mang THUOC_TINH_NHAN_TIN)]
  const FB = 'https://www.facebook.com/beeftownvn';
  const LINK = [
    ['tel:+84283822123', 'bam_goi', 'bam_goi'], [' TEL:0901234567 ', 'bam_goi', 'bam_goi'],
    ['https://zalo.me/3030027075662095415', 'bam_zalo', 'bam_zalo'], ['https://ZALO.me/123', 'bam_zalo', 'bam_zalo'],
    ['https://chat.zalo.me/', 'bam_zalo', 'bam_zalo'], ['http://zalo.me/123', 'bam_zalo', 'bam_zalo'],
    ['https://m.me/beeftownvn', 'bam_messenger', 'bam_messenger'], ['https://www.messenger.com/t/beeftownvn', 'bam_messenger', 'bam_messenger'],
    [FB, null, 'bam_messenger'], ['https://facebook.com/beeftownvn', null, 'bam_messenger'], ['https://m.facebook.com/beeftownvn', null, 'bam_messenger'],
    ['https://www.instagram.com/beeftownvn/', null, null], ['https://www.tiktok.com/@beeftownvn', null, null],
    ['https://zalo.me.example.com/1', null, null], ['https://notzalo.me/1', null, null], ['https://m.me.example.com/x', null, null],
    ['https://facebook.com.example.com/x', null, null], ['https://example.com/?u=https://zalo.me/1', null, null],
    ['zalo://chat', null, null], ['javascript:void(0)', null, null], ['mailto:a@b.example', null, null],
    ['/dat-ban', null, null], ['', null, null], [null, null, null], [undefined, null, null],
    ['https://maps.app.goo.gl/VLgAW3VuVDaRmyV19', 'bam_chi_duong', 'bam_chi_duong'], ['https://goo.gl/maps/abc', 'bam_chi_duong', 'bam_chi_duong'],
    ['https://maps.google.com/?q=63+Ho+Tung+Mau', 'bam_chi_duong', 'bam_chi_duong'], ['https://www.google.com/maps/place/Beeftown', 'bam_chi_duong', 'bam_chi_duong'],
    ['https://www.google.com.vn/maps/dir//Beeftown', 'bam_chi_duong', 'bam_chi_duong'], ['https://www.google.com/search?q=beeftown', null, null],
    ['https://goo.gl/abc', null, null], ['https://www.google.com/mapsx', null, null], ['https://maps.app.goo.gl.example.com/x', null, null],
    ['https://example.com/maps/x', null, null]];
  const saiLink = LINK.filter(([h, k, n]) => THE.suKienGa4CuaLink(h) !== k || THE.suKienGa4CuaLink(h, false) !== k
    || THE.suKienGa4CuaLink(h, true) !== n);
  ok('suKienGa4CuaLink: tel: → bam_goi; zalo.me → bam_zalo; m.me, messenger.com → bam_messenger; Facebook chỉ là bam_messenger khi là nút nhắn tin; máy chủ giả, email, link trong trang, rỗng → không',
     saiLink.length === 0, JSON.stringify(saiLink));
  ok('THUOC_TINH_NHAN_TIN là data-nhan-tin (thuộc tính dữ liệu, không đổi giao diện)', THE.THUOC_TINH_NHAN_TIN === 'data-nhan-tin');

  // bam_dat_ban: link (hay form GET) tới trang Đặt bàn cùng máy chủ với trang đang xem; đứng trên chính trang Đặt bàn thì không.
  const { CAP_DUONG_DAN } = await import(pathToFileURL(join(GOC, 'web', 'src', 'lib', 'chu.ts')).href);
  ok('DUONG_DAT_BAN chép đúng hàng /dat-ban của CAP_DUONG_DAN (lib/chu.ts)',
     JSON.stringify(THE.DUONG_DAT_BAN) === JSON.stringify(CAP_DUONG_DAN.find(h => h[0] === '/dat-ban')), JSON.stringify(THE.DUONG_DAT_BAN));
  const TC = 'https://beeftown.vn/', TD = 'https://beeftown.vn/dat-ban', TEN = 'https://beeftown.vn/en/menu';
  const DAT = [
    ['https://beeftown.vn/dat-ban', TC, 'bam_dat_ban'], ['/dat-ban', TC, 'bam_dat_ban'], ['/dat-ban#hb-gio', TC, 'bam_dat_ban'],
    ['/dat-ban/?ngay=2026-12-24&so_khach=4', TC, 'bam_dat_ban'], ['/en/book', TEN, 'bam_dat_ban'], ['/ko/book', 'https://beeftown.vn/ko', 'bam_dat_ban'],
    ['https://beeftown.vn/dat-ban?utm_source=chatgpt.com', 'https://beeftown.vn/kien-thuc/thit-bo-mat-la-gi', 'bam_dat_ban'],
    ['/dat-ban', TD, null], ['/en/book', 'https://beeftown.vn/en/book?x=1', null], ['/dat-ban-x', TC, null], ['/en/booking', TEN, null],
    ['https://example.com/dat-ban', TC, null], ['http://beeftown.vn/dat-ban', TC, null], ['/thuc-don', TC, null], ['/dat-ban', undefined, null],
    ['/dat-ban', 'không phải URL', null]];
  const saiDat = DAT.filter(([h, t, k]) => THE.suKienGa4CuaLink(h, false, t) !== k);
  ok('suKienGa4CuaLink: link tới /dat-ban, /en/book, /ko/book cùng máy chủ → bam_dat_ban; trang khác, máy chủ khác, đang ở trang Đặt bàn, không biết trang hiện tại → không',
     saiDat.length === 0, JSON.stringify(saiDat));
  ok('suKienGa4CuaLink: tel:, Zalo, Maps vẫn đúng khi có trang hiện tại',
     THE.suKienGa4CuaLink('tel:0961245124', false, TC) === 'bam_goi' && THE.suKienGa4CuaLink('https://maps.app.goo.gl/x', false, TD) === 'bam_chi_duong'
       && THE.suKienGa4CuaLink('https://zalo.me/1', false, TD) === 'bam_zalo');
  const FORM = [['https://beeftown.vn/dat-ban#hb-gio', 'get', TC, 'bam_dat_ban'], ['https://beeftown.vn/en/book#hb-gio', 'GET', 'https://beeftown.vn/en', 'bam_dat_ban'],
    ['https://beeftown.vn/dat-ban', 'post', TC, null], ['https://beeftown.vn/dat-ban', 'get', TD, null], ['https://beeftown.vn/tim', 'get', TC, null],
    ['https://beeftown.vn/dat-ban', undefined, TC, 'bam_dat_ban'], [undefined, 'get', TC, null]];
  const saiForm = FORM.filter(([a, m, t, k]) => THE.suKienGa4CuaForm(a, m, t) !== k);
  ok('suKienGa4CuaForm: form GET tới trang Đặt bàn (thanh hỏi bàn nhanh) → bam_dat_ban; form POST (form đặt bàn thật), trang khác, đang ở trang Đặt bàn → không',
     saiForm.length === 0, JSON.stringify(saiForm));
  const goiMoi2 = [];
  ok('guiSuKienGa4 gửi bam_chi_duong, bam_dat_ban: event, tên, chỉ { send_to: G-3RMB7GNTKV }',
     THE.guiSuKienGa4('bam_chi_duong', { gtag: (...a) => goiMoi2.push(a) }) === true && THE.guiSuKienGa4('bam_dat_ban', { gtag: (...a) => goiMoi2.push(a) }) === true
       && JSON.stringify(goiMoi2) === JSON.stringify([['event', 'bam_chi_duong', { send_to: 'G-3RMB7GNTKV' }], ['event', 'bam_dat_ban', { send_to: 'G-3RMB7GNTKV' }]]),
     JSON.stringify(goiMoi2));
  const goiMoi = [];
  ok('guiSuKienGa4 gửi bam_zalo, bam_messenger như bam_goi: event, tên, chỉ { send_to: G-3RMB7GNTKV }',
     THE.guiSuKienGa4('bam_zalo', { gtag: (...a) => goiMoi.push(a) }) === true
       && THE.guiSuKienGa4('bam_messenger', { gtag: (...a) => goiMoi.push(a) }) === true
       && JSON.stringify(goiMoi) === JSON.stringify([['event', 'bam_zalo', { send_to: 'G-3RMB7GNTKV' }], ['event', 'bam_messenger', { send_to: 'G-3RMB7GNTKV' }]]),
     JSON.stringify(goiMoi));

  const goi = [];
  const mt = { gtag: (...a) => goi.push(a) };
  ok('guiSuKienGa4 gọi gtag đúng một lần: event, tên, chỉ { send_to: G-3RMB7GNTKV }',
     THE.guiSuKienGa4('bam_goi', mt) === true
       && JSON.stringify(goi) === JSON.stringify([['event', 'bam_goi', { send_to: 'G-3RMB7GNTKV' }]]), JSON.stringify(goi));
  ok('guiSuKienGa4: không có gtag (trang 404) → false; gtag ném lỗi → false, không ném ra ngoài',
     THE.guiSuKienGa4('bam_goi', {}) === false && THE.guiSuKienGa4('bam_goi', { gtag: () => { throw new Error('x'); } }) === false);

  const kho = new Map();
  const bo = { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)) };
  const goi2 = [];
  const mt2 = { gtag: (...a) => goi2.push(a), sessionStorage: bo };
  const lan = [THE.guiSuKienGa4MotLan('generate_lead', 'BT-0001', mt2), THE.guiSuKienGa4MotLan('generate_lead', 'BT-0001', mt2),
    THE.guiSuKienGa4MotLan('generate_lead', 'BT-0002', mt2)];
  ok('guiSuKienGa4MotLan: một generate_lead cho mỗi mã đặt bàn trong thẻ trình duyệt (tải lại, Back không gửi lần hai)',
     JSON.stringify(lan) === JSON.stringify([true, false, true]) && goi2.length === 2, JSON.stringify(lan));
  ok('Mã đặt bàn không tới Google: lời gọi gtag chỉ có send_to', !JSON.stringify(goi2).includes('BT-0')
       && goi2.every(a => JSON.stringify(a) === JSON.stringify(['event', 'generate_lead', { send_to: 'G-3RMB7GNTKV' }])));
  ok('Khóa sessionStorage riêng (bt-ga4-da-gui), không đụng khóa của Meta Pixel', kho.has('bt-ga4-da-gui') && !kho.has('bt-pixel-da-gui'));
  const goi3 = [];
  const chan = { getItem: () => { throw new Error('chặn'); }, setItem: () => { throw new Error('chặn'); } };
  ok('Bộ nhớ bị chặn (chế độ riêng tư): vẫn gửi, không ném lỗi',
     THE.guiSuKienGa4MotLan('generate_lead', 'BT-9', { gtag: (...a) => goi3.push(a), sessionStorage: chan }) === true && goi3.length === 1);

  ok('NHAN_CHUYEN_DOI_DAT_BAN là nhãn của tài khoản Google Ads Beeftown (AW-18599576014/<nhãn>)',
     THE.NHAN_CHUYEN_DOI_DAT_BAN === 'AW-18599576014/_iGHCJ2x9ModEM6D_KRF'
       && THE.NHAN_CHUYEN_DOI_DAT_BAN.startsWith(`${THE.MA_THE_GOOGLE}/`));
  const goi4 = [];
  ok('guiChuyenDoiDatBan gọi gtag đúng một lần: event, conversion, chỉ { send_to: nhãn đặt bàn } — không value, transaction_id',
     THE.guiChuyenDoiDatBan({ gtag: (...a) => goi4.push(a) }) === true
       && JSON.stringify(goi4) === JSON.stringify([['event', 'conversion', { send_to: THE.NHAN_CHUYEN_DOI_DAT_BAN }]]), JSON.stringify(goi4));
  ok('guiChuyenDoiDatBan: không có gtag → false; gtag ném lỗi → false, không ném ra ngoài',
     THE.guiChuyenDoiDatBan({}) === false && THE.guiChuyenDoiDatBan({ gtag: () => { throw new Error('x'); } }) === false);
  const kho5 = new Map();
  const bo5 = { getItem: k => kho5.get(k) ?? null, setItem: (k, v) => kho5.set(k, String(v)) };
  const goi5 = [];
  const mt5 = { gtag: (...a) => goi5.push(a), sessionStorage: bo5 };
  const lan5 = [THE.guiSuKienGa4MotLan('generate_lead', 'BT-0001', mt5), THE.guiChuyenDoiDatBanMotLan('BT-0001', mt5),
    THE.guiChuyenDoiDatBanMotLan('BT-0001', mt5), THE.guiSuKienGa4MotLan('generate_lead', 'BT-0001', mt5),
    THE.guiChuyenDoiDatBanMotLan('BT-0002', mt5)];
  ok('guiChuyenDoiDatBanMotLan: một chuyển đổi cho mỗi mã đặt bàn, đếm riêng với generate_lead của cùng mã',
     JSON.stringify(lan5) === JSON.stringify([true, true, false, false, true]) && goi5.length === 3, JSON.stringify(lan5));
  ok('Mã đặt bàn không tới Google Ads: lời gọi conversion chỉ có send_to', !JSON.stringify(goi5).includes('BT-0')
       && goi5.filter(a => a[1] === 'conversion').length === 2);
  const goi6 = [];
  ok('Chuyển đổi đặt bàn, bộ nhớ bị chặn: vẫn gửi, không ném lỗi',
     THE.guiChuyenDoiDatBanMotLan('BT-9', { gtag: (...a) => goi6.push(a), sessionStorage: chan }) === true && goi6.length === 1);

  const trang = boChuThich(doc('web/src/layouts/Trang.astro'));
  ok('Trang.astro: script cuối trang gửi bam_goi, bam_zalo, bam_messenger, bam_chi_duong, bam_dat_ban ở cùng chỗ bắt link với Meta Pixel (click và auxclick, pha capture), đọc thuộc tính nút nhắn tin và trang hiện tại',
     /import \{ guiSuKienGa4, suKienGa4CuaForm, suKienGa4CuaLink, THUOC_TINH_NHAN_TIN \} from '\.\.\/lib\/google-tag';/.test(trang)
       && /const suKienGa4 = lien \? suKienGa4CuaLink\(lien\.href, lien\.hasAttribute\(THUOC_TINH_NHAN_TIN\), location\.href\) : null;\s*if \(suKienGa4\) guiSuKienGa4\(suKienGa4\);\s*\};/.test(trang));
  ok('Trang.astro: gửi form GET tới trang Đặt bàn (thanh hỏi bàn nhanh) → bam_dat_ban, nghe submit ở pha capture',
     /document\.addEventListener\('submit', e => \{\s*const form = e\.target instanceof HTMLFormElement \? e\.target : null;\s*const suKienForm = form \? suKienGa4CuaForm\(form\.action, form\.method, location\.href\) : null;\s*if \(suKienForm\) guiSuKienGa4\(suKienForm\);\s*\}, true\);/.test(trang));

  // Nút nhắn tin trỏ tới Trang Facebook mang data-nhan-tin; link Facebook để theo dõi (chân trang, "Theo dõi Beeftown") thì không.
  const NUT_NHAN_TIN = [
    ['web/src/components/TrangDatBan.astro', /<a\b[^>]*href=\{nutNhanTin\.url\}[^>]*>/g, 3],
    ['web/src/components/TrangTuyenDung.astro', /<a\b[^>]*href=\{nutNhanTin\.url\}[^>]*>/g, 2],
    ['web/src/components/FormUngTuyen.astro', /<a\b[^>]*href=\{nhanTin\.url\}[^>]*>/g, 1],
    ['web/src/components/TrangDenBeeftown.astro', /<a\b[^>]*href=\{lh\.facebook\}[^>]*>/g, 1],
  ];
  const saiNut = NUT_NHAN_TIN.flatMap(([f, mau, so]) => {
    const the = [...boChuThich(doc(f)).matchAll(mau)].map(m => m[0]);
    return the.length === so && the.every(a => /\sdata-nhan-tin[\s>]/.test(a)) ? [] : [`${f}: ${the.length} link, ${JSON.stringify(the)}`];
  });
  ok('Mọi nút nhắn tin (nutNhanTin của TrangDatBan, TrangTuyenDung, FormUngTuyen; dòng Facebook của TrangDenBeeftown) mang data-nhan-tin',
     saiNut.length === 0, saiNut.join(' | '));
  const troLy = boChuThich(doc('web/src/components/TroLyTrang.astro'));
  ok('TroLyTrang: chỉ nút "Nhắn qua Facebook" mang data-nhan-tin (Zalo, gọi điện tự có sự kiện theo link)',
     /if \(nhanTin\) a\.setAttribute\('data-nhan-tin', ''\);/.test(troLy)
       && /if \(facebook\) link\(facebook, CHU_TRO_LY\.nhanFacebook\[nn\], true, true\);/.test(troLy)
       && /if \(zalo\) link\(zalo, CHU_TRO_LY\.nhanZalo\[nn\], true\);/.test(troLy)
       && (troLy.match(/data-nhan-tin/g) ?? []).length === 1);
  const theoDoi = ['web/src/components/ChanTrang.astro', 'web/src/components/KhoiMoDau.astro']
    .filter(f => /data-nhan-tin/.test(boChuThich(doc(f))));
  ok('Link Facebook để theo dõi (chân trang, "Theo dõi Beeftown" ở trang chủ) không mang data-nhan-tin: không thành bam_messenger',
     theoDoi.length === 0, theoDoi.join(', '));
  const datBan = boChuThich(doc('web/src/components/TrangDatBan.astro'));
  ok('TrangDatBan.astro: generate_lead và chuyển đổi đặt bàn cùng nhánh "đã nhận" với Lead của Meta Pixel, khóa là mã đặt bàn',
     /import \{ guiSuKienGa4MotLan, guiChuyenDoiDatBanMotLan \} from '\.\.\/lib\/google-tag';/.test(datBan)
       && /dataset\.ketQua === 'da-nhan' && khungKetQua\.dataset\.ma\) \{\s*guiSuKienMotLan\('Lead', khungKetQua\.dataset\.ma\);\s*guiSuKienGa4MotLan\('generate_lead', khungKetQua\.dataset\.ma\);\s*guiChuyenDoiDatBanMotLan\(khungKetQua\.dataset\.ma\);\s*\}/.test(datBan)
       && (datBan.match(/guiChuyenDoiDatBanMotLan\(/g) ?? []).length === 1);
});

// ===========================================================================
await nhom('2 · GẮN Ở ĐÂU: CHỈ TRANG.ASTRO, TRONG <head> NGAY TRƯỚC META PIXEL, TRỪ 404', async () => {
  const trang = doc('web/src/layouts/Trang.astro');
  const DONG_THE = '{!khongLapChiMuc && <Fragment set:html={khoiMaTheGoogle()} />}';
  const DONG_PIXEL = '{tenTrang && <Fragment set:html={khoiMaPixel()} />}';
  const iHead = trang.indexOf('<head>'), iThe = trang.indexOf(DONG_THE), iPixel = trang.indexOf(DONG_PIXEL), iHetHead = trang.indexOf('</head>');
  ok('Trang.astro: một chỗ in mã gốc, chỉ khi không phải trang không lập chỉ mục (404)',
     (trang.match(/khoiMaTheGoogle\(\)/g) ?? []).length === 1 && iThe > -1);
  ok('Trang.astro: mã gốc nằm trong <head>, ngay trước Meta Pixel (giữa hai dòng chỉ có chú thích)',
     iHead > -1 && iHead < iThe && iThe < iPixel && iPixel < iHetHead
       && trang.slice(iThe + DONG_THE.length, iPixel).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').trim() === '',
     `${iHead} · ${iThe} · ${iPixel} · ${iHetHead}`);
  ok('Trang.astro: import khoiMaTheGoogle từ ../lib/google-tag', /import \{ khoiMaTheGoogle \} from '\.\.\/lib\/google-tag';/.test(trang));
  ok('404.astro dựng Trang với khongLapChiMuc', /<Trang [^>]*\bkhongLapChiMuc\b/.test(doc('web/src/pages/404.astro')));

  const CHO_THE = new Set(['web/src/lib/google-tag.ts', 'web/src/layouts/Trang.astro', 'web/src/components/TrangDatBan.astro']);
  const MAU_THE = new RegExp(`${THE.MA_THE_GOOGLE}|${THE.MA_GA4}|googletagmanager|\\bgtag\\b|\\bdataLayer\\b|google-tag|googleadservices|doubleclick`);
  const tep = [...moiFile(SRC), ...moiFile(join(GOC, 'can-app', 'src')), ...moiFile(join(GOC, 'mini-app', 'src'))]
    .filter(f => /\.(astro|ts|tsx|js|mjs|jsx|html|css)$/.test(f));
  const lac = tep.map(tuGoc).filter(f => !CHO_THE.has(f) && MAU_THE.test(boChuThich(doc(f))));
  ok(`Chỉ ${[...CHO_THE].join(', ')} nhắc tới thẻ Google — không /noi-bo, kho, /hook, /mini-app, Beeftown Cân, Mini App Zalo (${tep.length} file)`,
     lac.length === 0, lac.join(', '));
  const thieu = [...CHO_THE].filter(f => !MAU_THE.test(boChuThich(doc(f))));
  ok('Ba file đó đều thật sự có thẻ', thieu.length === 0, thieu.join(', '));
  ok('google-tag.ts không import gì (file thuần, như meta-pixel.ts)', !/^\s*import\b/m.test(doc('web/src/lib/google-tag.ts')));
});

// ===========================================================================
await nhom('3 · TRANG QUYỀN RIÊNG TƯ NÓI ĐÚNG GOOGLE NHẬN GÌ (VI / EN / KO)', async () => {
  const BA = {
    vi: { f: 'web/src/pages/quyen-rieng-tu.astro', muc: 'Khi bạn xem trang web này', sau: 'Khi bạn nhắn Beeftown qua Messenger',
      mo: 'Beeftown cũng dùng thẻ Google của Google Ads',
      con: ['Google Ads', 'trang bạn đang xem', 'trang đã dẫn bạn tới đây', 'địa chỉ IP', 'loại trình duyệt', 'mã cookie',
        'Google và YouTube', 'không gửi cho Google', 'bất kỳ thông tin nào bạn điền vào form',
        'chính sách quyền riêng tư của Google', 'nước ngoài', 'Trung tâm quảng cáo của tôi (My Ad Center)'],
      nut: ['gọi điện', 'Zalo', 'Messenger', 'đặt mua thịt'],
      conAds: ['Khi bạn gửi yêu cầu đặt bàn', 'báo cho Google Ads biết có một lượt đặt bàn', 'không kèm mã đặt bàn hay chữ bạn điền'],
      moGa4: 'Cùng thẻ đó, Beeftown dùng Google Analytics',
      conGa4: ['Google Analytics còn nhận', 'cuộn tới đâu', 'link nào bạn bấm để sang trang khác', 'bắt đầu điền và gửi một form',
        'chỉ tên form, không có chữ bạn điền', 'bấm gọi điện', 'gửi yêu cầu đặt bàn', 'Google Maps', 'bấm nút đặt bàn'],
      khongGa4: ['đặt mua thịt'] },
    en: { f: 'web/src/pages/en/privacy.astro', muc: 'When you browse this website', sau: 'When you message Beeftown on Messenger',
      mo: 'Beeftown also uses the Google tag of Google Ads',
      con: ['Google Ads', 'the page you are viewing', 'the page that brought you here', 'IP address', 'browser type', 'cookie ID',
        'Google and YouTube', 'does not send Google', 'anything you type into a form', "Google's own privacy policy",
        'outside Vietnam', 'My Ad Center'],
      nut: ['calling', 'Zalo', 'Messenger', 'take-home order'],
      conAds: ['When you send a table request', 'tells Google Ads that one table request was made', 'without the request code or anything you typed'],
      moGa4: 'Through the same tag, Beeftown uses Google Analytics',
      conGa4: ['Google Analytics also receives', 'how far you scroll', 'which links you click to go to another website',
        'start filling in and send a form', "only the form's name, never what you type", 'tap to call', 'send a table request', 'Google Maps',
        'tap the table booking button'],
      khongGa4: ['take-home order'] },
    ko: { f: 'web/src/pages/ko/privacy.astro', muc: '이 웹사이트를 보실 때', sau: 'Messenger로 Beeftown에 메시지를 보내실 때',
      mo: 'Beeftown은 Google의 광고 측정 도구인 Google Ads의 Google 태그도',
      con: ['Google Ads', '보고 계신 페이지', '이 페이지로 안내한 페이지', 'IP 주소', '브라우저 종류', '쿠키 식별값', 'Google과 YouTube',
        'Google에 보내지 않아요', '양식에 입력하신 어떤 정보도', 'Google의 개인정보 처리방침', '해외', '내 광고 센터(My Ad Center)'],
      nut: ['전화 걸기', 'Zalo', 'Messenger', '포장 구매'],
      conAds: ['테이블 문의를 보내시면', 'Google Ads에도 테이블 문의가 한 건 있었다는 사실만', '문의 번호나 입력하신 내용은 보내지 않아요'],
      moGa4: '같은 태그로 Beeftown은 Google의 페이지 조회 측정 도구인 Google Analytics도',
      conGa4: ['Google Analytics는 페이지를 어떻게 이용하셨는지도 받아요', '어디까지 스크롤하셨는지', '다른 웹사이트로 가는 어떤 링크',
        '양식 작성을 시작하고 보내신 시점', '양식 이름만, 입력하신 내용은 받지 않아요', '전화 걸기를 누르신 시점', '테이블 문의를 보내신 시점',
        'Google Maps', '테이블 예약 버튼을 누르신 시점'],
      khongGa4: ['포장 구매'] },
  };
  /** Chữ khách đọc: bỏ thẻ, gộp khoảng trắng (trang dựng với compressHTML — xuống dòng giữa chữ thành một dấu cách). */
  const chuDoc = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  for (const [nn, x] of Object.entries(BA)) {
    const s = doc(x.f);
    const than = s.slice(s.indexOf('<TrangVanBan'));
    const iMuc = than.indexOf(`<h2>${x.muc}</h2>`), iSau = than.indexOf(`<h2>${x.sau}</h2>`);
    const muc = iMuc > -1 && iSau > iMuc ? chuDoc(than.slice(iMuc, iSau)) : '';
    const iMo = muc.indexOf(x.mo);
    ok(`[${nn}] đoạn thẻ Google nằm trong mục "${x.muc}", sau phần Meta Pixel`, iMo > -1 && muc.indexOf('Meta Pixel') > -1
       && muc.indexOf('Meta Pixel') < iMo, `${muc.indexOf('Meta Pixel')} · ${iMo}`);
    const iGa4 = muc.indexOf(x.moGa4);
    ok(`[${nn}] đoạn Google Analytics nằm ngay sau đoạn Google Ads, cùng mục`, iMo > -1 && iGa4 > iMo, `${iMo} · ${iGa4}`);
    const phan = iMo > -1 ? muc.slice(iMo) : '';
    const phanAds = iMo > -1 && iGa4 > iMo ? muc.slice(iMo, iGa4) : '';
    const phanGa4 = iGa4 > -1 ? muc.slice(iGa4) : '';
    const thieu = x.con.filter(c => !phan.includes(c));
    ok(`[${nn}] đoạn thẻ Google có: trang đang xem, trang dẫn tới, IP, trình duyệt, cookie, câu "không gửi cho Google" thông tin form, máy chủ nước ngoài, cách tắt quảng cáo cá nhân hóa`,
       thieu.length === 0, `thiếu: ${thieu.join(', ')}`);
    const nutLo = x.nut.filter(n => phanAds.includes(n));
    ok(`[${nn}] đoạn Google Ads không kể nút nào khác ngoài đặt bàn — thêm chuyển đổi thì sửa trang này cùng PR`,
       nutLo.length === 0, `có: ${nutLo.join(', ')}`);
    const thieuAds = x.conAds.filter(c => !phanAds.includes(c));
    ok(`[${nn}] đoạn Google Ads kể chuyển đổi đặt bàn: chỉ biết có một lượt, không mã, không chữ trong form`,
       thieuAds.length === 0, `thiếu: ${thieuAds.join(', ')}`);
    const thieuGa4 = x.conGa4.filter(c => !phanGa4.includes(c));
    ok(`[${nn}] đoạn Google Analytics kể đúng đo lường nâng cao (cuộn, link ra ngoài kể cả Google Maps, form — chỉ tên form) và ba sự kiện: bấm gọi điện, bấm nút đặt bàn, gửi yêu cầu đặt bàn`,
       thieuGa4.length === 0, `thiếu: ${thieuGa4.join(', ')}`);
    const thua = x.khongGa4.filter(c => phanGa4.includes(c));
    ok(`[${nn}] đoạn Google Analytics không kể nút GA4 không nhận (đặt mua thịt)`, thua.length === 0, thua.join(', '));
    const cam = timChuoiCam(phan);
    ok(`[${nn}] đoạn thẻ Google không chữ cấm`, cam.length === 0, cam.map(c => c.tim_thay).join(' · '));
  }
  // Bất biến gắn với mã: gtag('event') chỉ có hai chỗ, trong guiSuKienGa4 (tới GA4) và guiChuyenDoiDatBan (tới nhãn
  // đặt bàn của Google Ads), cả hai chỉ có send_to.
  const coEvent = moiFile(SRC).filter(f => /gtag\(\s*'event'/.test(boChuThich(readFileSync(f, 'utf8')))).map(tuGoc);
  const the = boChuThich(doc('web/src/lib/google-tag.ts'));
  ok('Chỉ google-tag.ts gọi gtag(\'event\'), đúng hai chỗ: tên GA4 với send_to: MA_GA4, conversion với send_to: nhãn đặt bàn',
     coEvent.join() === 'web/src/lib/google-tag.ts' && (the.match(/gtag\(\s*'event'/g) ?? []).length === 2
       && the.includes("gtag('event', ten, { send_to: MA_GA4 });")
       && the.includes("gtag('event', 'conversion', { send_to: NHAN_CHUYEN_DOI_DAT_BAN });"), coEvent.join(', '));
  ok("SuKienGa4 đúng sáu tên: generate_lead, bam_goi, bam_zalo, bam_messenger, bam_chi_duong, bam_dat_ban",
     /export type SuKienGa4 = 'generate_lead' \| 'bam_goi' \| 'bam_zalo' \| 'bam_messenger' \| 'bam_chi_duong' \| 'bam_dat_ban';/.test(the));
});

// ===========================================================================
await nhom('4 · KIỂM THỬ TRÌNH DUYỆT CHẶN GOOGLE: CI KHÔNG GỬI LƯỢT NÀO LÊN GOOGLE ADS THẬT', async () => {
  const CHAN_DUOC = [THE.urlGtag(), 'https://www.google-analytics.com/g/collect?v=2',
    'https://googleads.g.doubleclick.net/pagead/viewthroughconversion/18599576014/',
    'https://www.googleadservices.com/pagead/conversion/18599576014/', 'https://www.google.com/pagead/1p-user-list/18599576014/',
    'https://www.google.com.vn/pagead/1p-user-list/18599576014/', 'https://www.google.com/ccm/collect', 'https://www.google.com/rmkt/collect/1/',
    'https://www.google.com/ads/ga-audiences?v=1'];
  const CHO_QUA = ['https://www.google.com/maps?q=Beeftown', 'https://maps.app.goo.gl/x', 'https://fonts.googleapis.com/css2',
    'https://www.youtube-nocookie.com/embed/x', 'http://127.0.0.1:4330/', 'https://googletagmanager.com.gia.example/gtag/js',
    'https://wwwXgoogle.com/pagead/x', 'https://beeftown.vn/?q=googletagmanager.com/'];
  const lot = CHAN_DUOC.filter(u => !CHAN.MAU_GOOGLE.test(u));
  ok(`MAU_GOOGLE chặn gtag.js và ${CHAN_DUOC.length - 1} đường đo của Google`, lot.length === 0, lot.join(', '));
  const nham = CHO_QUA.filter(u => CHAN.MAU_GOOGLE.test(u));
  ok(`MAU_GOOGLE để yên ${CHO_QUA.length} địa chỉ khác (bản đồ, phông, YouTube, máy này, tên miền giả)`, nham.length === 0, nham.join(', '));
  const chan = boChuThich(doc('web/kiem-tra/chan-meta.mjs'));
  ok('moChromium() gắn route chặn MAU_GOOGLE cho mọi context, ngay sau route chặn Meta',
     /await ctx\.route\(MAU_META, [^\n]*\n\s*await ctx\.route\(MAU_GOOGLE, tuyen => tuyen\.abort\('blockedbyclient'\)\);/.test(chan));
});

process.exit(ketThuc('THẺ GOOGLE'));
