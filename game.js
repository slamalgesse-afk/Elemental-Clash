const write=fn=>queue=queue.then(fn).catch(e=>{msg='تعذّر الاتصال: تأكد من تسجيل دخولك وأن لديك صلاحية اللعب';render()});

const ids=t=>Object.keys(players).filter(i=>players[i].t==t).sort();
const alive=i=>seen[i]&&Date.now()-seen[i].at<15000;
const boss=()=>Object.keys(players).filter(alive).sort()[0]==pid;

async function enter(c,team,create,rand){
 if(!db){msg='اللعب أونلاين غير متاح هنا. افتح الرابط وأنت مسجّل الدخول.';return render()}
 try{const ref=db.doc('rooms/'+c),s=await ref.get();
 if(create){await ref.set({st:'wait',rand:!!rand,ts:Date.now(),g:null})}
 else if(!s.exists||s.data().st!='wait'){msg='الغرفة غير موجودة أو بدأت';return render()}
 const list=await db.collection('rooms/'+c+'/players').get();
 if(list.docs.filter(d=>d.data().t==team).length>=4){msg='هذا الفريق مكتمل';return render()}
 code=c;view='room';msg='';players={};seen={};turnAt={};
 mine={n:me.n,t:team,deck:me.deck.map(i=>me.cards[i]),hb:0,mv:null};
 await ref.collection('players').doc(pid).set(mine);
 unsub=[ref.onSnapshot(s=>{room=s.exists?s.data():null;reward();render()}),
 ref.collection('players').onSnapshot(q=>{players={};q.docs.forEach(d=>{const p=d.data();players[d.id]=p;if(!seen[d.id])seen[d.id]={hb:p.hb,at:Date.now()};else if(seen[d.id].hb!=p.hb)seen[d.id]={hb:p.hb,at:Date.now()}});render()})];
 }catch(e){msg='تعذّر دخول الغرفة، حاول مرة ثانية';render()}
}
const sync=()=>{const c=code,d={...mine};write(()=>db.doc('rooms/'+c+'/players/'+pid).set(d))};
function leave(){if(!code)return;if(room&&room.st=='play')addRank(-10);const c=code;unsub.forEach(u=>u());code=room=null;view='home';write(()=>db.doc('rooms/'+c+'/players/'+pid).delete());render()}

function start(){const a=ids('A').length,b=ids('B').length;if(!a||!b)return;
 const g={r:1,n:a==b&&a<4?6:Math.max(a,b),sc:{A:0,B:0},used:{},tried:{A:[],B:[]},pick:{A:null,B:null},bonus:{},last:'',win:''};
 commit({...room,st:'play',g})}
function commit(r){room=r;write(()=>db.doc('rooms/'+code).set(r));render()}
const turnOf=(g,t)=>{const m=ids(t);for(let k=0;k<m.length;k++){const i=m[(g.r-1+k)%m.length];if(alive(i)&&!g.tried[t].includes(i)&&(g.used[i]||[]).length<6)return i}return null};
const key=(g,t)=>[g.r,t,g.tried[t].length].join('-');
const duel=(a,b)=>{let v=0;for(const x of a.c)for(const y of b.c)v+=BEAT[x].includes(y)?1:BEAT[y].includes(x)?-1:0;return Math.sign(v)||Math.sign(a.l-b.l)};
const gone={};
function referee(){
 if(!room||!boss())return;
 if(room.st=='wait'){if(room.rand&&ids('A').length&&ids('B').length)start();return}
 if(room.st!='play')return;
 const g=JSON.parse(JSON.stringify(room.g));let changed=false;
 for(const t of 'AB'){const o=t=='A'?'B':'A';
  if(!ids(t).some(alive)){gone[t]=gone[t]||Date.now();if(Date.now()-gone[t]>30000){g.win=o;g.last='انسحب الفريق الثاني بالكامل';return commit({...room,st:'end',g})}return}
  gone[t]=0;
  if(g.pick[t])continue;
  const i=turnOf(g,t);
  if(!i){g.pick[t]={none:1};changed=true;continue}
  const k=key(g,t),mv=players[i].mv;turnAt[k]=turnAt[k]||Date.now();
  if(mv&&mv.k==code+k&&!(g.used[i]||[]).includes(mv.i)){g.pick[t]={p:i,i:mv.i,card:players[i].deck[mv.i]};changed=true}
  else if(Date.now()-turnAt[k]>16000){g.tried[t].push(i);changed=true}
 }
 const{A,B}=g.pick;
 if(A&&B){
  const v=A.none?(B.none?0:-1):B.none?1:duel(A.card,B.card),w=v>0?'A':v<0?'B':'';
  if(w){g.sc[w]++;const p=g.pick[w];if(p.card&&p.card.l==5)g.bonus[p.p]=(g.bonus[p.p]||0)+5}
  for(const x of[A,B])if(!x.none)(g.used[x.p]=g.used[x.p]||[]).push(x.i);
  const side=x=>x.none?{n:'',x:null}:{n:players[x.p]?.n||'لاعب',x:x.card};
  g.last={A:side(A),B:side(B),w};
  g.pick={A:null,B:null};g.tried={A:[],B:[]};g.r++;changed=true;
  const tie=g.sc.A==g.sc.B;
  if(g.r>g.n&&(!tie||g.r>g.n+3)){g.win=tie?'-':g.sc.A>g.sc.B?'A':'B';return commit({...room,st:'end',g})}
  if(g.r>g.n)g.used={};
 }
 if(changed)commit({...room,g});
}
function reward(){if(!room||room.st!='end'||me.paid.includes(code+room.ts))return;
 const g=room.g;me.paid=[...me.paid.slice(-20),code+room.ts];
 me.pts+=(g.win=='-'?15:g.win==mine.t?30:10)+(g.bonus[pid]||0);save();addRank(g.win=='-'?5:g.win==mine.t?25:-10)}
setInterval(()=>{if(!code)return;if(++hbN%4==0){mine.hb++;sync()}referee();const el=$('#clock');if(el){const k=el.dataset.k;turnAt[k]=turnAt[k]||Date.now();el.textContent=Math.max(0,15-Math.floor((Date.now()-turnAt[k])/1000))}},1000);
