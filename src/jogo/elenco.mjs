// Quem dá para controlar. Cada pessoa tem corpo, cabeça, roupas e jeito de andar próprios,
// e só é construída quando vai aparecer: quem não está em cena não pesa.
import {jogadora,jeitoRachel} from '../gente/personagem.mjs';
import {jeitoMakoto,fichaMakoto,cadeiasMakoto} from '../gente/makoto.mjs';
import {FAMILIA} from '../gente/familia.mjs';
import {HEROIS} from '../gente/herois.mjs';
import {REPORTER} from '../gente/reporter.mjs';
const FICHAS={
  rachel:{nome:'Rachel',completo:'Rachel Sinclair',corpo:{jeito:jeitoRachel}},
  makoto:{nome:'Makoto',completo:'Makoto',corpo:{jeito:jeitoMakoto,ficha:fichaMakoto,cadeias:cadeiasMakoto,homem:2}}
};
for(const [id,f] of Object.entries({...FAMILIA,...HEROIS,...REPORTER}))FICHAS[id]={nome:f.nome,completo:f.nome,corpo:{jeito:f.jeito,ficha:f.ficha,cadeias:f.cadeias,homem:f.homem,k:f.k}};
export function elenco(R,estado,equipe){
  const prontos=new Map();
  function de(id){
    if(prontos.has(id))return prontos.get(id);
    const f=FICHAS[id],roupas=new Map();let cabeca=null,h=null,ossos=null;
    // a Rachel troca de roupa; o Makoto tem a dele
    const traje=r=>id==='rachel'?r:'unica';
    const p={id,nome:f.nome,completo:f.completo,
      // o que ainda precisa vir da oficina para esta pessoa aparecer com esta roupa
      falta:(r=estado.roupa)=>{const k=traje(r),L=[];if(!cabeca)L.push([['cabeca',id],m=>{cabeca??=R.malhaGente(m)}]);if(!roupas.has(k))L.push([['roupa',id,k],m=>{if(!roupas.has(k))roupas.set(k,R.malhaGente(m))}]);return L},
      cabeca:()=>{if(!cabeca)equipe.ja(p.falta());return cabeca},
      roupa:(r=estado.roupa)=>{const k=traje(r);if(!roupas.has(k))equipe.ja(p.falta(r));return roupas.get(k)},
      // cada corpo tem o seu jeito: quem luta troca de postura sem mudar a dos outros
      novoCorpo:()=>jogadora(0,0,0,{...f.corpo,jeito:{...f.corpo.jeito}}),
      h:()=>h??=p.novoCorpo(),
      // a linha desta pessoa na folha de ossos; "mandar" anota a pose do quadro, e o render envia tudo junto
      ossos:()=>{if(!ossos){const h=p.h();ossos=R.vaga(h.total);h.l0=ossos.linha;ossos.por(h.ossos)}return ossos},
      mandar(){p.ossos().por(h.ossos)},
      gente:()=>[{malha:p.cabeca(),ossos:p.ossos(),lista:[p.h()]},{malha:p.roupa(),ossos:p.ossos(),lista:[p.h()]}],
      soltar(){cabeca?.soltar();for(const m of roupas.values())m.soltar();ossos?.soltar();cabeca=h=ossos=null;roupas.clear()}
    };
    prontos.set(id,p);return p;
  }
  // volta a pessoa para o estado de quem acabou de chegar: em pé, mãos livres e à vista
  const soltar=h=>{h.encena=null;h.w=0;h.firmes=null;h.raiz=null;h.segurar(null);h.maoW=0;h.gole=0;h.pega=[0,0];h.oculto=false;h.piso=0;h.olhar=null;h.extra=null;h.sorri=0};
  // Tira a pessoa da memória da placa. Só para quem não vai aparecer tão cedo (os heróis depois da luta).
  const largar=id=>{prontos.get(id)?.soltar();prontos.delete(id)};
  return {de,soltar,largar,nome:id=>FICHAS[id].nome,atual:()=>de(estado.quem)};
}
