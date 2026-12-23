// Primeira visita: a placa de vídeo compila cada efeito na primeira vez que ele aparece, e isso trava a rolagem.
// Aqui cópias quase invisíveis dos blocos pesados passam pela tela antes da abertura começar, e depois saem.
export async function aquece(alvos,ajusta,pontinhos=[]){
  const cx=document.createElement('div');cx.inert=true;cx.setAttribute('aria-hidden','true');cx.style.cssText='position:fixed;inset:0;z-index:40;overflow:hidden;opacity:.004;pointer-events:none;contain:strict'
  for(const a of alvos){const c=a.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.querySelectorAll('img').forEach(i=>i.loading='eager')
    const q=document.createElement('div');q.style.cssText='position:absolute;inset:0;overflow:hidden';q.append(c);cx.append(q);ajusta?.(c,a)}
  // recorte sobre vídeo só é preparado se aparecer de verdade: vai com 4 px no canto da tela
  const pt=document.createElement('div');pt.inert=true;pt.setAttribute('aria-hidden','true');pt.style.cssText='position:fixed;left:0;bottom:0;width:4px;height:4px;z-index:40;pointer-events:none'
  for(const a of pontinhos){const c=a.cloneNode(true);ajusta?.(c,a);c.style.width=c.style.height='4px';c.style.position='absolute';pt.append(c)}
  document.body.append(cx);if(pontinhos.length)document.body.append(pt)
  const espera=ms=>new Promise(r=>setTimeout(r,ms)),quadro=()=>Promise.race([new Promise(r=>requestAnimationFrame(r)),espera(120)])
  await Promise.race([Promise.all([...cx.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),espera(700)])
  const vs=[...pt.querySelectorAll('video')];await Promise.race([Promise.all(vs.map(v=>v.readyState>2?0:new Promise(r=>v.addEventListener('playing',r,{once:true})))),espera(500)])
  for(let k=0;k<6;k++)await quadro()
  cx.remove();pt.remove()
}
