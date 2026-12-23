// Versões simples de uma pessoa para a sombra e para o contorno: junta pontos vizinhos numa
// grade e reaproveita os mesmos vértices. Na tela sai igual, com uma fração dos triângulos.
export const GENTE_PASSO=36,GRADE_SOMBRA=.042,GRADE_LINHA=.017;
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
// Deixa na malha só os triângulos que podem aparecer e os pontos que eles usam.
function enxugar(m,fica){
  const {dados,indices:I}=m,nv=dados.byteLength/GENTE_PASSO,novo=new Int32Array(nv),t=new I.constructor(fica.reduce((a,b)=>a+b,0)*3),cabe=[0,0,0];let v=0;
  [[0,m.n],m.sombra,m.linha].forEach(([de,n],k)=>{const a=v;for(let i=de;i<de+n;i+=3)if(fica[i/3])for(let e=0;e<3;e++){novo[I[i+e]]=1;t[v++]=I[i+e]}cabe[k]=[a,v-a]});
  let n=0;for(let i=0;i<nv;i++)if(novo[i])novo[i]=n++;else novo[i]=-1;
  const d=new Uint8Array(n*GENTE_PASSO);for(let i=0;i<nv;i++)if(novo[i]>=0)d.set(dados.subarray(i*GENTE_PASSO,(i+1)*GENTE_PASSO),novo[i]*GENTE_PASSO);
  for(let i=0;i<v;i++)t[i]=novo[t[i]];
  return {dados:d,indices:t,n:cabe[0][1],sombra:cabe[1],linha:cabe[2]};
}
// Uma pessoa pronta para a placa: a lista de triângulos leva, em seguida, a da sombra e a do contorno.
export function prepararGente(m,vistos){
  const f=new Float32Array(m.dados.buffer,m.dados.byteOffset,m.dados.byteLength>>2),k=GENTE_PASSO>>2,I=m.indices,s=simplificar(f,k,I,GRADE_SOMBRA),l=simplificar(f,k,I,GRADE_LINHA),t=new I.constructor(I.length+s.length+l.length);
  t.set(I);t.set(s,I.length);t.set(l,I.length+s.length);
  const pronta={dados:m.dados,indices:t,n:I.length,sombra:[I.length,s.length],linha:[I.length+s.length,l.length]},fica=abrirVistos(vistos,pronta);return fica?enxugar(pronta,fica):pronta;
}
