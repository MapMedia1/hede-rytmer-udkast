// Alt indhold er læst på hederytmer.dk 20. dec 2026 (kun det, gæsterne ser, ikke det skjulte i koden).
const KOEB='https://www.billetsalg.dk/Ticket/Hede%20Rytmer%202027/11019';
const DAGE=[
 {id:'tor',navn:'Torsdag',dato:'27. maj',under:'Tribute Night',aabner:'15',pris:'295',ung:'95',spar:'300',
  p:[['15.30','Purple Parade'],['17.30','George Michael Xperience'],['19.30','Thomas Helmig Jam'],['21.30','De Vilde Kaniner'],['23.30','Almost AC/DC']]},
 {id:'fre',navn:'Fredag',dato:'28. maj',under:'',aabner:'15',pris:'845',ung:'595',spar:'250',
  p:[['15.30','Madsen','madsen_v2'],['17.30','Jonah Blacksmith','jonah_blacksmith'],['19.30','Annika','annika'],['21.30','Andreas Odbjerg','andreas_odbjerg'],['23.30','Hugorm','hugorm']]},
 {id:'loer',navn:'Lørdag',dato:'29. maj',under:'',aabner:'13',pris:'945',ung:'695',spar:'350',
  p:[['13.30','Rasmus Bjerg','rasmus_bjerg'],['15.30','Karoline Mousing','karoline_mousing'],['17.15','Zar Paulo','zar_paulo'],['19.15','Burhan G','burhan_g'],['21.15','Queen Machine','queen_machine'],['23.15','Christopher','christopher']]}];
const PARTOUT={navn:'Partout',dato:'27.–29. maj',pris:'1.795',ung:'795',spar:'600'};
const INFO=[['Find vej','Der er kun indgang via Gudenåvej gennem skoven i Indelukket. Lad bilen blive hjemme.'],
 ['Ved indgangen','Hav billet og billed-ID klar. Scanningen lukker kl. 21.30, men med armbånd kan du gå ind og ud.'],
 ['Hjem igen','Gratis shuttlebus fredag og lørdag kl. 00.45–01.45 fra Sanatorievej til banegården.'],
 ['Kørestol','Podie med plads til ca. 6-8 kørestole og et handicaptoilet. Med ledsagerkort kommer din hjælper gratis ind.']];
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const koeb=(t='Køb billet',k='knap')=>`<a class="${k}" href="${KOEB}" target="_blank" rel="noopener">${t}</a>`;
const top_=()=>`<header class="top"><a href="#start" class="logo"><img src="img/${document.body.dataset.logo}" alt="Hede Rytmer" width="438" height="75"></a>
<nav><a href="#program">Program</a><a href="#billetter">Billetter</a><a href="#info">Praktisk info</a></nav>${koeb('Køb billet','knap lille')}</header>`;
const info_=()=>`<section id="info" class="info"><h2>Godt at vide</h2><dl>${INFO.map(i=>`<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('')}</dl></section>`;
const bund_=()=>`<footer><img class="spons" src="img/logo-streamer.png" alt="Tuborg, Mascot Workwear, Unico og Attractive">
<p>Musikforeningen Hede Rytmer Silkeborg, Tværgade 15A, 2. sal, 8600 Silkeborg<br><a href="mailto:kontakt@hederytmer.dk">kontakt@hederytmer.dk</a> · 60 17 08 40 (tirsdag–torsdag kl. 11–15)</p></footer>`;
const ung=x=>`Ung 0–17 år: ${x.ung} kr.`;
document.addEventListener('DOMContentLoaded',()=>{
 byg();
 if(!location.search.includes('ren')){const n=document.body.dataset.bud;
  document.body.insertAdjacentHTML('beforeend',`<div class="skift" role="navigation" aria-label="Skift mellem bud">${[['1','Bjælkerne'],['2','Plakaten'],['3','Vælg din dag']].map(b=>`<a href="bud-${b[0]}.html" ${b[0]==n?'aria-current="page"':''}>${b[0]}<span> ${b[1]}</span></a>`).join('')}</div>`);}
});
