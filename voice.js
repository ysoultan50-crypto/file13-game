// الجاني بينكم - دردشة صوتية (WebRTC mesh، الإشارات عبر Supabase Realtime، بدون أي سيرفر مدفوع)
(function(){
const LK_SRC="https://cdn.jsdelivr.net/npm/livekit-client@2.26.1/dist/livekit-client.umd.js";
const TOKEN_URL="https://yqoavxrpgeiucihdfqyn.supabase.co/functions/v1/livekit-token";
const ICE=[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]},
 {urls:["turn:openrelay.metered.ca:80","turn:openrelay.metered.ca:443","turn:openrelay.metered.ca:443?transport=tcp"],username:"openrelayproject",credential:"openrelayproject"}];
const V={mode:"p2p",lk:null,joined:false,code:"",ch:null,stream:null,micWanted:true,deaf:false,hostMuted:false,noMic:false,open:false,peers:{},pres:{},speaking:{},local:null,err:"",priv:"all",dd:null,t3:null,dpe:{},dan:{},lk2:null,t2:null,pp:null,privTry:0,raw:null,sets:false};
const LS=(k,d)=>{try{const v=localStorage.getItem("f13v_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}};const SS=(k,v)=>{try{localStorage.setItem("f13v_"+k,JSON.stringify(v))}catch(e){}};
V.gain=LS("gain",100);V.vol=LS("vol",{});let gnode=null;
let ac=null,tickId=null;
const ctx=()=>window.F13VCTX?window.F13VCTX():{code:"",uid:"",players:[],hostUid:"",outs:[],live:false};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const AC=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(C)try{ac=new C()}catch(e){}}if(ac&&ac.state==="suspended")ac.resume();return ac};
function analyser(stream){const a=AC();if(!a)return null;try{const n=a.createAnalyser();n.fftSize=512;a.createMediaStreamSource(stream).connect(n);return {n,b:new Float32Array(n.fftSize)}}catch(e){return null}}
function rms(an){if(!an)return 0;an.n.getFloatTimeDomainData(an.b);let s=0;for(let i=0;i<an.b.length;i++)s+=an.b[i]*an.b[i];return Math.sqrt(s/an.b.length)}
const isOut=u=>{const c=ctx();return c.live&&(c.outs||[]).includes(u)};
const pairPriv=()=>V.priv==="friends"&&!!V.lk2;
const baseOn=()=>!!V.stream&&V.micWanted&&!V.deaf&&!V.hostMuted;
const deadTalk=()=>{const c=ctx();return !!(c.live&&c.final&&c.deadInnocent&&isOut(c.uid))};
const micOn=()=>baseOn()&&(!isOut(ctx().uid)||pairPriv()||(deadTalk()&&!!V.dd));
function applyMic(){const b=baseOn(),out=isOut(ctx().uid);if(V.stream)V.stream.getAudioTracks().forEach(t=>t.enabled=b&&!out&&!pairPriv());if(V.t2)V.t2.enabled=b&&pairPriv();if(V.t3)V.t3.enabled=b&&deadTalk();track()}
const volOf=u=>{const v=V.vol[u];return v==null?1:v};
function track(){if(!V.ch||!V.joined)return;V.ch.track({uid:ctx().uid,mic:micOn(),deaf:V.deaf,hm:V.hostMuted,nomic:V.noMic,mode:V.mode}).catch(()=>{})}
function applyPlayback(){Object.keys(V.peers).forEach(u=>{const p=V.peers[u];if(!p.el)return;const pr=V.pres[u]||{};p.el.muted=V.deaf||!!pr.hm||isOut(u);try{p.el.volume=volOf(u)}catch(e){}});Object.keys(V.dpe).forEach(k=>{V.dpe[k].muted=V.deaf});if(V.pp&&V.pp.el){V.pp.el.muted=V.deaf||isOut(V.pp.u);try{V.pp.el.volume=volOf(V.pp.u)}catch(e){}}}
function send(to,kind,data){if(V.ch)V.ch.send({type:"broadcast",event:"sig",payload:{to,from:ctx().uid,kind,data}})}
function setTr(p,tr){p.tr=tr;try{tr.direction="sendrecv"}catch(e){}if(V.stream){const t=V.stream.getAudioTracks()[0];if(t)tr.sender.replaceTrack(t).catch(()=>{})}}
function mkPeer(u,mk){
 if(V.peers[u])return V.peers[u];
 const pc=new RTCPeerConnection({iceServers:ICE});const p={pc,el:null,an:null,pend:[],ready:false,t0:Date.now(),gone:0};V.peers[u]=p;
 if(mk)setTr(p,pc.addTransceiver("audio",{direction:"sendrecv"}));
 pc.onicecandidate=e=>{if(e.candidate)send(u,"ice",e.candidate.toJSON())};
 pc.ontrack=e=>{const s=e.streams[0]||new MediaStream([e.track]);if(!p.el){const a=document.createElement("audio");a.autoplay=true;a.playsInline=true;a.style.display="none";document.body.appendChild(a);p.el=a}p.el.srcObject=s;p.el.play().catch(()=>{});p.an=analyser(s);applyPlayback()};
 pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed"&&ctx().uid<u)offer(u,true)};
 return p}
async function offer(u,restart){const p=mkPeer(u,true);try{const o=await p.pc.createOffer({iceRestart:!!restart});await p.pc.setLocalDescription(o);send(u,"offer",p.pc.localDescription)}catch(e){}}
async function onSig(m){
 if(!V.joined||!m||m.to!==ctx().uid)return;const u=m.from;
 if(m.kind==="reset"){dropPeer(u);return}
 if(m.kind==="hm"){if(u===ctx().hostUid){V.hostMuted=!!m.data;applyMic();draw()}return}
 const p=mkPeer(u);
 try{
  if(m.kind==="offer"){await p.pc.setRemoteDescription(m.data);p.ready=true;if(!p.tr){const t=p.pc.getTransceivers()[0];if(t)setTr(p,t)}for(const c of p.pend)await p.pc.addIceCandidate(c).catch(()=>{});p.pend=[];const a=await p.pc.createAnswer();await p.pc.setLocalDescription(a);send(u,"answer",p.pc.localDescription)}
  else if(m.kind==="answer"){await p.pc.setRemoteDescription(m.data);p.ready=true;for(const c of p.pend)await p.pc.addIceCandidate(c).catch(()=>{});p.pend=[]}
  else if(m.kind==="ice"){if(p.ready)await p.pc.addIceCandidate(m.data).catch(()=>{});else p.pend.push(m.data)}
 }catch(e){}}
function dropPeer(u){const p=V.peers[u];if(!p)return;try{p.pc&&p.pc.close()}catch(e){}if(p.el){p.el.srcObject=null;p.el.remove()}delete V.peers[u]}
function sync(){
 const st=V.ch.presenceState();const me=ctx().uid;V.pres={};
 Object.keys(st).forEach(k=>{const m=st[k][st[k].length-1];if(m&&m.uid)V.pres[m.uid]=m});
 if(V.mode==="p2p")Object.keys(V.pres).forEach(u=>{if(u!==me&&!V.peers[u]&&me<u)offer(u)});
  applyPlayback();draw()}
const LOAD=()=>new Promise((ok,no)=>{if(window.LivekitClient)return ok();const t=document.createElement("script");t.src=LK_SRC;t.onload=ok;t.onerror=no;document.head.appendChild(t);setTimeout(no,10000)});
async function connectLK(c){
 try{
  const sb=window.F13SB;const {data:{session}}=await sb.auth.getSession();if(!session)throw 0;
  const me=c.players.find(p=>p.uid===c.uid);
  const [,r]=await Promise.all([LOAD(),fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json",apikey:window.F13KEY,Authorization:"Bearer "+session.access_token},body:JSON.stringify({room:c.code,uid:c.uid,name:me?me.name:""})})]);
  if(!r.ok)throw 0;const {token,url}=await r.json();if(!token)throw 0;
  const LK=window.LivekitClient;const room=new LK.Room({adaptiveStream:false,dynacast:false,stopLocalTrackOnUnpublish:false});
  room.on(LK.RoomEvent.TrackSubscribed,(track,pub,part)=>{if(track.kind!=="audio")return;const u=part.identity;const s=new MediaStream([track.mediaStreamTrack]);let p=V.peers[u];if(!p){p=V.peers[u]={pc:null,el:null,an:null,pend:[],ready:true,t0:Date.now(),gone:0}}
   if(!p.el){const a=document.createElement("audio");a.autoplay=true;a.playsInline=true;a.style.display="none";document.body.appendChild(a);p.el=a}
   p.el.srcObject=s;p.el.play().catch(()=>{});p.an=analyser(s);applyPlayback()});
  room.on(LK.RoomEvent.ParticipantDisconnected,part=>dropPeer(part.identity));
  room.on(LK.RoomEvent.Disconnected,()=>{if(V.joined&&V.mode==="lk"){V.err="الصوت فصل. اخرج وادخل الصوت تاني.";draw()}});
  await room.connect(url,token);
  if(V.stream){const t=V.stream.getAudioTracks()[0];if(t)await room.localParticipant.publishTrack(t,{source:LK.Track.Source.Microphone,name:"mic"})}
  V.lk=room;V.mode="lk";return true
 }catch(e){return false}}
async function tokenFor(c,scope){const sb=window.F13SB;const {data:{session}}=await sb.auth.getSession();if(!session)throw 0;const me=c.players.find(p=>p.uid===c.uid);
 const r=await fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json",apikey:window.F13KEY,Authorization:"Bearer "+session.access_token},body:JSON.stringify({room:c.code,uid:c.uid,name:me?me.name:"",scope})});if(!r.ok)throw 0;return r.json()}
async function connectPriv(c){
 if(V.lk2||V.privTry>=3||V.mode!=="lk")return;V.privTry++;
 try{
  const [,{token,url}]=await Promise.all([LOAD(),tokenFor(c,"mafia")]);if(!token)throw 0;
  const LK=window.LivekitClient;const room=new LK.Room({adaptiveStream:false,dynacast:false,stopLocalTrackOnUnpublish:false});
  room.on(LK.RoomEvent.TrackSubscribed,(track,pub,part)=>{if(track.kind!=="audio")return;const s=new MediaStream([track.mediaStreamTrack]);if(!V.pp)V.pp={u:part.identity,el:null,an:null};V.pp.u=part.identity;
   if(!V.pp.el){const a=document.createElement("audio");a.autoplay=true;a.playsInline=true;a.style.display="none";document.body.appendChild(a);V.pp.el=a}
   V.pp.el.srcObject=s;V.pp.el.play().catch(()=>{});V.pp.an=analyser(s);applyPlayback()});
  await room.connect(url,token);
  if(V.stream){const t=V.stream.getAudioTracks()[0];if(t){V.t2=t.clone();V.t2.enabled=false;await room.localParticipant.publishTrack(V.t2,{source:LK.Track.Source.Microphone,name:"mic"})}}
  V.lk2=room;applyMic();draw()
 }catch(e){}}
function dropPriv(){if(V.lk2){try{V.lk2.disconnect()}catch(e){}V.lk2=null}if(V.t2){try{V.t2.stop()}catch(e){}V.t2=null}if(V.pp){if(V.pp.el){V.pp.el.srcObject=null;V.pp.el.remove()}V.pp=null}V.priv="all";V.privTry=0}
const STEPS="خطوات Chrome في أندرويد: دوس على أيقونة القفل 🔒 (أو ⚙️) جنب رابط الموقع فوق ← الأذونات ← الميكروفون ← سماح، وبعدين اعمل ريفريش للصفحة وادخل الصوت تاني.";
async function permState(){try{if(navigator.permissions&&navigator.permissions.query){return (await navigator.permissions.query({name:"microphone"})).state}}catch(e){}return "prompt"}
async function connectDead(c){
 if(V.dd||V._dc||V.mode!=="lk")return;V._dc=1;
 try{
  const [,{token,url}]=await Promise.all([LOAD(),tokenFor(c,"dead")]);if(!token)throw 0;
  const LK=window.LivekitClient;const room=new LK.Room({adaptiveStream:false,dynacast:false,stopLocalTrackOnUnpublish:false});
  room.on(LK.RoomEvent.TrackSubscribed,(track,pub,part)=>{if(track.kind!=="audio")return;const s=new MediaStream([track.mediaStreamTrack]);let a=V.dpe[part.identity];if(!a){a=document.createElement("audio");a.autoplay=true;a.playsInline=true;a.style.display="none";document.body.appendChild(a);V.dpe[part.identity]=a}a.srcObject=s;a.muted=V.deaf;a.play().catch(()=>{});V.dan[part.identity]=analyser(s)});
  await room.connect(url,token);
  if(V.stream){const t=V.stream.getAudioTracks()[0];if(t){V.t3=t.clone();V.t3.enabled=false;await room.localParticipant.publishTrack(V.t3,{source:LK.Track.Source.Microphone,name:"mic"})}}
  V.dd=room;applyMic();draw()
 }catch(e){}V._dc=0}
async function repub(){
 if(V._rp||!V.lk||V.mode!=="lk"||!V.stream)return;V._rp=1;
 try{const LK=window.LivekitClient;const lp=V.lk.localParticipant;const pub=lp.getTrackPublication(LK.Track.Source.Microphone);
  if(!pub){const t=V.stream.getAudioTracks()[0];if(t){await lp.publishTrack(t,{source:LK.Track.Source.Microphone,name:"mic"});applyMic();draw()}}}catch(e){}
 V._rp=0}
function dropDead(){if(V.dd){try{V.dd.disconnect()}catch(e){}V.dd=null}if(V.t3){try{V.t3.stop()}catch(e){}V.t3=null}Object.keys(V.dpe).forEach(k=>{try{V.dpe[k].srcObject=null;V.dpe[k].remove()}catch(e){}});V.dpe={};V.dan={};V._dc=0}
let enfSig="";
function enforce(c){
 if(!c.code||c.uid!==c.hostUid)return;const sig=c.code+"|"+(c.outs||[]).join(",")+"|"+c.live+"|"+c.final;if(sig===enfSig)return;enfSig=sig;
 (async()=>{try{const {data:{session}}=await window.F13SB.auth.getSession();if(!session)return;await fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json",apikey:window.F13KEY,Authorization:"Bearer "+session.access_token},body:JSON.stringify({room:c.code,uid:c.uid,action:"enforce"})})}catch(e){enfSig=""}})()}
async function join(){
 const c=ctx();if(V.joined||!c.code||V.ask)return;
 const st=await permState();
 if(st==="prompt"){V.ask=true;draw();return}
 return doJoin(false)}
function askAllow(){V.ask=false;draw();return doJoin(false)}
function askNo(){V.ask=false;draw();return doJoin(true)}
async function doJoin(skip){
 const c=ctx();if(V.joined||!c.code)return;
 AC();V.err="";V.noMic=false;
 let denied=false;try{denied=(await permState())==="denied"}catch(e){}
 if(skip){V.stream=null;V.noMic=true;V.err="دخلت تسمع بس. لو عايز تتكلم اخرج وادخل الصوت تاني وادوس سماح."}
 else if(denied){V.stream=null;V.noMic=true;V.err="الميكروفون متمنوع للموقع ده من المتصفح، والموقع مش قادر يغيّر ده. "+STEPS+" دلوقتي هتسمع بس."}
 else try{V.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});V.raw=V.stream;try{const a=AC();const src=a.createMediaStreamSource(V.raw);gnode=a.createGain();gnode.gain.value=V.gain/100;const dst=a.createMediaStreamDestination();src.connect(gnode);gnode.connect(dst);V.stream=dst.stream}catch(e){V.stream=V.raw;gnode=null}V.local=analyser(V.stream)}
 catch(e){V.stream=null;V.noMic=true;V.err=(e&&e.name==='NotAllowedError')?'الإذن اترفض، والموقع مش قادر يرجّعه. '+STEPS+' دلوقتي هتسمع بس.':'مفيش ميكروفون شغال على الجهاز ده، هتسمع بس.'}
 V.joined=true;V.code=c.code;V.open=true;V.mode="p2p";
 await connectLK(c);
 const sb=window.F13SB;
 V.ch=sb.channel("voice-"+c.code,{config:{presence:{key:c.uid},broadcast:{self:false}}});
 V.ch.on("presence",{event:"sync"},sync).on("broadcast",{event:"sig"},e=>onSig(e.payload));
 V.ch.subscribe(s=>{if(s==="SUBSCRIBED")track()});
 applyMic();draw();startTick()}
function leave(){
 if(V.ch){try{V.ch.untrack()}catch(e){}try{window.F13SB.removeChannel(V.ch)}catch(e){}V.ch=null}
 Object.keys(V.peers).forEach(dropPeer);
 dropPriv();dropDead();if(V.lk){try{V.lk.disconnect()}catch(e){}V.lk=null}V.mode="p2p";if(V.raw){V.raw.getTracks().forEach(t=>t.stop());V.raw=null}gnode=null;
 if(V.stream){V.stream.getTracks().forEach(t=>t.stop());V.stream=null}
 V.joined=false;V.code="";V.pres={};V.speaking={};V.hostMuted=false;V.deaf=false;V.micWanted=true;V.local=null;stopTick();draw()}
function startTick(){if(tickId)return;tickId=setInterval(tick,120)}
function stopTick(){clearInterval(tickId);tickId=null}
function tick(){
 const me=ctx().uid;let ch=false;const sp={};
 Object.keys(V.peers).forEach(u=>{const p=V.peers[u];
  if(V.mode==="lk")return;
  if(!V.pres[u]){if(!p.gone)p.gone=Date.now();else if(Date.now()-p.gone>6000)dropPeer(u);return}
  p.gone=0;
  if(me<u&&p.pc.connectionState!=="connected"&&Date.now()-p.t0>9000){send(u,"reset");dropPeer(u);offer(u)}});
 if(V.mode==="p2p")Object.keys(V.pres).forEach(u=>{if(u!==me&&!V.peers[u]&&me<u)offer(u)});
 sp[me]=micOn()&&rms(V.local)>0.015;
 Object.keys(V.peers).forEach(u=>{const pr=V.pres[u]||{};sp[u]=!!pr.mic&&!(V.deaf||pr.hm||isOut(u))&&rms(V.peers[u].an)>0.015});
 if(V.pp&&V.pp.an&&!(V.deaf||isOut(V.pp.u)))sp[V.pp.u]=sp[V.pp.u]||rms(V.pp.an)>0.015;
 Object.keys(sp).forEach(u=>{if(!!V.speaking[u]!==sp[u]){ch=true}});V.speaking=sp;
 if(ch)paint();
 // الأموات يتكتموا تلقائي، وبعد نهاية اللعبة بيرجعوا
 if(V.stream){const want=baseOn()&&!isOut(ctx().uid)&&!pairPriv();const t=V.stream.getAudioTracks()[0];if(t&&t.enabled!==want){applyMic()}}
 applyPlayback()}
function paint(){document.querySelectorAll("[data-vu]").forEach(e=>{const u=e.getAttribute("data-vu");e.classList.toggle("spk",!!V.speaking[u])})}
function icon(u){const pr=V.pres[u];const me=ctx().uid;if(u===me&&V.joined)return micOn()?"🎙️":(V.noMic?"👂":"🔇");if(!pr)return "";if(pr.nomic)return "👂";if(pr.deaf)return "🎧";return pr.mic?"🎙️":"🔇"}
function badge(u){return `<span class="vi" data-vu="${esc(u)}">${V.joined?icon(u):""}</span>`}
function draw(){
 let d=document.getElementById("vdock");
 const c=ctx();
 if(!c.code){if(d)d.remove();if(V.joined)leave();return}
 if(V.joined&&V.code!==c.code){leave();return}
 if(!d){d=document.createElement("div");d.id="vdock";document.body.appendChild(d)}
 const host=c.uid===c.hostUid;
 enforce(c);
 if(V.joined&&V.mode==="lk"&&!c.live&&V.wasLive){setTimeout(repub,1500);setTimeout(repub,5000)}V.wasLive=!!c.live;
 if(V.joined&&V.mode==="lk"){if(deadTalk()){connectDead(c)}else if(V.dd){dropDead()}if(c.pair&&!V.lk2&&V.privTry<3&&!V._pc){V._pc=1;connectPriv(c).finally(()=>{V._pc=0})}if(!c.pair&&(V.lk2||V.priv!=="all"))dropPriv()}
 let h="";
 if(!V.joined){h=V.ask?`<div class="vask"><b>🎙️ عايز تتكلم صوت مع اللاعبين؟</b><p>هنطلب إذن الميكروفون. هيظهرلك شباك من المتصفح، دوس "السماح" فيه. اللعبة مش بتسجّل صوتك.</p><button class="btn" onclick="F13V.askAllow()">سماح بالميكروفون</button><button class="btn alt" onclick="F13V.askNo()">مش دلوقتي (أسمع بس)</button></div>`:`<button class="vbtn vjoin novoice" onclick="F13V.join()">🎙️ ادخل الصوت</button>`}
 else{
  const out=isOut(c.uid);
  h=`<div class="vbar"><button class="vbtn ${micOn()?"":"off"}" onclick="F13V.mic()" aria-label="ميكروفون">${micOn()?"🎙️":"🔇"}</button><button class="vbtn ${V.deaf?"off":""}" onclick="F13V.deafen()" aria-label="سماعة">${V.deaf?"🔕":"🎧"}</button>${c.pair&&V.lk2?`<button class="vbtn ${V.priv==="friends"?"priv":""}" onclick="F13V.togglePriv()" aria-label="صوت المافيوزيين">🤫</button>`:""}<button class="vbtn" onclick="F13V.toggle()" aria-label="اللاعبين">👥</button><button class="vbtn" onclick="F13V.settings()" aria-label="إعدادات الصوت">⚙️</button><button class="vbtn" onclick="F13V.leave()" aria-label="اخرج من الصوت">✖</button></div>`;
  if(c.pair&&V.lk2)h+=`<div class="vnote vpriv">${V.priv==="friends"?"🤫 صوتك دلوقتي لشريكك بس. دوس 🤫 ترجع للكل.":"🤫 صوتك للكل. دوس 🤫 عشان تكلم شريكك لوحده."}</div>`;
  if(V.sets)h+=`<div class="vset"><label>حساسية الميكروفون (${V.gain}%)<input type="range" min="0" max="200" step="5" value="${V.gain}" oninput="F13V.setGain(this.value)"></label><div class="hint">لو صوتك عالي نزّله.</div></div>`;
  if(V.err)h+=`<div class="vnote">${esc(V.err)}</div>`;
  if(V.hostMuted)h+=`<div class="vnote">صاحب الغرفة كتم الميكروفون بتاعك.</div>`;
  else if(out&&deadTalk())h+=`<div class="vnote">🗳️ تصويت النهاية: إنت و باقي الخارجين الأبرياء تقدروا تتكلموا مع بعض بس. اللي لسه جوه مش هيسمعوكم.</div>`;
  else if(out)h+=`<div class="vnote">إنت خارج التحقيق، الميكروفون مكتوم لحد آخر القضية.</div>`;
  if(V.open){h+=`<div class="vlist">`+c.players.map(p=>{const inV=p.uid===c.uid||!!V.pres[p.uid];const hm=(V.pres[p.uid]||{}).hm;
   return `<div class="vrow ${inV?"":"dim"}" data-vu="${esc(p.uid)}"><span class="vname">${esc(p.name)}${p.uid===c.uid?" (إنت)":""}</span><span class="vst">${inV?icon(p.uid):""}</span>${p.uid!==c.uid&&inV?`<input class="vvol" type="range" min="0" max="100" step="5" value="${Math.round(volOf(p.uid)*100)}" oninput="F13V.setVol('${esc(p.uid)}',this.value)" aria-label="مستوى صوت ${esc(p.name)}">`:""}${host&&p.uid!==c.uid&&inV?`<button class="vmute novoice" onclick="F13V.hostMute('${esc(p.uid)}',${hm?"false":"true"})">${hm?"فك الكتم":"كتم"}</button>`:""}</div>`}).join("")+`</div>`}
 }
 if(d.dataset.h!==h&&!(document.activeElement&&document.activeElement.type==="range"&&d.contains(document.activeElement))){d.dataset.h=h;d.innerHTML=h}
 paint()}
window.F13V={join,askAllow,askNo,leave,
 mic(){if(V.hostMuted||isOut(ctx().uid))return;if(V.noMic){V.err="مفيش إذن للميكروفون. فعّله من إعدادات المتصفح وادخل الصوت تاني.";draw();return}V.micWanted=!V.micWanted;if(V.deaf&&V.micWanted)V.deaf=false;applyMic();applyPlayback();draw()},
 deafen(){V.deaf=!V.deaf;applyMic();applyPlayback();draw()},
 toggle(){V.open=!V.open;draw()},
 settings(){V.sets=!V.sets;draw()},
 setGain(v){V.gain=Math.max(0,Math.min(200,+v||0));if(gnode)gnode.gain.value=V.gain/100;SS("gain",V.gain)},
 setVol(u,v){V.vol[u]=Math.max(0,Math.min(1,(+v||0)/100));SS("vol",V.vol);applyPlayback()},
 togglePriv(){if(!V.lk2)return;V.priv=V.priv==="friends"?"all":"friends";applyMic();draw()},
 hostMute(u,val){const c=ctx();if(c.uid!==c.hostUid)return;send(u,"hm",!!val);if(V.pres[u])V.pres[u].hm=!!val;draw()},
 update:draw,badge,
 debug(){return {t3:V.t3?{en:V.t3.enabled,rs:V.t3.readyState,mu:V.t3.muted}:null,pubs:V.dd?[...V.dd.localParticipant.audioTrackPublications.values()].map(p=>({m:p.isMuted,sid:!!p.trackSid})):null,deadLevels:Object.keys(V.dan).map(k=>+rms(V.dan[k]).toFixed(3)),dd:!!V.dd,priv:V.priv,lk2:!!V.lk2,gain:V.gain,ppLevel:V.pp?rms(V.pp.an):-1,mode:V.mode,joined:V.joined,mic:micOn(),deaf:V.deaf,hostMuted:V.hostMuted,noMic:V.noMic,err:V.err,speaking:V.speaking,pres:V.pres,peers:Object.keys(V.peers).map(u=>({u,state:V.peers[u].pc?V.peers[u].pc.connectionState:'lk',muted:V.peers[u].el&&V.peers[u].el.muted,level:rms(V.peers[u].an)}))}}};
})();
