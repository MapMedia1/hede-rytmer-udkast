(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],SIDE='../hede-rytmer-side/',S=$$('.s');
// 9 skærme ned ad den nuværende forside, fotograferet 20. dec 2026
$('#foer').innerHTML=[...Array(9)].map((_,i)=>`<div class="mini${i===8?' maal':''}"><img src="img/foer-${i}.webp" alt="${i===8?'Skærm 9 på hederytmer.dk i dag, hvor den første købeknap er':''}"><span>${i+1}</span></div>`).join('');
// knapper, hvor én er valgt ad gangen
function valg(boks,liste,paa){const k=liste.map(x=>{const b=document.createElement('button');b.type='button';b.textContent=x[0];b.onclick=()=>{k.forEach(y=>y.setAttribute('aria-pressed',y===b));paa(x)};b.setAttribute('aria-pressed','false');boks.append(b);return b});return k}
const TID=[['I dag','','Programmet og billetterne står først.'],['5 dage før','2027-05-22T12:00','Siden tæller ned, og det praktiske rykker op først.'],['Fredag aften','2027-05-28T19:45','Man ser, hvem der spiller nu, og hvem der er den næste.'],['Dagen efter','2027-05-30T11:00','Billetterne er væk. Nu handler det om glemte sager og penge på kontantkortet.'],['Uden net','2027-05-28T19:45&sker=net','Nettet er væk på pladsen. Har man åbnet siden før, virker programmet og det praktiske stadig.']];
const tid=valg($('#tider'),TID,([,t,o])=>{['#t-pc','#t-tlf'].forEach(f=>{if($(f).offsetParent)$(f).src=SIDE+'index.html?ren'+(t?'&tid='+t:'')});$('#t-ord').textContent=o});
// partnersiden ruller hen til det afsnit, man vælger
const AFSNIT=[['Toppen',null],['Logoerne','.logoer'],['Pakkerne','.pakker'],['Støtten','.tal:not(.trin)']];
const par=valg($('#partner'),AFSNIT,([,m])=>['#p-pc','#p-tlf'].forEach(f=>{const w=$(f).contentWindow,e=m&&w?.document.querySelector(m);const y=e?e.getBoundingClientRect().top+w.scrollY:0;w?.rulning?w.rulning.scrollTo(y):w?.scrollTo({top:y,behavior:'smooth'})}));par[0].setAttribute('aria-pressed','true');
// de 16 navne
const DAGE=[['Torsdag','--roed','#1d0300',['Purple Parade','George Michael Xperience','Thomas Helmig Jam','De Vilde Kaniner','Almost AC/DC']],['Fredag','--gul','#1c1200',['Madsen','Jonah Blacksmith','Annika','Andreas Odbjerg','Hugorm']],['Lørdag','--groen','#fff',['Rasmus Bjerg','Karoline Mousing','Zar Paulo','Burhan G','Queen Machine','Christopher']]];
const kn=[];DAGE.forEach(([d,c,i,n])=>{const b=document.createElement('div');b.innerHTML=`<h3 style="--c:var(${c});--i:${i}">${d}</h3>`;n.forEach(x=>{const k=document.createElement('button');k.type='button';k.textContent=x;k.setAttribute('aria-pressed',x==='Annika');k.onclick=()=>{kn.forEach(y=>y.setAttribute('aria-pressed',y===k));$('#k-side').src=SIDE+x.toLowerCase().replace(/[^a-z]+/g,'-')+'.html?ren'};kn.push(k);b.append(k)});$('#navne').append(b)});
// det, holdet lægger på i prøven, kommer frem på gæstens telefon
let drift=null;const gaest=$('#b-gaest'),send=()=>{if(drift)gaest.contentWindow.postMessage({hrProeve:drift},location.origin)};
addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.source===$('#b-hold').contentWindow&&e.data?.hrDrift){drift=e.data.hrDrift;send()}if(e.source===gaest.contentWindow&&e.data?.hrKlar)send()});

// Kører præsentationen fra demo-serveren (python3 demo_server.py i hede-rytmer-side), er appen den rigtige: det, de retter på deres egne telefoner,
// bliver gemt på Mac'en og kommer frem på gæstens telefon her. QR-koden peger på det midlertidige link. Uden serveren vises prøven som før.
(async()=>{for(let n=0;n<40;n++){let d=null;try{const r=await fetch('/demo-info',{cache:'no-store'});if(!r.ok)return;d=await r.json()}catch{return}
  if(d?.app){const TID='tid=2027-05-28T18:40';[['#b-hold',SIDE+'besked/?'+TID],['#b-gaest',SIDE+'index.html?ren&'+TID]].forEach(([f,a])=>{$(f).dataset.src=a;if($(f).getAttribute('src'))$(f).src=a});
   await new Promise((ja,nej)=>{const s=document.createElement('script');s.src='qrcode.js';s.onload=ja;s.onerror=nej;document.head.append(s)});
   const q=qrcode(0,'M');q.addData(d.app);q.make();$('#app-qr-kode').innerHTML=q.createSvgTag({cellSize:8,margin:2,scalable:true});$('#app-qr-kode').title=d.app;$('#app-qr').hidden=false;return}
  await new Promise(r=>setTimeout(r,2000))}})();

let i=Math.min(Math.max(parseInt(location.hash.slice(1))-1||0,0),S.length-1);
const hent=s=>s?.querySelectorAll('iframe[data-src]').forEach(f=>{if(!f.getAttribute('src'))f.src=f.dataset.src});
const maal=()=>S[i].querySelectorAll('iframe').forEach(f=>{const b=f.parentElement.clientWidth;if(b)f.parentElement.style.setProperty('--sk',b/f.offsetWidth)});
function vis(){S.forEach((s,k)=>s.classList.toggle('nu',k===i));$$('video[data-film]').forEach(f=>{if(S[i].contains(f)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)f.play().catch(()=>0);else f.pause()});S[i].scrollTop=0;document.body.classList.toggle('paa-gul',S[i].classList.contains('gul'));$('#nr').textContent=`${i+1} / ${S.length}`;$('#tilbage').disabled=!i;$('#frem').disabled=i===S.length-1;history.replaceState(null,'','#'+(i+1));maal();hent(S[i]);hent(S[i+1]);if(S[i].contains(tid[0])&&!$('#t-tlf').getAttribute('src'))tid[0].click()}
const gaa=d=>{const n=Math.min(Math.max(i+d,0),S.length-1);if(n!==i){i=n;vis()}};
$('#frem').onclick=()=>gaa(1);$('#tilbage').onclick=()=>gaa(-1);
const fuld=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();$('#fuld').onclick=fuld;
document.addEventListener('fullscreenchange',()=>$('#fuld').textContent=document.fullscreenElement?'Luk fuld skærm':'Fuld skærm');
// pilene virker også, når man lige har trykket inde i en af siderne
function taster(e){if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,textarea,select'))return;const k=e.key;if(k===' '&&e.target.closest?.('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(k)){e.preventDefault();gaa(1)}else if(['ArrowLeft','PageUp'].includes(k)){e.preventDefault();gaa(-1)}else if(k==='f'||k==='F')fuld()}
addEventListener('keydown',taster);$$('iframe').forEach(f=>f.addEventListener('load',()=>{try{f.contentWindow.addEventListener('keydown',taster)}catch{}}));
let x0=null,y0=0;addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});addEventListener('touchend',e=>{if(x0===null)return;const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y))gaa(x<0?1:-1);x0=null});
addEventListener('resize',maal);addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1))-1;if(S[n]&&n!==i){i=n;vis()}});vis();
})();
