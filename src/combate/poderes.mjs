// O que cada poder faz, na ordem em que acontece: o gesto do corpo, quem é atingido e quando o efeito
// aparece. A beleza é de efeitos.mjs; aqui ficam o tempo e a conta. Também moram aqui os tiros comuns.
import {GESTOS,ATAQUES,COMBOS} from './poses.mjs';
import {ARMAS,PODERES} from './arsenal.mjs';
import {limita} from './lutador.mjs';
const frente=(f,d,g=f.h.yaw)=>[f.x+Math.sin(g)*d,f.z+Math.cos(g)*d];
const virarPara=(f,a)=>{if(a)f.virar(f.para(a))};
export const precisaDe=(f,id)=>{const p=PODERES[id].precisa;return p&&!f.tem(p)?p:null};
const vagaDe=(f,arma)=>f.armas.longe===arma?'longe':'perto';
const passo=(a,b,t)=>{t=limita((t-a)/(b-a),0,1);return t*t*(3-2*t)};

// ---------------------------------------------------------------- tiros comuns
const maoD=[0,0,0],boca=[0,0,0];
// O disco sai da mão, corta e volta sozinho. Enquanto está fora, a mão fica vazia.
function lancarDisco(L,f,g,op={}){
  const c=f.copias.longe;if(!c)return null;f.osso('handR',maoD);c.fora=true;const copia=L.armas.nova('lancador');
  const p=L.disparar({de:f,tipo:'disco',disco:true,copia,x:maoD[0]+Math.sin(g)*.3,y:maoD[1],z:maoD[2]+Math.cos(g)*.3,g,v:15.5,freio:.55,alcance:ARMAS.lancador.alcance,raio:.34,volta:true,gira:34,tomba:.28,k:1.45,forca:1.2,
    aoAcertar:(p,o)=>{L.fx.toque(p,o);L.som('corteEntra')},aoFim:(p,como)=>L.fx.discoVolta(p,como),
    aoVoltar:()=>{c.fora=false;L.fx.pegou(f);L.som('pegou')},...op});
  L.fx.seguir(p,op.carregado?'discoCarregado':'disco');return p;
}
const TIRO={
  arremesso(L,f,g){const G=GESTOS.arremesso;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,tipo:'tiro',ritmo:1.12,eventos:[[G.solta,()=>{L.som('disco');lancarDisco(L,f,g())}]],larga:recolhe(L)})},
  flecha(L,f,g){
    const G=GESTOS.flecha,c=f.copias.longe;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,tipo:'tiro',ritmo:f.foco>0?1.45:1.12,
      cada:(q,a)=>{const k=a.t<G.solta?passo(G.puxa[0],G.puxa[1],a.t):0;c.puxa=.44*k;c.comFlecha=a.t<G.solta},
      eventos:[[.05,()=>L.som('corda')],[G.solta,()=>{L.som('flecha');soltaFlecha(L,f,g(),{})}]],larga:()=>{c.puxa=0;c.comFlecha=false}});
  },
  tiro(L,f,g){const G=GESTOS.tiro;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,tipo:'tiro',troca:f.ultimoTiro>L.tempo-.6?.03:.09,ritmo:f.foco>0?1.3:1,eventos:[[G.solta,()=>{f.ultimoTiro=L.tempo;L.som('tiro');bala(L,f,g(),{k:.72,cor:f.cor})}]]})}
};
const recolhe=L=>f=>{const c=f.copias.longe;if(c&&f.arma()===ARMAS.lancador&&c.fora&&!L.projeteis.some(p=>p.vivo&&p.de===f&&p.volta))c.fora=false};
function soltaFlecha(L,f,g,op){
  f.naArma(0,-.32,0,boca);const copia=L.armas.nova('flecha',24);
  const p=L.disparar({de:f,tipo:'flecha',copia,x:boca[0],y:boca[1],z:boca[2],g,v:26,vy:0,alcance:ARMAS.arco.alcance,raio:.16,k:2.0,forca:1.1,tipoDeDano:'flecha',aoAcertar:(p,o)=>{L.fx.toque(p,o);L.som('flechaEntra')},aoFim:(p,como)=>L.fx.flechaParou(p,como),...op});
  L.fx.solta(f,boca,g);L.fx.seguir(p,op.especial?'perfurante':'flecha');return p;
}
export function bala(L,f,g,{k=1,cor=[1,.8,.4],v=34,abre=.03,y,dano,comprida=1}={}){
  f.naArma(0,-.20,.04,boca);g+=(Math.random()-.5)*abre;
  const p=L.disparar({de:f,tipo:'bala',x:boca[0],y:y??boca[1],z:boca[2],g,v,alcance:13,raio:.12,k,forca:.55,empurra:.5,tipoDeDano:'bala',aoAcertar:(p,o)=>L.fx.toque(p,o),aoFim:(p,como)=>L.fx.balaParou(p,como)});
  p.cor=cor;p.comprida=comprida;L.fx.boca(boca[0],boca[1],boca[2],g,cor,k);L.fx.seguir(p,'bala');return p;
}
// Golpe de longe com a arma da mão. Mira no alvo; sem alvo, sai reto para onde o corpo olha.
export function atirar(L,f){
  const id=f.armas.longe,A=ARMAS[id];if(!A?.longe||f.copias.longe?.fora)return false;
  if(f.naMao!=='longe')f.empunhar('longe',.08);const a=L.vale(f,f.alvo)&&f.distancia(f.alvo)<A.alcance+2.5?f.alvo:null;virarPara(f,a);
  TIRO[A.longe](L,f,()=>{const q=a&&a.vivo?adianta(f,a,A.longe):f.h.yaw;f.virar(q);return q});return true;
}
// Mira um pouco à frente de quem está andando.
function adianta(f,a,tipo){const v=tipo==='tiro'?34:tipo==='flecha'?26:15,t=f.distancia(a)/v,h=a.h,s=h.vel*(a.acao?0:1);return Math.atan2(a.x+Math.sin(h.yaw)*s*t-f.x,a.z+Math.cos(h.yaw)*s*t-f.z)}

// ---------------------------------------------------------------- poderes
// Investida em linha: atravessa até um pouco depois do alvo e junta quem ficou no caminho.
function linha(L,f,G,{alcance=7.5,passa=1.5,base,max=1.9,raio=.75}){
  const a=L.vale(f,f.alvo)&&f.distancia(f.alvo)<alcance?f.alvo:null;virarPara(f,a);
  const avanca=limita(((a?f.distancia(a):base)+passa)/base,.75,max),pegos=new Set();
  const cada=(q,s)=>{if(s.t<G.corte[0]||s.t>G.corte[1]+.06)return;for(const o of L.lutadores)if(L.vale(f,o)&&!pegos.has(o)&&f.distancia(o)<raio+o.raio){pegos.add(o);L.fx.cruzou(f,o,s.nome)}};
  return {avanca,pegos,cada};
}
const sozinho=f=>f.alvo;
export const USAR={
  // ---- Crane
  carregado(L,f){
    const G=GESTOS.carregado,c=f.copias.longe;if(c.fora)return false;f.empunhar('longe',.08);virarPara(f,L.vale(f,sozinho(f))?f.alvo:null);
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:3,tipo:'poder',nome:'carregado',larga:q=>{f.carga=0;recolhe(L)(q)},cada:(q,a)=>{f.carga=a.t<G.solta?passo(.05,.6,a.t)*1.1:0;if(a.t<G.solta-.1&&L.vale(f,f.alvo))f.virar(f.para(f.alvo))},eventos:[
      [.06,()=>{L.fx.carrega(f,G.solta-.06);L.som('carrega')}],
      [G.solta,()=>{L.som('discoForte');L.tremer(.10);const g=f.h.yaw;L.fx.arremessoForte(f,g);
        lancarDisco(L,f,g,{carregado:true,fura:true,v:19,freio:.9,alcance:9.5,raio:.62,k:3.4,forca:2.2,derruba:true,empurra:3,tamanho:1.35,gira:46,tomba:.12,
          aoFim:(p,como)=>{L.fx.explosao(f,p.x,.95,p.z,2.5);L.som('explosao');L.tremer(.24);L.emVolta(f,p.x,p.z,2.5,{k:3.4,cai:.45,forca:2.4,empurra:5,derruba:true,tipo:'poder'})}})}]]});
  },
  pisao(L,f){
    const G=GESTOS.pisao;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:3,tipo:'poder',nome:'pisao',cada:(q,a)=>{f.carga=a.t<G.solta?.7*passo(.05,.4,a.t):0},larga:()=>{f.carga=0},eventos:[
      [.10,()=>L.som('salto')],[.17,()=>L.fx.salta(f)],
      [G.solta,()=>{L.fx.onda(f,f.x,f.z,4.2);L.som('onda');L.tremer(.34);L.emVolta(f,f.x,f.z,4.2,{k:3.6,cai:.40,forca:2.4,empurra:5.5,derruba:true,tipo:'poder'})}]]});
  },
  absorver(L,f){
    const G=GESTOS.absorver,A=f.absorve={guardou:0,golpes:0,solta:null},[seg0,seg1]=G.segura;L.fx.escudo(f);L.som('escudo');
    const a=f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:9,tipo:'poder',nome:'absorver',larga:()=>{f.absorve=null},cada:(q,a)=>{if(L.vale(f,f.alvo)&&a.t<seg1)f.virar(f.para(f.alvo));if(A.golpes>=7&&a.t<seg1&&a.t>seg0)A.solta()},eventos:[
      [G.explode,()=>{const forca=limita(1.8+A.guardou/f.forca*.55,1.8,8);f.absorve=null;L.fx.devolve(f,f.x,f.z,3.7,forca);L.som('explosao');L.tremer(.20+.03*forca);L.emVolta(f,f.x,f.z,3.7,{k:forca,cai:.35,forca:2.4,empurra:6,derruba:true,tipo:'poder'})}]]});
    A.solta=()=>{if(a.t>seg0&&a.t<seg1)a.t=seg1};
  },
  arranque(L,f){
    const G=GESTOS.relampago,q=linha(L,f,G,{base:2.32,max:2.3});
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:3,tipo:'poder',nome:'arranque',avanca:q.avanca,atravessa:true,larga:()=>{f.carga=0},cada:(s,a)=>{f.carga=a.t<.45?1:0;if(a.t>.2&&a.t<.42)L.fx.rastroDeArranque(f);q.cada(s,a);for(const o of q.pegos)if(!a.feridos.has(o)){a.feridos.add(o);o.ferir({dano:L.dano(f,3.9),de:f,forca:2.2,empurra:5,derruba:true,tipo:'poder'});L.som('pesado');L.tremer(.14)}},eventos:[
      [.02,()=>{L.fx.carrega(f,.18,true);L.som('carrega')}],[.20,()=>{L.som('arranque');L.fx.parte(f)}],[.40,()=>L.fx.freia(f)]]});
  },
  // ---- Reika
  fantasma(L,f){
    const G=GESTOS.fantasma;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:9,tipo:'poder',nome:'fantasma',eventos:[[G.solta,()=>{f.fantasma=4.2;L.eco(f,.7,1);L.fx.fantasma(f);L.som('fantasma')}]]});
  },
  maoFantasma(L,f){
    const G=GESTOS.maoFantasma,o=L.vale(f,f.alvo)&&f.distancia(f.alvo)<4.6?f.alvo:null;if(!o)return false;f.virar(f.para(o));let extra=Math.max(0,f.distancia(o)-1.02);const v=extra/G.entra;
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:9,tipo:'poder',nome:'maoFantasma',atravessa:true,larga:()=>{f.mao=0},cada:(q,a,dt)=>{if(a.t<G.entra+.02&&extra>0){const d=Math.min(extra,v*dt);extra-=d;f.h.avanca+=d;f.virar(f.para(o))}f.mao=a.t>.08&&a.t<G.arranca+.1?1:0},eventos:[
      [.05,()=>{if(extra>.4){L.eco(f,.4,.8);f.fantasma=Math.max(f.fantasma,.30)}L.som('fantasma')}],[.16,()=>{if(extra>.3)L.eco(f,.4,.8)}],
      [G.entra,()=>{if(!o.vivo)return;o.tonto=Math.max(o.tonto,.55);if(!o.chefe){o.acao=null;o.h.trilha=null;o.h.tec.trocar(.1)}L.fx.maoEntra(f,o);L.som('maoEntra')}],
      [G.aperta,()=>{if(!o.vivo)return;L.fx.maoAperta(f,o);L.som('maoAperta');L.tremer(.14);f.pausa=.10;o.ferir({dano:L.dano(f,6.2),de:f,forca:3,empurra:0,tipo:'dentro'})}],
      [G.arranca,()=>{L.fx.maoSai(f,o);if(o.vivo)o.ferir({dano:L.dano(f,1.6),de:f,forca:2.2,empurra:3.4,derruba:true,tipo:'dentro'})}]]});
  },
  travessia(L,f){
    const G=GESTOS.travessia,q=linha(L,f,G,{base:3.18,max:1.9,raio:.85});let vez=0;
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:9,tipo:'poder',nome:'travessia',avanca:q.avanca,atravessa:true,cada:(s,a)=>{if(a.t>.10&&a.t<.44){f.fantasma=Math.max(f.fantasma,.16);L.fx.rastroDeTravessia(f);if(a.t>.12+vez*.09&&vez<3){vez++;L.eco(f,.75,1)}}q.cada(s,a)},eventos:[
      [.08,()=>{L.som('travessia');L.fx.parte(f)}],
      [G.estala,()=>{for(const o of q.pegos)if(o.vivo){L.fx.estala(f,o);o.ferir({dano:L.dano(f,4.4),de:f,forca:2.2,empurra:2.4,derruba:true,tipo:'dentro'})}if(q.pegos.size){L.som('estala');L.tremer(.16)}}]]});
  },
  afundar(L,f){
    const G=GESTOS.afundar,o=L.vale(f,f.alvo)&&f.distancia(f.alvo)<7?f.alvo:null;virarPara(f,o);const [x,z]=o?[o.x,o.z]:frente(f,2.8),r=2.9;
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:3,tipo:'poder',nome:'afundar',cada:(q,a)=>{f.mao=a.t>.1&&a.t<.7?1:0},larga:()=>{f.mao=0},eventos:[[.10,()=>L.som('fantasma')],
      [G.solta,()=>{L.fx.afunda(f,x,z,r,3.8);L.som('afunda');for(const o of L.lutadores)if(L.vale(f,o)&&Math.hypot(o.x-x,o.z-z)<r+o.raio){o.preso=o.chefe?1.7:3.8;o.noChao=o.preso;if(!o.chefe&&o.acao){o.acao=null;o.h.trilha=null;o.h.tec.trocar(.12)}o.ferir({dano:L.dano(f,1.5),de:f,forca:.5,tipo:'dentro'})}}]]});
  },
  // ---- Kasumi
  foco(L,f){const G=GESTOS.foco;f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:3,tipo:'poder',nome:'foco',eventos:[[.05,()=>L.som('carrega')],[G.solta,()=>{f.foco=7;L.fx.foco(f);L.som('foco');L.tremer(.05)}]]})},
  chuva(L,f){
    const G=GESTOS.chuva,c=f.copias.longe,o=L.vale(f,f.alvo)&&f.distancia(f.alvo)<12?f.alvo:null;if(f.naMao!=='longe')f.empunhar('longe',.08);virarPara(f,o);
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:2,tipo:'poder',nome:'chuva',larga:()=>{c.puxa=0;c.comFlecha=false;f.carga=0},cada:(q,a)=>{c.puxa=a.t<G.solta?.46*passo(G.puxa[0],G.puxa[1],a.t):0;c.comFlecha=a.t<G.solta;f.carga=a.t<G.solta?.8*passo(.1,.5,a.t):0},eventos:[
      [.06,()=>{L.som('corda');L.fx.carregaArco(f,G.solta-.06)}],
      [G.solta,()=>{const r=2.7,[x,z]=o&&o.vivo?[o.x,o.z]:frente(f,5);L.som('flechaForte');L.fx.chuvaSobe(f);L.fx.chuvaAlvo(f,x,z,r,.62);
        const n=18;for(let i=0;i<n;i++)L.depois(.62+i*.055,()=>{const g=i*2.399,q=r*Math.sqrt((i+.5)/n),a=x+Math.sin(g)*q,b=z+Math.cos(g)*q;L.fx.flechaCai(f,a,b);if(i%3===0)L.som('flechaEntra');L.emVolta(f,a,b,.95,{k:.62,forca:1.0,tipo:'flecha'})});
        L.depois(.62+n*.055+.05,()=>{L.fx.chuvaFim(f,x,z,r);L.som('onda');L.tremer(.12);L.emVolta(f,x,z,r,{k:1.7,forca:2.2,empurra:2.5,derruba:true,tipo:'poder'})})}]]});
  },
  perfurante(L,f){
    const G=GESTOS.perfurante,c=f.copias.longe;if(f.naMao!=='longe')f.empunhar('longe',.08);virarPara(f,L.vale(f,f.alvo)?f.alvo:null);
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:2.5,tipo:'poder',nome:'perfurante',larga:()=>{c.puxa=0;c.comFlecha=false;f.carga=0},cada:(q,a)=>{c.puxa=a.t<G.solta?.47*passo(G.puxa[0],G.puxa[1],a.t):0;c.comFlecha=a.t<G.solta;f.carga=a.t<G.solta?1.1*passo(.1,.6,a.t):0;if(a.t<G.solta-.12&&L.vale(f,f.alvo))f.virar(f.para(f.alvo))},eventos:[
      [.06,()=>{L.som('carrega');L.fx.carregaArco(f,G.solta-.06,true)}],
      [G.solta,()=>{const g=f.h.yaw;L.som('flechaForte');L.tremer(.18);L.fx.tiroForte(f,g);f.h.impulso={x:-Math.sin(g)*1.6,z:-Math.cos(g)*1.6,freio:9};
        soltaFlecha(L,f,g,{especial:true,fura:true,v:40,alcance:15,raio:.48,k:6.4,forca:2.4,derruba:true,empurra:4.5,tamanho:1.7,aoAcertar:(p,o)=>{L.fx.toqueForte(p,o);L.som('pesado');L.tremer(.12)}})}]]});
  },
  relampago(L,f){
    const G=GESTOS.relampago,q=linha(L,f,G,{base:2.32,max:2.6});f.empunhar(vagaDe(f,'lamina'),.06);
    f.fazer(G.trilha,{fim:G.fim,livre:G.livre,firme:9,tipo:'poder',nome:'relampago',avanca:q.avanca,atravessa:true,larga:()=>{f.carga=0},cada:(s,a)=>{f.carga=a.t<.42?.9:0;if(a.t>.2&&a.t<.42)L.fx.rastroDeRelampago(f);q.cada(s,a)},eventos:[
      [.02,()=>L.som('corda')],[.20,()=>{L.som('relampago');L.fx.parte(f)}],
      [.56,()=>{for(const o of q.pegos)if(o.vivo){L.fx.cortesNoAr(f,o);o.ferir({dano:L.dano(f,4.6),de:f,forca:2.2,empurra:2.5,derruba:true,tipo:'corte'})}if(q.pegos.size){L.som('pesado');L.tremer(.15)}}]]});
  }
};

// ---------------------------------------------------------------- ataques dos corrompidos
// O corpo avisa antes: o alvo é seguido até perto da hora e aí a direção trava. É isso que dá para esquivar.
export const INVESTIR={
  // um golpe só, de perto: garra, cano, bote
  golpe(L,f,nome,a){
    const A=ATAQUES[nome];f.virar(f.para(a));f.alvo=a;const g={de:0,ate:A.fim,corte:A.corte,solta:A.livre,forca:A.forca,mao:A.mao,impacto:A.impacto,empurra:1.2+A.forca};
    f.fazer(A.trilha,{fim:A.fim,livre:A.livre,tipo:'golpe',golpes:[g],i:0,alcance:A.alcance,arma:!!A.arma,ritmo:f.ritmo,nome,avanca:A.salta?limita((f.distancia(a)-.55)/1.28,.55,2.1):1,atravessa:false,cada:(q,s,dt)=>{if(s.t<A.corte[0]-.12&&a.vivo&&!(a.fantasma>0)){const v=f.para(a)-f.h.yaw,w=Math.atan2(Math.sin(v),Math.cos(v));f.virar(f.h.yaw+limita(w,-dt*4.5,dt*4.5))}},eventos:[[Math.max(.02,A.corte[0]-.30),()=>L.fx.avisa(f,A.forca)]]});
    const s=f.acao;s.impulso=s.falta=A.salta?0:limita(f.distancia(a)-(A.alcance*.62+a.raio),0,.55);L.som(A.salta?'rugido':'resmungo');L.aoGolpear(f,g,s);
  },
  // Sequência com a machadinha: ele emenda até quatro golpes enquanto o alvo estiver perto (ias.mjs decide).
  machado(L,f,a){
    f.alvo=a;const B=COMBOS.lancador,C=f.comboDele??={trilha:B.trilha,alcance:1.34,arma:true,ritmo:.86,golpes:B.golpes.map(g=>({...g,forca:g.forca*1.15,dano:g.dano&&1.4}))},g=C.golpes[0];
    f.fazer(C.trilha,{fim:g.ate,livre:g.solta,tipo:'golpe',golpes:C.golpes,i:0,alcance:C.alcance,arma:true,firme:3,ritmo:C.ritmo*f.ritmo,nome:'machado'});f.virar(f.para(a));f.acao.impulso=f.acao.falta=limita(f.distancia(a)-.95,0,.6);L.fx.avisa(f,1.5);L.fx.golpe(f,g,f.acao);
  },
  tiros(L,f,nome,a,{k=.62,abre=.05,cor=[1,.42,.22],comprida=1.5}={}){
    const A=ATAQUES[nome];let mira=f.para(a);f.virar(mira);const p={tipo:'linha',de:f,x:f.x,z:f.z,g:mira,larg:.55,comp:10,t:0,dura:A.tiros.at(-1),travou:false};L.perigos.push(p);
    f.fazer(A.trilha,{fim:A.fim,livre:A.livre,tipo:'poder',firme:3,ritmo:f.ritmo,nome,cada:(q,s,dt)=>{p.x=f.x;p.z=f.z;if(s.t<A.avisa[1]&&a.vivo&&!(a.fantasma>0)){const w=f.para(a)-mira,d=Math.atan2(Math.sin(w),Math.cos(w));mira+=limita(d,-dt*2.4,dt*2.4);f.virar(mira);p.g=mira}else p.travou=true},larga:()=>{p.t=9},
      eventos:[[.04,()=>{L.fx.avisa(f,1.5);L.som('engatilha')}],...A.tiros.map(t=>[t,()=>{L.som('tiroForte');bala(L,f,mira,{k,abre,cor,v:26,comprida});if(L.eu&&f.distancia(L.eu)<9)L.tremer(.03)}])]});
  },
  investida(L,f,a){
    const A=ATAQUES.investida;let mira=f.para(a);f.virar(mira);const vezes=limita((f.distancia(a)+1.3)/3.15,.8,2),p={tipo:'linha',de:f,x:f.x,z:f.z,g:mira,larg:1.1,comp:3.15*vezes*f.h.k,t:0,dura:A.corte[1],travou:false};L.perigos.push(p);
    const g={de:0,ate:A.fim,corte:A.corte,solta:A.livre,forca:A.forca,empurra:4.5};
    f.fazer(A.trilha,{fim:A.fim,livre:A.livre,tipo:'golpe',golpes:[g],alcance:A.alcance,arma:true,firme:9,ritmo:f.ritmo,nome:'investida',avanca:vezes,atravessa:true,larga:()=>{p.t=9},cada:(q,s,dt)=>{if(s.t<A.avisa[1]-.12&&a.vivo){const w=f.para(a)-mira,d=Math.atan2(Math.sin(w),Math.cos(w));mira+=limita(d,-dt*2.6,dt*2.6);f.virar(mira);p.g=mira}else p.travou=true;if(s.t<A.corte[0]){p.x=f.x;p.z=f.z}else if(s.t<A.corte[1])L.fx.rastroEscuro(f)},eventos:[[.04,()=>{L.fx.avisa(f,2);L.som('rugido')}],[A.corte[0],()=>{L.som('arranque');L.fx.parte(f)}]]});L.fx.golpe(f,g,f.acao);
  },
  ceifa(L,f,a){
    const A=ATAQUES.ceifa,p={tipo:'roda',de:f,x:a.x,z:a.z,r:1.75,t:0,dura:.90,travou:false};L.perigos.push(p);let vai=0;f.virar(f.para(a));
    const g={de:0,ate:A.fim,corte:A.corte,solta:A.livre,forca:A.forca,volta:true,empurra:3.2};
    f.fazer(A.trilha,{fim:A.fim,livre:A.livre,tipo:'golpe',golpes:[g],alcance:A.alcance,arma:true,firme:9,ritmo:f.ritmo,nome:'ceifa',avanca:0,atravessa:true,larga:()=>{p.t=9;f.h.oculto=false},cada:(q,s,dt)=>{
      if(s.t<.40){if(a.vivo&&!(a.fantasma>0)){p.x+=(a.x-p.x)*Math.min(1,dt*7);p.z+=(a.z-p.z)*Math.min(1,dt*7)}f.virar(Math.atan2(p.x-f.x,p.z-f.z))}else p.travou=true;
      if(s.t>.44&&s.t<.84){const d=Math.hypot(p.x-f.x,p.z-f.z)-.35;if(d>0){const n=Math.min(d,Math.max(4,d/.16)*dt);f.h.avanca+=n;f.virar(Math.atan2(p.x-f.x,p.z-f.z))}}f.h.oculto=s.t>.42&&s.t<.55},eventos:[[.04,()=>{L.fx.avisa(f,2);L.som('rugido')}],[.40,()=>{L.fx.sombra(f);L.som('sombra')}],[.55,()=>{L.fx.sombra(f);L.som('corta')}]]});L.fx.golpe(f,g,f.acao);
  }
};
