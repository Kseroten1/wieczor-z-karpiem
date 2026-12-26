import{esc,shuffle,who,party}from'../tv.js';
const LEN=5200,OB=['🎁','⛄','🪨','🌲'];
export default async c=>{
 await c.intro('Wyścig sań',['Dwa przyciski: SKOK i ŚNIEŻKA.','Skacz nad bałwanami, kamieniami i drzewkami. Zderzenie mocno zwalnia.','Prezenty łap w biegu, dają przyspieszenie. Śnieżka spowalnia kogoś z czołówki.'],'Wyścig sań! Trzy biegi. Mandatów nie będzie, renifery nie mają prawa jazdy.');
 const pt=c.map(c.back?.pt,0),N=c.players.length;
 for(let r=c.back?.r||0;r<3;r++){c.keep({r,pt:c.out(pt)});
  // ta sama trasa dla wszystkich, z odstępami zawsze możliwymi do przeskoczenia
  const ob=[];for(let x=700;x<LEN-250;x+=250+Math.random()*230-r*25)ob.push({x,k:Math.random()<.27?0:1+Math.floor(Math.random()*3)});
  const S=c.players.map(p=>({p,x:0,y:0,vy:0,v:0,boost:0,slow:0,cd:3,hit:new Set,end:0})),fl=[];let T=-3,place=0,said=false;
  const by=new Map(S.map(s=>[s.p,s]));const pad=p=>({s:`Bieg ${r+1} z 3. Twoje sanie: ${p.emoji}`,w:[{type:'tap',id:'j',l:'⬆ SKOK',c:c.color(p)},{type:'tap',id:'s',l:'❄ ŚNIEŻKA',c:'#fff4dd'}]});
  for(const p of c.players)c.show(p,pad(p));
  const st=c.stage('<canvas id="cv"></canvas>'),cv=st.querySelector('canvas');cv.width=1280;cv.height=Math.round(1280*cv.clientHeight/cv.clientWidth)||560;const g=cv.getContext('2d'),H=cv.height,h=H/N,fs=Math.min(64,h*.6);
  c.talk(c.line('race'));
  await c.live((p,d)=>{const s=by.get(p);if(!s||T<0||s.end)return;if(d.id==='j'&&s.y===0){s.vy=560;c.sfx('jump')}
   if(d.id==='s'&&s.cd<=0){const o=shuffle(S.filter(z=>!z.end)).sort((a,b)=>b.x-a.x).slice(0,3).find(z=>z!==s&&!(z.safe>T));if(o){s.cd=6;o.safe=T+3.5;fl.push({a:s,o,t:0})}}},100,(dt,stop)=>{
   T+=dt;if(T>=0&&!said){said=true;c.sfx('buzz')}
   if(T>0)for(const s of S){if(s.end)continue;s.cd-=dt;s.boost=Math.max(0,s.boost-dt);s.slow=Math.max(0,s.slow-dt);const max=s.slow?70:s.boost?270:190;s.v+=(max-s.v)*Math.min(1,dt*3);s.x+=s.v*dt;
    if(s.y>0||s.vy>0){s.y+=s.vy*dt;s.vy-=1500*dt;if(s.y<=0){s.y=0;s.vy=0}}
    for(const[i,o]of ob.entries()){if(s.hit.has(i)||Math.abs(o.x-s.x)>26)continue;if(o.k===0){if(s.y<60){s.hit.add(i);s.boost=2;c.sfx('pop')}}else if(s.y<30){s.hit.add(i);s.slow=1.1;s.v=40;c.sfx('hit');c.vib(s.p,120)}}
    if(s.x>=LEN){s.end=++place;c.sfx('ok');c.show(s.p,{t:`Meta! Miejsce ${place}`,s:'Dopinguj resztę.'})}}
   for(const f of fl){f.t+=dt*1.6;if(f.t>=1&&!f.d){f.d=1;if(!f.o.end){f.o.slow=1;c.sfx('hit');c.vib(f.o.p,200)}}}
   if(S.every(s=>s.end||!s.p.on))stop();
   // rysowanie
   g.fillStyle='#0a2a22';g.fillRect(0,0,1280,H);const av=Math.max(...S.map(s=>s.x));g.textBaseline='bottom';
   const px=s=>Math.max(130,430-(av-s.x)*.35),gy=i=>h*(i+1)-6;
   S.forEach((s,i)=>{const X=px(s),b=gy(i);g.fillStyle='#e9f3ee';g.fillRect(0,b-5,1280,7);g.font=fs*.72+'px sans-serif';g.textAlign='center';
    for(const[j,o]of ob.entries()){const x=X+(o.x-s.x)*1.35;if(x<-40||x>1320||(o.k===0&&s.hit.has(j)))continue;g.fillText(OB[o.k],x,b)}
    const fx=X+(LEN-s.x)*1.35;if(fx<1300){g.fillStyle='#f7bf45';g.fillRect(fx,b-h+10,8,h-14)}
    const yy=b-s.y/105*Math.min(65,h*.36);g.font=fs+'px sans-serif';g.save();g.translate(X,yy);g.scale(-1,1);g.globalAlpha=s.slow?.55:1;g.fillText('🛷',0,0);g.restore();g.font=fs*.6+'px sans-serif';g.fillText(s.p.emoji,X,yy-fs*.4);
    g.font='600 25px Bahnschrift,sans-serif';g.textAlign='left';g.fillStyle=c.color(s.p);g.fillText(s.p.name+(s.end?`  meta: ${s.end}`:s.boost?'  »»':''),14,b-h+38);g.fillStyle='#fff4dd22';g.fillRect(1010,b-h+16,250,10);g.fillStyle=c.color(s.p);g.fillRect(1010,b-h+16,250*Math.min(1,s.x/LEN),10)});
   g.textAlign='center';g.font='34px sans-serif';for(const f of fl)if(f.t<1){const a=S.indexOf(f.a),o=S.indexOf(f.o),x0=px(f.a),x1=px(f.o);g.fillText('❄️',x0+(x1-x0)*f.t,gy(a)+(gy(o)-gy(a))*f.t-40-Math.sin(f.t*3.14)*60)}
   if(T<0.7){g.font='700 170px Bahnschrift,sans-serif';g.fillStyle='#f7bf45';g.textBaseline='middle';g.fillText(T<0?Math.ceil(-T):'START!',640,H/2);g.textBaseline='bottom'}});
  const rk=[...S].sort((a,b)=>(a.end||99)-(b.end||99)||b.x-a.x);rk.forEach((s,i)=>pt.set(s.p,pt.get(s.p)+N-i));c.idle();
  c.stage(`<h1 class="c">Bieg ${r+1}: wygrywa ${esc(rk[0].p.name)}!</h1><div class="bars">${rk.map((s,i)=>`<div class="bar">${who(s.p,`<b>${i+1}.</b>`)}<span class="dim">+${N-i}</span><b class="gold">${pt.get(s.p)}</b></div>`).join('')}</div>`);c.sfx('win');
  if(r<2)party(false);c.talk(c.line('racewin',{n:rk[0].p.name}));c.keep({r:r+1,pt:c.out(pt)});await c.next(r<2?'Następny bieg':'Wyniki')}
 await c.finish({rows:c.players.map(p=>({p,pts:pt.get(p)}))})}
