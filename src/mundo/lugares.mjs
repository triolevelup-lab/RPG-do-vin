// O índice de todos os mapas do jogo. Só um fica carregado por vez.
import {quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho} from './apartamento.mjs';
import {predio,elevador} from './predio.mjs';
import {cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario} from './lojas.mjs';
import {garagem} from './garagem.mjs';
import {bytelab,bytelabRefeitorio,bytelabElevador,bytelabAndar} from './bytelab.mjs';
import {metro} from './metro.mjs';
import {nexus} from './nexus.mjs';
import {nova} from './nova.mjs';
export const cidades=[nexus,nova];
export const lugares={quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho,predio,elevador,cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario,garagem,bytelab,bytelabRefeitorio,bytelabElevador,bytelabAndar,...metro,...nexus.fazer(),...nova.fazer()};
