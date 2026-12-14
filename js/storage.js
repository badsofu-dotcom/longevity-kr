/* 렌더링 전에 글자 크기를 복원해요. 저장소를 막는 앱 안에서도 현재 화면은 사용할 수 있어요. */
(() => {
  'use strict';
  const prefix = 'longevity.kr:v1:';
  const memory = new Map();
  let local = null;
  try {
    const key = prefix + 'check';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    local = window.localStorage;
  } catch (_) { /* 제한된 브라우저: 메모리 모드 */ }

  const store = {
    prefix,
    get persistent() { return local !== null; },
    read(key) {
      if (local) {
        try {
          const value = local.getItem(prefix + key);
          if (value === null) memory.delete(key);
          else memory.set(key, value);
          return value;
        } catch (_) { local = null; }
      }
      return memory.get(key) || null;
    },
    write(key, value) {
      memory.set(key, value);
      if (local) {
        try { local.setItem(prefix + key, value); }
        catch (_) { local = null; }
      }
    }
  };
  window.labStore = store;
  if (store.read('text') === 'large') document.documentElement.dataset.text = 'large';
})();
