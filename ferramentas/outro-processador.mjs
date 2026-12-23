// Finge ser um processador que erra a última casa de senos, potências e companhia. Estraga o Math
// antes de carregar qualquer módulo do jogo, faz as pessoas pedidas e devolve a marca de cada malha.
// Quem usa é ferramentas/escondidos.mjs --check, com sementes diferentes.
import {parentPort,workerData} from 'node:worker_threads';
const {semente,chaves}=workerData,B=new DataView(new ArrayBuffer(8));
const torto=(v,k)=>{if(!Number.isFinite(v)||Number.isInteger(v))return v;B.setFloat64(0,v);const h=Math.imul(B.getInt32(4)^(k*7919+semente*104729),2654435761)>>>30;if(h===0||h===3)return v;B.setBigInt64(0,B.getBigInt64(0)+(h===1?1n:-1n));return B.getFloat64(0)};
['sin','cos','tan','asin','acos','atan','atan2','exp','log','pow','hypot','cbrt','tanh','sinh','cosh','log2','log10','expm1','log1p'].forEach((n,k)=>{const f=Math[n];Math[n]=(...a)=>torto(f(...a),k+1)});
const {inteira}=await import('../src/gente/oficina.mjs'),{marcaDaMalha}=await import('../src/gente/leve.mjs');
parentPort.postMessage(chaves.map(k=>marcaDaMalha(inteira(...k.split(' ')))));
