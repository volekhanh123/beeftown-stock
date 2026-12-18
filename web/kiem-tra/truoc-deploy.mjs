/**
 * BEEFTOWN — CỔNG TRƯỚC KHI DEPLOY
 * ================================
 *
 *     npm run deploy              (gọi file này trước quet → build → wrangler deploy)
 *     npm run deploy:khan-cap     bỏ qua cổng — CHỈ khi khẩn cấp; in cảnh báo
 *
 * Deploy chạy trên máy ở quán, không chạy trên CI. Trước đây `npm run deploy` chỉ
 * quét chữ cấm — một commit làm hỏng kiểm thử vẫn lên được beeftown.vn (main từng
 * đỏ sau PR #26 mà không ai biết). Cổng này chỉ cho deploy commit mà CI đã chạy xanh:
 *
 *   1. số migration hợp lệ (kiem-migration.mjs, vài giây);
 *   2. thư mục web/ không có thay đổi chưa commit — bản deploy phải đúng là bản CI đã kiểm;
 *   3. hỏi GitHub kết quả workflow "Kiểm thử" của commit đang deploy (cần `gh`, xem dưới):
 *        xanh → đi tiếp · đỏ → từ chối, in link · đang chạy → bảo đợi.
 *      Đỏ CHỈ vì job quét beeftown.vn đang chạy thật (bản cũ, trang mới còn 404) → đi tiếp, kèm
 *      cảnh báo quét lại site sau deploy. Lượt đêm không kiểm mã (main không đổi) bị bỏ qua, xét lượt
 *      trước nó (ket-qua-ci.mjs).
 *      Lượt của main còn chạy (hay chưa có) mà commit là commit gộp PR có mã giống từng byte với đầu nhánh PR, và
 *      lượt PR của đầu nhánh đã xanh → đi tiếp luôn, không chờ main (15/12/2026; dauNhanhCungMa trong ket-qua-ci.mjs).
 *      Lượt của main đã ĐỎ thì vẫn chặn.
 *      Không có `gh` / mất mạng / commit chưa có lượt CI → tự chạy kiểm thử ngay trên máy
 *      (astro check + toàn bộ test crm, vài phút) thay cho CI.
 *
 * Cài `gh` trên máy deploy (một lần): `winget install GitHub.cli`, rồi `gh auth login`.
 * Không để token GitHub trong web/.env — Astro đọc cả file đó lúc build.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { xetLuotCi, dauNhanhCungMa, JOB_QUET_TRANG_THAT } from './ket-qua-ci.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const GOC = join(WEB, '..');
const WORKFLOW = 'kiem-thu.yml';

const DO = s => `\x1b[31m\x1b[1m${s}\x1b[0m`;
const VANG = s => `\x1b[33m${s}\x1b[0m`;
const XANH = s => `\x1b[32m${s}\x1b[0m`;

if (process.argv.includes('--khan-cap')) {
  console.log(DO('\n!!! DEPLOY KHẨN CẤP — BỎ QUA CỔNG KIỂM THỬ !!!'));
  console.log(VANG('Commit này có thể chưa qua CI. Ghi lý do vào nhóm chat, và chạy lại'));
  console.log(VANG('`npm run deploy` bình thường ngay khi CI xanh.\n'));
  process.exit(0);
}

const chay = (lenh, args, opts = {}) =>
  execFileSync(lenh, args, { cwd: GOC, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
const tuChoi = (...dong) => { console.log(DO('\nKHÔNG DEPLOY.')); for (const d of dong) console.log(d); process.exit(1); };

console.log('\x1b[1mCổng trước khi deploy\x1b[0m');

// ---------------------------------------------------------------------------
// 1 · Số migration — so với main MỚI NHẤT, nên lấy main về trước
// ---------------------------------------------------------------------------
let coMainMoi = true;
try { chay('git', ['fetch', '--quiet', 'origin', 'main'], { timeout: 20000 }); }
catch { coMainMoi = false; console.log(VANG('  ! Không lấy được main mới nhất (mất mạng?) — so với bản main đã có trên máy')); }
{
  const r = spawnSync(process.execPath, [join(GOC, 'crm', 'test', 'kiem-migration.mjs')], { cwd: GOC, encoding: 'utf8' });
  if (r.status !== 0) {
    process.stdout.write(r.stdout ?? '');
    tuChoi('Số migration không hợp lệ (xem ✗ ở trên).');
  }
  console.log(XANH('  ✓ Số migration hợp lệ'));
}

// ---------------------------------------------------------------------------
// 2 · Không có thay đổi chưa commit trong web/
// ---------------------------------------------------------------------------
const sha = chay('git', ['rev-parse', 'HEAD']);
{
  const doi = execFileSync('git', ['status', '--porcelain', '--', 'web/'], { cwd: GOC, encoding: 'utf8' })
    .split('\n').filter(Boolean);
  if (doi.length) {
    tuChoi('Thư mục web/ có thay đổi chưa commit — bản deploy sẽ khác bản CI đã kiểm:',
           doi.slice(0, 10).map(l => '  ' + l).join('\n'),
           'Commit và đẩy lên, đợi CI xanh, rồi deploy.');
  }
  console.log(XANH('  ✓ web/ không có thay đổi chưa commit'));

  if (coMainMoi && chay('git', ['rev-parse', 'origin/main']) !== sha) {
    console.log(VANG(`  ! Commit đang deploy (${sha.slice(0, 7)}) không phải main mới nhất — chắc chắn đây là bản muốn đưa lên?`));
  }
}

// ---------------------------------------------------------------------------
// 3 · Kết quả CI của commit này
// ---------------------------------------------------------------------------
function khoRepo() {
  const url = chay('git', ['remote', 'get-url', 'origin']);
  const m = url.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/);
  return m ? `${m[1]}/${m[2]}` : null;
}

/**
 * 'xanh' | 'do' | 'dang-chay' | 'chua-co' | 'khong-hoi-duoc' + link
 * @param commit commit cần hỏi (mặc định commit đang deploy)
 * @param suKien chỉ xét lượt của sự kiện này (pull_request: lượt PR của đầu nhánh), mặc định mọi lượt
 */
function hoiCi(commit = sha, suKien = null) {
  const repo = khoRepo();
  if (!repo) return { kq: 'khong-hoi-duoc', ly_do: 'origin không phải GitHub' };
  let json;
  try {
    const loc = suKien ? `&event=${suKien}` : '';
    json = chay('gh', ['api', `repos/${repo}/actions/workflows/${WORKFLOW}/runs?head_sha=${commit}${loc}&per_page=20`], { timeout: 30000 });
  } catch (e) {
    const khongCo = e.code === 'ENOENT';
    return { kq: 'khong-hoi-duoc', ly_do: khongCo ? 'máy chưa cài gh (winget install GitHub.cli, rồi gh auth login)' : 'gh không hỏi được GitHub (chưa gh auth login, hoặc mất mạng)' };
  }
  // Lượt mới nhất CÓ kiểm mã quyết định; lượt đêm và lượt đỏ thì xem từng job — xem ket-qua-ci.mjs.
  const jobsCua = id => {
    try {
      return JSON.parse(chay('gh', ['api', `repos/${repo}/actions/runs/${id}/jobs?per_page=100`], { timeout: 30000 })).jobs ?? null;
    } catch { return null; }
  };
  return xetLuotCi(JSON.parse(json).workflow_runs, jobsCua);
}

let ci = hoiCi();
// Lượt của main còn chạy / chưa có: commit gộp PR có mã giống từng byte với đầu nhánh PR đã xanh thì không phải chờ.
// Lượt của main đã đỏ thì không xét (vẫn chặn ở dưới).
if (ci.kq === 'dang-chay' || ci.kq === 'chua-co') {
  const gitNem = args => chay('git', args, { timeout: 20000 });
  const pr = dauNhanhCungMa(gitNem, sha);
  if (pr.dauNhanh) {
    const ciPr = hoiCi(pr.dauNhanh, 'pull_request');
    if (ciPr.kq === 'xanh') {
      console.log(XANH(`  ✓ Mã của commit ${sha.slice(0, 7)} giống từng byte với đầu nhánh PR ${pr.dauNhanh.slice(0, 7)}, lượt CI của PR đã xanh`)
        + `  ${ciPr.link}`);
      console.log(VANG(`    Lượt CI của main ${ci.kq === 'dang-chay' ? `còn chạy (${ci.link})` : 'chưa có'} — không chờ. Đỏ về sau thì xem link đó.`));
      process.exit(0);
    }
    console.log(VANG(`  ! Mã giống đầu nhánh PR ${pr.dauNhanh.slice(0, 7)} nhưng lượt CI của PR chưa xanh (${ciPr.kq}) — xét CI của main như thường`));
  } else {
    console.log(VANG(`  ! Không dùng được CI của PR thay cho main: ${pr.ly_do}`));
  }
}
if (ci.kq === 'xanh' && ci.chiTrangThatDo) {
  console.log(XANH(`  ✓ Mọi job kiểm mã xanh cho commit ${sha.slice(0, 7)}`) + `  ${ci.link}`);
  console.log(VANG(`  ! Lượt ${ci.linkQuetThat && ci.linkQuetThat !== ci.link ? `đêm ${ci.linkQuetThat} ` : 'đó '}đỏ chỉ vì job "${JOB_QUET_TRANG_THAT}" — nó quét bản ĐANG chạy`));
  console.log(VANG('    trên beeftown.vn (bản cũ), nên trang mới của commit này trả 404 cho tới khi deploy. Cho qua.'));
  console.log(VANG('    Deploy xong chạy ngay: npm run quet -- --url https://beeftown.vn — còn ✗ thì xem link trên:'));
  console.log(VANG('    chữ cấm trong nội dung công bố từ /noi-bo thì sửa ở /noi-bo, không cần deploy lại.'));
  process.exit(0);
}
if (ci.kq === 'xanh') {
  console.log(XANH(`  ✓ CI xanh cho commit ${sha.slice(0, 7)}`) + `  ${ci.link}`);
  process.exit(0);
}
if (ci.kq === 'do') tuChoi(`CI ĐỎ cho commit ${sha.slice(0, 7)} (${ci.ly_do}): ${ci.link}`, 'Sửa cho xanh rồi deploy.');
if (ci.kq === 'dang-chay') tuChoi(`CI đang chạy cho commit ${sha.slice(0, 7)} — đợi khoảng 8 phút rồi chạy lại: ${ci.link}`);

// Không hỏi được CI, hoặc commit chưa có lượt CI (chưa đẩy lên GitHub): tự kiểm ngay trên máy.
console.log(VANG(`  ! ${ci.kq === 'chua-co' ? `Commit ${sha.slice(0, 7)} chưa có lượt CI (đã đẩy lên GitHub chưa?)` : `Không hỏi được CI: ${ci.ly_do}`}`));
console.log(VANG('    → tự chạy kiểm thử trên máy này thay cho CI (vài phút)…\n'));

const buoc = [
  ['astro check', [join(WEB, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'check'], WEB],
  ['toàn bộ kiểm thử database', [join(GOC, 'crm', 'test', 'chay-tat-ca.mjs')], join(GOC, 'crm')],
];
if (!existsSync(join(GOC, 'crm', 'node_modules'))) {
  tuChoi('Chưa cài thư viện kiểm thử: chạy `npm ci` trong thư mục crm rồi deploy lại.');
}
for (const [ten, args, cwd] of buoc) {
  console.log(`\x1b[1m— ${ten}\x1b[0m`);
  const r = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' });
  if (r.status !== 0) tuChoi(`${ten} HỎNG — sửa cho xanh rồi deploy.`);
}
console.log(XANH('\n  ✓ Kiểm thử trên máy đều đạt — đi tiếp'));
