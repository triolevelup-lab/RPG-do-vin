// A rua destruída de Nexus Prime, onde acontece o tutorial de combate.
import {novaCena} from './cena.mjs';
import {T} from '../pecas/obra.mjs';
export function ruinas(){
  const c=novaCena('ruinas','Nexus Prime',{x0:-18,x1:18,z0:-12,z1:12},{fora:true,semSalvar:true,parte:'Zona interditada'});
  c.obra.chao(-22,-16,22,16,0,{cor:[.40,.39,.46],tipo:T.fosco});
  c.bloco(0,-12.6,40,1,{escuro:0});c.bloco(0,12.6,40,1,{escuro:0});c.bloco(-18.6,0,1,30,{escuro:0});c.bloco(18.6,0,1,30,{escuro:0});
  c.nasce=[0,3,Math.PI];return c;
}
