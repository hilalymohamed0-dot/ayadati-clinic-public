(function(){
const $=id=>document.getElementById(id),el=(t,p)=>Object.assign(document.createElement(t),p);
const css=el('style',{textContent:'#vbtn{position:fixed;bottom:18px;inset-inline-end:14px;z-index:5;padding:14px 18px;border:0;border-radius:30px;background:#0f766e;color:#fff;font:inherit;font-weight:700}.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chips button{padding:6px 10px;border:1px solid #8886;border-radius:20px;background:transparent;color:inherit;font:inherit}#printRx{display:none}@media print{body>*{display:none!important}body>#printRx{display:block!important;white-space:pre-wrap;font-size:16px;padding:20px}}'});document.head.appendChild(css);
const paper=el('div',{id:'printRx',dir:'rtl'});document.body.appendChild(paper);
const chips=(list,fn)=>{const d=el('div',{className:'chips'});list.forEach(x=>d.appendChild(el('button',{type:'button',textContent:x,onclick:()=>fn(x)})));return d};
const add=(f,v,sep)=>{f.value=f.value.trim()?f.value.replace(/\s+$/,'')+sep+v:v};
const find=n=>db.patients.find(p=>p.name.trim()===n.trim());
function visit(pid){
  const waiting=db.queue.filter(x=>x.date===today()&&x.st!=='done');
  openSheet('<h2>🩺 معاينة</h2><div id="v_wait"></div><label>المريض *</label><input id="v_p" list="v_l"><datalist id="v_l">'+db.patients.map(p=>'<option value="'+esc(p.name)+'">').join('')+'</datalist><div id="v_last"></div><label>سبب الزيارة *</label><input id="v_rs"><label>التشخيص</label><input id="v_dx"><label>الوصفة</label><div id="v_tpl"></div><textarea id="v_meds" rows="6"></textarea><div id="v_dose"></div><label>الأجرة</label><input id="v_fee" type="number" inputmode="numeric" value="'+esc(db.finance.settings.fee||'')+'"><label>المقبوض</label><input id="v_paid" type="number" inputmode="numeric"><div id="v_act"></div>');
  const p=$('v_p'),m=$('v_meds');
  $('v_wait').appendChild(chips(waiting.map(x=>pname(x.pid)),n=>{p.value=n;last()}));
  function last(){
    const u=find(p.value),r=u&&db.rx.filter(x=>x.pid===u.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
    $('v_last').textContent='';
    if(u&&u.alg)$('v_last').appendChild(el('b',{textContent:'⚠️ الحساسية: '+u.alg}));
    if(r)$('v_last').appendChild(chips(['↻ تكرار آخر وصفة ('+r.date+')'],()=>m.value=r.meds));
  }
  p.onchange=last;
  if(pid){p.value=pname(pid);last()}
  window.AY.disBox($('v_rs'));window.AY.disBox($('v_dx'));window.AY.drugBox(m);
  const tpl=()=>{
    $('v_tpl').textContent='';db.set=db.set||{};const l=db.set.tpl||[];
    $('v_tpl').appendChild(chips(l.map(t=>t.name),n=>add(m,l.find(t=>t.name===n).meds,'\n')));
    $('v_tpl').appendChild(chips(['＋ حفظ كوصفة جاهزة'].concat(l.length?['✕ حذف جاهزة']:[]),b=>{
      const n=(prompt('اسم الوصفة الجاهزة')||'').trim();if(!n)return;
      const rest=(db.set.tpl||[]).filter(t=>t.name!==n);
      if(b[0]==='＋'){if(!m.value.trim())return toast('اكتب الأدوية أولاً');rest.push({name:n,meds:m.value.trim()})}
      db.set.tpl=rest;save();tpl();
    }));
  };tpl();
  $('v_dose').appendChild(chips(['حبة × 1','حبة × 2','حبة × 3','قبل الأكل','بعد الأكل','عند اللزوم','3 أيام','5 أيام','7 أيام','شهر'],v=>add(m,v,' ')));
  const text=()=>'الوصفة الطبية — '+today()+'\nالمريض: '+p.value+'\n\n'+m.value;
  const act=(label,fn)=>$('v_act').appendChild(el('button',{type:'button',className:'full',textContent:label,onclick:fn}));
  act('💾 حفظ المعاينة',()=>{
    const name=p.value.trim(),rs=$('v_rs').value.trim(),fee=+$('v_fee').value||0,paid=+$('v_paid').value||0;
    if(!name||!rs)return toast('اكتب المريض وسبب الزيارة');
    if(fee<0||paid<0||paid>fee)return toast('راجع المبالغ');
    const u=find(name),id=uid(),who={pid:u?u.id:'',patientName:name};
    db.visits.push({id,...who,date:today(),rs,dx:$('v_dx').value.trim()});
    if(m.value.trim()){db.rx.push({id:uid(),...who,date:today(),meds:m.value.trim()});window.AY.count(m.value)}
    if(fee>0){db.finance.visitFees.push({vid:id,...who,date:today(),fee});if(paid>0){db.rn=(db.rn||0)+1;db.finance.pays.unshift({id:uid(),vid:id,...who,date:today(),amt:paid,note:'دفعة عند تسجيل الزيارة',rno:'R-'+String(db.rn).padStart(4,'0')})}}
    if(u)db.queue.filter(x=>x.pid===u.id&&x.date===today()).forEach(x=>x.st='done');
    save();render();toast('تم الحفظ');
  });
  act('واتساب',()=>{
    if(!m.value.trim())return toast('الوصفة فارغة');
    let n=((find(p.value)||{}).phone||'').replace(/\D/g,'');if(n.startsWith('00'))n=n.slice(2);else if(n.startsWith('0'))n='963'+n.slice(1);
    window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text()),'_blank');
  });
  if(!/Android|iPhone/i.test(navigator.userAgent))act('🖨 طباعة',()=>{paper.textContent=text();print()});
}
const btn=el('button',{id:'vbtn',textContent:'🩺 معاينة',hidden:true,onclick:()=>visit()});document.body.appendChild(btn);
setInterval(()=>btn.hidden=!(userRole==='doctor'&&$('app').style.display!=='none'),700);
})();
