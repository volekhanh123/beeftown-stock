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
| `bai-nuong-han-quoc` | Ăn thịt nướng Hàn Quốc thế nào cho đúng? (26/12/2026) | Kẹp gắp lát bò trên vỉ nướng tròn giữa bàn, chén sốt, kéo, cơm chiên | Ảnh chụp thật của quán: thư viện ảnh Beeftown_Footage/03_MonAn/2026-12-11_BanDayMon_Anh19.jpg (bản 1341 × 894 đã đăng lên hồ sơ Google 22/12/2026) | Không cắt thêm |
| `bai-de-suon` | Dẻ sườn bò là gì? (27/12/2026) | Dải thịt sườn sống trong bát inox, hành tây, khay mây | 홍대앞고깃집, Pixabay Content License: https://pixabay.com/photos/%EA%B0%88%EB%B9%97%EC%82%B4-bbq-barbecue-korean-%EA%B3%A0%EA%B9%83%EC%A7%91-%EA%B3%A0%EA%B8%B0-7683984/ (bản gốc 4000 × 2667) | Bản 1920 của trang ảnh chụp bằng trình duyệt cloud (1344 × 896), thu về 1080 × 720 |
| `bai-khay-diem-than` | Diềm thăn bò là gì? (28/12/2026) | Khay diềm thăn thái lát nhìn từ trên xuống, tem cân ở góc | Ảnh chụp thật của quán: thư viện ảnh Beeftown_Footage/01_ThitBo/2026-12-09_KhayTrongBep_Anh01.jpg, cùng khay của ảnh `phan-bo-diem-than` (bản 1600 × 1200 đã nắn phối cảnh, cân màu, làm mờ số tiền trên tem cân) | Không cắt thêm, khung 4:3 |
| `bai-ap-chao` | Nướng thịt bò mua về tại nhà (29/12/2026) | Bò áp chảo trong chảo đen, hơi nóng bốc lên | John Feng, Unsplash License: https://unsplash.com/photos/a-steak-is-cooking-in-a-skillet-on-the-stove-1Pf9UASwfxY | Bản 1080 × 720 của trang ảnh |
| `bai-tu-mat` | Thịt bò nhập khẩu: hàng mát và hàng đông (30/12/2026) | Khay thịt đỏ bọc màng trong tủ mát, không nhãn, không logo | engin akyurt, Unsplash License: https://unsplash.com/photos/raw-red-meat-in-supermarket-cabinet-Rs4O2IVTtTM | Bản 1080 × 720 của trang ảnh (cắt 3:2 giữa từ ảnh 4:3) |
| `bai-loi-vai` | Lõi vai bò là gì? (31/12/2026) | Miếng lõi vai (flat iron) sống nguyên tấm, nền xám | BlackRiv, Pixabay Content License: https://pixabay.com/photos/flat-iron-steak-seemed-beef-meat-3072106/ | Bản 1920 (nền trong suốt hiện trên nền xám), cắt 1080 × 720 |
| `bai-dau-than-va-than-ngoai` | Đầu thăn ngoại và thăn ngoại (31/12/2026) | Khối đầu thăn ngoại và khối thăn ngoại đặt cạnh nhau, nền xám | BlackRiv, Pixabay Content License: https://pixabay.com/photos/beef-ribeye-steak-food-meat-3078579/ và https://pixabay.com/photos/beef-striploin-strip-loin-sirloin-1817801/ | Ghép hai ảnh cùng tác giả trên nền xám của chính hai ảnh, 1080 × 720 |
| `bai-ten-phan-thit` | Tên các phần thịt bò (02/01/2027) | Sáu miếng bò sống của các phần khác nhau xếp hàng trên nền đá đen, không nhãn | Sergey Kotenev, Unsplash License: https://unsplash.com/photos/a-group-of-raw-meats-laid-out-on-a-table-qXrrbHUzmkE | Bản hiện trên trang ảnh chụp bằng trình duyệt cloud (1495 × 765), cắt 3:2 giữa, thu về 1080 × 720 |
| `bai-chon-thit` | Chọn thịt bò tươi (02/01/2027) | Những miếng bò sống cắt dày đỏ tươi, viền mỡ trắng, không nhãn | Cindie Hansen, Unsplash License: https://unsplash.com/photos/close-up-photo-of-raw-meat-8IQlsHB2OS8 | Bản 1880 × 1254 của trang ảnh chụp bằng trình duyệt cloud (1181 × 789), thu về 1080 × 720. Ảnh Pixabay 1284176 chọn trước đó đã bỏ ngày 27/12/2026: một góc thịt ngả nâu xanh |
| `bai-van-mo` | Vân mỡ thịt bò (03/01/2027) | Miếng bò sống cắt khối trên đĩa trắng, vân mỡ trắng đan trong thớ đỏ | joon2079, Pixabay Content License: https://pixabay.com/photos/beef-korean-food-sirloin-263252/ (bản gốc 3648 × 2736) | Bản 1920 của trang ảnh ở cỡ thật chụp bằng trình duyệt cloud (1512 × 774, phần trên của ảnh), cắt 3:2, thu về 1080 × 720 |
| `bai-bo-an-co` | Bò ăn cỏ và bò ăn ngũ cốc (03/01/2027) | Ba con bò gặm cỏ trên đồng cỏ xanh, cây cao phía sau, không người | David Banning, Unsplash License: https://unsplash.com/photos/a-herd-of-cattle-grazing-on-a-lush-green-field-QxpYNaQhAB8 | Bản hiện trên trang ảnh ở chế độ phóng to, chụp bằng trình duyệt cloud (1500 × 739), cắt 3:2, thu về 1080 × 720 |
| `bai-dry-aged` | Bò dry aged là gì? (04/01/2027) | Khối bò cắt ngang trên thớt đỏ, lớp ngoài khô sẫm màu, vân mỡ trắng bên trong, không người, không nhãn | Hapilora, Pixabay Content License: https://pixabay.com/photos/aged-meat-beef-meat-1021140/ (bản gốc 5184 × 3888) | Bản 1920 × 1440 của trang ảnh chụp bằng trình duyệt cloud (1267 × 951), cắt 3:2, thu về 1080 × 720 |

Tìm thêm ngày 24/12/2026 mà không dùng: ảnh bò hút chân không có logo siêu thị trên tem (Unsplash ZzmWhOtsNJQ); ảnh thịt ướp
trong bát kém rõ (Pexels 24738513); ảnh khay bò tái cắt chéo ức bò quá chín cho bài tái (Unsplash XY-V_o-ykuk). Trên các kho
miễn phí không có ảnh bò hút chân không thật sự ngả tím. Ảnh bò trong túi hút chân không (Unsplash TDwxg8i8lfE) không dùng: thịt đỏ
tươi, trông như đang rã đông. Khánh chọn ngày 24/12/2026 ("1"): bài thịt màu tím (30/12) giữ ảnh khay của quán `phan-bo-dau-than-ngoai`.

Đợt 3 (25/12/2026, Khánh: mỗi ngày hai bài): Pixabay Content License cũng cho dùng thương mại không cần ghi tên (kiểm trên trang
của từng ảnh). Bài nạc vai bò chưa lên nên ảnh của bài đó (Pixabay 2864657) chưa vào repo. Bài diềm thăn dùng ảnh khay diềm thăn của quán (Khánh đã xem trong tài liệu đợt 2), dựng
riêng cỡ 720, 800, 1080 ở anh-bai từ bản gốc 1600 × 1200.

## Ảnh gốc để dựng lại

Ảnh gốc **không vào repo** (`.gitignore` chặn `*.png`). Tải lại từ trang gốc theo cột trên, cắt đúng khung, đặt tên
`<id>-<khung>.png`, rồi chạy `python3 -I tao-co-anh.py <thư mục ảnh gốc> --chi 'bai-*'`.
