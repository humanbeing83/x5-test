(() => {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '../prototype-intro.css?v=2';
  document.head.append(css);

  const settings = document.querySelector('#columns-settings');
  let hint;
  function dismissHint() {
    if (hint) hint.hidden = true;
  }
  if (settings) {
    hint = document.createElement('div');
    hint.className = 'columns-entry-hint';
    hint.hidden = true;
    hint.innerHTML = '<p>Здесь можно управлять колонками</p><button type="button" aria-label="Закрыть подсказку">×</button>';
    settings.parentElement.classList.add('has-columns-entry-hint');
    settings.parentElement.append(hint);
    hint.querySelector('button').addEventListener('click', dismissHint);
    settings.addEventListener('click', dismissHint);
  }
  function showHint() {
    if (hint) hint.hidden = false;
  }

  const intro = document.createElement('dialog');
  intro.className = 'prototype-intro';
  intro.setAttribute('aria-labelledby', 'prototype-intro-title');
  intro.setAttribute('aria-describedby', 'prototype-intro-description');
  intro.innerHTML = '<h2 id="prototype-intro-title">О прототипе</h2><div id="prototype-intro-description"><p>Здесь можно посмотреть, как работает настройка колонок в таблице рекламных кампаний.</p><p>Все кампании и показатели вымышлены. Переключайтесь между версиями «Было» и «Стало», чтобы сравнить интерфейсы.</p></div><button type="button" class="prototype-intro-start">Понятно</button>';
  document.body.append(intro);
  intro.addEventListener('close', () => {
    showHint();
  });
  intro.querySelector('button').addEventListener('click', () => intro.close());
  intro.showModal();
})();
