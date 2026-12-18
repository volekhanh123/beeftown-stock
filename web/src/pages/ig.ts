/** beeftown.vn/ig: link ngắn của Instagram @beeftownvn (liên kết trong tiểu sử), chuyển sang trang đặt bàn có utm. Xem lib/link-ngan.ts. */
import type { APIRoute } from 'astro';
import { traLinkNgan } from '../lib/link-ngan.ts';

export const GET: APIRoute = () => traLinkNgan('ig');
export const HEAD: APIRoute = () => traLinkNgan('ig');
