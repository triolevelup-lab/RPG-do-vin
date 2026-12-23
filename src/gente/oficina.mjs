// A oficina faz o trabalho pesado que não precisa da tela: grava os movimentos do povo e
// modela as pessoas. Roda em segundo plano (veja nucleo/equipe.mjs) ou, sem isso, aqui mesmo.
// Só pode usar módulos que não tocam na página: o montador leva este pedaço inteiro para o Worker.
import {makeRig} from '../laboratorio/skeleton/rig.mjs';
import {moldar} from './npcs.mjs';
import {gravar} from './movimentos.mjs';
import {partesDoCorpo} from './aparencia.mjs';
import {trajeRachel,cabecaRachel} from './rachel.mjs';
import {trajeMakoto,cabecaMakoto} from './makoto.mjs';
import {prepararGente} from './leve.mjs';
import {VISTOS} from './vistos.mjs';
const FEITIO={rachel:['base-01',cabecaRachel,trajeRachel],makoto:['base-02',cabecaMakoto,trajeMakoto]};
let rig=null;const partes=new Map();
const doCorpo=quem=>{if(!partes.has(quem))partes.set(quem,partesDoCorpo(rig,FEITIO[quem][0]));return partes.get(quem)};
const sabe={
  clipe:homem=>gravar(homem),
  molde:id=>prepararGente(moldar(rig,id),VISTOS[id]),
  cabeca:quem=>prepararGente(FEITIO[quem][1](rig,doCorpo(quem))),
  roupa:(quem,traje)=>prepararGente(FEITIO[quem][2](rig,doCorpo(quem),traje))
};
// pedido: [o que fazer, detalhes...]
export const fazer=([nome,...detalhes])=>{rig??=makeRig();return sabe[nome](...detalhes)};
// O lado do Worker: recebe pedidos numerados e devolve os números prontos, sem copiar memória.
export function atender(eu){
  eu.onmessage=e=>{const {n,pedido}=e.data;try{const r=fazer(pedido);eu.postMessage({n,r},Object.values(r).filter(ArrayBuffer.isView).map(v=>v.buffer))}catch(x){eu.postMessage({n,erro:String(x?.stack??x)})}};
  eu.postMessage({pronto:true});
}
