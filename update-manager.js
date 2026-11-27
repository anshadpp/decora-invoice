'use strict';
(()=>{
const VERSION='6.7.2', dialog=$('updateDialog'), status=$('updateStatus');
let reg, checking=false, waiting=null, target='', deferred='', approved=false, reloading=false;
const say=t=>status.textContent=t;
function workerVersion(w){return new Promise(resolve=>{const channel=new MessageChannel();const timer=setTimeout(()=>resolve(''),2000);channel.port1.onmessage=e=>{clearTimeout(timer);resolve(String(e.data));channel.port1.close()};w.postMessage({type:'GET_VERSION'},[channel.port2]);});}
async function offer(force=false){if(!reg?.waiting)return;const w=reg.waiting,v=await workerVersion(w);if(!v||v===VERSION||w!==reg.waiting)return;waiting=w;target=v;$('updateVersions').textContent=`V${VERSION} → V${v}`;say(`V${v} ready to install`);$('updateChanges').replaceChildren();try{const r=await fetch('./version.json',{cache:'no-store'});if(r.ok){const m=await r.json();if(m.version===v&&Array.isArray(m.changes))for(const t of m.changes){const li=document.createElement('li');li.textContent=String(t);$('updateChanges').append(li)}}}catch{}if((force||deferred!==v)&&!document.querySelector('dialog[open]'))dialog.showModal();}
async function check(force=false){if(!reg||checking)return;checking=true;try{await reg.update();await offer(force);if(!reg.waiting)say(reg.installing?'Downloading update…':'Up to date');}catch{say('Update check unavailable. Offline mode remains available.')}finally{checking=false}}
function watch(w){if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed')offer();if(w.state==='redundant')say('Update download failed. Try again later.');});}
$('laterUpdate').onclick=()=>{deferred=target;dialog.close()};dialog.addEventListener('cancel',()=>{deferred=target});
$('applyUpdate').onclick=()=>{if(!waiting||waiting!==reg.waiting){dialog.close();check(true);return}if(!store(draftKey,state)){$('updateError').textContent='Draft could not be saved. Export a backup before updating.';return}approved=true;$('applyUpdate').disabled=true;$('laterUpdate').disabled=true;$('updateError').textContent='Installing update…';waiting.postMessage({type:'ACTIVATE'});setTimeout(()=>{if(!reloading){approved=false;$('applyUpdate').disabled=false;$('laterUpdate').disabled=false;$('updateError').textContent='Update is taking longer than expected. Close and reopen when ready.'}},15000);};
$('checkUpdate').onclick=()=>{const settings=$('designerDialog');if(settings.open)settings.close();check(true)};
if(!('serviceWorker' in navigator)||location.protocol==='file:'){say('Updates require the hosted website.');return}
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(approved&&!reloading){reloading=true;location.reload()}else say('A new version is active. Save your draft and reopen DECORA.');});
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{reg=r;r.addEventListener('updatefound',()=>watch(r.installing));watch(r.installing);check();setInterval(check,300000);window.addEventListener('online',()=>check());document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});}).catch(()=>say('Offline setup unavailable.'));
})();
