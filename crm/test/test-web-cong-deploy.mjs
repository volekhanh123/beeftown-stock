/**
 * BEEFTOWN — CỔNG TRƯỚC KHI DEPLOY: ĐỌC KẾT QUẢ CI
 * ===============================================
 *
 *     node test/test-web-cong-deploy.mjs
 *
 * web/kiem-tra/truoc-deploy.mjs chỉ cho deploy commit mà workflow "Kiểm thử" đã chạy xanh, và lượt
 * MỚI NHẤT quyết định (lượt đêm giờ VN đỏ thì vẫn chặn — nó bắt lỗi múi giờ mà lượt push không thấy).
 *
 * Lỗi đã gặp (07/10/2026): lượt đêm có thêm job "Quét chữ cấm trên trang đang chạy thật" — quét
 * beeftown.vn ĐANG CHẠY, tức bản deploy CŨ. Commit thêm trang mới (/thuc-don, /den-beeftown) thì
 * site cũ trả 404 cho các trang đó → job đỏ → lượt đêm đỏ → cổng chặn deploy. Mà chỉ deploy mới làm
 * job đó hết đỏ: cổng khóa vĩnh viễn mọi bản có trang mới, dù mọi job kiểm MÃ đều xanh.
 *
 * Từ nay: lượt mới nhất đỏ CHỈ vì job quét trang đang chạy thật, mọi job kiểm mã xanh → cho qua,
 * kèm cảnh báo quét lại beeftown.vn sau khi deploy. Job kiểm mã nào đỏ / hủy / quá giờ → vẫn chặn.
 *
 * 19/10/2026: lượt đêm của ngày main không đổi bỏ qua hai job kiểm mã (đỡ phút CI) — "lượt mới nhất" thành
 * "lượt mới nhất CÓ kiểm mã" (nhóm 5).
 *
 * 15/12/2026 (Khánh: CI "mỗi lần vậy lâu quá", "Làm cả ba"): commit gộp PR có mã giống từng byte với đầu nhánh PR đã
 * xanh thì không chờ lượt của main (nhóm 6 — repo git thật dựng tạm; nhóm 7 — cổng chỉ dùng đường tắt khi lượt của
 * main còn chạy hay chưa có, không bao giờ khi đã đỏ).
 *
 * 02/01/2027: bản build thiếu địa chỉ và khóa Supabase lên beeftown.vn 9 phút — cau-hinh-database.mjs chặn trước và sau
 * build (nhóm 8).
 */
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { taoBoDem } from './kho-chung.mjs';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { xetLuotCi, dauNhanhCungMa, JOB_QUET_TRANG_THAT, JOB_XEM_DOI } = await import(pathToFileURL(join(GOC, 'web', 'kiem-tra', 'ket-qua-ci.mjs')).href);

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — CỔNG TRƯỚC KHI DEPLOY: ĐỌC KẾT QUẢ CI');

const luot = (so, them = {}) => ({
  id: 1000 + so, run_number: so, status: 'completed', conclusion: 'success',
  event: 'push', html_url: `https://github.com/x/y/actions/runs/${1000 + so}`, ...them,
});
const job = (name, conclusion = 'success') => ({ name, conclusion, status: 'completed' });
const JOB_MA = ['Web · astro check · build · chữ cấm · trình duyệt', 'Database · kho · Zalo · Messenger · Beeftown Cân'];
const jobsLuotDem = (ketQuaQuetThat, ketQuaMa = ['success', 'success']) => [
  job(JOB_MA[0], ketQuaMa[0]), job(JOB_MA[1], ketQuaMa[1]),
  job(JOB_QUET_TRANG_THAT, ketQuaQuetThat), job('Báo PR đang mở bị trùng số migration', 'skipped'),
];
/** jobsCua giả: trả danh sách job theo id lượt; ghi lại lượt nào đã được hỏi. */
const giaJobs = bang => { const daHoi = []; const f = id => { daHoi.push(id); return id in bang ? bang[id] : null; }; f.daHoi = daHoi; return f; };

// ===========================================================================
await nhom('1 · CÁCH CŨ VẪN GIỮ: LƯỢT MỚI NHẤT QUYẾT ĐỊNH', async () => {
  ok('Chưa có lượt nào → chua-co', xetLuotCi([], giaJobs({})).kq === 'chua-co');
  ok('Lượt mới nhất xanh → xanh, không cần hỏi job', (() => {
    const j = giaJobs({}); const r = xetLuotCi([luot(84)], j);
    return r.kq === 'xanh' && r.link.endsWith('/1084') && j.daHoi.length === 0 && !r.chiTrangThatDo;
  })());
  ok('Lượt mới nhất đang chạy → dang-chay', xetLuotCi([luot(84), luot(85, { status: 'in_progress', conclusion: null })], giaJobs({})).kq === 'dang-chay');
  ok('Lượt bị hủy / bỏ qua không tính: lượt xanh trước đó quyết định',
     xetLuotCi([luot(84), luot(85, { conclusion: 'cancelled' }), luot(86, { conclusion: 'skipped' })], giaJobs({})).kq === 'xanh');
  ok('Lượt đêm đỏ vì job KIỂM MÃ (lỗi múi giờ) trên commit mà lượt push xanh → vẫn CHẶN',
     xetLuotCi([luot(84), luot(85, { event: 'schedule', conclusion: 'failure' })],
               giaJobs({ 1085: jobsLuotDem('success', ['success', 'failure']) })).kq === 'do');
});

// ===========================================================================
await nhom('2 · HỒI QUY 07/10/2026: CHỈ JOB QUÉT TRANG ĐANG CHẠY THẬT ĐỎ → CHO QUA, KÈM CẢNH BÁO', async () => {
  const j = giaJobs({ 1085: jobsLuotDem('failure') });
  const r = xetLuotCi([luot(84), luot(85, { event: 'schedule', conclusion: 'failure' })], j);
  ok('Lượt đêm đỏ chỉ vì quét beeftown.vn (site cũ 404 trang mới), mọi job kiểm mã xanh → xanh',
     r.kq === 'xanh', JSON.stringify(r));
  ok('…và đánh dấu chiTrangThatDo để cổng in cảnh báo quét lại site sau deploy', r.chiTrangThatDo === true, JSON.stringify(r));
  ok('…link là lượt mới nhất (lượt đêm), không phải lượt push cũ', r.link.endsWith('/1085'), r.link);
  ok('…chỉ hỏi job của lượt mới nhất', JSON.stringify(j.daHoi) === '[1085]', JSON.stringify(j.daHoi));
  ok('Lượt chạy tay (workflow_dispatch) cũng có job quét trang thật → cùng luật',
     xetLuotCi([luot(86, { event: 'workflow_dispatch', conclusion: 'failure' })], giaJobs({ 1086: jobsLuotDem('failure') })).kq === 'xanh');
});

// ===========================================================================
await nhom('3 · NGOÀI TRƯỜNG HỢP ĐÓ, ĐỎ VẪN LÀ CHẶN', async () => {
  const do_ = (moTa, jobs) => ok(moTa,
    xetLuotCi([luot(85, { event: 'schedule', conclusion: 'failure' })], giaJobs({ 1085: jobs })).kq === 'do');
  do_('Quét trang thật đỏ VÀ một job kiểm mã đỏ → chặn', jobsLuotDem('failure', ['failure', 'success']));
  do_('Job kiểm mã bị hủy giữa chừng (cancelled) → chặn', jobsLuotDem('failure', ['success', 'cancelled']));
  do_('Job kiểm mã quá giờ (timed_out) → chặn', jobsLuotDem('failure', ['timed_out', 'success']));
  do_('Lượt đỏ mà không có job quét trang thật nào đỏ → chặn', jobsLuotDem('success', ['success', 'failure']));
  // Lượt đỏ mà mọi job kiểm mã bỏ qua (đêm main không đổi) không còn ở đây: nó không có tiếng nói — nhóm 5.
  do_('Danh sách job rỗng → chặn', []);
  ok('Không hỏi được danh sách job (mất mạng, gh lỗi) → chặn, không đoán',
     xetLuotCi([luot(85, { event: 'schedule', conclusion: 'failure' })], giaJobs({})).kq === 'do');
  ok('Lượt push đỏ (không có job quét trang thật) → chặn',
     xetLuotCi([luot(85, { conclusion: 'failure' })], giaJobs({ 1085: [job(JOB_MA[0], 'failure'), job(JOB_MA[1])] })).kq === 'do');
});

// ===========================================================================
await nhom('4 · TÊN JOB TRONG CỔNG KHỚP VỚI WORKFLOW', async () => {
  const yml = readFileSync(join(GOC, '.github', 'workflows', 'kiem-thu.yml'), 'utf8');
  // Mỗi job có "name:" rồi "if:" ngay dòng sau: [khóa, tên, điều kiện].
  const dsJob = [...yml.matchAll(/\n  ([\w-]+):\n    name: ([^\n]+)\n    if: ([^\n]+)\n/g)];
  const khoi = dsJob.find(x => x[2].trim() === JOB_QUET_TRANG_THAT);
  ok(`kiem-thu.yml có job tên đúng "${JOB_QUET_TRANG_THAT}" — đổi tên ở workflow mà quên cổng thì kiểm thử này đỏ`, !!khoi);
  ok('…job đó chỉ chạy ở lượt đêm / chạy tay (lượt push và PR không quét site thật)',
     !!khoi && /schedule/.test(khoi[3]) && /workflow_dispatch/.test(khoi[3]) && !/push|pull_request/.test(khoi[3]), khoi?.[3]);
  const cong = readFileSync(join(GOC, 'web', 'kiem-tra', 'truoc-deploy.mjs'), 'utf8');
  ok('truoc-deploy.mjs dùng xetLuotCi (không tự đọc kết quả CI theo cách riêng)', /xetLuotCi\(/.test(cong) && /ket-qua-ci\.mjs/.test(cong));
  const xemDoi = dsJob.find(x => x[2].trim() === JOB_XEM_DOI);
  ok(`kiem-thu.yml có job tên đúng "${JOB_XEM_DOI}" (khóa co-doi), chỉ chạy ở lượt đêm`,
     !!xemDoi && xemDoi[1] === 'co-doi' && xemDoi[3].trim() === "github.event_name == 'schedule'", xemDoi?.[3]);
  // Điều kiện của hai job kiểm mã (needs co-doi, PR nháp): test-quy-trinh.mjs.
});

// ===========================================================================
// Lượt đêm của ngày main không đổi (kiem-thu.yml, job co-doi) bỏ qua hai job kiểm mã, chỉ quét trang thật.
// Lượt đó không nói gì về commit — cổng xét lượt có kiểm mã gần nhất. Không thì: đêm sau một lần gộp chưa
// deploy, quét trang thật đỏ (trang mới còn 404 trên bản cũ) mà không job kiểm mã nào xanh → khóa deploy;
// hoặc ngược lại một lượt đêm "xanh" mà không kiểm gì che mất lượt push đỏ.
await nhom('5 · LƯỢT ĐÊM KHÔNG KIỂM MÃ (MAIN KHÔNG ĐỔI) KHÔNG CÓ TIẾNG NÓI', async () => {
  const jobsDemRong = quetThat => [
    job(JOB_XEM_DOI), job(JOB_MA[0], 'skipped'), job(JOB_MA[1], 'skipped'),
    job(JOB_QUET_TRANG_THAT, quetThat), job('Báo PR đang mở bị trùng số migration', 'skipped'),
  ];
  const dem = (so, them = {}) => luot(so, { event: 'schedule', ...them });
  const r1 = xetLuotCi([luot(84), dem(85, { conclusion: 'failure' })], giaJobs({ 1085: jobsDemRong('failure') }));
  ok('Lượt push xanh, đêm sau không kiểm mã mà quét trang thật đỏ (trang mới còn 404) → xanh theo lượt push',
     r1.kq === 'xanh' && r1.link.endsWith('/1084'), JSON.stringify(r1));
  ok('…mà vẫn nhắc quét lại site sau deploy, kèm link lượt đêm đỏ',
     r1.chiTrangThatDo === true && r1.linkQuetThat?.endsWith('/1085'), JSON.stringify(r1));
  const r1b = xetLuotCi([luot(84), dem(85)], giaJobs({ 1085: jobsDemRong('success') }));
  ok('Đêm không kiểm mã, quét trang thật xanh → xanh theo lượt push, không cảnh báo', r1b.kq === 'xanh' && !r1b.chiTrangThatDo, JSON.stringify(r1b));
  ok('Lượt push ĐỎ, đêm sau không kiểm mã và xanh → vẫn CHẶN (lượt đêm rỗng không che lượt đỏ)',
     xetLuotCi([luot(84, { conclusion: 'failure' }), dem(85)],
               giaJobs({ 1085: jobsDemRong('success'), 1084: [job(JOB_MA[0], 'failure'), job(JOB_MA[1])] })).kq === 'do');
  const r3 = xetLuotCi([luot(84), dem(85, { conclusion: 'failure' }), dem(86)],
                       giaJobs({ 1085: jobsDemRong('failure'), 1086: jobsDemRong('success') }));
  ok('Nhiều đêm liền không kiểm mã → xét tới lượt có kiểm mã gần nhất', r3.kq === 'xanh' && r3.link.endsWith('/1084'), JSON.stringify(r3));
  ok('Chỉ có lượt đêm không kiểm mã, không lượt nào trước → chua-co (tự kiểm trên máy), không bao giờ xanh',
     xetLuotCi([dem(85, { conclusion: 'failure' })], giaJobs({ 1085: jobsDemRong('failure') })).kq === 'chua-co');
  ok('Lượt đêm xanh mà không đọc được danh sách job (không biết có kiểm mã không) → xét lượt trước',
     xetLuotCi([luot(84, { conclusion: 'failure' }), dem(85)], giaJobs({ 1084: [job(JOB_MA[0], 'failure'), job(JOB_MA[1])] })).kq === 'do');
  ok('Lượt đêm CÓ kiểm mã (main vừa đổi, đêm Chủ nhật) vẫn quyết định như cũ: job kiểm mã đỏ → chặn',
     xetLuotCi([luot(84), dem(85, { conclusion: 'failure' })],
               giaJobs({ 1085: [job(JOB_XEM_DOI), job(JOB_MA[0], 'failure'), job(JOB_MA[1]), job(JOB_QUET_TRANG_THAT)] })).kq === 'do');
  const r7 = xetLuotCi([luot(84), dem(85, { conclusion: 'failure' })],
                       giaJobs({ 1085: [job(JOB_XEM_DOI), job(JOB_MA[0]), job(JOB_MA[1]), job(JOB_QUET_TRANG_THAT, 'failure')] }));
  ok('Job xem đổi không phải job kiểm mã: lượt đêm có kiểm mã xanh, đỏ chỉ vì quét trang thật → cho qua kèm cảnh báo',
     r7.kq === 'xanh' && r7.chiTrangThatDo === true && r7.link.endsWith('/1085'), JSON.stringify(r7));
  const r8 = xetLuotCi([dem(85, { conclusion: 'failure' })],
                       giaJobs({ 1085: [job(JOB_XEM_DOI, 'failure'), job(JOB_MA[0]), job(JOB_MA[1]), job(JOB_QUET_TRANG_THAT)] }));
  ok('Job xem đổi hỏng (hết giờ, máy chạy lỗi) mà mọi job kiểm mã chạy xanh → cho qua, không khóa deploy',
     r8.kq === 'xanh' && !r8.chiTrangThatDo, JSON.stringify(r8));
  ok('Chỉ lượt ĐÊM mới được bỏ qua: lượt chạy tay đỏ mà mọi job kiểm mã bỏ qua → vẫn CHẶN',
     xetLuotCi([luot(84), luot(85, { event: 'workflow_dispatch', conclusion: 'failure' })],
               giaJobs({ 1085: [job(JOB_MA[0], 'skipped'), job(JOB_MA[1], 'skipped'), job(JOB_QUET_TRANG_THAT, 'failure')] })).kq === 'do');
});

// ===========================================================================
// Repo git thật dựng tạm: main A → nhánh B (từ A) → các kiểu gộp. Không chạm repo Beeftown.
await nhom('6 · COMMIT GỘP CÓ MÃ GIỐNG TỪNG BYTE VỚI ĐẦU NHÁNH PR (dauNhanhCungMa, git thật)', async () => {
  const thuMuc = mkdtempSync(join(tmpdir(), 'beeftown-cong-deploy-'));
  const git = args => execFileSync('git', ['-c', 'user.name=Thu', '-c', 'user.email=thu@vi.du', '-c', 'commit.gpgsign=false', ...args],
    { cwd: thuMuc, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const ghi = (tep, chu) => writeFileSync(join(thuMuc, tep), chu);
  const commit = (thongDiep) => { git(['add', '-A']); git(['commit', '-q', '-m', thongDiep]); return git(['rev-parse', 'HEAD']); };
  try {
    git(['init', '-q', '-b', 'main']);
    ghi('a.txt', 'a\n'); const A = commit('A');
    git(['checkout', '-q', '-b', 'nhanh']); ghi('b.txt', 'b\n'); const B = commit('B');
    // 1. Nhánh B cập nhật main (A) rồi gộp bằng "Create a merge commit" → dùng được CI của B.
    git(['checkout', '-q', 'main']); git(['merge', '-q', '--no-ff', '-m', 'gộp B', B]); const M1 = git(['rev-parse', 'HEAD']);
    const r1 = dauNhanhCungMa(git, M1);
    ok('Gộp nhánh đã có main cũ, mã giống hệt → đầu nhánh là B', r1.dauNhanh === B, JSON.stringify(r1));
    // 2. Main đi tiếp (C), nhánh D tách từ A chưa cập nhật main → mã sau gộp chưa ai thử.
    ghi('c.txt', 'c\n'); const C = commit('C');
    git(['checkout', '-q', '-b', 'nhanh-cu', A]); ghi('d.txt', 'd\n'); const D = commit('D');
    git(['checkout', '-q', 'main']); git(['merge', '-q', '--no-ff', '-m', 'gộp D', D]); const M2 = git(['rev-parse', 'HEAD']);
    const r2 = dauNhanhCungMa(git, M2);
    ok('Nhánh chưa cập nhật main trước khi gộp → không dùng CI của PR, nói rõ lý do', !r2.dauNhanh && /chưa cập nhật main/.test(r2.ly_do ?? ''), JSON.stringify(r2));
    // 3. Nhánh E cập nhật main (gộp main vào nhánh) rồi mới gộp vào main → dùng được.
    git(['checkout', '-q', '-b', 'nhanh-moi', M2]); ghi('e.txt', 'e\n'); git(['add', '-A']); git(['commit', '-q', '-m', 'E1']);
    git(['checkout', '-q', 'main']); ghi('f.txt', 'f\n'); const F = commit('F');
    git(['checkout', '-q', 'nhanh-moi']); git(['merge', '-q', '--no-ff', '-m', 'gộp main vào nhánh', F]); const E = git(['rev-parse', 'HEAD']);
    git(['checkout', '-q', 'main']); git(['merge', '-q', '--no-ff', '-m', 'gộp E', E]); const M3 = git(['rev-parse', 'HEAD']);
    const r3 = dauNhanhCungMa(git, M3);
    ok('Nhánh đã gộp main mới nhất vào rồi mới gộp (như PR #273) → đầu nhánh là E', r3.dauNhanh === E, JSON.stringify(r3));
    // 4. Commit một cha (squash, rebase, commit thẳng) → chờ CI của main.
    const r4 = dauNhanhCungMa(git, F);
    ok('Commit một cha (squash / rebase / commit thẳng lên main) → không dùng CI của PR', !r4.dauNhanh && /không phải commit gộp/.test(r4.ly_do ?? ''), JSON.stringify(r4));
    // 5. Commit gộp hai cha, nhánh có main cũ, nhưng cây thư mục khác đầu nhánh (sửa thêm lúc gộp) → không dùng.
    const cayA = git(['rev-parse', `${A}^{tree}`]);
    const M5 = git(['commit-tree', cayA, '-p', A, '-p', B, '-m', 'gộp mà cây khác']);
    const r5 = dauNhanhCungMa(git, M5);
    ok('Cây thư mục của commit gộp khác đầu nhánh (thêm sửa lúc gộp) → không dùng', !r5.dauNhanh && /khác mã/.test(r5.ly_do ?? ''), JSON.stringify(r5));
    // 6. Không đọc được commit (sha lạ) → không dùng, không ném lỗi.
    const r6 = dauNhanhCungMa(git, '0000000000000000000000000000000000000001');
    ok('Commit không có trong repo → không dùng, không ném lỗi', !r6.dauNhanh && typeof r6.ly_do === 'string', JSON.stringify(r6));
  } finally {
    rmSync(thuMuc, { recursive: true, force: true });
  }
});

// ===========================================================================
await nhom('7 · CỔNG: ĐƯỜNG TẮT CHỈ KHI LƯỢT CỦA MAIN CÒN CHẠY / CHƯA CÓ, VÀ PHẢI LÀ LƯỢT PR XANH', async () => {
  const cong = readFileSync(join(GOC, 'web', 'kiem-tra', 'truoc-deploy.mjs'), 'utf8');
  const nhanh = /\nif \(ci\.kq === 'dang-chay' \|\| ci\.kq === 'chua-co'\) \{\n([\s\S]*?)\n\}\n/.exec(cong)?.[1] ?? '';
  ok('truoc-deploy.mjs gọi dauNhanhCungMa CHỈ trong nhánh "main còn chạy / chưa có" (main đỏ thì không xét PR)',
     nhanh.includes('dauNhanhCungMa(') && (cong.match(/dauNhanhCungMa\(/g) ?? []).length === 1 && !/'do'/.test(nhanh), nhanh.slice(0, 120));
  ok('…hỏi lượt CI của ĐẦU NHÁNH, chỉ lượt pull_request, và chỉ đi tiếp khi lượt đó xanh',
     /hoiCi\(pr\.dauNhanh, 'pull_request'\)/.test(nhanh) && /if \(ciPr\.kq === 'xanh'\) \{[\s\S]*?process\.exit\(0\)/.test(nhanh)
       && /`&event=\$\{suKien\}`/.test(cong));
  ok('…đường tắt nằm TRƯỚC các dòng chặn đỏ / đang chạy, và lượt main đỏ vẫn chặn như cũ',
     cong.indexOf('dauNhanhCungMa(') < cong.indexOf("if (ci.kq === 'do') tuChoi(") && cong.indexOf("if (ci.kq === 'do') tuChoi(") > 0);
});

// ===========================================================================
await nhom('8 · THIẾU CẤU HÌNH NỐI DATABASE THÌ KHÔNG DEPLOY (02/01/2027: bản thiếu web/.env lên beeftown.vn)', async () => {
  const FILE = join(GOC, 'web', 'kiem-tra', 'cau-hinh-database.mjs');
  const { docCauHinh, bienThieu, bienKhongVaoBanBuild, BIEN_BAT_BUOC } = await import(pathToFileURL(FILE).href);
  const DIA_CHI = 'https://khongcothat.supabase.co'; const KHOA = 'khoa-thu-0123456789';
  const DU = `PUBLIC_SUPABASE_URL=${DIA_CHI}\nPUBLIC_SUPABASE_ANON_KEY=${KHOA}\n`;
  const web = mkdtempSync(join(tmpdir(), 'beeftown-cau-hinh-'));
  const moiTruong = Object.fromEntries(Object.entries(process.env).filter(([t]) => !BIEN_BAT_BUOC.includes(t)));
  const chay = (...them) => {
    const r = spawnSync(process.execPath, [FILE, '--thu-muc', web, ...them], { encoding: 'utf8', env: moiTruong });
    return { ma: r.status, chu: `${r.stdout}${r.stderr}` };
  };
  const env = (chu, ten = '.env') => writeFileSync(join(web, ten), chu);
  try {
    const khong = chay();
    ok('Không có web/.env → thoát mã 1, nêu tên cả hai biến và chỉ cách chép file', khong.ma === 1 && BIEN_BAT_BUOC.every(t => khong.chu.includes(t)) && /chép web\/\.env/.test(khong.chu), khong.chu);
    env('PUBLIC_SUPABASE_URL=\nPUBLIC_SUPABASE_ANON_KEY=\nSITE_URL=https://beeftown.vn\n');
    ok('.env chép từ .env.example, chưa điền → thoát mã 1', chay().ma === 1);
    env(`PUBLIC_SUPABASE_URL=${DIA_CHI}\n# PUBLIC_SUPABASE_ANON_KEY=${KHOA}\n`);
    const motBien = chay();
    ok('Thiếu một biến (dòng bị biến thành chú thích) → thoát mã 1, chỉ nêu biến thiếu', motBien.ma === 1 && motBien.chu.includes('Thiếu: PUBLIC_SUPABASE_ANON_KEY'), motBien.chu);
    ok('Địa chỉ không phải https:// → tính là thiếu', bienThieu({ PUBLIC_SUPABASE_URL: 'khongcothat', PUBLIC_SUPABASE_ANON_KEY: KHOA }).join() === 'PUBLIC_SUPABASE_URL');

    env(DU);
    const du = chay();
    ok('Đủ hai biến → thoát mã 0', du.ma === 0, du.chu);
    env(`\uFEFFPUBLIC_SUPABASE_URL="${DIA_CHI}"  # chú thích\r\nexport PUBLIC_SUPABASE_ANON_KEY='${KHOA}'\r\n`);
    const ngoac = docCauHinh(web, {});
    ok('Đọc đúng file lưu kiểu Windows: BOM, xuống dòng CRLF, ngoặc kép, ngoặc đơn, export, chú thích cuối dòng',
       ngoac.PUBLIC_SUPABASE_URL === DIA_CHI && ngoac.PUBLIC_SUPABASE_ANON_KEY === KHOA, JSON.stringify(ngoac));
    env('PUBLIC_SUPABASE_ANON_KEY=\n', '.env.production');
    ok('.env.production đè .env như lúc build: để trống ở đó → tính là thiếu', bienThieu(docCauHinh(web, {})).join() === 'PUBLIC_SUPABASE_ANON_KEY');
    rmSync(join(web, '.env.production'));

    env(DU);
    ok('--ban-build khi chưa có dist/ → thoát mã 1', chay('--ban-build').ma === 1);
    mkdirSync(join(web, 'dist', 'server', 'chunks'), { recursive: true });
    writeFileSync(join(web, 'dist', 'server', 'chunks', 'phien.mjs'), `const url = "${DIA_CHI}";`);
    writeFileSync(join(web, 'dist', 'ghi-chu.txt'), KHOA);
    const nua = chay('--ban-build');
    ok('Bản build có địa chỉ mà không có khóa trong mã → thoát mã 1, nêu đúng biến', nua.ma === 1 && /chưa vào bản build: PUBLIC_SUPABASE_ANON_KEY/.test(nua.chu), nua.chu);
    writeFileSync(join(web, 'dist', 'server', 'chunks', 'khoa.mjs'), `const khoa = "${KHOA}";`);
    ok('Bản build có cả hai → thoát mã 0', chay('--ban-build').ma === 0 && bienKhongVaoBanBuild(join(web, 'dist'), docCauHinh(web, {})).length === 0);
    ok('Không lần nào in giá trị của biến ra màn hình', [motBien, du, nua, chay('--ban-build')].every(r => !r.chu.includes(DIA_CHI) && !r.chu.includes(KHOA)));
  } finally {
    rmSync(web, { recursive: true, force: true });
  }
  const goi = JSON.parse(readFileSync(join(GOC, 'web', 'package.json'), 'utf8')).scripts;
  for (const lenh of ['deploy', 'deploy:khan-cap']) {
    const b = goi[lenh].split(' && ');
    const truoc = b.indexOf('node kiem-tra/cau-hinh-database.mjs'); const sau = b.indexOf('node kiem-tra/cau-hinh-database.mjs --ban-build');
    ok(`npm run ${lenh}: xét trước khi build, rồi xét bản build NGAY trước wrangler deploy`,
       truoc > -1 && truoc < b.indexOf('astro build') && sau === b.indexOf('astro build') + 1 && b[sau + 1] === 'wrangler deploy', goi[lenh]);
  }
});

process.exit(ketThuc('CỔNG TRƯỚC KHI DEPLOY'));
