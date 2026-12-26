import{MIEJSCA,PYT}from'../data/inne.js';import{esc,pick,shuffle,nextOn}from'../tv.js';
export default async c=>{
 await c.intro('Świąteczny szpieg',['Wszyscy poza szpiegiem znają miejsce, w którym jesteście.','Zadajecie sobie pytania. Szpieg udaje, że wie, o co chodzi.','Szpieg wygrywa, gdy zgadnie miejsce albo go nie wykryjecie.'],'Świąteczny szpieg. Zaufanie w tej rodzinie właśnie się skończyło.');
 const S=c.back,pt=c.map(S?.pt,0),by=id=>c.players.find(p=>p.pid===id),was=(S?.spies||[]).map(by).filter(Boolean),spies=[...was,...shuffle(c.players.filter(p=>!was.includes(p)))],ix=[S?.ix||0],were=new Set(S?.were);
 const mark=r=>c.keep({r,pt:c.out(pt),spies:spies.map(p=>p.pid),ix:ix[0],were:[...were]});
 for(let r=S?.r||0;r<3;r++){mark(r);const set=c.deck('sz',MIEJSCA,12),loc=pick(set.filter(m=>!were.has(m.n)))||set[0],spy=nextOn([spies],ix,0),roles=shuffle(loc.r);let guess=null,want=new Set;were.add(loc.n);
  const pl=`<div class="places">${set.map(m=>`<span>${esc(m.n)}</span>`).join('')}</div>`;let ri=0;const rv=new Map(c.players.map(p=>[p,p===spy?{big:'JESTEŚ SZPIEGIEM',text:'Udawaj, że wiesz, gdzie jesteście.'}:{big:loc.n,text:'Twoja rola: '+roles[ri++%roles.length]}]));
  c.stage(`<p class="c gold">Runda ${r+1} z 3</p><h1 class="c">Sprawdźcie role na telefonach</h1>${pl}`);c.talk(c.line('spy'));
  await c.ask(c.players,p=>({t:'Twoja tajna rola',w:[{type:'secret',...rv.get(p)},{type:'btns',id:'ok',items:[{v:1,l:'Wiem wszystko ✓'}]}]}),{time:40});
  const first=pick(c.players.filter(p=>p.on))||c.players[0];const st=c.stage(`<h2 class="c">Zaczyna ${esc(first.name)}: zadaj komuś pytanie. Kto odpowiedział, pyta następny.</h2><p class="c gold" id="tip" style="font-size:2rem"></p>${pl}<p class="c dim" id="w">Macie podejrzanego? Wciśnijcie „Głosujmy” na telefonach (potrzebna większość).</p>`);
  const tip=()=>{const e=document.getElementById('tip');if(e)e.textContent='Pomysł na pytanie: '+pick(PYT)};tip();const ti=setInterval(tip,12000);
  c.talk(`Zaczyna ${first.name}.`);
  for(const p of c.players)c.show(p,{t:'Pytaj i obserwuj',w:[{type:'secret',...rv.get(p)},{type:'btns',id:'vote',items:[{v:1,l:'Głosujmy!',c:'#f7bf45'}]},{type:'btns',id:'loc',cols:2,sure:1,once:false,fold:'🕵️ Tylko szpieg: zgaduję miejsce',items:set.map((m,i)=>({v:i,l:m.n}))}]});
  try{await c.live((p,d,stop)=>{if(d.id==='vote'){want.add(p);const e=document.getElementById('w');if(e)e.textContent=`Za głosowaniem: ${want.size} z ${c.players.length}`;c.sfx('pop');if(want.size>c.players.filter(z=>z.on).length/2)stop()}else if(d.id==='loc'&&p===spy&&set[d.v]){guess=set[d.v];stop()}},300,(_,stop)=>{if(want.size>c.players.filter(z=>z.on).length/2)stop()})}finally{clearInterval(ti)}
  let win,why;
  if(guess){win=guess===loc;why=`${spy.name} wskazuje: ${guess.n}. ${win?'Trafione!':'Pudło!'}`}
  else{c.stage(`<h1 class="c">Kto jest szpiegiem?</h1><p class="c dim">Głosujecie tajnie na telefonach.</p>`);c.talk('Głosujemy! Kto jest szpiegiem?');
   const g=await c.ask(c.players,p=>({t:'Kto jest szpiegiem?',w:[{type:'btns',id:'v',cols:2,tall:true,items:c.players.filter(z=>z!==p).map(z=>({v:z.i,l:z.emoji+' '+z.name}))}]}),{time:40,each:(p,d)=>d.v!==p.i&&c.players.some(z=>z.i===d.v)});
   const n=new Map;for(const[p,d]of g){n.set(d.v,(n.get(d.v)||0)+1);if(d.v===spy.i&&p!==spy)pt.set(p,pt.get(p)+1)}const mx=Math.max(0,...n.values()),top=[...n].filter(x=>x[1]===mx);win=!(top.length===1&&top[0][0]===spy.i);why=win?'Szpieg nie został wykryty.':'Większość wskazała szpiega.'}
  if(win)pt.set(spy,pt.get(spy)+3);else c.players.filter(p=>p!==spy).forEach(p=>pt.set(p,pt.get(p)+1));
  c.idle();c.stage(`<h2 class="c">${esc(why)}</h2><h1 class="c">A szpiegiem był…</h1>`);c.sfx('roll');await c.wait(2200);c.sfx('win');c.stage(`<p class="c">${esc(why)}</p><h1 class="c">Szpieg: ${esc(spy.emoji)} ${esc(spy.name)}</h1><h2 class="c gold">Miejsce: ${esc(loc.n)}</h2><div class="row">${[...pt].map(([p,v])=>`<span class="pl t${p.team}">${esc(p.name)} <b>${v}</b></span>`).join('')}</div>`);
  await c.say(c.line(win?'spywin':'spylose',{o:spy.name}));mark(r+1);await c.next(r<2?'Następna runda':'Wyniki')}
 await c.finish({rows:c.players.map(p=>({p,pts:pt.get(p)}))})}
