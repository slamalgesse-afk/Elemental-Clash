function versus(l){if(!l)return'';if(typeof l=='string')return`<p class="box">${esc(l)}</p>`;
 const col=t=>{const p=l[t];return`<div class="side ${l.w==t?'win':''}"><b>${p.x?esc(p.n):t=='A'?'الفريق الأول':'الفريق الثاني'}</b>${p.x?card(p.x,'disabled'):'<div class="card none">لم يلعب</div>'}<small>${t=='A'?'الفريق الأول':'الفريق الثاني'}</small></div>`};
 return`<div class="box"><div class="vs">${col('A')}<strong>ضد</strong>${col('B')}</div><div class="score res">${l.w?`🏆 فازت ورقة ${l[l.w].x?cname(l[l.w].x.c):'الفريق'}، النقطة للفريق ${l.w=='A'?'الأول':'الثاني'}`:'تعادل'}</div></div>`}
function render(){
 app.className='sk'+(me?me.skin:0);
 const m=msg?`<p class="box">${esc(msg)}</p>`:'';
 if(!me){if(!$('#name'))app.innerHTML=`<h1>صراع العناصر</h1><p>اكتب اسمك وادخل، بدون بريد.</p><div class="row"><input id="name" maxlength="16" placeholder="اسم اللاعب">${btn('login','دخول','go')}</div>`;return}
 if(view=='loading'){app.innerHTML='<h2 class="mid row">⏳ جارٍ الدخول…</h2>';return}
 if(view=='home'){const typed=$('#code')?.value||'';
  app.innerHTML=`<header><div class="av">${esc([...me.n][0])}</div><b>${esc(me.n)}</b><span class="coin">🪙 ${me.pts}</span></header>
  <p class="mid row">${tier(me.rank||0)} · ${me.rank||0}</p><h1 class="logo">صراع العناصر</h1><div class="orbs">${Object.values(E).map(e=>`<span style="background:${e[2]}">${e[1]}</span>`).join('')}</div>${m}
  <button class="play" data-a="random"><b>⚔️ العب الآن</b><small>خصم عشوائي 1 ضد 1</small></button>
  <button class="play alt" data-a="create"><b>🛡️ أنشئ فريقاً</b><small>حتى 4 ضد 4</small></button>
  <button class="play alt" data-a="bot"><b>🤖 تدريب ضد البوت</b><small>1 ضد 1</small></button>
  <div class="box"><input id="code" class="wide" maxlength="4" value="${esc(typed)}" placeholder="رمز الغرفة"><div class="two">${btn('joinA','الفريق الأول')}${btn('joinB','الفريق الثاني')}</div></div>
  <nav>${[['cards','🃏','أوراقي'],['shop','🛒','المتجر'],['wheel','🎡','العجلة'],['rank','🏆','التصنيف']].map(x=>`<button data-a="${x[0]}"><i>${x[1]}</i>${x[2]}</button>`).join('')}</nav>
  <details class="box"><summary>من يغلب من؟</summary>${Object.keys(E).map(k=>`${E[k][1]} ${E[k][0]} يغلب ${[...BEAT[k]].map(x=>E[x][0]).join(' و')}`).join('<br>')}</details>
  <button class="link" data-a="wipe">حذف حسابي</button>`;return}
 if(view=='rank'){app.innerHTML=`<h2>التصنيف</h2><p>${tier(me.rank||0)}، نقاط ترتيبك ${me.rank||0}</p>${m}${!top20?'<p>جارٍ التحميل…</p>':top20.map((p,i)=>`<div class="box rank ${p.id==me.id?'mineRow':''}"><b>${i+1}</b><span>${esc(p.n)}</span><small>${tier(+p.r)}</small><b>${+p.r}</b></div>`).join('')||'<p>ما أحد بالتصنيف بعد. العب أول مباراة.</p>'}${btn('home','رجوع','go')}`;return}
 if(view=='wheel'){const used=me.day==new Date().toDateString();
  app.innerHTML=`<h2>عجلة النقاط</h2>${m}<div class="wheelbox"><div class="pin">▼</div><div id="wheel" style="rotate:${angle}deg">${PRIZE.map((p,i)=>`<span style="rotate:${i*60+30}deg">${p[0]}</span>`).join('')}</div></div>
  <div class="row mid">${btn('spin',used?'ارجع غداً':'أدر العجلة','go',used)}${btn('home','رجوع')}</div>`;return}
 if(view=='cards'){app.innerHTML=`<h2>أوراقي</h2><p>${me.pts} نقطة. المختارة ${me.deck.length} من 6.</p>${m}<div class="cards">${me.cards.map((x,i)=>`<div>${card(x,`data-a="pick" data-i="${i}"`,me.deck.includes(i)?'on':'')}${x.l<5?`<button data-a="up" data-i="${i}">رقِّ: ${Math.ceil(COST[x.l]*(me.disc?.5:1))}</button>`:'أقصى مستوى'}</div>`).join('')}</div><div class="row">${btn('home','رجوع','go')}</div>`;return}
 if(view=='shop'){app.innerHTML=`<header><h2>المتجر</h2><span class="coin">🪙 ${me.pts}</span></header>${m}<div class="cards shop">${['w','f','o','s','z',...Object.keys(HN)].map(c=>`<div>${card({c,l:1},'disabled')}<button data-a="buy" data-c="${c}">🪙 ${price(c)}</button><small>${STRONG.includes(c)?'★★★ ':c[1]?'★ ':'★★ '}${powers(c)}</small></div>`).join('')}</div><h2>الإطارات</h2><div class="cards shop">${[1,2].map(n=>`<div class="prev${n}">${card({c:n==1?'f':'z',l:1},'disabled')}<button data-a="skin${n}">${me.skins.includes(n)?(me.skin==n?'مفعّل ✓':'استخدم'):'🪙 100'}</button></div>`).join('')}</div><div class="row">${btn('home','رجوع','go')}</div>`;return}
 if(view=='bot'){renderBot();return}
 if(!room)return;
 const team=(t,n)=>`<div class="box"><b>${n}</b>: ${ids(t).map(i=>esc(players[i].n)+(alive(i)?'':' (غير متصل)')).join('، ')||'لا أحد'}</div>`;
 const head=team('A','الفريق الأول')+team('B','الفريق الثاني'),g=room.g;
 if(room.st=='wait'){app.innerHTML=`<h2>${room.rand?'نبحث عن لاعب أونلاين (1 ضد 1)…':'رمز الغرفة: '+esc(code)}</h2>${m}${head}<div class="row">${!room.rand&&boss()?btn('start','ابدأ المباراة','go',!ids('A').length||!ids('B').length):''}${btn('leave','خروج')}</div>`;return}
 const score=`<div class="score">الأول ${+g.sc.A} : ${+g.sc.B} الثاني</div>`;
 if(room.st=='end'){app.innerHTML=`<h1>${g.win=='-'?'تعادل':g.win==mine.t?'فاز فريقك':'خسر فريقك'}</h1>${score}${versus(g.last)}<p>رصيدك ${me.pts} نقطة</p>${btn('leave','رجوع للرئيسية','go')}`;return}
 const round=`<p>${g.r>g.n?'جولة حاسمة':`الجولة ${+g.r} من ${+g.n}`}</p>`;
 if(g.hold){app.innerHTML=`${score}${versus(g.last)}<p class="mid row">الجولة التالية بعد لحظات…</p>${head}${btn('leave','خروج من المباراة')}`;return}
 const t=g.pick.A?'B':'A',i=turnOf(g,t),k=key(g,t),my=i==pid&&mine.t==t,sent=my&&mine.mv&&mine.mv.k==code+k,tn=t=='A'?'الأول':'الثاني';
 app.innerHTML=`${score}${round}${versus(g.last)}
 <h2>${my?(sent?'تم الاختيار':'دورك، اختر ورقة'):`دور الفريق ${tn}: ${esc(players[i]?.n||'لاعب')}`} ${i?`<span id="clock" data-k="${k}"></span>`:''}</h2>
 <div class="cards">${mine.deck.map((x,n)=>card(x,`data-a="play" data-i="${n}" ${!my||sent||(g.used[pid]||[]).includes(n)?'disabled':''}`,sent&&mine.mv.i==n?'on':'')).join('')}</div>${head}${btn('leave','خروج من المباراة')}`;
 const el=$('#clock');if(el&&turnAt[k])el.textContent=Math.max(0,15-Math.floor((Date.now()-turnAt[k])/1000));
}
