-- =============================================================================
-- 0132 · BÁO ĐẶT BÀN VÀO NHÓM ZALO NHÂN VIÊN (Khánh 11/12/2026)
-- =============================================================================
-- PHẢI CHẠY SAU 0126 (thân suc_khoe_so_lieu mới nhất), 0069 (cột dat_ban.nguoi_tao), 0047 (zalo_luc_hen).
--
-- Vì sao: tới 11/12/2026 không đường nào báo cho nhân viên khi khách gửi yêu cầu đặt bàn — phải tự mở /noi-bo/dat-ban.
-- Yêu cầu đầu tiên sau đợt xóa dữ liệu 04/12 (gửi 10:42 ngày 11/12, hẹn 12:00 cùng ngày) nằm "chờ xác nhận" tới chiều
-- mà không ai gọi khách. Việc báo động (0060) chưa có kênh, và đèn Đặt bàn chỉ đỏ khi đã chờ quá 24 giờ hay qua giờ hẹn.
--
-- KHÁNH ĐÃ CHỐT (11/12/2026)
--   · Một bot Zalo RIÊNG ("Beeftown Đặt bàn", Zalo Bot Platform) — không đụng bot dịch zalo-translate.
--   · Tin vào nhóm ghi ĐỦ tên và số điện thoại của khách, để nhân viên bấm gọi ngay.
--   · Chưa ai bấm "Đã gọi xác nhận" sau 15 phút thì nhắc lại; thêm một lần nhắc 1 tiếng trước giờ hẹn.
--
-- CÁCH CHẠY
--   Edge Function dat-ban-zalo (crm/supabase/functions/dat-ban-zalo) chạy mỗi phút (pg_cron của Supabase gọi nó —
--   cài tay một lần, web/README.md mục "Báo đặt bàn vào nhóm Zalo"). Mỗi lượt: dat_ban_zalo_lay_viec() xếp và lấy
--   các tin đến hạn, hàm gửi từng tin qua API bot của Zalo, báo kết quả bằng dat_ban_zalo_ghi_ket_qua(), rồi
--   dat_ban_zalo_ket_thuc_luot() ghi nhịp tim. Hàm cũng nhận webhook của bot: chủ quán tag bot trong nhóm và gõ "bật"
--   thì dat_ban_zalo_dat_nhom() ghi nhóm đó. Bốn hàm CHỈ service_role gọi được (khóa Supabase tự cấp cho Edge
--   Function) — anon, nhân viên không gọi được; bảng không vai nào đọc / ghi thẳng.
--
-- AI ĐƯỢC BẬT NHÓM: chỉ người có mã Zalo trong bí mật DAT_BAN_ZALO_CHU của Edge Function (Khánh tự đặt). Database tin
--   service_role: Edge Function kiểm mã người tag trước khi gọi dat_ban_zalo_dat_nhom. Người lạ thêm bot vào nhóm của
--   họ rồi gõ "bật" thì bị từ chối — không ai ngoài nhóm nhân viên đọc được tên, số khách.
--
-- LUẬT GỬI (dat_ban_zalo_lay_viec)
--   · Chỉ yêu cầu KHÁCH TỰ GỬI (website, Messenger: nguoi_tao null — 0069). Nhân viên ghi hộ thì đã biết.
--   · 'moi' — ngay lượt kế tiếp sau khi khách gửi, mọi giờ trong ngày. Chỉ yêu cầu gửi SAU lúc nhóm được bật, trong
--     24 giờ qua, giờ hẹn chưa qua, còn cho_xac_nhan (nhân viên xác nhận trước khi bot kịp báo thì thôi).
--   · 'nhac_15' — còn cho_xac_nhan 15 phút sau khi gửi, tin 'moi' đã tới nhóm ít nhất 10 phút, chưa nhắc giờ hẹn. Chỉ
--     08:00–23:00 giờ VN: yêu cầu gửi lúc 23:30 thì tin nhắc đợi 08:00 sáng (tin 'moi' vẫn đi ngay).
--   · 'nhac_hen' — còn cho_xac_nhan trong 60 phút cuối trước giờ hẹn, và 30 phút qua chưa có tin nào của yêu cầu đó tới
--     nhóm (không dồn hai tin nhắc sát nhau; cùng đến hạn với 'nhac_15' thì 'nhac_15' đi trước).
--   · Mỗi (yêu cầu, nhóm, loại) đúng MỘT dòng — ràng buộc unique: hai lượt chồng nhau, cron gọi trùng, chỉ một lượt lấy
--     được tin. Tối đa 50 tin một lượt.
--   · Gửi hỏng vì lỗi tạm (mạng, Zalo bảo trì, hết hạn mức tháng, token sai): thử lại sau 1, 2, 5 phút rồi 10 phút một
--     lần, KHÔNG giới hạn số lần — tới khi yêu cầu được xác nhận / hủy, giờ hẹn qua, hay nhóm tắt thì bỏ qua. Sửa token
--     xong là tin cũ còn hạn tới nhóm. Lỗi không thử lại được (mã nhóm sai, bot bị mời ra khỏi nhóm): thôi ngay.
--     Lượt chết giữa chừng (tin 'dang_gui' quá 5 phút không báo kết quả) → coi như hỏng, thử lại: có thể lặp đúng một
--     tin — thà lặp còn hơn nhân viên không biết.
--   · Zalo báo đã gửi mà database đã chuyển tin sang hỏng (lượt sau dọn trước khi lượt này kịp ghi) → ghi đã gửi.
--
-- DỮ LIỆU CÁ NHÂN: bảng ở đây không lưu tên, số điện thoại hay chữ của tin — chỉ mã yêu cầu, mã nhóm, mã Zalo của người
--   bật nhóm. Tên, số đi thẳng từ dat_ban / khach_hang ra tin Zalo lúc gửi. Xóa yêu cầu đặt bàn thì dòng tin đi theo.
--
-- ĐÈN SỨC KHỎE: suc_khoe_so_lieu thêm ô dat_ban_zalo — đèn "Báo đặt bàn qua Zalo" (web/src/lib/suc-khoe.ts).
--
-- Không thêm giá trị enum. Không câu delete. Không câu raise exception mới (hàm trả { ok: false, loi } thay vì ném).
-- Chỉ chạy lên production SAU khi PR được gộp, bằng SQL Editor (cả file một lần), rồi `npm run doi-chieu` phải báo
-- KHỚP. Chạy migration TRƯỚC, deploy Edge Function SAU. Web cũ không đọc gì mới; web mới trên database cũ thì đèn
-- "Báo đặt bàn qua Zalo" nói chưa có số liệu.
-- =============================================================================


-- =============================================================================
-- 1 · BẢNG
-- =============================================================================
-- Một dòng: bot nào đang chạy, webhook trỏ về đâu, nhịp tim và lỗi của lượt gần nhất.
create table dat_ban_zalo_cau_hinh (
  id            smallint primary key default 1,
  bot_id        text,           -- getMe().id — đổi bot thì thấy ngay
  bot_ten       text,           -- getMe().account_name
  webhook_url   text,           -- địa chỉ webhook đã đặt / đã kiểm gần nhất
  webhook_luc   timestamptz,    -- lần đặt / kiểm webhook gần nhất (Edge Function kiểm lại mỗi ngày)
  lan_chay_cuoi timestamptz,    -- nhịp tim: lượt gần nhất chạy XONG
  loi_cuoi      text,           -- lỗi cả lượt (thiếu token, token sai…), null = lượt gần nhất không lỗi
  loi_luc       timestamptz,

  constraint dat_ban_zalo_cau_hinh_mot_dong check (id = 1),
  constraint dat_ban_zalo_cau_hinh_ngan check (
    char_length(coalesce(bot_id, '')) <= 100 and char_length(coalesce(bot_ten, '')) <= 100
    and char_length(coalesce(webhook_url, '')) <= 300 and char_length(coalesce(loi_cuoi, '')) <= 500)
);

comment on table dat_ban_zalo_cau_hinh is
  'Một dòng (0132): bot Zalo báo đặt bàn — mã bot, webhook, nhịp tim, lỗi của lượt gần nhất. Chỉ đọc / ghi qua hàm của Edge Function dat-ban-zalo và suc_khoe_so_lieu.';

insert into dat_ban_zalo_cau_hinh (id) values (1) on conflict (id) do nothing;

-- Nhóm Zalo nhận tin. Mã nhóm (chat.id) Zalo cấp — chuỗi chữ số và chữ, không phải số.
create table dat_ban_zalo_nhom (
  chat_id       text primary key,
  chi_nhanh_id  uuid not null references chi_nhanh(id) on delete cascade,
  them_boi      text not null,          -- mã Zalo người bật (from.id)
  them_boi_ten  text,                   -- tên Zalo người bật, lúc bật
  them_luc      timestamptz not null default now(),   -- chỉ báo yêu cầu gửi sau mốc này
  dang_nhan     boolean not null default true,
  tat_luc       timestamptz,

  constraint dat_ban_zalo_nhom_ma check (chat_id ~ '^[A-Za-z0-9._-]{1,100}$'),
  constraint dat_ban_zalo_nhom_nguoi check (them_boi ~ '^[A-Za-z0-9._-]{1,100}$'),
  constraint dat_ban_zalo_nhom_ten_ngan check (them_boi_ten is null or char_length(them_boi_ten) <= 100)
);

comment on table dat_ban_zalo_nhom is
  'Nhóm Zalo nhân viên nhận tin đặt bàn (0132). Chủ quán tag bot trong nhóm và gõ "bật" / "tắt". Chỉ đọc / ghi qua hàm của Edge Function dat-ban-zalo.';

-- Mỗi tin bot gửi (hay sẽ gửi) vào một nhóm cho một yêu cầu. Không lưu chữ của tin.
create table dat_ban_zalo_tin (
  id           uuid primary key default gen_random_uuid(),
  dat_ban_id   uuid not null references dat_ban(id) on delete cascade,
  chat_id      text not null references dat_ban_zalo_nhom(chat_id) on delete cascade,
  loai         text not null,
  ket_qua      text not null default 'dang_gui',
  lan_thu      smallint not null default 1,
  lay_luc      timestamptz not null default now(),   -- lần gần nhất một lượt lấy tin này ra gửi
  gui_luc      timestamptz,                          -- Zalo nhận tin lúc
  thu_lai_luc  timestamptz,                          -- ket_qua = 'loi': thử lại từ lúc này; null = thôi hẳn
  ma_tin_zalo  text,
  loi          text,
  created_at   timestamptz not null default now(),

  constraint dat_ban_zalo_tin_loai check (loai in ('moi', 'nhac_15', 'nhac_hen')),
  constraint dat_ban_zalo_tin_ket_qua check (ket_qua in ('dang_gui', 'da_gui', 'loi', 'bo_qua')),
  constraint dat_ban_zalo_tin_ngan check (char_length(coalesce(loi, '')) <= 500 and char_length(coalesce(ma_tin_zalo, '')) <= 100),
  constraint dat_ban_zalo_tin_mot unique (dat_ban_id, chat_id, loai)
);

create index dat_ban_zalo_tin_cho_idx on dat_ban_zalo_tin(thu_lai_luc) where ket_qua in ('dang_gui', 'loi');
create index dat_ban_zalo_tin_tao_idx on dat_ban_zalo_tin(created_at);

comment on table dat_ban_zalo_tin is
  'Tin báo đặt bàn vào nhóm Zalo (0132): moi / nhac_15 / nhac_hen, đúng một dòng cho mỗi (yêu cầu, nhóm, loại). Không lưu chữ của tin, không tên, không số điện thoại. Chỉ đọc / ghi qua hàm của Edge Function dat-ban-zalo.';

alter table dat_ban_zalo_cau_hinh enable row level security;
alter table dat_ban_zalo_nhom enable row level security;
alter table dat_ban_zalo_tin enable row level security;


-- =============================================================================
-- 2 · LẤY VIỆC — xếp tin đến hạn và lấy ra gửi
-- =============================================================================
-- Trả { luc, hom_nay, gio_nhac, cau_hinh: { bot_id, webhook_url, webhook_luc }, viec: [ { id, loai, chat_id, lan_thu,
--   ma, ngay, gio, so_khach, dip, ghi_chu, ho_ten, sdt, nguon, tao_luc, hen_luc, chi_nhanh } ] }.
-- hom_nay và luc là đồng hồ của DATABASE — Edge Function dùng chúng để ghi "Hôm nay / Ngày mai", "còn N phút".
create or replace function dat_ban_zalo_lay_viec(p_gioi_han integer default 20)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_gioi_han integer := least(greatest(coalesce(p_gioi_han, 20), 1), 50);
  v_nhac     boolean := gio_vn() >= time '08:00' and gio_vn() < time '23:00';
  v_lay      uuid[];
  v_moi      uuid[];
  v_viec     jsonb;
  v_ch       dat_ban_zalo_cau_hinh;
begin
  -- 1. Lượt trước chết giữa chừng: tin 'dang_gui' quá 5 phút không ai báo kết quả → hỏng, thử lại ngay.
  update dat_ban_zalo_tin
     set ket_qua = 'loi',
         loi = 'Lượt gửi trước không báo kết quả',
         thu_lai_luc = now()
   where ket_qua = 'dang_gui'
     and lay_luc < now() - interval '5 minutes';

  -- 2. Tin chờ thử lại mà không còn đúng lúc: yêu cầu đã xử lý, giờ hẹn đã qua, nhóm đã tắt → bỏ qua.
  update dat_ban_zalo_tin t
     set ket_qua = 'bo_qua', thu_lai_luc = null
    from dat_ban d, dat_ban_zalo_nhom n
   where d.id = t.dat_ban_id
     and n.chat_id = t.chat_id
     and t.ket_qua = 'loi'
     and t.thu_lai_luc is not null
     and (d.trang_thai <> 'cho_xac_nhan' or zalo_luc_hen(d.ngay, d.gio) <= now() or not n.dang_nhan);

  -- 3. Lấy tin đến hạn thử lại. Tin nhắc 15 phút không thử lại ban đêm — đợi 08:00 như tin mới.
  with lay as (
    select t.id
    from dat_ban_zalo_tin t
    where t.ket_qua = 'loi'
      and t.thu_lai_luc is not null
      and t.thu_lai_luc <= now()
      and (t.loai <> 'nhac_15' or v_nhac)
    order by t.thu_lai_luc
    limit v_gioi_han
    for update skip locked
  ), doi as (
    update dat_ban_zalo_tin t
       set ket_qua = 'dang_gui', lan_thu = t.lan_thu + 1, lay_luc = now(), thu_lai_luc = null
      from lay
     where lay.id = t.id
    returning t.id
  )
  select coalesce(array_agg(id), '{}') into v_lay from doi;

  -- 4. Xếp tin mới đến hạn. Insert … on conflict do nothing: hai lượt chồng nhau, chỉ một lượt có dòng.
  with nhom as (
    select n.chat_id, n.chi_nhanh_id, n.them_luc
    from dat_ban_zalo_nhom n
    where n.dang_nhan
  ), yeu_cau as (
    select d.id, d.chi_nhanh_id, d.created_at, zalo_luc_hen(d.ngay, d.gio) as hen
    from dat_ban d
    where d.trang_thai = 'cho_xac_nhan'
      and d.nguoi_tao is null
      and d.created_at > now() - interval '24 hours'
      and zalo_luc_hen(d.ngay, d.gio) > now()
  ), nhac_15 as (
    -- Nhắc sau 15 phút (08:00–23:00 giờ VN).
    select y.id as dat_ban_id, g.chat_id, 'nhac_15'::text as loai, y.created_at as moc
    from yeu_cau y
    join nhom g on g.chi_nhanh_id = y.chi_nhanh_id
    join dat_ban_zalo_tin m on m.dat_ban_id = y.id and m.chat_id = g.chat_id and m.loai = 'moi'
                           and m.ket_qua = 'da_gui' and m.gui_luc <= now() - interval '10 minutes'
    where v_nhac
      and y.created_at <= now() - interval '15 minutes'
      and not exists (select 1 from dat_ban_zalo_tin x
                      where x.dat_ban_id = y.id and x.chat_id = g.chat_id and x.loai in ('nhac_15', 'nhac_hen'))
  ), ung as (
    -- Báo ngay.
    select y.id as dat_ban_id, g.chat_id, 'moi'::text as loai, y.created_at as moc
    from yeu_cau y
    join nhom g on g.chi_nhanh_id = y.chi_nhanh_id and y.created_at >= g.them_luc
    where not exists (select 1 from dat_ban_zalo_tin x
                      where x.dat_ban_id = y.id and x.chat_id = g.chat_id and x.loai = 'moi')
    union all
    select * from nhac_15
    union all
    -- Nhắc 60 phút cuối trước giờ hẹn, khi 30 phút qua chưa có tin nào của yêu cầu này tới nhóm, và lượt này không
    -- nhắc 15 phút cho chính yêu cầu đó (hai tin nhắc cùng một lúc thì chỉ tin 15 phút đi; tin giờ hẹn đợi 30 phút).
    select y.id, g.chat_id, 'nhac_hen', y.created_at
    from yeu_cau y
    join nhom g on g.chi_nhanh_id = y.chi_nhanh_id
    join dat_ban_zalo_tin m on m.dat_ban_id = y.id and m.chat_id = g.chat_id and m.loai = 'moi'
                           and m.ket_qua = 'da_gui'
    where now() >= y.hen - interval '60 minutes'
      and not exists (select 1 from dat_ban_zalo_tin x
                      where x.dat_ban_id = y.id and x.chat_id = g.chat_id and x.loai = 'nhac_hen')
      and not exists (select 1 from dat_ban_zalo_tin x
                      where x.dat_ban_id = y.id and x.chat_id = g.chat_id
                        and (x.gui_luc > now() - interval '30 minutes' or x.ket_qua = 'dang_gui'
                             or (x.ket_qua = 'loi' and x.thu_lai_luc is not null)))
      and not exists (select 1 from nhac_15 q where q.dat_ban_id = y.id and q.chat_id = g.chat_id)
  ), them as (
    insert into dat_ban_zalo_tin (dat_ban_id, chat_id, loai)
    select u.dat_ban_id, u.chat_id, u.loai
    from ung u
    order by u.moc, u.loai
    limit greatest(v_gioi_han - coalesce(array_length(v_lay, 1), 0), 0)
    on conflict (dat_ban_id, chat_id, loai) do nothing
    returning id
  )
  select coalesce(array_agg(id), '{}') into v_moi from them;

  -- 5. Trả việc kèm đủ chữ để soạn tin. Tên, số lấy từ khach_hang lúc này — không lưu ở bảng tin.
  select coalesce(jsonb_agg(jsonb_build_object(
           'id',        t.id,
           'loai',      t.loai,
           'chat_id',   t.chat_id,
           'lan_thu',   t.lan_thu,
           'ma',        d.ma_dat_ban,
           'ngay',      d.ngay,
           'gio',       to_char(d.gio, 'HH24:MI'),
           'so_khach',  d.so_khach,
           'dip',       d.dip,
           'ghi_chu',   d.ghi_chu,
           'ho_ten',    k.ho_ten,
           'sdt',       k.sdt,
           'nguon',     case when d.utm_source = 'messenger' then 'messenger' else 'web' end,
           'tao_luc',   d.created_at,
           'hen_luc',   zalo_luc_hen(d.ngay, d.gio),
           'chi_nhanh', c.ten)
         order by d.created_at, t.loai), '[]'::jsonb)
    into v_viec
    from dat_ban_zalo_tin t
    join dat_ban d on d.id = t.dat_ban_id
    join khach_hang k on k.id = d.khach_hang_id
    join chi_nhanh c on c.id = d.chi_nhanh_id
   where t.id = any(v_lay || v_moi);

  select * into v_ch from dat_ban_zalo_cau_hinh where id = 1;

  return jsonb_build_object(
    'luc',      now(),
    'hom_nay',  hom_nay_vn(),
    'gio_nhac', v_nhac,
    'cau_hinh', jsonb_build_object('bot_id', v_ch.bot_id, 'webhook_url', v_ch.webhook_url, 'webhook_luc', v_ch.webhook_luc),
    'viec',     v_viec);
end;
$$;

comment on function dat_ban_zalo_lay_viec(integer) is
  'Edge Function dat-ban-zalo (0132, chỉ service_role): dọn tin của lượt chết giữa chừng, bỏ tin không còn đúng lúc, lấy tin đến hạn thử lại, xếp tin mới (moi ngay; nhac_15 sau 15 phút, 08:00–23:00; nhac_hen 60 phút cuối trước giờ hẹn) cho yêu cầu khách tự gửi còn chờ xác nhận, trả việc kèm tên, số khách để soạn tin. Tối đa 50 tin một lượt; mỗi (yêu cầu, nhóm, loại) một dòng.';


-- =============================================================================
-- 3 · GHI KẾT QUẢ một tin
-- =============================================================================
-- p_ok: Zalo xác nhận đã nhận (ok: true). Hỏng: p_thu_lai = false khi thử lại vô ích (chat_id sai, bot không được
-- gửi vào nhóm này); còn lại thử lại sau 1, 2, 5 phút rồi 10 phút một lần (lay_viec bỏ qua khi hết đúng lúc).
create or replace function dat_ban_zalo_ghi_ket_qua(
  p_id uuid,
  p_ok boolean,
  p_ma_tin text default null,
  p_loi text default null,
  p_thu_lai boolean default true
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_t dat_ban_zalo_tin;
begin
  select * into v_t from dat_ban_zalo_tin where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'loi', 'Không có tin này');
  end if;

  if p_ok then
    -- Sự thật thắng: tin lượt sau đã coi là hỏng (hay đã bỏ qua) mà Zalo báo đã gửi → ghi đã gửi.
    if v_t.ket_qua = 'da_gui' then
      return jsonb_build_object('ok', true, 'bo_qua', true, 'ket_qua', v_t.ket_qua);
    end if;
    update dat_ban_zalo_tin
       set ket_qua = 'da_gui', gui_luc = now(), ma_tin_zalo = left(p_ma_tin, 100), loi = null, thu_lai_luc = null
     where id = p_id;
    return jsonb_build_object('ok', true, 'bo_qua', false, 'ket_qua', 'da_gui');
  end if;

  if v_t.ket_qua <> 'dang_gui' then
    return jsonb_build_object('ok', true, 'bo_qua', true, 'ket_qua', v_t.ket_qua);
  end if;
  update dat_ban_zalo_tin
     set ket_qua = 'loi',
         loi = left(coalesce(nullif(btrim(p_loi), ''), 'Lỗi không rõ'), 500),
         thu_lai_luc = case when coalesce(p_thu_lai, true)
                            then now() + make_interval(mins => (array[1, 2, 5, 10])[least(greatest(v_t.lan_thu, 1), 4)]) end
   where id = p_id;
  return jsonb_build_object('ok', true, 'bo_qua', false, 'ket_qua', 'loi', 'thu_lai', coalesce(p_thu_lai, true));
end;
$$;

comment on function dat_ban_zalo_ghi_ket_qua(uuid, boolean, text, text, boolean) is
  'Edge Function dat-ban-zalo (0132, chỉ service_role): ghi kết quả gửi một tin — đã gửi (cả khi lượt sau đã coi là hỏng: sự thật thắng), hoặc hỏng và thử lại sau 1, 2, 5 phút rồi 10 phút một lần (p_thu_lai = false thì thôi hẳn). Gọi lại với tin đã ở trạng thái cuối: không đổi gì.';


-- =============================================================================
-- 4 · KẾT THÚC LƯỢT — nhịp tim, lỗi cả lượt, bot và webhook
-- =============================================================================
-- p_loi null = lượt không lỗi: xóa lỗi cũ — TRỪ KHI còn tin hỏng đang chờ thử lại (lượt không có việc giữa hai lần thử
-- không được làm đèn xanh trong lúc tin vẫn chưa tới nhóm). Bot, webhook: null = giữ nguyên; p_webhook_url có giá trị thì
-- ghi kèm giờ.
create or replace function dat_ban_zalo_ket_thuc_luot(
  p_loi text default null,
  p_bot_id text default null,
  p_bot_ten text default null,
  p_webhook_url text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_loi text := left(nullif(btrim(p_loi), ''), 500);
  v_con boolean := false;
begin
  if v_loi is null then
    select exists (select 1 from dat_ban_zalo_tin where ket_qua = 'loi' and thu_lai_luc is not null) into v_con;
  end if;
  update dat_ban_zalo_cau_hinh
     set lan_chay_cuoi = now(),
         loi_cuoi = coalesce(v_loi, case when v_con then loi_cuoi end),
         loi_luc = case when coalesce(v_loi, case when v_con then loi_cuoi end) is null then null
                        else coalesce(case when loi_cuoi is not null then loi_luc end, now()) end,
         bot_id = coalesce(left(p_bot_id, 100), bot_id),
         bot_ten = coalesce(left(p_bot_ten, 100), bot_ten),
         webhook_url = coalesce(left(p_webhook_url, 300), webhook_url),
         webhook_luc = case when p_webhook_url is not null then now() else webhook_luc end
   where id = 1;
  return jsonb_build_object('ok', true);
end;
$$;

comment on function dat_ban_zalo_ket_thuc_luot(text, text, text, text) is
  'Edge Function dat-ban-zalo (0132, chỉ service_role): cuối mỗi lượt — nhịp tim, lỗi cả lượt (null = xóa, trừ khi còn tin hỏng chờ thử lại; loi_luc giữ mốc lần đầu của chuỗi lỗi), mã và tên bot, webhook vừa đặt / kiểm.';


-- =============================================================================
-- 5 · BẬT / TẮT MỘT NHÓM
-- =============================================================================
-- Edge Function đã kiểm người tag có mã Zalo trong DAT_BAN_ZALO_CHU. Bật: chi nhánh theo p_chi_nhanh_ma, hoặc chi nhánh
-- duy nhất đang hoạt động; nhiều chi nhánh mà không ghi mã → { ok: false, ly_do: 'can_ma', ds: [mã…] }. Bật lại một
-- nhóm đã tắt: mốc them_luc mới — không báo dồn các yêu cầu gửi trong lúc tắt. Tắt: tin đang chờ thử lại thôi gửi.
create or replace function dat_ban_zalo_dat_nhom(
  p_chat_id text,
  p_bat boolean,
  p_nguoi_id text,
  p_nguoi_ten text default null,
  p_chi_nhanh_ma text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_cn  chi_nhanh;
  v_dem integer;
  v_n   dat_ban_zalo_nhom;
begin
  if p_chat_id is null or p_chat_id !~ '^[A-Za-z0-9._-]{1,100}$' then
    return jsonb_build_object('ok', false, 'ly_do', 'ma_nhom', 'loi', 'Mã nhóm Zalo không hợp lệ');
  end if;
  if p_nguoi_id is null or p_nguoi_id !~ '^[A-Za-z0-9._-]{1,100}$' then
    return jsonb_build_object('ok', false, 'ly_do', 'ma_nguoi', 'loi', 'Mã Zalo người bật không hợp lệ');
  end if;

  if not coalesce(p_bat, false) then
    update dat_ban_zalo_nhom set dang_nhan = false, tat_luc = now()
     where chat_id = p_chat_id and dang_nhan
    returning * into v_n;
    update dat_ban_zalo_tin set ket_qua = 'bo_qua', thu_lai_luc = null
     where chat_id = p_chat_id and ket_qua = 'loi';
    return jsonb_build_object('ok', true, 'bat', false, 'da_tat', v_n.chat_id is not null);
  end if;

  if nullif(btrim(p_chi_nhanh_ma), '') is not null then
    select * into v_cn from chi_nhanh where lower(ma) = lower(btrim(p_chi_nhanh_ma)) and dang_hoat_dong;
    if not found then
      return jsonb_build_object('ok', false, 'ly_do', 'sai_ma',
        'ds', (select coalesce(jsonb_agg(c.ma order by c.ma), '[]'::jsonb) from chi_nhanh c where c.dang_hoat_dong));
    end if;
  else
    select count(*) into v_dem from chi_nhanh where dang_hoat_dong;
    if v_dem <> 1 then
      return jsonb_build_object('ok', false, 'ly_do', 'can_ma',
        'ds', (select coalesce(jsonb_agg(c.ma order by c.ma), '[]'::jsonb) from chi_nhanh c where c.dang_hoat_dong));
    end if;
    select * into v_cn from chi_nhanh where dang_hoat_dong;
  end if;

  insert into dat_ban_zalo_nhom as n (chat_id, chi_nhanh_id, them_boi, them_boi_ten)
  values (p_chat_id, v_cn.id, p_nguoi_id, left(nullif(btrim(p_nguoi_ten), ''), 100))
  on conflict (chat_id) do update
     set chi_nhanh_id = excluded.chi_nhanh_id,
         them_boi     = excluded.them_boi,
         them_boi_ten = excluded.them_boi_ten,
         them_luc     = case when n.dang_nhan then n.them_luc else now() end,
         dang_nhan    = true,
         tat_luc      = null;

  return jsonb_build_object('ok', true, 'bat', true, 'chi_nhanh', v_cn.ten, 'ma', v_cn.ma);
end;
$$;

comment on function dat_ban_zalo_dat_nhom(text, boolean, text, text, text) is
  'Edge Function dat-ban-zalo (0132, chỉ service_role — hàm đã kiểm người tag là chủ quán): bật một nhóm Zalo nhận tin đặt bàn của một chi nhánh (chi nhánh duy nhất đang hoạt động, hoặc theo mã), hoặc tắt (tin chờ thử lại thôi gửi). Bật lại nhóm đã tắt: chỉ báo yêu cầu gửi từ lúc bật lại.';


-- =============================================================================
-- 6 · suc_khoe_so_lieu — THÊM Ô dat_ban_zalo (đèn "Báo đặt bàn qua Zalo")
-- =============================================================================
-- Chép nguyên văn bản 0126, thêm một ô trước 'chi_nhanh'. chua_bao: yêu cầu khách tự gửi ở chi nhánh có nhóm đang
-- nhận, gửi sau lúc bật nhóm, quá 10 phút mà chưa tin 'moi' nào tới nhóm và vẫn chờ xác nhận — đếm được cả khi Edge
-- Function chết hẳn (không tạo được dòng tin nào).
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
    'chi_nhanh', v_ds);
end;
$$;


-- =============================================================================
-- 7 · QUYỀN
-- =============================================================================
-- Ba bảng: không vai nào đọc / ghi thẳng (RLS bật, không policy, thu mọi quyền). Bốn hàm: chỉ service_role.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on dat_ban_zalo_cau_hinh from anon';
    execute 'revoke all on dat_ban_zalo_nhom from anon';
    execute 'revoke all on dat_ban_zalo_tin from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on dat_ban_zalo_cau_hinh from authenticated';
    execute 'revoke all on dat_ban_zalo_nhom from authenticated';
    execute 'revoke all on dat_ban_zalo_tin from authenticated';
  end if;
end;
$$;

revoke execute on function dat_ban_zalo_lay_viec(integer) from public;
revoke execute on function dat_ban_zalo_ghi_ket_qua(uuid, boolean, text, text, boolean) from public;
revoke execute on function dat_ban_zalo_ket_thuc_luot(text, text, text, text) from public;
revoke execute on function dat_ban_zalo_dat_nhom(text, boolean, text, text, text) from public;
do $$
declare
  v_ham text;
  v_ds  text[] := array[
    'dat_ban_zalo_lay_viec(integer)',
    'dat_ban_zalo_ghi_ket_qua(uuid, boolean, text, text, boolean)',
    'dat_ban_zalo_ket_thuc_luot(text, text, text, text)',
    'dat_ban_zalo_dat_nhom(text, boolean, text, text, text)'];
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
