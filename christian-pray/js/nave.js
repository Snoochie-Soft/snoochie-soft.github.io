/* Christian Pray Everyday: the 3D nave (three.js r160, custom shaders). Uses the stops and f from js/walk.js. */
const loadImg=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
const B=8,NB=7,XW=7.6,SPR=12,WB=2.1,WH=9.4,WW=4.7,END=-(B*NB+7),CELLS=8;
const order=["act-of-faith","the-memorare","hail-mary","guardian-angel-prayer","our-father","the-magnificat","prayer-to-st-michael-the-archangel","glory-be"];

(async()=>{
const imgs=await Promise.all(order.map(n=>loadImg(`img/glass/${n}.webp`))),[storyImg,candleImg,flameImg]=await Promise.all(["stories","candles","flame"].map(n=>loadImg(`img/${n}.webp`)));
/* atlas of the windows: 4 x 2 cells */
const ac=document.createElement("canvas");ac.width=1536;ac.height=1536;const ax=ac.getContext("2d",{willReadFrequently:true});
imgs.forEach((im,i)=>ax.drawImage(im,(i%4)*384,(i>>2)*768,384,768));
const avg=imgs.map((_,i)=>{const d=ax.getImageData((i%4)*384,(i>>2)*768,384,768).data;let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=164){r+=d[k];g+=d[k+1];b+=d[k+2];n++}const m=Math.max(r,g,b)/n/255;return new THREE.Vector3(r/n/255/m,g/n/255/m,b/n/255/m)});
/* rose of 215 stories, 5+10+20+30+40+50+60 */
const S=1400,rc=document.createElement("canvas");rc.width=rc.height=S;{const c=rc.getContext("2d"),R=S/2,N=[5,10,20,30,40,50,60],RAD=[.05,.2,.34,.48,.615,.745,.87,.985],J=["#e2a21c","#b3202c","#1f4fb0","#7a2f9a","#16805a","#d2611c","#1d74b8"];let k=0;c.fillStyle="#07060a";c.fillRect(0,0,S,S);
 N.forEach((n,r)=>{for(let j=0;j<n;j++,k++){const da=Math.PI*2/n,a0=j*da-Math.PI/2-(r%2?da/2:0),m=a0+da/2,r0=RAD[r]*R+3,r1=RAD[r+1]*R-3,p0=3/r0,p1=3/r1,rm=(r0+r1)/2,s=Math.max((r1-r0)*1.4,da*rm*1.3);c.save();c.beginPath();c.arc(R,R,r0,a0+p0,a0+da-p0);c.lineTo(R+Math.cos(a0+da-p1)*r1*.955,R+Math.sin(a0+da-p1)*r1*.955);c.quadraticCurveTo(R+Math.cos(m)*r1*(1.045+da*da*.1),R+Math.sin(m)*r1*(1.045+da*da*.1),R+Math.cos(a0+p1)*r1*.955,R+Math.sin(a0+p1)*r1*.955);c.closePath();c.clip();c.translate(R+Math.cos(m)*rm,R+Math.sin(m)*rm);c.rotate(m+Math.PI/2);c.filter="brightness(1.6) saturate(1.5)";c.drawImage(storyImg,(k%15)*112,(k/15|0)*112,112,112,-s/2,-s/2,s,s);c.filter="none";c.globalCompositeOperation="overlay";c.globalAlpha=.7;c.fillStyle=J[(k*3+r)%7];c.fillRect(-s,-s,s*2,s*2);c.restore()}})}

/* the little windows in the row below are the same glass */
[imgs[0],imgs[1],imgs[2],imgs[4],rc,null].forEach((im,k)=>{const c=document.createElement("canvas");c.width=54;c.height=100;const x=c.getContext("2d");
 if(im===rc)x.drawImage(rc,S*.23,0,S*.54,S,0,0,54,100);else if(im)x.drawImage(im,0,0,54,100);else{const g=x.createRadialGradient(27,50,2,27,54,58);g.addColorStop(0,"#fff3c9");g.addColorStop(.22,"#ffb84a");g.addColorStop(.6,"#a2410f");g.addColorStop(1,"#2a0d10");x.fillStyle=g;x.fillRect(0,0,54,100);x.fillStyle="#f6e7c8";x.fillRect(21,62,12,38)}
 links[k].firstElementChild.append(c)});

const cv=$("gl"),rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});rd.setClearColor(0x05060c);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.1,160),mob=()=>innerWidth<=820||innerHeight<=500;
const tex=(c)=>{const t=new THREE.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.flipY=false;return t};
const U={uA:{value:tex(ac)},uR:{value:tex(rc)},uL:{value:new THREE.Vector3(1,.8,0).normalize()},uAvg:{value:avg},uCam:{value:new THREE.Vector3()},uT:{value:0},uAltar:{value:0},uSun:{value:1}};
const COMMON=`
uniform sampler2D uA,uR;uniform vec3 uL,uCam;uniform vec3 uAvg[8];uniform float uT,uAltar,uSun;
const float B=${B.toFixed(1)},NB=${NB.toFixed(1)},XW=${XW.toFixed(2)},WB=${WB.toFixed(2)},WH=${WH.toFixed(2)},WW=${WW.toFixed(2)},ZE=${END.toFixed(1)};
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float lancet(vec2 q,float s){ // q.x -0.5..0.5, q.y 0..1 in window units
  float hs=1.-.866*WW/WH;float y=(q.y-hs)*WH/WW;float d=.5-abs(q.x);
  if(y>0.)d=1.-length(vec2(abs(q.x)+.5,y));
  return smoothstep(0.,s,d)*smoothstep(0.,s*.5,q.y);}
vec3 cell(float b,vec2 q,float lod){float c=mod(b,8.);vec2 uv=vec2(clamp(q.x+.5,.03,.97),clamp(1.-q.y,.02,.98));
  return textureLod(uA,vec2((mod(c,4.)+uv.x)/4.,(floor(c/4.)+uv.y)/2.),lod).rgb;}
vec3 beam(vec3 P,float lod,float soft){ // where does the sun ray through P cross the right-hand windows
  float t=(XW-P.x)/uL.x;vec3 W=P+uL*t;float z=-W.z/B,b=floor(z);if(b<-1.||b>NB||t<0.)return vec3(0.);
  vec2 q=vec2((z-b-.5)*B/WW,(W.y-WB)/WH);if(abs(q.x)>.5||q.y<0.||q.y>1.)return vec3(0.);
  return cell(b,q,lod)*lancet(q,soft);}
vec3 fogc(vec3 c,float d){return mix(vec3(.028,.032,.068),c,exp(-d*.0165));}
vec3 tone(vec3 c){c*=1.12;return pow(clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.),vec3(.88));}
`;
const VS=`varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;vN=normalize(mat3(modelMatrix)*n);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const LIT=`
vec3 light(vec3 P,vec3 N){vec3 L=vec3(.03,.034,.06);float bz=floor(-P.z/B);
  for(int i=-1;i<=1;i++)for(int s=0;s<2;s++){float b=bz+float(i);if(b<-1.||b>NB)continue;vec3 C=vec3(s==0?XW:-XW,WB+WH*.5,-(b+.5)*B);vec3 d=C-P;float r2=dot(d,d);
    L+=uAvg[int(mod(b,8.))]*(s==0?1.5:.75)*(.35+.65*max(dot(N,d/sqrt(r2)),0.))*3.4/(6.+r2);}
  vec3 dr=vec3(0.,11.,ZE)-P;L+=vec3(1.,.72,.5)*(.4+.6*max(dot(N,normalize(dr)),0.))*26./(60.+dot(dr,dr));
  vec3 da=vec3(0.,2.6,ZE+5.5)-P;float fl=.92+.08*sin(uT*9.)*sin(uT*5.3);L+=vec3(1.,.58,.2)*uAltar*fl*(.3+.7*max(dot(N,normalize(da)),0.))*9./(5.+dot(da,da));
  vec3 dc=uCam-P;L+=vec3(1.,.66,.36)*(.25+.75*max(dot(N,normalize(dc)),0.))*2.2/(9.+dot(dc,dc));
  return L;}`;
const stone=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:VS,fragmentShader:COMMON+LIT+`
varying vec3 vP,vN;varying vec2 vU;void main(){vec3 P=vec3(vP.x,abs(vP.y),vP.z);vec3 N=normalize(gl_FrontFacing?vN:-vN);if(vP.y<0.)N.y*=-1.;
  vec2 q=abs(N.x)>.6?P.zy:(abs(N.z)>.6?P.xy:vec2(P.x+P.z,P.y));vec2 br=vec2(q.x/1.55+floor(q.y/.82)*.5,q.y/.82),f=fract(br);
  float jt=smoothstep(0.,.025,min(f.x,1.-f.x))*smoothstep(0.,.05,min(f.y,1.-f.y));float n=ns(q*1.7)*.5+ns(q*6.)*.3+ns(q*19.)*.2;
  vec3 a=mix(vec3(.5,.44,.37),vec3(.78,.7,.59),n)*(.86+.22*h1(floor(br)))*mix(.55,1.,jt);
  vec3 sun=beam(P+N*.02,2.2,.05)*max(dot(N,uL),0.)*4.6*uSun;
  vec3 c=a*(light(P,N)*1.5+sun);gl_FragColor=vec4(tone(fogc(c,distance(uCam,vP))),1.);}`});
const glass=new THREE.ShaderMaterial({uniforms:{...U,uS:{value:1}},side:THREE.DoubleSide,vertexShader:VS,fragmentShader:COMMON+`
varying vec3 vP,vN;varying vec2 vU;uniform float uS;void main(){float b=floor(-vP.z/B);vec3 c=cell(b,vec2(vU.x-.5,vU.y),0.);float s=step(0.,vP.x);
  c=pow(c,vec3(1.35));c*=mix(.62,1.12,s)*(1.+.3*smoothstep(.6,0.,length(vec2(vU.x-.5,vU.y-.62))));
  float bar=smoothstep(.0,.006,abs(fract(vU.y*5.)-.5)/5.);c*=mix(.1,1.,bar);gl_FragColor=vec4(tone(fogc(c,distance(uCam,vP)*.35)),1.);}`});
const roseM=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:VS,fragmentShader:COMMON+`
varying vec3 vP,vN;varying vec2 vU;void main(){vec3 c=texture2D(uR,vec2(vU.x,1.-vU.y)).rgb;c=pow(c,vec3(1.3))*1.15;gl_FragColor=vec4(tone(fogc(c,distance(uCam,vP)*.3)),1.);}`});
const floorM=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:true,vertexShader:VS,fragmentShader:COMMON+LIT+`
varying vec3 vP,vN;varying vec2 vU;void main(){vec3 P=vP;vec2 t=P.xz/1.6,f=fract(t);float jt=smoothstep(0.,.02,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));float ck=mod(floor(t.x)+floor(t.y),2.);
  float n=ns(P.xz*2.)*.6+ns(P.xz*9.)*.4;vec3 a=mix(vec3(.24,.22,.22),vec3(.44,.4,.36),ck*.6+n*.4)*mix(.5,1.,jt);
  vec3 sun=beam(P,1.6,.03)*uL.y*9.*uSun;vec3 V=normalize(uCam-P);float fr=pow(1.-max(V.y,0.),3.);
  vec3 c=a*(light(P,vec3(0.,1.,0.))*1.5+sun);gl_FragColor=vec4(tone(fogc(c,distance(uCam,P))),mix(.86,.5,fr)*(.9+.1*jt));}`});

/* geometry */
const lan=new THREE.Shape();{const w=WW/2,hs=WH-.866*WW;lan.moveTo(-w,0);lan.lineTo(w,0);lan.lineTo(w,hs);lan.absarc(-w,hs,WW,0,Math.PI/3,false);lan.absarc(w,hs,WW,Math.PI*2/3,Math.PI,false);lan.lineTo(-w,0)}
const lanG=new THREE.ShapeGeometry(lan,14);{const p=lanG.attributes.position,u=lanG.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/WW+.5,p.getY(i)/WH)}
const wall=new THREE.Shape([[-B/2,0],[B/2,0],[B/2,SPR],[-B/2,SPR]].map(a=>new THREE.Vector2(...a)));wall.holes.push(new THREE.Path(lan.getPoints(14).map(p=>new THREE.Vector2(p.x*1.04,p.y*1.015+WB-.06))));
const R=10.6,arch=x=>SPR+Math.sqrt(Math.max(0,R*R-(Math.abs(x)+R-XW)**2));
const inst=(g,m,ms)=>{const k=new THREE.InstancedMesh(g,m,ms.length);ms.forEach((x,i)=>k.setMatrixAt(i,x));k.frustumCulled=false;return k};
const M=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sx,sy,sz));
const tube=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),34,r,7);
const zs=[...Array(NB+2)].map((_,k)=>-k*B+B),span=[...Array(25)].map((_,i)=>-XW+2*XW*i/24);
function build(){const g=new THREE.Group(),wm=[],gm=[],fr=[];
 for(let k=-1;k<NB+1;k++)for(const s of[1,-1]){const z=-(k+.5)*B,ry=s>0?-Math.PI/2:Math.PI/2;wm.push(M(s*XW,0,z,ry));{gm.push(M(s*(XW+.28),WB,z,ry));fr.push(M(s*(XW-.04),WB-.02,z,ry))}}
 g.add(inst(new THREE.ShapeGeometry(wall,14),stone,wm),inst(lanG,glass,gm));
 g.add(inst(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lan.getSpacedPoints(70).map(p=>new THREE.Vector3(p.x*1.04,p.y*1.015,0)),true),110,.17,6,true),stone,fr));
 const pm=[],sm=[];for(const z of zs)for(const s of[1,-1]){pm.push(M(s*(XW-.25),SPR/2,z));for(const[a,b]of[[-.62,0],[-.3,.5],[-.3,-.5]])sm.push(M(s*(XW-.25)+s*a,SPR/2,z+b))}
 g.add(inst(new THREE.CylinderGeometry(.6,.66,SPR,14),stone,pm),inst(new THREE.CylinderGeometry(.17,.17,SPR,8),stone,sm));
 const cap=[];for(const z of zs)for(const s of[1,-1]){cap.push(M(s*(XW-.5),SPR,z,0,1.2,.5,1.5),M(s*(XW-.5),.3,z,0,1.35,.6,1.7))}g.add(inst(new THREE.CylinderGeometry(.82,.7,1,10),stone,cap));
 const ring=tube(span.map(x=>new THREE.Vector3(x,arch(x)-.12,0)),.3);g.add(inst(ring,stone,zs.map(z=>M(0,0,z))));
 const d1=tube(span.map(x=>new THREE.Vector3(x,arch(x)-.06,x/XW*B/2)),.16),mids=zs.slice(0,-1).map(z=>z-B/2);g.add(inst(d1,stone,[...mids.map(z=>M(0,0,z)),...mids.map(z=>M(0,0,z,Math.PI))]));
 const vg=new THREE.PlaneGeometry(1,1,36,1),vp=vg.attributes.position;for(let i=0;i<vp.count;i++){const x=vp.getX(i)*2*XW,z=vp.getY(i)>0?B:END-2;vp.setXYZ(i,x,arch(x),z)}vg.computeVertexNormals();g.add(new THREE.Mesh(vg,stone));
 const ew=new THREE.Shape();ew.moveTo(-XW,0);ew.lineTo(XW,0);ew.lineTo(XW,SPR);span.slice().reverse().forEach(x=>ew.lineTo(x,arch(x)));const hole=new THREE.Path();hole.absarc(0,12.2,5.5,0,Math.PI*2,true);ew.holes.push(hole);
 const e=new THREE.Mesh(new THREE.ShapeGeometry(ew,48),stone);e.position.z=END;g.add(e);const ro=new THREE.Mesh(new THREE.CircleGeometry(5.5,72),roseM);ro.position.set(0,12.2,END-.3);g.add(ro);const rt=new THREE.Mesh(new THREE.TorusGeometry(5.6,.3,8,90),stone);rt.position.set(0,12.2,END+.05);g.add(rt);
 [[7,.5,6],[5.6,1,4.4],[4.2,1.5,2.8]].forEach(([w,h,d])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),stone);b.position.set(0,h/2,END+3.2);g.add(b)});return g}
const main=build(),mir=build();mir.scale.y=-1;sc.add(main,mir);
const fl=new THREE.Mesh(new THREE.PlaneGeometry(XW*2,B*NB+B+9),floorM);fl.rotation.x=-Math.PI/2;fl.position.z=END/2+B/2;fl.renderOrder=1;sc.add(fl);

/* the air itself: thin slices of every sunny window, pushed along the ray */
const SL=mob()?16:34,sg=new THREE.InstancedBufferGeometry();sg.index=lanG.index;sg.setAttribute("position",lanG.attributes.position);sg.setAttribute("uv",lanG.attributes.uv);{const a=new Float32Array(SL*(NB+1)*2);let k=0;for(let b=0;b<=NB;b++)for(let i=0;i<SL;i++){a[k++]=b;a[k++]=(i+.5)/SL}sg.setAttribute("aI",new THREE.InstancedBufferAttribute(a,2));sg.instanceCount=SL*(NB+1)}
const shaft=new THREE.Mesh(sg,new THREE.ShaderMaterial({uniforms:{...U,uN:{value:SL}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:`attribute vec2 aI;uniform vec3 uL;varying vec2 vU;varying vec2 vI;varying vec3 vP;void main(){vU=uv;vI=aI;float len=17.5;vec3 p=vec3(${XW.toFixed(2)},position.y+${WB.toFixed(2)},-(aI.x+.5)*${B.toFixed(1)}+position.x*-1.)-uL*len*aI.y;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:COMMON+`varying vec2 vU,vI;varying vec3 vP;uniform float uN;void main(){if(vP.y<0.||vP.x<-XW)discard;vec2 q=vec2(.5-vU.x,vU.y);vec3 c=cell(vI.x,q,3.2+vI.y*2.);float n=.55+.75*ns(vec2(vP.z*.35+uT*.05,vP.y*.5-uT*.03));
 float a=lancet(q,.22)*(1.-vI.y*.72)*n*exp(-distance(uCam,vP)*.012)*smoothstep(1.2,5.,distance(uCam,vP));gl_FragColor=vec4(c*c*1.5,a*5.2/uN*uSun);}`}));shaft.frustumCulled=false;shaft.renderOrder=2;sc.add(shaft);

/* dust, visible only where a beam passes */
const ND=mob()?500:1300,dg=new THREE.BufferGeometry();{const p=new Float32Array(ND*3),r=new Float32Array(ND);for(let i=0;i<ND;i++){p[i*3]=(Math.random()*2-1)*XW*.95;p[i*3+1]=Math.random()*11;p[i*3+2]=-Math.random()*B*NB;r[i]=Math.random()}dg.setAttribute("position",new THREE.BufferAttribute(p,3));dg.setAttribute("aR",new THREE.BufferAttribute(r,1))}
const dust=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:{...U,uPx:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:COMMON+`attribute float aR;uniform float uPx;varying vec3 vC;void main(){vec3 p=position;p.y=mod(p.y+uT*.12*(aR-.3),11.);p.x+=sin(uT*.2+aR*40.)*.5;p.z+=cos(uT*.16+aR*70.)*.5;vC=beam(p,3.,.1)*(.6+.4*sin(uT*1.6+aR*90.))+vec3(.02);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=uPx*(14.+26.*aR)/-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC+vC*vC,smoothstep(.5,.05,d)*.8);}`}));dust.frustumCulled=false;dust.renderOrder=3;sc.add(dust);

/* candles on the altar steps: cut-out photographs that turn towards the visitor. [x from the middle, height] of every wick, in parts of its picture */
const WICK=[[-.013,.715],[.022,.506],[-.008,.621],[-.052,.918],[.03,.762],[-.001,.619],[-.035,.893],[-.01,.48]],CW=.43,cs=[];
/* rows from the back to the front: top of the step, its front edge (from the middle of the altar), how many, how wide */
[[1.5,1.4,8,3.5],[1,2.2,11,4.95],[.5,3,14,6.4]].forEach(([y,edge,n,w],r)=>{for(let i=0;i<n;i++){const k=(i*3+r*5+(i>>2))%8,s=.94+.12*Math.abs(Math.sin(i*2.3+r)),fx=(i+r)%2?1:-1;
 cs.push({x:(i/(n-1)-.5)*w+Math.sin(i*5.1+r*2)*.03,y,z:END+3.2+edge-.1-.16*Math.abs(Math.sin(i*1.9+r*1.3)),k,s,fx,wx:WICK[k][0]*fx*CW*s,wy:WICK[k][1]*CW*2*s})}});
const lit=new Float32Array(cs.length),la=new THREE.InstancedBufferAttribute(lit,1),ia=(n,fn)=>new THREE.InstancedBufferAttribute(new Float32Array(cs.flatMap(fn)),n);
const cg=new THREE.InstancedBufferGeometry();{const q=new THREE.PlaneGeometry(1,1);cg.index=q.index;cg.setAttribute("position",q.attributes.position);cg.setAttribute("uv",q.attributes.uv);cg.setAttribute("iP",ia(3,c=>[c.x,c.y,c.z]));cg.setAttribute("iK",ia(3,c=>[c.k,c.s,c.fx]));cg.setAttribute("iW",ia(2,c=>[c.wx,c.wy]));cg.setAttribute("aL",la);cg.instanceCount=cs.length}
const CU={...U,uC:{value:tex(candleImg)},uF:{value:tex(flameImg)}},CA=`attribute vec3 iP,iK;attribute vec2 iW;attribute float aL;varying vec3 vP;varying vec2 vU,vQ;varying float vL,vS;
vec3 side(){return normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));}`;
const cmesh=(o,order)=>{const m=new THREE.Mesh(cg,new THREE.ShaderMaterial({uniforms:CU,transparent:true,depthWrite:false,...o}));m.frustumCulled=false;m.renderOrder=order;sc.add(m)};
/* under each candle: its shadow on the stone and, when lit, the warm light around it */
cmesh({blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:CA+`void main(){vL=aL;vQ=position.xy*2.;vP=iP+vec3(position.x*1.1,.006,-.19+position.y*1.1);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:COMMON+`varying vec3 vP;varying vec2 vQ;varying float vL;void main(){if(vP.z>ZE+3.2+(vP.y<.9?3.:vP.y<1.4?2.2:1.4))discard;float r=length(vQ);float s=smoothstep(.72,.3,r)*.66;float g=exp(-r*r*5.)*smoothstep(1.,.7,r)*vL*(.9+.1*sin(uT*9.+vP.y*7.));gl_FragColor=vec4(vec3(1.,.5,.16)*g*.34,s);}`},1.1);
cmesh({depthWrite:true,vertexShader:CA+`void main(){vL=aL;vS=iW.y;float w=${CW}*iK.y;vU=vec2((iK.x+.5+(uv.x-.5)*iK.z)/8.,1.-uv.y);vQ=vec2(position.x*w-iW.x,uv.y*w*2.);vP=iP+side()*position.x*w+vec3(0.,uv.y*w*2.-.004,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:COMMON+LIT+`uniform sampler2D uC;varying vec3 vP;varying vec2 vU,vQ;varying float vL,vS;void main(){vec4 t=texture2D(uC,vU);if(t.a<.15)discard;float wx=smoothstep(.42,.72,t.r),d=vS-vQ.y;vec3 a=mix(pow(t.rgb,vec3(1.05))*1.35,mix(pow(t.rgb,vec3(1.25)),dot(t.rgb,vec3(.45,.45,.1))*vec3(1.06,.97,.82),.5),wx);
  float fl=.93+.07*sin(uT*9.+vP.z*9.+floor(vS*90.));vec3 c=a*(light(vP,normalize(vec3(uCam.x-vP.x,0.,uCam.z-vP.z)))*1.25+vec3(.05,.045,.05))*mix(.75,1.,smoothstep(0.,.13,vQ.y));
  c+=a*vec3(1.,.6,.24)*vL*fl*(2.3*exp(-max(d,0.)*7.)*wx+.35);gl_FragColor=vec4(tone(fogc(c,distance(uCam,vP))),t.a);}`},1.2);
/* the flame, a photograph too: it sways from the wick up */
cmesh({blending:THREE.AdditiveBlending,vertexShader:CA+`void main(){vL=aL;vS=iP.x*31.+iP.y*17.;vQ=position.xy*1.2;vP=iP+vec3(0.,iW.y-.004,.02)+side()*(iW.x+vQ.x)+vec3(0.,vQ.y+.08,0.);vQ.y+=.08;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);if(aL<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`uniform sampler2D uF;uniform float uT;varying vec2 vQ;varying float vL,vS;void main(){float w=sin(uT*7.+vS)*.5+sin(uT*11.3+vS*1.7)*.5,h=.235*(1.+.07*w)*(.35+.65*vL);vec2 q=vec2(vQ.x/(.14*(.6+.4*vL)),(vQ.y+.026)/h);q.x+=(sin(uT*2.3+vS)*.1+w*.05)*q.y*q.y;
  vec3 c=vec3(0.);if(abs(q.x)<.5&&q.y>0.&&q.y<1.)c=texture2D(uF,vec2(q.x+.5,1.-q.y)).rgb*1.25;vec2 g=vQ-vec2(0.,.08);float r=length(g);c+=vec3(1.,.5,.15)*(exp(-r*r*55.)*.36+exp(-r*r*14.)*.1)*smoothstep(.6,.4,r)*(1.+.08*w);gl_FragColor=vec4(c,vL);}`},4);
/* the next candle to light is always one the visitor can see, also on a narrow phone */
const far=c=>innerWidth<innerHeight&&Math.abs(c.x)>2,queue=cs.map((_,i)=>i).sort((a,b)=>far(cs[a])-far(cs[b])||Math.sin(a*91.7)-Math.sin(b*91.7));let nl=0,tAlt=.22;const tg=new Float32Array(cs.length);const light=n=>{while(n--&&nl<queue.length)tg[queue[nl++]]=1;tAlt=.22+nl*.06};light(7+pend);lightOne=light;
/* the walk */
const K=[{p:[0,3.4,10],l:[0,8.2,-40],s:[0,0]},{p:[-4.6,3.1,-9.2],l:[7.6,6.5,-13.4],s:[.2,0]},{p:[4.6,3.1,-17.2],l:[-7.6,6.5,-21.4],s:[-.2,0]},{p:[-4.6,3.1,-33.2],l:[7.6,6.5,-37.4],s:[.2,0]},{p:[0,5.2,-41],l:[0,10.4,END],s:[0,0]},{p:[0,2.9,END+13.5],l:[0,4.2,END],s:[0,.1]}];

let W,H,q=1,cur=null,mx=0,my=0,sx=0,sy=0,last=0,slow=0,nf=0;const lerp=(a,b,t)=>a+(b-a)*t;
function size(){W=innerWidth;H=innerHeight;rd.setPixelRatio(Math.min(devicePixelRatio||1,mob()?1.4:1.6)*q);rd.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<1?76:56;cam.updateProjectionMatrix();dust.material.uniforms.uPx.value=H/900*rd.getPixelRatio()}size();addEventListener("resize",size);
addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){mx=e.clientX/W*2-1;my=e.clientY/H*2-1}});
cv.addEventListener("webglcontextlost",()=>{draw=null;cv.classList.remove("on")});
draw=ms=>{if(scrollY>stops[LAST]+440)return;const dt=Math.min(100,ms-last||16.7),t=RM?0:ms/1000;last=ms;
 /* weaker phones: draw fewer pixels until it runs smoothly */
 if(dt<100){slow+=dt;if(++nf===45){if(slow/nf>25&&q>.5){q*=.8;size()}slow=nf=0}}
 const p=Math.min(f,5),i=Math.min(4,Math.floor(p)),u=ez(cl((p-i-.14)/.72)),g=(k,j)=>lerp(K[i][k][j],K[i+1][k][j],u),port=W/H<1;
 const want=[g("p",0)*(port?.5:1),g("p",1),g("p",2),g("l",0),g("l",1),g("l",2),port?0:g("s",0),port?(i>=4?lerp(.17,.24,u):.17):g("s",1)];if(!cur)cur=want.slice();settle=0;const e=RM?1:1-Math.pow(.9,dt/16.7);want.forEach((v,j)=>{const d=v-cur[j];settle=Math.max(settle,Math.abs(d)/10);cur[j]+=d*e});
 sx+=(mx-sx)*.04;sy+=(my-sy)*.04;cam.position.set(cur[0]+sx*.35,cur[1]+Math.sin(t*.8)*.03-sy*.2,cur[2]);cam.lookAt(cur[3]+sx*.8,cur[4]-sy*.5,cur[5]);cam.setViewOffset(W,H,-cur[6]*W,cur[7]*H,W,H);
 U.uL.value.set(1,.8-sy*.18,.16+sx*.42+Math.sin(t*.05)*.06).normalize();U.uT.value=t;U.uCam.value.copy(cam.position);U.uSun.value=.94+.06*Math.sin(t*.31);U.uAltar.value+=(tAlt-U.uAltar.value)*.05;
 let ch=false;for(let k=0;k<lit.length;k++){const d=tg[k]-lit[k];if(Math.abs(d)>.002){lit[k]+=d*.07;ch=true}}if(ch)la.needsUpdate=true;
 rd.render(sc,cam);if(!ready){ready=true;cv.classList.add("on")}};
})().catch(e=>{console.warn("The 3D nave could not start, the picture stays:",e&&e.message);draw=null;$("gl").classList.remove("on");ready=true;settle=0});
