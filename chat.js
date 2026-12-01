// الجاني بينكم - الشات النصي: عام للكل + خاص للمافيوزيين (الخصوصية من الداتابيز نفسها)
(function(){
const C={open:false,tab:"all",msgs:[],last:0,code:"",ch:null,timer:null,unread:{all:0,mafia:0,dead:0},busy:false};
const ctx=()=>window.F13VCTX?window.F13VCTX():{code:"",uid:"",players:[],pair:false,name:""};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sb=()=>window.F13SB;
function add(rows){let ch=false;rows.forEach(m=>{if(m.id>C.last&&!C.msgs.some(x=>x.id===m.id)){C.msgs.push(m);ch=true;if(m.sender_uid!==ctx().uid&&!(C.open&&C.tab===m.scope))C.unread[m.scope]++}if(m.id>C.last)C.last=m.id});if(ch){C.msgs.sort((a,b)=>a.id-b.id);draw(true)}}
async function poll(){const c=ctx();if(!c.code||!sb()||C.busy)return;C.busy=true;try{const r=await sb().from("chat").select("*").eq("room",c.code).gt("id",C.last).order("id").limit(100);if(r.data)add(r.data)}catch(e){}C.busy=false}
function start(code){
 C.code=code;C.msgs=[];C.last=0;C.unread={all:0,mafia:0,dead:0};
 try{C.ch=sb().channel("chat-"+code).on("postgres_changes",{event:"INSERT",schema:"public",table:"chat",filter:"room=eq."+code},p=>{if(p.new)add([p.new])}).subscribe()}catch(e){}
 poll();C.timer=setInterval(poll,3500)}
function stop(){if(C.timer)clearInterval(C.timer);C.timer=null;if(C.ch){try{sb().removeChannel(C.ch)}catch(e){}C.ch=null}C.code="";C.msgs=[];C.last=0;C.open=false}
async function send(){
 const c=ctx(),i=document.getElementById("cin");if(!i)return;const t=i.value.trim().slice(0,300);if(!t)return;
 if(C.tab==="mafia"&&!c.pair)return;if(C.tab==="dead"&&!(c.deadInnocent&&c.final))return;
 i.value="";
 const r=await sb().from("chat").insert({room:c.code,sender_uid:c.uid,sender_name:c.name||"",scope:C.tab,body:t});
 if(r.error){C.err="مقدرتش أبعت. لو إنت خارج التحقيق مبتقدرش تكتب.";draw(true)}else{C.err="";poll()}}
function draw(keep){
 const c=ctx();let d=document.getElementById("cdock");
 if(!c.code){if(d)d.remove();if(C.code)stop();return}
 if(C.code!==c.code){if(C.code)stop();start(c.code)}
 const deadOk=!!(c.deadInnocent&&c.final);const muted=!!(c.live&&c.outs&&c.outs.includes(c.uid));
 if(!c.pair&&C.tab==="mafia")C.tab="all";if(!deadOk&&C.tab==="dead")C.tab="all";
 if(!d){d=document.createElement("div");d.id="cdock";document.body.appendChild(d)}
 const n=C.unread.all+(c.pair?C.unread.mafia:0)+(deadOk?C.unread.dead:0);
 let h=`<button class="cbtn" onclick="F13C.toggle()" aria-label="الشات">💬${n?`<i class="cdot">${n}</i>`:""}</button>`;
 if(C.open){
  const list=C.msgs.filter(m=>m.scope===C.tab);
  h=`<div class="cpanel ${C.tab==="mafia"?"cm":C.tab==="dead"?"cd":""}"><div class="ctabs"><button class="${C.tab==="all"?"on":""}" onclick="F13C.tab('all')">الكل${C.unread.all?` (${C.unread.all})`:""}</button>${c.pair?`<button class="${C.tab==="mafia"?"on":""}" onclick="F13C.tab('mafia')">🤫 المافيوزيين${C.unread.mafia?` (${C.unread.mafia})`:""}</button>`:""}${deadOk?`<button class="${C.tab==="dead"?"on":""}" onclick="F13C.tab('dead')">🗳️ الخارجين${C.unread.dead?` (${C.unread.dead})`:""}</button>`:""}<button onclick="F13C.toggle()" aria-label="اقفل">✖</button></div>`+
  `<div class="clist" id="clist">${list.length?list.map(m=>`<div class="cmsg ${m.sender_uid===c.uid?"me":""}"><b>${esc(m.sender_name)}</b> ${esc(m.body)}</div>`).join(""):`<div class="hint center">${C.tab==="mafia"?"شات سري بينك وبين شريكك بس.":C.tab==="dead"?"شات الخارجين الأبرياء بس. اللي لسه جوه مش شايفه.":"مفيش رسايل لسه."}</div>`}</div>`+
  (C.err?`<div class="vnote">${esc(C.err)}</div>`:"")+
  `<div class="crow"><input id="cin" maxlength="300" ${C.tab==="all"&&muted?"disabled":""} placeholder="${C.tab==="mafia"?"اكتب لشريكك...":C.tab==="dead"?"اكتب للخارجين...":C.tab==="all"&&muted?"إنت خارج التحقيق، مينفعش تكتب هنا":"اكتب للكل..."}" onkeydown="if(event.key==='Enter')F13C.send()"><button class="btn" onclick="F13C.send()">إرسال</button></div></div>`+h}
 const old=document.getElementById("cin");const keepVal=old?old.value:"",focus=old&&document.activeElement===old;
 const sig=h+"|"+C.msgs.length;if(d.dataset.h===sig&&keep!==true)return;if(d.dataset.h===sig)return;d.dataset.h=sig;d.innerHTML=h;
 const ni=document.getElementById("cin");if(ni){ni.value=keepVal;if(focus)ni.focus()}
 const l=document.getElementById("clist");if(l)l.scrollTop=l.scrollHeight}
window.F13C={update:()=>draw(),send,
 toggle(){C.open=!C.open;if(C.open)C.unread[C.tab]=0;draw()},
 tab(t){C.tab=t;C.unread[t]=0;draw()},
 debug(){return {msgs:C.msgs.map(m=>({s:m.scope,n:m.sender_name,b:m.body})),pair:ctx().pair}}};
setInterval(()=>draw(),2000);
})();
