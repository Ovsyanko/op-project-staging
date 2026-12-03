(() => {
  'use strict';

  const previewRoot = new URL('../', document.currentScript.src);

  // The charcoal and wood pages replace their content during DOMContentLoaded.
  document.addEventListener('DOMContentLoaded', initialize, { once: true });

  function initialize() {
    const main = document.querySelector('main');
    if (!main) return;
    const localUrl = (path) => new URL(path, previewRoot);
    const header = document.querySelector('header.top, header.topbar');
    const nav = header?.querySelector('nav');
    const actions = header?.querySelector('.actions, .topactions');

    if (nav && actions) {
      const inner = nav.parentElement;
      header.classList.add('op-header');
      inner.classList.add('op-header-inner');
      nav.setAttribute('aria-label', 'Основное меню');

      const logo = inner.querySelector('.logo');
      const name = document.createElement('span');
      name.textContent = 'ОП Проект';
      logo.append(name);
      logo.querySelector('img').alt = '';
      logo.setAttribute('aria-label', 'ОП Проект — главная');

      const menu = document.createElement('div');
      menu.className = 'op-header-menu';
      menu.id = 'op-main-menu';
      menu.append(nav, actions);

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'op-menu-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', menu.id);
      toggle.innerHTML = '<span aria-hidden="true">☰</span> Меню';
      inner.append(toggle, menu);

      const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') === 'false'));
      });
      header.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          closeMenu();
          toggle.focus();
        }
      });
      menu.addEventListener('click', (event) => {
        if (event.target.closest('a')) closeMenu();
      });
      document.addEventListener('click', (event) => {
        if (!header.contains(event.target)) closeMenu();
      });
      nav.querySelectorAll('a').forEach((link) => {
        if (!link.hash && link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
      });
    }

    main.id ||= 'main-content';
    main.tabIndex = -1;
    const skip = document.createElement('a');
    skip.className = 'op-skip';
    skip.href = '#' + main.id;
    skip.textContent = 'К содержанию';
    document.body.prepend(skip);

    document.querySelectorAll('a[href]').forEach((link) => {
      const url = new URL(link.href, location.href);
      if (url.hostname !== 'op-project.ru' || link.hasAttribute('download')) return;
      if (url.pathname === '/' || /^\/[a-z-]+\/(?:index\.html)?$/.test(url.pathname)) {
        link.href = localUrl(url.pathname.slice(1) + url.search + url.hash).href;
      }
    });

    const setPicture = (element, className) => {
      const picture = document.createElement('span');
      picture.className = className;
      picture.style.setProperty('--slide-photo', element.style.backgroundImage);
      picture.style.backgroundImage = 'var(--slide-photo)';
      picture.setAttribute('aria-hidden', 'true');
      element.prepend(picture);
    };

    const carousel = main.querySelector('.carousel');
    if (document.body.classList.contains('op-home') && carousel) {
      const slides = [...carousel.querySelectorAll('.slide')];
      const previous = carousel.querySelector('.prev');
      const next = carousel.querySelector('.next');
      const indicators = carousel.querySelector('.dots');
      const controls = document.createElement('div');
      controls.className = 'carousel-controls';

      previous.setAttribute('aria-label', 'Предыдущий слайд');
      next.setAttribute('aria-label', 'Следующий слайд');
      controls.append(previous, indicators, next);
      carousel.append(controls);

      let index = 0;
      const dots = slides.map((slide, number) => {
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'слайд');
        slide.setAttribute('aria-label', (number + 1) + ' из ' + slides.length);
        setPicture(slide, 'slide-picture');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'dot';
        const heading = slide.querySelector('h1,h2');
        button.setAttribute('aria-label', heading.textContent.trim());
        button.addEventListener('click', () => show(number));
        return button;
      });
      indicators.replaceChildren(...dots);

      function show(number) {
        index = (number + slides.length) % slides.length;
        slides.forEach((slide, position) => {
          const active = position === index;
          slide.classList.toggle('active', active);
          slide.inert = !active;
          dots[position].classList.toggle('active', active);
          dots[position].setAttribute('aria-pressed', String(active));
        });
      }

      previous.addEventListener('click', () => show(index - 1));
      next.addEventListener('click', () => show(index + 1));
      carousel.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        show(index + (event.key === 'ArrowRight' ? 1 : -1));
      });
      show(0);
      main.querySelectorAll('.imgcard').forEach((card) => setPicture(card, 'card-picture'));
    }

    main.querySelectorAll('table').forEach((table) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      table.before(wrapper);
      wrapper.append(table);
      const updateKeyboardAccess = () => {
        if (wrapper.scrollWidth > wrapper.clientWidth) {
          wrapper.tabIndex = 0;
          wrapper.setAttribute('role', 'region');
          wrapper.setAttribute('aria-label', 'Таблица с горизонтальной прокруткой');
        } else {
          wrapper.removeAttribute('tabindex');
          wrapper.removeAttribute('role');
          wrapper.removeAttribute('aria-label');
        }
      };
      new ResizeObserver(updateKeyboardAccess).observe(wrapper);
    });

    main.querySelectorAll('form [placeholder]').forEach((field) => {
      if (!field.labels?.length) field.setAttribute('aria-label', field.placeholder.replace(/\*$/, '').replace(/^\+7$/, 'Телефон'));
    });
  }
})();
