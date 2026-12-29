// Tegningen bag siden: himmel, sol, stammer, skovkant, lamper, publikum og løv lægges oven på hinanden, og hvert korn bliver til en af festivalens egne farver
(()=>{const C=document.getElementById('skov'),rolig=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s);
document.querySelectorAll('.faner button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.faner button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.dag').forEach(d=>d.classList.toggle('valgt',d.id===b.dataset.dag));maal();tegn()}));
const gl=C.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;uniform vec2 R,W;uniform float D,S,T,K,yS,yB,mob;uniform vec3 sol;uniform sampler2D kv,kh,sk,ri,pu;
const vec3 HV=vec3(1.),GU=vec3(.976,.647,.102),RO=vec3(.941,.278,.235),GR=vec3(0.,.529,.478),DY=vec3(.0157,.188,.173),NA=vec3(.0078,.106,.098);
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float st(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float n1,n2,n3;
vec3 himmel(float v){v=clamp(v,0.,2.);return v<1.?(n1<v?GU:HV):(n1<v-1.?RO:GU);}
vec3 loev(float v){v=clamp(v,0.,3.99);float i=floor(v),f=v-i;float a=n1<f?i+1.:i;return a<.5?NA:a<1.5?DY:a<2.5?GR:a<3.5?GU:HV;}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;float y=s.y+S;vec2 g=floor(vec2(s.x,y)*D/K+.01);n1=h(g);n2=h(g+91.7);n3=h(g+317.1);
float q=clamp(y/yS,0.,1.),r=sol.z,ds=distance(s,vec2(sol.x,sol.y-S)),nat=smoothstep(yS-40.,yS+150.,y);
float v=mix(.5,1.98,pow(q,1.25))-.62*exp(-ds*ds/(r*r*3.4));vec3 c=himmel(v);
if(ds<r)c=himmel(.9*pow(q,2.4)*smoothstep(-r*.9,r*1.1,s.y-sol.y+S)*1.15);
// stammer: to fjerne mellem dagene og en nær i hver side
float sidst=mix(1.,.25,smoothstep(yS-200.,yS+80.,y));
for(int i=0;i<4;i++){float fi=float(i),naer=step(1.5,fi);if(mob>.5&&(i==0||i==2))continue;float cx=i==0?W.x/3.:i==1?W.x*(mob>.5?.93:.6667):i==2?W.x*-.002:W.x*(mob>.5?1.03:1.0),b=min(mix(W.x*.019,W.x*.046,naer),mix(40.,86.,naer))*(mob>.5?2.1:1.);
cx+=(st(vec2(y*.0016,fi*7.))-.5)*b*.5;b*=1.+(st(vec2(y*.006,fi*3.+9.))-.5)*.16;float x=(s.x-cx)/b;if(abs(x)>.5)continue;
float lys=sign(sol.x-cx)*x,bark=st(vec2(x*7.+fi*9.,y*.012))*.6+st(vec2(x*16.,y*.05))*.25,ar=smoothstep(.72,.8,st(vec2(x*1.6+fi*31.,y*.045)))*smoothstep(.5,.2,abs(x));
float t=.42+lys*1.05+(bark-.42)*.62-ar*.34;
if(naer<.5){float p=clamp(.8-t*.8,.06,.72)*mix(.72,1.15,q);if(n2<p)c=n3<q*.9+.12-t*.2?DY:GR;}
else c=loev((t*2.5+.35)*mix(1.,.34,smoothstep(.2,1.,q))*sidst);}
// skovkanten
float hs=clamp(W.x*.22,210.,470.),top=yS-hs*.42;vec2 u=vec2(s.x/(hs*4.2857)+.13,(y-top)/hs);
if(u.y>0.){vec4 k=texture2D(sk,vec2(fract(u.x),min(u.y,.995)));if(k.a>.5||u.y>.9){float t=k.r*2.35*mix(1.,.0,smoothstep(.3,.95,u.y))+1.1*k.r*exp(-ds*ds/(r*r*3.4));c=loev(t);}}
// lamper og lysstråler
float nl=mob>.5?3.:6.,sp=W.x/nl,m=sp/400.*(mob>.5?.95:.74),ry=yS+(mob>.5?34.:hs*.13);
if(y>ry){float sum=0.;vec3 far=vec3(0.);for(int i=0;i<6;i++){if(float(i)>=nl)break;float fi=float(i);vec2 L=vec2(sp*(fi+.5),ry+204.*m),d=vec2(s.x,y)-L;float a=sin(T*.42+fi*2.1)*.42+(mod(fi,2.)-.5)*.3;vec2 dir=vec2(sin(a),cos(a));float al=dot(d,dir),ac=abs(dot(d,vec2(dir.y,-dir.x))),b=26.*m+max(al,0.)*.2;
float k=al>0.?smoothstep(1.,.15,ac/b)*exp(-al/(W.y*.62)):0.;k+=.9*exp(-dot(d,d)/(900.*m*m+300.));sum+=k;far+=k*(mod(fi,3.)<.5?vec3(1,0,0):mod(fi,3.)<1.5?vec3(0,1,0):vec3(0,0,1));}
float ned=smoothstep(yB-W.x*.02,yB-W.x*.2,y);if(n1<sum*.62*mix(.25,1.,ned)){float z=n2*(far.x+far.y+far.z);c=z<far.x?RO:z<far.x+far.y?GU:GR;if(sum>.95&&n3<sum-.95)c=HV;}
vec2 e=vec2(fract(s.x/(400.*m)-(sp/(400.*m)-1.)*.5),(y-ry)/(230.*m));e.x=fract((s.x-sp*.5)/sp)<2.?((mod(s.x,sp)-sp*.5)/(400.*m)+.5):0.;if(e.y<1.){vec2 f=vec2(fract(e.x),e.y);if(e.y>.355&&(e.x<0.||e.x>1.))f=vec2(0.,.9);vec4 k=texture2D(ri,f);if(k.a>.5)c=k.r>.9?HV:loev(k.r*3.7+.1);}}
// publikum i lyset fra scenen
float hp=max(W.x*.275,250.);vec2 p=vec2((s.x-W.x*.5)/(hp*3.636)+(mob>.5?.3:.5),(y-yB+hp)/hp);if(p.y>0.&&p.y<1.){float l=texture2D(pu,p).r;float w=st(vec2(s.x/W.x*4.-T*.22,T*.13)),z=st(vec2(s.x/W.x*3.+T*.17,9.+T*.1));l*=(.62+.9*w)*smoothstep(1.,.86,p.y);c=mix(c,NA,step(n3,smoothstep(.25,.62,p.y)));if(n1<l*1.5){z+=(h(g+33.)-.5)*.3;c=l>.62&&n2<l-.5?HV:z<.4?GR:z<.56?GU:RO;}else if(n1<l*3.2)c=DY;}
if(y>yB)c=n1<.05?DY:NA;
// løvet forrest, det gynger en smule og er lysest omkring solen
float kw=W.x*(mob>.5?1.02+.36*smoothstep(700.,430.,W.x):.68),kh2=kw*.846,ky=s.y+S*1.14+(mob>.5?max(0.,kh2-W.y*.56):0.);if(ky<kh2){float sv=ky/kh2,g1=sin(T*.8+ky*.012)*2.6*sv,g2=sin(T*.67+ky*.01+2.)*2.6*sv;vec2 a=vec2((s.x+g1)/(kw*(mob>.5?1.:.88)),ky/(kh2*(mob>.5?1.:.8))),b=vec2((s.x-W.x+kw*(mob>.5?1.:.9)+g2)/(kw*(mob>.5?1.:.9)),ky/(kh2*(mob>.5?1.:.8)));float gl=.55*exp(-ds*ds/(r*r*7.));vec4 k=vec4(0.);if(a.x<1.)k=texture2D(kv,a);if(b.x>0.){vec4 j=texture2D(kh,b);if(j.a>.5&&(k.a<.5||j.r<k.r))k=j;}float ty=s.y+S*1.14;if(k.a<.5&&ty<66.+46.*st(vec2(s.x*.045,3.))&&(mob>.5||s.x<W.x*.27||s.x>W.x*.58))k=vec4(vec3(texture2D(kv,vec2(.03+.3*fract(s.x/kw*1.7),.03+ty/kh2*.8)).r),1.);// tæt løv bag menuen, så den altid kan læses
if(k.a>.5)c=loev((k.r*3.05+.05+gl*k.r*3.)*mix(.42,1.,smoothstep(40.,190.,s.y+S*1.14)));}
gl_FragColor=vec4(c,1.);}`;
const pg=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pg,h)}
gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))return;gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pg,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pg,'a'),2,gl.FLOAT,false,0,0);
const U={};for(const n of['R','W','D','S','T','K','yS','yB','mob','sol','kv','kh','sk','ri','pu'])U[n]=gl.getUniformLocation(pg,n);
let klar=0,W=0,H=0,D=1,yS=1,yB=1,mob=0,t0=performance.now(),id=0;
[['kv','krone-v'],['kh','krone-h'],['sk','skov'],['ri','rig'],['pu','publikum']].forEach(([u,n],i)=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.uniform1i(U[u],i);if(++klar===5){maal();tegn();if(!rolig)loeb()}};m.src='aften/'+n+'.webp'});
function maal(){W=C.clientWidth;H=C.clientHeight;mob=W<=900?1:0;D=Math.min(devicePixelRatio||1,2);const w=Math.round(W*D),h=Math.round(H*D);if(C.width!==w||C.height!==h){C.width=w;C.height=h;gl.viewport(0,0,w,h)}
 const ol=document.querySelector('.dag'+(mob?'.valgt':'')+' ol').getBoundingClientRect(),ti=ol.height/(mob?13.9:14.5);yS=ol.top+scrollY+ti*(21.83-13);yB=ol.bottom+scrollY}
function tegn(){if(klar<5)return;const s=Math.max(0,scrollY),r=Math.min(W*(mob?.24:.125),H*.24),p=Math.min(1,s/Math.max(1,yS-H*.62)),y0=H*(mob?.40:.36),y1=yS+r*.35-0;gl.uniform2f(U.R,C.width,C.height);gl.uniform2f(U.W,W,H);gl.uniform1f(U.D,D);gl.uniform1f(U.S,s);gl.uniform1f(U.T,rolig?3:(performance.now()-t0)/1000);gl.uniform1f(U.K,D>1.4?2:1.15);gl.uniform1f(U.yS,yS);gl.uniform1f(U.yB,yB);gl.uniform1f(U.mob,mob);gl.uniform3f(U.sol,W*(mob?.6:.6),y0+(y1-y0)*p,r);gl.drawArrays(gl.TRIANGLES,0,3)}
function loeb(){id=requestAnimationFrame(loeb);if(!document.hidden)tegn()}
addEventListener('resize',()=>{maal();tegn()});if(rolig)addEventListener('scroll',tegn,{passive:true});document.fonts&&document.fonts.ready.then(()=>{maal();tegn()});addEventListener('load',()=>{maal();tegn()});
})();
