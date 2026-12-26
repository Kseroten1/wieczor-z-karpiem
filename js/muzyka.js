// Muzyka w tle, grana na żywo przez przeglądarkę: bez plików i bez cudzych nagrań. Kolędy w menu to melodie tradycyjne.
const hz=m=>440*2**((m-69)/12);
let noiseBuf=new WeakMap;
const noise=ac=>{let b=noiseBuf.get(ac);if(!b){b=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;noiseBuf.set(ac,b)}return b};
function pluck(ac,out,m,t,d,g,type='triangle',lp=0){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=hz(m);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.008);a.gain.exponentialRampToValueAtTime(.0008,t+d);let n=o;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;n=o.connect(f)}n.connect(a).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(ac,out,t,d,g,f=7000,type='highpass'){const s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise(ac);q.type=type;q.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q).connect(a).connect(out);s.start(t,Math.random()*.1,d+.02)}
function thump(ac,out,t,g,f=95){const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+.2);o.connect(a).connect(out);o.start(t);o.stop(t+.22)}
const bell=(ac,out,m,t,d,g)=>{pluck(ac,out,m,t,d,g,'sine');pluck(ac,out,m+12,t,d*.6,g*.35,'sine');pluck(ac,out,m+19,t,d*.3,g*.14,'sine')};
const R=a=>a[Math.floor(Math.random()*a.length)];

// menu: nuta:długość w ósemkach; pre = przedtakt
const N={C:0,'C#':1,D:2,E:4,F:5,'F#':6,G:7,A:9,B:11},song=(bar,pre,bpm,s)=>({bar,pre,bpm,n:s.trim().split(/\s+/).map(x=>{const[,k,o,d]=/^([A-G]#?)(\d):(\d+)$/.exec(x);return[N[k]+12*(+o+1),+d]})});
const SONGS=[
 song(8,0,170,'E5:2 E5:2 E5:4 E5:2 E5:2 E5:4 E5:2 G5:2 C5:3 D5:1 E5:8 F5:2 F5:2 F5:3 F5:1 F5:2 E5:2 E5:2 E5:1 E5:1 E5:2 D5:2 D5:2 E5:2 D5:4 G5:4 E5:2 E5:2 E5:4 E5:2 E5:2 E5:4 E5:2 G5:2 C5:3 D5:1 E5:8 F5:2 F5:2 F5:3 F5:1 F5:2 E5:2 E5:2 E5:1 E5:1 G5:2 G5:2 F5:2 D5:2 C5:8'),
 song(8,0,160,'G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4 G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4 D5:3 E5:1 F5:2 D5:2 E5:3 F5:1 G5:2 D5:2 E5:1 F#5:1 G5:2 A5:1 B5:1 C6:2 B5:2 A5:2 G5:4 G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 A5:1 A5:1 A5:1 A5:1 G5:3 F5:1 E5:2 D5:2 C5:4'),
 song(6,2,150,'G4:2 C5:2 C5:1 D5:1 C5:1 B4:1 A4:2 A4:2 A4:2 D5:2 D5:1 E5:1 D5:1 C5:1 B4:2 G4:2 G4:2 E5:2 E5:1 F5:1 E5:1 D5:1 C5:2 A4:2 G4:1 G4:1 A4:2 D5:2 B4:2 C5:6')];
const TRI={C:[0,4,7],F:[5,9,0],G:[7,11,2]};
function* menu(ac,out){let last=-1;for(;;){let k;do k=Math.floor(Math.random()*SONGS.length);while(k===last);last=k;const s=SONGS[k],e=30/s.bpm;let at=0;const L=s.n.map(([m,d])=>{const x={m,d,at};at+=d;return x});
  for(let i=0;i<at;i++){const pos=i-s.pre,inb=((pos%s.bar)+s.bar)%s.bar,b=Math.floor(pos/s.bar)*s.bar+s.pre;
   const w=c=>L.reduce((a,x)=>a+(x.at>=b&&x.at<b+s.bar&&TRI[c].includes(x.m%12)?x.d+(x.at===b?1.5:0):0),0),ch=['C','F','G'].reduce((a,c)=>w(c)>w(a)?c:a),root=48+TRI[ch][0]-(TRI[ch][0]>6?12:0);
   yield[e,t=>{const x=L.find(x=>x.at===i);if(x)bell(ac,out,x.m,t,Math.max(.35,x.d*e*1.3),.5);if(pos<0)return;if(inb===0)pluck(ac,out,root,t,.5,.42);else if(s.bar===8?inb===4:0)pluck(ac,out,root-5,t,.4,.32);if(s.bar===8?inb%4===2:inb===2||inb===4)for(const q of TRI[ch])pluck(ac,out,60+q%12,t,.16,.11);if(inb%2===0)hiss(ac,out,t,.05,.05)}]}
  yield[e*6,()=>{}]}}

// zagadki: molowy puls, który budzi czujność; o.hot = ostatnie sekundy
function* quiz(ac,out,o){const CH=[[45,0,3,7],[41,0,4,7],[38,0,3,7],[40,0,4,7]],e=60/104/4;for(let bar=0;;bar++){const c=CH[Math.floor(bar/2)%4],ar=[0,1,2,3].map(()=>R(c.slice(1)));
  for(let i=0;i<16;i++)yield[e,t=>{if(i%2===0)pluck(ac,out,c[0]+(i===14?7:0),t,.22,i%8?.3:.42,'sawtooth',420);if([0,3,6,10,12].includes(i))pluck(ac,out,c[0]+24+ar[i%4],t,.34,.2);if(i===8&&bar%2)bell(ac,out,c[0]+36+c[2],t,1.1,.12);if(i%8===0)thump(ac,out,t,.4);if(i%4===2)hiss(ac,out,t,.04,.05);
   if(o.hot){if(i%4===0)hiss(ac,out,t,.03,.14,3500,'bandpass');if(i%2)pluck(ac,out,c[0]+36+c[1+i%3],t,.12,.1,'square',2400)}}]}}

// szpieg: skradający się bas i pstrykanie
function* spy(ac,out,o){const e=60/96/3,B=[[45,48,50,51],[52,51,50,48],[45,43,45,48],[50,51,52,40]],M=[[0,69],[2,72],[3,75],[5,74],[6,72],[9,69]];for(let bar=0;;bar++){const b=B[bar%4],mel=bar%4===1||bar%8===6,up=R([0,0,3]);
  for(let i=0;i<12;i++)yield[e,t=>{if(i%3===0)pluck(ac,out,b[i/3],t,.34,.5,'triangle');if(i===5&&bar%2)pluck(ac,out,b[2]-12,t,.15,.25);if(i===3||i===9)hiss(ac,out,t,.05,.22,2300,'bandpass');if(i%3===2)hiss(ac,out,t,.03,.04);const m=mel&&M.find(x=>x[0]===i);if(m)bell(ac,out,m[1]+up,t,.5,.17);if(o.hot&&i%3===0)thump(ac,out,t,.4)}]}}

// na wesoło: skoczne „um-pa” z krótkim motywem, który co osiem taktów się zmienia
function* fun(ac,out,o){const e=60/116/4,CH=[[48,0,4,7],[45,0,3,7],[41,0,4,7],[43,0,4,7]],P=[72,74,76,79,81,84],mk=()=>[0,2,3,6,8,10,12,14].filter(()=>Math.random()<.68).map(i=>[i,Math.floor(Math.random()*6)]);let A=mk(),B=mk();for(let bar=0;;bar++){if(bar%8===0&&bar){A=mk();B=mk()}const c=CH[bar%4],ph=bar%4===3?B:bar%2?B:A;
  for(let i=0;i<16;i++)yield[e,t=>{if(i===0||i===8)pluck(ac,out,c[0]-(i?5:0),t,.3,.5);if(i%8===4)for(const q of c.slice(1))pluck(ac,out,c[0]+12+q,t,.13,.13);if(bar%8>1){const n=ph.find(x=>x[0]===i);if(n)pluck(ac,out,P[n[1]],t,.2,.22)}if(i%4===2)hiss(ac,out,t,.035,.05);if(i%8===4)hiss(ac,out,t,.06,.09,1800,'bandpass');if(o.hot&&i%2===0)hiss(ac,out,t,.03,.1,3500,'bandpass')}]}}

// wyścig: galop z dzwonkami
function* race(ac,out){const e=60/150/4,CH=[50,50,46,48,50,50,53,45],MEL=[[0,0],[4,0],[6,2],[8,3],[12,5]],SC=[74,76,77,79,81,82];for(let bar=0;;bar++){const c=CH[bar%8];
  for(let i=0;i<16;i++)yield[e,t=>{if(i%4!==1)pluck(ac,out,c-12+(i%8===6?7:0),t,.13,i%4?.26:.42,'sawtooth',620);if(i%2===0)hiss(ac,out,t,.05,i%4?.05:.1,8500);if(i%8===0)thump(ac,out,t,.5);if(i%8===4)hiss(ac,out,t,.08,.13,1900,'bandpass');const m=bar%8>3&&MEL.find(x=>x[0]===i);if(m)pluck(ac,out,SC[(m[1]+bar)%6],t,.24,.2)}]}}
const TR={menu,quiz,spy,fun,race},VOL={menu:1.8,quiz:3.7,spy:3.3,fun:4.4,race:3.3};
// o.hot można zmieniać w trakcie; zwraca funkcję, która dogrywa nuty do podanego czasu
export function track(ac,out,name,t0,o={}){const g=ac.createGain();g.gain.value=VOL[name]*.1;g.connect(out);const it=TR[name](ac,g,o);let at=t0;return{g,upto(t){if(at<ac.currentTime-.05)at=ac.currentTime+.05;while(at<t){const[d,f]=it.next().value;f(at);at+=d}}}}
