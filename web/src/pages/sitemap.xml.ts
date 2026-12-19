/**
 * SITEMAP
 *
 * Đọc từ CAP_DUONG_DAN trong lib/chu.ts, không chép tay danh sách lần hai.
 * Hai danh sách đường dẫn là hai danh sách sẽ lệch nhau, và bản lệch sẽ là
 * bản này — vì không ai mở sitemap.xml ra xem.
 *
 * /noi-bo KHÔNG có ở đây và sẽ không bao giờ có.
 *
 * Mục Kiến thức thịt bò (lib/kien-thuc.ts) đọc từ BAI_KIEN_THUC: chỉ bài đã tới ngày đăng (giờ Việt Nam), và /kien-thuc chỉ khi
 * có ít nhất một bài như vậy — cùng điều kiện với hai trang của mục, nên sitemap không bao giờ trỏ vào trang "Không có trang này". Mục chỉ có
 * tiếng Việt: không xhtml:link sang thứ tiếng khác. lastmod là ngày sửa của bài (mới nhất trong các bài cho trang danh sách).
 *
 * lastmod của trang ba thứ tiếng (GEO 18/12/2026): CHỈ trang có ngày sửa thật được giữ trong mã — NGAY_SUA_THEO_TRANG
 * (lib/ngay-sua-trang.ts, đọc chú thích ở đó). Trang khác không ghi lastmod: không lấy ngày build hay ngày deploy.
 */
import type { APIRoute } from 'astro';
import { CAP_DUONG_DAN, NGON_NGU, duongDanTuongUng } from '../lib/chu';
import { urlSitemapKienThuc } from '../lib/kien-thuc';
import { NGAY_SUA_THEO_TRANG } from '../lib/ngay-sua-trang';

export const GET: APIRoute = ({ site }) => {
  const goc = site?.origin ?? '';

  // Mỗi trang khai đủ mọi bản ngôn ngữ, kể cả chính nó, cộng x-default về bản
  // tiếng Việt — đúng bộ thẻ hreflang trong layouts/Trang.astro, để hai nơi
  // không nói hai điều khác nhau. Google dùng hreflang để hiểu ba đường dẫn
  // là một trang chứ không phải nội dung trùng lặp.
  const url = CAP_DUONG_DAN.flatMap(([vi]) => {
    const ban = NGON_NGU.map(ng => ({ ng, d: duongDanTuongUng(vi, ng) }));
    const lienKet = [
      ...ban.map(({ ng, d }) => `    <xhtml:link rel="alternate" hreflang="${ng}" href="${goc}${d}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${goc}${vi}"/>`,
    ].join('\n');
    const ngaySua = NGAY_SUA_THEO_TRANG[vi];
    return ban.map(({ d }) =>
      `  <url>\n` +
      `    <loc>${goc}${d}</loc>\n` +
      (ngaySua ? `    <lastmod>${ngaySua}</lastmod>\n` : '') +
      `${lienKet}\n` +
      `  </url>`,
    );
  }).join('\n');

  const kienThuc = urlSitemapKienThuc(goc);

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[url, ...kienThuc].join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
