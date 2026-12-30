const CACHE='paisa-paudha-v2.3.0';
const ASSETS=["./app.js", "./cagr.html", "./catalog.js", "./compare.html", "./compound-interest.html", "./emergency-fund.html", "./emi.html", "./epf.html", "./fd.html", "./finance.js", "./fire.html", "./goal-sip.html", "./goals.html", "./gst.html", "./hi-cagr.html", "./hi-compare.html", "./hi-compound-interest.html", "./hi-emergency-fund.html", "./hi-emi.html", "./hi-epf.html", "./hi-fd.html", "./hi-fire.html", "./hi-goal-sip.html", "./hi-goals.html", "./hi-gst.html", "./hi-income-tax.html", "./hi-index.html", "./hi-inflation.html", "./hi-loan-prepayment.html", "./hi-nps.html", "./hi-ppf.html", "./hi-rd.html", "./hi-roi.html", "./hi-stock-average.html", "./hi-sukanya.html", "./hi-swp.html", "./hi-xirr.html", "./icon-192.png", "./icon-512.png", "./income-tax.html", "./index.html", "./inflation.html", "./loan-prepayment.html", "./manifest.webmanifest", "./nps.html", "./ppf.html", "./rd.html", "./roi.html", "./stock-average.html", "./style.css", "./sukanya.html", "./swp.html", "./xirr.html", "./"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('paisa-paudha-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;
 if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>caches.match(event.request,{ignoreSearch:true})).then(r=>r||caches.match('./index.html')));
 else event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
