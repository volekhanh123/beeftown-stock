/**
 * BÀI KIẾN THỨC MẪU — CHỈ DÙNG TRONG KIỂM THỬ (crm/test/test-cong-khai-kien-thuc.mjs)
 * ===================================================================================
 * Không bao giờ lên trang: web/src/lib/kien-thuc.ts không import file này, và kiểm thử giữ điều đó. Chữ ở đây là chữ giả
 * để kiểm khung (mỗi kiểu khối, mã nguồn, link, hình số liệu có bảng, dòng tên người chụp), không phải chữ cho khách;
 * nguồn là nguồn giả (example.org), không trích tài liệu thật nào.
 *
 * Số ngày ủ (ngoại lệ của chữ cấm cho bài kiến thức, Khánh quyết 15/12/2026): bài mẫu có số ngày ủ kèm mã nguồn ở một đoạn
 * ([B1], nguồn của Beeftown không link) và ở một ô bảng số ([K5]). Số và mã ở đây là số giả.
 *
 * Ảnh: hai id ảnh đã có của trang công khai (quay-tu-thit, mat-tien), chỉ để có id hợp lệ. Kiểm thử truyền bảng cỡ ảnh giả
 * (CO_ANH_MAU) cho kiemTraBai, vì hai ảnh đó không dựng ở cỡ của bài (720, 800, 1080).
 */

export const CO_ANH_MAU = { rong: 1080, cao: 810, cac: [720, 800, 1080], mau: '#000000' };

/** Một hình số liệu mẫu: bảng số gập dưới hình. */
const HINH_SO_LIEU = {
  loai: 'so-lieu',
  anh: 'mat-tien',
  khung: '4x5',
  alt: 'Hình mẫu so sánh ba mốc nhiệt độ',
  chuThich: 'Chú thích mẫu của hình số liệu [Q13]',
  nguonAnh: { tacGia: 'Beeftown', giayPhep: 'quan-dung', ngay: '2026-12-15' },
  bangSo: {
    ten: 'Bảng mẫu của hình số liệu',
    cot: ['Mốc', 'Giá trị'],
    hang: [['Ngày 3', '40,06 N'], ['Ngày 21', '29,75 N'], ['Ủ ướt 21 ngày [K5]', '29,75 N']],
    nguon: ['K5'],
  },
};

export const BAI_MAU = {
  duong: 'bai-mau-kiem-thu',
  tieuDe: 'Bài mẫu cho kiểm thử khung bài kiến thức',
  moTa: 'Bài mẫu chỉ dùng trong kiểm thử khung bài kiến thức của Beeftown, không bao giờ lên trang công khai.',
  sapo: 'Đoạn trả lời ngay của bài mẫu [V2]. Câu thứ hai của đoạn mẫu.',
  ngayDang: '2026-12-15',
  ngaySua: '2026-12-16',
  duyet: { ngay: '2026-12-15', loi: 'Duyệt bài mẫu' },
  anhChinh: {
    loai: 'anh',
    anh: 'quay-tu-thit',
    khung: '4x3',
    alt: 'Ảnh mẫu của bài',
    nguonAnh: { tacGia: 'Người chụp mẫu', giayPhep: 'cc0', trangGoc: 'https://example.org/anh-mau', ngay: '2026-12-14', ghiTenTrenTrang: true },
  },
  noiDung: [
    { loai: 'doan', chu: 'Đoạn mở đầu mẫu có mã nguồn [K5] và link tới [Các phần thịt bò](/phan-thit-bo).' },
    { loai: 'muc', id: 'muc-mau', chu: 'Mục mẫu thứ nhất' },
    { loai: 'doan', chu: 'Đoạn trong mục, nhiệt độ âm viết bằng dấu trừ: −18°C, khoảng số viết bằng chữ: 0 đến 4°C [V2].' },
    { loai: 'danh-sach', muc: ['Ý mẫu thứ nhất [Q13]', 'Ý mẫu thứ hai, link [Mua thịt về](/mua-thit-ve)'] },
    { loai: 'bang', bang: { ten: 'Bảng so sánh mẫu', cot: ['Loại', 'Nhiệt độ'], hang: [['Loại A', '0 đến 4°C'], ['Loại B', '−18°C']], nguon: ['V2'] } },
    { loai: 'hinh', hinh: HINH_SO_LIEU },
    { loai: 'muc-nho', chu: 'Mục nhỏ mẫu' },
    { loai: 'danh-sach', danhSo: true, muc: ['Bước mẫu một', 'Bước mẫu hai, quay lại [mục mẫu](#muc-mau)'] },
    { loai: 'muc', id: 'hoi-dap', chu: 'Hỏi đáp mẫu' },
    { loai: 'hoi-dap', cau: [{ hoi: 'Câu hỏi mẫu?', dap: 'Câu trả lời mẫu [K5].' }] },
    { loai: 'doan', chu: 'Đoạn mẫu về thời gian ủ. Thịt mẫu được ủ ít nhất 2 tuần [B1].' },
  ],
  nguon: [
    { ma: 'K5', tieuDe: 'Sample study for tests', ngonNguTieuDe: 'en', noiPhatHanh: 'Sample journal', nam: 2023, lienKet: 'https://example.org/k5' },
    { ma: 'Q13', tieuDe: 'Sample fact sheet for tests', ngonNguTieuDe: 'en', noiPhatHanh: 'Sample agency', nam: 2018, lienKet: 'https://example.org/q13' },
    { ma: 'V2', tieuDe: 'Tiêu chuẩn mẫu cho kiểm thử 12429-2:2020', noiPhatHanh: 'Cơ quan mẫu', nam: 2020 },
    { ma: 'B1', tieuDe: 'Câu trả lời mẫu bằng văn bản cho kiểm thử', noiPhatHanh: 'Beeftown', nam: 2026 },
  ],
};

/** Bản sao sâu để mỗi phép thử sửa một chỗ mà không đụng bài mẫu gốc. */
export const saoBaiMau = (sua = b => b) => sua(structuredClone(BAI_MAU));
