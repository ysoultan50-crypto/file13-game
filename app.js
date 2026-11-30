(function(){
const GAME_NAME="الجاني بينكم"; // اسم اللعبة: غيّره من هنا فقط
const GAME_TAG="كل شخص لديه قصة، لكن أحدهم يخفي الحقيقة.";
const SCENES={noir:{m:""},hotel:{m:"🌙 ليلة مطيرة في الفندق. الأسانسير واقف، والممرات هادية بشكل مريب."},museum:{m:"🏛️ قاعات المتحف مضلمة، وخطوات الحراس بتتردد بين التماثيل."},company:{m:"🏢 الأدوار فاضية بعد منتصف الليل، وضوء الشاشات هو الوحيد الصاحي."},ship:{m:"🚢 النيل ساكن، والسفينة بتتهز ببطء، وكل واحد فيها عنده سبب يخاف."},hospital:{m:"🏥 ممرات المستشفى بيضا وباردة، وصوت الأجهزة بيكسر الصمت."},train:{m:"🚆 القطار ماشي في الضلمة، والعربات بتهتز، ومفيش مكان تهرب منه."},mansion:{m:"🏚️ القصر القديم بيزيق، والرياح بتخبط في الشبابيك، والضوء الوحيد في المكتبة."}};
const SB_URL="https://yqoavxrpgeiucihdfqyn.supabase.co", SB_KEY="sb_publishable_Rtr67gV03a59Q4LQ5CAB0A_Lw8xKrm8";
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{storage:window.localStorage,persistSession:true,autoRefreshToken:true}});
const app=document.getElementById("app");
const S={uid:null,name:localStorage.getItem("f13name")||"",female:localStorage.getItem("f13g")==="f",code:localStorage.getItem("f13room")||"",room:null,players:[],card:null,truth:null,votes:[],myVote:null,err:"",busy:false,showCard:false,showSecret:false,showProf:false};
const say=m=>{const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),4000)};
const MAXP=20;
document.title=GAME_NAME;
const bgEl=document.createElement('div');bgEl.id='bg';bgEl.innerHTML='<div class="sky"></div><div class="skyline"></div><div class="fog f1"></div><div class="fog f2"></div><div class="rain"></div><div class="vig"></div>';document.body.prepend(bgEl);document.body.dataset.scene='noir';
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isBoss=()=>S.room&&S.room.boss_uid===S.uid, isHost=()=>S.room&&S.room.host_uid===S.uid;
const pname=u=>{const p=S.players.find(x=>x.uid===u);return p?p.name:"؟"};
const pub=()=>(S.room&&S.room.pub)||{};
async function init(){
 let {data:{session}}=await sb.auth.getSession();
 if(!session){const r=await sb.auth.signInAnonymously();if(r.error){S.err="تعذر الاتصال: "+r.error.message;draw();return}session=r.data.session}
 S.uid=session.user.id;
 if(S.code){await refresh(true)}
 draw();
 setInterval(()=>{if(S.code)refresh()},2500);
}
let lastSig="";
async function refresh(force){
 if(!S.code)return;
 const [r,p]=await Promise.all([sb.from("rooms").select("*").eq("code",S.code).maybeSingle(),sb.from("players").select("*").eq("room",S.code).order("id")]);
 if(!r.data||r.data.status==="closed"){if(S.room||force||r.data){say("الغرفة اتقفلت")}S.code="";localStorage.removeItem("f13room");S.room=null;S.card=null;S.truth=null;S.votes=[];S.myVote=null;S.players=[];draw();return}
 S.room=r.data;S.players=p.data||[];
 if(!S.players.find(x=>x.uid===S.uid)){S.code="";S.room=null;localStorage.removeItem("f13room");draw();return}
 if(S.room.status!=="lobby"){
  if(!S.card&&!isBoss()){const c=await sb.from("cards").select("card").eq("room",S.code).eq("player_uid",S.uid).maybeSingle();S.card=c.data?c.data.card:null}
  if(isBoss()){if(!S.truth){const t=await sb.from("secrets").select("truth").eq("room",S.code).maybeSingle();S.truth=t.data?t.data.truth:null}
   if(pub().phase==="vote"){const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound);S.votes=v.data||[]}}
  else if(pub().phase==="vote"){const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound).eq("voter_uid",S.uid).maybeSingle();S.myVote=v.data?v.data.target_uid:null}
 }
 const sig=JSON.stringify([S.room,S.players.map(x=>x.uid),S.card?1:0,S.truth?1:0,S.votes.length,S.myVote]);
 if(sig!==lastSig){lastSig=sig;draw()}
}
function sub(){sb.channel("room-"+S.code).on("postgres_changes",{event:"*",schema:"public",table:"rooms",filter:"code=eq."+S.code},()=>refresh()).on("postgres_changes",{event:"*",schema:"public",table:"players",filter:"room=eq."+S.code},()=>refresh()).subscribe()}
function rcode(){const a="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
const A={
 setName(v){S.name=v;localStorage.setItem("f13name",v)},
 setG(v){S.female=v==="f";localStorage.setItem("f13g",v)},
 async create(){
  if(!S.name.trim())return say("اكتب اسمك الأول");
  for(let i=0;i<5;i++){const code=rcode();const r=await sb.from("rooms").insert({code,host_uid:S.uid}).select().single();
   if(!r.error){const p=await sb.from("players").insert({room:code,uid:S.uid,name:S.name.trim(),female:S.female});if(p.error)return say(p.error.message);S.code=code;localStorage.setItem("f13room",code);sub();return refresh(true)}}
  say("تعذر إنشاء الغرفة")},
 async join(){
  const code=(document.getElementById("code").value||"").trim().toUpperCase();
  if(!S.name.trim())return say("اكتب اسمك الأول");if(code.length<4)return say("اكتب كود الغرفة");
  const r=await sb.from("rooms").select("*").eq("code",code).maybeSingle();
  if(!r.data||r.data.status==="closed")return say("الغرفة مش موجودة أو اتقفلت");{const c=await sb.from("players").select("id",{count:"exact",head:true}).eq("room",code);const mine=await sb.from("players").select("id").eq("room",code).eq("uid",S.uid).maybeSingle();if(!mine.data&&(c.count||0)>=MAXP)return say("الغرفة مليانة (الحد الأقصى 20 لاعب)")}if(r.data.status!=="lobby"){const me=await sb.from("players").select("id").eq("room",code).eq("uid",S.uid).maybeSingle();if(!me.data)return say("القضية بدأت بالفعل")}
  const ex=await sb.from("players").select("id").eq("room",code).eq("uid",S.uid).maybeSingle();
  if(!ex.data){const p=await sb.from("players").insert({room:code,uid:S.uid,name:S.name.trim(),female:S.female});
  if(p.error)return say(p.error.message)}
  S.code=code;localStorage.setItem("f13room",code);sub();refresh(true)},
 async exitRoom(){if(!isHost())return;if(!S.confirmExit){S.confirmExit=true;draw();return}S.confirmExit=false;const r=await sb.from("rooms").update({status:"closed"}).eq("code",S.code);if(r.error)return say(r.error.message);A.leave()},
 cancelExit(){S.confirmExit=false;draw()},
 leave(){S.code="";S.room=null;S.card=null;S.truth=null;localStorage.removeItem("f13room");draw()},
 async start(){
  if(S.players.length<4)return say("لازم 4 لاعبين على الأقل");
  if(S.players.length>MAXP)return say("الحد الأقصى 20 لاعب");
  const mf=(pub().mafia===2&&S.players.length>=7)?2:1;
  const ps=S.players, bi=Math.floor(Math.random()*ps.length), boss=ps[bi];
  const sus=ps.filter((_,i)=>i!==bi);
  const g=generateCase(sus.map(p=>({name:p.name,female:p.female})),0,{mafia:mf,level:pub().level||'medium'});
  await sb.from("cards").delete().eq("room",S.code);await sb.from("secrets").delete().eq("room",S.code);
  const rows=sus.map((p,i)=>({room:S.code,player_uid:p.uid,card:{...g.cards[i],...g.profiles[i]}}));
  let e=(await sb.from("cards").insert(rows)).error;if(e)return say(e.message);
  const mu=g.mafia.map(i=>sus[i].uid);
  e=(await sb.from("secrets").insert({room:S.code,truth:{...g.truth,clues:g.clues,culprit_uid:sus[g.culprit].uid,profiles:sus.map((p,i)=>({uid:p.uid,name:p.name,...g.profiles[i],role:g.cards[i].role})),mafia_uids:mu,roles:sus.map((p,i)=>({uid:p.uid,name:p.name,role:g.cards[i].role,job:g.profiles[i].job}))}})).error;if(e)return say(e.message);
  const pb={phase:"cards",title:g.title,place:g.place,opening:g.opening,bossName:boss.name,nclues:0,total:g.clues.length,round:0,out:[],suspects:sus.map(p=>p.uid),voteRound:0,mafia:mf,level:pub().level||'medium',setting:g.setting};
  e=(await sb.from("rooms").update({boss_uid:boss.uid,status:"play",pub:pb}).eq("code",S.code)).error;if(e)return say(e.message);
  S.card=null;S.truth=null;refresh(true)},
 async setLevel(v){const r=await sb.from("rooms").update({pub:{...pub(),level:v}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async setMafia(n){const r=await sb.from("rooms").update({pub:{...pub(),mafia:n}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async upd(patch){const pb={...pub(),...patch};const r=await sb.from("rooms").update({pub:pb}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 begin(){A.upd({phase:"play",nclues:1,round:0})},
 nextClue(){const n=pub().nclues;A.upd({phase:"play",nclues:n+1,round:n})},
 async openVote(){await A.upd({phase:"vote",voteRound:pub().voteRound+1,tie:false})},
 async vote(t){const r=await sb.from("votes").upsert({room:S.code,round:pub().voteRound,voter_uid:S.uid,target_uid:t},{onConflict:"room,round,voter_uid"});if(r.error)return say(r.error.message);S.myVote=t;draw()},
 async tally(){
  const p=pub(),alive=p.suspects.filter(u=>!p.out.includes(u));
  const v=(await sb.from("votes").select("*").eq("room",S.code).eq("round",p.voteRound)).data||[];
  const c={};v.forEach(x=>{if(alive.includes(x.target_uid))c[x.target_uid]=(c[x.target_uid]||0)+1});
  const mx=Math.max(0,...Object.values(c));if(mx===0)return say("لسه محدش صوّت");
  const top=Object.keys(c).filter(k=>c[k]===mx);
  if(top.length>1){await sb.from("votes").delete().eq("room",S.code).eq("round",p.voteRound);return A.upd({tie:true,tieNames:top,voteRound:p.voteRound+1})}
  const out=top[0];const T=S.truth;const mu=T.mafia_uids||[T.culprit_uid];const outs0=[...p.out,out];const mafLeft=mu.filter(u=>!outs0.includes(u)).length;const culprit=mafLeft===0;
  const outs=[...p.out,out];const aliveAfter=alive.length-1;
  const lastClue=p.nclues>=p.total;const innoLeft=alive.filter(u=>!outs0.includes(u)&&!mu.includes(u)).length;
  if(culprit||innoLeft<=mafLeft||lastClue){return A.upd({phase:"end",out:outs,lastOut:out,end:{win:culprit?"innocent":"mafia",truth:{culprit:T.culprit,how:T.how,why:T.why,timeline:T.timeline,explain:T.explain,twist:T.twist},roles:T.roles,mafiaNames:mu.map(pname)}})}
  return A.upd({phase:"result",out:outs,lastOut:out,tie:false})},
 afterResult(){A.nextClue()},
 async again(){await sb.from("rooms").update({status:"lobby",boss_uid:null,pub:{}}).eq("code",S.code);await sb.from("votes").delete().eq("room",S.code);S.card=null;S.truth=null;S.myVote=null;refresh(true)},
 toggle(k){S[k]=!S[k];draw()}
};
window.F13=A;
function head(t){const ex=isHost()?(S.confirmExit?`<div class="card warn">تقفل الغرفة وكل اللاعبين يرجعوا للقائمة الرئيسية؟ <button class="btn red" onclick="F13.exitRoom()">أيوه، اقفل الغرفة</button><button class="btn alt" onclick="F13.cancelExit()">لأ</button></div>`:`<button class="btn alt" id="exitbtn" onclick="F13.exitRoom()">🚪 خروج وإنهاء الغرفة للجميع</button>`):"";return ex+`<div class="tag">غرفة <b>${esc(S.code)}</b> · ${esc(S.name)}</div><h2>${t}</h2>`}
function cardHTML(k){return `<div class="card ${k.role==='مافيوزي'?'secret':''}"><b class="big">${k.role==='مافيوزي'?'😈 إنت المافيوزي':'🕵️ إنت بريء'}</b><br><b>الوظيفة:</b> ${esc(k.job)}<br><b>دافعك الممكن:</b> ${esc(k.motive)}<br><b>اللي تعرفه:</b> ${esc(k.knows)}<br><b>هدفك:</b> ${esc(k.goal)}</div>`}
function cluesHTML(p){if(!isBoss()||!S.truth)return"";return S.truth.clues.slice(0,p.nclues||0).map((k,j)=>`<div class="card clue"><div class="tag">الدليل ${j+1} · ${esc(k.type)}</div><b>${esc(k.title)}</b><br>${esc(k.text)}</div>`).reverse().join("")}
function alive(p){return (p.suspects||[]).filter(u=>!(p.out||[]).includes(u))}
function draw(){
 if(S.err){app.innerHTML=`<h2>خطأ</h2><div class="card warn">${esc(S.err)}</div>`;return}
 if(!S.uid){app.innerHTML=`<div class="center hint">جاري الاتصال...</div>`;return}
 if(!S.code||!S.room){
  document.body.dataset.scene='noir';
  app.innerHTML=`<h1>🗂️ ${esc(GAME_NAME)}</h1><div class="tag">${esc(GAME_TAG)}</div>
<div class="card"><div class="row"><input type="text" id="nm" placeholder="اسمك" value="${esc(S.name)}" oninput="F13.setName(this.value)"><select onchange="F13.setG(this.value)" style="max-width:90px;padding:12px;border-radius:10px;background:#10131a;color:#e9e6df;border:1px solid #333c52"><option value="m" ${S.female?'':'selected'}>ذكر</option><option value="f" ${S.female?'selected':''}>أنثى</option></select></div></div>
<button class="btn" onclick="F13.create()">🕵️ إنشاء غرفة جديدة</button>
<div class="card"><input type="text" id="code" placeholder="كود الغرفة (4 حروف)" maxlength="4" style="text-transform:uppercase;text-align:center;font-size:22px;letter-spacing:6px"><button class="btn alt" onclick="F13.join()">دخول الغرفة</button></div>`;return}
 const p=pub();let h="";
 if(S.room.status==="lobby"){
  h=head("👥 اللوبي")+`<div class="card big center">كود الغرفة<br><b style="font-size:42px;letter-spacing:8px;color:#f2c14e">${esc(S.code)}</b><div class="hint">صحابك يفتحوا نفس الرابط ويدخلوا بالكود</div></div>
<div class="card">${S.players.map(x=>`<div>${x.uid===S.room.host_uid?'👑 ':'🙂 '}${esc(x.name)}</div>`).join("")}</div><div class="hint">${S.players.length} لاعب (من 4 ل 20). المافيا بوس بيتختار عشوائي لما صاحب الغرفة يبدأ.</div>`+(isHost()?`<div class="card">عدد المافيوزي: <button class="btn ${pub().mafia===2?'alt':''}" onclick="F13.setMafia(1)">1</button><button class="btn ${pub().mafia===2?'':'alt'}" ${S.players.length<7?'disabled':''} onclick="F13.setMafia(2)">2 (من 7 لاعبين)</button></div>`:`<div class="hint center">عدد المافيوزي: ${pub().mafia===2?2:1}</div>`)+(isHost()?`<div class="card">مستوى الصعوبة:<div class="row">${[['easy','سهل'],['medium','متوسط'],['hard','صعب']].map(x=>`<button class="btn ${(pub().level||'medium')===x[0]?'':'alt'}" onclick="F13.setLevel('${x[0]}')">${x[1]}</button>`).join('')}</div><div class="hint">سهل: أدلة أوضح. صعب: أدلة بتشير لناس كتير والتشويش أكتر (بس الحل ليه دايمًا إجابة واحدة).</div></div>`:`<div class="hint center">الصعوبة: ${({easy:'سهل',medium:'متوسط',hard:'صعب'})[pub().level||'medium']}</div>`)+(isHost()?`<button class="btn red" ${S.players.length<4||S.players.length>MAXP?'disabled':''} onclick="F13.start()">ابدأ القضية 🔎</button>`:'<div class="hint center">مستنيين صاحب الغرفة يبدأ...</div>')+`<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }else if(p.phase==="cards"){
  h=head(esc(p.title))+`<div class="card">👑 <b>المافيا بوس:</b> ${esc(p.bossName)}</div>`;
  if(isBoss()){h+=`<div class="card secret"><b>إنت المافيا بوس.</b> إنت اللي بتقرأ القصة والأدلة بصوت عالٍ وبتدير التصويت. استنى كل اللاعبين يشوفوا بطاقاتهم.</div>`+bossFile()+`<button class="btn red" onclick="F13.begin()">▶️ ابدأ القضية واكشف الدليل الأول</button>`}
  else h+=`<div class="hint">بطاقتك سرية. اضغط لإظهارها واخفيها بعد ما تقراها.</div>`+(S.showCard&&S.card?cardHTML(S.card)+`<button class="btn" onclick="F13.toggle('showCard')">إخفاء البطاقة</button>`:`<button class="btn" onclick="F13.toggle('showCard')">🔒 اعرض بطاقتي</button>`)+`<div class="hint center">مستنيين المافيا بوس يبدأ...</div>`
 }else if(p.phase==="play"||p.phase==="result"){
  h=head(esc(p.title)+" - الجولة "+(p.round+1))+`<div class="hint">المتبقي: ${alive(p).map(pname).map(esc).join("، ")}</div>`;
  if(p.round===0)h+=`<div class="card big">${esc(p.opening)}</div>`;
  if(p.phase==="result")h+=`<div class="card big">تم إخراج <b>${esc(pname(p.lastOut))}</b></div>`;
  h+=cluesHTML(p);if(!isBoss()&&p.phase==='play')h+=`<div class="hint center">الدليل بيتقرأ من المافيا بوس. اسمعوه وناقشوا.</div>`;
  if(isBoss()){h+=`<div class="hint warn">إنت المافيا بوس: اقرأ الدليل بصوت عالٍ.</div>`+(p.phase==="result"?`<button class="btn" onclick="F13.afterResult()">▶️ الجولة الجاية (دليل جديد)</button>`:`<button class="btn red" onclick="F13.openVote()">🛑 إنهاء الجولة وفتح التصويت</button>`)+bossFile()}
  else{h+=(S.showCard&&S.card?cardHTML(S.card)+`<button class="btn alt" onclick="F13.toggle('showCard')">إخفاء بطاقتي</button>`:`<button class="btn alt" onclick="F13.toggle('showCard')">🔒 بطاقتي</button>`)}
 }else if(p.phase==="vote"){
  h=head("🗳️ التصويت")+(p.tie?`<div class="card warn">تعادل. كل واحد من المتعادلين يدافع 30 ثانية وبعدين صوتوا تاني.</div>`:"");
  if(isBoss()){const al=alive(p);h+=`<div class="card">وصلت ${S.votes.length} من ${al.length} أصوات</div><button class="btn red" onclick="F13.tally()">🛑 إنهاء التصويت وإعلان النتيجة</button>`+cluesHTML(p)}
  else if(!alive(p).includes(S.uid))h+=`<div class="card">إنت خارج اللعبة. اتفرج.</div>`;
  else h+=`<div class="hint">صوتك سري. اختار الأكتر شكًا.</div><div class="card">${alive(p).filter(u=>u!==S.uid).map(u=>`<div class="vote"><span>${esc(pname(u))}</span><button class="btn ${S.myVote===u?'':'alt'}" onclick="F13.vote('${u}')">${S.myVote===u?'✔ صوتك':'صوّت'}</button></div>`).join("<hr>")}</div>`
 }else if(p.phase==="end"){
  const e=p.end;h=head(e.win==="innocent"?"🎉 فاز الأبرياء":"😈 فاز المافيوزي")+`<div class="card"><b>الجاني:</b> ${esc(e.truth.culprit)}<br><b>الكيف:</b> ${esc(e.truth.how)}<br><b>الدافع:</b> ${esc(e.truth.why)}<br><b>التوقيت:</b> ${esc(e.truth.timeline)}</div><div class="card"><b>تفسير الأدلة</b><br>${e.truth.explain.map((x,i)=>`${i+1}. ${esc(x)}`).join("<br><br>")}</div><div class="card"><b>التويست:</b> ${esc(e.truth.twist)}</div><h3>الأدوار والأسرار</h3><div class="card">${e.roles.map(r=>`<b>${esc(r.name)}</b> (${esc(r.job)}) - ${r.role==='مافيوزي'?'😈 مافيوزي':'بريء'}`).join("<hr>")}</div>`+(isHost()?`<button class="btn red" onclick="F13.again()">🔁 قضية جديدة بنفس اللاعبين</button>`:'<div class="hint center">صاحب الغرفة يقدر يبدأ قضية جديدة.</div>')+`<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }
 {const sc=SCENES[p.setting]?p.setting:'noir';document.body.dataset.scene=(S.room&&S.room.status!=='lobby')?sc:'noir';const md=(SCENES[sc]||{}).m;if(md&&S.room&&S.room.status!=='lobby'&&p.phase!=='end')h=h.replace('</h2>','</h2><div class="mood">'+md+'</div>')}
 app.innerHTML=h;
}
function bossFile(){const t=S.truth;if(!t)return"";return `<button class="btn alt" onclick="F13.toggle('showSecret')">🕴️ ${S.showSecret?'إخفاء':'إظهار'} ملف مافيا بوس السري</button>`+(S.showSecret?`<div class="card secret"><b>الجاني:</b> ${esc(t.culprit)}<br><b>كل الأدلة مقدمًا:</b><br>${t.clues.map((c,i)=>`${i+1}. ${esc(c.title)}: ${esc(c.text)}`).join("<br>")}<br><b>الكيف:</b> ${esc(t.how)}<br><b>الدافع:</b> ${esc(t.why)}<br><b>التوقيت:</b> ${esc(t.timeline)}</div><div class="card"><b>دوافع وملفات الكل:</b><br>${(t.profiles||[]).map(x=>`<b>${esc(x.name)}</b> (${esc(x.job)})${x.role==='مافيوزي'?' 😈':''}: ${esc(x.motive)}`).join('<br>')}</div><div class="card"><b>تفسير الأدلة:</b><br>${t.explain.map((x,i)=>`${i+1}. ${esc(x)}`).join("<br><br>")}</div><div class="card"><b>التويست:</b> ${esc(t.twist)}</div>`:"")}
window.addEventListener("load",()=>{init().then(()=>{if(S.code)sub()})});
})();
