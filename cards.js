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
return `<button class="card ${x.l==5?'gold':''} ${cls}" style="background:linear-gradient(160deg,${a[2]} 45%,${b[2]} 55%)" ${attr}><b>${a[1]}${x.c[1]?b[1]:''}</b>${cname(x.c)}<small>مستوى ${x.l}</small></button>`}
const btn=(a,t,c='',d=false)=>`<button class="${c}" data-a="${a}" ${d?'disabled':''}>${t}</button>`;

const tier=r=>r>=600?'👑 أسطوري':r>=300?'🥇 ذهبي':r>=100?'🥈 فضي':'🥉 برونزي';
let top20=null;
function addRank(n){if(!me.id)me.id=Math.random().toString(36).slice(2,12);me.rank=Math.max(0,(me.rank||0)+n);save();
 if(db)db.doc('ranks/'+me.id).set({n:me.n,r:me.rank}).catch(()=>{})}
async function loadTop(){top20=null;try{const q=await db.collection('ranks').orderBy('r','desc').limit(20).get();top20=q.docs.map(d=>({id:d.id,...d.data()}))}catch(e){top20=[];msg='تعذّر تحميل التصنيف: تأكد من قواعد Firestore'}render()}
