/* シオン勉強管理アプリ — Service Worker
   方針: ネット優先(更新があれば即反映)、オフライン時は保存済みの版で起動。
   未変更のファイルはブラウザが 304 で済ませるので、毎回全部を落とし直すことはない。
   ほかに: 通知のタップでアプリを開く / 定期バックグラウンド同期で「今日まだ記録がない」通知。 */
const CACHE = "shion-app-v21";
const META = "shion-meta";
const CORE = ["./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-192.png", "./icon-maskable-512.png",
  "./apple-touch-icon.png"];
// 画像はファイル名が中身のハッシュなので、同じ名前なら中身も同じ → 保存済みを優先して使う
const ASSETS = ["./assets/0613f79ed9.webp", "./assets/076060c34d.webp", "./assets/09c65efc99.webp", "./assets/0e950b4a48.webp", "./assets/14398e1255.webp", "./assets/1ab0f3582d.webp", "./assets/1d4c2819b4.webp", "./assets/23a6e1d5de.webp", "./assets/245546a52b.webp", "./assets/24726fbc34.webp", "./assets/2694ed5e6b.webp", "./assets/27338b1d27.webp", "./assets/2c18ebf270.webp", "./assets/31a2772bae.webp", "./assets/35313c8737.webp", "./assets/35dfdc796b.webp", "./assets/3aeacfba9b.webp", "./assets/3c21d15b67.webp", "./assets/3c33c7381d.webp", "./assets/404bd887f1.webp", "./assets/4191a47195.webp", "./assets/43cd088913.webp", "./assets/499e473e98.webp", "./assets/50d4db5bb1.webp", "./assets/58b9a141bd.webp", "./assets/5d4ffd9b47.webp", "./assets/61f8ff876a.webp", "./assets/65bdf94b26.webp", "./assets/67f3970aa5.webp", "./assets/6e3cd75df5.webp", "./assets/7254b85e7f.webp", "./assets/77a24f8e32.webp", "./assets/7865c1888f.webp", "./assets/79287bc684.webp", "./assets/80cd451d6d.webp", "./assets/82f186cd4b.webp", "./assets/86eda267db.webp", "./assets/88b34aaaca.webp", "./assets/8ed09a6c16.webp", "./assets/961132bca3.webp", "./assets/9885152ac6.webp", "./assets/9b5679eadc.webp", "./assets/9ccfc731f7.webp", "./assets/9d1876fc55.webp", "./assets/9e2c235d4e.webp", "./assets/9e56227b8f.webp", "./assets/a02f196898.webp", "./assets/a9d4aa5bb3.webp", "./assets/abb893a4db.webp", "./assets/ae6acbf360.webp", "./assets/b84684bfd1.webp", "./assets/ba2dd2ab86.webp", "./assets/c593a75f1d.webp", "./assets/d462b47abd.webp", "./assets/d5e4a70d7d.webp", "./assets/d5e8ea98dd.webp", "./assets/db596d1a7a.webp", "./assets/dd45299aff.webp", "./assets/deco/books.png", "./assets/deco/chest.png", "./assets/deco/crown.png", "./assets/deco/frame.png", "./assets/deco/globe.png", "./assets/deco/lamp.png", "./assets/deco/medal.png", "./assets/deco/plant.png", "./assets/deco/shield.png", "./assets/deco/star-ornament.png", "./assets/deco/sword.png", "./assets/deco/trophy.png", "./assets/e0d288b1d2.webp", "./assets/e192efb5a9.webp", "./assets/e586bc8472.webp", "./assets/eb82bd1b6c.webp", "./assets/ec12ff3491.webp", "./assets/f7e297df0b.webp", "./assets/f9fa3a0b43.webp", "./assets/fa16909ffb.webp", "./assets/fbe8c95bbe.webp", "./assets/fd584df508.webp", "./assets/ffbd843888.webp", "./assets/sound/brown.ogg", "./assets/sound/chime-focus.ogg", "./assets/sound/chime-rest.ogg", "./assets/sound/fire.ogg", "./assets/sound/quiet.ogg", "./assets/sound/rain.ogg", "./assets/sound/waves.ogg", "./assets/ui/back.png", "./assets/ui/calendar.png", "./assets/ui/chart.png", "./assets/ui/clock.png", "./assets/ui/diary.png", "./assets/ui/door.png", "./assets/ui/flame.png", "./assets/ui/gacha.png", "./assets/ui/gear.png", "./assets/ui/heart.png", "./assets/ui/home.png", "./assets/ui/letter.png", "./assets/ui/lock.png", "./assets/ui/news.png", "./assets/ui/notebook.png", "./assets/ui/pencil.png", "./assets/ui/pin.png", "./assets/ui/plan.png", "./assets/ui/review.png", "./assets/ui/ronbun.png", "./assets/ui/shop.png", "./assets/ui/star.png", "./assets/ui/target.png", "./assets/ui/trophy.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.concat(ASSETS))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith("shion-app-") && k !== CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: 一度取れたら保存しておき、オフラインでも使う
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.open(CACHE).then((c) =>
        c.match(req).then((hit) => hit || fetch(req).then((res) => { c.put(req, res.clone()); return res; }))
      )
    );
    return;
  }
  if (url.origin !== self.location.origin) return;

  // 画像: 保存済みを優先(なければ取ってきて保存)
  if (url.pathname.includes("/assets/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
    return;
  }

  // 自分のファイル: ネット優先 → 失敗したら保存済みの版
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req.mode === "navigate" ? "./index.html" : req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req.mode === "navigate" ? "./index.html" : req, { ignoreSearch: true })
          .then((hit) => hit || caches.match("./"))
      )
  );
});

/* 通知をタップしたらアプリを前に出す(閉じていれば開く) */
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow(self.registration.scope);
    })
  );
});

/* 毎日のリマインド(ブラウザが決めたタイミングで、おおむね1日1〜2回起こされる) */
function dayKey(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
async function dailyCheck() {
  const c = await caches.open(META);
  const base = self.registration.scope;
  const res = await c.match(new URL("meta.json", base).href);
  if (!res) return;
  const m = await res.json();
  if (!m.daily) return;
  const now = new Date();
  const h = now.getHours();
  if (h < 12 || h >= 23) return; // 昼〜夜だけ
  const today = dayKey(now);
  const nr = await c.match(new URL("notified.json", base).href);
  const last = nr ? (await nr.json()).date : "";
  if (last === today) return; // 1日1回まで
  const studied = (m.studyDates || []).includes(today);
  const due = (m.reviewNext || []).filter((d) => d <= today).length;
  if (studied && !due) return;
  let body = studied ? "" : "今日はまだ記録がないわ。5分だけでもいいから、始めましょう。";
  if (due) body += (body ? "\n" : "") + "復習が" + due + "件たまってるわよ。";
  await self.registration.showNotification("シオン", {
    body, icon: "icon-192.png", badge: "icon-192.png", tag: "shion-daily"
  });
  await c.put(new URL("notified.json", base).href, new Response(JSON.stringify({ date: today })));
}
self.addEventListener("periodicsync", (e) => {
  if (e.tag === "shion-daily") e.waitUntil(dailyCheck());
});
