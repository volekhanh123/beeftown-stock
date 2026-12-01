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
 *      gtag('set'), không user_data — đợt này chưa có sự kiện chuyển đổi nào.
 *   1b. gtag.js tải sau trang: lúc đọc <head> chỉ có dataLayer (js, config); chèn gtag.js sau load + lúc rảnh.
 *   2. Chỉ khung trang công khai Trang.astro in mã gốc, trong <head>, ngay trước Meta Pixel, trừ trang 404. Không ở
 *      /noi-bo, kho, /hook, /mini-app, Beeftown Cân, Mini App Zalo.
 *   3. Ba trang Quyền riêng tư: trong mục "Khi bạn xem trang web này", có đoạn thẻ Google kể đúng Google nhận gì, câu
 *      "không gửi cho Google", cách tắt quảng cáo cá nhân hóa — và KHÔNG kể nút nào (thẻ chưa gửi sự kiện nút nào).
 *   4. Kiểm thử trình duyệt chặn gtag.js và mọi đường đo của Google (MAU_GOOGLE, web/kiem-tra/chan-meta.mjs) — CI không
 *      gửi lượt nào lên tài khoản Google Ads thật.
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
const DOAN_HOAN = `  !function(w,d,t,s){t=d.createElement('script');t.async=!0;
  t.src='https://www.googletagmanager.com/gtag/js?id=AW-18599576014';
  var c=function(){s=d.getElementsByTagName('script')[0];s.parentNode.insertBefore(t,s)},
  g=function(){w.requestIdleCallback?w.requestIdleCallback(c,{timeout:2500}):w.setTimeout(c,200)};
  d.readyState==='complete'?g():w.addEventListener('load',g)}(window,document);
`;

/** Chạy khối <script> của mã gốc trong một "cửa sổ" giả, ghi lại mọi thứ để kiểm thứ tự. */
function chayMaGoc(ma, { rIC = true, daTai = false } = {}) {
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
  const maJs = /<script>([\s\S]*?)<\/script>/.exec(ma)?.[1] ?? '';
  vm.runInNewContext(maJs, cuaSo);
  return { cuaSo, nhatKy, dauTien };
}

/** dataLayer thành mảng thường; ngày (Date của vm — khác realm nên không instanceof) thành 'ngay'. */
const hang = dl => (dl ?? []).map(a => Array.from(a, x => Object.prototype.toString.call(x) === '[object Date]' ? 'ngay' : x));

// ===========================================================================
await nhom('1 · MÃ GỐC ĐÚNG TỪNG CHỮ BẢN GOOGLE ĐƯA (TRỪ CHỖ HOÃN), ĐÚNG MÃ THẺ, KHÔNG DỮ LIỆU KHÁCH', async () => {
  ok('MA_THE_GOOGLE = AW-18599576014 (tài khoản Google Ads 249-464-6711)', THE.MA_THE_GOOGLE === 'AW-18599576014');
  ok('urlGtag() đúng địa chỉ gtag.js trong mã Google đưa', MA_GOOGLE.includes(`src="${THE.urlGtag()}"`), THE.urlGtag());
  const ma = THE.khoiMaTheGoogle();
  const maHoan = MA_GOOGLE.replace(DONG_GOOGLE, '').replace(DONG_CONFIG, DONG_CONFIG + DOAN_HOAN);
  const lech = [...ma].findIndex((c, i) => c !== maHoan[i]);
  ok('khoiMaTheGoogle() đúng từng ký tự mã Google đưa, chỉ khác một chỗ: <script async src> thành đoạn chèn gtag.js sau load',
     MA_GOOGLE.includes(DONG_GOOGLE) && MA_GOOGLE.includes(DONG_CONFIG) && ma === maHoan,
     lech >= 0 ? `lệch từ ký tự ${lech}: «${ma.slice(lech, lech + 40)}»` : `dài ${ma.length} / ${maHoan.length}`);
  ok('Bỏ đoạn hoãn, đặt lại dòng <script async src> của Google thì ra đúng từng ký tự bản Google đưa',
     ma.replace(DOAN_HOAN, '').replace('<!-- Google tag (gtag.js) -->\n', '<!-- Google tag (gtag.js) -->\n' + DONG_GOOGLE) === MA_GOOGLE);
  ok('Không thẻ <script src> nào trong HTML: gtag.js chỉ được chèn bằng mã, sau load', !/<script[^>]*\bsrc=/.test(ma));
  const js = /<script>([\s\S]*?)<\/script>/.exec(ma)[1];
  ok('Đúng một gtag(\'config\'), chỉ có mã thẻ — không tham số thứ ba (user_data, chuyển đổi nâng cao)',
     (js.match(/gtag\('config'/g) ?? []).length === 1 && js.includes("gtag('config', 'AW-18599576014');")
       && !/gtag\('config', '[^']*',/.test(js));
  ok('Không gtag(\'event\'), gtag(\'set\'), gtag(\'consent\') — đợt này chưa có sự kiện chuyển đổi nào',
     !/gtag\('(event|set|consent)'/.test(js));
  ok('Không chữ nào về dữ liệu khách: user_data, enhanced, email, phone, address',
     !/user_data|enhanced|email|phone|address/i.test(ma));
  let nem = 0;
  for (const sai of ['G-ABC1234567', "AW-1'); alert(1); //", 'AW-12', 'AW-123456789012', 'GTM-ABCDEF', '18599576014']) {
    try { THE.khoiMaTheGoogle(sai); } catch { nem++; }
  }
  ok('khoiMaTheGoogle() từ chối mã sai dạng (G-, GTM-, dấu nháy, quá ngắn, quá dài, thiếu AW-) — không chèn được gì vào script',
     nem === 6, `${nem}/6`);
});

// ===========================================================================
await nhom('1b · gtag.js TẢI SAU TRANG; LỆNH TRONG dataLayer KHÔNG MẤT', async () => {
  const ID = THE.MA_THE_GOOGLE;
  const a = chayMaGoc(THE.khoiMaTheGoogle());
  ok('Lúc đọc <head>: có gtag và dataLayer = [js, config], gtag.js CHƯA được chèn',
     typeof a.cuaSo.gtag === 'function' && a.nhatKy.chen.length === 0
       && JSON.stringify(hang(a.cuaSo.dataLayer)) === JSON.stringify([['js', 'ngay'], ['config', ID]]), JSON.stringify(hang(a.cuaSo.dataLayer)));
  ok('Chờ đúng sự kiện load của cửa sổ — không đăng ký sự kiện nào khác, chưa hẹn giờ nào', Object.keys(a.nhatKy.tren).join() === 'load'
       && a.nhatKy.hen.length === 0 && a.nhatKy.setTimeout.length === 0);

  a.cuaSo.gtag('event', 'thu');
  ok('gtag() gọi trước khi gtag.js tải vẫn vào dataLayer, sau config, đúng thứ tự',
     JSON.stringify(hang(a.cuaSo.dataLayer)) === JSON.stringify([['js', 'ngay'], ['config', ID], ['event', 'thu']]));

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
  vm.runInNewContext(maJs.replace(/!function[\s\S]*$/, ''), d.cuaSo);
  ok('dataLayer có sẵn thì không bị thay: lệnh cũ còn, js + config nối sau',
     JSON.stringify(hang(d.cuaSo.dataLayer)) === JSON.stringify([['cu'], ['js', 'ngay'], ['config', ID]]), JSON.stringify(hang(d.cuaSo.dataLayer)));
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

  const CHO_THE = new Set(['web/src/lib/google-tag.ts', 'web/src/layouts/Trang.astro']);
  const MAU_THE = new RegExp(`${THE.MA_THE_GOOGLE}|googletagmanager|\\bgtag\\b|\\bdataLayer\\b|google-tag|googleadservices|doubleclick`);
  const tep = [...moiFile(SRC), ...moiFile(join(GOC, 'can-app', 'src')), ...moiFile(join(GOC, 'mini-app', 'src'))]
    .filter(f => /\.(astro|ts|tsx|js|mjs|jsx|html|css)$/.test(f));
  const lac = tep.map(tuGoc).filter(f => !CHO_THE.has(f) && MAU_THE.test(boChuThich(doc(f))));
  ok(`Chỉ ${[...CHO_THE].join(', ')} nhắc tới thẻ Google — không /noi-bo, kho, /hook, /mini-app, Beeftown Cân, Mini App Zalo (${tep.length} file)`,
     lac.length === 0, lac.join(', '));
  const thieu = [...CHO_THE].filter(f => !MAU_THE.test(boChuThich(doc(f))));
  ok('Hai file đó đều thật sự có thẻ', thieu.length === 0, thieu.join(', '));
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
      nut: ['gọi điện', 'Zalo', 'Messenger', 'đặt mua thịt', 'đặt bàn'] },
    en: { f: 'web/src/pages/en/privacy.astro', muc: 'When you browse this website', sau: 'When you message Beeftown on Messenger',
      mo: 'Beeftown also uses the Google tag of Google Ads',
      con: ['Google Ads', 'the page you are viewing', 'the page that brought you here', 'IP address', 'browser type', 'cookie ID',
        'Google and YouTube', 'does not send Google', 'anything you type into a form', "Google's own privacy policy",
        'outside Vietnam', 'My Ad Center'],
      nut: ['calling', 'Zalo', 'Messenger', 'take-home order', 'table request'] },
    ko: { f: 'web/src/pages/ko/privacy.astro', muc: '이 웹사이트를 보실 때', sau: 'Messenger로 Beeftown에 메시지를 보내실 때',
      mo: 'Beeftown은 Google의 광고 측정 도구인 Google Ads의 Google 태그도',
      con: ['Google Ads', '보고 계신 페이지', '이 페이지로 안내한 페이지', 'IP 주소', '브라우저 종류', '쿠키 식별값', 'Google과 YouTube',
        'Google에 보내지 않아요', '양식에 입력하신 어떤 정보도', 'Google의 개인정보 처리방침', '해외', '내 광고 센터(My Ad Center)'],
      nut: ['전화 걸기', 'Zalo', 'Messenger', '포장 구매', '테이블 문의'] },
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
    const phan = iMo > -1 ? muc.slice(iMo) : '';
    const thieu = x.con.filter(c => !phan.includes(c));
    ok(`[${nn}] đoạn thẻ Google có: trang đang xem, trang dẫn tới, IP, trình duyệt, cookie, câu "không gửi cho Google" thông tin form, máy chủ nước ngoài, cách tắt quảng cáo cá nhân hóa`,
       thieu.length === 0, `thiếu: ${thieu.join(', ')}`);
    const nutLo = x.nut.filter(n => phan.includes(n));
    ok(`[${nn}] đoạn thẻ Google không kể nút nào — thẻ chưa gửi sự kiện nút bấm (thêm chuyển đổi thì sửa trang này cùng PR)`,
       nutLo.length === 0, `có: ${nutLo.join(', ')}`);
    const cam = timChuoiCam(phan);
    ok(`[${nn}] đoạn thẻ Google không chữ cấm`, cam.length === 0, cam.map(c => c.tim_thay).join(' · '));
  }
  // Bất biến "không kể nút" gắn với mã: thẻ thật sự chưa gửi sự kiện nào.
  ok('google-tag.ts thật sự không gửi sự kiện nào (không gtag(\'event\') ở đâu trong web/src)',
     !moiFile(SRC).some(f => /gtag\(\s*'event'/.test(boChuThich(readFileSync(f, 'utf8')))));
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
