/** beeftown.vn/fb: link ngắn của Trang Facebook beeftownvn (ô Trang web), chuyển sang trang đặt bàn có utm. Xem lib/link-ngan.ts. */
import type { APIRoute } from 'astro';
import { traLinkNgan } from '../lib/link-ngan.ts';

export const GET: APIRoute = () => traLinkNgan('fb');
export const HEAD: APIRoute = () => traLinkNgan('fb');
