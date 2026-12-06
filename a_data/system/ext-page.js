/* ext-page.js — общая логика подключаемых страниц (вики из VK и т.п.)
   Страница вызывает EP.mount(конфиг): см. tnu4/vk-wiki/wiki.js.
   Режим «Отдельно» (?solo=1): показывается только сама страница, без панелей и кнопок. */
(function () {
  var root = document.documentElement;
  var cfg = null;
  var view = '';
  var solo = /[?&]solo=1/.test(location.search);
  var veil = null;

  function readView(c) {
    var v = c.defaultView;
    try { var s = localStorage.getItem(c.storageKey); if (s) v = s; } catch (e) {}
    var m = location.search.match(/[?&]v=([\w-]+)/);
    if (m) v = m[1];
    for (var i = 0; i < c.views.length; i++) if (c.views[i].id === v) return v;
    return c.defaultView;
  }

  function mount(c) {
    cfg = c;
    view = readView(c);
    root.setAttribute('data-view', view);
    if (solo) root.classList.add('ep-solo');
    /* до сборки панели прячем сырой список ссылок, чтобы он не мигал */
    var sels = [c.map.panel, c.map.mobileNav].filter(Boolean).join(',');
    if (sels) {
      veil = document.createElement('style');
      veil.textContent = sels + '{display:none}';
      document.head.appendChild(veil);
    }
    var run = function () { try { init(); } finally { if (veil && veil.parentNode) veil.parentNode.removeChild(veil); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  }

  function pick(sel) { return sel ? document.querySelector(sel) : null; }

  function soloHref() {
    return location.pathname + '?solo=1' + (view === cfg.defaultView ? '' : '&v=' + view);
  }

  function segHtml() {
    return cfg.views.map(function (v) {
      return '<a href="#" role="button" data-v="' + v.id + '">' + v.label + '</a>';
    }).join('');
  }

  /* раздел (ep-n1) со своими подразделами (ep-n2) сворачивается стрелкой; открыт тот, где текущая страница */
  function groupNav(nav) {
    var kids = Array.prototype.slice.call(nav.children);
    for (var i = 0; i < kids.length; i++) {
      var h = kids[i];
      if (!h.classList.contains('ep-n1')) continue;
      var subs = [];
      for (var j = i + 1; j < kids.length && kids[j].classList.contains('ep-n2'); j++) subs.push(kids[j]);
      if (!subs.length) continue;
      var head = document.createElement('div');
      head.className = 'ep-ghead';
      var sub = document.createElement('div');
      sub.className = 'ep-sub';
      nav.insertBefore(head, h);
      head.appendChild(h);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ep-tgl';
      btn.setAttribute('aria-label', 'Свернуть или развернуть раздел');
      head.appendChild(btn);
      nav.insertBefore(sub, head.nextSibling);
      subs.forEach(function (a) { sub.appendChild(a); });
      var open = h.classList.contains('on') || !!sub.querySelector('.on');
      (function (sub, btn) {
        function set(o) { sub.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
        set(open);
        btn.addEventListener('click', function () { set(sub.hidden); });
      })(sub, btn);
    }
  }

  function init() {
    var m = cfg.map;
    var layout = pick(m.layout), panel = pick(m.panel), win = pick(m.window), body = pick(m.body);
    if (!layout || !panel || !win || !body) return;
    layout.classList.add('ep-layout');
    panel.classList.add('ep-panel');
    win.classList.add('ep-window');
    body.classList.add('ep-body');
    var t;
    if ((t = pick(m.mobileNav))) t.classList.add('ep-mnav');
    if ((t = pick(m.title))) t.classList.add('ep-ptitle');
    if ((t = pick(m.foot))) t.classList.add('ep-foot');
    Array.prototype.forEach.call(document.querySelectorAll(m.nav), function (n) {
      n.classList.add('ep-nav');
      (cfg.navLevels || []).forEach(function (sel, i) {
        Array.prototype.forEach.call(n.querySelectorAll(sel), function (a) { a.classList.add('ep-n' + i); });
      });
    });

    if (cfg.collapsibleNav) Array.prototype.forEach.call(document.querySelectorAll(m.nav), groupNav);

    /* «Отдельно»: никаких кнопок. Ссылки на другие страницы раздела остаются в этом же режиме. */
    if (solo) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || a.target === '_blank' || e.defaultPrevented) return;
        var u;
        try { u = new URL(a.href, location.href); } catch (x) { return; }
        if (u.origin !== location.origin) return;
        var ok = (cfg.soloPrefixes || []).some(function (p) { return u.pathname.indexOf(p) === 0; });
        if (!ok || /\.(jpe?g|png|gif|webp|svg)$/i.test(u.pathname)) return;
        var q = u.search;
        if (!/[?&]solo=1/.test(q)) q += (q ? '&' : '?') + 'solo=1';
        if (view !== cfg.defaultView && !/[?&]v=/.test(q)) q += '&v=' + view;
        a.href = u.pathname + q + u.hash;
      }, true);
      return;
    }

    function paintSegs(scope) {
      Array.prototype.forEach.call(scope.querySelectorAll('.ep-seg a'), function (a) {
        var on = a.getAttribute('data-v') === view;
        a.classList.toggle('on', on);
        a.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    var soloBtn;
    function setView(v, e) {
      e.preventDefault();
      if (v === view) return;
      view = v;
      try { localStorage.setItem(cfg.storageKey, v); } catch (x) {}
      root.setAttribute('data-view', v);
      paintSegs(document);
      if (soloBtn) soloBtn.href = soloHref();
      body.scrollTop = 0;
      window.dispatchEvent(new Event('epview'));
    }

    var tools = document.createElement('div');
    tools.className = 'ep-tools';
    var grp = document.createElement('div');
    grp.className = 'ep-grp';
    grp.innerHTML = '<span class="ep-lab">' + (cfg.viewLabel || 'Вид') + '</span><span class="ep-seg">' + segHtml() + '</span>';
    tools.appendChild(grp);
    soloBtn = document.createElement('a');
    soloBtn.className = 'ep-btn ep-main';
    soloBtn.target = '_blank';
    soloBtn.rel = 'noopener';
    soloBtn.href = soloHref();
    soloBtn.textContent = cfg.soloLabel || 'Отдельно ↗';
    tools.appendChild(soloBtn);
    (cfg.buttons ? cfg.buttons() : []).forEach(function (b) {
      var a = document.createElement('a');
      a.className = 'ep-btn ep-quiet';
      a.href = b.href;
      if (b.target) a.target = b.target;
      if (b.rel) a.rel = b.rel;
      a.textContent = b.label;
      tools.appendChild(a);
    });
    Array.prototype.forEach.call(tools.querySelectorAll('.ep-seg a'), function (a) {
      a.addEventListener('click', function (e) { setView(a.getAttribute('data-v'), e); });
    });
    paintSegs(tools);

    var navEl = panel.querySelector('.ep-nav');
    function place() {
      if (root.getAttribute('data-mode') === 'pc') panel.insertBefore(tools, navEl);
      else win.insertBefore(tools, win.firstChild);
    }
    place();
    window.addEventListener('modechange', place);
    var cur = navEl && navEl.querySelector('a.on');
    if (cur && navEl.scrollHeight > navEl.clientHeight) navEl.scrollTop = Math.max(0, cur.offsetTop - navEl.offsetTop - navEl.clientHeight / 2);
  }

  window.EP = { mount: mount };
})();
