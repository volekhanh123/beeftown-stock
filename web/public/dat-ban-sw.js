/*
 * Service worker của thông báo đặt bàn (0133) — đăng ký từ /noi-bo/dat-ban với scope /noi-bo/.
 * Chỉ hai việc: hiện thông báo khi Edge Function dat-ban-zalo đẩy tin tới, và bấm vào thì mở đúng yêu cầu.
 * KHÔNG có fetch: không chặn, không lưu đệm trang nào (kho và mọi trang /noi-bo khác chạy như không có nó).
 * Tin không có tên, số điện thoại khách (hiện trên màn hình khóa). Đường dẫn chỉ trong /noi-bo/ của chính trang này.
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

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL(diaChi(e.notification.data && e.notification.data.url), self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if (new URL(c.url).origin === self.location.origin && 'focus' in c) {
        return (c.navigate ? c.navigate(url).catch(function () { return c; }) : Promise.resolve(c))
          .then(function (w) { return (w || c).focus(); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
