// IndexNow (18/12/2026, rà GEO): báo cho Bing (và Yandex, Seznam… dùng chung IndexNow) mọi URL trong sitemap ngay sau
// mỗi lần deploy, để Bing, Copilot và các trợ lý dựa vào chỉ mục Bing (ChatGPT Search) thấy trang mới, không chờ Bing tự
// thu thập (07/12/2026 Bing còn báo /phan-thit-bo "Discovered but not crawled").
//
// Khóa KHÔNG phải bí mật: IndexNow bắt đặt khóa thành file công khai public/<khóa>.txt (nội dung = chính khóa) để chứng
// minh mình giữ tên miền. Đổi khóa thì đổi cả tên file đó và hằng số KHOA dưới đây.
//
// Gửi lại (22/12/2026): lượt deploy 21/12 báo "fetch failed" rồi bỏ luôn, hai bài mới không được báo và không ai biết vì
// sao: fetch của Node giấu nguyên nhân thật (DNS, hết giờ, chứng chỉ) trong e.cause. Nay mỗi bước mạng (đọc sitemap, gửi)
// thử tối đa ba lượt, cách nhau 2 rồi 5 giây, mỗi lượt chờ tối đa 15 giây; api.indexnow.org không gửi được thì gửi thẳng
// www.bing.com/indexnow (cùng giao thức, Bing chia lại cho các máy tìm kiếm khác). Hỏng hẳn thì cảnh báo ghi bước nào và
// nguyên nhân thật, kèm lệnh chạy lại.
//
// Chạy: cuối "npm run deploy" (package.json), hoặc tay: node cong-cu/indexnow.mjs. Không bao giờ làm deploy thất bại:
// lỗi mạng hay lỗi IndexNow chỉ in cảnh báo rồi thoát 0. IndexNow trả 200 hoặc 202 là đã nhận.
import { pathToFileURL } from 'node:url';

const KHOA = '928379c65613c3349026f9bcae5b23bd';
const GOC = 'https://beeftown.vn';
const NOI_NHAN = ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow'];
const CHO_GIUA_LUOT = [2_000, 5_000];
const HET_GIO = 15_000;

/** Lỗi của fetch kèm nguyên nhân thật: "fetch failed (ENOTFOUND api.indexnow.org)". */
export function lyDo(e) {
  if (!(e instanceof Error)) return String(e);
  const c = e.cause;
  const sau = c instanceof Error ? [c.code, c.hostname ?? c.message].filter(Boolean).join(' ') : '';
  return sau ? `${e.message} (${sau})` : e.message;
}

/** Gọi fetch tối đa ba lượt. Lỗi mạng, 429 và 5xx thì thử lại; mã khác trả về ngay (gửi lại cũng vậy). */
async function goi(fetchDung, cho, url, tuyChon) {
  let loi;
  for (let luot = 0; luot <= CHO_GIUA_LUOT.length; luot++) {
    if (luot > 0) await cho(CHO_GIUA_LUOT[luot - 1]);
    try {
      const tl = await fetchDung(url, { ...tuyChon, signal: AbortSignal.timeout(HET_GIO) });
      if (tl.status !== 429 && tl.status < 500) return tl;
      loi = new Error(`trả ${tl.status}`);
    } catch (e) {
      loi = e;
    }
  }
  throw loi;
}

/** Đọc sitemap đang chạy rồi gửi. Trả câu để in; chỉ báo "đã nhận" khi nơi nhận trả 2xx. */
export async function baoIndexNow({ fetchDung = fetch, cho = ms => new Promise(r => setTimeout(r, ms)) } = {}) {
  let urls;
  try {
    const tl = await goi(fetchDung, cho, `${GOC}/sitemap.xml`);
    if (!tl.ok) throw new Error(`trả ${tl.status}`);
    urls = [...(await tl.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()).filter(u => u.startsWith(GOC + '/'));
    if (!urls.length) throw new Error('không có URL nào');
  } catch (e) {
    return { nhan: false, cau: `không đọc được sitemap: ${lyDo(e)}` };
  }
  const hong = [];
  for (const noi of NOI_NHAN) {
    const ten = new URL(noi).hostname;
    try {
      const tl = await goi(fetchDung, cho, noi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: 'beeftown.vn', key: KHOA, keyLocation: `${GOC}/${KHOA}.txt`, urlList: urls }),
      });
      if (tl.ok) return { nhan: true, cau: `${ten} đã nhận ${urls.length} URL (trả ${tl.status})` };
      hong.push(`${ten} trả ${tl.status} ${(await tl.text()).slice(0, 200)}`.trim());
    } catch (e) {
      hong.push(`${ten}: ${lyDo(e)}`);
    }
  }
  return { nhan: false, cau: `không gửi được ${urls.length} URL: ${hong.join('; ')}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { nhan, cau } = await baoIndexNow();
    if (nhan) console.log(`IndexNow: ${cau}`);
    else console.warn(`IndexNow: ${cau}. Deploy vẫn xong; báo lại bằng: node cong-cu/indexnow.mjs (trong web/)`);
  } catch (e) {
    console.warn('IndexNow: không gửi được (deploy vẫn xong):', lyDo(e));
  }
}
