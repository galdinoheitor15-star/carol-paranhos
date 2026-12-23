import Lenis from '../vendor/lenis.mjs'
import {TEMAS} from './dados.js'
import {aquece} from './aquece.js'
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)]
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,mqCel=matchMedia('(max-width:820px) and (orientation:portrait)')
const {gsap,ScrollTrigger}=window;gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})
let lenis=null;if(!calmo){lenis=new Lenis({lerp:.1,anchors:false});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
export const rola=y=>lenis?lenis.scrollTo(y,{duration:1.5,easing:t=>1-Math.pow(1-t,4)}):scrollTo(0,y)
export const topoDe=e=>e.getBoundingClientRect().top+scrollY
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const el=document.getElementById(a.getAttribute('href').slice(1));if(!el)return;e.preventDefault()
  rola(el.id==='inicio'?0:topoDe(el)+(el.id==='historia'&&!calmo?innerHeight*.35:0));if(a.classList.contains('pular')){el.tabIndex=-1;el.focus({preventScroll:true})}})

/* topo: claro sobre o céu, branco no resto, some ao descer */
const topo=$('.topo'),abre=$('.abre'),vida=$('.vida');let ya=scrollY
const pinta=()=>{const y=scrollY,f=abre.offsetHeight-innerHeight*(calmo?.2:1.35);topo.classList.toggle('claro',y<f);if(Math.abs(y-ya)>5){topo.classList.toggle('sobe',y>ya&&y>f+80);ya=y}};addEventListener('scroll',pinta,{passive:true});pinta();topo.addEventListener('focusin',()=>topo.classList.remove('sobe'))
const risca=(s,o={})=>gsap.fromTo($$('[pathLength]',s),{strokeDashoffset:1000},{strokeDashoffset:0,duration:1.3,ease:'power2.inOut',stagger:.35,...o})

if(!calmo){
  /* abertura */
  const sol=$('.sol'),luz=$('.luz',sol),ela=$('.ela'),h1=$('h1')
  const en=gsap.timeline({defaults:{ease:'power3.out'}})
  en.from(luz,{scale:.2,opacity:0,duration:1.2},.1).from('.halo',{scale:.3,opacity:0,duration:2},.2).add(risca(sol),.55)
    .from('.ela img',{xPercent:-34,yPercent:4,opacity:0,duration:1.7,ease:'expo.out'},.35)
    .from($$('span',h1),{yPercent:38,opacity:0,duration:1.2,stagger:.13},.55).from($('.intro').children,{y:26,opacity:0,duration:.9,stagger:.12},1.15)
  // passada: sobe e desce curto, como em corrida lenta
  gsap.to('.ela img',{y:-9,duration:.46,ease:'sine.inOut',yoyo:true,repeat:-1});gsap.to('.halo',{scale:1.1,duration:2.6,ease:'sine.inOut',yoyo:true,repeat:-1,delay:2.4})
  // a luz cresce como recorte de um branco liso: não repinta sombra nem perde nitidez
  const clarao=$('.clarao'),abertura={k:0},abreLuz=()=>{const k=abertura.k,r=sol.offsetWidth/2,R=Math.hypot(innerWidth,innerHeight)/2*1.05,x=sol.offsetLeft+r+gsap.getProperty(sol,'x'),y=sol.offsetTop+r+gsap.getProperty(sol,'y');clarao.style.visibility=k>.0005?'visible':'hidden';clarao.style.clipPath=k>=1?'none':`circle(${(r*.98+(R-r)*k).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`}
  const t1=gsap.timeline({scrollTrigger:{trigger:abre,start:'top top',end:'bottom bottom',scrub:.4,invalidateOnRefresh:true}})
  t1.to('.ceu img',{xPercent:-2.6,scale:1.12,duration:1,ease:'none'},0).to(h1,{xPercent:mqCel.matches?0:-7,yPercent:-10,duration:.7,ease:'none'},0)
    .to(ela,{x:()=>innerWidth*(mqCel.matches?.16:.1),scale:1.12,duration:1,ease:'none'},0).to('.intro',{opacity:0,y:-40,duration:.22},.05)
    .to($('svg',sol),{opacity:0,duration:.12},.34).to(sol,{x:()=>innerWidth/2-(sol.offsetLeft+sol.offsetWidth/2),y:()=>innerHeight/2-(sol.offsetTop+sol.offsetHeight/2),duration:.55,ease:'power2.inOut'},.3)
    .to('.halo',{opacity:0,duration:.2},.5).to(abertura,{k:1,duration:.6,ease:'power3.in',onUpdate:abreLuz},.34)
  gsap.set(sol,{zIndex:3})
  if(matchMedia('(pointer:fine)').matches){const px=gsap.quickTo('.ceu',  'x',{duration:1,ease:'power3'}),ex=gsap.quickTo('.ela img','x',{duration:.9,ease:'power3'});$('.abre').addEventListener('pointermove',e=>{const k=e.clientX/innerWidth-.5;px(k*-22);ex(k*20)})}

  /* história */
  const P=$('.vida .palco'),disco=$('.disco'),anel=$('.anel'),cheio=$('.cheio'),caps=$$('.cap'),mid=[...disco.children],vid=$('video',disco)
  const geo=()=>{const W=innerWidth,H=P.offsetHeight,c=mqCel.matches,d=c?Math.min(W*.8,H*.46):Math.min(H*.7,W*.42),y=c?72+d/2+H*.02:H*.52;return{W,H,c,d,y,x:c?[W*.5,W*.44,W*.56]:[W-d*.5-W*.07,d*.5+W*.07,W-d*.5-W*.07]}}
  let tl;const monta=()=>{tl?.scrollTrigger.kill();tl?.kill();gsap.set([disco,anel,cheio,...caps,...mid],{clearProps:'all'})
    const g=geo(),px=k=>g.x[k]-g.d/2,py=g.y-g.d/2,cy=g.c?0:'-50%';P.style.setProperty('--d',g.d+'px')
    gsap.set([disco,anel],{x:px(0),y:py});gsap.set(caps,{yPercent:g.c?0:-50,y:50,autoAlpha:0});gsap.set(mid.slice(1),{clipPath:'circle(.06% at 50% 50%)'});gsap.set(cheio,{clipPath:`circle(.4px at ${g.x[2]}px ${g.y}px)`})
    tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:vida,start:'top 45%',end:'bottom bottom',scrub:.5}})
    const entra=(k,t)=>tl.to(caps[k],{autoAlpha:1,y:0,duration:.34,ease:'power2.out'},t),sai=(k,t)=>tl.to(caps[k],{autoAlpha:0,y:-50,duration:.26,ease:'power2.in'},t)
    tl.fromTo(disco,{scale:.0},{scale:1,duration:.55,ease:'power2.out'},0).fromTo(anel,{scale:1.7,opacity:0},{scale:1.07,opacity:1,duration:.6,ease:'power2.out'},0).fromTo($('circle',anel),{strokeDashoffset:1000},{strokeDashoffset:220,duration:.7},0);entra(0,.25)
    ;[1,2].forEach(k=>{const t=k*1.15;sai(k-1,t-.2);tl.to([disco,anel],{x:px(k),duration:.62},t).to(anel,{rotation:k*200,duration:.62},t).to(mid[k],{clipPath:'circle(71% at 50% 50%)',duration:.5},t+.08);entra(k,t+.34)})
    sai(2,3.15);tl.to(anel,{scale:3.4,opacity:0,duration:.6},3.3).to(cheio,{clipPath:`circle(${Math.hypot(g.W,g.H)}px at ${g.x[2]}px ${g.y}px)`,duration:.95,ease:'power2.in'},3.25).fromTo($('img',cheio),{scale:1.22},{scale:1,duration:1.5,ease:'power1.out'},3.25);entra(3,3.95);tl.to({},{duration:.35})}
  monta();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;monta();ScrollTrigger.refresh()}})
  new IntersectionObserver(e=>e.at(-1).isIntersecting?vid.play().catch(()=>{}):vid.pause()).observe(vida)

  /* títulos, fecho */
  $$('.cuidado>h2,.cab h2,.onde h2,.frase').forEach(h=>gsap.from(h,{y:60,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 86%'}}))
  ScrollTrigger.create({trigger:'.grande',start:'top 78%',once:true,onEnter:()=>gsap.timeline().to('.grande .c',{strokeDashoffset:0,duration:1.15,ease:'sine.inOut'}).to('.grande .p',{strokeDashoffset:0,duration:1.05,ease:'sine.inOut'},.55)});gsap.set($$('.grande [pathLength]'),{strokeDashoffset:1000})
}else{$$('.disco>*').slice(1).forEach(x=>x.remove())}

/* prato que gira */
const gira=$('#gira'),nomes=$('#nomes'),roda=$('#roda'),N=TEMAS.length,passo=360/N,est={r:0};let atual=0
const bts=TEMAS.map((t,k)=>{const b=document.createElement('button');b.textContent=t.nome;b.onclick=()=>{if(!arrastou)vai(k)};nomes.append(b);return b})
const poeNomes=()=>{const R=gira.offsetWidth/2+34;bts.forEach((b,k)=>b.style.transform=`rotate(${k*passo}deg) translateY(${-R}px)`)}
const desenha=()=>gira.style.transform=`rotate(${est.r}deg)`
function mostra(k,anima=true){k=((k%N)+N)%N;if(k===atual&&$('#c-nome').textContent)return;atual=k;bts.forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',i===k)});const F=[$('#c-nome'),$('#c-texto')];F[0].textContent=TEMAS[k].nome;F[1].textContent=TEMAS[k].texto;if(anima&&!calmo)gsap.fromTo(F,{y:16,opacity:0},{y:0,opacity:1,duration:.5,ease:'power3.out',stagger:.05,overwrite:true})}
function vai(k){const alvo=-k*passo;let d=((alvo-est.r)%360+540)%360-180;mostra(k);calmo?(est.r+=d,desenha()):gsap.to(est,{r:est.r+d,duration:1,ease:'back.out(1.15)',onUpdate:desenha,overwrite:true})}
let g0=null,arrastou=false;const ang=e=>{const r=roda.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+gira.offsetTop+gira.offsetHeight/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
roda.addEventListener('pointerdown',e=>{gsap.killTweensOf(est);g0={a:ang(e),r:est.r,v:0,t:e.timeStamp};arrastou=false})
addEventListener('pointermove',e=>{if(!g0)return;const d=((ang(e)-g0.a)%360+540)%360-180,n=g0.r+d;if(Math.abs(d)>1.6)arrastou=true;const dt=Math.max(1,e.timeStamp-g0.t);g0.v=g0.v*.6+(n-est.r)/dt*.4;g0.t=e.timeStamp;est.r=n;desenha();mostra(Math.round(-est.r/passo))},{passive:true})
const solta=()=>{if(!g0)return;const v=g0.v;g0=null;if(arrastou)vai(((Math.round(-(est.r+v*170)/passo)%N)+N)%N);setTimeout(()=>arrastou=false,30)};addEventListener('pointerup',solta);addEventListener('pointercancel',solta)
$('#ant').onclick=()=>vai((atual+N-1)%N);$('#prox').onclick=()=>vai((atual+1)%N)
poeNomes();new ResizeObserver(poeNomes).observe(gira);mostra(0,false)
if(!calmo)ScrollTrigger.create({trigger:roda,start:'top 88%',once:true,onEnter:()=>{est.r=-250;gsap.to(est,{r:0,duration:2,ease:'power3.out',onUpdate:desenha})}})
$('#c-ir').addEventListener('click',()=>dispatchEvent(new CustomEvent('tema',{detail:TEMAS[atual].nome})))
if(!calmo&&scrollY<9){
  gsap.globalTimeline.pause()
  aquece([$('.disco'),$('.cheio'),$('.anel'),$('.roda'),$('.clarao'),$('.cap'),$('.fim')],(c,a)=>{
    if(c.matches('.disco')){c.style.cssText='width:320px;height:320px';[...c.children].forEach((x,k)=>{x.style.cssText=`clip-path:circle(${60-k*18}% at 50% 50%)`;if(x.tagName==='VIDEO'){x.muted=true;x.play().catch(()=>{})}})}
    if(c.matches('.cheio'))c.style.clipPath='circle(200px at 60% 50%)'
    if(c.matches('.clarao'))c.style.cssText='visibility:visible;clip-path:circle(90px at 50% 50%)'
    if(c.matches('.anel'))c.style.cssText='width:320px;height:320px;opacity:.8;transform:rotate(20deg) scale(1.1)'
    if(c.matches('.cap'))c.style.cssText='opacity:.5;visibility:visible'
  },[$('.disco')]).finally(()=>gsap.globalTimeline.resume())
}
document.fonts?.ready.then(()=>ScrollTrigger.refresh());addEventListener('altura',()=>ScrollTrigger.refresh())
