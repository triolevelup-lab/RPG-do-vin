// A luta: quem está nela, golpes que acertam, projéteis, alvo, câmera e a ordem das coisas.
// O corpo de cada um é de lutador.mjs, as decisões são de ias.mjs, os poderes de poderes.mjs e tudo
// que brilha é de efeitos.mjs. Aqui fica só o que liga um no outro.
import {armamento} from './armamento.mjs';
import {lutador,limita,curto} from './lutador.mjs';
import {ARMAS,PODERES,LUTA,TIME} from './arsenal.mjs';
import {COMBOS,ATAQUES} from './poses.mjs';
import {USAR,INVESTIR,atirar,precisaDe} from './poderes.mjs';
import {pensar} from './ias.mjs';
import {efeitos} from './efeitos.mjs';
import {destrocos} from './destrocos.mjs';
import {CORROMPIDOS,PALETA_CORROMPIDA} from '../gente/corrompidos.mjs';
import {jogadora} from '../gente/personagem.mjs';
import {pincel} from '../nucleo/efeitos.mjs';

const ECOS=3,PERTO=2.35,PARADO={x:0,z:0,forca:0};// linhas a mais na folha de ossos para cada herói: as imagens que ficam para trás
// Quanto cada tipo aguenta e bate. "firmeza" é quantos golpes ele leva antes de balançar.
export const NUMEROS={
  heroi:{dano:17,arma:23,aliado:.60},
  garra:{vida:980,dano:14,firmeza:1.0,anda:.52,corre:.86},cano:{vida:1180,dano:20,firmeza:1.7,anda:.46,corre:.74},bote:{vida:880,dano:13,firmeza:.9,anda:.56,corre:.95},
  chefeA:{vida:4000,dano:13,firmeza:9},chefeB:{vida:3500,dano:11,firmeza:8}
};
export function luta(J){
  const {R,som}=J,L={J,lutadores:[],herois:[],corrompidos:[],eu:null,armas:armamento(R,J.equipe),projeteis:[],perigos:[],tempo:0,lento:1,lentoAte:0,treme:0,fase:'nada',ligada:false,parada:false,fx:null,destrocos:null,grupos:[],colisor:null,cena:null,aoVencer:null,ouvintes:new Set()};
  const vagas=[],moldes=new Map();
  L.som=n=>som.tocar(n);
  L.avisar=(nome,dado)=>{for(const f of L.ouvintes)f(nome,dado)};
  const marcados=[];L.depois=(t,fn)=>marcados.push({t,fn});
  L.tremer=v=>{L.treme=Math.min(.42,Math.max(L.treme,v))};
  L.devagar=(k,t)=>{L.lento=k;L.lentoAte=t};

  // ---------------------------------------------------------------- quem entra
  // Tudo que precisa vir da oficina antes de a zona abrir.
  L.falta=(comuns=['comum1','comum2','comum3'],chefes=['chefeA','chefeB'])=>[
    ...TIME.flatMap(id=>J.pessoas.de(id).falta()),
    ...[...comuns,...chefes].filter(id=>!moldes.get(id)).map(id=>[['corrompido',id],m=>{if(!moldes.get(id))moldes.set(id,R.malhaGente(m))}]),
    ...L.armas.falta(['lancador','arco','flecha','lamina','pistola','cano','fuzil','pistolaB','machadinhaA','machadinhaB'])];
  L.molde=id=>moldes.get(id);
  // As linhas de cada um na folha de ossos. As imagens que ficam para trás moram no fundo dela: quase nunca mudam.
  function vaga(h,n=1,fundo=false){const v=R.vaga(h.total,n,fundo);for(let i=0;i<n;i++)v.por(h.ossos,i);vagas.push(v);return v}
  function heroi(id,x,z,g){
    const p=J.pessoas.de(id),h=p.h(),D=LUTA[id];h.levar(x,z,g);h.livre=true;
    h.rosto={fecha:0,sorri:0,brava:0,grito:0};
    const f=lutador(L,{id,nome:p.nome,lado:'heroi',h,vida:D.vida,raio:.25,forca:NUMEROS.heroi.dano,postura:D.postura,combo:D.combo,cor:D.cor,nucleo:D.nucleo,escuro:D.escuro,firmeza:3.2});
    f.ficha=D;f.poderes=[...D.comeca.poderes];f.ossos=vaga(h);h.l0=f.ossos.linha;f.sombras=vaga(h,ECOS,true);f.ecos=[];
    const g1={malha:p.cabeca(),ossos:f.ossos,lista:[h],aura:new Float32Array(4)},g2={malha:p.roupa(),ossos:f.ossos,lista:[h],aura:g1.aura,ecos:f.ecos};
    f.grupos=[g1,g2];L.grupos.push(g1,g2);L.herois.push(f);L.lutadores.push(f);
    if(D.comeca.perto)f.equipar('perto',D.comeca.perto);if(D.comeca.longe)f.equipar('longe',D.comeca.longe);f.empunhar(f.armas.longe?'longe':null,0);
    return f;
  }
  // A cor da corrupção: vermelha em todos e violeta nela, como na folha dos dois chefes.
  const CORES_ESCURAS={todos:{cor:[.92,.10,.20],nucleo:[1,.86,.80],escuro:[.09,.02,.13]},chefeB:{cor:[.66,.20,1],nucleo:[1,.90,1],escuro:[.06,.01,.14]}};
  // Corrompidos do mesmo molde dividem a malha: uma linha da folha de ossos para cada um.
  L.corrompido=(id,x,z,g,pal=0,k=0)=>{
    const D=CORROMPIDOS[id],N=NUMEROS[D.tipo],h=jogadora(x,z,g,{jeito:{...D.jeito},ficha:D.ficha,cadeias:D.cadeias,homem:D.homem,k:(D.k??1)*(1+k)});
    h.homem=D.homem?3:-1;h.pal=pal;h.levar(x,z,g);h.livre=true;
    const f=lutador(L,{id,nome:D.nome,lado:'corrompido',h,vida:N.vida,raio:D.chefe?.30:.27,forca:N.dano,chefe:!!D.chefe,postura:D.postura,...(CORES_ESCURAS[id]??CORES_ESCURAS.todos),firmeza:N.firmeza,alcance:1});
    f.ficha=D;f.numeros=N;f.tipo=D.tipo;f.anda=N.anda;f.corre=N.corre;f.pal=pal;
    const t=L.grupos.find(q=>q.molde===id)??(()=>{const q={molde:id,malha:moldes.get(id),ossos:null,lista:[],aura:new Float32Array(4),paleta:D.chefe?null:L.paleta()};L.grupos.push(q);return q})();
    f.ossos=vaga(h);t.ossos??=f.ossos;h.l0=f.ossos.linha;f.linha=t.lista.length;t.lista.push(h);f.grupo=t;
    for(const [vaga,a] of Object.entries(D.armas??{}))f.equiparInimigo(vaga,a);
    L.corrompidos.push(f);L.lutadores.push(f);return f;
  };
  let paleta=null;L.paleta=()=>paleta??=R.texturaPaleta(PALETA_CORROMPIDA.length,new Uint8Array(PALETA_CORROMPIDA.flatMap(p=>p.flatMap(c=>[...c.map(v=>Math.round(limita(v,0,1)*255)),255]))));

  L.montar=(c,{herois,comuns=[],chefes=[]})=>{
    L.cena=c;L.colisor=c.colisor;if(!L.pincel){L.pincel=pincel(R);R.aquecer(L.pincel)}c.efeitos=L.pincel;L.fx=efeitos(L,L.pincel);L.destrocos=destrocos(L,c);
    herois.forEach(([id,x,z,g])=>heroi(id,x,z,g));comuns.forEach(a=>L.corrompido(...a));chefes.forEach(a=>L.corrompido(...a));
    L.controlar(L.herois[0],true);c.gente=[...L.grupos,...L.armas.gente(['lancador','arco','flecha','lamina','pistola','cano','fuzil','pistolaB','machadinhaA','machadinhaB'])];
    for(let i=0;i<30;i++)for(const f of L.lutadores){f.h.passo({},1/60);f.h.posar(1/60)}for(const f of L.lutadores)f.posar(1/60,0);
    L.ligada=true;
  };
  L.soltar=()=>{
    L.ligada=false;L.fx?.limpar();L.armas.soltar();for(const v of vagas)v.soltar();vagas.length=0;if(paleta){R.soltarTextura(paleta);paleta=null}
    for(const m of moldes.values())m.soltar();moldes.clear();L.pincel?.soltar();L.pincel=null;for(const id of TIME)J.pessoas.largar(id);
    L.lutadores.length=L.herois.length=L.corrompidos.length=L.grupos.length=L.projeteis.length=marcados.length=L.perigos.length=0;L.ouvintes.clear();if(L.cena)L.cena.efeitos=null;
  };

  // ---------------------------------------------------------------- quem o jogador controla
  L.controlar=(f,quieto)=>{
    if(!f||f.caido||L.eu===f)return false;const v=L.eu;L.eu=f;J.h=f.h;if(v){v.entrada={x:0,z:0,forca:0};v.quer=0}
    // o golpe que a pessoa estava dando sozinha não segura quem acabou de pegar o controle
    const a=f.acao;f.quer=0;if(a&&(a.tipo==='golpe'||a.tipo==='tiro'))a.livre=Math.min(a.livre,a.t);
    f.cabeca=null;if(!quieto){L.fx.troca(f);L.som('trocaHeroi')}L.avisar('trocou',f);return true;
  };
  const vale=(f,o)=>o&&o.vivo&&!o.caido&&o.naLuta&&o.lado!==f.lado;L.vale=vale;
  // O melhor alvo: perto, de preferência para onde o analógico (ou o corpo) aponta.
  L.alvoDe=(f,max=13,rumo=null,abre=1.35)=>{
    let m=null,p0=1e9;for(const o of L.lutadores){if(!vale(f,o)||f.lado==='corrompido'&&o.fantasma>0)continue;
      const d=f.distancia(o);if(d>max)continue;const a=rumo===null?Math.abs(curto(f.para(o)-f.h.yaw))*.35:Math.abs(curto(f.para(o)-rumo));if(rumo!==null&&a>abre)continue;
      const p=d*(1+a*(rumo===null?.6:1.3))-(o===f.alvo?.9:0);if(p<p0){p0=p;m=o}}
    return m;
  };
  // O desenho do botão grande: punho perto, arma longe. Quem não tem arma de longe só tem o punho.
  let modo='perto';
  L.modo=()=>{const f=L.eu,a=f?.alvo,d=vale(f,a)?f.distancia(a):99,tem=!!f?.armas.longe;modo=!tem?'perto':d<PERTO-(modo==='longe'?.25:0)?'perto':'longe';return modo};
  // O pulo espera o golpe chegar na parte que dá para interromper.
  L.solta=()=>{const f=L.eu,a=f?.acao;if(!f||f.caido||f.morto||f.tonto>0||f.preso>0||a&&(a.segura||a.t<a.livre))return false;if(a){f.quer=0;f.largar(.08)}return true};
  L.atacar=()=>{const f=L.eu;if(!f||L.parada||f.caido||f.morto)return;if(L.modo()==='longe')f.querTiro=.35;else f.golpear()};
  // Um ataque de corrompido por nome: serve para ver cada um sozinho, sem esperar a vez dele.
  L.investir=(f,nome,...r)=>INVESTIR[nome](L,f,...r);
  // Um poder do botão i. Devolve por que não deu, para a tela explicar.
  L.poder=(f,i)=>{
    const id=f.poderes[i],P=PODERES[id];if(!id||L.parada)return 'nada';if(f.recarga[id]>0)return 'recarga';const p=precisaDe(f,id);if(p)return p;
    if(f.caido||f.morto||f.h.noAr||f.tonto>0)return 'nada';if(id==='absorver'&&f.absorve){f.absorve.solta?.();return 'foi'}
    if(f.acao&&f.acao.tipo!=='golpe'&&f.acao.t<f.acao.livre)return 'nada';
    if(USAR[id](L,f)===false)return 'longe';f.recarga[id]=P.recarga;grita(f,.55);L.avisar('poder',{f,id});return 'foi';
  };

  // ---------------------------------------------------------------- acertar
  L.dano=(f,k)=>{const b=f.lado==='heroi'?(f===L.eu?1:NUMEROS.heroi.aliado)*(f.foco>0?1.5:1):1;return Math.max(1,Math.round(f.forca*k*b*(.92+.16*Math.random())))};
  L.cortar=(f,a,g)=>{
    const alc=a.alcance*f.h.k,meia=g.volta?Math.PI:a.arma?1.20:.85,peso=a.arma&&f.lado==='heroi'?NUMEROS.heroi.arma/NUMEROS.heroi.dano:1;let bateu=false;
    for(const o of L.lutadores){
      if(!vale(f,o)||a.feridos.has(o))continue;const d=f.distancia(o);if(d>alc+o.raio||d>.6&&Math.abs(curto(f.para(o)-f.h.yaw))>meia)continue;
      a.feridos.add(o);const forte=(g.dano??1)>=2,r=o.ferir({dano:L.dano(f,g.forca*(g.dano?1.25:1)*peso),de:f,forca:g.forca,empurra:g.empurra??(forte?4.2:1.5),derruba:forte&&f.lado==='heroi',baixo:f.lado==='corrompido',tipo:a.arma?'corte':'impacto'});
      if(r==='feriu'||r==='matou'){bateu=true;f.h.tec.bater(g.forca*.5);f.pausa=Math.max(f.pausa,.045+.026*g.forca);L.tremer((f===L.eu||o===L.eu?.05:.018)*g.forca);L.som(forte?'pesado':a.arma?'corteEntra':'soco')}
      else if(r==='absorveu')f.pausa=.10;
    }
    if(L.destrocos.golpe(f.x+Math.sin(f.h.yaw)*alc*.7,f.z+Math.cos(f.h.yaw)*alc*.7,alc*.55,g.forca,a.feridos,f)&&!bateu)f.pausa=Math.max(f.pausa,.05);
  };
  // Tudo que está num círculo (ondas, explosões).
  L.emVolta=(f,x,z,r,op,visto)=>{let n=0;for(const o of L.lutadores){if(!vale(f,o)||visto?.has(o))continue;const d=Math.hypot(o.x-x,o.z-z);if(d>r+o.raio)continue;visto?.add(o);const q=o.ferir({...op,de:f,x,z,dano:L.dano(f,op.k*(op.cai?1-op.cai*limita(d/r,0,1):1))});if(q==='feriu'||q==='matou')n++}L.destrocos.golpe(x,z,r,2.2,visto,f);return n};
  L.aoGolpear=(f,g,a)=>{if((g.dano??1)>=2)grita(f,.35);L.fx.golpe(f,g,a);L.som(f.lado==='heroi'?a.arma?'corta':'sopro':'garra')};
  L.aoPisar=(f,g)=>{const s=Math.sin(f.h.yaw),c=Math.cos(f.h.yaw);L.fx.pancada(f,f.x+s*.75,f.z+c*.75,g.forca);L.tremer(.05*g.forca);L.som('pancada')};
  L.aoCair=(f,de)=>{
    if(f.lado==='heroi'){f.volta=7.5;L.avisar('caiu',f);if(L.eu===f)L.trocaEm=.75;return}
    L.fx.fim(f);L.som('morre');L.avisar('matou',f);
    const resta=L.corrompidos.filter(o=>o.vivo&&o.naLuta).length;if(!resta){L.devagar(.32,.9);L.tremer(.12)}
  };

  // ---------------------------------------------------------------- projéteis
  // Disco, flecha, bala: andam em linha, acertam quem cruzam e avisam no fim. "volta" é o disco indo para a mão.
  L.disparar=p=>{const q={t:0,andou:0,raio:.20,fura:false,feridos:new Set(),y:1.05,vy:0,fase:'vai',giro:0,forca:1,k:1,vivo:true,...p};q.dx=Math.sin(q.g);q.dz=Math.cos(q.g);L.projeteis.push(q);return q};
  const giraQ=(eixo,a)=>{const s=Math.sin(a/2);return [eixo[0]*s,eixo[1]*s,eixo[2]*s,Math.cos(a/2)]},vezQ=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const mao=[0,0,0];
  function voar(p,dt){
    p.t+=dt;const x0=p.x,z0=p.z;
    if(p.fase==='volta'){
      p.de.osso('handR',mao);const dx=mao[0]-p.x,dy=mao[1]-p.y,dz=mao[2]-p.z,d=Math.hypot(dx,dz)||1e-3,v=Math.min(d/dt,p.v*(.6+p.t*1.6));p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;p.y+=dy*Math.min(1,dt*9);
      if(d<.55||p.t>2.2){p.vivo=false;p.aoVoltar?.(p);return}
    }else{
      p.v*=Math.exp(-dt*(p.freio??0));const v=p.v*dt;p.x+=p.dx*v;p.z+=p.dz*v;p.vy-=(p.peso??0)*dt;p.y+=p.vy*dt;p.andou+=v;
    }
    for(const o of L.lutadores){
      if(!p.de||!vale(p.de,o)||p.feridos.has(o))continue;const ux=p.x-x0,uz=p.z-z0,l2=ux*ux+uz*uz||1e-6,t=limita(((o.x-x0)*ux+(o.z-z0)*uz)/l2,0,1),d=Math.hypot(o.x-x0-ux*t,o.z-z0-uz*t);
      if(d>p.raio+o.raio)continue;p.feridos.add(o);
      const r=o.ferir({dano:L.dano(p.de,p.k),de:p.de,x:p.fase==='volta'?p.x:p.de.x,z:p.fase==='volta'?p.z:p.de.z,forca:p.forca,empurra:p.empurra??1.2,derruba:p.derruba,tipo:p.tipoDeDano??'corte'});if(r==='nada'||r==='pulou')continue;
      p.aoAcertar?.(p,o,r);if(r==='passou')continue;if(!p.fura&&p.fase!=='volta'){termina(p,'alvo',o);if(!p.vivo||p.fase==='volta')return}
    }
    if(p.fase==='vai'){
      if(L.destrocos.golpe(p.x,p.z,p.raio+.12,p.forca,p.feridos,p.de)&&!p.fura&&!p.volta)return termina(p,'coisa');
      if(!p.atravessa&&!L.colisor.livre(p.x,p.z,.05)&&p.andou>.4){p.x=x0;p.z=z0;return termina(p,'parede')}
      const c=L.cena.lim;if(p.andou>p.alcance||p.x<c.x0-1||p.x>c.x1+1||p.z<c.z0-1||p.z>c.z1+1)return termina(p,'fim');
    }
  }
  function termina(p,como,o){p.aoFim?.(p,como,o);if(p.volta&&p.fase==='vai'){p.fase='volta';p.t=0;p.feridos.clear();p.k*=.7;p.v=Math.max(p.v,11)}else p.vivo=false}

  // ---------------------------------------------------------------- cada passo
  // A conta da luta: movimento, golpe, desvio e projétil, em pedaços de até 1/60 s. Num quadro atrasado ela roda
  // mais de uma vez, então o golpe acerta igual em qualquer celular. O que aparece fica em L.mostrar.
  let passou=0;
  L.passo=(dt0,en)=>{
    if(L.lentoAte>0){L.lentoAte-=dt0;if(L.lentoAte<=0)L.lento=1}
    const dt=dt0*L.lento;L.tempo+=dt;L.treme*=Math.exp(-dt0*9);
    for(let i=marcados.length-1;i>=0;i--){const m=marcados[i];if((m.t-=dt)<=0){marcados.splice(i,1);m.fn()}}
    // quem a gente controla caiu: depois de um instante o controle passa para quem está de pé, a não ser que a pessoa já tenha escolhido
    if(L.trocaEm>0)L.trocaEm-=dt0;else if(L.eu?.caido>0)L.controlar(L.herois.find(f=>!f.caido));
    const eu=L.eu;
    for(let i=L.perigos.length-1;i>=0;i--){const q=L.perigos[i];q.t+=dt;if(q.t>q.dura||!q.de.vivo)L.perigos.splice(i,1)}
    // o jogador
    if(eu){
      eu.entrada=eu.guiado??(L.parada||J.travado?{x:0,z:0,forca:0}:{x:en.x,z:en.z,forca:en.forca,correr:en.correr||en.forca>.9,pular:en.pular});
      const mexe=en.forca>.3;const novo=mexe?L.alvoDe(eu,11,Math.atan2(en.x,en.z),1.1):null;
      if(novo&&(!eu.acao||eu.quer<=0))eu.alvo=novo;else if(!vale(eu,eu.alvo)||eu.distancia(eu.alvo)>12)eu.alvo=L.alvoDe(eu);
      // quem encostou toma o lugar de um alvo distante: o soco e os poderes vão nele
      else if(!eu.acao&&eu.distancia(eu.alvo)>2.6)eu.alvo=L.alvoDe(eu,2.6)??eu.alvo;
      if(eu.querTiro>0){eu.querTiro-=dt;if(eu.livre()&&atirar(L,eu)){eu.querTiro=0;L.avisar('tiro',eu)}}
    }
    for(const f of L.lutadores){
      if(f.fora)continue;
      if(f.caido>0){f.caido+=dt;if((f.volta-=dt)<0){f.levantar(.5);L.fx.levantou(f);L.avisar('levantou',f)}}
      if(f!==eu&&!L.parada&&!L.quietos)pensar(L,f,dt);else if(f!==eu)f.entrada=f.guiado??PARADO;// guiado: a cena manda andar
      if(f.lado==='heroi'&&f.vida>0&&f.feridoHa>4)f.vida=Math.min(f.vidaMax,f.vida+f.vidaMax*.018*dt);
      f.passo(dt,L.colisor,L.cena.chaoEm);
      if(f.morto&&f.acao?.t>=f.acao?.fim-.02){f.fora=true;f.h.oculto=true}
    }
    afastar();dentro();
    for(const p of L.projeteis)if(p.vivo)voar(p,dt);for(let i=L.projeteis.length-1;i>=0;i--)if(!L.projeteis[i].vivo){if(L.projeteis[i].copia)L.armas.guardar(L.projeteis[i].copia);L.projeteis.splice(i,1)}
    passou+=dt;
  };
  // ---------------------------------------------------------------- cada quadro
  L.mostrar=()=>{
    const dt=passou,eu=L.eu,d2=L.vez=(L.vez??0)+1;passou=0;if(!dt)return;
    for(const f of L.lutadores){if(f.fora)continue;
      // quem está só esperando longe é posado um quadro sim, outro não
      const folga=f!==eu&&!f.acao&&f.lado==='corrompido'&&(d2+f.linha)%2===1&&f.clarao<=0;f.dtGuardado=(f.dtGuardado??0)+dt;if(folga&&f.dtGuardado<.05){f.levarArmas();continue}
      f.posar(f.dtGuardado,.25);f.dtGuardado=0;f.mudou=true}
    for(const p of L.projeteis)if(p.copia){p.giro+=dt*(p.gira??0);
      if(p.disco)L.armas.solta(p.copia,p.x,p.y,p.z,vezQ(giraQ([0,1,0],p.g),vezQ(giraQ([0,0,1],p.tomba??0),vezQ(giraQ([0,1,0],p.giro),giraQ([0,0,1],Math.PI/2)))),p.tamanho??1);
      else{const s=Math.atan2(p.vy,p.v);L.armas.solta(p.copia,p.x,p.y,p.z,vezQ(giraQ([0,1,0],p.g),giraQ([1,0,0],-s)),p.tamanho??1.15)}}
    aparencia(dt);L.destrocos.passo(dt);L.fx.passo(dt);
  };
  // Ninguém ocupa o lugar do outro: empurra devagar quem se encostou.
  function afastar(){
    const V=L.lutadores;for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){
      const a=V[i],b=V[j];if(a.fora||b.fora||a.morto||b.morto||a.fantasma>0||b.fantasma>0||a.acao?.atravessa||b.acao?.atravessa)continue;
      let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const m=a.raio+b.raio+(a.lado===b.lado?.22:.06);if(d>=m)continue;if(d<1e-3){dx=.01;dz=.01;d=.014}
      const k=(m-d)/d*.35,pa=a===L.eu||a.chefe&&!b.chefe?.15:b===L.eu||b.chefe&&!a.chefe?.85:.5;a.h.x-=dx*k*pa;a.h.z-=dz*k*pa;b.h.x+=dx*k*(1-pa);b.h.z+=dz*k*(1-pa)}
  }
  // Ninguém sai da rua: um empurrão contra a cerca nunca põe alguém do outro lado, onde a luta não teria fim.
  function dentro(){const A=L.cena.arena;if(A)for(const f of L.lutadores)if(f.naLuta&&!f.fora&&!f.semColisao){const h=f.h;h.x=Math.max(A.x0,Math.min(A.x1,h.x));h.z=Math.max(A.z0,Math.min(A.z1,h.z))}}
  // O rosto de quem luta: sobrancelha fechada, grito no golpe forte e olhos apertados quando apanha.
  const grita=(f,s)=>{if(f.h.rosto){f.h.rosto.grito=1;f.h.falar(s)}};
  function cara(f,dt){const r=f.h.rosto;if(!r)return;const b=f.calma?.10:f.caido>0?.2:f.foco>0?.85:.52,o=f.caido>0||f.clarao>.14?1:0;r.brava+=(b-r.brava)*(1-Math.exp(-dt*7));r.fecha+=(o-r.fecha)*(1-Math.exp(-dt*(o?40:9)));if(f.calma)r.grito=0}
  // Brilho do poder na beira do corpo, corpo transparente e as imagens que ficam para trás.
  function aparencia(dt){
    for(const f of L.lutadores){
      const alvo=f.absorve?.30+Math.min(.35,f.absorve.guardou/400):f.fantasma>0?1:f.foco>0?.75:Math.min(f.id==='crane'?.55:1,f.carga??0);f.aura+=(alvo-f.aura)*(1-Math.exp(-dt*9));
      cara(f,dt);const some=f.fantasma>.25?.58:0;f.some+=(some-f.some)*(1-Math.exp(-dt*12));if(f.some<.02&&!some)f.some=0;
      for(const g of f.grupos??(f.grupo&&f.chefe?[f.grupo]:[])){const c=f.auraCor;g.aura[0]=c[0];g.aura[1]=c[1];g.aura[2]=c[2];g.aura[3]=f.aura;g.some=f.some}
      if(f.ecos)for(let i=f.ecos.length-1;i>=0;i--){const e=f.ecos[i];e.t+=dt;if(e.t>=e.dura)f.ecos.splice(i,1)}
    }
  }
  // Deixa uma imagem do corpo parada onde ele está agora.
  let vezEco=0;
  L.eco=(f,dura=.45,forca=.75)=>{if(!f.ecos)return;const l=vezEco++%ECOS;for(let i=f.ecos.length-1;i>=0;i--)if(f.ecos[i].l===l)f.ecos.splice(i,1);
    f.sombras.por(f.h.ossos,l);const h=f.h;f.ecos.push({l,t:0,dura,forca,item:{x:h.x,y:h.y,z:h.z,g:h.giro,k:h.k,l0:f.sombras.linha+l,lm:-.001,l1:0,homem:h.homem,pisca:0,sorri:0}})};
  // Anota a pose de quem mudou e monta a lista dos efeitos. O render manda tudo junto antes de desenhar.
  L.mandar=()=>{for(const f of L.lutadores)if(!f.fora&&f.mudou!==false){f.ossos.por(f.h.ossos);f.mudou=false}L.pincel.limpar();L.fx.desenhar(L.pincel)};

  // ---------------------------------------------------------------- câmera
  // Acompanha quem luta e puxa um pouco para o alvo; abre quando o grupo se espalha.
  const olho={x:0,z:0,a:7.6};
  L.camera=asp=>{
    const f=L.eu;if(!f)return null;if(L.foco)return L.foco;let x=f.x,z=f.z,longe=0;const a=f.alvo;
    if(vale(f,a)){const d=f.distancia(a),k=limita(1-(d-3)/9,.12,.36);x+=(a.x-x)*k;z+=(a.z-z)*k;longe=limita((d-3.5)/6,0,1)}
    const base=limita(6.0/asp,6.8,11.5)*[1,.84,1.18][J.estado.zoom];olho.x=x;olho.z=z;olho.a=base*(1+.16*longe);return {x,z,y:.75,alto:olho.a};
  };
  L.ataquesDe=ATAQUES;L.combosDe=COMBOS;L.ARMAS=ARMAS;
  return L;
}
