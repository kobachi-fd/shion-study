/* シオン勉強管理アプリ — Service Worker
   方針: ネット優先(更新があれば即反映)、オフライン時は保存済みの版で起動。
   未変更のファイルはブラウザが 304 で済ませるので、毎回全部を落とし直すことはない。
   ほかに: 通知のタップでアプリを開く / 定期バックグラウンド同期で「今日まだ記録がない」通知。 */
const CACHE = "shion-app-v35";
const META = "shion-meta";
const CORE = ["./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-192.png", "./icon-maskable-512.png",
  "./apple-touch-icon.png"];
// 画像はファイル名が中身のハッシュなので、同じ名前なら中身も同じ → 保存済みを優先して使う
const ASSETS = ["./assets/00cf816cad.webp", "./assets/03fd16e3b7.webp", "./assets/044f7ccdae.webp", "./assets/05b37064ab.webp", "./assets/0613f79ed9.webp", "./assets/0625ce5f01.webp", "./assets/06e2760285.webp", "./assets/076060c34d.webp", "./assets/083225fe56.webp", "./assets/086f4df97d.webp", "./assets/08fb8a7644.webp", "./assets/09c65efc99.webp", "./assets/0cfb6ee906.webp", "./assets/0d2edc7117.webp", "./assets/0e950b4a48.webp", "./assets/10b96944c4.webp", "./assets/1127819ba0.webp", "./assets/1173706743.webp", "./assets/11d83462a2.webp", "./assets/128763b36f.webp", "./assets/140132d0a0.webp", "./assets/14398e1255.webp", "./assets/14448d3c9c.webp", "./assets/14989cb229.webp", "./assets/1499979f54.webp", "./assets/14c8784c75.webp", "./assets/14ee1e28c8.webp", "./assets/1539dd8060.webp", "./assets/199983d6a0.webp", "./assets/1a271fa0e7.webp", "./assets/1a8012a319.webp", "./assets/1ab0f3582d.webp", "./assets/1b7ba1aabe.webp", "./assets/1bbfd26fc5.webp", "./assets/1d108f7f80.webp", "./assets/1d4c2819b4.webp", "./assets/1d9d9e0f6a.webp", "./assets/1e0a2cccbc.webp", "./assets/210ac8adc7.webp", "./assets/215622475c.webp", "./assets/23a6e1d5de.webp", "./assets/23c73ca027.webp", "./assets/245546a52b.webp", "./assets/24726fbc34.webp", "./assets/252a8e8b0e.webp", "./assets/2694ed5e6b.webp", "./assets/26df5ace7a.webp", "./assets/27338b1d27.webp", "./assets/282eaafbb0.webp", "./assets/28654aa99d.webp", "./assets/29045c7f24.webp", "./assets/2920217c4b.webp", "./assets/2bc80fd061.webp", "./assets/2c0876a4ab.webp", "./assets/2c18ebf270.webp", "./assets/2cbc005169.webp", "./assets/2d49968e38.webp", "./assets/2e204271c4.webp", "./assets/2eeede0218.webp", "./assets/2f9db6d0a9.webp", "./assets/31a2772bae.webp", "./assets/35313c8737.webp", "./assets/35c867689e.webp", "./assets/35dfdc796b.webp", "./assets/365ecd2397.webp", "./assets/390b49ff7f.webp", "./assets/39c078d7fd.webp", "./assets/3aeacfba9b.webp", "./assets/3c21d15b67.webp", "./assets/3c33c7381d.webp", "./assets/3fa45c9769.webp", "./assets/3fec7e692e.webp", "./assets/404bd887f1.webp", "./assets/41884d926b.webp", "./assets/4191a47195.webp", "./assets/41f1dc8680.webp", "./assets/430c6a56a2.webp", "./assets/43cd088913.webp", "./assets/43e37a45b3.webp", "./assets/45ec085c77.webp", "./assets/46d3ce24f0.webp", "./assets/4715f5fb23.webp", "./assets/476cb0d48d.webp", "./assets/499e473e98.webp", "./assets/49e85ae14a.webp", "./assets/4a645d8236.webp", "./assets/4ac94a78bf.webp", "./assets/4bf857efbc.webp", "./assets/4c2c56d90f.webp", "./assets/4c393f360a.webp", "./assets/4d8576e886.webp", "./assets/4eaa9ae867.webp", "./assets/50d4db5bb1.webp", "./assets/52a30f2a12.webp", "./assets/530c02af8d.webp", "./assets/545c0f21c3.webp", "./assets/559d623fe5.webp", "./assets/56e23cea42.webp", "./assets/5740321e47.webp", "./assets/58841a090b.webp", "./assets/58b9a141bd.webp", "./assets/58dba21b65.webp", "./assets/5a2002577b.webp", "./assets/5a3f9823ba.webp", "./assets/5a451f1ac5.webp", "./assets/5a9ef29ac4.webp", "./assets/5c5d4ff881.webp", "./assets/5cce755f08.webp", "./assets/5d4ffd9b47.webp", "./assets/5da7ae9631.webp", "./assets/5e0620027c.webp", "./assets/5ed293ac12.webp", "./assets/5f3c6901b7.webp", "./assets/600143c507.webp", "./assets/611fa44598.webp", "./assets/61f8ff876a.webp", "./assets/62010e0cdf.webp", "./assets/648a6f9ca7.webp", "./assets/6547d0d5e3.webp", "./assets/656f37a7a7.webp", "./assets/65bdf94b26.webp", "./assets/65c4dccea7.webp", "./assets/66c26514ee.webp", "./assets/67b58b4ace.webp", "./assets/67f3970aa5.webp", "./assets/696e2a059b.webp", "./assets/6b3b17503b.webp", "./assets/6c8194f838.webp", "./assets/6cde31ddee.webp", "./assets/6d0996a031.webp", "./assets/6e3cd75df5.webp", "./assets/6f08baa203.webp", "./assets/71164cf5cf.webp", "./assets/7254b85e7f.webp", "./assets/7260395d68.webp", "./assets/73162c3c79.webp", "./assets/7319388281.webp", "./assets/7765355861.webp", "./assets/7865c1888f.webp", "./assets/7883ab84f6.webp", "./assets/79287bc684.webp", "./assets/79d540efa1.webp", "./assets/7a63695793.webp", "./assets/7aa3c0aaca.webp", "./assets/7c88e7b762.webp", "./assets/7c98c975c1.webp", "./assets/7cbd804b7a.webp", "./assets/7d09b0fbde.webp", "./assets/7d6f7dae66.webp", "./assets/7e298ed128.webp", "./assets/7e474c6370.webp", "./assets/80002e356f.webp", "./assets/8008c54975.webp", "./assets/80cd451d6d.webp", "./assets/81701237b8.webp", "./assets/8229d2fd50.webp", "./assets/8324aa27a6.webp", "./assets/83b3c8b739.webp", "./assets/85a039e7d1.webp", "./assets/86eda267db.webp", "./assets/86f111f145.webp", "./assets/883f649e71.webp", "./assets/88534ca806.webp", "./assets/88b34aaaca.webp", "./assets/88fadad0a9.webp", "./assets/8afb70f728.webp", "./assets/8b1c12bba7.webp", "./assets/8bcd51a7bd.webp", "./assets/8c328779aa.webp", "./assets/8d3f72e1be.webp", "./assets/8ed09a6c16.webp", "./assets/8fa96b0a5f.webp", "./assets/9077853d1b.webp", "./assets/927a5f27c7.webp", "./assets/9291aacb06.webp", "./assets/938a279011.webp", "./assets/953046e612.webp", "./assets/961132bca3.webp", "./assets/96a71ff9e5.webp", "./assets/97e61ff666.webp", "./assets/98656cd9c5.webp", "./assets/9885152ac6.webp", "./assets/99356bd0f0.webp", "./assets/99b162d2ea.webp", "./assets/9a66c7f89a.webp", "./assets/9b5679eadc.webp", "./assets/9b6bc536a6.webp", "./assets/9c5dc280d3.webp", "./assets/9ccfc731f7.webp", "./assets/9d1876fc55.webp", "./assets/9e2c235d4e.webp", "./assets/9e2d99c4f3.webp", "./assets/9e56227b8f.webp", "./assets/9f6919121d.webp", "./assets/9fbbb73402.webp", "./assets/a02f196898.webp", "./assets/a06d325cee.webp", "./assets/a1403c98ef.webp", "./assets/a224b043d1.webp", "./assets/a226c74c8c.webp", "./assets/a2772108bf.webp", "./assets/a3e6f89a6b.webp", "./assets/a4c2bd8428.webp", "./assets/a65e31744e.webp", "./assets/a6a9caee19.webp", "./assets/a91a989b50.webp", "./assets/a91f4cc80f.webp", "./assets/a9d4aa5bb3.webp", "./assets/aa659ca71d.webp", "./assets/abb893a4db.webp", "./assets/ac8aa67fa1.webp", "./assets/ae6acbf360.webp", "./assets/af5424b685.webp", "./assets/b5de6634bd.webp", "./assets/b7e0a83520.webp", "./assets/b83f068fee.webp", "./assets/b84684bfd1.webp", "./assets/b8774ef72d.webp", "./assets/b8cd1a7c70.webp", "./assets/ba2dd2ab86.webp", "./assets/babac564b5.webp", "./assets/bb66467dbc.webp", "./assets/be671e5e6e.webp", "./assets/bec973c54f.webp", "./assets/beda415ed6.webp", "./assets/bf19594241.webp", "./assets/bfae56a695.webp", "./assets/bfc7e11d68.webp", "./assets/c05a1a24da.webp", "./assets/c1b29af0c2.webp", "./assets/c2874a45ae.webp", "./assets/c3bf38af66.webp", "./assets/c4aec2c526.webp", "./assets/c593a75f1d.webp", "./assets/c71ef2e1f2.webp", "./assets/c77c0466ef.webp", "./assets/c77e376021.webp", "./assets/c7836c91ff.webp", "./assets/c7a71d312a.webp", "./assets/c7d205eadf.webp", "./assets/c8b1284a51.webp", "./assets/c93da30593.webp", "./assets/ca3edc215b.webp", "./assets/cb689425cb.webp", "./assets/ce83be5efb.webp", "./assets/ce9c7fd1b3.webp", "./assets/ced97d3a04.webp", "./assets/cf0c40fd1f.webp", "./assets/d23486a892.webp", "./assets/d29f3170d2.webp", "./assets/d462b47abd.webp", "./assets/d5e4a70d7d.webp", "./assets/d5e8ea98dd.webp", "./assets/d5fd2b4e4b.webp", "./assets/d66fe5b1c5.webp", "./assets/d70b568ee3.webp", "./assets/d7a8c9920e.webp", "./assets/db596d1a7a.webp", "./assets/dbbcdd624f.webp", "./assets/dd45299aff.webp", "./assets/ddca461c74.webp", "./assets/ddd13da930.webp", "./assets/de28a5d813.webp", "./assets/deco/books.png", "./assets/deco/chest.png", "./assets/deco/crown.png", "./assets/deco/frame.png", "./assets/deco/globe.png", "./assets/deco/lamp.png", "./assets/deco/medal.png", "./assets/deco/plant.png", "./assets/deco/shield.png", "./assets/deco/star-ornament.png", "./assets/deco/sword.png", "./assets/deco/trophy.png", "./assets/dee44544a2.webp", "./assets/df1b71e5a5.webp", "./assets/e0d288b1d2.webp", "./assets/e18b73b1d0.webp", "./assets/e192efb5a9.webp", "./assets/e1e2fa6159.webp", "./assets/e3ba1ce445.webp", "./assets/e46107a4ed.webp", "./assets/e586bc8472.webp", "./assets/e6c0f95c2a.webp", "./assets/e6d506e5cb.webp", "./assets/e6e3022658.webp", "./assets/e7045bda91.webp", "./assets/e899b4159e.webp", "./assets/ea4e45a293.webp", "./assets/eb31008d78.webp", "./assets/eb82bd1b6c.webp", "./assets/ec12ff3491.webp", "./assets/ef38b7e610.webp", "./assets/efc8a3543c.webp", "./assets/f0d004a551.webp", "./assets/f133fcd558.webp", "./assets/f15d6300c2.webp", "./assets/f17c306520.webp", "./assets/f31526daa0.webp", "./assets/f7e297df0b.webp", "./assets/f7edaf9381.webp", "./assets/f7fbd54993.webp", "./assets/f9fa3a0b43.webp", "./assets/fa16909ffb.webp", "./assets/fa58831eed.webp", "./assets/fa60c7fab8.webp", "./assets/fa7f3f335e.webp", "./assets/fa8aeada8e.webp", "./assets/fbe8c95bbe.webp", "./assets/fce9c066d8.webp", "./assets/fd584df508.webp", "./assets/fdea290ae9.webp", "./assets/fec038fee2.webp", "./assets/ffbd843888.webp", "./assets/sound/brown.ogg", "./assets/sound/chime-focus.ogg", "./assets/sound/chime-rest.ogg", "./assets/sound/fire.ogg", "./assets/sound/quiet.ogg", "./assets/sound/rain.ogg", "./assets/sound/waves.ogg", "./assets/ui/back.png", "./assets/ui/calendar.png", "./assets/ui/chart.png", "./assets/ui/clock.png", "./assets/ui/diary.png", "./assets/ui/door.png", "./assets/ui/flame.png", "./assets/ui/gacha.png", "./assets/ui/gear.png", "./assets/ui/heart.png", "./assets/ui/home.png", "./assets/ui/letter.png", "./assets/ui/lock.png", "./assets/ui/news.png", "./assets/ui/notebook.png", "./assets/ui/pencil.png", "./assets/ui/pin.png", "./assets/ui/plan.png", "./assets/ui/review.png", "./assets/ui/ronbun.png", "./assets/ui/shop.png", "./assets/ui/star.png", "./assets/ui/target.png", "./assets/ui/trophy.png"];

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
