/* Service worker de la Caja: abre la app aunque no haya internet y guarda lo que ya cargó. */
var V="caja-v21",SHELL=["./","index.html","config.js","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","fabiola-logo-cream.png","fabiola-logo-ink.png","fabiola-logo-lila.png","thumbs.jpg"];
var HOSTS=["www.gstatic.com","fonts.googleapis.com","fonts.gstatic.com","cdn.jsdelivr.net"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("caja-")===0&&k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url),same=u.origin===location.origin;
  if(!same&&HOSTS.indexOf(u.hostname)<0)return;
  if(same&&(r.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(new Promise(function(ok){
      var done=false;
      function cached(){return caches.match("index.html");}
      var tm=setTimeout(function(){cached().then(function(h){if(h&&!done){done=true;ok(h);}});},3000);
      fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(V).then(function(ca){ca.put("index.html",c);});}clearTimeout(tm);if(!done){done=true;ok(res);}}).catch(function(){clearTimeout(tm);if(!done){done=true;cached().then(function(h){ok(h||Response.error());});}});
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function(h){
    var f=fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque")){var c=res.clone();caches.open(V).then(function(ca){ca.put(r,c);});}return res;}).catch(function(){return h;});
    return h||f;
  }));
});

self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){if(l[i].url.indexOf("/caja-fabiola-151415/")>-1&&"focus" in l[i])return l[i].focus();}
    return self.clients.openWindow("/caja-fabiola-151415/");
  }));
});
