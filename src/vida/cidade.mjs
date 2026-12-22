// O que se mexe em cada mapa: moradores, carros, ônibus e as transparências.
export function cidadeViva(J,povo){
  let ctx=null,gente=[];
  const v={
    entrar(c){
      gente=(c.gentes??[]).map(g=>povo.nascer(g));povo.povoar(c,gente);ctx={jog:J.h,faixas:[],proximo:()=>{}};
      for(const n of gente){n.vizinhos=gente;if(n.vaivem){let i=0;n.alvo={x:n.vaivem[0][0],z:n.vaivem[0][1]};n.aoChegar=()=>{i=(i+1)%n.vaivem.length;n.alvo={x:n.vaivem[i][0],z:n.vaivem[i][1]};povo.descansar(n,1.5+Math.random()*3,Math.random()<.4?'telefone':null)}}}
    },
    passo(dt){povo.passo(dt,ctx)},
    async sairDoPredio(){}
  };
  return v;
}
