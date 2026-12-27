/**
 * messenger-gui-menu — BOT TRẢ LỜI KHÁCH (0138; Khánh 26/12/2026)
 * ===============================================================
 *
 * Cùng webhook, cùng App và Trang với phần gửi menu (xu-ly.ts). Hội thoại là máy trạng thái buocTiep của
 * web/src/lib/messenger.ts (bản chép trong thư mục này); file này lo phần gọi ra ngoài:
 *
 *   tin của khách → băm PSID → mess_lay_phien → bot tắt / nhân viên đang trực: IM → mess_nhan_luot (một khách một lượt:
 *     tin Meta giao lặp thì bỏ, tin tới khi lượt trước chưa xong thì chờ) → "đang gõ" → buocTiep, chạy việc nó
 *     yêu cầu (lịch trống, đặt bàn, tra / hủy, thông tin quán — messenger-anon.ts, khóa anon như website) → mess_luu_phien →
 *     Send API → đếm sự kiện → mess_tra_luot. Tin có anhMenu: gửi kèm các trang menu trong kho ảnh (thư mục như phần gửi menu).
 *   tin do Trang gửi (echo) → của bot thì bỏ qua; không thì mess_nhan_vien_tra_loi: bot im cho khách đó. Câu trả lời mẫu
 *     "menu" chắc chắn là nhân viên gửi, dù tới ngay sau tin của khách.
 *
 * CHẠY THỬ (0138). Bot đang tắt với mọi người (mess_cau_hinh.dang_bat = false). Chủ quán mở một khoảng thử
 * (mess_cau_hinh.thu_den), người nhắn đúng CAU_MO_THU thì riêng người đó được trả lời. Lượt thử KHÔNG gửi yêu cầu đặt bàn,
 * KHÔNG hủy bàn thật, không đếm vào số liệu; mỗi chỗ như vậy bot nói rõ đang chạy thử. Khoảng thử chưa mở hay hết hạn: câu
 * mở thử chỉ là một tin thường, bot im.
 *
 * Tin của khách nằm ở entry[].standby (App khác — hộp thư Trang — đang giữ cuộc trò chuyện): bot im, chỉ ghi log. Echo thì
 * đọc cả hai chỗ.
 *
 * Không bao giờ ném lỗi ra ngoài. Không log chữ của tin, PSID, SĐT, token (lamSach). Database hỏng khi bot đang bật: khách
 * nhận một câu "đang trục trặc", tối đa 10 phút một lần.
 */

import {
  boDau, buocTiep, CAU_BOT, META_API, tachSuKien, thanDangGo, thanTin,
  type DauVao, type KetQuaGoi, type LoaiDem, type NguCanh, type PhienBot, type SuKien, type SuKienKhach, type Tin, type YeuCauGoi,
} from './messenger.ts';
import { docLichTrong, docThongTinCongKhai, huyDatBanMess, taoDatBanMess, traCuuMess, type KhachRpc } from './messenger-anon.ts';
import { bamPsid, chonAnh, goiSendApi, laTinMenu, lietKeAnh, taoRpc, thanGuiAnh, URL_GUI_TIN, type PhuThuoc } from './xu-ly.ts';

/** Nhắn đúng câu này (hoa thường, dấu, dấu chấm cuối không quan trọng) để mở chạy thử; CAU_THOI_THU để thôi. */
export const CAU_MO_THU = 'thử bot';
export const CAU_THOI_THU = 'thôi thử';
/** Mã giả trong lượt chạy thử — không khớp mã thật nào (mã thật 6 ký tự). */
export const MA_THU = 'CHAYTHU';
export const WEB = 'https://beeftown.vn';
export const CHI_NHANH_MA = 'q1';
/** Bot trả lời xong trong vài giây; tin chữ không cần chờ như 8 ảnh. */
export const HET_GIO_TIN_MS = 10_000;
const BAO_TRUC_TRAC_MOI_MS = 10 * 60_000;
/** Lượt trước của cùng khách chưa xong thì hỏi lại sau chừng này; chờ quá CHO_LUOT_TOI_DA_MS thì thôi (lượt tự hết hạn sau 45 giây). */
export const CHO_LUOT_MS = 500;
export const CHO_LUOT_TOI_DA_MS = 50_000;

/** Bot đang bật theo lần đọc gần nhất trong isolate này; null = chưa biết (thì không dám nhắn khách khi database hỏng). */
let dangBatNho: boolean | null = null;
const daBaoTrucTrac = new Map<string, number>();
/** Cho kiểm thử. */
export function quenTrangThaiBot(): void { dangBatNho = null; daBaoTrucTrac.clear(); }

const laDoiTuong = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const cauCua = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));
const laCau = (chu: string, mau: string) => boDau(chu).replace(/[.!?,\s]+$/g, '') === boDau(mau);

/** Một sự kiện kèm thứ tachSuKien không giữ: khóa nhận ra tin giao lặp, và tin của Trang có phải câu trả lời mẫu "menu" không. */
export interface SuKienBot { sk: SuKien; khoa: string | null; cauMau: boolean }

/** Mã tin (mid); nút bấm không có mid thì mốc giờ và payload. Không có gì để nhận ra → null (không chặn lặp được). */
function khoaTin(m: Record<string, unknown>): string | null {
  const msg = laDoiTuong(m.message) ? m.message : null, pb = laDoiTuong(m.postback) ? m.postback : null;
  if (typeof msg?.mid === 'string' && msg.mid) return msg.mid;
  if (typeof pb?.mid === 'string' && pb.mid) return pb.mid;
  return pb && typeof m.timestamp === 'number' ? `${m.timestamp}:${String(pb.payload ?? '')}` : null;
}

/** Sự kiện cần xử lý: tin khách và echo ở messaging, thêm echo ở standby. `boQua` = số tin khách nằm ở standby. */
export function tachTinBot(json: unknown): { ds: SuKienBot[]; boQua: number } {
  if (!laDoiTuong(json) || !Array.isArray(json.entry)) return { ds: [], boQua: 0 };
  const tach = (ds: unknown): SuKienBot[] => (Array.isArray(ds) ? ds : []).filter(laDoiTuong).flatMap(m =>
    tachSuKien({ object: json.object, entry: [{ messaging: [m] }] }).map(sk => (
      { sk, khoa: khoaTin(m), cauMau: sk.loai === 'echo' && laDoiTuong(m.message) && laTinMenu(m.message.text) })));
  const e = json.entry.filter(laDoiTuong);
  const cho = e.flatMap(x => tach(x.standby));
  return {
    ds: [...e.flatMap(x => tach(x.messaging)), ...cho.filter(x => x.sk.loai === 'echo')].slice(0, META_API.suKienToiDa),
    boQua: cho.filter(x => x.sk.loai !== 'echo').length,
  };
}

/** Client PostgREST khóa anon cho messenger-anon.ts. Không ném; mất mạng → error không có mã (laLoiDatabase hiểu là "không chắc"). */
export function clientAnon(urlDb: string, khoaAnon: string, f: typeof fetch): KhachRpc {
  return {
    async rpc(ten, thamSo = {}) {
      try {
        const res = await f(`${urlDb.replace(/\/+$/, '')}/rest/v1/rpc/${ten}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: khoaAnon, ...(khoaAnon.startsWith('eyJ') ? { Authorization: `Bearer ${khoaAnon}` } : {}) },
          body: JSON.stringify(thamSo),
          signal: AbortSignal.timeout(HET_GIO_TIN_MS),
        });
        if (res.status === 204) return { data: null, error: null };
        const than = await res.json() as unknown;
        if (res.ok) return { data: than, error: null };
        const l = laDoiTuong(than) ? than : {};
        return { data: null, error: { code: typeof l.code === 'string' ? l.code : '', message: String(l.message ?? `HTTP ${res.status}`) } };
      } catch (e) { return { data: null, error: { code: '', message: cauCua(e) } }; }
    },
  };
}

/** Xử lý mọi tin khách và tin của Trang trong một lần Meta gọi. Không ném. */
export async function xuLyTinBot(json: unknown, pt: PhuThuoc, ghi: (c: string) => void): Promise<void> {
  const { ds, boQua } = tachTinBot(json);
  if (boQua) ghi(`bot: ${boQua} tin khách ở standby (hộp thư Trang đang giữ cuộc trò chuyện) — im`);
  if (!ds.length) return;
  if (!pt.khoaAnon) { ghi('bot: chưa có khóa anon của database — bot không chạy'); return; }
  for (const x of ds) {
    try { await motTin(x, pt, ghi); }
    catch (e) { ghi(`bot: lỗi khi xử lý tin: ${cauCua(e)}`); }
  }
}

async function motTin({ sk, khoa, cauMau }: SuKienBot, pt: PhuThuoc, ghi: (c: string) => void): Promise<void> {
  const f = pt.fetch ?? fetch;
  const may = taoRpc(pt.urlDb, pt.khoaDb, f);
  const psidBam = await bamPsid(sk.psid, pt.appSecret);
  /** null = Meta đã nhận; không thì câu lỗi đã sạch bí mật. */
  const gui = async (than: Record<string, unknown>, hetGioMs = HET_GIO_TIN_MS): Promise<string | null> => {
    const r = await goiSendApi(pt.pageToken, than, f, hetGioMs);
    if (r.ok) return null;
    ghi(`bot: Send API → ${r.ketQua}: ${r.cau}`);
    return `Send API: ${r.cau}`;
  };
  // Câu lỗi vào mess_cau_hinh.loi_cuoi: màn /noi-bo/messenger và đèn sức khỏe đọc ở đó.
  const demLoi = async (loi: string) => {
    const r = await may('mess_ghi_su_kien', { p_loai: 'loi', p_loi: loi });
    if (r.error) ghi(`bot: không ghi được lỗi: ${r.error.message}`);
  };

  if (sk.loai === 'echo') {
    if (sk.metadata === META_API.metadataBot) return;
    const r = await may('mess_nhan_vien_tra_loi', { p_psid_bam: psidBam, p_chac_chan: cauMau });
    if (r.error) ghi(`bot: không ghi được tin nhân viên: ${r.error.message}`);
    return;
  }

  const tinBam = khoa === null ? null : await bamPsid(khoa, pt.appSecret);
  const nhanLuot = () => may('mess_nhan_luot', { p_psid_bam: psidBam, p_tin_bam: tinBam });
  const traLuot = async () => {
    const r = await may('mess_tra_luot', { p_psid_bam: psidBam, p_tin_bam: tinBam });
    if (r.error) ghi(`bot: không trả được lượt (tự hết hạn sau 45 giây): ${r.error.message}`);
  };

  // ---- Mở / thôi chạy thử ----------------------------------------------------
  const chuKhach = sk.loai === 'tin' ? sk.chu : '';
  if (laCau(chuKhach, CAU_MO_THU) || laCau(chuKhach, CAU_THOI_THU)) {
    const mo = laCau(chuKhach, CAU_MO_THU);
    // Thôi thử: hỏi phiên trước — khách thường nhắn câu này thì vẫn là tin thường.
    const dangThu = mo ? null : (await may('mess_lay_phien', { p_psid_bam: psidBam })).data;
    if (mo || (laDoiTuong(dangThu) && dangThu.chay_thu === true)) {
      const r = await may('mess_thu', { p_psid_bam: psidBam, p_bat: mo });
      if (r.error) ghi(`bot: không ${mo ? 'mở' : 'tắt'} được chạy thử: ${r.error.message}`);
      if (laDoiTuong(r.data) && r.data.ok === true) {
        // Meta giao lặp tin này: đã trả lời rồi, đừng trả lời lần nữa.
        const l = await nhanLuot();
        if (laDoiTuong(l.data) && l.data.ly_do === 'lap') return;
        await gui(thanTin(sk.psid, { chu: mo ? CAU_BOT.thuBat : CAU_BOT.thuTat }));
        if (laDoiTuong(l.data) && l.data.ok === true) await traLuot();
        return;
      }
    }
  }

  // ---- Tin của khách ---------------------------------------------------------
  const trucTrac = async (viec: string, loi: string) => {
    ghi(`bot: ${viec}: ${loi}`);
    const truoc = daBaoTrucTrac.get(sk.psid);
    if (dangBatNho !== true || (truoc !== undefined && Date.now() - truoc < BAO_TRUC_TRAC_MOI_MS)) return;
    if (daBaoTrucTrac.size > 500) daBaoTrucTrac.clear();
    daBaoTrucTrac.set(sk.psid, Date.now());
    await gui(thanTin(sk.psid, { chu: CAU_BOT.heThongBan }));
    await demLoi(`${viec}: ${loi}`);
  };
  const lp = await may('mess_lay_phien', { p_psid_bam: psidBam });
  if (lp.error || !laDoiTuong(lp.data)) return trucTrac('không đọc được phiên', lp.error?.message ?? 'dữ liệu lạ');
  const cauHinh = lp.data;
  const chayThu = cauHinh.chay_thu === true;
  if (!chayThu) dangBatNho = cauHinh.dang_bat === true;
  if (cauHinh.dang_bat !== true) return;                       // bot tắt với khách này → im
  if (laDoiTuong(cauHinh.phien) && cauHinh.phien.dang_tam_dung === true) return;   // nhân viên đang trực → im

  // ---- Một khách một lượt ----------------------------------------------------
  const cho = pt.cho ?? ((ms: number) => new Promise<void>(xong => setTimeout(xong, ms)));
  let luot = await nhanLuot();
  for (let daCho = 0; laDoiTuong(luot.data) && luot.data.ly_do === 'ban' && daCho < CHO_LUOT_TOI_DA_MS; daCho += CHO_LUOT_MS) {
    await cho(CHO_LUOT_MS);
    luot = await nhanLuot();
  }
  if (luot.error || !laDoiTuong(luot.data)) return trucTrac('không nhận được lượt', luot.error?.message ?? 'dữ liệu lạ');
  if (luot.data.ok !== true) {
    ghi(luot.data.ly_do === 'lap' ? 'bot: Meta giao lặp một tin — bỏ qua' : 'bot: chờ lượt quá lâu — bỏ qua một tin');
    return;
  }
  try { await traLoiKhach(sk, cauHinh, luot.data, { pt, f, may, psidBam, gui, ghi, demLoi }); }
  finally { await traLuot(); }
}

interface DoNghe {
  pt: PhuThuoc; f: typeof fetch; may: ReturnType<typeof taoRpc>; psidBam: string; ghi: (c: string) => void;
  gui: (than: Record<string, unknown>, hetGioMs?: number) => Promise<string | null>; demLoi: (loi: string) => Promise<void>;
}

/** Trả lời một tin khi đã giữ lượt của khách. `luot.phien` đọc lại sau khi có lượt: lượt trước vừa đổi nó. */
async function traLoiKhach(
  sk: SuKienKhach, cauHinh: Record<string, unknown>, luot: Record<string, unknown>, { pt, f, may, psidBam, gui, ghi, demLoi }: DoNghe,
): Promise<void> {
  const chayThu = cauHinh.chay_thu === true;
  const p = laDoiTuong(luot.phien) ? luot.phien : null;        // null = khách mới, chưa nhắn lần nào
  if (p?.dang_tam_dung === true) return;                       // lượt trước vừa chuyển nhân viên → im

  await f(`${URL_GUI_TIN}?access_token=${encodeURIComponent(pt.pageToken)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(thanDangGo(sk.psid)),
    signal: AbortSignal.timeout(HET_GIO_TIN_MS),
  }).catch(() => { /* chỉ là dấu "đang gõ" */ });

  const dem = async (loai: LoaiDem) => {
    if (chayThu) return;
    const r = await may('mess_ghi_su_kien', { p_loai: loai, p_loi: null });
    if (r.error) ghi(`bot: không đếm được sự kiện ${loai}: ${r.error.message}`);
  };

  const nc: NguCanh = {
    bayGio: Date.now(),
    loiChao: String(cauHinh.loi_chao ?? ''),
    phutTamDung: Number(cauHinh.phut_tam_dung) > 0 ? Number(cauHinh.phut_tam_dung) : 60,
    biKhoa: p?.bi_khoa === true,
    capNhat: typeof p?.cap_nhat === 'string' ? p.cap_nhat : null,
    web: WEB,
  };
  let phien: PhienBot | null = p && typeof p.buoc === 'string'
    ? { buoc: p.buoc, duLieu: (laDoiTuong(p.du_lieu) ? p.du_lieu : {}) as PhienBot['duLieu'] } : null;

  // Câu log cuối của việc gọi database: buocTiep chỉ báo "có lỗi", câu lỗi thật nằm ở đây.
  let loiGoi = '';
  const ghiLoi = (c: string) => { loiGoi = c; ghi(c); };
  const tin: Tin[] = [];
  const anon = clientAnon(pt.urlDb, pt.khoaAnon!, f);
  const ghiTraCuu = async (dung: boolean): Promise<boolean> => {
    const r = await may('mess_ghi_tra_cuu', { p_psid_bam: psidBam, p_thanh_cong: dung });
    if (r.error) ghi(`bot: không ghi được lượt tra cứu: ${r.error.message}`);
    return laDoiTuong(r.data) && r.data.bi_khoa === true;
  };
  const thucHien = async (g: YeuCauGoi): Promise<KetQuaGoi> => {
    switch (g.goi) {
      case 'lich_trong': {
        const r = await docLichTrong(anon, CHI_NHANH_MA, g.ngay);
        if (!r.ok) ghiLoi(`bot: không đọc được lịch trống: ${r.loi}`);
        return r.ok ? { goi: 'lich_trong', ok: true, khung: r.khung } : { goi: 'lich_trong', ok: false };
      }
      case 'thong_tin': {
        const r = await docThongTinCongKhai(anon, CHI_NHANH_MA);
        if (!r.ok) ghiLoi(`bot: không đọc được nội dung công khai: ${r.loi}`);
        return r.ok ? { goi: 'thong_tin', ok: true, muc: g.muc, tt: r.tt } : { goi: 'thong_tin', ok: false, muc: g.muc };
      }
      case 'tao_dat_ban': {
        if (chayThu) { tin.push({ chu: CAU_BOT.thuDatBan }); return { goi: 'tao_dat_ban', ok: true, ma: MA_THU }; }
        // Giữ lượt TRƯỚC khi gửi: chặn bấm hai lần / Meta giao lặp, và tối đa 5 lần mỗi khách mỗi ngày. Không xin được → không gửi.
        const xin = await may('mess_xin_dat_ban', { p_psid_bam: psidBam });
        const x = laDoiTuong(xin.data) ? xin.data : {};
        if (x.ok !== true) {
          if (xin.error) ghiLoi(`bot: không xin được lượt đặt bàn: ${xin.error.message}`);
          return { goi: 'tao_dat_ban', ok: false, gioiHan: x.ly_do === 'dang_gui' || x.ly_do === 'qua_luot' ? x.ly_do : undefined };
        }
        const r = await taoDatBanMess(anon, { chiNhanhMa: CHI_NHANH_MA, ngay: g.ngay, gio: g.gio, soKhach: g.soKhach, hoTen: g.hoTen, sdt: g.sdt });
        if (!r.ok) ghiLoi(r.khongChac ? 'bot: tao_dat_ban không trả lời — không chắc đã ghi' : `bot: tao_dat_ban từ chối: ${r.loi ?? ''}`);
        return r.ok ? { goi: 'tao_dat_ban', ok: true, ma: r.ma } : { goi: 'tao_dat_ban', ok: false, loi: r.loi, khongChac: r.khongChac };
      }
      case 'tra_cuu': {
        const r = await traCuuMess(anon, g.ma, g.sdt);
        if (!r.ok) { ghiLoi(`bot: không tra cứu được: ${r.loi}`); return { goi: 'tra_cuu', ok: false, loi: r.loi }; }
        return { goi: 'tra_cuu', ok: true, dong: r.dong, biKhoa: await ghiTraCuu(!!r.dong) };
      }
      case 'huy': {
        if (chayThu) { tin.push({ chu: CAU_BOT.thuHuy }); return { goi: 'huy', ok: true, daHuy: true, biKhoa: false }; }
        const r = await huyDatBanMess(anon, g.ma, g.sdt);
        if (!r.ok) { ghiLoi(`bot: huy_dat_ban: ${r.loi}`); return { goi: 'huy', ok: false, loi: r.loi }; }
        return { goi: 'huy', ok: true, daHuy: r.daHuy, biKhoa: await ghiTraCuu(r.daHuy) };
      }
    }
  };

  const suKien: LoaiDem[] = [];
  const loi: string[] = [];
  let tamDung = false;
  let khongLuu = false;
  let vao: DauVao = sk;
  for (let i = 0; i < 5; i++) {
    const r = buocTiep(phien, vao, nc);
    tin.push(...r.tin);
    suKien.push(...r.dem);
    tamDung ||= !!r.tamDung;
    khongLuu = !!r.khongLuu;
    phien = r.phien;
    if (!r.goi) break;
    const kq = await thucHien(r.goi);
    if ((kq.goi === 'tra_cuu' || kq.goi === 'huy') && kq.ok) nc.biKhoa = kq.biKhoa;
    vao = { loai: 'ket_qua', kq };
  }

  if (phien && !khongLuu) {
    const r = await may('mess_luu_phien', {
      p_psid_bam: psidBam, p_buoc: phien.buoc, p_du_lieu: phien.duLieu, p_tam_dung_phut: tamDung ? nc.phutTamDung : null,
    });
    if (r.error) { ghi(`bot: không lưu được phiên: ${r.error.message}`); loi.push(`không lưu được phiên: ${r.error.message}`); }
  }

  for (const t of tin) {
    const hong = await gui(thanTin(sk.psid, t));
    if (hong) { loi.push(hong); break; }
    if (t.anhMenu) await guiAnhMenu(sk.psid, pt, f, gui, ghi);
  }
  for (const loai of suKien) await (loai === 'loi' ? demLoi(loiGoi || 'bot: không làm được việc khách yêu cầu') : dem(loai));
  for (const l of loi) await demLoi(l);
}

/** Các trang menu, trong một tin. Kho ảnh hỏng hay Meta từ chối: chỉ ghi log — tin ngay trước đã có đường dẫn thực đơn. */
async function guiAnhMenu(
  psid: string, pt: PhuThuoc, f: typeof fetch, gui: DoNghe['gui'], ghi: (c: string) => void,
): Promise<void> {
  const kho = await lietKeAnh(pt.urlDb, pt.khoaDb, f);
  const anh = kho.ok ? chonAnh(kho.ds, pt.urlDb) : [];
  if (!anh.length) { ghi(`bot: không có ảnh menu để gửi${kho.ok ? '' : ` (${kho.loi})`}`); return; }
  const than = thanGuiAnh(psid, anh);
  await gui({ ...than, message: { ...(than.message as Record<string, unknown>), metadata: META_API.metadataBot } }, 30_000);
}
