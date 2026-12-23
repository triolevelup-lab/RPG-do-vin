// Fotografias dos heróis, dos chefes e das armas para os quadradinhos e para a base de poderes.
// Usa a própria placa de vídeo: desenha num canto do tempo, copia para um canvas comum e devolve a tela.
import {camera} from '../nucleo/render.mjs';
import {luzDaHora} from '../nucleo/luz.mjs';
import {novaCena} from '../mundo/cena.mjs';
import {jogadora} from '../gente/personagem.mjs';
import {CORROMPIDOS} from '../gente/corrompidos.mjs';
import {lutador} from './lutador.mjs';
import {LUTA} from './arsenal.mjs';
export function fotografo(J){
  const {R}=J,L=J.luta;let est=null;const corpos=new Map();
  function estudio(){
    if(est)return est;const s=novaCena('fotos','',{x0:-3,x1:3,z0:-3,z1:3},{dentro:true});s.obra.caixa(0,-60,0,.1,.1,.1,{cor:[0,0,0]});
    return est={fixos:[R.malhaMundo(s.obra.pronta())],pecas:[],gente:[],dentro:true,fundo:[.1,.1,.14],luz:R.mapaDeLuz(s.lim,[{x:-1.2,z:1,r:3.4,cor:[.75,.72,1],f:.5}],[])};
  }
  // Um corpo só para fotos, com as armas pedidas, parado na postura de luta.
  function corpo(id){
    if(corpos.has(id))return corpos.get(id);const D=LUTA[id],C=CORROMPIDOS[id];
    const h=D?J.pessoas.de(id).novoCorpo():jogadora(0,0,0,{jeito:{...C.jeito},ficha:C.ficha,cadeias:C.cadeias,homem:C.homem,k:C.k??1});if(C){h.homem=C.homem?3:-1;h.pal=0}
    h.livre=true;const f=lutador(L,{id,nome:'',lado:D?'heroi':'corrompido',h,vida:1,postura:(D??C).postura,combo:D?.combo});
    f.tex=R.texturaOssos(h.total,1,h.ossos);corpos.set(id,f);return f;
  }
  function disparar(w,h,cam,gente,fundo){
    const e=estudio(),v=[R.Q.sombra,R.Q.brilho];e.gente=gente;e.fundo=fundo;R.Q.sombra=512;R.Q.brilho=false;R.medir(w,h);R.quadro(e,cam,luzDaHora(11,1,true),{vinheta:0});
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(R.gl.canvas,0,0);[R.Q.sombra,R.Q.brilho]=v;e.gente=[];return c;
  }
  const F={
    // giro: para onde olha; alto e y: o pedaço do corpo que aparece, em metros
    pessoa(id,{w,h,alto,y,x=0,giro=.3,armas={},fundo=[.16,.13,.24],guarda=true,rosto}){
      const f=corpo(id),D=LUTA[id];for(const v of ['longe','perto'])if((f.armas[v]??null)!==(armas[v]??null))f.equipar(v,armas[v]??null);f.empunhar(armas.longe?'longe':armas.perto?'perto':null,0);
      f.calma=!guarda;f.h.levar(0,0,giro);for(let i=0;i<44;i++){f.h.passo({},1/60);f.h.guarda=guarda;f.posar(1/60,.02)}f.h.pisca=0;if(rosto!==undefined){const s=f.osso('head',[0,0,0],[0,rosto,0]);x=s[0];y=s[1]}R.mandarOssos(f.tex,f.h.total,f.h.ossos);L.armas.mandar();
      const p=D?J.pessoas.de(id):null,lista=[f.h],gente=D?[{malha:p.cabeca(),ossos:f.tex,lista},{malha:p.roupa(),ossos:f.tex,lista}]:[{malha:L.molde(id),ossos:f.tex,lista}];
      for(const v of ['longe','perto']){const c=f.copias[v];if(c&&!c.item.oculto){const [g]=L.armas.gente([c.tipo.id]);gente.push({...g,lista:[c.item]})}}
      const foto=disparar(w,h,camera(x,y,0,alto,w/h,.14),gente,fundo);for(const v of ['longe','perto'])if(f.copias[v])f.copias[v].item.oculto=true;return foto;
    },
    arma(id,{w,h,alto,q,x=0,y=0,fundo=[.16,.13,.24]}){
      const c=L.armas.nova(id);if(!c)return null;L.armas.solta(c,0,0,0,q,1);const [g]=L.armas.gente([id]);L.armas.mandar();
      const foto=disparar(w,h,camera(x,y,0,alto,w/h,.14),[{...g,lista:[c.item],semSombra:true}],fundo);L.armas.guardar(c);return foto;
    },
    largar(id){const f=corpos.get(id);if(f){R.soltarTextura(f.tex);corpos.delete(id)}},
    // devolve a tela do jogo ao tamanho dela
    fim(){J.medir()},
    soltar(){for(const f of corpos.values())R.soltarTextura(f.tex);corpos.clear();if(est){for(const m of est.fixos)m.soltar();R.soltarTextura(est.luz.t)}est=null}
  };
  return F;
}
