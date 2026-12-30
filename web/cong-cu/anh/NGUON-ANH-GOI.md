# Nguồn — ảnh gói của trang Mua thịt về (`/mua-thit-ve`, thư mục `public/anh-goi/`)

Khánh 30/12/2026: "tôi nghĩ là bạn có thể tăng độ hình ảnh hoặc các hiệu ứng, chú ý về UI UX design", xem bản thử có sáu ảnh này rồi
quyết: "Đưa lên web luôn".

Sáu ảnh đều là **ảnh chụp thật của quán**: miếng thịt cắt khỏi khay theo đường viền vẽ tay, đặt lên nền đen, mép làm mềm bằng
Pillow (Gaussian trên mặt nạ), ba ảnh tối cân sáng 6 tới 14 %. Không qua công cụ tạo ảnh, không vẽ thêm vân mỡ, không đổi màu thịt
ngoài phần cân sáng. Không tem cân, không giá, không mặt người trong ảnh. Vì là ảnh thật nên không nhãn "Ảnh minh họa"
(`minhHoa: false`); alt chỉ tả thứ nhìn thấy.

Thư mục riêng `public/anh-goi/` có trần 8 MB riêng (`public/anh/` đã gần chạm 8 MB). Id bắt đầu bằng `goi-`
(`src/lib/anh.ts` `thuMucAnh`, `tao-co-anh.py` `thu_muc_cua`).

| Id | Khung | Miếng thịt | Ảnh nguồn | Dùng ở |
| --- | --- | --- | --- | --- |
| `goi-dau-trang` | 3x2 | Nạc vai bò (Chuck Eye Roll), chụp gần | Thư viện ảnh của quán, bộ ảnh chọn 24/12/2026: `3_Nac-vai-bo_Chuck-Eye-Roll_Anh2.jpg` | Màn đầu của trang |
| `goi-dau-than-ngoai` | 4x3 | Đầu thăn ngoại (Ribeye with Cap) | Khay ở `phan-bo-dau-than-ngoai` (`NGUON-ANH-PHAN-BO.md`) | Thẻ Ribeye with Cap |
| `goi-diem-than` | 4x3 | Diềm thăn bò (Outside Skirt) | Khay ở `phan-bo-diem-than` | Thẻ Outside Skirt |
| `goi-loi-vai-nguyen-gan` | 4x3 | Lõi vai bò nguyên gân (Top Blade) | Khay ở `phan-bo-loi-vai-nguyen-gan` | Thẻ Top Blade |
| `goi-de-suon` | 4x3 | Dẻ sườn bò (Galbisal) | Khay ở `phan-bo-de-suon` | Thẻ Galbisal |
| `goi-nac-vai` | 4x3 | Nạc vai bò (Chuck Eye Roll) | Cùng ảnh với `goi-dau-trang` | Thẻ Chuck Eye Roll |

Ảnh khay có tem cân (`phan-bo-…`) vẫn là ảnh trong hộp chi tiết của từng gói, ở khối Mua thịt về của trang chủ và ở `image` của
Product trong JSON-LD (`src/lib/anh-goi.ts`): đó là ảnh của đúng món hàng khách nhận.

## Ảnh gốc để dựng lại

Ảnh gốc **không vào repo** (`.gitignore` chặn `*.jpg`, `*.png`): sáu file `<id>-<khung>.png` nằm trong thư mục làm việc của việc
này, cùng đoạn mã cắt. Dựng lại: `python3 -I web/cong-cu/anh/tao-co-anh.py <thư mục ảnh gốc> --chi 'goi-*'`.
