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
  'dau-trang-ban-nuong': {
    '5x2': { rong: 1200, cao: 480, cac: [480, 640, 720, 800, 960, 1080, 1200], mau: '#867253' },
    '4x5': { rong: 1000, cao: 1250, cac: [480, 720, 1000], mau: '#8E775B' },
  },
  'phan-bo-dau-than-ngoai': {
    '4x3': { rong: 1080, cao: 810, cac: [200, 320, 400, 640, 720, 800, 1080], mau: '#7E645E' },
  },
  'phan-bo-de-suon': {
    '4x3': { rong: 640, cao: 480, cac: [200, 320, 400, 640], mau: '#73514C' },
  },
  'phan-bo-diem-than': {
    '4x3': { rong: 640, cao: 480, cac: [200, 320, 400, 640], mau: '#7B5A50' },
  },
  'phan-bo-nac-vai': {
    '4x3': { rong: 640, cao: 480, cac: [200, 320, 400, 640], mau: '#855F57' },
  },
  'phan-bo-loi-vai': {
    '4x3': { rong: 640, cao: 480, cac: [400, 640], mau: '#E0BDB0' },
  },
  'phan-bo-loi-vai-nguyen-gan': {
    '4x3': { rong: 640, cao: 480, cac: [200, 320, 400, 640], mau: '#755953' },
  },
  'mat-tien': {
    '4x5': { rong: 960, cao: 1200, cac: [400, 640, 960], mau: '#686661' },
  },
  'mon-menu-tartare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#E0BEB8' },
  },
  'mon-menu-caesar': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#DCDBC2' },
  },
  'mon-menu-salad-bo': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#D3D1BA' },
  },
  'mon-menu-com-trung-ca': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#BAA491' },
  },
  'mon-menu-com-tron-bo-song': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#A88867' },
  },
  'mon-menu-com-tron-han': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#BAAC9D' },
  },
  'mon-menu-com-chien': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#B59E86' },
  },
  'mon-menu-mi-y-bulgogi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#E7E2D4' },
  },
  'mon-menu-mi-y-bo-bam': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#ECE4D9' },
  },
  'mon-menu-mi-y-tom': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#D6C4B4' },
  },
  'mon-menu-mien-xao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#AB9881' },
  },
  'mon-menu-mi-lanh': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#D2AD89' },
  },
  'mon-menu-canh-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#C5AA96' },
  },
  'mon-menu-canh-mala': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#BAA293' },
  },
  'mon-menu-canh-tuong-dau': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#BAA88F' },
  },
  'mon-menu-khoai-tay': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#AFA289' },
  },
  'mon-menu-kem': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#9A938B' },
  },
  'mon-menu-banh-gao': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#C8BCAF' },
  },
  'mon-menu-rau-cuon': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#D3DAB9' },
  },
  'mon-menu-sot-pho-mai': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#EBE8D9' },
  },
  'mon-menu-sot-tare': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#94928F' },
  },
  'mon-menu-sot-ssamjang': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#D1A792' },
  },
  'mon-menu-dau-ot': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#A99C95' },
  },
  'mon-menu-kimchi': {
    '1x1': { rong: 800, cao: 800, cac: [160, 320, 480, 800], mau: '#AD9C90' },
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
  'kt-thit-bo-mat-tam-thit': {
    '4x5': { rong: 1080, cao: 1350, cac: [720, 800, 1080], mau: '#E3BEB5' },
  },
  'kt-thit-bo-mat-nhiet-do': {
    '4x5': { rong: 1080, cao: 1350, cac: [720, 800, 1080], mau: '#E5C8BC' },
  },
  'bai-uop-thit': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#9F785A' },
  },
  'bai-cac-phan-thit': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#D1C1C0' },
  },
  'bai-bo-tai': {
    '4x5': { rong: 1080, cao: 1350, cac: [720, 800, 1080], mau: '#40271D' },
  },
  'bai-nuong-han-quoc': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#967F62' },
  },
  'bai-de-suon': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#66463D' },
  },
  'bai-khay-diem-than': {
    '4x3': { rong: 1080, cao: 810, cac: [720, 800, 1080], mau: '#7B5B51' },
  },
  'bai-ap-chao': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#362C1D' },
  },
  'bai-tu-mat': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#AF6E59' },
  },
  'bai-loi-vai': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#D7BABA' },
  },
  'bai-dau-than-va-than-ngoai': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#E0C7C5' },
  },
  'bai-ten-phan-thit': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#4F4143' },
  },
  'bai-chon-thit': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#E5808E' },
  },
  'bai-van-mo': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#B75457' },
  },
  'bai-bo-an-co': {
    '3x2': { rong: 1080, cao: 720, cac: [720, 800, 1080], mau: '#6F821D' },
  },
  'goi-dau-trang': {
    '3x2': { rong: 1080, cao: 720, cac: [480, 720, 1080], mau: '#8C4E46' },
  },
  'goi-dau-than-ngoai': {
    '4x3': { rong: 1080, cao: 810, cac: [320, 480, 720, 1080], mau: '#583833' },
  },
  'goi-diem-than': {
    '4x3': { rong: 720, cao: 540, cac: [320, 480, 720], mau: '#5D3B35' },
  },
  'goi-loi-vai-nguyen-gan': {
    '4x3': { rong: 720, cao: 540, cac: [320, 480, 720], mau: '#583C37' },
  },
  'goi-de-suon': {
    '4x3': { rong: 720, cao: 540, cac: [320, 480, 720], mau: '#573532' },
  },
  'goi-nac-vai': {
    '4x3': { rong: 720, cao: 540, cac: [320, 480, 720], mau: '#92514A' },
  },
};
