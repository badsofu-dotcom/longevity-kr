(() => {
  'use strict';
  const { find, create, icon, external, secureURL, json, retryAt, openReader } = window.Lab;
  const grid = find('#news-grid'), status = find('#news-status'), more = find('#more');
  const batchSize = 3;
  const evidence = new Map([
    ['인간 RCT', ['mint', '사람을 무작위로 나눠 서로 다른 방법을 적용하고 결과를 비교한 연구예요.']],
    ['메타분석·리뷰', ['lavender', '여러 연구를 모아 내용을 정리한 자료예요. 메타분석은 그 결과를 통계로 합쳐 살펴봐요.']],
    ['관찰연구', ['butter', '사람들의 생활과 건강을 관찰한 연구예요. 어떤 요인이 직접 원인인지는 알기 어려워요.']],
    ['동물·세포실험', ['peach', '동물이나 세포에서 관찰한 결과예요. 사람에게도 같은 변화가 나타난다는 뜻은 아니에요.']]
  ]);
  const covers = new Map([['걷기', 'walk'], ['수면', 'sleep'], ['영양', 'food']]);
  let items = [];

  // 데이터 제공처를 바꿀 때는 이 함수에서 같은 구조의 배열을 반환하면 돼요.
  async function loadNews() {
    const news = await json('./data/news.json');
    if (!Array.isArray(news)) throw new Error('news.json');
    return news;
  }

  function valid(entry) {
    if (!entry || !evidence.has(entry.evidence)) return false;
    const keys = ['id', 'date', 'title', 'summary', 'limitations', 'takeaway', 'journal', 'year'];
    if (!keys.every(k => typeof entry[k] === 'string' && entry[k].trim() ||
        (['id','year'].includes(k) && Number.isFinite(entry[k])))) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || !Number.isFinite(Date.parse(entry.date))) return false;
    if (new Date(entry.date).toISOString().slice(0, 10) !== entry.date) return false;
    if (!Array.isArray(entry.tags) || !entry.tags.every(t => typeof t === 'string')) return false;
    return secureURL(entry.sourceUrl) || (entry.title.startsWith('[샘플]') && entry.sourceUrl === '');
  }
  function meta(entry) {
    const wrap = create('div', 'meta');
    const day = create('time', '', entry.date.replace(/-/g, '.'));
    day.dateTime = entry.date;
    day.title = '논문 공개일';
    const [color, description] = evidence.get(entry.evidence);
    const badge = create('span', 'badge ' + color, entry.evidence);
    badge.title = description;
    wrap.append(badge, day);
    return wrap;
  }
  function original(entry, style) {
    const link = external(entry.sourceUrl, style, '원문 보기');
    link.setAttribute('aria-label', '원문 보기: ' + entry.title + ' (새 창)');
    link.append(icon('out'));
    return link;
  }
  function sourceInfo(entry) {
    const wrap = create('div', 'paper');
    const actions = create('div', 'source-actions');
    const copy = create('button', 'copy icon-button tap');
    copy.type = 'button';
    copy.title = '논문 주소 복사';
    copy.setAttribute('aria-label', copy.title);
    copy.append(icon('copy'));
    const url = create('span', 'source-url', entry.sourceUrl);
    const notice = create('p', 'copy-status');
    notice.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(entry.sourceUrl);
        notice.textContent = '논문 주소를 복사했어요.';
        copy.replaceChildren(icon('check'));
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(url);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        notice.textContent = '위 주소를 길게 누르거나 선택해서 복사해 주세요.';
      }
    });
    actions.append(original(entry, 'paper-link pill tap'), copy);
    wrap.append(actions, url, notice);
    return wrap;
  }
  function readArticle(entry, opener) {
    const body = create('div', 'article-read');
    const explain = create('div', 'explain');
    explain.append(meta(entry), create('p', '', evidence.get(entry.evidence)[1]));
    const limit = create('div', 'research-note');
    limit.append(create('b', '', '연구의 한계'), create('p', '', entry.limitations));
    const action = create('div', 'practice');
    action.append(create('b', '', '오늘 해볼 일'), create('p', '', entry.takeaway));
    const info = create('div', 'paper-name', entry.journal + ' · ' + entry.year);
    const tags = create('div', 'tags');
    entry.tags.forEach(tag => tags.append(create('span', '', '#' + tag)));
    info.append(tags);
    body.append(explain, create('p', '', entry.summary), limit, action, info);
    if (entry.sourceUrl) body.append(sourceInfo(entry));
    openReader({ title: entry.title, opener, body, kind: 'news' });
  }
  function makeCard(entry) {
    const card = create('article', 'news-card card');
    card.dataset.id = entry.id;
    const image = create('img', 'news-cover');
    image.src = './assets/news-' + (covers.get(entry.tags[0]) || 'reading') + '.webp';
    image.alt = '';
    image.width = 824;
    image.height = 462;
    image.loading = 'lazy';
    image.decoding = 'async';
    const details = create('div', 'news-body');
    const teaser = entry.summary.split(/([.!?。])(?:\s|$)/, 2);
    const actions = create('div', 'news-actions');
    const open = create('button', 'news-open', '자세히 읽기');
    open.type = 'button';
    open.setAttribute('aria-label', '자세히 읽기: ' + entry.title);
    open.setAttribute('aria-haspopup', 'dialog');
    open.setAttribute('aria-controls', 'reader');
    open.setAttribute('aria-expanded', 'false');
    open.append(icon('right'));
    open.addEventListener('click', () => readArticle(entry, open));
    actions.append(open);
    if (entry.sourceUrl) actions.append(original(entry, 'read-original tap'));
    details.append(meta(entry), create('h3', '', entry.title), create('p', '', teaser.join('')), actions);
    card.append(image, details);
    return card;
  }
  function showBatch(focus = false) {
    const start = grid.childElementCount;
    const batch = items.slice(start, start + batchSize).map(makeCard);
    grid.append(...batch);
    more.hidden = grid.childElementCount >= items.length;
    if (focus && batch.length) {
      batch[0].querySelector('button').focus({ preventScroll: true });
      batch[0].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
  async function renderNews() {
    grid.setAttribute('aria-busy', 'true');
    status.replaceChildren();
    more.hidden = true;
    try {
      const data = await loadNews();
      const ids = new Set();
      items = data.filter(entry => {
        if (entry && Array.isArray(entry.summary)) entry.summary = entry.summary.join(' ');
        if (!valid(entry) || ids.has(String(entry.id))) return false;
        ids.add(String(entry.id));
        return true;
      }).sort((a, b) => b.date.localeCompare(a.date));
      grid.replaceChildren();
      if (items.length) showBatch();
      else if (!data.length) status.textContent = '다음 연구 소식을 준비하고 있어요.';
      else throw new Error('news.json');
      if (items.length < data.length) status.textContent = '일부 소식을 표시하지 못했어요.';
    } catch (_) {
      grid.replaceChildren();
      retryAt(status, '뉴스를 불러오지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.', renderNews);
    } finally {
      grid.setAttribute('aria-busy', 'false');
    }
  }
  more.addEventListener('click', () => showBatch(true));
  renderNews();
})();
