import {clamp,lerp} from '../core/math/math.mjs';

export function mesh(id,positions,indices,material=id){
  const n=positions.length/3,min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
  for(let i=0;i<positions.length;i++){
    min[i%3]=Math.min(min[i%3],positions[i]);
    max[i%3]=Math.max(max[i%3],positions[i]);
  }
  const data={schemaVersion:1,id,positions:new Float32Array(positions),indices:new Uint32Array(indices),
    normals:new Float32Array(n*3),uvs:new Float32Array(n*2),bounds:{min,max},
    materialSlots:[material],joints:new Uint16Array(4*n),weights:new Float32Array(4*n)};
  normals(data.positions,data.indices,data.normals);
  for(let i=0;i<n;i++){
    data.uvs[2*i]=.5+Math.atan2(positions[3*i],positions[3*i+2])/(Math.PI*2);
    data.uvs[2*i+1]=(positions[i*3+1]-min[1])/(max[1]-min[1]||1);
  }
  return data;
}

export function normals(p,idx,out){
  out.fill(0);
  for(let i=0;i<idx.length;i+=3){
    const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
    const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
    for(let k=i;k<i+3;k++){
      const j=3*idx[k];
      out[j]+=v*z-w*y;out[j+1]+=w*x-u*z;out[j+2]+=u*y-v*x;
    }
  }
  for(let i=0;i<out.length;i+=3){
    const s=1/(Math.sqrt(out[i]**2+out[i+1]**2+out[i+2]**2)||1);
    out[i]*=s;out[i+1]*=s;out[i+2]*=s;
  }
}

export function checkMesh(m,closed=true){
  const {positions:p,indices:t,normals:n,bounds,uvs}=m,edges=new Map();
  if(!p.length||p.length%3||!t.length||t.length%3||n.length!==p.length||uvs.length!==2*p.length/3)throw Error('MESH_SIZE');
  for(let i=0;i<p.length;i++){
    if(!Number.isFinite(p[i])||!(p[i]>=bounds.min[i%3]-1e-6&&p[i]<=bounds.max[i%3]+1e-6))throw Error('MESH_BOUNDS');
    if(i%3===0&&!(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-4))throw Error('MESH_NORMAL');
  }
  if(!uvs.every(v=>v>=0&&v<=1))throw Error('MESH_UV');
  let volume=0;
  for(let i=0;i<t.length;i+=3){
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
    volume+=(p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]))/6;
    for(let j=0;j<3;j++){
      const u=t[i+j],v=t[i+(j+1)%3];
      if(u*3>=p.length||u===v)throw Error('MESH_INDEX');
      if(!closed)continue;
      const key=Math.min(u,v)*p.length+Math.max(u,v);
      edges.set(key,(edges.get(key)||0)+(u<v?1:10));
    }
  }
  if(closed){
    for(const count of edges.values())if(count!==11)throw Error('MESH_EDGE '+count);
    if(!(volume>0))throw Error('MESH_ORIENTATION');
  }
  return {vertices:p.length/3,triangles:t.length/3,volume};
}

// Perfil por altura. Cada seção fornece centro lateral, profundidade e raios X/Z.
export function profile(rows){
  return y=>{
    const i=clamp(rows.findIndex(r=>r[0]>=y),1,rows.length-1);
    const [h,x,z,a,b]=y>rows.at(-1)[0]?rows.at(-1):
      lerp(rows[i-1],rows[i],clamp((y-rows[i-1][0])/(rows[i][0]-rows[i-1][0]),0,1));
    const cap=y===h?0:((y-h)/(y<rows[0][0]?a*.45:a*.21))**2;
    return (px,pz)=>(Math.sqrt(((px-x)/a)**2+((pz-z)/b)**2+cap)-1)*Math.min(a,b);
  };
}
export function union(a,b,k){
  const h=Math.max(k-Math.abs(a-b),0);
  return Math.min(a,b)-h*h/(4*k);
}
export function oval(x,y,z,a,b,c){
  return (Math.sqrt((x/a)**2+(y/b)**2+(z/c)**2)-1)*Math.min(a,b,c);
}

// Surface Nets. Um vértice por célula cortada, média das interseções
// nas 12 arestas. Dois triângulos por aresta da grade com troca de sinal.
export function surface(id,field,low,high,h,material='skin'){
  const [w,d,l]=high.map((v,i)=>Math.ceil((v-low[i])/h)+1),stride=[1,w,w*d];
  const f=new Float32Array(w*d*l),cells=new Int32Array(f.length);
  const coord=(a,i)=>low[a]+h*i;
  for(let y=0;y<d;y++){
    const sample=field(coord(1,y));
    for(let z=0;z<l;z++)for(let x=0;x<w;x++)
      f[x+y*w+z*w*d]=sample(coord(0,x),coord(2,z));
  }
  const offsets=[0,1,w,w+1,w*d,w*d+1,w*d+w,w*d+w+1],p=[],idx=[];
  for(let z=0;z<l-1;z++)for(let y=0;y<d-1;y++)for(let x=0;x<w-1;x++){
    const i=x+y*w+z*w*d,inside=f[i]<0;
    let j=1;
    for(;j<8&&((f[i+offsets[j]]<0)===inside);j++);
    if(j===8)continue;
    const v=[0,0,0];
    let n=0;
    for(let a=0;a<3;a++)for(let b=0;b<8;b++){
      if((b>>a)&1)continue;
      const k=i+offsets[b],u=f[k],r=f[k+stride[a]];
      if((u<0)===(r<0))continue;
      n++;
      for(let c=0;c<3;c++)v[c]+=((b>>c)&1);
      v[a]+=u/(u-r);
    }
    const s=cells[i]=p.length/3;
    p.push(coord(0,x+v[0]/n),coord(1,y+v[1]/n),coord(2,z+v[2]/n));
    for(let a=0;a<3;a++)if((f[i+stride[a]]<0)!==inside){
      const u=stride[(a+1)%3],r=stride[(a+2)%3];
      const b=cells[i-u],c=cells[i-u-r],q=cells[i-r];
      if(inside)idx.push(s,b,c,s,c,q);
      else idx.push(s,q,c,s,c,b);
    }
  }
  // Relaxamento laplaciano leve para redistribuir pontos junto aos polos.
  for(let round=0;round<3;round++){
    const avg=new Float64Array(p.length),count=new Uint8Array(p.length/3);
    for(let i=0;i<idx.length;i++){
      const a=idx[i],b=idx[i%3===2?i-2:i+1];
      count[a]++;
      for(let j=0;j<3;j++)avg[3*a+j]+=p[3*b+j];
    }
    for(let i=0;i<p.length;i++)p[i]=.58*p[i]+.42*avg[i]/count[Math.floor(i/3)];
  }
  return mesh(id,p,idx,material);
}
