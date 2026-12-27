const E={w:['الماء','💧','#1769d1'],f:['النار','🔥','#d8401c'],o:['الخشب','🌳','#23823f'],s:['التراب','⛰️','#8a5a2b'],z:['البرق','⚡','#b58900']};
const BEAT={w:'fs',f:'oz',o:'sw',s:'zf',z:'wo'};
const HN={ws:'الطين',wf:'البخار'};
const COST=[0,40,80,150,250];
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let me=load('ec-me'),db=null,code=null,room=null,players={},seen={},unsub=[],view='home',msg='',turnAt={},queue=Promise.resolve(),mine=null,hbN=0;
let pid;try{pid=sessionStorage.getItem('ec-pid')}catch(e){}
if(!pid){pid=Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('ec-pid',pid)}catch(e){}}
const save=()=>{try{localStorage.setItem('ec-me',JSON.stringify(me))}catch(e){}};
const newMe=n=>({n,pts:0,cards:['w','f','o','s','z','w'].map(c=>({c,l:1})),deck:[0,1,2,3,4,5],skins:[],skin:0,day:'',disc:0,paid:[]});
const cname=c=>c.length>1?HN[c]:E[c][0];
function card(x,attr='',cls=''){const a=E[x.c[0]],b=E[x.c[1]||x.c[0]];
return `<button class="card ${x.l==5?'gold':''} ${cls}" style="background:linear-gradient(160deg,${a[2]} 45%,${b[2]} 55%)" ${attr}><b>${x.c[1]?HA[x.c]:a[1]}</b>${cname(x.c)}<small>مستوى ${x.l}</small></button>`}
const btn=(a,t,c='',d=false)=>`<button class="${c}" data-a="${a}" ${d?'disabled':''}>${t}</button>`;

const tier=r=>r>=600?'👑 أسطوري':r>=300?'🥇 ذهبي':r>=100?'🥈 فضي':'🥉 برونزي';
let top20=null;
function addRank(n){if(!me.id)me.id=Math.random().toString(36).slice(2,12);me.rank=Math.max(0,(me.rank||0)+n);save();
 if(db)db.doc('ranks/'+me.id).set({n:me.n,r:me.rank}).catch(()=>{})}
async function loadTop(){top20=null;try{const q=await db.collection('ranks').orderBy('r','desc').limit(20).get();top20=q.docs.map(d=>({id:d.id,...d.data()}))}catch(e){top20=[];msg='تعذّر تحميل التصنيف: تأكد من قواعد Firestore'}render()}

// صور العناصر المرسومة: غيّر أي واحدة من هنا
const art=body=>`<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
E.w[1]=art('<path fill="#bfe9ff" d="M32 4C32 4 12 28 12 42a20 18 0 0 0 40 0C52 28 32 4 32 4z"/><path fill="#4fc3f7" d="M16 42q8-7 16 0t16 0q-2 15-16 15T16 42z"/><ellipse fill="#fff" cx="23" cy="34" rx="3" ry="7" transform="rotate(30 23 34)"/>');
E.f[1]=art('<path fill="#ffb21e" d="M34 3c3 13 19 20 19 38a21 20 0 0 1-42 0c0-9 5-15 9-19 0 7 3 10 6 11C23 20 28 10 34 3z"/><path fill="#fff3a0" d="M33 30c2 9 11 11 11 20a12 11 0 0 1-24 0c0-6 4-9 6-12 1 4 3 5 4 5-1-5 0-9 3-13z"/>');
E.o[1]=art('<path fill="#7a4a21" d="M28 36h8l2 24H26z"/><g fill="#8be06a"><circle cx="20" cy="30" r="13"/><circle cx="44" cy="30" r="13"/><circle cx="32" cy="18" r="15"/></g><g fill="#c8f7a8"><circle cx="27" cy="15" r="5"/><circle cx="17" cy="27" r="3"/></g>');
E.s[1]=art('<path fill="#d9b07a" d="M2 56L24 16l13 22 7-10 18 28z"/><path fill="#fff6e6" d="M24 16l-8 15 6-3 4 5 4-4 3 1z"/><path fill="#5d3a1a" d="M2 56h60v5H2z"/>');
E.z[1]=art('<path fill="#fff04a" stroke="#fff" stroke-width="2" stroke-linejoin="round" d="M36 2L10 37h17l-5 25 32-39H36l8-21z"/>');

// الهجينة: الاسم ورسمة خاصة لكل واحدة
Object.assign(HN,{wo:'المستنقع',wz:'العاصفة',fo:'الجمر',fs:'البركان',fz:'البلازما',os:'الغابة',oz:'شجرة الرعد',sz:'البلّور'});
const bolt=(x,y,k)=>`<path fill="#fff04a" stroke="#fff" transform="translate(${x} ${y}) scale(${k})" d="M36 2L10 37h17l-5 25 32-39H36l8-21z"/>`;
const cloud=c=>`<path fill="${c}" d="M14 36a12 12 0 0 1 2-24 17 17 0 0 1 31-1 13 13 0 0 1 3 25z"/>`;
const HA={
 ws:art('<path fill="#a9713f" d="M6 44q4-18 20-12 6-20 22-6 16 8 10 22-2 12-26 12T6 44z"/><g fill="#fff"><circle cx="24" cy="44" r="5"/><circle cx="42" cy="42" r="5"/></g><g fill="#222"><circle cx="25" cy="45" r="2"/><circle cx="41" cy="43" r="2"/></g>'),
 wf:art(cloud('#eef6ff')+'<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M20 62q-6-7 0-13t0-9M34 62q-6-7 0-13t0-9M48 62q-6-7 0-13t0-9"/></g>'),
 wo:art('<ellipse cx="32" cy="48" rx="30" ry="13" fill="#3f9e8a"/><path fill="#8be06a" d="M32 46L12 40a22 11 0 1 1 8 14z"/><path stroke="#2f7d3a" stroke-width="3" d="M46 46V10M54 46V20"/><g fill="#8a5a2b"><rect x="42" y="8" width="8" height="18" rx="4"/><rect x="50" y="18" width="8" height="15" rx="4"/></g>'),
 wz:art(cloud('#b9c6e8')+bolt(17,30,.5)+'<path stroke="#8fe0ff" stroke-width="4" stroke-linecap="round" d="M14 42l-5 12M54 42l-5 12"/>'),
 fo:art('<path stroke="#7a4a21" stroke-width="10" stroke-linecap="round" d="M10 56l44-12M10 44l44 12"/><path fill="#ffb21e" d="M32 4c4 12 16 15 16 29a16 14 0 0 1-32 0c0-8 6-11 8-16 1 5 3 7 5 7-2-8 0-13 3-20z"/>'),
 fs:art('<path fill="#6b3f28" d="M3 60L22 24h20l19 36z"/><path fill="#ff7a1a" d="M22 24h20l-4 16-5-7-4 13-4-12z"/><g fill="#ffd23c"><circle cx="24" cy="12" r="5"/><circle cx="36" cy="7" r="6"/><circle cx="45" cy="16" r="4"/></g>'),
 fz:art('<circle cx="32" cy="32" r="20" fill="#d96bff"/><circle cx="32" cy="32" r="10" fill="#fff"/><g fill="none" stroke="#ffe0ff" stroke-width="3"><ellipse cx="32" cy="32" rx="30" ry="9" transform="rotate(35 32 32)"/><ellipse cx="32" cy="32" rx="30" ry="9" transform="rotate(-35 32 32)"/></g>'),
 os:art('<path fill="#8a5a2b" d="M2 52h60v9H2z"/><g fill="#9ee870"><path d="M17 8L4 40h26z"/><path d="M47 14L35 42h24z"/><path d="M32 22L18 52h28z" fill="#5ccc55"/></g>'),
 oz:art('<path fill="#8a5a2b" d="M27 34h10l3 26H24z"/><g fill="#6fd66a"><circle cx="19" cy="28" r="14"/><circle cx="45" cy="28" r="14"/><circle cx="32" cy="16" r="15"/></g>'+bolt(14,8,.6)),
 sz:art('<g stroke="#fff" stroke-width="2" stroke-linejoin="round"><path fill="#7ee8e0" d="M32 3l12 18-6 38H26l-6-38z"/><path fill="#b9a2ff" d="M10 24l12 10 2 25H12L5 38z"/><path fill="#ff9fd0" d="M54 24L42 34l-2 25h12l7-21z"/></g>')};
const powers=c=>{const w=Object.keys(E).filter(x=>[...c].reduce((v,y)=>v+(BEAT[y].includes(x)?1:BEAT[x].includes(y)?-1:0),0)>0);return w.length?'تغلب '+w.map(x=>E[x][0]).join(' و'):''};

// السعر حسب القوة (كم بطاقة تغلب من 15): 4 بسعر 150، و5 بسعر 220، و6 بسعر 300
const STRONG=['ws','wo','fs','fz','oz'];
const price=c=>c.length<2?220:STRONG.includes(c)?300:150;
