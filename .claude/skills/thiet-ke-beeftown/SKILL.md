---
name: thiet-ke-beeftown
description: Guideline thiết kế Beeftown — bộ nhận diện 21/10/2026 (logo chính, logo phụ, brandmark đầu bò; bảng màu đỏ, đen, trắng Khánh chốt 22/10/2026, thêm một đỏ đậm và bốn xám chỉ cho màn hình), token màu website, hệ giao diện "Quầy thịt ấm" của trang công khai (nền kem ấm, đầu trang trắng, chân trang đen, thanh điều hướng đáy trên điện thoại, đỏ cho nút, nhãn, giá; Montserrat), giao diện nội bộ /noi-bo và kho (trạng thái phân biệt bằng chữ, dấu và nét, không màu xanh hay vàng), câu chữ ba thứ tiếng, tagline Pick it, grill it, love it!, địa điểm, ảnh, logo và ấn phẩm (ảnh chia sẻ, bài đăng, story, in ấn). Dùng khi tạo hoặc sửa BẤT KỲ thứ gì người khác nhìn thấy của Beeftown — trang, component, CSS trong web/, màu, phông, nút, form, bảng, biểu tượng, ảnh, câu thông báo, bài đăng mạng xã hội, banner, slide, landing page — kể cả câu hỏi nhanh như "đỏ Beeftown mã gì". Use for any Beeftown UI, brand, copy or visual design work.
---

# Thiết kế Beeftown

Skill này là **bản đồ và luật vận hành** để làm giao diện Beeftown đúng ngay lần đầu. Nó không thay
tài liệu gốc — khi hai bên lệch nhau, thứ tự thắng là:

1. **Thương hiệu và sự thật kinh doanh** — `THUONG-HIEU.md` (bộ nhận diện 21/10/2026: logo, màu, phông
   của logo — mục 0–2; luật chữ, ảnh, địa điểm giữ từ guideline 09/10/2026 — mục 2, 6), `README.md` gốc
   mục "Concept" và "Giọng văn". Thắng mọi tài liệu cũ hơn.
2. **`web/THIET-KE.md`** — giao diện trang công khai **đang chạy**, lý do từng quyết định, manifest tài
   sản. Mục 2 ở đó ghi token và bảng tương phản của trang công khai; `/noi-bo` và kho dùng cùng token.
3. **Mã đang chạy** — `web/src/styles/*.css`, component trong `web/src/components/`.
4. Skill này.

Thấy skill lệch mã: sửa skill trong cùng PR. `crm/test/test-ky-nang-thiet-ke.mjs` bắt mã màu (bảng
token dưới đây so với cả hai nơi khai), biến CSS, đường dẫn, tên biểu tượng, loại khung ảnh, lớp dùng
chung và câu chỉ đường ghi trong skill mà không còn khớp với mã. Số đo ghi trong skill (cỡ chữ, khoảng
cách, bo góc) và tên hàm thì **không** được so với mã — đổi mã những thứ đó thì tự sửa skill. (Số đo
của chính trang thì có kiểm thử: `web/kiem-tra/do-giao-dien.mjs` đo trên trang đã dựng.)

## Bước 0 — đang làm cho khu nào?

Mỗi khu có CSS, layout và số thứ tiếng riêng. Xác định trước khi viết dòng nào.

| Khu | Ai nhìn | Layout · CSS | Thứ tiếng | Đọc tiếp |
|---|---|---|---|---|
| Trang công khai (`/`, `/en/…`, `/ko/…`) | Khách | `web/src/layouts/Trang.astro` · `chung.css` + `cong-khai.css` (mọi quy tắc dưới `body.ck`) | vi / en / ko | [tham-khao/trang-cong-khai.md](tham-khao/trang-cong-khai.md) |
| Nội bộ (`/noi-bo`) | Chủ, quản lý, nhân viên | `web/src/layouts/NoiBo.astro` · `chung.css` + `noi-bo.css` | vi / en | [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) |
| Kho (`/noi-bo/kho`) | Thủ kho, quầy, kế toán — nhiều trên điện thoại | `web/src/layouts/Kho.astro` · `chung.css` + `kho.css` + `kho-khung.css` | vi / en | [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) |
| Beeftown Cân (`can-app/`) | Máy tính ở quầy | `can-app/src/*.html` | vi | [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) |
| Màn hình đơn Mini App (`may-chu-don/`) | Quầy thịt mang về, máy tính bảng | `may-chu-don/src/man-quay.ts` (HTML dựng ở máy chủ, không JavaScript) · `may-chu-don/src/quay.css` (token cùng tên, cùng giá trị `chung.css`; nhãn K1–K7) | vi / en | [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) |
| Mở rộng FABi (`mo-rong-fabi/`) | Chủ, quản lý trên FABi CMS | `mo-rong-fabi/trang-fabi.js` (khung trong Shadow DOM, CSS khai trong file) | vi / en | [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) |
| Ấn phẩm ngoài web | Khách trên mạng xã hội, tại quán | — | vi (en / ko khi cần) | [tham-khao/an-pham.md](tham-khao/an-pham.md) |

**Mọi khu web chung một bảng màu** — bảng 22/10/2026 (mục "Màu"), từ PR "Đổi nhận diện website";
Beeftown Cân chưa đổi (còn bảng cũ hơn, PR riêng). Mọi khu web dùng Montserrat (Beeftown Cân
chạy không mạng nên dùng phông hệ thống). **Đừng mang lớp của khu này sang khu kia**: lớp `.nut`,
`.be-kem`… của trang công khai chỉ sống dưới `.ck`; `cong-khai.css` chỉ `Trang.astro` được nạp
(có kiểm thử).

## Hướng thẩm mỹ: "Quầy thịt ấm"

Trang như lúc bước tới quầy Beeftown — một tiệm thịt tử tế, gần gũi như bữa tối cả nhà.

- **Nền kem ấm** `#FAF4EA`, phần lớn trang công khai; khối phụ kem đậm `#EFE5D3`; **thẻ trắng trên mọi
  bề mặt**, ô nhập trắng (Khánh quyết 07/12/2026: "Giữ nhận diện, làm ấm hơn (Khuyến nghị)" — thay nền
  trắng của 25/10/2026). `/noi-bo` và kho không đổi: nền trang xám nhạt, thẻ và ô nhập trắng.
- **Đỏ Beeftown** cho nút, nhãn, giá — dẫn hành động.
- **Đen làm điểm nhấn**: chân trang (dải đen "Quầy chọn bò" rời trang chủ ngày 07/12/2026) — thịt sáng
  lên trên nền đen. **Đầu trang công khai trắng** từ 07/12/2026 (bản mẫu A), logo phụ đỏ.
- **Khung trang theo bản mẫu A** (07/12/2026): đầu trang trắng, chân trang đen, dưới 1080px thanh điều
  hướng đáy năm ô (Trang chủ · Thực đơn · Mua về · Đặt bàn · Đến quán) thay menu gọn. Nút giữ kiểu của
  trang ("các nút hạn chế AI một xíu nhé"): không nút viên thuốc, không bo góc từ 16px. Không dùng vàng,
  xám ấm, đen ấm của bản mẫu — chưa được duyệt.
- **Không hình trang trí**: khối màu phẳng và ảnh. Dấu thương hiệu duy nhất là logo bộ 21/10/2026; hình
  của bộ nhận diện cũ (vân mỡ, hương thảo, steak, tem tròn, chữ lặp) đã bỏ (Khánh quyết 26/10/2026).
- **Nhịp editorial**: chữ lớn, khoảng trống rộng, nhịp thay đổi. Thực đơn và form phải **yên và rõ**,
  không trang trí chen vào.

**Tránh:** mọi khối là ba thẻ giống nhau; pill / card ở mọi nơi; gradient tím xanh; kính mờ; hiệu
ứng cuộn; bộ đen – vàng kiểu "sang trọng"; giọng fine dining xa cách; giao diện thiên về trẻ em;
emoji làm biểu tượng.

Định vị vừa tầm — không bình dân, không sang trọng xa cách (để hiểu, **không viết ra**: guideline cấm
chữ "cao cấp" trong câu cho khách). Khách chính: người trưởng thành đi cùng gia đình, người thân; rồi
bạn bè, nhóm văn phòng.

## Màu

Bảng thương hiệu là bảng 22/10/2026 (`THUONG-HIEU.md` mục 1): ba màu dưới đây, cùng năm màu pha **chỉ
cho màn hình** (Khánh duyệt 25/10/2026). Website (trang công khai, `/noi-bo`, kho) dùng bảng này từ PR
"Đổi nhận diện website". Beeftown Cân còn bảng cũ hơn — đổi ở một PR riêng, kèm phiên bản mới của chương
trình.

### Bảng màu thương hiệu — Khánh chốt 22/10/2026

| Tên | HEX | In | Dùng cho |
|---|---|---|---|
| Đỏ | `#BD0000` | C17 M100 Y100 K9 · Pantone 3517 C (gần đúng) | Nút, nhãn, giá, logo |
| Đen | `#000000` | C75 M68 Y67 K90 | Chữ, đầu trang, chân trang, logo |
| Trắng | `#FFFFFF` | C0 M0 Y0 K0 | Nền, chữ trên đen và đỏ, logo |

Nguồn: Brand Guidelines 21/10/2026, trang 6 (Pantone là màu gần đúng — nhà in in thử, Khánh duyệt bản in
thử). Màu pha của màn hình: một đỏ đậm và bốn xám (bảng token dưới). Ấn phẩm chỉ dùng ba màu trên.

**Khu nào dùng gì:**

- **Ấn phẩm ngoài web** (bài đăng, story, in ấn, slide, biển): đỏ, đen, trắng, không màu pha; logo bộ
  21/10/2026 — xem [tham-khao/an-pham.md](tham-khao/an-pham.md).
- **Website** (trang công khai, `/noi-bo`, kho): ba màu cộng năm màu pha, chỉ qua token — bảng "Token màu
  của website" dưới đây.
- **`/noi-bo` và kho không có màu trạng thái**: trạng thái phân biệt bằng chữ, dấu, nét — bảy kiểu
  K1–K7, xem [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md). Beeftown Cân còn màu trạng thái
  cũ (xanh, vàng) tới PR riêng của nó.
- Phần của mỗi màu trên trang công khai: nền kem ấm; trắng ở đầu trang, thanh điều hướng đáy và thẻ;
  đen ở chân trang, vài dải; đỏ cho nút, nhãn, giá (Khánh quyết 25/10/2026, nền kem 07/12/2026).

Chỉ dùng token, không gõ mã màu thẳng vào component. Không tự thêm sắc ngoài bảng.

### Token màu của website

Một bảng, khai ở **hai nơi cùng giá trị, chưa gộp**: khối `.ck` đầu tiên của
`web/src/styles/cong-khai.css` (trang công khai, `<body class="ck">`) và hai khối `:root` của
`web/src/styles/chung.css` (`/noi-bo` và kho đọc). 12 biến, mỗi biến khai đúng một lần ở mỗi nơi; khối
`.ck` có thêm **hai biến chỉ của trang công khai**, `--kem-am` và `--kem-am-sau` (07/12/2026) — không
khai ở `:root`, `/noi-bo` và kho không dùng (`test-noi-bo-bang-mau.mjs` nhóm 1 giữ điều đó). Tên
biến giữ từ bảng trước (`--kem` mang trắng, `--than` mang đen) — đổi tên là việc sau
(`THUONG-HIEU.md` mục 0, việc 4).
**Đổi một mã là đổi cả hai nơi**, bảng này và `THUONG-HIEU.md` trong cùng PR: ba kiểm thử chép tay
từng mã — `crm/test/test-noi-bo-bang-mau.mjs` (nhóm 1 còn so hai khối với nhau),
`crm/test/test-cong-khai-giao-dien.mjs` và `crm/test/test-ky-nang-thiet-ke.mjs` (so bảng này với cả hai
nơi). Thêm token mới ở `chung.css` thì khai một khối `:root` riêng, như `--do-sau`, `--kem-dam`.
Beeftown Cân chạy không mạng nên khai màu ngay trong `can-app/src/giao-dien.html` và
`can-app/src/huong-dan.html` — chưa đổi sang bảng này (PR riêng, kèm phiên bản mới của chương trình).

| Token | Mã | Tên | Vai ở trang công khai | Vai ở `/noi-bo` và kho |
|---|---|---|---|---|
| `--kem-am` | `#FAF4EA` | kem ấm (07/12/2026) | Nền trang (`--nen` của `.ck`, `.be-kem`) | — (không khai ở `:root`) |
| `--kem-am-sau` | `#EFE5D3` | kem đậm (07/12/2026) | Dải phụ (`.be-kem-sau`, `.be-kem-dam`, `.muc-sang`) | — (không khai ở `:root`) |
| `--kem` | `#FFFFFF` | trắng (tên biến cũ) | Thẻ `.the` trên mọi bề mặt; đầu trang và thanh điều hướng đáy (`.be-trang`); ô nhập; chữ trên đen và đỏ; vòng focus trên nền tối | Thẻ, thanh, menu thả, ô nhập (`--nb-the`); chữ trên đầu trang đen và trên nút đỏ |
| `--kem-sau` | `#F4F4F4` | xám nhạt, màu pha | Không còn trên trang công khai (thẻ form Đặt bàn là `.the` trắng từ 07/12/2026) | Nền trang (`--nb-nen`); đầu bảng, dòng tổng |
| `--kem-dam` | `#E2E2E2` | xám vạch, màu pha | Nền khi di chuột; nền chờ khung ảnh; nhãn xám | Nút phụ, menu thả khi di chuột; nhãn "lưu ý"; rãnh thanh tiến độ; thẻ đã chọn của `NhanHangChon` |
| `--do` | `#BD0000` | đỏ | Nút chính, nhãn, giá, dải đỏ, chữ nhấn trên nền sáng | Nút chính, số báo việc, "làm ngay"; ô đánh dấu đã chọn |
| `--do-dam` | `#8F0000` | đỏ đậm, màu pha | Nút khi di chuột / đang gửi; câu lỗi dưới ô | Nút khi di chuột; câu lỗi |
| `--do-sau` | `#8F0000` | đỏ đậm, cùng mã `--do-dam` | Chữ nhấn ≤ 13px; chữ nút trên dải đỏ; nền chờ khung ảnh trên dải đỏ | Chưa dùng |
| `--than` | `#000000` | đen (tên biến cũ) | Chữ chính; nền đầu trang, dải đen, chân trang; vòng focus trên nền sáng | Chữ chính; đầu trang; vòng focus; nhãn "nháp"; vạch "xong" |
| `--muc-nhat` | `#555555` | xám chữ phụ, màu pha | Chữ phụ trên nền sáng | Chữ phụ, chữ gợi ý; vạch và vòng "!" của "lưu ý" |
| `--vach` | `#E2E2E2` | xám vạch, màu pha | Vạch ngăn, viền thẻ trên nền sáng | Viền thẻ, vạch ngăn (kho: `--kho-vach`) |
| `--vach-kem` | trắng 22 % | màu pha | Vạch ngăn trên nền đen | — |
| `--da` | `#E2E2E2` | xám vạch, màu pha | **Chỉ** chữ phụ trên nền đen (16,21 : 1) | Chữ phụ trên đầu trang đen |
| `--vien-o` | `#767676` | xám viền ô, màu pha | Viền ô nhập (4,54 : 1 với ô trắng; 4,13 với thẻ xám nhạt) | Viền ô nhập, ô đánh dấu, nút phụ; nét đứt "tắt"; viền nút trên đầu trang đen; vạch đậm của kho (`--kho-vach-dam`) |

`--do-dam` / `--do-sau` cùng mã (gộp khi đổi tên); `--vach`, `--kem-dam`, `--da` cùng mã nhưng khác vai.
Màu viết bằng `rgba()` dùng số RGB của bảng (0, 0, 0 · 255, 255, 255 · 189, 0, 0 · 143, 0, 0): kiểm
thử đỏ khi một file của trang công khai, `/noi-bo` hay kho còn mã hex hay bộ ba số RGB của bảng cũ.

Hai bề mặt của nội bộ (`--nb-nen`, `--nb-the`), token thêm của kho (`--kho-…`) và bảy kiểu vẽ trạng
thái: [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md).

**Kem là nền của trang công khai, trắng là thẻ.** Mã viết thẳng chỉ là mã 6 chữ số của bảng: trắng viết `#FFFFFF` hoặc `var(--kem)` —
không `#fff`, không từ khóa `white`, không mã trắng ngà nào ngoài hai nền kem đã duyệt, không `color-mix` với trắng. Trang công khai:
nền `--kem-am`, dải phụ `--kem-am-sau`, thẻ trắng trên mọi bề mặt; ô nhập và ô chọn giờ nền `--kem`; ô đánh dấu tự
vẽ. `/noi-bo` và kho: nền trang `--kem-sau`, thẻ và mọi thứ nổi lên `--kem`, ô nhập `--kem`, ô đánh dấu
và ô chọn một tự vẽ. Ngoại lệ: `@media print` (giấy). Ở trang công khai, thẻ "Đọc nhãn khay"
(`NhanKhay.astro`) là một thẻ `.the` — đặt thẳng, không bóng đổ, nền trắng trên dải đen; nền chờ của
khung ảnh cũng là màu của bảng. `test-cong-khai-giao-dien.mjs` nhóm 7 và `test-noi-bo-bang-mau.mjs`
nhóm 3–4 quét mã nguồn, `do-giao-dien.mjs` đo màu nền của mọi phần tử trên trang công khai đã dựng.

**Không bao giờ:** chữ thường màu đỏ hay đỏ đậm trên nền đen (3,16 và 2,17 : 1 — chỉ chữ ≥ 24px hoặc
hình); chữ `#555555` trên nền đen (2,82 : 1); xám E2 / F4 làm chữ, viền ô, biểu tượng trên nền sáng
(1,30 / 1,10 : 1); E2 hay trắng làm chữ, viền ô trên nền kem (1,18 / 1,09 : 1 trên `#FAF4EA`). Không để đỏ, `#555555`, `#767676`, đen là khác biệt **duy nhất** giữa hai trạng thái
(chỉ chênh 1,12 · 1,46 · 3,16 : 1). `--than` là tên biến cũ của đen: Beeftown nướng **vỉ gas**, không
than.

**Phần của mỗi màu** (Khánh quyết 25/10/2026; nền kem và đầu trang trắng 07/12/2026): nền kem ấm; trắng ở đầu trang,
thanh điều hướng đáy và thẻ; đen ở chân trang và dải tối
giữ từ 11/10/2026 (trang chủ hướng A 07/12/2026 không còn dải tối hay dải đỏ nào; "Bò tại quầy" ở Thực
đơn và ba bước tới bàn ở Đến Beeftown là thẻ trắng trên nền kem từ 07/12/2026); đỏ cho nút, nhãn, giá. Dải đỏ
đang chạy ở trang Đến Beeftown giữ như trước — Khánh xem ảnh chụp. Đừng đổi bề mặt của một khối để "cho đúng
guideline".

### Màu theo bề mặt (trang công khai)

Không chọn màu chữ cho từng chỗ. Đặt **một lớp bề mặt** lên `<section>`, mọi thứ bên trong đọc biến
của bề mặt (`--nen`, `--chu-chinh`, `--chu-phu`, `--nhan`, `--nhan-nho`, `--vien`, `--vong-focus`,
`--nut-nen`, `--nut-chu`, `--nut-phu-nen`, `--nut-phu-chu`).

| Lớp | Nền | Chữ chính | Chữ phụ | Chữ nhấn | Nút chính | Focus |
|---|---|---|---|---|---|---|
| `.be-kem` (mặc định) | kem ấm FAF4EA | đen | `--muc-nhat` | đỏ (nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-kem-sau` | kem đậm EFE5D3 | đen | `--muc-nhat` | đỏ (nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-kem-dam` | kem đậm EFE5D3 (cùng nền `.be-kem-sau`; tên lớp giữ) | đen | `--muc-nhat` | đỏ (nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-trang` | trắng (chỉ đầu trang và thanh điều hướng đáy) | đen | `--muc-nhat` | đỏ (nhỏ: đỏ đậm) | đỏ, chữ trắng | đen |
| `.be-toi` | đen | trắng | `--da` (E2) | **trắng** | đỏ, chữ trắng | trắng |
| `.be-do` | đỏ | trắng | trắng | trắng | **trắng, chữ đỏ đậm** | trắng |

Nút phụ (`.nut-vien`) trên bốn bề mặt sáng: **nền trắng, chữ và viền đỏ** (di chuột: nền E2, chữ và viền
đỏ đậm); trên dải đỏ và dải đen: viền và chữ trắng, nền trong. Biểu tượng theo `--nhan`: đỏ trên nền
sáng, trắng trên đỏ và đen.

Muốn màu chữ khác trong một khối: dùng biến bề mặt (`color: var(--chu-phu)`), không dùng token gốc.
Thẻ sáng lồng trong dải đen hay đỏ phải tự khai `.be-kem` — bề mặt sáng đặt lại toàn bộ biến chữ. (Lớp `.the`
đã tự làm việc đó: thẻ luôn là một bề mặt sáng.)

Bảng tương phản đầy đủ (WCAG 2.2, đã tính): `web/THIET-KE.md`, mục 2 cho trang công khai;
[tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) cho `/noi-bo` và kho (thẻ trắng trên nền xám
nhạt, bảy kiểu trạng thái). Cặp màu mới chưa có trong bảng: tính tỷ lệ trước khi dùng — chữ thường ≥ 4,5 : 1, chữ ≥ 24px
hoặc ≥ 18,66px đậm ≥ 3 : 1, viền ô nhập và biểu tượng mang nghĩa ≥ 3 : 1 (kiểm thử trình duyệt đo đúng
các ngưỡng này ở trang công khai; `test-noi-bo-bang-mau.mjs` tính các cặp của nội bộ và kho).

## Chữ

- **Một họ phông: Montserrat** (OFL; website tự phát từ 23/11/2026, bản biến thiên ở web/public/phong/ — chỉ /ko còn tải Noto Sans KR từ Google Fonts). Website đang chạy dùng bốn độ đậm: **400** chữ
  chạy · **600** điều hướng, nhãn ô, chú thích · **700** tiêu đề, nút, tên món · **800** tên thương
  hiệu, số lớn và nút nhóm đang xem của trang Thực đơn. Guideline 21/10/2026 chỉ ghi **phông của
  logo**: Figtree ExtraBold / SemiBold — chỉ nằm trong logo, vì Figtree thiếu chữ có dấu tiếng Việt.
  Khánh quyết 26/10/2026: chữ web giữ Montserrat, không đổi độ đậm. Ấn phẩm in cũng theo web
  (400 / 600 / 700 / 800) cho tới khi Khánh nói khác (`THUONG-HIEU.md` mục 0, câu còn mở).
- Giá ghi dạng `000.000 đ`, ngày dạng `dd/mm/yyyy` (guideline).
- Trang `/ko` thêm **Noto Sans KR** ngay sau Montserrat; `word-break: keep-all`; tiêu đề không siết
  chữ, `line-height` 1,28; chữ hoa nhỏ giãn ít hơn. **Cỡ chữ như vi / en** — không quy tắc nào co cỡ
  h1 riêng cho một thứ tiếng (h1 tiếng Hàn 32/41 → 48/61px).
- **Logo luôn là SVG bộ 21/10/2026** (`web/public/thuong-hieu/`) — không gõ chữ BEEFTOWN bằng phông
  nào, kể cả Figtree. Không thêm phông display, không tự thay bằng một phông "vui" khác.
- Tiêu đề lớn `line-height` ≥ 1,08 — dấu chồng tiếng Việt (ễ, ậ) cần chỗ. `text-wrap: balance` cho
  tiêu đề, `pretty` cho đoạn văn.
- **Sàn cỡ chữ 13px**; chân trang 14px. Ngoại lệ duy nhất: dòng nhỏ viết hoa đậm giãn chữ (`.hieu`,
  nhãn món) 12px.
- Ô nhập luôn 16px — iPhone tự phóng to khi chạm vào ô nhỏ hơn.

Thang chữ trang công khai (khai trên `.ck`; theo plan redesign 11/10/2026):

| Biến | Cỡ | Dùng cho |
|---|---|---|
| `--co-h1` | 32 → 48px, dòng 1,17 (32/38 → 48/56px); tiếng Hàn cùng cỡ, dòng 1,28 | Câu chính màn đầu và tiêu đề đầu trang con |
| `--co-h2` | 26 → 36px | Tiêu đề khối — luôn nhỏ hơn h1 |
| `--co-h3` | 18 → 20px | Tiêu đề nhỏ; tên món (đậm 700, chữ thường — món dẫn đầu 1,25 lần) |
| `--co-nhom` | 28 → 40px, đậm 800, chữ hoa | Từ 07/12/2026 không còn chỗ dùng (tên nhóm của trang Thực đơn là h2 thường); nếu dùng lại: to hơn h2, **không bao giờ to hơn h1** |
| `--co-dan` | 18 → 20px | Đoạn dẫn `.dan`, tối đa 58 ký tự một dòng |
| `--co-than` | 16px, dòng 24px | Chữ chạy, ở mọi bề rộng |
| `--co-nho` | 14px | Chữ phụ `.nho`, gợi ý dưới ô |
| `--co-ti` | 13px | Sàn — nhãn |
| `--co-so` | 44 → 68px | Số thứ tự của ba bước — không quá 3,6 lần tiêu đề của bước |

## Khoảng cách, khung, hình khối

- Khoảng cách theo thang `--k-1` … `--k-10`: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128px. Không
  số lẻ ngoài thang.
- Lề `--le` = `clamp(20px, 5vw, 40px)` (20px tới màn 400px, 21,5px ở 430px, 40px từ 800px); khung `.khung` 1200px, `.khung-hep` 760px.
  Đệm trên dưới một khối `--muc-dem`: 56px (điện thoại) → 96px (máy tính).
- Đầu trang `--cao-dau`: 64px; từ 1080px là 80px. Thanh điều hướng đáy `--cao-dhd`: đúng chiều cao
  thật của thanh — 64px dưới 1080px, 49px ở màn thấp (cao ≤ 500px) từ 540px rộng, 0 từ 1080px; `scroll-padding-bottom`
  và thanh giỏ của Mua thịt về đọc biến này để không gì bị thanh che. `env(safe-area-inset-bottom)` hiện bằng 0
  (chưa khai `viewport-fit=cover` — việc để sau).
- Bo góc `--bo` 4px (nút, ô) và `--bo-anh` 6px (ảnh, thẻ). **Không bo tròn kiểu viên thuốc.**
- Thẻ: đệm `--dem-the` 20px (từ 600px: 24px), viền mảnh, **không bóng đổ**; thẻ trắng trên mọi bề mặt (07/12/2026).
- Chuyển màu `--nhanh` 180ms. Di chuột: đổi màu, **không phóng to, không bóng đổ** (ngoại lệ duy nhất, Khánh 30/12/2026: ảnh
  thẻ gói trang Mua thịt về phóng 4 %, chỉ `transform`, tắt khi giảm chuyển động — `web/THIET-KE.md`). Không hiệu ứng
  khi cuộn. `prefers-reduced-motion` tắt mọi chuyển động (đã có trong `chung.css`).
- Mốc màn hình: **400** (dưới mốc này đầu trang dùng brandmark đỏ thay logo phụ) · **600** (điện thoại → máy tính bảng) ·
  **900** (hai cột) · **1024** · **1080** (đầu trang đủ điều hướng và nút Đặt bàn; dưới mốc này: nút Gọi
  trên thanh và thanh điều hướng đáy) · màn cao ≤ **500** (xoay ngang) thanh điều hướng đáy vẫn có, từ 540px rộng gọn lại (biểu tượng cạnh chữ, 49px). Kiểm ở 360 / 390 / 430 / 768 / 1024 / 1440px; không tràn ngang từ 320px (dưới
  360px: trước 07/12/2026 màn đầu trang chủ đưa ảnh lên ngay sau câu chính; trang chủ hướng A luôn để
  dải ảnh 5:2 trên cùng, nên ảnh tải ngay luôn ở màn hình đầu).
- Không dùng `100vw` (tính cả thanh cuộn → tràn ngang).
- **Vùng chạm ≥ 48px ở mọi khu** (`--cham` trên trang công khai): nút, link điều hướng, link chân
  trang, liên kết có mũi tên, ô nhập, ô chọn giờ; hàng câu hỏi 56px.

Thang trên là của trang công khai. Nội bộ và kho có thang riêng (đơn vị `rem`, mật độ cao hơn, thẻ
trắng trên nền xám nhạt, trạng thái bằng chữ, dấu, nét): [tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md).

## Thành phần — dùng cái có sẵn trước

Trước khi viết CSS mới, tìm lớp hoặc component đã có. Danh mục đầy đủ kèm props và khung mẫu một
khối: [tham-khao/trang-cong-khai.md](tham-khao/trang-cong-khai.md) (công khai),
[tham-khao/noi-bo-va-kho.md](tham-khao/noi-bo-va-kho.md) (nội bộ, kho). Những luật hay bị quên:

- **Nút** `.nut` + `.nut-chinh` | `.nut-vien` (bản gọn trên thanh đầu trang: `.nut-nho`). Cao 48px,
  đệm ngang 20px, bo 4px. **Mỗi nhóm nút (`.hang-nut`) chỉ một nút chính.** Đang gửi:
  `aria-busy="true"` → **tối đi chứ không mờ đi**. **Mọi `:hover` của trang công khai nằm trong
  `@media (hover: hover)`** (màn cảm ứng giữ `:hover` sau khi chạm); phản hồi lúc chạm là `:active`,
  đặt ngoài khối đó. Nút / link tới `/dat-ban` luôn ghi **"Đặt bàn" /
  "Book a table" / "테이블 예약"** (`t.datBan`; Khánh đổi từ "Hỏi bàn" ngày 23/11/2026 — câu kết quả vẫn là
  "đã nhận yêu cầu", không bao giờ "đặt bàn thành công").
- **Liên kết có mũi tên** `.lien-ket` + `<BieuTuong ten="mui-ten" />` — chữ gạch chân, không đóng hộp.
- **Biểu tượng**: hai bộ SVG nét tự vẽ, không trộn. Trang công khai: `web/src/components/BieuTuong.astro`
  (nét 1,5px) — mui-ten, menu, dong, cong, tru, khay, nhan, vi-gas, thang-may, nhom, ghim, sao-chep,
  da-chep, dien-thoai, tin-nhan, mon-song, co-con, cua, xe-giao, the-tra, dia-cau, nha, thuc-don, tui, lich. Bốn cái cuối
  dành cho thanh điều hướng đáy. Bộ này hiện ở cỡ 24px, nét không co theo cỡ;
  biểu tượng trong thứ bấm được luôn kèm nhãn chữ. Nội bộ và kho:
  `web/src/components/kho/BieuTuong.astro` (nét 2px, tên trong `web/src/lib/kho/bieu-tuong.ts`).
  Thiếu thì vẽ thêm vào đúng bộ, cùng lưới 24 và cùng nét — **không emoji, không thư viện biểu tượng**.
- **Ảnh** chỉ qua `<Anh id="…">`; chỗ chưa có ảnh thật là `<KhungAnh loai="…">` — không bao giờ
  `<img>` trỏ tới file không có, không hộp xám, không chữ "ảnh đang cập nhật". Ảnh của một món: chỉ qua
  `ANH_CUA_MON` (`web/src/lib/anh.ts`, khóa theo mã món) trong `ThucDonO.astro` và hàng Bộ sốt của
  `TrangThucDon.astro`; alt là tên món của trang.
- **Trang Thực đơn** (07/12/2026, bản mẫu A): một trang dài, không tab — đầu trang → hàng nút nhóm
  (`ThucDonChip.astro`: link neo, cao 48px, dính dưới đầu trang, màn thấp dính mép trên; có JavaScript thì
  nút của nhóm đang xem đen đậm 800, `aria-current="true"`) → **Giá bò** (`GiaBoTaiQuay.astro`, 26/12/2026: thẻ trắng,
  mỗi phần một hàng ảnh khay, tên, giá mỗi 100g đọc từ Kho hàng **cộng VAT của hôm nay** (`lib/thue-vat.ts`), dòng ghi
  mức VAT ngay dưới tiêu đề; chỉ khi đọc được giá) → sáu nhóm món ăn thành **lưới ô vuông**
  (`ThucDonO.astro`: 2 / 3 / 4 cột ở 320 / 768 / 1080px, ảnh `aspect-ratio: 1 / 1`, tên, giá đỏ, nhãn
  Món sống; ô không ảnh chỉ có chữ) → **Bộ sốt** hàng gọn ảnh ≥ 56px → **một** dòng «Ảnh món là ảnh minh
  họa.» → Đồ uống bằng chữ, không ảnh → **Bò tại quầy** thẻ trắng trên nền kem, không giá → dòng ngày cập
  nhật. Chạm / Enter trên ô mở **tấm chi tiết** (`ThucDonChiTiet.astro`, `<dialog>` modal: ảnh 4:3, nhóm,
  tên, giá, mô tả, cảnh báo, nút "Đóng" 48px; Escape, chạm nền, nút lùi đóng; tiêu điểm về ô; ảnh chỉ tải
  khi mở; giảm chuyển động thì không animation); tấm không chạy được (không JavaScript, không `showModal`,
  script lỗi: lớp `td-co-tam` trên `<html>` không có) thì ô in sẵn mô tả, không nút chết. Giá đã duyệt dạng "239.000 đ"
  (`dinhDangGia`) chỉ trong `<span data-tien>`; không độ cay, không sao "Nên thử". Bố cục và lý do:
  `web/THIET-KE.md` mục 1, "Trang Thực đơn".
- **Form**: nhãn trên ô (không placeholder thay nhãn), ô một dòng cao đúng 48px (kể cả ô ngày) nền
  trắng viền `--vien-o`, ô tự điền (`:autofill`) vẫn nền trắng, lỗi sát ô
  bằng câu chữ màu đỏ đậm (`.loi-o` + `aria-invalid` + `aria-describedby`), không tick sẵn ô đồng ý
  nhận tin, chặn bấm đúp, giữ dữ liệu đã gõ khi lỗi mạng. Form chưa sẵn sàng thì **ẩn hẳn** — không
  hiện nút mờ.

## Ảnh, logo

- **Ảnh chụp thật tại Beeftown** (`mat-tien`, `tu-ben-kia-duong`, `bien-hieu`, 01/12/2026): `minhHoa: false`, không nhãn, chỉ ở
  trang Đến Beeftown — `mat-tien` ở khối "Địa chỉ và lối lên" (`LenTang3` `anhMatTien`), hai ảnh kia ở bước 1 và 2 của ba bước
  tới bàn (07/12/2026; thẻ trắng trên nền kem, bước 3 chỉ có chữ cho tới khi chụp được quầy thật, không khung chờ). Alt gọi tên
  Beeftown, GS25 khi ảnh thấy nó, **không số tầng** (biển ghi tầng khác "tầng 3" của chữ công khai); ảnh không để đọc được số
  điện thoại của nơi khác. Danh sách và ngân sách: `web/THIET-KE.md` mục 7, "Ảnh chụp thật tại Beeftown".
- **Ảnh thật của người khác** (giấy phép cho dùng lại) chỉ có ở trang Các phần thịt bò (`/phan-thit-bo`, Khánh quyết
  23/11/2026): `minhHoa: false`, **không** nhãn "Ảnh minh họa", alt không nói đây là ảnh của quán, tên người chụp ghi ở cuối
  trang (CC BY 2.0: kèm giấy phép, trang gốc, việc đã chỉnh), không in tên trang ảnh kho. Nguồn: `web/cong-cu/anh/NGUON-ANH-PHAN-BO.md`.
  Ảnh chỉnh bằng AI thì thành ảnh AI và phải có nhãn; ngoại lệ DUY NHẤT: ảnh diềm thăn bò (`phan-bo-diem-than`) — Khánh duyệt 23/11/2026
  dùng bản GPT không nhãn, dòng nguồn ảnh nói rõ "chỉnh sửa bằng AI".
- **Ảnh minh họa** (AI) chỉ cho ảnh không khí món, ảnh món và bữa ăn, luôn có nhãn **"Ảnh minh họa"** ngay
  trong khung ảnh (`<Anh>` tự gắn). **Ngoại lệ duy nhất (Khánh 07/12/2026: "đừng note hình minh họa hay
  gì"):** ảnh món của trang Thực đơn — 24 ảnh của menu quán (`mon-menu-…`: 21 cắt từ menu in, 1 menu QR,
  F04 và F09 ảnh quán chụp) — không nhãn trên ảnh (`nhanChung`), trang in đúng một dòng «Ảnh món là ảnh
  minh họa.» sau nhóm cuối có ảnh, chỉ khi có ít nhất một ảnh minh họa (`nhomGhiAnhMinhHoa`; chỉ F04 + F09
  thì không dòng); mọi trang khác giữ nhãn trên ảnh. **Ảnh tách nền** (`tachNen` trong
  `DANH_MUC_ANH`, khung `.tach-nen` trong suốt, nhãn giữa đáy dưới món) — từ 07/12/2026 không ảnh nào đang
  hiện dùng; phép đo `anh` vẫn đếm điểm ảnh đặc dưới nhãn nếu có. `public/anh` ≤ 8 MB, chừa chỗ cho ảnh
  chụp thật (ngân sách:
  `web/THIET-KE.md` mục 7). Khánh quyết ngày 11/10/2026: ảnh AI được lên trang; **bàn tay người
  thì được, mặt người thì không**; hai ảnh bữa ăn có món phụ (`mon-an-chia-se`, `bua-an-cung-ban`) là
  hình minh họa — câu chữ và alt không kể tên, không hứa món phụ nào. **Không gian quán, lối vào,
  thang máy, mặt người: chỉ ảnh chụp thật** (cho tới khi có: `<KhungAnh>`). **Ngoại lệ tạm, Khánh quyết
  10/11/2026**: quầy và ảnh sản phẩm Mua thịt về được dùng ảnh AI tạm có nhãn, tới khi có ảnh chụp thật. Từ
  07/12/2026 không trang nào dùng bốn ảnh tạm đó: `quay-chon-bo` là **ảnh dự phòng** (rời màn đầu trang chủ và bước 3
  trang Đến Beeftown); thẻ Mua thịt về dùng ba ảnh chụp thật của trang Các phần thịt bò theo bảng
  `web/src/lib/anh-goi.ts`, gói khác khung trống (`mua-…` là ảnh dự phòng); màn đầu trang chủ dùng
  **ảnh thật của quán** `dau-trang-ban-nuong` (bàn nướng đầy món, 14/12/2026) — không thêm ảnh AI cho quầy, khay ở chỗ nào khác. Không ảnh kho (Unsplash…). Không
  than, củi, khói giả trong ảnh.
- **Trên ảnh không đặt gì khác**: không logo, không chữ chồng lên; khung
  ảnh bo 6px, không bóng đổ, không viền. Ảnh nào đã dựng cỡ thì phải có chỗ dùng — không để file ảnh
  chết trong `web/public/anh/`. Bảng từng ảnh và cách dựng: `web/THIET-KE.md`, mục 7.
- **Logo bộ 21/10/2026** ở `web/public/thuong-hieu/`, tách nguyên path từ PDF Brand Guidelines bằng
  `web/cong-cu/thuong-hieu/tach-logo.mjs` — không vẽ lại, không vẽ bằng AI, không sửa tay. Ba biến thể ×
  ba bản màu: logo chính `logo-ngang-{do,den,trang}.svg`, logo phụ `chu-beeftown-{do,den,trang}.svg`,
  brandmark `dau-bo-{do,den,trang}.svg`; riêng đầu bò `net-dau-bo.svg` chỉ để dựng biểu tượng app.
  Đúng bản cho nền: đỏ trên trắng, đen trên xám nhạt hay giấy in, trắng trên đỏ và đen. Chỗ dùng: đầu
  trang công khai logo phụ đỏ (dưới 400px brandmark đỏ; từ 07/12/2026); đầu trang `/noi-bo` logo phụ trắng; chân trang logo chính trắng; thẻ "Đọc nhãn khay" logo
  chính đỏ; đầu trang kho brandmark trắng; trang in của kho logo chính đen; tem cân (Beeftown Cân 2.13) logo phụ
  đen 184 × 26 chấm, đổi sang đen trắng bằng `can-app/scripts/tao-logo-tem.ts` (không vẽ lại). Biểu tượng tab, favicon, ảnh
  chia sẻ, biểu tượng app dựng từ các SVG đó bằng `web/cong-cu/thuong-hieu/tao-bieu-tuong.py`. SVG chỉ
  được dùng `#BD0000`, `#000000`, `#FFFFFF` (`BANG_MAU` của `test-cong-khai-giao-dien.mjs`).
- **Luật logo** (guideline trang 2–5, mọi nơi): khoảng trống mỗi phía một ô đầu bò; chỉ ba bản màu;
  **không** đổi màu, kéo giãn, xoay, thêm bóng hay viền, đặt lên ảnh, gõ lại bằng phông; mỗi bề mặt một
  logo; đặt bản đỏ / đen lên nền đỏ / đen là sai (nền tối dùng bản trắng). Cỡ: logo chính ≥ 160px, hẹp
  hơn dùng logo phụ hoặc brandmark; brandmark ≥ 48px — luật giữ từ bộ 09/10/2026 (guideline 21/10/2026
  không ghi cỡ). Thanh đầu trang 64 / 80px dùng logo phụ 148px (176px từ 1080px) để đủ khoảng trống.
- Mockup trong PDF nhận diện cũ (mặt tiền, biển, đồng phục, menu, giá 400.000, câu "Thịt chuẩn - Giá
  thật") **chỉ là tham chiếu** — không đưa lên trang.
- Manifest từng tài sản (nguồn, chỗ dùng, trạng thái, điều kiện thay) và brief chụp ảnh:
  `web/THIET-KE.md`, mục 7 – 8.
- Hai tài liệu thiết kế còn ở gốc repo (`Beeftown_Bo_Nhan_Dien_So.html`, `Beeftown_CRM_Design.html`),
  cùng bốn tài liệu và bản nháp website đã lưu trữ 12/10/2026 (Logo Suite, Instore Art, Dashboard,
  Concept Board, bản nháp website — [commit 9443cc2](https://github.com/volekhanh123/beeftown-stock/tree/9443cc2cabb71b792772b1a52d7c134edab456cc)), làm **trước** brief 06/10/2026: phông
  Baloo / Anton, bảng màu khác, "Thịt chuẩn · Giá thật", phòng riêng, giá — **đã cũ, không chép**.
  Phần còn dùng được (kích thước mạng xã hội, luật đặt logo) và cỡ ấn phẩm:
  [tham-khao/an-pham.md](tham-khao/an-pham.md).

## Câu chữ

Giọng **ấm áp, thẳng thắn, như một người bán thịt lành nghề**. Thân thiện với gia đình, chuyên nghiệp
với khách công ty. Chi tiết và ví dụ: [tham-khao/cau-chu.md](tham-khao/cau-chu.md).

- **Đúng sự thật.** "Đã nhận yêu cầu" khác "thành công" — chỉ nói thành công khi database đã xác
  nhận; hết giờ chờ thì nói "không chắc đã ghi nhận". Không bao giờ dựng câu báo thành công cho đặt bàn.
- **Không claim chưa xác nhận:** số ngày ủ, phương pháp ủ, grade, xuất xứ, Wagyu; nướng than; phòng
  riêng; số bàn còn trống; so sánh nhất; lấy giá làm mồi câu. Không giá, ngày, ưu đãi, đếm ngược khi
  chưa công bố (giá gói Mua thịt về là giá chủ đã chốt ở `/noi-bo/ban-le`). Danh sách máy chặn kèm lý do: `web/src/lib/chuoi-cam.js` (kiểm thử và `npm run quet`).
- Không dùng chữ **"rẻ"** — thay bằng *hợp lý*, *xứng đáng*, *giá thật*. Máy chỉ chặn "rẻ hơn"; chữ
  trơn thì người viết tự giữ.
- **Đủ thứ tiếng**: trang công khai vi / en / ko, nội bộ và kho vi / en — không câu Việt nào nằm ngoài
  cặp `{ vi, en }` / bộ `{ vi, en, ko }`.
- **Không viết tắt** trong câu cho người đọc lẫn trong mã (tên hàm, biến, chú thích tiếng Việt).
- Guideline cấm thêm: **buffet, cao cấp**, chữ về than, lửa, khói, số phần
  trăm khi chưa có phép thử. Từ 18/12/2026 Khánh cho dùng "Korean BBQ", "nướng kiểu Hàn", "quán nướng Hàn Quốc" (en "Korean BBQ", ko "한국식 고기구이") làm từ khóa định vị: mỗi tiêu đề, mô tả một cụm, không nhồi; vẫn không nhắc rượu, "nhậu", tên đồ uống (Nghị định 81), không hứa mâm banchan.
- Tagline *Pick it, grill it, love it!* (dấu phẩy, chấm than — theo logo, Khánh chốt 26/10/2026; logo
  chính đã in tagline, đừng gõ lại cạnh logo) — descriptor *Beef Specialty Restaurant*. Câu chính cho
  khách: *Không cần rành bò. Chọn theo gu, thấy giá trước.*
- **Địa điểm: Tầng 3, 63 Hồ Tùng Mậu** — khách vào bằng lối vào riêng ngay cạnh GS25 và đi thang máy
  lên tầng 3 (Khánh xác nhận ngày 11/10/2026: địa điểm có thang máy; nút thang máy ghi số mấy cho tầng
  của quán thì chưa biết). Mã đã ghi đúng như vậy (`DIA_CHI_NHA_HANG`, `loiLen` trong
  `web/src/lib/chu.ts`). Chỉ nói mấy điều đó: **không ghi tên phường hay quận nào ngoài "phường Sài Gòn" (Khánh xác nhận 12/12/2026) và "Quận 1 cũ"**, không gọi là "tòa nhà",
  không kể chuyện đổi địa điểm, không thêm chỗ gửi xe, số phút, số mét, lối cho xe lăn. Dòng địa chỉ
  pháp nhân ở chân trang là chữ trên giấy chứng nhận, **khác** địa chỉ nhà hàng; cùng số điện thoại
  pháp nhân, nó khớp Thông tin doanh nghiệp trên Meta (Khánh quyết 26/10/2026) — không sửa khi Khánh
  chưa đổi cả hai nơi. Chi tiết, việc chờ Khánh duyệt và kiểm thử gác: [tham-khao/cau-chu.md](tham-khao/cau-chu.md),
  mục "Dữ kiện cố định".

## Tiếp cận

Focus 3px cách 3px, màu theo bề mặt · vùng chạm ≥ 48px · trạng thái đang chọn không chỉ khác bằng màu (thứ tiếng đang xem: chữ đậm và nét gạch) · mỗi trang đúng một `h1` · câu tiếng Anh
trong trang Việt có `lang="en"` · alt ba thứ tiếng tả món (`DANH_MUC_ANH` trong `web/src/lib/anh.ts`),
logo cạnh chữ "Beeftown" để `alt=""` · **không giấu nội dung sau JavaScript** (thanh
điều hướng đáy là link thường; nút ngôn ngữ và hỏi đáp dùng `<details>`; không JavaScript vẫn đọc được đủ)
· ô đang xem của thanh điều hướng đáy có `aria-current`, chữ đậm và vạch đỏ, không chỉ khác màu.

## Quy trình một thay đổi giao diện

1. **Bước 0** ở trên: khu nào, mấy thứ tiếng, layout nào.
2. Đọc phần tham khảo của khu đó; tìm component / lớp có sẵn (`grep -rn "class=\"tên-lớp" web/src`).
3. Viết bằng token và biến bề mặt. Câu chữ đủ thứ tiếng ngay từ đầu, không "dịch sau".
4. Trang công khai phải **đúng và đủ khi chưa có database** — CI build không có `.env`; nội dung chưa
   công bố thì ẩn phần tử, không để ô trống.
5. Chạy kiểm tra (dưới) và xem ảnh chụp ở các bề rộng — đừng chỉ đọc mã.
6. Mô tả PR theo mẫu 9 mục của `CLAUDE.md`; mục `cau-chu` và `chu-va-so` thường là của giao diện.

## Kiểm tra trước khi xong

```bash
cd crm && npm test                                     # gồm quét chữ dính, chữ cấm, giao diện, tiếng Anh
node test/dinh-chu.mjs ../web/src/components/<file>.astro   # chữ dính của một component
cd ../web && npx astro check && npm run quet && npm run thu-trinh-duyet -- --khong-build   # quet vừa build (không database)
npm run thu-day-du -- --chup                           # ảnh chụp 360 / 390 / 768 / 1024 / 1440 × vi / en / ko
```

Kiểm thử nào gác luật nào, và bẫy hay gặp: [tham-khao/kiem-thu.md](tham-khao/kiem-thu.md).

Danh sách tự rà:

- [ ] Đúng khu, đúng layout, không lớp lạc khu.
- [ ] Màu đúng bảng: ấn phẩm chỉ đỏ, đen, trắng; màn hình thêm đỏ đậm và bốn xám, chỉ qua token;
      không màu trạng thái — hai trạng thái cạnh nhau khác nhau ở chữ, dấu hay nét.
- [ ] Chỉ token / biến bề mặt; không chữ đỏ thường hay `#555555` trên nền đen; cặp màu mới đã tính
      tương phản.
- [ ] Thẻ không bóng đổ; không hình trang trí của bộ cũ; logo đúng bản cho nền; mỗi nhóm nút một nút
      chính.
- [ ] Montserrat, đúng độ đậm; không chữ < 13px (trừ dòng hoa nhỏ 12px); ô nhập 16px.
- [ ] Nút, link, biểu tượng, ảnh dùng component có sẵn; không emoji; không `<img>` trỏ file chưa có.
- [ ] Ảnh AI có nhãn "Ảnh minh họa" (trang Thực đơn: đúng một dòng chung cho ảnh món), không cho thấy không gian, lối vào, thang máy, mặt người (quầy,
      khay: chỉ ảnh tạm 10/11/2026 ở đúng chỗ của chúng); không logo hay chữ đặt lên ảnh; alt tả
      đúng thứ nhìn thấy, đủ vi / en / ko.
- [ ] Không tràn ngang ở 360px; vùng chạm ≥ 48px; focus thấy rõ trên mọi bề mặt.
- [ ] Câu chữ đúng sự thật, đủ thứ tiếng, không chữ cấm, không claim chưa xác nhận; địa điểm chỉ là
      Tầng 3, 63 Hồ Tùng Mậu, lối vào riêng ngay cạnh GS25, thang máy — không phường, quận nào khác, không gì thêm.
- [ ] Không JavaScript vẫn dùng được; `prefers-reduced-motion` không còn chuyển động.
- [ ] Trang công khai đúng khi chưa có database.
- [ ] File mới có dòng mở trong `.gitignore` (`git status --short` thấy nó).
