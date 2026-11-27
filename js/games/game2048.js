const BEST_KEY = 'vortigo_2048_best';

export function mount2048Game({ boardEl, statsEl, statusEl }) {
  let grid = [];
  let score = 0;
  let wonAnnounced = false;
  let touchStartX = 0;
  let touchStartY = 0;

  const getBest = () => Number(localStorage.getItem(BEST_KEY) || 0);

  const emptyCells = () => {
    const cells = [];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if (grid[r][c] === 0) cells.push([r, c]);
      }
    }
    return cells;
  };

  const addRandomTile = () => {
    const cells = emptyCells();
    if (cells.length === 0) return;
    const [r, c] = cells[Math.floor(Math.random() * cells.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  };

  const slideLine = (line) => {
    const nonZero = line.filter((v) => v !== 0);
    const merged = [];
    let gained = 0;

    for (let i = 0; i < nonZero.length; i += 1) {
      if (nonZero[i] === nonZero[i + 1]) {
        const value = nonZero[i] * 2;
        merged.push(value);
        gained += value;
        i += 1;
      } else {
        merged.push(nonZero[i]);
      }
    }
    while (merged.length < 4) merged.push(0);
    return { line: merged, gained };
  };

  const hasMovesAvailable = () => {
    if (emptyCells().length > 0) return true;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const val = grid[r][c];
        if (r < 3 && grid[r + 1][c] === val) return true;
        if (c < 3 && grid[r][c + 1] === val) return true;
      }
    }
    return false;
  };

  const renderStats = () => {
    const best = Math.max(score, getBest());
    if (score > getBest()) localStorage.setItem(BEST_KEY, String(score));
    statsEl.innerHTML = `
      <span class="stat-pill">Pontos: ${score}</span>
      <span class="stat-pill">Recorde: ${best}</span>
    `;
  };

  const render = () => {
    boardEl.innerHTML = '';

    const board = document.createElement('div');
    board.className = 'board-2048';
    board.setAttribute('role', 'grid');
    board.setAttribute('aria-label', 'Tabuleiro 4 por 4 do jogo 2048');

    grid.forEach((row) => {
      row.forEach((val) => {
        const cell = document.createElement('div');
        cell.className = 'tile-2048';
        cell.setAttribute('data-val', String(val));
        cell.textContent = val === 0 ? '' : String(val);
        board.appendChild(cell);
      });
    });

    board.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    }, { passive: true });

    board.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        move(dx > 0 ? 'right' : 'left');
      } else {
        move(dy > 0 ? 'down' : 'up');
      }
    }, { passive: true });

    const dpad = document.createElement('div');
    dpad.className = 'dpad';
    dpad.setAttribute('aria-label', 'Controles direcionais do 2048');
    dpad.innerHTML = `
      <span></span>
      <button type="button" class="dpad-btn" data-dir="up" aria-label="Mover para cima">↑</button>
      <span></span>
      <button type="button" class="dpad-btn" data-dir="left" aria-label="Mover para a esquerda">←</button>
      <button type="button" class="dpad-btn" data-dir="down" aria-label="Mover para baixo">↓</button>
      <button type="button" class="dpad-btn" data-dir="right" aria-label="Mover para a direita">→</button>
    `;
    dpad.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => move(btn.dataset.dir));
    });

    boardEl.appendChild(board);
    boardEl.appendChild(dpad);
  };

  const move = (direction) => {
    const before = JSON.stringify(grid);
    let gainedTotal = 0;

    if (direction === 'left' || direction === 'right') {
      for (let r = 0; r < 4; r += 1) {
        const row = direction === 'right' ? [...grid[r]].reverse() : [...grid[r]];
        const res = slideLine(row);
        grid[r] = direction === 'right' ? res.line.reverse() : res.line;
        gainedTotal += res.gained;
      }
    } else {
      for (let c = 0; c < 4; c += 1) {
        const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
        const ordered = direction === 'down' ? col.reverse() : col;
        const res = slideLine(ordered);
        const finalCol = direction === 'down' ? res.line.reverse() : res.line;
        for (let r = 0; r < 4; r += 1) grid[r][c] = finalCol[r];
        gainedTotal += res.gained;
      }
    }

    if (JSON.stringify(grid) === before) return;

    score += gainedTotal;
    addRandomTile();
    renderStats();
    render();

    const reached2048 = grid.some((row) => row.includes(2048));
    if (reached2048 && !wonAnnounced) {
      wonAnnounced = true;
      statusEl.textContent = 'Você alcançou o bloco 2048! Pode continuar jogando para aumentar o recorde.';
    } else if (!hasMovesAvailable()) {
      statusEl.textContent = `Fim de jogo! Pontuação final: ${score}. Clique em "Reiniciar partida" para jogar novamente.`;
    } else if (gainedTotal > 0) {
      statusEl.textContent = `Boa jogada! +${gainedTotal} pontos.`;
    }
  };

  const onKeyDown = (event) => {
    const map = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right'
    };
    const dir = map[event.key];
    if (!dir) return;
    event.preventDefault();
    move(dir);
  };

  const restart = () => {
    grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    score = 0;
    wonAnnounced = false;
    addRandomTile();
    addRandomTile();
    statusEl.textContent = 'Use as setas do teclado, deslize ou toque nos botões direcionais para somar blocos iguais.';
    renderStats();
    render();
  };

  const destroy = () => {
    window.removeEventListener('keydown', onKeyDown);
  };

  window.addEventListener('keydown', onKeyDown);
  restart();
  return { restart, destroy };
}
