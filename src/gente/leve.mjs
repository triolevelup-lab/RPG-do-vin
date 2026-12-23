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
// Uma pessoa pronta para a placa: a lista de triângulos leva, em seguida, a da sombra e a do contorno.
export function prepararGente(m){
  const f=new Float32Array(m.dados.buffer,m.dados.byteOffset,m.dados.byteLength>>2),k=GENTE_PASSO>>2,I=m.indices,s=simplificar(f,k,I,GRADE_SOMBRA),l=simplificar(f,k,I,GRADE_LINHA),t=new I.constructor(I.length+s.length+l.length);
  t.set(I);t.set(s,I.length);t.set(l,I.length+s.length);
  return {dados:m.dados,indices:t,n:I.length,sombra:[I.length,s.length],linha:[I.length+s.length,l.length]};
}
