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
function vistaPC(){ // botón 🖥/📱: ver como en la compu (zoom con dos dedos) o como celular
  if(!matchMedia('(pointer:coarse)').matches)return; var VK=KEY+'_pc', on;
  try{on=localStorage.getItem(VK)}catch(e){} on=on===null||on===undefined?(KEY==='rv_admin'):on==='1';
  var m=document.querySelector('meta[name=viewport]'), b=document.createElement('button'); b.id='bPc'; document.body.appendChild(b);
  var pon=function(){ m.setAttribute('content',on?'width=1280':'width=device-width,initial-scale=1,viewport-fit=cover'); b.textContent=on?'📱':'🖥'; b.title=on?'Ver como celular':'Ver como en la compu';
    var k=on?Math.max(1,1280/Math.min(screen.width,screen.height||screen.width)):1; b.style.transformOrigin='left bottom'; b.style.transform='scale('+k+')'; };
  b.onclick=function(){on=!on;try{localStorage.setItem(VK,on?'1':'0')}catch(e){};pon();}; pon(); }
function abrir(){ $('inst').hidden=true; $('splash').hidden=false; var f=$('fr');
  f.src=d.u+(C.p?'?p='+encodeURIComponent(d.p)+'&pwa=1':'?app=1&pwa=1'); var t0=Date.now(); f.onload=function(){setTimeout(function(){$('splash').hidden=true;f.style.display='block'},Math.max(300,2300-(Date.now()-t0)))};
  setTimeout(function(){$('splash').hidden=true;f.style.display='block'},6000); vistaPC(); }
if(!ok){$('splash').hidden=true;$('err').hidden=false;return;}
if(solo||!q.has('instalar')){abrir();return;}
// Pantalla para instalar
$('splash').hidden=true; $('inst').hidden=false; var ev=EV;
if(!$('flecha')){var fl=document.createElement('div');fl.id='flecha';fl.hidden=true;fl.innerHTML='<b>⬆</b><span>Toca <b>⋮</b> y luego<br><b>«Instalar app»</b></span>';document.body.appendChild(fl);}
function hay(e){ev=e;$('bInst').hidden=false;$('mOtro').hidden=true;$('flecha').hidden=true;} window.__rvBip=hay; if(ev)hay(ev);
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
if(ios)$('mIos').hidden=false; else setTimeout(function(){ if(!ev){$('mOtro').hidden=false;$('flecha').hidden=false;} },1500);
addEventListener('appinstalled',function(){$('bInst').hidden=true;$('mOtro').hidden=true;$('flecha').hidden=true;$('mOk').hidden=false;});
$('bInst').onclick=function(){ if(!ev)return; ev.prompt(); ev.userChoice.then(function(r){ if(r.outcome==='accepted'){$('bInst').hidden=true;$('mOk').hidden=false;} ev=null; }); };
$('bVer').onclick=abrir;
})();
