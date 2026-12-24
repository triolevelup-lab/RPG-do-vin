// Um lutador: o corpo (gente/personagem.mjs) mais vida, armas, golpes e o que sente quando apanha.
// Quem decide o que ele faz é o dedo do jogador ou a cabeça dele (ias.mjs); aqui só se cumpre.
import {POSTURAS,COMBOS,REACOES,compasso} from './poses.mjs';
import {ARMAS} from './arsenal.mjs';
import {avancoEm} from '../corpo/corpo.mjs';
export const limita=(v,a,b)=>v<a?a:v>b?b:v,curto=a=>Math.atan2(Math.sin(a),Math.cos(a)),mistura=(a,b,t)=>a+(b-a)*t;
const semArma=()=>{};
const PARADO={x:0,z:0,forca:0};

// L é a luta (luta.mjs): dela vêm os inimigos, os efeitos, o som e as armas em cena.
export function lutador(L,{id,nome,lado,h,vida,raio=.27,forca=1,chefe=false,postura,combo=null,cor=[1,.3,.2],nucleo=[1,1,1],escuro=[.1,.02,.05],firmeza=1,alcance}){
  const f={id,nome,lado,h,vida,vidaMax:vida,raio,forca,chefe,cor,nucleo,escuro,postura,combo,alcance,
    acao:null,entrada:PARADO,alvo:null,quer:0,seguida:0,seguidaAte:0,espera:0,pausa:0,lento:1,ritmo:1,
    clarao:0,po:0,aura:0,auraCor:cor,some:0,tremeX:0,
    fantasma:0,foco:0,absorve:null,preso:0,noChao:0,fundo:0,tonto:0,imune:0,firmeza,equilibrio:firmeza,caido:0,morto:false,fora:false,naLuta:true,
    armas:{longe:null,perto:null},copias:{longe:null,perto:null},naMao:null,recarga:{},feridoHa:9,bateuHa:9,cabeca:null,posa:0};
  const jeito=h.jeito;
  Object.defineProperties(f,{x:{get:()=>h.x},z:{get:()=>h.z},vivo:{get:()=>!f.morto&&!f.fora}});
  const inimigo=o=>o&&o.vivo&&o.lado!==lado;

  // ---------------------------------------------------------------- arma e postura
  function vestirPostura(nome,troca=.12){
    const P=POSTURAS[nome];if(!P||f.posturaAtual===nome)return;f.posturaAtual=nome;
    jeito.guarda=P.guarda;jeito.carregar=P.carregar??semArma;h.armado=P.armado;h.tec.trocar(troca);
  }
  // Qual das armas está na mão: 'longe', 'perto' ou nenhuma (punhos). A outra vai para o lugar dela no corpo.
  f.empunhar=(vaga,troca)=>{
    if(vaga&&!f.armas[vaga])vaga=null;
    f.naMao=vaga;vestirPostura(vaga?ARMAS[f.armas[vaga]].postura:f.postura,troca);
  };
  f.equipar=(vaga,arma)=>{
    const c=f.copias[vaga];if(c)L.armas.guardar(c);
    f.copias[vaga]=arma?L.armas.nova(arma):null;f.armas[vaga]=arma??null;if(f.naMao===vaga||!f.naMao)f.empunhar(f.armas.longe?'longe':f.armas.perto?'perto':null);
  };
  f.arma=()=>f.naMao?ARMAS[f.armas[f.naMao]]:null;
  // Corrompidos trazem as armas na ficha: {arma,postura,pega,guarda}.
  f.equiparInimigo=(vaga,D)=>{f.copias[vaga]=L.armas.nova(D.arma);f.armas[vaga]=D;if(!f.naMao)f.empunharInimigo(vaga,0)};
  f.empunharInimigo=(vaga,troca=.12)=>{if(f.naMao===vaga||!f.armas[vaga])return;f.naMao=vaga;vestirPostura(f.armas[vaga].postura,troca)};
  f.tem=arma=>f.armas.longe===arma||f.armas.perto===arma;
  // De perto usa o que corta; sem nada que corte, as mãos (e as armas ficam guardadas no corpo).
  // Corrompido não troca de arma no meio: a sequência dele vem pronta do ataque (comboDele).
  const vagaDePerto=()=>lado==='corrompido'?f.naMao:f.armas.perto?'perto':ARMAS[f.armas.longe]?.combo&&!f.copias.longe?.fora?'longe':null;
  f.comboAtual=()=>{if(f.comboDele)return f.comboDele;const v=vagaDePerto();return COMBOS[v?ARMAS[f.armas[v]].combo:f.combo]};

  // ---------------------------------------------------------------- lugares do corpo no mundo
  const S=[0,0,0];
  f.noMundo=(x,y,z,s=[0,0,0])=>{const k=h.k,a=Math.sin(h.giro),b=Math.cos(h.giro);x*=k;z*=k;s[0]=h.x+b*x+a*z;s[1]=h.y+y*k;s[2]=h.z-a*x+b*z;return s};
  f.osso=(nome,s,d=S)=>{const m=h.rig.get(nome).world;return f.noMundo(m[0]*d[0]+m[4]*d[1]+m[8]*d[2]+m[12],m[1]*d[0]+m[5]*d[1]+m[9]*d[2]+m[13],m[2]*d[0]+m[6]*d[1]+m[10]*d[2]+m[14],s)};
  // Um ponto da arma que está na mão (z sai pela ponta).
  f.naArma=(x,y,z,s)=>{const m=h.cabo(),p=f.arma()?.pega??f.armas[f.naMao]?.pega??S;if(!m)return f.noMundo(0,1,.3,s);x+=p[0];y+=p[1];z+=p[2];return f.noMundo(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],s)};
  f.distancia=o=>Math.hypot(o.x-h.x,o.z-h.z);
  f.para=o=>Math.atan2(o.x-h.x,o.z-h.z);
  f.virar=g=>{h.rumo=h.yaw=g};

  // ---------------------------------------------------------------- movimentos inteiros
  // eventos: [[segundo, função], ...] em ordem. livre: quando andar já interrompe. avanca multiplica o passo.
  f.fazer=(trilha,o={})=>{
    f.acao?.larga?.(f);
    f.acao={trilha,t:o.de??0,fim:o.fim??trilha.fim,livre:o.livre??o.fim??trilha.fim,ritmo:o.ritmo??1,eventos:o.eventos??[],e:0,feridos:new Set(),avanca:o.avanca??1,impulso:0,firme:o.firme??0,tipo:o.tipo??'gesto',golpes:o.golpes??null,i:o.i??0,alcance:o.alcance??1,arma:o.arma??false,cada:o.cada??null,larga:o.larga??null,segura:o.segura??false,atravessa:o.atravessa??false,nome:o.nome??''};
    h.trilha=trilha;h.quando=f.acao.t;h.tec.trocar(o.troca??.09);return f.acao;
  };
  f.largar=(troca=.12)=>{const a=f.acao;f.acao=null;h.trilha=null;h.tec.trocar(troca);a?.larga?.(f)};
  f.livre=()=>!f.morto&&!f.caido&&!f.tonto&&(!f.acao||f.acao.t>=f.acao.livre)&&!h.noAr;

  // ---------------------------------------------------------------- golpes
  // O próximo golpe do combo. O fim de um é o começo do outro, então a sequência não para no meio.
  f.golpear=()=>{f.quer=.42};
  function mirarNoAlvo(g){
    const a=f.alvo;if(!inimigo(a))return 0;
    const d=f.distancia(a);if(d<4.2)f.virar(f.para(a));
    return limita(d-(g*.62+a.raio),0,.85);
  }
  function comecar(i){
    const C=f.comboAtual(),g=C.golpes[i];f.quer=0;
    const v=vagaDePerto();if(f.naMao!==v)f.empunhar(v,.08);
    if(!f.acao||f.acao.trilha!==C.trilha||f.acao.t>g.de+.02)f.fazer(C.trilha,{de:g.de,troca:.10});
    const a=f.acao;Object.assign(a,{golpes:C.golpes,i,fim:g.ate,livre:g.solta,tipo:'golpe',alcance:C.alcance,arma:!!C.arma,ritmo:f.ritmo*(C.ritmo??1)*(f.foco>0?1.22:1)});a.feridos.clear();a.impulso=mirarNoAlvo(C.alcance);a.falta=a.impulso;f.bateuHa=0;L.aoGolpear?.(f,g,a);
  }

  // ---------------------------------------------------------------- apanhar
  // Devolve o que aconteceu: 'passou' (intangível), 'absorveu', 'pulou', 'feriu' ou 'matou'.
  f.ferir=({dano,de=null,x=de?.x??h.x,z=de?.z??h.z,forca=1,empurra=0,baixo=false,derruba=false,tipo='corte',cor=null})=>{
    if(!f.vivo||f.caido||!f.naLuta)return 'nada';
    if(f.fantasma>0){L.fx?.passou?.(f,x,z);return 'passou'}
    if(baixo&&h.altura>.22)return 'pulou';
    const dx=h.x-x,dz=h.z-z,n=Math.hypot(dx,dz)||1;
    if(f.absorve){f.absorve.guardou+=dano;f.absorve.golpes++;L.fx?.absorveu?.(f,x,z,dano);L.som?.('absorve');return 'absorveu'}
    if(f.imune>0)return 'nada';
    f.vida=Math.max(0,f.vida-dano);f.clarao=Math.max(f.clarao,(f.lado==='heroi'?.42:.9)*(tipo==='bala'||tipo==='poder'?.6:1));f.feridoHa=0;f.pausa=Math.max(f.pausa,.03+.022*forca);if(de)f.quemBateu=de;
    L.fx?.ferida?.(f,dx/n,dz/n,{dano,forca,tipo,cor:cor??de?.cor,de});L.avisar?.('feriu',{f,de,dano,tipo});
    if(f.vida<=0){f.cair(de,dx/n,dz/n);return 'matou'}
    // Equilíbrio: cada golpe tira um pouco. Quando acaba, a pessoa sente de verdade.
    f.equilibrio-=forca;const solto=!(f.acao?.firme>forca);
    if((derruba||f.equilibrio<=0)&&solto){
      f.equilibrio=f.firmeza;f.quer=0;
      if(derruba&&!chefe){f.virar(Math.atan2(-dx,-dz));f.fazer(REACOES.voa.trilha,{fim:REACOES.voa.fim,firme:9,tipo:'chao',troca:.04,avanca:.8+.35*empurra});f.imune=.25;return 'feriu'}
      const R=Math.random()<.5?REACOES.dor1:REACOES.dor2;f.virar(Math.atan2(-dx,-dz));f.fazer(R.trilha,{fim:R.fim,livre:.24,tipo:'dor',troca:.03,avanca:chefe?.3:1});
    }
    if(empurra&&!f.acao?.firme)h.impulso={x:dx/n*empurra*(chefe?.25:1),z:dz/n*empurra*(chefe?.25:1),freio:7};
    return 'feriu';
  };
  f.cair=(de,dx=0,dz=1)=>{
    f.quer=0;f.absorve=null;f.fantasma=0;f.foco=0;
    if(lado==='heroi'){f.caido=.001;f.fazer(REACOES.caido.trilha,{fim:REACOES.caido.fim,firme:9,tipo:'caido',segura:true,troca:.08});L.aoCair?.(f);return}
    f.morto=true;f.virar(Math.atan2(-dx,-dz));f.fazer(REACOES.fim.trilha,{fim:REACOES.fim.fim,firme:9,tipo:'fim',segura:true,troca:.05});L.aoCair?.(f,de);
  };
  f.levantar=(k=.5)=>{f.caido=0;f.vida=Math.max(f.vida,f.vidaMax*k);f.imune=1.6;f.equilibrio=f.firmeza;if(f.acao)f.largar(.22)};

  // ---------------------------------------------------------------- cada quadro
  const cai=(v,dt)=>v>0?Math.max(0,v-dt):v;// relógios que contam para trás
  f.passo=(dt,colisor,chaoEm)=>{
    f.fantasma=cai(f.fantasma,dt);f.foco=cai(f.foco,dt);f.preso=cai(f.preso,dt);f.noChao=cai(f.noChao,dt);f.tonto=cai(f.tonto,dt);f.imune=cai(f.imune,dt);f.espera=cai(f.espera,dt);f.quer=cai(f.quer,dt);f.pausa=cai(f.pausa,dt);
    for(const n in f.recarga)if(f.recarga[n]>0)f.recarga[n]=Math.max(0,f.recarga[n]-dt);
    f.seguidaAte-=dt;f.feridoHa+=dt;f.bateuHa+=dt;f.clarao=Math.max(0,f.clarao-dt*7.5);if(f.feridoHa>1.6)f.equilibrio=Math.min(f.firmeza,f.equilibrio+dt*f.firmeza*.5);
    if(f.morto)f.po=limita((f.acao?.t??2)/1.55-.22,0,1);
    let en=f.entrada;const a=f.acao;
    if(f.quer>0&&!f.morto&&!f.caido&&!f.tonto&&!h.noAr){
      if(!a||a.tipo!=='golpe'&&a.t>=a.livre){if(f.espera<=0)comecar(f.seguidaAte>0?f.seguida:0)}
    }
    if(f.acao){
      const a=f.acao,g=a.golpes?.[a.i],v=(f.pausa>0?.10:1)*(g?compasso(g,a.t,f.quer>0):1)*a.ritmo,t0=a.t;
      a.t=Math.min(a.fim,t0+dt*v);h.quando=a.t;
      let anda=(avancoEm(a.trilha,a.t)-avancoEm(a.trilha,t0))*h.k*a.avanca;
      if(g){// o passo a mais que falta para alcançar o alvo é dado antes do corte
        const ate=g.corte[0]+.03;if(a.falta>0&&t0<ate){const q=Math.min(a.falta,a.impulso*(a.t-t0)/Math.max(.05,ate-g.de));a.falta-=q;anda+=q}
        if(anda>0&&inimigo(f.alvo)&&!a.atravessa&&f.fantasma<=0){const d=f.distancia(f.alvo)-(.34+f.alvo.raio);if(Math.abs(curto(f.para(f.alvo)-h.yaw))<1.1)anda=Math.min(anda,Math.max(0,d))}
        if(a.t>=g.corte[0]&&t0<g.corte[1])L.cortar(f,a,g);
        if(g.impacto&&t0<g.impacto&&a.t>=g.impacto)L.aoPisar?.(f,g,a);
      }
      h.avanca+=anda;
      while(a.e<a.eventos.length&&a.eventos[a.e][0]<=a.t&&f.acao===a)a.eventos[a.e++][1](f,a);
      if(f.acao===a){a.cada?.(f,a,dt);
        if(a.t>=a.fim-1e-5){
          if(g&&f.quer>0&&a.i+1<a.golpes.length)comecar(a.i+1);
          else if(!a.segura){if(g){f.seguida=a.i+1<a.golpes.length?a.i+1:0;f.seguidaAte=.40;if(!f.seguida)f.espera=.16}f.largar(.13)}
        }else if(a.t>=a.livre&&en.forca>.3&&!a.segura){if(g){f.seguida=(a.i+1)%a.golpes.length;f.seguidaAte=.40}f.largar(.11)}
      }
      en=f.acao?PARADO:en;
    }
    if(f.tonto>0||f.preso>0||f.caido>0||f.morto)en=PARADO;
    h.rapidez=(f.foco>0?1.35:1)*(f.rapidez??1);
    if(en.forca>.12)h.rumo=null;else if(!f.acao&&inimigo(f.alvo)&&f.distancia(f.alvo)<9&&!f.caido&&!f.morto)h.rumo=f.para(f.alvo);
    h.guarda=!f.calma;h.passo(en,dt,f.semColisao?null:colisor,chaoEm);
  };
  // Pose, cabelo e arma. Quem está longe ou parado pode ser posado um quadro sim, outro não; a arma,
  // não: ela tem de andar junto com o corpo sempre.
  f.posar=(dt,vento)=>{h.posar(dt,vento);f.fundo+=((f.noChao>0?.27:0)-f.fundo)*(1-Math.exp(-dt*(f.noChao>0?7:4)));if(f.fundo>.003)h.y-=f.fundo*h.k;f.levarArmas()};
  f.levarArmas=()=>{
    h.g=h.giro;h.l1=f.clarao*.9;h.lm=-(.001+f.po);
    for(const v of ['longe','perto']){const c=f.copias[v];if(!c)continue;const A=ARMAS[f.armas[v]]??f.armas[v];
      if(c.fora||h.oculto){c.item.oculto=true;continue}
      if(f.naMao===v||!A.guarda)L.armas.naMao(c,h,A.pega);else L.armas.presa(c,h,A.guarda);c.item.lm=h.lm}
  };
  f.empunhar(null,0);
  return f;
}
