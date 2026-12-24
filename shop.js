const newCode=()=>Math.random().toString(36).slice(2,6).toUpperCase().padEnd(4,'X');
const pay=n=>{if(me.pts<n){msg='نقاطك لا تكفي';return false}me.pts-=n;return true};
let sure=false,spinning=false,angle=0;
const PRIZE=[['20',20],['خصم','disc'],['50',50],['ورقة','card'],['30',30],['100',100]];
app.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;msg='';
 if(a=='login'){const n=$('#name').value.trim();if(!n)return;me=newMe(n);save();app.innerHTML=''}
 else if(a=='wipe'){if(!sure){sure=true;msg='سيُحذف اسمك ونقاطك وأوراقك. اضغط «حذف حسابي» مرة ثانية للتأكيد.'}else{if(db&&me.id)db.doc('ranks/'+me.id).delete().catch(()=>{});try{localStorage.removeItem('ec-me')}catch(x){}me=null;sure=false}}
 else if(a=='home'){view='home'}
 else if(a=='cards'||a=='shop')view=a;
 else if(a=='create'||a=='random'||a=='joinA'||a=='joinB'){
  if(me.deck.length!=6)msg='اختر 6 أوراق من «أوراقي» أولاً';
  else if(a=='create')return enter(newCode(),'A',true);
  else if(a=='random'){let f=null;try{f=(await db.collection('rooms').where('st','==','wait').get()).docs.find(d=>d.data().rand&&Date.now()-d.data().ts<60000)}catch(x){}return f?enter(f.id,'B'):enter(newCode(),'A',true,true)}
  else{const c=$('#code').value.trim().toUpperCase();if(/^[A-Z0-9]{4}$/.test(c))return enter(c,a.slice(4));msg='اكتب رمز الغرفة (4 خانات)'}}
 else if(a=='start')return start();
 else if(a=='leave')return leave();
 else if(a=='play'){mine.mv={k:code+key(room.g,mine.t),i};sync()}
 else if(a=='pick'){const d=me.deck,x=d.indexOf(i);if(x>=0)d.splice(x,1);else if(d.length<6)d.push(i);else msg='ألغِ ورقة قبل اختيار غيرها';save()}
 else if(a=='up'){const c=me.cards[i];if(pay(Math.ceil(COST[c.l]*(me.disc?.5:1)))){c.l++;me.disc=0;save()}}
 else if(a=='buy'){const c=b.dataset.c;if(pay(c[1]?150:70)){me.cards.push({c,l:1});save();msg='أضيفت إلى «أوراقي»'}}
 else if(a.startsWith('skin')){const s=+a[4];if(me.skins.includes(s)||pay(100)){if(!me.skins.includes(s))me.skins.push(s);me.skin=s;save();msg='تم تفعيل الإطار'}}
 else if(a=='wheel')view='wheel';
 else if(a=='rank'){view='rank';loadTop()}
 else if(a=='spin'){if(spinning||me.day==new Date().toDateString())return;spinning=true;b.disabled=true;
  const k=Math.floor(Math.random()*6),p=PRIZE[k][1];let won;me.day=new Date().toDateString();
  if(p=='disc'){me.disc=1;won='خصم 50% على ترقيتك القادمة'}else if(p=='card'){const c='wfosz'[Math.floor(Math.random()*5)];me.cards.push({c,l:1});won='ربحت ورقة '+cname(c)}else{me.pts+=p;won=`ربحت ${p} نقطة`}
  save();angle=1800-(k*60+30);$('#wheel').style.rotate=angle+'deg';document.querySelectorAll('[data-a=home]').forEach(x=>x.disabled=true);
  setTimeout(()=>{spinning=false;msg='🎉 '+won;render()},4200);return}
 render()};
