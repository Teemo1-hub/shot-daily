'use strict';
const prefix='shot-daily-app-shell-';
const cacheName=prefix+'v18';
const appFiles=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-192.png','./maskable-512.png','./apple-touch-icon.png'];
const appUrls=new Set(appFiles.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(appFiles.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(name=>name.startsWith(prefix)&&name!==cacheName).map(name=>caches.delete(name)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll({type:'window'})).then(list=>Promise.all(list.map(c=>{try{return c.navigate(c.url);}catch(e){return null;}}))));});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&url.href.startsWith(self.registration.scope)){
  event.respondWith(fetch(req).then(response=>response.ok?response:caches.open(cacheName).then(c=>c.match('./index.html'))).catch(()=>caches.open(cacheName).then(c=>c.match('./index.html'))));
 }else if(appUrls.has(url.href)){
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(req)).then(cached=>cached||fetch(req)));
 }
});