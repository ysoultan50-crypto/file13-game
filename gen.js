// الملف 13 - مولّد القضايا. الحقيقة تتحدد الأول، وبعدين الأدلة تتولد منها، وبعدين فحص منطقي.
(function(){
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SETTINGS=[
 {id:"hotel",place:"فندق قديم في وسط القاهرة",event:"حفل خاص",room:"جناح مغلق بالطابق السابع",roomShort:"الجناح",token:"بطاقة الدخول",tokenOwnerWord:"بطاقة",desk:"مكتب الاستقبال",power:"كاميرات الطابق",powerWhy:"صيانة الأسانسير",radio:"جهاز اللاسلكي",store:"المخزن الخلفي للطابق",replica:"نسخة طبق الأصل للتأمين",
  items:["ساعة أثرية نادرة","عقد زمرد قديم","لوحة صغيرة لفنان معروف","مخطوطة نادرة"],
  codeJobs:["رئيس الأمن","مسؤول الصيانة","مدير تقنية المعلومات","مشرف الطابق"],deskJobs:["موظف استقبال","منسق الضيوف"],otherJobs:["مهندس ديكور","مسؤول مشتريات","محاسب","مدير فعاليات","شيف الحفل","منسق الورود"]},
 {id:"museum",place:"متحف صغير في وسط البلد",event:"افتتاح معرض جديد",room:"قاعة العرض الخاصة",roomShort:"القاعة",token:"بطاقة القاعة",tokenOwnerWord:"بطاقة",desk:"مكتب الاستعلامات",power:"كاميرات القاعات",powerWhy:"تحديث نظام الإنذار",radio:"جهاز الاتصال الداخلي",store:"مخزن التحف",replica:"نسخة عرض بديلة للتأمين",
  items:["قطعة ذهبية فرعونية صغيرة","مخطوطة قديمة","تمثال برونزي صغير","خريطة نادرة"],
  codeJobs:["رئيس الأمن","مسؤول الإنذار","مدير الأنظمة","مشرف القاعات"],deskJobs:["موظف استعلامات","منظم الزيارات"],otherJobs:["أمين المعرض","مرمم آثار","محاسب","مصور المعرض","مسؤول مشتريات","دليل سياحي"]},
 {id:"company",place:"شركة في مجمع مكاتب",event:"اجتماع تسليم مشروع كبير",room:"غرفة الملفات السرية",roomShort:"الغرفة",token:"بطاقة الغرفة",tokenOwnerWord:"بطاقة",desk:"مكتب السكرتارية",power:"نظام المراقبة",powerWhy:"ترقية الشبكة",radio:"خط الاتصال الداخلي",store:"خزنة الأرشيف",replica:"نسخة تجريبية مصطنعة للاختبار",
  items:["ملف العرض السري","عقد العميل الأصلي","جهاز التخزين الخاص بالمشروع","مفتاح التشفير الورقي"],
  codeJobs:["مدير الأمن","مدير تقنية المعلومات","مسؤول الشبكات","مدير المرافق"],deskJobs:["سكرتيرة المدير","منسق المكتب"],otherJobs:["مدير مشروع","مطور برمجيات","مصمم","محاسب","محلل بيانات","مسؤول مشتريات"]},
 {id:"ship",place:"سفينة سياحية في النيل",event:"رحلة عشاء خاصة",room:"الكابينة الملكية",roomShort:"الكابينة",token:"بطاقة الكابينة",tokenOwnerWord:"بطاقة",desk:"مكتب الاستقبال",power:"كاميرات السطح",powerWhy:"إصلاح عطل في الكهرباء",radio:"جهاز اللاسلكي",store:"مخزن الكابينة",replica:"نسخة زينة للعرض",
  items:["صندوق مجوهرات","ساعة جيب ذهبية","تحفة نحاسية قديمة","وثيقة ملكية قديمة"],
  codeJobs:["رئيس الأمن","كبير المهندسين","مسؤول الكهرباء","قائد المراقبة"],deskJobs:["موظف استقبال","مسؤول الركاب"],otherJobs:["شيف السفينة","مسؤول مشتريات","مغني الحفل","محاسب","مدير الرحلة","منسق الحفل"]},
 {id:"hospital",place:"مستشفى خاص",event:"حفل تكريم الأطباء",room:"غرفة الأرشيف الطبي",roomShort:"الغرفة",token:"بطاقة الأرشيف",tokenOwnerWord:"بطاقة",desk:"مكتب الاستقبال",power:"كاميرات الأرشيف",powerWhy:"صيانة المولد",radio:"جهاز النداء",store:"خزنة الأدوية",replica:"نسخة تدريب للملفات",
  items:["ملف مريض مهم","عينة بحثية","جهاز تسجيل الجراحات","دفتر صلاحيات الأدوية"],
  codeJobs:["رئيس الأمن","مدير الأنظمة","مسؤول الصيانة","مشرف الأرشيف"],deskJobs:["موظف استقبال","منسق المواعيد"],otherJobs:["ممرض","طبيب مقيم","مسؤول مشتريات","محاسب","فني مختبر","منسق الحفل"]},
 {id:"train",place:"قطار ركاب ليلي بين القاهرة وأسوان",event:"رحلة خاصة لكبار الشخصيات",room:"العربة الخاصة المغلقة",roomShort:"العربة",token:"بطاقة العربة",tokenOwnerWord:"بطاقة",desk:"مكتب مشرف القطار",power:"كاميرات العربات",powerWhy:"فصل كهرباء للصيانة",radio:"جهاز اللاسلكي",store:"الخزنة الحديدية",replica:"نسخة طبق الأصل للتأمين",
  items:["صندوق مجوهرات","وثيقة قديمة مهمة","ساعة جيب ذهبية","تحفة نحاسية صغيرة"],
  codeJobs:["رئيس الأمن","مسؤول الكهرباء","مشرف العربات","مهندس القطار"],deskJobs:["مشرف القطار","موظف الحجز"],otherJobs:["شيف المطعم","مضيف","محاسب","مصور","مسؤول مشتريات","عازف"]},
 {id:"mansion",place:"قصر قديم على أطراف المدينة",event:"حفل عشاء خاص",room:"غرفة المكتبة المغلقة",roomShort:"المكتبة",token:"بطاقة المكتبة",tokenOwnerWord:"بطاقة",desk:"مكتب كبير الخدم",power:"كاميرات الحديقة",powerWhy:"عطل في المولد",radio:"جهاز الاتصال الداخلي",store:"الخزنة الخلفية",replica:"نسخة طبق الأصل للتأمين",
  items:["لوحة زيتية قديمة","عقد لؤلؤ نادر","مخطوطة عائلية","ساعة جد أثرية"],
  codeJobs:["رئيس الأمن","مسؤول الكهرباء","كبير الخدم","مشرف الحراسة"],deskJobs:["سكرتير القصر","مساعد كبير الخدم"],otherJobs:["طباخ","بستاني","محاسب","سائق","مدير المزرعة","مصور"]}
];
const TRAITS=["هادي ومتحفظ","عصبي قبل المواعيد","اجتماعي وبيحب يعرف كل حاجة","واثق وبيتكلم بنبرة آمرة","متوتر وبيعد كل حاجة","ساخر وبيهزر وقت الجد","منظم جدًا","كتوم ومبيحبش الأسئلة","طيب ومبيحبش المشاكل","طموح وبيحب يثبت نفسه"];
const SECRETS=["كان بيقابل شخص من برا الشغل من غير ما حد يعرف.","بيدور على وظيفة عند جهة منافسة.","أخد استراحة أطول من المسموح وكذب في موعد رجوعه.","أعطى زميل حاجة تخصه من غير تسجيل رسمي.","غلط في شغل قبل أسبوع وبيخبي الغلطة.","استلف فلوس من زميل ومش عايز حد يعرف.","كان بيصوّر الحفل لحسابه الخاص بالمخالفة.","اتخانق مع شخص من اللاعبين قبل الحدث وبيخبي ده.","بيحمي زميل من مشكلة وبيكذب عشانه.","استخدم جهاز الشغل لحاجة شخصية."];
const MOTIVES=["ديون متراكمة وضغط مالي كبير", "خلاف قديم مع الإدارة", "ترقية انحرمت منها بعد ما كانت مضمونة", "تهديد بالفصل بعد مشاكل في الشغل", "إعجاب كبير بالقطعة ومحاولات متكررة لشرائها", "علاقة متوترة مع صاحب الحدث", "رغبة في إثبات إن نظام الأمن ضعيف", "مصاريف علاج لحد من العيلة", "وعد بمكافأة من جهة منافسة", "إحساس بالظلم بعد تقييم أداء سيئ", "قرض بنكي متأخر في السداد", "رغبة في الانتقام من زميل اتهمه قدام الكل", "خسارة كبيرة في مشروع جانبي", "حاجة لفلوس سفر وهجرة قريبة", "كراهية لمدير القسم بعد إهانة علنية", "خوف من كشف غلطة قديمة في الشغل", "عقد شغل مش هيتجدد الشهر الجاي", "شعور إن القطعة كانت بتاعة عيلته أصلًا", "خلاف مالي مع شريك سابق", "ضغط من شخص بيبتزه", "حلم بفتح مشروع خاص محتاج رأس مال", "غيرة مهنية من زميل أخد مكانه", "مصاريف زواج قريبة ومحتاج فلوس", "إحباط بعد رفض طلب نقله لفرع تاني", "وعد قديم باقتسام الأرباح اتنكر"];
const GOALS=["تثبت إنك ما قربتش من مكان الحدث وقت الواقعة.","تقنع الباقيين إنك مش المشتبه الأول.","تفتكر مين شفت بالظبط في الوقت الحرج.","تخبي سرك الشخصي من غير ما تكدب في حاجة تخص الجريمة.","تساعد في كشف الحقيقة وتسأل أسئلة ذكية.","تراقب تناقضات الأقوال وتواجه صاحبها."];
function fmt(m){const t=21*60+m;let h=Math.floor(t/60)%24,mm=t%60;const p=h>=12?"م":"ص";let hh=h%12;if(hh===0)hh=12;return hh+":"+String(mm).padStart(2,"0")+" "+p}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pick(a,r){return a[Math.floor(r()*a.length)]}
// players: [{name, female}] (المافيا بوس مش داخل هنا)
function build(players,opts,seed){
 const r=rng(seed), S=pick(SETTINGS,r);
 const n=players.length; // n>=4
 const LV=(opts&&opts.level)||'medium';
 const M=(opts&&opts.mafia===2&&n>=7)?2:1;
 const MK=!(opts&&opts.mafiaKnow===false);
 const order=shuffle(players.map((p,i)=>i),r);
 const C=order[0], O=order[1], H=order[2], P=order.length>3?order[3]:order[2], rest=order.slice(4);
 const C2=M===2?rest[0]:-1;
 const mafia=M===2?[C,C2]:[C];
 const nm=i=>players[i].name;
 const g=(i,m,f)=>players[i].female?f:m;
 // أزمنة
 const tInc=35+Math.floor(r()*40);       // وقت الواقعة بعد 9:00
 const tOff=tInc-3, tOn=tInc+6;           // انقطاع الكاميرات
 const tLeave=tInc-11;                    // ملّت O بتقول سابت المكان
 const tHandA=tInc-6, tHandB=tInc+9;      // بطاقة O عند H
 const tDisc=tInc+35+Math.floor(r()*20);
 const item=pick(S.items,r);
 const CR=pick(["theft","theft","theft","blackmail","sabotage","horror","murder"],r);
 const CRN={theft:"سرقة",blackmail:"ابتزاز",sabotage:"تخريب",horror:"اختفاء غامض",murder:"جريمة قتل"}[CR];
 const VICTIM="صاحب المكان";
 // وظائف: C وP من وظائف الكود (مختلفين) عشان الوظيفة ما تفضحش الجاني
 const cj=shuffle(S.codeJobs,r);
 const jobs={};
 jobs[C]=cj[0]; jobs[P]=cj[1]; jobs[H]=pick(S.deskJobs,r);
 const others=shuffle(S.otherJobs,r); let oi=0;
 jobs[O]=others[oi++%others.length];
 rest.forEach(i=>{jobs[i]=others[oi++%others.length]});
 // زوار مكتب الاستقبال: C + واحد أو اتنين من اللي غيرهم (مش O)
 const pool=[P,...rest];
 const vis=shuffle(pool,r).slice(0,Math.min(pool.length,1+Math.floor(r()*2)));
 if(M===2){const k=vis.indexOf(C2);if(k>0){vis.splice(k,1);vis.unshift(C2)}else if(k<0)vis[0]=C2}
 const vz=n===3?O:vis[0];
 const visitors=shuffle([C,...vis],r);
 const motiveOf={};
 const mp=shuffle(MOTIVES,r);players.forEach((_,i)=>{motiveOf[i]=mp[i%mp.length]});
 const secrets={};
 players.forEach((_,i)=>{secrets[i]=pick(SECRETS,r)});
 const dis=shuffle(rest.filter(x=>x!==C2),r);
 const D1=LV==='hard'?dis.slice(0,2):LV==='medium'?dis.slice(0,1):[];
 const D2=LV==='hard'?dis.slice(1,3):[];
 const D3=LV==='hard'?dis.slice(2,4):[];
 const who=(arr)=>arr.map(nm).join(" و");
 const clues=[
  {type:"ورقي",title:"جدول المناوبات",points:[C,O,H,...D1],
   text:"سجل المناوبات بيقول إن في طلب لتبديل مهمة إغلاق "+S.room+" اتقدم قبل "+S.event+" بيومين. الطلب اتسجل من حساب مشترك بيستخدمه ثلاثة موظفين: "+who(shuffle([C,O,H,...D1],r))+". والطلب ما كانش بسبب ضغط الشغل زي ما اتقال."},
  {type:"رقمي",title:"سجل الكهرباء والكاميرات",points:[P,C],
   text:S.power+" اتقطعت من "+fmt(tOff)+" لحد "+fmt(tOn)+" بسبب فصل كهرباء مخصص ل"+S.powerWhy+". أمر الصيانة موقع من "+nm(P)+"، لكن كود التنفيذ الأخير اتستخدم من كمبيوتر يقدر يدخله "+who(shuffle([P,C],r))+"."},
  {type:"رقمي",title:"سجل "+S.token,points:[O],
   text:S.token+" بتاعة "+nm(O)+" فتحت باب "+S.roomShort+" الساعة "+fmt(tInc)+". "+nm(O)+" أكّد"+(players[O].female?"ت":"")+" إن"+(players[O].female?"ها":"ه")+" غادر"+(players[O].female?"ت":"")+" "+S.roomShort+" الساعة "+fmt(tLeave)+" وما رجعش."},
  {type:"ورقي",title:"دفتر "+S.desk,points:[H,...visitors],
   text:"دفتر "+S.desk+" بيقول إن "+S.token+" بتاعة "+nm(O)+" اتسلمت ل"+nm(H)+" من "+fmt(tHandA)+" لحد "+fmt(tHandB)+" لإعادة البرمجة. في الفترة دي دخل المكتب أكتر من شخص: "+who(visitors)+"."},
  {type:"مركّب",title:"فاتورة وسجل التخزين",points:[P,O,C,...D2],
   text:"في الأرشيف فاتورة بتاريخ من أسبوع باسم "+nm(P)+" ل"+S.replica+"، وعليها ختم 'سري - للتأمين'. النسخة كانت مخزنة في "+S.store+". وسجل التخزين بيقول إن مكانه ما يعرفوش غير 3 ناس: "+who(shuffle([P,O,C,...D2],r))+"."},
  {type:"صوتي",title:"تسجيل "+S.radio,points:[C,vz,...D3],
   text:"تسجيل "+S.radio+" بيبين نداء من جهاز "+nm(C)+" ل"+S.desk+" الساعة "+fmt(tHandA-1)+" بيطلب 'البطاقة اللي بتتبرمج'. النداء اتسجل على قناة مشتركة بيستخدمها "+who(shuffle([C,vz,...D3],r))+"."}
 ,
  ...(LV==='easy'?[{type:"رقمي",title:"سجل المرور بعد الانقطاع",points:[C,P],text:"بعد انقطاع "+S.power+" مباشرة، سجل المرور بيبين إن اتنين بس فتحوا ممر "+S.roomShort+": "+who(shuffle([C,P],r))+"."}]:[])
 ];
 // فحص منطقي
 function check(){
  const cnt=players.map(()=>0);
  clues.forEach(c=>{if(c.points.length<2&&c.points[0]===C)throw 1; new Set(c.points).forEach(p=>cnt[p]++)});
  if(new Set([C,O,H,P]).size<Math.min(4,n))return false;
  if(cnt[C]<3)return false;
  const mx=Math.max(...cnt); if(cnt[C]!==mx||cnt.filter(x=>x===mx).length>1)return false; // الجاني الأكتر ارتباطًا وبشكل واضح بعد كل الأدلة
  if(clues[0].points.length<3)return false;
  // كل مشتبه فيه ظاهر مرة على الأقل أو عنده سر/دافع
  if(!(tOff<tInc&&tInc<tOn&&tLeave<tHandA&&tHandA<tInc&&tInc<tHandB&&tHandB<tDisc))return false;
  return true;
 }
 let ok;try{ok=check()}catch(e){ok=false}
 if(!ok)return null;
 // بطاقات اللاعبين: الملف العام معروف للكل، والبطاقة الخاصة فيها الدور بس + اللي تعرفه
 const profiles=players.map((p,i)=>({name:nm(i),job:jobs[i],motive:motiveOf[i]}));
 const cards=players.map((p,i)=>{
  const isM=mafia.includes(i);
  const base={role:isM?"مافيوزي":"بريء",goal:isM?"خلي الشك يبعد عنك وخليهم يطردوا حد بريء.":"اكتشف مين المافيوزي قبل ما اللعبة تخلص."};
  if(isM){
   base.how="إنت اللي أخدت "+item+" بنفسك. استغليت انقطاع "+S.power+" من "+fmt(tOff)+" ل"+fmt(tOn)+" بسبب "+S.powerWhy+"، ودخلت "+S.roomShort+" ب"+S.token+" بتاعة "+nm(O)+" الساعة "+fmt(tInc)+"، وبدلت الأصلي ب"+S.replica+" وحطيته في "+S.store+".";
   if(M===2&&MK)base.partner=nm(i===C?C2:C);
  }
  return base;
 });
 const truth={
  culprit:M===2?nm(C)+' و'+nm(C2):nm(C),
  how:"("+CRN+") "+nm(C)+" عرف إن "+S.power+" هتتفصل من "+fmt(tOff)+" ل"+fmt(tOn)+" بسبب "+S.powerWhy+"، وطلب "+S.token+" بتاعة "+nm(O)+" من "+nm(H)+" أثناء إعادة برمجتها، ودخل "+S.roomShort+" الساعة "+fmt(tInc)+" وفتح "+S.store+" وبدّل "+item+" ب"+S.replica+". "+nm(P)+" كان بيطلب النسخة لأسباب تأمين وبقى مشتبه فيه ظلمًا.",
  why:nm(C)+" دافعه: "+motiveOf[C]+". وده اللي خلاه يستغل الفرصة."+(M===2?" شريكه "+nm(C2)+" كان بيشتت الانتباه ويغطي عليه وقت التنفيذ، وده اللي خلّى النداء والسجل يبانوا متضاربين.":""),
  timeline:fmt(tLeave)+" "+nm(O)+" يغادر. "+fmt(tHandA)+" البطاقة عند "+nm(H)+". "+fmt(tOff)+" انقطاع الكاميرات. "+fmt(tInc)+" فتح الباب بالبطاقة. "+fmt(tOn)+" عودة الكاميرات. "+fmt(tHandB)+" البطاقة ترجع. "+fmt(tDisc)+" اكتشاف الاختفاء.",
  explain:clues.map(c=>c.title+": "+c.text+" (يشير إلى: "+who([...new Set(c.points)])+")"),
  twist:"الدليل الثالث بيخلي "+nm(O)+" مشتبهًا فيه، لكن الدليل الرابع بيعيد تفسيره: البطاقة كانت عند "+nm(H)+" وقت الفتح. وكمان "+nm(P)+" بيبان مريب بسبب الفاتورة، بس ده سره هو وليس الجريمة."
 };
 const openTxt={
  theft:"في "+S.place+"، وأثناء "+S.event+"، اختفى "+item+" من "+S.room+". الاختفاء اتاكتشف الساعة "+fmt(tDisc)+". مفيش كسر ولا تلف. والمشتبه بهم كلهم كانوا في المكان الليلة دي.",
  blackmail:"في "+S.place+"، وأثناء "+S.event+"، اختفى من "+S.room+" ظرف مقفول فيه أوراق تخص "+VICTIM+"، ومكانه كان فيه ظرف فاضي. الاكتشاف كان الساعة "+fmt(tDisc)+". مفيش كسر ولا تلف. وكل المشتبه بهم كانوا في المكان الليلة دي.",
  sabotage:"في "+S.place+"، وأثناء "+S.event+"، اتخرب "+item+" اللي كان في "+S.room+"، واتحط مكانه نسخة باينة إنها مش الأصلية. الاكتشاف كان الساعة "+fmt(tDisc)+". مفيش كسر في الأبواب. وكل المشتبه بهم كانوا في المكان الليلة دي.",
  horror:"في "+S.place+"، وأثناء "+S.event+"، اختفى "+item+" من "+S.room+" المقفولة من جوه، والباب كان مقفول من جوه. الاكتشاف كان الساعة "+fmt(tDisc)+". مفيش أي أثر لدخول حد. وكل المشتبه بهم كانوا في المكان الليلة دي.",
  murder:"في "+S.place+"، وأثناء "+S.event+"، اتلقى "+VICTIM+" ميت في "+S.room+"، والسلاح اللي كان في المكان ("+item+") اختفى واتحط مكانه نسخة. الاكتشاف كان الساعة "+fmt(tDisc)+". مفيش كسر ولا تلف. وكل المشتبه بهم كانوا في المكان الليلة دي."
 }[CR];
 const opening=openTxt;
 return {seed,setting:S.id,crime:CR,crimeName:CRN,title:"قضية "+CRN+" - "+S.place.split(" ")[0],place:S.place,type:"سرقة",item,opening,profiles,cards,mafia,truth,clues:clues.map(c=>({type:c.type,title:c.title,text:c.text})),culprit:C,mafia,mafiaKnow:MK,players:players.map(p=>p.name)};
}
window.generateCase=function(players,seed,opts){
 seed=seed||Math.floor(Math.random()*1e9);
 for(let k=0;k<200;k++){const c=build(players,opts||{},(seed+k*7919)>>>0);if(c){c.seed=(seed+k*7919)>>>0;return c}}
 throw new Error("generation failed");
};
})();
