// Tegningerne i korn: løvet i toppen (loev), solnedgangen bag "Årets hedeste festival" (sol), Indelukket om natten (nat) og stedet i toppen af hver underside (sted, tegnet af vaerktoej/tegn-steder.mjs).
// Kanterne mellem lyse og mørke afsnit (canvas[data-kant]) er løv og trætoppe. De tegnes én gang og koster intet bagefter.
// Hvert korn er en af festivalens egne farver. Et lærred tegner kun, når det kan ses, og står stille ved "reducer bevægelse". Virker WebGL ikke, står den ensfarvede bund fra stil.css.
(()=>{const ROD=(document.currentScript?.src||'').replace(/[^/]*$/,''),rolig=matchMedia('(prefers-reduced-motion:reduce)').matches,alle=[...document.querySelectorAll('canvas[data-korn]')],kanter=[...document.querySelectorAll('canvas[data-kant]')];if(!alle.length&&!kanter.length)return;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FAELLES=`precision highp float;uniform vec2 R,W;uniform float D,T,K,P,mob,fest,topp,topph;uniform vec3 sol;uniform vec4 udsnit,ro,la[5],lb[5];uniform float th,rof;uniform sampler2D kv,kh,sk,pu,mo;
const vec3 HV=vec3(1.),GU=vec3(.976,.647,.102),RO=vec3(.941,.278,.235),GR=vec3(0.,.529,.478),DY=vec3(.0157,.188,.173),NA=vec3(.0078,.106,.098);
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float st(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float n1,n2,n3;
vec3 himmel(float v){v=clamp(v,0.,2.);return v<1.?(n1<v?GU:HV):(n1<v-1.?RO:GU);}
vec3 loev(float v){v=clamp(v,0.,3.99);float i=floor(v),f=v-i,a=n1<f?i+1.:i;return a<.5?NA:a<1.5?DY:a<2.5?GR:a<3.5?GU:HV;}
// løvet: to grene, en fra hver side (kl og kr er deres bredde), og korte kviste hele vejen imellem (hoejde hv), der gynger en smule. Lysest omkring lyset (sol). a er 0, hvor der er hul
vec4 gren(sampler2D t,vec2 u){return u.x<0.||u.x>1.||u.y>1.?vec4(0.):texture2D(t,vec2(u.x,max(u.y,.004)));}
float skub=0.;// flytter kun kvistene i midten, så to kanter ikke er ens. Grenene sidder altid helt ude i siderne
vec4 krone(vec2 s,float kl,float kr,float hv,float tt,float glr){float ds=distance(s,sol.xy),g1=sin(T*.8+s.y*.012)*2.6,g2=sin(T*.67+s.y*.01+2.)*2.6;vec4 k=vec4(0.);
float h1=kl*.846,h2=kr*.846;k=gren(kv,vec2((s.x+g1*s.y/h1)/kl,s.y/h1));vec4 j=gren(kh,vec2((s.x-W.x+kr+g2*s.y/h2)/kr,s.y/h2));if(j.a>.5&&(k.a<.5||j.r<k.r))k=j;
if(k.a<.5)for(int i=0;i<4;i++){float fi=float(i),b=hv*(2.5-fi*.28),x=(s.x+skub+g1*.5)/b+fi*1.37+.37,f=abs(fract(x*.5)*2.-1.);vec2 q=vec2(f*.62+.38,(s.y-tt+b*.846*(.5+fi*.05))/(b*.846));k=gren(kh,q);if(q.y>.7&&q.x>max(.872,.947-(q.y-.66)*.42))k.a=0.;if(k.a>.5)break;}// de løse blade til højre for den yderste kvist springes over (linjen følger kvisten): spejlet ligner de et ansigt
if(k.a<.5&&s.y<tt+hv*(.05+.3*st(vec2((s.x+skub)/hv*2.6,1.))+.12*st(vec2((s.x+skub)/hv*11.,5.))))k=vec4(.2,.2,.2,1.);
if(k.a<.5)return vec4(0.);float gl=.55*exp(-ds*ds/(glr*glr));return vec4(loev(max(.24,(k.r*3.05+.05+gl*k.r*3.)*smoothstep(-hv*.1,hv*1.9,s.y))),1.);}
`,S={
loev:`void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);float kw=min(W.x*topp,W.y*1.18);float kh_=min(W.x*topph,W.y*1.18);gl_FragColor=krone(s,max(kw,1.),max(kh_,1.),mob>.5?84.:120.,mob>.5?44.:22.+52.*clamp((W.x-1900.)/700.,0.,1.),W.x*.3);}`,
sol:`void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);
float hs=clamp(W.x*.2,170.,430.),yS=W.y-hs*.62,q=clamp(s.y/yS,0.,1.),r=sol.z,ds=distance(s,sol.xy);
float v=mix(.55,1.9,pow(q,1.5))-.6*exp(-ds*ds/(r*r*3.4));vec3 c=himmel(v);if(ds<r)c=himmel(.95*pow(q,2.)*smoothstep(-r,r*1.1,s.y-sol.y));
vec2 u=vec2(s.x/(hs*4.2857)+.13,(s.y-yS+hs*.42)/hs);if(u.y>0.){vec4 k=texture2D(sk,vec2(fract(u.x),min(u.y,.995)));if(k.a>.5||u.y>.9)c=loev(max(.24,k.r*2.35*(1.-smoothstep(.2,.8,u.y))+1.1*k.r*exp(-ds*ds/(r*r*3.4))));}
vec4 l=krone(s,mob>.5?min(W.x*.5,230.):W.x*.3,mob>.5?min(W.x*.74,330.):W.x*.5,mob>.5?130.:170.,0.,r*2.4);if(l.a>.5)c=l.rgb;if(n3<smoothstep(P-170.,P-8.,s.y))c=n1<.24?DY:NA;gl_FragColor=vec4(c,1.);}`,
// stedet på undersiden: hvert punkt i billedet er to farver og en blanding. udsnit: midten (0-1), bredden på telefonen, luft i bunden, om himlen er lys. la og lb: de løse dele, der gynger (steder.json).
// ro: bag teksten tier tegningen, så den altid kan læses (rof: 0 nat, 1 grøn himmel, 2 lys himmel, 3 rød himmel). Nederst går det hele over i den nat, siden fortsætter i
sted:`vec3 pal(float i){return i<.5?NA:i<1.5?DY:i<2.5?GR:i<3.5?GU:i<4.5?RO:HV;}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);
float k=mob>.5?W.x/udsnit.y:max(W.x/2100.,min((W.y-udsnit.z)/840.,W.x/1500.));vec2 u=vec2(mob>.5?udsnit.x*1600.+(s.x-W.x*.5)/k:1600.-(W.x-s.x)/k,840.-(W.y-udsnit.z-s.y)/k),st0=u;u.x=abs(u.x);if(u.x>1600.)u.x=3200.-u.x;
vec2 uj=(vec2(n2,n3)-.5)*max(1.2,1./k);vec4 t=texture2D(mo,clamp((u+uj)/vec2(1600.,840.),vec2(.0004),vec2(.9994))*vec2(1.,840./th));float loes=0.;
if(th>841.)for(int i=0;i<5;i++){vec4 a=la[i],b=lb[i];if(a.y<1.)break;vec2 q=st0-b.zw;float c=cos(a.w),e=sin(a.w);q=vec2(q.x*c+q.y*e,q.y*c-q.x*e)+b.zw-b.xy+uj*.7;if(q.x>1.&&q.y>1.&&q.x<a.y-1.&&q.y<a.z-1.){vec4 x=texture2D(mo,(vec2(a.x,840.)+q)/vec2(1600.,th));if(x.r<.99){t=x;loes=1.;}}}
float f=floor(t.r*36.4286+.5),a=floor(f/6.+.01),b=f-a*6.,m=t.g*1.0625;if(t.b>.002)m*=.76+.24*sin(T*1.5+t.b*190.);
vec3 c=n1<m?pal(b):pal(a);if((rof<.5||rof>2.5)&&h(g+23.)<smoothstep(30.,-150.,st0.y))c=n1<.24?DY:NA;vec2 d=max(max(ro.xy-s,s-ro.zw),0.);if(loes<.5&&h(g+55.)<.97*pow(smoothstep(mob>.5?64.:170.,14.,length(d)),1.3))c=rof<.5?(n1<.24?DY:NA):rof<1.5?(n1<.1?DY:GR):rof<2.5?(n1<.2?GU:HV):(n1<.3?DY:RO);
if(n3<smoothstep(W.y-udsnit.z-(mob>.5?90.:130.),W.y-udsnit.z-4.,s.y))c=n1<.24?DY:NA;
vec4 l=krone(s,mob>.5?1.:max(1.,W.x*topp),mob>.5?1.:max(1.,W.x*topph),mob>.5?84.:120.,(mob>.5?44.:46.+28.*clamp((W.x-1900.)/700.,0.,1.)),W.x*.3);if(l.a>.5)c=l.rgb;gl_FragColor=vec4(c,1.);}`,
// kanterne: løvet hænger ned over et lyst afsnit, og trætoppene rejser sig, hvor det slutter
kl:`void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);skub=P*W.x;gl_FragColor=krone(s,mob>.5?1.:W.x*(.13+.1*fract(P*3.7)),mob>.5?1.:W.x*(.22-.09*fract(P*2.3)),mob>.5?112.:min(210.,W.x*.125),mob>.5?6.:10.,W.x*.3);}`,
ks:`void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);float hs=W.y*1.12;vec2 u=vec2(s.x/(hs*4.2857)+P,s.y/hs);vec4 k=texture2D(sk,vec2(fract(u.x),min(u.y,.995)));if(k.a<.5&&u.y<.9){gl_FragColor=vec4(0.);return;}
gl_FragColor=vec4(loev(max(.24,k.r*topp*(1.-smoothstep(.12,.78,u.y)))),1.);}`,
nat:`float boks(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 g=floor(s*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);
float m=mob>.5?min(W.x/620.,.8):W.y/892.;vec2 M=vec2(W.x*(mob>.5?.5:.7+.03*clamp((W.x-1900.)/700.,0.,1.)),W.y-(mob>.5?470.:640.)*m);// scenens midte, øverst under taget
float ned=s.y/W.y;vec3 c=n1<max(.24,.44*smoothstep(-.02,.8,ned))?DY:NA;if(n1<.10&&ned<.4&&n2<.022)c=HV;
// skoven bag scenen
float hs=(mob>.5?300.:330.)*m,top=M.y-hs*.36;vec2 u=vec2(s.x/(hs*4.2857)+.3,(s.y-top)/hs);float iskov=0.;if(u.y>0.){vec4 k=texture2D(sk,vec2(fract(u.x),min(u.y,.995)));if(k.a>.5||u.y>.9){iskov=1.;c=loev(k.r*1.25*(1.-smoothstep(.3,1.,u.y)*.6)+.12);}}
vec2 p=(s-M)/m;
// strålerne fra taget
float sum=0.;vec3 far=vec3(0.);if(fest>.5)for(int i=0;i<7;i++){float fi=float(i),x=(fi-3.)*82.,a=(fi-3.)*.2+sin(T*.36+fi*1.9)*.2;vec2 d=p-vec2(x,-52.),r=vec2(sin(a),-cos(a));float al=dot(d,r),ac=abs(dot(d,vec2(r.y,-r.x))),b=7.+max(al,0.)*.115;float k=al>0.?smoothstep(1.,.1,ac/b)*exp(-al/330.)*clamp(ned/max(topp,.001),0.,1.):0.;k+=.8*exp(-dot(d,d)/420.);sum+=k;far+=k*(mod(fi,3.)<.5?vec3(1,0,0):mod(fi,3.)<1.5?vec3(0,1,0):vec3(0,0,1));}
if(n1<sum*.6){float z=n2*(far.x+far.y+far.z);c=z<far.x?RO:z<far.x+far.y?GU:GR;if(sum>.9&&n3<sum-.9)c=HV;}
// scenen: tag, vægge og bagvæg med logoets E som skærm
float tag=p.y>-64.&&p.y<4.?(abs(p.x)-mix(262.,318.,(p.y+64.)/68.)):9.;if(abs(p.x)<292.&&p.y>=4.&&p.y<420.){c=n1<.16?DY:NA;if(abs(p.x)<246.)c=n1<.62?DY:NA;
 float glo=0.,best=9.;vec3 bc=vec3(0.);for(int i=0;i<5;i++){float fi=float(i);vec2 q=p-vec2((4.-fi)*11.9-23.8,54.+fi*57.);q.x+=q.y*.21;float d=boks(q,vec2(51.,18.7));vec3 f=i==0?RO:i==1?GU:GR;float puls=fest>.5?.8+.2*sin(T*2.2-fi*.9):.0;if(d<0.){c=fest>.5?(n2<.25*(1.-puls)?DY:f):n1<.42?GR:DY;best=-1.;}if(best>0.){float w=exp(-max(d,0.)/30.)*puls;glo+=w;bc+=w*(i==0?vec3(1,0,0):i==1?vec3(0,1,0):vec3(0,0,1));}}
 if(best>0.&&n1<glo*.42){float z=n2*glo;c=z<bc.x?RO:z<bc.x+bc.y?GU:GR;}}
if(tag<0.){c=n1<.12?DY:NA;if(p.y>-6.)c=NA;}
if(fest>.5&&abs(p.y+1.)<5.&&abs(p.x)<300.){float x=mod(p.x+20.,40.)-20.;float d=length(vec2(x,p.y+1.));if(d<4.4)c=HV;else if(n1<.6*exp(-d/7.))c=GU;}
// lyskæderne fra scenen ud i træerne
for(int i=0;i<2;i++){if(i==0&&mob<.5)continue;float e=i==0?-1.:1.,x=(p.x*e-300.)/(e<0.?(mob>.5?420.:680.):420.);if(x<0.||x>1.)continue;float y=mix(-20.,e<0.?-60.:-120.,x)+4.*(e<0.?86.:52.)*x*(1.-x);if(abs(p.y-y)<1.1)c=GR;float a=e<0.?(mob>.5?11.:17.):11.,j=(floor(x*a)+.5)/a,by=mix(-20.,e<0.?-60.:-120.,j)+4.*(e<0.?86.:52.)*j*(1.-j)+9.;float d=length(vec2((x-j)*(e<0.?(mob>.5?420.:680.):420.),p.y-by)),blink=.75+.25*sin(T*1.1+j*40.);if(d<5.6)c=fest>.5?(d<4.?HV:GU):GR;else if(fest>.5&&n1<.75*blink*exp(-d/13.))c=GU;}
// publikum i lyset fra scenen: festivalens eget billede
float hp=max((mob>.5?340.:400.)*m,W.x*.277);vec2 f=vec2((s.x-W.x*.5)/(hp*3.636)*(mob>.5?1.:-1.)+(mob>.5?.42:.5),(s.y-W.y+hp)/hp);if(fest>.5&&f.y>0.&&f.y<1.){float l=texture2D(pu,f).r,w=st(vec2(s.x/W.x*4.-T*.22,T*.13)),z=st(vec2(s.x/W.x*3.+T*.17,9.+T*.1)),naer=exp(-pow((s.x-M.x)/(W.x*.42),2.));l*=(.55+.8*w)*mix(.5,1.3,naer)*smoothstep(1.,.7,f.y);c=mix(c,n1<.24?DY:NA,step(n3,smoothstep(.2,.55,f.y)));if(n1<l*1.5){z+=(h(g+33.)-.5)*.3;c=l>.6&&n2<l-.48?HV:z<.4?GR:z<.56?GU:RO;}else if(n1<max(l*3.2,.24))c=DY;}
if(fest<.5&&s.y>M.y+400.*m){float t=(s.y-M.y-400.*m)/(W.y-M.y-400.*m);c=n1<max(.24,.3*(1.-t)*st(vec2(s.x*.03,s.y*.2))*2.)?DY:NA;}
gl_FragColor=vec4(c,1.);}`};
const BILLEDER={loev:['kv','kh'],sol:['kv','kh','sk'],nat:['sk','pu'],sted:['kv','kh','mo'],kl:['kv','kh'],ks:['sk']},FIL={kv:'krone-v',kh:'krone-h',sk:'skov',pu:'publikum'},hent=n=>hent[n]||(hent[n]=new Promise((j,f)=>{const m=new Image;m.onload=()=>j(m);m.onerror=f;m.src=ROD+'img/skov/'+(FIL[n]||n)+'.webp'}));
const fase=C=>C.dataset.slukket?0:/salg|snart|live/.test(document.documentElement.dataset.fase||'salg')?1:0;
// et program med sine billeder. Sender en funktion tilbage, der henter en indstilling
function klar(gl,art,bil){const pg=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FAELLES+S[art]]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(art,gl.getShaderInfoLog(h));gl.attachShader(pg,h)}
 gl.bindAttribLocation(pg,0,'a');gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))return null;gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const L={},U=n=>L[n]===undefined?L[n]=gl.getUniformLocation(pg,n):L[n];
 bil.forEach((m,i)=>{const navn=BILLEDER[art][i];gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,navn==='mo'?gl.NEAREST:gl.LINEAR);gl.uniform1i(U(navn),i)});return U}
const maal=C=>{const W=C.clientWidth,H=C.clientHeight,D=Math.min(devicePixelRatio||1,2);return{W,H,D,w:Math.round(W*D),h:Math.round(H*D),mob:innerWidth<=820?1:0}};
// alle kanter deler ét lærred, som tegner dem én ad gangen
const delt={};async function kant(C){const art=C.dataset.kant==='loev'?'kl':'ks',m=maal(C);if(!m.W||!m.H)return;let d=delt[art];if(!d){d=delt[art]={c:document.createElement('canvas')};d.vent=Promise.all(BILLEDER[art].map(hent)).then(b=>{d.gl=d.c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(d.gl)d.U=klar(d.gl,art,b)}).catch(()=>{})}await d.vent;if(!d.U)return;
 const{gl,U,c}=d;if(c.width!==m.w||c.height!==m.h){c.width=m.w;c.height=m.h}gl.viewport(0,0,m.w,m.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U('R'),m.w,m.h);gl.uniform2f(U('W'),m.W,m.H);gl.uniform1f(U('D'),m.D);gl.uniform1f(U('K'),m.D>1.4?2:1.15);gl.uniform1f(U('T'),3);gl.uniform1f(U('P'),+(C.dataset.start||0));gl.uniform1f(U('mob'),m.mob);gl.uniform1f(U('topp'),+(C.dataset.lys||2.35));gl.uniform3f(U('sol'),m.W*.55,m.H*1.3,1);gl.drawArrays(gl.TRIANGLES,0,3);C.width=m.w;C.height=m.h;C.getContext('2d').drawImage(c,0,0);C.classList.add('klar')}
let traet=false; // kan maskinen ikke følge med, står tegningerne stille i stedet for at hakke
async function start(C){const art=C.dataset.korn,gl=C.getContext('webgl',{alpha:art==='loev',premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return;
 let bil;try{bil=await Promise.all(BILLEDER[art].map(n=>hent(n==='mo'?'p-'+C.dataset.sted:n)))}catch(e){return}
 const U=klar(gl,art,bil);if(!U)return;
 const dele=JSON.parse(C.dataset.dele||'[]'),TOM=[{},{},{},{},{}];let luft=0,ro=[-999,-999,-998,-998];
 // hvor teksten står, og hvor meget luft der er i bunden: måles kun, når størrelsen skifter
 const maalt=()=>{if(art!=='sted'||!C.clientWidth)return;const m=document.createElement('i');m.style.cssText='position:absolute;visibility:hidden;height:var(--luftbund,0px)';C.parentElement.append(m);luft=m.offsetHeight;m.remove();const c=C.getBoundingClientRect(),e=C.parentElement.querySelectorAll(C.dataset.ro>1?'.bt p':'.bt h1 .l,.bt p');let x0=1e5,y0=1e5,x1=0,y1=0;e.forEach(x=>{const r=document.createRange();r.selectNodeContents(x);const b=r.getBoundingClientRect();x0=Math.min(x0,b.left-c.left);x1=Math.max(x1,b.right-c.left);y0=Math.min(y0,x.offsetTop+x.offsetParent.getBoundingClientRect().top-c.top);y1=Math.max(y1,x.offsetTop+x.offsetHeight+x.offsetParent.getBoundingClientRect().top-c.top)});ro=[x0,y0+8,x1,y1-6]};
 let ses=false,id=0,sidst=0;const t0=performance.now()-3000;
 function tegn(){const{W,H,D,w,h}=maal(C);if(!W||!H)return;if(C.width!==w||C.height!==h){C.width=w;C.height=h;gl.viewport(0,0,w,h)}
  const mob=innerWidth<=820?1:0,b=C.getBoundingClientRect(),P=Math.max(0,Math.min(1,(innerHeight-b.top)/(innerHeight+H)));let r=0,x=W*+(C.dataset.lysx||.62),y=H*+(C.dataset.lysy||.7),slut=P;
  if(art==='sol'){const o=C.parentElement.querySelector('ul').getBoundingClientRect(),q=rolig?.5:P;r=mob?W*.34:Math.min(W*.165,o.height*.46);x=mob?W*.68:o.left-b.left+o.width*.27;const y0=o.top-b.top+o.height*(mob?.1:.18),y1=o.top-b.top+o.height*(mob?.4:.62);y=y0+(y1-y0)*Math.max(0,Math.min(1,(q-.25)/.55));let n=C.parentElement.nextElementSibling;while(n&&!n.offsetHeight)n=n.nextElementSibling;slut=n?Math.min(H,n.getBoundingClientRect().top-b.top):H} // skoven er tonet helt ud dér, hvor billederne begynder
  gl.uniform2f(U('R'),w,h);gl.uniform2f(U('W'),W,H);gl.uniform1f(U('D'),D);gl.uniform1f(U('K'),D>1.4?2:1.15);gl.uniform1f(U('T'),rolig?3:(performance.now()-t0)/1000);gl.uniform1f(U('P'),slut);gl.uniform1f(U('mob'),mob);gl.uniform1f(U('fest'),fase(C));const br=((mob?C.dataset.tlf:C.dataset.bred)||'.5').split(' ');gl.uniform1f(U('topp'),+br[0]);gl.uniform1f(U('topph'),+(br[1]||br[0]));gl.uniform3f(U('sol'),x,y,r);if(art==='sted'){const o=C.dataset,tid=rolig?0:(performance.now()-t0)/1000;gl.uniform1f(U('th'),bil[2].naturalHeight);const br=C.clientWidth>600?Math.max(+o.bredde,1120):+o.bredde;gl.uniform4f(U('udsnit'),Math.min(+o.midt,1-br/3200),br,luft,0);gl.uniform1f(U('rof'),+o.ro);gl.uniform4f(U('ro'),...(C.clientWidth>600&&C.clientWidth<=820&&+o.ro?[-999,-999,-998,-998]:ro));
   if(dele.length){gl.uniform4fv(U('la[0]'),dele.concat(TOM).slice(0,5).flatMap(d=>d.ind?[...d.ind,d.sving*Math.sin(tid*d.takt+d.fase)]:[0,0,0,0]));gl.uniform4fv(U('lb[0]'),dele.concat(TOM).slice(0,5).flatMap(d=>d.ind?[...d.sted,...d.om]:[0,0,0,0]))}}gl.drawArrays(gl.TRIANGLES,0,3)}
 // 30 billeder i sekundet er nok til løv og lys, og det sparer strøm på telefonen
 let foer=0,sum=0,ant=0;const loeb=t=>{if(traet)return;id=requestAnimationFrame(loeb);const d=t-foer;foer=t;if(d<400&&++ant){sum+=d;if(ant===90){if(sum/ant>46)traet=true;sum=ant=0}}if(t-sidst<30||document.hidden)return;sidst=t;tegn()};
 new IntersectionObserver(([e])=>{ses=e.isIntersecting;cancelAnimationFrame(id);if(ses){tegn();if(!rolig)id=requestAnimationFrame(loeb)}},{rootMargin:'80px'}).observe(C);
 new ResizeObserver(()=>{maalt();ses&&tegn()}).observe(C);maalt();document.fonts.ready.then(()=>{maalt();tegn()});tegn();C.classList.add('klar')}
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);start(e.target)}}),{rootMargin:'900px'});
const ik=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){ik.unobserve(e.target);let b=0;new ResizeObserver(()=>{const w=e.target.clientWidth;if(w!==b){b=w;kant(e.target)}}).observe(e.target)}}),{rootMargin:'1200px'});
const gaa=()=>{alle.forEach(c=>io.observe(c));kanter.forEach(c=>ik.observe(c))};document.readyState==='complete'?gaa():addEventListener('load',gaa);
})();
