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
      picture.style.backgroundImage = element.style.backgroundImage;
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

// Keep navigation consistent on older pages that ship with their own footer.
(() => {
  const footer = document.querySelector('footer.footer');
  if (!footer || footer.querySelector('a[href$="/air-cleaning/"]')) return;
  const root = new URL('../',document.currentScript.src).pathname.replace(/\/$/,'');
  footer.innerHTML = `<div class="wrap footgrid"><div><img loading="lazy" decoding="async" class="flogo" src="${root}/assets/images/2bf9c3bcb712.webp" alt="OP Group"><p>Технологии переработки биомассы и производственный инжиниринг.</p></div><div><h3>Компания</h3><a href="${root}/#about">О нас</a><a href="${root}/contacts/">Контакты</a><a href="${root}/referencelist/">Референс-лист</a><a href="${root}/offers/">Оборудование б/у</a></div><div><h3>Услуги</h3><a href="${root}/tech-project/">Проектирование</a><a href="${root}/optimisation/">Оптимизация процессов</a><a href="${root}/tech-audit/">Аудит проекта</a><a href="${root}/revision/">Ревизия оборудования</a><a href="${root}/heat-networks/">Обследование тепловых сетей</a><a href="${root}/air-cleaning/">Очистка воздуха от запахов</a><a href="${root}/combustion/#modernization">Модернизация котельных</a><a href="${root}/plant/">Комплектация</a><a href="${root}/supply/">Поставка оборудования</a><a href="${root}/installation/">Монтаж</a></div><div><h3>Технологии</h3><a href="${root}/drying/">Сушка</a><a href="${root}/grinding/">Измельчение</a><a href="${root}/combustion/">Сжигание</a><a href="${root}/briquetting/">Брикетирование</a><a href="${root}/pellets/">Гранулирование</a><a href="${root}/heat-recovery/">Утилизация тепла</a><a href="${root}/air-cleaning/">Очистка воздуха</a><a href="${root}/charcoal/">Углежжение</a><a href="${root}/presswood/">Поддоны из опилок</a><a href="${root}/composite/">Композитные материалы</a></div><div><h3>Отрасли</h3><a href="${root}/page-derevo/">Деревообработка</a><a href="${root}/agro/">Агропром</a><a href="${root}/poultry/">Птицеводство</a><a href="${root}/food/">Пищевая промышленность</a><a href="${root}/energy/">Энергетика</a><a href="${root}/charcoal/">Углежжение</a></div><div><h3>Мы в соцсетях</h3><a href="mailto:sales@op-project.ru">✉ Email</a><a href="https://t.me/op_project">◉ Telegram</a><a href="https://wa.me/+79602365090">◉ WhatsApp</a></div></div><div class="wrap copyright"><a href="${root}/policy/">Политика обработки персональных данных</a> · OP Group</div>`;
})();
