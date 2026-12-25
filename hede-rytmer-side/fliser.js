// Ikonfliserne: en flise peger på #emne, og panelet med samme id åbner. Virker også som link fra andre sider (praktisk.html#betaling).
// Panelet glider op fra bunden som et tæt ark (stil.css). Det kommer aldrig ind fra siden (Antons rettelse 21. dec 2026).
(()=>{const P=[...document.querySelectorAll('.pan')],H=document.documentElement;let nu=null;
const flise=p=>{const f=document.querySelector(`:is(a.flise,a.kaede)[href="#${p.id}"]`);if(!f)return;const r=f.getBoundingClientRect();return r.bottom>40&&r.top<innerHeight-40?f:undefined};
const laas=til=>{const b=innerWidth-H.clientWidth;H.style.overflow=til?'hidden':'';document.body.style.paddingRight=til&&b?b+'px':''};
function aabn(p){if(p.classList.contains('lukker')){p.classList.remove('lukker');nu=p;laas(true);return}if(p.open)return;const foer=nu;nu=p;foer?.close();p.showModal();p.scrollTop=0;laas(true)}
function luk(p){if(!p?.open)return;nu=null;const f=flise(p);lukblidt(p,()=>f?.focus({preventScroll:true}));laas(false)}
// Trykker man på krydset, går siden tilbage i historikken, så tilbage-knappen ikke bagefter har et tomt trin
const ud=p=>{const d=history.state?.trin;if(d&&location.hash==='#'+p.id)history.go(-d);else{if(location.hash==='#'+p.id)history.replaceState(null,'',location.pathname+location.search);luk(p)}};
let klik=0;
const vis=()=>{const m=P.find(p=>'#'+p.id===location.hash);if(m){if(klik){history.replaceState({trin:klik},'');klik=0}aabn(m)}else if(nu)luk(nu)};
P.forEach(p=>{p.addEventListener('click',e=>{if(e.target===p||e.target.closest('.luk'))ud(p)});p.addEventListener('cancel',e=>{e.preventDefault();ud(p)});p.addEventListener('close',()=>{if(nu===p){nu=null;laas(false)}})});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!P.some(p=>'#'+p.id===a.hash))return;if(a.hash===location.hash)vis();else klik=nu?(history.state?.trin||0)+1:1});
addEventListener('hashchange',vis);vis();
document.querySelectorAll('.tilmeld').forEach(f=>{const skift=()=>{const fo=f.querySelector('[name=_hvem]:checked')?.value==='forening',n=f.querySelector('[name=Forening]');if(!n)return;n.disabled=!fo;n.required=fo;f.dataset.nu=fo?'f':'mig';f.querySelectorAll('[data-mig]').forEach(x=>x.textContent=fo?x.dataset.f:x.dataset.mig)};f.querySelectorAll('[name=_hvem]').forEach(r=>r.addEventListener('change',skift));skift()});
document.querySelectorAll('.tilmeld').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const fo=f.dataset.nu==='f',t=[...new FormData(f)].filter(x=>x[0][0]!=='_'&&x[1].trim()).map(([n,v])=>n+': '+v.trim()).join('\r\n');const til=fo?f.dataset.tilF:f.dataset.til,k=f.querySelector('.kvit');if(k)k.innerHTML=`${fo?'Jeres':'Din'} mail er klar. Tryk send, så har vi den.<br>Kom der ingen mail frem, så skriv til <a href="mailto:${til}">${til}</a>.`;location.href='mailto:'+til+'?subject='+encodeURIComponent(fo?f.dataset.emneF:f.dataset.emne)+'&body='+encodeURIComponent(t)}))})();
// Et link til en fold-ud (fx regler.html#forbudt) åbner den
(()=>{const d=()=>{const x=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(x&&x.tagName==='DETAILS')x.open=true};addEventListener('hashchange',d);d();document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),x=a&&document.getElementById(a.hash.slice(1));if(x&&x.tagName==='DETAILS')x.open=true})})();
