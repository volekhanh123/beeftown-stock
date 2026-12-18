/** beeftown.vn/zalo: link ngắn của Zalo OA Beeftown (ô Website), chuyển sang trang đặt bàn có utm. Xem lib/link-ngan.ts. */
import type { APIRoute } from 'astro';
import { traLinkNgan } from '../lib/link-ngan.ts';

export const GET: APIRoute = () => traLinkNgan('zalo');
export const HEAD: APIRoute = () => traLinkNgan('zalo');
