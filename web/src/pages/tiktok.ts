/** beeftown.vn/tiktok: link ngắn trong tiểu sử TikTok @beeftownvn, chuyển sang trang đặt bàn có utm. Xem lib/link-ngan.ts. */
import type { APIRoute } from 'astro';
import { traLinkNgan } from '../lib/link-ngan.ts';

export const GET: APIRoute = () => traLinkNgan('tiktok');
export const HEAD: APIRoute = () => traLinkNgan('tiktok');
