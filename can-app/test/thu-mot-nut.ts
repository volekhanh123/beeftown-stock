/**
 * Kiểm thử 2.19 — Beeftown Đồng bộ cân, chương trình một nút (src/mot-nut.ts, src/may-chu-mot-nut.ts, src/mot-nut.html,
 * UngDung.dongBoMotNut), không cần cân thật, không cần dây thật:
 *   - một lần bấm: đọc kho → tìm cổng COM (bỏ Bluetooth, dây USB trước) → đọc cả cân qua dây → gửi hàng thêm / sửa → đọc
 *     lại; đã khớp thì không gửi; kế hoạch theo cân vừa đọc (sửa trên cân giữa hai lần bấm vẫn được sửa lại); hàng ngoài
 *     kho để nguyên và kể ra; mọi vai kho bấm được;
 *   - câu lỗi ngắn kèm chi tiết: chưa cắm dây, chỉ có Bluetooth, cân không ở Prog → 4 → 3, cổng bận, mất mạng (chưa đụng
 *     cân), cân thôi nghe giữa chừng, đọc lại thấy cân chưa nhận (bấm lại thì được), chưa đọc lại được;
 *   - máy chủ nhỏ: mã bí mật, trang, trạng thái, một lần đồng bộ mỗi lúc, bước đang làm, câu lỗi kèm chi tiết;
 *   - src/mot-nut.ts chạy thật (thư mục tạm, kho 127.0.0.1:1): thư mục riêng, đóng cửa sổ thì tắt — KHÔNG bấm Đồng bộ ở đây
 *     (tiến trình con dùng PowerShell thật, có thể mở cổng COM thật của máy);
 *   - đóng gói, workflow, tài liệu;
 *   - 2.20.1: cả lần bấm qua cầu nối giả giữ cổng như Windows (tiến trình thật, file khoá) — cách mở của 2.20.0 báo cổng bận
 *     ở bước gửi như ở quán 09/12, moCauNoiChoCong thì xong.
 *
 *     cd can-app && npx bun test/thu-mot-nut.ts
 *
 * test/thu.ts gọi `thuMotNut(ok, …)`. Mọi UngDung ở đây dùng PowerShell giả (danh sách cổng COM) và cầu nối dây giả (tới
 * cân giả trên 127.0.0.1) — không bao giờ mở cổng COM thật. Đạt ở đây KHÔNG có nghĩa là cân thật cũng vậy.
 */
import * as fs from 'node:fs';
import * as net from 'node:net';
import * as os from 'node:os';
import * as path from 'node:path';
import { Duplex } from 'node:stream';
import type { TuyChonKetNoi } from '../src/giao-thuc.ts';
import { LoiDay, moCauNoiChoCong, moCauNoiTienTrinh, type ChayPs, type MoCauNoi } from '../src/day-rs232.ts';
import { CAU_NOI_KHOA, chayBun, choThaKhoa } from './thu-day-chinh.ts';
import {
  BAUD_MOT_NUT, LoiDongBo, UngDung, duongDanMotNut, quyenCuaVai, type BuocDongBo, type DanhMucKho, type NguoiDung,
} from '../src/nghiep-vu.ts';
import { moMayChuMotNut } from '../src/may-chu-mot-nut.ts';
import { docFileCan, type HangKho } from '../../web/src/lib/kho/can-tma.ts';
import { chuoiByte, moCanGia, type CanGia } from './can-gia-hai-chieu.ts';

type Ok = (ten: string, dieuKien: boolean, chiTiet?: string) => void;
interface TroGiup { fileCan: (dong: string[]) => Uint8Array; plu: (so: number, ma: string, gia: string, ten: string) => string }

const IP = '127.0.0.1';
const NHANH: TuyChonKetNoi = { choMs: 1500, choNoiMs: 1000, choHangRaoMs: 1500, nghiBaoCaoMs: 1 };
const loiCua = async (f: () => Promise<unknown>): Promise<Error | null> => { try { await f(); return null; } catch (e) { return e as Error; } };
const hang = (ma: string, ma_can: string, ten: string, gia: number): HangKho => ({ ma, ma_can, ten, gia_ban_kg: gia, dang_dung: true });
const DM = (gia = 850000): DanhMucKho => ({
  mauMaVach: '2XCCCCCWWWWWK',
  matHang: [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', gia), hang('DE-SUON', '10002', 'Dẻ sườn bò', 139000)],
});

/** PowerShell giả: chỉ trả danh sách cổng COM (LENH_DS) — `cong`: [tên, tên dễ đọc]. Ghi lại số lần gọi. */
function psCom(cong: () => [string, string][]) {
  const g = { soLan: 0, chay: null as unknown as ChayPs };
  g.chay = async () => {
    g.soLan++;
    const ds = cong();
    return [...ds.map(([t]) => `COM\t${t}`), ...ds.map(([t, m]) => `TEN\t${m}`), 'OK'].join('\r\n') + '\r\n';
  };
  return g;
}

/** Luồng của một cổng COM không có cân: nhận hết byte, không bao giờ trả lời. */
const luongIm = () => new Duplex({ read() {}, write(_c, _e, xong) { xong(); } });

/**
 * Cầu nối dây giả: cổng `comCan` nối tới cân giả, cổng khác im lặng; `ban`: các cổng đang bị chương trình khác dùng. Ghi lại
 * mọi lần mở (cổng, tốc độ).
 */
function cauNoi(can: CanGia, comCan = 'COM3') {
  const g = { lan: [] as { com: string; baud: number }[], ban: new Set<string>(), comCan, mo: null as unknown as MoCauNoi };
  g.mo = async (com, baud) => {
    g.lan.push({ com, baud });
    if (g.ban.has(com)) throw new LoiDay(`Cổng ${com} đang bị chương trình khác dùng (phần mềm cân cũ…). Tắt chương trình đó rồi thử lại.`);
    if (com !== g.comCan) return luongIm();
    return await new Promise<Duplex>((xong, hong) => {
      const s = net.createConnection({ host: IP, port: can.cong });
      s.once('connect', () => xong(s));
      s.once('error', hong);
    });
  };
  return g;
}

const COM_MAY: [string, string][] = [
  ['COM1', 'Communications Port (COM1)'], ['COM3', 'USB-SERIAL CH340 (COM3)'], ['COM5', 'Standard Serial over Bluetooth link (COM5)'],
];

export async function thuMotNut(ok: Ok, h: TroGiup): Promise<void> {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'beeftown-can-mot-nut-'));
  const cacCan: CanGia[] = [];
  const canMoi = async () => {
    const c = await moCanGia({ du: { phan: {
      PLU: [chuoiByte(h.plu(1, '10001', '845,0', 'Lõi vai bò Mỹ')), chuoiByte(h.plu(7, '10077', '300,0', 'Hàng cũ'))],
      TMS: ['TMS\t0\t28\t', 'TMS\t202\t3\t'],
    } } });
    cacCan.push(c);
    return c;
  };
  let soThuMuc = 0;
  const ddMoi = () => { soThuMuc++; return { cauHinh: path.join(tam, `appdata${soThuMuc}`), duLieu: path.join(tam, `du-lieu${soThuMuc}`) }; };
  const pluCua = (can: CanGia, so: number) => can.du.phan.PLU.find(d => d.startsWith(`PLU\t${so}\t`)) ?? '';
  let comMay = COM_MAY;
  const ps = psCom(() => comMay);
  try {
    console.log('6n1 · 2.19 — một nút: tìm dây, đọc cả cân, gửi thêm / sửa, đọc lại; đã khớp thì thôi; theo cân vừa đọc');
    {
      const can = await canMoi();
      const cau = cauNoi(can);
      let danhMuc = DM();
      const ud = new UngDung(ddMoi(), {
        danhMuc: async () => danhMuc, mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0],
        moCauNoi: cau.mo, chayPs: ps.chay, gui: async () => { throw new Error('không được gửi qua 33571'); },
      });
      const buoc: BuocDongBo[] = [];
      const kq = await ud.dongBoMotNut(b => buoc.push(b));
      ok('Bấm Đồng bộ: các bước theo thứ tự đọc kho → tìm dây → đọc cân → gửi', buoc.join() === 'kho,tim-day,doc-can,gui', buoc.join());
      ok('Tìm dây: thử cổng dây USB (COM3) trước COM1 trên bo mạch, bỏ cổng Bluetooth; 9600 bit/giây; thấy cân ở COM3 thì không thử thêm',
        kq.com === 'COM3' && cau.lan[0]?.com === 'COM3' && cau.lan.every(l => l.baud === BAUD_MOT_NUT && l.com !== 'COM5')
        && !cau.lan.some(l => l.com === 'COM1'), JSON.stringify(cau.lan));
      ok('Đọc cả cân qua dây (UPL PLU, TMS…) trước khi gửi', can.yeuCau.includes('UPL\tPLU\t') && can.yeuCau.includes('UPL\tTMS\t'));
      ok('Gửi đúng hàng đổi (giá 850.000 đ) và hàng mới (10002), cân đọc lại khớp — 1 mới, 1 đổi',
        kq.xacNhan && kq.them === 1 && kq.sua === 1 && kq.soHangGui === 2 && pluCua(can, 1).includes('\t850,0\t')
        && can.du.phan.PLU.some(d => d.includes('\t10002\t')) && /Xong: đã gửi 1 hàng mới, 1 hàng đổi, cân đọc lại khớp kho/.test(kq.cau),
        JSON.stringify(kq));
      ok('Hàng trên cân không có trong kho (PLU 7 "Hàng cũ"): để nguyên trên cân, kể ra trong kết quả',
        kq.conLai.length === 1 && kq.conLai[0].so === 7 && kq.conLai[0].ten === 'Hàng cũ' && pluCua(can, 7).includes('\t10077\t'),
        JSON.stringify(kq.conLai));
      ok('Chỉ một khối DWL PLU xuống cân, không gửi gì qua WiFi / 33571; không in HSD thì ngayHsd null',
        can.khoi.length === 1 && can.khoi[0].lenh === 'DWL' && can.khoi[0].ten === 'PLU' && kq.ngayHsd === null, JSON.stringify(can.khoi.map(k => k.ten)));
      const ch = ud.cauHinh();
      ok('Nhớ cổng tìm được làm đường dây (COM3, 9600) cùng mã máy cân vừa nối', ch.duongCan === 'day' && ch.com === 'COM3' && ch.baud === 9600
        && ch.macHaiChieu === '0023F01AECB1', JSON.stringify(ch));

      const soKhoi = can.khoi.length;
      const kq2 = await ud.dongBoMotNut();
      ok('Bấm lần nữa khi kho không đổi → "Cân đã khớp kho, không cần gửi gì", không ghi gì xuống cân',
        kq2.xacNhan && kq2.them + kq2.sua === 0 && kq2.soHangGui === 0 && can.khoi.length === soKhoi && /đã khớp kho/.test(kq2.cau), JSON.stringify(kq2));

      // Ai đó sửa giá ngay trên cân (bàn phím, phần mềm hãng): Beeftown Cân nhìn tren-can.tsv sẽ tưởng đã khớp.
      can.du.phan.PLU = can.du.phan.PLU.map(d => (d.startsWith('PLU\t1\t') ? d.replace('\t850,0\t', '\t900,0\t') : d));
      const kq3 = await ud.dongBoMotNut();
      ok('Giá bị sửa trên cân giữa hai lần bấm → lần bấm sau đọc lại cân, thấy lệch, gửi lại giá kho (850.000 đ)',
        kq3.xacNhan && kq3.sua === 1 && kq3.them === 0 && pluCua(can, 1).includes('\t850,0\t'), JSON.stringify(kq3));

      // Cắm dây sang cân khác (mã máy khác) — chương trình một nút không khoá theo cân lần trước.
      can.du.mac = [0, 35, 240, 26, 236, 200];
      danhMuc = DM(860000);
      const kq4 = await ud.dongBoMotNut();
      ok('Cân ở đầu dây khác mã máy lần trước → vẫn đồng bộ (đọc lại cả cân trước khi gửi), nhớ mã máy mới',
        kq4.xacNhan && pluCua(can, 1).includes('\t860,0\t') && ud.cauHinh().macHaiChieu === '0023F01AECC8', JSON.stringify([kq4.cau, ud.cauHinh().macHaiChieu]));
      can.du.mac = [0, 35, 240, 26, 236, 177];

      ok('Lần sau thử cổng đã tìm được trước (COM3)', (cau.lan.length > 0) && cau.lan.slice(-3).every(l => l.com === 'COM3'));
      ud.dongNen();

      const cn = { id: 'cn1', ma: 'q1', ten: 'Hàm Nghi' };
      const nv: NguoiDung = { email: 'nv@b', hoTen: 'NV', vaiTro: 'nhan_vien_quay', chiNhanh: cn, cacChiNhanh: [cn], quyen: quyenCuaVai('nhan_vien_quay') };
      const canNv = await canMoi();
      const udNv = new UngDung(ddMoi(), {
        nguoi: nv, danhMuc: async () => DM(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0],
        moCauNoi: cauNoi(canNv).mo, chayPs: ps.chay,
      });
      const kqNv = await udNv.dongBoMotNut();
      ok('NV quầy bấm được (mọi vai kho, như tự gửi — giá chỉ theo kho)', kqNv.xacNhan && pluCua(canNv, 1).includes('\t850,0\t')
        && kqNv.khongGui.length === 0, JSON.stringify(kqNv));
      udNv.dongNen();

      // Hàng kho không đưa lên cân được (8/12: thử giao diện với giá thịt thật 2.490.000 đ/kg trên cân chưa đặt giá theo
      // 100 g → mọi hàng bị bỏ qua mà màn hình báo xanh "đã khớp kho").
      const canBq = await canMoi();
      let dmBq: DanhMucKho = { mauMaVach: '2XCCCCCWWWWWK', matHang: [
        { ...hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 0), gia_ban_kg: null }, hang('DE-SUON', '10002', 'Dẻ sườn bò', 1390000),
      ] };
      const udBq = new UngDung(ddMoi(), {
        danhMuc: async () => dmBq, mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0],
        moCauNoi: cauNoi(canBq).mo, chayPs: ps.chay,
      });
      const kqBq = await udBq.dongBoMotNut();
      ok('Mọi hàng kho bị bỏ qua (chưa có giá; giá quá 999.999 đ khi cân chưa đặt giá theo 100 g) → KHÔNG báo "đã khớp kho": '
        + '"Không có gì gửi được: 2 hàng…", kể tên + lý do từng hàng, không ghi gì xuống cân',
        kqBq.them + kqBq.sua === 0 && /^Không có gì gửi được: 2 hàng kho không đưa lên cân được/.test(kqBq.cau)
        && kqBq.khongGui.length === 2 && kqBq.khongGui.some(h => h.ten === 'Lõi vai bò Mỹ' && /Chưa có giá/.test(h.lyDo))
        && kqBq.khongGui.some(h => h.ten === 'Dẻ sườn bò' && /999\.999/.test(h.lyDo)) && canBq.khoi.length === 0
        && pluCua(canBq, 1).includes('\t845,0\t'), JSON.stringify(kqBq));
      dmBq = { ...dmBq, matHang: [hang('LOI-VAI', '10001', 'Lõi vai bò Mỹ', 850000), dmBq.matHang[1]] };
      const kqBq2 = await udBq.dongBoMotNut();
      ok('Gửi được phần còn lại → "Xong: đã gửi 1 hàng đổi", vẫn kể hàng không đưa lên cân được',
        kqBq2.xacNhan && kqBq2.sua === 1 && kqBq2.them === 0 && kqBq2.khongGui.length === 1 && kqBq2.khongGui[0].ten === 'Dẻ sườn bò'
        && pluCua(canBq, 1).includes('\t850,0\t') && /^Xong: đã gửi 1 hàng đổi/.test(kqBq2.cau), JSON.stringify(kqBq2));
      udBq.dongNen();
    }

    console.log('6n2 · 2.19 — một nút: câu lỗi ngắn, kèm chi tiết; không ghi nhận gì khi chưa xong');
    {
      const can = await canMoi();
      const cau = cauNoi(can);
      const ud = new UngDung(ddMoi(), {
        danhMuc: async () => DM(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0], moCauNoi: cau.mo, chayPs: ps.chay,
      });

      comMay = [];
      const eKhong = await loiCua(() => ud.dongBoMotNut());
      ok('Máy chưa có cổng COM nào → "Máy tính chưa thấy dây cân", không mở cổng nào',
        eKhong instanceof LoiDongBo && /chưa thấy dây cân/.test(eKhong.message) && cau.lan.length === 0, eKhong?.message);
      comMay = [['COM5', 'Standard Serial over Bluetooth link (COM5)']];
      const eBt = await loiCua(() => ud.dongBoMotNut());
      ok('Chỉ có cổng Bluetooth → vẫn "chưa thấy dây cân", chi tiết kể cổng đó, không thử nó',
        eBt instanceof LoiDongBo && /chưa thấy dây cân/.test(eBt.message) && /Bluetooth/.test(eBt.chiTiet ?? '') && cau.lan.length === 0, eBt?.message);
      comMay = COM_MAY;

      can.hong = { loai: 'im-lang' };
      const eIm = await loiCua(() => ud.dongBoMotNut());
      ok('Cân không ở Prog → 4 → 3 → "Cân không trả lời qua dây (đã thử COM3, COM1)", chỉ cách làm; chi tiết từng cổng; chưa ghi gì',
        eIm instanceof LoiDongBo && /Cân không trả lời qua dây \(đã thử COM3, COM1\)/.test(eIm.message) && /Prog → 4 → 3/.test(eIm.message)
        && /COM3: /.test(eIm.chiTiet ?? '') && /COM1: /.test(eIm.chiTiet ?? '') && can.khoi.length === 0 && !ud.coFileGoc(), eIm?.message);
      can.hong = null;

      cau.ban.add('COM3');
      const eBan = await loiCua(() => ud.dongBoMotNut());
      ok('Cổng dây đang bị chương trình khác dùng → nói tắt chương trình đó (Beeftown Cân…), chưa ghi gì',
        eBan instanceof LoiDongBo && /Cổng COM3 đang bị chương trình khác dùng/.test(eBan.message) && /Beeftown Cân/.test(eBan.message)
        && can.khoi.length === 0, eBan?.message);
      cau.ban.clear();

      // Cân thôi nghe dây sau khi đã đọc (có người bấm cân): chưa gửi gì.
      const eGiua = await loiCua(() => ud.dongBoMotNut(b => { if (b === 'gui') can.hong = { loai: 'im-lang' }; }));
      ok('Cân thôi nghe dây lúc gửi → "Cân thôi nghe dây lúc gửi xuống cân…", không khối nào xuống cân',
        eGiua instanceof LoiDongBo && /Cân thôi nghe dây lúc gửi xuống cân/.test(eGiua.message) && can.khoi.length === 0
        && pluCua(can, 1).includes('\t845,0\t'), eGiua?.message);
      can.hong = null;

      // Cân nhận, qua hàng rào, mà không lưu → đọc lại lệch.
      can.chanGhi = () => {};
      const eLech = await loiCua(() => ud.dongBoMotNut());
      ok('Đọc lại thấy cân chưa nhận → câu ngắn "chưa nhận đủ… bấm Đồng bộ lại", chi tiết là câu so từng hàng',
        eLech instanceof LoiDongBo && /cân chưa nhận đủ/.test(eLech.message) && /PLU 1/.test(eLech.chiTiet ?? ''), eLech?.message);
      can.chanGhi = null;
      const kqLai = await ud.dongBoMotNut();
      ok('Bấm lại sau lần cân chưa nhận → đọc cân lại từ đầu, gửi được, đọc lại khớp', kqLai.xacNhan && pluCua(can, 1).includes('\t850,0\t'),
        JSON.stringify(kqLai));

      // Gửi được mà đọc lại hỏng (cân đóng kết nối giữa lúc trả danh sách hàng).
      const can2 = await canMoi();
      const ud2 = new UngDung(ddMoi(), {
        danhMuc: async () => DM(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0], moCauNoi: cauNoi(can2).mo, chayPs: ps.chay,
      });
      const kqKhongDoc = await ud2.dongBoMotNut(b => { if (b === 'gui') can2.hong = { loai: 'dong-giua-chung', khi: 'PLU' }; });
      ok('Gửi xong mà chưa đọc lại được → khung vàng (xacNhan false) "chưa đọc lại được cân… bấm Đồng bộ lần nữa để kiểm"',
        !kqKhongDoc.xacNhan && kqKhongDoc.soHangGui === 2 && /chưa đọc lại được cân/.test(kqKhongDoc.cau), JSON.stringify(kqKhongDoc));
      can2.hong = null;
      const kqKiem = await ud2.dongBoMotNut();
      ok('Bấm lần nữa → đọc cả cân: cân đã có giá mới → "đã khớp", không gửi lại', kqKiem.xacNhan && kqKiem.soHangGui === 0, JSON.stringify(kqKiem));
      ud2.dongNen();

      // Mất mạng: không đọc được kho → báo ngay, chưa đụng cân (không hỏi cổng COM, không mở dây).
      const psMoi = psCom(() => COM_MAY);
      const cauMoi = cauNoi(can);
      const udMang = new UngDung(ddMoi(), {
        fetch: (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch,
        mang: [], mac: async () => null, tuyHaiChieu: NHANH, moCauNoi: cauMoi.mo, chayPs: psMoi.chay,
      });
      udMang.luuCauHinh({ diaChiKho: 'http://127.0.0.1:1' });
      const eMang = await loiCua(() => udMang.dongBoMotNut());
      ok('Mất mạng → "Không đọc được kho Beeftown… Chưa đụng tới cân", không hỏi cổng COM, không mở dây',
        eMang instanceof LoiDongBo && /Không đọc được kho Beeftown/.test(eMang.message) && /Chưa đụng tới cân/.test(eMang.message)
        && psMoi.soLan === 0 && cauMoi.lan.length === 0, eMang?.message);
      udMang.dongNen();
      ud.dongNen();
    }

    console.log('6n3 · 2.19 — máy chủ của chương trình một nút');
    {
      const can = await canMoi();
      const ud = new UngDung(ddMoi(), {
        danhMuc: async () => DM(), mang: [], mac: async () => null, tuyHaiChieu: { ...NHANH, choMs: 1500 }, choXacNhanMs: [0],
        moCauNoi: cauNoi(can).mo, chayPs: ps.chay,
      });
      let nhip = 0, dong = 0, xong = 0;
      const { mayChu, dangDongBo } = moMayChuMotNut(ud, {
        ma: 'ma-thu', phienBan: '9.9.9', khiCoNhip: () => { nhip++; }, khiDong: () => { dong++; }, khiXongDongBo: () => { xong++; },
      });
      const goc = `http://127.0.0.1:${mayChu.port}`;
      const api = async (d: string, than?: unknown) =>
        await (await fetch(`${goc}${d}?t=ma-thu`, { method: 'POST', body: JSON.stringify(than ?? {}), headers: { 'Content-Type': 'application/json' } })).json() as Record<string, any>;
      ok('Thiếu / sai mã bí mật → 403', (await fetch(`${goc}/api/trang-thai`, { method: 'POST' })).status === 403
        && (await fetch(`${goc}/?t=sai`)).status === 403);
      const trang = await (await fetch(`${goc}/?t=ma-thu`)).text();
      ok('Trang một nút: đăng nhập, ba bước (Prog → 4 → 3), một nút Đồng bộ cân — không thẻ, không cài đặt',
        trang.includes('id="nut-dong-bo"') && trang.includes('id="form-dang-nhap"') && trang.includes('<kbd>Prog</kbd> → <kbd>4</kbd> → <kbd>3</kbd>')
        && !/cài đặt|class="the-tab"|Tự gửi/i.test(trang.replace(/<!--[\s\S]*?-->/g, '')));
      ok('Việc chỉ gọi bằng POST', (await fetch(`${goc}/api/trang-thai?t=ma-thu`)).status === 405);
      const tt = await api('/api/trang-thai');
      ok('Trạng thái: phiên bản, người đăng nhập (tên, chi nhánh), chưa đồng bộ lần nào',
        tt.ok && tt.phienBan === '9.9.9' && tt.nguoi?.hoTen === 'Kiểm thử' && tt.nguoi?.chiNhanh === 'Chi nhánh thử' && tt.dongBo?.dangChay === false
        && tt.dongBo?.cuoi === null && nhip > 0, JSON.stringify(tt));

      const lan1 = api('/api/dong-bo');
      let thayChay = false, buoc: string | null = null;
      for (let i = 0; i < 200 && !thayChay; i++) {
        const t = await api('/api/tien-do');
        if (t.dangChay && t.buoc) { thayChay = true; buoc = t.buoc; }
        else await Bun.sleep(5);
      }
      const lan2 = await api('/api/dong-bo');
      const dx = await api('/api/dang-xuat');
      ok('Đang đồng bộ: /api/tien-do có bước đang làm; bấm lần hai → "Đang đồng bộ rồi"; đăng xuất bị chặn tới khi xong',
        thayChay && !!buoc && dangDongBo() === true && !lan2.ok && /Đang đồng bộ rồi/.test(lan2.loi) && !dx.ok, JSON.stringify({ buoc, lan2, dx }));
      const kq = await lan1;
      const sau = await api('/api/tien-do');
      ok('Đồng bộ qua máy chủ: kết quả như dongBoMotNut; xong thì hết đang chạy, nhớ lần cuối, báo khiXongDongBo',
        kq.ok && kq.xacNhan === true && kq.com === 'COM3' && !sau.dangChay && sau.cuoi?.ok === true && sau.cuoi?.kq?.com === 'COM3' && xong === 1,
        JSON.stringify({ kq, sau }));

      can.hong = { loai: 'im-lang' };
      const hongKq = await api('/api/dong-bo');
      const sauHong = await api('/api/tien-do');
      ok('Lỗi qua máy chủ: { ok: false, loi, chiTiet } — chi tiết từng cổng; lần cuối nhớ lỗi',
        !hongKq.ok && /Cân không trả lời qua dây/.test(hongKq.loi) && /COM3: /.test(hongKq.chiTiet ?? '') && sauHong.cuoi?.ok === false
        && /COM3: /.test(sauHong.cuoi?.chiTiet ?? ''), JSON.stringify(hongKq));
      can.hong = null;
      const d = await api('/api/dong');
      ok('Trang báo đóng → khiDong', d.ok && dong === 1);
      mayChu.stop(true);
      ud.dongNen();
    }

    console.log('6n4 · 2.19 — src/mot-nut.ts chạy thật: thư mục riêng, đóng cửa sổ thì tắt');
    {
      const tamMain = fs.mkdtempSync(path.join(os.tmpdir(), 'beeftown-mot-nut-main-'));
      const appData = path.join(tamMain, 'appdata');
      // Địa chỉ kho 127.0.0.1:1 (không có gì nghe): kiểm thử không gọi https://beeftown.vn thật.
      fs.mkdirSync(path.join(appData, 'BeeftownDongBoCan'), { recursive: true });
      fs.writeFileSync(path.join(appData, 'BeeftownDongBoCan', 'cau-hinh.json'),
        JSON.stringify({ ipCan: '127.0.0.1', congCan: 1, diaChiKho: 'http://127.0.0.1:1' }));
      // Có test/chan-mang-that.ts (PR #238) thì tiến trình con cũng chặn nối ra mạng thật.
      const chan = path.join(import.meta.dir, 'chan-mang-that.ts');
      const p = Bun.spawn([process.execPath, ...(fs.existsSync(chan) ? ['--preload', chan] : []),
        path.join(import.meta.dir, '..', 'src', 'mot-nut.ts'), '--khong-mo'], {
        env: { ...process.env, APPDATA: appData, HOME: tamMain, USERPROFILE: tamMain, BEEFTOWN_CAN_DU_LIEU: path.join(tamMain, 'du-lieu'),
               BEEFTOWN_PHIEN_BAN_DONG_GOI: '' },
        stdout: 'pipe', stderr: 'pipe',
      });
      try {
        const doc = p.stdout.getReader();
        let chu = '';
        const hen = Date.now() + 20_000;
        while (!/Mở: (\S+)/.test(chu) && Date.now() < hen) { const { value, done } = await doc.read(); if (done) break; chu += new TextDecoder().decode(value); }
        const duong = /Mở: (\S+)/.exec(chu)?.[1] ?? '';
        ok('mot-nut.ts in ra đường dẫn 127.0.0.1 có mã bí mật', /^http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]{36}$/.test(duong), duong || chu);
        const u = new URL(duong || 'http://127.0.0.1:1/');
        const ma = u.searchParams.get('t');
        const api = async (d: string) => await (await fetch(`${u.origin}${d}?t=${ma}`, { method: 'POST' })).json() as Record<string, any>;
        ok('Trang mở được', (await fetch(duong)).status === 200);
        const tt = await api('/api/trang-thai');
        ok('Chưa đăng nhập: trạng thái không có người, báo không đọc được kho (127.0.0.1:1); phiên bản "chạy thử" khi chưa đóng gói',
          tt.ok && tt.nguoi === null && /127\.0\.0\.1:1/.test(tt.loiKho ?? '') && tt.phienBan === 'chạy thử', JSON.stringify(tt));
        const dangChay = path.join(appData, 'BeeftownDongBoCan', 'dang-chay.json');
        ok('Thư mục riêng %APPDATA%\\BeeftownDongBoCan (dang-chay.json ở đó), không đụng thư mục của Beeftown Cân',
          fs.existsSync(dangChay) && !fs.existsSync(path.join(appData, 'BeeftownCan')));
        const d = await api('/api/dong');
        ok('Đóng cửa sổ → chương trình tự tắt', d.ok && await Promise.race([p.exited.then(() => true), Bun.sleep(8000).then(() => false)]));
      } finally {
        p.kill();
        fs.rmSync(tamMain, { recursive: true, force: true });
      }
    }

    console.log('6n5 · 2.19 — thư mục, đóng gói, workflow, tài liệu');
    {
      const cu = { APPDATA: process.env.APPDATA, DL: process.env.BEEFTOWN_CAN_DU_LIEU };
      process.env.APPDATA = path.join(tam, 'ad');
      delete process.env.BEEFTOWN_CAN_DU_LIEU;
      const dd = duongDanMotNut();
      process.env.BEEFTOWN_CAN_DU_LIEU = path.join(tam, 'dl');
      const ddDl = duongDanMotNut();
      if (cu.APPDATA === undefined) delete process.env.APPDATA; else process.env.APPDATA = cu.APPDATA;
      if (cu.DL === undefined) delete process.env.BEEFTOWN_CAN_DU_LIEU; else process.env.BEEFTOWN_CAN_DU_LIEU = cu.DL;
      ok('duongDanMotNut: %APPDATA%\\BeeftownDongBoCan, dữ liệu ở du-lieu bên trong (không ở Tài liệu); BEEFTOWN_CAN_DU_LIEU đặt thẳng thư mục dữ liệu',
        dd.cauHinh === path.join(tam, 'ad', 'BeeftownDongBoCan') && dd.duLieu === path.join(tam, 'ad', 'BeeftownDongBoCan', 'du-lieu')
        && ddDl.duLieu === path.resolve(path.join(tam, 'dl')), JSON.stringify([dd, ddDl]));

      const goc = path.join(import.meta.dir, '..');
      const doc = (f: string) => fs.readFileSync(path.join(goc, f), 'utf8');
      const motNut = doc('src/mot-nut.ts');
      ok('mot-nut.ts: UngDung với duongDanMotNut; không tự gửi, không nhịp cân, không báo kho, không cập nhật; không tắt giữa lúc đồng bộ',
        /new UngDung\(duongDanMotNut\(\)\)/.test(motNut) && !/tuGuiMotLan|nhipCan|baoKhoMotLan|khoDoiO|capNhatUdp|capNhat:/.test(motNut)
        && /if \(dangDongBo\(\)\) \{ tatKhiXong = true; return; \}/.test(motNut));
      const dg = doc('scripts/dong-goi.ts');
      ok('Đóng gói: thêm BeeftownDongBoCan.exe từ src/mot-nut.ts, gắn PHIEN_BAN của main.ts (--define)',
        /dongGoi\('main\.ts', 'BeeftownCan\.exe'/.test(dg) && /dongGoi\('mot-nut\.ts', 'BeeftownDongBoCan\.exe'/.test(dg)
        && /process\.env\.BEEFTOWN_PHIEN_BAN_DONG_GOI=/.test(dg) && /const PHIEN_BAN = '\(\\d\+\\\.\\d\+\\\.\\d\+\)';/.test(dg));
      const wf = fs.readFileSync(path.join(goc, '..', '.github', 'workflows', 'dong-goi-can.yml'), 'utf8');
      ok('Workflow: kiểm cả BeeftownDongBoCan.exe là file Windows dạng cửa sổ, artifact có cả hai file, Release thêm BeeftownDongBoCan-<bản>.zip',
        /for EXE in BeeftownCan\.exe BeeftownDongBoCan\.exe/.test(wf) && /can-app\/dist\/BeeftownDongBoCan\.exe/.test(wf)
        && /TEN_MOT_NUT="BeeftownDongBoCan-\$PHIEN_BAN"/.test(wf) && /gh release create "can-v\$PHIEN_BAN" "\$\{TEP\[@\]\}"/.test(wf));
      const rd = doc('README.md');
      ok('README: mục "Bản 2.19" (chương trình một nút, chưa thử đọc / ghi qua dây trên cân thật, cách thử ở quán)',
        /## Bản 2\.19 — Beeftown Đồng bộ cân/.test(rd) && /Thử ở quán \(2\.19\)/.test(rd) && rd.includes('BeeftownDongBoCan.exe'));
      ok('Bản đồ can-app/CLAUDE.md có ba file mới', ['src/mot-nut.ts', 'src/may-chu-mot-nut.ts', 'src/mot-nut.html'].every(f => doc('CLAUDE.md').includes(f)));
    }

    console.log('6n6 · 2.20.1 — một nút qua cầu nối giữ cổng như Windows (thấy ở quán 09/12: đọc xong, gửi báo cổng bận)');
    {
      // Cầu nối giả là tiến trình thật giữ "cổng" bằng file khoá: đóng xong còn giữ cổng 1 giây như cầu nối PowerShell thật.
      const khoa = path.join(tam, 'khoa-COM3');
      const taoCau = (can: CanGia, com: string) => chayBun(CAU_NOI_KHOA, { KHOA: khoa, COM: com, CONG: String(can.cong), THA_MS: '1000' });
      const ud = (moCauNoi: MoCauNoi) => new UngDung(ddMoi(), {
        danhMuc: async () => DM(), mang: [], mac: async () => null, tuyHaiChieu: NHANH, choXacNhanMs: [0],
        moCauNoi, chayPs: ps.chay, gui: async () => { throw new Error('không được gửi qua 33571'); },
      });
      comMay = [['COM3', 'Prolific PL2303GT USB Serial COM Port (COM3)']];

      const canCu = await canMoi();
      const eCu = await loiCua(() => ud(async (com) => moCauNoiTienTrinh(com, taoCau(canCu, com))).dongBoMotNut());
      ok('HỒI QUY 09/12 (cách mở cổng của 2.20.0): đọc cân xong, bước gửi báo "Cổng COM3 đang bị chương trình khác dùng", chưa ghi gì xuống cân',
        !!eCu && /Cổng COM3 đang bị chương trình khác dùng/.test(eCu.message) && canCu.khoi.length === 0
        && canCu.yeuCau.includes('UPL\tPLU\t'), eCu?.message);
      ok('… cổng được thả sau đó', await choThaKhoa(khoa));

      const canMoiCau = await canMoi();
      const t0 = Date.now();
      const kq = await ud(async (com) => moCauNoiChoCong(com, taoCau(canMoiCau, com))).dongBoMotNut();
      ok('2.20.1: cùng cầu nối giữ cổng đó → chờ cổng được thả giữa đọc, gửi và đọc lại; gửi 1 mới, 1 đổi, cân đọc lại khớp',
        kq.xacNhan && kq.them === 1 && kq.sua === 1 && /Xong: đã gửi 1 hàng mới, 1 hàng đổi, cân đọc lại khớp kho/.test(kq.cau)
        && canMoiCau.du.phan.PLU.some(d => d.includes('\t10002\t')), `${JSON.stringify(kq)} · ${Date.now() - t0} ms`);
      ok('… cổng được thả sau khi xong', await choThaKhoa(khoa));
      comMay = COM_MAY;
    }
  } finally {
    for (const c of cacCan) await c.dong();
    fs.rmSync(tam, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  // Chạy riêng file này: có test/chan-mang-that.ts (PR #238) thì nạp trước khi thử — chặn nối ra mạng thật.
  const chan = path.join(import.meta.dir, 'chan-mang-that.ts');
  if (fs.existsSync(chan)) await import(chan);
  let dat = 0, hong = 0;
  const ok: Ok = (ten, dk, ct) => { if (dk) { dat++; console.log('  ✓ ' + ten); } else { hong++; console.log('  ✗ ' + ten + (ct ? '\n      ' + ct : '')); } };
  const KHUON = 'PLU\t{1}\t{2}\t\t1\t{5}\t0,0\t0,0\t0\t0\t0\t0\t0\t0\t9\t{15}\t\t\t\t\t\t\t\t0\t0\t0\t0\t0\t0\t0\t0\t0\t0\t0\t0\t0,0\t0,0\t0\t127\t0,0\t0,0\t0,0\t0\t127\t0,0\t0,0\t0,0\t0\t127\t0,0\t0,0\t0,0\t0\t127\t0,0\t0,0\t0,0\t0\t0\t0\t0\t0\t0\t0\tx\t0\t0\t0\t';
  const plu = (so: number, ma: string, gia: string, ten: string) =>
    KHUON.replace('{1}', String(so)).replace('{2}', ma).replace('{5}', gia).replace('{15}', ten);
  const fileCan = (dong: string[]) => new TextEncoder().encode(['ECS\tVER\tV3.14E8\t', '', 'DWL\tPLU\t', ...dong, 'END\tPLU\t', '',
    'DWL\tTMS\t', 'TMS\t0\t28\t', 'TMS\t202\t3\t', 'END\tTMS\t', '', 'END\tECS\t', ''].join('\r\n'));
  await thuMotNut(ok, { fileCan, plu });
  console.log(hong ? `${hong} KIỂM TRA HỎNG / ${dat + hong}` : `TẤT CẢ ${dat} KIỂM TRA ĐỀU ĐẠT`);
  process.exit(hong ? 1 : 0);
}
