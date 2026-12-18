/**
 * BEEFTOWN — QUY TRÌNH: TÍNH NĂNG MỚI PHẢI KÈM KIỂM THỬ
 * =====================================================
 *
 *     node test/test-quy-trinh.mjs
 *
 * Những quy tắc trong CLAUDE.md mà máy kiểm được thì kiểm ở đây, để quy trình
 * không phụ thuộc vào trí nhớ của người (hay phiên Claude) làm tính năng tiếp theo:
 *
 *   1. Mọi hàm SQL trong schema public phải được ít nhất một file kiểm thử nhắc
 *      tên. 17 hàm có từ trước quy tắc này nằm trong CHUA_CO_TEST — danh sách
 *      chỉ được NGẮN ĐI: viết test cho hàm nào thì xoá tên hàm đó khỏi danh sách.
 *   2. Không file mã nguồn nào bị .gitignore chặn âm thầm. .gitignore của repo
 *      "chặn hết rồi mở từng cái" — file mới quên mở chỉ tồn tại trên máy người
 *      viết; CI và máy khác không bao giờ thấy nó.
 *   3. Các file của quy trình (CLAUDE.md, workflow CI, mẫu PR, mẫu báo lỗi) có
 *      mặt và không bị .gitignore chặn; workflow vẫn chạy đủ các bước. Mini App Zalo:
 *      workflow riêng chạy kiểm tra đơn, tsc, build và không đưa lên Zalo; mini-app/.env
 *      (có ZMP_TOKEN) luôn bị chặn.
 *   4. CLAUDE.md và mẫu PR cùng liệt kê đủ 9 mục "định nghĩa xong".
 *   5. crm/README.md nhắc đủ migration, migration thêm giá trị enum có dòng "chạy RIÊNG".
 *   6. Không file kiểm thử nào cấp quyền hàng loạt (mọi hàm, mọi bảng) sau khi nạp migration.
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dungDatabase, taoBoDem } from './kho-chung.mjs';

const THU_MUC = dirname(fileURLToPath(import.meta.url));
const GOC = join(THU_MUC, '..', '..');
const git = args => execFileSync('git', args, { cwd: GOC, encoding: 'utf8' });

/** Hàm có từ trước quy tắc 1 mà chưa file test nào nhắc tên. CHỈ ĐƯỢC XOÁ BỚT, không thêm. */
const CHUA_CO_TEST = [
  'chuan_ban_dich', 'ghi_so_ban_dich', 'khach_hang_chuan_hoa_sdt',
  'mon_an_kiem_tra_nhom',
  'nhat_ky_ho_so_chan_sua_xoa',
  'so_cai_diem_chan_sua_xoa', 'so_cai_diem_tinh_so_du', 'tep_anh_kiem_tra_cong_bo',
  'vi_tri_kiem_tra',
  // tu_dong_cap_nhat_updated_at: test-ban-le.mjs nhóm 7 kiểm nhánh thoát sớm khi máy dịch ghi (0036).
];

/** 9 mục "định nghĩa xong" — mỗi mục ứng với một nhóm lỗi đã thật sự xảy ra (xem CLAUDE.md). */
export const MUC_XONG = [
  'quyen', 'bam-hai-lan', 'gio-vn', 'chu-va-so', 'mat-mang', 'ton-kho', 'cau-chu', 'migration', 'dich-vu-ngoai',
];

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN — QUY TRÌNH: TÍNH NĂNG MỚI PHẢI KÈM KIỂM THỬ');

// ===========================================================================
await nhom('1 · MỌI HÀM SQL ĐỀU CÓ KIỂM THỬ NHẮC TÊN', async () => {
  const { db } = await dungDatabase();
  const { rows } = await db.query(`
    select distinct p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' order by 1`);
  const ten = rows.map(r => r.proname);
  ok('Đọc được danh sách hàm', ten.length > 300, `${ten.length} hàm`);

  // Supabase của Beeftown chạy Postgres 17. PGlite 0.2 là Postgres 16 (kiểm thử đến 12/10/2026), 0.5 trở đi là 18 —
  // khác major thì cú pháp, hàm có sẵn, định nghĩa tự sinh (doi-chieu) lệch production mà test vẫn xanh.
  // Nâng PGlite (Dependabot chặn sẵn ≥ 0.5) thì giữ dòng này xanh; production lên 18 thì đổi cả hai cùng lúc.
  const { rows: [pg] } = await db.query(`select current_setting('server_version_num')::int / 10000 as major`);
  ok('Database thử là Postgres 17, cùng major với Supabase production', pg.major === 17, `Postgres ${pg.major}`);

  // Nguồn: mọi file test trừ chính file này (danh sách miễn ở trên không được tính là "đã nhắc").
  const nguon = [
    ...readdirSync(THU_MUC).filter(f => f.endsWith('.mjs') && f !== 'test-quy-trinh.mjs')
      .map(f => readFileSync(join(THU_MUC, f), 'utf8')),
    ...readdirSync(join(GOC, 'can-app', 'test')).filter(f => f.endsWith('.ts'))
      .map(f => readFileSync(join(GOC, 'can-app', 'test', f), 'utf8')),
  ].join('\n');
  const nhac = h => new RegExp(`\\b${h}\\b`).test(nguon);

  const mien = new Set(CHUA_CO_TEST);
  const thieu = ten.filter(h => !mien.has(h) && !nhac(h));
  ok('Hàm mới nào cũng được ít nhất một file test nhắc tên', thieu.length === 0,
     thieu.length ? `${thieu.join(', ')} — viết kiểm thử cho hàm này (tên hàm phải xuất hiện trong file test)` : '');

  const daCo = CHUA_CO_TEST.filter(nhac);
  ok('Danh sách miễn không còn hàm đã có test', daCo.length === 0,
     daCo.length ? `${daCo.join(', ')} đã có test — xoá khỏi CHUA_CO_TEST` : '');

  const daXoa = CHUA_CO_TEST.filter(h => !ten.includes(h));
  ok('Danh sách miễn không còn hàm đã bị xoá khỏi database', daXoa.length === 0,
     daXoa.length ? `${daXoa.join(', ')} — xoá khỏi CHUA_CO_TEST` : '');
});

// ===========================================================================
await nhom('2 · KHÔNG FILE MÃ NGUỒN NÀO BỊ .gitignore CHẶN ÂM THẦM', async () => {
  // Chỉ những chỗ chứa mã nguồn. Chỗ khác bị chặn là CÓ Ý (tài liệu mật, ảnh, .env, file cân .TMS).
  // web/cong-cu/: script dựng tài sản thương hiệu và ảnh (Python) — .gitignore mở riêng đuôi .py ở đó.
  // .claude/skills/: skill dùng chung — .gitignore mở từng skill, nên skill mới bị chặn tới khi có dòng mở.
  // mini-app/: cả thư mục là mã nguồn (www/ là thư mục bị chặn cả khối, không hiện từng file; .env không mang đuôi mã).
  // mo-rong-fabi/: extension Chrome — cả thư mục là mã nguồn, .gitignore mở từng file.
  // may-chu-don/: máy chủ đơn của Mini App — src/, test/, scripts/ như can-app, cai-dat/ (bộ cài máy chủ thuê); du-lieu/ (sổ đơn có dữ liệu khách) cố ý chặn.
  const CHO_MA = /^(web\/(src|kiem-tra|cong-cu)\/|crm\/(test|supabase|sao-luu)\/|can-app\/(src|test|scripts)\/|may-chu-don\/(src|test|scripts|cai-dat)\/|mini-app\/|mo-rong-fabi\/|\.github\/|\.claude\/skills\/|CLAUDE\.md$)/;
  const DUOI_MA = /\.(ts|tsx|mts|mjs|js|astro|sql|ya?ml|md|json|css|html|ps1|sh|py|cmd)$/;
  // --directory: thư mục bị chặn cả khối (node_modules, dist, ảnh lỗi) hiện một dòng "thư mục/" thay vì từng
  // file. Thư mục bị chặn chỉ đáng ngờ khi nằm trong chỗ CHỈ chứa mã nguồn — web/kiem-tra/anh-loi/ hay
  // crm/supabase/.temp/ là cố ý chặn.
  const THU_MUC_MA = /^(web\/src|crm\/test|crm\/sao-luu|crm\/supabase\/(migrations|thu)|can-app\/(src|test|scripts)|may-chu-don\/(src|test|scripts|cai-dat)|mini-app\/(src|scripts)|mo-rong-fabi|\.github|\.claude\/skills)\//;
  const biChan = git(['ls-files', '--others', '--ignored', '--exclude-standard', '--directory'])
    .split('\n').filter(f => (f.endsWith('/') ? THU_MUC_MA.test(f) : CHO_MA.test(f) && DUOI_MA.test(f)) && !/node_modules\//.test(f));
  const coSkill = biChan.some(f => f.startsWith('.claude/'));
  ok('Mọi file mã nguồn đều được git thấy', biChan.length === 0,
     biChan.length ? `${biChan.slice(0, 8).join(', ')} — thêm một dòng !đường-dẫn vào mục ĐƯỢC PHÉP của .gitignore`
       + (coSkill ? ' (skill dùng chung: mở cạnh dòng thiet-ke-beeftown; skill riêng của máy: chuyển sang ~/.claude/skills/)' : '') : '');
});

// ===========================================================================
await nhom('3 · FILE CỦA QUY TRÌNH CÓ MẶT VÀ ĐƯỢC GIT THEO DÕI', async () => {
  const CAN = [
    'CLAUDE.md',
    '.github/workflows/kiem-thu.yml',
    '.github/workflows/gac-nhanh.yml',
    '.github/workflows/dong-goi-can.yml',
    '.github/workflows/sao-luu.yml',
    '.github/workflows/mini-app.yml',
    '.github/workflows/mo-ta-pr.yml',
    '.github/dependabot.yml',
    'crm/sao-luu/sao-luu.sh',
    'crm/sao-luu/khoi-phuc.sh',
    'crm/sao-luu/dem-dong.sh',
    'crm/sao-luu/ghi-luot.sql',
    '.github/pull_request_template.md',
    '.github/ISSUE_TEMPLATE/bao-loi.yml',
    '.github/ISSUE_TEMPLATE/viec-tiep.yml',
    'crm/CLAUDE.md',
    'web/CLAUDE.md',
    'can-app/CLAUDE.md',
    'may-chu-don/CLAUDE.md',
    '.github/CLAUDE.md',
  ];
  for (const f of CAN) {
    let biChan = false;
    try { git(['check-ignore', '-q', f]); biChan = true; } catch { /* mã 1 = không bị chặn */ }
    ok(`${f} có mặt và không bị .gitignore chặn`, existsSync(join(GOC, f)) && !biChan,
       !existsSync(join(GOC, f)) ? 'không có file' : biChan ? 'bị .gitignore chặn' : '');
  }

  const yml = existsSync(join(GOC, '.github/workflows/kiem-thu.yml'))
    ? readFileSync(join(GOC, '.github/workflows/kiem-thu.yml'), 'utf8') : '';
  const BUOC = [
    ['gác số migration', /kiem-migration\.mjs/],
    ['toàn bộ kiểm thử database', /chay-tat-ca\.mjs --tat-ca/],
    ['kiểm thử Beeftown Cân', /working-directory: can-app\n\s*run: npx bun test\/thu\.ts/],
    ['kiểm thử máy chủ đơn', /working-directory: may-chu-don\n\s*run: npx bun test\/thu\.ts/],
    ['kiểm kiểu máy chủ đơn', /working-directory: may-chu-don\n\s*run: npm run kiem-kieu/],
    ['astro check', /astro check/],
    ['build', /astro build/],
    ['quét chữ cấm', /npm run quet/],
    ['kiểm thử trình duyệt', /npm run thu-trinh-duyet/],
    ['kiểm thử trình duyệt khi đã nối database (Supabase giả)', /npm run thu-day-du/],
    ['lượt đêm giờ Việt Nam', /cron: '30 17 \* \* \*'/],
  ];
  const thieu = BUOC.filter(([, m]) => !m.test(yml)).map(([t]) => t);
  ok('Workflow kiểm thử còn đủ các bước', thieu.length === 0, `thiếu: ${thieu.join(', ')}`);

  // Mini App Zalo (22/10/2026): workflow riêng — cổng deploy website chỉ đọc kiem-thu.yml. Đưa lên Zalo cần ZMP_TOKEN
  // của máy Khánh, nên CI chỉ kiểm và build, không bao giờ deploy.
  const mini = existsSync(join(GOC, '.github/workflows/mini-app.yml'))
    ? readFileSync(join(GOC, '.github/workflows/mini-app.yml'), 'utf8') : '';
  const BUOC_MINI = [
    ['chỉ khi mini-app/ đổi', /paths:\s*\n\s*- 'mini-app\/\*\*'/],
    ['cài bằng npm ci', /npm ci/],
    ['kiểm tra đơn', /npm run kiem-tra/],
    ['kiểm kiểu', /tsc --noEmit/],
    ['build', /vite build/],
  ];
  const thieuMini = BUOC_MINI.filter(([, m]) => !m.test(mini)).map(([t]) => t);
  ok('Workflow Mini App còn đủ các bước', thieuMini.length === 0, `thiếu: ${thieuMini.join(', ')}`);
  ok('Workflow Mini App không đưa lên Zalo và không đọc secret', !/zmp\s+(deploy|login)|deploy:thu|secrets\./.test(mini));
  const daTheoDoi = git(['ls-files', 'mini-app']).split('\n').filter(Boolean);
  let envBiChan = false;
  try { git(['check-ignore', '-q', '--no-index', 'mini-app/.env']); envBiChan = true; } catch { /* mã 1 = không bị chặn */ }
  ok('mini-app/.env (ZMP_TOKEN) bị .gitignore chặn và không file .env nào của Mini App vào git',
     envBiChan && !daTheoDoi.some(f => /(^|\/)\.env(\.|$)/.test(f)), daTheoDoi.filter(f => /\.env/.test(f)).join(', '));
  ok('Bản build mini-app/www/ và node_modules không vào git', !daTheoDoi.some(f => /^mini-app\/(www|node_modules)\//.test(f)));

  // Máy chủ đơn (29/10/2026): sổ đơn SQLite có tên và số điện thoại của khách, chỉ được nằm trên máy ở Việt Nam.
  const tepMayChu = git(['ls-files', 'may-chu-don']).split('\n').filter(Boolean);
  let duLieuBiChan = false;
  try { git(['check-ignore', '-q', '--no-index', 'may-chu-don/du-lieu/don.sqlite']); duLieuBiChan = true; } catch { /* mã 1 = không bị chặn */ }
  ok('Sổ đơn của máy chủ đơn (du-lieu/, *.sqlite) bị .gitignore chặn, không file nào vào git',
     duLieuBiChan && !tepMayChu.some(f => /\/du-lieu\/|\.sqlite|\.db$/.test(f)), tepMayChu.filter(f => /du-lieu|sqlite/.test(f)).join(', '));

  // Tiết kiệm phút CI (19/10/2026): PR nháp không chạy hai job kiểm mã — bấm "Ready for review" mới chạy, và
  // vẫn phải xanh mới gộp. Lượt đêm bỏ hai job đó khi main không đổi — job co-doi (tên ở web/kiem-tra/ket-qua-ci.mjs).
  // Phần điều kiện của một job: từ dòng khóa job tới dòng "steps:".
  const khoiJob = ten => yml.match(new RegExp(`\\n  ${ten}:\\n((?:    .*\\n|\\s*\\n)*?)    steps:`))?.[1] ?? '';
  const JOB_KIEM_MA = ['database-va-can', 'web', 'web-day-du'];
  ok('Workflow kiểm thử: PR nháp bỏ qua job kiểm mã, "Ready for review" thì chạy',
     /\n  pull_request:\n    types: \[opened, synchronize, reopened, ready_for_review\]\n/.test(yml)
       && JOB_KIEM_MA.every(t => /github\.event\.pull_request\.draft/.test(khoiJob(t))));
  ok('Workflow kiểm thử: lượt đêm bỏ job kiểm mã CHỈ khi co-doi trả chay=khong (co-doi bỏ qua / hỏng → vẫn chạy)',
     JOB_KIEM_MA.every(t => /needs: co-doi/.test(khoiJob(t)) && /needs\.co-doi\.outputs\.chay != 'khong'/.test(khoiJob(t))
       && /!cancelled\(\)/.test(khoiJob(t))));
  ok('Workflow kiểm thử: lượt đêm chạy đủ khi main có commit trong 48 giờ, đêm Chủ nhật, đầu / cuối tháng, hoặc không hỏi được GitHub',
     /since=\$TU/.test(yml) && /date -u -d '48 hours ago'/.test(yml) && /TZ=Asia\/Ho_Chi_Minh date \+%u/.test(yml)
       && /\[ "\$NGAY" = 01 \] \|\| \[ "\$NGAY_MAI" = 01 \]/.test(yml)
       && /CHAY=khong/.test(yml) && (yml.match(/CHAY=co/g) ?? []).length >= 3);
  ok('Workflow kiểm thử: job co-doi không làm lượt đêm đỏ (continue-on-error, gh có hạn giờ)',
     /continue-on-error: true/.test(khoiJob('co-doi')) && /timeout 60 gh api/.test(yml));

  // Đóng gói Beeftown Cân: file .exe tải từ GitHub về máy quầy. Kiểm thử phải chạy TRƯỚC — đóng gói bản hỏng
  // rồi đưa lên Releases là đưa bản hỏng ra quán. Tên artifact và Release lấy từ dòng PHIEN_BAN của main.ts.
  const goi = existsSync(join(GOC, '.github/workflows/dong-goi-can.yml'))
    ? readFileSync(join(GOC, '.github/workflows/dong-goi-can.yml'), 'utf8') : '';
  // Tìm trên dòng "run:", không phải chữ bất kỳ — chú thích nhắc tên lệnh không được làm lệch thứ tự.
  const viTriThu = goi.search(/run: npx bun test\/thu\.ts/), viTriGoi = goi.search(/run: npx bun scripts\/dong-goi\.ts/);
  ok('Workflow đóng gói Beeftown Cân chạy kiểm thử TRƯỚC khi đóng gói', viTriThu >= 0 && viTriGoi > viTriThu,
     viTriThu < 0 ? 'không thấy run: npx bun test/thu.ts' : viTriGoi < 0 ? 'không thấy run: npx bun scripts/dong-goi.ts' : 'đóng gói đứng trước kiểm thử');
  // Beeftown Cân 2.11: giao diện trong Chromium thật cho từng vai — đọc mã không bắt được lỗi lúc chạy của trang. Chạy ở PR
  // (kiem-thu.yml, có cài Chromium) và trước khi đóng gói bản lên Release (dong-goi-can.yml).
  /** Cả một job của kiem-thu.yml (điều kiện và các bước): từ dòng khóa job tới dòng đầu tiên thụt 2 cách (job sau, chú thích). */
  const khoiJobDay = ten => yml.match(new RegExp(`\\n  ${ten}:\\n((?:    .*\\n|\\s*\\n)*)`))?.[1] ?? '';
  const viTriTrinhDuyetGoi = goi.search(/run: npx bun test\/thu-trinh-duyet\.ts/);
  ok('Beeftown Cân: kiểm thử giao diện trong Chromium (test/thu-trinh-duyet.ts) chạy ở kiem-thu.yml (có cài Chromium) và trước khi đóng gói',
     /run: npx bun test\/thu-trinh-duyet\.ts/.test(khoiJobDay('database-va-can')) && /playwright install(?:-deps| --with-deps) chromium/.test(khoiJobDay('database-va-can'))
       && viTriTrinhDuyetGoi >= 0 && viTriTrinhDuyetGoi < viTriGoi && /playwright install --with-deps chromium/.test(goi),
     `kiem-thu.yml: ${/thu-trinh-duyet/.test(yml)} · dong-goi-can.yml vị trí ${viTriTrinhDuyetGoi} / đóng gói ${viTriGoi}`);
  // Lượt chạy tay "Bản thử PR" lấy workflow của main nhưng mã của PR: PR mở trước 2.11 chưa có test/thu-trinh-duyet.ts —
  // hai bước Chromium phải tự bỏ qua (có cảnh báo), không làm đỏ cả lượt và không ra bản thử.
  const buocGoi = goi.split(/\n      - /).slice(1);
  const buocChromium = buocGoi.filter(b => /playwright install|run: npx bun test\/thu-trinh-duyet\.ts/.test(b));
  const coFile = /if: .*hashFiles\('can-app\/test\/thu-trinh-duyet\.ts'\) != ''/;
  ok('Beeftown Cân: bản thử PR chưa có test/thu-trinh-duyet.ts (PR mở trước 2.11) — hai bước Chromium tự bỏ qua, có cảnh báo',
     buocChromium.length === 2 && buocChromium.every(b => coFile.test(b))
       && buocGoi.some(b => /if: .*hashFiles\('can-app\/test\/thu-trinh-duyet\.ts'\) == ''/.test(b) && /::warning/.test(b)),
     buocChromium.map(b => b.split('\n')[0] + ' — ' + (b.match(/if: .*/)?.[0] ?? 'không có if')).join(' | '));
  // .exe gói cả mã dùng chung trong web/src/lib — đổi ở đó cũng phải đóng gói lại (main) và đóng gói thử (PR).
  const duongDan = khoi => (goi.match(new RegExp(`\\n  ${khoi}:\\n(?:    .*\\n)*?    paths:.*\\n((?:      - .*\\n)+)`))?.[1] ?? '');
  const BUOC_GOI = [
    ['main đổi can-app/', duongDan('push').includes("'can-app/**'") && /\n  push:\n    branches: \[main\]\n/.test(goi)],
    ['main đổi web/src/lib/', duongDan('push').includes("'web/src/lib/**'")],
    ['PR đổi can-app/, web/src/lib/', duongDan('pull_request').includes("'can-app/**'") && duongDan('pull_request').includes("'web/src/lib/**'")],
    ['chạy tay (Run workflow)', /\n  workflow_dispatch:\n/.test(goi)],
    ['tải lên thành artifact', /uses: actions\/upload-artifact@/.test(goi)],
  ];
  const thieuGoi = BUOC_GOI.filter(([, co]) => !co).map(([t]) => t);
  ok('Workflow đóng gói Beeftown Cân còn đủ các bước', thieuGoi.length === 0, `thiếu: ${thieuGoi.join(', ')}`);
  // Job phat-hanh có quyền ghi (tạo Release, xoá artifact). Lượt "bản thử PR" chạy mã chưa gộp trong job dong-goi,
  // nên điều kiện mở job phat-hanh chỉ được đọc từ ngữ cảnh GitHub — không từ needs.* / steps.* (mã chưa gộp ghi được) —
  // và phải trùng khít CHINH_THUC của job dong-goi, nếu không tên artifact và việc tạo Release lệch nhau.
  const chinhThuc = goi.match(/\n      CHINH_THUC: \$\{\{ (.+) \}\}\n/)?.[1];
  const moPhatHanh = goi.match(/\n  phat-hanh:\n(?:    .*\n|\s*\n)*?    if: (.+)\n/)?.[1];
  ok('Job phat-hanh (quyền ghi) chỉ mở cho bản chính thức, theo điều kiện đọc thẳng từ GitHub',
     !!chinhThuc && moPhatHanh === chinhThuc && !/needs\.|steps\./.test(moPhatHanh)
       && ["github.ref == 'refs/heads/main'", "github.event_name != 'pull_request'", "inputs.so_pr == ''"].every(d => moPhatHanh.includes(d)),
     `CHINH_THUC: ${chinhThuc} · if của phat-hanh: ${moPhatHanh}`);
  const dongPhienBan = readFileSync(join(GOC, 'can-app', 'src', 'main.ts'), 'utf8').match(/^const PHIEN_BAN = '\d+\.\d+\.\d+';/gm) ?? [];
  ok('can-app/src/main.ts có đúng một dòng PHIEN_BAN mà workflow đóng gói đọc được', dongPhienBan.length === 1,
     `${dongPhienBan.length} dòng — cần đúng một dòng dạng  const PHIEN_BAN = '2.1.0';  (tên artifact, Release lấy từ đây)`);

  // 2.5 — bản cài công khai cho nút "Cập nhật": token là secret DUY NHẤT của workflow đóng gói, chỉ ở env của một bước
  // trong job phat-hanh (không bao giờ ở job dong-goi — lượt bản thử PR chạy mã chưa gộp ở đó). Thiếu secret thì chỉ cảnh
  // báo, không làm hỏng Release riêng. Tên kho công khai ở workflow và ở can-app/src/cap-nhat.ts phải trùng nhau, và phiếu
  // phiên bản có đủ trường docPhieuPhienBan đọc.
  const biMat = [...goi.matchAll(/secrets\.([A-Za-z0-9_]+)/g)];
  const viTriPhatHanh = goi.indexOf('\n  phat-hanh:\n');
  ok('Workflow đóng gói: secret duy nhất là TOKEN_BAN_CAI_CAN, một lần, trong env của một bước ở job phat-hanh',
     biMat.length === 1 && biMat[0][1] === 'TOKEN_BAN_CAI_CAN' && viTriPhatHanh > 0 && biMat[0].index > viTriPhatHanh
       && /\n          TOKEN_BAN_CAI: \$\{\{ secrets\.TOKEN_BAN_CAI_CAN \}\}\n/.test(goi),
     biMat.map(m => m[1]).join(', ') || 'không thấy secret nào');
  ok('Workflow đóng gói: chưa có secret → cảnh báo ở Summary, thoát 0 (Release riêng vẫn đủ)',
     /if \[ -z "\$TOKEN_BAN_CAI" \]; then\n\s+echo "::warning::[^\n]*\n\s+echo [^\n]*>> "\$GITHUB_STEP_SUMMARY"\n\s+exit 0\n/.test(goi));
  const khoWorkflow = goi.match(/\n\s+REPO_BAN_CAI: (\S+)\n/)?.[1];
  const capNhat = existsSync(join(GOC, 'can-app', 'src', 'cap-nhat.ts')) ? readFileSync(join(GOC, 'can-app', 'src', 'cap-nhat.ts'), 'utf8') : '';
  const khoChuongTrinh = capNhat.match(/export const REPO_BAN_CAI = '([^']+)';/)?.[1];
  ok('Kho bản cài công khai ở workflow trùng REPO_BAN_CAI của can-app/src/cap-nhat.ts', !!khoWorkflow && khoWorkflow === khoChuongTrinh,
     `workflow: ${khoWorkflow} · cap-nhat.ts: ${khoChuongTrinh}`);
  ok('Bản cài công khai: .exe lấy từ Release riêng, đưa lên cùng phien-ban.json có đủ dang, phienBan, tep, sha256, kichThuoc, ngay',
     /gh release download "can-v\$PHIEN_BAN"/.test(goi) && /gh release create "can-v\$PHIEN_BAN" BeeftownCan\.exe phien-ban\.json --repo "\$REPO_BAN_CAI"/.test(goi)
       && ['dang: 1', 'phienBan: $phienBan', 'tep: "BeeftownCan.exe"', 'sha256: $sha256', 'kichThuoc: $kichThuoc', 'ngay: $ngay'].every(t => goi.includes(t)));

  // 0058 — sao lưu hằng đêm. Workflow này cầm chuỗi kết nối database (có mật khẩu) và mật khẩu mã hoá bản sao:
  // mỗi bí mật chỉ ở env: của đúng bước dùng nó; bước "có bí mật chưa?" chỉ thấy true / false. Chỉ file ĐÃ MÃ HOÁ
  // được lưu; khôi phục thử chỉ vào Supabase dựng tạm (127.0.0.1); thiếu bí mật thì cảnh báo, thoát 0.
  const sl = existsSync(join(GOC, '.github/workflows/sao-luu.yml')) ? readFileSync(join(GOC, '.github/workflows/sao-luu.yml'), 'utf8') : '';
  const dongBiMat = [...sl.matchAll(/^.*secrets\.[A-Za-z0-9_]+.*$/gm)].map(m => m[0]);
  const dungCach = l => /^          (SAO_LUU_DB_URL|SAO_LUU_MAT_KHAU): \$\{\{ secrets\.\1 \}\}$/.test(l)
    || /^          CO_(URL|MAT_KHAU): \$\{\{ secrets\.SAO_LUU_(DB_URL|MAT_KHAU) != '' \}\}$/.test(l);
  const buocCo = ten => sl.split(/\n      - /).filter(b => b.includes(`${ten}: \${{ secrets.${ten} }}`)).map(b => b.match(/name: (.+)/)?.[1]);
  ok('Workflow sao lưu: bí mật chỉ là SAO_LUU_DB_URL, SAO_LUU_MAT_KHAU, mỗi dòng đều là env: của một bước (không nằm trong lệnh)',
     dongBiMat.length === 6 && dongBiMat.every(dungCach), dongBiMat.join(' | ') || 'không thấy');
  ok('Chuỗi kết nối chỉ ở bước Sao lưu và bước Ghi lượt; mật khẩu mã hoá chỉ ở bước Sao lưu và bước Khôi phục thử',
     JSON.stringify(buocCo('SAO_LUU_DB_URL')) === JSON.stringify(['Sao lưu (supabase db dump → nén → mã hoá)', 'Ghi lượt vào database (đèn "Sao lưu dữ liệu" ở /noi-bo)'])
     && JSON.stringify(buocCo('SAO_LUU_MAT_KHAU')) === JSON.stringify(['Sao lưu (supabase db dump → nén → mã hoá)', 'Khôi phục thử vào Supabase dựng tạm']),
     `${buocCo('SAO_LUU_DB_URL').join(', ')} · ${buocCo('SAO_LUU_MAT_KHAU').join(', ')}`);
  ok('Workflow sao lưu: mỗi đêm 02:00 giờ VN + chạy tay; chỉ quyền đọc repo; hai lượt không chồng nhau',
     /cron: '0 19 \* \* \*'/.test(sl) && /\n  workflow_dispatch:\n/.test(sl) && /\npermissions:\n  contents: read\n/.test(sl)
     && /\nconcurrency:\n  group: sao-luu\n  cancel-in-progress: false\n/.test(sl));
  ok('Workflow sao lưu: thiếu bí mật → cảnh báo + Summary, thoát 0',
     /echo "::warning::[^\n]*SAO_LUU_DB_URL[^\n]*\n\s+echo [^\n]*>> "\$GITHUB_STEP_SUMMARY"\n\s+echo "co=false" >> "\$GITHUB_OUTPUT"\n\s+exit 0\n/.test(sl));
  ok('Workflow sao lưu: chỉ lưu file ĐÃ MÃ HOÁ (đường dẫn TEP của sao-luu.sh, đuôi .gpg), giữ 30 ngày',
     /path: \$\{\{ steps\.sao-luu\.outputs\.TEP \}\}\n\s+retention-days: 30\n/.test(sl)
     && /TEN="beeftown-[^"]*\.tar\.gz\.gpg"/.test(readFileSync(join(GOC, 'crm', 'sao-luu', 'sao-luu.sh'), 'utf8'))
     && (sl.match(/uses: actions\/upload-artifact@/g) ?? []).length === 1);
  ok('Workflow sao lưu: khôi phục thử chỉ vào Supabase dựng tạm trong máy CI (127.0.0.1)',
     /khoi-phuc\.sh" "\$TEP" "postgresql:\/\/postgres:postgres@127\.0\.0\.1:54322\/postgres"/.test(sl));
  ok('Workflow sao lưu: bước ghi lượt chạy cả khi bước trước hỏng hay quá giờ (đèn phải biết lượt hỏng), bằng ghi-luot.sql',
     /if: \$\{\{ always\(\) && steps\.bi-mat\.outputs\.co == 'true' \}\}/.test(sl) && /-f crm\/sao-luu\/ghi-luot\.sql/.test(sl)
     && /-v luot_chay="\$LUOT"/.test(sl) && /LUOT: \$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/.test(sl));
  ok('Workflow sao lưu: không in lệnh ra log (không set -x)', !/set -[a-z]*x/.test(sl));
  const hanGio = t => Number(sl.match(new RegExp(`name: ${t}[^\\n]*\\n(?:        .*\\n)*?        timeout-minutes: (\\d+)`))?.[1] ?? 0);
  const hanJob = Number(sl.match(/\n    timeout-minutes: (\d+)\n/)?.[1] ?? 0);
  ok('Workflow sao lưu: sao lưu và khôi phục thử có giới hạn giờ riêng, cộng lại vẫn chừa thời gian cho bước ghi lượt',
     hanGio('Sao lưu \\(') > 0 && hanGio('Khôi phục thử') > 0 && hanGio('Ghi lượt') > 0
     && hanGio('Sao lưu \\(') + hanGio('Khôi phục thử') + hanGio('Ghi lượt') + 10 <= hanJob,
     `${hanGio('Sao lưu \\(')} + ${hanGio('Khôi phục thử')} + ${hanGio('Ghi lượt')} / job ${hanJob}`);
  ok('Workflow sao lưu: action bên thứ ba (supabase/setup-cli) ghim theo commit, không theo tag',
     /uses: supabase\/setup-cli@[0-9a-f]{40} # v\d/.test(sl) && !/uses: supabase\/setup-cli@v/.test(sl));

  const pkg = JSON.parse(readFileSync(join(GOC, 'crm', 'package.json'), 'utf8'));
  ok('npm test chạy bằng chay-tat-ca.mjs (file test mới tự được chạy)', /chay-tat-ca\.mjs/.test(pkg.scripts?.test ?? ''),
     pkg.scripts?.test);
  // chay-tat-ca.mjs chấm theo mã thoát. Gọi ketThuc() trơn thì file in "HỎNG" mà vẫn thoát 0, CI xanh (19/12: kiểm tra
  // sameAs của test-cong-khai-seo-chung.mjs hỏng từ PR #289 mà không ai thấy). Phải dùng process.exit(ketThuc(...)).
  const ketThucTron = readdirSync(THU_MUC).filter(f => f.endsWith('.mjs'))
    .filter(f => /^[ \t]*ketThuc\(/m.test(readFileSync(join(THU_MUC, f), 'utf8')));
  ok('File test nào cũng thoát theo kết quả: không gọi ketThuc() trơn (hỏng mà thoát 0 thì CI vẫn xanh)', ketThucTron.length === 0,
     ketThucTron.join(', '));
});

// ===========================================================================
await nhom('4 · CLAUDE.md VÀ MẪU PR CÙNG 9 MỤC "ĐỊNH NGHĨA XONG"', async () => {
  const doc = f => existsSync(join(GOC, f)) ? readFileSync(join(GOC, f), 'utf8') : '';
  for (const f of ['CLAUDE.md', '.github/pull_request_template.md']) {
    const s = doc(f);
    const thieu = MUC_XONG.filter(m => !s.includes('`' + m + '`'));
    ok(`${f} có đủ ${MUC_XONG.length} mục`, thieu.length === 0, `thiếu: ${thieu.join(', ')}`);
  }
});

// ===========================================================================
await nhom('5 · crm/README.md: CÂY MIGRATION ĐỦ FILE, MIGRATION THÊM GIÁ TRỊ ENUM CÓ TRONG DANH SÁCH "CHẠY RIÊNG"', async () => {
  // README gốc (mục "Chạy migration lên production") trỏ sang danh sách này làm nguồn thật. Sót 0029 (thêm
  // may_chung, may_ipos vào vai_tro): dựng lại một project theo README là hỏng ở 0030 — Postgres không cho dùng
  // giá trị enum mới trong cùng giao dịch vừa thêm nó.
  const readme = readFileSync(join(GOC, 'crm', 'README.md'), 'utf8');
  const thuMucMig = join(GOC, 'crm', 'supabase', 'migrations');
  const tep = readdirSync(thuMucMig).filter(f => /^\d{4}_.+\.sql$/.test(f)).sort();
  const thieuCay = tep.filter(f => !readme.includes(f));
  ok(`Cây thư mục trong crm/README.md nhắc đủ ${tep.length} migration`, thieuCay.length === 0, `thiếu: ${thieuCay.join(', ')}`);
  const themEnum = tep.filter(f => /alter\s+type\s+\w+\s+add\s+value/i.test(readFileSync(join(thuMucMig, f), 'utf8')));
  const thieuRieng = themEnum.map(f => f.slice(0, 4)).filter(so => !new RegExp(`\\*\\*\`${so}\` phải chạy RIÊNG`).test(readme));
  ok(`Mọi migration thêm giá trị enum (${themEnum.map(f => f.slice(0, 4)).join(', ')}) có dòng "\`00NN\` phải chạy RIÊNG"`,
     themEnum.length > 0 && thieuRieng.length === 0, `thiếu: ${thieuRieng.join(', ')}`);
});

// ===========================================================================
await nhom('6 · KHÔNG FILE KIỂM THỬ NÀO CẤP QUYỀN HÀNG LOẠT SAU KHI NẠP MIGRATION', async () => {
  // Bảy file test cũ (test-an-toan, -ban-dich, -cong-bo, -cong-khai, -dat-noi-dung, -phan-quyen, -tuyen-dung) từng
  // chạy "grant execute on all functions … to authenticated" sau khi nạp migration: mọi revoke trong migration bị
  // xoá trắng, nên một hàm lẽ ra nhân viên không gọi được vẫn gọi được trong test — và một hàm web gọi được trong
  // test có thể bị từ chối trên production. Bỏ đi thì cả bảy vẫn xanh (12/10/2026): chúng không cần. Quyền mặc định
  // của Supabase đặt bằng "alter default privileges" TRƯỚC khi nạp migration (kho-chung.mjs) thì vẫn đúng.
  // Đọc theo CÂU LỆNH (tách ở dấu ;, gộp khoảng trắng), không theo dòng: "grant execute\n on all functions …" viết
  // xuống dòng cũng bị bắt.
  const HANG_LOAT = /\bgrant\b[^`]*\bon all (functions|tables|sequences|routines|procedures) in schema\b/i;
  const tep = readdirSync(THU_MUC).filter(f => f.endsWith('.mjs')).sort();
  const vi = tep.filter(f => readFileSync(join(THU_MUC, f), 'utf8').replace(/\s+/g, ' ').split(';')
    .some(cau => HANG_LOAT.test(cau) && !/default privileges/i.test(cau)));
  ok(`Không file nào trong crm/test/ (${tep.length} file) có "grant … on all functions/tables in schema"`,
     vi.length === 0, `có trong: ${vi.join(', ')} — dùng quyền Supabase mặc định (kho-chung.mjs), cấp riêng từng hàm nếu thật sự cần`);
});

process.exit(ketThuc('QUY TRÌNH'));
