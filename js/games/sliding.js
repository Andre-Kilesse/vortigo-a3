const BEST_KEY = 'vortigo_deslize_best';
const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function getNeighbors(emptyIndex) {
  const row = Math.floor(emptyIndex / 3);
  const col = emptyIndex % 3;
  const neighbors = [];
  if (row > 0) neighbors.push(emptyIndex - 3);
  if (row < 2) neighbors.push(emptyIndex + 3);
  if (col > 0) neighbors.push(emptyIndex - 1);
  if (col < 2) neighbors.push(emptyIndex + 1);
  return neighbors;
}

function generateSolvableBoard() {
  const board = [...SOLVED];
  let emptyIdx = 8;
  let lastIdx = -1;

  // Executa 55 movimentos válidos aleatórios a partir do estado resolvido (garante 100% de solução)
  for (let step = 0; step < 55; step += 1) {
    const candidates = getNeighbors(emptyIdx).filter((idx) => idx !== lastIdx);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    [board[emptyIdx], board[chosen]] = [board[chosen], board[emptyIdx]];
    lastIdx = emptyIdx;
    emptyIdx = chosen;
  }

  if (board.every((val, i) => val === SOLVED[i])) {
    return generateSolvableBoard();
  }
  return board;
}

export function mountSlidingGame({ boardEl, statsEl, statusEl }) {
  let board = [];
  let moves = 0;
  let solved = false;

  const getBest = () => {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? Number(raw) : null;
  };

  const renderStats = () => {
    const best = getBest();
    statsEl.innerHTML = `
      <span class="stat-pill">Movimentos: ${moves}</span>
      <span class="stat-pill">Recorde: ${best ? `${best} mov.` : '—'}</span>
    `;
  };

  const render = () => {
    boardEl.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'sliding-grid';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Tabuleiro 3 por 3 do jogo Deslize');

    board.forEach((value, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = value === 0 ? 'sliding-tile is-empty' : 'sliding-tile';
      btn.textContent = value === 0 ? '' : String(value);
      btn.disabled = value === 0 || solved;
      btn.setAttribute(
        'aria-label',
        value === 0 ? 'Espaço vazio' : `Peça número ${value}`
      );
      btn.addEventListener('click', () => handleMove(idx));
      grid.appendChild(btn);
    });

    boardEl.appendChild(grid);
  };

  const handleMove = (idx) => {
    if (solved) return;
    const emptyIdx = board.indexOf(0);
    if (!getNeighbors(emptyIdx).includes(idx)) {
      statusEl.textContent = 'Mova apenas peças vizinhas ao espaço vazio.';
      return;
    }

    [board[emptyIdx], board[idx]] = [board[idx], board[emptyIdx]];
    moves += 1;

    if (board.every((val, i) => val === SOLVED[i])) {
      solved = true;
      const best = getBest();
      if (!best || moves < best) localStorage.setItem(BEST_KEY, String(moves));
      statusEl.textContent = `Excelente! Quebra-cabeça resolvido em ${moves} movimentos.`;
    } else {
      statusEl.textContent = `Movimento ${moves} realizado. Ordene os números de 1 a 8.`;
    }

    renderStats();
    render();
  };

  const restart = () => {
    board = generateSolvableBoard();
    moves = 0;
    solved = false;
    statusEl.textContent = 'Toque ou clique nas peças vizinhas ao espaço vazio para ordenar de 1 a 8.';
    renderStats();
    render();
  };

  restart();
  return { restart, destroy: () => {} };
}
