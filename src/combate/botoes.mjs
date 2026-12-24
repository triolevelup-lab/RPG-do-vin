// As peças da tela que valem dentro e fora da luta: o botão de bater, os três poderes, o "+" do inventário
// e os quadradinhos de quem dá para controlar. O lugar e o tamanho de cada uma ficam no estilo (.luta).
import {ICONES} from './icones.mjs';
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
export const limita=(v,a,b)=>v<a?a:v>b?b:v;
export const desenho=(e,icone)=>{if(e.dataset.ic!==icone){e.dataset.ic=icone;e.style.setProperty('--ic',ICONES[icone])}};
// Recomeça uma animação do estilo, mesmo que ela ainda esteja passando. Cada uma tem dois nomes no estilo e a
// classe "vez" alterna entre eles: assim o navegador não precisa medir a página no meio do golpe.
export const reanima=(b,classe)=>{const c=b.classList;if(b._gesto&&b._gesto!==classe)c.remove(b._gesto);b._gesto=classe;c.add(classe);c.toggle('vez')};
// Os desenhos são pintados de verdade atrás da tela de carregar, no tamanho certo: assim nenhum botão pisca um
// quadrado branco na primeira troca de ícone.
let gaveta=null;
export function prepararIcones(){if(gaveta)return;gaveta=el('div');gaveta.id='gaveta';for(const n in ICONES){const i=el('i');desenho(i,n);gaveta.append(i)}document.body.append(gaveta)}
// O tamanho acompanha a tela: --u vale 1 no quadro de 657 por 270 em que o jogo mais roda, e --pe é a folga
// embaixo com o celular em pé. O estilo faz o resto da conta.
let medindo=false;
function medir(){
  const em_pe=innerHeight>innerWidth,s=document.getElementById('hud').style;
  s.setProperty('--u',(em_pe?limita(innerWidth/430,.86,1.15):limita(Math.min(innerHeight/270,innerWidth/640),.86,1.42)).toFixed(3));s.setProperty('--pe',em_pe?'46px':'0px');
}
export function botoesDeLuta(id){
  if(!medindo){medindo=true;addEventListener('resize',medir);medir()}
  const raiz=el('div','luta'),time=el('div','time'),mais=el('button','mais'),bate=el('button','bate'),poderes=[0,1,2].map(()=>el('button','pod'));raiz.id=id;raiz.hidden=true;
  mais.append(el('i'));mais.setAttribute('aria-label','Inventário');desenho(mais.firstChild,'mais');bate.append(el('i'));bate.setAttribute('aria-label','Bater');desenho(bate.firstChild,'punho');
  for(const [i,b] of poderes.entries()){b.append(el('u'),el('i'),el('b'),el('span'));b.setAttribute('aria-label','Poder '+(i+1))}
  raiz.append(time,mais,...poderes,bate);document.getElementById('hud').append(raiz);
  return {raiz,time,mais,bate,poderes};
}
// Um quadradinho: a foto do rosto e o primeiro nome. Quem está trancado ganha um cadeado por cima.
export function quadradinho({nome,cor,foto,tranca=false}){
  const b=el('button','heroi'+(tranca?' tranca':''));b.append(foto??el('canvas'));if(tranca){const i=el('i','cad');desenho(i,'cadeado');b.append(i)}
  b.append(el('b','',nome.split(' ')[0]));b.style.setProperty('--cor',cor);b.setAttribute('aria-label',tranca?nome+', ainda trancado':'Controlar '+nome);return b;
}
