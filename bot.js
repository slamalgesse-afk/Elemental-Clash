// التدريب ضد البوت: على الجهاز فقط، ولا يؤثر على التصنيف
const LEVELS=[['سهل',5],['متوسط',10],['صعب',15]];
let bot=null;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function botStart(lv){if(me.deck.length!=6){msg='اختر 6 أوراق من «أوراقي» أولاً';return}
 const deck=me.deck.map(i=>({...me.cards[i]})),all=[...Object.keys(E),...Object.keys(HN)];
 const avg=Math.round(deck.reduce((v,x)=>v+x.l,0)/6);
 // السهل والمتوسط بمستوى 1، والصعب بمتوسط مستوى أوراقك
 bot={lv,deck,cards:Array.from({length:6},()=>({c:rnd(all),l:lv==2?avg:1})),used:[],mine:[],r:1,me:0,it:0,last:null,over:false};
 botRound()}
// البوت يختار قبل اختيارك، ويعرف أوراقك المتبقية لكنه لا يرى ما ستختاره
function botRound(){const free=[0,1,2,3,4,5].filter(i=>!bot.used.includes(i)),left=bot.deck.filter((x,i)=>!bot.mine.includes(i));
 const value=i=>left.reduce((v,y)=>v+duel(bot.cards[i],y),0)/left.length-(bot.lv==2?bot.cards[i].l*.05+(bot.cards[i].c.length>1?.05:0):0);
 bot.pick=bot.lv==0?rnd(free):free.sort((a,b)=>value(b)-value(a))[0];bot.end=Date.now()+15000}
function botPlay(n){if(!bot||bot.over||(n!=null&&bot.mine.includes(n)))return;
 const b=bot.cards[bot.pick],a=n==null?null:bot.deck[n],v=a?duel(a,b):-1;
 if(a)bot.mine.push(n);bot.used.push(bot.pick);
 if(v>0)bot.me++;if(v<0)bot.it++;bot.last={a,b,v};bot.r++;
 if(bot.r>6)botEnd();else botRound()}
function botEnd(){bot.over=true;const today=new Date().toDateString();
 if(me.botDay!=today){me.botDay=today;me.botWins=0}
 bot.prize=0;if(bot.me>bot.it&&me.botWins<5){bot.prize=LEVELS[bot.lv][1];me.pts+=bot.prize;me.botWins++;save()}}
function renderBot(){
 if(!bot){app.innerHTML=`<h2>🤖 تدريب ضد البوت</h2>${msg?`<p class="box">${esc(msg)}</p>`:''}<p>مكافأة الفوز لأول 5 انتصارات كل يوم.</p>${LEVELS.map((l,i)=>`<button class="play alt" data-a="botL${i}"><b>${l[0]}</b><small>+${l[1]} نقطة</small></button>`).join('')}${btn('home','رجوع')}`;return}
 const l=bot.last,side=(n,x,win)=>`<div class="side ${win?'win':''}"><b>${n}</b>${x?card(x,'disabled'):'<div class="card none">لم يلعب</div>'}</div>`;
 const shown=l?`<div class="box"><div class="vs">${side(esc(me.n),l.a,l.v>0)}<strong>ضد</strong>${side('البوت',l.b,l.v<0)}</div><div class="score res">${l.v>0?'النقطة لك':l.v<0?'النقطة للبوت':'تعادل'}</div></div>`:'';
 const score=`<div class="score">أنت ${bot.me} : ${bot.it} البوت</div>`;
 if(bot.over){app.innerHTML=`<h1>${bot.me>bot.it?'فزت':bot.me<bot.it?'فاز البوت':'تعادل'}</h1>${score}${shown}<p>${bot.prize?'ربحت '+bot.prize+' نقطة':''}</p><div class="row">${btn('bot','مباراة جديدة','go')}${btn('home','الرئيسية')}</div>`;return}
 app.innerHTML=`${score}<p>الجولة ${bot.r} من 6</p>${shown}<h2>اختر ورقة <span id="botclock">${Math.max(0,Math.ceil((bot.end-Date.now())/1000))}</span></h2>
 <div class="cards">${bot.deck.map((x,n)=>card(x,`data-a="botP" data-i="${n}" ${bot.mine.includes(n)?'disabled':''}`)).join('')}</div><div class="row">${btn('home','انسحاب')}</div>`}
function botClick(a,i){if(a=='bot'){view='bot';bot=null}else if(a=='botP')botPlay(i);else botStart(+a[4])}
setInterval(()=>{if(view!='bot'||!bot||bot.over)return;const s=Math.ceil((bot.end-Date.now())/1000);
 if(s<=0){botPlay(null);render()}else{const el=$('#botclock');if(el)el.textContent=s}},500);
