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
  'dau-trang-cat-bo': {
    '5x2': { rong: 1200, cao: 480, cac: [480, 800, 1200], mau: '#A27177' },
    '4x5': { rong: 1000, cao: 1250, cac: [480, 720, 1000], mau: '#AB6E76' },
  },
  'phan-bo-dau-than-ngoai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#7E645E' },
  },
  'phan-bo-de-suon': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#73514C' },
  },
  'phan-bo-diem-than': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#7B5A50' },
  },
  'phan-bo-nac-vai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#855F57' },
  },
  'phan-bo-loi-vai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#E0BDB0' },
  },
  'phan-bo-loi-vai-nguyen-gan': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#755953' },
  },
  'phan-bo-la-galbi': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#715547' },
  },
  'mat-tien': {
    '4x5': { rong: 960, cao: 1200, cac: [400, 640, 960], mau: '#686661' },
  },
  'mon-menu-tartare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#B89A94' },
  },
  'mon-menu-caesar': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#BCB5A9' },
  },
  'mon-menu-salad-bo': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#A7A099' },
  },
  'mon-menu-com-trung-ca': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#8B7563' },
  },
  'mon-menu-com-tron-bo-song': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#A88867' },
  },
  'mon-menu-com-tron-han': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#867669' },
  },
  'mon-menu-com-chien': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#958476' },
  },
  'mon-menu-mi-y-bulgogi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#C4B9B6' },
  },
  'mon-menu-mi-y-bo-bam': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#C4B8BA' },
  },
  'mon-menu-mi-y-tom': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#D6C4B4' },
  },
  'mon-menu-mien-xao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#766458' },
  },
  'mon-menu-mi-lanh': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#977863' },
  },
  'mon-menu-canh-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#98806C' },
  },
  'mon-menu-canh-mala': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#907462' },
  },
  'mon-menu-canh-tuong-dau': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#8C7760' },
  },
  'mon-menu-khoai-tay': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#8D7D6D' },
  },
  'mon-menu-kem': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CBB9A0' },
  },
  'mon-menu-banh-gao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#857764' },
  },
  'mon-menu-rau-cuon': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#9B9769' },
  },
  'mon-menu-sot-pho-mai': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#CFB587' },
  },
  'mon-menu-sot-tare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#A1907A' },
  },
  'mon-menu-sot-ssamjang': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#B09075' },
  },
  'mon-menu-dau-ot': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AF8776' },
  },
  'mon-menu-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 480, 800], mau: '#AB866B' },
  },
  'tu-ben-kia-duong': {
    '4x3': { rong: 960, cao: 720, cac: [400, 640, 960], mau: '#6F6D6A' },
  },
  'bien-hieu': {
    '4x3': { rong: 960, cao: 720, cac: [400, 640, 960], mau: '#6D6E69' },
  },
  'quay-tu-thit': {
    '4x3': { rong: 960, cao: 720, cac: [400, 640, 960], mau: '#705A4C' },
  },
};
