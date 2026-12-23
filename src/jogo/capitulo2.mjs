// O corte para o Makoto: o dia da Rachel acaba e, na mesma noite, a outra cidade aparece.
export async function comecoDoMakoto(J){
  await J.trocarPessoa('makoto',{cena:'c2z1',titulo:'Enquanto isso, em Nova Prime...',etapa:'trem',hora:Math.max(J.estado.hora,20.3),fica:{etapa:'livre',cena:'bytelabAndar',x:8.25,z:-4.30,g:0}});
}
