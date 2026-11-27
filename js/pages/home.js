import { GAMES, HERO_SLIDES } from '../data/games.js';
import { getGameRatingSummary } from '../data/ratings.js';
import { initNavigation } from '../ui/nav.js';
import { initTheme } from '../ui/theme.js';

initTheme();
initNavigation();

/* Hero alternável entre Destaque (Memória) e Novo (Deslize 3×3) */
function initHeroSwitcher() {
  const labelEl = document.getElementById('hero-label');
  const titleEl = document.getElementById('titulo-destaque');
  const descEl = document.getElementById('hero-desc');
  const playEl = document.getElementById('hero-play');
  const detailsEl = document.getElementById('hero-details');
  const imgEl = document.getElementById('hero-img');
  const tabs = Array.from(document.querySelectorAll('.hero-tab'));
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');

  if (!labelEl || !titleEl || HERO_SLIDES.length === 0) return;

  let currentIndex = 0;
  let autoTimer = null;

  const renderSlide = (index) => {
    currentIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    const slide = HERO_SLIDES[currentIndex];

    labelEl.textContent = slide.heroBadge;
    labelEl.classList.toggle('is-new', Boolean(slide.isNew));
    titleEl.textContent = slide.heroHeadline;
    descEl.textContent = slide.heroDescription;
    playEl.href = `jogo.html?id=${slide.id}&jogar=1`;
    detailsEl.href = `jogo.html?id=${slide.id}`;
    imgEl.src = slide.cover;
    imgEl.alt = slide.coverAlt;

    tabs.forEach((tab, idx) => {
      tab.setAttribute('aria-selected', String(idx === currentIndex));
    });
  };

  const stopAuto = () => {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  };

  const startAuto = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopAuto();
    autoTimer = window.setInterval(() => {
      renderSlide(currentIndex + 1);
    }, 6000);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderSlide(Number(tab.dataset.slide));
      startAuto();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderSlide(currentIndex - 1);
      startAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderSlide(currentIndex + 1);
      startAuto();
    });
  }

  renderSlide(0);
  startAuto();
}

/* Catálogo com busca e filtro no header */
const params = new URLSearchParams(window.location.search);
const state = {
  search: params.get('q') || '',
  difficulty: params.get('dificuldade') || 'todas'
};

const gridEl = document.getElementById('lista-jogos');
const statusEl = document.getElementById('status-catalogo');
const searchInput = document.getElementById('busca-jogo');
const difficultySelect = document.getElementById('filtro-dificuldade');

if (searchInput && state.search) searchInput.value = state.search;
if (difficultySelect && state.difficulty) difficultySelect.value = state.difficulty;

function createGameCard(game) {
  const article = document.createElement('article');
  article.className = 'game-card';

  const newTag = game.isNew ? '<span class="tag tag-new">Novo</span>' : '';
  const ratingInfo = getGameRatingSummary(game);

  article.innerHTML = `
    <div class="game-card-media">
      <img src="${game.cover}" alt="${game.coverAlt}" width="640" height="360">
    </div>
    <div class="game-card-body">
      <div class="card-top-row">
        <h3 class="game-card-title">${game.title}</h3>
        <div class="card-tags">
          ${newTag}
          <span class="tag">${game.difficulty}</span>
        </div>
      </div>
      <p class="game-card-desc">${game.shortDescription}</p>
      <div class="game-card-meta">
        <span>${game.avgTime}</span>
        <span>★ ${ratingInfo.formatted}</span>
      </div>
      <div class="game-card-actions">
        <a class="btn btn-primary" href="jogo.html?id=${game.id}&jogar=1">Jogar</a>
        <a class="btn btn-secondary" href="jogo.html?id=${game.id}">Detalhes</a>
      </div>
    </div>
  `;

  return article;
}

function renderCatalog() {
  if (!gridEl || !statusEl) return;

  const query = state.search.trim().toLowerCase();
  const filtered = GAMES.filter((game) => {
    const matchesQuery =
      !query ||
      game.title.toLowerCase().includes(query) ||
      game.shortDescription.toLowerCase().includes(query);
    const matchesDiff = state.difficulty === 'todas' || game.difficulty === state.difficulty;
    return matchesQuery && matchesDiff;
  });

  gridEl.innerHTML = '';

  if (filtered.length === 0) {
    statusEl.textContent = '0 jogos encontrados';
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = `
      <p><strong>Nenhum jogo encontrado para essa busca.</strong></p>
      <button type="button" class="btn btn-secondary" id="btn-reset-busca">Limpar busca</button>
    `;
    gridEl.appendChild(empty);
    const resetBtn = document.getElementById('btn-reset-busca');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.search = '';
        state.difficulty = 'todas';
        if (searchInput) searchInput.value = '';
        if (difficultySelect) difficultySelect.value = 'todas';
        renderCatalog();
      });
    }
    return;
  }

  const labelPlural = filtered.length === 1 ? 'jogo' : 'jogos';
  statusEl.textContent = `${filtered.length} ${labelPlural}`;

  filtered.forEach((game) => {
    gridEl.appendChild(createGameCard(game));
  });
}

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    state.search = event.target.value;
    renderCatalog();
  });
}

if (difficultySelect) {
  difficultySelect.addEventListener('change', (event) => {
    state.difficulty = event.target.value;
    renderCatalog();
  });
}

/* Validação acessível do formulário de contato */
function initContactForm() {
  const form = document.getElementById('form-contato');
  if (!form) return;

  const nomeInput = document.getElementById('campo-nome');
  const emailInput = document.getElementById('campo-email');
  const privCheckbox = document.getElementById('campo-privacidade');
  const erroNome = document.getElementById('erro-nome');
  const erroEmail = document.getElementById('erro-email');
  const erroPriv = document.getElementById('erro-privacidade');
  const feedback = document.getElementById('feedback-formulario');

  const clearFieldError = (input, errEl) => {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    errEl.textContent = '';
  };

  const setFieldError = (input, errEl, message) => {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    errEl.textContent = message;
  };

  nomeInput.addEventListener('input', () => {
    if (nomeInput.value.trim().length >= 3) clearFieldError(nomeInput, erroNome);
  });

  emailInput.addEventListener('input', () => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
      clearFieldError(emailInput, erroEmail);
    }
  });

  privCheckbox.addEventListener('change', () => {
    if (privCheckbox.checked) clearFieldError(privCheckbox, erroPriv);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;

    clearFieldError(nomeInput, erroNome);
    clearFieldError(emailInput, erroEmail);
    clearFieldError(privCheckbox, erroPriv);

    if (nomeInput.value.trim().length < 3) {
      setFieldError(nomeInput, erroNome, 'Digite seu nome com pelo menos 3 caracteres.');
      firstInvalid = firstInvalid || nomeInput;
    }

    const emailVal = emailInput.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setFieldError(emailInput, erroEmail, 'Informe um e-mail válido, como nome@exemplo.com.');
      firstInvalid = firstInvalid || emailInput;
    }

    if (!privCheckbox.checked) {
      setFieldError(privCheckbox, erroPriv, 'Confirme o aviso de privacidade para enviar.');
      firstInvalid = firstInvalid || privCheckbox;
    }

    if (firstInvalid) {
      feedback.hidden = false;
      feedback.className = 'form-feedback is-error';
      feedback.textContent = 'Revise os campos destacados acima antes de enviar.';
      firstInvalid.focus();
      return;
    }

    const nomeUsuario = nomeInput.value.trim();
    feedback.hidden = false;
    feedback.className = 'form-feedback is-success';
    feedback.textContent = `Obrigado, ${nomeUsuario}! Sua mensagem foi registrada localmente.`;
    form.reset();
  });
}

initHeroSwitcher();
renderCatalog();
initContactForm();
