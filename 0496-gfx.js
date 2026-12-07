/* ================= WebGL effects over the battle, the map, the story and the Almanac =================
   every picture is drawn with Canvas 2D. Above Classic, #gl (one WebGL canvas laid exactly over the picture showing: #cv, #mapCv or #introCv;
   taps pass through it) takes that picture after it is drawn and adds bloom, coloured lights, heat shimmer, blast distortion, water, ice and
   lava, mist, cloud shadows, sun shafts and god rays, GPU sparks and ambient points, a colour grade per road, rule, world and story scene, and
   at Ultra lens streaks, film grain, colour fringes and tilt-shift. The Almanac's small pictures go through a second, lighter context and are
   written back into their own canvases. Nothing in the game reads any of it back.
   Save.data.gfx: 0 Classic, 1 Medium, 2 High, 3 Ultra; missing means automatic (Medium on touch screens, else High). */
const GFX=(()=>{
const NAMES=['Classic','Medium','High','Ultra'];
const Q=[null,
  {bloom:.9,clar:.14,cloud:0,tex:0,heat:0,water:0,fog:0,shaft:0,relief:0,amb:0,spark:0,ca:0,grain:0,tilt:0,streak:0},
  {bloom:1,clar:.22,cloud:1,tex:.05,heat:1,water:1,fog:1,shaft:1,relief:.5,amb:420,spark:1,ca:0,grain:0,tilt:0,streak:0},
  {bloom:1.1,clar:.28,cloud:1,tex:.07,heat:1.15,water:1,fog:1,shaft:1.2,relief:.7,amb:1100,spark:1.7,ca:1,grain:.024,tilt:1,streak:1}];
const NS=2400,MAXL=220,NAMB=1100;
let gl=null,glc=null,ok=null,lv=0,want=null,lost=false,fw=0,fh=0,P={},B={},T={},F={},maskKey='',mcv=null,cur=null,lastT=0,lastR=0,sI=0,sDirty=false,nL=0,
  tgName='',cm={x:0,y:0,z:1},fade=1,VWt=W,sW=0,sH=0;
/* how the picture is uploaded each frame (on phones the upload is the main cost, and flipping during it is a slow path).
   flip: flip while copying, or in the composite (F in FS_COMP); pm: upload premultiplied, as the canvas keeps it (no conversion);
   sub: make the texture once per size and refill it with texSubImage2D. GFX.opt can change these live to compare */
const OPT={flip:false,pm:true,sub:true};   /* VWt: how wide the treated picture's view is, in its own units (VW for the battle and the map) */
const SP=new Float32Array(NS*12),LI=new Float32Array(MAXL*48),SH=new Float32Array(32),seen=new WeakSet(),RGB=new Map();

/* ---------- shaders ---------- */
const HP='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const VS='attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
const FS_DOWN=HP+'uniform sampler2D uT;uniform vec2 uPx;varying vec2 vUv;void main(){vec4 s=texture2D(uT,vUv)*4.;s+=texture2D(uT,vUv-uPx);s+=texture2D(uT,vUv+uPx);s+=texture2D(uT,vUv+vec2(uPx.x,-uPx.y));s+=texture2D(uT,vUv-vec2(uPx.x,-uPx.y));gl_FragColor=s/8.;}';
/* what glows: bright and coloured (a white snowfield should not, a keg's flash should); uTh = threshold, knee, how much colour counts */
const FS_BRIGHT=HP+`uniform sampler2D uT;uniform vec2 uPx;uniform vec3 uTh;varying vec2 vUv;
void main(){vec4 s=(texture2D(uT,vUv+uPx*vec2(.5,.5))+texture2D(uT,vUv-uPx*vec2(.5,.5))+texture2D(uT,vUv+uPx*vec2(.5,-.5))+texture2D(uT,vUv-uPx*vec2(.5,-.5)))*.25;
vec3 c=s.rgb;float br=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=br>.001?(br-mn)/br:0.;
gl_FragColor=vec4(c*smoothstep(uTh.x,uTh.x+uTh.y,br*(1.-uTh.z+uTh.z*sat)),s.a);}`;
const FS_UP=HP+`uniform sampler2D uT,uA;uniform vec2 uPx;uniform float uW;varying vec2 vUv;
void main(){vec2 h=uPx*.5;vec4 s=texture2D(uT,vUv+vec2(-uPx.x,0.))+texture2D(uT,vUv+vec2(uPx.x,0.))+texture2D(uT,vUv+vec2(0.,-uPx.y))+texture2D(uT,vUv+vec2(0.,uPx.y));
s+=2.*(texture2D(uT,vUv+h)+texture2D(uT,vUv-h)+texture2D(uT,vUv+vec2(h.x,-h.y))+texture2D(uT,vUv+vec2(-h.x,h.y)));gl_FragColor=s/12.+texture2D(uA,vUv)*uW;}`;
const FS_STREAK=HP+`uniform sampler2D uT;uniform vec2 uPx;uniform float uS,uP;varying vec2 vUv;
void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i),k=exp(-abs(f)*.3);vec3 c=texture2D(uT,vUv+vec2(f*uS*uPx.x,0.)).rgb;s+=mix(c,c*c*3.,uP)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
const VS_LIGHT='attribute vec2 aP;attribute vec2 aL;attribute vec4 aC;varying vec2 vL;varying vec4 vC;void main(){vL=aL;vC=aC;gl_Position=vec4(aP,0.,1.);}';
const FS_LIGHT='precision mediump float;varying vec2 vL;varying vec4 vC;void main(){float f=max(0.,1.-dot(vL,vL));f*=f;gl_FragColor=vC*f;}';
/* ambient points: one formula, the look picks the drift, wander, twinkle, size and colours */
const VS_AMB=`attribute vec4 aS;uniform vec4 uCam;uniform vec2 uSpan,uV;uniform float uT,uF;uniform vec2 uVel;uniform vec3 uPm;uniform vec3 uCA,uCB;uniform float uAl;varying vec3 vC;varying float vA;
void main(){vec2 span=uSpan;vec2 p=uCam.xy-vec2(50.)+mod(aS.xy*span+uVel*(.6+.8*aS.z)*uT-uCam.xy+vec2(50.),span);
p+=vec2(sin(uT*(.3+aS.w*.5)+aS.z*40.),cos(uT*(.25+aS.z*.4)+aS.w*40.))*uPm.x;
vec2 s=(p-uCam.xy)*uCam.z/uV;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);
float tw=uPm.y>0.?max(0.,sin(uT*uPm.y*(.6+aS.w)+aS.z*50.)):1.;vA=uAl*uF*tw*(.4+.6*aS.w);vC=mix(uCA,uCB,aS.z);gl_PointSize=uPm.z*(.6+.8*aS.w)*uCam.z*uCam.w;}`;
/* sparks: born on the CPU, flown on the GPU (position from birth, speed, drag and gravity) */
const VS_SPARK=`attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;uniform vec4 uCam;uniform vec2 uV;uniform float uT,uF;varying vec3 vC;varying float vA;
void main(){float age=uT-aB.x;if(age<0.||age>aB.y){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;vA=0.;vC=vec3(0.);return;}
float dr=aC.w,m=dr>0.?(1.-exp(-dr*age))/dr:age;vec2 p=aA.xy+aA.zw*m+vec2(0.,.5*aB.w*age*age);
vec2 s=(p-uCam.xy)*uCam.z/uV;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);
float u=age/aB.y;vA=(1.-u)*(1.-u*.3)*uF;vC=mix(aC.rgb,aC.rgb*vec3(1.,.5,.3),u);gl_PointSize=max(1.,aB.z*(1.-u*.55)*uCam.z*uCam.w);}`;
const FS_DOT='precision mediump float;varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.,f=max(0.,1.-r);f=f*f+exp(-r*14.)*.6;gl_FragColor=vec4(vC*f*vA,1.);}';
/* the picture: distortion (heat, water, blasts), fringes, clarity, relief, tilt-shift, light, water/ice/lava, bloom, streaks, clouds, sun,
   grain of the ground, sun shafts, god rays, mist, roll-off, grade, vignette, film grain.
   noise() reads its random corners from tN (256 x 256 random bytes, repeating), not a fract() hash: Adreno GPUs (seen on an Adreno 830) round
   that hash differently on the two sides of a cell, so mist, water, clouds and heat show square blocks */
const FS_COMP=HP+`uniform sampler2D tS,tH,tQ,tB,tL,tK,tM,tN;uniform float uFl;
vec2 F(vec2 p){return vec2(p.x,uFl>0.?1.-p.y:p.y);}
#define TS(p) texture2D(tS,F(p))
#define TH(p) texture2D(tH,F(p))
#define TQ(p) texture2D(tQ,F(p))
#define TB(p) texture2D(tB,F(p))
#define TK(p) texture2D(tK,F(p))
uniform vec2 uRes,uMS;uniform vec4 uCam;uniform float uT;uniform vec4 uSh[8];
uniform vec3 uLift,uGam,uGain,uFogC,uShC,uGlint,uRayC;uniform vec4 uTone,uA,uB,uC,uD,uRay;uniform vec2 uSunD;uniform float uRel,uVx;varying vec2 vUv;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(mod(i,256.)+f+.5)*.00390625).r;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.62,1.18,-1.18,1.62)*p+vec2(17.1,9.2);a*=.5;}return s/.9375;}
void main(){vec2 uv=vUv,wp=vec2(uCam.x+uv.x*uCam.z*uVx,uCam.y+(1.-uv.y)*uCam.z),wx=wp*vec2(1280.,720.);float zz=1./uCam.z;
vec2 mu=vec2(wp.x/uMS.x,1.-wp.y/uMS.y);vec4 m=texture2D(tM,mu)*step(0.,mu.x)*step(mu.x,1.),lt=texture2D(tL,uv);vec2 off=vec2(0.);
float heat=(lt.a+m.g*.8)*uB.x;
if(heat>.002)off+=(vec2(noise(wx*vec2(.08,.045)+vec2(0.,uT*2.6)),noise(wx*vec2(.05,.1)-vec2(uT*1.1,uT*2.2)))-.5)*heat*.0045*zz;
float wat=m.r*uB.y;
if(wat>.002)off+=vec2(sin(wx.y*.15+uT*2.1+sin(wx.x*.045+uT)*1.6),cos(wx.x*.12-uT*1.7+sin(wx.y*.06)))*wat*.0011*zz;
for(int i=0;i<8;i++){vec4 s=uSh[i];if(s.w<=0.)continue;vec2 d=(uv-s.xy)*vec2(uCam.w,1./.62);float r=length(d),k=(r-s.z)/(s.z*.16+.008),ring=exp(-k*k*3.)*s.w;off-=d/(r+.0001)*ring*.008*vec2(1./uCam.w,.62);}
vec2 cu=uv+off;vec3 col;
if(uC.y>0.){vec2 dd=(cu-.5)*uC.y;col=vec3(TS(cu+dd).r,TS(cu).g,TS(cu-dd).b);}else col=TS(cu).rgb;
vec3 hb=TH(cu).rgb;col=max(col+(col-hb)*uA.y,0.);
if(uRel>0.){vec2 px=1./uRes;vec3 lw=vec3(.3,.59,.11);float gx=dot(TS(cu+vec2(px.x,0.)).rgb-TS(cu-vec2(px.x,0.)).rgb,lw),gy=dot(TS(cu+vec2(0.,px.y)).rgb-TS(cu-vec2(0.,px.y)).rgb,lw);col*=1.+clamp(gy*.8-gx*.5,-.5,.5)*uRel;}
if(uC.z>0.)col=mix(col,TQ(cu).rgb,smoothstep(.72,1.,abs(uv.y-.5)*2.)*uC.z);
col=col*(1.+lt.rgb*uA.z)+lt.rgb*lt.rgb*uA.w;
if(wat>.002){vec2 gp=wx*vec2(.08,.18);float g=noise(gp+vec2(uT*.45,-uT*.25))*noise(mat2(.8,-.6,.6,.8)*gp*1.3+vec2(-uT*.35,uT*.5)+31.7),s=smoothstep(.4,.68,g);col+=uGlint*s*s*wat*.75;
  float ca=abs(sin(fbm(wx*.025+uT*.08)*9.));col+=uGlint*(1.-smoothstep(0.,.14,ca))*wat*.13;}
if(m.b>.01&&uB.y>0.){float n=noise(wx*.32),tw=max(0.,sin(uT*2.5+n*60.));col+=vec3(.9,.97,1.)*smoothstep(.84,.97,n)*tw*m.b;col+=vec3(.75,.9,1.)*m.b*.05*sin(wx.x*.03-wx.y*.05+uT*.7);}
if(m.g>.01&&uB.y>0.){float n=fbm(wx*.03+vec2(uT*.12,-uT*.07));col+=vec3(1.,.42,.1)*m.g*(.04+.17*smoothstep(.4,.8,n))*(.85+.15*sin(uT*2.3));}
col+=TB(uv).rgb*uA.x;
if(uC.w>0.)col+=TK(uv).rgb*uC.w*vec3(.75,.88,1.);
if(uD.x>0.){float c=smoothstep(.42,.7,fbm(wx*.0021+vec2(uT*.021,uT*.009)));col*=1.-c*uD.x;}
if(uD.y>0.)col*=mix(vec3(1.),mix(vec3(1.07,1.03,.95),vec3(.95,.97,1.04),clamp(dot(wp,vec2(.6,.4)),0.,1.)),uD.y);
if(uD.z>0.)col*=1.+(noise(wx*.38)*.55+noise(wx*.11)*.45-.5)*uD.z;
if(uB.w>0.){vec2 dir=normalize(uSunD);float p=dot(wx,vec2(dir.y,-dir.x)),al=dot(wx,dir),s=noise(vec2(p*.009+uT*.015,uT*.04));col+=uShC*smoothstep(.45,.9,s)*(1.-smoothstep(0.,1300.,al+250.))*uB.w;}
if(uRay.z>0.){vec2 d=wx-uRay.xy;float a=atan(d.y,d.x),r=length(d),s=smoothstep(.42,.86,noise(vec2(a*11.,uT*.18)))*.7+smoothstep(.5,.9,noise(vec2(a*27.+3.,uT*.3)))*.5;col+=uRayC*s*smoothstep(uRay.w,0.,r)*smoothstep(0.,50.,r)*uRay.z;}
if(uB.z>0.){float f=fbm(wx*.0032+vec2(uT*.014,uT*.005));f=smoothstep(.36,.86,f)*(.55+.45*(1.-wp.y));col=mix(col,uFogC,f*uB.z);}
{float mx=max(col.r,max(col.g,col.b));if(mx>.85)col*=(.85+.15*(1.-exp(-(mx-.85)*6.)))/mx;}
col*=uTone.x;col=pow(max(col*uGain+uLift*(1.-col),0.),uGam);
float l=dot(col,vec3(.299,.587,.114));col=clamp(mix(vec3(l),col,uTone.z),0.,1.);col=mix(col,col*col*(3.-2.*col),uTone.y);
vec2 q=(uv-.5)*vec2(1.,.82);col*=1.-smoothstep(.32,.86,length(q))*uTone.w;
if(uC.x>0.)col+=(texture2D(tN,(gl_FragCoord.xy+floor(fract(uT*vec2(7.,11.))*256.))*.00390625).a-.5)*uC.x;
gl_FragColor=vec4(col,1.);}`;
/* the Almanac's pictures have transparent backgrounds: everything stays premultiplied, and the glow may spill past the drawing */
const FS_LIVE=HP+`uniform sampler2D tS,tH,tB;uniform vec4 uA;uniform vec3 uGain,uLift;varying vec2 vUv;
void main(){vec4 s=texture2D(tS,vUv),h=texture2D(tH,vUv);vec3 c=max(s.rgb+(s.rgb-h.rgb)*uA.y,0.);float a=s.a;
vec3 u=a>.004?c/a:vec3(0.);u=u*uGain+uLift*(1.-u);float l=dot(u,vec3(.299,.587,.114));u=clamp(mix(vec3(l),u,uA.z),0.,1.);u=mix(u,u*u*(3.-2.*u),uA.w);
c=u*a;vec3 b=texture2D(tB,vUv).rgb*uA.x;c+=b;a=clamp(max(a,max(b.r,max(b.g,b.b))),0.,1.);gl_FragColor=vec4(min(c,vec3(a)),a);}`;

/* ---------- looks ---------- */
const LOOK={
  vale:{lift:[0,.012,.02],gam:[1,1,1],gain:[1.02,1.01,.97],exp:1.02,con:.22,sat:1.05,vig:.26,fog:[.86,.92,.8],fa:.05,sh:[1,.9,.62],sa:.16,thr:.74,glint:[1,1,1]},
  fen:{lift:[0,.02,.02],gam:[1,.97,1],gain:[.97,1.02,.97],exp:1,con:.28,sat:.96,vig:.34,fog:[.58,.7,.58],fa:.18,sh:[.8,1,.62],sa:.1,thr:.66,glint:[.75,.92,.78]},
  dunes:{lift:[.02,.01,0],gam:[1,1,1.03],gain:[1.05,1,.9],exp:1.01,con:.28,sat:1.08,vig:.3,fog:[.98,.86,.66],fa:.07,sh:[1,.86,.6],sa:.06,thr:.82,glint:[1,1,.95]},
  frost:{lift:[0,.01,.035],gam:[1,1,.98],gain:[.96,1,1.05],exp:.98,con:.22,sat:.96,vig:.26,fog:[.9,.95,1],fa:.12,sh:[.85,.95,1],sa:.07,thr:.86,glint:[1,1,1]},
  ash:{lift:[.025,0,.02],gam:[1,1.02,1.02],gain:[1.06,.95,.88],exp:1,con:.32,sat:1.05,vig:.4,fog:[.34,.29,.32],fa:.16,sh:[1,.5,.3],sa:0,thr:.72,glint:[1,.8,.6]},
  map:{lift:[0,.01,.02],gam:[1,1,1],gain:[1.02,1.01,.98],exp:1.01,con:.2,sat:1.06,vig:.3,fog:[.86,.9,.95],fa:.05,sh:[1,.9,.66],sa:.1,thr:.74,glint:[.62,.7,.72],cloud:.16,sun:1},
  dead:{lift:[.035,0,.012],gam:[1,1.04,1.02],gain:[1.05,.9,.88],exp:1,con:.34,sat:.76,vig:.45,fog:[.22,.04,.06],fa:.18,sh:[1,.2,.15],sa:0,thr:.58,glint:[1,.55,.5],dark:.75,wat:.6}};
const STORM={vale:[.4,.45,.55],fen:[.7,.76,.7],dunes:[.85,.65,.4],frost:[.92,.95,1],ash:[.25,.2,.22]};
/* a look as the flat list the frame glides between: 0-2 lift, 3-5 1/gamma, 6-8 gain, 9 exposure, 10 contrast, 11 saturation, 12 vignette, 13-15 mist,
   16 mist amount, 17-19 sun shafts, 20 shaft amount, 21 bloom threshold, 22-24 glint, 25 darkness, 26 water, 27 cloud shadows, 28 sun direction */
const flat=o=>[...o.lift,...o.gam.map(v=>1/v),...o.gain,o.exp,o.con,o.sat,o.vig,...o.fog,o.fa,...o.sh,o.sa,o.thr,...o.glint,o.dark||0,o.wat==null?1:o.wat,o.cloud||0,o.sun||0];
const look=(base,mod)=>{const o=JSON.parse(JSON.stringify(LOOK[base]||LOOK.vale));return Object.assign(o,mod||{})};
/* the side stories' three lands (0490e-sidekit.js): inside the mountain, the coast, the king's city */
LOOK.deep=look('ash',{fog:[.24,.2,.34],glint:[.8,.7,1],gain:[.98,.96,1.06]});LOOK.coast=look('dunes',{fog:[.8,.88,.95],glint:[.7,.85,.95]});LOOK.city=look('vale',{sat:.96});
Object.assign(STORM,{deep:[.3,.26,.38],coast:[.6,.68,.76],city:[.48,.5,.56]});
function battleLook(){const L=G.L,th=L&&LOOK[L.theme]?L.theme:'vale',r=World.rule,o=look(th),mul=(a,k)=>a.map((v,i)=>v*k[i]);
  if(r==='night'){o.lift=o.lift.map((v,i)=>v+[0,.005,.025][i]);o.gain=mul(o.gain,[.92,.96,1.08]);o.sat*=.9;o.con+=.06;o.vig=.46;o.fog=[.1,.13,.25];o.fa*=.8;o.sa=0;o.thr=.62;o.dark=1;o.glint=[.42,.55,.8]}
  else if(r==='storm'){o.sat*=.86;o.con-=.04;o.fa=Math.min(.32,o.fa+.12);o.fog=STORM[th].slice();o.sa=0;o.vig+=.06;o.dark=.35}
  if(DEAD){const mo=G.moonA||0,d=look('dead');Object.assign(o,d);o.gain=[1.05+.06*mo,.9,.88];o.sa=.08*mo;o.dark=Math.max(r==='night'?1:0,.75)+.2*mo}
  if(r!=='night'&&r!=='storm'&&!DEAD){o.cloud=th==='frost'?.14:.22;o.sun=1}
  return flat(o)}
/* ambient points per road: drift (px a second), wander, twinkle, size, two colours, strength */
const AMB={motes:{v:[5,-4],w:14,tw:1.2,s:2.4,a:[1,.92,.6],b:[1,1,.85],al:.55},spores:{v:[2,-9],w:20,tw:1,s:2.4,a:[.75,1,.6],b:[.95,1,.8],al:.5},
  sand:{v:[90,6],w:6,tw:0,s:1.6,a:[1,.9,.7],b:[.95,.8,.55],al:.35},glitter:{v:[4,10],w:10,tw:3,s:2.2,a:[.9,.97,1],b:[.7,.85,1],al:.7},
  embers:{v:[6,-26],w:16,tw:4,s:2.2,a:[1,.5,.15],b:[1,.8,.3],al:.8},fireflies:{v:[0,0],w:40,tw:2.2,s:3.4,a:[.75,1,.35],b:[1,.95,.5],al:.95},
  ash:{v:[4,-12],w:18,tw:2,s:2.4,a:[1,.22,.1],b:[.62,.6,.6],al:.6}};
function battleAmb(){const L=G.L,th=L?L.theme:'vale',r=World.rule;
  if(DEAD)return AMB.ash;
  if(th==='deep')return r==='storm'?Object.assign({},AMB.ash,{a:[.7,.6,.9],b:[.6,.6,.7],al:.5}):{v:[2,-7],w:18,tw:1.4,s:2.2,a:[.75,.6,1],b:[.9,.8,1],al:.5};
  if(th==='coast'||th==='city')return r==='storm'?null:r==='night'?AMB.fireflies:AMB.motes;
  if(r==='storm')return th==='dunes'?{v:[260,20],w:6,tw:0,s:1.6,a:[1,.88,.66],b:[.9,.75,.5],al:.5}:th==='ash'?{v:[10,-40],w:18,tw:5,s:2.4,a:[1,.5,.15],b:[1,.8,.3],al:.9}:th==='fen'?Object.assign({},AMB.spores,{al:.4}):null;
  if(r==='night')return AMB.fireflies;
  return th==='vale'?AMB.motes:th==='fen'?AMB.spores:th==='dunes'?AMB.sand:th==='frost'?AMB.glitter:AMB.embers}

/* ---------- WebGL plumbing ---------- */
function shd(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function prog(vs,fs,attrs){const p=gl.createProgram();gl.attachShader(p,shd(gl.VERTEX_SHADER,vs));gl.attachShader(p,shd(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,a.name)}return{p,u}}
function tex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
function fbo(w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));const t=tex(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function attribs(n){for(let i=0;i<3;i++)i<n?gl.enableVertexAttribArray(i):gl.disableVertexAttribArray(i)}
let vw=0,vh=0;   /* the size of the default framebuffer's picture */
function pass(pr,to,texs,set){gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:vw,to?to.h:vh);gl.useProgram(pr.p);let n=0;
  for(const k in texs){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(pr.u[k],n);n++}
  if(set)set(pr.u);gl.bindBuffer(gl.ARRAY_BUFFER,B.tri);attribs(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)}
const px=f=>[1/f.w,1/f.h];
/* the bloom chain shared by both contexts: src (any size) -> F.h half, F.b1..b4, F.u3..u1 */
function bloom(F,src,sw,sh,thr,tilt,streak){
  pass(P.down,F.h,{uT:src},u=>gl.uniform2f(u.uPx,1/sw,1/sh));
  if(tilt)pass(P.down,F.q,{uT:F.h.t},u=>gl.uniform2fv(u.uPx,px(F.h)));
  pass(P.bright,F.b1,{uT:F.h.t},u=>{gl.uniform2fv(u.uPx,px(F.h));gl.uniform3f(u.uTh,thr,.24,.45)});
  pass(P.down,F.b2,{uT:F.b1.t},u=>gl.uniform2fv(u.uPx,px(F.b1)));pass(P.down,F.b3,{uT:F.b2.t},u=>gl.uniform2fv(u.uPx,px(F.b2)));pass(P.down,F.b4,{uT:F.b3.t},u=>gl.uniform2fv(u.uPx,px(F.b3)));
  pass(P.up,F.u3,{uT:F.b4.t,uA:F.b3.t},u=>{gl.uniform2fv(u.uPx,px(F.b4));gl.uniform1f(u.uW,1)});
  pass(P.up,F.u2,{uT:F.u3.t,uA:F.b2.t},u=>{gl.uniform2fv(u.uPx,px(F.u3));gl.uniform1f(u.uW,1)});
  pass(P.up,F.u1,{uT:F.u2.t,uA:F.b1.t},u=>{gl.uniform2fv(u.uPx,px(F.u2));gl.uniform1f(u.uW,1)});
  if(streak){pass(P.streak,F.s1,{uT:F.b2.t},u=>{gl.uniform2fv(u.uPx,px(F.b2));gl.uniform1f(u.uS,1.5);gl.uniform1f(u.uP,1)});pass(P.streak,F.s2,{uT:F.s1.t},u=>{gl.uniform2fv(u.uPx,px(F.s1));gl.uniform1f(u.uS,5);gl.uniform1f(u.uP,0)})}}
function fboSet(w,h,old){if(old)for(const k in old){gl.deleteTexture(old[k].t);gl.deleteFramebuffer(old[k].f)}const F={};
  for(const [k,d] of[['h',2],['q',4],['b1',4],['b2',8],['b3',16],['b4',32],['u3',16],['u2',8],['u1',4],['l',4],['s1',8],['s2',8]])F[k]=fbo(w/d,h/d);return F}
function progs(){const P={};P.down=prog(VS,FS_DOWN,['aP']);P.bright=prog(VS,FS_BRIGHT,['aP']);P.up=prog(VS,FS_UP,['aP']);return P}
function init(){if(ok===false)return false;if(gl&&P.comp)return true;
  try{if(!glc){glc=$('gl');if(!glc)throw new Error('no #gl');
      glc.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;P={};F={};fw=0;maskKey='';document.body.classList.remove('gfx')});
      glc.addEventListener('webglcontextrestored',()=>{lost=false;if(init())apply(want==null?level():want)})}
    gl=gl||glc.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
    if(!gl)throw new Error('no WebGL');
    P=progs();P.streak=prog(VS,FS_STREAK,['aP']);P.light=prog(VS_LIGHT,FS_LIGHT,['aP','aL','aC']);P.amb=prog(VS_AMB,FS_DOT,['aS']);P.spark=prog(VS_SPARK,FS_DOT,['aA','aB','aC']);P.comp=prog(VS,FS_COMP,['aP']);
    B={};B.tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B.tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    B.light=gl.createBuffer();
    const s=new Float32Array(NAMB*4);for(let i=0;i<s.length;i++)s[i]=Math.random();B.amb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B.amb);gl.bufferData(gl.ARRAY_BUFFER,s,gl.STATIC_DRAW);
    for(let i=0;i<NS;i++)SP[i*12+4]=-1e9;B.spark=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B.spark);gl.bufferData(gl.ARRAY_BUFFER,SP,gl.DYNAMIC_DRAW);
    T.s=tex(0,0);T.m=tex(0,0);sW=sH=0;
    T.n=tex(0,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    {let r=0x9e3779b9;const d=new Uint8Array(256*256*4);for(let i=0;i<d.length;i++){r=r+0x6D2B79F5|0;let x=Math.imul(r^r>>>15,1|r);x=x+Math.imul(x^x>>>7,61|x)^x;d[i]=(x^x>>>14)>>>24}
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,d)}mcv=mcv||document.createElement('canvas');mcv.width=320;mcv.height=180;
    ok=true;return true}
  catch(e){console.warn('Graphics effects are off:',e&&e.message);ok=false;return false}}

/* ---------- what a scene holds: water mask, lights, blasts, sparks ---------- */
let MSc=[1,1];
function paintMask(key,draw,ms){if(key===maskKey)return false;maskKey=key;MSc=ms||[1,1];
  const c=mcv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#000';c.fillRect(0,0,320,180);
  if(draw){const a=document.createElement('canvas');a.width=320;a.height=180;const x=a.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,320,180);x.setTransform(.25/MSc[0],0,0,.25/MSc[1],0,0);x.lineJoin='round';x.lineCap='round';
    draw(x);c.filter='blur(1.5px)';c.drawImage(a,0,0);c.filter='none'}
  gl.bindTexture(gl.TEXTURE_2D,T.m);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mcv);return true}
const WCOL={water:'#ff0000',lava:'#00ff00',ice:'#0000ff'};
/* the world map's water, in world coordinates: the river, the frozen river, the lakes and the sea */
function mapWater(x){const g=WMAP.geo;strokePath(x,g.river.pts,33,WCOL.water);strokePath(x,g.river2.pts,28,WCOL.ice);for(const q of g.ponds){x.fillStyle=q[3]==='ash'?WCOL.lava:q[3]==='frost'?WCOL.ice:WCOL.water;ell(x,q[0],q[1],q[2]-4,q[2]*.48-3);x.fill()}
  x.fillStyle=WCOL.water;x.beginPath();x.moveTo(-10,MH+10);for(let X=-10;X<=1640;X+=16)x.lineTo(X,g.coast(X)+10);x.lineTo(1640,MH+10);x.closePath();x.fill()}
const strokePath=(x,pts,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.stroke()};
function battleMask(){const L=G.L;return paintMask(L?L.id+(DEAD?'/d':'')+'/'+FW:'-',L&&L.water?x=>{const w=L.water,col=w.lava?WCOL.lava:w.frozen?WCOL.ice:WCOL.water;
  if(w.type==='pond'){x.fillStyle=col;ell(x,w.x,w.y,w.rx-5,w.ry-4);x.fill()}else if(w.path)strokePath(x,w.path.pts,42,col);
  if(L.bridge){const b=L.bridge;x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle='#000';x.fillRect(-54,-40,108,82);x.restore()}}:null,[FW/W,FH/H])}
const WARM=[1,.75,.45],FIRE=[1,.5,.16],ICE=[.55,.8,1],RED=[1,.22,.16],BLAST=[1,.72,.35],GOLD=[1,.85,.45],SICK=[.6,1,.4];
const TC={bastion:WARM,roost:[1,.8,.5],kiln:[1,.55,.2],well:[.45,.75,1],farm:[1,.82,.55],gate:WARM,hide:[1,.8,.5],lantern:[.6,1,.45],obelisk:[1,.85,.45],spire:[.6,.85,1],font:[1,.35,.12],stake:[1,.7,.4],drum:[1,.8,.4],muster:WARM,gallery:WARM,flail:[1,.7,.45],loom:[.75,.5,1]};
const TCD={well:RED,kiln:[1,.4,.15],font:[1,.3,.1],lantern:SICK,spire:[.5,.9,.8],loom:[.8,.35,1]};
const rgb=s=>{let v=RGB.get(s);if(!v){v=String(s).split(',').map(x=>(+x||0)/255);RGB.set(s,v)}return v};
function light(x,y,r,c,a,heat){a*=fade;if(nL>=MAXL||a<=.01)return;const z=cm.z,sx=(x-cm.x)*z/VWt*2-1,sy=1-(y-cm.y)*z/H*2,rx=r*z/VWt*2,ry=r*.72*z/H*2;if(sx+rx<-1||sx-rx>1||sy+ry<-1||sy-ry>1)return;
  const o=nL*48,cr=c[0]*a,cg=c[1]*a,cb=c[2]*a,h=(heat||0)*fade,v=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
  for(let i=0;i<6;i++){const j=o+i*8,q=v[i];LI[j]=sx+q[0]*rx;LI[j+1]=sy+q[1]*ry;LI[j+2]=q[0];LI[j+3]=q[1];LI[j+4]=cr;LI[j+5]=cg;LI[j+6]=cb;LI[j+7]=h}nL++}
function battleLights(D){const t=G.time,E=.55+.45*D,dz=DEAD,L=G.L;
  if(D>.02){for(const tw of G.towers){if(tw.buildT<1)continue;const c=(dz&&TCD[tw.type])||(dz?SICK:TC[tw.type]||WARM);light(tw.x,tw.y-tw.def.top[tw.lvl-1]*.55,tw.type==='well'?160:125,c,.34*D,0)}
    if(L)for(const q of L.posts)light(q.x,q.y-50,135,dz?SICK:FIRE,.45*D*(1+.08*Math.sin(t*9+q.x)),.12);
    const h=G.hero;if(h&&!h.dead)light(h.x,h.y-20,95,WARM,.35*D,0);for(const u of G.troops||[])if(!u.dead)light(u.x,u.y-14,50,WARM,.2*D,0);
    for(const sp of G.spots||[]){const S=SPOT[sp.kind];if(!S)continue;const on=sp.cd<=0||sp.act>0;light(sp.x,sp.y-(S.h||0)*.5,on?(S.lit||80):46,GOLD,(on?.45:.15)*D,0)}
    if(dz){for(const o of G.corpses||[])light(o.x,o.y,o.boss?72:36,SICK,.16*D,0);for(const p of G.plots)if(p.grave&&!p.tower&&p.grave.n>0)light(p.x,p.y-8,64,SICK,.3*D,0)}}
  const lw=L&&L.water;if(lw&&lw.lava)light(lw.x,lw.y,lw.rx+120,[1,.45,.12],(.26+.05*Math.sin(t*2))*E,.15);
  for(const tw of G.towers)if(tw.burnT>0)light(tw.x,tw.y-tw.def.top[tw.lvl-1]*.5,150,FIRE,.6*E*(1+.12*Math.sin(t*17+tw.x)),.6);
  for(const f of G.fx){const u=f.life/f.max;
    if(f.k==='fire')light(f.x,f.y,f.r+60,f.cool?starCol(f.ci).lc:FIRE,.55*E*Math.min(1,f.life)*(1+.1*Math.sin(t*15+f.x)),.75*Math.min(1,f.life));
    else if(f.k==='flash')light(f.x,f.y,f.r*3.2,f.cool?(f.ci?starCol(f.ci).lc:ICE):BLAST,.9*u,f.cool?0:.5*u);
    else if(f.k==='starfield'||f.k==='starglow')light(f.x,f.y,f.r+50,f.ci?starCol(f.ci).lc:ICE,.5*Math.min(1,f.life)*E,0);
    else if(f.k==='bolt'&&f.pts)for(let i=0;i+1<f.pts.length;i+=4)light(f.pts[i],f.pts[i+1],60,dz?RED:ICE,.6*u,0);
    else if(f.k==='beam'&&f.col){const c=rgb(f.col);light(f.x1,f.y1,70,c,.6*u*E,.2);light((f.x0+f.x1)/2,(f.y0+f.y1)/2,60,c,.3*u*E,0)}
    else if(f.k==='quake'&&f.hot&&f.pts){const a=Math.min(1,f.life/.6)*E,fr=(f.front-f.d0)*f.dir;for(let i=0;i<f.pts.length;i+=5){const q=f.pts[i];if((q[2]-f.d0)*f.dir>fr)break;light(q[0],q[1],78,dz?RED:FIRE,.42*a*(1+.12*Math.sin(t*9+i)),.35*a)}}
    else if(f.k==='spike'&&f.hot)light(f.x,f.y-8,46,FIRE,.4*E*u,.2)}
  for(const tw of G.towers){if(tw.type!=='loom'||tw.dead||!(tw.q.beamT>0)||!tw.q.tgt||tw.q.tgt.dead||TS(tw,'fly'))continue;const e=tw.q.tgt;light(e.x,aimY(e),70,rgb(hexCol(tw.q.charge||0)),.5*E,.1)}
  for(const p of G.projs){if(p.t<0)continue;const k=p.k;
    if(k==='meteor')light(p.x,p.y,170,FIRE,.8*E,.5);else if(k==='star')light(p.x,p.y,150,ICE,.85*E,0);else if(k==='fball')light(p.x,p.y,80,FIRE,.6*E,.3);
    else if(k==='bolt')light(p.x,p.y,60,dz&&!p.freeze?RED:ICE,.55*E,0);else if(k==='oil')light(p.x,p.y,70,FIRE,.5*E,.2);else if(k==='pellet'&&p.glow)light(p.x,p.y,40,rgb(p.glow),.4*E,0);
    else if(k==='needle')light(p.x,p.y,34,[.8,.55,1],.4*E,0);else if(k==='bomb'){if(p.lava||dz)light(p.x,p.y,60,FIRE,.5*E,.2);else if(D>.02)light(p.x,p.y,40,FIRE,.35*D,0)}
    else if(k==='jav'&&p.torch)light(p.x,p.y,70,FIRE,.55*E,.25);else if(k==='rain'&&p.fire)light(p.x,p.y,50,FIRE,.4*E,.1);else if(k==='potion')light(p.x,p.y,48,rgb(hexCol(p.tgt&&!p.tgt.dead?p.tgt.loomN|0:0)),.5*E,0);else if(k==='ice')light(p.x,p.y,70,ICE,.6*E,0);else if(k==='rock'&&dz)light(p.x,p.y,60,FIRE,.5*E,.2)}
  for(const e of G.enemies){if(e.dead)continue;const d=e.def;
    if(d.sap)light(e.x,e.y-42,55,FIRE,(.35+.25*Math.sin(t*14+e.x))*E,0);else if(e.type==='torch')light(e.x,e.y-34,75,FIRE,.45*E,.2);
    else if(d.king)light(e.x,e.y-60,140,RED,.6*E,0);else if(d.heal||d.call)light(e.x,e.y-44,48,dz?SICK:[.5,1,.6],.3*E,0);
    if(d.abil==='gorrath'&&!d.king)light(e.x,e.y-50,e.last?170:120,dz?RED:FIRE,(e.last?.7:.45)*E,.2);else if(d.abil==='giant')light(e.x,e.y-40,150,ICE,.35*E,0);else if(d.abil==='scarab')light(e.x,e.y-30,90+(e.sunK||0)*90,dz?RED:GOLD,(.3+(e.sunK||0)*.5)*E,0);
    if(e.breathK>0&&e.breathTg&&!e.breathTg.dead){const T=e.breathTg;light(T.x,T.y-T.def.top[T.lvl-1]*.6,110,dz?SICK:FIRE,.8*e.breathK*E,.4)}if(e.shield>0)light(e.x,e.y-20,44,dz?RED:ICE,.25*E,0);if(e.rageT>0)light(e.x,e.y-20,50,RED,.3*E,0)}}
function battleShocks(){if(REDUCED)return;let n=0;const z=cm.z;
  for(const f of G.fx){if(f.k!=='ring'||!(f.r1>=45)||n>=8)continue;const u=1-f.life/f.max,r=lerp(f.r0,f.r1,ease.out(u))*1.3;
    SH[n*4]=(f.x-cm.x)*z/VWt;SH[n*4+1]=1-(f.y-cm.y)*z/H;SH[n*4+2]=r*z/H;SH[n*4+3]=(1-u)*clamp(f.r1/100,.35,1.4)*clamp((f.lw||3)/4,.5,1.5);n++}}
let sNow=0;
function spark(x,y,vx,vy,life,size,g,c,drag){const o=sI*12;sI=(sI+1)%NS;SP[o]=x;SP[o+1]=y;SP[o+2]=vx;SP[o+3]=vy;SP[o+4]=sNow;SP[o+5]=life;SP[o+6]=size;SP[o+7]=g;SP[o+8]=c[0];SP[o+9]=c[1];SP[o+10]=c[2];SP[o+11]=drag||0;sDirty=true}
const R_=(a,b)=>a+Math.random()*(b-a),cnt=x=>(x|0)+(Math.random()<x%1?1:0);
/* embers rising from an ellipse, n a second */
function embers(x,y,rx,ry,n,dt,c,up){const k=cnt(n*dt);for(let i=0;i<k;i++){const a=R_(0,TAU),d=Math.sqrt(Math.random());spark(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,R_(-14,14),-R_(35,up||100),R_(.9,1.8),R_(1.4,2.8),-10,c||FIRE,.55)}}
function battleSparks(dt,m){const dz=DEAD,L=G.L,hot=dz?[1,.42,.18]:[1,.7,.3];
  for(const f of G.fx){if(seen.has(f))continue;seen.add(f);
    if(f.k==='flash'){const n=Math.min(80,(10+f.r*.5)*m)|0;for(let i=0;i<n;i++){const a=-Math.PI/2+R_(-1.35,1.35),s=R_(60,90+f.r*4.2);spark(f.x+R_(-6,6),f.y+R_(-6,6),Math.cos(a)*s,Math.sin(a)*s*.85,R_(.35,.95),R_(1.6,4.2),560,f.cool?[.7,.9,1]:hot,2)}}
    else if(f.k==='starglow'||f.k==='starfield'){for(let i=0;i<40*m;i++){const a=R_(0,TAU),s=R_(30,150);spark(f.x,f.y-10,Math.cos(a)*s,Math.sin(a)*s*.6-40,R_(.6,1.5),R_(1.5,3.4),60,[.75,.9,1],1.5)}}}
  if(dt<=0)return;const r=dt*m;
  for(const f of G.fx)if(f.k==='quake'&&f.hot&&f.pts&&f.life>.6){const fr=(f.front-f.d0)*f.dir,n=cnt(Math.abs(fr)*.06*r);for(let i=0;i<n;i++){const q=f.pts[Math.random()*f.pts.length|0];if((q[2]-f.d0)*f.dir>fr)continue;spark(q[0]+R_(-4,4),q[1],R_(-12,12),R_(-120,-50),R_(.6,1.3),R_(1.3,2.5),-14,dz?[1,.35,.18]:FIRE,.6)}}
  for(const f of G.fx)if(f.k==='fire'){const n=cnt(f.r*.18*r*Math.min(1,f.life));for(let i=0;i<n;i++){const a=R_(0,TAU),d=Math.sqrt(Math.random())*f.r;spark(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.5,R_(-15,15),R_(-110,-40),R_(.8,1.6),R_(1.4,2.6),-12,f.cool?starCol(f.ci).lc:FIRE,.6)}}
  for(const tw of G.towers)if(tw.burnT>0){const n=cnt(10*r*(tw.burnN||1)),tp=tw.def.top[tw.lvl-1];for(let i=0;i<n;i++)spark(tw.x+R_(-16,16),tw.y-tp*R_(.3,.85),R_(-12,12),R_(-120,-50),R_(.8,1.5),R_(1.4,2.6),-10,FIRE,.6)}
  const w=L&&L.water;if(w&&w.lava)embers(w.x,w.y,w.rx,w.ry,9,r,[1,.55,.15],90);
  for(const p of G.projs){if(p.t<0)continue;const k=p.k,rt=k==='meteor'?60:k==='star'?45:k==='fball'?30:k==='bolt'?14:k==='oil'?10:k==='jav'&&p.torch?8:0;if(!rt)continue;
    const n=cnt(rt*r),c=k==='star'||k==='bolt'&&!(dz&&!p.freeze)?[.7,.88,1]:k==='bolt'?RED:FIRE;for(let i=0;i<n;i++)spark(p.x+R_(-4,4),p.y+R_(-4,4),R_(-30,30),R_(-30,30),R_(.25,.6),R_(1.2,k==='meteor'||k==='star'?3.4:2.2),40,c,1.5)}}

/* ---------- the three big pictures ---------- */
/* each target says where its picture is and what is in it; info comes from the caller (the map and the story keep their own clocks) */
const TG={
  battle:{wide:true,src:()=>cv,t:()=>G.time,cam:()=>CAM,look:battleLook,mask:battleMask,lights:battleLights,amb:battleAmb,sparks:battleSparks,shocks:battleShocks,shake:()=>G.shake,sun:[.45,1],ray:null},
  map:{wide:true,src:()=>$('mapCv'),cam:()=>WMAP.cam,
    look:()=>flat(DEAD?look('dead',{vig:.35,dark:.6}):LOOK.map),
    mask:()=>paintMask('map'+(DEAD?'/d':''),mapWater,[MW/W,MH/H]),
    lights:(D,I)=>{const t=I.t,f=DEAD?RED:FIRE,g=WMAP.geo,v=g.volc,p=g.ponds[4];light(v[0]+3,v[1]-186,250,f,.5+.12*Math.sin(t*1.9),.45);light(v[0]-15,v[1]-82,130,f,.3,.2);light(p[0],p[1],p[2]+90,[1,.45,.12],.3+.05*Math.sin(t*1.7),.3);
      I.nodes.forEach((s,i)=>{const n=NODES[i];if(s===1)light(n[0]+3,n[1]-7,120,DEAD?SICK:FIRE,.5+.1*Math.sin(t*9+i),.15);else if(s===2&&D>.1)light(n[0],n[1]-41,90,DEAD?SICK:WARM,.4*D,0)});
      light(650,1219,70,DEAD?RED:GOLD,.4,0);if(D>.1)light(g.castle[0],g.castle[1]-60,240,WARM,.5*D,0)},
    amb:()=>DEAD?AMB.ash:AMB.motes,
    sparks:(dt,m,I)=>{if(dt<=0)return;const g=WMAP.geo,v=g.volc,p=g.ponds[4];embers(v[0]+3,v[1]-183,33,9,14*m,dt,DEAD?[1,.3,.15]:[1,.6,.2],170);embers(p[0],p[1],p[2]*.8,p[2]*.35,4*m,dt,[1,.55,.15],100);I.nodes.forEach((s,i)=>{if(s===1)embers(NODES[i][0]+3,NODES[i][1]-9,6,3,5*m,dt,FIRE,100)})},
    shocks:()=>{},shake:()=>0,sun:[.45,1],ray:null},
  story:{src:()=>$('introCv'),cam:I=>I.fx&&I.fx.cam?I.fx.cam(I.u,I.t):null,
    look:(I)=>flat(I.fx&&I.fx.look?I.fx.look(I.u,I.t):DEAD?LOOK.dead:look('vale',{cloud:0,sun:0,sa:0})),
    mask:I=>{const m=I.fx&&I.fx.mask?I.fx.mask(I.u,I.t):null;return paintMask('story'+I.key+(m?m.key||'':''),m&&m.draw,m&&m.ms)},
    lights:(D,I)=>{if(I.fx&&I.fx.lights)I.fx.lights(light,I.u,I.t)},
    amb:I=>I.fx&&I.fx.amb!==undefined?I.fx.amb:DEAD?AMB.ash:null,
    sparks:(dt,m,I)=>{if(I.fx&&I.fx.sparks)I.fx.sparks({spark,embers,R:R_,cnt,dt,m},I.u,I.t)},
    shocks:()=>{},shake:I=>I.fx&&I.fx.shake?I.fx.shake(I.u,I.t):0,sun:null,ray:null}};
/* #gl lies over whichever picture is being treated */
function attach(src){if(glc.previousElementSibling!==src)src.after(glc);
  /* and takes the picture's place and size (the story's canvas is laid wider than the stage on a wide screen) */
  const s=glc.style,l=src.offsetLeft+'px',t=src.offsetTop+'px',w=src.offsetWidth+'px',h=src.offsetHeight+'px';if(s.left!==l)s.left=l;if(s.top!==t)s.top=t;if(s.width!==w)s.width=w;if(s.height!==h)s.height=h}
function frame(name,I){const tg=TG[name],q=Q[lv],src=tg.src();if(!src)return;
  if(name!==tgName){tgName=name;maskKey='';cur=null;lastT=-1;for(let i=0;i<NS;i++)SP[i*12+4]=-1e9;sDirty=true}
  attach(src);const t=tg.t?tg.t():I.t,now=performance.now(),rdt=Math.min(.1,(now-lastR)/1000);lastR=now;fade=I&&I.fade!=null?I.fade:1;
  if(t<lastT-.001){for(let i=0;i<NS;i++)SP[i*12+4]=-1e9;sDirty=true}const dt=lastT<0?0:clamp(t-lastT,0,.1);lastT=t;sNow=t;
  VWt=tg.wide?VW:W;const c0=tg.cam(I);cm=c0?{x:c0.x,y:c0.y,z:c0.z}:{x:0,y:0,z:1};
  vw=src.width;vh=src.height;if(glc.width!==vw||glc.height!==vh){glc.width=vw;glc.height=vh}
  if(vw!==fw||vh!==fh){F=fboSet(vw,vh,F);fw=vw;fh=vh}
  const fresh=tg.mask(I),tgt=tg.look(I);if(!cur||fresh||cur.length!==tgt.length)cur=tgt;else{const k=Math.min(1,rdt*1.6);for(let i=0;i<cur.length;i++)cur[i]+=(tgt[i]-cur[i])*k}
  const D=cur[25],mo=REDUCED?0:1,k=vw/VWt;
  gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,T.s);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,OPT.flip);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,OPT.pm);
  if(OPT.sub&&sW===vw&&sH===vh)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);sW=vw;sH=vh}
  bloom(F,T.s,vw,vh,cur[21],q.tilt,q.streak);
  nL=0;tg.lights(D,I);gl.bindFramebuffer(gl.FRAMEBUFFER,F.l.f);gl.viewport(0,0,F.l.w,F.l.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(nL){gl.useProgram(P.light.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.light);gl.bufferData(gl.ARRAY_BUFFER,LI.subarray(0,nL*48),gl.DYNAMIC_DRAW);attribs(3);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,32,8);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,16);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,nL*6);gl.disable(gl.BLEND)}
  SH.fill(0);tg.shocks(I);const ray=I&&I.fx&&I.fx.ray?I.fx.ray(I.u,I.t):null,sun=(I&&I.fx&&I.fx.sun)||tg.sun||[.45,1];
  pass(P.comp,null,{tS:T.s,tH:F.h.t,tQ:(q.tilt?F.q:F.h).t,tB:F.u1.t,tL:F.l.t,tK:(q.streak?F.s2:F.b4).t,tM:T.m,tN:T.n},u=>{
    gl.uniform1f(u.uFl,OPT.flip?0:1);gl.uniform2f(u.uRes,vw,vh);gl.uniform2f(u.uMS,MSc[0],MSc[1]);gl.uniform4f(u.uCam,cm.x/W,cm.y/H,1/cm.z,VWt/H);gl.uniform1f(u.uVx,VWt/W);gl.uniform1f(u.uT,t%3600);gl.uniform4fv(u.uSh,SH);
    gl.uniform3f(u.uLift,cur[0],cur[1],cur[2]);gl.uniform3f(u.uGam,cur[3],cur[4],cur[5]);gl.uniform3f(u.uGain,cur[6],cur[7],cur[8]);gl.uniform4f(u.uTone,cur[9],cur[10],cur[11],cur[12]);
    gl.uniform3f(u.uFogC,cur[13],cur[14],cur[15]);gl.uniform3f(u.uShC,cur[17],cur[18],cur[19]);gl.uniform3f(u.uGlint,cur[22],cur[23],cur[24]);
    gl.uniform4f(u.uA,q.bloom*(.55+.35*D),q.clar,.3+.8*D,.1+.12*D);gl.uniform4f(u.uD,q.cloud*cur[27]*mo,q.cloud*cur[28],q.tex,0);
    gl.uniform4f(u.uB,q.heat*mo,q.water*cur[26],q.fog*cur[16],q.shaft*cur[20]);gl.uniform2f(u.uSunD,sun[0],sun[1]);
    gl.uniform4f(u.uRay,ray?ray.x:0,ray?ray.y:0,ray&&q.shaft?ray.a*q.shaft*mo:0,ray?ray.r||1100:1);gl.uniform3fv(u.uRayC,ray?ray.c:[0,0,0]);
    gl.uniform4f(u.uC,q.grain,(q.ca?.0011:0)+(mo?tg.shake(I)*.012:0),q.tilt*.6,q.streak*.6);gl.uniform1f(u.uRel,q.relief)});
  /* points on top */
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const a=q.amb&&!REDUCED?tg.amb(I):null;
  if(a){gl.useProgram(P.amb.p);const u=P.amb.u;gl.uniform4f(u.uCam,cm.x,cm.y,cm.z,k);gl.uniform2f(u.uV,VWt,H);gl.uniform2f(u.uSpan,VWt/cm.z+100,H/cm.z+100);gl.uniform1f(u.uT,t%3600);gl.uniform1f(u.uF,fade);gl.uniform2f(u.uVel,a.v[0],a.v[1]);gl.uniform3f(u.uPm,a.w,a.tw,a.s);gl.uniform3fv(u.uCA,a.a);gl.uniform3fv(u.uCB,a.b);gl.uniform1f(u.uAl,a.al);
    gl.bindBuffer(gl.ARRAY_BUFFER,B.amb);attribs(1);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,Math.min(NAMB,Math.round(q.amb*(a.n||1))))}
  if(q.spark&&!REDUCED){tg.sparks(dt,q.spark,I);gl.useProgram(P.spark.p);const u=P.spark.u;gl.uniform4f(u.uCam,cm.x,cm.y,cm.z,k);gl.uniform2f(u.uV,VWt,H);gl.uniform1f(u.uT,t);gl.uniform1f(u.uF,fade);
    gl.bindBuffer(gl.ARRAY_BUFFER,B.spark);if(sDirty){gl.bufferSubData(gl.ARRAY_BUFFER,0,SP);sDirty=false}attribs(3);
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,48,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,48,16);gl.vertexAttribPointer(2,4,gl.FLOAT,false,48,32);gl.drawArrays(gl.POINTS,0,NS)}
  gl.disable(gl.BLEND)}

/* ---------- the Almanac's pictures: a second context with transparency, written back into each canvas ----------
   each picture is uploaded unflipped (flipping on upload is a slow path on phones) into a texture kept per size, and turned right way up as
   it is written back; every pass here samples where it writes, so nothing else changes */
let LG=null;   /* {gl,cv,P,B,F:Map(size->fbos, and .src the picture's texture)} */
function liveInit(){if(LG)return LG.ok;LG={ok:false};
  try{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false,depth:false,stencil:false});if(!g)return false;
    const g0=gl,P0=P,B0=B;gl=g;try{const p=progs();p.live=prog(VS,FS_LIVE,['aP']);const b={tri:gl.createBuffer()};gl.bindBuffer(gl.ARRAY_BUFFER,b.tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      Object.assign(LG,{gl,cv:c,P:p,B:b,F:new Map(),ok:true})}finally{gl=g0;P=P0;B=B0}}
  catch(e){console.warn('Almanac effects are off:',e&&e.message)}return LG.ok}
function live(src){if(!lv||lost||!liveInit())return;const w=src.width,h=src.height;if(w>LG.cv.width||h>LG.cv.height)return;
  const g0=gl,P0=P,B0=B,vw0=vw,vh0=vh;gl=LG.gl;P=LG.P;B=LG.B;
  try{const key=w+'x'+h;let F2=LG.F.get(key);if(!F2){F2=fboSet(w,h);LG.F.set(key,F2)}
    if(!F2.src)F2.src=tex(w,h);gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,F2.src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,OPT.flip);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);
    bloom(F2,F2.src,w,h,DEAD?.48:.56,false,false);vw=w;vh=h;const q=Q[lv];
    pass(P.live,null,{tS:F2.src,tH:F2.h.t,tB:F2.u1.t},u=>{gl.uniform4f(u.uA,q.bloom*.95,q.clar*.8,DEAD?.92:1.08,DEAD?.22:.16);
      if(DEAD){gl.uniform3f(u.uGain,1.04,.94,.94);gl.uniform3f(u.uLift,.02,0,.01)}else{gl.uniform3f(u.uGain,1.02,1.01,.99);gl.uniform3f(u.uLift,0,0,.01)}});
    const c=src.getContext('2d');c.save();if(OPT.flip)c.setTransform(1,0,0,1,0,0);else c.setTransform(1,0,0,-1,0,h);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(LG.cv,0,LG.cv.height-h,w,h,0,0,w,h);c.restore()}
  catch(e){console.warn('Almanac effects are off:',e&&e.message);LG.ok=false}
  finally{gl=g0;P=P0;B=B0;vw=vw0;vh=vh0}}

/* ---------- the setting ---------- */
function level(){const v=Save.data&&Save.data.gfx;if(v!=null)return v;return window.matchMedia&&matchMedia('(pointer:coarse)').matches?1:2}
function apply(v){want=v;lv=v|0;if(lv&&!init())lv=0;document.body.classList.toggle('gfx',lv>0&&!lost)}
function post(name,I){if(want===null)apply(level());if(!lv||lost||!gl)return;
  try{frame(name,I||{})}catch(e){console.warn('Graphics effects are off:',e&&e.message);ok=false;lv=0;document.body.classList.remove('gfx')}}
return{opt:OPT,NAMES,post,live,apply,level,mapWater,probe:()=>init(),get ok(){return ok},get lv(){return lv},set(v){Save.data.gfx=v;Save.store();apply(v);if(typeof fit==='function')fit()},AMB,LOOK,look,FIRE,WARM,RED,ICE,GOLD};
})();
{const r0=render;render=function(){r0();GFX.post('battle')}}

Lang.add(String.raw`
;; ---------- Settings: the graphics row ----------
Graphics
画面

Glow, light, water, mist and sparks
光晕、光影、水面、雾气与火花

This browser cannot draw the effects
此浏览器无法绘制这些特效

Classic
经典

Medium
中

High
高

Ultra
极致
`);
