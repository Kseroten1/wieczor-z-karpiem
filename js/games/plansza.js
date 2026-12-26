import{QUIZ}from'../data/quiz.js';import{ZADANIA,ILE}from'../data/inne.js';import{num,year}from'../match.js';import{esc,pick,shuffle,fit}from'../tv.js';import{mix,opts,btns}from'./quiz.js';
const K={q:['❓','Pytanie'],d:['⚔️','Pojedynek'],z:['🎤','Zadanie'],t:['🛁','Pułapka'],g:['🎁','Prezent'],w:['👨‍👩‍👧','Wszyscy'],s:['🔀','Zamiana'],n:['','']};
const B='n q d g z q t w q z d s q g t z q w d q z t g q d z t e'.split(' ');
export default async c=>{
 await c.intro('Planszówka',['Rzucacie kostką z telefonu. Kto pierwszy na mecie, wygrywa.','Pola to pytania, pojedynki, zadania, prezenty i pułapki.','Zadania oceniają pozostali: kciuk w górę albo w dół.'],'Planszówka! Po ludzku i bez zbierania pionków spod kanapy.');
 const S=c.back,END=B.length-1,pos=new Map([...c.map(S?.pos,0)].map(([p,v])=>[p,Math.max(0,Math.min(B.length-2,+v||0))])),C=7,R=4;let cur=null,win=null;
 const xy=i=>{const r=Math.floor(i/C),k=i%C;return[(r%2?C-1-k:k)*100/C,r*100/R]};
 const st=c.stage(`<div class="pb">${B.map((b,i)=>{const[x,y]=xy(i);return`<div class="tile ${b==='e'?'end':''}" style="left:${x+.4}%;top:${y+.8}%;width:${100/C-.8}%;height:${100/R-1.6}%"><span><i>${b==='e'?'🏁':i?K[b][0]:'🚪'}</i>${b==='e'?'META':i?K[b][1]:'Start'}</span></div>`}).join('')}</div>`),pb=st.querySelector('.pb');
 const pw=new Map(c.players.map(p=>{const e=document.createElement('div');e.className='pawn';e.textContent=p.emoji;pb.append(e);return[p,e]}));
 const place=()=>c.players.forEach(p=>{const[x,y]=xy(pos.get(p)),same=c.players.filter(z=>pos.get(z)===pos.get(p)),k=same.indexOf(p),e=pw.get(p);e.style.left=x+.8+(k%4)*3.1+'%';e.style.top=y+1+Math.floor(k/4)*9+(same.length<5?11:0)+'%';e.classList.toggle('cur',p===cur)});place();
 const pop=h=>{st.querySelector('.pop')?.remove();if(h){const e=document.createElement('div');e.className='pop';e.innerHTML=h;st.append(e);fit(e)}};
 const move=async(p,n)=>{const s=Math.sign(n);for(let i=0;i<Math.abs(n);i++){const to=pos.get(p)+s;if(to<0||to>END)break;pos.set(p,to);place();c.sfx('pop');await c.wait(280)}};
 const bonus=async(p,n,t)=>{c.sfx(n>0?'ok':'bad');pop(`<h1>${esc(t)}</h1><h2>${esc(p.name)}: ${n>0?'+':''}${n}</h2>`);await c.wait(1500);pop();await move(p,n)};
 const F={
  async q(p){const q=c.deck('quiz',QUIZ,1)[0],{o,ok}=mix(q);pop(`<h2>${esc(p.name)}: ${esc(q.q)}</h2>${opts(o)}`);c.talk(q.q);const g=await c.ask(c.players,z=>({t:q.q,s:z===p?'Grasz o dwa pola!':'Dobra odpowiedź: pole dla ciebie!',w:[btns(o)]}),{time:25});c.idle();const y=g.get(p)?.v===ok;pop(`<h2>${esc(q.q)}</h2>${opts(o,ok)}`);c.sfx(y?'ok':'bad');await c.say(c.line(y?'qyes':'qno'));pop();for(const z of c.players)if(z!==p&&g.get(z)?.v===ok&&pos.get(z)<END-1)pos.set(z,pos.get(z)+1);place();if(y)await move(p,2)},
  async d(p){const o=pick(c.players.filter(z=>z!==p&&z.on));if(!o)return;pop(`<h1>Pojedynek na refleks!</h1><h2>${esc(p.name)} kontra ${esc(o.name)}</h2><p style="font-size:2rem">Wciśnij dopiero, gdy ekran krzyknie TERAZ!</p>`);
   const two=[p,o],tp={t:'Patrz na telewizor! Wciśnij, gdy pojawi się TERAZ!',w:[{type:'tap',id:'x',l:'WCISKAM',c:'#f2715b'}]};two.forEach(z=>c.show(z,tp));await c.say(c.line('duel'));await c.wait(700);let w=null,go=false,early=null;
   two.forEach(z=>c.show(z,tp));await c.live((z,d,stop)=>{if(!two.includes(z))return;if(!go){early=z;w=two.find(y=>y!==z)}else w=z;stop()},25,(()=>{let t=0,at=1.5+Math.random()*4;return dt=>{t+=dt;if(!go&&t>at){go=true;c.sfx('buzz');pop('<p class="big" style="color:#d43a2a">TERAZ!</p>')}}})());
   c.idle(two);if(!w)return pop();const l=two.find(z=>z!==w);await bonus(w,3,early?`Falstart! ${early.name} za szybko`:`Szybciej: ${w.name}!`);await move(l,-1)},
  async z(p){const z=c.deck('pz',ZADANIA,1)[0],o=c.players.filter(x=>x!==p);pop(`<p class="dim">Zadanie dla: ${esc(p.name)}</p><h1>${esc(z)}</h1>`);c.talk(`${p.name}! ${z}`);c.show(p,{t:z,s:'Do dzieła!'});
   const g=await c.ask(o,()=>({t:`Jak poszło? (${p.name})`,s:'Oceń, gdy skończy.',w:[{type:'btns',id:'v',cols:2,tall:true,items:[{v:1,l:'👍 Udało się',c:'#7ed3a0'},{v:0,l:'👎 Nie',c:'#f2715b'}]}]}),{time:90});const y=[...g.values()].filter(d=>d.v===1).length;await bonus(p,y*2>=g.size&&g.size?3:-1,`👍 ${y}  👎 ${g.size-y}`)},
  async t(p){c.talk(c.line('trap'));await bonus(p,-pick([2,3]),pick(['Wpadasz do wanny z karpiem!','Ślisko! Zjeżdżasz w dół','Wracasz po zapomniany majonez']))},
  async g(p){c.talk(c.line('gift'));await bonus(p,pick([2,3]),pick(['Prezent: odrzutowe skarpety!','Prezent: podwózka saniami!','Prezent: skrót przez kuchnię!']))},
  async s(p){const o=pick(c.players.filter(z=>z!==p&&z.on));if(!o)return;pop(`<h1>Zamiana miejsc!</h1><h2>${esc(p.name)} ⇄ ${esc(o.name)}</h2>`);c.sfx('roll');await c.say(`${p.name} zamienia się miejscem z graczem ${o.name}!`);const a=pos.get(p);pos.set(p,pos.get(o));pos.set(o,a);pop();place();await c.wait(500)},
  async w(){const q=c.deck('ile',ILE,1)[0],yr=/którym roku/.test(q[0]),f=n=>yr?n:n.toLocaleString('pl-PL');pop(`<p class="dim">Grają wszyscy! Najbliższy strzał: +3</p><h1>${esc(q[0])}</h1>`);c.hint=[q[1]];c.talk('Grają wszyscy! '+q[0]);
   const g=await c.ask(c.players,()=>({t:q[0],w:[{type:'num',id:'n'}]}),{time:40,each(_,d){for(const a of[String(d.v),...d.alts]){const x=num(a);if(x!=null){d.n=yr?year(x):x;return}}return false}});c.idle();
   const r=[...g].sort((a,b)=>Math.abs(a[1].n-q[1])-Math.abs(b[1].n-q[1]));pop(`<p class="dim">${esc(q[0])}</p><p class="big">${f(q[1])} ${q[2]}</p>${r.map(([p,d],i)=>`<p style="font-size:1.6rem">${i?'':'🏆 '}${esc(p.name)}: ${f(d.n)}</p>`).join('')}`);await c.say(`Prawidłowa odpowiedź: ${q[1]}.`);await c.wait(1200);if(r.length)await bonus(r[0][0],3,`Najbliżej: ${r[0][0].name}!`);pop()}};
 const was=(S?.order||[]).map(id=>c.players.find(p=>p.pid===id)).filter(Boolean),order=[...was,...shuffle(c.players.filter(p=>!was.includes(p)))];
 // nieobecni tracą kolejkę; po 60 kolejkach decyduje pozycja
 for(let n=S?.n||0;n<60*order.length&&!win;n++){c.keep({n,pos:c.out(pos),order:order.map(p=>p.pid)});const p=cur=order[n%order.length];if(!p.on){if(order.every(z=>!z.on))await c.wait(1500);continue}place();
  c.idle(c.players.filter(z=>z!==p),`Rzuca ${p.name}`);pop();const box=document.createElement('div');box.className='pop';box.style.inset='30% 32%';box.innerHTML=`<h2>${esc(p.name)}, rzuć kostką!</h2>`;st.append(box);c.talk(c.line('turn',{n:p.name}));
  await c.ask([p],()=>({t:'Twoja kolej!',w:[{type:'tap',id:'r',l:'🎲 RZUCAM'}]}),{time:25,after:()=>({t:'Leci kostka…'})});
  c.sfx('roll');const k=1+Math.floor(Math.random()*6);for(let i=0;i<8;i++){box.innerHTML=`<p style="font-size:8rem;line-height:1">${'⚀⚁⚂⚃⚄⚅'[i<7?Math.floor(Math.random()*6):k-1]}</p>`;await c.wait(75)}c.vib(p);await c.wait(700);pop();
  await move(p,k);const b=B[pos.get(p)];if(F[b]&&pos.get(p)<END){c.idle(c.players.filter(z=>z!==p),`${p.name}: ${K[b][1]}`);await F[b](p)}pop();place();
  win=c.players.find(z=>pos.get(z)>=END)||null;await c.wait(400)}
 await c.finish({rows:c.players.map(p=>({p,pts:pos.get(p)+(p===win?1:0)})),note:'Punkty to numer pola na planszy.'})}
