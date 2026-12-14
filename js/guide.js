(() => {
  'use strict';
  const { find, list, phone, reduced, create, mediaChange, motion, openReader } = window.Lab;
  const rail = find('#lessons');
  const dots = find('#page-dots');
  const after = find('#after-guide');
  const prev = find('#prev'), next = find('#next');
  const slides = list('.lesson').map(node => ({
    node, base: node.querySelector('.lesson-base'),
    button: node.querySelector('.lesson-toggle'), body: node.querySelector('.lesson-body')
  }));
  let stops = [], current = 0, frame = 0;
  const closest = x => stops.reduce((best, stop, i) =>
    Math.abs(stop - x) < Math.abs(stops[best] - x) ? i : best, 0);
  const clamp = (i, length) => Math.max(0, Math.min(i, length - 1));
  const start = item => item.node.offsetLeft - slides[0].node.offsetLeft;
  function markPosition() {
    frame = 0;
    current = closest(rail.scrollLeft);
    prev.disabled = current === 0;
    next.disabled = current === stops.length - 1;
    Array.from(dots.children).forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function go(index, instant = false) {
    const left = stops[clamp(index, stops.length)];
    if (instant || reduced.matches || !rail.scrollTo) rail.scrollLeft = left;
    else rail.scrollTo({ left, behavior: 'smooth' });
  }
  function revealSlide(item) {
    const box = item.node.getBoundingClientRect();
    const view = rail.getBoundingClientRect();
    if (box.left < view.left || box.right > view.right) go(closest(start(item)));
  }
  function measure() {
    const end = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const offsets = slides.map(item => Math.min(start(item), end));
    stops = offsets.filter((x, i) => !i || x > offsets[i - 1] + 1);
    if (stops.length !== dots.childElementCount) {
      const buttons = stops.map((_, i) => {
        const button = create('button', 'tap');
        button.type = 'button';
        button.setAttribute('aria-label', '입문 카드 ' + (i + 1) + '번째 위치');
        button.setAttribute('aria-controls', 'lessons');
        button.addEventListener('click', () => go(i));
        return button;
      });
      dots.replaceChildren(...buttons);
      dots.hidden = stops.length < 2;
    }
    markPosition();
  }
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  rail.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(markPosition);
  }, { passive: true });
  rail.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const jump = (index, length) => {
      if (e.key === 'Home') return 0;
      if (e.key === 'End') return length - 1;
      return clamp(index + (e.key === 'ArrowRight' ? 1 : -1), length);
    };
    const index = slides.findIndex(item => item.button === e.target);
    if (index < 0) go(jump(current, stops.length));
    else {
      const item = slides[jump(index, slides.length)];
      item.button.focus({ preventScroll: true });
      revealSlide(item);
    }
  });

  // 터치·트랙패드는 브라우저의 두 축 스크롤에 맡기고 마우스에만 드래그를 추가해요.
  let pointer = null, blockClickUntil = 0;
  rail.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    blockClickUntil = 0;
    if (e.pointerType !== 'mouse' || e.target.closest('.lesson-body')) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, left: rail.scrollLeft, dragging: false };
  });
  window.addEventListener('pointermove', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dx = pointer.x - e.clientX, dy = pointer.y - e.clientY;
    if (!pointer.dragging) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) <= Math.abs(dy)) { pointer = null; return; }
      pointer.dragging = true;
      if (rail.setPointerCapture && e.buttons) rail.setPointerCapture(e.pointerId);
      rail.classList.add('dragging');
    }
    rail.scrollLeft = pointer.left + dx;
  }, { passive: true });
  function endDrag(e) {
    if (!pointer || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
    const drag = pointer;
    pointer = null;
    if (!drag.dragging) return;
    blockClickUntil = performance.now() + 300;
    const distance = rail.scrollLeft - drag.left;
    const origin = closest(drag.left);
    let dest = closest(rail.scrollLeft);
    if (dest === origin && Math.abs(distance) > 48) dest += Math.sign(distance);
    go(dest);
    rail.classList.remove('dragging');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(type => window.addEventListener(type, endDrag));
  rail.addEventListener('click', e => {
    if (e.detail > 0 && performance.now() < blockClickUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  // 실제 콘텐츠의 높이를 한 번만 계산해요. 글자는 늘이지 않고 배경과 아래 영역만 이동해요.
  let expanded = null, effects = [], closing = null;
  const snapshot = () => ({
    heights: slides.map(s => s.base.getBoundingClientRect().height),
    dots: dots.getBoundingClientRect().top, after: after.getBoundingClientRect().top
  });
  function settle() {
    effects.forEach(fx => { if (fx) fx.cancel(); });
    effects = [];
    if (closing) {
      closing.body.hidden = true;
      closing.body.removeAttribute('inert');
      closing = null;
    }
  }
  function changeInline(item, instant = false) {
    const old = expanded;
    const animate = !instant && !reduced.matches && !!rail.animate;
    const before = animate && snapshot();
    settle();
    if (old) {
      old.body.hidden = true;
      old.button.setAttribute('aria-expanded', 'false');
    }
    expanded = item;
    if (item) {
      item.body.hidden = false;
      item.button.setAttribute('aria-expanded', 'true');
    }
    if (!animate) return;
    const end = snapshot();
    const showOld = !item && old;
    if (showOld) {
      closing = old;
      old.body.hidden = false;
      old.body.setAttribute('inert', '');
    }
    const resting = showOld ? snapshot() : end;
    slides.forEach((slide, i) => {
      if (Math.abs(before.heights[i] - end.heights[i]) < .5) return;
      const scale = height => 'scaleY(' + height / resting.heights[i] + ')';
      effects.push(motion(slide.base, [
        { transform: scale(before.heights[i]) }, { transform: scale(end.heights[i]) }
      ]));
    });
    function shift(node, key) {
      const y = state => 'translateY(' + (state[key] - resting[key]) + 'px)';
      effects.push(motion(node, [{ transform: y(before) }, { transform: y(end) }]));
    }
    shift(after, 'after');
    shift(dots, 'dots');
    if (item) {
      effects.push(motion(item.body, [
        { opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }
      ]));
    } else if (showOld) {
      effects.push(motion(old.body, [
        { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-16px)' }
      ]));
      const moving = effects[0];
      if (moving && moving.finished) moving.finished.then(() => {
        if (closing === old && effects[0] === moving) settle();
      }, () => {});
      else settle();
    }
  }
  function collapse(focus, instant = false) {
    if (!expanded) { if (instant) settle(); return; }
    const target = expanded.button;
    changeInline(null, instant);
    if (focus) target.focus({ preventScroll: true });
  }
  slides.forEach(item => {
    item.button.addEventListener('click', () => {
      revealSlide(item);
      if (!phone.matches) {
        if (expanded === item) collapse(true);
        else changeInline(item);
        return;
      }
      item.body.hidden = false;
      openReader({
        title: item.button.textContent.trim(), opener: item.button, body: item.body, kind: 'guide',
        restore: () => { item.body.hidden = true; item.node.append(item.body); }
      });
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !find('#reader').hasAttribute('open')) collapse(true);
  });
  document.addEventListener('click', e => {
    if (expanded && !e.target.closest('.lesson, .arrows, #page-dots, #reader')) {
      const action = e.target.closest('button,a,label,input');
      collapse(!action, !!action);
    }
  });
  function setMode() {
    collapse(false, true);
    slides.forEach(({ button }) => {
      if (phone.matches) button.setAttribute('aria-haspopup', 'dialog');
      else button.removeAttribute('aria-haspopup');
    });
    measure();
  }
  mediaChange(phone, setMode);
  mediaChange(reduced, settle);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(rail);
  else window.addEventListener('resize', measure);
  setMode();
})();
