// A vida das pessoas: quem existe em cada mapa, o que está fazendo e por onde anda.
import {moldes,moldar,paletaDe,folhaDePaletas,ehHomem} from '../gente/npcs.mjs';
import {gravar} from '../gente/movimentos.mjs';
import {makeRig} from '../laboratorio/skeleton/rig.mjs';
import {falasDaRua,nomes} from './falas.mjs';
const curto=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function povo(R){
  const malhas=new Map(),rig=makeRig();let mov=null,tex=null,pal=null,lista=[],grupos=[];
  const p={};
  // Etapas de preparo, uma por vez, para a barra de carregamento andar.
  p.etapas=()=>[()=>{const f=gravar(false);mov=[f,null]},()=>{mov[1]=gravar(true);tex=mov.map(m=>R.texturaOssos(m.total,m.linhas,m.dados));mov.forEach(m=>m.dados=null)},...moldes.map(m=>()=>malhas.set(m,R.malhaGente(moldar(rig,m))))];
  p.nascer=o=>{
    const s=o.s??Math.floor(Math.random()*1e4),molde=o.molde??moldes[s%7],h=ehHomem(molde),L=nomes[molde==='robo'?2:h?1:0];
    const n={molde,s,homem:h,nome:o.nome??L[(s*7)%L.length],x:0,y:0,z:0,g:0,k:molde==='robo'?1:.96+(s%7)*.013,pisca:0,sorri:0,l0:0,l1:0,lm:0,faz:'parado',base:'parado',t:(s%10)/10,vel:0,pisc:s%5,pausa:0,falas:o.falas??falasDaRua(s,molde),...o};
    n.anim=n.base=n.faz==='rota'||n.faz==='vai'?'anda':n.faz==='conversa'?'escuta':n.faz;n.q0=0;n.mist=0;return n;
  };
  p.povoar=(c,novos)=>{
    if(pal)R.soltarTextura(pal);lista=novos;pal=R.texturaPaleta(Math.max(1,lista.length),lista.length?folhaDePaletas(lista.map((n,i)=>{n.pal=i;return paletaDe(n.s,n.molde)})):null);
    grupos=moldes.map(m=>({malha:malhas.get(m),ossos:tex[ehHomem(m)?1:0],paleta:pal,lista:lista.filter(n=>n.molde===m)})).filter(g=>g.lista.length);c.gente.push(...grupos);c.povo=lista;
  };
  p.trocar=(n,nome)=>{if(n.anim===nome)return;const m=mov[n.homem?1:0].trechos,a=m[n.anim];n.velho=a.de+Math.floor(n.t*a.n)%a.n;n.mist=1;n.anim=nome;n.t=nome==='anda'?n.t:0};
  const animar=(n,dt)=>{
    const a=mov[n.homem?1:0].trechos[n.anim];n.t+=a.passo?n.vel*dt/a.passo/n.k:dt/a.dura;n.t-=Math.floor(n.t);const q=n.t*a.n,i=Math.floor(q);
    if(n.mist>0){n.mist=Math.max(0,n.mist-dt*5);n.l0=a.de+i%a.n;n.l1=n.velho;n.lm=n.mist*n.mist*(3-2*n.mist);if(!n.lm)n.lm=0}
    else{n.l0=a.de+i%a.n;n.l1=a.de+(i+1)%a.n;n.lm=q-i}
    n.pisc-=dt;if(n.pisc<-.15)n.pisc=2+3*Math.abs(Math.sin(n.s+n.pisc*9+n.x));n.pisca=n.pisc<0?Math.sin(-n.pisc/.15*Math.PI):0;
    n.falaT=Math.max(0,(n.falaT??0)-dt);n.sorri=n.falaT>0?.35+.35*Math.sin(n.falaT*17):0;
  };
  const virar=(n,g,dt,k=7)=>{n.g+=curto(g-n.g)*(1-Math.exp(-dt*k))};
  p.passo=(dt,ctx)=>{
    const {jog,faixas,perto=1e9}=ctx;
    for(const n of lista){
      if(n.oculto)continue;
      n.dJog=Math.hypot(n.x-jog.x,n.z-jog.z);
      if(n.falando){virar(n,Math.atan2(jog.x-n.x,jog.z-n.z),dt);p.trocar(n,n.base==='sentado'?'sentado':n.falaT>0?'conversa':'parado');animar(n,dt);continue}
      if(n.faz==='rota'||n.faz==='vai')andar(n,dt,ctx);
      else if(n.faz==='conversa'){// par: um fala, outro escuta, e trocam
        const c=n.par;c.t-=dt*.5;if(c.t<=0){c.t=2.5+Math.random()*3.5;c.vez^=1}
        const meu=c.vez===n.lado;p.trocar(n,meu?'conversa':'escuta');if(meu)n.falaT=.3;virar(n,Math.atan2(c.x-n.x,c.z-n.z),dt,4);
      }else{
        // quem está parado olha de vez em quando para quem chega perto
        if(n.g0===undefined)n.g0=n.g;
        if(n.base==='parado'&&n.dJog<1.7){virar(n,Math.atan2(jog.x-n.x,jog.z-n.z),dt,3)}else virar(n,n.g0,dt,3);
        p.trocar(n,n.base);
      }
      if(ctx.chao&&n.base!=='sentado')n.y=ctx.chao(n.x,n.z);animar(n,dt);
    }
  };
  // Anda pelos pontos da calçada. Na faixa, espera o carro parar.
  function andar(n,dt,ctx){
    const {jog,malhaViaria}=ctx;let quer=n.passo??1.2;
    if(n.pausa>0){n.pausa-=dt;quer=0;if(n.pausa<=0&&n.gesto){n.gesto=null}}
    const a=n.alvo;
    if(a&&quer){
      let dx=a.x-n.x,dz=a.z-n.z,d=Math.hypot(dx,dz);
      if(d<.35){chegou(n,ctx);return}
      dx/=d;dz/=d;
      if(n.faixa&&!n.naFaixa){// na beira da calçada
        if(n.faixa.livre()){n.naFaixa=true;n.faixa.dentro++;n.faixa.espera=Math.max(0,n.faixa.espera-1);n.contou=false}else{quer=0;if(!n.contou){n.faixa.espera++;n.contou=true}}
      }
      // desvia de quem vem na frente
      let lado=0;const olhar=(x,z,r)=>{const ex=x-n.x,ez=z-n.z,f=ex*dx+ez*dz,s=ex*-dz+ez*dx;if(f>0&&f<1.5&&Math.abs(s)<r){lado+=(s>0?-1:1)*(1-f/1.5);if(f<.62&&Math.abs(s)<r*.8)quer*=.15}};
      olhar(jog.x,jog.z,.55);if(n.vizinhos&&!(n.fura>0))for(const v of n.vizinhos)if(v!==n&&!v.oculto)olhar(v.x,v.z,.45);
      // aglomerou e ninguém sai do lugar: passa de lado
      n.fura=(n.fura??0)-dt;if(!(n.faixa&&!n.naFaixa)&&n.vel<.35){n.preso=(n.preso??0)+dt;if(n.preso>.9){n.preso=0;n.fura=1.6}}else n.preso=0;
      const g=Math.atan2(dx-dz*lado*.8*-1,dz+dx*lado*.8*-1);
      n.vel+=(quer-n.vel)*(1-Math.exp(-dt*6));if(n.vel>.05){virar(n,g,dt,6);n.x+=Math.sin(n.g)*n.vel*dt;n.z+=Math.cos(n.g)*n.vel*dt}
    }else n.vel+=(0-n.vel)*(1-Math.exp(-dt*8));
    const an=n.vel>.12?(n.vel>2.1?'corre':'anda'):n.gesto??'parado';p.trocar(n,an);
  }
  function chegou(n,ctx){
    if(n.naFaixa){n.naFaixa=false;n.faixa.dentro--}
    if(n.faz==='vai'){n.aoChegar?.(n);return}
    ctx.proximo?.(n);
  }
  // pequenas pausas no caminho: olhar o telefone, a vitrine
  p.descansar=(n,s,gesto)=>{n.pausa=s;n.gesto=gesto};
  p.falarCom=(n,v)=>{n.falando=v;if(!v){n.falaT=0}};
  Object.defineProperty(p,'lista',{get:()=>lista});p.trechos=h=>mov[h?1:0].trechos;return p;
}
