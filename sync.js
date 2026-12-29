(function(){
const COLS={patients:[()=>db.patients,v=>db.patients=v],queue:[()=>db.queue,v=>db.queue=v],appointments:[()=>db.appts,v=>db.appts=v],visits:[()=>db.visits,v=>db.visits=v],prescriptions:[()=>db.rx,v=>db.rx=v],labs:[()=>db.labs,v=>db.labs=v]};
const FIN=['visitFees','pays','exps'];
const NURSE=['patients','queue','appointments','visits'];
let base=null,started=null,unsub=[],known={};
fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
const doc=()=>userRole==='doctor';
const fail=e=>toast('تعذرت المزامنة: '+(e.code||e.message));
const key=x=>String(x.id||x.visitId||btoa(unescape(encodeURIComponent(JSON.stringify(x)))).slice(-40).replace(/\//g,'_'));
function local(){
  const m={};
  for(const c in COLS)if(doc()||NURSE.includes(c))for(const x of COLS[c][0]()||[])m[c+'/'+key(x)]=x;
  if(doc()){
    for(const t of FIN)for(const x of db.finance[t]||[])m['finance/'+t+'~'+key(x)]={...x,_t:t};
    m['settings/main']={fin:db.finance.settings||{},set:db.set||{}};
  }
  return m;
}
const at=(r,p)=>{const i=p.indexOf('/');return r.collection(p.slice(0,i)).doc(p.slice(i+1))};
function push(){
  if(!base)return;
  const now=local();
  for(const p in now){const j=JSON.stringify(now[p]);if(known[p]!==j){known[p]=j;at(base,p).set(JSON.parse(j)).catch(fail)}}
  if(doc())for(const p in known)if(!(p in now)){delete known[p];at(base,p).delete().catch(fail)}
}
function apply(c,docs){
  for(const p in known)if(p.startsWith(c+'/'))delete known[p];
  docs.forEach(d=>known[c+'/'+d.id]=JSON.stringify(d.data()));
  const v=docs.map(d=>d.data());
  if(COLS[c]){COLS[c][1](v);if(c==='patients')db.n=Math.max(db.n||0,...v.map(x=>+String(x.mid||'').replace(/\D/g,'')||0))}
  else if(c==='finance')for(const t of FIN)db.finance[t]=v.filter(x=>x._t===t).map(({_t,...x})=>x);
  else{const s=docs.find(d=>d.id==='main');if(s){db.finance.settings=s.data().fin;db.set=s.data().set}}
}
async function start(){
  const user=auth.currentUser;
  let clinic;try{clinic=JSON.parse(localStorage.getItem('ayadati_profile_'+user.uid)).clinicId}catch(e){}
  if(!clinic||navigator.onLine)clinic=(await fs.collection('users').doc(user.uid).get()).data().clinicId;
  const ref=fs.collection('clinics').doc(clinic);
  const names=Object.keys(COLS).concat(doc()?['finance','settings']:[]);
  const flag='ayadati_synced_'+clinic;
  if(!localStorage.getItem(flag)){
    localStorage.setItem('ayadati_presync',JSON.stringify(db));
    const mine=local(),cloud={};
    for(const c of names)(await ref.collection(c).get({source:'server'})).forEach(d=>cloud[c+'/'+d.id]=d.data());
    for(const p in mine)if(!(p in cloud))await at(ref,p).set(JSON.parse(JSON.stringify(mine[p])));
    localStorage.setItem(flag,'1');
  }
  if(!doc())db.finance={visitFees:[],pays:[],exps:[],settings:{}};
  base=ref;
  unsub=names.map(c=>ref.collection(c).onSnapshot(s=>{apply(c,s.docs);norm();keep();render()},fail));
}
const keep=save;
save=()=>{keep();push()};
const show=window.showApp;
window.showApp=function(){show();if(!started)started=start().catch(e=>{started=null;fail(e)})};
auth.onAuthStateChanged(u=>{if(!u){unsub.forEach(f=>f());unsub=[];base=null;started=null;known={}}});
})();
