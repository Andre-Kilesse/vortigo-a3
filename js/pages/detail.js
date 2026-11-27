import { GAMES, getGameById } from '../data/games.js';
import { getGameRatingSummary, setUserRating } from '../data/ratings.js';
import { initNavigation } from '../ui/nav.js';
import { initTheme } from '../ui/theme.js';
import { mountMemoryGame } from '../games/memory.js';
import { mount2048Game } from '../games/game2048.js';
import { mountSlidingGame } from '../games/sliding.js';

initTheme();
initNavigation();

const GAME_MOUNT_MAP = {
  memoria: mountMemoryGame,
  '2048': mount2048Game,
  deslize: mountSlidingGame
};

const headerSearchForm = document.getElementById('header-search-form');
const headerDiffSelect = document.getElementById('filtro-dificuldade-header');
const redirectToCatalog = () => {
  const q = document.getElementById('busca-jogo-header')?.value.trim() || '';
  const diff = headerDiffSelect?.value || 'todas';
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (diff !== 'todas') query.set('dificuldade', diff);
  const qs = query.toString();
  window.location.href = `index.html${qs ? `?${qs}` : ''}#catalogo`;
};

if (headerSearchForm) {
  headerSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    redirectToCatalog();
  });
}
if (headerDiffSelect) {
  headerDiffSelect.addEventListener('change', redirectToCatalog);
}

const params = new URLSearchParams(window.location.search);
const game = getGameById(params.get('id'));
const autoPlay = params.get('jogar') === '1';

document.title = `${game.title} — Vortigo`;

const breadcrumbEl = document.getElementById('breadcrumb-jogo');
const mainImgEl = document.getElementById('imagem-principal');
const thumbsEl = document.getElementById('galeria-miniaturas');
const badgesEl = document.getElementById('badges-jogo');
const titleEl = document.getElementById('titulo-jogo');
const descEl = document.getElementById('descricao-jogo');
const metaDiff = document.getElementById('meta-dificuldade');
const metaTime = document.getElementById('meta-tempo');
const metaRating = document.getElementById('meta-nota');
const controlsList = document.getElementById('lista-controles');
const relatedGrid = document.getElementById('jogos-relacionados');
const ratingSummaryEl = document.getElementById('resumo-avaliacao');
const starsContainer = document.getElementById('estrelas-avaliacao');
const ratingFeedbackEl = document.getElementById('feedback-avaliacao');

const playBtn = document.getElementById('btn-jogar-agora');
const arenaSection = document.getElementById('arena-jogo');
const arenaTitle = document.getElementById('titulo-arena');
const arenaStats = document.getElementById('arena-stats');
const arenaStatus = document.getElementById('arena-status');
const arenaBoard = document.getElementById('arena-board');
const restartBtn = document.getElementById('btn-reiniciar-jogo');
const closeArenaBtn = document.getElementById('btn-fechar-arena');

let activeGameController = null;

function renderDetails() {
  breadcrumbEl.textContent = game.title;
  titleEl.textContent = game.title;
  descEl.textContent = game.fullDescription;
  metaDiff.textContent = game.difficulty;
  metaTime.textContent = game.avgTime;
  const ratingInfo = getGameRatingSummary(game);
  metaRating.textContent = `★ ${ratingInfo.formatted}`;

  const newTag = game.isNew ? '<span class="tag tag-new">Novo</span>' : '';
  badgesEl.innerHTML = `${newTag}<span class="tag">${game.difficulty}</span>`;

  mainImgEl.src = game.gallery[0].src;
  mainImgEl.alt = game.gallery[0].alt;
  thumbsEl.innerHTML = '';

  game.gallery.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thumb-btn';
    btn.setAttribute('aria-pressed', String(index === 0));
    btn.setAttribute('aria-label', `Ver imagem ${index + 1}: ${item.alt}`);
    btn.innerHTML = `<img src="${item.src}" alt="" width="320" height="180">`;
    btn.addEventListener('click', () => {
      mainImgEl.src = item.src;
      mainImgEl.alt = item.alt;
      thumbsEl.querySelectorAll('.thumb-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    });
    thumbsEl.appendChild(btn);
  });

  controlsList.innerHTML = game.controls.map((item) => `<li>${item}</li>`).join('');

  relatedGrid.innerHTML = '';
  GAMES.filter((item) => item.id !== game.id).forEach((other) => {
    const card = document.createElement('article');
    card.className = 'game-card';
    const otherNewTag = other.isNew ? '<span class="tag tag-new">Novo</span>' : '';
    card.innerHTML = `
      <div class="game-card-media">
        <img src="${other.cover}" alt="${other.coverAlt}" width="640" height="360">
      </div>
      <div class="game-card-body">
        <div class="card-top-row">
          <h3 class="game-card-title">${other.title}</h3>
          <div class="card-tags">
            ${otherNewTag}
            <span class="tag">${other.difficulty}</span>
          </div>
        </div>
        <p class="game-card-desc">${other.shortDescription}</p>
        <div class="game-card-actions">
          <a class="btn btn-primary" href="jogo.html?id=${other.id}&jogar=1">Jogar</a>
          <a class="btn btn-secondary" href="jogo.html?id=${other.id}">Detalhes</a>
        </div>
      </div>
    `;
    relatedGrid.appendChild(card);
  });
}

function openArena() {
  if (activeGameController && typeof activeGameController.destroy === 'function') {
    activeGameController.destroy();
  }

  arenaSection.hidden = false;
  arenaTitle.textContent = `Jogando: ${game.title}`;
  arenaBoard.innerHTML = '';
  arenaStats.innerHTML = '';

  const mountFn = GAME_MOUNT_MAP[game.id] || mountMemoryGame;
  activeGameController = mountFn({
    boardEl: arenaBoard,
    statsEl: arenaStats,
    statusEl: arenaStatus
  });

  arenaSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

playBtn.addEventListener('click', openArena);

restartBtn.addEventListener('click', () => {
  if (activeGameController && typeof activeGameController.restart === 'function') {
    activeGameController.restart();
  }
});

closeArenaBtn.addEventListener('click', () => {
  if (activeGameController && typeof activeGameController.destroy === 'function') {
    activeGameController.destroy();
    activeGameController = null;
  }
  arenaSection.hidden = true;
  playBtn.focus();
});

function initRatingWidget() {
  if (!starsContainer || !ratingSummaryEl || !ratingFeedbackEl) return;

  let hoverValue = 0;

  const paintStars = (selectedValue) => {
    const activeUntil = hoverValue || selectedValue;
    starsContainer.querySelectorAll('.star-btn').forEach((btn) => {
      const val = Number(btn.dataset.value);
      btn.classList.toggle('is-active', val <= activeUntil);
      btn.setAttribute('aria-pressed', String(val === selectedValue));
    });
  };

  const updateTexts = () => {
    const info = getGameRatingSummary(game);
    metaRating.textContent = `★ ${info.formatted}`;
    ratingSummaryEl.textContent = `Média atual: ${info.formatted} (${info.count} avaliações)`;
    if (info.userStars > 0) {
      const plural = info.userStars === 1 ? 'estrela' : 'estrelas';
      ratingFeedbackEl.textContent = `Sua avaliação: ${info.userStars} ${plural}. Você pode alterar quando quiser.`;
    } else {
      ratingFeedbackEl.textContent = 'Toque ou clique em uma estrela para avaliar este jogo.';
    }
    paintStars(info.userStars);
  };

  starsContainer.innerHTML = '';
  for (let i = 1; i <= 5; i += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star-btn';
    btn.dataset.value = String(i);
    btn.setAttribute('aria-label', `Avaliar com ${i} ${i === 1 ? 'estrela' : 'estrelas'}`);
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '★';

    btn.addEventListener('mouseenter', () => {
      hoverValue = i;
      paintStars(getGameRatingSummary(game).userStars);
    });

    btn.addEventListener('focus', () => {
      hoverValue = i;
      paintStars(getGameRatingSummary(game).userStars);
    });

    btn.addEventListener('click', () => {
      setUserRating(game.id, i);
      hoverValue = 0;
      updateTexts();
    });

    starsContainer.appendChild(btn);
  }

  starsContainer.addEventListener('mouseleave', () => {
    hoverValue = 0;
    paintStars(getGameRatingSummary(game).userStars);
  });

  starsContainer.addEventListener('focusout', () => {
    hoverValue = 0;
    paintStars(getGameRatingSummary(game).userStars);
  });

  updateTexts();
}

renderDetails();
initRatingWidget();
if (autoPlay) {
  openArena();
}
