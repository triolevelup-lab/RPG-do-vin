// A oficina faz o trabalho pesado que não precisa da tela: grava os movimentos do povo e
// modela as pessoas. Roda em segundo plano (veja nucleo/equipe.mjs) ou, sem isso, aqui mesmo.
// Só pode usar módulos que não tocam na página: o montador leva este pedaço inteiro para o Worker.
import {makeRig} from '../laboratorio/skeleton/rig.mjs';
import {moldar,ehHomem} from './npcs.mjs';
import {porteDe} from '../corpo/porte.mjs';
import {gravar} from './movimentos.mjs';
import {partesDoCorpo} from './aparencia.mjs';
import {trajeRachel,cabecaRachel} from './rachel.mjs';
import {trajeMakoto,cabecaMakoto} from './makoto.mjs';
import {FAMILIA} from './familia.mjs';
import {HEROIS} from './herois.mjs';
import {REPORTER} from './reporter.mjs';
import {CORROMPIDOS} from './corrompidos.mjs';
import {arma} from './armas.mjs';
import {prepararGente,emOrdem} from './leve.mjs';
import {VISTOS} from './vistos.mjs';
const FEITIO={rachel:['base-01',cabecaRachel,trajeRachel],makoto:['base-02',cabecaMakoto,trajeMakoto]};
for(const [id,f] of Object.entries({...FAMILIA,...HEROIS,...REPORTER}))FEITIO[id]=[f.modelo,f.cabeca,f.traje];
for(const [id,f] of Object.entries(CORROMPIDOS))FEITIO[id]=[f.modelo,f.molde];
const LUTA={...HEROIS,...CORROMPIDOS};
let rig=null;const partes=new Map();// corpo, cabeça e olhos de cada base servem a todo mundo que a usa
const doCorpo=quem=>{const m=FEITIO[quem][0];if(!partes.has(m))partes.set(m,partesDoCorpo(rig,m));return partes.get(m)};
const malha={
  molde:id=>moldar(rig,id),
  corrompido:id=>FEITIO[id][1](rig,doCorpo(id)),
  cabeca:quem=>FEITIO[quem][1](rig,doCorpo(quem)),
  roupa:(quem,traje)=>FEITIO[quem][2](rig,doCorpo(quem),traje)
};
// Dois processadores podem discordar na última casa de um seno. Num empate isso troca um triângulo de
// lugar, a marca da malha não confere (veja leve.mjs) e a pessoa sai mais pesada só naquele aparelho.
// Por isso, enquanto a malha é feita, essas contas valem até 32 bits, onde todos concordam: o ponto
// anda no máximo um décimo de milésimo de milímetro. Quem guardar Math.sin numa constante escapa daqui.
const CONTAS=['sin','cos','tan','asin','acos','atan','atan2','exp','log','pow','hypot','cbrt','tanh','sinh','cosh','log2','log10','expm1','log1p'];
function firme(fazer){
  const era=CONTAS.map(n=>Math[n]),f32=Math.fround,raiz=Math.sqrt;
  CONTAS.forEach((n,i)=>{const f=era[i];Math[n]=n==='hypot'?(a=0,b=0,c=0,...mais)=>{let s=a*a+b*b+c*c;for(const v of mais)s+=v*v;return f32(raiz(s))}:n==='pow'||n==='atan2'?(a,b)=>f32(f(a,b)):a=>f32(f(a))});
  try{return fazer()}finally{CONTAS.forEach((n,i)=>{Math[n]=era[i]})}
}
// As peças são modeladas no molde do Character Engine e só no fim passam para o porte de cada corpo.
const modelar=(nome,detalhes,vistos)=>firme(()=>{rig??=makeRig();const homem=nome==='molde'?ehHomem(detalhes[0]):FEITIO[detalhes[0]][0]==='base-02';return prepararGente(porteDe(homem).vestir(malha[nome](...detalhes)),vistos,detalhes[0] in LUTA,nome==='corrompido')});
// A malha com tudo, antes de tirar o que nunca aparece (é daqui que parte ferramentas/escondidos.mjs).
export const inteira=(nome,...detalhes)=>modelar(nome,detalhes);
// pedido: [o que fazer, detalhes...]
export const fazer=pedido=>{const [nome,...detalhes]=pedido;return nome==='clipe'?gravar(...detalhes):nome==='arma'?firme(()=>emOrdem(prepararGente(arma(...detalhes)))):emOrdem(modelar(nome,detalhes,VISTOS[pedido.join(' ')]))};
// O lado do Worker: recebe pedidos numerados e devolve os números prontos, sem copiar memória.
export function atender(eu){
  eu.onmessage=e=>{const {n,pedido}=e.data;try{const r=fazer(pedido);eu.postMessage({n,r},Object.values(r).filter(ArrayBuffer.isView).map(v=>v.buffer))}catch(x){eu.postMessage({n,erro:String(x?.stack??x)})}};
  eu.postMessage({pronto:true});
}
