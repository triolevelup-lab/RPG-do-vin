// O índice de todos os mapas do jogo. Só um fica carregado por vez.
import {quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho} from './apartamento.mjs';
import {predio,elevador,predio15,elevador15} from './predio.mjs';
import {mkSala,mkCozinha,mkCorredor,mkQuarto,mkNova,mkVelha,mkPais,mkBanho,mkBanhoVelha,mkBanhoPais} from './casaMakoto.mjs';
import {cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario} from './lojas.mjs';
import {garagem} from './garagem.mjs';
import {bytelab,bytelabRefeitorio,bytelabElevador,bytelabAndar} from './bytelab.mjs';
import {metro} from './metro.mjs';
import {ruinas} from './ruinas.mjs';
import {tv} from './estudio.mjs';
import {nexus} from './nexus.mjs';
import {nova} from './nova.mjs';
export const cidades=[nexus,nova];
export const lugares={tv,ruinas,quarto,banheiro,corredor1,banheiroVisita,cinema,cozinha,corredor2,sala,quartoVelho,predio,elevador,predio15,elevador15,mkSala,mkCozinha,mkCorredor,mkQuarto,mkNova,mkVelha,mkPais,mkBanho,mkBanhoVelha,mkBanhoPais,cafe,moda,mercado,livros,armas1,armas2,fliper,lamen,tech,aquario,garagem,bytelab,bytelabRefeitorio,bytelabElevador,bytelabAndar,...metro,...nexus.fazer(),...nova.fazer()};
