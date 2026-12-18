/**
 * BEEFTOWN CRM — Kiểm thử: ca trưa không bắt buộc (0131, quán tạm nghỉ trưa từ 07/12/2026)
 * ========================================================================================
 *
 *     node test/test-dat-ban-ca-trua.mjs
 *
 * Từ 07/12/2026 Beeftown tạm đóng ca trưa, chỉ mở 17:00–23:00 mỗi ngày, chưa biết ngày mở lại (mở lại thì 11:00–14:00).
 * Trước 0131 hai cột trưa của chi_nhanh là NOT NULL, nên đặt bàn, bot Messenger, chân trang và giờ khai cho Google vẫn
 * mời khách tới buổi trưa. Kiểm (mỗi kiểm tra "KHÔNG TRƯA" đỏ trước 0131):
 *   0. cấu trúc: hai cột trưa nhận null, hai cột tối vẫn NOT NULL; dữ liệu không đổi (ca trưa vẫn còn sau migration);
 *   1. ràng buộc chi_nhanh_gio_trua_hop_le: cả hai null được; một đầu null, đóng ≤ mở bị chặn;
 *   2. database khi không mở ca trưa: lich_trong_theo_ma (form /dat-ban, bot Messenger) chỉ còn 12 khung tối;
 *      chi_nhanh_cong_khai trả null hai mốc trưa; web dựng "Mở cửa mỗi ngày: 17:00–23:00" vi/en/ko và JSON-LD một khung;
 *      khách đặt giờ tối vẫn được;
 *   3. màn Cài đặt (lib/cai-dat.ts) trên database thật: ô "Không mở ca trưa" ghi null cả hai cột (bỏ qua chữ còn trong ô
 *      trưa); thiếu giờ trưa mà không chọn ô → câu truaThieu vi/en, không ghi; bỏ chọn → ca trưa về lại; bấm hai lần →
 *      cùng trạng thái; quản lý, nhân sự đã nghỉ, tài khoản không có nhan_su bị từ chối, không bao giờ nhận "đã lưu";
 *   4. mất mạng khi ghi "Không mở ca trưa" → không báo đã lưu.
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dungDatabase, taoBoDem, taoClientPg, UID } from './kho-chung.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LIB = join(__dirname, '..', '..', 'web', 'src', 'lib');
const nap = f => import(pathToFileURL(join(LIB, f)).href);
const CD = await nap('cai-dat.ts');
const { khungGioCongBo, cauGioMoCua, gioMoCuaJsonLd } = await nap('gio-mo-cua.ts');
const { CAU_MAT_MANG_GHI } = await nap('qua-tai.ts');

const { ok, nhom, ketThuc } = taoBoDem('BEEFTOWN CRM — CA TRƯA KHÔNG BẮT BUỘC (0131)');
const { db, cnA, duoi, duoiAnon } = await dungDatabase();
const clientCua = await taoClientPg({ db, duoi, duoiAnon });

const mot = async (sql, p = []) => (await db.query(sql, p)).rows[0];
const ngayThu = async n => (await mot(`select (hom_nay_vn() + $1::int)::text as d`, [n])).d;
const dongQ1 = () => mot(`select trua_bat_dau::text as tb, trua_ket_thuc::text as tk, toi_bat_dau::text as ob, toi_ket_thuc::text as ok
                            from chi_nhanh where id = $1`, [cnA.id]);
/** Câu lệnh phải bị database từ chối: trả mã lỗi, không ném. */
const loiCua = async (sql, p = []) => { try { await db.query(sql, p); return null; } catch (e) { return e.code ?? e.message; } };

const GIO = { trua_bat_dau: '11:00', trua_ket_thuc: '14:00', toi_bat_dau: '17:00', toi_ket_thuc: '23:00' };
const formGio = (gio = GIO, khongTrua = false) => {
  const f = new FormData();
  f.set('viec', 'chi_nhanh');
  for (const [k, v] of Object.entries(gio)) f.set(k, v);
  if (khongTrua) f.set('khong_trua', 'co');
  return f;
};

/** Lịch như web và bot Messenger đọc (anon). */
async function lich(ngay) {
  const r = await duoiAnon(`select * from lich_trong_theo_ma('q1', $1::date)`, [ngay]);
  if (r.loi) throw new Error(r.loi);
  return r.rows.map(k => ({ ...k, gio: String(k.gio).slice(0, 5) }));
}

// ===========================================================================
await nhom('0 · CẤU TRÚC — hai cột trưa nhận null, ca tối vẫn bắt buộc, dữ liệu không đổi', async () => {
  const { rows } = await db.query(`select column_name, is_nullable from information_schema.columns
                                    where table_schema = 'public' and table_name = 'chi_nhanh' and column_name ~ '^(trua|toi)_'
                                    order by column_name`);
  const nul = Object.fromEntries(rows.map(r => [r.column_name, r.is_nullable]));
  ok('KHÔNG TRƯA: trua_bat_dau, trua_ket_thuc nhận null', nul.trua_bat_dau === 'YES' && nul.trua_ket_thuc === 'YES', JSON.stringify(nul));
  ok('toi_bat_dau, toi_ket_thuc vẫn NOT NULL (quán luôn có ít nhất ca tối)', nul.toi_bat_dau === 'NO' && nul.toi_ket_thuc === 'NO', JSON.stringify(nul));
  const { n } = await mot(`select count(*)::int as n from pg_constraint where conrelid = 'chi_nhanh'::regclass and conname = 'chi_nhanh_gio_trua_hop_le'`);
  ok('Ràng buộc giữ tên chi_nhanh_gio_trua_hop_le, đúng một cái', n === 1, `${n}`);
  const d = await dongQ1();
  ok('Migration không đổi dữ liệu: chi nhánh vẫn có ca trưa (mặc định 11:00–14:00)', d.tb === '11:00:00' && d.tk === '14:00:00', JSON.stringify(d));
  const { mac } = await mot(`select string_agg(column_name || '=' || column_default, ' ' order by column_name) as mac
                               from information_schema.columns
                              where table_schema = 'public' and table_name = 'chi_nhanh' and column_name like 'trua_%'`);
  ok('Mặc định của cột không đổi (11:00, 14:00): chi nhánh mới không ghi giờ trưa vẫn có ca trưa',
     /trua_bat_dau='11:00:00'/.test(mac) && /trua_ket_thuc='14:00:00'/.test(mac), mac);
});

// ===========================================================================
await nhom('1 · RÀNG BUỘC — cả hai null, hoặc cả hai có giờ và đóng sau mở', async () => {
  await db.query(`update chi_nhanh set toi_bat_dau = '17:00', toi_ket_thuc = '23:00' where id = $1`, [cnA.id]);
  ok('KHÔNG TRƯA: cả hai null → database nhận',
     (await loiCua(`update chi_nhanh set trua_bat_dau = null, trua_ket_thuc = null where id = $1`, [cnA.id])) === null);
  ok('Chỉ giờ mở có, giờ đóng null → bị chặn (check_violation)',
     (await loiCua(`update chi_nhanh set trua_bat_dau = '11:00', trua_ket_thuc = null where id = $1`, [cnA.id])) === '23514');
  ok('Chỉ giờ đóng có, giờ mở null → bị chặn',
     (await loiCua(`update chi_nhanh set trua_bat_dau = null, trua_ket_thuc = '14:00' where id = $1`, [cnA.id])) === '23514');
  ok('Đóng trước mở (14:00–11:00) vẫn bị chặn như trước 0131',
     (await loiCua(`update chi_nhanh set trua_bat_dau = '14:00', trua_ket_thuc = '11:00' where id = $1`, [cnA.id])) === '23514');
  ok('Đóng bằng mở (11:00–11:00) vẫn bị chặn',
     (await loiCua(`update chi_nhanh set trua_bat_dau = '11:00', trua_ket_thuc = '11:00' where id = $1`, [cnA.id])) === '23514');
  ok('Ca tối null vẫn bị chặn (not_null_violation)',
     (await loiCua(`update chi_nhanh set toi_bat_dau = null where id = $1`, [cnA.id])) === '23502');
  ok('Có lại ca trưa 11:00–14:00 → database nhận',
     (await loiCua(`update chi_nhanh set trua_bat_dau = '11:00', trua_ket_thuc = '14:00' where id = $1`, [cnA.id])) === null);
  const d = await dongQ1();
  ok('Câu bị chặn không để lại gì: dòng q1 đúng 11:00–14:00 / 17:00–23:00',
     d.tb === '11:00:00' && d.tk === '14:00:00' && d.ob === '17:00:00' && d.ok === '23:00:00', JSON.stringify(d));
});

// ===========================================================================
await nhom('2 · KHÔNG MỞ CA TRƯA — lịch đặt bàn, giờ công khai, giờ trên trang', async () => {
  const ngay = await ngayThu(2);
  const coTrua = await lich(ngay);
  ok('Tiền đề: có ca trưa → 18 khung (6 trưa, 12 tối)', coTrua.length === 18 && coTrua.filter(k => k.buoi === 'trua').length === 6,
     coTrua.map(k => k.gio).join(' '));

  await db.query(`update chi_nhanh set trua_bat_dau = null, trua_ket_thuc = null where id = $1`, [cnA.id]);
  const ks = await lich(ngay);
  const TOI = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];
  ok('KHÔNG TRƯA: lich_trong_theo_ma (form /dat-ban, bot Messenger) chỉ còn 12 khung tối 17:00…22:30, không khung trưa nào',
     JSON.stringify(ks.map(k => k.gio)) === JSON.stringify(TOI) && ks.every(k => k.buoi === 'toi' && k.con_cho === true),
     ks.map(k => `${k.gio}/${k.buoi}`).join(' '));
  const { rows: kg } = await db.query(`select gio::text, buoi from khung_gio_trong_ngay($1)`, [cnA.id]);
  ok('KHÔNG TRƯA: khung_gio_trong_ngay (0004, thân không đổi) không ném lỗi, không sinh khung trưa',
     kg.length === 12 && kg.every(k => k.buoi === 'toi'), kg.map(k => k.gio).join(' '));

  // Đặt giờ tối vẫn được — như khách gửi từ /dat-ban (anon).
  const r = await duoiAnon(`select * from tao_dat_ban(p_chi_nhanh_ma => 'q1', p_sdt => '0912700001', p_ho_ten => 'Khách Tối',
                               p_ngay => $1::date, p_gio => '19:00'::time, p_so_khach => 2::smallint)`, [ngay]);
  ok('Không mở ca trưa: khách đặt 19:00 vẫn được ghi, có mã', !r.loi && !!r.rows[0]?.ma_dat_ban, r.loi ?? '');

  // Giờ công khai: cần công tắc gio_phuc_vu_da_chot — màn Cài đặt tự bật khi chủ lưu giờ.
  const kq = await CD.luuChiNhanh(clientCua(UID.chu), formGio(GIO, true), await CD.docChiNhanh(clientCua(UID.chu)), 'vi');
  ok('Tiền đề: chủ lưu "Không mở ca trưa" → đã lưu, giờ lên trang', kq.ok === true, JSON.stringify(kq));
  const cg = await duoiAnon(`select * from chi_nhanh_cong_khai()`);
  const q1 = cg.rows?.find(x => x.ma === 'q1');
  ok('KHÔNG TRƯA: chi_nhanh_cong_khai (anon) trả gio_da_chot, hai mốc trưa null, tối 17:00–23:00',
     q1?.gio_da_chot === true && q1.trua_bat_dau === null && q1.trua_ket_thuc === null
     && String(q1.toi_bat_dau).startsWith('17:00') && String(q1.toi_ket_thuc).startsWith('23:00'), JSON.stringify(q1));

  const khung = khungGioCongBo({ gio_phuc_vu_da_chot: true }, q1);
  const MONG = { vi: 'Mở cửa mỗi ngày: 17:00–23:00', en: 'Open every day: 17:00–23:00', ko: '매일 영업: 17:00–23:00' };
  for (const nn of ['vi', 'en', 'ko']) {
    ok(`KHÔNG TRƯA [${nn}]: chân trang, khối Tầng 3 in «${MONG[nn]}»`, cauGioMoCua(khung, nn) === MONG[nn], cauGioMoCua(khung, nn));
  }
  const ld = gioMoCuaJsonLd(khung);
  ok('KHÔNG TRƯA: JSON-LD khai đúng một khung 17:00–23:00 (Google không còn thấy giờ trưa)',
     ld.length === 1 && ld[0].opens === '17:00' && ld[0].closes === '23:00', JSON.stringify(ld));
});

// ===========================================================================
await nhom('3 · MÀN CÀI ĐẶT — ô "Không mở ca trưa", bật lại ca trưa, quyền, bấm hai lần', async () => {
  const chu = clientCua(UID.chu);
  await db.query(`update chi_nhanh set trua_bat_dau = '11:00', trua_ket_thuc = '14:00' where id = $1`, [cnA.id]);
  let cn = await CD.docChiNhanh(chu);

  // Chủ chọn ô — hai ô trưa vẫn còn chữ 11:00 / 14:00 (trang điền sẵn) nhưng bị bỏ qua.
  const kq = await CD.luuChiNhanh(chu, formGio(GIO, true), cn, 'vi');
  let d = await dongQ1();
  ok('KHÔNG TRƯA: chủ chọn "Không mở ca trưa" → "Đã lưu giờ mở cửa…", hai cột trưa null, tối giữ 17:00–23:00',
     kq.ok === true && /^Đã lưu giờ mở cửa/.test(kq.cau) && d.tb === null && d.tk === null && d.ob === '17:00:00' && d.ok === '23:00:00',
     JSON.stringify([kq, d]));
  cn = await CD.docChiNhanh(chu);
  ok('docChiNhanh trả null cho hai cột trưa (trang dựng ô đã chọn từ đó)', cn?.trua_bat_dau === null && cn?.trua_ket_thuc === null, JSON.stringify(cn));
  const lai = await CD.luuChiNhanh(chu, formGio(GIO, true), cn, 'vi');
  d = await dongQ1();
  ok('Bấm hai lần (F5) → vẫn "đã lưu", cùng trạng thái', lai.ok === true && d.tb === null && d.tk === null, JSON.stringify(lai));
  const oTrong = await CD.luuChiNhanh(chu, formGio({ ...GIO, trua_bat_dau: '', trua_ket_thuc: '' }, true), cn, 'en');
  ok('Chọn ô, để trống hai ô trưa → vẫn lưu được (câu tiếng Anh)', oTrong.ok === true && /^Opening hours saved/.test(oTrong.cau), JSON.stringify(oTrong));

  // Không chọn ô mà thiếu giờ trưa: câu rõ, không ghi.
  for (const [ten, gio] of [['để trống cả hai', { ...GIO, trua_bat_dau: '', trua_ket_thuc: '' }], ['thiếu giờ đóng', { ...GIO, trua_ket_thuc: '' }]]) {
    const vi = await CD.luuChiNhanh(chu, formGio(gio), cn, 'vi');
    const en = await CD.luuChiNhanh(chu, formGio(gio), cn, 'en');
    ok(`Không chọn ô, ${ten} → câu "Điền đủ … hoặc chọn Không mở ca trưa" vi/en, không ghi`,
       vi.ok === false && vi.cau === 'Điền đủ giờ mở và giờ đóng ca trưa, hoặc chọn "Không mở ca trưa".'
       && en.ok === false && en.cau === 'Fill in both lunch times, or tick "No lunch shift".'
       && (await dongQ1()).tb === null, JSON.stringify([vi, en]));
  }
  const sai = await CD.luuChiNhanh(chu, formGio({ ...GIO, trua_bat_dau: '14:00', trua_ket_thuc: '11:00' }), cn, 'vi');
  ok('Không chọn ô, trưa đóng trước mở → câu cũ "Giờ đóng trưa phải sau giờ mở trưa.", không ghi',
     sai.ok === false && sai.cau === 'Giờ đóng trưa phải sau giờ mở trưa.' && (await dongQ1()).tb === null, JSON.stringify(sai));

  for (const [ten, uid] of [['Quản lý', UID.qlA], ['Nhân sự đã nghỉ', UID.nghiViec], ['Tài khoản không có dòng nhan_su', null]]) {
    const r = await CD.luuChiNhanh(clientCua(uid), formGio(GIO), cn, 'vi');
    ok(`${ten} bật lại ca trưa → bị từ chối, KHÔNG nói "đã lưu", ca trưa vẫn đóng`, r.ok === false && !/Đã lưu/.test(r.cau)
       && (await dongQ1()).tb === null, JSON.stringify(r));
  }
  await db.query(`update chi_nhanh set trua_bat_dau = '11:00', trua_ket_thuc = '14:00' where id = $1`, [cnA.id]);
  for (const [ten, uid] of [['Quản lý', UID.qlA], ['Nhân sự đã nghỉ', UID.nghiViec], ['Tài khoản không có dòng nhan_su', null]]) {
    const r = await CD.luuChiNhanh(clientCua(uid), formGio(GIO, true), cn, 'vi');
    ok(`${ten} chọn "Không mở ca trưa" → bị từ chối, ca trưa vẫn mở`, r.ok === false && !/Đã lưu/.test(r.cau)
       && (await dongQ1()).tb === '11:00:00', JSON.stringify(r));
  }
  await CD.luuChiNhanh(chu, formGio(GIO, true), cn, 'vi');

  // Mở lại ca trưa: bỏ chọn ô, lưu với giờ trong hai ô.
  const moLai = await CD.luuChiNhanh(chu, formGio(GIO), await CD.docChiNhanh(chu), 'vi');
  d = await dongQ1();
  ok('Bỏ chọn ô, lưu 11:00–14:00 → ca trưa về lại, lịch có lại 6 khung trưa', moLai.ok === true && d.tb === '11:00:00' && d.tk === '14:00:00'
     && (await lich(await ngayThu(3))).filter(k => k.buoi === 'trua').length === 6, JSON.stringify([moLai, d]));
});

// ===========================================================================
await nhom('4 · MẤT MẠNG — ghi "Không mở ca trưa" đứt mạng không bao giờ báo đã lưu', async () => {
  const goi = [];
  const b = { update: v => { goi.push(v); return b; }, eq: () => b, select: () => b,
              then: (x, y) => Promise.resolve({ data: null, error: { message: 'TypeError: fetch failed' } }).then(x, y) };
  const client = { from: () => b, rpc: async () => { goi.push('rpc'); return { data: 'id', error: null }; } };
  const r = await CD.luuChiNhanh(client, formGio(GIO, true), { id: 'cn', ma: 'q1', ten: 'Q1', ...GIO, dang_hoat_dong: true }, 'vi');
  ok('Đứt mạng → câu mất mạng của lần ghi, không công bố giờ', r.ok === false && r.cau === CAU_MAT_MANG_GHI.vi && !goi.includes('rpc'), JSON.stringify(r));
  ok('…và đã gửi null cho hai cột trưa (không gửi giờ trưa cũ)', goi[0]?.trua_bat_dau === null && goi[0]?.trua_ket_thuc === null
     && goi[0]?.toi_bat_dau === '17:00', JSON.stringify(goi[0]));
});

await db.close();
process.exit(ketThuc('ca trưa không bắt buộc'));
