import{track}from'./muzyka.js';
// Głos prowadzącego (przeglądarkowy, polski) i efekty syntezowane na żywo, bez plików audio.
let onVoice=null;
let ac,muted=false,voice=null,talkId=0;
const body=document.body,bub=()=>document.getElementById('bubble');
export function unlock(){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();pickVoice()}
function pickVoice(){const v=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^pl/i.test(v.lang));const r=v=>(/marek/i.test(v.name)?8:0)+(/natural|online/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0);voice=v.sort((a,b)=>r(b)-r(a))[0]||null}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{pickVoice();onVoice?.()};
export const isMarek=()=>/marek/i.test(voice?.name||'');
// woła cb od razu i po każdej zmianie listy głosów (Edge dogrywa głosy online z opóźnieniem)
export function watchVoice(cb){onVoice=()=>cb(isMarek(),voice?.name||null);pickVoice();onVoice()}
export const setMuted=m=>{muted=m;if(m)speechSynthesis?.cancel();duck()};
export function hush(){talkId++;window.speechSynthesis?.cancel();body.classList.remove('talk');duck()}
export function speak(t,fast){hush();if(!isMarek())pickVoice();const id=talkId;bub().textContent=t;if(fast)return Promise.resolve();
 return new Promise(res=>{let ok=false;const end=()=>{if(ok)return;ok=true;clearTimeout(to);if(id===talkId){body.classList.remove('talk');duck()}res()};
  const read=900+t.length*55;let to=setTimeout(end,voice&&!muted?3000+t.length*105:read);body.classList.add('talk');duck();
  if(!voice||muted)return;
  const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang='pl-PL';u.rate=1.05;u.onend=end;u.onerror=()=>{if(id===talkId&&!ok){clearTimeout(to);to=setTimeout(end,read)}else end()};let on=false;u.onstart=()=>{on=true};
  // lektor online czasem milczy: po 2,5 s zostaje sam dymek i gra idzie dalej
  setTimeout(()=>{if(!on&&!ok&&id===talkId){speechSynthesis.cancel();clearTimeout(to);to=setTimeout(end,Math.max(300,read-2500))}},2500);window.__u=u;speechSynthesis.resume();speechSynthesis.speak(u)})}
function note(f,t,d,type='triangle',g=.16){if(!ac||muted)return;const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
export function sfx(n){if(!ac||muted)return;const t=ac.currentTime,s=(a,st,d,ty,g)=>a.forEach((f,i)=>note(f,t+i*st,d,ty,g));
 ({ok:()=>s([880,1319],.09,.4),bad:()=>s([150,110],.16,.35,'sawtooth',.14),tick:()=>note(1200,t,.05,'square',.04),buzz:()=>s([392,523],.07,.25,'square',.09),win:()=>s([523,659,784,1047,784,1047],.13,.45),pop:()=>note(620,t,.12),jump:()=>s([420,620],.05,.1,'triangle',.06),hit:()=>note(95,t,.25,'sawtooth',.12),roll:()=>s([300,360,300,380,320,420],.07,.06,'square',.05)}[n]||(()=>{}))()}
// muzyka: cichnie, gdy mówi Karp, i milknie, gdy ktoś mówi do telefonu (inaczej mikrofon by ją łapał)
let master=null,cur=null,mics=false,level=1;const opt={hot:false};
export const LEVELS=[['wył.',0],['cicho',1],['głośniej',1.9]];
export const setLevel=i=>{level=LEVELS[i][1];duck()};
const target=()=>muted||mics?0:level*(voice&&body.classList.contains('talk')?.3:1);
function duck(){if(!master)return;const v=target();master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(v,ac.currentTime,v<master.gain.value?.06:.35)}
export function micOn(b){if(b!==mics){mics=b;duck()}}
export function tense(b){opt.hot=b}
export function playMusic(name){if(!ac)return;if(cur?.name===name)return;if(!master){master=ac.createGain();master.gain.value=0;master.connect(ac.destination);setInterval(()=>{if(cur&&ac.state==='running'&&level&&!muted)cur.t.upto(ac.currentTime+1.3)},150)}
 stopMusic();opt.hot=false;cur={name,t:track(ac,master,name,ac.currentTime+.15,opt)};duck()}
export function stopMusic(){if(!cur)return;const g=cur.t.g;cur=null;g.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>g.disconnect(),1600)}
export const musicState=()=>({name:cur?.name,cel:master?target():null,hot:opt.hot});
