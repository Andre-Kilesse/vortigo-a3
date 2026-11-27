/**
 * Catálogo modular de jogos de quebra-cabeça do portal Vortigo.
 */
export const GAMES = [
  {
    id: 'memoria',
    title: 'Memória',
    shortDescription:
      'Encontre os 8 pares de símbolos no menor número de movimentos possível.',
    fullDescription:
      'Um jogo da memória leve e direto, pensado para partidas rápidas no celular ou no computador. Cada carta combina forma e símbolo distintos para facilitar a leitura sem depender apenas de cor, com salvamento automático do melhor resultado.',
    difficulty: 'Fácil',
    avgTime: '2 a 4 min',
    baseRating: 4.9,
    baseVotes: 18,
    rating: '4,9 / 5',
    heroBadge: 'Destaque da semana',
    heroHeadline: 'Memória: partidas rápidas para treinar o foco',
    heroDescription:
      'Encontre os 8 pares de símbolos no menor número de jogadas. Interface leve, pronta para jogar no celular ou no computador sem instalação.',
    isNew: false,
    cover: 'assets/images/memoria-capa.svg',
    coverAlt: 'Tabuleiro do jogo Memória com cartas viradas e pares revelados',
    gallery: [
      {
        src: 'assets/images/memoria-capa.svg',
        alt: 'Capa do jogo Memória com cartas e símbolos geométricos'
      },
      {
        src: 'assets/images/memoria-preview.svg',
        alt: 'Prévia de partida do jogo Memória mostrando movimentos, pares e recorde'
      }
    ],
    controls: [
      'Celular: toque diretamente em cada carta (alvos maiores que 60×60 px).',
      'Desktop: clique com o mouse ou navegue com Tab e pressione Enter/Espaço.',
      'Objetivo: virar duas cartas por vez até formar os 8 pares.'
    ]
  },
  {
    id: '2048',
    title: '2048',
    shortDescription:
      'Deslize blocos numéricos iguais para somá-los até alcançar o bloco 2048.',
    fullDescription:
      'Em cada jogada, todos os blocos do tabuleiro 4×4 se movem na direção escolhida. Blocos com o mesmo número se unem e somam seus valores. Pode ser jogado com setas do teclado, deslize na tela ou botões direcionais.',
    difficulty: 'Médio',
    avgTime: '5 a 10 min',
    baseRating: 4.8,
    baseVotes: 24,
    rating: '4,8 / 5',
    isNew: false,
    cover: 'assets/images/2048-capa.svg',
    coverAlt: 'Tabuleiro 4 por 4 do jogo 2048 com blocos numéricos de 2 a 2048',
    gallery: [
      {
        src: 'assets/images/2048-capa.svg',
        alt: 'Capa do jogo 2048 com blocos numéricos em alto contraste'
      },
      {
        src: 'assets/images/2048-preview.svg',
        alt: 'Prévia dos controles direcionais de toque e teclado do jogo 2048'
      }
    ],
    controls: [
      'Desktop: use as setas do teclado (↑ ↓ ← →) ou clique nos botões direcionais.',
      'Celular: deslize o dedo sobre o tabuleiro ou toque nos botões direcionais (≥ 50×50 px).',
      'Objetivo: combinar blocos iguais e atingir a maior pontuação possível.'
    ]
  },
  {
    id: 'deslize',
    title: 'Deslize 3×3',
    shortDescription:
      'Reorganize as peças numeradas de 1 a 8 usando o espaço vazio.',
    fullDescription:
      'Inspirado no clássico quebra-cabeça de peças deslizantes, o Deslize 3×3 gera apenas tabuleiros solucionáveis. Ideal para pausas curtas, com peças amplas, resposta imediata e contagem de movimentos.',
    difficulty: 'Difícil',
    avgTime: '3 a 6 min',
    baseRating: 4.7,
    baseVotes: 11,
    rating: '4,7 / 5',
    heroBadge: 'Novo no Vortigo',
    heroHeadline: 'Deslize 3×3: desafie sua lógica em cada movimento',
    heroDescription:
      'Recém-chegado ao portal: ordene as peças de 1 a 8 usando o espaço vazio com tabuleiros sempre solucionáveis e resposta instantânea.',
    isNew: true,
    cover: 'assets/images/deslize-capa.svg',
    coverAlt: 'Tabuleiro do jogo Deslize 3 por 3 com peças numeradas de 1 a 8 e um espaço vazio',
    gallery: [
      {
        src: 'assets/images/deslize-capa.svg',
        alt: 'Capa do jogo Deslize 3 por 3 com peças em ordem crescente'
      },
      {
        src: 'assets/images/deslize-preview.svg',
        alt: 'Prévia do jogo Deslize 3 por 3 destacando a peça vizinha ao espaço vazio'
      }
    ],
    controls: [
      'Clique ou toque em qualquer peça vizinha ao espaço vazio para deslizá-la.',
      'No teclado, navegue com Tab até a peça desejada e pressione Enter.',
      'Objetivo: posicionar os números de 1 a 8 em ordem da esquerda para a direita.'
    ]
  }
];

export const HERO_SLIDES = [
  GAMES.find((g) => g.id === 'memoria'),
  GAMES.find((g) => g.id === 'deslize')
];

export function getGameById(id) {
  return GAMES.find((game) => game.id === id) || GAMES[0];
}
