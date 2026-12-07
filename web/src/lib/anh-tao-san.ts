// FILE SINH TỰ ĐỘNG bởi web/cong-cu/anh/tao-co-anh.py — đừng sửa tay.
// Mỗi ảnh: các khung đã cắt (vd. '4x3', '4x5'), cỡ lớn nhất của khung, các bề
// rộng đã xuất (avif + webp) và màu trung bình của ảnh (trang chưa dùng: nền chờ
// của khung ảnh lấy màu trong bảng màu — xem components/Anh.astro).
export interface CoAnh {
  rong: number;
  cao: number;
  cac: readonly number[];
  mau: string;
}

export const ANH_TAO_SAN: Readonly<Record<string, Readonly<Record<string, CoAnh>>>> = {
  'hero-vi-gas': {
    '4x3': { rong: 1254, cao: 940, cac: [640, 960, 1254], mau: '#A37D61' },
    '4x5': { rong: 1121, cao: 1401, cac: [480, 720, 1121], mau: '#98725B' },
  },
  'bo-van-mo-can': {
    '4x5': { rong: 1121, cao: 1401, cac: [480, 800, 1121], mau: '#CB9886' },
    '1x1': { rong: 1122, cao: 1122, cac: [480, 800, 1122], mau: '#C89183' },
  },
  'mon-an-chia-se': {
    '3x2': { rong: 1200, cao: 800, cac: [480, 800, 1200], mau: '#AE885F' },
    '4x3': { rong: 1200, cao: 900, cac: [480, 800, 1200], mau: '#AD875D' },
  },
  'bua-an-cung-ban': {
    '3x2': { rong: 1200, cao: 800, cac: [480, 800, 1200], mau: '#A27D5B' },
    '4x3': { rong: 1200, cao: 900, cac: [480, 800, 1200], mau: '#A37D59' },
  },
  'quay-chon-bo': {
    '4x3': { rong: 800, cao: 600, cac: [480, 800], mau: '#905942' },
  },
  'mua-thit-mat': {
    '4x3': { rong: 800, cao: 600, cac: [400, 800], mau: '#B37F56' },
    '1x1': { rong: 320, cao: 320, cac: [200, 320], mau: '#A9744E' },
  },
  'mua-thit-dong-lanh': {
    '4x3': { rong: 800, cao: 600, cac: [400, 800], mau: '#C58A5D' },
    '1x1': { rong: 320, cao: 320, cac: [200, 320], mau: '#C0845C' },
  },
  'mua-kim-chi': {
    '4x3': { rong: 800, cao: 600, cac: [400, 800], mau: '#CB9266' },
    '1x1': { rong: 320, cao: 320, cac: [200, 320], mau: '#C78B5E' },
  },
  'phan-bo-dau-than-ngoai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#B2826A' },
  },
  'phan-bo-de-suon': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#885850' },
  },
  'phan-bo-diem-than': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#3F2E24' },
  },
  'phan-bo-nac-vai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#DAAFA0' },
  },
  'phan-bo-loi-vai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#E0BDB0' },
  },
  'phan-bo-la-galbi': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#715547' },
  },
  'mat-tien': {
    '4x5': { rong: 960, cao: 1200, cac: [400, 640, 960], mau: '#686661' },
  },
  'mon-menu-tartare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#DEAFA1' },
  },
  'mon-menu-caesar': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#D2CBA8' },
  },
  'mon-menu-salad-bo': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CAB89E' },
  },
  'mon-menu-com-trung-ca': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#7D6045' },
  },
  'mon-menu-com-tron-bo-song': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CAAF90' },
  },
  'mon-menu-com-tron-han': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#C5B8A5' },
  },
  'mon-menu-com-chien': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CBA386' },
  },
  'mon-menu-mi-y-bulgogi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AB9E8A' },
  },
  'mon-menu-mi-y-bo-bam': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#8F7958' },
  },
  'mon-menu-mi-y-tom': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#EEDBC2' },
  },
  'mon-menu-mien-xao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#A18973' },
  },
  'mon-menu-mi-lanh': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CAAC93' },
  },
  'mon-menu-canh-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#B2907D' },
  },
  'mon-menu-canh-mala': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#B89D8A' },
  },
  'mon-menu-canh-tuong-dau': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AB9D88' },
  },
  'mon-menu-khoai-tay': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CAA281' },
  },
  'mon-menu-kem': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#ECE6D9' },
  },
  'mon-menu-banh-gao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#E1D1BE' },
  },
  'mon-menu-rau-cuon': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AFB58E' },
  },
  'mon-menu-sot-pho-mai': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#E9DBB8' },
  },
  'mon-menu-sot-tare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AB9E8A' },
  },
  'mon-menu-sot-ssamjang': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#D1A384' },
  },
  'mon-menu-dau-ot': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CC9F8E' },
  },
  'mon-menu-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AF8A72' },
  },
  'tu-ben-kia-duong': {
    '4x3': { rong: 960, cao: 720, cac: [400, 640, 960], mau: '#6F6D6A' },
  },
  'bien-hieu': {
    '4x3': { rong: 960, cao: 720, cac: [400, 640, 960], mau: '#6D6E69' },
  },
};
