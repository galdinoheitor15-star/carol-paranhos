// Prévia da agenda. Tudo fica no localStorage: não há servidor, e nenhuma sessão é marcada de verdade.
import {ZAP,ENDERECO,HORAS,DURACAO,DIAS_A_FRENTE,FECHADO,TEMAS} from './dados.js'
import {rola,topoDe} from './site.js'
const $=s=>document.querySelector(s),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,{gsap}=window
const CH='cp-previa',le=()=>{try{return JSON.parse(localStorage.getItem(CH))||{}}catch{return{}}},guarda=()=>{try{localStorage.setItem(CH,JSON.stringify(D))}catch{}}
const D={sessao:null,bloq:[],...le()}
const p2=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,deIso=s=>new Date(s+'T12:00')
const fmt=(s,o)=>deIso(s).toLocaleDateString('pt-BR',o),curto=s=>fmt(s,{weekday:'short'}).replace('.',''),longo=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'})
const DIAS=[];for(let d=new Date(),k=0;DIAS.length<DIAS_A_FRENTE&&k<40;k++){d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1,12);if(d.getDay()%6)DIAS.push(iso(d))}
const fechado=s=>FECHADO.includes(s.slice(5)),chave=(d,h)=>d+'T'+p2(h)
const exemplo=(d,h)=>{let x=7;for(const c of chave(d,h))x=(x*31+c.charCodeAt(0))%9973;return x%10<4}
if(D.sessao&&!DIAS.includes(D.sessao.dia)){D.sessao=null;guarda()}
const minha=(d,h)=>D.sessao&&D.sessao.dia===d&&D.sessao.hora===h,livre=(d,h)=>!fechado(d)&&!exemplo(d,h)&&!D.bloq.includes(chave(d,h))&&!minha(d,h)
const vagas=d=>HORAS.filter(h=>livre(d,h)).length
let dia=DIAS.find(vagas)||DIAS[0],hora=null,remarcando=false

/* paciente */
const form=$('#form'),dias=$('#dias'),horas=$('#horas'),visor=$('#visor'),erro=$('#erro'),tema=$('#tema')
;['Ainda não sei',...TEMAS.map(t=>t.nome)].forEach(t=>tema.add(new Option(t,t)));addEventListener('tema',e=>tema.value=e.detail)
for(let k=0;k<12;k++){const l=document.createElementNS('http://www.w3.org/2000/svg','line');Object.entries({x1:200,x2:200,y1:44,y2:56,transform:`rotate(${k*30} 200 200)`}).forEach(a=>l.setAttribute(...a));$('#marcas').append(l)}
DIAS.forEach(d=>{const b=document.createElement('button');b.type='button';b.dataset.d=d;b.innerHTML=`${curto(d)}<b>${+d.slice(8)}</b>`;b.onclick=()=>{dia=d;if(hora&&!livre(d,hora))hora=null;pinta()};dias.append(b)})
HORAS.forEach(h=>{const b=document.createElement('button'),a=h%12*30*Math.PI/180;b.type='button';b.dataset.h=h;b.textContent=h+'h';b.style.left=50+42*Math.sin(a)+'%';b.style.top=50-42*Math.cos(a)+'%';b.onclick=()=>{hora=h;erro.textContent='';pinta()};horas.append(b)})
let gh=0,gm=0
function pinta(){
  dias.querySelectorAll('button').forEach(b=>{const d=b.dataset.d,n=vagas(d);b.disabled=!n;b.setAttribute('aria-pressed',d===dia);b.setAttribute('aria-label',`${longo(d)}, ${fechado(d)?'fechado':n+' horários livres'}`)})
  horas.querySelectorAll('button').forEach(b=>{const h=+b.dataset.h,l=livre(dia,h);b.disabled=!l;b.setAttribute('aria-pressed',h===hora);b.setAttribute('aria-label',`${h} horas${l?'':', ocupado'}`)})
  visor.innerHTML=hora?`<span>${curto(dia)}, ${fmt(dia,{day:'numeric',month:'short'}).replace('.','')} às ${hora}h</span>`:'<span>Toque em um horário</span>'
  const alvo=(hora??12)%12*30,d=((alvo-gh)%360+540)%360-180;gh+=d;gm+=hora?(d<0?-360:360):0;$('#ph').style.transform=`rotate(${gh}deg)`;$('#pm').style.transform=`rotate(${gm}deg)`
  const f=$('#fatia');if(hora){const q=a=>[200+168*Math.sin(a*Math.PI/180),200-168*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(1)).join(' '),z=alvo+DURACAO/2;f.setAttribute('d',`M200 200L${q(alvo)}A168 168 0 0 1 ${q(z)}Z`);if(!calmo)gsap.fromTo(f,{opacity:0},{opacity:.9,duration:.4,delay:.55,overwrite:true})}else f.setAttribute('d','')
}
form.onsubmit=e=>{e.preventDefault();const n=$('#nome'),v=n.value.trim();n.setAttribute('aria-invalid',!v)
  if(!hora){erro.textContent='Escolha um horário no relógio.';$('#relogio').scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'});return}
  if(!v){erro.textContent='Escreva seu nome para reservar.';n.focus();return}
  erro.textContent='';D.sessao={dia,hora,nome:v,tema:tema.value,tipo:form.tipo.value,modo:form.modo.value,estado:'nova'};remarcando=false;guarda();bilhete(true)}
function bilhete(anima){const s=D.sessao,b=$('#bilhete');const v=!!s&&!remarcando;form.hidden=$('#relogio').hidden=v;b.hidden=!v;dispatchEvent(new Event('altura'));if(!v)return
  $('#b-tit').textContent=s.estado==='confirmada'?`${s.nome.split(' ')[0]}, sessão confirmada`:`${s.nome.split(' ')[0]}, sessão reservada`
  const L=[['Quando',`${longo(s.dia)}, ${s.hora}h`],['Sessão',`${s.tipo}, ${DURACAO} min`],['Como',s.modo==='Presencial'?`Presencial, ${ENDERECO}`:'On-line'],['Cuidado',s.tema]];const dl=$('#b-dados');dl.replaceChildren(...L.map(([a,c])=>{const d=document.createElement('div'),t=document.createElement('dt'),x=document.createElement('dd');t.textContent=a;x.textContent=c;d.append(t,x);return d}))
  $('#b-zap').href=`https://wa.me/${ZAP}?text=${encodeURIComponent(`Olá, Carol! Sou ${s.nome} e quero agendar: ${s.tipo.toLowerCase()}, ${s.modo.toLowerCase()}, ${longo(s.dia)} às ${s.hora}h.${s.tema==='Ainda não sei'?'':` Quero cuidar de: ${s.tema.toLowerCase()}.`}`)}`
  if(!anima)return;rola(topoDe(b)-innerHeight*.16);b.focus({preventScroll:true})
  if(!calmo){gsap.fromTo(b,{clipPath:'circle(0% at 22% 50%)'},{clipPath:'circle(125% at 22% 50%)',duration:1.15,ease:'power3.inOut',clearProps:'clipPath'});gsap.fromTo(b.querySelectorAll('[pathLength]'),{strokeDashoffset:1000},{strokeDashoffset:0,duration:1.1,stagger:.3,delay:.45,ease:'power2.inOut'});gsap.fromTo([...b.children].slice(1),{y:26,opacity:0},{y:0,opacity:1,duration:.7,stagger:.08,delay:.55,ease:'power3.out'})}}
$('#b-can').onclick=()=>{D.sessao=null;hora=null;guarda();bilhete();pinta();erro.textContent='Sessão cancelada. O horário voltou a ficar livre.'}
$('#b-rem').onclick=()=>{const s=D.sessao;remarcando=true;dia=s.dia;hora=null;$('#nome').value=s.nome;tema.value=s.tema;form.tipo.value=s.tipo;form.modo.value=s.modo;bilhete();pinta();$('#reservar').textContent='Salvar novo horário'}
$('#b-ver').onclick=()=>{aba('car');sel=[D.sessao.dia,D.sessao.hora];pagina=Math.floor(DIAS.indexOf(sel[0])/5);diaCel=sel[0];painel();rola(topoDe($('#agenda')))}
$('#b-cal').onclick=()=>{const s=D.sessao,t=(h,m=0)=>s.dia.replace(/-/g,'')+'T'+p2(h)+p2(m)+'00',fim=s.hora*60+DURACAO
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Carol Paranhos//Previa//PT','BEGIN:VEVENT',`UID:previa-${s.dia}-${s.hora}@carolparanhos`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=America/Recife:${t(s.hora)}`,`DTEND;TZID=America/Recife:${t(Math.floor(fim/60),fim%60)}`,'SUMMARY:Sessão com Carol Paranhos (prévia)',`LOCATION:${s.modo==='Presencial'?ENDERECO.replace(/,/g,'\\,'):'On-line'}`,'END:VEVENT','END:VCALENDAR'].join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='sessao-carol-paranhos.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

/* painel da Carol */
let pagina=0,diaCel=DIAS[0],sel=null
function aba(q){const c=q==='car';$('#t-car').setAttribute('aria-selected',c);$('#t-pac').setAttribute('aria-selected',!c);$('#t-car').tabIndex=c?0:-1;$('#t-pac').tabIndex=c?-1:0;$('#v-car').hidden=!c;$('#v-pac').hidden=c;if(c)painel();else{pinta();bilhete()}dispatchEvent(new Event('altura'));if(!calmo)gsap.from(c?'#v-car':'#v-pac',{y:26,opacity:0,duration:.55,ease:'power3.out',clearProps:'all'})}
$('#t-pac').onclick=()=>aba('pac');$('#t-car').onclick=()=>aba('car');document.querySelector('.troca').addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){const q=$('#t-car').tabIndex===0?'pac':'car';aba(q);$('#t-'+q).focus()}})
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function painel(){const S=DIAS.slice(pagina*5,pagina*5+5);if(!S.includes(diaCel))diaCel=S[0];let oc=0,lv=0;S.forEach(d=>HORAS.forEach(h=>{if(fechado(d))return;livre(d,h)?lv++:(exemplo(d,h)||minha(d,h))&&oc++}))
  const r=$('#resumo');r.replaceChildren();[[oc,'sessões'],[lv,'horários livres'],[D.sessao&&D.sessao.estado==='nova'?1:0,'para confirmar']].forEach(([n,t])=>{const s=el('span');s.append(el('b','',n),t);r.append(s)});const nav=el('button','bt azul',pagina?'Dias anteriores':'Próximos dias');nav.style.marginLeft='auto';nav.onclick=()=>{pagina=1-pagina;sel=null;painel()};r.append(nav)
  const g=$('#semana');g.previousElementSibling.classList.contains('abasdia')&&g.previousElementSibling.remove();const ab=el('div','abasdia');S.forEach(d=>{const b=el('button','',`${curto(d)} ${+d.slice(8)}`);b.setAttribute('aria-pressed',d===diaCel);b.onclick=()=>{diaCel=d;painel()};ab.append(b)});g.before(ab)
  g.replaceChildren(el('span'));S.forEach(d=>g.append(el('span','dt'+(d===diaCel?' vis':''),`${curto(d)}, ${fmt(d,{day:'numeric',month:'short'}).replace('.','')}`)))
  HORAS.forEach(h=>{g.append(el('span','h',h+'h'));S.forEach(d=>{const m=minha(d,h),bl=D.bloq.includes(chave(d,h)),ex=exemplo(d,h),f=fechado(d),b=el('button','vaga'+(d===diaCel?' vis':'')+(m?D.sessao.estado==='confirmada'?' eu ok':' eu':f||bl?' bl':ex?' ex':'')+(sel&&sel[0]===d&&sel[1]===h?' sel':''));b.append(m?D.sessao.nome:f?'Fechado':bl?'Bloqueado':ex?'Sessão':'Livre');if(m)b.append(el('small','',D.sessao.estado==='confirmada'?'Confirmada':'Nova'));else if(ex&&!f)b.append(el('small','','exemplo'));b.setAttribute('aria-label',`${longo(d)}, ${h}h, ${b.textContent}`);b.onclick=()=>{sel=[d,h];painel()};g.append(b)})})
  const F=$('#ficha');F.replaceChildren();const tx=el('div'),ac=el('div','acoes');F.append(tx,ac)
  if(!sel){tx.append(el('h3','','Toque em um horário'),el('p','','Veja os dados da sessão, confirme, bloqueie ou libere.'));return}
  const [d,h]=sel,bt=(t,c,f)=>{const b=el('button','bt '+c,t);b.onclick=f;ac.append(b)};const fim=()=>{guarda();painel()}
  if(minha(d,h)){const s=D.sessao;tx.append(el('h3','',s.nome),el('p','',`${longo(d)}, ${h}h. ${s.tipo}, ${s.modo.toLowerCase()}. Cuidado: ${s.tema.toLowerCase()}.`));if(s.estado!=='confirmada')bt('Confirmar sessão','azul',()=>{s.estado='confirmada';fim()});bt('Cancelar','fio',()=>{D.sessao=null;hora=null;sel=null;fim()})}
  else if(fechado(d))tx.append(el('h3','','Fechado'),el('p','',longo(d)))
  else if(D.bloq.includes(chave(d,h))){tx.append(el('h3','','Horário bloqueado'),el('p','',`${longo(d)}, ${h}h. Não aparece para pacientes.`));bt('Liberar horário','azul',()=>{D.bloq=D.bloq.filter(x=>x!==chave(d,h));fim()})}
  else if(exemplo(d,h))tx.append(el('h3','','Sessão de exemplo'),el('p','',`${longo(d)}, ${h}h. Aqui ficam os dados de cada paciente.`))
  else{tx.append(el('h3','','Horário livre'),el('p','',`${longo(d)}, ${h}h. Disponível para pacientes.`));bt('Bloquear horário','azul',()=>{D.bloq.push(chave(d,h));if(d===dia&&h===hora)hora=null;fim()})}
}
pinta();bilhete()
