-- 0141 · MUA THỊT VỀ: CỘNG VAT VÀO TỔNG TIỀN, TÊN TIẾNG HÀN HAI PHẦN THỊT (29/12/2026)
-- ==================================================================================
-- Giá gói chưa gồm VAT (Khánh 23/11/2026) nhưng trang chuyển khách sang VNPay với đúng tạm tính: thiếu tiền thuế. Từ
-- đây: tổng khách trả = tạm tính + VAT, một phép tính ở database, dùng cho đơn đã lưu, số tiền mở VNPay và hộp thư.
--   1 · mua_thit_thue_suat(): 8% tới hết 31/12/2026 (Nghị quyết 204/2025/QH15), 10% từ 01/01/2027. Theo ngày Việt Nam.
--   2 · don_mua_thit thêm thue_phan_tram, tien_thue. Đơn cũ: null và 0 (đơn đó chưa cộng VAT, giữ nguyên số đã báo khách).
--   3 · tao_don_mua_thit thêm p_thue_phan_tram; mua_thit_mo_vnpay, vnpay_ghi_ve so và mở theo tổng đã có VAT;
--       don_mua_thit_danh_sach trả thêm hai cột.
--   4 · Tên và mô tả tiếng Hàn của hai sản phẩm; tên tiếng Việt, tiếng Anh, giá, khối lượng không đổi.
-- THỨ TỰ: deploy web TRƯỚC, chạy file này SAU. Web mới gặp database cũ: chưa có hàm thuế suất nên trang như trước, chưa
-- cộng VAT. Chạy file này khi web còn bản cũ: đơn vẫn đặt được (p_thue_phan_tram null, chưa cộng VAT), nhưng bản cũ chặn
-- chữ "와규" nên giấu cả sản phẩm ở trang tiếng Hàn. Không enum, không câu xoá dữ liệu, không câu raise mới.


-- =============================================================================
-- 1 · THUẾ SUẤT VAT CỦA THỊT MANG VỀ
-- =============================================================================
-- p_ngay chỉ để kiểm thử hỏi một ngày khác; web gọi không tham số. Đổi thuế suất về sau: create or replace hàm này.
create or replace function mua_thit_thue_suat(p_ngay date default null)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select case when coalesce(p_ngay, hom_nay_vn()) < date '2027-01-01' then 8 else 10 end
$$;

comment on function mua_thit_thue_suat(date) is
  'Thuế suất VAT (phần trăm) của thịt mang về theo ngày Việt Nam (0141): 8 tới hết 31/12/2026, 10 từ 01/01/2027. Trang Mua thịt về in số này; tao_don_mua_thit tính tiền thuế từ nó.';


-- =============================================================================
-- 2 · CỘT VAT CỦA ĐƠN
-- =============================================================================
alter table don_mua_thit
  add column if not exists thue_phan_tram smallint,
  add column if not exists tien_thue bigint not null default 0;

alter table don_mua_thit
  add constraint don_mua_thit_thue check (
    case when thue_phan_tram is null then tien_thue = 0
         else thue_phan_tram between 0 and 10 and tien_thue = round(tam_tinh * thue_phan_tram / 100.0) end);

comment on column don_mua_thit.thue_phan_tram is
  'Thuế suất VAT lúc đặt (0141); null = đơn chưa cộng VAT (đặt trước 0141 hay từ trang mở trước đó).';
comment on column don_mua_thit.tien_thue is
  'Tiền VAT cộng trên tạm tính, làm tròn tới đồng (0141). Khách trả tam_tinh + tien_thue.';


-- =============================================================================
-- 3 · tao_don_mua_thit — THÊM p_thue_phan_tram (thân 0125 nguyên văn, chỗ vá ghi "0141 ·")
-- =============================================================================
drop function if exists tao_don_mua_thit(uuid, text, text, text, text, text, jsonb, jsonb, text, inet, jsonb);

create or replace function tao_don_mua_thit(
  p_ma_gui      uuid,
  p_chi_nhanh_ma text,
  p_ho_ten      text,
  p_sdt         text,
  p_dia_chi     text,
  p_ghi_chu     text,
  p_gio         jsonb,
  p_gia_da_xem  jsonb,
  p_ngon_ngu    text default 'vi',
  p_ip          inet default null,
  -- 0125 · hóa đơn đỏ: null = không cần; {ten_don_vi, ma_so_thue, dia_chi, email} = cần xuất hóa đơn.
  p_hoa_don     jsonb default null,
  -- 0141 · thuế suất VAT (phần trăm) trang đã in cho khách; null = trang chưa cộng VAT (bản web trước 0141).
  p_thue_phan_tram int default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cn      chi_nhanh;
  v_don     don_mua_thit;
  v_ho_ten  text := regexp_replace(btrim(coalesce(p_ho_ten, '')), '\s+', ' ', 'g');
  v_dia_chi text := regexp_replace(btrim(coalesce(p_dia_chi, '')), '\s+', ' ', 'g');
  v_ghi_chu text := nullif(btrim(replace(coalesce(p_ghi_chu, ''), E'\r', '')), '');
  v_sdt     text := chuan_hoa_sdt(p_sdt);
  v_menu    jsonb := '{}'::jsonb;   -- khoa → gói đặt được (không tạm hết)
  v_het     jsonb := '{}'::jsonb;   -- khoa → gói đang tạm hết
  v_dong    jsonb := '[]'::jsonb;
  v_tong    bigint := 0;
  v_khoa    text;
  v_so      jsonb;
  v_n       int;
  v_g       jsonb;
  v_dem     int;
  r         record;
  -- 0125 · hóa đơn đỏ
  v_xuat_hoa_don boolean := p_hoa_don is not null and jsonb_typeof(p_hoa_don) <> 'null';
  v_hoa_don_ten       text;
  v_hoa_don_ma_so_thue text;
  v_hoa_don_dia_chi   text;
  v_hoa_don_email     text;
  v_tien_thue bigint := 0;   -- 0141
begin
  if not mua_thit_ve_kenh_mo() then
    raise exception 'Mua thịt về qua website đang tạm đóng'
      using errcode = 'check_violation';
  end if;

  select * into v_cn from chi_nhanh where lower(ma) = lower(p_chi_nhanh_ma) and dang_hoat_dong;
  if not found then
    raise exception 'Không tìm thấy chi nhánh %', p_chi_nhanh_ma
      using errcode = 'foreign_key_violation';
  end if;

  -- ---- Gửi hai lần: cùng mã chống gửi hai lần → đơn cũ ------------------------------------------------
  if p_ma_gui is null then
    raise exception 'Thiếu mã chống gửi hai lần — tải lại trang.'
      using errcode = 'check_violation';
  end if;
  -- Hai lượt cùng mã chạy song song xếp hàng ở đây; lượt sau thấy dòng lượt trước vừa ghi.
  perform pg_advisory_xact_lock(hashtext('don_mua_thit:' || p_ma_gui::text));
  select * into v_don from don_mua_thit where ma_gui = p_ma_gui;
  if found then
    return jsonb_build_object('ma_don', v_don.ma_don, 'tam_tinh', v_don.tam_tinh,
                              'tien_thue', v_don.tien_thue, 'da_co', true);
  end if;

  -- ---- Ô liên hệ ------------------------------------------------------------------------------------
  if v_ho_ten = '' then
    raise exception 'Chưa điền họ tên' using errcode = 'check_violation';
  end if;
  if char_length(v_ho_ten) > 120 then
    raise exception 'Họ tên dài quá 120 ký tự' using errcode = 'check_violation';
  end if;
  if v_sdt is null or v_sdt !~ '^0[0-9]{9,10}$' then
    raise exception 'Số điện thoại không hợp lệ' using errcode = 'check_violation';
  end if;
  if char_length(v_dia_chi) < 8 then
    raise exception 'Địa chỉ giao hàng quá ngắn, vui lòng ghi rõ số nhà, tên đường và khu vực' using errcode = 'check_violation';
  end if;
  if char_length(v_dia_chi) > 300 then
    raise exception 'Địa chỉ giao hàng dài quá 300 ký tự' using errcode = 'check_violation';
  end if;
  if char_length(v_ghi_chu) > 500 then
    raise exception 'Ghi chú dài quá 500 ký tự' using errcode = 'check_violation';
  end if;

  -- ---- 0125 · Hóa đơn đỏ: chọn thì bắt buộc tên đơn vị, mã số thuế đúng dạng, email đúng dạng -----------
  -- Cùng luật với chuanHoaMaSoThue, MAU_MA_SO_THUE, MAU_EMAIL_HOA_DON của web/src/lib/don-mua-thit.ts và với ràng
  -- buộc don_mua_thit_hoa_don (mục 1).
  if v_xuat_hoa_don then
    if jsonb_typeof(p_hoa_don) <> 'object' then
      raise exception 'Thông tin xuất hóa đơn không đúng dạng' using errcode = 'check_violation';
    end if;
    -- Cách không ngắt (U+00A0, U+202F — dán từ Word) thành dấu cách trước khi gộp: \s của Postgres không chắc nhận
    -- chúng, \s của web (motDong) thì có — hai bên lưu cùng một chuỗi.
    v_hoa_don_ten := btrim(regexp_replace(translate(coalesce(p_hoa_don ->> 'ten_don_vi', ''), E'\u00a0\u202f', '  '), '\s+', ' ', 'g'));
    if v_hoa_don_ten = '' then
      raise exception 'Chưa điền tên đơn vị xuất hóa đơn' using errcode = 'check_violation';
    end if;
    if char_length(v_hoa_don_ten) > 200 then
      raise exception 'Tên đơn vị dài quá 200 ký tự' using errcode = 'check_violation';
    end if;
    -- Mọi kiểu gạch ngang (bàn phím điện thoại, Word, PDF: U+2010–U+2015, U+2212) thành "-"; bỏ dấu cách (cả cách
    -- không ngắt U+00A0, cách hẹp U+202F, ký tự rộng 0 U+200B, U+FEFF), tab, xuống dòng, dấu chấm; 13 số liền nhau
    -- thành 10 số - 3 số. (repeat thay cho bảy dấu gạch viết liền: bộ đọc migration của repo coi hai gạch là chú thích.)
    v_hoa_don_ma_so_thue := translate(
      translate(coalesce(p_hoa_don ->> 'ma_so_thue', ''), E'\u2010\u2011\u2012\u2013\u2014\u2015\u2212', repeat('-', 7)),
      E' \t\r\n\u00a0\u202f\u200b\ufeff.', '');
    if v_hoa_don_ma_so_thue ~ '^[0-9]{13}$' then
      v_hoa_don_ma_so_thue := substr(v_hoa_don_ma_so_thue, 1, 10) || '-' || substr(v_hoa_don_ma_so_thue, 11, 3);
    end if;
    if v_hoa_don_ma_so_thue !~ '^[0-9]{10}(-[0-9]{3})?$' then
      raise exception 'Mã số thuế phải gồm 10 số, hoặc 10 số - 3 số' using errcode = 'check_violation';
    end if;
    v_hoa_don_dia_chi := nullif(btrim(regexp_replace(translate(coalesce(p_hoa_don ->> 'dia_chi', ''), E'\u00a0\u202f', '  '),
                                                    '\s+', ' ', 'g')), '');
    if char_length(v_hoa_don_dia_chi) > 300 then
      raise exception 'Địa chỉ đơn vị dài quá 300 ký tự' using errcode = 'check_violation';
    end if;
    v_hoa_don_email := btrim(coalesce(p_hoa_don ->> 'email', ''));
    if v_hoa_don_email = '' then
      raise exception 'Chưa điền email nhận hóa đơn' using errcode = 'check_violation';
    end if;
    if char_length(v_hoa_don_email) > 200 then
      raise exception 'Email dài quá 200 ký tự' using errcode = 'check_violation';
    end if;
    if v_hoa_don_email !~ '^[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$' then
      raise exception 'Email nhận hóa đơn không đúng dạng' using errcode = 'check_violation';
    end if;
  end if;

  -- ---- Giỏ: từng gói phải còn trên menu công khai, số gói 1–10 --------------------------------------
  for r in select * from mua_thit_ve_goi('vi', v_cn.ma, false) loop
    if r.tam_het then
      v_het := v_het || jsonb_build_object(r.san_pham_ma || '_' || r.so_gam, true);
    else
      v_menu := v_menu || jsonb_build_object(r.san_pham_ma || '_' || r.so_gam, jsonb_build_object(
        'khoa', r.san_pham_ma || '_' || r.so_gam, 'san_pham_ma', r.san_pham_ma, 'ten_vi', r.ten_vi,
        'don_vi', r.don_vi, 'bao_quan', r.bao_quan, 'so_gam', r.so_gam, 'gia', r.gia));
    end if;
  end loop;

  if jsonb_typeof(p_gio) is distinct from 'object' then
    raise exception 'Đơn chưa có gói nào' using errcode = 'check_violation';
  end if;
  for v_khoa, v_so in select e.key, e.value from jsonb_each(p_gio) e loop
    -- Số gói: số nguyên 0–10 (số JSON hay chuỗi chữ số như ô chọn của form gửi). 0 bỏ qua.
    v_n := case
             when jsonb_typeof(v_so) = 'number' and (v_so #>> '{}') ~ '^[0-9]{1,2}$' then (v_so #>> '{}')::int
             when jsonb_typeof(v_so) = 'string' and (v_so #>> '{}') ~ '^[0-9]{1,2}$' then (v_so #>> '{}')::int
           end;
    if v_n is null or v_n > 10 then
      raise exception 'Số gói mỗi loại phải từ 0 đến 10' using errcode = 'check_violation';
    end if;
    continue when v_n = 0;
    if v_het ? v_khoa then
      raise exception 'Có gói trong đơn vừa tạm hết, vui lòng tải lại trang và chọn lại' using errcode = 'check_violation';
    end if;
    if not (v_menu ? v_khoa) then
      raise exception 'Có gói trong đơn không còn bán, vui lòng tải lại trang và chọn lại' using errcode = 'check_violation';
    end if;
  end loop;

  -- Dòng đơn theo thứ tự menu (cùng giỏ thì cùng đơn, không theo thứ tự khách chọn).
  for r in select * from mua_thit_ve_goi('vi', v_cn.ma, false) loop
    v_khoa := r.san_pham_ma || '_' || r.so_gam;
    continue when not (v_menu ? v_khoa) or not (p_gio ? v_khoa);
    v_n := (p_gio ->> v_khoa)::int;
    continue when v_n = 0;
    -- Giá khách đã thấy phải đúng giá hiện tại (số nguyên, so theo chữ số).
    if p_gia_da_xem is null or jsonb_typeof(p_gia_da_xem) <> 'object'
       or (p_gia_da_xem ->> v_khoa) is distinct from r.gia::text then
      raise exception 'Giá vừa đổi, vui lòng tải lại trang để xem giá mới' using errcode = 'check_violation';
    end if;
    v_g := (v_menu -> v_khoa) || jsonb_build_object('so_luong', v_n, 'thanh_tien', r.gia * v_n);
    v_dong := v_dong || jsonb_build_array(v_g);
    v_tong := v_tong + r.gia * v_n;
  end loop;

  if jsonb_array_length(v_dong) = 0 then
    raise exception 'Đơn chưa có gói nào' using errcode = 'check_violation';
  end if;

  -- 0141 · VAT cộng trên tạm tính. Thuế suất khách đã thấy phải đúng thuế suất hôm nay (trang mở từ trước nửa đêm
  -- 31/12 thì khách tải lại để thấy tổng mới); số tiền do database tính, web không gửi số tiền thuế.
  if p_thue_phan_tram is not null then
    if p_thue_phan_tram is distinct from mua_thit_thue_suat() then
      raise exception 'Giá vừa đổi, vui lòng tải lại trang để xem giá mới' using errcode = 'check_violation';
    end if;
    v_tien_thue := round(v_tong * p_thue_phan_tram / 100.0)::bigint;
  end if;

  -- ---- Giới hạn tần suất cho lời gọi không phiên (khuôn tao_dat_ban, 0084) ----------------------------
  if not co_phien_dang_nhap() then
    -- Theo số điện thoại: đơn còn chờ quán gọi xác nhận. Khoá theo số trước khi đếm.
    perform pg_advisory_xact_lock(hashtext('don_mua_thit_sdt:' || v_sdt));
    select count(*) into v_dem from don_mua_thit d where d.sdt = v_sdt and d.trang_thai = 'cho_xac_nhan';
    if v_dem >= 3 then
      raise exception 'Số điện thoại này đã có nhiều đơn đang chờ quán gọi xác nhận, vui lòng gọi quán'
        using errcode = 'check_violation';
    end if;
    if p_ip is not null
       and not gioi_han_lay_luot('tao_don_mua_thit', 'ip:' || host(p_ip), 5, interval '1 hour') then
      raise exception 'Mạng bạn đang dùng đã gửi quá nhiều đơn, vui lòng thử lại sau hoặc gọi quán'
        using errcode = 'check_violation';
    end if;
    if not gioi_han_lay_luot('tao_don_mua_thit', 'cn:' || v_cn.id::text, 30, interval '1 hour') then
      raise exception 'Hệ thống đang nhận quá nhiều đơn, vui lòng thử lại sau hoặc gọi quán'
        using errcode = 'check_violation';
    end if;
  end if;

  -- 0125 · thêm năm cột hóa đơn (không chọn: false và bốn null).
  insert into don_mua_thit (ma_don, ma_gui, chi_nhanh_id, ho_ten, sdt, dia_chi, ghi_chu, dong, tam_tinh, ngon_ngu,
                            xuat_hoa_don, hoa_don_ten_don_vi, hoa_don_ma_so_thue, hoa_don_dia_chi, hoa_don_email,
                            thue_phan_tram, tien_thue)
  values (sinh_ma_don_mua_thit(), p_ma_gui, v_cn.id, v_ho_ten, v_sdt, v_dia_chi, v_ghi_chu, v_dong, v_tong,
          case when p_ngon_ngu in ('vi', 'en', 'ko') then p_ngon_ngu else 'vi' end,
          v_xuat_hoa_don, v_hoa_don_ten, v_hoa_don_ma_so_thue, v_hoa_don_dia_chi, v_hoa_don_email,
          p_thue_phan_tram, v_tien_thue)
  returning * into v_don;

  return jsonb_build_object('ma_don', v_don.ma_don, 'tam_tinh', v_don.tam_tinh,
                            'tien_thue', v_don.tien_thue, 'da_co', false);
end;
$$;

comment on function tao_don_mua_thit(uuid, text, text, text, text, text, jsonb, jsonb, text, inet, jsonb, int) is
  'Khách đặt mua thịt về trên website (0113; 0125 thêm hóa đơn đỏ; 0141 cộng VAT): đơn tính ở database từ giá chủ đã chốt, VAT theo mua_thit_thue_suat(). Từ chối khi giá hay thuế suất khách đã thấy khác hiện tại. Trả mã đơn, tạm tính, tiền thuế.';


-- =============================================================================
-- 4 · VNPAY — MỞ VÀ SO THEO TỔNG ĐÃ CÓ VAT (thân 0115 nguyên văn, chỗ vá ghi "0141 ·" hay cộng tien_thue)
-- =============================================================================
create or replace function mua_thit_mo_vnpay(p_ma_gui uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_don    don_mua_thit;
  v_da_tra bigint;
  v_lan    int;
  v_ma     text;
  v_tong   bigint;   -- 0141 · số khách phải trả: tạm tính + VAT
begin
  if p_ma_gui is null then
    raise exception 'Thiếu mã đơn — tải lại trang rồi đặt lại.' using errcode = 'check_violation';
  end if;

  -- Khóa dòng đơn: hai lượt cùng ma_gui (bấm đúp) xếp hàng ở đây, không lấy trùng số lần.
  select * into v_don from don_mua_thit where ma_gui = p_ma_gui for update;
  if not found then
    raise exception 'Không thấy đơn để trả tiền, vui lòng gọi quán' using errcode = 'no_data_found';
  end if;
  if v_don.trang_thai = 'da_huy' then
    raise exception 'Đơn này đã hủy, không trả tiền được nữa' using errcode = 'check_violation';
  end if;
  if v_don.trang_thai = 'da_giao' then
    raise exception 'Đơn này đã giao xong, không cần trả tiền qua website nữa' using errcode = 'check_violation';
  end if;

  v_tong := v_don.tam_tinh + v_don.tien_thue;
  select coalesce(sum(t.so_tien), 0) into v_da_tra
  from thanh_toan_vnpay_web t where t.don_id = v_don.id and t.trang_thai = 'da_tra';
  if v_da_tra >= v_tong then
    return jsonb_build_object('ma_don', v_don.ma_don, 'so_tien', v_tong, 'da_tra', true,
                              'ma_giao_dich', null, 'ngon_ngu', v_don.ngon_ngu);
  end if;

  select coalesce(max(t.lan), 0) + 1 into v_lan from thanh_toan_vnpay_web t where t.don_id = v_don.id;
  if v_lan > 10 then
    raise exception 'Đơn này đã mở trang trả tiền quá nhiều lần, vui lòng gọi quán' using errcode = 'check_violation';
  end if;

  v_ma := v_don.ma_don || lpad(v_lan::text, 2, '0');
  insert into thanh_toan_vnpay_web (ma_giao_dich, don_id, lan, so_tien)
  values (v_ma, v_don.id, v_lan, v_tong);

  return jsonb_build_object('ma_don', v_don.ma_don, 'so_tien', v_tong, 'da_tra', false,
                            'ma_giao_dich', v_ma, 'ngon_ngu', v_don.ngon_ngu);
end;
$$;

create or replace function vnpay_ghi_ve(p_ma_giao_dich text, p_ma_phan_hoi text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tt  thanh_toan_vnpay_web;
  v_don don_mua_thit;
  v_tra bigint;
begin
  if not co_vai_tro(array['may_vnpay']::vai_tro[]) then
    raise exception 'Không có quyền ghi kết quả thanh toán VNPay' using errcode = 'insufficient_privilege';
  end if;

  update thanh_toan_vnpay_web set
    ve_luc         = coalesce(ve_luc, now()),
    ve_ma_phan_hoi = coalesce(ve_ma_phan_hoi, case when p_ma_phan_hoi ~ '^[0-9A-Z]{2}$' then p_ma_phan_hoi end)
  where ma_giao_dich = p_ma_giao_dich
  returning * into v_tt;
  if not found then
    return jsonb_build_object('thay', false);
  end if;

  select * into v_don from don_mua_thit where id = v_tt.don_id;
  select coalesce(sum(t.so_tien), 0) into v_tra
  from thanh_toan_vnpay_web t where t.don_id = v_tt.don_id and t.trang_thai = 'da_tra';
  return jsonb_build_object('thay', true, 'ma_don', v_don.ma_don, 'trang_thai', v_tt.trang_thai,
                            'so_tien', v_tt.so_tien, 'don_da_tra', v_tra >= v_don.tam_tinh + v_don.tien_thue);
end;
$$;


-- =============================================================================
-- 5 · HỘP THƯ — THÊM HAI CỘT VAT (thân 0125; đổi kiểu trả về nên drop rồi tạo lại)
-- =============================================================================
drop function if exists don_mua_thit_danh_sach(text);

create or replace function don_mua_thit_danh_sach(p_loc text default 'cho')
returns table (
  id          uuid,
  ma_don      text,
  created_at  timestamptz,
  updated_at  timestamptz,
  ho_ten      text,
  sdt         text,
  dia_chi     text,
  ghi_chu     text,
  dong        jsonb,
  tam_tinh    bigint,
  ngon_ngu    text,
  trang_thai  text,
  nguoi_xu_ly text,
  -- 0115 · trả tiền qua VNPay
  da_tra          bigint,
  tra_luc         timestamptz,
  ma_vnpay        text,
  so_lan_mo       int,
  khach_ve_da_tra boolean,
  -- 0125 · hóa đơn đỏ
  xuat_hoa_don       boolean,
  hoa_don_ten_don_vi text,
  hoa_don_ma_so_thue text,
  hoa_don_dia_chi    text,
  hoa_don_email      text,
  -- 0141 · VAT: null = đơn chưa cộng VAT
  thue_phan_tram     smallint,
  tien_thue          bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_loc text := case when p_loc in ('cho', 'dang', 'xong', 'tat_ca') then p_loc else 'cho' end;
begin
  if not don_mua_thit_duoc_xem() then
    raise exception 'Không có quyền xem đơn mua thịt' using errcode = 'insufficient_privilege';
  end if;
  return query
  select d.id, d.ma_don, d.created_at, d.updated_at, d.ho_ten, d.sdt, d.dia_chi, d.ghi_chu, d.dong, d.tam_tinh,
         d.ngon_ngu, d.trang_thai, ns.ho_ten,
         -- 0115 · trả tiền qua VNPay
         coalesce(tt.da_tra, 0)::bigint, tt.tra_luc, tt.ma_vnpay, coalesce(tt.so_lan_mo, 0)::int,
         coalesce(tt.khach_ve_da_tra, false),
         -- 0125 · hóa đơn đỏ
         d.xuat_hoa_don, d.hoa_don_ten_don_vi, d.hoa_don_ma_so_thue, d.hoa_don_dia_chi, d.hoa_don_email,
         -- 0141 · VAT
         d.thue_phan_tram, d.tien_thue
  from don_mua_thit d
  left join nhan_su ns on ns.id = d.nguoi_xu_ly
  left join lateral (
    select sum(t.so_tien) filter (where t.trang_thai = 'da_tra') as da_tra,
           max(t.tra_luc) as tra_luc,
           (array_agg(t.ma_vnpay order by t.tra_luc desc) filter (where t.trang_thai = 'da_tra'))[1] as ma_vnpay,
           count(*) as so_lan_mo,
           bool_or(t.trang_thai = 'cho' and t.ve_ma_phan_hoi = '00') as khach_ve_da_tra
    from thanh_toan_vnpay_web t
    where t.don_id = d.id
  ) tt on true
  where d.chi_nhanh_id = any (crm_cn_duoc())
    and case v_loc
          when 'cho'  then d.trang_thai = 'cho_xac_nhan'
          when 'dang' then d.trang_thai = 'da_xac_nhan'
          when 'xong' then d.trang_thai in ('da_giao', 'da_huy') and d.created_at > now() - interval '30 days'
          else d.trang_thai in ('cho_xac_nhan', 'da_xac_nhan') or d.created_at > now() - interval '30 days'
        end
  order by d.created_at desc
  limit 200;
end;
$$;

comment on function don_mua_thit_danh_sach(text) is
  'Hộp thư đơn mua thịt website (0113, 0115 thêm trả tiền VNPay, 0125 thêm hóa đơn đỏ, 0141 thêm VAT): chủ, quản lý, thu ngân đang làm, đơn của chi nhánh mình (crm_cn_duoc). p_loc cho | dang | xong | tat_ca. Mới nhất trước, tối đa 200. da_tra: tổng đã trả qua VNPay (lớn hơn tam_tinh + tien_thue = trả hai lần); khach_ve_da_tra: khách về trang kết quả với mã 00 mà VNPay chưa báo về.';


-- =============================================================================
-- 6 · TÊN VÀ MÔ TẢ TIẾNG HÀN CỦA HAI SẢN PHẨM
-- =============================================================================
-- Chỉ sửa khi chữ còn đúng như đã thấy ngày 29/12/2026: chủ đã đổi tên khác trong /noi-bo thì giữ chữ của chủ.
update ban_le_san_pham
   set ten_ko = '꽃등심', mo_ta_ko = replace(mo_ta_ko, '립아이로', '꽃등심으로')
 where ma = 'ribeye-with-cap' and ten_ko = '립아이 캡';

update ban_le_san_pham
   set ten_ko = '호주산 와규 윗등심', mo_ta_ko = replace(mo_ta_ko, '있는 윗등심이에요', '있는 호주산 와규 윗등심이에요')
 where ma = 'chuck-eye-roll' and ten_ko = '윗등심';


-- =============================================================================
-- 7 · QUYỀN
-- =============================================================================
-- anon: hàm mới mua_thit_thue_suat (DUOC_PHEP của crm/test/test-an-toan.mjs) và tao_don_mua_thit bản mới; hai hàm VNPay
-- create or replace nên giữ quyền của 0115.
revoke execute on function mua_thit_thue_suat(date) from public;
revoke execute on function tao_don_mua_thit(uuid, text, text, text, text, text, jsonb, jsonb, text, inet, jsonb, int) from public;
revoke execute on function don_mua_thit_danh_sach(text) from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant execute on function mua_thit_thue_suat(date) to anon';
    execute 'grant execute on function tao_don_mua_thit(uuid, text, text, text, text, text, jsonb, jsonb, text, inet, jsonb, int) to anon';
    execute 'revoke execute on function don_mua_thit_danh_sach(text) from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke execute on function mua_thit_thue_suat(date) from authenticated';
    execute 'revoke execute on function tao_don_mua_thit(uuid, text, text, text, text, text, jsonb, jsonb, text, inet, jsonb, int) from authenticated';
    execute 'grant execute on function don_mua_thit_danh_sach(text) to authenticated';
  end if;
end
$$;
