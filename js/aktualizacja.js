// Poprawki gier: po publikacji strona sama wczytuje komplet nowych plików, bez mieszania starych z nowymi z pamięci przeglądarki.
import{V}from'./wersja.js';
let F=[];
// zwraca numer nowszej wersji albo null
export async function fresh(){try{const c=new AbortController,t=setTimeout(()=>c.abort(),4000),r=await fetch('js/wersja.js?'+Date.now(),{cache:'no-store',signal:c.signal}),s=await r.text();clearTimeout(t);const v=/V='([a-f0-9]+)'/.exec(s)?.[1];F=JSON.parse(/F=(\[.*\])/.exec(s)[1]);return v&&v!==V?v:null}catch{return null}}
let busy=false;
export async function reloadAll(v,force){if(busy)return;busy=true;v??=await fresh();try{if(!force&&v&&sessionStorage.getItem('wer')===v){busy=false;return}if(v)sessionStorage.setItem('wer',v)}catch{}
 await Promise.race([Promise.allSettled(F.map(f=>fetch(f,{cache:'reload'}))),new Promise(r=>setTimeout(r,8000))]);location.reload()}
