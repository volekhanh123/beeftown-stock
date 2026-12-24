# Nguồn và giấy phép — ảnh chính của bài kiến thức (`/kien-thuc/…`, thư mục `public/anh-bai/`)

Khánh 24/12/2026: "Có thể tìm ảnh mạng, không cần ghi minh hoạ nhé", rồi chọn "Tìm ảnh" cho bốn bài trước đó dùng chung ảnh khay
đầu thăn ngoại của quán. Ảnh lấy từ kho ảnh cho dùng thương mại **không cần ghi tên** (Pexels License, Unsplash License); giấy
phép kiểm trên trang của từng ảnh ngày 24/12/2026. Không ảnh Unsplash+ (trả phí), không ảnh có mặt người nhận ra được hay logo của
hãng khác. Không nhãn "Ảnh minh họa"; alt chỉ tả thứ nhìn thấy, không nói là thịt hay món của Beeftown.

Tên kho ảnh không được in lên trang (`src/lib/chuoi-cam.js` chặn): tên và link chỉ ở file này, `danh-sach.json` và trường
`nguonAnh.trangGoc` trong file bài (không in ra trang, không vào JSON-LD; `creditText` của JSON-LD là tên tác giả).

Thư mục riêng `public/anh-bai/` có trần 8 MB riêng (thư mục `public/anh/` đã gần chạm 8 MB). Id ảnh bắt đầu bằng `bai-`
(`src/lib/anh.ts` `thuMucAnh`, `tao-co-anh.py` `thu_muc_cua`).

## Ảnh đang dùng

| Id ảnh | Bài | Ảnh | Tác giả, giấy phép, trang gốc | Đã làm gì |
|---|---|---|---|---|
| `bai-uop-thit` | Ướp thịt bò nướng thế nào cho mềm? (26/12/2026) | Các đĩa thịt đã ướp trên bàn gỗ, nhìn từ trên xuống | Luis Becerra Fotógrafo, Pexels License: https://www.pexels.com/photo/raw-meat-on-ceramic-plates-5774148/ (bản gốc 6000 × 4000) | Bản 1080 × 720 của trang ảnh (cắt 3:2 giữa), chụp bằng trình duyệt cloud ở cỡ 1:1 |
| `bai-cac-phan-thit` | Thịt bò nướng phần nào ngon? (27/12/2026) | Nhiều miếng bò sống của các phần khác nhau trên nền đá xám | Sergey Kotenev, Unsplash License: https://unsplash.com/photos/a-group-of-raw-meats-on-a-table--47X0XodINg | Như trên, 1080 × 720 |
| `bai-bo-tai` | Bò nướng tái có an toàn không? (28/12/2026) | Miếng bò nướng trong khay kim loại đen, các lát cắt ruột còn hồng | Stu Moffat, Unsplash License: https://unsplash.com/photos/sliced-meat-on-black-tray-FtS1PZ-cppw | Bản 1600 × 2000 của trang ảnh, chụp bốn mảnh ở tỷ lệ 2× rồi ghép, 1584 × 1984 |
| `bai-hut-chan-khong` | Thịt bò hút chân không màu tím có sao không? (30/12/2026) | Một miếng bò sống trong túi hút chân không trong suốt | Toxic Smoker, Unsplash License: https://unsplash.com/photos/raw-marbled-steak-vacuum-sealed-in-plastic-TDwxg8i8lfE | Như ảnh đầu, 1080 × 720 |

Tìm thêm ngày 24/12/2026 mà không dùng: ảnh bò hút chân không có logo siêu thị trên tem (Unsplash ZzmWhOtsNJQ); ảnh thịt ướp
trong bát kém rõ (Pexels 24738513); ảnh khay bò tái cắt chéo ức bò quá chín cho bài tái (Unsplash XY-V_o-ykuk). Trên các kho
miễn phí không có ảnh bò hút chân không thật sự ngả tím; ảnh đang dùng là bò trong túi hút chân không, có chỗ sẫm màu.

## Ảnh gốc để dựng lại

Ảnh gốc **không vào repo** (`.gitignore` chặn `*.png`). Tải lại từ trang gốc theo cột trên, cắt đúng khung, đặt tên
`<id>-<khung>.png`, rồi chạy `python3 -I tao-co-anh.py <thư mục ảnh gốc> --chi 'bai-*'`.
