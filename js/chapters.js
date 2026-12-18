// 브라우저의 스크롤과 관성을 그대로 두고, 손을 뗀 뒤에만 다음 장을 정렬해요.
(() => {
  'use strict';
  const { find, phone, reduced } = window.Lab;
  const root = document.documentElement;
  const passive = { passive: true };
  let start = null, timer, touching = false, finger = null;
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
      const w = 18, offset = pos - goal, k = v + w * offset;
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
    // 소개와 가이드는 모바일에서 하나의 장면. 높이가 달라져도 다시 나누지 않아요.
    stops.push(top(phone.matches ? '.hero-copy' : '#guide'));
    stops.push(top('#news'));
    const second = '#news-grid .news-card:nth-child(2)';
    if (phone.matches && find(second) && top(second) - top('#news') > 200) stops.push(top(second));
    stops.push(top('#channels'), top('#about'));
    const chapters = stops.filter(y => y >= 0 && y < end - 60).concat(end);
    const news = top('#news'), channels = top('#channels');
    const landmarks = Array.from(document.querySelectorAll('.news-card .news-body, .news-card, .channel, .principle'))
      .map(el => {
        let y = -pad;
        while (el) { y += el.offsetTop; el = el.offsetParent; }
        return Math.round(y);
      });
    const result = [0];
    // 짧은 화면에서도 긴 목록을 건너뛰지 않고 다음에 읽을 부분에 맞춰요.
    for (const target of chapters.slice(1)) {
      const prev = result[result.length - 1];
      const gap = target - prev;
      const usable = Math.max(220, room - (phone.matches && prev >= news && prev < channels ? 60 : 0));
      // 채널 묶음은 X까지 한 장으로 보여 주고 바로 연구소 소개로 이어져요.
      const single = phone.matches && (target === news || prev === channels);
      const count = single || gap <= usable + 80 ? 1 : Math.ceil(gap / usable);
      for (let i = 1; i < count; i++) {
        const mid = Math.round(prev + gap * i / count);
        const mark = landmarks.filter(y => Math.abs(y - mid) < gap / count * .35)
          .sort((a,b) => Math.abs(a-mid) - Math.abs(b-mid))[0];
        result.push(mark ?? mid);
      }
      result.push(target);
    }
    return result;
  }
  function settle() {
    if (touching || start === null) return;
    const origin = start;
    cancel();
    const delta = scrollY - origin;
    if (blocked() || Math.abs(delta) < 1) return;
    const dir = Math.sign(delta);
    const stops = points();
    if (dir < 0) stops.reverse();
    // 실제 세로 이동이 있으면 최소 한 장. 관성이 큰 경우 진행 방향의 가장 가까운 장을 선택해요.
    const ahead = stops.filter(y => (y - origin) * dir > 4);
    const goal = ahead.reduce((best, y) =>
      Math.abs(y - scrollY) < Math.abs(best - scrollY) ? y : best, ahead[0] ?? stops[stops.length - 1]);
    if (Math.abs(goal - scrollY) > .5) align(goal);
  }
  function schedule() {
    clearTimeout(timer);
    if (start !== null && !touching) timer = setTimeout(settle, 58);
  }
  window.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || blocked()) return;
    interrupt();
    if (start === null) start = lastY;
    schedule();
  }, passive);
  window.addEventListener('touchstart', e => {
    cancel();
    touching = true;
    finger = e.touches.length === 1 && !blocked() ? e.touches[0] : null;
    if (finger) start = scrollY;
  }, passive);
  window.addEventListener('touchend', e => {
    touching = e.touches.length > 0;
    const tip = e.changedTouches[0];
    if (!finger || !tip || touching || Math.abs(tip.clientX - finger.clientX) > Math.abs(tip.clientY - finger.clientY)) {
      cancel();
    } else schedule();
    finger = null;
  }, passive);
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
