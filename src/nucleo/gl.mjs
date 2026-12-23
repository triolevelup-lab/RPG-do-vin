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
// Malha intercalada. formato: [[lugar,quantos,tipo,normaliza,inteiro,deslocamento]...]
export function guardarMalha(gl,{dados,indices,formato,passo}){
  const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,dados,gl.STATIC_DRAW);
  for(const [i,n,tipo,norm,int,des] of formato){
    gl.enableVertexAttribArray(i);
    if(int)gl.vertexAttribIPointer(i,n,tipo,passo,des);else gl.vertexAttribPointer(i,n,tipo,norm,passo,des);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const curto=indices instanceof Uint16Array;
  return {vao,vb,ib,n:indices.length,tipo:curto?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,bytes:curto?2:4,tamanho:dados.byteLength+indices.byteLength,
    soltar(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}};
}
// Liga um buffer de instâncias (só floats) a uma malha já guardada.
export function ligarInstancias(gl,m,primeiro,grupos){
  const b=gl.createBuffer(),passo=grupos.reduce((a,n)=>a+n,0);let cabe=0;
  gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);
  let des=0;grupos.forEach((n,i)=>{const l=primeiro+i;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,passo*4,des*4);gl.vertexAttribDivisor(l,1);des+=n});
  gl.bindVertexArray(null);
  const velho=m.soltar;m.soltar=()=>{velho();gl.deleteBuffer(b)};
  return {passo,encher(dados,n){
    gl.bindBuffer(gl.ARRAY_BUFFER,b);
    if(n>cabe){cabe=Math.max(8,Math.ceil(n*1.5));gl.bufferData(gl.ARRAY_BUFFER,cabe*passo*4,gl.DYNAMIC_DRAW)}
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
