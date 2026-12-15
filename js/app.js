(() => {
  'use strict';
  const root = document.documentElement;
  const find = selector => document.querySelector(selector);
  const list = selector => Array.from(document.querySelectorAll(selector));
  const phone = matchMedia('(max-width: 719px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const store = window.labStore;
  const tokens = getComputedStyle(root);
  const token = name => tokens.getPropertyValue('--' + name).trim();
  const ms = name => parseFloat(token(name));
  const motion = (el, frames, speed = 'motion') => {
    if (reduced.matches || !el.animate) return null;
    return el.animate(frames, { duration: ms(speed), easing: token('spring') });
  };
  const mediaChange = (query, fn) => {
    if (query.addEventListener) query.addEventListener('change', fn);
    else query.addListener(fn);
  };
  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(name, extra = '') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', ('icon ' + extra).trim());
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }
  function secureURL(url) {
    try { return typeof url === 'string' && new URL(url).protocol === 'https:'; }
    catch (_) { return false; }
  }
  function external(url, className, text) {
    const anchor = create('a', className, text);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }
  async function json(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }
  function retryAt(host, description, retry) {
    const button = create('button', 'pill secondary tap', '다시 시도');
    button.type = 'button';
    button.prepend(icon('retry'));
    button.addEventListener('click', retry, { once: true });
    host.replaceChildren(create('p', '', description), button);
  }

  // 읽기 창에서는 기본 <dialog>의 포커스 관리와 구형 웹뷰 대체 처리를 함께 사용해요.
  const reader = find('#reader');
  const sheet = find('.sheet');
  const veil = find('.veil');
  const area = find('#reader-body');
  const closeButton = find('#reader-close');
  const site = find('#site');
  let active = null;
  const readerMotion = () => phone.matches ? 'translateY(100%)' : 'translateY(16px) scale(.97)';
  function finishClose(state) {
    if (active !== state) return;
    active = null;
    if (typeof reader.close === 'function' && reader.open) reader.close();
    else reader.removeAttribute('open');
    site.removeAttribute('inert');
    root.classList.remove('dialog-open');
    root.style.removeProperty('--scrollbar');
    state.opener.setAttribute('aria-expanded', 'false');
    if (state.restore) state.restore();
    area.replaceChildren();
    if (state.opener.isConnected) state.opener.focus({ preventScroll: true });
    updateHeader();
  }
  function closeReader(instant = false) {
    if (!active) return;
    const state = active;
    if (instant || reduced.matches || !sheet.animate) {
      state.effects.forEach(fx => fx && fx.cancel());
      finishClose(state);
      return;
    }
    if (state.closing) return;
    state.closing = true;
    const pose = getComputedStyle(sheet).transform;
    const alpha = getComputedStyle(sheet).opacity;
    const shade = getComputedStyle(veil).opacity;
    state.effects.forEach(fx => fx && fx.cancel());
    const movement = motion(sheet, [
      { transform: pose, opacity: alpha },
      { transform: readerMotion(), opacity: 0 }
    ], 'fast');
    state.effects = [movement, motion(veil, [{ opacity: shade }, { opacity: 0 }], 'fast')];
    if (movement && movement.finished) movement.finished.then(() => finishClose(state), () => {});
    else finishClose(state);
  }
  function openReader({ title, body, opener, restore, kind }) {
    if (active) closeReader(true);
    active = { opener, restore, kind, effects: [] };
    find('#reader-title').textContent = title;
    area.replaceChildren(body);
    opener.setAttribute('aria-expanded', 'true');
    root.style.setProperty('--scrollbar', (innerWidth - root.clientWidth) + 'px');
    root.classList.add('dialog-open');
    if (typeof reader.showModal === 'function') reader.showModal();
    else {
      reader.setAttribute('open', '');
      site.setAttribute('inert', '');
    }
    area.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
    active.effects = [
      motion(veil, [{ opacity: 0 }, { opacity: 1 }]),
      motion(sheet, [{ transform: readerMotion(), opacity: 0 }, { transform: 'none', opacity: 1 }])
    ];
  }
  closeButton.addEventListener('click', () => closeReader());
  reader.addEventListener('click', e => {
    if (e.target === veil || e.target === reader) closeReader();
  });
  reader.addEventListener('cancel', e => { e.preventDefault(); closeReader(); });
  document.addEventListener('keydown', e => {
    if (!active) return;
    if (e.key === 'Escape') { e.preventDefault(); closeReader(); }
    if (e.key !== 'Tab') return;
    const targets = Array.from(reader.querySelectorAll('a[href],button:not(:disabled)'));
    const first = targets[0], last = targets[targets.length - 1];
    if (!reader.contains(document.activeElement) || (e.shiftKey && document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  mediaChange(reduced, () => { if (active && active.closing) closeReader(true); });

  // 글자 크기, 내비게이션, 화면 아래의 카페 버튼
  const header = find('#header');
  const menu = find('#menu-toggle');
  const size = find('#size-toggle');
  const anchors = list('#nav a');
  const destinations = anchors.map(anchor => find(anchor.hash));
  const tabs = list('.tabs .tab');
  const tabBar = find('.tabs');
  function fitDay() {
    const inset = parseFloat(getComputedStyle(header).paddingTop) + parseFloat(getComputedStyle(tabBar).paddingBottom);
    root.classList.toggle('compact-day', phone.matches && innerHeight - inset < 634);
    queueHeader();
  }
  const heroCafe = find('#hero-cafe');
  const dock = find('#dock');
  const dockAction = dock.querySelector('a');
  const navButton = input => input === menu || menu.contains(input);
  let frame = 0;
  function updateHeader() {
    frame = 0;
    const headerEnd = header.getBoundingClientRect().bottom;
    const cafeCard = find('.channel.featured');
    const cafeBox = cafeCard && cafeCard.getBoundingClientRect();
    const hasCafe = cafeBox && cafeBox.top < tabBar.getBoundingClientRect().top && cafeBox.bottom > headerEnd;
    const showDock = phone.matches && heroCafe.getBoundingClientRect().bottom <= headerEnd && !hasCafe;
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 3;
    const limit = headerEnd + Math.min(150, window.innerHeight * .18);
    let current = -1;
    destinations.forEach((dest, n) => {
      if (dest.getBoundingClientRect().top <= limit || atEnd) current = n;
    });
    anchors.forEach((a, n) => {
      if (n === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    const intro = phone.matches && find('.hero-copy').getBoundingClientRect().top <= headerEnd + 24;
    const tab = !scrollY || current < 0 ? '#top' :
      intro && anchors[current].hash === '#routine' ? '#guide' : anchors[current].hash;
    tabs.forEach(a => {
      if (a.hash === tab || (a.hash === '#channels' && tab === '#about')) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    header.classList.toggle('scrolled', window.scrollY > 4);
    dock.classList.toggle('visible', showDock);
    dock.setAttribute('aria-hidden', String(!showDock));
    dockAction.tabIndex = showDock ? 0 : -1;
  }
  function queueHeader() {
    if (!frame) frame = requestAnimationFrame(updateHeader);
  }
  function setMenu(opened, focus = false) {
    header.classList.toggle('expanded', opened);
    menu.setAttribute('aria-expanded', String(opened));
    menu.title = opened ? '메뉴 닫기' : '메뉴 열기';
    menu.setAttribute('aria-label', menu.title);
    menu.querySelector('use').setAttribute('href', opened ? '#i-x' : '#i-menu');
    if (focus) (opened ? anchors[0] : menu).focus({ preventScroll: true });
  }
  function setSize(large) {
    root.dataset.text = large ? 'large' : 'normal';
    size.setAttribute('aria-pressed', String(large));
    const label = large ? '기본 크기' : '글자 크게';
    size.setAttribute('aria-label', label);
    size.title = label;
    find('#size-label').textContent = label;
    size.querySelector('use').setAttribute('href', large ? '#i-minus' : '#i-plus');
    queueHeader();
  }
  size.addEventListener('click', () => {
    setSize(root.dataset.text !== 'large');
    store.write('text', root.dataset.text);
  });
  setSize(root.dataset.text === 'large');
  updateHeader();
  menu.addEventListener('click', e => setMenu(!header.classList.contains('expanded'), e.detail === 0));
  document.addEventListener('click', e => {
    if (header.classList.contains('expanded') && !navButton(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (header.classList.contains('expanded') && !header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) setMenu(false, true);
  });
  mediaChange(phone, () => {
    setMenu(false);
    if (active && active.kind === 'guide') closeReader(true);
    queueHeader();
  });
  window.addEventListener('scroll', queueHeader, { passive: true });
  window.addEventListener('resize', fitDay);
  if ('ResizeObserver' in window) {
    const bars = new ResizeObserver(fitDay);
    bars.observe(header, { box: 'border-box' });
    bars.observe(tabBar, { box: 'border-box' });
  }
  fitDay();
  window.addEventListener('pageshow', queueHeader);
  window.addEventListener('storage', e => {
    if (e.key === store.prefix + 'text' || !e.key) setSize(store.read('text') === 'large');
  });
  window.addEventListener('load', queueHeader, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(queueHeader).observe(site);
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('arrive');
        entry.target.addEventListener('animationend', e => {
          if (e.target === entry.target) entry.target.classList.remove('arrive');
        }, { once: true });
      });
    }, { rootMargin: '0px 0px 24px 0px', threshold: 0 });
    list('[data-reveal]').forEach(node => observer.observe(node));
  }

  // 모든 카페 CTA와 채널 허브는 같은 설정을 읽어요.
  const schema = find('#organization');
  const identity = JSON.parse(schema.textContent);
  const channelStyle = {
    daangn: ['daangn', 'peach'], youtube: ['youtube', 'peach'],
    instagram: ['instagram', 'lavender'], tiktok: ['tiktok', 'mint'], x: ['twitter', 'butter']
  };
  function cafeURL(value) {
    if (secureURL(value)) list('[data-cafe]').forEach(node => { node.href = value; });
  }
  cafeURL(identity.sameAs[0]);
  function makeChannel(channel) {
    const [symbol, background] = channelStyle[channel.id];
    const main = channel.id === 'daangn';
    const link = external(channel.url, 'channel card tap' + (main ? ' featured' : ''));
    link.dataset.id = channel.id;
    const disc = create('span', 'icon-disc ' + background);
    disc.append(icon(symbol));
    const words = create('div');
    words.append(create('h3', '', channel.name), create('p', '', channel.description));
    link.append(disc, words, icon('out', 'out'));
    if (main) {
      const bunny = create('img', 'peeking');
      bunny.src = './assets/mascot.svg';
      bunny.alt = '';
      bunny.width = 360;
      bunny.height = 400;
      bunny.loading = 'lazy';
      bunny.decoding = 'async';
      link.append(bunny);
    }
    return link;
  }
  async function loadLinks() {
    const grid = find('#channel-grid'), status = find('#channel-status');
    status.replaceChildren();
    grid.setAttribute('aria-busy', 'true');
    try {
      const data = await json('./data/links.json');
      const channels = Object.keys(channelStyle).map(id => data.channels.find(c => c.id === id));
      if (!channels.every(c => c && c.name && secureURL(c.url))) throw new Error('links.json');
      cafeURL(channels[0].url);
      grid.replaceChildren(...channels.map(makeChannel));
      const address = (typeof data.email === 'string' ? data.email : '').trim();
      const contact = find('#contact');
      if (/^[^\s<>@?&#]+@[^\s<>@?&#]+\.[^\s<>@?&#]+$/.test(address)) {
        contact.replaceChildren(external('mailto:' + address, '', address));
      } else contact.textContent = '[이메일 입력]';
      identity.sameAs = channels.map(c => c.url);
      schema.textContent = JSON.stringify(identity);
    } catch (_) {
      grid.replaceChildren();
      retryAt(status, '채널 목록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.', loadLinks);
    } finally {
      grid.setAttribute('aria-busy', 'false');
    }
  }
  document.addEventListener('error', event => {
    const img = event.target;
    if (img instanceof HTMLImageElement && !img.dataset.fallback) {
      img.dataset.fallback = 'true';
      if (img.parentElement.tagName === 'PICTURE') {
        img.parentElement.hidden = true;
      } else if (!img.src.endsWith('favicon.svg')) {
        img.src = './favicon.svg';
        img.classList.add('fallback-image');
      } else img.hidden = true;
    }
  }, true);
  window.Lab = { find, list, phone, reduced, create, icon, secureURL, external, json, retryAt, motion,
    openReader, closeReader, mediaChange, queueHeader };
  loadLinks();
})();
