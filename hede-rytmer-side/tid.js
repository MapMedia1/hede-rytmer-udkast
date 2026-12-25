// Regner ud, hvad siden skal vise lige nu. Ren regning, så den kan prøves af (proev-tid.js).
(function(rod){
const MIN=6e4,DAG=864e5;
const kl=(iso,t)=>{const [h,m]=String(t).split('.');return Date.parse(`${iso}T${h.padStart(2,'0')}:${m||'00'}:00+02:00`)}; // maj er altid sommertid
function tilstand(I,nu,drift){
 drift=drift||{};const aflyst=drift.aflyst||[],nyTid=drift.nyTid||{},udsolgt=drift.udsolgt||[];
 const D=I.dage.map(d=>{const midnat=kl(d.iso,'24.00'.replace('24','00'))+DAG;return{...d,nul:kl(d.iso,'0'),aaben:kl(d.iso,d.aabner),online:kl(d.iso,'18'),scan:kl(d.iso,'21.30'),luk:midnat+60*MIN,busFra:midnat+45*MIN,busTil:midnat+105*MIN,
  acts:d.program.map(p=>{const tid=nyTid[p[1]]||p[0];return{navn:p[1],img:p[2],tid,flyttet:tid!==p[0],start:kl(d.iso,tid)+(parseInt(tid)<6?DAG:0),aflyst:aflyst.includes(p[1])}}).sort((a,b)=>a.start-b.start)}});
 const f=D[0],s=D[D.length-1];
 const fase=nu<f.nul-I.ugerOpTilDage*DAG?'salg':nu<f.nul?'snart':nu<s.busTil?'live':nu<s.busTil+I.dagenEfterDage*DAG?'efter':'stille';
 const ud={fase,dageTil:Math.ceil((f.nul-nu)/DAG),D,billet:{}};
 const salg=(id,online,scan)=>udsolgt.includes(id)?'udsolgt':nu<online?'online':nu<scan?'indgang':'slut';
 D.forEach(d=>ud.billet[d.id]=salg(d.id,d.online,d.scan));ud.billet.partout=salg('partout',f.online,f.scan);
 if(fase==='live'){
  // natten hører til dagen før, indtil bussen er kørt
  const d=D.find(d=>nu<Math.max(d.luk,d.bus?d.busTil:0))||s,spiller=d.acts.filter(a=>!a.aflyst);
  ud.dag=d;ud.naeste=spiller.find(a=>a.start>nu)||null;
  ud.nu=nu>=d.aaben&&nu<d.luk?[...spiller].reverse().find(a=>a.start<=nu&&nu<a.start+120*MIN)||null:null; // højst to timer, så en aflysning aldrig lader den forrige stå som 'nu'
  ud.sted=nu<d.aaben?'foer':nu<d.luk?'aaben':'lukket';
  ud.bus=d.bus&&nu>=d.busFra-45*MIN&&nu<d.busTil?(nu<d.busFra?'snart':'nu'):'';
 }
 return ud;
}
rod.tilstand=tilstand;if(typeof module!=='undefined')module.exports={tilstand};
})(typeof window!=='undefined'?window:globalThis);
