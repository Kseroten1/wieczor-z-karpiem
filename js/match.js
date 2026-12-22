// Dopasowywanie odpowiedzi "na ucho": odmiana, literówki, brak ogonków, dodatkowe słowa.
const STOP=new Set('w we na z ze do i a o u po od za to sie jest sa moze chyba mysle ze jakis jakas jakies no e yyy eee moja moj odpowiedz to bedzie pewnie the'.split(' '));
export const norm=s=>String(s||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const toks=s=>{const a=norm(s).split(' ').filter(Boolean),b=a.filter(t=>!STOP.has(t));return b.length?b:a};
export function lev(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let d=[i];for(let j=1;j<=b.length;j++)d[j]=Math.min(p[j]+1,d[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=d}return p[b.length]}
function word(a,b){if(a===b)return 1;const M=Math.max(a.length,b.length),m=Math.min(a.length,b.length);if(m<3||/\d/.test(a+b))return 0;
 let k=0;while(k<m&&a[k]===b[k])k++;
 if(k>=4&&k/M>=.6)return .92;if(k>=3&&M<=5&&M-k<=1)return .88;
 const r=1-lev(a,b)/M;return r>=(M<=5?.8:.7)?r:0}
export function score(said,target){const S=toks(said),T=toks(target);if(!S.length||!T.length)return 0;
 let w=0,s=0;for(const t of T){w+=t.length;s+=t.length*Math.max(...S.map(x=>word(x,t)))}
 const a=S.join(''),b=T.join(''),full=a.length>=5&&!/\d/.test(a+b)?1-lev(a,b)/Math.max(a.length,b.length):0;
 return Math.max(s/w,full>=.78?full:0)}
// answers: [[alias,...],...]; zwraca indeks najlepszej albo -1
export function best(alts,answers,thr=.74){let bi=-1,bs=thr;for(const x of alts)answers.forEach((al,i)=>{for(const a of al){const s=score(x,a);if(s>bs||(s===bs&&bi<0)){bs=s;bi=i}}});return bi}
const N={zero:0,jeden:1,jedna:1,dwa:2,dwie:2,trzy:3,cztery:4,piec:5,szesc:6,siedem:7,osiem:8,dziewiec:9,dziesiec:10,jedenascie:11,dwanascie:12,trzynascie:13,czternascie:14,pietnascie:15,szesnascie:16,siedemnascie:17,osiemnascie:18,dziewietnascie:19,dwadziescia:20,trzydziesci:30,czterdziesci:40,piecdziesiat:50,szescdziesiat:60,siedemdziesiat:70,osiemdziesiat:80,dziewiecdziesiat:90,sto:100,dwiescie:200,trzysta:300,czterysta:400,piecset:500,szescset:600,siedemset:700,osiemset:800,dziewiecset:900};
export function num(s){s=String(s).toLowerCase().replace(/(\d)[\s.\u00a0](?=\d{3}(?!\d))/g,'$1').replace(/(\d),(\d)/g,'$1.$2');
 let tot=0,cur=0,any=false;for(const raw of s.split(/[\s]+/)){const d=raw.match(/^-?\d+(\.\d+)?/);if(d){cur+=+d[0];any=true;continue}const t=norm(raw);
  if(t in N){cur+=N[t];any=true}else if(/^tysi/.test(t)){tot+=(cur||1)*1e3;cur=0;any=true}else if(/^milion/.test(t)){tot+=(cur||1)*1e6;cur=0;any=true}else if(/^miliard/.test(t)){tot+=(cur||1)*1e9;cur=0;any=true}}
 return any?tot+cur:null}
