(async () => {
  const listBox = document.getElementById('wiki-list');
  const page = document.getElementById('wiki-page');  const search = document.getElementById('wiki-search');
  if (window.TP) {
    TP.mount(document.getElementById('wiki-player'));}  const [topics, streams, games] = await Promise.all([
    fetch('/wiki/topics.json').then(r => r.json()),
    fetch('/streams/streams.json').then(r => r.json()),
    fetch('/games/games.json').then(r => r.json()).catch(() => [])
  ]);
  const gamesBy = new Map();
  games.forEach(g => {    if (!g.streamId || !(g.timecode || g.vkTimecode || g.twTimecode)) return;
    if (!gamesBy.has(g.streamId)) gamesBy.set(g.streamId, []);
    gamesBy.get(g.streamId).push(g);
  });  topics.sort((a, b) => b.updated.localeCompare(a.updated));  if (window.TP) TP.mirrors(streams);
  await Promise.all(topics.flatMap(t => t.streams || []).filter(r => r.marksFile).map(r => fetch(r.marksFile).then(x => x.ok ? x.text() : '').catch(() => '').then(x => { r.marks = x || r.marks; })));
  const byId = new Map(streams.map(s => [s.id, s]));
  const clean = u => String(u).replace(/&amp;/g, '&');
  const isYt = u => !!(window.TP && TP.resolve(clean(u)));
  const pill = (u, label) => '<a class="wiki-tc" data-yt="1" href="' + u + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  const xpill = (u, label) => '<a class="wiki-tc wiki-tc-x" href="' + u + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  const tcInfo = raw => {
    if (!window.TP || !raw) return null;
    const p = TP.parse(clean(raw));
    if (p) return { inline: true, t: p.t };
    const x = TP.ext(clean(raw));
    return x ? { inline: !!TP.resolve(clean(raw)), t: x.t } : null;
  };
  const tcPill = (raw, label) => {
    const url = safeUrl(raw);
    const i = tcInfo(raw);
    if (!url || !i) return '';
    return (i.inline ? pill : xpill)(url, label(i.t));
  };
  const rich = t => escHtml(t).replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (m, x, u) => {
    const i = tcInfo(u);
    return i ? (i.inline ? pill : xpill)(u, x) : '<a href="' + u + '">' + x + '</a>';
  });  const hmsOf = t => Math.floor(t / 3600) + 'h' + Math.floor(t % 3600 / 60) + 'm' + (t % 60) + 's';
  const withT = (u, t) => {
    let x;
    try { x = new URL(clean(u)); } catch (e) { return ''; }
    ['t', 'tc', 'start'].forEach(k => x.searchParams.delete(k));
    x.hash = '';
    const h = x.hostname.replace(/^www\./, '');
    const live = /^live\./.test(h), yt = /^(youtube\.com|youtu\.be)$/.test(h);
    x.searchParams.set(live ? 'tc' : 't', live || yt ? t : hmsOf(t));
    return x.href;
  };  const markRe = /^\s*(?:[-•*▪►▶>]\s*)?[(\[]?(\d{1,2}(?::\d{2}){1,2})[)\]]?(?!\d|:\d)[\s:.\-–—|)\]]*(.*)$/;
  const lenOf = d => String(d || '').split(':').reduce((a, x) => a * 60 + +x, 0) || 0;
  const marks = (ref, links) => {
    const l = (ref.marksOn && links.find(x => x.k === ref.marksOn)) || links[0];    if (!l || !ref.marks) return '';
    const top = String(ref.marks).split(/\r?\n/).reduce((n, line) => { const m = markRe.exec(line); return m ? Math.max(n, lenOf(m[1])) : n; }, lenOf(l.duration));
    const out = String(ref.marks).split(/\r?\n/).map(line => {
      const m = markRe.exec(line);
      if (!m) return '';
      const t = m[1].split(':').reduce((a, x) => a * 60 + +x, 0);
      const name = m[2].trim();      return tcPill(withT(l.url, t), () => TP.fmt(t, top) + (name ? ' · ' + escHtml(name) : ''));
    }).filter(Boolean);
    return out.length ? '<div class="wiki-marks">' + out.join('') + '</div>' : '';
  };
  const current = () => topics.find(t => t.id === location.hash.slice(1)) || topics[0];
  const stream = ref => {
    const s = byId.get(ref.id);
    if (!s) return '';    const links = (typeof streamLinks === 'function' ? streamLinks(s) : [{ name: '', url: s.link }]).map((l, i) => ({ k: l.k, name: l.name, duration: l.duration || s.duration, url: i === 0 && ref.timecode ? ref.timecode : l.url }));
    const url = safeUrl(ref.timecode || s.link);    const lbl = (l, t) => links.length > 1 ? l.name + (t ? ' · ' + TP.fmt(t, lenOf(l.duration)) : '') : (t ? TP.fmt(t, lenOf(l.duration)) : 'Смотреть');
    const btn = links.map(l => tcPill(l.url, t => lbl(l, t))).filter(Boolean).map(b => ' ' + b).join('');
    const gtime = g => { const i = tcInfo(g.timecode); return i ? i.t : 0; };
    const gl = (gamesBy.get(s.id) || []).filter(g => tcInfo(g.timecode) && safeUrl(g.timecode))
      .sort((a, b) => gtime(a) - gtime(b))      .map(g => [tcPill(g.timecode, t => escHtml(g.name) + ' · ' + TP.fmt(t, lenOf(s.duration))), tcPill(g.vkTimecode, t => 'VK Live · ' + TP.fmt(t, lenOf(s.vkDuration || s.duration))), tcPill(g.twTimecode, t => 'Twitch · ' + TP.fmt(t, lenOf(s.twDuration || s.duration)))].filter(Boolean).join(' ')).join(' ');
    return '<li><a href="/streams/#' + encodeURIComponent(s.id) + '">#' + s.num + '</a> ' +
      (url ? '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + escHtml(s.title) + '</a>' : escHtml(s.title)) + btn +
      '<div class="wiki-meta">' + fmtDate(s.date) + (ref.note ? ', ' + escHtml(ref.note) : '') + '</div>' +      (gl ? '<div class="wiki-games">' + gl + '</div>' : '') + marks(ref, links) + '</li>';
  };
  const renderList = () => {
    const q = search.value.trim().toLowerCase();
    const cur = current();
    listBox.innerHTML = topics.filter(t => (t.title + ' ' + (t.summary || '')).toLowerCase().includes(q))
      .map(t => '<a href="#' + encodeURIComponent(t.id) + '"' + (t === cur ? ' aria-current="page"' : '') + '>' + escHtml(t.title) + '</a>').join('') || 'Ничего не найдено';
  };
  const render = () => {
    const t = current();
    renderList();
    if (!t) return;    const links = (t.links || []).filter(l => safeUrl(l.url)).map(l => '<li><a' + (isYt(l.url) ? ' data-yt="1"' : '') + ' href="' + safeUrl(l.url) + '" target="_blank" rel="noopener noreferrer">' + escHtml(l.name) + '</a></li>').join('');
    page.innerHTML = '<h1>' + escHtml(t.title) + '</h1><p>' + escHtml(t.summary || '') + '</p><div class="wiki-meta">Обновлено: ' + fmtDate(t.updated) + '</div>' +
      (t.sections || []).map(x => '<h2>' + escHtml(x.title) + '</h2>' + String(x.text || '').split('\n').map(p => '<p>' + rich(p) + '</p>').join('')).join('') +
      (links ? '<h2>Материалы</h2><ul>' + links + '</ul>' : '') +
      '<h2>Стримы по теме</h2><ul>' + t.streams.map(stream).join('') + '</ul>';
  };
  search.addEventListener('input', renderList);
  window.addEventListener('hashchange', render);
  render();
})();