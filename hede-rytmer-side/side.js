(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],I=window.INDHOLD,H=document.documentElement;
const ORDEN={salg:['program','billetter','maaler','info','slut'],snart:['program','billetter','maaler','info','slut'],live:['program','billetter','info','slut'],efter:['efter','film','program','slut'],stille:['film','med','slut']};
const tekst=(id,t)=>{const x=$(id);t=paen(t);if(x&&x.textContent!==t)x.textContent=t}; // paen: tal og enhed, dato og sted bliver på samme linje

let drift={},proeve=null,sidst='',sidstArt=null;
const HVER=window.HR_HURTIG?3000:40000; // til mødet henter siden hvert 3. sekund, så storskærmen skifter, mens de kigger. På den rigtige side er det hvert 40.
const rens=(d,prv)=>{const l=x=>Array.isArray(x)?x.filter(y=>typeof y==='string'):[],n={};for(const [k,v] of Object.entries(d&&typeof d.nyTid==='object'&&d.nyTid||{}))if(/^\d{1,2}\.\d{2}$/.test(v))n[k]=v;
 const tk={},bi={},par=x=>Object.entries(d&&typeof d[x]==='object'&&d[x]||{});
 for(const [k,v] of par('tekst'))if(typeof v==='string'&&v.trim())tk[k]=v.slice(0,1200);
 // et nyt billede kan kun komme fra mappen img/ret (eller fra telefonen selv, mens holdet ser en prøve i appen)
 for(const [k,v] of par('billede'))if(v&&typeof v.src==='string'&&(/^img\/ret\/[a-z0-9-]+\.jpg$/.test(v.src)||prv&&/^(blob:|data:image\/jpeg)/.test(v.src)))bi[k]={src:v.src,pos:/^\d{1,3}% \d{1,3}%$/.test(v.pos)?v.pos:'50% 30%'};
 return{besked:typeof d?.besked==='string'?d.besked.slice(0,300):'',vigtig:d?.vigtig===true,til:Number(d?.til)||0,slags:String(d?.slags||''),lagt:Number(d?.lagt)||0,udsolgt:l(d?.udsolgt),faa:l(d?.faa),fra:l(d?.fra),aflyst:l(d?.aflyst),nyTid:n,grund:Object.fromEntries(par('grund').filter(([,v])=>typeof v==='string').map(([k,v])=>[k,v.slice(0,160)])),tekst:tk,billede:bi}};
// Holdets rettelser fra appen: tekster på Praktisk info og et nyt billede til et navn. Fjernes rettelsen, står det oprindelige der igen.
// Det, der hører sammen, bliver på samme linje (5 kr., kl. 15, 00.45–01.45). Samme regler som HOLD i byg.py: ret dem begge
const paen=t=>t.replace(/(\d) (?=(?:kr|mio|år|dage|minutter|timer|personer|toiletter)(?![a-zæøå]))/g,'$1\u00a0').replace(/\bmio\. (?=kr\b)/g,'mio.\u00a0').replace(/\bkl\. (?=\d)/g,'kl.\u00a0').replace(/([\d.])–(?=\d)/g,'$1\u2060–\u2060').replace(/(dag)–(?=[a-zæøå]+dag(?![a-zæøå]))/g,'$1\u2060–\u2060').replace(/(\d\.) (?=(?:maj|juni|april)(?![a-zæøå]))/g,'$1\u00a0').replace(/\b(Apple|Google) (?=Pay\b)/g,'$1\u00a0').replace(/\bHede (?=Rytmer)/g,'Hede\u00a0').replace(/\bSilkeborg (?=IF\b)/g,'Silkeborg\u00a0').replace(/(^|[^a-zæøå])i (?=(?:Indelukket|Silkeborg)\b)/g,'$1i\u00a0'),OPR=new Map;
function tekster(){$$('[data-tekst]').forEach(x=>{if(!OPR.has(x))OPR.set(x,x.textContent);const r=drift.tekst?.[x.dataset.tekst],t=r?paen(r):OPR.get(x);if(x.textContent!==t)x.textContent=t})}
function billeder(){const B=drift.billede||{};$$('img[data-navn],[data-kunstner] .kp img,li[data-act] img').forEach(m=>{const n=m.dataset.navn||m.closest('[data-act]')?.dataset.act||m.closest('[data-kunstner]')?.dataset.kunstner,b=B[n],s=m.previousElementSibling?.tagName==='SOURCE'?m.previousElementSibling:null;
 if(!OPR.has(m)){if(!b)return;OPR.set(m,[m.getAttribute('src'),s?.getAttribute('srcset'),m.style.objectPosition])}
 const o=OPR.get(m),src=b?b.src:o[0];if(m.getAttribute('src')!==src){m.setAttribute('src',src);if(s)s.setAttribute('srcset',b?b.src:o[1])}m.style.objectPosition=b?b.pos:o[2]})}
const TLF=matchMedia('(max-width:820px) and (max-aspect-ratio:3/4)'); // samme grænse som SLAGS['m'] i byg.py: telefonen får sit eget, lette billede
function billede(art,navn){const h=$('.helt'),b=navn&&drift.billede?.[navn],src=b?b.src:art?`img/${TLF.matches?'h':'w'}/${art}.webp`:null;if(!h||sidstArt===src)return;sidstArt=src;const m=h.querySelector('.art');if(src){m.onerror=()=>{m.hidden=true;h.classList.remove('har-art');sidstArt=src};m.src=src;m.style.objectPosition=b?b.pos:''}m.hidden=!src;h.classList.toggle('har-art',!!src)}
const TAL='nul et to tre fire fem seks syv otte ni ti elleve tolv tretten fjorten femten seksten'.split(' ');
function store(t){if(!$('[data-store]'))return;const spil=t.D.flatMap(d=>d.acts).filter(a=>!a.aflyst).map(a=>a.navn),s=I.store.filter(n=>spil.includes(n)).slice(0,4),r=spil.length-s.length;
 $$('[data-navne] a').forEach(a=>{a.hidden=!s.includes(a.dataset.navn);a.classList.toggle('sidst',a.dataset.navn===s[s.length-1])});
 tekst('[data-antal]',`${spil.length} navne`);tekst('[data-store]',`og ${TAL[r]||r} andre navne i Indelukket.`)} // et aflyst navn må ikke stå øverst og sælge billetter: det næste store navn rykker op
const hosB=x=>I.billetlink+'#:~:text='+encodeURIComponent(x.hos); // lander på billetten hos Billetsalg.dk, som HOS i byg.py
function billet(t){const ORD={indgang:'Køb ved indgangen',slut:'Salget er slut',udsolgt:'Udsolgt'};
 $$('[data-status]').forEach(s=>{const x=t.billet[s.dataset.status],k=$(`[data-billet="${s.dataset.status}"]`);if(k)k.hidden=x!=='online';const faa=x==='online'&&drift.faa?.includes(s.dataset.status);s.hidden=x==='online'&&!faa;s.classList.toggle('faa',!!faa);const o=faa?'Næsten udsolgt':ORD[x]||'';if(s.textContent!==o)s.textContent=o});
 const alle=$('#billetter');if(alle)alle.hidden=t.billet.partout==='slut';
 // de fælles knapper sælger det, der kan købes lige nu: partout, og ellers den første dag, der stadig er til salg. Bjælken i bunden på en kunstners side sælger kunstnerens dag
 const til=l=>l.find(x=>x&&t.billet[x.id]==='online'),v=til([I.partout,...I.dage]),nu=$('#koebnu'),n=til([I.dage.find(d=>d.id===nu?.dataset.dag),v]);$('#topknap').hidden=!v;if(nu)nu.hidden=!v;
 $$('[data-billet=top]').forEach(k=>{k.hidden=!v;if(!v)return;k.href=hosB(v);const s=`Køb ${v.navn.toLowerCase()}, ${v.pris} kr.`;if(k.textContent!==s)k.textContent=s});
 if(v&&nu){nu.href=hosB(n);tekst('[data-toptekst]',`${n.navn} ${n.pris} kr.`)}}
function program(t){t.D.forEach(d=>{const boks=$(`[data-dag=${d.id}]`);if(!boks)return;const ul=boks.querySelector('ul'),raek=d.acts.map(a=>[...ul.children].find(l=>l.dataset.navn===a.navn)).filter(Boolean);
  if(raek.some((l,i)=>ul.children[i]!==l))ul.append(...raek); // kun når rækkefølgen er ny: flyttes en linje, mister den, der bruger tastatur eller skærmlæser, sin plads
  d.acts.forEach(a=>{const li=raek.find(l=>l.dataset.navn===a.navn);if(!li)return;const ti=li.querySelector('time');if(ti.textContent!==a.tid)ti.textContent=a.tid;
   const s=li.querySelector('span a')||li.querySelector('span');if(a.aflyst!==!!s.querySelector('s')){const x=document.createElement('s');x.textContent=a.navn;s.replaceChildren(a.aflyst?x:a.navn)}
   let m=li.querySelector('em');const ord=a.aflyst?'Aflyst':t.nu===a?'Nu':a.flyttet?'Ny tid':'';if(ord&&!m){m=document.createElement('em');li.append(m)}if(m){if(!ord)m.remove();else if(m.textContent!==ord)m.textContent=ord}
   li.toggleAttribute('data-nu',t.nu===a);li.classList.toggle('aflyst',a.aflyst);li.classList.toggle('spillet',t.fase==='live'&&t.dag===d&&a!==t.nu&&a.start<(t.nu?t.nu.start:t.sted==='lukket'?Infinity:0))});
  boks.toggleAttribute('data-idag',t.fase==='live'&&t.dag===d);boks.classList.toggle('ovre',t.fase==='live'&&t.D.indexOf(d)<t.D.indexOf(t.dag))});
 const nr=t.fase==='live'?t.D.indexOf(t.dag):0,dage=[...t.D.slice(nr),...t.D.slice(0,nr)]; // på telefonen: i dag, så de næste dage, og til sidst dem, der er slut
 const p=$('.dage'),orden=(matchMedia('(max-width:1100px)').matches?dage:t.D).map(d=>$(`[data-dag=${d.id}]`));if(p&&orden.some((x,i)=>p.children[i]!==x))p.append(...orden)}
// en kunstners egen side: tiden, aflysning og billet følger beskederne fra holdet
function kunstner(t){const k=$('[data-kunstner]');if(!k)return;const A=t.D.flatMap(d=>d.acts.map(a=>({a,d}))),nu=NU();
 A.forEach(({a})=>{const li=$(`[data-act="${CSS.escape(a.navn)}"]`);if(!li)return;li.classList.toggle('aflyst',a.aflyst);tekst(`[data-act="${CSS.escape(a.navn)}"] time`,a.aflyst?'Aflyst':a.tid)});
 const {a,d}=A.find(x=>x.a.navn===k.dataset.kunstner),spillet=t.fase==='efter'||t.fase==='stille'||t.fase==='live'&&a.start<nu&&t.nu!==a,dag=`${d.navn} ${d.dato}`;
 tekst('.naar span',a.aflyst?['Aflyst',drift.grund?.[a.navn]].filter(Boolean).join('. '):t.nu===a?'Spiller lige nu':spillet?`Spillede ${dag.toLowerCase()}`:a.flyttet?`Ny tid: ${dag.toLowerCase()} kl. ${a.tid}`:`${dag} kl. ${a.tid}`);
 k.classList.toggle('aflyst',a.aflyst);$('[data-koeb]').hidden=a.aflyst||spillet}
function live(t){const d=t.dag,n=t.naeste;let o,h,u;
 if(t.sted==='foer'){o=`${d.navn} på Hede Rytmer`;h=`Vi åbner kl. ${d.aabner}`;u=n?`${n.navn} går på kl. ${n.tid}.`:''}
 else if(t.sted==='lukket'){o='Tak for i aften';h='Kom godt hjem';u=''}
 else if(t.nu){o=`Gik på kl. ${t.nu.tid}`;h=t.nu.navn;u=n?`Næste: ${n.navn} kl. ${n.tid}`:'Pladsen lukker kl. 01.'}
 else{o='Pladsen er åben';h=n?n.navn:d.navn;u=n?`Går på kl. ${n.tid}.`:'Pladsen lukker kl. 01.'}
 if(t.bus)u=(u?u+(/[.]$/.test(u)?' ':'. '):'')+(t.bus==='nu'?'Den gratis bus til banegården kører nu og indtil kl. 01.45 fra Sanatorievej.':'Den gratis bus til banegården kører fra kl. 00.45.');
 tekst('#l-over',o);tekst('#l-navn',h);tekst('#l-under',u);const x=t.nu||n||{};billede(x.img||'publikum',x.navn)}
function vis(){const t=tilstand(I,NU(),drift),B=drift.til&&Date.now()>drift.til?'':drift.besked||''; // beskeden fjerner sig selv, når tiden er gået
 H.dataset.fase=t.fase;H.toggleAttribute('data-spiller',!!t.nu);const bl=$('#blokke');
 if(bl&&sidst!==t.fase)ORDEN[t.fase].forEach(id=>{const x=document.getElementById(id);if(x)bl.append(x)});sidst=t.fase;
 billet(t);kunstner(t);if(bl){program(t);store(t);if(t.fase==='live')live(t);else billede(null);
  if(t.fase==='snart')tekst('#nedtael',t.dageTil===1?'I morgen':`Om ${t.dageTil} dage`)}
 // det, holdet slår til og fra i appen
 $$('[data-naar-til]').forEach(x=>x.hidden=!!drift.fra?.includes(x.dataset.naarTil));$$('[data-naar-fra]').forEach(x=>x.hidden=!drift.fra?.includes(x.dataset.naarFra));
 tekster();billeder();const b=$('#besked');if(B)tekst('#besked',B);linje(b,!!B);if(!B)tekst('#besked','');bh();b.classList.toggle('vigtig',!!drift.vigtig);advarsel(B)}
// De meget vigtige beskeder (torden, pause, udgang) dækker hele siden, til gæsten trykker okay. Bagefter står de øverst i rødt
let okay='';try{okay=localStorage.hrSet||''}catch{}
function advarsel(B){const id=B&&drift.vigtig?drift.slags+drift.lagt:'';let a=$('#advarsel');
 if(!id||id===okay){if(a?.open)a.close();return}
 if(!a){a=document.createElement('dialog');a.id='advarsel';a.setAttribute('role','alertdialog');a.setAttribute('aria-labelledby','advarsel-t');a.innerHTML='<img alt="" width="300" height="300"><p id="advarsel-t"></p><button class="knap hvid" type="button">Okay</button>';
  a.querySelector('button').onclick=()=>{okay=a.dataset.id;if(!proeve)try{localStorage.hrSet=okay}catch{}a.close()};a.oncancel=e=>e.preventDefault();a.onclose=()=>window.rulning?.start?.();document.body.append(a)}
 const ik=(I.beskeder||[]).flatMap(g=>g.liste).find(x=>x[0]===drift.slags)?.[2]||'megafon',m=a.querySelector('img'),src=`img/skov/i-s-${ik}.webp`;if(m.getAttribute('src')!==src)m.src=src;
 a.dataset.id=id;tekst('#advarsel-t',B);if(!a.open){a.showModal();window.rulning?.stop?.()}}
// Linjen øverst kommer og går, uden at det, man er ved at læse, hopper. Chrome holder selv pladsen, Safari skal have hjælp
const bh=()=>{const b=$('#besked');if(b)H.style.setProperty('--bh',b.offsetHeight+'px')}; // toppen på telefonen giver plads til beskeden, så genvejene ikke havner bag Safaris adresselinje
const linje=(x,vis)=>{if(x.hidden===!vis)return;const hop=!CSS.supports('overflow-anchor','auto')&&scrollY>0,h=H.scrollHeight;x.hidden=!vis;bh();const d=H.scrollHeight-h;if(hop&&d)window.rulning?rulning.scrollTo(scrollY+d,{immediate:true,force:true}):scrollBy({top:d,behavior:'instant'})};
const trygt=()=>{try{vis()}catch(f){console.error(f)}};
async function hent(){let svar=false;try{if(window.UDEN_NET)throw 0;const stop=new AbortController,u=setTimeout(()=>stop.abort(),6000);
  const r=await fetch('drift.json?'+Math.floor(Date.now()/(HVER/2)),{cache:'no-store',signal:stop.signal}); // ny adresse hver halve runde, så webhotellets mellemlager ikke kan holde på en gammel besked
  clearTimeout(u);svar=true;if(!r.ok)throw 0;drift=rens(await r.json());linje($('#net'),false);try{localStorage.hrDrift=JSON.stringify(drift)}catch{}
 }catch{linje($('#net'),!svar); // kom der slet intet svar, er nettet væk, også selv om telefonen viser streger
  try{drift=rens(JSON.parse(localStorage.hrDrift||'{}'))}catch{}}
 if(window.DEMODRIFT)drift=rens({...drift,...(window.DEMODRIFT.besked?{til:0,vigtig:false}:{}),...window.DEMODRIFT});if(proeve)drift=proeve;trygt()}
// beskedsiden viser siden i en ramme og sender det, der er ved at blive skrevet, hertil. Det gemmes ikke.
addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||parent===window||!e.data?.hrProeve)return;proeve=drift=rens(e.data.hrProeve,true);trygt();
 scrollTo({top:0,behavior:'instant'});const m=e.data.vis&&(e.data.navn?$(`li[data-navn="${CSS.escape(e.data.navn)}"]`):$(e.data.vis));// scrollIntoView ville også rulle beskedsiden udenom
 const r=m&&m.getBoundingClientRect();scrollTo({top:r&&r.height?scrollY+r.top-innerHeight*.55:0,behavior:'instant'})});
if(parent!==window)parent.postMessage({hrKlar:1},location.origin);
trygt();hent();setInterval(()=>{if(!document.hidden)trygt()},15000);setInterval(()=>{if(!document.hidden)hent()},HVER);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)hent()});addEventListener('online',()=>{if($('.helt .art')?.hidden)sidstArt=null;hent()});addEventListener('offline',hent);
// Siden bliver gemt på telefonen, når den er kommet på plads, så programmet også virker uden net på pladsen. På et godt net kommer kunstnernes billeder med
if('serviceWorker'in navigator&&!navigator.connection?.saveData)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{const c=navigator.connection||{};if(!c.saveData&&!/2g|3g/.test(c.effectiveType))setTimeout(()=>r.active?.postMessage('resten'),6000)}).catch(()=>{}),2500));
addEventListener('beforeinstallprompt',e=>e.preventDefault()); // man kan lægge siden på sin startskærm, men den spørger aldrig selv
})();
