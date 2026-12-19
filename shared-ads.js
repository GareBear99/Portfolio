/* Shared ad layer v1 (2026-12-18). One footer anchor for every Gary surface.
   Policy is fail-closed and comes from the script tag:
     data-surface="root|hub|gatorrent|admension|vallis|portfolio|slushai"
     data-adsense="allowed|forbidden"   (anything but "allowed" = forbidden)
     data-config="ad_config.json"       (optional; embedded defaults otherwise)
   This component NEVER injects a Google script and invents no slot IDs.
   On allowed surfaces, Google fill is whatever already exists on the page
   (Auto ads / existing slot); when config google_enabled is true and that
   script is present, the house footer yields so anchors never double up.
   On forbidden surfaces it only ever shows sponsor (ADMENSION) or house.
   Network adapter: stub only, disabled until written approval. */
(function(){
'use strict';
var script=document.currentScript;
var surface=(script&&script.getAttribute('data-surface'))||'unknown';
var adsenseAllowed=!!script&&script.getAttribute('data-adsense')==='allowed';
var cfgUrl=script&&script.getAttribute('data-config');
var CFG={google_enabled:false,network_enabled:false,
 footer:{height_px:80,show_after_seconds:10,reopen_after_close_seconds:120,rotation_seconds:30,z_index:9998},
 creatives:[{"id": "winter-sale", "text": "itch Winter Sale: 18 packs, all for $6.50 \u2014 ends Jan 5.", "url": "https://itch.io/s/233015/winter-sale-2026"}, {"id": "geometric-relic-ciphers", "text": "Geometric Relic Ciphers \u2014 $1 on itch.io.", "url": "https://garebearproductionz.itch.io/geometric-relic-ciphers"}, {"id": "void-relic-gate", "text": "Void Relic Gate \u2014 $2.50 on itch.io.", "url": "https://garebearproductionz.itch.io/void-relic-gate"}, {"id": "stone-throne", "text": "Stone Throne \u2014 free on itch.io.", "url": "https://garebearproductionz.itch.io/stone-throne"}, {"id": "hub-plugins", "text": "FreeEQ8 and more plugins at TizWildin Entertainment HUB.", "url": "https://garebear99.github.io/TizWildinEntertainmentHUB/"}, {"id": "gatorrent", "text": "Gatorrent pool: share 2% of verified bandwidth, earn eggs in-platform.", "url": "https://garebear99.github.io/Gatorrent/"}, {"id": "lucid", "text": "Lucid Terminal \u2014 synth-first platform, LuciferAI built in.", "url": "https://github.com/GareBear99/lucid-terminal"}]};
function applyConfig(c){
 if(!c||typeof c!=='object')return;
 if(typeof c.google_enabled==='boolean')CFG.google_enabled=c.google_enabled;
 if(c.footer)for(var k in CFG.footer)if(typeof c.footer[k]==='number')CFG.footer[k]=c.footer[k];
 if(Array.isArray(c.creatives)&&c.creatives.length&&c.creatives.every(function(x){return x&&x.text&&/^https:\/\//.test(x.url||'');}))CFG.creatives=c.creatives;
 // Surface policy in config can only tighten, never loosen, the tag policy.
 var s=c.surfaces&&c.surfaces[surface];
 if(s&&s.adsense!=='allowed')adsenseAllowed=false;
}
function googleOwnsAnchor(){
 if(!adsenseAllowed||!CFG.google_enabled)return false;
 return !!document.querySelector('script[src*="adsby'+'google"]');
}
function activeSponsor(){
 if(surface!=='admension')return null;
 try{
  var list=JSON.parse(localStorage.getItem('cfamm.sponsors')||'[]'),now=Date.now();
  var act=list.filter(function(x){return x&&now>=x.starts_at&&now<x.ends_at&&x.title&&/^https:\/\//.test(x.url||'');});
  if(!act.length)return null;
  act.sort(function(a,b){return a.starts_at-b.starts_at;});
  return act[Math.floor(now/30000)%act.length];
 }catch(e){return null;}
}
function currentCreative(){
 var sp=activeSponsor();
 if(sp)return{text:sp.title,url:sp.url,tag:'Sponsored'};
 var n=CFG.creatives.length,rot=CFG.footer.rotation_seconds*1000;
 return Object.assign({tag:'House'},CFG.creatives[Math.floor(Date.now()/rot)%n]);
}
function start(){
 if(document.getElementById('shared-ad-footer'))return;
 if(document.getElementById('gatorrent-footer-anchor'))return; // existing footer owns this page
 var style=document.createElement('style');
 style.textContent='#shared-ad-footer{position:fixed;left:0;right:0;bottom:0;height:'+CFG.footer.height_px+'px;z-index:'+CFG.footer.z_index+';background:rgba(12,12,18,.96);color:#eee;display:flex;align-items:center;justify-content:center;padding:10px 44px;box-sizing:border-box;font:14px system-ui,sans-serif;transform:translateY(100%);transition:transform .35s}#shared-ad-footer.saf-show{transform:translateY(0)}#shared-ad-footer a{color:#eee;text-decoration:none;text-align:center}#shared-ad-footer a:hover{text-decoration:underline}#shared-ad-footer .saf-tag{position:absolute;left:8px;bottom:4px;font-size:10px;opacity:.6}#shared-ad-footer .saf-x{position:absolute;right:8px;top:8px;width:24px;height:24px;background:none;border:0;color:#eee;cursor:pointer;font-size:16px}';
 document.head.appendChild(style);
 var bar=document.createElement('div');
 bar.id='shared-ad-footer';bar.setAttribute('role','complementary');bar.setAttribute('aria-label','Advertisement');
 bar.setAttribute('data-surface',surface);
 var link=document.createElement('a');link.target='_blank';link.rel='noopener';
 var tag=document.createElement('span');tag.className='saf-tag';
 var x=document.createElement('button');x.className='saf-x';x.textContent='\u00d7';x.setAttribute('aria-label','Close advertisement');
 bar.appendChild(link);bar.appendChild(tag);bar.appendChild(x);document.body.appendChild(bar);
 var closedUntil=0;
 function render(){
  if(googleOwnsAnchor()||Date.now()<closedUntil){bar.classList.remove('saf-show');return;}
  var c=currentCreative();link.textContent=c.text;link.href=c.url;tag.textContent=c.tag;
  bar.classList.add('saf-show');
 }
 x.onclick=function(){closedUntil=Date.now()+CFG.footer.reopen_after_close_seconds*1000;bar.classList.remove('saf-show');};
 setTimeout(function(){render();setInterval(render,1000);},CFG.footer.show_after_seconds*1000);
}
function boot(){
 if(cfgUrl&&window.fetch){
  fetch(cfgUrl).then(function(r){return r.ok?r.json():null;}).then(function(c){applyConfig(c);start();}).catch(start);
 }else start();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.SharedAds={surface:surface,adsenseAllowed:function(){return adsenseAllowed;},config:function(){return CFG;},currentCreative:currentCreative};
})();
