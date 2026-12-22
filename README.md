# Project Horizon

Jogo 3D de cidade futurista, inteiro em um arquivo HTML: **`Project-Horizon.html`**. Abra no navegador do celular ou do computador. Não precisa instalar nada nem de internet.

A Rachel acorda de pijama no apartamento dela, desce o prédio e sai para uma cidade viva.

## O que existe

- **Apartamento da Rachel**: quarto, banheiro, corredor 1, banheiro de visita, sala de cinema, cozinha, corredor 2, quarto velho e sala de estar. Depois vêm o corredor do prédio e o elevador. Cada cômodo é um mapa, e só o mapa atual fica carregado.
- **Nexus Prime** (cidade 1): 5 zonas. **Nova Prime** (cidade 2): 6 zonas. As ruas e calçadas continuam de uma zona para a outra.
- **10 lojas para entrar**, com atendente. Duas são de armas: Vektor Armas (Nexus Prime) e Arsenal Égide (Nova Prime).
- **Trânsito e moradores**: semáforos, carros que param na faixa, gente que passeia, conversa, senta e entra nas lojas.
- **Ônibus entre as cidades**: ponto, escolha do destino, carregamento e a descida do ônibus.
- **Dia e noite**: 1 segundo real vale 1 minuto no jogo. À noite acendem janelas, postes, letreiros e faróis.
- **4 roupas**: a principal, duas novas e o pijama. A troca é no guarda-roupa.

## Controles

| | Celular | Computador |
| --- | --- | --- |
| Andar | arrastar o dedo no lado esquerdo | WASD ou setas |
| Correr | arrastar até o fim | Shift |
| Interagir | botão da direita | E, Enter ou Espaço |
| Pausa e mapa | botão de menu | Esc ou M |

## Como mudar o jogo

O código fica em `src/`. Depois de mexer, junte tudo no arquivo único:

```
node ferramentas/montar.mjs
```

| Pasta | O que tem |
| --- | --- |
| `src/nucleo` | desenho 3D, luz do dia e materiais |
| `src/corpo`, `src/laboratorio` | corpo, esqueleto e animação dos personagens |
| `src/gente` | Rachel, roupas e aparência dos moradores |
| `src/pecas` | prédios, carros, móveis, portas e letreiros |
| `src/mundo` | apartamento, prédio, lojas e as duas cidades |
| `src/vida` | trânsito, rotina e falas dos moradores |
| `src/jogo` | menu, controles, história, viagem, mapa e som |

O montador tem três regras: `import` em uma linha só, sem importação circular, e `export` direto em `const` ou `function`.

## Agentes

Ficam em `.claude/agents/`:

- **otimizador**: mede o jogo, acha o que pesa e corrige sem tirar nada que o jogador vê.
- **avaliador-de-estruturas**: fotografa prédios, carros e móveis de rua, dá nota e corrige o que estiver feio.
