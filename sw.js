/* Service Worker: cache dos arquivos estáticos (offline). Dados NÃO passam por aqui. */
const V='agenda-v1.2.0-teste3';
const CDN='https://cdn.tailwindcss.com/3.4.17';
const CORE=['./','index.html','manifest.json','config.js','css/styles.css','js/store.js','js/sync.js','js/app.js','js/actions.js','js/flow.js','js/calendar.js','js/goals.js','js/init.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(V);await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
 try{await c.put(CDN,await fetch(CDN,{mode:'no-cors'}))}catch(_){}
})())});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==V)await caches.delete(k);
 await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(u.origin!==location.origin&&r.url!==CDN)return;
 e.respondWith((async()=>{
  const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const res=await net;
  return res||(r.mode==='navigate'?c.match('index.html'):Response.error())})())});
