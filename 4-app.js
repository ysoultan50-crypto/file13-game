(function(){
const $=s=>document.querySelector(s), app=$("#app");
const KEY="file13_state_v1";
let st=load()||{screen:"home",players:[{name:"",female:false},{name:"",female:false},{name:"",female:false},{name:"",female:false},{name:"",female:false}],secrets:false,revealRoles:false};
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function go(s){st.screen=s;save();render()}
window.F13={go,st:()=>st};
function render(){
 const f=screens[st.screen]||screens.home; app.innerHTML=f(); window.scrollTo(0,0);
}
const screens={};
screens.home=()=>`<h1>🗂️ الملف 13</h1><div class="tag">كل شخص لديه قصة، لكن أحدهم يخفي الحقيقة.</div>
<div class="card">لعبة تحقيق جماعية. زعيم المافيا (مدير اللعبة) يمسك الجهاز، يقرأ القصة ويكشف دليلًا واحدًا كل جولة، والباقي مشتبه بهم ويصوتون.</div>
<button class="btn" onclick="F13.newGame()">🕵️ قضية جديدة</button>
${st.case?'<button class="btn alt" onclick="F13.go(\'dash\')">📂 القضية الحالية</button>':''}
<button class="btn alt" onclick="F13.go('rules')">📜 قوانين اللعبة</button>`;
screens.rules=()=>`<h2>📜 قوانين الملف 13</h2>
<div class="card"><b>مافيا بوس</b>: مدير اللعبة، يتم اختياره عشوائيًا، يمسك الجهاز، يقرأ القصة والأدلة بصوت عالٍ، يكشف دليلًا واحدًا فقط كل جولة، لا يصوّت ولا يلمّح للحقيقة.</div>
<div class="card"><b>المافيوزي</b>: الجاني، شخص واحد. هدفه ألا يُكشف. <b>الأبرياء</b>: لكل واحد وظيفة وشخصية ودافع محتمل، وهدفهم كشف الجاني.</div>
<div class="card"><b>الجولات</b>: افتتاح وكشف الدليل الأول ثم نقاش. بعد كل دليل جديد: نقاش ثم تصويت لإخراج لاعب. عند التعادل: دفاع قصير وإعادة تصويت.</div>
<div class="card"><b>الأدلة</b>: كل دليل قد يشير إلى أكثر من شخص، والدليل وحده لا يدين أحدًا. بعض الأدلة تعيد تفسير أدلة سابقة. الحقيقة ثابتة من البداية ولا تتغير بالتصويت.</div>
<div class="card"><b>الفوز</b>: الأبرياء يفوزون بإخراج المافيوزي. المافيوزي يفوز لو بقي حتى نهاية الأدلة أو لم يتبقَّ غيره وشخص واحد.</div>
<button class="btn alt" onclick="F13.go('home')">رجوع</button>`;
screens.setup=()=>{
 const rows=st.players.map((p,i)=>`<div class="row"><input type="text" placeholder="اسم اللاعب ${i+1}" value="${esc(p.name)}" oninput="F13.setName(${i},this.value)"><select onchange="F13.setG(${i},this.value)" style="max-width:90px;padding:12px;border-radius:10px;background:#10131a;color:#e9e6df;border:1px solid #333c52"><option value="m" ${p.female?'':'selected'}>ذكر</option><option value="f" ${p.female?'selected':''}>أنثى</option></select><button class="btn alt" style="max-width:48px;margin:4px 0" onclick="F13.delP(${i})">✕</button></div>`).join("");
 return `<h2>👥 اللاعبون</h2><div class="hint">اكتب كل الأسماء بما فيهم مافيا بوس. أقل عدد 5 (الجهاز مع واحد منهم) وأكثر عدد 12. المافيا بوس بيتختار عشوائي.</div>${rows}
<button class="btn alt" onclick="F13.addP()" ${st.players.length>=12?'disabled':''}>+ إضافة لاعب</button>
<div class="card"><label><input type="checkbox" ${st.secrets?'checked':''} onchange="F13.tog('secrets',this.checked)"> تفعيل الأسرار الشخصية</label><br><label><input type="checkbox" ${st.revealRoles?'checked':''} onchange="F13.tog('revealRoles',this.checked)"> كشف دور اللاعب بعد إقصائه</label></div>
<button class="btn" onclick="F13.start()">ابدأ القضية 🔎</button><button class="btn alt" onclick="F13.go('home')">رجوع</button>`};
screens.dash=()=>{
 const c=st.case; if(!c)return screens.home();
 const list=c.suspects.map(s=>{const out=c.out.includes(s);return `<div class="vote"><span class="${out?'out':''}">${esc(c.players[s])}</span>${out?'<span class="pill">خارج</span>':`<button class="btn alt" onclick="F13.showCard(${s})">بطاقتي</button>`}</div>`}).join("<hr>");
 return `<div class="tag">القضية ${esc(c.code)} · ${esc(c.place)}</div><h2>${esc(c.title)}</h2>
<div class="card">👑 <b>المافيا بوس:</b> ${esc(c.players[c.boss])}<br><span class="hint">هو الوحيد اللي يمسك الجهاز ويقرأ بصوت عالٍ.</span></div>
<h3>المشتبه بهم</h3><div class="card">${list}</div>
<div class="hint">كل لاعب يفتح بطاقته لوحده وبعدين يخفيها. المافيا بوس يبدأ لما الكل يجهز.</div>
<button class="btn" onclick="F13.go('boss')">🕴️ ملف مافيا بوس السري</button>
<button class="btn red" onclick="F13.go('opening')">▶️ ابدأ القضية</button>
<button class="btn alt" onclick="F13.go('home')">القائمة الرئيسية</button>`};
screens.card=()=>{
 const c=st.case,s=st.view,k=c.cards[s];
 return `<h2>🔒 بطاقة ${esc(k.name)}</h2><div class="hint">للاعب نفسه بس. متفرجش حد على الشاشة.</div>
<div class="card ${k.role==='مافيوزي'?'secret':''}"><b class="big">${k.role==='مافيوزي'?'😈 إنت المافيوزي':'🕵️ إنت بريء'}</b><br>
<b>الوظيفة:</b> ${esc(k.job)}<br><b>الشخصية:</b> ${esc(k.trait)}<br><b>العلاقات:</b> ${esc(k.relation)}<br><b>اللي تعرفه:</b> ${esc(k.knows)}<br><b>دافع ممكن يتشك فيه:</b> ${esc(k.motive)}<br><b>هدفك:</b> ${esc(k.goal)}
${st.secrets?`<br><b>سرك الشخصي:</b> ${esc(k.secret)}`:''}</div>
<button class="btn" onclick="F13.go('dash')">إخفاء البطاقة</button>`};
screens.boss=()=>{
 const c=st.case,t=c.truth;
 return `<h2>🕴️ ملف مافيا بوس السري</h2><div class="hint warn">لا يراه غير المافيا بوس.</div>
<div class="card secret"><b>الجاني:</b> ${esc(t.culprit)}<br><b>الكيف:</b> ${esc(t.how)}<br><b>الدافع:</b> ${esc(t.why)}<br><b>التوقيت:</b> ${esc(t.timeline)}</div>
<div class="card"><b>تفسير الأدلة:</b><br>${t.explain.map((e,i)=>`${i+1}. ${esc(e)}`).join("<br><br>")}</div>
<div class="card"><b>التويست:</b> ${esc(t.twist)}</div>
<button class="btn" onclick="F13.go('dash')">رجوع</button>`};
screens.opening=()=>{const c=st.case;return `<div class="tag">القضية ${esc(c.code)}</div><h2>${esc(c.title)}</h2><div class="card big">${esc(c.opening)}</div>
<div class="card">أمامكم ${c.clues.length} أدلة. كل جولة بتكشف دليل. بعد النقاش هتصوتوا لإخراج لاعب.</div>
<button class="btn red" onclick="F13.nextClue()">كشف الدليل الأول</button>`};
screens.round=()=>{
 const c=st.case,i=c.round;
 const shown=c.clues.slice(0,i+1).map((k,j)=>`<div class="card clue"><div class="tag">الدليل ${j+1} · ${esc(k.type)}</div><b>${esc(k.title)}</b><br>${esc(k.text)}</div>`).reverse().join("");
 const alive=c.suspects.filter(s=>!c.out.includes(s));
 return `<h2>الجولة ${i+1}</h2><div class="hint">المتبقي: ${alive.map(s=>esc(c.players[s])).join("، ")}</div>${shown}
${i>=1?'<button class="btn" onclick="F13.go(\'vote\')">🗳️ ابدأ التصويت</button>':'<div class="hint">الجولة الأولى نقاش بس. بعدها التصويت يبدأ.</div><button class="btn" onclick="F13.afterDiscuss()">الدليل الجاي</button>'}`};
screens.vote=()=>{
 const c=st.case,alive=c.suspects.filter(s=>!c.out.includes(s));
 const rows=alive.map(s=>`<div class="vote"><span>${esc(c.players[s])}</span><span><button class="btn alt" onclick="F13.vt(${s},-1)">−</button> <b id="v${s}">${c.votes[s]||0}</b> <button class="btn alt" onclick="F13.vt(${s},1)">+</button></span></div>`).join("<hr>");
 return `<h2>🗳️ التصويت - الجولة ${c.round+1}</h2><div class="hint">كل واحد يصوت سري لمافيا بوس. مافيا بوس يسجل الأصوات هنا.</div><div class="card">${rows}</div><div id="msg" class="warn"></div>
<button class="btn red" onclick="F13.tally()">إعلان النتيجة</button>`};
screens.result=()=>{
 const c=st.case,s=c.lastOut,rolex=st.revealRoles?`<br>الدور: ${s===c.culprit?'😈 مافيوزي':'🕵️ بريء'}`:"";
 return `<h2>نتيجة التصويت</h2><div class="card big">تم إخراج <b>${esc(c.players[s])}</b>${rolex}</div>
<button class="btn" onclick="F13.afterVote()">كمّل</button>`};
screens.end=()=>{
 const c=st.case,t=c.truth;
 return `<h2>${c.win==='innocent'?'🎉 فاز الأبرياء':'😈 فاز المافيوزي'}</h2><div class="card"><b>الجاني:</b> ${esc(t.culprit)}<br><b>الكيف:</b> ${esc(t.how)}<br><b>الدافع:</b> ${esc(t.why)}<br><b>التوقيت:</b> ${esc(t.timeline)}</div>
<div class="card"><b>تفسير الأدلة</b><br>${t.explain.map((e,i)=>`${i+1}. ${esc(e)}`).join("<br><br>")}</div>
<div class="card"><b>التويست:</b> ${esc(t.twist)}</div>
<h3>الأدوار والأسرار</h3><div class="card">${c.cards.map((k,i)=>i===c.boss?'':`<b>${esc(k.name)}</b> (${esc(k.job)}) - ${k.role==='مافيوزي'?'😈 مافيوزي':'بريء'}<br><span class="hint">${esc(k.secret)}</span>`).filter(Boolean).join("<hr>")}</div>
<button class="btn red" onclick="F13.again()">🔁 قضية جديدة بنفس اللاعبين</button><button class="btn alt" onclick="F13.go('home')">القائمة الرئيسية</button>`};

Object.assign(F13,{
 newGame(){go("setup")},
 setName(i,v){st.players[i].name=v;save()},
 setG(i,v){st.players[i].female=v==="f";save()},
 addP(){if(st.players.length<12){st.players.push({name:"",female:false});save();render()}},
 delP(i){if(st.players.length>5){st.players.splice(i,1);save();render()}},
 tog(k,v){st[k]=v;save()},
 start(){
  const ps=st.players.filter(p=>p.name.trim()).map(p=>({name:p.name.trim(),female:p.female}));
  if(ps.length<5){alert("لازم 5 لاعبين على الأقل");return}
  if(new Set(ps.map(p=>p.name)).size!==ps.length){alert("الأسماء لازم تبقى مختلفة");return}
  F13.make(ps);
 },
 make(ps){
  const boss=Math.floor(Math.random()*ps.length);
  const suspects=ps.map((_,i)=>i).filter(i=>i!==boss);
  const sp=suspects.map(i=>ps[i]);
  const g=generateCase(sp,0);
  // رجّع الفهارس لأرقام اللاعبين الأصلية
  const cards=new Array(ps.length).fill(null);
  g.cards.forEach((k,j)=>{cards[suspects[j]]=k});
  st.case={code:String(g.seed%100000).padStart(5,"0"),title:g.title,place:g.place,opening:g.opening,players:ps.map(p=>p.name),boss,suspects,cards,truth:g.truth,clues:g.clues,culprit:suspects[g.culprit],out:[],round:0,votes:{},win:null,lastOut:null};
  go("dash");
 },
 again(){const ps=st.case.players.map((n,i)=>({name:n,female:(st.players.find(p=>p.name.trim()===n)||{}).female||false}));F13.make(ps)},
 showCard(s){st.view=s;go("card")},
 nextClue(){go("round")},
 afterDiscuss(){st.case.round++;go("round")},
 vt(s,d){const c=st.case;c.votes[s]=Math.max(0,(c.votes[s]||0)+d);save();$("#v"+s).textContent=c.votes[s]},
 tally(){
  const c=st.case,alive=c.suspects.filter(s=>!c.out.includes(s));
  const mx=Math.max(...alive.map(s=>c.votes[s]||0));
  if(mx===0){$("#msg").textContent="سجّل الأصوات الأول.";return}
  const top=alive.filter(s=>(c.votes[s]||0)===mx);
  if(top.length>1){$("#msg").textContent="تعادل بين: "+top.map(s=>c.players[s]).join("، ")+". كل واحد منهم يدافع عن نفسه 30 ثانية، وبعدين صوتوا من جديد.";c.votes={};top.forEach(s=>c.votes[s]=0);save();render();$("#msg").textContent="تعادل: دفاع قصير وإعادة التصويت.";return}
  c.lastOut=top[0];c.out.push(top[0]);c.votes={};save();go("result")
 },
 afterVote(){
  const c=st.case,alive=c.suspects.filter(s=>!c.out.includes(s));
  if(c.lastOut===c.culprit){c.win="innocent";return go("end")}
  if(alive.length<=2||c.round>=c.clues.length-1){c.win="mafia";return go("end")}
  c.round++;go("round")
 }
});
render();
})();
