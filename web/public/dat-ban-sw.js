/*
 * Service worker của thông báo đặt bàn (0133) — đăng ký từ /noi-bo/dat-ban với scope /noi-bo/.
 * Chỉ hai việc: hiện thông báo khi Edge Function dat-ban-zalo đẩy tin tới, và bấm vào thì mở đúng yêu cầu.
 * KHÔNG có fetch: không chặn, không lưu đệm trang nào (kho và mọi trang /noi-bo khác chạy như không có nó).
 * Tin có tên khách, không có số điện thoại (hiện trên màn hình khóa). Đường dẫn chỉ trong /noi-bo/ của chính trang này.
 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function diaChi(u) {
  return typeof u === 'string' && /^\/noi-bo\/[^\s\\]*$/.test(u) && u.indexOf('//') < 0 ? u : '/noi-bo/dat-ban';
}

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {}; }
  e.waitUntil(self.registration.showNotification(String(d.title || 'Đặt bàn Beeftown'), {
    body: String(d.body || ''),
    tag: String(d.tag || 'dat-ban'),
    renotify: true,
    data: { url: diaChi(d.url) },
    icon: '/kho/bieu-tuong-192.png',
    badge: '/kho/bieu-tuong-192.png',
    lang: 'vi',
  }));
});

// Bấm tin: chỉ dùng lại cửa sổ đang ở màn Đặt bàn (chuyển tới đúng yêu cầu rồi đưa lên). Không đụng trang công khai
// (service worker không điều khiển, chuyển trang hỏng) hay màn kho đang nhập dở: không có màn Đặt bàn thì mở cửa sổ mới.
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL(diaChi(e.notification.data && e.notification.data.url), self.location.origin).href;
  function moMoi() { return self.clients.openWindow(url); }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], u = new URL(c.url);
      if (u.origin === self.location.origin && u.pathname.replace(/\/+$/, '') === '/noi-bo/dat-ban'
          && c.navigate && 'focus' in c) {
        return c.navigate(url).then(function (w) { return (w || c).focus(); }, moMoi);
      }
    }
    return moMoi();
  }));
});
