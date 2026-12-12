/**
 * All client-side behaviour in one small module (progressive enhancement:
 * every link and section works without it).
 */
declare global {
  interface Window {
    portfolioTrack?: (name: string, data?: Record<string, string | number>) => void;
  }
}

const track = (name: string, data?: Record<string, string | number>) => window.portfolioTrack?.(name, data);
const store = {
  get: (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set: (k: string, v: string) => {
    try { localStorage.setItem(k, v); } catch { /* private mode */ }
  },
};

function initTheme() {
  const root = document.documentElement;
  const btn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!btn) return;
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.title = (dark ? btn.dataset.labelLight : btn.dataset.labelDark) ?? '';
  };
  sync();
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('theme', next);
    sync();
    track('theme-change', { theme: next });
  });
  // Follow the OS while the visitor has not chosen a theme.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (store.get('theme')) return;
    root.dataset.theme = e.matches ? 'dark' : 'light';
    sync();
  });
}

function initLanguage() {
  document.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]').forEach((a) => {
    a.addEventListener('click', () => {
      const lang = a.dataset.langSwitch!;
      store.set('lang', lang);
      track('language-change', { lang });
      // Keep the visitor on the same section after switching.
      if (location.hash) a.href = a.href.split('#')[0] + location.hash;
    });
  });
}

function initMenu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!btn || !nav) return;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', (open ? btn.dataset.labelClose : btn.dataset.labelOpen) ?? '');
    nav.classList.toggle('is-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', () => set(false));
}

function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initReveal() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  items.forEach((el) => io.observe(el));
}

/** Highlights the current section in the menu and reports section views once. */
function initSections() {
  const sections = document.querySelectorAll<HTMLElement>('section[data-section]');
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const links = document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]');
  const seen = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = (entry.target as HTMLElement).dataset.section!;
        links.forEach((a) => a.setAttribute('aria-current', String(a.dataset.navLink === id)));
        if (!seen.has(id)) {
          seen.add(id);
          track('section-view', { section: id });
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}

function initOutbound() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-track]');
    if (!a) return;
    track(a.dataset.track!, { label: a.dataset.trackLabel ?? a.href });
  });
}

function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.hidden = !navigator.clipboard;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy!);
        const label = btn.querySelector<HTMLElement>('[data-copy-label]');
        const original = label?.textContent;
        btn.classList.add('is-copied');
        if (label) label.textContent = btn.dataset.copiedLabel ?? '';
        track('email-copy');
        setTimeout(() => {
          btn.classList.remove('is-copied');
          if (label && original) label.textContent = original;
        }, 2000);
      } catch { /* clipboard blocked: the mailto link still works */ }
    });
  });
}

/** Search + category filter for the projects grid. */
function initProjectFilter() {
  const root = document.querySelector<HTMLElement>('[data-projects]');
  if (!root) return;
  const input = root.querySelector<HTMLInputElement>('[data-project-search]')!;
  const chips = root.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const cards = root.querySelectorAll<HTMLElement>('[data-project]');
  const count = root.querySelector<HTMLElement>('[data-project-count]')!;
  const empty = root.querySelector<HTMLElement>('[data-project-empty]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-project-reset]');
  const template = count.dataset.template ?? '{n} / {total}';
  const fmt = new Intl.NumberFormat(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US');
  root.querySelector<HTMLElement>('[data-project-tools]')?.removeAttribute('hidden');

  let filter = 'all';
  const normalise = (s: string) =>
    s.toLowerCase().normalize('NFKD').replace(/[ً-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا');

  const apply = () => {
    const q = normalise(input.value.trim());
    let shown = 0;
    cards.forEach((card) => {
      const cats = (card.dataset.categories ?? '').split(' ');
      const matchFilter =
        filter === 'all' || (filter === 'featured' ? card.dataset.featured === 'true' : cats.includes(filter));
      const matchText = !q || normalise(card.dataset.search ?? '').includes(q);
      const visible = matchFilter && matchText;
      card.hidden = !visible;
      if (visible) shown++;
    });
    count.textContent = template.replace('{n}', fmt.format(shown)).replace('{total}', fmt.format(cards.length));
    empty.hidden = shown !== 0;
  };

  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      filter = chip.dataset.filter!;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      apply();
      track('project-filter', { filter });
    }),
  );
  let timer: number | undefined;
  input.addEventListener('input', () => {
    apply();
    clearTimeout(timer);
    timer = window.setTimeout(() => input.value.trim() && track('project-search'), 1200);
  });
  reset?.addEventListener('click', () => {
    input.value = '';
    filter = 'all';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === 'all')));
    apply();
    input.focus();
  });
  apply();
}

export function initSite() {
  initTheme();
  initLanguage();
  initMenu();
  initHeader();
  initReveal();
  initSections();
  initOutbound();
  initCopy();
  initProjectFilter();
}
