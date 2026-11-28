
/* Metas anuais, mensais e semanais (trimestrais antigas continuam aparecendo), pontuação de ritmo e superávit */
let gY=new Date().getFullYear(),gP='all';
const gMon=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const gC={emerald:'#10b981',amber:'#f59e0b',rose:'#f43f5e',slate:'#0ea5e9',yellow:'#facc15'};
const r2=n=>Math.round(n*100)/100;
const gDm=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
/* Semana de segunda a domingo que contém a data informada */
function gWeek(s){const t=gDm(s),k=(t.getDay()+6)%7,a=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);return[a,new Date(a.getFullYear(),a.getMonth(),a.getDate()+7)]}
/* q: 0 anual · 1-4 trimestral (antigas) · 5 mensal · 6 semanal */
function gRange(g){const y=g.year,q=g.q;
 if(q===0)return[new Date(y,0,1),new Date(y+1,0,1)];
 if(q===5)return[new Date(y,g.m||0,1),new Date(y,(g.m||0)+1,1)];
 if(q===6)return gWeek(g.d||iso(new Date()));
 return[new Date(y,(q-1)*3,1),new Date(y,q*3,1)]}
function gStat(g){
 const[a,b]=gRange(g),n=new Date(),exp=Math.min(1,Math.max(0,(n-a)/(b-a))),act=Math.max(0,g.cur/g.target);
 const pace=exp>0?act/exp:(act>0?2:1);
 const st=act>=1?['Meta batida 🏆','yellow']:exp===0?['Ainda não começou','slate']:pace>=1?['Chegando 🚀','emerald']:pace>=0.7?['Atenção ⚠','amber']:['Se afastando 📉','rose'];
 return{exp,act,pace,st,over:Math.max(0,g.cur-g.target),proj:exp>0.02?g.cur/exp:null,days:Math.max(0,Math.ceil((b-n)/864e5))};
}
const gName=g=>{
 if(g.q===0)return'Anual '+g.year;
 if(g.q===5)return gMon[g.m||0]+' '+g.year;
 if(g.q===6){const[a,b]=gRange(g),e=new Date(b-864e5),f=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');return'Sem '+f(a)+'–'+f(e)}
 return g.q+'º tri '+g.year};
/* Mostra só os campos certos conforme o tipo de meta */
function gForm(){const q=$('gq').value;
 $('gy').classList.toggle('hidden',q==='6');$('gy').required=q!=='6';
 $('gd').classList.toggle('hidden',q!=='6');$('gd').required=q==='6';
 $('gm').classList.toggle('hidden',q!=='5')}
function gAdd(ev){ev.preventDefault();
 const q=+$('gq').value,o={id:uid('g'),title:$('gt').value.trim(),q,target:+$('gg').value,unit:$('gu').value.trim(),cur:0,hist:[]};
 if(q===6){const d=$('gd').value||iso(new Date());o.d=d;o.year=gWeek(d)[0].getFullYear()}
 else{o.year=+$('gy').value;if(q===5)o.m=+$('gm').value}
 S.goals.push(o);gY=o.year;gP='all';$('gt').value='';$('gg').value='';toast('Meta criada');R()}
/* Somar ao total (acumulativo) */
function gInc(id){const g=S.goals.find(g=>g.id===id),v=parseFloat($('gv-'+id).value);
 if(isNaN(v)){toast('Digite quanto somar');return}
 g.cur=Math.round((g.cur+v)*1e6)/1e6;g.hist.push({d:iso(new Date()),v:g.cur,a:v});toast('Somado ao total');R()}
/* Corrigir o total (substitui o valor) */
function gCheck(id){const g=S.goals.find(g=>g.id===id),v=parseFloat($('gv-'+id).value);
 if(isNaN(v)){toast('Digite o total correto');return}
 g.cur=v;g.hist.push({d:iso(new Date()),v});toast('Total corrigido');R()}
function gDel(id){S.goals=S.goals.filter(g=>g.id!==id);toast('Meta removida');R()}
function gTitle(id,v){S.goals.find(g=>g.id===id).title=v;save()}
function gSet(y,p){if(y!==null)gY+=y;if(p!==null)gP=p;R()}
function renderGoals(){
 $('gy').value=$('gy').value||gY;
 if(!$('gd').value)$('gd').value=iso(new Date());
 if(!$('gm').dataset.i){$('gm').value=new Date().getMonth();$('gm').dataset.i=1}
 gForm();
 const inP=g=>gP==='all'||(gP==='legacy'?g.q>=1&&g.q<=4:String(g.q)===gP);
 const list=S.goals.filter(g=>g.year===gY&&inP(g));
 const hasLegacy=S.goals.some(g=>g.year===gY&&g.q>=1&&g.q<=4);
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
   <div class="flex flex-wrap gap-1">${pb('all','Todas')}${pb('0','Anual')}${pb('5','Mensal')}${pb('6','Semanal')}${hasLegacy?pb('legacy','Trimestral'):''}</div>
  </div></div>`;
 $('gList').innerHTML=list.length?list.map(g=>{
  const t=gStat(g),c=t.st[1],pct=Math.round(t.act*100);
  /* A barra passa a medir até o valor real: o que passa de 100% aparece em roxo */
  const sc2=Math.max(1,t.act),base=Math.min(t.act,1)/sc2*100,ov=t.act>1?(t.act-1)/sc2*100:0;
  const bc=t.act>=1?gC.yellow:gC[c];
  return `<div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
   <div class="flex items-center gap-2"><span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">${gName(g)}</span>
    <input class="ghost flex-1 min-w-0 font-bold text-white text-sm" value="${esc(g.title)}" onchange="gTitle('${g.id}',this.value)">
    <button onclick="gDel('${g.id}')" class="text-slate-500 hover:text-rose-400 text-xs">✕</button></div>
   <div class="flex justify-between text-xs"><span><b>${r2(g.cur)}</b> / ${g.target} ${esc(g.unit)} (${pct}%)</span><span class="px-2 py-0.5 rounded-full bg-${c}-500/15 text-${c}-300">${t.st[0]}</span></div>
   <div class="relative h-3 bg-slate-800 rounded-full overflow-hidden flex">
    <div style="height:100%;width:${base}%;background:${bc};transition:width .25s"></div>
    ${ov?`<div style="height:100%;width:${ov}%;background:#a855f7;transition:width .25s"></div><div class="absolute top-0 h-full w-0.5 bg-white/80" style="left:${base}%" title="Meta (100%)"></div>`:''}
    <div class="absolute top-0 h-full w-0.5 bg-white" style="left:${t.exp*100/sc2}%" title="Esperado"></div></div>
   ${t.over>0?`<div class="text-xs font-semibold" style="color:#c084fc">⬆ Superávit: +${r2(t.over)} ${esc(g.unit)} acima da meta (+${Math.round((t.act-1)*100)}%)</div>`:''}
   <div class="text-[11px] text-slate-400">Esperado hoje: ${Math.round(t.exp*100)}% · ${t.days} dias restantes${t.proj!==null?` · No ritmo atual você chega a ${Math.round(t.proj*10)/10} ${esc(g.unit)}`:''}</div>
   <div class="flex gap-2"><input type="number" step="any" id="gv-${g.id}" placeholder="Valor (use - para tirar)" class="flex-1 min-w-0"><button onclick="gInc('${g.id}')" class="px-3 rounded bg-sky-600 hover:bg-sky-500 text-xs font-bold">+ Somar</button><button onclick="gCheck('${g.id}')" class="px-2 rounded bg-slate-800 border border-slate-700 text-[11px]" title="Substitui o total pelo valor digitado">Corrigir total</button></div>
   ${g.hist.length?`<div class="text-[11px] text-slate-500">Últimos: ${g.hist.slice(-3).reverse().map(h=>h.d.slice(8)+'/'+h.d.slice(5,7)+' → '+(h.a!=null?(h.a>0?'+':'')+r2(h.a)+' = '+r2(h.v):r2(h.v))).join(' · ')}</div>`:''}
  </div>`}).join(''):'<p class="text-sm text-slate-500 border border-dashed border-slate-800 rounded-2xl p-6 text-center">Nenhuma meta neste filtro. Crie uma ao lado.</p>';
}

