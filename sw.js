// Service Worker for 英語物語ツール PWA
const CACHE_NAME = "eigo-tool-v3";

// 同一オリジンのアセット
// .enc ファイルは暗号化モード時のみ存在 (404でも問題なくスキップされる)
const LOCAL_ASSETS = [
  "./",
  "./index.html",
  "./cards.json",
  "./cards-yuru.json",
  "./cards.json.enc",
  "./cards-yuru.json.enc",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

// CDN から読み込む 3rd party。初回ロード時にネットがあればキャッシュされ、
// 以降はオフラインでも動作するようになる。
const CDN_ASSETS = [
  "https://unpkg.com/react@18.3.1/umd/react.production.min.js",
  "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js",
  "https://unpkg.com/@babel/standalone@7.24.7/babel.min.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // 個別エラーで全体を倒さないように個別add
      const local = LOCAL_ASSETS.map((u) => cache.add(u).catch(() => {}));
      // CDN は no-cors で取得 (opaque response でもキャッシュは効く)
      const cdn = CDN_ASSETS.map((u) =>
        fetch(u, { mode: "no-cors" })
          .then((res) => cache.put(u, res))
          .catch(() => {})
      );
      return Promise.all([...local, ...cdn]);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);

  // ナビゲーションリクエスト: ネット優先・失敗時キャッシュ (更新を反映しやすく)
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // CDN (unpkg) は cache-first。一度取れたらオフラインでも動く
  const isCDN = url.origin === "https://unpkg.com";

  // 静的アセット: キャッシュ優先・無ければネット → 取得成功で同オリジンならキャッシュ追加
  e.respondWith(
    caches.match(e.request).then(
      (cached) =>
        cached ||
        fetch(e.request, isCDN ? { mode: "no-cors" } : undefined)
          .then((res) => {
            if (
              (res.ok || res.type === "opaque") &&
              (url.origin === self.location.origin || isCDN)
            ) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
            }
            return res;
          })
          .catch(() => cached)
    )
  );
});
