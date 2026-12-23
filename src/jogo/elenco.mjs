// Quem dá para controlar. Cada pessoa tem corpo, cabeça, roupas e jeito de andar próprios,
// e só é construída quando vai aparecer: quem não está em cena não pesa.
import {makeRig} from '../laboratorio/skeleton/rig.mjs';
import {jogadora} from '../gente/personagem.mjs';
import {partesDoCorpo} from '../gente/aparencia.mjs';
import {trajeRachel,cabecaRachel} from '../gente/rachel.mjs';
import {trajeMakoto,cabecaMakoto,jeitoMakoto,fichaMakoto,cadeiasMakoto} from '../gente/makoto.mjs';
const FICHAS={
  rachel:{nome:'Rachel',completo:'Rachel Sinclair',modelo:'base-01',fazCabeca:cabecaRachel,fazTraje:trajeRachel,corpo:{}},
  makoto:{nome:'Makoto',completo:'Makoto',modelo:'base-02',fazCabeca:cabecaMakoto,fazTraje:trajeMakoto,corpo:{jeito:jeitoMakoto,ficha:fichaMakoto,cadeias:cadeiasMakoto,homem:2}}
};
export function elenco(R,estado){
  const prontos=new Map();
  function de(id){
    if(prontos.has(id))return prontos.get(id);
    const f=FICHAS[id],rig=makeRig(),roupas=new Map();let partes=null,cabeca=null,h=null,ossos=null;
    const p={id,nome:f.nome,completo:f.completo,
      partes:()=>partes??=partesDoCorpo(rig,f.modelo),
      cabeca:()=>cabeca??=R.malhaGente(f.fazCabeca(rig,p.partes())),
      // a Rachel troca de roupa; o Makoto tem a dele
      roupa:(r=estado.roupa)=>{const k=id==='rachel'?r:'unica';if(!roupas.has(k))roupas.set(k,R.malhaGente(f.fazTraje(rig,p.partes(),k)));return roupas.get(k)},
      novoCorpo:()=>jogadora(0,0,0,f.corpo),
      h:()=>h??=p.novoCorpo(),
      ossos:()=>ossos??=R.texturaOssos(p.h().total,1,p.h().ossos),
      gente:()=>[{malha:p.cabeca(),ossos:p.ossos(),lista:[p.h()]},{malha:p.roupa(),ossos:p.ossos(),lista:[p.h()]}]
    };
    prontos.set(id,p);return p;
  }
  // montagem em pedaços, para a barra de carregar andar
  const etapas=(id,roupa)=>[()=>de(id).partes(),()=>de(id).cabeca(),()=>de(id).roupa(roupa),()=>de(id).ossos()];
  // volta a pessoa para o estado de quem acabou de chegar: em pé, mãos livres e à vista
  const soltar=h=>{h.encena=null;h.w=0;h.firmes=null;h.raiz=null;h.segurar(null);h.maoW=0;h.gole=0;h.pega=[0,0];h.oculto=false;h.piso=0;h.olhar=null;h.sorri=0};
  return {de,etapas,soltar,atual:()=>de(estado.quem)};
}
