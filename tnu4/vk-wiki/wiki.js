EP.mount({
  storageKey: 'wkView',
  defaultView: 'compact',
  views: [{ id: 'compact', label: 'Компактно' }, { id: 'orig', label: 'Оригинал' }],
  soloPrefixes: ['/tnu4/vk-wiki/'],
  navLevels: ['.wk-n0', '.wk-n1', '.wk-n2'],
  map: {
    layout: '.wk-layout',
    mobileNav: '.wk-mnav',
    panel: '.wk-panel',
    title: '.wk-ptitle',
    nav: '.wk-nav',
    window: '.wk-window',
    body: '.wk-body',
    foot: '.wk-foot'
  },
  collapsibleNav: true,
  buttons: function () {
    var out = [{
      label: 'Старая публичная страница TNU4',
      href: 'https://vk.ru/tnu4page_old',
      target: '_blank',
      rel: 'noopener noreferrer'
    }];
    Array.prototype.forEach.call(document.querySelectorAll('.wk-top a.wk-chip'), function (a) {
      var label = a.textContent.trim();
      if (label.charAt(0) === '\u2190' || /^Оригинал в VK/.test(label)) return;
      out.push({ label: label, href: a.getAttribute('href'), target: a.target, rel: a.rel });
    });
    return out;
  }
});
document.addEventListener('DOMContentLoaded', function () {
  /* служебная строка со ссылками: данные для кнопок панели уже считаны, саму строку не показываем */
  Array.prototype.forEach.call(document.querySelectorAll('.wk-top'), function (t) { t.hidden = true; t.style.display = 'none'; });
  Array.prototype.forEach.call(document.querySelectorAll('.wk-body *'), function (el) {
    if (el.children.length < 2) return;
    var pics = 0, br = false;
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (c.tagName === 'BR') br = true;
      else if (c.classList.contains('wk-pic') && !c.classList.contains('wk-right') && !c.classList.contains('wk-left')) pics++;
    }
    if (pics > 1 && !br) el.classList.add('wk-gal');
  });
  /* ряд одинаковых картинок-ссылок, разбитый переносами строк: в «Компактно» раскладываем по 2 в ряд */
  Array.prototype.forEach.call(document.querySelectorAll('.wk-body *'), function (el) {
    var pics = [], other = false, hasBr = false;
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (c.tagName === 'BR') { hasBr = true; continue; }
      if (c.classList.contains('wk-pic') && !c.classList.contains('wk-right') && !c.classList.contains('wk-left')) pics.push(c);
      else other = true;
    }
    if (other || !hasBr || pics.length < 3) return;
    var w = pics[0].style.getPropertyValue('--w');
    for (var j = 1; j < pics.length; j++) if (pics[j].style.getPropertyValue('--w') !== w) return;
    if (!(parseInt(w, 10) >= 250)) return;
    el.classList.add('wk-grid2');
    el.style.setProperty('--gw', parseInt(w, 10));
    if (pics.length % 2) pics[pics.length - 1].classList.add('wk-odd');
  });
  /* одиночная картинка-ссылка, стоящая отдельной строкой: в «Компактно» по центру, в «Оригинале» слева */
  Array.prototype.forEach.call(document.querySelectorAll('.wk-body .wk-pic'), function (pic) {
    if (pic.classList.contains('wk-right') || pic.classList.contains('wk-left')) return;
    if (pic.closest('.wk-center, .wk-gal, .wk-grid2')) return;
    var alone = function (n, dir) {
      for (n = n[dir]; n; n = n[dir]) {
        if (n.nodeType === 3) { if (n.textContent.trim()) return false; continue; }
        if (n.nodeType !== 1) continue;
        return n.tagName === 'BR' || /^H[1-6]$/.test(n.tagName);
      }
      return true;
    };
    if (alone(pic, 'previousSibling') && alone(pic, 'nextSibling')) pic.classList.add('wk-solo');
  });
});
