// IndexNow (18/12/2026, rà GEO): báo cho Bing (và Yandex, Seznam… dùng chung IndexNow) mọi URL trong sitemap ngay sau
// mỗi lần deploy, để Bing, Copilot và các trợ lý dựa vào chỉ mục Bing (ChatGPT Search) thấy trang mới, không chờ Bing tự
// thu thập (07/12/2026 Bing còn báo /phan-thit-bo "Discovered but not crawled").
//
// Khóa KHÔNG phải bí mật: IndexNow bắt đặt khóa thành file công khai public/<khóa>.txt (nội dung = chính khóa) để chứng
// minh mình giữ tên miền. Đổi khóa thì đổi cả tên file đó và hằng số KHOA dưới đây.
//
// Chạy: cuối "npm run deploy" (package.json), hoặc tay: node cong-cu/indexnow.mjs. Không bao giờ làm deploy thất bại:
// lỗi mạng hay lỗi IndexNow chỉ in cảnh báo rồi thoát 0. IndexNow trả 200 hoặc 202 là đã nhận.
const KHOA = '928379c65613c3349026f9bcae5b23bd';
const GOC = 'https://beeftown.vn';

try {
  const xml = await (await fetch(`${GOC}/sitemap.xml`)).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()).filter(u => u.startsWith(GOC + '/'));
  if (!urls.length) throw new Error('sitemap không có URL nào');
  const tl = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'beeftown.vn', key: KHOA, keyLocation: `${GOC}/${KHOA}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: gửi ${urls.length} URL, trả ${tl.status}${tl.ok ? '' : ' ' + (await tl.text()).slice(0, 200)}`);
} catch (e) {
  console.warn('IndexNow: không gửi được (deploy vẫn xong):', e instanceof Error ? e.message : e);
}
