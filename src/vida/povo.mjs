// A vida das pessoas: quem existe em cada mapa, o que está fazendo e por onde anda.
import {moldes,daRua,paletaDe,folhaDePaletas,ehHomem} from '../gente/npcs.mjs';
import {SENTADOS} from '../gente/movimentos.mjs';
import {falasDaRua,nomes} from './falas.mjs';
const curto=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Todo morador nasce com os mesmos campos, na mesma ordem: a rua inteira é lida pelo mesmo caminho a cada quadro.
const CAMPOS={molde:'',s:0,homem:false,nome:'',x:0,y:0,z:0,g:0,k:1,pisca:0,sorri:0,l0:0,l1:0,lm:0,pal:0,faz:'parado',base:'parado',anim:'parado',t:0,vel:0,pisc:0,pausa:0,falaT:0,fura:0,preso:0,papo:0,mist:0,velho:0,q0:0,dJog:99,volta:0,passo:undefined,g0:undefined,
  oculto:false,mudo:false,fixo:false,naFaixa:false,contou:false,piloto:null,falando:null,falas:null,vizinhos:null,disco:null,alvo:null,faixa:null,rota:null,fim:null,em:undefined,par:null,lado:0,gesto:null,cena:null,guia:null,cadeira:null,assento:null,sai:null,vaga:null,
  pensa:undefined,fica:undefined,tempo:undefined,y0:undefined,rotina:null,lugarDe:null,zona0:undefined,ritmo:undefined,vaivem:null,aoChegar:null,conversa:undefined,longe:undefined,dia:undefined};
export function povo(R,equipe){
  const malhas=new Map(),mov=[null,null],tex=[null,null];let pal=null,lista=[],grupos=[];
  const p={};
  // O que ainda precisa vir da oficina para estes moldes aparecerem: os movimentos (mulher e
  // homem) e a malha de cada um. Chegou, vai direto para a placa e não é feito de novo.
  p.falta=(L=moldes)=>[...[0,1].filter(h=>!mov[h]).map(h=>[['clipe',!!h],({trechos,maos,total,linhas,dados})=>{if(!mov[h]){tex[h]=R.texturaOssos(total,linhas,dados);mov[h]={trechos,maos}}}]),...[...new Set(L)].filter(m=>!malhas.has(m)).map(m=>[['molde',m],r=>{if(!malhas.has(m))malhas.set(m,R.malhaGente(r))}])];
  p.nascer=o=>{
    const s=o.s??Math.floor(Math.random()*1e4),molde=o.molde??daRua[s%7],h=ehHomem(molde),L=nomes[molde==='robo'?2:h?1:0];
    const n={...CAMPOS,molde,s,homem:h,nome:o.nome??L[(s*7)%L.length],x:0,y:0,z:0,g:0,k:molde==='robo'?1:.96+(s%7)*.013,pisca:0,sorri:0,l0:0,l1:0,lm:0,faz:'parado',base:'parado',t:(s%10)/10,vel:0,pisc:s%5,pausa:0,falas:o.falas??falasDaRua(s,molde),...o};
    n.anim=n.base=n.faz==='rota'||n.faz==='vai'?'anda':n.faz==='conversa'?'escuta':n.faz;n.q0=0;n.mist=0;return n;
  };
  p.povoar=(c,novos)=>{
    if(novos.length)equipe.ja(p.falta(novos.map(n=>n.molde)));// ninguém aparece pela metade
    if(pal)R.soltarTextura(pal);lista=novos;pal=R.texturaPaleta(Math.max(1,lista.length),lista.length?folhaDePaletas(lista.map((n,i)=>{n.pal=i;return paletaDe(n.s,n.molde)})):null);
    grupos=moldes.map(m=>({malha:malhas.get(m),ossos:tex[ehHomem(m)?1:0],paleta:pal,lista:lista.filter(n=>n.molde===m)})).filter(g=>g.lista.length);c.gente.push(...grupos);c.povo=lista;
  };
  p.trocar=(n,nome)=>{if(n.anim===nome)return;const m=mov[n.homem?1:0].trechos,a=m[n.anim];n.velho=a.de+Math.floor(n.t*a.n)%a.n;n.mist=1;n.anim=nome;n.t=nome==='anda'?n.t:0};
  const animar=(n,dt)=>{
    const a=mov[n.homem?1:0].trechos[n.anim];if(n.tempo!==undefined)n.t=Math.min(.9999,Math.max(0,n.tempo));else{n.t+=a.passo?n.vel*dt/a.passo/n.k:dt/a.dura;n.t-=Math.floor(n.t)}const q=n.t*a.n,i=Math.floor(q);
    if(n.mist>0){n.mist=Math.max(0,n.mist-dt*5);n.l0=a.de+i%a.n;n.l1=n.velho;n.lm=n.mist*n.mist*(3-2*n.mist);if(!n.lm)n.lm=0}
    else{n.l0=a.de+i%a.n;n.l1=a.de+(n.tempo!==undefined?Math.min(a.n-1,i+1):(i+1)%a.n);n.lm=q-i}
    n.pisc-=dt;if(n.pisc<-.15)n.pisc=2+3*Math.abs(Math.sin(n.s+n.pisc*9+n.x));n.pisca=n.pisc<0?Math.sin(-n.pisc/.15*Math.PI):0;
    n.falaT=Math.max(0,n.falaT-dt);n.sorri=n.falaT>0?.35+.35*Math.sin(n.falaT*17):0;
  };
  // Onde está a mão direita de um morador, no mundo.
  p.maoDe=n=>{const M=mov[n.homem?1:0].maos,a=M[n.l0]??M[0],b=M[n.l1]??a,m=n.lm??0,k=n.k??1,[x,y,z]=a.map((v,i)=>(v+(b[i]-v)*m)*k),s=Math.sin(n.g),c=Math.cos(n.g);return [n.x+c*x+s*z,n.y+y,n.z+c*z-s*x]};
  // Morador guiado por uma cena: anda em linha reta até um ponto e avisa quando chega.
  p.guiar=(n,x,z,{passo=1.15,anim='anda',g}={})=>new Promise(ok=>{n.guia={x,z,passo,anim,g,ok}});
  const virar=(n,g,dt,k=7)=>{n.g+=curto(g-n.g)*(1-Math.exp(-dt*k))};
  p.passo=(dt,ctx)=>{
    const {jog,faixas,perto=1e9}=ctx;
    for(const n of lista){
      if(n.oculto||n.piloto)continue;
      n.dJog=Math.hypot(n.x-jog.x,n.z-jog.z);
      if(n.guia){const q=n.guia,dx=q.x-n.x,dz=q.z-n.z,d=Math.hypot(dx,dz);
        if(d<.03||q.fim){q.fim=true;n.x=q.x;n.z=q.z;n.vel=0;p.trocar(n,n.gesto??n.base);const a=q.g===undefined?0:curto(q.g-n.g);if(q.g!==undefined)virar(n,q.g,dt,9);if(Math.abs(a)<.06){if(q.g!==undefined)n.g=n.g0=q.g;n.guia=null;q.ok()}}
        else{n.vel=Math.min(q.passo,d*3+.25);virar(n,Math.atan2(dx,dz),dt,12);const v=Math.min(d,n.vel*dt);n.x+=dx/d*v;n.z+=dz/d*v;p.trocar(n,q.anim)}
        animar(n,dt);continue}
      if(n.cena){p.trocar(n,n.gesto??n.base);animar(n,dt);continue}
      if(n.falando){// sentado, só vira um pouco; em cadeira de rodinhas, vira com ela
        const s=SENTADOS.has(n.base);let g=Math.atan2(jog.x-n.x,jog.z-n.z);if(s&&!n.cadeira)g=n.g0+Math.max(-.4,Math.min(.4,curto(g-n.g0)));virar(n,g,dt);if(n.cadeira)n.cadeira.g=n.g;p.trocar(n,s?'sentado':n.falaT>0?'conversa':'parado');animar(n,dt);continue}
      if(n.faz==='rota'||n.faz==='vai')andar(n,dt,ctx);
      else if(n.faz==='conversa'){// par: um fala, outro escuta, e trocam
        const c=n.par;c.t-=dt*.5;if(c.t<=0){c.t=2.5+Math.random()*3.5;c.vez^=1}
        const meu=c.vez===n.lado;p.trocar(n,meu?'conversa':'escuta');if(meu)n.falaT=.3;virar(n,Math.atan2(c.x-n.x,c.z-n.z),dt,4);
      }else{
        // quem está parado olha de vez em quando para quem chega perto
        if(n.g0===undefined)n.g0=n.g;
        if(n.base==='parado'&&n.dJog<1.7){virar(n,Math.atan2(jog.x-n.x,jog.z-n.z),dt,3)}else virar(n,n.g0,dt,3);
        if(n.cadeira)n.cadeira.g=n.g;p.trocar(n,n.base);
      }
      if(ctx.chao&&!SENTADOS.has(n.base))n.y=ctx.chao(n.x,n.z);animar(n,dt);
    }
  };
  // Quem pilota moto acompanha a moto: nove inclinações gravadas e uma parada, com o pé no chão.
  p.pilotar=dt=>{for(const n of lista){const k=n.piloto;if(!k)continue;n.oculto=!k.r;if(n.oculto)continue;const a=mov[1].trechos.pilota,u=Math.max(0,Math.min(8,(k.inc+.4)*10)),i=Math.min(7,Math.floor(u));n.x=k.corpo.x;n.z=k.corpo.z;n.g=k.g??0;n.y=k.q.y;n.dJog=99;if(k.pe>.02){n.l0=a.de+Math.round(u);n.l1=a.de+9;n.lm=k.pe}else{n.l0=a.de+i;n.l1=a.de+i+1;n.lm=u-i}}};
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
      // O primeiro é quem joga; os outros são os vizinhos. Quem está longe sai logo na primeira conta.
      let lado=0;const V=n.vizinhos&&!(n.fura>0)?n.vizinhos:null,nx=n.x,nz=n.z;
      for(let i=-1,q=V?V.length:0;i<q;i++){
        const v=i<0?jog:V[i];if(i>=0&&(v===n||v.oculto||v.piloto))continue;const ex=v.x-nx,ez=v.z-nz;if(ex>1.6||ex<-1.6||ez>1.6||ez<-1.6)continue;
        const r=i<0?.55:.45,f=ex*dx+ez*dz,s=ex*-dz+ez*dx;if(f>0&&f<1.5&&Math.abs(s)<r){lado+=(s>0?-1:1)*(1-f/1.5);if(f<.62&&Math.abs(s)<r*.8)quer*=.15}
      }
      // aglomerou e ninguém sai do lugar: passa de lado
      n.fura-=dt;if(!(n.faixa&&!n.naFaixa)&&n.vel<.35){n.preso+=dt;if(n.preso>.9){n.preso=0;n.fura=1.6}}else n.preso=0;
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
