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
 if(e.status==='feito')return['✔ concluído','#10b981'];
 if(e.status==='desviado')return['⚠ desviado','#f43f5e'];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!/^\d{1,2}:\d{2}$/.test(e.time))return['—','#94a3b8'];
 const ini=new Date(e.date+'T'+e.time+':00'),now=Date.now(),a=ini-now;
 if(isNaN(a))return['—','#94a3b8'];
 const p=n=>String(n).padStart(2,'0');
 const fmt=ms=>{const s=Math.floor(Math.abs(ms)/1e3),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return(d?d+'d ':'')+((d||h)?p(h)+'h ':'')+p(m)+'m '+p(s%60)+'s'};
 /* Antes do início: falta quanto tempo */
 if(a>=0)return['⏳ '+fmt(a),a<36e5?'#f59e0b':'#38bdf8'];
 /* Com horário de fim: durante o evento mostra "termina em"; só fica atrasado depois do fim */
 if(/^\d{1,2}:\d{2}$/.test(e.end||'')){
  let fim=new Date(e.date+'T'+e.end+':00');if(fim<=ini)fim=new Date(fim.getTime()+864e5);
  const b=fim-now;
  return b>=0?['▶ termina em '+fmt(b),'#10b981']:['🔴 atrasado '+fmt(-b),'#f43f5e'];
 }
 return['🔴 atrasado '+fmt(-a),'#f43f5e'];
}
function tickCd(){document.querySelectorAll('[data-cd]').forEach(el=>{const e=E(el.dataset.cd);if(!e)return;const[t,c]=cdFmt(e);el.textContent=t;if(el.dataset.svg)el.setAttribute('fill',c);else el.style.color=c})}
setInterval(tickCd,1000);

/* Seletor de hora (Hora : Minuto) no lugar do relógio nativo do navegador.
   val = "HH:MM" ou ""; onch = texto do onchange; opt = true permite "--" (sem horário) */
function timeSel(val,onch,opt){
 const m=/^(\d{1,2}):(\d{2})$/.exec(val||''),h=m?m[1].padStart(2,'0'):'',mi=m?m[2]:'';
 const ops=(n,cur)=>(opt?`<option value=""${cur===''?' selected':''}>--</option>`:'')+Array.from({length:n},(_,i)=>{const v=String(i).padStart(2,'0');return`<option value="${v}"${v===cur?' selected':''}>${v}</option>`}).join('');
 const at=onch?` onchange="${onch}"`:'';
 return`<span class="inline-flex items-center gap-0.5"><select${at}>${ops(24,h)}</select>:<select${at}>${ops(60,mi)}</select></span>`;
}
/* Lê um seletor de hora e devolve "HH:MM" (ou "" se estiver em "--") */
function readTime(box){
 const[h,m]=box.querySelectorAll('select');
 return h.value===''?'':h.value+':'+(m.value||'00');
}
/* Ao mudar Hora ou Minuto na janela do evento */
function setTime(eid,k,el){
 const box=el.parentNode,[h,m]=box.querySelectorAll('select');
 if(h.value==='')m.value='';else if(m.value==='')m.value='00';
 field('ev',eid,k,0,readTime(box));
}
/* Formulário "Novo evento": o Fim nasce como início + 1 hora e acompanha o início,
   até você mexer no Fim por conta própria (ou escolher "--" para ficar sem fim) */
let feTouched=false;
function fillEnd(){
 $('feBox').innerHTML=timeSel(plus1h(readTime($('fhBox'))),'feTouched=true',true);
 feTouched=false;
}
function fillTimeForm(){
 $('fhBox').innerHTML=timeSel('09:00','if(!feTouched)fillEnd()',false);
 fillEnd();
}
fillTimeForm();
