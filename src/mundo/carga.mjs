// Leva uma cena para a placa de vídeo e tira a anterior. As peças repetidas ficam
// guardadas enquanto a próxima cena também usar; o resto é solto na troca.
import {obra} from '../pecas/obra.mjs';
import {porPasse} from '../pecas/passes.mjs';
import {colisor} from './cena.mjs';
export function carga(R,catalogo,opcoes={}){
  const guardadas=new Map(),formas=new Map();let atual=null;
  function peca(tipo){
    if(!guardadas.has(tipo)){
      const fazer=catalogo[tipo];if(!fazer)throw Error('PECA_SEM_DESENHO '+tipo);
      const o=obra();fazer(o);const m=R.malhaPeca(o.pronta()),c=m.caixa;
      guardadas.set(tipo,{malha:m,raio:Math.max(Math.hypot(c.x0,c.z0),Math.hypot(c.x1,c.z1),Math.hypot(c.x0,c.z1),Math.hypot(c.x1,c.z0)),alto:c.y1,baixo:Math.min(0,c.y0),...opcoes[tipo]});
    }
    return guardadas.get(tipo);
  }
  // As peças que nunca se mexem entram na malha do mapa, da esquerda para a direita: as que estão na
  // tela ficam juntas na lista e saem no mesmo desenho.
  function colarFixas(c){
    const L=[];for(const [tipo,lista] of c.pedidos??[])if(opcoes[tipo]?.fixa){for(const o of lista)L.push([tipo,o]);c.pedidos.delete(tipo)}
    for(const [tipo,o] of L.sort((a,b)=>a[1].x-b[1].x)){
      if(!formas.has(tipo)){const q=obra();catalogo[tipo](q);formas.set(tipo,q.pronta())}
      const {semSombra,semLinha}=opcoes[tipo];c.obra.colar(formas.get(tipo),o,{semSombra,semLinha});
    }
  }
  function ligar(c){
    colarFixas(c);
    c.fixos=[R.malhaMundo(porPasse(c.obra.pronta()))];c.obra=null;c.solidos=c.fixos[0].faixas.filter(f=>f.some!==undefined||f.casa);
    c.pecas=[];for(const [tipo,lista] of c.pedidos??[])c.pecas.push({...peca(tipo),tipo,lista});
    // o ponto mais baixo onde uma sombra pode cair (a escada do metrô desce abaixo da rua)
    c.baixo=Math.min(0,c.fixos[0].caixa.y0);for(const p of c.pecas)for(const o of p.lista)if(o.y<c.baixo)c.baixo=o.y;
    c.luz=R.mapaDeLuz(c.lim,c.luzes,c.ocupado,c.porMetro??4);c.colisor=colisor(c);
    return c;
  }
  function soltar(c,proxima){
    for(const m of c.fixos)m.soltar();R.soltarTextura(c.luz.t);c.sai?.();
    const usa=new Set([...(proxima?.pedidos?.keys()??[])]);
    for(const [t,p] of guardadas)if(!usa.has(t)){p.malha.soltar();guardadas.delete(t)}
    c.fixos=[];c.pecas=[];c.gente=[];
  }
  return {ligar,soltar,peca,trocar(nova){const v=atual;if(v)soltar(v,nova);atual=ligar(nova);return nova},get atual(){return atual},get guardadas(){return guardadas.size}};
}
