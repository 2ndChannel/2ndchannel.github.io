function StreamsPlayer(box, host, all, topics) {
  if (!window.TP || !host) return null;
  TP.mount(host);
  TP.mirrors(all);
  host.classList.add('gp-float');  const sw = TP.switchEl('Открывать в плеере'), cardSw = TP.switchEl('Открывать в плеере');
  const jump = document.createElement('button');
  jump.id = 'to-player';
  jump.type = 'button';
  jump.title = 'К плееру';
  jump.textContent = '▶';
  document.body.appendChild(jump);
  const panel = document.createElement('div');
  panel.className = 'sp-open mc';
  let now = null, games = null;
  const loadGames = () => games || (games = fetch('/games/games.json').then(r => r.ok ? r.json() : []).catch(() => []));  const canPlay = l => l.name !== 'VK Live' && !!TP.resolve(l.url);
  const linksOf = s => {
    const out = streamLinks(s);
    const live = out.find(l => l.name === 'VK Live'), r = live && TP.resolve(live.url);
    let vk = out.find(l => l.name === 'VK');
    if (!vk && r && r.k === 'vk') out.splice(out.indexOf(live) + 1, 0, vk = { k: 'vk', name: 'VK', url: 'https://vk.ru/video' + r.oid + '_' + r.id, cover: live.cover });
    if (vk && live && !vk.duration) vk.duration = live.duration;
    return out;
  };
  const icon = l => l.name === 'VK Live' ? VK_LOGO : '/home/' + ({ yt: 'youtube', tw: 'twitch' }[l.k] || 'vk') + '.png';
  const setTime = (row, d) => {
    const el = row && row.querySelector('.stream-side span:not(.stream-date)');
    if (el && d) el.textContent = '⏱ ' + d;
  };
  const sync = () => {
    const r = host.getBoundingClientRect(), up = document.getElementById('to-top');
    const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 100);
    jump.classList.toggle('show', !!now && seen < r.height * 0.75);
    jump.classList.toggle('up', !!up && up.classList.contains('show'));
  };  const align = () => {
    const row = now && document.getElementById(now.s.id);
    if (!row) return;
    const nav = document.getElementById('nav-inner'), strip = nav && nav.querySelector('.dev-strip'), bar = document.querySelector('.top-card.stuck:not(.unstick)');
    const top = (nav ? (strip || nav).getBoundingClientRect().bottom : 0) + (bar ? bar.offsetHeight : 44) + 8;
    window.scrollTo({ top: window.scrollY + row.getBoundingClientRect().top - top, behavior: 'instant' });
    place();
    sync();
  };
  const place = () => {
    if (!now || !panel.isConnected) return;
    const a = panel.querySelector('.sp-slot').getBoundingClientRect(), b = host.parentElement.getBoundingClientRect();
    host.style.left = (a.left - b.left) + 'px';
    host.style.top = (a.top - b.top) + 'px';
    host.style.width = a.width + 'px';
  };
  const close = () => {    if (!now) return;
    const d = now.s.duration;
    now = null;
    TP.stop();
    panel.remove();
    box.querySelectorAll('.sp-now').forEach(r => { r.classList.remove('sp-now'); setTime(r, d); });
    sync();
  };
  const attach = () => {
    const row = now && document.getElementById(now.s.id);
    if (!row) { close(); return false; }
    row.classList.add('sp-now');    row.append(panel);
    setTime(row, now.l.duration || now.s.duration);
    place();
    return true;
  };
  const withTime = (url, t) => url + (url.includes('?') ? '&' : '?') + (TP.parse(url) && TP.parse(url).k === 'yt' ? 't=' + t + 's' : 'tc=' + t);
  const drawGames = list => {
    const cur = now, yt = cur.l.k === 'yt';
    if (!yt && cur.l.k !== 'vk') return;
    const base = yt ? cur.l : cur.links.find(l => l.name === 'VK Live') || cur.l;
    const items = list.filter(g => g.streamId === cur.s.id).map(g => {
      const url = yt ? [g.ytTimecode, g.timecode].find(u => u && (TP.parse(u) || {}).k === 'yt') : g.vkTimecode;
      const r = url && TP.resolve(url);
      return { g: g, url: url, t: r ? r.t : null };
    }).sort((a, b) => (a.t === null) - (b.t === null) || a.t - b.t);
    if (!items.length) return;
    panel.querySelector('.sp-games').innerHTML = '<div class="sp-head">Игры на стриме</div>' + items.map(x => {
      const marks = ((x.g.marks || {})[yt ? 'yt' : 'vk'] || '').split('\n').map(m => /^([\d:]+)\s+(.*)$/.exec(m.trim())).filter(Boolean);
      return '<div class="sp-game"><button type="button" class="sp-g st-' + escHtml(x.g.status || '') + '"' + (x.url ? ' data-url="' + escHtml(x.url) + '"' : ' disabled') + '>' +
        (x.g.icon ? '<img src="/games/' + escHtml(x.g.icon) + '" alt="">' : '') + '<span>' + escHtml(x.g.name) + (x.g.note ? '<small>' + escHtml(x.g.note) + '</small>' : '') + '</span>' +
        (x.t === null ? '' : '<b>' + TP.fmt(x.t) + '</b>') + '</button>' +
        (marks.length ? '<details><summary>Разделы: ' + marks.length + '</summary>' + marks.map(m => '<button type="button" class="sp-mark" data-url="' + escHtml(withTime(base.url, m[1].split(':').reduce((a, n) => a * 60 + +n, 0))) + '"><b>' + m[1] + '</b>' + escHtml(m[2]) + '</button>').join('') + '</details>' : '') + '</div>';
    }).join('');
  };
  const draw = () => {    panel.className = 'sp-open mc mc-' + now.s.date.slice(5, 7);
    setTime(panel.parentElement, now.l.duration || now.s.duration);
    panel.innerHTML = '<div class="sp-slot"></div><div class="sp-info"><div class="sp-scroll">' +      '<div class="sp-srcs">' + now.links.map((l, i) => '<button type="button" data-i="' + i + '" class="sp-tab sp-tab-' + l.k + (l.name === 'VK Live' ? ' sp-tab-vklive' : '') + (l === now.l ? ' on' : '') + (canPlay(l) ? '"' : ' dim" disabled title="Нет плеера на сайте"') + '>' +
        (l.k === 'other' ? '' : '<img class="sp-ico" src="' + icon(l) + '" alt="">') + escHtml(l.name) + '</button>').join('') +
      '<button type="button" class="sp-close" title="Закрыть плеер">✕</button></div>' +
      '<div class="sp-games"></div></div></div>';
    panel.querySelector('.sp-srcs').after(sw);
    place();
    const cur = now;
    loadGames().then(list => { if (now === cur) drawGames(list); });
  };
  const open = (sid, url) => {
    const s = all.find(x => x.id === sid);
    if (!s || !TP.enabled()) return false;    const links = linksOf(s), l = links.find(x => canPlay(x) && (!url || new URL(x.url).href === url));
    if (!l) return false;
    close();
    now = { s: s, l: l, links: links };
    draw();
    if (!attach()) return false;
    draw();
    TP.play(l.url);    align();    requestAnimationFrame(() => requestAnimationFrame(align));
    setTimeout(align, 360);
    return true;
  };
  panel.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('sp-close')) { close(); return; }
    if (b.dataset.i !== undefined) {
      now = { s: now.s, links: now.links, l: now.links[+b.dataset.i] };
      draw();
      TP.play(now.l.url);
    } else if (b.dataset.url) TP.play(b.dataset.url);
  });
  panel.addEventListener('toggle', place, true);  cardSw.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  document.addEventListener('click', e => {
    if (e.target.closest('.tp-sw')) setTimeout(() => { if (!TP.enabled()) close(); });
  }, true);
  jump.addEventListener('click', align);
  window.addEventListener('scroll', sync, { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  new MutationObserver(() => { if (now && !panel.isConnected) attach(); }).observe(box, { childList: true });
  if (window.ResizeObserver) new ResizeObserver(place).observe(document.body);
  window.addEventListener('resize', place);  return { open: open, isOpen: sid => !!now && now.s.id === sid, links: linksOf, canPlay: canPlay, sw: cardSw };
}