# Nguồn và giấy phép — ảnh của trang "Các phần thịt bò" (`/phan-thit-bo`)

Bảy ảnh đang dùng, mỗi phần thịt một ảnh 4:3. **Từ 12/12/2026 năm ảnh là ảnh chụp thật của chính quán** (khay thịt có tem cân
Beeftown, lấy từ thư viện ảnh của quán), hai ảnh còn lại vẫn là ảnh của người khác trên Pixabay. Không ảnh nào là ảnh AI, không
ảnh nào gắn nhãn "Ảnh minh họa" (Khánh quyết 23/11/2026).

**Đổi ngày 12/12/2026** (Khánh: "Bạn bắt đầu replace các ảnh trong thư viện vào nhé"): ảnh đầu thăn ngoại, dẻ sườn bò, diềm
thăn bò, nạc vai bò đổi sang ảnh khay của quán; mục "Lõi vai bò nguyên gân" (trước đây khung chờ khay) có ảnh khay của quán
(id mới `phan-bo-loi-vai-nguyen-gan`). Ảnh diềm thăn CC BY 2.0 đã chỉnh bằng AI **không còn dùng**, nên khối "Nguồn ảnh" cuối
trang cũng bỏ: khối đó chỉ ở lại vì giấy phép CC BY bắt buộc ghi tên, còn giấy phép Pixabay không đòi ghi nguồn, và Khánh đã dặn
ngày 07/12/2026 "nguồn ảnh không cần note". Nguồn từng ảnh chỉ ghi ở file này và `danh-sach.json`.

**Làm đồng bộ cùng ngày 12/12/2026** (Khánh 12/12/2026: "Căn bản là các phần thịt nhìn chưa đồng bộ kìa"): năm ảnh khay cắt lại cho cùng một kiểu. Mỗi khay nắn thẳng phối cảnh theo
bốn góc khay (ảnh như chụp thẳng từ trên xuống), xoay nằm ngang, khung 4:3 cho cạnh ngắn của khay vừa chiều cao ảnh, cân màu theo
giấy tem trắng (ảnh diềm thăn chụp dưới đèn bếp nên ấm thêm cho thịt hết ngả tím). Ba khay lấy từ cùng một ảnh sáu khay trên một
bàn (`2026-12-05_6KhayTrenBan_Anh01.jpg`). Trên mạng không có ảnh miễn phí cùng một kiểu cho các phần này (đã tìm Pixabay, Pexels,
Unsplash, Wikimedia Commons ngày 12/12/2026), nên giữ ảnh của quán. Lõi vai bò (flat iron) và LA Galbi chưa có ảnh khay của quán.

Năm ảnh khay cũng là ảnh của thẻ gói trang Mua thịt về (`src/lib/anh-goi.ts`): Ribeye with Cap, Outside Skirt, Top Blade
(dẫn về mục lõi vai bò nguyên gân), Galbisal; LA Galbi dùng ảnh Pixabay của mục LA Galbi.

File này nằm ngoài `public/` nên không lên trang. Tên các trang kho ảnh (Pexels, Pixabay) **không** được in lên trang:
`src/lib/chuoi-cam.js` chặn chúng ("ảnh kho").

## Ảnh đang dùng

| Id ảnh (`public/anh/`) | Phần thịt | Ảnh | Nguồn | Đã làm gì |
|---|---|---|---|---|
| `phan-bo-dau-than-ngoai` | Đầu thăn ngoại (ribeye) | Một lát ribeye trên giấy thấm trong khay đen, tem cân ghi "Đầu thăn ngoại" | Ảnh của quán: thư viện ảnh Google Drive `Beeftown_Footage/01_ThitBo/2026-12-05_6KhayTrenBan_Anh01.jpg` (khay giữa hàng dưới) | Nắn thẳng, xoay ngang, khung 4:3 theo khay, cân màu theo tem; 1600 × 1200, bỏ EXIF |
| `phan-bo-de-suon` | Dẻ sườn bò (galbisal) | Khay dẻ sườn nhìn từ trên xuống, tem ghi "Dẻ sườn bò" | Ảnh của quán: `Beeftown_Footage/01_ThitBo/2026-12-05_6KhayTrenBan_Anh01.jpg` (khay trái hàng trên) | Như trên |
| `phan-bo-diem-than` | Diềm thăn bò (anchangsal) | Một khay diềm thăn thái lát, tem ghi "(Outside Skirt)" | Ảnh của quán: `Beeftown_Footage/01_ThitBo/2026-12-09_KhayTrongBep_Anh01.jpg` (khay phải hàng giữa) | Như trên; ảnh chụp chéo trên bàn bếp inox nên nắn thẳng nhiều hơn, ấm màu thêm |
| `phan-bo-nac-vai` | Nạc vai bò (chuck eye roll) | Một lát nạc vai trong khay đen, tem ghi "Nạc vai bò (Chuck Eye Roll)" | Ảnh của quán: `Beeftown_Footage/01_ThitBo/2026-12-07_KhayCoTem_Anh01.jpg` | Như trên |
| `phan-bo-loi-vai-nguyen-gan` | Lõi vai bò nguyên gân (oyster blade) | Ba miếng trong khay đen, tem ghi "Lõi vai bò nguyên gân" | Ảnh của quán: `Beeftown_Footage/01_ThitBo/2026-12-05_6KhayTrenBan_Anh01.jpg` (khay trái hàng dưới) | Như trên |
| `phan-bo-loi-vai` | Lõi vai bò (flat iron) | Miếng flat iron đã lọc gân giữa, nền be | BlackRiv, Pixabay Content License (dùng thương mại, không đòi ghi nguồn): pixabay.com/photos/flat-iron-steak-seemed-beef-meat-3072106/ | Cắt 4:3 |
| `phan-bo-la-galbi` | LA Galbi (sườn bò cắt ngang) | Lát thịt bò đã ướp trên khay đen | 홍대앞고깃집, Pixabay Content License (kiểm lại trang gốc 23/11/2026): pixabay.com/photos/…-7683982/ (tiêu đề "Marinated Korean beef ribs", thẻ "La갈비") | Cắt 4:3 (1137 × 853); không chỉnh màu. Ảnh không thấy rõ mặt cắt xương tròn của kiểu flanken, nên alt chỉ tả "lát thịt bò đã ướp" |

Ảnh khay chụp bằng điện thoại ở quán ngày 05, 07 và 09/12/2026, đã có trong mục lục thư viện
(`Beeftown_Footage/00_MucLuc_Footage.xlsx`). Không mặt người, không bàn tay. **Số tiền trên tem cân đã làm mờ**
(đơn giá mỗi 100 g và thành tiền; ở ảnh diềm thăn tem nhỏ nên mờ cả phần chữ cạnh logo): trang không công bố giá bò tại quầy
("giá thật của từng khay chỉ có ở quầy", `web/THIET-KE.md` mục 1; brief chụp mục 8: "ảnh có số tiền là công bố giá"). Tên phần
thịt, ngày, logo trên tem giữ rõ. Làm mờ bằng Pillow (Gaussian, viền mềm), không qua công cụ AI; bản chưa làm mờ nằm cạnh bản cắt
(`<id>-4x3_nguyen.jpg`). Muốn để lộ giá thì dựng lại từ bản đó. Bản cắt trước ngày làm đồng bộ ở `goc/_truoc_khay_dong_bo/`.

## Ảnh gốc để dựng lại

Ảnh gốc **không vào repo** (`.gitignore` chặn `*.jpg`, `*.png`). Năm ảnh khay: bản đã cắt 4:3 (1600 × 1200, sRGB, không EXIF) ở
`Claude outputs/Anh_that_web_2026-12-12/goc/<id>-4x3.jpg` trên OneDrive; ảnh gốc ở thư viện ảnh của quán (cột "Nguồn"). Hai ảnh
Pixabay: tải lại theo cột "Nguồn", cắt 4:3, đặt tên `phan-bo-<…>-4x3.jpg`. Rồi chạy `tao-co-anh.py --chi <id>` như
`web/THIET-KE.md` mục 7, "Dựng lại tài sản". Bản dựng trong `public/anh/` là bản đang dùng.

## Ảnh đã thay (lịch sử)

| Id ảnh | Ảnh cũ | Tác giả, giấy phép | Dùng từ, tới |
|---|---|---|---|
| `phan-bo-dau-than-ngoai` | Miếng ribeye sống trên thớt gỗ | Tiago Morheto, Pexels License, pexels.com/photo/29095929/ | 23/11 tới 12/12/2026 |
| `phan-bo-de-suon` | Dẻ sườn trong tô inox | 홍대앞고깃집, Pixabay Content License, ảnh số 7683984 | 23/11 tới 12/12/2026 |
| `phan-bo-diem-than` | Một lát diềm thăn trên vỉ nướng tròn | T.Tseng, **CC BY 2.0** (bắt buộc ghi tên, giấy phép, việc đã chỉnh), commons.wikimedia.org/wiki/File:Yazawa_cut_harami_(sliced_outside_skirt)_(24034830974).jpg; cắt 4:3 rồi **chỉnh sửa bằng AI** (GPT qua cầu nối Codex, 23/11/2026: sửa màu, bỏ hơi nước), Khánh duyệt dùng không nhãn | 23/11 tới 12/12/2026; trong thời gian đó trang có khối "Nguồn ảnh" ghi tác giả, giấy phép và "chỉnh sửa bằng AI" |
| `phan-bo-nac-vai` | Khối chuck roll nguyên miếng trên nền be | BlackRiv, Pixabay Content License, pixabay.com/photos/beef-chuck-roll-meat-raw-food-2864657/ | 23/11 tới 12/12/2026 |
| `phan-bo-ba-chi` | Lát thịt bò thái mỏng | 홍대앞고깃집, Pixabay Content License, ảnh số 7683988 | 23/11 tới 04/12/2026 (quán thôi bán ba chỉ bò, mục bỏ) |

Lõi vai bò nguyên gân (thêm 04/12/2026) hiện khung chờ khay (`KhungAnh`) từ 04/12 tới 12/12/2026: không dùng lại ảnh flat iron
vì ảnh đó không có gân.

## Việc cần Khánh biết

1. Hai ảnh còn lại không phải của quán: lõi vai bò (flat iron, nền be, ảnh nhà bán) và LA Galbi (đĩa thịt ướp). Có ảnh khay của
   quán thì thay: đổi `goc`, `nguon` của id đó trong `danh-sach.json`, alt trong `src/lib/anh.ts`, chạy `tao-co-anh.py --chi <id>`.
2. Ảnh đã tạo lại hay chỉnh bằng AI là **ảnh AI** và theo `AGENTS.md` phải có nhãn "Ảnh minh họa". Hiện không ảnh nào của trang
   này là ảnh AI.
