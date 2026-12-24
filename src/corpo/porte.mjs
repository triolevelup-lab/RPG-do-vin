// O porte de cada corpo: cabeça menor, pernas longas, pescoço à vista, mãos e pés do tamanho certo.
// O Character Engine modela e posa tudo num corpo de cabeça grande e pernas curtas. Este módulo
// guarda a outra medida de cada osso e leva a malha, o cabelo e o esqueleto juntos para ela, então
// roupa, movimento e pose continuam escritos nas medidas antigas ("de molde") e valem no corpo novo.
//   cabeca, mao, pe: tamanho em relação ao molde · perna, tronco, braco: quanto o osso cresce
//   peito, ombro, quadril: largura de um lado ao outro (tronco, juntas do braço, juntas da perna)
//   pescoco: metros a mais entre a gola e o queixo · abre: quanto a mão solta fica longe do corpo
//   juba: quanto o cabelo comprido se aproxima do corpo abaixo do queixo
import {mix,smooth,identity} from '../laboratorio/core/math/math.mjs';
import {junta,vira,tres,quebrados} from '../laboratorio/core/math/contas.mjs';
import {description,makeRig} from '../laboratorio/skeleton/rig.mjs';
export const PORTES={
  mulher:{cabeca:.70,pescoco:.036,tronco:1.04,peito:.90,ombro:.82,quadril:.98,braco:1.08,abre:.70,mao:.80,perna:1.24,pe:.80,juba:.80},
  homem:{cabeca:.68,pescoco:.040,tronco:1.08,peito:.92,ombro:.84,quadril:.96,braco:1.10,abre:.70,mao:.84,perna:1.32,pe:.82,juba:.80}
};
const BACIA=.69,NUCA=1.09,QUEIXO=1.135,GOLA=1.142,COXA=.67,TORNOZELO=.09,velho=new Map(description().map(b=>[b.id,b.at]));
const FIM={thigh:'shin',shin:'foot',arm:'forearm',forearm:'hand'};
const partido=id=>{const [,nome,lado]=/^(.*?)([LR]?)$/.exec(id);return [nome,lado]};
const feitos=new Map();
export function porteDe(homem){const q=homem?'homem':'mulher';if(!feitos.has(q))feitos.set(q,montar(PORTES[q]));return feitos.get(q)}
function montar(P){
  // quanto a bacia sobe para o pé, menor, continuar no chão
  const sobe=TORNOZELO*P.pe-COXA+(COXA-TORNOZELO)*P.perna;
  const alto=y=>y<=BACIA?y+sobe:BACIA+sobe+(Math.min(y,NUCA)-BACIA)*P.tronco+Math.max(0,y-NUCA)+P.pescoco*smooth(GOLA,1.19,y);
  const queixo=alto(QUEIXO)+P.pescoco,largo=y=>mix(1,P.peito,smooth(.86,1.0,y)),fino=y=>mix(1,.80,smooth(1.075,1.13,y));
  // cabeça e cabelo: encolhem em volta do queixo; o que passa dele desce no comprimento de antes
  const cabelo=([x,y,z])=>{if(y>=QUEIXO)return [x*P.cabeca,queixo+(y-QUEIXO)*P.cabeca,z*P.cabeca];const q=mix(P.juba,P.cabeca,smooth(.84,QUEIXO,y));return [x*q,alto(y),z*q]};
  const novo=new Map(),somar=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),tirar=(a,b)=>a.map((v,i)=>v-b[i]);
  for(const [id,o] of velho){
    const [nome,lado]=partido(id),de=n=>[novo.get(n+lado),velho.get(n+lado)],seguir=(n,k)=>{const [a,b]=de(n);return somar(a,tirar(o,b),k)};
    novo.set(id,nome==='root'?o:nome==='head'?cabelo(o):!lado?[0,alto(o[1]),0]:nome==='clavicle'||nome==='arm'?[o[0]*P.ombro,alto(o[1]),o[2]]:nome==='forearm'?seguir('arm',P.braco):nome==='hand'?seguir('forearm',P.braco)
      :nome==='thigh'?[o[0]*P.quadril,o[1]+sobe,o[2]]:nome==='shin'?seguir('thigh',P.perna):nome==='foot'?seguir('shin',P.perna):nome==='toes'?seguir('foot',P.pe):seguir('hand',P.mao));
  }
  // para cada osso, como um ponto (e a direção da pele nele) vai do molde para o corpo novo
  const regras=new Map(),direcao=(n,a,b,c)=>[n[0]/a,n[1]/b,n[2]/c];
  for(const [id,o] of velho){
    const [nome,lado]=partido(id),n=novo.get(id);let r;
    if(FIM[nome]){
      const d=tirar(velho.get(FIM[nome]+lado),o),L=Math.hypot(...d),u=d.map(v=>v/L),k=/^(thigh|shin)$/.test(nome)?P.perna:P.braco;
      r={p:p=>{const w=tirar(p,o),t=w[0]*u[0]+w[1]*u[1]+w[2]*u[2],anda=t<=0?0:Math.min(t,L)*(k-1);return n.map((v,i)=>v+w[i]+u[i]*anda)},n:q=>{const t=q[0]*u[0]+q[1]*u[1]+q[2]*u[2];return q.map((v,i)=>v+u[i]*t*(1/k-1))}};
    }else if(nome==='foot'||nome==='toes'){const a=velho.get('foot'+lado),b=novo.get('foot'+lado);r={p:p=>somar(b,tirar(p,a),P.pe),n:q=>q}}
    else if(nome==='head')r={p:cabelo,n:(q,p)=>{if(p[1]>=QUEIXO)return q;const k=mix(P.juba,P.cabeca,smooth(.84,QUEIXO,p[1]));return direcao(q,k,1,k)}};
    else if(!lado||nome==='clavicle')r={p:([x,y,z])=>[x*largo(y)*fino(y),alto(y),z*fino(y)],n:(q,[,y])=>direcao(q,largo(y)*fino(y),y>BACIA&&y<NUCA?P.tronco:1,fino(y))};
    else{const a=velho.get('hand'+lado),b=novo.get('hand'+lado);r={p:p=>somar(b,tirar(p,a),P.mao),n:q=>q}}
    regras.set(id,r);
  }
  const ordem=[...velho.keys()],porNumero=ordem.map(id=>regras.get(id)),doCabelo=regras.get('head');
  // pano que cai da cintura (aba de casaco): desce com o comprimento das pernas novas
  const doPano={p:([x,y,z])=>[x*P.quadril,y>=COXA?alto(y):COXA+sobe-(COXA-y)*P.perna,z],n:(q,[,y])=>y>=COXA?q:direcao(q,1,P.perna,1)};
  const f={...P,sobe,queixo,QUEIXO,cabelo,alto,regra:id=>regras.get(id).p,
    // O esqueleto de quem se mexe. "sobe" é quanto a bacia ficou mais alta que no molde.
    rig(){
      const rig=makeRig(description().map(b=>({...b,at:novo.get(b.id)})));
      rig.version='humanoid-2-porte';rig.porte=f;return rig;
    },
    // Um alvo de mão, escrito no molde, visto a partir do peito: conta a distância até o ombro daquele lado.
    doPeito(p){const l=p[0]<0?-1:1,s=l<0?'armR':'armL',a=velho.get(s),b=novo.get(s),c=novo.get('chest'),fora=(p[0]-a[0])*l,x=p[0]-a[0]-l*(1-P.abre)*Math.max(0,Math.min(fora,.10));return tres(b[0]-c[0]+x*P.braco,b[1]-c[1]+(p[1]-a[1])*P.braco,b[2]-c[2]+(p[2]-a[2])*P.braco)},
    // Um alvo escrito no molde, visto do chão: a mão da arma num golpe não gira junto com o peito.
    doCorpo:p=>tres(p[0]*1.04,alto(Math.min(p[1],NUCA))+Math.max(0,p[1]-NUCA)*P.braco,p[2]*P.braco),
    // Correntes de mola do cabelo e o que elas encostam.
    cadeia:c=>({...c,pontos:c.pontos.map(c.pano?doPano.p:cabelo),raio:(c.raio??0)*(c.pano?1:P.juba),bate:c.bate.map(b=>{const m=batidas.get(b)??batidas.set(b,{...b,p:regras.get(b.o).p(b.p),...(b.p2?{p2:regras.get(b.o2??b.o).p(b.p2)}:{}),r:b.r*(b.o==='head'?P.cabeca:1)}).get(b);return m})}),
    // A malha compacta (36 bytes por ponto, veja aparencia.mjs) passa para o corpo novo no mesmo lugar da memória.
    vestir(m){
      const {dados,soltos=[]}=m,n=dados.byteLength/36,solto=j=>soltos.some(([a,b])=>j>=a&&j<b)?doPano:doCabelo,F=new Float32Array(dados.buffer,dados.byteOffset,dados.byteLength>>2),B=new Int8Array(dados.buffer,dados.byteOffset,dados.byteLength),U=new Uint8Array(dados.buffer,dados.byteOffset,dados.byteLength);
      for(let v=0;v<n;v++){
        const o=v*9,q=v*36,p=[F[o],F[o+1],F[o+2]],d=[B[q+12]/127,B[q+13]/127,B[q+14]/127],a=[0,0,0],e=[0,0,0];
        for(let k=0;k<4;k++){const w=U[q+20+k]/255;if(!w)continue;const r=porNumero[U[q+16+k]]??solto(U[q+16+k]),s=r.p(p),t=r.n(d,p);for(let i=0;i<3;i++){a[i]+=s[i]*w;e[i]+=t[i]*w}}
        const l=Math.hypot(e[0],e[1],e[2])||1;for(let i=0;i<3;i++){F[o+i]=a[i];B[q+12+i]=Math.max(-127,Math.min(127,Math.round(e[i]/l*127)))}
      }
      return m;
    }
  },batidas=new Map();
  return f;
}
// Quanto subir uma pose para nenhum pé entrar no chão: em pé, a bacia vai para a altura das pernas
// novas; sentada ou deitada, ela fica onde a cadeira ou a cama está e quem desce são os pés.
// J: os giros da pose, por osso. W: o giro da bacia.
export function apoiar(rig,J,W,bacia){
  const f=rig.porte;if(!f)return 0;const at=id=>rig.get(id).at,d=(a,b)=>quebrados([at(a)[0]-at(b)[0],at(a)[1]-at(b)[1],at(a)[2]-at(b)[2]]);let baixo=0;
  const pernas=rig.pernas??=['L','R'].map(l=>({coxa:'thigh'+l,canela:'shin'+l,pe:'foot'+l,a:d('thigh'+l,'pelvis'),b:d('shin'+l,'thigh'+l),c:d('foot'+l,'shin'+l)}));
  for(const l of pernas){
    const a=junta(W,J[l.coxa]??identity),b=junta(a,J[l.canela]??identity),c=junta(b,J[l.pe]??identity);
    const y=bacia[1]+vira(W,l.a)[1]+vira(a,l.b)[1]+vira(b,l.c)[1],s=TORNOZELO*f.pe;
    baixo=Math.min(baixo,y+vira(c,tres(0,-s,-.066*f.pe))[1],y+vira(c,tres(0,-s,.150*f.pe))[1]);
  }
  return -baixo;
}
