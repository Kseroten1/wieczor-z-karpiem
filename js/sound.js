// Głos prowadzącego (przeglądarkowy, polski) i efekty syntezowane na żywo, bez plików audio.
let onVoice=null;
let ac,muted=false,voice=null,music=null,talkId=0;
const body=document.body,bub=()=>document.getElementById('bubble');
export function unlock(){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();pickVoice()}
function pickVoice(){const v=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^pl/i.test(v.lang));const r=v=>(/marek/i.test(v.name)?8:0)+(/natural|online/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0);voice=v.sort((a,b)=>r(b)-r(a))[0]||null}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{pickVoice();onVoice?.()};
export const isMarek=()=>/marek/i.test(voice?.name||'');
// woła cb od razu i po każdej zmianie listy głosów (Edge dogrywa głosy online z opóźnieniem)
export function watchVoice(cb){onVoice=()=>cb(isMarek(),voice?.name||null);pickVoice();onVoice()}
export const setMuted=m=>{muted=m;if(m){speechSynthesis?.cancel();stopMusic()}};
export function hush(){talkId++;window.speechSynthesis?.cancel();body.classList.remove('talk')}
export function speak(t,fast){hush();if(!isMarek())pickVoice();const id=talkId;bub().textContent=t;if(fast)return Promise.resolve();
 return new Promise(res=>{let ok=false;const end=()=>{if(ok)return;ok=true;clearTimeout(to);if(id===talkId)body.classList.remove('talk');res()};
  const read=900+t.length*55;let to=setTimeout(end,voice&&!muted?3000+t.length*105:read);body.classList.add('talk');
  if(!voice||muted)return;
  const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang='pl-PL';u.rate=1.05;u.onend=end;u.onerror=()=>{if(id===talkId&&!ok){clearTimeout(to);to=setTimeout(end,read)}else end()};let on=false;u.onstart=()=>{on=true};
  // lektor online czasem milczy: po 2,5 s zostaje sam dymek i gra idzie dalej
  setTimeout(()=>{if(!on&&!ok&&id===talkId){speechSynthesis.cancel();clearTimeout(to);to=setTimeout(end,Math.max(300,read-2500))}},2500);window.__u=u;speechSynthesis.resume();speechSynthesis.speak(u)})}
function note(f,t,d,type='triangle',g=.16){if(!ac||muted)return;const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
export function sfx(n){if(!ac||muted)return;const t=ac.currentTime,s=(a,st,d,ty,g)=>a.forEach((f,i)=>note(f,t+i*st,d,ty,g));
 ({ok:()=>s([880,1319],.09,.4),bad:()=>s([150,110],.16,.35,'sawtooth',.14),tick:()=>note(1200,t,.05,'square',.04),buzz:()=>s([392,523],.07,.25,'square',.09),win:()=>s([523,659,784,1047,784,1047],.13,.45),pop:()=>note(620,t,.12),jump:()=>s([420,620],.05,.1,'triangle',.06),hit:()=>note(95,t,.25,'sawtooth',.12),roll:()=>s([300,360,300,380,320,420],.07,.06,'square',.05)}[n]||(()=>{}))()}
const J='E4 E4 E8 E4 E4 E8 E4 G4 C6 D2 E16 F4 F4 F6 F2 F4 E4 E4 E2 E2 E4 D4 D4 E4 D8 G8'.split(' '),F={C:523,D:587,E:659,F:698,G:784};
export function playMusic(){stopMusic();if(!ac||muted)return;const loop=()=>{let t=ac.currentTime+.1;for(const x of J){const d=+x.slice(1)*.065;note(F[x[0]],t,Math.max(.2,d),'triangle',.035);note(F[x[0]]*2,t,.12,'sine',.012);t+=d}music=setTimeout(loop,(t-ac.currentTime+1.5)*1000)};loop()}
export function stopMusic(){clearTimeout(music);music=null}
