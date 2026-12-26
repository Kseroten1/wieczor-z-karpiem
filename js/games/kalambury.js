import{WORDS}from'../data/slowa.js';import{best}from'../match.js';import{esc,shuffle,nextOn}from'../tv.js';
const R=[['Opisywanie','Mów, co chcesz, ale nie zakazane słowa',50],['Rysowanie','Rysujesz palcem na telefonie, obraz jest na telewizorze',65],['Jedno słowo','Na każde hasło tylko jedno słowo',45],['Pokazywanie','Ani słowa, samo ciało',60]];
export default async c=>{
 await c.intro('Kalambury',['Hasło widzi na telefonie tylko prowadzący (i rywale, żeby pilnować).','Drużyna krzyczy odpowiedzi albo mówi je do telefonu, wtedy punkt wpada sam.','Cztery rundy: opisz, narysuj, jedno słowo, pokaż.'],'Kalambury! Zdejmijcie z ławy szklanki, będzie machanie rękami.');
 const T=c.teams,S=c.back,sc=S?.sc||[0,0],ix=S?.ix||[0,0];let used=S?.used||[],step=0;
 for(let r=0;r<4;r++){let pool=r<2?null:shuffle(used);
  for(const t of r%2?[1,0]:[0,1]){if(step++<(S?.step||0))continue;c.keep({step:step-1,sc,ix,used});const p=nextOn(T,ix,t),mates=T[t].filter(z=>z!==p),opp=T[1-t];let pts=0,W,ctxd;
   c.idle(undefined,`${p.name}: ${R[r][0]}`,R[r][1]);
   c.stage(`<p class="c dim">Runda ${r+1}: ${R[r][0]}</p><h1 class="c">${esc(p.name)} <span class="on${t}">(${c.tn(t)})</span></h1><h2 class="c">${R[r][1]}</h2><p class="c big">${sc[0]} : ${sc[1]}</p>`);
   c.talk(c.line('kal'+r,{n:p.name}));await c.next(p.name+': start',p);c.hush();
   const st=c.stage(`<div class="row"><h2>${esc(p.name)}: ${R[r][0]}</h2><h2 class="gold"><span id="pt">0</span> pkt</h2></div>${r===1?'':`<p class="c">Zgadują <b class="on${t}">${c.tn(t)}</b>: ${mates.map(m=>esc(m.name)).join(', ')}</p>`}${r===1?'<canvas id="paper" width="700" height="700"></canvas>':`<p class="c big">${['💬','','☝️','🤸'][r]}</p>`}<p class="c gold" id="last" style="font-size:2rem;min-height:2.6rem"></p>`);
   if(r===1){ctxd=st.querySelector('canvas').getContext('2d');ctxd.lineWidth=8;ctxd.lineCap=ctxd.lineJoin='round'}let lx,ly,lt=0;
   const next=()=>{lt=performance.now();if(pool&&!pool.length)pool=shuffle(used);if(pool)W=pool.pop();else for(let i=0;i<9;i++){W=c.deck('kal',WORDS,1)[0];if(!used.some(u=>u.w===W.w))break}if(!pool)used.push(W);c.hint=[W.w];ctxd?.clearRect(0,0,700,700);
    const lines=r===0?['Zakazane: '+W.t.join(', ')]:[];
    c.show(p,{w:[{type:'card',big:W.w,lines},...(r===1?[{type:'draw',id:'draw'}]:[]),{type:'btns',id:'b',cols:2,once:false,items:[{v:'ok',l:'Zgadli ✓',c:'#7ed3a0'},{v:'pass',l:'Pomiń ↷',c:'#d6c08a'}],tall:r!==1}]});
    for(const o of opp)c.show(o,{t:'Pilnujesz zasad',w:[{type:'card',big:W.w,lines},...(r===1?[]:[{type:'btns',id:'foul',once:false,items:[{v:1,l:'🚨 Złamane zasady!',c:'#f2715b'}],tall:true}])]})};
   const flash=x=>{const e=document.getElementById('last');if(e)e.textContent=x};
   const good=who=>{pts++;c.sfx('ok');document.getElementById('pt').textContent=pts;flash(`✓ ${W.w}${who?` (${who.name})`:''}`);next()};
   for(const m of mates)c.show(m,{t:'Zgaduj!',s:'Krzycz albo powiedz do telefonu.',w:[{type:'say',id:'g'}]});next();
   await c.live((q,d)=>{if((d.id==='b'||d.id==='foul')&&performance.now()-lt<1000/c.fast)return;
    if(q===p&&d.id==='b'){if(d.v==='ok')good();else{flash('↷ '+W.w);c.sfx('pop');next()}}
    else if(q===p&&d.id==='draw'&&ctxd&&d.v&&typeof d.v==='object'){const v=d.v;if(v.x){ctxd.clearRect(0,0,700,700);return}if(!Array.isArray(v.p)||v.p.length>400||!v.p.every(Number.isFinite)||!/^#[0-9a-f]{6}$/.test(v.c))return;ctxd.strokeStyle=v.c;ctxd.beginPath();let i=0;if(v.n||lx==null){lx=v.p[0]*700;ly=v.p[1]*700;i=0}ctxd.moveTo(lx,ly);for(;i<v.p.length-1;i+=2){lx=v.p[i]*700;ly=v.p[i+1]*700;ctxd.lineTo(lx,ly)}ctxd.stroke()}
    else if(mates.includes(q)&&d.id==='g'){const a=d.alts.length?d.alts:[String(d.v)];if(best(a,[[W.w,...(/^(Adam|Robert|Święty|Zenek|Harry) (.+)$/.exec(W.w)?.slice(2)||[])]],.8)===0)good(q);else{const g=document.createElement('div');g.className='guess';g.textContent=`${q.emoji} ${a[0]}?`;g.style.left=10+Math.random()*70+'%';g.style.bottom='6%';st.append(g);setTimeout(()=>g.remove(),2400)}}
    else if(opp.includes(q)&&d.id==='foul'){c.sfx('bad');c.vib(p,250);flash(`🚨 ${q.name} zgłasza faul: ${W.w}`);next()}
   },R[r][2]);
   sc[t]+=pts;c.sfx('buzz');c.idle();c.stage(`<h1 class="c">${esc(p.name)}: ${pts} pkt</h1><p class="c dim">Ostatnie hasło: ${esc(W.w)}</p><p class="big c"><span class="on0">${sc[0]}</span> : <span class="on1">${sc[1]}</span></p>`);c.keep({step,sc,ix,used});await c.say(c.line('time'));await c.wait(1200)}}
 await c.finish({team:sc[0]===sc[1]?-1:sc[0]>sc[1]?0:1,note:`${c.tn(0)} ${sc[0]} : ${sc[1]} ${c.tn(1)}`})}
