
/* Cache local + sincronização na nuvem (Supabase via REST). Local-first:
   o app sempre grava no aparelho; a nuvem é sincronizada em segundo plano. */
const Sync=(()=>{
 const C=window.APP_CONFIG||{},MK='agenda_meta_v1',SK='agenda_session_v1',COLS=['events','branches','goals'];
 const cfg=()=>!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&!/SEU-PROJETO|SUA_CHAVE/.test(C.SUPABASE_URL+C.SUPABASE_ANON_KEY));
 const ld=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
 let meta=ld(MK)||{rev:0,v:0,dirty:false,pristine:false,snap:{},tomb:{}},sess=ld(SK),ready=false,busy=false,tm=null;
 const sv=()=>{try{localStorage.setItem(MK,JSON.stringify(meta))}catch(e){}};
 const g=id=>document.getElementById(id);
 const MAP={local:['Modo local','slate'],saving:['Salvando…','amber'],synced:['Sincronizado','emerald'],offline:['Offline — salvo no aparelho','amber'],error:['Erro de rede — nova tentativa','rose'],login:['Entre para sincronizar','sky']};
 function status(k){const el=g('saved');if(el){el.textContent='● '+MAP[k][0];el.className='text-[11px] text-'+MAP[k][1]+'-400'}
  const b=g('acctBtn');if(b)b.textContent=sess?'Conta ✓':'Entrar'}
 const items=()=>COLS.flatMap(c=>S[c]||[]);
 const body=it=>{const{_u,...r}=it;return JSON.stringify(r)};
 const rebuild=()=>{meta.snap={};items().forEach(it=>meta.snap[it.id]=body(it))};
 const pack=()=>({events:S.events,branches:S.branches,goals:S.goals,tomb:meta.tomb});
 const sig=d=>COLS.flatMap(c=>(d[c]||[]).map(i=>i.id+':'+(i._u||0))).sort().join()+'|'+Object.keys(d.tomb||{}).sort().join();
 function stamp(){let ch=false;const now=Date.now(),seen=new Set();
  items().forEach(it=>{seen.add(it.id);const j=body(it);if(meta.snap[it.id]!==j){it._u=now;meta.snap[it.id]=j;ch=true}});
  Object.keys(meta.snap).forEach(id=>{if(!seen.has(id)){meta.tomb[id]=now;delete meta.snap[id];ch=true}});
  return ch}
 function merge(L,R,tl,tr){
  const tomb={},lim=Date.now()-90*864e5;
  [...Object.keys(tl),...Object.keys(tr)].forEach(k=>{const t=Math.max(tl[k]||0,tr[k]||0);if(t>lim)tomb[k]=t});
  const out={};
  COLS.forEach(c=>{const m=new Map();
   [...(R[c]||[]),...(L[c]||[])].forEach(it=>{const o=m.get(it.id);if(!o||(it._u||0)>=(o._u||0))m.set(it.id,it)});
   out[c]=[...m.values()].filter(it=>it.id==='main'||!(tomb[it.id]>(it._u||0)))});
  return{state:out,tomb}}
 function touch(){
  if(!ready||!stamp())return;
  meta.v++;meta.dirty=true;meta.pristine=false;sv();
  if(!cfg()){status('local');return}
  if(!sess){status('login');return}
  status(navigator.onLine?'saving':'offline');clearTimeout(tm);tm=setTimeout(run,1200)}
 async function req(path,o={},noUser){
  const h={apikey:C.SUPABASE_ANON_KEY,'Content-Type':'application/json'};
  if(sess&&!noUser)h.Authorization='Bearer '+sess.access_token;
  const r=await fetch(C.SUPABASE_URL+path,{...o,headers:{...h,...(o.headers||{})}});
  const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){const e=new Error(t||r.status);e.code=r.status;e.data=d;throw e}
  return d}
 function setSess(d){if(d&&d.access_token&&d.user){sess={access_token:d.access_token,refresh_token:d.refresh_token,exp:Date.now()+d.expires_in*1000-60000,uid:d.user.id,email:d.user.email};localStorage.setItem(SK,JSON.stringify(sess));return true}return false}
 async function fresh(){if(sess.exp>Date.now())return;
  try{if(!setSess(await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:sess.refresh_token})},true)))throw{code:401}}
  catch(e){if(e.code===400||e.code===403)e.code=401;throw e}}
 function rerender(){const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){setTimeout(rerender,2000);return}R()}
 async function run(){
  if(busy||!ready||!sess||!cfg())return;
  if(!navigator.onLine){status('offline');return}
  busy=true;
  try{
   await fresh();
   for(let i=0;i<4;i++){
    const rows=await req('/rest/v1/agenda_state?select=data,rev&user_id=eq.'+sess.uid);
    const rm=rows&&rows[0],v0=meta.v,rd=rm?(rm.data||{}):{};let changed=false;
    if(rm&&(rm.rev!==meta.rev||meta.dirty)){
     const hasR=COLS.some(c=>(rd[c]||[]).length);
     const m=meta.pristine&&hasR?{state:rd,tomb:rd.tomb||{}}:merge(S,rd,meta.tomb,rd.tomb||{});
     changed=sig(m.state)!==sig(S);
     COLS.forEach(c=>S[c]=m.state[c]||[]);meta.tomb=m.tomb;meta.pristine=false;rebuild();
     try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
    }
    let rev=rm?rm.rev:0;
    if(!rm||meta.dirty||sig(pack())!==sig(rd)){
     const bd={data:pack(),rev:rev+1};
     let res;
     if(rm)res=await req(`/rest/v1/agenda_state?user_id=eq.${sess.uid}&rev=eq.${rm.rev}`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({...bd,updated_at:new Date().toISOString()})});
     else res=await req('/rest/v1/agenda_state',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({user_id:sess.uid,...bd})}).catch(e=>{if(e.code===409)return[];throw e});
     if(!res||!res.length)continue;
     rev=res[0].rev;
    }
    meta.rev=rev;meta.dirty=meta.v!==v0;sv();
    status(meta.dirty?'saving':'synced');
    if(changed)rerender();
    if(meta.dirty)setTimeout(run,800);
    break;
   }
  }catch(e){
   if(e.code===401){sess=null;localStorage.removeItem(SK);status('login');toast('Sessão expirada. Entre novamente.')}
   else{status(navigator.onLine?'error':'offline');setTimeout(run,15000)}
  }finally{busy=false}
 }
 function info(m){g('authInfo').textContent=m}
 function openAuth(){g('auth').classList.remove('hidden');g('authOut').classList.toggle('hidden',!sess);
  info(!cfg()?'Configure o config.js com as chaves do Supabase para ativar a nuvem.':sess?'Conectado como '+sess.email:'Entre ou crie uma conta para sincronizar PC e celular.')}
 const closeAuth=()=>g('auth').classList.add('hidden');
 async function sign(kind){
  const email=g('authEmail').value.trim(),pw=g('authPass').value;
  if(!cfg())return info('Configure o config.js com as chaves do Supabase.');
  if(!email||pw.length<6)return info('Informe e-mail e senha (mínimo 6 caracteres).');
  try{
   const d=await req(kind==='up'?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:pw})},true);
   if(setSess(d)){g('authPass').value='';closeAuth();status('saving');toast('Conectado ✔');run()}
   else info('Conta criada. Confirme o e-mail e depois clique em Entrar.');
  }catch(e){info((e.data&&(e.data.msg||e.data.error_description))||'Falha de rede. Tente novamente.')}}
 async function signOut(){
  if(meta.dirty){await run()}
  if(meta.dirty)return info('Há alterações não sincronizadas. Conecte-se à internet e tente de novo.');
  localStorage.removeItem(K);localStorage.removeItem(MK);localStorage.removeItem(SK);location.reload()}
 function init(){
  if(!Object.keys(meta.snap).length){
   meta.pristine=window.__fresh===true;const t=meta.pristine?0:Date.now();
   items().forEach(it=>{if(it._u==null)it._u=t});rebuild();
   if(!meta.pristine&&(S.events.length||S.goals.length))meta.dirty=true;sv()}
  ready=true;
  addEventListener('online',()=>{status(sess?'saving':'local');run()});
  addEventListener('offline',()=>status('offline'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});
  setInterval(run,30000);
  status(!cfg()?'local':!sess?'login':navigator.onLine?(meta.dirty?'saving':'synced'):'offline');
  run()}
 return{init,touch,run,openAuth,closeAuth,signIn:()=>sign('in'),signUp:()=>sign('up'),signOut}
})();

