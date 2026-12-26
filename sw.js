/* Service worker de Fabiola Cotillón: la página abre aunque falle la conexión y las fotos se guardan al verlas. */
try{importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");}catch(e){}
var PC=0,V="fabiola-v635",IM="fabiola-img-4",SHELL=["./","index.html","404.html","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k!==IM;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.indexOf("/video/")===0)return; // el video va directo, sin caché (Safari pide por tramos)
  if(u.pathname.indexOf("/p/")===0)return; // páginas para compartir (vista previa en WhatsApp)
  if(u.pathname.indexOf("/herramienta")===0)return;
  if(u.pathname.indexOf("/editor-videos")===0)return; // el editor de videos es otra app: no pasa por el caché del catálogo
  if(u.pathname.indexOf("/caja-fabiola-151415")===0)return; // la app de caja tiene su propio service worker y su propia app instalable // la herramienta de carga no pasa por el caché del sitio
  if(r.mode==="navigate"||u.pathname.endsWith("/index.html")){
    e.respondWith(new Promise(function(ok){
      var done=false;
      function cached(){return caches.match("index.html");}
      var tm=setTimeout(function(){cached().then(function(h){if(h&&!done){done=true;ok(h);}});},400);
      fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(function(res){var c=res.clone();caches.open(V).then(function(ca){ca.put("index.html",c);});clearTimeout(tm);if(!done){done=true;ok(res);}}).catch(function(){clearTimeout(tm);if(!done){done=true;cached().then(function(h){ok(h||Response.error());});}});
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function(h){
    if(h)return h;
    return fetch(r).then(function(res){if(res&&res.ok){var c=res.clone(),isI=u.pathname.indexOf("/img/")>-1;caches.open(isI?IM:V).then(function(ca){ca.put(r,c).then(function(){return (isI&&++PC%40===0)?ca.keys():[];}).then(function(ks){if(ks.length>900){ks.filter(function(k){return k.url.indexOf("/img/hd/")>-1;}).slice(0,ks.length-900).forEach(function(k){ca.delete(k);});}});});}return res;});
  }));
});
