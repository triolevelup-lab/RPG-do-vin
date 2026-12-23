// Quem faz o trabalho pesado sem parar o jogo. O código da oficina é recortado deste mesmo
// arquivo HTML e roda em Workers; se o navegador não deixar, tudo é feito aqui, um pedido por vez.
import {fazer} from '../gente/oficina.mjs';
const FIM=/^\/\/ fim da oficina (M\d+)$/m;// deixado pelo montador logo depois do módulo da oficina
function enderecoDaOficina(){
  const t=document.getElementById('codigo')?.textContent,m=t&&FIM.exec(t);if(!m)return null;
  return URL.createObjectURL(new Blob(["'use strict';\n",t.slice(0,m.index),'\n'+m[1]+'.atender(self);'],{type:'text/javascript'}));
}
// deixa a tela pintar entre um pedaço de trabalho e outro
const respiro=()=>new Promise(r=>{let f=false;const v=()=>{if(!f){f=true;r()}};requestAnimationFrame(()=>setTimeout(v,4));setTimeout(v,120)});
export function equipe(quantos=Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1))){
  const pedidos=new Map(),fila=[];let gente=[],endereco=null,sozinho=false,numero=0,folga=0,local=false;
  const largar=()=>{for(const w of gente){clearTimeout(w.limite);w.w.terminate()}gente=[]},livres=()=>gente.every(w=>!w.com);
  // Sem Worker: o que faltava volta para a fila e é feito aqui.
  function desistir(){if(sozinho)return;sozinho=true;for(const w of gente)if(w.com&&!w.com.ok)fila.unshift(w.com);largar();rodarAqui()}
  function contratar(){
    if(sozinho||gente.length)return;
    try{
      endereco??=enderecoDaOficina();if(!endereco||typeof Worker==='undefined')return desistir();
      for(let i=0;i<quantos;i++){
        const w={w:new Worker(endereco),com:null,vivo:false,limite:0};gente.push(w);w.w.onerror=e=>{e.preventDefault?.();desistir()};
        w.w.onmessage=({data:d})=>{w.vivo=true;const t=w.com;if(!d.pronto&&t?.n===d.n){w.com=null;clearTimeout(w.limite);if(d.erro){console.warn('oficina: '+d.erro);if(!t.ok)fila.unshift(t);return desistir()}entregar(t,d.r)}distribuir()};
      }
      // um Worker barrado pode simplesmente nunca responder
      const G=gente;setTimeout(()=>{if(G===gente&&!G.some(w=>w.vivo))desistir()},4000);
    }catch{desistir()}
  }
  function entregar(t,r){if(t.ok)return;t.ok=true;t.r=r;t.avisa(r)}
  function distribuir(){
    if(sozinho)return rodarAqui();
    for(const w of gente){if(!w.vivo||w.com)continue;let t;while((t=fila.shift())&&t.ok);if(!t)break;w.com=t;w.w.postMessage({n:t.n,pedido:t.pedido});w.limite=setTimeout(()=>{if(w.com===t&&!t.ok)desistir()},20000)}
    // tudo entregue: depois de um tempo parada, a equipe vai embora e devolve a memória
    clearTimeout(folga);if(!fila.length&&livres())folga=setTimeout(()=>{if(!fila.length&&livres())largar()},9000);
  }
  async function rodarAqui(){
    if(local)return;local=true;
    while(fila.length){await respiro();const t=fila.shift();if(!t||t.ok)continue;try{entregar(t,fazer(t.pedido))}catch(e){t.falha(e)}}
    local=false;
  }
  function anotar(pedido,urgente){
    const k=pedido.join('|');let t=pedidos.get(k);
    if(t){const i=urgente&&!t.ok?fila.indexOf(t):-1;if(i>=0){fila.splice(i,1);fila.unshift(t)}return t}
    t={pedido,n:++numero,ok:false,r:null};t.promessa=new Promise((r,x)=>{t.avisa=r;t.falha=x});pedidos.set(k,t);
    if(urgente)fila.unshift(t);else fila.push(t);return t;
  }
  // Pedidos andam em pares [pedido,guardar]: "guardar" leva o resultado para a placa e pode ser
  // chamado mais de uma vez. Depois de guardado, a memória daqui é solta.
  const guarda=([p,g],r)=>{g(r);pedidos.delete(p.join('|'))};
  return {
    // em segundo plano; urgente passa na frente. aviso(k) recebe de 0 a 1.
    async trazer(L,{urgente=false,aviso}={}){
      if(!L.length)return;let n=0;const T=(urgente?[...L].reverse():L).map(q=>[q,anotar(q[0],urgente)]);if(T.some(([,t])=>!t.ok)){contratar();distribuir()}
      await Promise.all(T.map(([q,t])=>t.promessa.then(r=>{guarda(q,r);aviso?.(++n/L.length)})));
    },
    // não dá para esperar: usa o que já chegou ou faz agora mesmo
    ja(L){for(const q of L){const t=anotar(q[0]);if(!t.ok)entregar(t,fazer(q[0]));guarda(q,t.r)}},
    get sozinha(){return sozinho}
  };
}
