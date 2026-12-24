// O ritmo do jogo. Três contas, e nenhuma delas desenha nada:
// 1. quadros iguais: a tela do celular avisa até 120 vezes por segundo, num ritmo que muda com o esforço. O jogo
//    desenha perto de 60, sempre com o mesmo intervalo, e a placa descansa no meio;
// 2. passos iguais: o tempo que passou é dividido em pedaços de até 1/60 s para andar, bater e esbarrar. Um quadro
//    que atrasou anda tudo o que tinha de andar, em vez de virar câmera lenta;
// 3. nitidez: se muitos quadros seguidos chegam tarde por causa da placa, a imagem é desenhada um pouco menor
//    por um tempo e volta ao normal sozinha. Um engasgo solto não mexe em nada.
const ALVO=1000/60,TARDE=ALVO*1.35,JANELA=30;
export function ritmo(){
  const D=new Float64Array(32),O=new Float64Array(32);let i=0,n=0,visto=0,feito=0,T=ALVO,k=1;
  // de quanto em quanto tempo a tela avisa: um quarto dos avisos vem ainda mais perto do que isto
  function medir(){O.set(D);const V=O.subarray(0,n);V.sort();T=Math.min(34,Math.max(4,V[n>>2]));k=Math.max(1,Math.floor(ALVO/T+.1))}
  return {
    // Este aviso da tela vira quadro?
    vale(agora){
      const d=agora-visto;visto=agora;if(d>2&&d<60){D[i]=d;i=(i+1)%32;if(n<32)n++;if(n>7&&i%8===0)medir()}
      if(agora-feito<(k-.5)*T)return false;feito=agora;return true;
    },
    // Quantos passos iguais cabem neste tempo (em segundos). A folga é para 16,7 ms contar como um passo só.
    passos:dt=>Math.max(1,Math.ceil(dt*60-.06))
  };
}
// escala: 1 é a imagem inteira. "olhar" recebe quanto demorou cada quadro e quanto disso foi conta do jogo (ms).
// Devolve true quando a imagem menor ajudou, mas ainda não chega: aí quem chama baixa a qualidade.
export function nitidez({menor=.6}={}){
  let escala=1,teto=1,quadros=0,tarde=0,conta=0,soma=0,bons=0,ruins=0,desde=0,castigo=20,subiu=-99,inteira=0,volta=0;
  return {
    get escala(){return escala},
    zerar(){escala=teto=1;quadros=tarde=conta=soma=bons=ruins=0;castigo=20;subiu=-99;inteira=volta=0},
    olhar(d,js){
      if(!(d>0&&d<250))return false;// voltou de outra tela ou trocou de mapa: não é peso
      desde+=d/1000;quadros++;conta+=js;soma+=d;if(d>TARDE)tarde++;if(quadros<JANELA)return false;
      const media=soma/quadros,pesou=tarde>JANELA*.2,daPlaca=conta/quadros<ALVO*.55;quadros=tarde=conta=soma=0;
      if(pesou){
        bons=0;if(!daPlaca||desde<volta)return false;if(desde-subiu<4){teto=Math.max(menor,escala*.94);castigo=Math.min(160,castigo*2)}// tentou voltar e não deu: espera mais
        if(escala===1)inteira=media;if(escala>menor+.01){escala=Math.max(menor,escala*.88);ruins=0;return false}
        if(++ruins<6)return false;ruins=0;
        if(media>inteira*.92){escala=teto=1;volta=desde+90;return false}// diminuir não ajudou: não era isso, então a imagem volta inteira
        return true;
      }
      ruins=0;if(++bons>=10&&escala<1){const v=Math.min(1,escala*1.07);if(v<=teto+.001||desde-subiu>castigo){if(v>teto)teto=v;escala=v>.985?1:v;subiu=desde;bons=0}}
      return false;
    }
  };
}
