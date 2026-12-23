// Os andares do Residencial Eclipse: o corredor e a zona do elevador. A Rachel mora no 12º e o Makoto
// no 15º; o prédio é o mesmo, mudam os números, o tapete e quem está passando.
import {T,clarear} from '../pecas/obra.mjs';
import * as K from '../pecas/moveis.mjs';
import {comodo,nomeNaPorta} from './interior.mjs';
const C=K.COR,chao={piso:T.marmore,pisoCor:[.40,.37,.50],pisoBrilho:.6,parede:[.62,.59,.72],painel:10,luzCor:[1,.90,.82]};
const arandela=(o,c,x,z,cor=C.quente)=>{o.caixa(x,1.62,z+.05,.10,.34,.08,{cor,tipo:T.noturna,b:1,ch:.02});o.caixa(x,1.58,z+.05,.14,.04,.10,{cor:C.ouro,tipo:T.metal});c.luz(x,z+.7,2.0,cor,.8)};
const PORTAS=[-7.9,-4.7,-1.5,1.7,4.9];
function corredor(id,andar,elevador,{casa,tapete,vasos,gente}){
  const nome=i=>'n'+andar+'0'+(i+1),c=comodo(id,'Residencial Eclipse',19,4.6,{led:C.quente,alto:7.0,...chao,portas:[...PORTAS.map((em,i)=>i===casa.i?{id:'casa',lado:'n',em,folha:'portaPredio',placa:nome(i),para:casa.para,nome:casa.nome,cor:casa.cor}:{id:nome(i),lado:'n',em,folha:'portaPredio',placa:nome(i),cor:C.quente,trancada:true}),{id:'leste',lado:'l',em:.3,larg:3.0,folha:'nada',para:[elevador,'oeste'],nome:'',segue:true}]}),o=c.obra;
  K.tapete(o,0,.55,18.6,1.9,tapete,{tipo:T.tecido,borda:C.ouro});
  for(const x of [-9.0,-6.3,-3.1,.1,3.3,6.5])arandela(o,c,x,-2.3);
  for(const [x,s,j] of vasos)K.vaso(o,c,x,-1.95,.85,j,s);
  o.caixa(7.6,0,-2.05,1.5,.72,.36,{cor:[.36,.26,.30],tipo:T.madeira,ch:.015});o.torno(7.3,.72,-2.05,[[0,.06],[.10,.11],[.24,.05],[.30,.08]],{cor:C.azul,tipo:T.brilho});K.abajur(o,c,7.95,.72,-2.05,C.quente);c.bloco(7.6,-2.05,1.5,.4);K.quadro(o,7.6,1.45,-2.3,.95,.62,0,C.neon,4);
  o.caixa(-6.3,.0,1.95,1.7,.36,.46,{cor:[.42,.30,.42],tipo:T.tecido,ch:.03});c.bloco(-6.3,1.95,1.7,.46);
  PORTAS.forEach((em,i)=>{if(i!==casa.i)c.toque(em,-1.6,.75,'Porta','trancada',{icone:'porta'})});
  c.gentes=[gente];return c;
}
export const predio=()=>corredor('predio',12,'elevador',{casa:{i:3,para:['sala','saida'],nome:'Apartamento da Rachel',cor:C.neon},tapete:[.36,.20,.34],vasos:[[-8.9,3,0],[-3.2,6,3],[3.3,9,0],[7.9,2,1]],
  gente:{molde:'nina',s:77,nome:'Vizinha',x:-6,z:.4,g:Math.PI/2,faz:'vai',vaivem:[[-7.6,.45],[6.6,.55]],passo:1.0,falas:['Rachel! Saindo cedo hoje?','O elevador anda rápido demais. Meu café quase voou da xícara ontem.']}});
export const predio15=()=>corredor('predio15',15,'elevador15',{casa:{i:1,para:['mkSala','entrada'],nome:'Casa do Makoto',cor:C.quente},tapete:[.20,.30,.28],vasos:[[-8.9,8,1],[-6.25,4,0],[.1,5,3],[3.3,12,0]],
  gente:{molde:'vovo',s:41,nome:'Vizinha do 1505',x:2,z:.5,g:-Math.PI/2,faz:'vai',vaivem:[[-3.2,.55],[7.0,.45]],passo:.62,falas:['Ora, o rapaz do 1502! Chegou de viagem?','A sua mãe cozinha com a janela aberta. O andar inteiro já jantou só de cheirar.','Eu ando no corredor toda noite. São sessenta passos de ponta a ponta.']}});
// A cabine por dentro, atrás da porta: x é o meio dela e z a parede onde a porta fica.
export function cabineDe(o,c,x,z,cor=C.azul,l=1.9){
  o.caixa(x,.005,z-.95,l,.02,1.7,{cor:[.40,.38,.52],tipo:T.marmore});o.caixa(x,0,z-1.73,l,2.2,.05,{cor:[.52,.50,.66],tipo:T.metal});K.led(o,[x-.8,2.02,z-1.69],[x+.8,2.02,z-1.69],cor);o.tubo([[x-.75,.95,z-1.65],[x+.75,.95,z-1.65]],.022,{cor:C.ouro,tipo:T.metal});c.luz(x,z-.8,1.7,[.75,.85,1],.65);
  o.caixa(x+1.22,1.0,z+.03,.16,.34,.03,{cor:C.preto,tipo:T.brilho,ch:.01});for(const [y,k] of [[1.22,cor],[1.08,C.neon]])o.bola(x+1.22,y,z+.05,.032,.032,.012,{cor:k,tipo:T.neon,b:.5,lados:10,voltas:5});
}
function hall(id,placa,volta,tapete){
  const c=comodo(id,'Elevador',8.4,5.2,{led:C.azul,alto:6.2,...chao,portas:[{id:'oeste',lado:'o',em:.6,larg:3.0,folha:'nada',para:[volta,'leste'],nome:'',segue:true},{id:'cabine',lado:'n',em:.2,larg:1.9,folha:'elevador',nome:'',cor:C.azul,cabine:true}]}),o=c.obra;
  K.tapete(o,.2,.3,3.4,2.5,tapete,{tipo:T.tecido,borda:C.azul});
  // cabine por dentro
  cabineDe(o,c,.2,-2.6);nomeNaPorta(o,placa,.2,-2.6);
  K.vaso(o,c,-1.5,-2.15,1.2,0,3);K.vaso(o,c,2.25,-2.15,1.2,0,6);K.vaso(o,c,3.75,2.1,1.1,3,8);arandela(o,c,-2.6,-2.6,C.quente);arandela(o,c,3.4,-2.6,C.quente);
  o.caixa(3.55,.10,-.1,.60,.28,1.7,{cor:[.42,.34,.58],tipo:T.tecido,ch:.04});for(const z of [-.75,.55])o.caixa(3.55,0,z,.4,.10,.06,{cor:C.ouro,tipo:T.metal});c.bloco(3.55,-.1,.62,1.7);
  c.toque(.2,-1.75,1.0,'Entrar no elevador','descer',{icone:'porta'});c.nasce=[.2,-1,0];return c;
}
export const elevador=()=>hall('elevador','andar12','predio',[.26,.24,.44]);
export const elevador15=()=>hall('elevador15','andar15','predio15',[.18,.30,.32]);
