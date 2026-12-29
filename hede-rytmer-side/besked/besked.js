// Appen, holdet styrer siden fra. Fire faner: Beskeder, Program, Billetter og Info. Al regning om tider ligger i ../tid.js, og alt gemmes gennem api.php.
// Bygget efter appen til Tange Sø (Antons ønske 27. dec 2026): færdige knapper, ingen fri tekst til beskeder, hver række siger, hvad der står på siden nu, og alt kan fortrydes.
// Beskederne ligger i ../indhold.json. Priser, billeder, navne, partnere og nye sider går gennem Anton.
(()=>{
const $=s=>document.querySelector(s),ark=$('#ark'),ramme=$('#ramme'),TIME=36e5,DAG=24*TIME,Q=new URLSearchParams(location.search);
// i udkastet kan man prøve en anden dag: besked/?tid=2027-05-28T19:45
const oensket=Q.get('tid'),start=Date.now(),NU=()=>oensket&&Date.parse(oensket+':00+02:00')?Date.parse(oensket+':00+02:00')+Date.now()-start:Date.now();
let S=null,dagValgt=Q.get('dag'),rammeKlar=false,opgave=null;
const h=(navn,egen={},...boern)=>{const e=document.createElement(navn);for(const [k,v] of Object.entries(egen))k in e&&k!=='list'&&k!=='style'?e[k]=v:e.setAttribute(k,v);e.append(...boern.filter(x=>x!=null&&x!==false));return e};
const ik=(n,m)=>h('img',{src:`../img/skov/i-${m?'m-':''}${n}.webp`,alt:'',width:128,height:128}),FARVE=['roed','gul','groen'];
const tal=n=>String(n).padStart(2,'0'),lille=t=>t.toLowerCase(),nb=t=>t.replace(/\bkl\. (?=\d)/g,'kl.\u00a0'),min=t=>{const [a,b]=t.split(/[.:]/).map(Number);return(a+(a<6?24:0))*60+(b||0)},kl=n=>tal(Math.floor(n/60)%24)+'.'+tal(n%60);
const klok=ms=>{const d=new Date(ms);return tal(d.getHours())+'.'+tal(d.getMinutes())};
const naar=ms=>{const d=new Date(ms),n=new Date(),dage=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/DAG);
 return (dage===0?'':dage===1?'i morgen ':dage===-1?'i går ':d.toLocaleDateString('da-DK',{day:'numeric',month:'long'})+' ')+'kl.\u00a0'+klok(ms)};
const aktiv=()=>S.drift.besked&&!(S.drift.til&&S.drift.til<Date.now())?S.drift:null;

async function kald(krop){const stop=new AbortController,u=setTimeout(()=>stop.abort(),12000);let r,d;
 try{r=await fetch('api.php',{method:krop?'POST':'GET',cache:'no-store',signal:stop.signal,headers:krop?{'Content-Type':'application/json','X-Besked':'1'}:{},body:krop?JSON.stringify(krop):undefined});d=await r.json()}
 catch{throw Object.assign(Error('Der er ikke forbindelse. Prøv igen om lidt.'),{net:true})}finally{clearTimeout(u)}
 if(!r.ok)throw Object.assign(Error(d.fejl||'Noget gik galt. Prøv igen.'),{status:r.status});return d}
// kvitteringen nederst. Efter en ændring kan den fortrydes lige der
function kvit(t,ok,nr){const k=$('#kvit');k.replaceChildren(h('span',{},t),nr?h('button',{type:'button',onclick:()=>fortryd(nr)},'Fortryd'):'');k.classList.toggle('ok',!!ok);clearTimeout(kvit.u);kvit.u=setTimeout(()=>k.replaceChildren(),nr?7000:3500)}
function logInd(){$('#alt').hidden=$('#faner').hidden=true;$('#ind').hidden=false;if(ark.open){ark.close();logInd.arket=true}}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function vis(d){for(const k of ['tekst','nyTid','grund'])d.drift[k]=obj(d.drift[k]);for(const k of ['faa','fra','udsolgt','aflyst'])d.drift[k]??=[];S=d;$('#ind').hidden=true;$('#alt').hidden=$('#faner').hidden=false;tegn()}
function tag(d){vis(d);$('#net').hidden=true;try{localStorage.hrApp=JSON.stringify(d)}catch{}}
// uden net viser appen det, der sidst blev hentet. Man kan se alt, men ikke gemme.
function gemt(){try{const d=JSON.parse(localStorage.hrApp||'null');if(d?.drift&&d.dage&&d.beskeder){vis(d);return true}}catch{}return false}
// tegner kun igen, når noget er ændret, så en knap ikke forsvinder under fingeren
let sidst='';async function hent(){try{const d=await kald(),t=tilstand(d,NU(),d.drift),j=JSON.stringify(d)+!!(d.drift.til&&d.drift.til<Date.now())+t.fase+t.sted+(t.nu?.navn||'')+(t.naeste?.navn||'');if(j===sidst&&S&&!$('#alt').hidden)$('#net').hidden=true;else{tag(d);sidst=j}}catch(f){if(f.status===401){try{delete localStorage.hrApp}catch{}logInd()}else{$('#net').hidden=false;if(!S&&!(f.net&&gemt()))$('#net').textContent=f.net?'Ingen forbindelse. Vi prøver igen af os selv.':f.message}}}
// siger først til, når det rigtige indhold kan hentes af gæsterne
async function paaSiden(t,kan=true){const nr=kan&&S.log[0]?.kan?S.log[0].nr:0;try{const d=await (await fetch('../drift.json?set='+S.drift.nr+'-'+Date.now(),{cache:'no-store'})).json();kvit((d.nr||0)>=S.drift.nr?t:'Gemt. Siden viser det om et øjeblik',true,nr)}catch{kvit('Gemt',true,nr)}}
async function direkte(krop,t,kan){sidst='';try{tag(await kald(krop));await paaSiden(t,kan);return true}catch(f){if(f.status===401)logInd();else{kvit(f.message);hent()}return false}}
const fortryd=nr=>direkte({fortryd:nr},'Det er fortrudt',false),ret=(r,t)=>direkte({ret:r},t),fjern=()=>ret({type:'besked',fjern:true},'Beskeden er væk');

function tegn(){const t=tilstand(S,NU(),S.drift);tegnBeskeder(t);tegnProgram(t);tegnBilletter();tegnInfo()}

// ---- Beskeder: færdige knapper. Man vælger, ser den, og lægger den på siden ----
const beskeder=()=>S.beskeder.flatMap(g=>g.liste.map(([id,navn,ikon,tekst])=>({id,navn,ikon,tekst,vigtig:!!g.vigtig})));
// det, siden selv viser lige nu, når der ikke er lagt en besked
const selvNu=t=>t.fase==='salg'?['ticket','Siden sælger billetter']:t.fase==='snart'?['calendar-blank',t.dageTil===1?'I morgen':`Om ${t.dageTil} dage`]:t.fase==='efter'?['heart','Tak for i år']:t.fase==='stille'?['heart','Vi ses igen i maj']:
 t.sted==='foer'?['clock',`${t.dag.navn}: Vi åbner kl. ${t.dag.aabner}`]:t.sted==='lukket'?[t.bus?'bus':'heart','Tak for i aften. Kom godt hjem']:t.nu?['noder',`${t.nu.navn} spiller nu`]:['noder',t.naeste?`${t.naeste.navn} går på kl. ${t.naeste.tid}`:'Pladsen er åben'];
function tegnBeskeder(t){const b=aktiv(),x=b&&beskeder().find(y=>y.id===b.slags),[i,s]=selvNu(t);
 $('#nu').replaceChildren(h('div',{className:'ser'+(b?b.vigtig?' vigtig':' paa':'')},ik(b?x?x.ikon:b.slags==='aflyst'?'prohibit':'clock':i,b&&!b.vigtig),h('p',{},h('small',{},'Det ser gæsterne nu'),h('strong',{},nb(b?b.besked:s)),h('small',{},b?b.om?'Går selv væk igen':b.til?'Går selv væk '+naar(b.til):'Står der, til I fjerner den':'Siden passer sig selv'))),b?h('button',{type:'button',className:'stor',onclick:fjern},'Fjern beskeden'):'');
 $('#knapper').replaceChildren(...S.beskeder.flatMap(g=>[h('h2',{},g.navn),g.om?h('p',{className:'hj'},g.om):null,h('div',{className:'fliser'+(g.vigtig?' vigtigt':'')},...g.liste.map(([id,navn,ikon,tekst])=>{const paa=b&&b.slags===id;
   return h('button',{type:'button',className:paa?'paa':'','aria-pressed':String(!!paa),onclick:()=>paa?fjern():aabnBesked({id,navn,ikon,tekst,vigtig:!!g.vigtig})},h('span',{},ik(ikon,paa),h('b',{},navn),h('small',{},paa?'På siden nu. Tryk for at fjerne den.':tekst)))}))]).filter(Boolean));
 const d=t.D[1],m=(kl,nat)=>`${nat?new Date(Date.parse(d.iso+'T12:00:00Z')+DAG).toISOString().slice(0,10):d.iso}T${kl}`;
 $('#selv').replaceChildren(...[['clock','Vi åbner',S.dage.map((d,i)=>`${i?lille(d.navn):d.navn} kl. ${d.aabner}`).join(', '),m('11:00')],['noder','Hvem der spiller nu, og hvem der er den næste','Hele aftenen',m('18:40')],['bus','Den gratis bus til banegården','Natten efter fredag og lørdag fra kl. 00.00',m('00:20',1)],['heart','Tak for i aften. Kom godt hjem','Når pladsen lukker kl. 01',m('01:10',1)]]
  .map(([i,navn,hvornaar,tid])=>h('li',{},h('button',{type:'button',onclick:()=>aabnSelv(navn,i,tid,hvornaar)},ik(i,1),h('span',{},h('strong',{},navn),h('small',{},nb(hvornaar))),h('b',{className:'lk'},'Se det')))));
 const nyest=S.log.find(l=>l.kan&&!l.fortrudt);$('#log').replaceChildren(...(S.log.length?S.log.slice(0,6).map(l=>h('li',{className:l.fortrudt?'fortrudt':''},h('p',{},l.hvad,h('small',{},l.hvem+', '+naar(l.t*1000))),l===nyest&&h('button',{type:'button',className:'lk','aria-label':'Fortryd: '+l.hvad,onclick:()=>fortryd(l.nr)},'Fortryd'))):[h('li',{},h('p',{},'Ikke noget endnu'))]))}

// ---- Program ----
function tegnProgram(t){if(!t.D.some(d=>d.id===dagValgt))dagValgt=(t.dag||t.D[0]).id;
 $('#dage').replaceChildren(...t.D.map((d,n)=>h('button',{type:'button',style:`--c:var(--${FARVE[n]})`,'aria-pressed':String(d.id===dagValgt),onclick:()=>{dagValgt=d.id;tegnProgram(t)}},h('span',{},d.navn))));
 const n=t.D.findIndex(d=>d.id===dagValgt),d=t.D[n],plan=a=>S.dage[n].program.find(p=>p[1]===a.navn)[0];
 $('#navne').style.setProperty('--c',`var(--${FARVE[n]})`);$('#navne').replaceChildren(...d.acts.map(a=>h('li',{className:a.aflyst?'aflyst':'','data-navn':a.navn},
  h('div',{className:'foto'},a.img?h('img',{src:'../img/h/'+a.img+'.webp',alt:'',loading:'lazy'}):ik('noder')),h('div',{},h('strong',{},a.navn),a.aflyst||a.flyttet||t.nu===a?h('small',{},a.aflyst?S.drift.grund[a.navn]||'Står som aflyst på siden':a.flyttet?`Flyttet fra kl.\u00a0${plan(a)}`:'Spiller nu'):null),h('time',{},a.aflyst?'Aflyst':a.tid),
  h('div',{className:'kn'},...(a.aflyst?[['plan','Spiller alligevel'],['aflyst','Ret hvorfor']]:[['tid','Ny tid'],['aflyst','Aflys'],...(a.flyttet?[['plan','Tilbage til '+plan(a)]]:[])]).map(([v,o])=>h('button',{type:'button',className:'lk','aria-label':`${o}: ${a.navn}`,onclick:()=>aabnNavn(d,a,v,plan(a))},o))))))}

// ---- Billetter: ét tryk ----
const TRIN=[['','Til salg','er til salg'],['faa','Næsten udsolgt','er næsten udsolgt'],['ud','Udsolgt','er udsolgt']];
function tegnBilletter(){$('#billetter').replaceChildren(...[S.partout,...S.dage].map((x,n)=>{const nu=S.drift.udsolgt.includes(x.id)?'ud':S.drift.faa.includes(x.id)?'faa':'';
 return h('li',{style:`--c:var(--${n?FARVE[n-1]:'skov'})`},h('i',{},ik(n?'ticket':'medal')),h('strong',{},x.navn),h('span',{},x.pris+'\u00a0kr.'),h('div',{className:'trin',role:'group','aria-label':x.navn},...TRIN.map(([v,o,l])=>h('button',{type:'button','aria-pressed':String(v===nu),'data-v':v,onclick:()=>v!==nu&&ret({type:'billet',id:x.id,stand:v},`${x.navn} ${l}`)},h('span',{},o)))))}))}

// ---- Info: det, der kan slås til og fra, og teksterne på Praktisk info ----
function tegnInfo(){$('#skift').replaceChildren(...S.skift.map(x=>{const til=!S.drift.fra.includes(x.id);return h('li',{},h('div',{},ik(x.ikon,1),h('span',{},h('strong',{},x.navn),h('small',{},til?x.paa:x.af)),h('button',{type:'button',className:'til',role:'switch','aria-checked':String(til),'aria-label':x.navn,onclick:()=>ret({type:'skift',id:x.id,til:!til},`Slået ${til?'fra':'til'}: ${x.navn}`)},h('span',{},til?'Til':'Fra'))))}));
 $('#tekster').replaceChildren(...S.tekster.map(x=>{const r=Object.keys(S.drift.tekst).some(k=>k.startsWith(x.id+':'));return h('li',{},h('button',{type:'button',onclick:()=>aabnTekst(x)},ik(x.ikon,1),h('span',{},h('strong',{},x.navn),h('small',{},S.drift.tekst[x.id+':kort']??x.felter[0].tekst)),h('b',{className:'lk'+(r?' rettet':'')},r?'Rettet':'Ret')))}));
 $('#hvem span').textContent='Du er logget ind som '+S.navn+'.'}

// ---- arket: det, man vælger, og gæsternes side, som den kommer til at se ud ----
function aabn(titel,ikon,felter,o){opgave=o;$('#ark-h').textContent=titel;$('#ark-ik').src=`../img/skov/i-${ikon}.webp`;ark.className=o.slags||'';$('#felter').replaceChildren(...felter);$('#efter').replaceChildren(...(o.efter||[]));ark.querySelector('.fejl').textContent='';const g=$('#gem');g.hidden=!o.ret;g.disabled=false;g.textContent=o.knap||'';
 const side='../'+(o.side||'index.html')+'?ren'+(o.tid||oensket?'&tid='+encodeURIComponent(o.tid||oensket):'');if(ramme.dataset.side!==side){rammeKlar=false;ramme.dataset.side=side;ramme.src=side}ark.showModal();$('#ark-h').focus();ark.querySelector('.ark-krop').scrollTop=0;proev()}
function proev(){if(!opgave||!rammeKlar)return;const {drift,vis,navn}=opgave.proeve();ramme.contentWindow.postMessage({hrProeve:drift,vis,navn},location.origin)}
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===ramme.contentWindow&&e.data?.hrKlar){rammeKlar=true;proev()}});
ark.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const fejl=ark.querySelector('.fejl'),o=opgave;if(!o?.ret)return;fejl.textContent='';const mangler=o.tjek?.();if(mangler){fejl.textContent=mangler;return}
 const g=$('#gem');g.disabled=true;g.textContent='Gemmer';try{tag(await kald({ret:o.ret()}));sidst='';ark.close();await paaSiden(typeof o.faerdig==='function'?o.faerdig():o.faerdig)}
 catch(f){if(f.status===401)logInd();else fejl.textContent=f.net?'Der er ikke forbindelse, så det er ikke sikkert, at det kom på siden. Prøv igen.':f.message}finally{g.disabled=false;g.textContent=o.knap}});
$('#luk').onclick=()=>ark.close();ark.addEventListener('click',e=>{if(e.target===ark)ark.close()});for(const n of ['#felter','#efter'])$(n).addEventListener('input',proev);
const chips=(navn,liste,valgt)=>h('div',{className:'chips',role:'radiogroup','aria-label':navn},...liste.map(([v,t])=>h('label',{},h('input',{type:'radio',name:navn,value:v,checked:v===valgt}),h('span',{},t)))),valg=b=>b.querySelector(':checked').value;

function aabnBesked(x){const dag=new Date;dag.setHours(2,0,0,0);if(dag<=Date.now()+TIME)dag.setDate(dag.getDate()+1);
 const c=chips('Hvor længe?',[['','Til vi fjerner den'],['time','1 time'],['dag','Til i nat kl. 02']],''),til=()=>valg(c)==='time'?Date.now()+TIME:valg(c)==='dag'?+dag:0;
 aabn(x.navn,x.ikon,[],{slags:x.vigtig?'vigtig':'',knap:x.vigtig?'Læg den over hele siden':'Vis den på siden',faerdig:'Gæsterne ser den nu',efter:[h('h3',{},'Hvor længe?'),c],
  ret:()=>({type:'besked',id:x.id,til:til()}),proeve:()=>({drift:{...S.drift,besked:x.tekst,vigtig:x.vigtig,til:0,slags:x.id,lagt:1}})})}
const aabnSelv=(navn,ikon,tid,hvornaar)=>aabn(navn,ikon,[h('p',{className:'hj'},nb(hvornaar)+'. Det gør siden selv.')],{tid,proeve:()=>({drift:{...S.drift,besked:'',vigtig:false}})});

const GRUNDE=['Kunstneren er blevet syg.','Vi leder efter en anden til tiden.','Resten af programmet er, som det plejer.'];
function aabnNavn(d,a,hvad,plan){const felter=[],dn=lille(d.navn),klok=h('input',{type:'time',value:a.tid.replace('.',':')}),grund=h('textarea',{rows:2,maxLength:160,value:S.drift.grund[a.navn]||''});
 const tid=()=>hvad==='tid'?klok.value.replace(':','.'):null,hvorfor=()=>grund.value.trim().replace(/\s+/g,' ');
 if(hvad==='tid')felter.push(h('label',{},'Går på kl.',klok),h('div',{className:'chips tre'},...[15,30,45].map(m=>h('button',{type:'button',onclick:()=>{klok.value=kl(min(a.tid)+m).replace('.',':');frisk();proev()}},`${m} min. senere`))));
 if(hvad==='aflyst')felter.push(h('label',{},'Hvorfor? Det står også på siden',grund),h('div',{className:'chips lange'},...GRUNDE.map(g=>h('button',{type:'button',onclick:()=>{if(!grund.value.includes(g))grund.value=(grund.value.trim()+' '+g).trim().slice(0,160);frisk();proev()}},g))));
 const om=()=>hvad==='aflyst'?[`${a.navn} er desværre aflyst ${dn}.`,hvorfor()].filter(Boolean).join(' '):`${a.navn} går på kl. ${tid()||plan} ${parseInt(tid()||plan)<6?'natten efter ':''}${dn}.`;
 const med=h('input',{type:'checkbox',checked:hvad!=='plan'||S.drift.om===a.navn}),ord=h('small',{});felter.push(h('label',{className:'kryds'},med,h('span',{},'Skriv det også øverst på siden',ord)));
 const b=aktiv(),advar=b&&b.om!==a.navn?h('p',{className:'hj'},`Den kommer i stedet for: “${b.besked}”`):null;if(advar)felter.push(advar);
 const frisk=()=>{ord.textContent=nb(`“${om()}” Den går selv væk igen.`);if(advar)advar.hidden=!med.checked};frisk();felter.forEach(f=>f.addEventListener('input',frisk));
 aabn({tid:`Ny tid til ${a.navn}`,aflyst:`Aflys ${a.navn}`,plan:a.aflyst?`${a.navn} spiller alligevel`:`${a.navn} tilbage til kl.\u00a0${plan}`}[hvad],hvad==='aflyst'?'prohibit':'clock',felter,{slags:'navn',knap:{tid:'Skift tiden på siden',aflyst:a.aflyst?'Ret det på siden':'Aflys på siden',plan:'Læg det på siden'}[hvad],faerdig:()=>hvad==='aflyst'?`${a.navn} er aflyst`:tid()&&tid()!==plan?`${a.navn} går på kl. ${tid()}`:`${a.navn} spiller kl. ${plan}`,
  tjek:()=>{if(hvad!=='tid')return'';if(!/^\d\d\.\d\d$/.test(tid()))return'Vælg en tid.';const t=parseInt(tid());if(t>=1&&t<Number(d.aabner))return`Pladsen er åben kl. ${d.aabner} til 01. Vælg en tid imellem.`;const x=d.acts.find(x=>x!==a&&!x.aflyst&&x.tid===tid());return x?`${x.navn} går på kl. ${x.tid}. Vælg en anden tid.`:tid()===a.tid?'Vælg en ny tid.':''},
  ret:()=>({type:'navn',navn:a.navn,aflyst:hvad==='aflyst',tid:tid(),grund:hvad==='aflyst'?hvorfor():'',skriv:med.checked}),
  proeve:()=>{const n={...S.drift.nyTid};delete n[a.navn];if(tid()&&tid()!==plan)n[a.navn]=tid();return{vis:'#program',navn:a.navn,drift:{...S.drift,nyTid:n,aflyst:[...S.drift.aflyst.filter(x=>x!==a.navn),...(hvad==='aflyst'?[a.navn]:[])],...(med.checked?{besked:om(),vigtig:false,til:0}:S.drift.om===a.navn?{besked:''}:{})}}}})}

// Ret teksten i et emne på Praktisk info. Der kan ikke laves nye emner eller nye afsnit.
function aabnTekst(x){const nu=f=>S.drift.tekst[x.id+':'+f.k]??f.tekst,flere=x.felter.length>2;let afs=0;
 const F=x.felter.map(f=>{const t=h('textarea',{rows:f.k==='kort'?2:4,maxLength:f.max,value:nu(f)}),tael=h('small',{className:'tael'}),vis=()=>{tael.textContent=t.value.length>f.max*.8?`${t.value.length} af ${f.max} tegn`:''};t.addEventListener('input',vis);vis();
   return{f,t,vis,boks:h('label',{},f.k==='kort'?'Under overskriften':flere?'Afsnit '+(++afs):'Teksten',t,tael)}});
 const ud=f=>f.t.value.trim().replace(/\s+/g,' '),aendret=()=>F.filter(f=>ud(f)!==nu(f.f)),somFoer=h('button',{type:'button',className:'svag',onclick:()=>{F.forEach(f=>{f.t.value=f.f.tekst;f.vis()});skjul();proev()}},'Sæt teksten tilbage, som den var');
 const skjul=()=>somFoer.hidden=F.every(f=>ud(f)===f.f.tekst);F.forEach(f=>f.t.addEventListener('input',skjul));skjul();
 aabn(x.navn,x.ikon,[...F.map(f=>f.boks),somFoer],{side:'praktisk.html',knap:'Læg teksten på siden',faerdig:'Teksten er rettet',
  tjek:()=>F.some(f=>!ud(f))?'Teksten må ikke være tom.':aendret().length?'':'Der er ikke ændret noget.',
  ret:()=>({type:'tekst',id:x.id,felter:Object.fromEntries(aendret().map(f=>[f.f.k,ud(f)]))}),
  proeve:()=>{const t={...S.drift.tekst};F.forEach(f=>{if(ud(f)&&ud(f)!==f.f.tekst)t[x.id+':'+f.f.k]=ud(f);else delete t[x.id+':'+f.f.k]});return{vis:'#'+x.id,drift:{...S.drift,tekst:t}}}})}

// ---- fanerne i bunden. ?fane=program&navn=Annika åbner det rigtige sted (bruges i præsentationen) ----
function fane(n){document.querySelectorAll('.fane').forEach(f=>f.hidden=f.id!=='f-'+n);document.querySelectorAll('#faner button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.fane===n)));try{sessionStorage.hrFane=n}catch{}}
$('#faner').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fane(b.dataset.fane);$('#kvit').replaceChildren();scrollTo(0,0)}});
{let f=Q.get('fane');try{f??=sessionStorage.hrFane}catch{}fane(document.getElementById('f-'+f)?f:'beskeder')}

// ---- på hjemmeskærmen: appen har sit eget ikon og åbner uden browserens bjælker ----
{const paa=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,boks=$('#hent-app'),ios=/iPhone|iPad|iPod/.test(navigator.userAgent);let skjult=false,spoerg=null;try{skjult=!!localStorage.hrHentNej}catch{}
 const visBoks=t=>{if(paa||skjult)return;$('#hent-ord').textContent=t;boks.hidden=false};
 if(ios)visBoks('Tryk på Del nederst i Safari, og vælg “Føj til hjemmeskærm”. Så ligger den som en app med Hede Rytmers ikon.');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();spoerg=e;$('#hent-ja').hidden=false;visBoks('Så ligger den som en app med Hede Rytmers ikon.')});
 $('#hent-ja').onclick=async()=>{if(!spoerg)return;spoerg.prompt();await spoerg.userChoice;spoerg=null;boks.hidden=true};
 $('#hent-nej').onclick=()=>{boks.hidden=true;try{localStorage.hrHentNej=1}catch{}};
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}

$('#ind').addEventListener('submit',async e=>{e.preventDefault();const f=$('#ind .fejl'),k=$('#ind button');f.textContent='';k.disabled=true;
 try{tag(await kald({log_ind:{navn:$('#navn').value,kode:$('#kode').value}}));$('#kode').value='';if(logInd.arket){logInd.arket=false;ark.showModal();proev()}}catch(x){f.textContent=x.message}finally{k.disabled=false}});
$('#ud').onclick=async()=>{try{await kald({log_ud:1});S=null;try{delete localStorage.hrApp;delete sessionStorage.hrFane}catch{}location.reload()}catch(f){kvit(f.message)}};
const igen=()=>{if(!document.hidden&&!ark.open&&$('#ind').hidden)hent()};
hent().then(()=>{const n=Q.get('navn'),x=n&&document.querySelector(`#navne [data-navn="${CSS.escape(n)}"]`);if(x)scrollTo(0,x.getBoundingClientRect().top+scrollY-innerHeight*.4)});
setInterval(igen,oensket?3000:20000);document.addEventListener('visibilitychange',igen);addEventListener('online',igen);addEventListener('offline',()=>$('#net').hidden=false);
})();
