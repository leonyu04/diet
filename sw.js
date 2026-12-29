// 沒網路也能打開：頁面先抓最新的，4 秒內抓不到就用上次存的；字體和圖示用存好的
const C='diet-v2',SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('diet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const keep=res=>{if(res.ok){const y=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r.mode==='navigate'?'./':r,y)))}return res};
  if(r.mode==='navigate'){e.respondWith((async()=>{const old=await caches.match('./'),net=fetch(r,{cache:'no-cache'}).then(keep);if(!old)return net;net.catch(()=>{});return Promise.race([net,new Promise(y=>setTimeout(()=>y(old),4000))]).catch(()=>old)})());return}
  if(u.origin===location.origin&&/\.(png|webmanifest)$/.test(u.pathname)||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))
    e.respondWith(caches.match(r).then(o=>o||fetch(r).then(keep)));
});
