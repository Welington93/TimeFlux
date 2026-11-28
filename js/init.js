
/* Inicialização, Service Worker, aviso de atualização e instalação */
tab('flow');
Sync.init();
let reloadOnChange=false;
function showUpd(w){$('updBar').classList.remove('hidden');$('updBtn').onclick=()=>{reloadOnChange=true;w.postMessage({type:'SKIP_WAITING'})}}
if('serviceWorker' in navigator){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
  if(r.waiting&&navigator.serviceWorker.controller)showUpd(r.waiting);
  r.addEventListener('updatefound',()=>{const n=r.installing;if(n)n.addEventListener('statechange',()=>{if(n.state==='installed'&&navigator.serviceWorker.controller)showUpd(n)})});
  const chk=()=>r.update().catch(()=>{});
  setInterval(chk,30*60*1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});
 }).catch(()=>{}));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloadOnChange)location.reload()});
}
let dip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('instBtn').classList.remove('hidden')});
function installApp(){if(!dip)return;dip.prompt();dip.userChoice.finally(()=>{dip=null;$('instBtn').classList.add('hidden')})}
addEventListener('appinstalled',()=>$('instBtn').classList.add('hidden'));
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(ios&&!standalone&&!localStorage.getItem('iosTipOff'))$('iosTip').classList.remove('hidden');

