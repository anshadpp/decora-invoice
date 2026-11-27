'use strict';
const mobileMedia=matchMedia('(max-width:900px)');
let mobileMode='edit', installPrompt=null;
const tabPositions={edit:0,preview:0,history:0};let restoring=false;
function rememberTabPosition(){if(mobileMedia.matches&&!restoring)tabPositions[mobileMode]=window.scrollY}
window.addEventListener('scroll',rememberTabPosition,{passive:true});
window.resetMobileScroll=function(){tabPositions.edit=tabPositions.preview=tabPositions.history=0};
window.mobileTab=function(tab){if(tab!==mobileMode)rememberTabPosition();mobileMode=tab;document.body.classList.remove('mobile-tab-edit','mobile-tab-preview','mobile-tab-history');document.body.classList.add('mobile-tab-'+tab);document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.tab===tab)));if(tab==='preview'){flushPreview();window.mobilePreview()}if(mobileMedia.matches){const target=tabPositions[tab]||0;restoring=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.scrollTo({top:Math.min(target,Math.max(0,document.documentElement.scrollHeight-innerHeight)),behavior:'instant'});restoring=false}))}};
window.mobilePreview=function(){const root=$('pages');const z=$('zoom').value;const available=Math.max(1,root.getBoundingClientRect().width||root.clientWidth||document.documentElement.clientWidth);const scale=z==='fit'?Math.min(1,Math.max(.2,(available-4)/794)):Number(z);root.style.setProperty('--zoom',scale);[...root.children].forEach((p,i)=>p.classList.toggle('mobile-current',i===currentPage));};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>mobileTab(b.dataset.tab));
const oldPageControls=pageControls;pageControls=function(){oldPageControls();window.mobilePreview()};
const oldGo=go;go=function(d){if(mobileMedia.matches){currentPage=Math.max(0,Math.min($('pages').children.length-1,currentPage+d));pageControls()}else oldGo(d)};
function responsive(){if(mobileMedia.matches){$('zoom').value='fit';mobileTab(mobileMode)}else{$('zoom').value='1';window.mobilePreview()}}mobileMedia.addEventListener('change',responsive);window.addEventListener('resize',()=>window.mobilePreview());if('ResizeObserver' in window)new ResizeObserver(()=>{if(mobileMedia.matches)window.mobilePreview()}).observe($('pages'));responsive();
$('mobileNew').onclick=()=>{$('new').click();window.resetMobileScroll();mobileTab('edit')};$('mobileSave').onclick=()=>{$('save').click()};$('mobileExport').onclick=()=>{$('exportDialog').showModal()};$('closeExport').onclick=()=>$('exportDialog').close();document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{$('exportDialog').close();$(b.dataset.action).click()});
new MutationObserver(()=>{document.querySelector('.mobile-status').textContent=$('status').textContent}).observe($('status'),{childList:true,subtree:true,characterData:true});
$('historySearch').oninput=()=>{const q=$('historySearch').value.toLowerCase();document.querySelectorAll('.history-row').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))};
let touchX=0,touchY=0;$('pages').addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY},{passive:true});$('pages').addEventListener('touchend',e=>{if(!mobileMedia.matches||$('zoom').value!=='fit')return;const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
$('sharePage').onclick=()=>{$('exportDialog').close();exportPages('shareSingle')};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});$('installApp').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else alert('To install DECORA, use your browser menu: Install app or Add to Home Screen. On iPhone, use Safari Share → Add to Home Screen.')};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline setup unavailable',e));

$("desktopInstall").onclick=()=>$("installApp").click();
$("fullPreview").onclick=async()=>{const area=document.querySelector(".preview-area");if(document.fullscreenElement){await document.exitFullscreen();return}if(area.requestFullscreen){try{await area.requestFullscreen()}catch{ $("status").textContent="Full-screen mode is unavailable in this browser."}}else $("status").textContent="Full-screen mode is unavailable in this browser."};
