(function(){
const $=id=>document.getElementById(id),el=(t,p)=>Object.assign(document.createElement(t),p);
const css=el('style',{textContent:'#vbtn{position:fixed;bottom:18px;inset-inline-end:14px;z-index:5;padding:14px 18px;border:0;border-radius:30px;background:#0f766e;color:#fff;font:inherit;font-weight:700}.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chips button{padding:6px 10px;border:1px solid #8886;border-radius:20px;background:transparent;color:inherit;font:inherit}#printRx{display:none}@media print{body>*{display:none!important}body>#printRx{display:block!important;white-space:pre-wrap;font-size:16px;padding:20px}}'});document.head.appendChild(css);
document.head.appendChild(el('style',{textContent:`
#authGate{background:linear-gradient(160deg,#083f39 0%,#0f766e 55%,#1aa597 100%)!important;flex-direction:column;gap:26px;overflow:auto;padding:max(24px,env(safe-area-inset-top)) 22px 24px!important}
#authGate::before{content:'';position:fixed;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cg fill='none' stroke='%23ffe9a8' stroke-width='1.2'%3E%3Crect x='25' y='25' width='40' height='40'/%3E%3Crect x='25' y='25' width='40' height='40' transform='rotate(45 45 45)'/%3E%3C/g%3E%3C/svg%3E");opacity:.1;pointer-events:none}
.ahero{position:relative;text-align:center;color:#fff;animation:rise .6s ease both}
.ahero img{width:96px;height:96px;border-radius:28px;box-shadow:0 0 0 6px #ffffff22,0 16px 40px #00000055}
.ahero h1{font-size:34px;margin:14px 0 2px;letter-spacing:.5px}
.ahero p{color:#f3d98b;font-size:15px}
#authGate>form,#authGate>div:not(.ahero){position:relative;background:#fff!important;border:0!important;border-radius:28px!important;box-shadow:0 24px 60px #00000040!important;padding:26px!important;animation:rise .7s .1s ease both}
#loginForm>div:first-child,#authGate>div:not(.ahero) h2{display:none!important}
#loginForm label{font-weight:700;font-size:14px;color:#0f6f65;margin-top:14px}
#loginForm input{background:#f1f7f6;border:1.5px solid transparent;border-radius:16px;padding:15px;font-size:16px}
#loginForm input:focus{background:#fff;border-color:#168a7d;outline:0;box-shadow:0 0 0 4px #168a7d22}
#authGate .full{background:linear-gradient(135deg,#0f6f65,#1aa597);border-radius:16px;padding:16px;font-size:18px;margin-top:22px;box-shadow:0 10px 22px #0f6f6540}
#authGate .full:active{transform:scale(.98)}
#authGate .full.alt{background:#fff;color:#0f6f65;border:1.5px solid #168a7d;box-shadow:none}
@keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ahero,#authGate>form,#authGate>div{animation:none!important}}

body{background:linear-gradient(180deg,#e3f1ef 0,#f3f6f8 260px) no-repeat,#f3f6f8}
header{background:linear-gradient(135deg,#0d6358,#168a7d);border:0;box-shadow:0 4px 18px #0f6f6533}
header h1,#menuBtn{color:#fff}header .pill{background:#ffffff2e;color:#fff}header .pill.off{background:#fbeae8;color:#c0392b}header button.alt{background:transparent;color:#fff;border:1px solid #ffffff66}
.stat,.panel,.card{border:0;box-shadow:0 6px 20px #0f6f650f}
.panel th{background:#e9f4f2;color:#0f6f65}
.hero{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;margin:12px 0 4px;padding:22px;font-size:21px;border-radius:22px;background:linear-gradient(135deg,#0f6f65,#1aa597);box-shadow:0 10px 24px #0f6f6540}
.hero:active{transform:scale(.98)}
.g3{grid-template-columns:repeat(3,1fr);gap:10px}.g3 .stat{min-height:96px;padding:12px;border-radius:18px}.g3 .stat span{font-size:12.5px}.g3 .stat b{font-size:26px}
.g3 .stat:nth-child(1){border-top:4px solid #168a7d}.g3 .stat:nth-child(2){border-top:4px solid #c98a1b}.g3 .stat:nth-child(3){border-top:4px solid #2e8b57}
`}));
const g=$('authGate');if(g)g.prepend(el('div',{className:'ahero',innerHTML:'<img src="icon-192.png" alt=""><h1>عيادتي</h1><p>إدارة العيادة بكل سهولة</p>'}));
const paper=el('div',{id:'printRx',dir:'rtl'});document.body.appendChild(paper);
const chips=(list,fn)=>{const d=el('div',{className:'chips'});list.forEach(x=>d.appendChild(el('button',{type:'button',textContent:x,onclick:()=>fn(x)})));return d};
const add=(f,v,sep)=>{f.value=f.value.trim()?f.value.replace(/\s+$/,'')+sep+v:v};
const find=n=>db.patients.find(p=>p.name.trim()===n.trim());
const FEM=['فاطمة','عائشة','مريم','زينب','رغد','رهف','نور','هبة','سارة','لين','شهد','رنا','ريم','هدى','سلمى','دعاء','آلاء','إسراء','شيماء','ولاء','وفاء','سناء','غفران','أمل','سعاد','هند','ياسمين','جنى','تالا','ليلى','منى','سوسن','رهام','بتول','إيمان','حنان'];
const MAL=['محمد','أحمد','محمود','علي','عمر','خالد','علاء','بهاء','ضياء','حسن','حسين','يوسف','إبراهيم','عبد','عبدالله','مصطفى','سامر','فادي','وسيم','أنس','بلال','حمزة','أسامة','عبيدة','حذيفة','قتيبة','معاوية','طلحة','يحيى','موسى','عيسى','كريم','ماهر','رامي','زياد','طارق','ياسر','مروان','وائل'];
function guess(n){const f=n.trim().split(/\s+/)[0]||'';if(MAL.includes(f))return 'ذكر';if(FEM.includes(f)||(f.length>2&&f.endsWith('ة')))return 'أنثى';return ''}
function visit(pid){
  const waiting=db.queue.filter(x=>x.date===today()&&x.st!=='done');
  openSheet('<h2>🩺 معاينة</h2><div id="v_wait"></div><label>المريض *</label><input id="v_p" list="v_l"><datalist id="v_l">'+db.patients.map(p=>'<option value="'+esc(p.name)+'">').join('')+'</datalist><label>رقم المريض</label><input id="v_mid" placeholder="يُعطى تلقائياً إذا تُرك فارغاً"><label>العمر *</label><input id="v_age" type="number" inputmode="numeric"><small id="v_by"></small><label>الجنس</label><select id="v_sex"><option value="">—</option><option>ذكر</option><option>أنثى</option></select><label>الهاتف (اختياري)</label><input id="v_tel" type="tel"><label>الحساسية (اختياري)</label><input id="v_alg"><div id="v_last"></div><label>سبب الزيارة *</label><input id="v_rs"><label>التشخيص</label><input id="v_dx"><label>الوصفة</label><div id="v_tpl"></div><textarea id="v_meds" rows="6"></textarea><div id="v_dose"></div><div id="v_labbox"></div><label>الأجرة</label><input id="v_fee" type="number" inputmode="numeric" value="'+esc(db.finance.settings.fee||'')+'"><label>المقبوض</label><input id="v_paid" type="number" inputmode="numeric"><div id="v_act"></div>');
  const p=$('v_p'),m=$('v_meds');
  $('v_wait').appendChild(chips(waiting.map(x=>pname(x.pid)),n=>{p.value=n;last()}));
  function last(){
    const u=find(p.value),r=u&&db.rx.filter(x=>x.pid===u.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
    $('v_last').textContent='';
    if(u){filled=true;$('v_mid').value=u.mid||'';age.value=u.age??'';sex.value=u.sex||'';tel.value=u.phone||'';alg.value=u.alg||'';year()}
    const first=u&&db.visits.filter(x=>x.pid===u.id&&x.rs).reverse().sort((a,b)=>(a.date||'').localeCompare(b.date||''))[0];
    if(first)$('v_last').appendChild(el('p',{textContent:'سبب الزيارة الأولى ('+(first.date||'')+'): '+first.rs}));
    if(u&&u.alg)$('v_last').appendChild(el('b',{textContent:'⚠️ الحساسية: '+u.alg}));
    if(r)$('v_last').appendChild(chips(['↻ تكرار آخر وصفة ('+r.date+')'],()=>m.value=r.meds));
  }
  const age=$('v_age'),sex=$('v_sex'),tel=$('v_tel'),alg=$('v_alg');
  const year=()=>$('v_by').textContent=age.value!==''?'مواليد '+(new Date().getFullYear()-age.value)+' تقريباً':'';
  age.oninput=year;
  let filled=false,touched=false;sex.onchange=()=>touched=true;
  p.oninput=()=>{if(!find(p.value)){if(filled){age.value=tel.value=alg.value=sex.value=$('v_mid').value='';filled=false;year()}if(!touched)sex.value=guess(p.value)}last()};
  p.onchange=last;
  const labs=el('input',{placeholder:'التحليل المطلوب',hidden:true});
  $('v_labbox').appendChild(chips(['＋ طلب تحليل'],()=>{labs.hidden=false;labs.focus()}));$('v_labbox').appendChild(labs);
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
    if(!name||!rs||age.value==='')return toast('اكتب الاسم والعمر وسبب الزيارة');
    if(fee<0||paid<0||paid>fee)return toast('راجع المبالغ');
    let u=find(name);const id=uid();
    if(u&&u.age!=null&&u.age!==''&&Math.abs(u.age-age.value)>2&&!confirm('في مريض بنفس الاسم وعمره '+u.age+'. هو نفسه؟ إذا لا، ألغِ واكتب الاسم الثلاثي.'))return;
    const num=x=>+String(x||'').replace(/\D/g,'')||0,mid=$('v_mid').value.trim();
    if(mid&&db.patients.some(x=>x!==u&&String(x.mid)===mid))return toast('رقم المريض مستخدم لمريض آخر');
    db.n=Math.max(db.n||0,num(mid),...db.patients.map(x=>num(x.mid)));
    if(!u){u={id:uid(),mid:mid||'P-'+String(++db.n).padStart(4,'0'),name,dob:'',addr:'',chr:'',med:'',ops:'',note:''};db.patients.unshift(u)}
    if(mid)u.mid=mid;
    Object.assign(u,{age:+age.value,by:new Date().getFullYear()-age.value,sex:sex.value,phone:tel.value.trim(),alg:alg.value.trim()});
    const who={pid:u.id,patientName:u.name};
    db.visits.push({id,...who,date:today(),rs,dx:$('v_dx').value.trim()});
    if(m.value.trim()){db.rx.push({id:uid(),...who,date:today(),meds:m.value.trim()});window.AY.count(m.value)}
    if(fee>0){db.finance.visitFees.push({vid:id,...who,date:today(),fee});if(paid>0){db.rn=(db.rn||0)+1;db.finance.pays.unshift({id:uid(),vid:id,...who,date:today(),amt:paid,note:'دفعة عند تسجيل الزيارة',rno:'R-'+String(db.rn).padStart(4,'0')})}}
    if(labs.value.trim())db.labs.push({id:uid(),...who,date:today(),test:labs.value.trim()});
    db.queue.filter(x=>x.pid===u.id&&x.date===today()).forEach(x=>x.st='done');
    save();closeSheet();render();toast('تم الحفظ');
  });
  act('واتساب',()=>{
    if(!m.value.trim())return toast('الوصفة فارغة');
    let n=tel.value.replace(/\D/g,'');if(n.startsWith('00'))n=n.slice(2);else if(n.startsWith('0'))n='963'+n.slice(1);
    window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text()),'_blank');
  });
  if(!/Android|iPhone/i.test(navigator.userAgent))act('🖨 طباعة',()=>{paper.textContent=text();print()});
}
window.AY.visit=visit;
const btn=el('button',{id:'vbtn',textContent:'🩺 معاينة',hidden:true,onclick:()=>visit()});document.body.appendChild(btn);
setInterval(()=>btn.hidden=!(userRole==='doctor'&&$('app').style.display!=='none'&&tab==='home'?false:userRole==='doctor'&&$('app').style.display!=='none'),700);
const oldHome=window.home,oldRender=window.render;
window.home=function(){
  if(userRole!=='doctor')return oldHome();
  const td=today(),seen=db.visits.filter(v=>v.date===td).length,w=db.queue.filter(x=>x.date===td&&x.st==='wait').length,
  inc=((db.finance||{}).pays||[]).filter(x=>x.date===td).reduce((a,x)=>a+(+x.amt||0),0),
  rows=db.visits.slice(-8).reverse().map(v=>'<tr style="cursor:pointer" onclick="AY.visit(\''+v.pid+'\')"><td>'+esc(v.patientName||pname(v.pid))+'</td><td>'+esc(v.dx||v.rs)+'</td><td>'+esc((v.date||'').slice(5))+'</td></tr>').join('');
  return '<h2 class="pt">'+(new Date().getHours()<12?'صباح الخير':'مساء الخير')+' دكتور 👋</h2><p class="sub">'+new Date().toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'})+'</p><button class="hero" onclick="AY.visit()"><span style="font-size:28px">🩺</span>معاينة جديدة</button><div class="grid g3"><div class="stat"><span>معاينات اليوم</span><b>'+seen+'</b></div><div class="stat"><span>بانتظار الطبيب</span><b>'+w+'</b></div><div class="stat"><span>مقبوضات اليوم</span><b>'+inc+'</b></div></div><div class="panel"><div class="ph"><b>آخر المعاينات</b></div>'+(rows?'<table><tr><th>المريض</th><th>التشخيص</th><th>التاريخ</th></tr>'+rows+'</table>':'<div class="empty">لا توجد معاينات بعد.</div>')+'</div>';
};
const MORE={doctor:['queue','appts','visits','rx','exp','rep'],nurse:['appts','visits','rx']};
window.render=function(){
  oldRender();
  const d=$('drawer');if(!d.firstChild)return;
  d.querySelectorAll('.grp').forEach(x=>x.remove());
  const more=el('div',{hidden:true}),ids=MORE[userRole]||[];
  d.querySelectorAll('button.it').forEach(b=>{const m=(b.getAttribute('onclick')||'').match(/go\('(\w+)'\)/);if(m&&ids.includes(m[1])){more.appendChild(b);if(m[1]===tab)more.hidden=false}});
  const tg=el('button',{type:'button',className:'it',innerHTML:'<span>⋯</span>المزيد',onclick:()=>more.hidden=!more.hidden});
  d.append(tg,more);
  if(userRole==='doctor')d.children[0].after(el('button',{type:'button',className:'it',innerHTML:'<span>🩺</span>معاينة جديدة',onclick:()=>{menu(0);visit()}}));
};
})();
