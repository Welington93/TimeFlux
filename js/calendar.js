
/* Aba calendário */
function renderCal(){
 const y=cur.getFullYear(),m=cur.getMonth();
 $('mt').textContent=cur.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
 const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
 const map={};S.events.forEach(e=>(map[e.date]=map[e.date]||[]).push(e));
 let h='';for(let i=0;i<first;i++)h+='<div></div>';
 for(let d=1;d<=days;d++){
  const s=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const es=map[s]||[];
  const dots=es.slice(0,4).map(e=>`<span class="w-1.5 h-1.5 rounded-full ${e.status==='feito'?'bg-emerald-400':e.branch==='main'?'bg-sky-400':'bg-amber-400'}"></span>`).join('');
  h+=`<button onclick="A('sel','${s}')" class="aspect-square rounded-lg border p-1 flex flex-col items-center justify-between text-xs ${s===sel?'border-sky-400 bg-sky-500/15':s===iso(new Date())?'border-sky-500/40 bg-slate-950':'border-slate-800 bg-slate-950 hover:border-slate-600'}"><span>${d}</span><span class="flex gap-0.5 h-2">${dots}</span></button>`;
 }
 $('grid').innerHTML=h;
 $('fd').value=sel;
 const cb=$('fb').value;
 $('fb').innerHTML=S.branches.map(b=>`<option value="${b.id}">${esc(b.title)}</option>`).join('');
 if(cb&&S.branches.some(b=>b.id===cb))$('fb').value=cb;
 $('dh').textContent='Eventos — '+lab(sel);
 const list=(map[sel]||[]).sort((a,b)=>a.time.localeCompare(b.time));
 $('dl').innerHTML=list.length?list.map(e=>`<div class="bg-slate-950 border border-slate-800 rounded-lg p-2 flex items-center gap-2 text-xs">
  <span class="text-slate-400 font-mono txt-shadow font-bold">${e.time}–${e.endTime||timePlus(e.time)}</span><span class="flex-1 txt-shadow ${e.status==='feito'?'line-through text-slate-500':''}">${esc(e.title)}</span>
  <button onclick="A('done','${e.id}')" class="text-emerald-400">✔</button><button onclick="A('delEvent','${e.id}')" class="text-slate-500 hover:text-rose-400">✕</button></div>`).join('')
  :'<p class="text-xs text-slate-500">Nenhum evento neste dia.</p>';
}


