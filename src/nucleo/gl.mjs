// O básico do WebGL2: programas, malhas, instâncias e telas de desenho.
export const TOPO='#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\nprecision highp sampler2DShadow;\n';
export function programa(gl,v,f,nome=''){
  // Só manda compilar. Perguntar se deu certo faz a página esperar, então isso fica para "conferir".
  const p=gl.createProgram(),partes=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([tipo,fonte])=>{const s=gl.createShader(tipo);gl.shaderSource(s,TOPO+fonte);gl.compileShader(s);gl.attachShader(p,s);return s});
  gl.linkProgram(p);
  const u=new Map();
  return {p,u:n=>{if(!u.has(n))u.set(n,gl.getUniformLocation(p,n));return u.get(n)},
    acabou:x=>gl.getProgramParameter(p,x.COMPLETION_STATUS_KHR),
    conferir(){
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('SHADER '+nome+' '+(partes.map(s=>gl.getShaderInfoLog(s)).find(Boolean)||gl.getProgramInfoLog(p)));
      while(partes.length)gl.deleteShader(partes.pop());
    }};
}
// O que muda a cada quadro tem três lugares na placa, usados em rodízio. Escrever por cima do que o quadro
// anterior ainda está lendo faz a placa do celular parar e esperar: é uma das causas de engasgo no golpe.
export const VOLTAS=3;
// Malha intercalada. formato: [[lugar,quantos,tipo,normaliza,inteiro,deslocamento]...]
// "vao" é a malha pronta para desenhar com as cópias da vez; "so" é ela sozinha, sem lista de cópias.
export function guardarMalha(gl,{dados,indices,formato,passo}){
  const vb=gl.createBuffer(),ib=gl.createBuffer(),vaos=[];
  function novoVao(){
    const v=gl.createVertexArray();vaos.push(v);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    for(const [i,n,tipo,norm,int,des] of formato){
      gl.enableVertexAttribArray(i);
      if(int)gl.vertexAttribIPointer(i,n,tipo,passo,des);else gl.vertexAttribPointer(i,n,tipo,norm,passo,des);
    }
    return v;
  }
  const vao=novoVao();gl.bufferData(gl.ARRAY_BUFFER,dados,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const curto=indices instanceof Uint16Array;
  return {vao,so:vao,novoVao,n:indices.length,tipo:curto?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,bytes:curto?2:4,tamanho:dados.byteLength+indices.byteLength,
    soltar(){for(const v of vaos)gl.deleteVertexArray(v);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}};
}
// Liga uma lista de cópias (só floats) a uma malha já guardada. O segundo e o terceiro lugar do rodízio só
// nascem quando a lista muda: poste e banco, que ficam parados, têm um só.
export function ligarInstancias(gl,m,primeiro,grupos){
  const passo=grupos.reduce((a,n)=>a+n,0),vagas=[];let vez=-1;
  function nova(){
    const vao=m.novoVao(),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    let des=0;grupos.forEach((n,i)=>{const l=primeiro+i;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,passo*4,des*4);gl.vertexAttribDivisor(l,1);des+=n});
    gl.bindVertexArray(null);return {vao,b,cabe:0};
  }
  const velho=m.soltar;m.soltar=()=>{velho();for(const v of vagas)gl.deleteBuffer(v.b)};
  return {passo,encher(dados,n){
    vez=(vez+1)%VOLTAS;const v=vagas[vez]??=nova();m.vao=v.vao;gl.bindBuffer(gl.ARRAY_BUFFER,v.b);
    if(n>v.cabe){v.cabe=Math.max(8,Math.ceil(n*1.5));gl.bufferData(gl.ARRAY_BUFFER,v.cabe*passo*4,gl.DYNAMIC_DRAW)}
    gl.bufferSubData(gl.ARRAY_BUFFER,0,dados,0,n*passo);
  }};
}
export function textura(gl,w,h,{interno=gl.RGBA8,formato=gl.RGBA,tipo=gl.UNSIGNED_BYTE,dados=null,filtro=gl.LINEAR,borda=gl.CLAMP_TO_EDGE}={}){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,interno,w,h,0,formato,tipo,dados);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filtro);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filtro);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,borda);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,borda);
  return t;
}
// Folha de linhas: uma textura de números que muda todo quadro (os ossos de cada corpo, a posição de cada
// arma). Cada dono tem as suas linhas. "enviar" manda de uma vez só o que mudou, sempre antes de desenhar.
export function folha(gl,larg,linhas){
  const F=larg*4,dados=new Float32Array(F*linhas),vale=new Uint32Array(linhas),usada=new Uint8Array(linhas),tem=[],ts=[];let vez=0,sujo=false,donos=0;
  const nova=()=>{ts.push(textura(gl,larg,linhas,{interno:gl.RGBA32F,formato:gl.RGBA,tipo:gl.FLOAT,filtro:gl.NEAREST,dados}));tem.push(vale.slice())};nova();
  return {larg,linhas,dados,get t(){return ts[vez]},get vazia(){return !donos},
    // n linhas seguidas; "fundo" procura do fim para o começo (o que quase nunca muda fica longe do que muda sempre)
    vaga(n,fundo){
      let c=-1;for(let k=0;k<=linhas-n&&c<0;k++){const i=fundo?linhas-n-k:k;let livre=true;for(let j=0;j<n;j++)if(usada[i+j]){livre=false;break}if(livre)c=i}
      if(c<0)return null;for(let j=0;j<n;j++)usada[c+j]=1;donos++;
      const eu=this,meus=dados.subarray(c*F,(c+n)*F);let vivo=true;
      return {linha:c,n,dados:meus,get t(){return ts[vez]},mudou(i=0,q=1){for(let j=0;j<q;j++)vale[c+i+j]++;sujo=true},por(d,i=0){meus.set(d,i*F);vale[c+i]++;sujo=true},
        soltar(){if(!vivo)return;vivo=false;for(let j=0;j<n;j++)usada[c+j]=0;donos--},folha:eu};
    },
    enviar(){
      if(!sujo)return;sujo=false;vez=(vez+1)%VOLTAS;if(vez===ts.length){nova();return}
      const T=tem[vez];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ts[vez]);
      // linhas seguidas (ou quase) vão no mesmo envio
      for(let i=0;i<linhas;){if(T[i]===vale[i]){i++;continue}let f=i;for(let j=i;j<linhas&&j-f<4;j++)if(T[j]!==vale[j]){f=j;T[j]=vale[j]}gl.texSubImage2D(gl.TEXTURE_2D,0,0,i,larg,f-i+1,gl.RGBA,gl.FLOAT,dados,i*F);i=f+1}
    },
    soltar(){for(const t of ts)gl.deleteTexture(t)}};
}
