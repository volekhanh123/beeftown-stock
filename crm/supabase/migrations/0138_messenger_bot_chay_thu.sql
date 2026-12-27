-- =============================================================================
-- 0138 · BOT MESSENGER CHẠY TRONG EDGE FUNCTION messenger-gui-menu, CÓ CHẾ ĐỘ CHẠY THỬ (Khánh 26/12/2026)
-- =============================================================================
-- PHẢI CHẠY SAU 0053 và 0134. Không đụng bảng CRM, kho nào.
--
-- Vì sao: bot đặt bàn viết từ 27/09/2026 chưa bật lần nào. Đường cũ (/hook/messenger trên web) cần một App Meta riêng, sáu
-- bí mật Worker và một tài khoản máy. Edge Function messenger-gui-menu thì đã nối sẵn App, Trang và bí mật từ 15/12, nên bot
-- chạy luôn ở đó: một App, một lần xin duyệt.
--
-- ĐỔI GÌ
--   1 · Năm RPC máy của 0053 nhận thêm người gọi là service_role (khóa Supabase tự cấp cho Edge Function) — mess_la_may().
--       Vai may_messenger vẫn gọi được như cũ; mọi vai khác và lời gọi không phiên vẫn bị từ chối, đúng câu cũ. Thân bốn hàm
--       chép nguyên văn 0053, chỉ thay dòng kiểm quyền; mess_lay_phien thêm chế độ chạy thử (dưới).
--   2 · CHẠY THỬ: mess_cau_hinh.thu_den (mặc định null = không cho thử). Khi thu_den còn hạn, ai nhắn câu mở thử thì Edge
--       Function gọi mess_thu(psid, true): riêng người đó được bot trả lời tới thu_den, dù bot đang tắt với mọi người khác.
--       mess_lay_phien trả chay_thu = true → hàm không gửi yêu cầu đặt bàn, không hủy bàn thật.
--       Mở thử (chủ quán đồng ý rồi mới chạy):  update mess_cau_hinh set thu_den = now() + interval '24 hours' where id = 1;
--       Đóng ngay:                               update mess_cau_hinh set thu_den = null where id = 1;
--   3 · mess_nhan_vien_tra_loi(psid): tin do Trang gửi (không phải bot) → bot im phut_tam_dung phút cho khách đó. Tin tự động
--       của Meta (lời chào, tin vắng mặt, trả lời theo từ khóa) cũng tới như tin của Trang, nhưng tới trong vài giây sau tin
--       của khách — người thật không gõ kịp. Trong 8 giây sau tin khách thì không tính là nhân viên, và khách chưa nhắn lần nào
--       (lời chào quảng cáo tới trước tin đầu tiên) cũng không tính; trừ câu trả lời mẫu "menu" — câu đó chỉ nhân viên gửi.
--   4 · MỘT KHÁCH MỘT LƯỢT: mess_nhan_luot(psid, tin) giữ lượt 45 giây và nhớ 20 tin gần nhất (chuỗi băm của mã tin).
--       Meta giao lặp một tin → bỏ, khách không nhận hai câu trả lời; hai tin nhắn liền nhau → xử lý lần lượt, tin sau không
--       ghi đè bước của tin trước. Xong thì mess_tra_luot; hàm chết giữa chừng thì lượt tự hết hạn.
--
-- Chạy file này KHÔNG bật gì: dang_bat giữ nguyên (đang false), thu_den null.
-- Không thêm giá trị enum. Không câu raise exception mới. Không xóa dòng nào.
-- Dữ liệu cá nhân: như 0053 — chỉ chuỗi băm của PSID, không nội dung tin. Cột mới chỉ là mốc giờ và chuỗi băm của mã tin.
-- Chỉ chạy lên production sau khi PR được gộp và Khánh đồng ý; chạy migration TRƯỚC, deploy Edge Function SAU.
-- =============================================================================


-- =============================================================================
-- 1 · CỘT MỚI
-- =============================================================================
alter table mess_cau_hinh add column thu_den timestamptz;
alter table mess_phien
  add column thu_den   timestamptz,
  add column khach_luc timestamptz not null default now(),
  add column giu_den   timestamptz,
  add column tin_gan   text[] not null default '{}',
  add constraint mess_phien_tin_gan check (cardinality(tin_gan) <= 20);

comment on column mess_cau_hinh.thu_den is
  'Cho chạy thử bot tới mốc này (0138): ai nhắn câu mở thử thì được bot trả lời, kể cả khi dang_bat = false. Null = không cho thử.';
comment on column mess_phien.thu_den is
  'Khách này đang chạy thử bot tới mốc này (0138). Null = không thử.';
comment on column mess_phien.khach_luc is
  'Lúc khách nhắn tin gần nhất mà bot trả lời (0138) — để phân biệt tin tự động của Meta với tin nhân viên gõ.';
comment on column mess_phien.giu_den is
  'Bot đang trả lời khách này, giữ lượt tới mốc này (0138) — tin sau chờ. Null = rảnh.';
comment on column mess_phien.tin_gan is
  'HMAC của mã 20 tin gần nhất bot đã nhận xử lý (0138) — để bỏ tin Meta giao lặp. Không phải nội dung tin.';


-- =============================================================================
-- 2 · HÀM NỘI BỘ
-- =============================================================================
-- Trong hàm security definer, current_user là chủ hàm; vai thật của lời gọi nằm ở tham số "role" (PostgREST đặt theo khóa,
-- `set role` trong kiểm thử). Người gọi qua API không đặt được tham số này: PostgREST chỉ mở hàm của schema public.
create or replace function mess_la_may()
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce(current_setting('role', true), '') = 'service_role'
      or co_vai_tro(array['may_messenger']::vai_tro[]);
$$;

comment on function mess_la_may() is
  'Người gọi là máy của bot Messenger: Edge Function (service_role) hoặc tài khoản vai may_messenger (0138).';

-- Phiên có mốc thử p_den còn được thử không: cả mốc của phiên lẫn mốc chung phải còn hạn (đóng mốc chung là tắt mọi lượt thử).
create or replace function mess_dang_thu(p_den timestamptz)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(p_den > now(), false)
     and exists (select 1 from mess_cau_hinh c where c.id = 1 and c.thu_den > now());
$$;

comment on function mess_dang_thu(timestamptz) is
  'Hàm nội bộ (0138): lượt chạy thử có mốc p_den còn hiệu lực không.';


-- =============================================================================
-- 3 · NĂM RPC MÁY CỦA 0053 — thay dòng kiểm quyền; mess_lay_phien thêm chạy thử
-- =============================================================================
create or replace function mess_lay_phien(p_psid_bam text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cfg mess_cau_hinh;
  v_p   mess_phien;
  v_thu boolean;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);

  perform mess_don_phien();

  update mess_cau_hinh set lan_nhan_cuoi = now() where id = 1
  returning * into v_cfg;

  select * into v_p from mess_phien where psid_bam = p_psid_bam;
  if not found then
    perform mess_dem('hoi_thoai_moi');
  end if;
  perform mess_dem('tin_nhan');

  -- 0138: bot tắt nhưng khách này đang chạy thử → với riêng khách này coi như bật.
  v_thu := not v_cfg.dang_bat and mess_dang_thu(v_p.thu_den);

  -- 0138: bot sắp trả lời thì ghi mốc tin của khách (mess_nhan_vien_tra_loi cần), kể cả khi khách chưa có phiên.
  if v_cfg.dang_bat or v_thu then
    insert into mess_phien (psid_bam) values (p_psid_bam)
    on conflict (psid_bam) do update set khach_luc = now();
  end if;

  return jsonb_build_object(
    'dang_bat', v_cfg.dang_bat or v_thu,
    'chay_thu', v_thu,
    'loi_chao', v_cfg.loi_chao,
    'phut_tam_dung', v_cfg.phut_tam_dung,
    'phien', mess_phien_json(v_p));
end;
$$;

comment on function mess_lay_phien is
  'Máy Messenger: bước hội thoại của một khách (theo PSID đã băm) + bot bật/tắt, lời chào. dang_bat = true cả khi khách này đang chạy thử (chay_thu). Đếm tin nhận, hội thoại mới; dọn phiên > 30 ngày (0053, 0138).';

create or replace function mess_luu_phien(
  p_psid_bam      text,
  p_buoc          text    default null,
  p_du_lieu       jsonb   default null,
  p_tam_dung_phut integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p mess_phien;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);

  if p_buoc is not null and p_buoc !~ '^[a-z][a-z0-9_]{0,39}$' then
    raise exception 'Bước hội thoại không hợp lệ' using errcode = 'check_violation';
  end if;
  if p_du_lieu is not null
     and (jsonb_typeof(p_du_lieu) <> 'object' or octet_length(p_du_lieu::text) > 4000) then
    raise exception 'Dữ liệu phiên phải là đối tượng JSON không quá 4000 byte' using errcode = 'check_violation';
  end if;
  if p_tam_dung_phut is not null and p_tam_dung_phut not between 0 and 1440 then
    raise exception 'Số phút tạm dừng từ 0 đến 1440' using errcode = 'check_violation';
  end if;

  perform mess_don_phien();

  insert into mess_phien (psid_bam) values (p_psid_bam) on conflict (psid_bam) do nothing;

  update mess_phien
  set buoc         = coalesce(p_buoc, buoc),
      du_lieu      = coalesce(p_du_lieu, du_lieu),
      tam_dung_den = case
                       when p_tam_dung_phut is null then tam_dung_den
                       when p_tam_dung_phut = 0     then null
                       else now() + make_interval(mins => p_tam_dung_phut)
                     end,
      cap_nhat     = now()
  where psid_bam = p_psid_bam
  returning * into v_p;

  return jsonb_build_object(
    'ok', true, 'buoc', v_p.buoc, 'du_lieu', v_p.du_lieu,
    'tam_dung_den', v_p.tam_dung_den, 'dang_tam_dung', coalesce(v_p.tam_dung_den > now(), false),
    'cap_nhat', v_p.cap_nhat);
end;
$$;

create or replace function mess_ghi_tra_cuu(p_psid_bam text, p_thanh_cong boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p        mess_phien;
  v_truoc    boolean;
  v_khoa     boolean;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);
  if p_thanh_cong is null then
    raise exception 'Thiếu kết quả tra cứu' using errcode = 'check_violation';
  end if;

  perform mess_don_phien();

  insert into mess_phien (psid_bam) values (p_psid_bam) on conflict (psid_bam) do nothing;
  select * into v_p from mess_phien where psid_bam = p_psid_bam for update;

  -- Hết cửa sổ 15 phút: bộ đếm về 0.
  if v_p.sai_tu is null or v_p.sai_tu <= now() - interval '15 minutes' then
    v_p.tra_cuu_sai := 0;
    v_p.sai_tu := null;
  end if;
  v_truoc := v_p.tra_cuu_sai >= 5;

  if not p_thanh_cong then
    v_p.tra_cuu_sai := least(v_p.tra_cuu_sai + 1, 1000);
    if v_p.sai_tu is null or v_p.tra_cuu_sai >= 5 then
      v_p.sai_tu := now();
    end if;
  end if;
  v_khoa := v_p.tra_cuu_sai >= 5;

  update mess_phien
  set tra_cuu_sai = v_p.tra_cuu_sai, sai_tu = v_p.sai_tu, cap_nhat = now()
  where psid_bam = p_psid_bam;

  perform mess_dem('tra_cuu');
  if v_khoa and not v_truoc then
    perform mess_dem('bi_khoa');
  end if;

  return jsonb_build_object(
    'ok', true, 'bi_khoa', v_khoa, 'tra_cuu_sai', v_p.tra_cuu_sai,
    'khoa_den', case when v_khoa then v_p.sai_tu + interval '15 minutes' end);
end;
$$;

create or replace function mess_xin_dat_ban(p_psid_bam text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p   mess_phien;
  v_nay date := hom_nay_vn();
  v_dem smallint;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);

  perform mess_don_phien();

  insert into mess_phien (psid_bam) values (p_psid_bam) on conflict (psid_bam) do nothing;
  select * into v_p from mess_phien where psid_bam = p_psid_bam for update;

  if v_p.dat_ban_luc is not null and v_p.dat_ban_luc > now() - interval '5 seconds' then
    return jsonb_build_object('ok', false, 'ly_do', 'dang_gui');
  end if;

  v_dem := case when v_p.dat_ban_ngay is distinct from v_nay then 0 else v_p.dat_ban_dem end;
  if v_dem >= 5 then
    return jsonb_build_object('ok', false, 'ly_do', 'qua_luot');
  end if;

  update mess_phien
  set dat_ban_ngay = v_nay, dat_ban_dem = v_dem + 1, dat_ban_luc = now(), cap_nhat = now()
  where psid_bam = p_psid_bam;

  return jsonb_build_object('ok', true, 'con_lai', 5 - (v_dem + 1));
end;
$$;

create or replace function mess_ghi_su_kien(p_loai text, p_loi text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dem integer;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;

  if p_loai is null or p_loai not in ('dat_ban', 'dat_ban_that_bai', 'huy_dat_ban', 'hoi_dap',
                                      'gap_nhan_vien', 'nhan_vien_tra_loi', 'loi') then
    raise exception 'Loại sự kiện Messenger không hợp lệ: %', coalesce(p_loai, '(rỗng)')
      using errcode = 'check_violation';
  end if;

  v_dem := mess_dem(p_loai);

  if nullif(btrim(p_loi), '') is not null then
    update mess_cau_hinh set loi_cuoi = mess_sach_loi(p_loi), loi_cuoi_luc = now() where id = 1;
  end if;

  -- Giữ 400 ngày.
  delete from mess_thong_ke_ngay where ngay < hom_nay_vn() - 400;

  return jsonb_build_object('ok', true, 'ngay', to_char(hom_nay_vn(), 'YYYY-MM-DD'),
                            'loai', p_loai, 'dem', v_dem);
end;
$$;


-- =============================================================================
-- 4 · BỐN RPC MÁY MỚI
-- =============================================================================
-- Gọi sau mess_lay_phien, khi bot sắp trả lời. p_tin_bam = HMAC của mã tin (null: tin không có mã, không chặn lặp được).
-- → { ok: true, phien } — phiên đọc lại sau khi giữ được lượt; phien = null là khách mới, chưa nhắn lần nào
-- | { ok: false, ly_do: 'lap' (tin này đã nhận rồi) | 'ban' (lượt trước của khách này chưa xong — hỏi lại sau) }
create or replace function mess_nhan_luot(p_psid_bam text, p_tin_bam text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_p mess_phien;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);
  if p_tin_bam is not null then
    perform mess_kiem_psid(p_tin_bam);
  end if;

  insert into mess_phien (psid_bam) values (p_psid_bam) on conflict (psid_bam) do nothing;
  select * into v_p from mess_phien where psid_bam = p_psid_bam for update;

  if p_tin_bam = any(v_p.tin_gan) then
    return jsonb_build_object('ok', false, 'ly_do', 'lap');
  end if;
  if v_p.giu_den > now() then
    return jsonb_build_object('ok', false, 'ly_do', 'ban');
  end if;

  update mess_phien
  set giu_den = now() + interval '45 seconds',
      tin_gan = case when p_tin_bam is null then tin_gan
                     else (array_prepend(p_tin_bam, tin_gan))[1:20] end
  where psid_bam = p_psid_bam;

  -- Dòng vừa tạo ở mess_lay_phien, chưa tin nào được xử lý → với buocTiep là khách mới (chào hỏi).
  return jsonb_build_object('ok', true, 'phien',
    case when v_p.tin_gan = '{}' and v_p.buoc = 'menu' and v_p.du_lieu = '{}'::jsonb and v_p.tam_dung_den is null
              and v_p.tra_cuu_sai = 0 and v_p.dat_ban_ngay is null
         then null else mess_phien_json(v_p) end);
end;
$$;

comment on function mess_nhan_luot(text, text) is
  'Máy Messenger (0138): giữ lượt trả lời một khách trong 45 giây, bỏ tin Meta giao lặp. Xong thì mess_tra_luot.';

-- Chỉ trả lượt của chính tin đó: lượt đã hết hạn và tin sau đang giữ thì không đụng.
create or replace function mess_tra_luot(p_psid_bam text, p_tin_bam text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);
  update mess_phien set giu_den = null
  where psid_bam = p_psid_bam and (p_tin_bam is null or tin_gan[1] = p_tin_bam);
  return jsonb_build_object('ok', true);
end;
$$;

comment on function mess_tra_luot(text, text) is
  'Máy Messenger (0138): bot trả lời xong khách này, tin kế tiếp được xử lý ngay.';

-- mess_thu(psid, true)  → { ok: true, thu_den } | { ok: false, ly_do: 'dang_bat' (bot đang bật cho mọi người, không cần thử)
--                         | 'chua_mo' (chủ quán chưa mở chạy thử, hoặc đã hết hạn) }. Được thử thì bắt đầu lại từ menu, bỏ tạm dừng.
-- mess_thu(psid, false) → { ok: true } — thôi thử; không có phiên cũng ok.
create or replace function mess_thu(p_psid_bam text, p_bat boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cfg mess_cau_hinh;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);

  if p_bat is not true then
    update mess_phien set thu_den = null where psid_bam = p_psid_bam;
    return jsonb_build_object('ok', true);
  end if;

  select * into v_cfg from mess_cau_hinh where id = 1;
  if v_cfg.dang_bat then
    return jsonb_build_object('ok', false, 'ly_do', 'dang_bat');
  end if;
  if v_cfg.thu_den is null or v_cfg.thu_den <= now() then
    return jsonb_build_object('ok', false, 'ly_do', 'chua_mo');
  end if;

  insert into mess_phien (psid_bam, thu_den) values (p_psid_bam, v_cfg.thu_den)
  on conflict (psid_bam) do update
    set thu_den = excluded.thu_den, buoc = 'menu', du_lieu = '{}'::jsonb, tam_dung_den = null,
        khach_luc = now(), cap_nhat = now();
  return jsonb_build_object('ok', true, 'thu_den', v_cfg.thu_den);
end;
$$;

comment on function mess_thu(text, boolean) is
  'Máy Messenger (0138): bật / thôi chạy thử bot cho một khách. Chỉ bật được khi mess_cau_hinh.thu_den còn hạn và bot đang tắt.';

-- → { tam_dung: true } bot im phut_tam_dung phút cho khách này
-- | { tam_dung: false, ly_do: 'bot_tat' (bot tắt, khách không chạy thử — không ghi gì) | 'tu_dong' (≤ 8 giây sau tin khách, hoặc
--     khách chưa nhắn lần nào từ khi bot bật: lời chào của quảng cáo tới trước tin đầu tiên) }
-- p_chac_chan = true: Edge Function nhận ra câu trả lời mẫu của nhân viên → im ngay, không xét 8 giây.
create or replace function mess_nhan_vien_tra_loi(p_psid_bam text, p_chac_chan boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cfg mess_cau_hinh;
  v_p   mess_phien;
begin
  if not mess_la_may() then
    raise exception 'Chỉ tài khoản máy Messenger mới gọi được hàm này'
      using errcode = 'insufficient_privilege';
  end if;
  perform mess_kiem_psid(p_psid_bam);

  select * into v_cfg from mess_cau_hinh where id = 1;
  select * into v_p from mess_phien where psid_bam = p_psid_bam;

  if not v_cfg.dang_bat and not mess_dang_thu(v_p.thu_den) then
    return jsonb_build_object('tam_dung', false, 'ly_do', 'bot_tat');
  end if;
  if p_chac_chan is not true and (v_p.psid_bam is null or v_p.khach_luc > now() - interval '8 seconds') then
    return jsonb_build_object('tam_dung', false, 'ly_do', 'tu_dong');
  end if;

  insert into mess_phien (psid_bam, tam_dung_den)
  values (p_psid_bam, now() + make_interval(mins => v_cfg.phut_tam_dung))
  on conflict (psid_bam) do update set tam_dung_den = excluded.tam_dung_den, cap_nhat = now();
  perform mess_dem('nhan_vien_tra_loi');
  return jsonb_build_object('tam_dung', true);
end;
$$;

comment on function mess_nhan_vien_tra_loi(text, boolean) is
  'Máy Messenger (0138): Trang vừa gửi tin không phải của bot → bot im cho khách đó. Bỏ qua khi bot tắt, và tin tự động của Meta (≤ 8 giây sau tin khách, hoặc trước tin đầu tiên của khách).';


-- =============================================================================
-- 5 · QUYỀN
-- =============================================================================
revoke execute on function mess_la_may() from public;
revoke execute on function mess_dang_thu(timestamptz) from public;
revoke execute on function mess_thu(text, boolean) from public;
revoke execute on function mess_nhan_vien_tra_loi(text, boolean) from public;
revoke execute on function mess_nhan_luot(text, text) from public;
revoke execute on function mess_tra_luot(text, text) from public;
do $$
declare
  v_ham text;
begin
  -- Sáu hàm mới: anon và người đăng nhập không gọi được (0053: năm RPC cũ giữ nguyên quyền của authenticated).
  foreach v_ham in array array['mess_la_may()', 'mess_dang_thu(timestamptz)', 'mess_thu(text, boolean)',
                               'mess_nhan_vien_tra_loi(text, boolean)', 'mess_nhan_luot(text, text)', 'mess_tra_luot(text, text)'] loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke execute on function %s from anon', v_ham);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke execute on function %s from authenticated', v_ham);
    end if;
  end loop;
  -- Chín RPC mà Edge Function gọi.
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    foreach v_ham in array array['mess_lay_phien(text)', 'mess_luu_phien(text, text, jsonb, integer)',
                                 'mess_ghi_tra_cuu(text, boolean)', 'mess_xin_dat_ban(text)', 'mess_ghi_su_kien(text, text)',
                                 'mess_thu(text, boolean)', 'mess_nhan_vien_tra_loi(text, boolean)',
                                 'mess_nhan_luot(text, text)', 'mess_tra_luot(text, text)'] loop
      execute format('grant execute on function %s to service_role', v_ham);
    end loop;
  end if;
end;
$$;
