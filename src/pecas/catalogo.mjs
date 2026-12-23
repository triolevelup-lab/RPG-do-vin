// Todas as peças que se repetem ou se mexem. O nome aqui é o nome usado nos mapas.
import {portas} from './portas.mjs';
import {carros} from './carros.mjs';
import {motos} from './motos.mjs';
import {rua,opcoesDaRua} from './rua.mjs';
import {miudezas,opcoesDasMiudezas} from './miudezas.mjs';
import {empresa} from './empresa.mjs';
import {trem,opcoesDoTrem} from './trem.mjs';
import {portasDoLar} from './lar.mjs';
import {coisasDeMao,opcoesDeMao} from './mao.mjs';
import {escombros,opcoesDosEscombros} from './escombros.mjs';
export const catalogo={...portas,...carros,...motos,...rua,...miudezas,...empresa,...trem,...portasDoLar,...coisasDeMao,...escombros};
// Mobiliário que nunca se mexe, não balança, não some na frente de ninguém e não tem cor por cópia:
// em vez de um desenho por tipo a cada passe, entra na malha fixa do mapa (veja mundo/carga.mjs).
const FIXAS=['balizador','banco','barco','bicicletas','brinquedo','bueiro','carregador','fonte','grade','hidrante','lixeira','nenufar','placaOnibus','poste','posteParque','semaforo'];
export const opcoesDoCatalogo={vidroBox:{semSombra:true},...opcoesDaRua,...opcoesDasMiudezas,...opcoesDoTrem,...opcoesDeMao,...opcoesDosEscombros};
for(const t of FIXAS)opcoesDoCatalogo[t]={...opcoesDoCatalogo[t],fixa:true};
