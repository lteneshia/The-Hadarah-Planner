const CACHE_NAME = 'hadarah-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './calendar.css',
  './daily.css',
  './wellness.css',
  './stickers.css',
  './app.js',
  './daily.js',
  './wellness.js',
  './stickers.js',
  './backup.js'
  './notebook.css'
  './pages.js'
'./assets/floral-tl.png'
'./journal.js'
'./assets/journal-sheet.png'
'./assets/calendar-frame.png'
'./sheet_slicer.js'
'./assets/stickers/sheet-1.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
