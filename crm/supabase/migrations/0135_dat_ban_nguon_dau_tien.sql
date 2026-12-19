-- =============================================================================
-- BEEFTOWN CRM — 0135 · NGUỒN ĐẦU TIÊN CỦA YÊU CẦU ĐẶT BÀN, CÁCH BIẾT NGUỒN (Khánh 18/12/2026)
-- =============================================================================
-- VÌ SAO (audit giữ nguồn khách 18/12/2026, GEO_TRACKING\DE_XUAT_PHASE2_2026-12-18\08_AUDIT_NGUON_KHACH_DatBan.md;
-- Khánh: "Duyệt, làm PR" cho đề xuất A)
--
--   Trang Đặt bàn chỉ chép utm_* của CHÍNH địa chỉ của nó vào form. Khách vào trang chủ, thực đơn hay bài viết trước
--   rồi mới bấm Đặt bàn, hoặc đổi ngôn ngữ, thì database ghi trống; trang dẫn tới (referrer) không được lưu ở đâu cả
--   (tao_dat_ban luôn nhận p_trang_gioi_thieu = null). Đo trên máy: 6 trên 8 hành trình có utm bị mất utm; 2 hành
--   trình chỉ có trang dẫn tới (Google, Tripadvisor) mất luôn trang dẫn tới.
--
--   Web mới (cùng PR, web/src/lib/so-nguon.ts) giữ một "sổ nguồn" trong sessionStorage của thẻ trình duyệt: lượt vào có
--   utm → nguồn đó; không utm mà trang dẫn tới là trang ngoài → tên miền trang đó, medium "referral"; không có cả hai
--   (gõ thẳng, bookmark, app bỏ referrer, về từ cổng VNPay) → KHÔNG ghi gì, lượt trực tiếp không bao giờ đè nguồn đã
--   có. Sổ có hai mục:
--   nguồn ĐẦU TIÊN của thẻ và nguồn GẦN NHẤT. Form đặt bàn gửi cả hai.
--
-- ĐỔI GÌ
--
--   1. Năm cột mới trên dat_ban:
--        nguon_cach          — cách biết nguồn gần nhất (đang ở utm_*): 'utm' (link gắn mã) | 'referrer' (theo trang
--                              dẫn tới) | null (không rõ: dòng trước 0135, Messenger, nhân viên ghi hộ, lượt gửi tay).
--        nguon_dau_source / nguon_dau_medium / nguon_dau_campaign — nguồn ĐẦU TIÊN của thẻ trình duyệt.
--        nguon_dau_cach      — như nguon_cach, cho nguồn đầu tiên.
--      utm_* giữ nghĩa cũ và nay là nguồn GẦN NHẤT. trang_gioi_thieu (có từ 0004) nay nhận TÊN MIỀN trang ngoài đã dẫn
--      khách tới ở lượt vào của nguồn gần nhất (không bao giờ là đường dẫn đầy đủ). Không điền ngược cho dòng cũ.
--      Ràng buộc dat_ban_nguon_hop_le: hai cột cách chỉ nhận 'utm' / 'referrer' / null; ba cột nguồn đầu ≤ 300 ký tự
--      (như utm_* ở dat_ban_chu_ngan, 0121).
--   2. tao_dat_ban: thêm 5 tham số CUỐI, đều mặc định null → mọi lời gọi cũ (theo tên: website trước PR này, Messenger,
--      messenger-anon.ts; theo vị trí: kiểm thử, SQL Editor) chạy y như trước. Thân là 0121 NGUYÊN VĂN, thêm một khối
--      0135 sau khối 0121: cắt ba cột nguồn đầu còn 100 ký tự (như utm, 0121); cách lạ hoặc cách đứng một mình (nhóm
--      của nó không có giá trị nào) thành null. Bước "gửi lại y hệt trong 10 phút" (0062) KHÔNG so nguồn: gửi lại vẫn
--      trả dòng cũ với nguồn cũ. Hồ sơ khách mới (tim_hoac_tao_khach) vẫn nhận utm_* như trước.
--      Đổi danh sách tham số nên create or replace không dùng được (sẽ thành hàm thứ hai cùng tên — PostgREST báo
--      "không chọn được hàm"): drop bản 14 tham số rồi create NGAY trong file, rồi đặt lại quyền như 0127: không public,
--      cấp lại cho anon; authenticated giữ quyền mặc định của Supabase như trước (nhân viên ghi hộ gọi được, bị chặn ở
--      bước tạo khách nếu không phải nhân sự — test-quyen-ham-crm.mjs). Không hàm hay view nào phụ thuộc tao_dat_ban
--      (drop không cascade — có thì file này dừng, không âm thầm xóa thứ khác).
--   3. Trigger mới dat_ban_khoa_nguon_dau (BEFORE UPDATE): có phiên đăng nhập thì không đổi được 5 cột mới — cùng luật,
--      cùng câu với utm_* / trang_gioi_thieu trong dat_ban_kiem_sua (0069). Trigger riêng để không phải chép lại thân
--      dat_ban_kiem_sua.
--
-- KHÔNG ĐỔI: GA4 (không gửi thêm gì), cột nào của bảng nào khác, quyền đọc dat_ban (nhân viên chi nhánh đọc cả 5 cột mới
-- qua policy cũ), không câu delete, không đổi dữ liệu cũ.
--
-- XẾP NHÓM AI LÀM Ở KHÂU BÁO CÁO, không ở database: dòng không có nguồn là "không xác định / trực tiếp", không bao giờ
-- được tính là AI.
--
-- CHẠY LÊN PRODUCTION: chỉ SAU khi PR được gộp, bằng SQL Editor hoặc psql (không dùng apply_migration của Supabase MCP),
-- cả file một lần (SQL Editor chạy cả file trong một giao dịch — không có lúc nào hàm vắng mặt), rồi `npm run doi-chieu`
-- phải báo KHỚP. Thứ tự với deploy web: trước hay sau đều được. Web mới gọi bằng tham số mới; database chưa có 0135 thì
-- PostgREST trả PGRST202 ("không tìm thấy hàm") — lúc đó hàm chưa chạy, chưa ghi gì — và web gửi lại đúng lời gọi cũ
-- (lib/dat-ban.ts, guiYeuCauDatBan). Web cũ gọi hàm mới bằng 14 tham số cũ: chạy như trước.
--
-- Kiểm thử: crm/test/test-cong-khai-nguon-khach.mjs (nhóm 8 trở đi), web/kiem-tra/thu-day-du.mjs nhóm 19b (11 hành trình
-- trên Chromium thật, gồm đủ các hành trình của audit).
-- =============================================================================


-- =============================================================================
-- 1 · CỘT MỚI
-- =============================================================================
alter table dat_ban
  add column nguon_cach         text,
  add column nguon_dau_source   text,
  add column nguon_dau_medium   text,
  add column nguon_dau_campaign text,
  add column nguon_dau_cach     text;

alter table dat_ban
  add constraint dat_ban_nguon_hop_le check (
        (nguon_cach is null or nguon_cach in ('utm', 'referrer'))
    and (nguon_dau_cach is null or nguon_dau_cach in ('utm', 'referrer'))
    and char_length(coalesce(nguon_dau_source, '')) <= 300
    and char_length(coalesce(nguon_dau_medium, '')) <= 300
    and char_length(coalesce(nguon_dau_campaign, '')) <= 300);

comment on column dat_ban.nguon_cach is
  'Cách biết nguồn gần nhất (utm_*) — 0135: utm = link gắn mã chiến dịch; referrer = theo tên miền trang ngoài đã dẫn khách tới (utm_source = tên miền, utm_medium = referral); null = không rõ (dòng trước 0135, Messenger, ghi hộ).';
comment on column dat_ban.nguon_dau_source is
  'Nguồn ĐẦU TIÊN của thẻ trình duyệt đã gửi yêu cầu (0135, sổ nguồn sessionStorage của web). utm_* là nguồn gần nhất.';
comment on column dat_ban.nguon_dau_medium is 'Như nguon_dau_source (0135).';
comment on column dat_ban.nguon_dau_campaign is 'Như nguon_dau_source (0135).';
comment on column dat_ban.nguon_dau_cach is 'Cách biết nguồn đầu tiên: utm / referrer / null (0135).';
comment on column dat_ban.trang_gioi_thieu is
  'Tên miền trang ngoài đã dẫn khách tới ở lượt vào của nguồn gần nhất (web từ 0135; trước đó luôn null). Chỉ tên miền, không đường dẫn.';
comment on constraint dat_ban_nguon_hop_le on dat_ban is
  'Hai cột cách chỉ nhận utm / referrer / null; ba cột nguồn đầu tiên tối đa 300 ký tự như utm_* (0135). tao_dat_ban cắt còn 100.';


-- =============================================================================
-- 2 · NHÂN VIÊN KHÔNG SỬA ĐƯỢC NGUỒN MỚI — như utm_* trong dat_ban_kiem_sua (0069)
-- =============================================================================
create or replace function dat_ban_khoa_nguon_dau()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Không phiên: tao_dat_ban của website và Messenger (anon), SQL Editor, service_role — như dat_ban_kiem_sua.
  if not co_phien_dang_nhap() then
    return new;
  end if;
  if new.nguon_cach is distinct from old.nguon_cach
     or new.nguon_dau_source is distinct from old.nguon_dau_source
     or new.nguon_dau_medium is distinct from old.nguon_dau_medium
     or new.nguon_dau_campaign is distinct from old.nguon_dau_campaign
     or new.nguon_dau_cach is distinct from old.nguon_dau_cach then
    raise exception 'Không sửa được khách, chi nhánh, mã đặt bàn, đồng ý nhận tin hay nguồn của một đặt bàn'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

comment on function dat_ban_khoa_nguon_dau() is
  'Trigger (0135): có phiên đăng nhập thì không đổi được nguon_cach, nguon_dau_* — cùng luật, cùng câu với utm_* trong dat_ban_kiem_sua (0069).';

drop trigger if exists dat_ban_khoa_nguon_dau on dat_ban;
create trigger dat_ban_khoa_nguon_dau
  before update on dat_ban
  for each row execute function dat_ban_khoa_nguon_dau();


-- =============================================================================
-- 3 · ĐẶT BÀN — thân 0121_do_dai_van_ban_cong_khai nguyên văn, thêm 5 tham số cuối và khối 0135
-- =============================================================================
drop function if exists tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet);

create function tao_dat_ban(
  p_chi_nhanh_ma text,
  p_sdt          text,
  p_ho_ten       text,
  p_ngay         date,
  p_gio          time,
  p_so_khach     smallint,
  p_dip          text default null,
  p_ghi_chu      text default null,
  p_dong_y       boolean default false,
  p_utm_source   text default null,
  p_utm_medium   text default null,
  p_utm_campaign text default null,
  p_trang_gioi_thieu text default null,
  p_ip           inet default null,
  -- 0135 · cách biết nguồn gần nhất (utm_*) và nguồn đầu tiên của thẻ trình duyệt
  p_nguon_cach         text default null,
  p_nguon_dau_source   text default null,
  p_nguon_dau_medium   text default null,
  p_nguon_dau_campaign text default null,
  p_nguon_dau_cach     text default null
)
returns table (
  dat_ban_id uuid,
  ma_dat_ban text,
  con_trong  integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cn     chi_nhanh;
  v_khach  khach_hang;
  v_trong  integer;
  v_dat    dat_ban;
  v_sdt    text;
  v_dem    integer;
begin
  -- ---- 0121 · Giới hạn độ dài chữ — đứng đầu, cho mọi người gọi (website, Messenger, nhân viên ghi hộ) ----
  -- Ghi chú không đếm \r: trình duyệt đếm một lần xuống dòng là 1 ký tự nhưng gửi lên \r\n.
  if char_length(coalesce(p_ho_ten, '')) > 120 then
    raise exception 'Họ tên dài quá 120 ký tự' using errcode = 'check_violation';
  end if;
  if char_length(replace(coalesce(p_ghi_chu, ''), E'\r', '')) > 500 then
    raise exception 'Ghi chú dài quá 500 ký tự' using errcode = 'check_violation';
  end if;
  if char_length(coalesce(p_dip, '')) > 100 then
    raise exception 'Dịp dài quá 100 ký tự' using errcode = 'check_violation';
  end if;
  -- utm và trang giới thiệu do trình duyệt tự gắn, khách không gõ: cắt như ghi_su_kien_web (0084) —
  -- không vì một đường dẫn dài mà mất yêu cầu của khách.
  p_utm_source       := left(p_utm_source, 100);
  p_utm_medium       := left(p_utm_medium, 100);
  p_utm_campaign     := left(p_utm_campaign, 100);
  p_trang_gioi_thieu := left(p_trang_gioi_thieu, 300);
  -- ---- Hết phần 0121 -------------------------------------------------------------------------

  -- ---- 0135 · Nguồn đầu tiên, cách biết nguồn — trình duyệt tự gắn, khách không gõ: cắt và lọc, không từ chối ----
  p_nguon_dau_source   := left(p_nguon_dau_source, 100);
  p_nguon_dau_medium   := left(p_nguon_dau_medium, 100);
  p_nguon_dau_campaign := left(p_nguon_dau_campaign, 100);
  -- Cách chỉ có nghĩa khi nhóm của nó có ít nhất một giá trị, và chỉ nhận hai chữ đã định.
  if p_nguon_cach is null or p_nguon_cach not in ('utm', 'referrer')
     or coalesce(nullif(p_utm_source, ''), nullif(p_utm_medium, ''), nullif(p_utm_campaign, '')) is null then
    p_nguon_cach := null;
  end if;
  if p_nguon_dau_cach is null or p_nguon_dau_cach not in ('utm', 'referrer')
     or coalesce(nullif(p_nguon_dau_source, ''), nullif(p_nguon_dau_medium, ''), nullif(p_nguon_dau_campaign, '')) is null then
    p_nguon_dau_cach := null;
  end if;
  -- ---- Hết phần 0135 — từ đây là nguyên văn 0084 ---------------------------------------------

  if not cong_tac_bat('form_dat_ban_dang_mo') then
    raise exception 'Form đặt bàn đang tạm đóng'
      using errcode = 'check_violation';
  end if;

  select * into v_cn from chi_nhanh
  where lower(ma) = lower(p_chi_nhanh_ma) and dang_hoat_dong;
  if not found then
    raise exception 'Không tìm thấy chi nhánh %', p_chi_nhanh_ma
      using errcode = 'foreign_key_violation';
  end if;

  -- 0062: dời lên từ sau bước kiểm ngày giờ — hai lượt gửi chồng nhau xếp hàng
  -- ở đây, lượt sau thấy dòng lượt trước vừa ghi.
  perform 1 from chi_nhanh where id = v_cn.id for update;

  -- ---- 0062 · Gửi lại y hệt trong 10 phút → trả lại dòng cũ ---------------
  if not co_phien_dang_nhap() then
    select d.* into v_dat
    from dat_ban d
    join khach_hang k on k.id = d.khach_hang_id
    where d.chi_nhanh_id = v_cn.id
      and d.ngay = p_ngay
      and d.gio = p_gio
      and d.trang_thai = 'cho_xac_nhan'
      and d.created_at > now() - interval '10 minutes'
      and k.sdt = chuan_hoa_sdt(p_sdt)
      and d.so_khach = p_so_khach
      and d.dip is not distinct from p_dip
      and d.ghi_chu is not distinct from p_ghi_chu
      and d.dong_y_nhan_tin = p_dong_y
    order by d.created_at desc
    limit 1;

    if found then
      return query
      select v_dat.id, v_dat.ma_dat_ban,
             so_ban_con_trong(v_cn.id, p_ngay, p_gio);
      return;
    end if;
  end if;
  -- ---- Hết phần 0062 — từ đây là nguyên văn 0013 --------------------------

  if p_ngay < hom_nay_vn() then
    raise exception 'Không thể đặt bàn cho ngày trong quá khứ'
      using errcode = 'check_violation';
  end if;

  if p_ngay = hom_nay_vn() and p_gio <= gio_vn() then
    raise exception 'Khung giờ % hôm nay đã qua', p_gio
      using errcode = 'check_violation';
  end if;

  v_trong := so_ban_con_trong(v_cn.id, p_ngay, p_gio);
  if v_trong <= 0 then
    raise exception 'Khung giờ % ngày % đã hết bàn', p_gio, p_ngay
      using errcode = 'check_violation';
  end if;

  -- ---- 0084 · Giới hạn tần suất cho lời gọi không phiên ---------------------
  -- Đứng sau mọi bước kiểm: yêu cầu sai (ngày qua, hết bàn) nhận đúng câu của
  -- nó và không tốn lượt. Lượt lấy ở đây hủy theo nếu bước sau ném lỗi.
  if not co_phien_dang_nhap() then
    v_sdt := chuan_hoa_sdt(p_sdt);

    -- Theo số điện thoại: yêu cầu còn chờ xác nhận, từ hôm nay trở đi. Khoá
    -- theo số trước khi đếm — hai lượt cùng số ở hai chi nhánh không cùng lọt.
    if v_sdt is not null then
      perform pg_advisory_xact_lock(hashtext('dat_ban_sdt:' || v_sdt));
      select count(*) into v_dem
      from dat_ban d
      join khach_hang k on k.id = d.khach_hang_id
      where k.sdt = v_sdt
        and d.trang_thai = 'cho_xac_nhan'
        and d.ngay >= hom_nay_vn();
      if v_dem >= 3 then
        raise exception 'Số điện thoại này đã có nhiều yêu cầu đặt bàn đang chờ nhà hàng xác nhận, vui lòng gọi nhà hàng'
          using errcode = 'check_violation';
      end if;
    end if;

    -- Theo IP. p_ip do người gọi truyền — lớp mỏng. Null (bot Messenger) không
    -- có xô riêng: xem đầu file.
    if p_ip is not null
       and not gioi_han_lay_luot('tao_dat_ban', 'ip:' || host(p_ip), 5, interval '1 hour') then
      raise exception 'Mạng bạn đang dùng đã gửi quá nhiều yêu cầu đặt bàn, vui lòng thử lại sau hoặc gọi nhà hàng'
        using errcode = 'check_violation';
    end if;

    -- Theo chi nhánh: lớp kẻ gọi thẳng không lách được.
    if not gioi_han_lay_luot('tao_dat_ban', 'cn:' || v_cn.id::text, 30, interval '1 hour') then
      raise exception 'Hệ thống đang nhận quá nhiều yêu cầu, vui lòng thử lại sau hoặc liên hệ trực tiếp với nhà hàng'
        using errcode = 'check_violation';
    end if;
  end if;
  -- ---- Hết phần 0084 -----------------------------------------------------------

  v_khach := tim_hoac_tao_khach(p_sdt, p_ho_ten, v_cn.id,
                                p_utm_source, p_utm_medium, p_utm_campaign);

  insert into dat_ban (chi_nhanh_id, khach_hang_id, ngay, gio, so_khach,
                       dip, ghi_chu, dong_y_nhan_tin, ma_dat_ban,
                       utm_source, utm_medium, utm_campaign, trang_gioi_thieu,
                       nguon_cach, nguon_dau_source, nguon_dau_medium, nguon_dau_campaign, nguon_dau_cach)
  values (v_cn.id, v_khach.id, p_ngay, p_gio, p_so_khach,
          p_dip, p_ghi_chu, p_dong_y, sinh_ma_dat_ban(),
          p_utm_source, p_utm_medium, p_utm_campaign, p_trang_gioi_thieu,
          p_nguon_cach, p_nguon_dau_source, p_nguon_dau_medium, p_nguon_dau_campaign, p_nguon_dau_cach)
  returning * into v_dat;

  if p_dong_y then
    insert into nhat_ky_dong_y (khach_hang_id, dong_y, kenh, noi_dung, ip)
    values (v_khach.id, true, 'web',
            'Tôi đồng ý để Beeftown liên hệ xác nhận đặt bàn và gửi thông tin ưu đãi qua số điện thoại này. Có thể huỷ nhận tin bất cứ lúc nào.',
            p_ip);
  end if;

  return query
  select v_dat.id, v_dat.ma_dat_ban,
         so_ban_con_trong(v_cn.id, p_ngay, p_gio);
end;
$$;

comment on function tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text) is
  'CÔNG KHAI: website (anon) và Messenger gửi yêu cầu đặt bàn. 0135: thêm nguồn đầu tiên và cách biết nguồn (5 tham số cuối, mặc định null). utm_* là nguồn gần nhất; trang_gioi_thieu là tên miền trang ngoài đã dẫn tới.';


-- =============================================================================
-- 4 · QUYỀN — như cuối 0127: không public; anon gọi được tao_dat_ban, không gọi được hàm trigger
-- =============================================================================
revoke execute on function tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text) from public;
revoke execute on function dat_ban_khoa_nguon_dau() from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke execute on function tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text) from anon';
    execute 'grant execute on function tao_dat_ban(text,text,text,date,time,smallint,text,text,boolean,text,text,text,text,inet,text,text,text,text,text) to anon';
    execute 'revoke execute on function dat_ban_khoa_nguon_dau() from anon';
  end if;
end
$$;
