
/* Estado, helpers de data/ids e cache local (localStorage) */
const K='agenda_v4';
const $=i=>document.getElementById(i);
const uid=p=>p+Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const timePlus=(h,mins=60)=>{const [hh,mm]=String(h||'09:00').split(':').map(Number),d=new Date(2000,0,1,hh||0,mm||0);d.setMinutes(d.getMinutes()+mins);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const lab=s=>{const[y,m,d]=s.split('-').map(Number);return['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date(y,m-1,d).getDay()]+' '+String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0')+(s===iso(new Date())?' • Hoje':'')};
const dayLabel=s=>{const[y,m,d]=s.split('-').map(Number);return['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date(y,m-1,d).getDay()]+' '+String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0')};
const mk=(t,d,h,b='main',tasks=[])=>({id:uid('e'),title:t,date:d,time:h,endTime:timePlus(h),branch:b,status:'pendente',tasks:tasks.map(x=>({id:uid('t'),title:x,done:false,subs:[]}))});
function def(){return{goals:[],branches:[{id:'main',title:'Linha Principal',origin:''}],events:[
 mk('Bloco de foco profundo',plus(0),'09:00','main',['Organizar prioridades','Entrega técnica']),
 mk('Revisão e comunicação',plus(0),'15:00','main',['Responder e-mails']),
 mk('Desenvolvimento do projeto',plus(1),'10:00'),
 mk('Estudo e pesquisa',plus(2),'14:00'),
 mk('Treino',plus(3),'18:00')]}}
window.__fresh=!localStorage.getItem(K);
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!S.branches)S=def();
if(!S.goals)S.goals=[];
S.events.forEach(e=>{
 if(!e.endTime)e.endTime=timePlus(e.time,60);
 e.tasks.forEach(t=>t.subs=t.subs||[]);
});
let cur=new Date(),sel=iso(new Date());

function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}Sync.touch()}

