-- =============================================================================
-- 0133 · BÁO ĐẶT BÀN BẰNG THÔNG BÁO ĐẨY TRÊN ĐIỆN THOẠI NHÂN VIÊN (Web Push, Khánh 11/12/2026)
-- =============================================================================
-- PHẢI CHẠY SAU 0132 (dat_ban_zalo_nhom, dat_ban_zalo_tin, dat_ban_zalo_lay_viec), 0070 (nhóm vai CRM của crm_cn_duoc).
--
-- Vì sao: Khánh 11/12/2026 — "cần làm cả như cái hộp lead bên gsnoibo ấy… ở đây cũng có thể tạo shortcut điện thoại".
-- Hộp lead của Green Speed (gsnoibo.com/lead) báo ứng viên mới bằng Web Push: nhân viên thêm trang ra màn hình chính
-- (iPhone: Safari, iOS 16.4 trở lên; Android: Chrome), bấm "Bật thông báo", có việc là máy báo như tin nhắn — không
-- cần Zalo. Beeftown làm y như vậy cho /noi-bo/dat-ban; nó cũng là phương án dự phòng nếu Zalo không cho bot tự gửi
-- vào nhóm (tính năng nhóm của bot Zalo còn thử nghiệm).
--
-- CÁCH LÀM — dùng lại nguyên hàng đợi của 0132, không chép lại luật gửi:
--   · Mỗi chi nhánh có một "nơi nhận" kênh push trong dat_ban_zalo_nhom: chat_id = 'web-push.<id chi nhánh>',
--     kenh = 'push'. Nó bật khi người đầu tiên bật thông báo, tắt khi không còn máy nào nhận được. Vì là một dòng
--     dat_ban_zalo_nhom, dat_ban_zalo_lay_viec (0132, KHÔNG đổi) tự xếp tin 'moi' / 'nhac_15' / 'nhac_hen' cho nó —
--     cùng luật, cùng giờ 08:00–23:00, cùng thử lại — và đèn "Báo đặt bàn" đếm nó như một nơi nhận.
--   · Edge Function dat-ban-zalo thấy chat_id 'web-push.…' thì không gọi Zalo mà đẩy tới mọi máy của chi nhánh
--     (dat_ban_push_may_nhan), ghi kết quả từng máy (dat_ban_push_ghi_may). Tin tới được ít nhất một máy = đã gửi.
--   · Khóa VAPID (ký Web Push) do chính Edge Function tạo ở lượt đầu và cất ở dat_ban_push_khoa — Khánh không phải
--     đặt thêm bí mật nào. Chỉ service_role đọc được khóa riêng; nhân viên chỉ nhận khóa công khai.
--
-- AI NHẬN: nhân sự đang làm có vai đọc được đặt bàn — đúng tập của crm_cn_duoc() (0070): chủ sở hữu mọi chi nhánh;
--   quản lý, thu ngân, marketing chi nhánh của mình. Kiểm lại ở MỖI lần gửi: người nghỉ việc, đổi vai, đổi chi nhánh
--   thì thôi nhận ngay, dù máy còn đăng ký. Mỗi người giữ tối đa 5 máy gần nhất.
--
-- KHÔNG LƯU: chữ của tin. Tin đẩy có TÊN khách (Khánh 11/12/2026: "Thêm tên khách"), KHÔNG có số điện thoại, dịp, ghi
--   chú (hiện trên màn hình khóa) — bấm vào mới thấy đủ, ở /noi-bo/dat-ban, sau đăng nhập.
--
-- CÁCH CHẠY: chỉ chạy lên production SAU khi PR được gộp, bằng SQL Editor (cả file một lần), rồi `npm run doi-chieu`
-- phải báo KHỚP. Chạy migration TRƯỚC, deploy Edge Function và web SAU. Web mới trên database chưa có file này: ô
-- thông báo báo "chưa sẵn sàng", trang đặt bàn vẫn chạy. Edge Function mới trên database chưa có file này: lượt gửi
-- Zalo vẫn chạy, chỉ báo lỗi phần khóa thông báo.
-- =============================================================================


-- =============================================================================
-- 1 · NƠI NHẬN CÓ KÊNH: 'zalo' (nhóm Zalo, 0132) hay 'push' (điện thoại của một chi nhánh)
-- =============================================================================
alter table dat_ban_zalo_nhom add column if not exists kenh text not null default 'zalo';
alter table dat_ban_zalo_nhom drop constraint if exists dat_ban_zalo_nhom_kenh;
alter table dat_ban_zalo_nhom add constraint dat_ban_zalo_nhom_kenh check (
  kenh in ('zalo', 'push') and ((kenh = 'push') = (chat_id like 'web-push.%'))
);

comment on column dat_ban_zalo_nhom.kenh is
  'zalo: nhóm Zalo (chat_id do Zalo cấp). push (0133): mọi điện thoại đã bật thông báo của chi nhánh, chat_id = ''web-push.<id chi nhánh>'', them_boi = id nhân sự bật đầu tiên.';


-- =============================================================================
-- 2 · BẢNG
-- =============================================================================
-- Khóa VAPID — một dòng. Edge Function tạo ở lượt đầu (dat_ban_push_khoa).
create table dat_ban_push_khoa (
  id         smallint primary key default 1,
  rieng      jsonb not null,        -- JWK P-256 có d: khóa ký Web Push. CHỈ service_role đọc.
  cong_khai  text not null,         -- 65 byte (04‖x‖y), base64url — trình duyệt cần khi đăng ký
  tao_luc    timestamptz not null default now(),

  constraint dat_ban_push_khoa_mot_dong check (id = 1),
  constraint dat_ban_push_khoa_rieng check (
    rieng ? 'd' and rieng ? 'x' and rieng ? 'y' and rieng ->> 'crv' = 'P-256' and char_length(rieng::text) <= 600),
  constraint dat_ban_push_khoa_cong_khai check (cong_khai ~ '^B[A-Za-z0-9_-]{86}$')
);

comment on table dat_ban_push_khoa is
  'Khóa VAPID ký thông báo đẩy đặt bàn (0133), một dòng. Edge Function dat-ban-zalo tạo ở lượt đầu. Đổi khóa (xóa dòng) = mọi máy phải bấm "Bật thông báo" lại.';

-- Mỗi điện thoại / trình duyệt đã bật thông báo. endpoint do trình duyệt cấp (địa chỉ của dịch vụ đẩy).
create table dat_ban_push_may (
  endpoint     text primary key,
  nhan_su_id   uuid not null references nhan_su(id) on delete cascade,
  p256dh       text not null,                         -- khóa công khai của máy (65 byte, base64url)
  auth         text not null,                         -- bí mật xác thực của máy (16 byte, base64url)
  ua           text,                                  -- trình duyệt lúc bật — để người dùng nhận ra máy của mình
  tao_luc      timestamptz not null default now(),
  dang_ky_luc  timestamptz not null default now(),    -- lần gần nhất trang gửi lại đăng ký (mỗi lần mở trang)
  ok_luc       timestamptz,                           -- dịch vụ đẩy nhận tin gần nhất
  loi_lan      integer not null default 0,            -- số lần hỏng liền nhau
  loi_cuoi     text,
  thu_luc      timestamptz,                           -- người dùng bấm "Gửi thử": lượt kế tiếp gửi một tin thử

  -- Chỉ địa chỉ của dịch vụ đẩy thật (Google, Apple, Mozilla, Microsoft): hàm không bao giờ bị trỏ đi gọi chỗ khác.
  constraint dat_ban_push_may_dia_chi check (
    char_length(endpoint) <= 800
    and endpoint ~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)/'),
  constraint dat_ban_push_may_khoa check (p256dh ~ '^B[A-Za-z0-9_-]{86}$' and auth ~ '^[A-Za-z0-9_-]{22}$'),
  constraint dat_ban_push_may_ngan check (char_length(coalesce(ua, '')) <= 200 and char_length(coalesce(loi_cuoi, '')) <= 200)
);

create index dat_ban_push_may_nguoi_idx on dat_ban_push_may(nhan_su_id);

comment on table dat_ban_push_may is
  'Điện thoại / trình duyệt nhân viên đã bật thông báo đặt bàn (0133). Ghi qua dat_ban_push_dang_ky (chính người đăng nhập), đọc khi gửi qua dat_ban_push_may_nhan (Edge Function). Không vai nào đọc / ghi thẳng.';

alter table dat_ban_push_khoa enable row level security;
alter table dat_ban_push_may enable row level security;


-- =============================================================================
-- 3 · AI NHẬN — dùng chung cho đăng ký, gửi, dọn
-- =============================================================================
-- Đúng tập của crm_cn_duoc() (0070), nhưng hỏi cho MỘT nhân sự bất kỳ (lúc gửi không có ai đăng nhập).
create or replace function dat_ban_push_duoc_nhan(p_ns nhan_su, p_chi_nhanh_id uuid)
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(p_ns.dang_lam, false)
     and p_ns.vai_tro in ('chu_so_huu', 'quan_ly', 'thu_ngan', 'marketing')
     and (p_ns.vai_tro = 'chu_so_huu' or p_ns.chi_nhanh_id = p_chi_nhanh_id);
$$;

comment on function dat_ban_push_duoc_nhan(nhan_su, uuid) is
  'Nhân sự này có được nhận thông báo đặt bàn của chi nhánh này không (0133) — cùng tập với crm_cn_duoc() của 0070: đang làm; chủ sở hữu mọi chi nhánh; quản lý, thu ngân, marketing chi nhánh của mình.';

-- Tắt nơi nhận kênh push của chi nhánh không còn máy nào nhận được; tin hỏng đang chờ thử lại của nó thôi gửi.
create or replace function dat_ban_push_don_nhom()
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  with tat as (
    update dat_ban_zalo_nhom n
       set dang_nhan = false, tat_luc = now()
     where n.kenh = 'push' and n.dang_nhan
       and not exists (select 1 from dat_ban_push_may m join nhan_su ns on ns.id = m.nhan_su_id
                        where dat_ban_push_duoc_nhan(ns, n.chi_nhanh_id))
    returning n.chat_id
  )
  update dat_ban_zalo_tin t set ket_qua = 'bo_qua', thu_lai_luc = null
    from tat where t.chat_id = tat.chat_id and t.ket_qua = 'loi';
end;
$$;

comment on function dat_ban_push_don_nhom() is
  'Nội bộ (0133): tắt nơi nhận kênh push của chi nhánh không còn máy nào được nhận (người nghỉ, máy hủy đăng ký); tin hỏng chờ thử lại của nó thành bo_qua.';


-- =============================================================================
-- 4 · HÀM CỦA NHÂN VIÊN (authenticated) — màn /noi-bo/dat-ban
-- =============================================================================
-- Nhân sự đang đăng nhập, nếu được nhận thông báo đặt bàn ở ít nhất một chi nhánh; null nếu không.
create or replace function dat_ban_push_nguoi()
returns nhan_su
language sql
stable
security definer
set search_path = public
as $$
  select ns.* from nhan_su ns
   where ns.auth_uid = auth.uid() and ns.dang_lam
     and ns.vai_tro in ('chu_so_huu', 'quan_ly', 'thu_ngan', 'marketing')
   limit 1;
$$;

-- Trạng thái cho ô "Thông báo" của màn đặt bàn.
create or replace function dat_ban_push_cua_toi()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ns nhan_su := dat_ban_push_nguoi();
begin
  if v_ns.id is null then
    return '{}'::jsonb;   -- không được nhận: rỗng, như hàm definer khác (test-noi-bo-hoc-vien.mjs)
  end if;
  return jsonb_build_object(
    'duoc', true,
    'khoa', (select cong_khai from dat_ban_push_khoa where id = 1),
    'so_may', (select count(*) from dat_ban_push_may where nhan_su_id = v_ns.id),
    'lan_chay_cuoi', (select lan_chay_cuoi from dat_ban_zalo_cau_hinh where id = 1)
  );
end;
$$;

comment on function dat_ban_push_cua_toi() is
  'Màn /noi-bo/dat-ban (0133): người đang đăng nhập có được nhận thông báo đặt bàn không, khóa công khai VAPID (null khi Edge Function chưa chạy lượt nào), số máy của chính họ, lượt gửi gần nhất.';

-- Bật thông báo cho máy này (mỗi lần mở trang, máy đã cho phép thì trang gửi lại — cập nhật khóa nếu trình duyệt đổi).
create or replace function dat_ban_push_dang_ky(p_endpoint text, p_p256dh text, p_auth text, p_ua text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ns  nhan_su := dat_ban_push_nguoi();
  v_dem integer;
begin
  if v_ns.id is null then
    return '{}'::jsonb;   -- không được nhận: rỗng, như hàm definer khác (test-noi-bo-hoc-vien.mjs)
  end if;
  if not exists (select 1 from dat_ban_push_khoa where id = 1) then
    return jsonb_build_object('ok', false, 'ly_do', 'chua_khoa');
  end if;
  if p_endpoint is null or char_length(p_endpoint) > 800
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)/'
     or p_p256dh is null or p_p256dh !~ '^B[A-Za-z0-9_-]{86}$'
     or p_auth is null or p_auth !~ '^[A-Za-z0-9_-]{22}$' then
    return jsonb_build_object('ok', false, 'ly_do', 'sai_may');
  end if;

  -- Máy dùng chung đổi người: máy thuộc người bật gần nhất — nhưng chỉ khi đúng là đăng ký đó của trình duyệt (cùng
  -- khóa máy). Người khác biết địa chỉ mà gửi khóa khác thì không chiếm được máy (tin sẽ không giải mã được). Rà soát 11/12.
  insert into dat_ban_push_may as m (endpoint, nhan_su_id, p256dh, auth, ua)
  values (p_endpoint, v_ns.id, p_p256dh, p_auth, left(nullif(btrim(p_ua), ''), 200))
  on conflict (endpoint) do update
     set nhan_su_id = excluded.nhan_su_id, p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua,
         dang_ky_luc = now(), loi_lan = 0, loi_cuoi = null
   where m.nhan_su_id = excluded.nhan_su_id or (m.p256dh = excluded.p256dh and m.auth = excluded.auth);
  get diagnostics v_dem = row_count;
  if v_dem = 0 then
    return jsonb_build_object('ok', false, 'ly_do', 'sai_may');
  end if;

  -- Mỗi người tối đa 5 máy gần nhất.
  delete from dat_ban_push_may
   where nhan_su_id = v_ns.id
     and endpoint not in (select endpoint from dat_ban_push_may where nhan_su_id = v_ns.id
                           order by dang_ky_luc desc, tao_luc desc limit 5);

  -- Nơi nhận kênh push của mọi chi nhánh người này được nhận. Bật lại nơi đã tắt: chỉ báo yêu cầu gửi từ lúc này.
  insert into dat_ban_zalo_nhom as n (chat_id, chi_nhanh_id, them_boi, them_boi_ten, kenh)
  select 'web-push.' || c.id::text, c.id, v_ns.id::text, left(v_ns.ho_ten, 100), 'push'
    from chi_nhanh c
   where c.dang_hoat_dong and dat_ban_push_duoc_nhan(v_ns, c.id)
  on conflict (chat_id) do update
     set them_luc  = case when n.dang_nhan then n.them_luc else now() end,
         dang_nhan = true,
         tat_luc   = null;

  perform dat_ban_push_don_nhom();
  return jsonb_build_object('ok', true, 'so_may', (select count(*) from dat_ban_push_may where nhan_su_id = v_ns.id));
end;
$$;

comment on function dat_ban_push_dang_ky(text, text, text, text) is
  'Màn /noi-bo/dat-ban (0133): máy này nhận thông báo đặt bàn của người đang đăng nhập (chỉ vai đọc được đặt bàn). Chỉ nhận địa chỉ dịch vụ đẩy thật; máy của người khác chỉ đổi chủ khi cùng khóa máy; mỗi người 5 máy gần nhất; bật nơi nhận kênh push của chi nhánh. Không được nhận: {}. Lỗi trả ly_do: chua_khoa, sai_may.';

-- Tắt thông báo trên máy này (chỉ máy của chính mình).
create or replace function dat_ban_push_huy(p_endpoint text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ns  nhan_su := dat_ban_push_nguoi();
  v_dem integer;
begin
  if v_ns.id is null then
    return '{}'::jsonb;   -- không được nhận: rỗng, như hàm definer khác (test-noi-bo-hoc-vien.mjs)
  end if;
  delete from dat_ban_push_may where endpoint = p_endpoint and nhan_su_id = v_ns.id;
  get diagnostics v_dem = row_count;
  perform dat_ban_push_don_nhom();
  return jsonb_build_object('ok', true, 'da_huy', v_dem > 0);
end;
$$;

comment on function dat_ban_push_huy(text) is
  'Màn /noi-bo/dat-ban (0133): máy này thôi nhận thông báo (chỉ máy của chính người đăng nhập). Chi nhánh hết máy nhận thì nơi nhận kênh push tắt.';

-- "Gửi thử": lượt kế tiếp của Edge Function gửi một tin thử tới máy này (không dữ liệu khách).
create or replace function dat_ban_push_thu(p_endpoint text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ns  nhan_su := dat_ban_push_nguoi();
  v_dem integer;
begin
  if v_ns.id is null then
    return '{}'::jsonb;   -- không được nhận: rỗng, như hàm definer khác (test-noi-bo-hoc-vien.mjs)
  end if;
  update dat_ban_push_may set thu_luc = now() where endpoint = p_endpoint and nhan_su_id = v_ns.id;
  get diagnostics v_dem = row_count;
  return jsonb_build_object('ok', v_dem > 0, 'ly_do', case when v_dem = 0 then 'chua_dang_ky' end);
end;
$$;

comment on function dat_ban_push_thu(text) is
  'Màn /noi-bo/dat-ban (0133): xin một thông báo thử cho máy này (máy của chính người đăng nhập). Edge Function gửi ở lượt kế tiếp.';


-- =============================================================================
-- 5 · HÀM CỦA EDGE FUNCTION dat-ban-zalo (service_role)
-- =============================================================================
-- Khóa VAPID: chưa có thì cất khóa hàm vừa tạo (lượt chạy đồng thời: dòng đầu thắng, cả hai cùng đọc lại dòng đó).
create or replace function dat_ban_push_khoa(p_rieng jsonb default null, p_cong_khai text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if p_rieng is not null and p_cong_khai is not null then
    insert into dat_ban_push_khoa (id, rieng, cong_khai) values (1, p_rieng, p_cong_khai) on conflict (id) do nothing;
  end if;
  return coalesce((select jsonb_build_object('rieng', rieng, 'cong_khai', cong_khai) from dat_ban_push_khoa where id = 1),
                  '{}'::jsonb);
end;
$$;

comment on function dat_ban_push_khoa(jsonb, text) is
  'Edge Function dat-ban-zalo (0133, chỉ service_role): đọc khóa VAPID; chưa có thì cất khóa hàm vừa tạo. {} = chưa có.';

-- Máy nhận của một nơi nhận kênh push — chỉ máy của người còn được nhận chi nhánh đó, lúc này.
create or replace function dat_ban_push_may_nhan(p_chat_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', m.endpoint, 'p256dh', m.p256dh, 'auth', m.auth)
                            order by m.dang_ky_luc desc), '[]'::jsonb)
    from dat_ban_zalo_nhom n
    join dat_ban_push_may m on true
    join nhan_su ns on ns.id = m.nhan_su_id
   where n.chat_id = p_chat_id and n.kenh = 'push' and dat_ban_push_duoc_nhan(ns, n.chi_nhanh_id);
$$;

comment on function dat_ban_push_may_nhan(text) is
  'Edge Function dat-ban-zalo (0133, chỉ service_role): các máy nhận tin của một nơi nhận kênh push (web-push.<chi nhánh>) — chỉ của nhân sự còn được nhận chi nhánh đó.';

-- Tin thử đang chờ (bấm trong 10 phút qua, người còn được nhận ở đâu đó). Lấy ra là xóa yêu cầu — mỗi lần bấm một tin.
create or replace function dat_ban_push_lay_thu()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  with chon as (
    select m.endpoint, m.thu_luc from dat_ban_push_may m where m.thu_luc is not null for update skip locked
  ), xoa as (
    update dat_ban_push_may m set thu_luc = null from chon where m.endpoint = chon.endpoint
    returning m.endpoint, m.p256dh, m.auth, m.nhan_su_id, chon.thu_luc as luc
  )
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', x.endpoint, 'p256dh', x.p256dh, 'auth', x.auth)), '[]'::jsonb)
    into v
    from xoa x join nhan_su ns on ns.id = x.nhan_su_id
   where x.luc > now() - interval '10 minutes'
     and exists (select 1 from chi_nhanh c where c.dang_hoat_dong and dat_ban_push_duoc_nhan(ns, c.id));
  return v;
end;
$$;

comment on function dat_ban_push_lay_thu() is
  'Edge Function dat-ban-zalo (0133, chỉ service_role): máy đang chờ tin thử (bấm "Gửi thử" trong 10 phút qua); lấy ra là xóa yêu cầu.';

-- Kết quả từng máy: [{endpoint, ma}] — ma = mã HTTP của dịch vụ đẩy, 0 = không tới được. 2xx: nhận; 404 / 410: máy đã
-- hủy đăng ký → xóa; khác: đếm lỗi. Xong thì tắt nơi nhận không còn máy.
create or replace function dat_ban_push_ghi_may(p_ket_qua jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  r      record;
  v_xoa  integer := 0;
begin
  for r in
    select x ->> 'endpoint' as endpoint, coalesce((x ->> 'ma')::integer, 0) as ma
      from jsonb_array_elements(case when jsonb_typeof(p_ket_qua) = 'array' then p_ket_qua else '[]'::jsonb end) x
  loop
    if r.ma between 200 and 299 then
      update dat_ban_push_may set ok_luc = now(), loi_lan = 0, loi_cuoi = null where endpoint = r.endpoint;
    elsif r.ma in (404, 410) then
      delete from dat_ban_push_may where endpoint = r.endpoint;
      v_xoa := v_xoa + 1;
    else
      update dat_ban_push_may
         set loi_lan = loi_lan + 1,
             loi_cuoi = case when r.ma = 0 then 'Không tới được dịch vụ đẩy' else 'Dịch vụ đẩy trả HTTP ' || r.ma end
       where endpoint = r.endpoint;
    end if;
  end loop;
  perform dat_ban_push_don_nhom();
  return jsonb_build_object('ok', true, 'da_xoa', v_xoa);
end;
$$;

comment on function dat_ban_push_ghi_may(jsonb) is
  'Edge Function dat-ban-zalo (0133, chỉ service_role): ghi kết quả đẩy từng máy — 2xx nhận, 404/410 máy đã hủy (xóa), khác đếm lỗi; rồi tắt nơi nhận kênh push không còn máy.';


-- =============================================================================
-- 6 · QUYỀN
-- =============================================================================
-- Hai bảng: không vai nào đọc / ghi thẳng (RLS bật, không policy, thu mọi quyền). Hàm nhân viên: authenticated (hàm tự
-- kiểm vai). Hàm Edge Function: chỉ service_role. Hàm nội bộ: không ai gọi thẳng.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on dat_ban_push_khoa from anon';
    execute 'revoke all on dat_ban_push_may from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on dat_ban_push_khoa from authenticated';
    execute 'revoke all on dat_ban_push_may from authenticated';
  end if;
end;
$$;

revoke execute on function dat_ban_push_duoc_nhan(nhan_su, uuid) from public;
revoke execute on function dat_ban_push_don_nhom() from public;
revoke execute on function dat_ban_push_nguoi() from public;
revoke execute on function dat_ban_push_cua_toi() from public;
revoke execute on function dat_ban_push_dang_ky(text, text, text, text) from public;
revoke execute on function dat_ban_push_huy(text) from public;
revoke execute on function dat_ban_push_thu(text) from public;
revoke execute on function dat_ban_push_khoa(jsonb, text) from public;
revoke execute on function dat_ban_push_may_nhan(text) from public;
revoke execute on function dat_ban_push_lay_thu() from public;
revoke execute on function dat_ban_push_ghi_may(jsonb) from public;

do $$
declare
  v_ham text;
  v_nv  text[] := array[
    'dat_ban_push_cua_toi()',
    'dat_ban_push_dang_ky(text, text, text, text)',
    'dat_ban_push_huy(text)',
    'dat_ban_push_thu(text)'
  ];
  v_dv  text[] := array[
    'dat_ban_push_khoa(jsonb, text)',
    'dat_ban_push_may_nhan(text)',
    'dat_ban_push_lay_thu()',
    'dat_ban_push_ghi_may(jsonb)'
  ];
  v_noi text[] := array[
    'dat_ban_push_duoc_nhan(nhan_su, uuid)',
    'dat_ban_push_don_nhom()',
    'dat_ban_push_nguoi()'
  ];
begin
  foreach v_ham in array v_nv || v_dv || v_noi loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke execute on function %s from anon', v_ham);
    end if;
  end loop;
  foreach v_ham in array v_dv || v_noi loop
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke execute on function %s from authenticated', v_ham);
    end if;
  end loop;
  foreach v_ham in array v_nv loop
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('grant execute on function %s to authenticated', v_ham);
    end if;
  end loop;
  foreach v_ham in array v_dv loop
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('grant execute on function %s to service_role', v_ham);
    end if;
  end loop;
end;
$$;
