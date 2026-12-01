(function(){
const GAME_NAME="الجاني بينكم"; // اسم اللعبة: غيّره من هنا فقط
const GAME_TAG="كل شخص لديه قصة، لكن أحدهم يخفي الحقيقة.";
const SCENES={noir:{m:""},hotel:{m:"🌙 ليلة مطيرة في الفندق. الأسانسير واقف، والممرات هادية بشكل مريب."},museum:{m:"🏛️ قاعات المتحف مضلمة، وخطوات الحراس بتتردد بين التماثيل."},company:{m:"🏢 الأدوار فاضية بعد منتصف الليل، وضوء الشاشات هو الوحيد الصاحي."},ship:{m:"🚢 النيل ساكن، والسفينة بتتهز ببطء، وكل واحد فيها عنده سبب يخاف."},hospital:{m:"🏥 ممرات المستشفى بيضا وباردة، وصوت الأجهزة بيكسر الصمت."},train:{m:"🚆 القطار ماشي في الضلمة، والعربات بتهتهز، ومفيش مكان تهرب منه."},mansion:{m:"🏚️ القصر القديم بيزيق، والرياح بتخبط في الشبابيك، والضوء الوحيد في المكتبة."}};
const SB_URL="https://yqoavxrpgeiucihdfqyn.supabase.co", SB_KEY="sb_publishable_Rtr67gV03a59Q4LQ5CAB0A_Lw8xKrm8";
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{storage:window.localStorage,persistSession:true,autoRefreshToken:true}});
const app=document.getElementById("app");
const S={uid:null,name:localStorage.getItem("f13name")||"",female:localStorage.getItem("f13g")==="f",code:localStorage.getItem("f13room")||"",room:null,players:[],card:null,truth:null,votes:[],myVote:null,err:"",busy:false,confirmExit:false,showCard:false,showTruth:false,showProfiles:false,cardCase:null,showSnd:false};
const say=m=>{const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),4000)};
const SND={on:localStorage.getItem("f13snd")!=="0",ui:localStorage.getItem("f13sndui")!=="0",amb:localStorage.getItem("f13sndamb")!=="0",uiVol:(()=>{const v=parseFloat(localStorage.getItem("f13snduivol"));return isNaN(v)?1:Math.min(1,Math.max(0,v))})(),ambVol:(()=>{const v=parseFloat(localStorage.getItem("f13sndambvol"));return isNaN(v)?1:Math.min(1,Math.max(0,v))})()};
const saveSnd=()=>{localStorage.setItem("f13snd",SND.on?"1":"0");localStorage.setItem("f13sndui",SND.ui?"1":"0");localStorage.setItem("f13sndamb",SND.amb?"1":"0");localStorage.setItem("f13snduivol",String(SND.uiVol));localStorage.setItem("f13sndambvol",String(SND.ambVol))};
// ---------- الأصوات (WebAudio، من غير أي ملفات) ----------
const SFX=(()=>{let ac=null,noiseBuf=null,master=null,uiG=null,an=null,anBuf=null;
 let amb={type:null,nodes:null,gain:null,base:.03},wantAmb=null;
 const ctx=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ac=new C()}catch(e){return null}}if(ac.state==='suspended')ac.resume();return ac};
 const bus=()=>{const a=ctx();if(!a)return null;if(!master){master=a.createGain();master.gain.value=.9;master.connect(a.destination);uiG=a.createGain();uiG.gain.value=SND.uiVol;uiG.connect(master);an=a.createAnalyser();an.fftSize=1024;master.connect(an);anBuf=new Float32Array(an.fftSize)}uiG.gain.value=SND.uiVol;return master};
 const vol=()=>{if(uiG&&ac)uiG.gain.setTargetAtTime(SND.uiVol,ac.currentTime,.05);if(amb.gain&&ac){amb.base=.03*SND.ambVol;amb.gain.gain.setTargetAtTime(amb.base,ac.currentTime,.15)}};
 const level=()=>{if(!an)return 0;an.getFloatTimeDomainData(anBuf);let sum=0;for(let i=0;i<anBuf.length;i++)sum+=anBuf[i]*anBuf[i];return Math.sqrt(sum/anBuf.length)};
 const tone=(f,dur,type,gain,when,slideTo)=>{if(!SND.on||!SND.ui)return;const a=ctx();const out=bus();if(!a||!out)return;if(!a)return;const t=a.currentTime+(when||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain||.06,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(uiG||out);o.start(t);o.stop(t+dur+.03)};
 const PRESET={theft:{bp:820,drone:110,lfo:.08},blackmail:{bp:600,drone:98,lfo:.12},sabotage:{bp:1250,drone:140,lfo:.2},horror:{bp:400,drone:70,lfo:.05},murder:{bp:500,drone:82,lfo:.07},noir:{bp:700,drone:96,lfo:.06}};
 const noise=()=>{const a=ctx();if(!a)return null;if(!noiseBuf){noiseBuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return noiseBuf};
 const stopAmb=()=>{if(!amb.nodes)return;const a=ctx();if(a&&amb.gain){amb.gain.gain.cancelScheduledValues(a.currentTime);amb.gain.gain.setTargetAtTime(.0001,a.currentTime,.15)}const nd=amb.nodes;setTimeout(()=>{nd.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect&&n.disconnect()}catch(e){}})},600);amb.nodes=null;amb.gain=null;amb.type=null};
 const startAmb=()=>{if(!SND.on||!SND.amb)return;const a=ctx();if(!a||!wantAmb)return;if(amb.type===wantAmb)return;stopAmb();
  const pr=PRESET[wantAmb]||PRESET.noir;
  const g=a.createGain();amb.base=.03*SND.ambVol;g.gain.setValueAtTime(.0001,a.currentTime);g.gain.setTargetAtTime(amb.base,a.currentTime,1.2);g.connect(a.destination);
  const src=a.createBufferSource();src.buffer=noise();src.loop=true;
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=pr.bp;bp.Q.value=.8;
  const ng=a.createGain();ng.gain.value=.55;
  src.connect(bp);bp.connect(ng);ng.connect(g);
  const dr=a.createOscillator();dr.type='sine';dr.frequency.value=pr.drone;
  const dg=a.createGain();dg.gain.value=.35;
  dr.connect(dg);dg.connect(g);
  const lfo=a.createOscillator();lfo.type='sine';lfo.frequency.value=pr.lfo;
  const lg=a.createGain();lg.gain.value=.18;
  lfo.connect(lg);lg.connect(dg.gain);
  src.start();dr.start();lfo.start();
  amb={type:wantAmb,nodes:[src,dr,lfo],gain:g,base:.03*SND.ambVol};
 };
 return {
  unlock(){ctx()},
  tap(){tone(760,.09,'triangle',.18);tone(1240,.05,'sine',.07,.01)},
  vote(){tone(420,.1,'square',.12);tone(640,.14,'triangle',.1,.06)},
  clue(){[660,880,1170].forEach((f,i)=>tone(f,.2,'sine',.14,i*.07))},
  out(){ if(amb.gain&&ac){const g=amb.gain.gain;g.cancelScheduledValues(ac.currentTime);g.setTargetAtTime(.003,ac.currentTime,.08);g.setTargetAtTime(amb.base,ac.currentTime+1.3,1.0)}
   tone(190,.5,'sawtooth',.16,0,95);tone(120,.6,'sine',.14,.05,62)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.32,'sine',.14,i*.1))},
  lose(){[392,311,262].forEach((f,i)=>tone(f,.36,'sine',.14,i*.13))},
  amb(t){wantAmb=t||'noir';if(!SND.on||!SND.amb){stopAmb();return}startAmb()},
  ambStop(){wantAmb=null;stopAmb()},
  resumeAmb(){if(wantAmb)startAmb()},
  level(){return level()},
  vol(){vol()},vols(){return{ui:uiG?uiG.gain.value:null,amb:amb&&amb.gain?amb.gain.gain.value:null,base:amb?amb.base:null}},
  state(){return ac?ac.state:'none'}
 }})();
let sfxArmed=false;
const armSfx=()=>{if(sfxArmed)return;sfxArmed=true;SFX.unlock();SFX.resumeAmb();document.removeEventListener('pointerdown',armSfx,true);document.removeEventListener('touchstart',armSfx,true)};
document.addEventListener('pointerdown',armSfx,true);document.addEventListener('touchstart',armSfx,true);
let sfxState=null;
function sfxWatch(p){
 if(!sfxState){sfxState={clues:(p.clues||[]).length,phase:p.phase,out:p.lastOut||null};return}
 if((p.clues||[]).length>sfxState.clues)SFX.clue();
 if(p.phase==="result"&&sfxState.phase!=="result"&&p.lastOut)SFX.out();
 if(p.phase==="end"&&sfxState.phase!=="end"){if(p.end&&p.end.win==="innocent")SFX.win();else SFX.lose()}
 sfxState={clues:(p.clues||[]).length,phase:p.phase,out:p.lastOut||null};
 ambWatch(p);
}
function ambWatch(p){const on=(S.room&&S.room.status!=="lobby"&&p.phase!=="end"&&p.crime);if(on)SFX.amb(p.crime);else SFX.ambStop()}
const MAXP=20, MINP=4;
document.title=GAME_NAME;
const bgEl=document.createElement('div');bgEl.id='bg';bgEl.innerHTML='<div class="sky"></div><div class="skyline"></div><div class="fog f1"></div><div class="fog f2"></div><div class="rain"></div><div class="vig"></div>';document.body.prepend(bgEl);document.body.dataset.scene='noir';
const crimeEl=document.createElement('div');crimeEl.id='crime';document.body.appendChild(crimeEl);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isHost=()=>!!(S.room&&S.room.host_uid===S.uid);
const pname=u=>{const p=S.players.find(x=>x.uid===u);return p?p.name:"؟"};
const pub=()=>(S.room&&S.room.pub)||{};
const alive=p=>(p.suspects||[]).filter(u=>!(p.out||[]).includes(u));
const LVN={easy:'سهل',medium:'متوسط',hard:'صعب'};
const splitOf=c=>Object.keys(c).map(k=>({uid:k,count:c[k]})).sort((a,b)=>b.count-a.count);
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
 S.room=r.data;S.players=p.data||[];sfxWatch(pub());
 if(!S.players.find(x=>x.uid===S.uid)){S.code="";S.room=null;localStorage.removeItem("f13room");draw();return}
 if(S.room.status!=="lobby"){
  if(!S.card||S.cardCase!==(pub().caseAt||0)){const c=await sb.from("cards").select("card").eq("room",S.code).eq("player_uid",S.uid).limit(1);S.card=c.data&&c.data[0]?c.data[0].card:null;if(S.card){S.cardCase=pub().caseAt||0;S.showCard=false}}
  if(isHost()&&!S.truth){const t=await sb.from("secrets").select("truth").eq("room",S.code).maybeSingle();S.truth=t.data?t.data.truth:null}
  const ph=pub().phase;
  if(ph==="vote"){
   if(isHost()){const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound);S.votes=v.data||[];
    const k=pub().voteRound+":"+S.votes.length;if((pub().voteCount||0)!==S.votes.length&&S._vck!==k){S._vck=k;A.upd({voteCount:S.votes.length})}}
   else{const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound).eq("voter_uid",S.uid).maybeSingle();S.myVote=v.data?v.data.target_uid:null}
  }else{S.myVote=null;S.votes=[]}
 }else if(S.card||S.cardCase){S.card=null;S.cardCase=null;S.showCard=false}
 const sig=JSON.stringify([S.room,S.players.map(x=>x.uid),S.card?1:0,S.truth?1:0,S.votes.length,S.myVote]);
 if(sig!==lastSig){lastSig=sig;draw()}
}
function sub(){sb.channel("room-"+S.code).on("postgres_changes",{event:"*",schema:"public",table:"rooms",filter:"code=eq."+S.code},()=>refresh()).on("postgres_changes",{event:"*",schema:"public",table:"players",filter:"room=eq."+S.code},()=>refresh()).subscribe()}
function rcode(){const a="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function nxClue(p){const list=[...(p.clues||[])];const i=list.length;let added=false;if(S.truth&&i<S.truth.clues.length){const c=S.truth.clues[i];list.push({type:c.type,title:c.title,text:c.text});added=true}return {list,added}}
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
  if(!r.data||r.data.status==="closed")return say("الغرفة مش موجودة أو اتقفلت");
  const c=await sb.from("players").select("id",{count:"exact",head:true}).eq("room",code);
  const mine=await sb.from("players").select("id").eq("room",code).eq("uid",S.uid).maybeSingle();
  if(!mine.data&&(c.count||0)>=MAXP)return say("الغرفة مليانة (الحد الأقصى 20 لاعب)");
  if(r.data.status!=="lobby"&&!mine.data)return say("القضية بدأت بالفعل، مينفعش تدخل جديد");
  if(!mine.data){const p=await sb.from("players").insert({room:code,uid:S.uid,name:S.name.trim(),female:S.female});if(p.error)return say(p.error.message)}
  S.code=code;localStorage.setItem("f13room",code);sub();refresh(true)},
 async exitRoom(){if(!isHost())return;if(!S.confirmExit){S.confirmExit=true;draw();return}S.confirmExit=false;const r=await sb.from("rooms").update({status:"closed"}).eq("code",S.code);if(r.error)return say(r.error.message);A.leave()},
 cancelExit(){S.confirmExit=false;draw()},
 leave(){S.code="";S.room=null;S.card=null;S.cardCase=null;S.truth=null;S.myVote=null;localStorage.removeItem("f13room");draw()},
 async setLevel(v){const r=await sb.from("rooms").update({pub:{...pub(),level:v}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async setMafia(n){const r=await sb.from("rooms").update({pub:{...pub(),mafia:n}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async setKnow(v){const r=await sb.from("rooms").update({pub:{...pub(),mafiaKnow:v}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async upd(patch){const pb={...pub(),...patch};const r=await sb.from("rooms").update({pub:pb}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 // ---------- بدء القضية ----------
 async start(){
  if(!isHost())return;
  if(S.busy)return; S.busy=true; try{ return await A._start() } finally { S.busy=false } },
 async _start(){
  if(S.players.length<MINP)return say("لازم 4 لاعبين على الأقل");
  if(S.players.length>MAXP)return say("الحد الأقصى 20 لاعب");
  const n=S.players.length, lvl=pub().level||'medium';
  const mf=(pub().mafia===2&&n>=7)?2:1, know=pub().mafiaKnow!==false;
  const g=generateCase(S.players.map(p=>({name:p.name,female:p.female})),0,{mafia:mf,level:lvl,mafiaKnow:know});
  await sb.from("cards").delete().eq("room",S.code);await sb.from("secrets").delete().eq("room",S.code);await sb.from("votes").delete().eq("room",S.code);
  const rows=S.players.map((p,i)=>{const c=g.cards[i];const k={role:c.role,goal:c.goal};if(c.how)k.how=c.how;if(c.partner)k.partner=c.partner;return {room:S.code,player_uid:p.uid,card:k}});
  let e=(await sb.from("cards").insert(rows)).error;
  if(e){ // الصفوف القديمة لسه موجودة: نكتب فوقها بدل ما نضيف
   e=(await sb.from("cards").upsert(rows)).error;
   if(e){e=null;
    for(const r of rows){const u=await sb.from("cards").update({card:r.card}).eq("room",S.code).eq("player_uid",r.player_uid);if(u.error){e=u.error;break}}
   }
  }
  if(e)return say(e.message);
  {const mine=(await sb.from("cards").select("card").eq("room",S.code).eq("player_uid",S.uid).limit(1)).data; // تأكيد إن بطاقة صاحب الغرفة وصلت
   if(!mine||!mine[0]){const r2=rows.find(x=>x.player_uid===S.uid);
    if(r2){const i2=await sb.from("cards").insert([r2]);
     if(i2.error){const u2=await sb.from("cards").update({card:r2.card}).eq("room",S.code).eq("player_uid",S.uid);if(u2.error)return say(u2.error.message)}
    }
   }}
  const mu=g.mafia.map(i=>S.players[i].uid);
  const roles=S.players.map((p,i)=>({uid:p.uid,name:p.name,role:g.cards[i].role,job:g.profiles[i].job,motive:g.profiles[i].motive}));
  const profiles={};S.players.forEach((p,i)=>{profiles[p.uid]={job:g.profiles[i].job,motive:g.profiles[i].motive}});
  const truth={...g.truth,clues:g.clues,culprit_uid:S.players[g.culprit].uid,mafia_uids:mu,roles};
  e=(await sb.from("secrets").insert({room:S.code,truth})).error;
  if(e&&/duplicate key/i.test(e.message)){e=(await sb.from("secrets").update({truth}).eq("room",S.code)).error}
  if(e)return say(e.message);
  const pb={phase:"play",crime:g.crime,crimeName:g.crimeName,title:g.title,place:g.place,opening:g.opening,setting:g.setting,level:lvl,mafia:mf,mafiaKnow:know,profiles,
   clues:[{type:g.clues[0].type,title:g.clues[0].title,text:g.clues[0].text}],nclues:1,total:g.clues.length,round:0,caseAt:Date.now(),out:[],voteRound:0,suspects:S.players.map(p=>p.uid),tie:false,lastOut:null,noElim:false};
  e=(await sb.from("rooms").update({status:"play",pub:pb}).eq("code",S.code)).error;if(e)return say(e.message);
  S.card=null;S.truth=null;S.votes=[];S.myVote=null;S.showCard=false;refresh(true)},
 // ---------- الكشف عن دليل ----------
 async reveal(){
  if(!isHost()||!S.truth)return;
  const p=pub(),first=p.phase==="brief",i=(p.clues||[]).length,cl=[...(p.clues||[])];
  if(i<S.truth.clues.length){const c=S.truth.clues[i];cl.push({type:c.type,title:c.title,text:c.text})}
  await A.upd({phase:"play",clues:cl,nclues:cl.length,round:first?0:(p.round||0)+1,tie:false,lastOut:null,noElim:false,lastRole:""})
 },
 async openVote(){if(!isHost())return;if(pub().phase==="vote")return;await A.upd({phase:"vote",voteRound:(pub().voteRound||0)+1,tie:false,revote:false,lastOut:null,noElim:false,lastRole:"",newClue:false,voteCount:0})},
 async vote(t){const p=pub();if(!el(p).includes(S.uid))return;const r=await sb.from("votes").upsert({room:S.code,round:p.voteRound,voter_uid:S.uid,target_uid:t},{onConflict:"room,round,voter_uid"});if(r.error)return say(r.error.message);S.myVote=t;SFX.vote();draw()},
 // ---------- الفرز ----------
 async tally(){
  if(!isHost())return;
  const p=pub(),al=alive(p),jury=al.length===2;
  const voters=jury?(p.out||[]):al;
  const v=(await sb.from("votes").select("*").eq("room",S.code).eq("round",p.voteRound)).data||[];
  const c={};v.forEach(x=>{if(voters.includes(x.voter_uid)&&al.includes(x.target_uid)&&x.voter_uid!==x.target_uid)c[x.target_uid]=(c[x.target_uid]||0)+1});
  const mx=Math.max(0,...Object.values(c));
  if(mx===0)return say(jury?"لسه محدش من اللي برا صوّت":"لسه محدش صوّت");
  const top=Object.keys(c).filter(k=>c[k]===mx);
  if(top.length>1){
   if(!p.revote)return A.upd({phase:"vote",revote:true,tie:true,tieNames:top.map(pname),voteRound:(p.voteRound||0)+1,voteCount:0});
   const cl2=nxClue(p);
   return A.upd({phase:"result",tie:true,noElim:true,lastOut:null,lastRole:"",revote:false,tieNames:top.map(pname),split:splitOf(c),clues:cl2.list,nclues:cl2.list.length,round:(p.round||0)+1,newClue:cl2.added})
  }
  const out=top[0],T=S.truth,mu=T.mafia_uids||[T.culprit_uid];
  const outRole=((T.roles||[]).find(r=>r.uid===out)||{}).role||"بريء";
  const outs=[...(p.out||[]),out],alAfter=al.filter(u=>u!==out);
  const mafLeft=alAfter.filter(u=>mu.includes(u)).length;
  if(mafLeft===0)return A.finish("innocent",outs,outRole);
  if(jury)return A.finish("mafia",outs,outRole);
  const cl2=nxClue(p);
  return A.upd({phase:"result",out:outs,lastOut:out,lastRole:outRole,split:splitOf(c),outRoles:{...(p.outRoles||{}),[out]:outRole},tie:false,noElim:false,revote:false,clues:cl2.list,nclues:cl2.list.length,round:(p.round||0)+1,newClue:cl2.added})
 },
 async finish(win,outs,lastRole){
  const T=S.truth,p=pub();
  const end={win,lastRole:lastRole||"",truth:{culprit:T.culprit,how:T.how,why:T.why,timeline:T.timeline,explain:T.explain,twist:T.twist},roles:T.roles,mafiaNames:(T.mafia_uids||[]).map(pname),opening:p.opening};
  await A.upd({phase:"end",out:outs||p.out||[],end})
 },
 async again(){if(!isHost())return;await sb.from("rooms").update({status:"lobby",pub:{level:pub().level||'medium',mafia:pub().mafia||1,mafiaKnow:pub().mafiaKnow!==false}}).eq("code",S.code);await sb.from("votes").delete().eq("room",S.code);S.card=null;S.truth=null;S.myVote=null;S.votes=[];S.showCard=false;refresh(true)},
 toggle(k){S[k]=!S[k];draw()},
 sndSheet(){S.showSnd=!S.showSnd;draw()},
 copyCode(){const t=S.code;const done=()=>{const el=document.getElementById("copied");if(el)el.textContent="تم نسخ الكود ✓";SFX.play("tap")};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(()=>fallback())}else fallback();
  function fallback(){const i=document.createElement("textarea");i.value=t;i.style.position="fixed";i.style.opacity="0";document.body.appendChild(i);i.select();try{document.execCommand("copy");done()}catch(e){}document.body.removeChild(i)}},
 shareWA(){const url=location.origin+location.pathname;const msg="يلا نلعب "+GAME_NAME+"! 🕵️\nافتح الرابط: "+url+"\nكود الغرفة: "+S.code;window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank")},

 sndVol(k,v){const val=Math.min(100,Math.max(0,parseInt(v||'0',10)||0))/100;SND[k+'Vol']=val;saveSnd();SFX.vol();const lab=document.getElementById('vol_'+k);if(lab)lab.textContent=Math.round(val*100)+'%'}, 
 sndKey(k){SND[k]=!SND[k];saveSnd();if(!SND.on||!SND.amb)SFX.ambStop();else if(S.room&&pub().crime&&S.room.status!=="lobby"&&pub().phase!=="end")SFX.amb(pub().crime);draw()},
 muteAll(){SND.on=!SND.on;saveSnd();if(!SND.on)SFX.ambStop();else if(S.room&&pub().crime&&S.room.status!=="lobby"&&pub().phase!=="end")SFX.amb(pub().crime);draw()}
};
function el(p){const al=alive(p);return al.length===2?(p.out||[]).filter(u=>(p.outRoles||{})[u]!=='مافيوزي'):al}
window.F13=A;A.sfx=SFX;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.classList.contains('novoice'))SFX.tap()},true);
const muteBtn=()=>`<button class="btn alt sndbtn" onclick="F13.sndSheet()" aria-label="إعدادات الصوت">${SND.on?"🔊":"🔇"}</button>`;
function head(t){const ex=isHost()?(S.confirmExit?`<div class="card warn">تقفل الغرفة وكل اللاعبين يرجعوا للقائمة الرئيسية؟ <button class="btn red" onclick="F13.exitRoom()">أيوه، اقفل الغرفة</button><button class="btn alt" onclick="F13.cancelExit()">لأ</button></div>`:`<button class="btn alt" id="exitbtn" onclick="F13.exitRoom()">🚪 خروج وإنهاء الغرفة للجميع</button>`):`<button class="btn alt" id="exitbtn" onclick="F13.leave()">🚪 خروج للقائمة</button>`;return ex+muteBtn()+(S.showSnd?sndSheetHTML(true):"")+`<div class="tag">غرفة <b>${esc(S.code)}</b> · ${esc(S.name)}${isHost()?' · 👑 صاحب الغرفة':''}</div>`+((S.room&&S.room.status!=="lobby"&&pub().phase!=="end")?roundRail(pub()):"")+`<h2>${t}</h2>`}
function volRow(k,label){const v=Math.round(SND[k+"Vol"]*100);return `<label class="volrow"><span class="volLab"><span>${label}</span><b id="vol_${k}">${v}%</b></span><input class="vol" type="range" min="0" max="100" step="5" value="${v}" aria-label="${label}" oninput="F13.sndVol('${k}',this.value)"></label>`}
function sndCardHTML(close){return `<div class="card sndcard"><div class="sndhead"><b>الصوت</b>${close?`<button class="btn alt sndclose" onclick="F13.sndSheet()">إغلاق</button>`:""}</div><div class="sndrow"><button class="btn ${SND.ui?"":"alt"}" onclick="F13.sndKey('ui')">أصوات الواجهة: ${SND.ui?"شغالة":"مقفولة"}</button>${volRow("ui","مستوى أصوات الواجهة")}<button class="btn ${SND.amb?"":"alt"}" onclick="F13.sndKey('amb')">الخلفية الصوتية: ${SND.amb?"شغالة":"مقفولة"}</button>${volRow("amb","مستوى الخلفية الصوتية")}<button class="btn ${SND.on?"":"red"}" onclick="F13.muteAll()">${SND.on?"🔊 الصوت شغال":"🔇 الصوت مقفول"}</button></div><div class="hint">الاختيار والمستويات بيتحفظوا على الجهاز ده لوحده.</div></div>`}
function sndSheetHTML(close){return sndCardHTML(close)}
function actionBar(){
 if(!S.room||S.room.status==="lobby")return "";
 const p=pub();
 if(p.phase!=="play"&&p.phase!=="result"&&p.phase!=="vote")return "";
 if(p.phase==="vote"){
  if(isHost())return `<div class="actionbar"><button class="btn red" onclick="F13.tally()">🛑 اقفل التصويت وأعلن النتيجة</button></div>`;
  const me=el(p).includes(S.uid);
  if(!me)return "";
  const v=S.myVote?`صوتك: ${esc(pname(S.myVote))}`:"لسه مصوّتش";
  return `<div class="actionbar"><div class="barstat ${S.myVote?'on':''}">${v}<span class="hint"> · تقدر تغيّره لحد ما النتيجة تتعلن</span></div></div>`;
 }
 if(isHost())return `<div class="actionbar"><button class="btn red" onclick="F13.openVote()">🛑 إنهاء الجولة وفتح التصويت</button></div>`;
 return "";
}
function roundRail(p){const total=Math.max(1,p.total||6),n=Math.min(total,(p.round||0)+1);
 return `<div class="rail"><span class="railLabel">الجولة ${n} من ${total}</span><span class="dots">${Array.from({length:total},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join("")}</span></div>`}
function myCard(){
 if(!S.card)return"";
 const m=S.card.role==='مافيوزي';
 return (S.showCard?`<div class="card ${m?'secret':''}"><b class="big">${m?'😈 إنت المافيوزي':'🕵️ إنت بريء'}</b>${m&&S.card.how?`<br><b>اللي عملته:</b> ${esc(S.card.how)}`:''}${m&&S.card.partner?`<br><b>شريكك:</b> ${esc(S.card.partner)}`:''}${!m?`<br>مهمتك: تعرف مين المافيوزي وتطرده بالتصويت.`:''}<br><b>هدفك:</b> ${esc(S.card.goal||'')}</div><button class="btn alt" onclick="F13.toggle('showCard')">إخفاء بطاقتي</button>`:`<button class="btn" onclick="F13.toggle('showCard')">🔒 اعرض بطاقتي (سرية)</button>`)
}
function splitHTML(p){const sp=p.split||[];if(!sp.length)return "";
 const mx=Math.max(...sp.map(x=>x.count))||1;
 return `<div class="split"><div class="hint">توزيع الأصوات: عدد بس، من غير أسماء</div>${sp.map(x=>`<div class="srow"><span class="sname">${esc(pname(x.uid))}</span><span class="strack"><span class="sfill" style="width:${Math.max(8,Math.round(x.count/mx*100))}%"></span></span><b>${x.count}</b></div>`).join("")}</div>`}
function profilesHTML(p){
 const pr=p.profiles||{};
 return `<h3>الملفات المكشوفة للكل</h3><div class="card">${S.players.filter(x=>(p.suspects||[]).includes(x.uid)).map(x=>{const q=pr[x.uid]||{};const outd=(p.out||[]).includes(x.uid);return `<div class="prof${outd?' dim':''}"><b>${esc(x.name)}</b>${outd?' <span class="hint">(خرج)</span>':''}<br><span class="hint">الوظيفة:</span> ${esc(q.job||'')}<br><span class="hint">سبب الشك:</span> ${esc(q.motive||'')}</div>`}).join("<hr>")}</div>`
}
function openHTML(p){if(!p.opening)return"";return `<details class="card big" ${((p.round||0)===0)?"open":""}><summary>📖 ملخص القضية: إيه اللي حصل</summary><div style="margin-top:8px">${esc(p.opening)}</div></details>`}
const CLUEICON={
 'ورقي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>',
 'رقمي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 9h4M7 12h7"/></svg>',
 'صوتي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="13" width="4" height="7" rx="1.6"/><rect x="17.5" y="13" width="4" height="7" rx="1.6"/></svg>',
 'مركّب':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="2.6"/><circle cx="17.5" cy="17.5" r="2.6"/><path d="M9 9l6 6M8.6 17.4 15.4 6.6" opacity=".55"/></svg>'
};
function cluesHTML(p){
 const cl=p.clues||[];if(!cl.length)return"";
 const total=cl.length;
 return cl.map((k,j)=>{const isNew=(j===total-1&&total>1);
  const ic=CLUEICON[k.type]||CLUEICON['ورقي'];
  return `<div class="card clue${isNew?' new':''}">${isNew?'<div class="ribbon">دليل جديد</div>':''}<div class="tag cluehead"><span class="cico">${ic}</span> الدليل ${j+1} · ${esc(k.type)}</div><b>${esc(k.title)}</b><br>${esc(k.text)}</div>`}).reverse().join("")
}
function draw(){
 if(S.err){app.innerHTML=`<h2>خطأ</h2><div class="card warn">${esc(S.err)}</div>`;return}
 if(!S.uid){app.innerHTML=`<div class="center hint">جاري الاتصال...</div>`;return}
 if(!S.code||!S.room){
  document.body.dataset.scene='noir';
  app.innerHTML=`<h1>🗂️ ${esc(GAME_NAME)}</h1><div class="tag">${esc(GAME_TAG)}</div>
<div class="card"><div class="row"><input type="text" id="nm" placeholder="اسمك" value="${esc(S.name)}" oninput="F13.setName(this.value)"><select onchange="F13.setG(this.value)" style="max-width:90px;padding:12px;border-radius:10px;background:#10131a;color:#e9e6df;border:1px solid #333c52"><option value="m" ${S.female?'':'selected'}>ذكر</option><option value="f" ${S.female?'selected':''}>أنثى</option></select></div></div>
<button class="btn" onclick="F13.create()">🕵️ إنشاء غرفة جديدة</button>
<div class="card"><input type="text" id="code" placeholder="كود الغرفة (4 حروف)" maxlength="4" style="text-transform:uppercase;text-align:center;font-size:22px;letter-spacing:6px"><button class="btn alt" onclick="F13.join()">دخول الغرفة</button></div>`+sndSheetHTML(false)+`<div class="hint center">© 2026 Yousef Sultan</div>`;return}
 const p=pub();let h="";
 if(S.room.status==="lobby"){
  const lvl=pub().level||'medium',mf=pub().mafia===2?2:1,kn=pub().mafiaKnow!==false;
  h=head("👥 اللوبي")+`<div class="card big center codecard"><div class="hint">كود الغرفة</div><b class="bigcode" id="roomcode">${esc(S.code)}</b><div class="sharerow"><button class="btn" onclick="F13.copyCode()">📋 انسخ الكود</button><button class="btn alt" onclick="F13.shareWA()">💬 شارك على واتساب</button></div><div class="hint" id="copied">صحابك يفتحوا نفس الرابط ويدخلوا بالكود</div></div>
<div class="card">${S.players.map(x=>`<div>${x.uid===S.room.host_uid?'👑 ':'🙂 '}${esc(x.name)}</div>`).join("")}</div><div class="hint">${S.players.length} لاعب (من 4 ل 20). كل اللاعبين مشتبهين، وواحد منهم بس هو المافيوزي.</div>`+
  (isHost()?`<div class="card">عدد المافيوزي:<div class="row"><button class="btn ${mf===1?'':'alt'}" onclick="F13.setMafia(1)">1</button><button class="btn ${mf===2?'':'alt'}" ${S.players.length<7?'disabled':''} onclick="F13.setMafia(2)">2 (من 7 لاعبين)</button></div></div>`+
   (mf===2?`<div class="card">المافيوزيين يعرفوا بعض؟<div class="row"><button class="btn ${kn?'':'alt'}" onclick="F13.setKnow(true)">أيوه، يعرفوا بعض</button><button class="btn ${kn?'alt':''}" onclick="F13.setKnow(false)">لأ، كل واحد لوحده</button></div></div>`:"")+
   `<div class="card">مستوى الصعوبة:<div class="row">${[['easy','سهل'],['medium','متوسط'],['hard','صعب']].map(x=>`<button class="btn ${lvl===x[0]?'':'alt'}" onclick="F13.setLevel('${x[0]}')">${x[1]}</button>`).join('')}</div><div class="hint">سهل: أدلة أوضح. صعب: أدلة بتشير لناس كتير والتشويش أكتر (بس الحل ليه دايمًا إجابة واحدة).</div></div>`+sndCardHTML(false)+``+
   `<button class="btn red" ${S.players.length<MINP||S.players.length>MAXP?'disabled':''} onclick="F13.start()">ابدأ القضية 🔎</button>`:`<div class="hint center">المستوى: ${LVN[lvl]} · المافيوزي: ${mf}${mf===2?(kn?' (يعرفوا بعض)':' (مش عارفين بعض)'):''}</div><div class="hint center">مستنيين صاحب الغرفة يبدأ...</div>`)+
  `<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }else if(p.phase==="play"||p.phase==="result"||p.phase==="brief"){
  const al=alive(p);
  h=head(esc(p.title)+" · الجولة "+((p.round||0)+1))+`<div class="hint">المتبقي (${al.length}): ${al.map(pname).map(esc).join("، ")}</div>`;
  if(p.phase==="result"){
   if(p.noElim)h+=`<div class="card warn">تعادل تاني في نفس الجولة (${(p.tieNames||[]).map(esc).join("، ")}): محدش خرج. ${p.newClue?"وصل دليل جديد تحت، والجولة الجاية بتبدأ بتصويت جديد.":"الأدلة خلصت، والجولة الجاية بتبدأ بتصويت جديد."}</div>`;
   else{const isMaf=(p.lastRole||"")==="مافيوزي";
    h+=`<div class="card big reveal"><div class="stamp">خرج من التحقيق</div><div class="outname dim">${esc(pname(p.lastOut))}</div><div class="rolebadge ${isMaf?'maf':'inn'}">${isMaf?'😈 مافيوزي':'🕵️ بريء'}</div>${splitHTML(p)}</div>`;}
  }
  h+=openHTML(p)+cluesHTML(p);
  if(al.length===2)h+=`<div class="card warn">بقى فيه اتنين بس. كل اللي خرجوا بيرجعوا يصوّتوا بين الاتنين.</div>`;
  h+=myCard();
  if(S.showProfiles)h+=profilesHTML(p)+`<button class="btn alt" onclick="F13.toggle('showProfiles')">إخفاء الملفات</button>`;
  else h+=`<button class="btn alt" onclick="F13.toggle('showProfiles')">📁 الملفات المكشوفة للكل</button>`;
  if(isHost())h+=`<div class="card"><button class="btn red" onclick="F13.openVote()">🛑 إنهاء الجولة وفتح التصويت</button><div class="hint">التصويت إجباري كل جولة، وكل جولة بتبدأ بدليل جديد. صوت واحد لكل لاعب في كل تصويت.</div></div>`
  else h+=`<div class="hint center">صاحب الغرفة هو اللي بينهي الجولة ويفتح التصويت.</div>`
 }else if(p.phase==="vote"){
  const al=alive(p),jury=al.length===2,me=el(p).includes(S.uid);
  h=head(jury?"🗳️ تصويت النهاية":"🗳️ التصويت")+(p.revote?`<div class="card warn">تعادل في التصويت: إعادة تصويت مرة واحدة بدون دليل جديد. لو تعادل تاني، محدش بيخرج والجولة اللي بعدها بتبدأ بدليل جديد.</div>`:"");
  if(jury)h+=`<div class="hint">لو حصل تعادل في تصويت النهاية، محدش بيخرج في الجولة دي، والجولة الجاية فيها تصويت جديد. مفيش فوز بالتعادل.</div><div class="hint">آخر اتنين: ${al.map(pname).map(esc).join(" و ")}. اللي خرجوا من اللعبة بس هما اللي يصوّتوا، ما عدا المافيوزي اللي خرج.</div>`;
  {const vc=isHost()?S.votes.length:(p.voteCount||0),vm=el(p).length;h+=`<div class="voteprog${vm>0&&vc>=vm?' done':''}">${vm>0&&vc>=vm?'✅':'🗳️'} <b>${vc}</b> من <b>${vm}</b> صوّتوا</div>`}
  if(!me){const fin=al.includes(S.uid),outd=(p.out||[]).includes(S.uid);
   h+=`<div class="card">${jury&&fin?"إنت من آخر اتنين، القرار في إيد اللي برا.":jury&&outd?"إنت خرجت كمان، والمافيوزي اللي خرج مش بيصوّت في تصويت النهاية. اتفرج.":"إنت خارج اللعبة. اتفرج."}</div>`}
  else h+=`<div class="hint">صوتك سري. اختار الأكتر شكًا وثبّت صوتك عليه. صوت واحد محسوب، وتقدر تغيّره لحد ما النتيجة تتعلن.</div><div class="vgrid">${al.filter(u=>u!==S.uid).map(u=>{const sel=S.myVote===u;return `<button class="vcard${sel?' sel':''}" onclick="F13.vote('${u}')"><span class="vface">${sel?'📌':'🕵️'}</span><span class="vname">${esc(pname(u))}</span><span class="vact">${sel?'✔ صوتك مثبّت':'ثبّت صوتك'}</span></button>`}).join("")}</div>`;
  if(isHost())h+=`<button class="btn red" onclick="F13.tally()">🛑 اقفل التصويت وأعلن النتيجة</button>`;
  h+=openHTML(p)+cluesHTML(p)
 }else if(p.phase==="end"){
  const e=p.end;
  h=head(e.win==="innocent"?"🎉 فاز الأبرياء":"😈 فاز المافيوزي")+
   `<div class="sharecard"><div class="scstamp">ملف القضية</div><div class="scgame">🗂️ ${esc(GAME_NAME)}</div><div class="sctitle">${esc(p.title||"")}</div><div class="scwin ${e.win==="innocent"?'inn':'maf'}">${e.win==="innocent"?"🎉 فاز الأبرياء":"😈 فاز المافيا"}</div><div class="scline">الجاني: <b>${esc((e.mafiaNames||[]).join(" و ")||e.truth.culprit)}</b></div><div class="scplayers">${(e.roles||[]).map(r=>`<span class="scp${r.role==='مافيوزي'?' m':''}">${r.role==='مافيوزي'?'😈':'🕵️'} ${esc(r.name)}</span>`).join("")}</div><div class="scfoot">📸 خد سكرين شوت للكارت ده وشاركه مع اللي لعبوا</div></div>`+
   (e.note?`<div class="card warn">${esc(e.note)}</div>`:"")+
   (e.lastRole?`<div class="card">آخر واحد خرج كان: <b>${esc(e.lastRole)}</b></div>`:"")+
   `<div class="card"><b>الجاني:</b> ${esc(e.truth.culprit)}<br><b>الكيف:</b> ${esc(e.truth.how)}<br><b>الدافع:</b> ${esc(e.truth.why)}<br><b>التوقيت:</b> ${esc(e.truth.timeline)}</div>`+
   `<div class="card"><b>تفسير الأدلة</b><br>${e.truth.explain.map((x,i)=>`${i+1}. ${esc(x)}`).join("<br><br>")}</div>`+
   `<div class="card"><b>التويست:</b> ${esc(e.truth.twist)}</div>`+
   `<h3>الأدوار والوظائف والدوافع</h3><div class="card">${e.roles.map(r=>`<b>${esc(r.name)}</b> (${esc(r.job)}) - ${r.role==='مافيوزي'?'😈 مافيوزي':'بريء'}${(p.out||[]).includes(r.uid)?' · خرج':''}<br><span class="hint">سبب الشك:</span> ${esc(r.motive)}`).join("<hr>")}</div>`+
   (isHost()?`<button class="btn red" onclick="F13.again()">🔁 قضية جديدة بنفس اللاعبين</button>`:`<div class="hint center">صاحب الغرفة يقدر يبدأ قضية جديدة.</div>`)+
   `<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }
 document.body.dataset.crime=(S.room&&S.room.status!=='lobby'&&p.crime)?p.crime:'';
{const sc=SCENES[p.setting]?p.setting:'noir';document.body.dataset.scene=(S.room&&S.room.status!=='lobby')?sc:'noir';const md=(SCENES[sc]||{}).m;if(md&&S.room&&S.room.status!=='lobby'&&p.phase!=='end')h=h.replace('</h2>','</h2><div class="mood">'+md+'</div>')}
 h+=actionBar();
 app.innerHTML=h;
 document.body.classList.toggle("hasbar",!!document.querySelector(".actionbar"));
}
window.addEventListener("load",()=>{init().then(()=>{if(S.code)sub()})});
})();
  amb={type:wantAmb,nodes:[src,dr,lfo],gain:g,base:.03*SND.ambVol};
 };
 return {
  unlock(){ctx()},
  tap(){tone(760,.09,'triangle',.18);tone(1240,.05,'sine',.07,.01)},
  vote(){tone(420,.1,'square',.12);tone(640,.14,'triangle',.1,.06)},
  clue(){[660,880,1170].forEach((f,i)=>tone(f,.2,'sine',.14,i*.07))},
  out(){ if(amb.gain&&ac){const g=amb.gain.gain;g.cancelScheduledValues(ac.currentTime);g.setTargetAtTime(.003,ac.currentTime,.08);g.setTargetAtTime(amb.base,ac.currentTime+1.3,1.0)}
   tone(190,.5,'sawtooth',.16,0,95);tone(120,.6,'sine',.14,.05,62)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.32,'sine',.14,i*.1))},
  lose(){[392,311,262].forEach((f,i)=>tone(f,.36,'sine',.14,i*.13))},
  amb(t){wantAmb=t||'noir';if(!SND.on||!SND.amb){stopAmb();return}startAmb()},
  ambStop(){wantAmb=null;stopAmb()},
  resumeAmb(){if(wantAmb)startAmb()},
  level(){return level()},
  vol(){vol()},vols(){return{ui:uiG?uiG.gain.value:null,amb:amb&&amb.gain?amb.gain.gain.value:null,base:amb?amb.base:null}},
  state(){return ac?ac.state:'none'}
 }})();
let sfxArmed=false;
const armSfx=()=>{if(sfxArmed)return;sfxArmed=true;SFX.unlock();SFX.resumeAmb();document.removeEventListener('pointerdown',armSfx,true);document.removeEventListener('touchstart',armSfx,true)};
document.addEventListener('pointerdown',armSfx,true);document.addEventListener('touchstart',armSfx,true);
let sfxState=null;
function sfxWatch(p){
 if(!sfxState){sfxState={clues:(p.clues||[]).length,phase:p.phase,out:p.lastOut||null};return}
 if((p.clues||[]).length>sfxState.clues)SFX.clue();
 if(p.phase==="result"&&sfxState.phase!=="result"&&p.lastOut)SFX.out();
 if(p.phase==="end"&&sfxState.phase!=="end"){if(p.end&&p.end.win==="innocent")SFX.win();else SFX.lose()}
 sfxState={clues:(p.clues||[]).length,phase:p.phase,out:p.lastOut||null};
 ambWatch(p);
}
function ambWatch(p){const on=(S.room&&S.room.status!=="lobby"&&p.phase!=="end"&&p.crime);if(on)SFX.amb(p.crime);else SFX.ambStop()}
const MAXP=20, MINP=4;
document.title=GAME_NAME;
const bgEl=document.createElement('div');bgEl.id='bg';bgEl.innerHTML='<div class="sky"></div><div class="skyline"></div><div class="fog f1"></div><div class="fog f2"></div><div class="rain"></div><div class="vig"></div>';document.body.prepend(bgEl);document.body.dataset.scene='noir';
const crimeEl=document.createElement('div');crimeEl.id='crime';document.body.appendChild(crimeEl);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isHost=()=>!!(S.room&&S.room.host_uid===S.uid);
const pname=u=>{const p=S.players.find(x=>x.uid===u);return p?p.name:"؟"};
const pub=()=>(S.room&&S.room.pub)||{};
const alive=p=>(p.suspects||[]).filter(u=>!(p.out||[]).includes(u));
const LVN={easy:'سهل',medium:'متوسط',hard:'صعب'};
const splitOf=c=>Object.keys(c).map(k=>({uid:k,count:c[k]})).sort((a,b)=>b.count-a.count);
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
 S.room=r.data;S.players=p.data||[];sfxWatch(pub());
 if(!S.players.find(x=>x.uid===S.uid)){S.code="";S.room=null;localStorage.removeItem("f13room");draw();return}
 if(S.room.status!=="lobby"){
  if(!S.card||S.cardCase!==(pub().caseAt||0)){const c=await sb.from("cards").select("card").eq("room",S.code).eq("player_uid",S.uid).limit(1);S.card=c.data&&c.data[0]?c.data[0].card:null;if(S.card){S.cardCase=pub().caseAt||0;S.showCard=false}}
  if(isHost()&&!S.truth){const t=await sb.from("secrets").select("truth").eq("room",S.code).maybeSingle();S.truth=t.data?t.data.truth:null}
  const ph=pub().phase;
  if(ph==="vote"){
   if(isHost()){const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound);S.votes=v.data||[]}
   else{const v=await sb.from("votes").select("*").eq("room",S.code).eq("round",pub().voteRound).eq("voter_uid",S.uid).maybeSingle();S.myVote=v.data?v.data.target_uid:null}
  }else{S.myVote=null;S.votes=[]}
 }else if(S.card||S.cardCase){S.card=null;S.cardCase=null;S.showCard=false}
 const sig=JSON.stringify([S.room,S.players.map(x=>x.uid),S.card?1:0,S.truth?1:0,S.votes.length,S.myVote]);
 if(sig!==lastSig){lastSig=sig;draw()}
}
function sub(){sb.channel("room-"+S.code).on("postgres_changes",{event:"*",schema:"public",table:"rooms",filter:"code=eq."+S.code},()=>refresh()).on("postgres_changes",{event:"*",schema:"public",table:"players",filter:"room=eq."+S.code},()=>refresh()).subscribe()}
function rcode(){const a="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function nxClue(p){const list=[...(p.clues||[])];const i=list.length;let added=false;if(S.truth&&i<S.truth.clues.length){const c=S.truth.clues[i];list.push({type:c.type,title:c.title,text:c.text});added=true}return {list,added}}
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
  if(!r.data||r.data.status==="closed")return say("الغرفة مش موجودة أو اتقفلت");
  const c=await sb.from("players").select("id",{count:"exact",head:true}).eq("room",code);
  const mine=await sb.from("players").select("id").eq("room",code).eq("uid",S.uid).maybeSingle();
  if(!mine.data&&(c.count||0)>=MAXP)return say("الغرفة مليانة (الحد الأقصى 20 لاعب)");
  if(r.data.status!=="lobby"&&!mine.data)return say("القضية بدأت بالفعل، مينفعش تدخل جديد");
  if(!mine.data){const p=await sb.from("players").insert({room:code,uid:S.uid,name:S.name.trim(),female:S.female});if(p.error)return say(p.error.message)}
  S.code=code;localStorage.setItem("f13room",code);sub();refresh(true)},
 async exitRoom(){if(!isHost())return;if(!S.confirmExit){S.confirmExit=true;draw();return}S.confirmExit=false;const r=await sb.from("rooms").update({status:"closed"}).eq("code",S.code);if(r.error)return say(r.error.message);A.leave()},
 cancelExit(){S.confirmExit=false;draw()},
 leave(){S.code="";S.room=null;S.card=null;S.cardCase=null;S.truth=null;S.myVote=null;localStorage.removeItem("f13room");draw()},
 async setLevel(v){const r=await sb.from("rooms").update({pub:{...pub(),level:v}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async setMafia(n){const r=await sb.from("rooms").update({pub:{...pub(),mafia:n}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async setKnow(v){const r=await sb.from("rooms").update({pub:{...pub(),mafiaKnow:v}}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 async upd(patch){const pb={...pub(),...patch};const r=await sb.from("rooms").update({pub:pb}).eq("code",S.code);if(r.error)say(r.error.message);await refresh(true)},
 // ---------- بدء القضية ----------
 async start(){
  if(!isHost())return;
  if(S.busy)return; S.busy=true; try{ return await A._start() } finally { S.busy=false } },
 async _start(){
  if(S.players.length<MINP)return say("لازم 4 لاعبين على الأقل");
  if(S.players.length>MAXP)return say("الحد الأقصى 20 لاعب");
  const n=S.players.length, lvl=pub().level||'medium';
  const mf=(pub().mafia===2&&n>=7)?2:1, know=pub().mafiaKnow!==false;
  const g=generateCase(S.players.map(p=>({name:p.name,female:p.female})),0,{mafia:mf,level:lvl,mafiaKnow:know});
  await sb.from("cards").delete().eq("room",S.code);await sb.from("secrets").delete().eq("room",S.code);await sb.from("votes").delete().eq("room",S.code);
  const rows=S.players.map((p,i)=>{const c=g.cards[i];const k={role:c.role,goal:c.goal};if(c.how)k.how=c.how;if(c.partner)k.partner=c.partner;return {room:S.code,player_uid:p.uid,card:k}});
  let e=(await sb.from("cards").insert(rows)).error;
  if(e){ // الصفوف القديمة لسه موجودة: نكتب فوقها بدل ما نضيف
   e=(await sb.from("cards").upsert(rows)).error;
   if(e){e=null;
    for(const r of rows){const u=await sb.from("cards").update({card:r.card}).eq("room",S.code).eq("player_uid",r.player_uid);if(u.error){e=u.error;break}}
   }
  }
  if(e)return say(e.message);
  {const mine=(await sb.from("cards").select("card").eq("room",S.code).eq("player_uid",S.uid).limit(1)).data; // تأكيد إن بطاقة صاحب الغرفة وصلت
   if(!mine||!mine[0]){const r2=rows.find(x=>x.player_uid===S.uid);
    if(r2){const i2=await sb.from("cards").insert([r2]);
     if(i2.error){const u2=await sb.from("cards").update({card:r2.card}).eq("room",S.code).eq("player_uid",S.uid);if(u2.error)return say(u2.error.message)}
    }
   }}
  const mu=g.mafia.map(i=>S.players[i].uid);
  const roles=S.players.map((p,i)=>({uid:p.uid,name:p.name,role:g.cards[i].role,job:g.profiles[i].job,motive:g.profiles[i].motive}));
  const profiles={};S.players.forEach((p,i)=>{profiles[p.uid]={job:g.profiles[i].job,motive:g.profiles[i].motive}});
  const truth={...g.truth,clues:g.clues,culprit_uid:S.players[g.culprit].uid,mafia_uids:mu,roles};
  e=(await sb.from("secrets").insert({room:S.code,truth})).error;
  if(e&&/duplicate key/i.test(e.message)){e=(await sb.from("secrets").update({truth}).eq("room",S.code)).error}
  if(e)return say(e.message);
  const pb={phase:"play",crime:g.crime,crimeName:g.crimeName,title:g.title,place:g.place,opening:g.opening,setting:g.setting,level:lvl,mafia:mf,mafiaKnow:know,profiles,
   clues:[{type:g.clues[0].type,title:g.clues[0].title,text:g.clues[0].text}],nclues:1,total:g.clues.length,round:0,caseAt:Date.now(),out:[],voteRound:0,suspects:S.players.map(p=>p.uid),tie:false,lastOut:null,noElim:false};
  e=(await sb.from("rooms").update({status:"play",pub:pb}).eq("code",S.code)).error;if(e)return say(e.message);
  S.card=null;S.truth=null;S.votes=[];S.myVote=null;S.showCard=false;refresh(true)},
 // ---------- الكشف عن دليل ----------
 async reveal(){
  if(!isHost()||!S.truth)return;
  const p=pub(),first=p.phase==="brief",i=(p.clues||[]).length,cl=[...(p.clues||[])];
  if(i<S.truth.clues.length){const c=S.truth.clues[i];cl.push({type:c.type,title:c.title,text:c.text})}
  await A.upd({phase:"play",clues:cl,nclues:cl.length,round:first?0:(p.round||0)+1,tie:false,lastOut:null,noElim:false,lastRole:""})
 },
 async openVote(){if(!isHost())return;if(pub().phase==="vote")return;await A.upd({phase:"vote",voteRound:(pub().voteRound||0)+1,tie:false,revote:false,lastOut:null,noElim:false,lastRole:"",newClue:false})},
 async vote(t){const p=pub();if(!el(p).includes(S.uid))return;const r=await sb.from("votes").upsert({room:S.code,round:p.voteRound,voter_uid:S.uid,target_uid:t},{onConflict:"room,round,voter_uid"});if(r.error)return say(r.error.message);S.myVote=t;SFX.vote();draw()},
 // ---------- الفرز ----------
 async tally(){
  if(!isHost())return;
  const p=pub(),al=alive(p),jury=al.length===2;
  const voters=jury?(p.out||[]):al;
  const v=(await sb.from("votes").select("*").eq("room",S.code).eq("round",p.voteRound)).data||[];
  const c={};v.forEach(x=>{if(voters.includes(x.voter_uid)&&al.includes(x.target_uid)&&x.voter_uid!==x.target_uid)c[x.target_uid]=(c[x.target_uid]||0)+1});
  const mx=Math.max(0,...Object.values(c));
  if(mx===0)return say(jury?"لسه محدش من اللي برا صوّت":"لسه محدش صوّت");
  const top=Object.keys(c).filter(k=>c[k]===mx);
  if(top.length>1){
   if(!p.revote)return A.upd({phase:"vote",revote:true,tie:true,tieNames:top.map(pname),voteRound:(p.voteRound||0)+1});
   const cl2=nxClue(p);
   return A.upd({phase:"result",tie:true,noElim:true,lastOut:null,lastRole:"",revote:false,tieNames:top.map(pname),split:splitOf(c),clues:cl2.list,nclues:cl2.list.length,round:(p.round||0)+1,newClue:cl2.added})
  }
  const out=top[0],T=S.truth,mu=T.mafia_uids||[T.culprit_uid];
  const outRole=((T.roles||[]).find(r=>r.uid===out)||{}).role||"بريء";
  const outs=[...(p.out||[]),out],alAfter=al.filter(u=>u!==out);
  const mafLeft=alAfter.filter(u=>mu.includes(u)).length;
  if(mafLeft===0)return A.finish("innocent",outs,outRole);
  if(jury)return A.finish("mafia",outs,outRole);
  const cl2=nxClue(p);
  return A.upd({phase:"result",out:outs,lastOut:out,lastRole:outRole,split:splitOf(c),outRoles:{...(p.outRoles||{}),[out]:outRole},tie:false,noElim:false,revote:false,clues:cl2.list,nclues:cl2.list.length,round:(p.round||0)+1,newClue:cl2.added})
 },
 async finish(win,outs,lastRole){
  const T=S.truth,p=pub();
  const end={win,lastRole:lastRole||"",truth:{culprit:T.culprit,how:T.how,why:T.why,timeline:T.timeline,explain:T.explain,twist:T.twist},roles:T.roles,mafiaNames:(T.mafia_uids||[]).map(pname),opening:p.opening};
  await A.upd({phase:"end",out:outs||p.out||[],end})
 },
 async again(){if(!isHost())return;await sb.from("rooms").update({status:"lobby",pub:{level:pub().level||'medium',mafia:pub().mafia||1,mafiaKnow:pub().mafiaKnow!==false}}).eq("code",S.code);await sb.from("votes").delete().eq("room",S.code);S.card=null;S.truth=null;S.myVote=null;S.votes=[];S.showCard=false;refresh(true)},
 toggle(k){S[k]=!S[k];draw()},
 sndSheet(){S.showSnd=!S.showSnd;draw()},
 copyCode(){const t=S.code;const done=()=>{const el=document.getElementById("copied");if(el)el.textContent="تم نسخ الكود ✓";SFX.play("tap")};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(()=>fallback())}else fallback();
  function fallback(){const i=document.createElement("textarea");i.value=t;i.style.position="fixed";i.style.opacity="0";document.body.appendChild(i);i.select();try{document.execCommand("copy");done()}catch(e){}document.body.removeChild(i)}},
 shareWA(){const url=location.origin+location.pathname;const msg="يلا نلعب "+GAME_NAME+"! 🕵️\nافتح الرابط: "+url+"\nكود الغرفة: "+S.code;window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank")},

 sndVol(k,v){const val=Math.min(100,Math.max(0,parseInt(v||'0',10)||0))/100;SND[k+'Vol']=val;saveSnd();SFX.vol();const lab=document.getElementById('vol_'+k);if(lab)lab.textContent=Math.round(val*100)+'%'}, 
 sndKey(k){SND[k]=!SND[k];saveSnd();if(!SND.on||!SND.amb)SFX.ambStop();else if(S.room&&pub().crime&&S.room.status!=="lobby"&&pub().phase!=="end")SFX.amb(pub().crime);draw()},
 muteAll(){SND.on=!SND.on;saveSnd();if(!SND.on)SFX.ambStop();else if(S.room&&pub().crime&&S.room.status!=="lobby"&&pub().phase!=="end")SFX.amb(pub().crime);draw()}
};
function el(p){const al=alive(p);return al.length===2?(p.out||[]).filter(u=>(p.outRoles||{})[u]!=='مافيوزي'):al}
window.F13=A;A.sfx=SFX;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.classList.contains('novoice'))SFX.tap()},true);
const muteBtn=()=>`<button class="btn alt sndbtn" onclick="F13.sndSheet()" aria-label="إعدادات الصوت">${SND.on?"🔊":"🔇"}</button>`;
function head(t){const ex=isHost()?(S.confirmExit?`<div class="card warn">تقفل الغرفة وكل اللاعبين يرجعوا للقائمة الرئيسية؟ <button class="btn red" onclick="F13.exitRoom()">أيوه، اقفل الغرفة</button><button class="btn alt" onclick="F13.cancelExit()">لأ</button></div>`:`<button class="btn alt" id="exitbtn" onclick="F13.exitRoom()">🚪 خروج وإنهاء الغرفة للجميع</button>`):`<button class="btn alt" id="exitbtn" onclick="F13.leave()">🚪 خروج للقائمة</button>`;return ex+muteBtn()+(S.showSnd?sndSheetHTML(true):"")+`<div class="tag">غرفة <b>${esc(S.code)}</b> · ${esc(S.name)}${isHost()?' · 👑 صاحب الغرفة':''}</div>`+((S.room&&S.room.status!=="lobby"&&pub().phase!=="end")?roundRail(pub()):"")+`<h2>${t}</h2>`}
function volRow(k,label){const v=Math.round(SND[k+"Vol"]*100);return `<label class="volrow"><span class="volLab"><span>${label}</span><b id="vol_${k}">${v}%</b></span><input class="vol" type="range" min="0" max="100" step="5" value="${v}" aria-label="${label}" oninput="F13.sndVol('${k}',this.value)"></label>`}
function sndCardHTML(close){return `<div class="card sndcard"><div class="sndhead"><b>الصوت</b>${close?`<button class="btn alt sndclose" onclick="F13.sndSheet()">إغلاق</button>`:""}</div><div class="sndrow"><button class="btn ${SND.ui?"":"alt"}" onclick="F13.sndKey('ui')">أصوات الواجهة: ${SND.ui?"شغالة":"مقفولة"}</button>${volRow("ui","مستوى أصوات الواجهة")}<button class="btn ${SND.amb?"":"alt"}" onclick="F13.sndKey('amb')">الخلفية الصوتية: ${SND.amb?"شغالة":"مقفولة"}</button>${volRow("amb","مستوى الخلفية الصوتية")}<button class="btn ${SND.on?"":"red"}" onclick="F13.muteAll()">${SND.on?"🔊 الصوت شغال":"🔇 الصوت مقفول"}</button></div><div class="hint">الاختيار والمستويات بيتحفظوا على الجهاز ده لوحده.</div></div>`}
function sndSheetHTML(close){return sndCardHTML(close)}
function actionBar(){
 if(!S.room||S.room.status==="lobby")return "";
 const p=pub();
 if(p.phase!=="play"&&p.phase!=="result"&&p.phase!=="vote")return "";
 if(p.phase==="vote"){
  if(isHost())return `<div class="actionbar"><button class="btn red" onclick="F13.tally()">🛑 اقفل التصويت وأعلن النتيجة</button></div>`;
  const me=el(p).includes(S.uid);
  if(!me)return "";
  const v=S.myVote?`صوتك: ${esc(pname(S.myVote))}`:"لسه مصوّتش";
  return `<div class="actionbar"><div class="barstat ${S.myVote?'on':''}">${v}<span class="hint"> · تقدر تغيّره لحد ما النتيجة تتعلن</span></div></div>`;
 }
 if(isHost())return `<div class="actionbar"><button class="btn red" onclick="F13.openVote()">🛑 إنهاء الجولة وفتح التصويت</button></div>`;
 return "";
}
function roundRail(p){const total=Math.max(1,p.total||6),n=Math.min(total,(p.round||0)+1);
 return `<div class="rail"><span class="railLabel">الجولة ${n} من ${total}</span><span class="dots">${Array.from({length:total},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join("")}</span></div>`}
function myCard(){
 if(!S.card)return"";
 const m=S.card.role==='مافيوزي';
 return (S.showCard?`<div class="card ${m?'secret':''}"><b class="big">${m?'😈 إنت المافيوزي':'🕵️ إنت بريء'}</b>${m&&S.card.how?`<br><b>اللي عملته:</b> ${esc(S.card.how)}`:''}${m&&S.card.partner?`<br><b>شريكك:</b> ${esc(S.card.partner)}`:''}${!m?`<br>مهمتك: تعرف مين المافيوزي وتطرده بالتصويت.`:''}<br><b>هدفك:</b> ${esc(S.card.goal||'')}</div><button class="btn alt" onclick="F13.toggle('showCard')">إخفاء بطاقتي</button>`:`<button class="btn" onclick="F13.toggle('showCard')">🔒 اعرض بطاقتي (سرية)</button>`)
}
function splitHTML(p){const sp=p.split||[];if(!sp.length)return "";
 const mx=Math.max(...sp.map(x=>x.count))||1;
 return `<div class="split"><div class="hint">توزيع الأصوات: عدد بس، من غير أسماء</div>${sp.map(x=>`<div class="srow"><span class="sname">${esc(pname(x.uid))}</span><span class="strack"><span class="sfill" style="width:${Math.max(8,Math.round(x.count/mx*100))}%"></span></span><b>${x.count}</b></div>`).join("")}</div>`}
function profilesHTML(p){
 const pr=p.profiles||{};
 return `<h3>الملفات المكشوفة للكل</h3><div class="card">${S.players.filter(x=>(p.suspects||[]).includes(x.uid)).map(x=>{const q=pr[x.uid]||{};const outd=(p.out||[]).includes(x.uid);return `<div class="prof${outd?' dim':''}"><b>${esc(x.name)}</b>${outd?' <span class="hint">(خرج)</span>':''}<br><span class="hint">الوظيفة:</span> ${esc(q.job||'')}<br><span class="hint">سبب الشك:</span> ${esc(q.motive||'')}</div>`}).join("<hr>")}</div>`
}
function openHTML(p){if(!p.opening)return"";return `<details class="card big" ${((p.round||0)===0)?"open":""}><summary>📖 ملخص القضية: إيه اللي حصل</summary><div style="margin-top:8px">${esc(p.opening)}</div></details>`}
const CLUEICON={
 'ورقي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>',
 'رقمي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 9h4M7 12h7"/></svg>',
 'صوتي':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="13" width="4" height="7" rx="1.6"/><rect x="17.5" y="13" width="4" height="7" rx="1.6"/></svg>',
 'مركّب':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="2.6"/><circle cx="17.5" cy="17.5" r="2.6"/><path d="M9 9l6 6M8.6 17.4 15.4 6.6" opacity=".55"/></svg>'
};
function cluesHTML(p){
 const cl=p.clues||[];if(!cl.length)return"";
 const total=cl.length;
 return cl.map((k,j)=>{const isNew=(j===total-1&&total>1);
  const ic=CLUEICON[k.type]||CLUEICON['ورقي'];
  return `<div class="card clue${isNew?' new':''}">${isNew?'<div class="ribbon">دليل جديد</div>':''}<div class="tag cluehead"><span class="cico">${ic}</span> الدليل ${j+1} · ${esc(k.type)}</div><b>${esc(k.title)}</b><br>${esc(k.text)}</div>`}).reverse().join("")
}
function draw(){
 if(S.err){app.innerHTML=`<h2>خطأ</h2><div class="card warn">${esc(S.err)}</div>`;return}
 if(!S.uid){app.innerHTML=`<div class="center hint">جاري الاتصال...</div>`;return}
 if(!S.code||!S.room){
  document.body.dataset.scene='noir';
  app.innerHTML=`<h1>🗂️ ${esc(GAME_NAME)}</h1><div class="tag">${esc(GAME_TAG)}</div>
<div class="card"><div class="row"><input type="text" id="nm" placeholder="اسمك" value="${esc(S.name)}" oninput="F13.setName(this.value)"><select onchange="F13.setG(this.value)" style="max-width:90px;padding:12px;border-radius:10px;background:#10131a;color:#e9e6df;border:1px solid #333c52"><option value="m" ${S.female?'':'selected'}>ذكر</option><option value="f" ${S.female?'selected':''}>أنثى</option></select></div></div>
<button class="btn" onclick="F13.create()">🕵️ إنشاء غرفة جديدة</button>
<div class="card"><input type="text" id="code" placeholder="كود الغرفة (4 حروف)" maxlength="4" style="text-transform:uppercase;text-align:center;font-size:22px;letter-spacing:6px"><button class="btn alt" onclick="F13.join()">دخول الغرفة</button></div>`+sndSheetHTML(false)+`<div class="hint center">© 2026 Yousef Sultan</div>`;return}
 const p=pub();let h="";
 if(S.room.status==="lobby"){
  const lvl=pub().level||'medium',mf=pub().mafia===2?2:1,kn=pub().mafiaKnow!==false;
  h=head("👥 اللوبي")+`<div class="card big center codecard"><div class="hint">كود الغرفة</div><b class="bigcode" id="roomcode">${esc(S.code)}</b><div class="sharerow"><button class="btn" onclick="F13.copyCode()">📋 انسخ الكود</button><button class="btn alt" onclick="F13.shareWA()">💬 شارك على واتساب</button></div><div class="hint" id="copied">صحابك يفتحوا نفس الرابط ويدخلوا بالكود</div></div>
<div class="card">${S.players.map(x=>`<div>${x.uid===S.room.host_uid?'👑 ':'🙂 '}${esc(x.name)}</div>`).join("")}</div><div class="hint">${S.players.length} لاعب (من 4 ل 20). كل اللاعبين مشتبهين، وواحد منهم بس هو المافيوزي.</div>`+
  (isHost()?`<div class="card">عدد المافيوزي:<div class="row"><button class="btn ${mf===1?'':'alt'}" onclick="F13.setMafia(1)">1</button><button class="btn ${mf===2?'':'alt'}" ${S.players.length<7?'disabled':''} onclick="F13.setMafia(2)">2 (من 7 لاعبين)</button></div></div>`+
   (mf===2?`<div class="card">المافيوزيين يعرفوا بعض؟<div class="row"><button class="btn ${kn?'':'alt'}" onclick="F13.setKnow(true)">أيوه، يعرفوا بعض</button><button class="btn ${kn?'alt':''}" onclick="F13.setKnow(false)">لأ، كل واحد لوحده</button></div></div>`:"")+
   `<div class="card">مستوى الصعوبة:<div class="row">${[['easy','سهل'],['medium','متوسط'],['hard','صعب']].map(x=>`<button class="btn ${lvl===x[0]?'':'alt'}" onclick="F13.setLevel('${x[0]}')">${x[1]}</button>`).join('')}</div><div class="hint">سهل: أدلة أوضح. صعب: أدلة بتشير لناس كتير والتشويش أكتر (بس الحل ليه دايمًا إجابة واحدة).</div></div>`+sndCardHTML(false)+``+
   `<button class="btn red" ${S.players.length<MINP||S.players.length>MAXP?'disabled':''} onclick="F13.start()">ابدأ القضية 🔎</button>`:`<div class="hint center">المستوى: ${LVN[lvl]} · المافيوزي: ${mf}${mf===2?(kn?' (يعرفوا بعض)':' (مش عارفين بعض)'):''}</div><div class="hint center">مستنيين صاحب الغرفة يبدأ...</div>`)+
  `<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }else if(p.phase==="play"||p.phase==="result"||p.phase==="brief"){
  const al=alive(p);
  h=head(esc(p.title)+" · الجولة "+((p.round||0)+1))+`<div class="hint">المتبقي (${al.length}): ${al.map(pname).map(esc).join("، ")}</div>`;
  if(p.phase==="result"){
   if(p.noElim)h+=`<div class="card warn">تعادل تاني في نفس الجولة (${(p.tieNames||[]).map(esc).join("، ")}): محدش خرج. ${p.newClue?"وصل دليل جديد تحت، والجولة الجاية بتبدأ بتصويت جديد.":"الأدلة خلصت، والجولة الجاية بتبدأ بتصويت جديد."}</div>`;
   else{const isMaf=(p.lastRole||"")==="مافيوزي";
    h+=`<div class="card big reveal"><div class="stamp">خرج من التحقيق</div><div class="outname dim">${esc(pname(p.lastOut))}</div><div class="rolebadge ${isMaf?'maf':'inn'}">${isMaf?'😈 مافيوزي':'🕵️ بريء'}</div>${splitHTML(p)}</div>`;}
  }
  h+=openHTML(p)+cluesHTML(p);
  if(al.length===2)h+=`<div class="card warn">بقى فيه اتنين بس. كل اللي خرجوا بيرجعوا يصوّتوا بين الاتنين.</div>`;
  h+=myCard();
  if(S.showProfiles)h+=profilesHTML(p)+`<button class="btn alt" onclick="F13.toggle('showProfiles')">إخفاء الملفات</button>`;
  else h+=`<button class="btn alt" onclick="F13.toggle('showProfiles')">📁 الملفات المكشوفة للكل</button>`;
  if(isHost())h+=`<div class="card"><button class="btn red" onclick="F13.openVote()">🛑 إنهاء الجولة وفتح التصويت</button><div class="hint">التصويت إجباري كل جولة، وكل جولة بتبدأ بدليل جديد. صوت واحد لكل لاعب في كل تصويت.</div></div>`
  else h+=`<div class="hint center">صاحب الغرفة هو اللي بينهي الجولة ويفتح التصويت.</div>`
 }else if(p.phase==="vote"){
  const al=alive(p),jury=al.length===2,me=el(p).includes(S.uid);
  h=head(jury?"🗳️ تصويت النهاية":"🗳️ التصويت")+(p.revote?`<div class="card warn">تعادل في التصويت: إعادة تصويت مرة واحدة بدون دليل جديد. لو تعادل تاني، محدش بيخرج والجولة اللي بعدها بتبدأ بدليل جديد.</div>`:"");
  if(jury)h+=`<div class="hint">لو حصل تعادل في تصويت النهاية، محدش بيخرج في الجولة دي، والجولة الجاية فيها تصويت جديد. مفيش فوز بالتعادل.</div><div class="hint">آخر اتنين: ${al.map(pname).map(esc).join(" و ")}. اللي خرجوا من اللعبة بس هما اللي يصوّتوا، ما عدا المافيوزي اللي خرج.</div>`;
  if(!me){const fin=al.includes(S.uid),outd=(p.out||[]).includes(S.uid);
   h+=`<div class="card">${jury&&fin?"إنت من آخر اتنين، القرار في إيد اللي برا.":jury&&outd?"إنت خرجت كمان، والمافيوزي اللي خرج مش بيصوّت في تصويت النهاية. اتفرج.":"إنت خارج اللعبة. اتفرج."}</div>`}
  else h+=`<div class="hint">صوتك سري. اختار الأكتر شكًا وثبّت صوتك عليه. صوت واحد محسوب، وتقدر تغيّره لحد ما النتيجة تتعلن.</div><div class="vgrid">${al.filter(u=>u!==S.uid).map(u=>{const sel=S.myVote===u;return `<button class="vcard${sel?' sel':''}" onclick="F13.vote('${u}')"><span class="vface">${sel?'📌':'🕵️'}</span><span class="vname">${esc(pname(u))}</span><span class="vact">${sel?'✔ صوتك مثبّت':'ثبّت صوتك'}</span></button>`}).join("")}</div>`;
  if(isHost())h+=`<div class="card">وصلت ${S.votes.length} صوت<div class="hint">عدد اللي ليهم حق التصويت: ${el(p).length}</div></div><button class="btn red" onclick="F13.tally()">🛑 اقفل التصويت وأعلن النتيجة</button>`;
  h+=openHTML(p)+cluesHTML(p)
 }else if(p.phase==="end"){
  const e=p.end;
  h=head(e.win==="innocent"?"🎉 فاز الأبرياء":"😈 فاز المافيوزي")+
   `<div class="sharecard"><div class="scstamp">ملف القضية</div><div class="scgame">🗂️ ${esc(GAME_NAME)}</div><div class="sctitle">${esc(p.title||"")}</div><div class="scwin ${e.win==="innocent"?'inn':'maf'}">${e.win==="innocent"?"🎉 فاز الأبرياء":"😈 فاز المافيا"}</div><div class="scline">الجاني: <b>${esc((e.mafiaNames||[]).join(" و ")||e.truth.culprit)}</b></div><div class="scplayers">${(e.roles||[]).map(r=>`<span class="scp${r.role==='مافيوزي'?' m':''}">${r.role==='مافيوزي'?'😈':'🕵️'} ${esc(r.name)}</span>`).join("")}</div><div class="scfoot">📸 خد سكرين شوت للكارت ده وشاركه مع اللي لعبوا</div></div>`+
   (e.note?`<div class="card warn">${esc(e.note)}</div>`:"")+
   (e.lastRole?`<div class="card">آخر واحد خرج كان: <b>${esc(e.lastRole)}</b></div>`:"")+
   `<div class="card"><b>الجاني:</b> ${esc(e.truth.culprit)}<br><b>الكيف:</b> ${esc(e.truth.how)}<br><b>الدافع:</b> ${esc(e.truth.why)}<br><b>التوقيت:</b> ${esc(e.truth.timeline)}</div>`+
   `<div class="card"><b>تفسير الأدلة</b><br>${e.truth.explain.map((x,i)=>`${i+1}. ${esc(x)}`).join("<br><br>")}</div>`+
   `<div class="card"><b>التويست:</b> ${esc(e.truth.twist)}</div>`+
   `<h3>الأدوار والوظائف والدوافع</h3><div class="card">${e.roles.map(r=>`<b>${esc(r.name)}</b> (${esc(r.job)}) - ${r.role==='مافيوزي'?'😈 مافيوزي':'بريء'}${(p.out||[]).includes(r.uid)?' · خرج':''}<br><span class="hint">سبب الشك:</span> ${esc(r.motive)}`).join("<hr>")}</div>`+
   (isHost()?`<button class="btn red" onclick="F13.again()">🔁 قضية جديدة بنفس اللاعبين</button>`:`<div class="hint center">صاحب الغرفة يقدر يبدأ قضية جديدة.</div>`)+
   `<button class="btn alt" onclick="F13.leave()">خروج</button>`
 }
 document.body.dataset.crime=(S.room&&S.room.status!=='lobby'&&p.crime)?p.crime:'';
{const sc=SCENES[p.setting]?p.setting:'noir';document.body.dataset.scene=(S.room&&S.room.status!=='lobby')?sc:'noir';const md=(SCENES[sc]||{}).m;if(md&&S.room&&S.room.status!=='lobby'&&p.phase!=='end')h=h.replace('</h2>','</h2><div class="mood">'+md+'</div>')}
 h+=actionBar();
 app.innerHTML=h;
 document.body.classList.toggle("hasbar",!!document.querySelector(".actionbar"));
}
window.addEventListener("load",()=>{init().then(()=>{if(S.code)sub()})});
})();
