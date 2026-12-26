
(function(){

const DIS=[
'زكام (رشح)','إنفلونزا','التهاب البلعوم','التهاب اللوزتين',
'التهاب الأذن الوسطى','التهاب الجيوب','التهاب الأنف التحسسي',
'التهاب القصبات','ذات الرئة','ربو','COPD (انسداد رئوي مزمن)',
'ارتفاع ضغط الدم','انخفاض الضغط','السكري نمط 1','السكري نمط 2',
'ارتفاع شحوم الدم','نقص تروية قلبية','خناق الصدر','قصور القلب',
'اضطراب نظم القلب','التهاب المعدة','القلس المعدي المريئي','قرحة هضمية',
'التهاب المعدة والأمعاء','إسهال','إمساك','القولون العصبي',
'حصيات مرارية','التهاب الزائدة','التهاب الكبد','بواسير',
'التهاب المجاري البولية','حصيات كلوية','قصور كلوي','ضخامة البروستات',
'فقر دم بعوز الحديد','عوز فيتامين د','عوز فيتامين B12',
'قصور الدرق','فرط نشاط الدرق','السمنة','النقرس',
'صداع توتري','الشقيقة','دوار','صرع','اكتئاب','قلق','أرق',
'ألم أسفل الظهر','انزلاق غضروفي','خشونة المفاصل',
'التهاب المفاصل الرثياني','هشاشة العظام','شد عضلي','التواء مفصل',
'أكزيما','شرى (تحسس جلدي)','حب الشباب','فطور جلدية','جرب',
'الصدفية','التهاب الملتحمة','حمى مجهولة السبب','لشمانيا',
'الحمى المالطية','التيفوئيد','جدري الماء','طفيليات معوية',
'مراجعة دورية'
];

const css=document.createElement('style');
css.textContent=
'.pick{max-height:220px;overflow:auto}' +
'.pick button{display:block;width:100%;text-align:start;padding:10px;margin:3px 0;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:inherit}';
document.head.appendChild(css);

const el=(tag,p)=>Object.assign(document.createElement(tag),p);

function finder(search,limit){
  const box=el('div',{className:'pick'});
  search.addEventListener('input',()=>limit(box,search.value.trim()));
  return box;
}

function fill(box,items,onpick){
  box.textContent='';
  items.forEach(([label,val])=>{
    box.appendChild(el('button',{
      type:'button',
      textContent:label,
      onclick:()=>onpick(val)
    }));
  });
}

function add(field,text,sep){
  field.value=field.value.trim()
    ?field.value.trim()+sep+text
    :text;
}

function drugs(q){
  q=q.toUpperCase();
  if(q.length<2)return[];

  const a=[],b=[],c=[];

  for(const d of window.DRUGS||[]){
    const n=d[0].toUpperCase();
    const i=d[1].toUpperCase();

    if(n.startsWith(q))a.push(d);
    else if(i.startsWith(q))b.push(d);
    else if(n.includes(q)||i.includes(q))c.push(d);
  }

  const use=(db.set&&db.set.use)||{};

  return a.concat(b,c)
    .sort((x,y)=>(use[y[0]+' '+y[2]]||0)-(use[x[0]+' '+x[2]]||0))
    .slice(0,60);
}

function drugBox(t){
  const s=el('input',{
    placeholder:'🔍 ابحث عن دواء (مثال: FEX)',
    dir:'auto',
    autocomplete:'off'
  });

  const box=finder(s,(bx,q)=>{
    fill(
      bx,
      drugs(q).map(d=>[
        d[0]+' — '+d[2]+' — '+d[3]+' ('+d[1]+')',
        d[0]+' '+d[2]
      ]),
      v=>{
        add(t,v+' ','\n');
        s.value='';
        bx.textContent='';
        t.focus();
      }
    );
  });

  t.before(s,box);
}

/* قائمة التشخيص الأصلية دون تغيير */
function disBox(f){
  const btn=el('button',{
    type:'button',
    textContent:'＋ اختر من قائمة الأمراض'
  });

  const wrap=el('div',{hidden:true});
  const s=el('input',{placeholder:'ابحث عن مرض'});

  const show=(bx,q)=>{
    fill(
      bx,
      [...DIS]
        .sort((x,y)=>
          (db.visits||[]).filter(v=>v.dx===y).length-
          (db.visits||[]).filter(v=>v.dx===x).length
        )
        .filter(x=>x.includes(q))
        .map(x=>[x,x]),
      v=>{
        add(f,v,'، ');
        wrap.hidden=true;
      }
    );
  };

  const box=finder(s,show);
  wrap.append(s,box);

  btn.onclick=()=>{
    wrap.hidden=!wrap.hidden;
    s.value='';
    show(box,'');
  };

  f.after(btn,wrap);
}

/* قائمة أسباب الزيارة المستقلة */
function visitReasonBox(f){

  db.set=db.set||{};
  db.set.visitReasons=db.set.visitReasons||[];

  const wrap=el('div',{
    style:'margin-top:8px'
  });

  const btn=el('button',{
    type:'button',
    textContent:'＋ اختيار سبب الزيارة'
  });

  const box=el('div',{
    className:'pick',
    hidden:true
  });

  function refresh(){
    box.textContent='';

    db.set.visitReasons.forEach(reason=>{
      box.appendChild(el('button',{
        type:'button',
        textContent:reason,
        onclick:()=>{
          add(f,reason,'، ');
          box.hidden=true;
          f.focus();
        }
      }));
    });
  }

  btn.onclick=()=>{
    refresh();
    box.hidden=!box.hidden;
  };

  wrap.appendChild(btn);
  wrap.appendChild(box);

  /* الإضافة للطبيب فقط */
  if(userRole==='doctor'){

    const addBtn=el('button',{
      type:'button',
      textContent:'＋ إضافة سبب زيارة جديد',
      style:'margin-top:7px'
    });

    addBtn.onclick=()=>{
      const reason=prompt('اكتب سبب الزيارة الجديد:');

      if(!reason||!reason.trim())return;

      const value=reason.trim();

      if(db.set.visitReasons.some(
        x=>x.toLowerCase()===value.toLowerCase()
      )){
        return toast('هذا السبب موجود مسبقاً');
      }

      db.set.visitReasons.push(value);

      save();

      refresh();

      add(f,value,'، ');

      toast('تمت إضافة سبب الزيارة');
    };

    wrap.appendChild(addBtn);
  }

  f.after(wrap);
}

window.AY={
  drugBox,
  disBox,
  count(text){
    db.set=db.set||{};
    const u=db.set.use=db.set.use||{};

    for(const d of window.DRUGS||[]){
      const k=d[0]+' '+d[2];
      if(text.includes(k))u[k]=(u[k]||0)+1;
    }
  }
};

/* ربط الحقول بالشاشة */
const orig=window.secForm;

window.secForm=function(t){
  orig.apply(this,arguments);

  const g=id=>document.getElementById(id);

  if(t==='rx'&&g('s_meds')){
    drugBox(g('s_meds'));
  }

  if(t==='visits'){
    if(g('s_dx')){
      disBox(g('s_dx'));
    }

    if(g('s_rs')){
      visitReasonBox(g('s_rs'));
    }
  }
};

})();
