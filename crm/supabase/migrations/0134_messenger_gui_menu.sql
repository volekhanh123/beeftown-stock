-- =============================================================================
-- 0134 · GỬI ĐỦ MENU QUA MESSENGER KHI NHÂN VIÊN TRẢ LỜI MẪU "menu" (Khánh 15/12/2026)
-- =============================================================================
-- PHẢI CHẠY SAU 0132 (thân suc_khoe_so_lieu mới nhất).
--
-- Vì sao: nhân viên trả lời khách trong hộp thư Trang Facebook (Meta Business Suite, máy tính và điện thoại) bằng câu
-- trả lời mẫu "menu": câu mở đầu "Em xin phép gửi Menu quán em ạ, …", đường dẫn beeftown.vn/thuc-don và MỘT ảnh (trang
-- thịt bò). Facebook chỉ cho một ảnh mỗi câu trả lời mẫu, và trên ứng dụng điện thoại chọn câu mẫu là gửi ngay — nhân
-- viên không gắn thêm được 8 trang menu còn lại trong cùng một lần (Khánh thử 15/12/2026: "nó chỉ gửi 1 ảnh").
--
-- CÁCH CHẠY
--   Edge Function messenger-gui-menu (crm/supabase/functions/messenger-gui-menu) nhận webhook Messenger. Thấy TIN CỦA
--   CHÍNH TRANG (sự kiện message_echoes) có chữ bắt đầu bằng câu mở đầu đó, hàm gửi các trang menu còn lại (ảnh trong
--   kho Storage công khai, thư mục menu-messenger/) tới đúng khách đó trong MỘT lần gọi Send API. Không bao giờ phản
--   ứng với tin của khách — đây là nút bấm hộ nhân viên, không phải bot.
--   · messenger_menu_xin_gui(): giữ chỗ theo mid của tin nhân viên (insert … on conflict do nothing). Meta giao lặp
--     webhook, hai lần giao chạy song song: chỉ lần giữ được chỗ mới gửi. Cũng dọn dòng quá 30 ngày.
--   · messenger_menu_ghi_ket_qua(): sau lần gọi Send API — 'da_gui' (Meta trả message_id), 'loi' (Meta hay kho ảnh từ
--     chối: khách chưa nhận), 'khong_ro' (hết giờ chờ, mất mạng, Meta không trả message_id: có thể khách đã nhận),
--     'qua_24h' (Meta từ chối vì tin gần nhất của khách đã quá 24 giờ — giới hạn của Meta, không phải hỏng). Câu lỗi là
--     mã và câu của Meta, không token, không địa chỉ ảnh. Không bao giờ gửi lại: gửi lại có thể thành gửi hai lần.
--   Hai hàm CHỈ service_role gọi được (khóa Supabase tự cấp cho Edge Function); bảng không vai nào đọc / ghi thẳng.
--
-- DỮ LIỆU CÁ NHÂN: không lưu chữ của tin, không PSID thô — chỉ mid của tin nhân viên và psid_bam = HMAC-SHA256(PSID,
--   MESSENGER_APP_SECRET), không đọc ngược ra tài khoản Facebook (đúng lời trang Quyền riêng tư: "mã nhận diện đã được mã
--   hóa một chiều"). Dọn như phiên Messenger (0053): mỗi lần giữ chỗ xóa mọi dòng quá 30 ngày; đèn chỉ đọc 30 ngày gần
--   nhất. Ngưng dùng hẳn thì dòng cũ nằm lại tới lần gửi kế tiếp — muốn xóa ngay: delete from messenger_menu_da_gui.
--
-- ĐÈN SỨC KHỎE: suc_khoe_so_lieu thêm ô messenger_menu — đèn "Gửi menu qua Messenger" (web/src/lib/suc-khoe.ts).
--
-- Không thêm giá trị enum. Không câu raise exception mới (hàm trả { gui / ok: false, ly_do }). Câu delete chỉ nằm trong
-- thân messenger_menu_xin_gui (dọn dòng quá 30 ngày) — chạy file này không xóa gì.
-- Chỉ chạy lên production SAU khi PR được gộp, bằng SQL Editor (cả file một lần), rồi `npm run doi-chieu` phải báo
-- KHỚP. Chạy migration TRƯỚC, deploy Edge Function và web SAU. Web cũ không đọc gì mới; web mới trên database cũ thì đèn
-- "Gửi menu qua Messenger" nói chưa có số liệu. Edge Function trên database cũ: không giữ được chỗ → không gửi, ghi log.
-- =============================================================================


-- =============================================================================
-- 1 · BẢNG
-- =============================================================================
-- Mỗi tin "menu" nhân viên gửi một dòng. mid do Meta cấp (message.mid của echo).
create table messenger_menu_da_gui (
  mid         text primary key,
  psid_bam    text not null,                         -- HMAC-SHA256(PSID khách, MESSENGER_APP_SECRET), 64 hex thường
  nhan_luc    timestamptz not null default now(),    -- hàm nhận echo lúc
  trang_thai  text not null default 'dang_gui',
  so_anh      integer not null default 0,            -- số ảnh đã gửi kèm (hay định gửi, khi lỗi)
  loi         text,                                  -- mã và câu lỗi của Meta / Storage — không token, không địa chỉ
                                                     -- (mọi trạng thái trừ da_gui)
  xong_luc    timestamptz,                           -- lúc ghi kết quả

  constraint messenger_menu_da_gui_mid check (char_length(mid) between 1 and 300),
  constraint messenger_menu_da_gui_psid check (psid_bam ~ '^[0-9a-f]{64}$'),
  constraint messenger_menu_da_gui_trang_thai check (trang_thai in ('dang_gui', 'da_gui', 'loi', 'khong_ro', 'qua_24h')),
  constraint messenger_menu_da_gui_so_anh check (so_anh between 0 and 30),
  constraint messenger_menu_da_gui_loi check (char_length(coalesce(loi, '')) <= 500)
);

create index messenger_menu_da_gui_nhan_idx on messenger_menu_da_gui(nhan_luc);

comment on table messenger_menu_da_gui is
  'Mỗi lần nhân viên trả lời mẫu "menu" trên Messenger (0134): Edge Function messenger-gui-menu gửi thêm các trang menu. Khóa mid chặn gửi hai lần khi Meta giao lặp. Không chữ của tin, không PSID thô; dòng quá 30 ngày bị xóa. Chỉ đọc / ghi qua hàm của Edge Function và suc_khoe_so_lieu.';

alter table messenger_menu_da_gui enable row level security;


-- =============================================================================
-- 2 · GIỮ CHỖ — chỉ lần giao giữ được chỗ mới gửi
-- =============================================================================
-- { gui: true } = gửi đi. { gui: false, ly_do: 'trung' } = mid đã có (Meta giao lặp, lần giao song song đã giữ chỗ).
-- { gui: false, ly_do: 'sai' } = mid / chuỗi băm sai dạng. Dọn dòng quá 30 ngày ở mỗi lần gọi.
create or replace function messenger_menu_xin_gui(p_mid text, p_psid_bam text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_mid  text := btrim(coalesce(p_mid, ''));
  v_psid text := lower(btrim(coalesce(p_psid_bam, '')));
begin
  delete from messenger_menu_da_gui where nhan_luc < now() - interval '30 days';

  if char_length(v_mid) < 1 or char_length(v_mid) > 300 or v_psid !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('gui', false, 'ly_do', 'sai');
  end if;

  insert into messenger_menu_da_gui (mid, psid_bam) values (v_mid, v_psid)
  on conflict (mid) do nothing;
  if found then
    return jsonb_build_object('gui', true);
  end if;
  return jsonb_build_object('gui', false, 'ly_do', 'trung');
end;
$$;

comment on function messenger_menu_xin_gui(text, text) is
  'Edge Function messenger-gui-menu (0134, chỉ service_role): giữ chỗ cho một tin "menu" của nhân viên theo mid — chỉ lần giữ được chỗ mới gửi ảnh (Meta giao lặp webhook không gửi hai lần). Dọn dòng quá 30 ngày.';


-- =============================================================================
-- 3 · GHI KẾT QUẢ — sau lần gọi Send API
-- =============================================================================
-- p_ket_qua: 'da_gui' | 'loi' | 'khong_ro' | 'qua_24h' (đầu file). Chỉ dòng còn 'dang_gui' được ghi: gọi lại với dòng đã
-- xong không đổi gì ({ ok: false }).
create or replace function messenger_menu_ghi_ket_qua(
  p_mid text,
  p_ket_qua text,
  p_so_anh integer default 0,
  p_loi text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_kq text := btrim(coalesce(p_ket_qua, ''));
  v_tt text;
begin
  if v_kq not in ('da_gui', 'loi', 'khong_ro', 'qua_24h') then
    return jsonb_build_object('ok', false, 'ly_do', 'sai');
  end if;
  update messenger_menu_da_gui
     set trang_thai = v_kq,
         so_anh     = greatest(0, least(coalesce(p_so_anh, 0), 30)),
         loi        = case when v_kq = 'da_gui' then null else left(coalesce(nullif(btrim(p_loi), ''), 'Lỗi không rõ'), 500) end,
         xong_luc   = now()
   where mid = btrim(coalesce(p_mid, '')) and trang_thai = 'dang_gui'
  returning trang_thai into v_tt;
  if not found then
    return jsonb_build_object('ok', false, 'ly_do', 'khong_co_hoac_da_xong');
  end if;
  return jsonb_build_object('ok', true, 'trang_thai', v_tt);
end;
$$;

comment on function messenger_menu_ghi_ket_qua(text, text, integer, text) is
  'Edge Function messenger-gui-menu (0134, chỉ service_role): ghi kết quả một lần gửi menu — da_gui (Meta trả message_id), loi (bị từ chối), khong_ro (có thể đã tới khách), qua_24h (quá 24 giờ từ tin của khách); câu lỗi đã sạch token. Chỉ dòng còn dang_gui; gọi lại không đổi gì.';


-- =============================================================================
-- 4 · suc_khoe_so_lieu — THÊM Ô messenger_menu (đèn "Gửi menu qua Messenger")
-- =============================================================================
-- Chép nguyên văn bản 0132, thêm một ô trước 'chi_nhanh'. Chỉ đọc 30 ngày gần nhất. Lượt 'dang_gui' quá 5 phút = hàm chết
-- giữa chừng (không biết khách đã nhận chưa): đếm như 'khong_ro'. "Lần gần nhất bị từ chối" so loi_cuoi với gui_cuoi.
create or replace function suc_khoe_so_lieu(p_chi_nhanh_ids uuid[], p_lech jsonb default null)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_z    zalo_cau_hinh;
  v_m    mess_cau_hinh;
  v_cn   record;
  v_ipos jsonb;
  v_ch   kho_ipos_cau_hinh;
  v_lech jsonb;
  v_bd   bao_dong_trang_thai;
  v_ds   jsonb := '[]'::jsonb;
begin
  v_lech := coalesce(p_lech, suc_khoe_lech_so_kho());

  -- Chi nhánh đã ngừng hoạt động không nhận đặt bàn (tao_dat_ban lọc dang_hoat_dong) — không báo gì.
  for v_cn in
    select c.id, c.ma, c.ten
    from chi_nhanh c
    where c.dang_hoat_dong
      and c.id = any(p_chi_nhanh_ids)
    order by c.ten
  loop
    v_ipos := kho_ipos_trang_thai_goc(v_cn.id);
    v_ch := null;
    select * into v_ch from kho_ipos_cau_hinh where chi_nhanh_id = v_cn.id;

    v_ds := v_ds || jsonb_build_array(jsonb_build_object(
      'id',  v_cn.id,
      'ma',  v_cn.ma,     -- trang kho chọn chi nhánh bằng ?cn=<ma>
      'ten', v_cn.ten,

      'ipos', jsonb_build_object(
        'co_cau_hinh',     v_ipos -> 'co_cau_hinh',
        'bat',             v_ipos -> 'bat',
        'cau_hinh_du',     v_ipos -> 'cau_hinh_du',
        'den',             v_ipos -> 'den',
        'mat_ket_noi',     v_ipos -> 'mat_ket_noi',
        'loi_tu_luc',      v_ch.loi_tu_luc,
        'nhan_hd_luc',     v_ipos -> 'nhan_hd_luc',
        'gio_mat_ket_noi', v_ipos -> 'gio_mat_ket_noi',
        'dang_tru_kho',    (v_ipos ->> 'nguon_so_ban') = 'ipos' and (v_ipos ->> 'ipos_tu_luc') is not null,
        'cho_xu_ly',       v_ipos -> 'cho_xu_ly',
        'dong_loi',        v_ipos -> 'dem' -> 'loi',
        'bat_luc',         v_ch.bat_luc,
        -- Lượt tự chạy xong: có giờ kết thúc, và kết thúc trước khi bị lượt sau đóng hộ
        -- (kho_ipos_bat_dau đóng lượt treo quá 10 phút với lỗi "Quá 10 phút không xong").
        'cron_cuoi',       (select max(l.bat_dau_luc) from kho_ipos_lan_chay l
                            where l.chi_nhanh_id = v_cn.id and l.nguon = 'cron'
                              and l.ket_thuc_luc is not null
                              and l.ket_thuc_luc < l.bat_dau_luc + interval '10 minutes')),

      -- Tin hỏng không bao giờ có gui_luc, và lần thử cuối không được ghi lại: "hỏng lúc
      -- nào" tính theo lúc ĐẾN HẠN (gui_sau — tin nhắc hẹn xếp từ nhiều ngày trước), không
      -- theo lúc tạo. Web nói đúng như vậy: "tin đến hạn trong 24 giờ qua đã hỏng".
      'tin_zalo', (
        select jsonb_build_object(
          'that_bai_24h', count(*) filter (
             where t.ket_qua in ('that_bai', 'bi_tu_choi')
               and coalesce(t.gui_luc, t.gui_sau, t.created_at) > now() - interval '24 hours'),
          'cho_qua_han', count(*) filter (
             where t.ket_qua = 'cho_gui'
               and t.loai_tin is distinct from 'cham_soc'
               and greatest(coalesce(t.gui_sau, t.created_at),
                            coalesce(t.thu_lai_luc, '-infinity'::timestamptz)) < now() - interval '30 minutes'
               -- 0063: tin máy gửi không được lấy (đặt bàn chưa xác nhận) đang chờ đúng luật.
               and not exists (select 1 from dat_ban d where d.id = t.dat_ban_id and d.trang_thai = 'cho_xac_nhan')))
        from nhat_ky_tin t
        where t.chi_nhanh_id = v_cn.id
          and (t.ket_qua = 'cho_gui' or coalesce(t.gui_luc, t.gui_sau, t.created_at) > now() - interval '24 hours')),

      -- Ba nhóm không chồng nhau: qua giờ hẹn > chờ quá 24 giờ > chờ quá 2 giờ.
      'dat_ban', (
        select jsonb_build_object(
          'form_mo',        cong_tac_bat('form_dat_ban_dang_mo'),
          'so_ban',         (select count(*) from ban_an b where b.chi_nhanh_id = v_cn.id and b.dang_dung),
          'cho',            count(*),
          'qua_gio_hen',    count(*) filter (where d.ngay + d.gio < bay_gio_vn()),
          'cho_qua_24_gio', count(*) filter (where d.ngay + d.gio >= bay_gio_vn()
                                               and d.created_at < now() - interval '24 hours'),
          'cho_qua_2_gio',  count(*) filter (where d.ngay + d.gio >= bay_gio_vn()
                                               and d.created_at >= now() - interval '24 hours'
                                               and d.created_at < now() - interval '2 hours'))
        from dat_ban d
        where d.chi_nhanh_id = v_cn.id and d.trang_thai = 'cho_xac_nhan'),

      -- Hai nhóm không chồng nhau: quá 7 ngày > quá 2 ngày (tới 7 ngày).
      'tuyen_dung', (
        select jsonb_build_object(
          'moi',            count(*),
          'moi_qua_7_ngay', count(*) filter (where h.created_at < now() - interval '7 days'),
          'moi_qua_2_ngay', count(*) filter (where h.created_at >= now() - interval '7 days'
                                               and h.created_at < now() - interval '2 days'))
        from ho_so_ung_tuyen h
        where h.chi_nhanh_id = v_cn.id and h.trang_thai = 'moi'),

      'so_kho', jsonb_build_object(
        'co_kho', exists (select 1 from kho_vi_tri v where v.chi_nhanh_id = v_cn.id),
        'lech',   coalesce((v_lech ->> v_cn.id::text)::int, 0)),

      -- 0061: đèn "Beeftown Cân" — máy quầy báo về kho (kho_may_can_bao). Không câu lỗi, không người.
      'can', jsonb_build_object(
        'gio_mo_cua',  coalesce(v_ch.gio_mo_cua, 10),
        'gio_dong_cua', coalesce(v_ch.gio_dong_cua, 23),
        'may', (select coalesce(jsonb_agg(jsonb_build_object(
                          'bao_luc', mc.bao_luc, 'giu_ket_noi', mc.giu_ket_noi, 'can_tra_loi_luc', mc.can_tra_loi_luc,
                          'tu_gui', mc.tu_gui, 'lech_so', mc.lech_so, 'lech_tu', mc.lech_tu, 'gui_loi', mc.gui_loi,
                          -- 0090: lần gửi gần nhất cân chưa xác nhận, từ lúc nào.
                          'chua_xac_nhan', mc.chua_xac_nhan, 'chua_xac_nhan_tu', mc.chua_xac_nhan_tu)
                        order by mc.bao_luc), '[]'::jsonb)
                from kho_may_can mc
                where mc.chi_nhanh_id = v_cn.id and mc.bao_luc > now() - interval '14 days'))
    ));
  end loop;

  select * into v_z from zalo_cau_hinh where id = 1;
  select * into v_m from mess_cau_hinh where id = 1;
  select * into v_bd from bao_dong_trang_thai where id = 1;

  return jsonb_build_object(
    'luc', now(),
    'zalo', jsonb_build_object(
      'dang_bat',      coalesce(v_z.dang_bat, false),
      'che_do',        v_z.che_do,
      'bat_luc',       v_z.bat_luc,
      'lan_chay_cuoi', v_z.lan_chay_cuoi,
      'co_loi',        v_z.loi_cuoi is not null),
    'messenger', jsonb_build_object(
      'dang_bat',      coalesce(v_m.dang_bat, false),
      'bat_luc',       v_m.bat_luc,
      'lan_nhan_cuoi', v_m.lan_nhan_cuoi,
      'loi_cuoi_luc',  v_m.loi_cuoi_luc,
      'loi_7_ngay',    (select coalesce(sum(t.dem), 0) from mess_thong_ke_ngay t
                        where t.loai = 'loi' and t.ngay > hom_nay_vn() - 7)),
    'dich', (
      select jsonb_build_object(
        'cho', count(*) filter (where v.ly_do in ('thieu', 'cu')),
        'loi', count(*) filter (where v.ly_do = 'thu_lai'))
      from v_viec_dich v
      where v.bang <> 'noi_dung_cong_bo'),
    -- 0060: việc chạy nền báo động — đèn "Báo động" của bảng (web/src/lib/suc-khoe.ts).
    'bao_dong', jsonb_build_object(
      'lan_chay_cuoi', v_bd.lan_chay_cuoi,
      'kenh',          coalesce(v_bd.kenh, 'khong'),
      'co_loi',        v_bd.loi_cuoi is not null,
      'lan_gui_cuoi',  v_bd.lan_gui_cuoi),
    -- 0074: đèn "Dọn dữ liệu cá nhân" — việc dọn chỉ chạy khi chủ bấm (0012), đèn nói khi nào phải bấm.
    -- Hai nhóm hồ sơ không chồng nhau: quá hạn hơn 7 ngày > quá hạn 1–7 ngày.
    'don_dep', jsonb_build_object(
      'ho_so_qua_han',        (select count(*) from ho_so_ung_tuyen h
                               where not h.da_an_danh and h.luu_den < hom_nay_vn() and h.luu_den >= hom_nay_vn() - 7),
      'ho_so_qua_han_7_ngay', (select count(*) from ho_so_ung_tuyen h
                               where not h.da_an_danh and h.luu_den < hom_nay_vn() - 7),
      've_qua_han',           (select count(*) from phieu_tai_len p
                               where not p.da_dung and p.het_han < now() - interval '7 days'),
      'su_kien_qua_han',      exists (select 1 from su_kien_web s where s.ngay < hom_nay_vn() - 97)),
    -- 0115 · đèn "Thanh toán VNPay" — đơn mua thịt về trả trước trên website (cả thương hiệu, một Terminal).
    'vnpay', (
      select jsonb_build_object(
        'lan_mo_30_ngay', count(*) filter (where t.created_at > now() - interval '30 days'),
        'ipn_cuoi',       max(t.ipn_luc),
        've_chua_ipn',    count(*) filter (where t.trang_thai = 'cho' and t.ve_ma_phan_hoi = '00'
                                             and t.ve_luc > now() - interval '24 hours'
                                             and t.ve_luc < now() - interval '10 minutes'))
      from thanh_toan_vnpay_web t),
    -- 0126 · đèn "Trợ lý Trang" — khung chat của trang Mua thịt về (Edge Function tro-ly-trang, Claude).
    'tro_ly', (
      select jsonb_build_object(
        'bat',       cong_tac_bat('hien_tro_ly_trang'),
        'luot_24h',  count(*),
        'loi_24h',   count(*) filter (where l.trang_thai = 'loi'
                                         or (l.trang_thai = 'dang' and l.created_at < now() - interval '5 minutes')),
        'luot_cuoi', max(l.xong_luc) filter (where l.trang_thai = 'tra_loi'))
      from tro_ly_luot l
      where l.created_at > now() - interval '24 hours'),
    -- 0132 · đèn "Báo đặt bàn qua Zalo" — Edge Function dat-ban-zalo gửi yêu cầu đặt bàn vào nhóm Zalo nhân viên.
    'dat_ban_zalo', (
      select jsonb_build_object(
        'so_nhom',       (select count(*) from dat_ban_zalo_nhom n where n.dang_nhan),
        'lan_chay_cuoi', c.lan_chay_cuoi,
        'loi_cuoi_luc',  c.loi_luc,
        'da_gui_24h',    (select count(*) from dat_ban_zalo_tin t
                          where t.ket_qua = 'da_gui' and t.gui_luc > now() - interval '24 hours'),
        'hong_24h',      (select count(*) from dat_ban_zalo_tin t
                          where t.ket_qua = 'loi' and t.thu_lai_luc is null and t.created_at > now() - interval '24 hours'),
        'chua_bao',      (select count(*) from dat_ban d
                          where d.trang_thai = 'cho_xac_nhan' and d.nguoi_tao is null
                            and d.created_at > now() - interval '24 hours'
                            and d.created_at < now() - interval '10 minutes'
                            and zalo_luc_hen(d.ngay, d.gio) > now()
                            and exists (select 1 from dat_ban_zalo_nhom n
                                        where n.dang_nhan and n.chi_nhanh_id = d.chi_nhanh_id and d.created_at >= n.them_luc)
                            and not exists (select 1 from dat_ban_zalo_tin t
                                            where t.dat_ban_id = d.id and t.loai = 'moi' and t.ket_qua = 'da_gui')))
      from dat_ban_zalo_cau_hinh c
      where c.id = 1),
    -- 0134 · đèn "Gửi menu qua Messenger" — Edge Function messenger-gui-menu gửi thêm các trang menu khi nhân viên
    -- trả lời mẫu "menu". 30 ngày gần nhất; lượt 'dang_gui' quá 5 phút = hàm chết giữa chừng: đếm như khong_ro.
    'messenger_menu', (
      select jsonb_build_object(
        'lan_cuoi',        max(g.nhan_luc),
        'gui_cuoi',        max(g.nhan_luc) filter (where g.trang_thai = 'da_gui'),
        'loi_cuoi',        max(g.nhan_luc) filter (where g.trang_thai = 'loi'),
        'gui_7_ngay',      count(*) filter (where g.trang_thai = 'da_gui' and g.nhan_luc > now() - interval '7 days'),
        'loi_7_ngay',      count(*) filter (where g.trang_thai = 'loi' and g.nhan_luc > now() - interval '7 days'),
        'khong_ro_7_ngay', count(*) filter (where (g.trang_thai = 'khong_ro'
                                                   or (g.trang_thai = 'dang_gui' and g.nhan_luc < now() - interval '5 minutes'))
                                              and g.nhan_luc > now() - interval '7 days'),
        'qua_24h_7_ngay',  count(*) filter (where g.trang_thai = 'qua_24h' and g.nhan_luc > now() - interval '7 days'))
      from messenger_menu_da_gui g
      where g.nhan_luc > now() - interval '30 days'),
    'chi_nhanh', v_ds);
end;
$$;


-- =============================================================================
-- 5 · QUYỀN
-- =============================================================================
-- Bảng: không vai nào đọc / ghi thẳng (RLS bật, không policy, thu mọi quyền). Hai hàm: chỉ service_role.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on messenger_menu_da_gui from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on messenger_menu_da_gui from authenticated';
  end if;
end;
$$;

revoke execute on function messenger_menu_xin_gui(text, text) from public;
revoke execute on function messenger_menu_ghi_ket_qua(text, text, integer, text) from public;
do $$
declare
  v_ham text;
  v_ds  text[] := array[
    'messenger_menu_xin_gui(text, text)',
    'messenger_menu_ghi_ket_qua(text, text, integer, text)'];
begin
  foreach v_ham in array v_ds loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke execute on function %s from anon', v_ham);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke execute on function %s from authenticated', v_ham);
    end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('grant execute on function %s to service_role', v_ham);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke execute on function suc_khoe_so_lieu(uuid[], jsonb) from authenticated';
  end if;
end;
$$;
