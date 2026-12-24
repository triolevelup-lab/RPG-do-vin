// Os botões de luta na vida normal. Quando o tutorial acaba, quem a gente controla fica com eles: o punho
// funciona, os três poderes e o inventário estão lá mas ainda são segredo, e o quadradinho da outra pessoa
// aparece trancado. Aqui ninguém se machuca: os golpes são no ar, e não saem com alguém na frente.
import {tocavel} from '../jogo/controles.mjs';
import {pincel} from '../nucleo/efeitos.mjs';
import {botoesDeLuta,quadradinho,desenho,reanima,prepararIcones} from './botoes.mjs';
import {efeitos} from './efeitos.mjs';
import {lutador,curto} from './lutador.mjs';
import {LUTA,DUPLA} from './arsenal.mjs';
import {assusta} from '../vida/familia.mjs';
const ROSTO={makoto:{alto:.47,rosto:.115,fundo:[.12,.30,.21]},rachel:{alto:.49,rosto:.115,fundo:[.27,.17,.44]}};
export function punhos(J,K){
  const {R,ui,som,estado:E}=J,{raiz,time,mais,bate,poderes}=botoesDeLuta('livre'),P={},corpo=document.body.classList;
  let f=null,antes=null,resta=0,fotos=null,tinta=null,fx=null,de=null,brilha=0,segurando=false,seg=0,disse=false;
  P.liberado=()=>!!E.viu?.luta&&!!LUTA[E.quem];
  // Uma luta de mentira, só com o que um golpe no ar precisa: o rastro, o som e o susto de quem está perto.
  const L={corrompidos:[],perigos:[],eu:null,parada:true,destrocos:{desenhar(){}},vale:()=>false,depois(){},eco(){},cortar(f,a){if(a.susto===a.i)return;a.susto=a.i;assustar()},aoPisar(){},aoGolpear(f,g,a){a.susto=-1;fx?.golpe(f,g,a);som.tocar('sopro')}};

  // ---------------------------------------------------------------- o que é preparado atrás da tela de carregar
  P.falta=()=>fotos?[]:DUPLA.flatMap(id=>J.pessoas.de(id).falta());
  P.preparar=async aviso=>{
    prepararIcones();if(fotos)return;await J.equipe.trazer(P.falta(),{urgente:true,aviso});
    // quem não está em cena só vem para a foto e vai embora
    const F=K.fotos;fotos=new Map(DUPLA.map(id=>[id,F.pessoa(id,{w:132,h:132,giro:.26,...ROSTO[id]})]));F.fim();for(const id of DUPLA){F.largar(id);if(id!==E.quem)J.pessoas.largar(id)}
    if(!tinta){tinta=pincel(R,['faixa'],400);R.aquecer(tinta);fx=efeitos(L)}de=null;
    ui.novaDica('Segure o punho para emendar dois socos e um chute.');ui.novaDica('O botão + abre o inventário de quem você controla.');
  };

  // ---------------------------------------------------------------- toques
  const pode=()=>!raiz.hidden&&!J.travado&&!J.pausado&&!ui.ocupada,recusa=(b,t)=>{reanima(b,'nao');som.tocar('nao');ui.aviso(t,2200)};
  function naFrente(){const h=J.h;for(const V of [J.povo.lista,J.familia.lista])for(const n of V){if(n.oculto||n.piloto)continue;const x=n.x-h.x,z=n.z-h.z,d=Math.hypot(x,z);if(d<1.75&&Math.abs(curto(Math.atan2(x,z)-h.yaw))<(d<.9?1.3:.75))return true}return false}
  P.bater=()=>{
    if(!pode())return;const nega=J.sentada?'Levante primeiro.':J.objetos.cafe?'Termine o café primeiro.':naFrente()?'“Aqui ninguém é meu inimigo.”':'';
    if(nega){if(!disse){disse=true;recusa(bate,nega)}return}if(J.h.encena)return;
    if(!f){const h=J.h,D=LUTA[E.quem];antes=[h.jeito.guarda,h.jeito.carregar,h.armado];f=lutador(L,{id:E.quem,nome:J.nome(),lado:'heroi',h,vida:1,postura:D.postura,combo:D.combo,cor:D.cor,nucleo:D.nucleo,escuro:D.escuro})}
    f.golpear();resta=1.1;
  };
  tocavel(bate,()=>{segurando=true;seg=0;disse=false;bate.classList.add('preso');P.bater()},()=>{segurando=false;bate.classList.remove('preso')});
  poderes.forEach((b,i)=>{b.classList.add('segredo');b.setAttribute('aria-label',`Habilidade ${i+1}: ainda não se sabe`);desenho(b.children[1],'segredo');b.children[3].textContent='???';tocavel(b,()=>P.usar(i))});
  P.usar=i=>{if(pode())recusa(poderes[i],'Essa habilidade ainda é um mistério.')};
  tocavel(mais,()=>P.abrirBase());
  // O inventário é a mesma janela dos heróis; ela para o jogo enquanto está aberta.
  P.abrirBase=()=>{if(!pode())return;P.parar();const D=LUTA[E.quem];return K.base.abrir({id:E.quem,nome:J.nome(),ficha:D,poderes:[...D.comeca.poderes],armas:{longe:null,perto:null},tem:()=>false})};
  const TECLAS={KeyJ:()=>{disse=false;P.bater()},Digit1:()=>P.usar(0),Digit2:()=>P.usar(1),Digit3:()=>P.usar(2),KeyB:()=>P.abrirBase()};
  addEventListener('keydown',e=>{const q=TECLAS[e.code];if(!q||e.repeat||!pode()||e.target.closest?.('input'))return;e.preventDefault();q()});

  // ---------------------------------------------------------------- quadradinhos
  function montarTime(){
    de=E.quem;time.textContent='';raiz.style.setProperty('--cor',LUTA[de].css);
    for(const id of [de,...DUPLA.filter(o=>o!==de)]){const nome=J.pessoas.nome(id),tranca=id!==de,b=quadradinho({nome,cor:LUTA[id].css,foto:fotos?.get(id),tranca});b.classList.toggle('eu',!tranca);tocavel(b,()=>{if(tranca&&pode())recusa(b,`Ainda não dá para mudar para ${LUTA[id].o} ${nome}.`)});time.append(b)}
  }

  // ---------------------------------------------------------------- o corpo
  // Perto de um golpe a família leva um susto, cada pessoa de vez em quando.
  function assustar(){for(const n of J.familia.lista)if(n.dJog<2.6&&!n.falando&&!n.mudo&&!n.oculto&&!n.caminho&&!(J.tempo-(n.susto??-99)<7)){n.susto=J.tempo;n.toque(1.4,{...assusta,sinal:'sSusto'})}}
  function devolver(){const h=f.h;if(f.acao)f.largar(.12);[h.jeito.guarda,h.jeito.carregar,h.armado]=antes;h.guarda=false;h.rumo=null;f=null}
  // Para de bater e abaixa a guarda: alguém vai falar, sentar, abrir uma porta.
  P.parar=()=>{segurando=false;bate.classList.remove('preso');resta=0;if(f){if(f.acao)f.largar(.12);f.quer=0}};
  P.batendo=()=>!!f&&(!!f.acao||f.quer>0);
  // O pulo espera o golpe chegar na parte que dá para interromper.
  P.solta=()=>{if(!f?.acao)return true;if(f.acao.t<f.acao.livre)return false;f.quer=0;f.largar(.08);return true};
  // Anda e bate com o corpo de quem a gente controla. Devolve falso quando não há golpe nem guarda: aí o passo é o de sempre.
  P.mover=(en,dt,colisor,chaoEm)=>{
    if(!f)return false;const h=f.h;if(h!==J.h||h.encena||J.sentada){devolver();return false}
    if(P.batendo())resta=1.1;else resta-=dt;if(en.forca>.12&&!f.acao)resta=0;
    f.entrada=en;f.calma=resta<=0;f.passo(dt,colisor,chaoEm);if(resta<=0&&!f.acao&&h.tec.estado.guarda<.02)devolver();return true;
  };
  // Depois da pose do quadro: liga e desliga os botões, repete o golpe de quem segura e desenha o rastro.
  P.passo=dt=>{
    const mostra=P.liberado()&&!!fotos&&J.vivo&&!J.luta.ligada&&!J.montada;
    if(raiz.hidden===mostra){raiz.hidden=!mostra;corpo.toggle('livre',mostra);if(!mostra)P.parar()}
    if(mostra){if(de!==E.quem)montarTime();if(segurando&&(seg+=dt)>.22){seg=.02;P.bater()}if(brilha>0&&(brilha-=dt)<=0)for(const b of [bate,mais])b.classList.remove('olha')}
    if(!fx)return;const c=J.cena;fx.passo(dt);if(fx.conta().fitas){tinta.limpar();fx.desenhar(tinta);c.efeitos=tinta}else if(c.efeitos===tinta)c.efeitos=null;
  };
  // A primeira vez que eles aparecem: o punho e o inventário piscam um pouco.
  P.apresentar=(s=9)=>{brilha=s;for(const b of [bate,mais])b.classList.add('olha')};
  P.raiz=raiz;P.botoes={mais,bate,poderes,time};
  return P;
}
