(function(){
var EV=null; addEventListener('beforeinstallprompt',function(e){e.preventDefault();EV=e;if(window.__rvBip)window.__rvBip(e);});
var C=window.RV, KEY=C.key, q=new URLSearchParams(location.search), d={};
try{d=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
if(q.get('u'))d.u=q.get('u'); if(q.get('p'))d.p=String(q.get('p')).split('|')[0];
try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}
var ok=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(d.u||'') && (!C.p || /^[a-z0-9]{8,40}$/.test(d.p||""));
var $=function(i){return document.getElementById(i)};
var solo=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(/iphone|ipad|ipod/i.test(navigator.userAgent)){var ml=document.querySelector('link[rel=manifest]');if(ml)ml.remove();} // en iPhone el ícono guarda tu enlace completo
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(function(){});
// ---------- Avisos al celular (Firebase). La configuración PÚBLICA la da tu código de Google; aquí no hay claves.
var IR=q.get('ir')||'', AVK=KEY+'_av';
function avSt(){var s={};try{s=JSON.parse(localStorage.getItem(AVK)||'{}')}catch(e){}return s;}
function avGuarda(s){try{localStorage.setItem(AVK,JSON.stringify(s))}catch(e){}}
function avEstado(){ if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))return 'no';
  var p=Notification.permission, s=avSt(); if(p==='denied')return 'bloq'; if(p==='granted'&&s.tok)return 'si';
  if(s.no&&Date.now()-s.no<7*864e5)return 'ahorano'; return 'pide'; }
function carga(src){return new Promise(function(ok,mal){var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=function(){mal(new Error('No cargó '+src))};document.head.appendChild(x);});}
var FB=null;
function fbListo(){ if(FB)return FB; var V='https://www.gstatic.com/firebasejs/10.12.2/';
  FB=fetch(d.u+'?fbcfg=1').then(function(r){return r.json()}).then(function(j){ if(!j||!j.ok)throw new Error('Firebase aún no está configurado en tu código de Google');
    return carga(V+'firebase-app-compat.js').then(function(){return carga(V+'firebase-messaging-compat.js')}).then(function(){
      if(!firebase.apps.length)firebase.initializeApp(j.cfg); return j.cfg; }); });
  FB.catch(function(){FB=null}); return FB; }
function avToken(){ return fbListo().then(function(cfg){ return navigator.serviceWorker.register('../sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(reg){
    return firebase.messaging().getToken({vapidKey:cfg.vapidKey,serviceWorkerRegistration:reg}); }); })
  .then(function(tok){ if(!tok)throw new Error('Sin token'); var s=avSt(); s.tok=tok; delete s.no; avGuarda(s); return tok; }); }
function avActivar(){ var p=('Notification' in window)?Notification.permission:'denied';
  var pide=p==='granted'?Promise.resolve('granted'):Notification.requestPermission();
  return Promise.resolve(pide).then(function(r){ if(r!=='granted')throw new Error(r==='denied'?'bloq':'sinpermiso'); return avToken(); }); }
function deGoogle(o){ return /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(o)||/^https:\/\/script\.google\.com$/.test(o); }
var AV_FR=null;
addEventListener('message',function(e){ var m=e.data; if(!m||!m.rv||!deGoogle(e.origin))return; var src=e.source; AV_FR=src;
  var manda=function(o){try{src.postMessage(o,'*')}catch(x){}};
  if(m.rv==='av?'){ var est=avEstado(), s=avSt(); manda({rv:'av',estado:est,tok:est==='si'?s.tok:'',ir:IR}); IR='';
    if(est==='si') avToken().then(function(t){ if(t!==s.tok)manda({rv:'avTok',tok:t}); }).catch(function(){}); }
  if(m.rv==='avOn') avActivar().then(function(t){manda({rv:'avTok',tok:t})}).catch(function(err){manda({rv:'avErr',msg:String(err&&err.message||err),estado:avEstado()})});
  if(m.rv==='avRenew'&&avEstado()==='si'){ var s4=avSt(); delete s4.tok; avGuarda(s4); // la nube dice que Google ya no acepta la llave: borrar la vieja y sacar una nueva
    fbListo().then(function(){return navigator.serviceWorker.register('../sw.js')}).then(function(){return navigator.serviceWorker.ready}).then(function(){return firebase.messaging().deleteToken()}).catch(function(){})
      .then(function(){return avToken()}).then(function(t){manda({rv:'avTok',tok:t})}).catch(function(err){manda({rv:'avErr',msg:String(err&&err.message||err),estado:avEstado()})}); }
  if(m.rv==='avNo'){ var s2=avSt(); s2.no=Date.now(); avGuarda(s2); manda({rv:'av',estado:avEstado()}); }
  if(m.rv==='avOff'){ var s3=avSt(), t3=s3.tok; delete s3.tok; s3.no=Date.now(); avGuarda(s3);
    if(t3&&window.firebase&&firebase.apps.length)try{firebase.messaging().deleteToken()}catch(x){} manda({rv:'avOffOk',tok:t3||'',estado:avEstado()}); }
});
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){ if(e.data&&e.data.rv==='ir'&&AV_FR)try{AV_FR.postMessage({rv:'ir',ir:e.data.ir},'*')}catch(x){} });
function vistaPC(){ // botón 🖥/📱: ver como en la compu (zoom con dos dedos) o como celular
  if(!matchMedia('(pointer:coarse)').matches)return; var VK=KEY+'_pc', on;
  try{on=localStorage.getItem(VK)}catch(e){} on=on===null||on===undefined?(KEY==='rv_admin'):on==='1';
  var m=document.querySelector('meta[name=viewport]'), b=document.createElement('button'); b.id='bPc'; document.body.appendChild(b);
  var pon=function(){ m.setAttribute('content',on?'width=1280':'width=device-width,initial-scale=1,viewport-fit=cover'); b.textContent=on?'📱':'🖥'; b.title=on?'Ver como celular':'Ver como en la compu';
    var k=on?Math.max(1,1280/Math.min(screen.width,screen.height||screen.width)):1; b.style.transformOrigin='left bottom'; b.style.transform='scale('+k+')'; document.documentElement.style.setProperty('--k',k); };
  b.onclick=function(){on=!on;try{localStorage.setItem(VK,on?'1':'0')}catch(e){};pon();}; pon(); }
function abrir(){ $('inst').hidden=true; $('splash').hidden=false; var f=$('fr');
  f.src=d.u+(C.p?'?p='+encodeURIComponent(d.p)+'&pwa=1':'?app=1&pwa=1'); var t0=Date.now(); f.onload=function(){setTimeout(function(){$('splash').hidden=true;f.style.display='block'},Math.max(300,3700-(Date.now()-t0)))};
  setTimeout(function(){$('splash').hidden=true;f.style.display='block'},7000); vistaPC(); }
if(!ok){$('splash').hidden=true;$('err').hidden=false;return;}
if(solo||!q.has('instalar')){abrir();return;}
// Pantalla para instalar
$('splash').hidden=true; $('inst').hidden=false; var ev=EV;
if(!$('flecha')){var fl=document.createElement('div');fl.id='flecha';fl.hidden=true;fl.innerHTML='<b>⬆</b><span>Toca <b>⋮</b> y luego<br><b>«Instalar app»</b></span>';document.body.appendChild(fl);}
function hay(e){ev=e;$('bInst').hidden=false;$('mOtro').hidden=true;$('flecha').hidden=true;} window.__rvBip=hay; if(ev)hay(ev);
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent), esp=null;
// Android: Chrome solo deja instalar después de que la persona toca la página y pasan unos segundos.
// Por eso el botón dorado sale desde el inicio: al tocarlo cuenta como "interacción" y en cuanto Chrome da permiso, queda listo para instalar.
if(ios)$('mIos').hidden=false; else { $('bInst').hidden=false;
  esp=setTimeout(function(){ if(!ev){$('mOtro').hidden=false;$('flecha').hidden=false;} },40000); }
function listo(){ $('bInst').disabled=false; $('bInst').textContent='✅ Listo · toca para instalar'; $('bInst').classList.add('ya'); }
var hay0=hay; hay=function(e){ hay0(e); clearTimeout(esp); if($('bInst').dataset.esperando)listo(); }; window.__rvBip=hay;
addEventListener('appinstalled',function(){$('bInst').hidden=true;$('mOtro').hidden=true;$('flecha').hidden=true;$('mOk').hidden=false;});
$('bInst').onclick=function(){ if(!ev){ var b=$('bInst'); if(b.dataset.esperando)return; b.dataset.esperando='1'; b.disabled=true; var n=30;
    b.textContent='⏳ Preparando la instalación… '+n; var it=setInterval(function(){ if(ev){clearInterval(it);listo();return;} n--; if(n<=0){clearInterval(it); b.textContent='📲 Instalar la app'; b.disabled=false; delete b.dataset.esperando; $('mOtro').hidden=false;$('flecha').hidden=false; return;} b.textContent='⏳ Preparando la instalación… '+n; },1000); return; }
  ev.prompt(); ev.userChoice.then(function(r){ if(r.outcome==='accepted'){$('bInst').hidden=true;$('mOk').hidden=false;} ev=null; }); };
$('bVer').onclick=abrir;
})();
