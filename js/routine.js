(() => {
  'use strict';
  const { find, list, create, phone, reduced, motion, openReader, closeReader, queueHeader } = window.Lab;
  const store = window.labStore;
  const key = 'habits';
  const tasks = list('.task input');
  const options = tasks.map(el => el.value);
  const total = tasks.length;
  const labels = '일월화수목금토';
  const hero = find('.hero');
  const done = find('#done'), date = find('#kst-date'), talk = find('#encouragement');
  const note = find('#storage-status'), celebration = find('#celebration');
  const live = find('#routine-live'), previous = find('#yesterday'), next = find('#tomorrow');
  const calendar = find('#records'), picker = find('#date-button'), back = find('#return-today');
  const defaultNote = note.textContent;
  const messages = [talk.textContent, '첫걸음, 잘했어요!', '벌써 두 가지나 해냈어요!', '이제 하나만 더 하면 돼요!', '네 가지 모두 해냈어요!'];
  const tips = ['아침엔 커튼부터 열어봐요.', '점심에 두부를 곁들여 볼까요?', '걷기는 가볍게 5분부터 어때요?', '오늘 밤엔 폰을 조금 일찍 놓아요.'];
  let days = [], today = '', selected = '', records = {}, clock, resetJoy, nextTip = 0, dialog = null;

  // 기존 날짜별 배열과 저장 키를 그대로 사용해요. 날 구분은 기기의 시간대와 무관해요.
  const DAY = 86400000, KST = 9 * 3600000;
  const stamp = time => new Date(time + KST).toISOString().slice(0, 10);
  function readWeek(now) {
    const before = today;
    today = stamp(now);
    days = Array.from({ length: 7 }, (_, i) => stamp(now - (6 - i) * DAY));
    if (before !== today || !days.includes(selected)) selected = today;
    let data;
    try { data = JSON.parse(store.read(key) || '{}'); }
    catch (_) { data = {}; }
    records = {};
    for (const day of days) {
      const saved = data && data[day];
      if (Array.isArray(saved)) {
        const values = options.filter(value => saved.includes(value));
        if (values.length) records[day] = values;
      }
    }
    if (data && Object.keys(data).some(day => !days.includes(day))) save();
  }
  function save() { store.write(key, JSON.stringify(records)); }
  function schedule(now) {
    clearTimeout(clock);
    clock = window.setTimeout(refresh, DAY - ((now + KST) % DAY) + 35);
  }
  function labelFor(day) {
    const d = new Date(day + 'T00:00:00Z');
    const weekday = labels[d.getUTCDay()];
    const short = (d.getUTCMonth()+1) + '월 ' + d.getUTCDate() + '일';
    return { weekday, short, text: short + ' ' + weekday + '요일', number: d.getUTCDate() };
  }
  function dayRing(day) {
    const { text, weekday, number } = labelFor(day);
    const count = (records[day] || []).length;
    const node = create('li');
    const button = create('button', 'day tap');
    button.type = 'button';
    button.dataset.date = day;
    button.classList.toggle('complete', count === total);
    button.setAttribute('aria-pressed', String(day === dialog.day));
    if (day === today) button.setAttribute('aria-current', 'date');
    button.title = text + ' · ' + total + '개 중 ' + count + '개 실천';
    button.setAttribute('aria-label', button.title);
    const wrap = create('span', 'ring');
    wrap.setAttribute('aria-hidden', 'true');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    const track = document.createElementNS(ns, 'circle');
    for (const [k, v] of Object.entries({ cx: 20, cy: 20, r: 18, pathLength: 100 })) track.setAttribute(k, String(v));
    svg.append(track);
    if (count > 0 && count < total) {
      const arc = track.cloneNode();
      arc.setAttribute('class', 'arc');
      arc.setAttribute('stroke-dasharray', (100 * count / total) + ' 100');
      svg.append(arc);
    }
    wrap.append(svg, create('b', '', number));
    button.append(create('span', '', day === today ? '오늘' : weekday), wrap);
    button.addEventListener('click', () => { dialog.day = day; drawWeek(false); });
    node.append(button);
    return node;
  }
  function drawWeek(rebuild) {
    if (!dialog) return;
    const body = dialog.body;
    const slot = selector => body.querySelector(selector);
    if (!days.includes(dialog.day)) dialog.day = selected;
    const day = dialog.day;
    if (rebuild) {
      const focused = document.activeElement && document.activeElement.dataset.date;
      slot('#week').replaceChildren(...days.map(dayRing));
      if (focused) slot('[data-date="' + (days.includes(focused) ? focused : selected) + '"]').focus({ preventScroll: true });
    } else {
      for (const btn of body.querySelectorAll('.day')) btn.setAttribute('aria-pressed', String(btn.dataset.date === day));
    }
    const weekTotal = days.filter(item => (records[item] || []).length > 0).length;
    slot('.week-summary').textContent = weekTotal ? '지난 7일 중 ' + weekTotal + '일 동안 루틴을 기록했어요.' : '오늘 첫 루틴을 체크하면 여기에 기록돼요.';
    const values = records[day] || [];
    slot('.week-date').textContent = labelFor(day).short + ' · ' + values.length + ' / ' + total;
    slot('.week-date').setAttribute('aria-live', 'polite');
    slot('.week-list').replaceChildren(...tasks.map(task => {
      const row = create('li'), complete = values.includes(task.value);
      const picture = task.parentElement.querySelector('img').cloneNode(false);
      row.append(picture, create('b', '', task.parentElement.querySelector('b').textContent),
        create('span', complete ? 'finished' : '', complete ? '완료' : '기록 없음'));
      return row;
    }));
    slot('.view-day').textContent = day === today ? '오늘의 루틴 보기' : labelFor(day).short + ' 기록 보기';
  }
  function showWeek(event) {
    const opener = event.currentTarget;
    const body = find('#week-dialog').content.firstElementChild.cloneNode(true);
    dialog = { body, day: selected };
    drawWeek(true);
    body.querySelector('.view-day').addEventListener('click', () => {
      const day = dialog.day;
      closeReader(true);
      changeDay(day);
      if (opener.hidden) back.focus({ preventScroll: true });
    });
    openReader({ title: '최근 7일 기록', opener, body, kind: 'week', restore() { dialog = null; } });
  }
  function changeDay(day) {
    if (!days.includes(day)) return;
    const was = document.activeElement;
    selected = day;
    render();
    live.textContent = labelFor(selected).text + '. ' + total + '개 중 ' + done.textContent + '개 실천.';
    if (was === back || was === previous && previous.disabled || was === next && next.disabled) picker.focus({ preventScroll: true });
    motion(date, [{ opacity: .3, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 'fast');
  }
  previous.addEventListener('click', () => changeDay(days[days.indexOf(selected) - 1]));
  next.addEventListener('click', () => changeDay(days[days.indexOf(selected) + 1]));
  back.addEventListener('click', () => changeDay(today));
  list('a[href="#routine"], a[href="#top"]').forEach(link => link.addEventListener('click', () => {
    if (selected !== today) changeDay(today);
  }));
  picker.addEventListener('click', showWeek);
  calendar.addEventListener('click', showWeek);
  find('#pace').addEventListener('click', e => {
    const body = create('div', 'pace-help');
    const image = find('.task-walk img').cloneNode(false);
    body.append(image, create('p', '', '숨은 조금 차지만 옆 사람과 문장으로 대화할 수 있는 정도의 운동 강도예요. 같은 속도도 사람마다 다르게 느껴져요.'),
      create('p', '', '처음이라면 편하게 이야기할 수 있는 속도로 5분부터 걸어봐요.'),
      find('#lesson-move .citation').cloneNode(true));
    openReader({ title: 'Zone 2는 어떤 속도인가요?', opener: e.currentTarget, body, kind: 'pace' });
  });
  function stopJoy() {
    clearTimeout(resetJoy);
    hero.classList.remove('cheer');
  }
  function hop() {
    motion(find('.bunny-pose'), [
      { transform: 'scale(1.04,.93)' },
      { transform: 'translateY(-9px) rotate(-5deg)' },
      { transform: 'none' }
    ], 'slow');
    motion(talk, [{ transform: 'scale(.95)' }, { transform: 'none' }], 'motion');
  }
  find('#bunny').addEventListener('click', () => {
    const remaining = options.map((id,i) => (records[today] || []).includes(id) ? null : tips[i]).filter(Boolean);
    if (selected !== today) talk.textContent = '지난 기록도 차근차근 살펴봐요.';
    else talk.textContent = remaining.length ? remaining[nextTip++ % remaining.length] : '오늘 정말 수고했어요!';
    live.textContent = talk.textContent;
    hop();
  });
  function celebrate() {
    // 네 번째 체크 직후에만 새 버튼이 하단 탭에 살짝 가려졌을 때 그만큼만 보여줘요.
    if (phone.matches) {
      const bottom = find('.tabs').getBoundingClientRect().top;
      const top = celebration.offsetParent.getBoundingClientRect().top + celebration.offsetTop;
      const remaining = top + celebration.offsetHeight - bottom + 12;
      if (remaining > 0 && remaining <= 96) window.scrollBy({ top: remaining, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    if (reduced.matches) return;
    const particles = Array.from({ length: 21 }, (_, i) => {
      const part = create('i');
      const angle = (i / 21) * 2 * Math.PI;
      const radius = Math.min(165, 108 + (i % 4) * 14);
      part.style.setProperty('--dx', Math.round(radius * Math.cos(angle)) + 'px');
      part.style.setProperty('--dy', Math.round(radius * Math.sin(angle) * .8) + 'px');
      part.style.setProperty('--spin', (i * 53 % 330) + 'deg');
      part.style.setProperty('--delay', (i % 4 * 70) + 'ms');
      return part;
    });
    find('#confetti').replaceChildren(...particles);
    hero.classList.add('cheer');
    resetJoy = setTimeout(stopJoy, 1100);
  }
  function render(changed = false) {
    const values = records[selected] || [];
    const count = values.length;
    const current = selected === today, allDone = count === total;
    tasks.forEach(input => { input.checked = values.includes(input.value); input.disabled = !current; });
    previous.disabled = days[0] === selected;
    next.disabled = current;
    date.dateTime = selected;
    date.textContent = labelFor(selected).text;
    picker.setAttribute('aria-label', date.textContent + ' · 최근 7일 기록 열기');
    find('#today-chip').textContent = current ? '오늘' : '기록';
    find('#day-label').textContent = current ? '오늘의 루틴' : '지난 루틴';
    find('#task-legend').textContent = current ? '오늘 실천한 습관을 선택하세요' : '지난날의 기록은 읽기 전용이에요.';
    calendar.hidden = !current;
    back.hidden = current;
    done.textContent = String(count);
    find('#bar').style.transform = 'scaleX(' + count / total + ')';
    find('#progress').setAttribute('aria-valuenow', String(count));
    find('#progress').setAttribute('aria-valuetext', total + '개 중 ' + count + '개 실천');
    talk.textContent = current ? messages[count] : (count ? '이날은 ' + count + '가지를 실천했어요!' : '이날은 기록이 없어요.');
    hero.classList.toggle('is-done', allDone);
    celebration.hidden = !current || !allDone;
    note.textContent = !current ? '지난 기록은 보기만 할 수 있어요.' : store.persistent ? defaultNote :
      (store.notice || '브라우저에서 저장을 허용하지 않아 이 화면을 닫으면 기록이 사라져요.');
    if (!current || !allDone) stopJoy();
    if (changed) {
      live.textContent = total + '개 중 ' + count + '개. ' + messages[count];
      motion(done, [{ transform: 'scale(.7)' }, { transform: 'scale(1)' }], 'fast');
      if (allDone) celebrate();
      else hop();
    }
    drawWeek(true);
    queueHeader();
  }
  function refresh() {
    const now = Date.now();
    readWeek(now);
    render();
    schedule(now);
  }
  tasks.forEach(input => input.addEventListener('change', () => {
    const now = Date.now(), checked = input.checked;
    const dayOfTap = selected;
    readWeek(now);
    if (dayOfTap !== today) { render(); schedule(now); return; }
    const values = new Set(records[today] || []);
    if (checked) values.add(input.value);
    else values.delete(input.value);
    if (values.size) records[today] = Array.from(values);
    else delete records[today];
    save();
    render(true);
    schedule(now);
  }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', e => { if (!e.key || e.key === store.prefix + key) refresh(); });
  refresh();
})();
