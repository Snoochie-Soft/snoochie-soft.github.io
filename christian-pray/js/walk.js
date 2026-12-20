/* Christian Pray Everyday: the walk itself (stops, texts, keys, prayer, candles). js/nave.js draws the 3D nave behind it;
   without WebGL the page walks on over a still picture. Texts come translated from #i18n-js (tools/i18n-pages.mjs). */
const $=s=>document.getElementById(s),RM=matchMedia("(prefers-reduced-motion:reduce)").matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ez=t=>t*t*(3-2*t);
const TR=$("i18n-js")?JSON.parse($("i18n-js").textContent):{},T=(s,o={})=>(TR[s]||s).replace(/\{(\w+)\}/g,(a,k)=>k in o?o[k]:a);
const inMenu=e=>e.target.closest&&e.target.closest(".i18n-dd");
const lenis=RM||!window.Lenis?null:new Lenis({lerp:.075,prevent:n=>n.classList&&n.classList.contains("i18n-dd")});
let ready=false,settle=1,draw=null,lightOne=null,pend=0;window.naveReady=()=>ready&&!glide&&settle<.004;

/* the dark behind the words: tiny ready-made pictures. As full-screen CSS gradients they froze the first walk for up to 0.4 s each */
{const W=96,H=54,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true}),ramp=(t,s)=>{if(t<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(t<=s[i][0])return s[i-1][1]+(s[i][1]-s[i-1][1])*(t-s[i-1][0])/(s[i][0]-s[i-1][0]);return s[s.length-1][1]},
  lin=(deg,s)=>{const a=deg*Math.PI/180,u=Math.sin(a),v=-Math.cos(a),l=W*Math.abs(u)+H*Math.abs(v);return(i,j)=>ramp(((i-W/2)*u+(j-H/2)*v)/l+.5,s)},
  P={left:lin(90,[[0,.9],[.34,.74],[.62,0]]),right:lin(90,[[0,.92],[.5,.84],[.76,0]]),low:lin(22,[[.1,.93],[.34,.5],[.56,0]]),hero:lin(20,[[.12,.95],[.4,.72],[.68,0]]),tall:lin(180,[[0,0],[.22,.84],[1,.92]]),mid:(i,j)=>.9*cl(1-Math.hypot((i/W-.5)/.62,(j/H-.3)/.54))};
  for(const n in P){const d=x.createImageData(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)d.data.set([5,6,12,Math.round(255*P[n](i+.5,j+.5))],(j*W+i)*4);x.putImageData(d,0,0);document.documentElement.style.setProperty("--s-"+n,`url(${c.toDataURL()})`)}}

/* stops: six places in the nave, then the app. f is the position measured in stops, 0 to 6 */
const secs=[...document.querySelectorAll(".st")],cards=secs.map(s=>s.firstElementChild),rail=$("rail"),links=[...rail.querySelectorAll("li a")],names=links.map(a=>a.textContent),LAST=links.length-1;
let stops=[],f=0,from=0,glide=0,tgt=0,acc=0,poke=0,act=0,touch=false,shown=-1,told=-1;
function measure(){stops=secs.map(s=>s.offsetTop).concat($("app").offsetTop);cards.forEach(c=>c.style.setProperty("--t",c.firstElementChild.offsetTop+"px"))}
const toF=y=>{for(let i=0;i<LAST;i++)if(y<stops[i+1])return i+cl((y-stops[i])/(stops[i+1]-stops[i]));return LAST};
const here=()=>glide?tgt:Math.round(f);
function go(k){k=cl(k,0,LAST);const y=stops[k],d=Math.abs(toF(scrollY)-k);tgt=k;acc=0;act=performance.now();
  if(!lenis){scrollTo(0,y);from=k;return}
  if(Math.abs(y-scrollY)<1.5){glide=0;from=k;return}
  glide=Math.sign(y-scrollY);lenis.scrollTo(y,{duration:cl(.5+.8*d,.6,2.8),easing:t=>.5-Math.cos(t*Math.PI)/2,onComplete:()=>{glide=0;from=k}})}
/* a short move in either direction is enough: when the hand rests, the walk carries on to the next stop */
function rest(){const y=lenis&&lenis.isScrolling==="smooth"?lenis.targetScroll:scrollY;if(y>=stops[LAST]-2){from=LAST;return}
  const p=toF(y),m=p-from,s=Math.sign(m);if(Math.abs(y-stops[Math.round(p)])<2){from=Math.round(p);return}
  go(Math.abs(m)<.045?from:Math.abs(m)<1?from+s:s>0?Math.floor(p+.65):Math.ceil(p-.65))}
addEventListener("wheel",e=>{if(e.ctrlKey||inMenu(e))return;poke=act=performance.now();if(!glide)return;e.preventDefault();e.stopImmediatePropagation();acc+=e.deltaY*(e.deltaMode?33:1);
  if(acc*glide>380)go(tgt+glide);else if(acc*glide<-30)go(glide>0?Math.floor(f):Math.ceil(f))},{passive:false,capture:true});
addEventListener("scroll",()=>{if(!glide&&!(lenis&&lenis.isScrolling==="smooth"))poke=performance.now()},{passive:true});
addEventListener("touchstart",()=>{touch=true;glide=0;act=performance.now()},{passive:true});["touchend","touchcancel"].forEach(n=>addEventListener(n,e=>{if(!e.touches.length){touch=false;poke=performance.now()}},{passive:true}));
addEventListener("pointerdown",e=>{if(e.clientX>=document.documentElement.clientWidth){touch=true;glide=0}},true);addEventListener("pointermove",e=>{if(touch&&e.pointerType==="mouse"&&!e.buttons){touch=false;poke=performance.now()}});
addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||inMenu(e))return;const c=here(),inApp=scrollY>=stops[LAST]-2;let k;
  if(e.key==="Home")k=0;else if(inApp&&!glide)return;
  else if(["ArrowDown","ArrowRight","PageDown"].includes(e.key))k=c+1;else if(["ArrowUp","ArrowLeft","PageUp"].includes(e.key))k=c-1;
  else if(e.key===" "&&!e.target.closest("a,button"))k=c+(e.shiftKey?-1:1);else return;
  e.preventDefault();go(k)});
document.addEventListener("click",e=>{const a=e.target.closest("a[href]"),k=a&&a.hash&&a.host===location.host&&a.pathname===location.pathname?links.findIndex(l=>l.hash===a.hash):-1;if(k<0)return;e.preventDefault();go(k);if(k===LAST)$("h6").focus({preventScroll:true})});
$("back").onclick=()=>{const k=here()-1;go(k);if(k<1)$("walkin").focus({preventScroll:true})};
$("next").onclick=()=>{const k=here()+1;go(k);if(k===LAST)$("h6").focus({preventScroll:true})};
$("again").onclick=()=>{go(0);$("walkin").focus({preventScroll:true})};

function walk(ms){if(lenis)lenis.raf(ms);const now=performance.now();f=toF(scrollY);if(!glide&&!touch&&now-poke>140)rest();
  cards.forEach((c,k)=>{const d=f-k,a=1-cl((Math.abs(d)-.3)/.15),off=a<.5;c.style.opacity=a;c.style.visibility=a<.02?"hidden":"visible";if(!RM)c.style.transform=`translateY(${-Math.sign(d)*(1-a)*34}px)`;
    if(c.inert!==off){if(off&&c.contains(document.activeElement))$("next").focus({preventScroll:true});c.inert=off}});
  const n=here(),on=f>.35&&f<LAST-.35;if(rail.classList.contains("on")!==on){rail.classList.toggle("on",on);rail.inert=!on;$("cnt").classList.toggle("on",on)}document.querySelector(".brand").classList.toggle("off",f>.35);document.body.classList.toggle("home",scrollY>stops[LAST]+24);rail.classList.toggle("idle",on&&now-act>6000);
  if(n!==shown){shown=n;links.forEach((l,i)=>{if(i===n){l.setAttribute("aria-current","step");l.classList.add("seen")}else l.removeAttribute("aria-current")});$("cnt").textContent=T("{a} of {b}",{a:n+1,b:LAST+1});$("nn").textContent=n<LAST?T("Next: {name}",{name:names[n+1]}):""}
  if(!glide&&n!==told&&Math.abs(f-n)<.02){if(told>=0)$("where").textContent=T("Stop {a} of {b}: {name}",{a:n+1,b:LAST+1,name:names[n]});told=n;try{history.replaceState(null,"",location.pathname+location.search+(n?links[n].hash:""))}catch(e){}}
  if(!au.paused&&Math.abs(f-2)>.55)au.pause();pray();if(draw)draw(ms);requestAnimationFrame(walk)}

/* Our Father, timed to the recording */
const L=[["Our Father,",1.69],["who art in heaven,",2.97],["hallowed be thy name.",4.51],["Thy kingdom come,",6.5],["thy will be done,",8.19],["on earth, as it is in heaven.",9.2],["Give us this day our daily bread",11.62],["and forgive us our trespasses",13.96],["as we forgive those who trespass against us",16.4],["and lead us not into temptation,",19.21],["but deliver us from evil.",21.34],["Amen.",23.6]];
const au=$("au");let li=-1;$("say").addEventListener("click",()=>au.paused?au.play():au.pause());
["play","pause","ended"].forEach(e=>au.addEventListener(e,()=>{const on=!au.paused&&!au.ended;$("ico").setAttribute("d",on?"M6 4h4v16H6zM14 4h4v16h-4z":"M6 3.5v17l15-8.5z");$("sayt").textContent=T(on?"Pause":"Hear the Our Father")}));
function pray(){if(au.paused&&!au.currentTime)return;let k=0;L.forEach((x,i)=>{if(au.currentTime>=x[1]-.05)k=i});if(k!==li){li=k;$("line").textContent=T(L[k][0])}}
const V=[["Worry","I Peter 5:7. The app has verses for more than 1,100 topics.","Casting all your anxieties on him, because he cares for you."],["Grief","Matthew 5:4. The app has verses for more than 1,100 topics.","Blessed are those who mourn, for they shall be comforted."],["Fear","Psalm 56:3. The app has verses for more than 1,100 topics.","When I am afraid, I put my trust in you."],["Guilt","I John 1:9. The app has verses for more than 1,100 topics.","If we confess our sins, he is faithful and just to forgive us our sins."],["Gratitude","I Thessalonians 5:18. The app has verses for more than 1,100 topics.","Give thanks in all circumstances; for this is the will of God in Christ Jesus for you."]];
function pick(i){[...$("topics").children].forEach((b,k)=>b.setAttribute("aria-pressed",k===i));$("tv").textContent=T(V[i][2]);$("tr").textContent=T(V[i][1]);measure()}
let yours=0;$("lightit").onclick=()=>{lightOne?lightOne(1):pend++;yours++;$("lightit").textContent=T("Light another");$("ct").textContent=yours===1?T("Your candle is lit. Nothing is sent anywhere."):T("Your candles: {n}",{n:yours})};
measure();V.forEach(([n],i)=>{const b=document.createElement("button");b.type="button";b.textContent=T(n);b.onclick=()=>pick(i);$("topics").append(b)});pick(0);
addEventListener("resize",()=>{const k=here();measure();if(!touch&&scrollY<stops[LAST]-2&&!glide)scrollTo(0,stops[k])});document.fonts.ready.then(measure);
rail.inert=true;requestAnimationFrame(()=>{measure();const h=links.findIndex(l=>l.hash===location.hash);if(h>0)scrollTo(0,stops[h]);f=toF(scrollY);from=Math.round(f);links.forEach((l,i)=>{if(i<=from)l.classList.add("seen")});requestAnimationFrame(walk)});
