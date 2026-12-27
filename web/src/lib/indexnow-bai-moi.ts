/**
 * INDEXNOW CHO BÀI KIẾN THỨC LÊN TRONG NGÀY (23/12/2026)
 * =====================================================
 * Bài kiến thức đã duyệt được gộp sớm, tự lên trang lúc 00:00 ngày đăng giờ Việt Nam (lib/kien-thuc.ts, baiDaDang), không
 * cần deploy. Lần deploy không có thì cũng không có lượt "node cong-cu/indexnow.mjs" cuối "npm run deploy", nên Bing (và
 * các trợ lý dựa vào chỉ mục Bing) không được báo. Cron CRON_BAI_MOI (wrangler.toml, 00:05 giờ Việt Nam) gọi
 * baoIndexNowBaiMoi: báo đúng các bài lên hôm nay cùng trang /kien-thuc. Không bài nào lên hôm nay thì không gửi gì.
 *
 * Khóa không phải bí mật: trùng KHOA của web/cong-cu/indexnow.mjs và file công khai public/<khóa>.txt (kiểm thử giữ ba chỗ
 * khớp nhau). api.indexnow.org không nhận thì gửi thẳng www.bing.com/indexnow. Không bao giờ ném lỗi: chỉ ghi một dòng log
 * "[indexnow-bai-moi]" (Workers Logs).
 */
import { BAI_KIEN_THUC, DUONG_DAN_KIEN_THUC, baiDaDang, duongDanBai, type BaiKienThuc } from './kien-thuc.ts';
import { homNayVn } from './gio-vn.ts';

/** 17:05 UTC = 00:05 giờ Việt Nam: năm phút sau lúc bài tự lên. */
export const CRON_BAI_MOI = '5 17 * * *';
export const KHOA_INDEXNOW = '928379c65613c3349026f9bcae5b23bd';
const GOC = 'https://beeftown.vn';
const NOI_NHAN = ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow'];

/** URL cần báo hôm nay: mỗi bài đã lên có ngày đăng là hôm nay, rồi trang danh sách. Rỗng khi không có bài mới. */
export function urlBaiMoi(homNay: string = homNayVn(), ds: readonly BaiKienThuc[] = BAI_KIEN_THUC): string[] {
  const moi = baiDaDang(ds, homNay).filter(b => b.ngayDang === homNay);
  if (moi.length === 0) return [];
  return [...moi.map(b => GOC + duongDanBai(b)), GOC + DUONG_DAN_KIEN_THUC];
}

type FetchDung = (url: string, tuyChon: { method: string; headers: Record<string, string>; body: string }) => Promise<{ status: number }>;

/** Báo IndexNow các bài lên hôm nay. Trả câu kết quả (đã ghi log); không ném lỗi. */
export async function baoIndexNowBaiMoi(
  fetchDung: FetchDung = fetch as unknown as FetchDung, homNay: string = homNayVn(), ds: readonly BaiKienThuc[] = BAI_KIEN_THUC,
): Promise<string> {
  const urls = urlBaiMoi(homNay, ds);
  if (urls.length === 0) return 'không có bài mới';
  const body = JSON.stringify({ host: 'beeftown.vn', key: KHOA_INDEXNOW, keyLocation: `${GOC}/${KHOA_INDEXNOW}.txt`, urlList: urls });
  const hong: string[] = [];
  for (const noi of NOI_NHAN) {
    const ten = new URL(noi).hostname;
    try {
      const tl = await fetchDung(noi, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body });
      if (tl.status === 200 || tl.status === 202) {
        const cau = `${ten} đã nhận ${urls.length} URL (trả ${tl.status})`;
        console.log(`[indexnow-bai-moi] ${cau}`);
        return cau;
      }
      hong.push(`${ten} trả ${tl.status}`);
    } catch (e) {
      hong.push(`${ten}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const cau = `không gửi được ${urls.length} URL: ${hong.join('; ')}`;
  console.log(`[indexnow-bai-moi] ${cau}`);
  return cau;
}
