# Trang công khai — cách dựng

Đọc khi thêm hoặc sửa trang, khối, component dưới `web/src/pages/` (ngoài `noi-bo/`) và
`web/src/components/` (ngoài `kho/`). Luật thẩm mỹ: `SKILL.md`; lý do từng quyết định:
`web/THIET-KE.md`.

## Khung trang

- Mỗi thứ tiếng một file vỏ mỏng: `pages/thuc-don.astro`, `pages/en/menu.astro`, `pages/ko/menu.astro`.
  Vỏ đọc dữ liệu (`docNoiDung('<thứ tiếng>')`, thêm `docThucDon`, `docMuaThitVe`… khi cần, song song bằng
  `Promise.all`) rồi dựng
  `<Trang ngonNgu noiDung duongDan tieuDe moTa><TrangXxx ngonNgu noiDung /></Trang>`.
- Trang có form chạy PRG trước: `const chuyenHuong = await xuLyDatBan(Astro, '/dat-ban', 'vi');
  if (chuyenHuong) return chuyenHuong;`.
- `web/src/layouts/Trang.astro` lo: `<html lang>`, canonical, hreflang vi / en / ko + x-default, thẻ
  chia sẻ, JSON-LD, phông, `<body class="ck">`, link bỏ qua, `DauTrang`, `<main id="noi-dung">`,
  `ChanTrang`. Component không tự làm lại những thứ này.
- JSON-LD chỉ khai dữ kiện đã công bố — **không** `priceRange`, `aggregateRating`, giờ mở cửa khi
  chưa chốt.
- **Trang mới**: thêm một dòng `[vi, en, ko]` vào `CAP_DUONG_DAN` (`web/src/lib/chu.ts`) và tạo đủ ba
  file vỏ. Đường dẫn tiếng Anh bằng từ tiếng Anh (`/en/menu`), tiếng Hàn dùng lại từ tiếng Anh dưới
  `/ko`. Link nội bộ luôn qua `duongDanTuongUng('/duong-dan-viet', ngonNgu)` — không tự ghép `/en`.

## Nhịp trang

Trang chủ (`TrangRaMat.astro`, hướng A — Khánh chọn 07/12/2026): kem (màn đầu: dải ảnh bò thật 5:2,
địa chỉ và câu chỉ đường, h1 như trước, dòng dẫn, hai ô lối tắt Thực đơn / Mua thịt về — ô sau chỉ khi trang
Mua thịt về nhận đơn, `lib/trang-chu.ts` — rồi dải đặt bàn nhanh một nút khi form mở) → kem đậm (cả bữa,
`.be-kem-dam`: sáu ô món có ảnh và giá theo `lib/mon-trang-chu.ts`, dòng «Ảnh món là ảnh minh họa.», nút
«Xem thực đơn»; không danh sách nhóm món từ 08/12/2026) → kem (ba bước, kết thúc bằng link «Xem các phần thịt bò») → kem
(mua thịt về, `MuaThitTrangChu`, chỉ khi trang Mua thịt về nhận đơn: tối đa ba ô gói có ảnh thật, mỗi ô một link tới
`#goi-<mã>`, mỗi câu chỉ khi trang đó in cùng điều, link chữ «Xem các gói»; U6c 08/12/2026) → kem (tầng 3, `#tang-3`) → kem
(cách đọc nhãn khay, thẻ gấp) → kem (câu hỏi, gấp) → chân trang **đen**. Dải đen "Quầy chọn bò" và dải đỏ
"Đi đông người" rời trang chủ ngày 07/12/2026 (bản mẫu Khánh duyệt không có); câu nào rời trang và còn đọc
ở đâu: `web/THIET-KE.md` mục 1, "Câu rời trang chủ". Bảng từng khối, ảnh và bố cục điện thoại / máy tính:
`web/THIET-KE.md` mục 1, "Trang chủ hướng A" — có kiểm thử (`crm/test/test-cong-khai-huong-a.mjs`, phép đo
`trangChu`), đừng đổi thứ tự. Hàng thông tin của màn đầu đổi theo `/noi-bo`: khóa `ngay_khai_truong` (chưa
có ngày · "Đón bạn từ …" · "Mở cửa từ …") và `dong_trang_thai` (một câu hay vài câu) — sửa hàng này thì thử
cả ba trạng thái (`npm run thu-day-du -- --chi 10`); ô lối tắt và dải đặt bàn thì `--chi 18`.

Khối có ảnh xếp so le trên máy tính; trên điện thoại chữ và nút đứng trước ảnh, trừ màn đầu trang chủ
mở bằng dải ảnh. Nút của một khối nằm ngay sau đoạn giải thích của nó, không đẩy xuống cuối khối.

Trang con (Thực đơn, Mua thịt về, Đến Beeftown, Đặt bàn, Tuyển dụng):

1. `section.mo-dau-trang.be-kem` — `.khung > p.hieu + h1 + p.dan` — không hình trang trí. Đệm trên / dưới: 24 / 16px dưới
   600px (08/12/2026, dòng cuối không cộng lề), 64 / 48px từ 600px — đặt ở `cong-khai.css`, trang riêng không ghi đè
   trị số của điện thoại.
2. Các khối `section.muc.be-*` xen kẽ bề mặt — không hai dải đen hay hai dải đỏ liền nhau.
3. Khối kêu gọi cuối: `section.muc.be-do` với `p.hieu`, `h2`, `p.dan`, `.hang-nut` — dải đỏ phẳng.
   Ngoại lệ có chủ đích: Mua thịt về không có khối `be-do` cuối — trang có một hành động chính (gửi đơn),
   nút của nó nằm trong khối chọn gói; khối cuối là hỏi đáp.

## Khung mẫu một khối

```astro
<section class="muc be-toi qcb" aria-labelledby="qcb-tieu-de">
  <div class="khung">
    <div class="qcb-dau">
      <p class="hieu">{t.hieu}</p>
      <h2 id="qcb-tieu-de">{t.tieuDe}</h2>
      <p class="dan">{t.doan1}</p>
    </div>
    <div class="hang-nut">
      <a class="nut nut-chinh" href={duongDanTuongUng('/dat-ban', ngonNgu)}>{tChung.datBan}</a>
    </div>
  </div>
</section>
```

- `aria-labelledby` trỏ tới id tiêu đề có tiền tố của component (`bb-tieu-de`, `td-h-quay`).
- Đúng **một `h1`** mỗi trang: ở `KhoiMoDau`, `mo-dau-trang` hoặc `TrangVanBan`.
- Không hình trang trí (Khánh bỏ hình của bộ nhận diện cũ ngày 26/10/2026): khối màu phẳng và ảnh; dấu
  thương hiệu duy nhất là logo bộ 21/10/2026 ở đầu trang, chân trang, thẻ "Đọc nhãn khay".

## CSS: chung hay riêng

- **Lớp dùng chung** chỉ ở `web/src/styles/cong-khai.css`, mọi quy tắc dưới `.ck` (có kiểm thử).
  Danh mục: `muc`, `khung`, `khung-hep`, `be-*`, `hieu`, `dan`, `nho`, `an-chu`, `nut`, `nut-chinh`,
  `nut-vien`, `nut-nho`, `hang-nut`, `lien-ket`, `the`, `luoi`, `trang-thai`, `anh`, `chu-thich-anh`,
  `khung-anh`, `cau-hoi`, `tra-loi`, `mon`, `nhan-mon`, `o`, `loi-o`, `mo-dau-trang`, `tach-nen`, `chon-loc`.
  `chon-loc` là hàng nút lọc (nút viền 48px; đang chọn: nền đặc + chữ 800) — radio + nhãn khi lọc bằng CSS `:has()`
  (`ChonTheoGu`), nút `aria-pressed` khi lọc nhờ script (`TrangMuaThitVe`, trang đó không dùng radio).
- **CSS riêng của component**: `<style>` có phạm vi (không `is:global`), mọi lớp mang **tiền tố của
  component**: `kmd-` (KhoiMoDau), `bb-` (BaBuoc), `bacn-` (BuaAnCungNhau), `lt3-` (LenTang3), `tc-`
  (TrangRaMat), `ch-`
  (CauHoi), `nk-` (NhanKhay), `td-` (TrangThucDon, ThucDonNhom, ThucDonChip `td-chip`, ThucDonChiTiet `td-tam`), `tdo-` (ThucDonO),
  `db-` (TrangDenBeeftown), `hb-` (TrangDatBan), `mtv-` (TrangMuaThitVe, MuaThitThe), `tlt-` (TroLyTrang),
  `ut-` (FormUngTuyen), `vb-` (TrangVanBan), `dt-` (DauTrang), `ct-` (ChanTrang), `dieu-huong-day` (DieuHuongDay).
- `:global()` chỉ để chạm tới phần tử do component con hay `<slot>` dựng (`.lt3-dc :global(svg)`).
- Trong CSS riêng: màu chỉ từ biến bề mặt và token; khoảng cách `--k-*`; cỡ chữ `--co-*`; mốc
  600 / 900 / 1024 / 1080px (768px chỉ của `DauTrang.astro`); tiếng Hàn chỉnh bằng `:lang(ko)`; thêm
  `@media (forced-colors: active)` khi dùng nền hay viền để truyền nghĩa. Thứ bấm được cao ít nhất
  `--cham` (48px); thẻ đệm `--dem-the`; không `box-shadow` trang trí.
- **`:hover` luôn nằm trong `@media (hover: hover)`**; thứ bấm được có thêm `:active` đặt ngoài khối
  đó. Màu viết thẳng: chỉ mã hex 6 chữ số của bảng hoặc `rgba()` với bộ ba của bảng — không mã 3 chữ
  số, không `hsl()`, `oklch()`, tên màu (`white`…), màu hệ thống ngoài `forced-colors`
  (`test-cong-khai-giao-dien.mjs` nhóm 7).
- Token ở đây khai trong **khối `.ck`** của `cong-khai.css` (bảng 22/10/2026 — bảng "Token
  màu của website" trong `SKILL.md`). `:root` của `chung.css`, nơi `/noi-bo` và kho đọc, khai cùng giá
  trị: đổi một mã thì đổi cả hai nơi. Cần màu trong suốt thì viết `rgba()` bằng số RGB của bảng đó; mã
  hex hay bộ ba số của bảng cũ trong một file công khai (kể cả trong chú thích) là kiểm thử đỏ
  (`test-cong-khai-giao-dien.mjs` nhóm 6).
- Nút trên dải đỏ tự đổi (nút chính: nền trắng, chữ đỏ đậm; nút phụ: viền và chữ trắng) nhờ biến bề
  mặt — đừng viết lại màu nút trong component. Biểu tượng cạnh chữ lấy màu `--nhan` (đỏ trên nền sáng,
  trắng trên đỏ và đen).

## Ba thứ tiếng

| Loại chữ | Chỗ viết | Cách đọc |
|---|---|---|
| Chữ dùng nhiều nơi (điều hướng, nút, địa chỉ, tên nhóm món) | `VI`, `EN`, `KO` trong `web/src/lib/chu.ts` — thiếu một khóa thì không biên dịch | `const t = chu(ngonNgu)` |
| Chữ riêng của component | Bảng `{ khoa: { vi, en, ko } }` ngay trong component | `const c = dich(ngonNgu, { … })` |
| Nội dung trong database (khóa công bố, món, tin tuyển dụng) | `/noi-bo`; bản en / ko do máy dịch (`lib/ban-dich.ts`), sửa tay thắng máy | `docNoiDung(ngonNgu)` |
| Trang pháp lý (quyền riêng tư, xóa dữ liệu) | Viết thẳng trong từng file vỏ của từng thứ tiếng | sửa một thì sửa cả ba |

- **Không bao giờ** viết `ngonNgu === 'en' ? 'A' : 'B'` — thứ tiếng thứ ba rơi vào nhánh sai mà không
  ai biết. Dùng `dich`.
- Câu có số: giá trị là hàm, `{ vi: (n) => \`…${n}…\`, en: …, ko: … }`.
- Chữ tiếng Anh dịch theo nghĩa, viết tay — không máy dịch cho chữ trong mã.
- Tên riêng giữ tiếng Việt (địa chỉ, pháp nhân) bọc `<span lang="vi">`; descriptor, tagline tiếng
  Anh trên trang Việt bọc `<span lang="en">`.
- **Bẫy chữ dính**: Astro bỏ khoảng trắng có xuống dòng giữa hai nút — `{t.cau1}` ⏎ `{t.cau2}` thành
  "Câu một.Câu hai.". Viết hai mẩu trên một dòng cách một dấu cách, hoặc thêm `{' '}`. Chữ thẳng rồi
  xuống dòng trước một thẻ cũng dính. Chi tiết: `web/README.md`, "Bẫy khi tách câu".
- Tiếng Hàn: `word-break: keep-all` đã có; tiêu đề không siết chữ; chữ hoa nhỏ giãn ít.

## Cổng nội dung — đúng khi chưa có database

CI dựng trang **không có `.env`**. `docNoiDung()` khi đó (hoặc khi database lỗi) trả `RONG` — mọi khóa
`null`. Luật: **dữ liệu công bố chỉ thêm vào trang, không tắt phần nền**; "một nút dẫn tới hư không
tệ hơn không có nút".

- Dòng trạng thái ở màn đầu: chỉ `nd.dong_trang_thai` đã công bố (không còn câu dự phòng, 23/11/2026).
- Công tắc so `=== true` (`null` là chưa duyệt): `nd.hien_thuc_don === true`.
- Kênh liên hệ luôn qua `lienHe(nd)` (`web/src/lib/trang-cong-khai.ts`) — mỗi trường `string | null`,
  link không an toàn bị bỏ. Dựng `{lh.facebook && (<a …>)}`; cả khối không có gì để hiện thì ẩn cả
  khối.
- Quyết định suy ra để ở `trang-cong-khai.ts`, không rải trong component: `formHoiBanMo`,
  `coKenhHoiBan`, `nutMoDau` (thứ bậc hai nút màn đầu), `dieuHuong` (bốn mục; năm khi trang Mua thịt về
  mở), `moTaTrangMuaThit` (mô tả theo trạng thái và theo việc đã cài VNPay chưa), `toaDoCoCauTruc` (JSON-LD `geo`, cùng
  cổng với `hasMap`). Trang Mua thịt về thêm `muaThitVeMo` (`web/src/lib/dich-dat-hang.ts`) và
  `trangThaiMuaThit` (`web/src/lib/mua-thit-ve.ts`); gửi đơn ở `web/src/lib/dat-hang-mua-thit.ts`.
- Giá: chỉ render phần tử giá khi `gia !== null` — không ô trống, không "liên hệ". Trang Mua thịt về in
  giá gói **chủ đã chốt** qua `dinhDangTien` trong phần tử `data-tien` (bộ quét miễn đúng chỗ đó); gói
  không có giá chốt thì không hiện gói — không "liên hệ", không "quán báo giá".
- Ngày: chỉ khi khóa ngày đã công bố; định dạng theo `dinhDangNgay(ngay, ngonNgu)`; hôm nay theo giờ
  Việt Nam `homNayVn()`.
- Ảnh: `coAnh(id, khung)`; chưa dựng cỡ thì `<Anh>` tự hiện `KhungAnh`.
- **Địa chỉ không bao giờ gõ thẳng vào component hay layout.** Lấy qua các hàm của
  `web/src/lib/trang-cong-khai.ts`: `diaChi(nd)` (bản công bố `dia_chi_hien_thi` trong `/noi-bo`, chưa
  có thì `DIA_CHI_NHA_HANG`), `diaChiSauTang(nd)` (bỏ vế "Tầng 3" khi câu đã nói tầng),
  `diaChiManDau(nd)` (màn đầu: bỏ thêm vế phường), `diaChiCoCauTruc(nd)` (JSON-LD), `cumDiaChi(…)`
  (tách cụm để xuống dòng đẹp). Câu chỉ đường là `t.loiLen` của `chu(ngonNgu)`. Bản công bố trong
  database thay cho bản trong mã ở **mọi** chỗ in địa chỉ — đổi địa chỉ trong mã thì nhắc Khánh xem lại
  bản công bố.

Ba trạng thái mở cửa (đang chuẩn bị / bán thử / đã mở) là quyết định công bố của Khánh, không tự đổi
theo ngày — `web/THIET-KE.md` mục 10.

## Component có sẵn

| Component | Props chính | Dùng cho |
|---|---|---|
| `BieuTuong` | `ten`, `class?` | Biểu tượng nét 1,5px, lưới 24, `currentColor`, luôn `aria-hidden`. Nơi dùng đặt cỡ 24px; nét không co theo cỡ. Nằm trong thứ bấm được thì phải có nhãn chữ cạnh nó (nhìn thấy, hoặc `.an-chu` khi thật sự không còn chỗ) |
| `Anh` | `id`, `ngonNgu`, `khung`, `khungNho?`, `mocNho?` (mốc đổi khung, mặc định 600; chỉ màn đầu trang chủ đặt 900), `sizes?`, `uuTien?`, `thayBang?`, `nenKhung?` | Ảnh AVIF / WebP trong khung tự giữ tỷ lệ (`khung` từ 600px, `khungNho` dưới 600px), tự gắn nhãn "Ảnh minh họa"; `uuTien` chỉ cho ảnh màn đầu (mỗi trang nhiều nhất một, và nó phải nằm trong màn hình đầu); `nenKhung` (`kem` / `toi` / `do` — tên giữ; nền chờ xám E2 / trắng 8 % / đỏ đậm) theo dải đặt ảnh; ảnh `tachNen` thì khung tự thêm `.tach-nen` (trong suốt, nhãn giữa đáy, dưới món); `alt?` thay alt của danh mục (ảnh món: tên món); `nhanChung` bỏ nhãn trên ảnh — chỉ trang Thực đơn, nơi một dòng chung thay nhãn. `id` và `khung` viết bằng chữ thẳng — kiểm thử đọc chúng từ mã; ngoại lệ duy nhất: ảnh món trong `ThucDonO.astro` và hàng Bộ sốt của `TrangThucDon.astro`, `id={idAnh} khung="1x1" alt={m.ten} nhanChung` với `idAnh` lấy từ `ANH_CUA_MON` |
| `KhungAnh` | `loai` (`quay`, `khay`, `thang-may`, `loi-vao`, `ban-nuong`), `tiLe?`, `tiLeNho?`, `nen?` | Chỗ của ảnh chụp thật chưa có — đúng tỷ lệ, không chữ |
| `NhanKhay` | `ngonNgu`, `gap?` | Thiết bị chữ ký "Đọc nhãn khay": một thẻ `.the` đặt thẳng, không bóng đổ — logo chính đỏ, tiêu đề, năm trường theo thứ tự (số, tên trường, lời giải thích); không con số, không giá trị mẫu. `gap` (trang chủ, 07/12/2026): thẻ gấp `<details>` đóng sẵn, tiêu đề trong `<summary>` kiểu hàng câu hỏi; không `gap` thì HTML như trước (trang Thực đơn) |
| `LenTang3` | `ngonNgu`, `noiDung`, `gon?`, `capTieuDe?`, `anHieu?`, `tieuDe?`, `khongLinkDuongDen?` | "Tầng 3" và đường lên; bản gọn cho trang Đặt bàn. In địa chỉ và câu chỉ đường `t.loiLen` (lối vào riêng ngay cạnh GS25, thang máy lên tầng 3) — không viết lại câu đó trong component khác |
| `ThongTinNhanh` | `ngonNgu`, `noiDung`, `khongDiaChi?` | Thẻ "Thông tin nhanh": loại quán, địa chỉ, giờ, giá mỗi người, cách phục vụ, gửi xe; chữ hiện sẵn, không gập. Trang Đến Beeftown (ngay dưới nút đầu trang) và trang Đặt bàn (dưới form, `khongDiaChi`). Chữ ở `lib/thong-tin-nhanh.ts` |
| `CauHoi` | `ngonNgu`, `noiDung` | Hỏi đáp bằng `<details>` — chỉ dữ kiện đã xác nhận. Mỗi `<summary>` có hai biểu tượng `cong` (`.bt-mo`) và `tru` (`.bt-dong`); hàng cao 56px, bấm được trên toàn chiều rộng |
| `TrangVanBan` | `hieu`, `tieuDe` + `<slot>` | Trang pháp lý |
| `TrangPhanBo` | `ngonNgu`, `noiDung`, `goiTheoPhan?` | Trang Các phần thịt bò (gọn một nửa từ 07/12/2026, bản mẫu A4): hàng chip `nav.pb-chip` dính dưới đầu trang (màn thấp: mép trên), mỗi phần một link thường `#pb-<id>`, phần đang xem `aria-current="true"` nhờ script; mỗi phần một thẻ `.the` hiện sẵn ảnh, tên, tên gọi khác, "Cảm giác khi ăn", "Hợp với ai", link gói; chi tiết và bảng so sánh gập trong `details.pb-gap` — nút «Xem thêm» / «Thu gọn» cao 48px, chữ đổi bằng CSS theo `[open]`, chạy khi tắt JavaScript. Không bỏ câu nào khi gập (`kiem-tra/chu-phan-thit-bo.json`). Không hình con bò (bỏ 07/12/2026). Chi tiết: `web/THIET-KE.md` mục 1 |
| `TrangChinhSach` | `ngonNgu`, `khoa` | Tám trang chính sách (Điều khoản, Chính sách giá, Thanh toán, Giao hàng, Đổi trả hoàn tiền, Khiếu nại, Điều kiện bán hàng, Hỗ trợ) trong khung `TrangVanBan`; chữ ba thứ tiếng ở `lib/chinh-sach.ts`, link trong câu: chữ trong ngoặc vuông, đường dẫn tiếng Việt trong ngoặc tròn liền sau, ngày cập nhật ở cuối. Thông tin vận hành chưa chốt lấy từ `lib/cho-trong.ts` — `npm run deploy` từ chối khi còn chỗ trống |
| `TrangMuaThitVe` | `ngonNgu`, `noiDung`, `menu`, `trangThai` (`chua_mo` / `loi` / `mo` / `het_quay`), `ketQua` (đã nhận / không chắc / chưa ghi của lượt đặt), `thamSo`, `duongDan`, `traVnpay`, `theoGu` | Trang Mua thịt về (khách đặt trên website, giao tận nơi — 0113): hướng A (07/12/2026): đầu trang gọn (h1, đoạn dẫn, dòng giá theo dữ liệu) → lưới gói hai cột (nút lọc nhóm `.chon-loc` nhờ script) → dải ba điều, link chi tiết giao hàng, thẻ mời Trang → "Đơn của bạn" → khối điền (Giao hàng; "Cần xuất hóa đơn đỏ" — 0125 — chọn thì CSS hiện bốn ô; điều kiện; câu đồng ý; nút Đặt hàng dính đáy) — một form `#mtv-dat` chỉ bọc đơn và khối điền (`display: contents`), ô chọn của thẻ gắn vào bằng `form="mtv-dat"`; từ 1024px cột đơn dính bên phải; dưới 1024px thanh «Xem đơn» dính đáy (ẩn khi khối điền trên màn hình). Trạng thái do file vỏ tính: `trangThaiMuaThit(muaThitVeMo(noiDung), menu)`. Chưa mở: chỉ h1, một câu, link Xem thực đơn |
| `MuaThitThe` | `sanPham`, `ngonNgu`, `gio`, `coOChon`, `gu`, `idForm`, `uuTien` | Thẻ gọn một sản phẩm của Mua thịt về (hướng A, 07/12/2026): ảnh 4:3 theo bảng `anhGoi` (ba ảnh chụp thật) hay khung trống `aria-hidden`, nhãn bảo quản bằng chữ, tên (nút mở hộp), cỡ gói, giá đậm (`data-tien`; nhiều cỡ thì "Từ …"), chân thẻ dồn đáy: "Đã chọn", một nút viền "Chọn gói" — sản phẩm một cỡ: một chạm đặt 1 gói rồi thành cụm −, số, + (0–10); nhiều cỡ hay tắt JavaScript: mở hộp chi tiết `<div popover>` (chạy không cần JavaScript; dòng gu, mô tả, "Cách dùng", link "Xem phần thịt này"): mỗi gói một hàng nhãn gói + giá + ô chọn số 0–10 với nút −/+ (nút ra trang với `hidden`), chân hộp "Đã chọn" + nút chính Xong; gói tạm hết: "Tạm hết ở quầy", giá vẫn hiện, không ô chọn; sản phẩm hết mọi gói: "Tạm hết ở quầy" thay nút |
| `TroLyTrang` | `ngonNgu`, `noiDung`, `trangThai`, `traVnpay` | Khung nhắn tin Trang (0126 — trợ lý ảo tư vấn chọn bò, Khánh 18/11/2026) ở trang Mua thịt về, dưới dải ba điều (sau lưới gói): thẻ mời nền kem đậm của khung (07/12/2026, trước đó xám nhạt) (chữ "T" trên ô đỏ 40px thay ảnh đại diện — không ảnh người), nút viền "Nhắn Trang" (nút chính của trang vẫn là Đặt hàng); bấm mở `<dialog>` toàn màn hình điện thoại, khung 440px góc phải từ 600px. Đầu khung đen: "T", tên Trang, **đúng một** dòng gạch dưới cố định có chữ "trợ lý ảo" (`CACH_DONG_AO`, chữ `--co-ti` màu `--da`, chỗ bấm cao 24px; không bao giờ bị thay — "đang soạn tin…" đứng cạnh tên); bấm mở khung giải thích nền `--kem-am-sau` ngay dưới đầu khung. Nhân viên nhận chat: đầu khung đổi sang tên nhân viên, tin nhân viên nền trắng viền `--than` có nhãn "Tên · Nhân viên Beeftown". Bong bóng Trang nền `--kem-am` viền `--vach`, bong bóng khách nền đen chữ trắng, góc `--bo`; thẻ phần thịt và thẻ đơn nền trắng viền `--vach` góc `--bo-anh`, tiền trong `data-tien` do trang tự tính; câu hệ thống chữ phụ giữa khung. Chỉ dựng khi `troLyTrangMo()` (công tắc bật, trang mở, tiếng Việt, có địa chỉ hàm); khối ra trang với `hidden`, chạy nhờ script |
| `ThucDonNhom` | `nhom`, `ngonNgu`, `ghiChu?`, `khongGia?` | Một nhóm món dạng danh sách (bò tại quầy) |
| `ThucDonO` | `mon`, `ngonNgu`, `uuTien?` | Một ô món của lưới: thẻ `.the` không đệm, ảnh vuông (`ANH_CUA_MON`, alt = tên món, không nhãn), tên, giá đỏ khi `gia !== null`, nhãn Món sống; phần chi tiết (mô tả, khẩu phần, cảnh báo) chỉ hiện khi không có JavaScript; `uuTien` cho ô có ảnh đầu tiên của trang |
| `ThucDonChip` | `nhan`, `cacNhom` (`{ id, ten }[]`) | Hàng nút nhóm: link neo, dính dưới đầu trang (màn thấp: mép trên), script thêm `aria-current="true"` cho nhóm đang xem |
| `ThucDonChiTiet` | `ngonNgu` | Tấm chi tiết món dùng chung: `<dialog>` trong `<template>` (không JavaScript thì không có), script biến tên trong ô thành nút mở tấm; đóng bằng Đóng / Escape / chạm nền / nút lùi, tiêu điểm về ô; ảnh của tấm chỉ tải khi mở |
| `ChonTheoGu` | `ngonNgu`, `phanCat` | Khối "Chọn theo gu" ở khối Bò tại quầy của Thực đơn (0116): nút lọc là radio thật (lọc bằng CSS `:has()`, không cần JavaScript; đang chọn: nền đặc + chữ 800), thẻ `.the` tên, gu, mô tả, dòng giá ở nhãn khay — không giá. Trang en / ko in thêm tên tiếng Việt để khách nói với quầy. Danh sách rỗng thì không dựng |
| `DieuHuongDay` | `ngonNgu`, `duongDan` | Thanh điều hướng đáy (07/12/2026, thay `ThanhHanhDong`): layout đã gắn sau chân trang ở mọi trang công khai. Dưới 1080px, trắng (`.be-trang`), dính đáy màn hình, `aria-label` "Điều hướng chính"; năm ô Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán (biểu tượng 24px đỏ + nhãn ≥ 13px, ô ≥ 48px; màn thấp từ 540px rộng: biểu tượng cạnh chữ, thanh 49px); ô đang xem `aria-current` (`page` ở đúng trang của ô, `true` ở trang thuộc mục: Các phần thịt bò, trang con của Mua thịt về), chữ đậm 800 và vạch đỏ 3px. Đệm `env(safe-area-inset-bottom)` hiện bằng 0 (chưa khai `viewport-fit=cover`, việc để sau). Quyết định ở `dieuHuongDay()` (`lib/trang-cong-khai.ts`). Link thường, không JavaScript. Có cả ở màn thấp; ẩn từ 1080px và khi in. Nội dung không bị che nhờ `--cao-dhd` (đúng chiều cao thanh ở từng mốc; `scroll-padding-bottom`, thanh giỏ Mua thịt về dính ngay trên thanh) |
| `DauTrang`, `ChanTrang` | — | Layout đã gắn sẵn. Đầu trang (07/12/2026, bản mẫu A) **trắng** (`.be-trang`), cao 64 / 80px, logo phụ đỏ link về trang chủ (dưới 400px brandmark đỏ); ở mọi bề rộng có **một nút ngôn ngữ** (`details.dt-ngon-ngu`: quả địa cầu `dia-cau` đỏ + mã VI / EN / KO; bấm thì thả xuống đủ ba thứ tiếng — Khánh quyết 23/11/2026; thứ tiếng đang xem: `aria-current="true"`, chữ đậm và nét gạch). Dưới 1080px thêm nút viền **Gọi** (`tel:`, chỉ khi hotline đã công bố); từ 1080px điều hướng và nút Đặt bàn. Không còn menu gọn. Chân trang (bản mẫu A): dải tuyển dụng kem đậm, rồi dải đen — logo chính trắng, khối Đến Beeftown (địa chỉ, lối lên, giờ, nút Gọi và Chỉ đường khi đã công bố), hai cột link, mạng xã hội, link đánh giá Google, nhóm Chính sách; dải pháp nhân đen, không tem, không hoa văn chữ, chữ ≥ 14px, `<footer>` pháp nhân duy nhất, giữ nguyên từng ký tự, dòng email ngay dưới số điện thoại; nhóm Chính sách (`nav.ct-chinh-sach`, chín link: tám trang chính sách rồi Quyền riêng tư) rộng hết hàng dưới bốn cột — hai cột trên điện thoại, xếp theo độ dài chữ từ 900px; biểu tượng xác nhận của cơ quan quản lý chỉ in khi `XAC_NHAN_CO_QUAN` có mã |

Thêm biểu tượng: vẽ thêm một dòng vào `NET` và kiểu `TenBieuTuong` trong `BieuTuong.astro`, lưới 24,
nét 1,5, đầu tròn — rồi cập nhật danh sách tên trong `SKILL.md` và `web/THIET-KE.md` mục 5.

Thêm ảnh thật: `web/THIET-KE.md` mục 7, "Đưa một ảnh chụp thật lên trang".

## Đặt một ảnh lên trang

- Chỉ qua `<Anh id="…" khung="…" khungNho="…" />`; không tự viết `<img src="/anh/…">` (có kiểm thử). Ảnh
  của một món không gõ vào component: thêm vào `ANH_CUA_MON` (mã món → id, khung, `gon` — khung ảnh nhỏ
  128px của hàng món gọn dưới 600px: 1x1 cho ảnh tách nền, 4x5 cắt sát đáy cho ảnh có nền) — thẻ món tự lấy.
- Ảnh món đã tách nền: khai `tach_nen: { le, duoi }` trong `danh-sach.json` (không `fx`, `fy`) và
  `tachNen: true` trong `DANH_MUC_ANH`; dải `duoi` ≥ 12 % để nhãn nằm dưới món ở thẻ nhỏ nhất (~250px).
  Khung gọn 1x1 (ảnh 128px) khai `tach_nen` riêng trong khung: `duoi` ≥ 18 % (nhãn một dòng ≈ 22px).
- Chọn khung theo chỗ đặt: cột nửa trang trên máy tính thì `4x3` hoặc `3x2`; điện thoại cần ảnh cao hơn
  thì khai `khungNho` (`4x5`, `4x3`, `1x1`). Khung phải có trong `web/cong-cu/anh/danh-sach.json` và đã
  dựng cỡ (`tao-co-anh.py`) — khung chưa dựng thì trang hiện `KhungAnh`, và kiểm thử đỏ.
- `sizes` ghi đúng bề rộng ảnh hiện ra: cột 6/11 của khung 1200px là `620px` từ 1280px, khoảng `50vw`
  từ 900px, còn lại `calc(100vw - 40px)`.
- Không đặt gì lên ảnh ngoài nhãn "Ảnh minh họa" của component (ảnh món của trang Thực đơn: không cả nhãn — một dòng chung): logo, chữ đứng cạnh hoặc dưới ảnh. Không `box-shadow`, không xoay, không viền.
- Sau khi dựng cỡ, mở từng file đã cắt mà xem: không cắt mất món chính, không cắt ngang bàn tay; alt
  viết theo đúng thứ nhìn thấy (một alt cho cả hai khung thì chỉ tả thứ có ở cả hai).

## JavaScript

- `<script>` thường của Astro (TypeScript, đóng gói) — không `is:inline` (trừ khối JSON-LD), không
  `define:vars`, không island `client:`.
- Dữ liệu máy chủ sang script qua `data-*`, đọc bằng `dataset` — câu báo lỗi ba thứ tiếng cũng đi qua
  `data-loi-*`.
- **Không giấu nội dung sau JavaScript**: thanh điều hướng đáy là link thường; nút ngôn ngữ và hỏi đáp là `<details>`; hàng nút nhóm của thực
  đơn là link neo, ô món không JavaScript in sẵn mô tả (tấm chi tiết chỉ là phần thêm); form là HTML GET / POST thật với PRG. Script chỉ **thêm**:
  phím Esc, đóng danh sách ngôn ngữ khi bấm ra ngoài hay Tab ra khỏi mục cuối, khóa bấm đúp (`aria-busy`, "Đang gửi…"), lỗi sát ô, giữ bản nháp 15 phút trong
  `sessionStorage` (trừ ô đồng ý), focus vào khung kết quả.
- Nút chỉ chạy được nhờ JavaScript (sao chép địa chỉ) ra trang với `hidden`, script dò tính năng rồi
  mới hiện; thông báo qua `role="status"`. Component có nút như vậy khai trong `<style>` của nó quy tắc
  `[hidden] { display: none !important; }` (viết trơn, không `.ck` phía trước — Astro gắn phạm vi cho mọi
  bộ chọn của `<style>`, nên `.ck [hidden]` không bao giờ khớp): `.ck .nut { display: inline-flex }` đè
  thuộc tính `hidden`, nút vẫn hiện khi không có JavaScript.
- Mọi truy vấn phần tử kiểm `null`; `sessionStorage`, clipboard bọc `try/catch`, hỏng thì im lặng.
