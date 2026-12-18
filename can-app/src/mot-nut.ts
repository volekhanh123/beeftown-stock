/**
 * BEEFTOWN ĐỒNG BỘ CÂN — CHƯƠNG TRÌNH MỘT NÚT (BeeftownDongBoCan.exe, từ 2.19)
 *
 * Khánh 08/12/2026: một chương trình "siêu đơn giản" để đưa cho người khác: cắm dây RS232, bấm một nút là cân khớp kho, ít
 * điều chỉnh để khỏi rối. Không có thẻ, không có cài đặt: đăng nhập kho một lần (máy nhớ), rồi chỉ một nút Đồng bộ
 * (UngDung.dongBoMotNut — tìm cổng COM, đọc cả cân qua dây, gửi hàng thêm / sửa, đọc lại để kiểm). Beeftown Cân
 * (BeeftownCan.exe, main.ts) vẫn là chương trình đầy đủ của quản lý; hai chương trình có thư mục riêng (duongDanMotNut).
 *
 * Như main.ts: máy chủ nhỏ CHỈ trên máy này (127.0.0.1, cổng ngẫu nhiên, mã bí mật trên đường dẫn), cửa sổ Edge dạng ứng
 * dụng trỏ vào đó; chạy lần hai thì mở lại cửa sổ cũ; đóng cửa sổ thì tắt — nhưng KHÔNG tắt giữa lúc đang đồng bộ (đang ghi
 * xuống cân): chờ xong rồi mới tắt. Không tự gửi, không chạy nền, không tự cập nhật (bản mới: tải file mới về thay).
 *
 * Phiên bản: dong-goi.ts lấy PHIEN_BAN của main.ts gắn vào lúc đóng gói (--define), cùng số với Beeftown Cân.
 * Kiểm thử trên Linux: `bun src/mot-nut.ts --khong-mo` rồi mở đường dẫn in ra.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { exec, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { UngDung, duongDanMotNut, ghiLoiTxt as ghiLoiCoHan } from './nghiep-vu.ts';
import { moMayChuMotNut } from './may-chu-mot-nut.ts';

const PHIEN_BAN = process.env.BEEFTOWN_PHIEN_BAN_DONG_GOI || 'chạy thử';
const TEN = 'Beeftown Đồng bộ cân';

const khongMo = process.argv.includes('--khong-mo');
const ud = new UngDung(duongDanMotNut());
const fileDangChay = path.join(ud.dd.cauHinh, 'dang-chay.json');

function moCuaSo(url: string) {
  if (khongMo || process.platform !== 'win32') { console.log(`Mở: ${url}`); return; }
  exec(`start "" msedge --app="${url}" --window-size=560,760`, { windowsHide: true }, (loi) => {
    if (loi) exec(`start "" "${url}"`, { windowsHide: true });
  });
}

/** Một dòng vào %APPDATA%\BeeftownDongBoCan\loi.txt (có hạn, như Beeftown Cân). Không ghi được thì thôi. */
function ghiLoiTxt(cau: string) { ghiLoiCoHan(ud.dd.cauHinh, cau); }

/** File .exe không có cửa sổ chữ: lỗi lúc khởi động hiện bằng hộp thoại Windows (câu đi qua biến môi trường — main.ts). */
function baoLoi(e: unknown) {
  const cau = e instanceof Error ? e.message : String(e);
  ghiLoiTxt(e instanceof Error ? e.stack ?? cau : cau);
  if (process.platform === 'win32' && !khongMo) {
    try {
      execFileSync('powershell.exe', ['-NoProfile', '-Command',
        "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show($env:BT_CHU, $env:BT_TEN) | Out-Null"],
        { windowsHide: true, timeout: 120000, env: { ...process.env, BT_CHU: `${TEN} không chạy được:\n\n${cau}`, BT_TEN: TEN } });
    } catch { /* thôi */ }
  } else console.error(cau);
}
process.on('uncaughtException', (e) => { baoLoi(e); process.exit(1); });
process.on('unhandledRejection', (e) => { ghiLoiTxt(`(ngầm) ${e instanceof Error ? e.stack : String(e)}`); });

// ---- Đã có một bản đang chạy? Mở lại cửa sổ của nó rồi thoát. -------------
try {
  const cu = JSON.parse(fs.readFileSync(fileDangChay, 'utf8')) as { cong: number; ma: string };
  const r = await fetch(`http://127.0.0.1:${cu.cong}/api/nhip?t=${cu.ma}`, { method: 'POST', signal: AbortSignal.timeout(1500) });
  if (r.ok) { moCuaSo(`http://127.0.0.1:${cu.cong}/?t=${cu.ma}`); process.exit(0); }
} catch { /* không có bản nào đang chạy */ }

const MA = randomBytes(18).toString('hex');
let nhipCuoi = Date.now();
let henTat: ReturnType<typeof setTimeout> | null = null;
/** Cửa sổ đã đóng (hay lâu không nghe nhịp) trong lúc đang đồng bộ: tắt khi lần đó xong. */
let tatKhiXong = false;

const { mayChu, dangDongBo } = moMayChuMotNut(ud, {
  ma: MA, phienBan: PHIEN_BAN,
  khiCoNhip: () => { nhipCuoi = Date.now(); tatKhiXong = false; if (henTat) { clearTimeout(henTat); henTat = null; } },
  // Tải lại trang cũng báo "đóng" — yêu cầu mới trong 5 giây sẽ huỷ hẹn tắt.
  khiDong: () => { henTat = setTimeout(tat, 5000); },
  khiXongDongBo: () => { if (tatKhiXong) setTimeout(() => process.exit(0), 300); },
});

/** Tắt — trừ khi đang đồng bộ: đang ghi xuống cân mà tắt thì cân có thể giữ nửa chừng; tắt ngay sau khi xong. */
function tat() {
  if (dangDongBo()) { tatKhiXong = true; return; }
  process.exit(0);
}

fs.mkdirSync(ud.dd.cauHinh, { recursive: true });
fs.writeFileSync(fileDangChay, JSON.stringify({ cong: mayChu.port, ma: MA, phienBan: PHIEN_BAN }), 'utf8');

// Lâu không nghe nhịp từ trang (cửa sổ đã đóng mà không kịp báo) → tắt. Cửa sổ thu nhỏ vẫn gửi nhịp chậm nhất mỗi phút.
setInterval(() => { if (Date.now() - nhipCuoi > 4 * 60_000) tat(); }, 30_000);

moCuaSo(`http://127.0.0.1:${mayChu.port}/?t=${MA}`);
