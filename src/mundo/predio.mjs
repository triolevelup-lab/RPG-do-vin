// O décimo segundo andar: corredor do prédio e a zona do elevador.
import {T,clarear} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {escrever} from '../pecas/letreiros.mjs';
import {comodo} from './interior.mjs';
const C=K.COR,chao={piso:T.marmore,pisoCor:[.40,.37,.50],pisoBrilho:.6,parede:[.62,.59,.72],painel:10,luzCor:[1,.90,.82]};
const arandela=(o,c,x,z,cor=C.quente)=>{o.caixa(x,1.62,z+.05,.10,.34,.08,{cor,tipo:T.noturna,b:1,ch:.02});o.caixa(x,1.58,z+.05,.14,.04,.10,{cor:C.ouro,tipo:T.metal});c.luz(x,z+.7,2.0,cor,.8)};
export function predio(){
  const fechada=(em,placa)=>({id:placa,lado:'n',em,folha:'portaPredio',placa,cor:C.quente,trancada:true});
  const c=comodo('predio','Residencial Eclipse',19,4.6,{led:C.quente,alto:7.0,...chao,portas:[fechada(-7.9,'n1201'),fechada(-4.7,'n1202'),fechada(-1.5,'n1203'),{id:'casa',lado:'n',em:1.7,folha:'portaPredio',placa:'n1204',para:['sala','saida'],nome:'Apartamento da Rachel',cor:C.neon},fechada(4.9,'n1205'),{id:'leste',lado:'l',em:.3,larg:3.0,folha:'nada',para:['elevador','oeste'],nome:'',segue:true}]}),o=c.obra;
  K.tapete(o,0,.55,18.6,1.9,[.36,.20,.34],{tipo:T.tecido,borda:C.ouro});
  for(const x of [-9.0,-6.3,-3.1,.1,3.3,6.5])arandela(o,c,x,-2.3);
  for(const [x,s,j] of [[-8.9,3,0],[-3.2,6,3],[3.3,9,0],[7.9,2,1]])K.vaso(o,c,x,-1.95,.85,j,s);
  o.caixa(7.6,0,-2.05,1.5,.72,.36,{cor:[.36,.26,.30],tipo:T.madeira,ch:.015});o.torno(7.3,.72,-2.05,[[0,.06],[.10,.11],[.24,.05],[.30,.08]],{cor:C.azul,tipo:T.brilho});K.abajur(o,c,7.95,.72,-2.05,C.quente);c.bloco(7.6,-2.05,1.5,.4);K.quadro(o,7.6,1.45,-2.3,.95,.62,0,C.neon,4);
  o.caixa(-6.3,.0,1.95,1.7,.36,.46,{cor:[.42,.30,.42],tipo:T.tecido,ch:.03});c.bloco(-6.3,1.95,1.7,.46);
  for(const em of [-7.9,-4.7,-1.5,4.9])c.toque(em,-1.6,.75,'Porta','trancada',{icone:'porta'});
  c.gentes=[{molde:'nina',s:77,nome:'Vizinha',x:-6,z:.4,g:Math.PI/2,faz:'vai',vaivem:[[-7.6,.45],[6.6,.55]],passo:1.0,falas:['Rachel! Saindo cedo hoje?','O elevador anda rápido demais. Meu café quase voou da xícara ontem.']}];
  return c;
}
// A cabine por dentro, atrás da porta: x é o meio dela e z a parede onde a porta fica.
export function cabineDe(o,c,x,z,cor=C.azul,l=1.9){
  o.caixa(x,.005,z-.95,l,.02,1.7,{cor:[.40,.38,.52],tipo:T.marmore});o.caixa(x,0,z-1.73,l,2.2,.05,{cor:[.52,.50,.66],tipo:T.metal});K.led(o,[x-.8,2.02,z-1.69],[x+.8,2.02,z-1.69],cor);o.tubo([[x-.75,.95,z-1.65],[x+.75,.95,z-1.65]],.022,{cor:C.ouro,tipo:T.metal});c.luz(x,z-.8,1.7,[.75,.85,1],1);
  o.caixa(x+1.22,1.0,z+.03,.16,.34,.03,{cor:C.preto,tipo:T.brilho,ch:.01});for(const [y,k] of [[1.22,cor],[1.08,C.neon]])o.bola(x+1.22,y,z+.05,.032,.032,.012,{cor:k,tipo:T.neon,b:.5,lados:10,voltas:5});
}
export function elevador(){
  const c=comodo('elevador','Elevador',8.4,5.2,{led:C.azul,alto:6.2,...chao,portas:[{id:'oeste',lado:'o',em:.6,larg:3.0,folha:'nada',para:['predio','leste'],nome:'',segue:true},{id:'cabine',lado:'n',em:.2,larg:1.9,folha:'elevador',nome:'',cor:C.azul,cabine:true}]}),o=c.obra;
  K.tapete(o,.2,.3,3.4,2.5,[.26,.24,.44],{tipo:T.tecido,borda:C.azul});
  // cabine por dentro
  cabineDe(o,c,.2,-2.6);escrever(o,'andar12',.2,2.42,-2.565,.17);
  K.vaso(o,c,-1.5,-2.15,1.2,0,3);K.vaso(o,c,2.25,-2.15,1.2,0,6);K.vaso(o,c,3.75,2.1,1.1,3,8);arandela(o,c,-2.6,-2.6,C.quente);arandela(o,c,3.4,-2.6,C.quente);
  o.caixa(3.55,.10,-.1,.60,.28,1.7,{cor:[.42,.34,.58],tipo:T.tecido,ch:.04});for(const z of [-.75,.55])o.caixa(3.55,0,z,.4,.10,.06,{cor:C.ouro,tipo:T.metal});c.bloco(3.55,-.1,.62,1.7);
  c.toque(.2,-1.75,1.0,'Entrar no elevador','descer',{icone:'porta'});c.nasce=[.2,-1,0];return c;
}
