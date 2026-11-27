/* Metas anuais/trimestrais e pontuação de ritmo */
let gY=new Date().getFullYear(),gP='all';
function gRange(g){const y=g.year,q=g.q;return q===0?[new Date(y,0,1),new Date(y+1,0,1)]:[new Date(y,(q-1)*3,1),new Date(y,q*3,1)]}
function gStat(g){
 const[a,b]=gRange(g),n=new Date(),exp=Math.min(1,Math.max(0,(n-a)/(b-a))),act=Math.min(1,g.cur/g.target);
 const pace=exp>0?act/exp:(act>0?2:1);
 const st=act>=1?['Meta batida 🏆','emerald']:exp===0?['Ainda não começou','slate']:pace>=1?['Chegando 🚀','emerald']:pace>=0.7?['Atenção ⚠','amber']:['Se afastando 📉','rose'];
 return{exp,act,pace,st,proj:exp>0.02?g.cur/exp:null,days:Math.max(0,Math.ceil((b-n)/864e5))};
}
const gName=g=>g.q===0?'Anual '+g.year:g.q+'º tri '+g.year;
function gAdd(ev){ev.preventDefault();
 S.goals.push({id:uid('g'),title:$('gt').value.trim(),year:+$('gy').value,q:+$('gq').value,target:+$('gg').value,unit:$('gu').value.trim(),cur:0,hist:[]});
 gY=+$('gy').value;$('gt').value='';$('gg').value='';toast('Meta criada');R()}
function gCheck(id){const g=S.goals.find(g=>g.id===id),v=parseFloat($('gv-'+id).value);
 if(isNaN(v)){toast('Digite o valor atual');return}
 g.cur=v;g.hist.push({d:iso(new Date()),v});toast('Progresso registrado');R()}
function gDel(id){S.goals=S.goals.filter(g=>g.id!==id);toast('Meta removida');R()}
function gTitle(id,v){S.goals.find(g=>g.id===id).title=v;save()}
function gSet(y,p){if(y!==null)gY+=y;if(p!==null)gP=p;R()}
function renderGoals(){
 $('gy').value=$('gy').value||gY;
 const list=S.goals.filter(g=>g.year===gY&&(gP==='all'||String(g.q)===gP));
 const ss=list.map(gStat).filter(s=>s.exp>0);
 const score=ss.length?Math.round(ss.reduce((t,s)=>t+Math.min(100,s.pace*100),0)/ss.length):null;
 const xp=S.events.reduce((t,e)=>t+(e.status==='feito'?10:0)+e.tasks.reduce((u,k)=>u+(k.done?2:0)+k.subs.filter(x=>x.done).length,0),0);
 const sc=score===null?'slate':score>=100?'emerald':score>=70?'amber':'rose';
 const pb=(v,l)=>`<button onclick="gSet(null,'${v}')" class="px-2.5 py-1 rounded text-xs ${gP===v?'bg-sky-500/20 text-sky-300':'text-slate-400 bg-slate-800'}">${l}</button>`;
 $('gTop').innerHTML=`<div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-4">
  <div class="text-center"><div class="text-4xl font-bold text-${sc}-400">${score===null?'—':score}</div><div class="text-[11px] text-slate-400">Pontuação de ritmo</div></div>
  <div class="text-center"><div class="text-2xl font-bold text-sky-300">${xp}</div><div class="text-[11px] text-slate-400">XP (eventos e tarefas)</div></div>
  <div class="flex-1 min-w-[200px] flex flex-col gap-2">
   <div class="flex items-center gap-1.5"><button onclick="gSet(-1,null)" class="px-2 py-1 rounded bg-slate-800 text-xs">‹</button><b class="text-sm">${gY}</b><button onclick="gSet(1,null)" class="px-2 py-1 rounded bg-slate-800 text-xs">›</button></div>
   <div class="flex flex-wrap gap-1">${pb('all','Todas')}${pb('0','Anual')}${pb('1','T1')}${pb('2','T2')}${pb('3','T3')}${pb('4','T4')}</div>
  </div></div>`;
 $('gList').innerHTML=list.length?list.map(g=>{
  const t=gStat(g),c=t.st[1],pct=Math.round(t.act*100);
  return `<div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
   <div class="flex items-center gap-2"><span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">${gName(g)}</span>
    <input class="ghost flex-1 min-w-0 font-bold text-white text-sm" value="${esc(g.title)}" onchange="gTitle('${g.id}',this.value)">
    <button onclick="gDel('${g.id}')" class="text-slate-500 hover:text-rose-400 text-xs">✕</button></div>
   <div class="flex justify-between text-xs"><span><b>${g.cur}</b> / ${g.target} ${esc(g.unit)} (${pct}%)</span><span class="px-2 py-0.5 rounded-full bg-${c}-500/15 text-${c}-300">${t.st[0]}</span></div>
   <div class="relative h-3 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-${c==='slate'?'sky':c}-500" style="width:${pct}%"></div>
    <div class="absolute top-0 h-full w-0.5 bg-white" style="left:${Math.round(t.exp*100)}%" title="Esperado"></div></div>
   <div class="text-[11px] text-slate-400">Esperado hoje: ${Math.round(t.exp*100)}% · ${t.days} dias restantes${t.proj!==null?` · No ritmo atual você chega a ${Math.round(t.proj*10)/10} ${esc(g.unit)}`:''}</div>
   <div class="flex gap-2"><input type="number" step="any" id="gv-${g.id}" placeholder="Valor atual" class="flex-1 min-w-0"><button onclick="gCheck('${g.id}')" class="px-3 rounded bg-sky-600 hover:bg-sky-500 text-xs font-bold">Registrar</button></div>
   ${g.hist.length?`<div class="text-[11px] text-slate-500">Últimos: ${g.hist.slice(-3).reverse().map(h=>h.d.slice(8)+'/'+h.d.slice(5,7)+' → '+h.v).join(' · ')}</div>`:''}
  </div>`}).join(''):'<p class="text-sm text-slate-500 border border-dashed border-slate-800 rounded-2xl p-6 text-center">Nenhuma meta neste filtro. Crie uma ao lado.</p>';
}
