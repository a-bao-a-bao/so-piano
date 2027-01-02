// Sổ Piano: lưu sẵn app để mở khi không có mạng. Phiên bản: 05cced794d
const C = 'sopiano-05cced794d', SC = 'sopiano-am-thanh-1', FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const HAND = ['./ban-tay/ban-tay.js', './ban-tay/hand.glb', './ban-tay/nen-ngang.jpg', './ban-tay/nen-doc.jpg']; // bàn tay 3D, tải lỗi thì app vẫn cài được
const SOUNDS = ['./am-thanh/A0.mp3', './am-thanh/A1.mp3', './am-thanh/A2.mp3', './am-thanh/A3.mp3', './am-thanh/A4.mp3', './am-thanh/A5.mp3', './am-thanh/A6.mp3', './am-thanh/A7.mp3', './am-thanh/C1.mp3', './am-thanh/C2.mp3', './am-thanh/C3.mp3', './am-thanh/C4.mp3', './am-thanh/C5.mp3', './am-thanh/C6.mp3', './am-thanh/C7.mp3', './am-thanh/C8.mp3', './am-thanh/Ds1.mp3', './am-thanh/Ds2.mp3', './am-thanh/Ds3.mp3', './am-thanh/Ds4.mp3', './am-thanh/Ds5.mp3', './am-thanh/Ds6.mp3', './am-thanh/Ds7.mp3', './am-thanh/Fs1.mp3', './am-thanh/Fs2.mp3', './am-thanh/Fs3.mp3', './am-thanh/Fs4.mp3', './am-thanh/Fs5.mp3', './am-thanh/Fs6.mp3', './am-thanh/Fs7.mp3']; // tiếng piano: lưu riêng, giữ qua các phiên bản
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES).then(() => Promise.all(HAND.map(u => c.add(u).catch(() => {}))))).then(() => caches.open(SC)).then(c => Promise.all(SOUNDS.map(u => c.match(u).then(r => r || c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== SC).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { // có mạng: lấy bản mới nhất; mất mạng: dùng bản đã lưu
    e.respondWith(fetch(e.request.url, {cache: 'no-cache'}).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put('./index.html', cp)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  if (u.pathname.includes('/am-thanh/')) { e.respondWith(caches.open(SC).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; })))); return; }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
