/**
 * Controle acessível do menu responsivo + destaque dinâmico do item ativo
 * ao clicar e ao rolar a página (scrollspy sem piscar durante smooth scroll).
 */
export function initNavigation() {
  const toggleBtn = document.getElementById('menu-toggle');
  const nav = document.getElementById('navegacao-principal');
  if (!toggleBtn || !nav) return;

  const setOpen = (isOpen) => {
    nav.classList.toggle('is-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.textContent = isOpen ? 'Fechar' : 'Menu';
  };

  toggleBtn.addEventListener('click', () => {
    const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!currentlyOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  const navLinks = Array.from(nav.querySelectorAll('.nav-link'));
  const sectionLinks = navLinks
    .map((link) => {
      const targetId = link.dataset.section;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      return targetEl ? { link, targetId, targetEl } : null;
    })
    .filter(Boolean);

  const setActiveLink = (activeLink) => {
    navLinks.forEach((link) => {
      if (link === activeLink) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  let lockScrollSpy = false;
  let unlockTimer = null;

  const releaseLockSoon = (delay = 140) => {
    if (unlockTimer) window.clearTimeout(unlockTimer);
    unlockTimer = window.setTimeout(() => {
      lockScrollSpy = false;
      unlockTimer = null;
    }, delay);
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.section) {
        lockScrollSpy = true;
        setActiveLink(link);
        releaseLockSoon(750);
      }
      if (window.innerWidth < 960) {
        setOpen(false);
      }
    });
  });

  if (sectionLinks.length > 0) {
    const updateActiveByScroll = () => {
      if (lockScrollSpy) {
        releaseLockSoon(140);
        return;
      }

      const headerHeight = document.querySelector('.site-header')?.offsetHeight || 72;
      const scrollPos = window.scrollY + headerHeight + 80;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

      if (nearBottom) {
        setActiveLink(sectionLinks[sectionLinks.length - 1].link);
        return;
      }

      let current = sectionLinks[0];
      for (const item of sectionLinks) {
        if (item.targetEl.offsetTop <= scrollPos) {
          current = item;
        }
      }
      setActiveLink(current.link);
    };

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            updateActiveByScroll();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    if ('onscrollend' in window) {
      window.addEventListener('scrollend', () => {
        if (lockScrollSpy) {
          lockScrollSpy = false;
          if (unlockTimer) window.clearTimeout(unlockTimer);
        }
      });
    }

    updateActiveByScroll();
  }
}
