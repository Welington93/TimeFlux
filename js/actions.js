
/* Ações: eventos, tarefas, checklist, imprevisto, backup */
function A(a,x,y,z){
 const ev=typeof x==='string'?E(x):null;
 const tk=ev&&y?ev.tasks.find(t=>t.id===y):null;
 switch(a){
  case 'newBranch':{const id=uid('b');S.branches.push({id,title:'Ramificação alternativa #'+S.branches.length,origin:'Criada manualmente'});S.events.push(mk('Plano alternativo',iso(new Date()),'10:00',id));toast('Ramificação criada');break}
  case 'delBranch':S.branches=S.branches.filter(b=>b.id!==x);S.events=S.events.filter(e=>e.branch!==x);openId=null;toast('Ramificação podada');break;
  case 'addEvent':{const b=S.events.filter(e=>e.branch===x);const last=b[b.length-1];const ne=mk('Novo evento',last?last.date:iso(new Date()),'09:00',x);S.events.push(ne);openId=ne.id;break}
  case 'delEvent':S.events=S.events.filter(e=>e.id!==x);if(openId===x)openId=null;toast('Evento removido');break;
  case 'done':ev.status=ev.status==='feito'?'pendente':'feito';if(ev.status==='feito')toast('Evento concluído ✔');break;
  case 'imprev':imprevisto(ev);break;
  case 'addTask':ev.tasks.push({id:uid('t'),title:'',done:false,subs:[]});break;
  case 'togTask':tk.done=!tk.done;tk.subs.forEach(s=>s.done=tk.done);break;
  case 'delTask':ev.tasks=ev.tasks.filter(t=>t.id!==y);break;
  case 'moveTask':{
   const from=ev.tasks.findIndex(t=>t.id===y),to=ev.tasks.findIndex(t=>t.id===z);
   if(from>=0&&to>=0&&from!==to){const [m]=ev.tasks.splice(from,1);ev.tasks.splice(to,0,m)}
   break;
  }
  case 'addSub':tk.subs.push({id:uid('s'),text:'',done:false});break;
  case 'togSub':{const s=tk.subs.find(s=>s.id===z);s.done=!s.done;tk.done=tk.subs.length>0&&tk.subs.every(s=>s.done);break}
  case 'delSub':tk.subs=tk.subs.filter(s=>s.id!==z);break;
  case 'resched':{const d=$('rd-'+x).value||iso(new Date());ev.date=d;ev.branch='main';ev.status='pendente';toast('Reagendado na linha principal');break}
  case 'discard':S.events=S.events.filter(e=>e.id!==x);openId=null;break;
  case 'mon':cur=new Date(cur.getFullYear(),cur.getMonth()+x,1);break;
  case 'today':cur=new Date();sel=iso(cur);break;
  case 'sel':sel=x;break;
  case 'addForm':{x.preventDefault();const lines=$('ftasks').value.split('\n').map(s=>s.trim()).filter(Boolean);
   const e=mk($('ft').value.trim(),$('fd').value,$('fh').value,$('fb').value,lines);e.endTime=$('feh').value||timePlus(e.time);S.events.push(e);sel=e.date;cur=new Date(e.date+'T00:00:00');$('ft').value='';$('ftasks').value='';toast('Evento adicionado');break}
 }
 R();
}

function imprevisto(ev){
 ev.status='desviado';
 const id=uid('b');
 S.branches.push({id,from:ev.id,title:'Desvio: '+ev.title,origin:'Origem: '+lab(ev.date)+' '+ev.time});
 const copy=mk('Recuperar: '+ev.title,ev.date,ev.time,id);
 copy.tasks=ev.tasks.map(t=>({id:uid('t'),title:t.title,done:t.done,subs:t.subs.map(s=>({id:uid('s'),text:s.text,done:s.done}))}));
 S.events.push(copy,mk('Estabilizar cronograma',ev.date,'23:00',id,['Definir novo prazo']));
 toast('⚠ Imprevisto: nova linha do tempo aberta');
}

let dragTaskId=null;
function dragTaskStart(event,eid,tid){dragTaskId=tid;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',tid);event.currentTarget.classList.add('opacity-50')}
function dragTaskEnd(event){event.currentTarget.classList.remove('opacity-50');dragTaskId=null}
function dragTaskOver(event){event.preventDefault();event.currentTarget.classList.add('task-drop')}
function dragTaskLeave(event){event.currentTarget.classList.remove('task-drop')}
function dropTask(event,eid,targetTid){event.preventDefault();const tid=dragTaskId||event.dataTransfer.getData('text/plain');if(tid&&tid!==targetTid)A('moveTask',eid,tid,targetTid);event.currentTarget.classList.remove('task-drop')}

function field(kind,eid,tid,sid,val){
 const e=E(eid);if(!e)return;
 if(kind==='ev')e[tid]=val;
 if(kind==='task'){const t=e.tasks.find(t=>t.id===tid);t.title=val}
 if(kind==='sub'){const t=e.tasks.find(t=>t.id===tid);t.subs.find(s=>s.id===sid).text=val}
 save();if(kind==='ev'&&(tid==='date'||tid==='time'||tid==='endTime'))R();
}
function branchTitle(id,v){S.branches.find(b=>b.id===id).title=v;save()}


