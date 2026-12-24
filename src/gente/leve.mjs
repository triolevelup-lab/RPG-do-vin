// Versões simples de uma pessoa para a sombra e para o contorno: junta pontos vizinhos numa
// grade e reaproveita os mesmos vértices. Na tela sai igual, com uma fração dos triângulos.
import {desbastar} from './desbaste.mjs';
export const GENTE_PASSO=36,GRADE_SOMBRA=.042,GRADE_LINHA=.017;
// Quanto a pintura de quem luta pode mudar ao ser desbastada: menos de um quarto de ponto da tela no plano mais fechado.
const NADA={longe:.0007,luz:.995,luzCabelo:.998,cor:3,osso:.015,dobra:.002};
function simplificar(f,k,I,grade){
  const n=f.length/k|0;let T=1;while(T<n*2)T<<=1;
  // tabela aberta: para cada casa da grade, o primeiro ponto que caiu nela
  let M=T-1,dono=new Int32Array(T).fill(-1),chave=new Int32Array(T);const rep=new Uint32Array(n);
  for(let i=0,o=0;i<n;i++,o+=k){
    const c=(Math.floor(f[o]/grade)+512)*1048576+(Math.floor(f[o+1]/grade)+512)*1024+Math.floor(f[o+2]/grade)+512|0;
    let h=Math.imul(c,-1640531535)>>>8&M;while(dono[h]>=0&&chave[h]!==c)h=h+1&M;
    if(dono[h]<0){dono[h]=i;chave[h]=c;rep[i]=i}else rep[i]=dono[h];
  }
  // triângulos que achataram somem; os repetidos ficam uma vez só
  const sai=new Uint32Array(I.length);let v=0;T=1;while(T<I.length)T<<=1;M=T-1;dono=new Int32Array(T).fill(-1);
  for(let i=0;i<I.length;i+=3){
    const a=rep[I[i]],b=rep[I[i+1]],c=rep[I[i+2]];if(a===b||b===c||a===c)continue;
    const x=a<b?a<c?a:c:b<c?b:c,z=a>b?a>c?a:c:b>c?b:c,y=a+b+c-x-z;
    let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>4&M,q;
    while((q=dono[h])>=0){const d=sai[q],e=sai[q+1],g=sai[q+2],l=d<e?d<g?d:g:e<g?e:g,m=d>e?d>g?d:g:e>g?e:g;if(l===x&&m===z&&d+e+g-l-m===y)break;h=h+1&M}
    if(q>=0)continue;dono[h]=v;sai[v]=a;sai[v+1]=b;sai[v+2]=c;v+=3;
  }
  return sai.subarray(0,v);
}
// A marca de uma malha: muda se qualquer triângulo mudar ou se algum ponto sair do lugar. As posições
// entram arredondadas a 2 mm, para o último dígito da conta não depender do navegador.
export function marcaDaMalha(m){
  const I=m.indices,f=new Float32Array(m.dados.buffer,m.dados.byteOffset,m.dados.byteLength>>2),k=GENTE_PASSO>>2;let h=-2128831035;const soma=v=>{h=Math.imul(h^v,16777619)};
  for(let i=0;i<I.length;i++)soma(I[i]);for(let i=0;i<f.length;i+=k)for(let e=0;e<3;e++)soma(Math.round(f[i+e]*500));
  return (h>>>0).toString(36)+'.'+I.length/3;
}
// Quem pode aparecer, triângulo por triângulo, ou nada se a prova é de outra malha (veja ferramentas/escondidos.mjs).
export function abrirVistos(texto,m){
  const [marca,b]=texto?.split(' ')??[];if(!b||marca!==marcaDaMalha(m))return null;
  const t=atob(b),fica=new Uint8Array(m.indices.length/3);let i=0,q=1;
  for(let k=0;k<t.length;){let v=0,e=0,c;do{c=t.charCodeAt(k++);v|=(c&127)<<e;e+=7}while(c&128);if(q)fica.fill(1,i,i+v);i+=v;q^=1}
  return i===fica.length?fica:null;
}
// Deixa na malha só os triângulos que podem aparecer e os pontos que eles usam. Quem vira pó se abre e mostra
// o lado de dentro: nele, a pintura escondida vai para o fim da lista e só é desenhada nessa hora.
function enxugar(m,fica,viraPo){
  const {dados,indices:I}=m,nv=dados.byteLength/GENTE_PASSO,novo=new Int32Array(nv),t=new I.constructor(I.length),cabe=[];let v=0;
  for(const [de,n,q] of [[0,m.n,1],[...m.sombra,1],[...m.linha,1],[0,viraPo?m.n:0,0]]){const a=v;for(let i=de;i<de+n;i+=3)if(fica[i/3]===q)for(let e=0;e<3;e++){novo[I[i+e]]=1;t[v++]=I[i+e]}cabe.push([a,v-a])}
  let n=0;for(let i=0;i<nv;i++)if(novo[i])novo[i]=n++;else novo[i]=-1;
  const d=new Uint8Array(n*GENTE_PASSO);for(let i=0;i<nv;i++)if(novo[i]>=0)d.set(dados.subarray(i*GENTE_PASSO,(i+1)*GENTE_PASSO),novo[i]*GENTE_PASSO);
  for(let i=0;i<v;i++)t[i]=novo[t[i]];
  return {dados:d,indices:t.slice(0,v),n:cabe[0][1],sombra:cabe[1],linha:cabe[2],dentro:cabe[3]};
}
// Uma pessoa pronta para a placa: a lista de triângulos leva, em seguida, a da sombra e a do contorno.
// luta: gente de roupa em camadas, de malha mais fina que a tela. A pintura dela é desbastada (veja
// desbaste.mjs); a sombra e o contorno continuam saindo da malha inteira.
export function prepararGente(m,vistos,luta,viraPo){
  const f=new Float32Array(m.dados.buffer,m.dados.byteOffset,m.dados.byteLength>>2),k=GENTE_PASSO>>2,s=simplificar(f,k,m.indices,GRADE_SOMBRA),l=simplificar(f,k,m.indices,GRADE_LINHA),I=luta?desbastar(m.dados,m.indices,NADA):m.indices,t=new I.constructor(I.length+s.length+l.length);
  t.set(I);t.set(s,I.length);t.set(l,I.length+s.length);
  const pronta={dados:m.dados,indices:t,n:I.length,sombra:[I.length,s.length],linha:[I.length+s.length,l.length]},fica=abrirVistos(vistos,pronta);return fica?enxugar(pronta,fica,viraPo):pronta;
}
// Põe os triângulos numa ordem em que cada um reaproveita os pontos do anterior. A placa guarda só os
// últimos pontos que calculou; bem ordenada, ela recalcula um terço a menos e desenha a mesma coisa.
const LEMBRA=18;// pontos que a placa lembra, com folga
function ordenar(I,de,n,nv){
  const vivo=new Int32Array(nv),ini=new Int32Array(nv+1),quando=new Int32Array(nv).fill(-LEMBRA),lista=new Int32Array(n),feito=new Uint8Array(n/3),pilha=new Int32Array(n),sai=new I.constructor(n);
  for(let i=0;i<n;i++)vivo[I[de+i]]++;for(let v=0;v<nv;v++)ini[v+1]=ini[v]+vivo[v];const poe=ini.slice(0,nv);for(let i=0;i<n;i++)lista[poe[I[de+i]]++]=i/3|0;
  let t=1,topo=0,busca=0,s=0,f=-1;
  for(;;){
    // sem vizinho que sirva: volta pelo caminho feito e, se acabou, procura adiante
    if(f<0){while(topo&&f<0){const v=pilha[--topo];if(vivo[v])f=v}while(busca<nv&&f<0){if(vivo[busca])f=busca;busca++}if(f<0)break}
    const a=s;
    for(let j=ini[f];j<ini[f+1];j++){const q=lista[j];if(feito[q])continue;feito[q]=1;for(let e=0;e<3;e++){const v=I[de+q*3+e];sai[s++]=v;pilha[topo++]=v;vivo[v]--;if(t-quando[v]>LEMBRA)quando[v]=t++}}
    // o próximo centro: entre os pontos recém-usados, o mais antigo que ainda cabe na memória
    let m=-1;f=-1;for(let j=a;j<s;j++){const v=sai[j];if(!vivo[v])continue;const d=t-quando[v],p=d+2*vivo[v]<=LEMBRA?d:0;if(p>m){m=p;f=v}}
  }
  return sai;
}
const refeitos=(I,nv)=>{const quando=new Int32Array(nv).fill(-LEMBRA);let t=0;for(let i=0;i<I.length;i++)if(t-quando[I[i]]>=LEMBRA)quando[I[i]]=t++;return t};
export function emOrdem(m){// os pontos também ficam na ordem em que são usados
  const {dados,indices:I}=m,nv=dados.byteLength/GENTE_PASSO,t=new I.constructor(I.length),novo=new Int32Array(nv).fill(-1),d=new Uint8Array(dados.byteLength);
  for(const [de,n] of [[0,m.n],m.sombra,m.linha,m.dentro??[0,0]]){if(!n)continue;const era=I.subarray(de,de+n),fica=ordenar(I,de,n,nv);t.set(refeitos(fica,nv)<refeitos(era,nv)?fica:era,de)}
  let k=0;for(let i=0;i<t.length;i++){const v=t[i];if(novo[v]<0){d.set(dados.subarray(v*GENTE_PASSO,(v+1)*GENTE_PASSO),k*GENTE_PASSO);novo[v]=k++}t[i]=novo[v]}
  return {...m,dados:d.subarray(0,k*GENTE_PASSO),indices:t};
}
