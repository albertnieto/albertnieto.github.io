(() => {
  const site = document.querySelector('.profile-site');
  if (!site) return;

  const themeButton = site.querySelector('.theme-toggle');
  const storedTheme = localStorage.getItem('profile-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function setTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    themeButton.setAttribute('aria-pressed', String(isDark));
    themeButton.textContent = isDark ? '☼' : '◐';
  }

  setTheme(storedTheme ? storedTheme === 'dark' : prefersDark);
  themeButton.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('profile-theme', isDark ? 'dark' : 'light');
    setTheme(isDark);
  });

  const publicationFilters = site.querySelector('.publication-filters');
  if (publicationFilters) {
    const filterButtons = publicationFilters.querySelectorAll('[data-filter]');
    const publications = site.querySelectorAll('.publication-item[data-category]');
    const filterStatus = site.querySelector('.publication-filter-status');

    publicationFilters.addEventListener('click', (event) => {
      const selectedButton = event.target.closest('[data-filter]');
      if (!selectedButton) return;

      const selectedFilter = selectedButton.dataset.filter;
      let visibleCount = 0;

      filterButtons.forEach((button) => {
        const isSelected = button === selectedButton;
        button.classList.toggle('is-active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
      });

      publications.forEach((publication) => {
        const isVisible = selectedFilter === 'all' || publication.dataset.category === selectedFilter;
        publication.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (filterStatus) {
        const categoryName = selectedButton.textContent.trim();
        filterStatus.textContent = selectedFilter === 'all'
          ? `Showing ${visibleCount} publications`
          : `Showing ${visibleCount} ${categoryName} ${visibleCount === 1 ? 'publication' : 'publications'}`;
      }
    });
  }

  const sections = site.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    sections.forEach((section) => observer.observe(section));
  } else {
    sections.forEach((section) => section.classList.add('is-visible'));
  }

  const dialog = document.querySelector('.paper-dialog');
  const frame = dialog.querySelector('.paper-dialog__frame');
  const closeButton = dialog.querySelector('.paper-dialog__close');

  site.querySelectorAll('.paper-open').forEach((button) => {
    button.addEventListener('click', () => {
      const url = button.dataset.paper;
      dialog.querySelector('.paper-dialog__title').textContent = button.dataset.title;
      dialog.querySelector('.paper-dialog__external').href = url;
      frame.replaceChildren();
      if (/arxiv\.org\/pdf\//.test(url)) {
        const iframe = document.createElement('iframe');
        iframe.src = url;
        iframe.title = button.dataset.title;
        iframe.loading = 'lazy';
        frame.append(iframe);
      } else {
        const note = document.createElement('p');
        note.className = 'paper-dialog__note';
        note.textContent = 'The publisher hosts this paper. Open the source to read the full text.';
        frame.append(note);
      }
      dialog.showModal();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => frame.replaceChildren());
})();
