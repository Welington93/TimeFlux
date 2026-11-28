
/* Utilidades de UI, abas e render geral */
function toast(m){const t=$('toast');t.textContent=m;t.classList.remove('hidden');clearTimeout(window._t);window._t=setTimeout(()=>t.classList.add('hidden'),2800)}
const E=id=>S.events.find(e=>e.id===id);
const sorted=b=>S.events.filter(e=>e.branch===b).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));

function tab(t){
 ['flow','cal','goals'].forEach(k=>{$('v-'+k).classList.toggle('hidden',k!==t);
  $('t-'+k).className='px-3 py-1.5 rounded text-xs font-semibold '+(k===t?'bg-sky-500/20 text-sky-300':'text-slate-400')});
 R();
}
function R(){renderFlow();renderPend();renderCal();renderSheet();renderGoals();tickCd();save()}

/* Contagem regressiva ao vivo de cada evento (atualiza sem redesenhar) */
function cdFmt(e){
 if(e.status==='feito')return['✔ finalizado','#10b981'];
 if(e.status==='desviado')return['⚠ desviado','#f43f5e'];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!/^\d{1,2}:\d{2}$/.test(e.time))return['—','#94a3b8'];
 const start=new Date(e.date+'T'+e.time+':00'),end=new Date(e.date+'T'+(e.endTime||timePlus(e.time))+':00');
 if(isNaN(start)||isNaN(end))return['—','#94a3b8'];
 const now=Date.now(),a=start.getTime(),b=end.getTime();
 const fmt=(ms,prefix,color)=>{const s=Math.floor(Math.abs(ms)/1e3),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),p=n=>String(n).padStart(2,'0');return[prefix+(d?d+'d ':'')+((d||h)?p(h)+'h ':'')+p(m)+'m '+p(s%60)+'s',color]};
 if(now<a)return fmt(a-now,'⏳ ',now-a<36e5?'#f59e0b':'#38bdf8');
 if(now<=b)return fmt(b-now,'▶ ', '#38bdf8');
 return fmt(now-b,'🔴 atrasado ','#f43f5e');
}
function tickCd(){document.querySelectorAll('[data-cd]').forEach(el=>{const e=E(el.dataset.cd);if(!e)return;const[t,c]=cdFmt(e);el.textContent=t;if(el.dataset.svg)el.setAttribute('fill',c);else el.style.color=c})}
setInterval(tickCd,1000);

