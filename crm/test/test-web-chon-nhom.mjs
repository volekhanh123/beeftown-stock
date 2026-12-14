/**
 * BEEFTOWN — CHỈ CHẠY VÀI NHÓM CỦA KIỂM THỬ TRÌNH DUYỆT (--chi)
 * =============================================================
 *
 *     node test/test-web-chon-nhom.mjs
 *
 * web/kiem-tra/chon-nhom.mjs đọc `--chi 5,7` cho trinh-duyet.mjs và thu-day-du.mjs: sửa nhanh một chỗ thì chạy riêng
 * nhóm đó, khỏi chờ cả bộ. Bất biến:
 *   1. Không có --chi → mọi nhóm chạy, không ghi chú gì. `--chi 5,7` (hay `--chi=5,7`) → chỉ nhóm 5 và 7 (không nhầm
 *      5 với 15), cộng nhóm luôn chạy (thu-day-du nhóm 0: biến môi trường tới được trang); dòng tổng ghi rõ chỉ chạy
 *      một phần — dán vào mô tả PR không bị đọc nhầm thành cả bộ đã đạt.
 *   2. Gõ sai thì đỏ, không bao giờ "TẤT CẢ 0 KIỂM TRA ĐỀU ĐẠT": --chi thiếu số, có mục không phải số, ghi hai lần → lỗi
 *      trước khi chạy; số không ứng với nhóm nào đã chạy (gõ nhầm, nhóm bị --url bỏ qua) → khongCo() trả đúng số đó,
 *      baoNhomThieu() in một dòng ✗ cho từng số qua ok() của bộ thử.
 *   3. Hai bộ thử dùng đúng bộ chọn này; không workflow nào và không lệnh npm nào của web truyền --chi — CI luôn chạy hết.
 *   4. --phan i/n (15/12/2026, CI chia thu-day-du ra ba máy): mỗi nhóm chạy ở ĐÚNG MỘT phần, nhóm chưa xếp (nhóm mới,
 *      nhóm không số) ở phần cuối, nhóm luôn chạy ở mọi phần; sai dạng / sai số phần / bộ không chia phần → lỗi.
 *      PHAN_CI của thu-day-du.mjs chỉ ghi nhóm có thật; kiem-thu.yml chạy đủ n phần (matrix 1…n, "--phan …/n").
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const KIEM_TRA = join(GOC, 'web', 'kiem-tra');
const { taoChonNhom } = await import(pathToFileURL(join(KIEM_TRA, 'chon-nhom.mjs')).href);
const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — CHỈ CHẠY VÀI NHÓM CỦA KIỂM THỬ TRÌNH DUYỆT (--chi)');

/** process.argv giả của một lần chạy bộ thử. */
const lenh = (...thamSo) => ['node', 'kiem-tra/bo-thu.mjs', ...thamSo];
/** Tên nhóm như trong bộ thử: số, dấu ·, rồi tiêu đề. */
const ten = so => `${so} · NHÓM THỬ ${so}`;
/** Các số nhóm (trong danh sách) mà bộ chọn cho chạy. */
const choChay = (chon, cacSo) => cacSo.filter(so => chon.chay(ten(so)));
const MUOI_HAI = Array.from({ length: 12 }, (_, i) => String(i + 1));
/** Các nhóm mà bộ chọn cho chạy, theo đúng tên nhóm truyền vào. */
const choChayTen = (chon, cacTen) => cacTen.filter(t => chon.chay(t));

await nhom('1 · KHÔNG CÓ --chi: CHẠY HẾT', async () => {
  const chon = taoChonNhom(lenh('--khong-build'));
  ok('mọi nhóm 1–12 chạy, không lỗi, không ghi chú, không báo nhóm nào thiếu',
     chon.loi === null && choChay(chon, MUOI_HAI).length === 12 && chon.ghiChu === '' && chon.khongCo().length === 0,
     JSON.stringify({ loi: chon.loi, ghiChu: chon.ghiChu }));
  ok('nhóm không mang số (nếu có) cũng chạy', chon.chay('NHÓM KHÔNG SỐ'));
});

await nhom('2 · --chi 5,7: CHỈ ĐÚNG CÁC NHÓM ĐÓ', async () => {
  const chon = taoChonNhom(lenh('--khong-build', '--chi', '5,7'));
  const chay = choChay(chon, [...MUOI_HAI, '15', '17', '57']);
  ok('chỉ nhóm 5 và 7 — không nhầm 5 với 15, 7 với 17, "5,7" với 57', chon.loi === null && JSON.stringify(chay) === '["5","7"]', JSON.stringify(chay));
  ok('cả hai nhóm đã xin đều chạy → không báo nhóm nào thiếu', chon.khongCo().length === 0, JSON.stringify(chon.khongCo()));
  ok('dòng tổng ghi rõ chỉ chạy nhóm 5, 7 (--chi)', /5, 7/.test(chon.ghiChu) && chon.ghiChu.includes('--chi'), chon.ghiChu);
  ok('nhóm không mang số không chạy khi đã chọn nhóm', !chon.chay('NHÓM KHÔNG SỐ'));

  const dauBang = taoChonNhom(lenh('--chi=5,7'));
  ok('--chi=5,7 cũng đọc được, cùng kết quả', dauBang.loi === null && JSON.stringify(choChay(dauBang, MUOI_HAI)) === '["5","7"]');
  const coCach = taoChonNhom(lenh('--chi', ' 5 , 7 '));
  ok('khoảng trắng quanh số được bỏ', coCach.loi === null && JSON.stringify(choChay(coCach, MUOI_HAI)) === '["5","7"]');
});

await nhom('3 · NHÓM LUÔN CHẠY (thu-day-du nhóm 0)', async () => {
  const chon = taoChonNhom(lenh('--chi', '12'), { luonChay: ['0'] });
  ok('--chi 12 với nhóm 0 luôn chạy → nhóm 0 và 12 chạy, nhóm 1–11 không', JSON.stringify(choChay(chon, ['0', ...MUOI_HAI])) === '["0","12"]');
  ok('nhóm 0 không bị báo là "đã xin mà không chạy" (không ai xin nó)', chon.khongCo().length === 0, JSON.stringify(chon.khongCo()));
  const chiCo0 = taoChonNhom(lenh('--chi', '12'), { luonChay: ['0'] });
  chiCo0.chay(ten('0'));
  ok('chỉ nhóm 0 chạy (nhóm 12 bị bỏ qua) → báo 12', JSON.stringify(chiCo0.khongCo()) === '["12"]', JSON.stringify(chiCo0.khongCo()));
});

await nhom('4 · GÕ SAI THÌ ĐỎ, KHÔNG BAO GIỜ ĐẠT SUÔNG', async () => {
  const chonDu = taoChonNhom(lenh('--chi', '5'));
  chonDu.chay(ten('5'));
  const sai = [
    ['--chi đứng cuối, thiếu số', lenh('--khong-build', '--chi')],
    ['--chi theo sau là tham số khác', lenh('--chi', '--khong-build')],
    ['--chi= rỗng', lenh('--chi=')],
    ['--chi chỉ có dấu phẩy', lenh('--chi', ',')],
    ['--chi có mục không phải số', lenh('--chi', '5,x')],
    ['--chi số âm', lenh('--chi', '-5')],
  ];
  for (const [mo, argv] of sai) {
    const chon = taoChonNhom(argv);
    ok(`${mo} → lỗi kèm ví dụ cách viết, nêu đúng thứ đã gõ`, typeof chon.loi === 'string' && chon.loi.includes('--chi 5,7'), String(chon.loi));
  }
  const goNham = taoChonNhom(lenh('--chi', '5,13'));
  for (const so of MUOI_HAI) goNham.chay(ten(so));
  ok('--chi 5,13 trên bộ chỉ có nhóm 1–12 → khongCo() trả ["13"] (bộ thử in một dòng ✗)', JSON.stringify(goNham.khongCo()) === '["13"]',
     JSON.stringify(goNham.khongCo()));
  const boQua = taoChonNhom(lenh('--chi', '3', '--url', 'https://beeftown.vn'));
  for (const so of ['1', '5', '6']) boQua.chay(ten(so));   // --url bỏ qua nhóm 2–4: nhóm 3 không bao giờ được gọi
  ok('nhóm đã xin mà bộ thử bỏ qua (--url bỏ nhóm 2–4) → cũng báo', JSON.stringify(boQua.khongCo()) === '["3"]', JSON.stringify(boQua.khongCo()));

  // baoNhomThieu: bộ thử gọi ở cuối — mỗi số thiếu một dòng ✗ qua chính hàm ok() của bộ thử, kèm lý do bộ thử đưa.
  const daGoi = [];
  boQua.baoNhomThieu((ten, dieuKien, chiTiet) => { daGoi.push({ ten, dieuKien, chiTiet }); return dieuKien; }, 'nhóm bị --url bỏ qua');
  ok('baoNhomThieu: một dòng ✗ cho nhóm 3, nêu số và lý do bộ thử đưa',
     daGoi.length === 1 && daGoi[0].dieuKien === false && daGoi[0].ten.includes('3') && daGoi[0].chiTiet.includes('--url'),
     JSON.stringify(daGoi));
  const duGoi = [];
  chonDu.baoNhomThieu((...a) => duGoi.push(a), 'không dùng');
  ok('baoNhomThieu: đủ nhóm thì không gọi ok() lần nào', duGoi.length === 0, JSON.stringify(duGoi));

  const haiLan = taoChonNhom(lenh('--chi', '5', '--chi', '7'));
  ok('--chi ghi hai lần → lỗi (không lặng lẽ bỏ lần sau)', typeof haiLan.loi === 'string' && haiLan.loi.includes('--chi 5,7'), String(haiLan.loi));
  const haiLanBang = taoChonNhom(lenh('--chi=5', '--chi', '7'));
  ok('--chi=5 rồi --chi 7 → cũng lỗi', typeof haiLanBang.loi === 'string', String(haiLanBang.loi));
});

await nhom('5 · HAI BỘ THỬ DÙNG BỘ CHỌN NÀY; CI VÀ LỆNH npm KHÔNG TRUYỀN --chi', async () => {
  for (const [tep, luonChay] of [['trinh-duyet.mjs', false], ['thu-day-du.mjs', true]]) {
    const ma = readFileSync(join(KIEM_TRA, tep), 'utf8');
    const dungChung = /import \{[^}]*\btaoChonNhom\b[^}]*\} from '\.\/chon-nhom\.mjs'/.test(ma);
    const loc = /async function nhom\(ten, fn\) \{\s*if \(!CHON_NHOM\.chay\(ten\)\) return;/.test(ma);
    const cuoi = /CHON_NHOM\.baoNhomThieu\(ok, /.test(ma) && /CHON_NHOM\.ghiChu/.test(ma) && /CHON_NHOM\.loi/.test(ma);
    const nhom0 = !luonChay || /taoChonNhom\(process\.argv, \{ luonChay: \['0'\], chiaPhan: PHAN_CI \}\)/.test(ma);
    ok(`${tep}: đọc --chi bằng chon-nhom.mjs (nhom() lọc, sai tham số thì dừng, cuối bộ báo nhóm thiếu và ghi chú chạy một phần)${luonChay ? ', nhóm 0 luôn chạy' : ''}`,
       dungChung && loc && cuoi && nhom0 && !ma.includes("process.argv.indexOf('--chi')"),
       JSON.stringify({ dungChung, loc, cuoi, nhom0 }));
  }
  // Bước CI của hai bộ thử web gọi đúng lệnh npm (bước của Beeftown Cân, Mở rộng FABi cũng tên thu-trinh-duyet — không tính);
  // không file workflow nào có --chi ở bất kỳ đâu (kể cả khối `run: |` nhiều dòng, biến môi trường).
  const THU_MUC_CI = join(GOC, '.github', 'workflows');
  const yml = readFileSync(join(THU_MUC_CI, 'kiem-thu.yml'), 'utf8');
  for (const lenhWeb of ['npm run thu-trinh-duyet', 'npm run thu-day-du']) {
    ok(`kiem-thu.yml có bước chạy «${lenhWeb}»`, yml.split('\n').some(d => /\brun:/.test(d) && d.includes(lenhWeb)));
  }
  const coChiCi = readdirSync(THU_MUC_CI).filter(t => /\.ya?ml$/.test(t) && readFileSync(join(THU_MUC_CI, t), 'utf8').includes('--chi'));
  ok('không file workflow nào truyền --chi (CI chạy hết)', coChiCi.length === 0, coChiCi.join(', '));
  const goi = JSON.parse(readFileSync(join(GOC, 'web', 'package.json'), 'utf8'));
  const coChi = Object.entries(goi.scripts ?? {}).filter(([, l]) => l.includes('--chi'));
  ok('web/package.json: không lệnh npm nào tự gắn --chi', coChi.length === 0, coChi.map(([t]) => t).join(', '));
});

await nhom('6 · --phan i/n: MỖI NHÓM ĐÚNG MỘT PHẦN, NHÓM CHƯA XẾP Ở PHẦN CUỐI', async () => {
  const CHIA = [['5', '12'], ['11', '17']];
  const TEN = [...['0', '1', '2', '5', '7', '11', '12', '17', '23'].map(ten), '7b · NHÓM THỬ 7b', '12b · NHÓM THỬ 12b', 'NHÓM KHÔNG SỐ'];
  const phan = i => taoChonNhom(lenh('--phan', `${i}/3`), { luonChay: ['0'], chiaPhan: CHIA });
  const [p1, p2, p3] = [1, 2, 3].map(phan);
  ok('ba phần đọc được, không lỗi', [p1, p2, p3].every(c => c.loi === null), [p1, p2, p3].map(c => c.loi).join(' | '));
  const c1 = choChayTen(p1, TEN), c2 = choChayTen(p2, TEN), c3 = choChayTen(p3, TEN);
  ok('phần 1: nhóm 0 (luôn chạy), 5, 12 và 12b (cùng số 12)', JSON.stringify(c1) === JSON.stringify([ten('0'), ten('5'), ten('12'), '12b · NHÓM THỬ 12b']), JSON.stringify(c1));
  ok('phần 2: nhóm 0, 11, 17', JSON.stringify(c2) === JSON.stringify([ten('0'), ten('11'), ten('17')]), JSON.stringify(c2));
  ok('phần 3 (cuối): nhóm 0 và MỌI nhóm còn lại — cả nhóm 23 chưa ai xếp, 7b, nhóm không số',
     JSON.stringify(c3) === JSON.stringify([ten('0'), ten('1'), ten('2'), ten('7'), ten('23'), '7b · NHÓM THỬ 7b', 'NHÓM KHÔNG SỐ']), JSON.stringify(c3));
  const moiTen = TEN.filter(t => !t.startsWith('0 '));
  const soLan = moiTen.map(t => [c1, c2, c3].filter(c => c.includes(t)).length);
  ok('ba phần cộng lại đúng cả bộ: mỗi nhóm (trừ nhóm luôn chạy) chạy đúng một lần', soLan.every(n => n === 1), JSON.stringify(soLan));
  ok('dòng tổng ghi rõ chỉ một phần (--phan 2/3), không phải cả bộ', /phần 2\/3/.test(p2.ghiChu) && p2.ghiChu.includes('--phan') && /không phải cả bộ/.test(p2.ghiChu), p2.ghiChu);
  ok('đủ nhóm của phần thì không báo thiếu', p1.khongCo().length === 0 && p2.khongCo().length === 0 && p3.khongCo().length === 0);

  const thieu = taoChonNhom(lenh('--phan=1/3'), { luonChay: ['0'], chiaPhan: [['5', '12'], ['11']] });
  choChayTen(thieu, [ten('0'), ten('5')]);   // bộ không còn nhóm 12
  ok('--phan=1/3 đọc được; nhóm ghi trong chiaPhan mà bộ không còn → khongCo() báo đúng số đó', thieu.loi === null && JSON.stringify(thieu.khongCo()) === '["12"]', JSON.stringify(thieu.khongCo()));

  const sai = [
    ['--phan thiếu giá trị', lenh('--phan'), CHIA],
    ['--phan không có dấu /', lenh('--phan', '2'), CHIA],
    ['--phan sai số phần (bộ chia 3)', lenh('--phan', '1/2'), CHIA],
    ['--phan phần 0', lenh('--phan', '0/3'), CHIA],
    ['--phan phần lớn hơn số phần', lenh('--phan', '4/3'), CHIA],
    ['--phan ghi hai lần', lenh('--phan', '1/3', '--phan', '2/3'), CHIA],
    ['--phan đi cùng --chi', lenh('--phan', '1/3', '--chi', '5'), CHIA],
    ['--phan trên bộ không chia phần (trinh-duyet.mjs)', lenh('--phan', '1/3'), null],
    ['chiaPhan ghi một nhóm ở hai phần', lenh('--phan', '1/3'), [['5'], ['05']]],
  ];
  for (const [mo, argv, chia] of sai) {
    const chon = taoChonNhom(argv, { luonChay: ['0'], chiaPhan: chia });
    ok(`${mo} → lỗi trước khi chạy, không nhóm nào chạy`, typeof chon.loi === 'string' && chon.loi.length > 0 && !chon.chay(ten('5')), String(chon.loi));
  }
});

await nhom('7 · thu-day-du.mjs VÀ kiem-thu.yml: CHIA PHẦN KHỚP NHAU, CI CHẠY ĐỦ MỌI PHẦN', async () => {
  const ma = readFileSync(join(KIEM_TRA, 'thu-day-du.mjs'), 'utf8');
  const khai = /\nconst PHAN_CI = (\[.*\]);\n/.exec(ma)?.[1];
  let PHAN_CI = null;
  try { PHAN_CI = JSON.parse(khai.replace(/'/g, '"')); } catch { /* báo ở dòng dưới */ }
  ok('thu-day-du.mjs khai PHAN_CI trên một dòng (danh sách nhóm của từng phần, trừ phần cuối)',
     Array.isArray(PHAN_CI) && PHAN_CI.length >= 1 && PHAN_CI.every(p => Array.isArray(p) && p.length && p.every(s => /^\d+$/.test(s))), String(khai));
  if (!Array.isArray(PHAN_CI)) return;
  const n = PHAN_CI.length + 1;
  // Tên các nhóm có thật của bộ: dòng "await nhom('7b · …'" (tên viết bằng '…' hay `…`).
  const tenNhom = [...ma.matchAll(/\n\s*await nhom\(['`]([^'`]+)['`]/g)].map(m => m[1]);
  const soCo = new Set(tenNhom.map(t => /^(\d+)/.exec(t)?.[1]).filter(Boolean));
  const khongCo = PHAN_CI.flat().filter(s => !soCo.has(s));
  ok(`PHAN_CI chỉ ghi nhóm có thật trong thu-day-du.mjs (${tenNhom.length} nhóm)`, tenNhom.length > 10 && khongCo.length === 0, khongCo.join(', '));
  const cacPhan = Array.from({ length: n }, (_, k) => taoChonNhom(lenh('--phan', `${k + 1}/${n}`), { luonChay: ['0'], chiaPhan: PHAN_CI }));
  const soLan = tenNhom.filter(t => !t.startsWith('0 ')).map(t => [t, cacPhan.filter(c => c.chay(t)).length]);
  ok(`${n} phần của thu-day-du cộng lại đúng cả bộ: mỗi nhóm chạy đúng một lần`, soLan.every(([, k]) => k === 1),
     soLan.filter(([, k]) => k !== 1).map(([t, k]) => `${t.slice(0, 20)}… ${k} lần`).join(' | '));

  const yml = readFileSync(join(GOC, '.github', 'workflows', 'kiem-thu.yml'), 'utf8');
  const khoi = yml.match(/\n  web-day-du:\n((?:    .*\n|\s*\n)*)/)?.[1] ?? '';
  const matrix = /\n        phan: \[([\d, ]+)\]\n/.exec(khoi)?.[1].split(',').map(s => Number(s.trim()));
  ok(`kiem-thu.yml job web-day-du: matrix phan đúng 1 … ${n}`, JSON.stringify(matrix) === JSON.stringify(Array.from({ length: n }, (_, k) => k + 1)), JSON.stringify(matrix));
  ok(`…chạy «npm run thu-day-du -- --phan \${{ matrix.phan }}/${n}», fail-fast tắt (một phần đỏ không hủy phần khác)`,
     khoi.includes(`run: npm run thu-day-du -- --phan \${{ matrix.phan }}/${n}\n`) && /\n      fail-fast: false\n/.test(khoi));
  const dongDayDu = yml.split('\n').filter(d => /\brun:/.test(d) && d.includes('npm run thu-day-du'));
  ok('thu-day-du chỉ chạy ở job web-day-du, luôn kèm --phan (không job nào chạy cả bộ lần nữa)',
     dongDayDu.length === 1 && dongDayDu[0].includes('--phan'), dongDayDu.join(' | '));
});

process.exit(ketThuc('CHỈ CHẠY VÀI NHÓM (--chi, --phan)'));
