const SYMBOLS = [
  { icon: '★', name: 'Estrela' },
  { icon: '◆', name: 'Losango' },
  { icon: '▲', name: 'Triângulo' },
  { icon: '●', name: 'Círculo' },
  { icon: '■', name: 'Quadrado' },
  { icon: '✦', name: 'Brilho' },
  { icon: '✚', name: 'Cruz' },
  { icon: '⬟', name: 'Pentágono' }
];

const BEST_KEY = 'vortigo_memoria_best';

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function mountMemoryGame({ boardEl, statsEl, statusEl }) {
  let cards = [];
  let flippedIndices = [];
  let matchedCount = 0;
  let moves = 0;
  let locked = false;
  let timerId = null;

  const getBest = () => {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? Number(raw) : null;
  };

  const renderStats = () => {
    const best = getBest();
    statsEl.innerHTML = `
      <span class="stat-pill">Movimentos: ${moves}</span>
      <span class="stat-pill">Pares: ${matchedCount} / ${SYMBOLS.length}</span>
      <span class="stat-pill">Recorde: ${best ? `${best} mov.` : '—'}</span>
    `;
  };

  const renderBoard = () => {
    boardEl.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'memory-grid';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Tabuleiro do Jogo da Memória');

    cards.forEach((card, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memory-card';
      const isVisible = card.flipped || card.matched;
      if (card.flipped) btn.classList.add('is-flipped');
      if (card.matched) btn.classList.add('is-matched');

      btn.textContent = isVisible ? card.icon : '?';
      btn.disabled = card.matched;
      btn.setAttribute(
        'aria-label',
        isVisible ? `Carta ${index + 1}: ${card.name}` : `Carta ${index + 1}, virada para baixo`
      );
      btn.addEventListener('click', () => handleFlip(index));
      grid.appendChild(btn);
    });

    boardEl.appendChild(grid);
  };

  const handleFlip = (index) => {
    if (locked) return;
    const card = cards[index];
    if (card.flipped || card.matched) return;

    card.flipped = true;
    flippedIndices.push(index);
    renderBoard();

    if (flippedIndices.length < 2) {
      statusEl.textContent = `Carta ${card.name} revelada. Escolha a segunda carta.`;
      return;
    }

    moves += 1;
    const [firstIdx, secondIdx] = flippedIndices;
    const firstCard = cards[firstIdx];
    const secondCard = cards[secondIdx];

    if (firstCard.icon === secondCard.icon) {
      firstCard.matched = true;
      secondCard.matched = true;
      matchedCount += 1;
      flippedIndices = [];
      renderStats();
      renderBoard();

      if (matchedCount === SYMBOLS.length) {
        const best = getBest();
        if (!best || moves < best) {
          localStorage.setItem(BEST_KEY, String(moves));
        }
        renderStats();
        statusEl.textContent = `Parabéns! Você encontrou todos os pares em ${moves} movimentos.`;
      } else {
        statusEl.textContent = `Par encontrado: ${firstCard.name}! Faltam ${SYMBOLS.length - matchedCount} pares.`;
      }
    } else {
      locked = true;
      renderStats();
      statusEl.textContent = `Não combinou (${firstCard.name} e ${secondCard.name}). Tente novamente!`;
      timerId = window.setTimeout(() => {
        firstCard.flipped = false;
        secondCard.flipped = false;
        flippedIndices = [];
        locked = false;
        renderBoard();
      }, 750);
    }
  };

  const restart = () => {
    if (timerId) window.clearTimeout(timerId);
    cards = shuffle([...SYMBOLS, ...SYMBOLS]).map((sym) => ({
      ...sym,
      flipped: false,
      matched: false
    }));
    flippedIndices = [];
    matchedCount = 0;
    moves = 0;
    locked = false;
    statusEl.textContent = 'Toque ou clique em duas cartas para encontrar os 8 pares.';
    renderStats();
    renderBoard();
  };

  const destroy = () => {
    if (timerId) window.clearTimeout(timerId);
  };

  restart();
  return { restart, destroy };
}
