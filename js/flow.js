/* Mapa estilo Duolingo, painel do nó e pendentes */
function card(e,isMain){
 const done=e.tasks.filter(t=>t.done).length,tot=e.tasks.length,pct=tot?Math.round(done/tot*100):0;
 const bd=e.status==='feito'?'border-emerald-500/60':e.status==='desviado'?'border-rose-500/70 opacity-70':'border-slate-700';
 const tasks=e.tasks.map(t=>{
  const sd=t.subs.filter(s=>s.done).length;
  return `<div class="bg-slate-900 border border-slate-800 rounded-lg p-2 task-drag"
   draggable="true" ondragstart="dragTaskStart(event,'${e.id}','${t.id}')"
   ondragend="dragTaskEnd(event)" ondragover="dragTaskOver(event)"
   ondragleave="dragTaskLeave(event)" ondrop="dropTask(event,'${e.id}','${t.id}')">
   <div class="flex items-center gap-1.5">
    <input type="checkbox" ${t.done?'checked':''} onchange="A('togTask','${e.id}','${t.id}')">
    <input class="ghost flex-1 min-w-0 ${t.done?'line-through text-slate-500':''}" value="${esc(t.title)}" placeholder="Tarefa..." onchange="field('task','${e.id}','${t.id}',0,this.value)">
    <button onclick="A('delTask','${e.id}','${t.id}')" class="text-slate-500 hover:text-rose-400 text-xs">✕</button>
   </div>
   <div class="ml-5 mt-1 flex flex-col gap-1">
    ${t.subs.map(s=>`<div class="flex items-center gap-1.5">
      <input type="checkbox" ${s.done?'checked':''} onchange="A('togSub','${e.id}','${t.id}','${s.id}')">
      <input class="ghost flex-1 min-w-0 text-[11px] ${s.done?'line-through text-slate-500':''}" value="${esc(s.text)}" placeholder="Pequena atividade..." onchange="field('sub','${e.id}','${t.id}','${s.id}',this.value)">
      <button onclick="A('delSub','${e.id}','${t.id}','${s.id}')" class="text-slate-500 hover:text-rose-400 text-[10px]">✕</button></div>`).join('')}
    <button onclick="A('addSub','${e.id}','${t.id}')" class="text-[11px] text-sky-400 text-left">+ checklist ${t.subs.length?`(${sd}/${t.subs.length})`:''}</button>
   </div></div>`}).join('');
 return `<div class="w-full rounded-xl border-2 ${bd} bg-slate-950 p-3 flex flex-col gap-2 sheet-card">
  <div class="grid grid-cols-[1fr_1fr_1fr_auto] gap-1.5 items-center">
   <input type="date" value="${e.date}" onchange="field('ev','${e.id}','date',0,this.value)" class="min-w-0 txt-shadow font-bold">
   <input type="time" value="${e.time}" onchange="field('ev','${e.id}','time',0,this.value)" class="min-w-0 txt-shadow font-bold">
   <input type="time" value="${e.endTime||timePlus(e.time)}" onchange="field('ev','${e.id}','endTime',0,this.value)" class="min-w-0 txt-shadow font-bold" title="Horário de término">
   <button onclick="A('delEvent','${e.id}')" class="text-slate-500 hover:text-rose-400 px-1">✕</button>
  </div>
  <input class="ghost font-bold text-sm text-white txt-shadow ${e.status==='feito'?'line-through':''}" value="${esc(e.title)}" onchange="field('ev','${e.id}','title',0,this.value)">
  <div class="text-center text-lg font-mono font-bold txt-shadow" data-cd="${e.id}"></div>
  <div class="flex items-center justify-between text-[11px] text-slate-400"><span class="txt-shadow font-bold">${lab(e.date)}</span><span class="font-bold">${e.status==='desviado'?'⚠ desviado':e.status==='feito'?'✔ finalizado':''}</span></div>
  <div class="flex items-center gap-2 text-[11px] text-slate-400"><div class="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pct}%"></div></div>${done}/${tot} tarefas</div>
  <div class="flex flex-col gap-1.5 max-h-72 overflow-y-auto">${tasks||'<p class="text-[11px] text-slate-500 italic">Sem tarefas ainda.</p>'}</div>
  <button onclick="A('addTask','${e.id}')" class="text-xs text-sky-400 border border-dashed border-sky-500/40 rounded py-1">+ Tarefa</button>
  <div class="flex gap-2 pt-2 border-t border-slate-800">
   <button onclick="A('done','${e.id}')" class="flex-1 py-1.5 rounded text-xs font-semibold ${e.status==='feito'?'bg-emerald-600':'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'}">✔ Feito</button>
   <button onclick="A('imprev','${e.id}')" ${e.status==='desviado'?'disabled':''} class="flex-1 py-1.5 rounded text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 disabled:opacity-40">⚠ Imprevisto</button>
  </div></div>`;
}

let openId=null;
function openSheet(id){openId=id;renderSheet()}
function closeSheet(){openId=null;renderSheet()}
function layout(){
 const pos={},edges=[],seen=new Set(),ids=new Set(S.events.map(e=>e.id));
 const main=sorted('main'),lastMain=main.length?main[main.length-1].id:null,kids={};
 S.branches.forEach(b=>{if(b.id==='main'||!S.events.some(e=>e.branch===b.id))return;
  const f=ids.has(b.from)&&E(b.from).branch!==b.id?b.from:lastMain;if(f)(kids[f]=kids[f]||[]).push(b.id)});
 const offs=[0,38,56,38,0,-38,-56,-38];let maxLane=0;
 function lay(bid,lane,y0){
  let y=y0,prev=null,pm=[];
  if(seen.has(bid))return{end:y0,first:null,last:null};seen.add(bid);
  const evs=sorted(bid);
  evs.forEach(e=>{
   pos[e.id]={x:115+lane*175+offs[y%8],y};maxLane=Math.max(maxLane,lane);
   pm.forEach(f=>edges.push({a:f,b:e.id,br:true}));pm=[];
   if(prev)edges.push({a:prev,b:e.id,br:bid!=='main'});
   prev=e.id;y++;let end=y;
   (kids[e.id]||[]).forEach((c,k)=>{
    const r=lay(c,lane+1+k,y);if(!r.first)return;
    edges.push({a:e.id,b:r.first,br:true});pm.push(r.last);
    const nextMain=main.find(me=>(me.date+me.time)>(E(r.last).date+E(r.last).time));
    if(nextMain)edges.push({a:r.last,b:nextMain.id,br:true,reconnect:true});
    end=Math.max(end,r.end)
   });
   y=end});
  return{end:y,first:evs[0]&&evs[0].id,last:prev};
 }
 const r=lay('main',0,0);
 return{pos,edges,maxLane,end:r.end,lastMain};
}
function renderFlow(){
 const{pos,edges,maxLane,end,lastMain}=layout();
 const stepY=196,baseY=110;
 const W=230+175*maxLane,H=225+end*stepY,offs=[0,38,56,38,0,-38,-56,-38];
 const P=id=>pos[id]?({x:pos[id].x,y:baseY+pos[id].y*stepY}):({x:115,y:baseY});
 const cur=sorted('main').find(e=>e.status==='pendente');
 const curve=(a,b,c,d)=>`M${a} ${b+32} C${a} ${b+110},${c} ${d-110},${c} ${d-32}`;
 let g=edges.map(ed=>{const a=P(ed.a),b=P(ed.b);return `<path d="${curve(a.x,a.y,b.x,b.y)}" fill="none" stroke="${ed.reconnect?'#38bdf8':ed.br?'#f59e0b':'#38bdf8'}" stroke-width="${ed.reconnect?'4':'6'}" stroke-linecap="round" ${ed.reconnect?'stroke-dasharray="8 7"':ed.br?'stroke-dasharray="2 12"':'opacity=".6"'}/>`}).join('');
 const ex=115+offs[end%8],ey=baseY+end*stepY;
 if(lastMain){const a=P(lastMain);g+=`<path d="${curve(a.x,a.y,ex,ey)}" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".4"/>`}
 Object.keys(pos).forEach(id=>{
  const e=E(id),p=P(id),m=e.branch==='main';
  const isCur=cur&&cur.id===id;
  const col=e.status==='feito'?'#10b981':e.status==='desviado'?'#f43f5e':isCur?'#38bdf8':m?'#475569':'#f59e0b';
  const ic=e.status==='feito'?'✓':e.status==='desviado'?'⚠':isCur?'★':e.tasks.length?e.tasks.filter(t=>t.done).length+'/'+e.tasks.length:'•';
  const t=e.title.length>18?e.title.slice(0,17)+'…':e.title;
  g+=`<g onclick="openSheet('${id}')" style="cursor:pointer">
   ${isCur?`<circle class="pulse" cx="${p.x}" cy="${p.y}" r="40" fill="none" stroke="${col}" stroke-width="3"/>`:''}
   <circle cx="${p.x}" cy="${p.y+5}" r="30" fill="#000" opacity=".4"/>
   <circle cx="${p.x}" cy="${p.y}" r="30" fill="${col}" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
   <text x="${p.x}" y="${p.y+7}" text-anchor="middle" font-size="${ic.length>2?15:22}" font-weight="700" fill="#fff">${ic}</text>
   <text filter="url(#ts)" x="${p.x}" y="${p.y+52}" text-anchor="middle" font-size="12" font-weight="600" fill="#e2e8f0">${esc(t)}</text>
   <text filter="url(#ts)" x="${p.x}" y="${p.y+66}" text-anchor="middle" font-size="10" font-weight="700" fill="#e2e8f0">${esc(m?dayLabel(e.date):e.date.slice(8)+'/'+e.date.slice(5,7))}</text>
   <text filter="url(#ts)" x="${p.x}" y="${p.y+80}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#94a3b8">${esc(e.time)}–${esc(e.endTime||timePlus(e.time))}</text>
   <text filter="url(#ts)" x="${p.x}" y="${p.y+95}" text-anchor="middle" font-size="11" font-weight="700" data-cd="${id}" data-svg="1"></text></g>`});
 const mainEvents=sorted('main');
 [...new Set(mainEvents.map(e=>e.date))].forEach(d=>{
  const first=mainEvents.find(e=>e.date===d),p0=first&&P(first.id);
  if(p0)g+=`<text filter="url(#ts)" x="${p0.x}" y="${p0.y-50}" text-anchor="middle" font-size="11" font-weight="700" fill="#38bdf8">${esc(dayLabel(d))}</text>`;
 });
 const startX=115,startY=28;
 g+=`<g><circle cx="${startX}" cy="${startY}" r="24" fill="#0b1220" stroke="#10b981" stroke-width="3"/><text x="${startX}" y="${startY+4}" text-anchor="middle" font-size="10" font-weight="700" fill="#10b981">ACORDAR</text><text filter="url(#ts)" x="${startX}" y="${startY+42}" text-anchor="middle" font-size="10" font-weight="700" fill="#e2e8f0">Início do dia</text></g>`;
 if(mainEvents.length){const p0=P(mainEvents[0].id);g+=`<path d="M${startX} ${startY+24} L${p0.x} ${p0.y-32}" fill="none" stroke="#38bdf8" stroke-width="4" opacity=".5"/>`}
 g+=`<g onclick="A('addEvent','main')" style="cursor:pointer"><circle cx="${ex}" cy="${ey}" r="28" fill="#0b1220" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 5"/><text x="${ex}" y="${ey+9}" text-anchor="middle" font-size="28" fill="#38bdf8">+</text></g>`;
 g+=`<g><circle cx="${ex}" cy="${ey+96}" r="24" fill="#0b1220" stroke="#f59e0b" stroke-width="3"/><text x="${ex}" y="${ey+100}" text-anchor="middle" font-size="10" font-weight="700" fill="#f59e0b">DORMIR</text><text filter="url(#ts)" x="${ex}" y="${ey+138}" text-anchor="middle" font-size="10" font-weight="700" fill="#e2e8f0">Fim do dia</text></g>`;
 $('flow').innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin:0 auto"><defs><filter id="ts" x="-25%" y="-40%" width="150%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/><feOffset dy="1.5"/><feComponentTransfer><feFuncA type="linear" slope=".9"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${g}</svg>`;
}
function renderSheet(){
 const e=openId&&E(openId),s=$('sheet');
 if(!e){s.classList.add('hidden');return}
 s.classList.remove('hidden');
 const b=S.branches.find(b=>b.id===e.branch)||{id:'main',title:''};
 $('sheetBody').innerHTML=`<input class="ghost text-[11px] text-amber-300 w-2/3 mb-1" value="${esc(b.title)}" onchange="branchTitle('${b.id}',this.value)" title="Nome da linha">`+card(e)+
 `<div class="sheet-actions text-xs mt-2"><button onclick="A('addEvent','${e.branch}')" class="rounded bg-slate-800 border border-slate-700">+ Evento nesta linha</button>${e.branch!=='main'?`<button onclick="A('delBranch','${e.branch}')" class="rounded bg-rose-950 text-rose-300 border border-rose-800">Podar ramificação</button>`:''}</div>`;
}
function renderPend(){
 const p=S.events.filter(e=>e.status==='desviado');
 $('pc').textContent=p.length;
 $('pend').innerHTML=p.length?p.map(e=>`<div class="rounded-xl bg-slate-950 border border-rose-500/30 p-3 flex flex-col gap-2">
  <div class="flex justify-between gap-2"><div><span class="text-[10px] text-rose-400 txt-shadow">${lab(e.date)} ${e.time}</span><h4 class="text-xs font-bold txt-shadow">${esc(e.title)}</h4></div><button onclick="A('discard','${e.id}')" class="text-slate-500 hover:text-rose-400 text-xs">✕</button></div>
  <input type="date" id="rd-${e.id}" value="${plus(1)}">
  <button onclick="A('resched','${e.id}')" class="py-1.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[11px] font-semibold">↩ Reagendar na Principal</button></div>`).join('')
  :'<p class="text-xs text-slate-500 text-center border border-dashed border-slate-800 rounded-xl p-5">Nenhum pendente. Linha estável.</p>';
}
