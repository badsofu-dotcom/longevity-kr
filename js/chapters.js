// 브라우저의 스크롤과 관성을 그대로 두고, 손을 뗀 뒤에만 다음 장을 정렬해요.
(() => {
  'use strict';
  const { find, phone, reduced } = window.Lab;
  const root = document.documentElement;
  const passive = { passive: true };
  let start = null, timer, touching = false;
  let lastY = scrollY;
  let frame = 0, speed = 0, sampleTime = 0;
  function interrupt() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  // 자동 정렬 구간만 감쇠 스프링으로 이어 주고 새 입력이 오면 즉시 제어권을 돌려줘요.
  function align(goal) {
    interrupt();
    let previous = performance.now(), pos = scrollY;
    let v = previous - sampleTime < 115 && speed * (goal - pos) > 0
      ? Math.sign(speed) * Math.min(Math.abs(speed), 1700, Math.abs(goal - pos) * 10) : 0;
    function step(now) {
      if (blocked() || touching) { interrupt(); return; }
      const t = Math.max(0, (now - previous) / 1000);
      previous = now;
      const w = 15.5, offset = pos - goal, k = v + w * offset;
      const decay = Math.exp(-w * t);
      pos = goal + (offset + k * t) * decay;
      v = (v - w * k * t) * decay;
      const done = Math.abs(pos - goal) < .55;
      window.scrollTo({ top: done ? goal : pos, behavior: 'instant' });
      frame = done ? 0 : requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  const blocked = () => reduced.matches || innerHeight < 480 ||
    root.classList.contains('dialog-open') || find('#header').classList.contains('expanded') ||
    (window.visualViewport && visualViewport.scale > 1.01);
  function cancel() {
    interrupt();
    clearTimeout(timer);
    start = null;
  }
  function points() {
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const bottom = phone.matches ? find('.tabs').getBoundingClientRect().top : innerHeight;
    const room = bottom - pad;
    const end = root.scrollHeight - root.clientHeight;
    // offsetTop은 첫 등장 애니메이션의 translateY에 영향을 받지 않아요.
    function top(selector) {
      let el = find(selector), y = -pad;
      while (el) { y += el.offsetTop; el = el.offsetParent; }
      return Math.round(y);
    }
    const stops = [0];
    if (phone.matches) stops.push(top('.hero-copy'));
    if (!phone.matches || top('#news') - top('.hero-copy') > room + 48) stops.push(top('#guide'));
    stops.push(top('#news'));
    const second = '#news-grid .news-card:nth-child(2)';
    if (phone.matches && find(second) && top(second) - top('#news') > 200) stops.push(top(second));
    stops.push(top('#channels'), top('#about'));
    return stops.filter(y => y >= 0 && y < end - 60).concat(end);
  }
  function settle() {
    if (touching || start === null) return;
    const origin = start;
    cancel();
    const delta = scrollY - origin;
    if (blocked() || Math.abs(delta) < 5) return;
    const dir = Math.sign(delta);
    const stops = points();
    if (dir < 0) stops.reverse();
    const from = stops.filter(y => (origin - y) * dir >= -3).pop();
    const next = stops.find(y => (y - origin) * dir > 3);
    if (next == null || from == null) return;
    const gap = Math.abs(next - from);
    const moved = (scrollY - from) * dir;
    const remaining = (next - scrollY) * dir;
    // 긴 뉴스, 큰 글자, 펼친 카드에서는 끝부분까지 직접 읽을 수 있게 해요.
    const reserve = phone.matches ? find('.tabs').offsetHeight : 0;
    const page = innerHeight - find('#header').offsetHeight - reserve;
    const threshold = Math.min(160, page * .21, gap * .32);
    if (remaining < -Math.min(125, gap * .48)) {
      // 빠르게 여러 장을 넘긴 경우 이미 지나간 장으로 되돌리지 않아요.
      const near = stops.find(y => (y - scrollY) * dir >= -45);
      if (near != null && Math.abs(near - scrollY) < page * .34)
        align(near);
      return;
    }
    if (moved < threshold) return;
    if (gap > page + 90 && remaining > page * .64) return;
    if (Math.abs(remaining) > 2) align(next);
  }
  function schedule() {
    clearTimeout(timer);
    if (start !== null && !touching) timer = setTimeout(settle, 82);
  }
  window.addEventListener('wheel', e => {
    interrupt();
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || blocked()) return;
    if (start === null) start = lastY;
    schedule();
  }, passive);
  window.addEventListener('touchstart', e => {
    cancel();
    touching = true;
    if (e.touches.length === 1 && !blocked()) start = scrollY;
  }, passive);
  window.addEventListener('touchend', () => { touching = false; schedule(); }, passive);
  window.addEventListener('touchcancel', () => { touching = false; cancel(); }, passive);
  window.addEventListener('scroll', () => {
    const now = performance.now();
    speed = (scrollY - lastY) * 1000 / Math.max(12, now - sampleTime);
    sampleTime = now;
    lastY = scrollY;
    schedule();
  }, passive);
  for (const event of ['keydown', 'click', 'pagehide', 'pointerdown']) window.addEventListener(event, cancel, true);
})();
