(async () => {
const page = document.getElementById('wiki-page');
const host = document.getElementById('wk-player');
const src = document.createElement('div');
src.id = 'wk-src';
const under = document.createElement('div');
under.className = 'wk-under';
let prevEl = null;
let prevKey = '';
let prevTimer = 0;
const flashPrev = () => {
prevEl.removeAttribute('data-quiet');
clearTimeout(prevTimer);
prevTimer = setTimeout(() => prevEl.setAttribute('data-quiet', ''), 3000);
};
let tcEl = null;
let tcHtml = '';
let started = false;
if (window.TP) {
TP.mount(host);
host.insertBefore(src, host.firstChild);
prevEl = document.createElement('a');
prevEl.hidden = true;
prevEl.setAttribute('data-yt', '1');
prevEl.target = '_blank';
prevEl.rel = 'noopener noreferrer';
prevEl.addEventListener('pointerdown', flashPrev);
prevEl.addEventListener('contextmenu', e => { if (window.matchMedia('(hover: none)').matches) e.preventDefault(); });
prevEl.addEventListener('click', () => { if (TP.enabled()) { started = true; setTimeout(refresh, 0); autoTc(); } });
const stage = document.createElement('div');
stage.className = 'wk-stage';
const vbox = document.createElement('div');
vbox.className = 'wk-vbox';
vbox.appendChild(host.querySelector('.tp-box'));
vbox.appendChild(prevEl);
tcEl = document.createElement('details');
tcEl.className = 'wk-tc';
tcEl.hidden = true;
tcEl.innerHTML = '<summary>Таймкоды</summary><div class="wk-tcl wiki-marks"></div>';
tcEl.addEventListener('click', e => onClick(e));
tcEl.addEventListener('toggle', () => fit());
tcEl.firstElementChild.addEventListener('click', () => setTimeout(() => { fit(); alignList(); }, 50));
tcEl.lastElementChild.addEventListener('scroll', () => alignList(), { passive: true });
stage.appendChild(vbox);
stage.appendChild(tcEl);
host.appendChild(stage);
host.appendChild(under);
}
const [topics, streams, games] = await Promise.all([
fetch('/wiki/topics.json').then(r => r.json()),
fetch('/streams/streams.json').then(r => r.json()),
fetch('/games/games.json').then(r => r.json()).catch(() => [])
]);
const descMarks = await fetch('/wiki/marks/auto.json', { cache: 'no-cache', optional: true }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
const iconByUrl = new Map();
games.forEach(g => { if (g.download && g.icon) iconByUrl.set(g.download.trim(), '/games/' + g.icon); });
const gamesBy = new Map();
games.forEach(g => {
if (!g.streamId || !(g.timecode || g.vkTimecode || g.twTimecode)) return;
if (!gamesBy.has(g.streamId)) gamesBy.set(g.streamId, []);
gamesBy.get(g.streamId).push(g);
});
topics.sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
const ytFirst = x => /youtu\.?be/.test(x.url) ? 1 : 0;
const clips = [];
topics.forEach(t => (t.streams || []).forEach(r => {
if (!Array.isArray(r.records) || clips.some(c => c.id === r.id)) return;
const rs = r.records.filter(x => x && x.url).sort((a, b) => ytFirst(b) - ytFirst(a));
if (rs.length) clips.push({ id: r.id, title: r.title || '', date: r.date || '', link: rs[0].url, duration: rs[0].duration || '', more: rs.slice(1), video: true });
}));
if (window.TP) TP.mirrors(streams.concat(clips));
await Promise.all(topics.flatMap(t => t.streams || []).filter(r => r.marksFile).map(r => fetch(r.marksFile).then(x => x.ok ? x.text() : '').catch(() => '').then(x => { r.marks = x || r.marks; })));
const byId = new Map(streams.concat(clips).map(s => [s.id, s]));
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
});
const hmsOf = t => Math.floor(t / 3600) + 'h' + Math.floor(t % 3600 / 60) + 'm' + (t % 60) + 's';
const withT = (u, t) => {
let x;
try { x = new URL(clean(u)); } catch (e) { return ''; }
['t', 'tc', 'start'].forEach(k => x.searchParams.delete(k));
x.hash = '';
const h = x.hostname.replace(/^www\./, '');
const live = /^live\./.test(h), yt = /^(youtube\.com|youtu\.be)$/.test(h);
x.searchParams.set(live ? 'tc' : 't', live || yt ? t : hmsOf(t));
return x.href;
};
const markRe = /^\s*(?:[-•*▪►▶>]\s*)?[(\[]?(\d{1,2}(?::\d{2}){1,2})[)\]]?(?!\d|:\d)[\s:.\-–—|)\]]*(.*)$/;
const lenOf = d => String(d || '').split(':').reduce((a, x) => a * 60 + +x, 0) || 0;
const marks = (ref, links) => {
const l = (ref.marksOn && links.find(x => x.k === ref.marksOn)) || links[0];
if (!l || !ref.marks) return '';
const top = String(ref.marks).split(/\r?\n/).reduce((n, line) => { const m = markRe.exec(line); return m ? Math.max(n, lenOf(m[1])) : n; }, lenOf(l.duration));
const out = String(ref.marks).split(/\r?\n/).map(line => {
const m = markRe.exec(line);
if (!m) return '';
const t = m[1].split(':').reduce((a, x) => a * 60 + +x, 0);
const name = m[2].trim();
return tcPill(withT(l.url, t), () => TP.fmt(t, top) + (name ? ' · ' + escHtml(name) : ''));
}).filter(Boolean);
return out.length ? '<div class="wiki-marks">' + out.join('') + '</div>' : '';
};
const streamsOf = s => typeof streamLinks === 'function' ? streamLinks(s) : [{ name: '', url: s.link }];
const blocksOf = t => {
if (Array.isArray(t.blocks)) return t.blocks;
const out = (t.sections || []).map(x => ({ type: 'text', title: x.title, text: x.text }));
if ((t.links || []).length) out.push({ type: 'downloads', title: 'Материалы', items: t.links });
out.push({ type: 'streams' });
return out;
};
const DEF_TITLES = { marks: 'Таймкоды', downloads: 'Материалы', note: 'Важно', streams: 'Стримы по теме' };
const blockTitle = b => b.title || DEF_TITLES[b.type] || '';
const paras = x => String(x || '').split('\n').filter(l => l.trim()).map(p => '<p>' + rich(p) + '</p>').join('');
const block = (b, i, t) => {
const ti = (b.type === 'downloads' && blockTitle(b) === DEF_TITLES.downloads) || (b.type === 'text' && b.title === 'О теме') ? '' : blockTitle(b);
const sf = (b.type === 'text' || b.type === 'note') && b.stream ? ' data-for="' + escHtml(b.stream) + '"' + (act && act.sid === b.stream ? '' : ' hidden') : '';
const open = '<section class="wk-blk wk-' + escHtml(b.type) + '" data-b="' + i + '"' + sf + '>' + (ti ? '<h2>' + escHtml(ti) + '</h2>' : '');
if (b.type === 'text' || b.type === 'note') return b.text ? open + paras(b.text) + '</section>' : '';
if (b.type === 'downloads') {
const it = (b.items || []).map(x => {
const u = safeUrl(x.url);
if (!u) return '';
return '<a class="wk-dl" href="' + u + '" target="_blank" rel="noopener noreferrer"><span class="wk-dl-i">' + (iconByUrl.has(x.url) ? '<img src="' + escHtml(encodeURI(iconByUrl.get(x.url))) + '" alt="">' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg>') + '</span><span class="wk-dl-t"><b>' + escHtml(x.name || x.url) + '</b>' + (x.note ? '<i>' + escHtml(x.note) + '</i>' : '') + '</span></a>';
}).join('');
return it ? open + '<div class="wk-dls">' + it + '</div></section>' : '';
}
if (b.type === 'marks') {
const s = byId.get(b.stream);
if (!s) return '';
const ls = streamsOf(s);
const on = b.on || (ls[0] && ls[0].k);
const m = marks({ marksOn: on, marks: b.text || (descMarks[s.id] || {})[on] }, ls);
return m ? open + '<div class="wiki-meta">' + (s.video ? '' : '<span class="wk-num">#' + s.num + '</span><span class="wk-dot">·</span>') + escHtml(s.title) + '</div>' + m + '</section>' : '';
}
return '';
};
let act = null;

const current = () => topics.find(t => t.id === location.hash.slice(1)) || null;
const vkey = u => { const p = window.TP && TP.resolve(clean(u)); return p ? p.k + ':' + (p.oid || '') + ':' + p.id : ''; };
const opts = ref => {
const s = byId.get(ref.id);
if (!s) return [];
const byKey = new Map();
streamsOf(s).forEach((l, i) => {
const x = { k: l.k, name: l.name, cover: l.cover, duration: l.duration, url: i === 0 && ref.timecode ? ref.timecode : l.url };
x.key = vkey(x.url);
if (!x.key) return;
x.direct = !!TP.parse(clean(x.url));
const old = byKey.get(x.key);
if (!old || (x.direct && !old.direct)) byKey.set(x.key, x);
});
let vkN = 0;
return [...byKey.values()].map(x => {
if (x.key.startsWith('vk:')) x.name = ++vkN > 1 ? 'VK ' + vkN : 'VK';
return x;
});
};
const paintPrev = () => {
if (!prevEl) return;
const t = current();
const refs = t ? (t.streams || []).map(r => ({ r: r, o: opts(r) })).filter(x => x.o.length) : [];
const eff = refs.find(x => act && x.r.id === act.sid) || refs[0];
if (started || !eff) { prevKey = ''; prevEl.hidden = true; return; }
const l = eff.o.find(o => act && o.name === act.k) || eff.o[0];
const s = byId.get(eff.r.id);
const u = safeUrl(l.url);
if (!u) { prevEl.hidden = true; return; }
prevEl.href = u;
prevEl.className = 'wk-prev' + (/^\/home\//.test(l.cover || '') ? ' wk-prev-logo' : '');
prevEl.innerHTML = (l.cover ? '<img src="' + escHtml(String(l.cover).replace('/mqdefault.jpg', '/maxresdefault.jpg')) + '" alt="" draggable="false">' : '') + '<span class="wk-prev-play wk-p-' + escHtml(l.k || '') + '"><span aria-hidden="true">▶</span><img src="/home/' + ({ yt: 'youtube', tw: 'twitch' }[l.k] || 'vk') + '.png" alt="">' + escHtml(l.name) + '</span>' + (l.duration ? '<span class="wk-prev-dur">' + escHtml(l.duration) + '</span>' : '');
const img = prevEl.querySelector('img');
if (img) {
const low = () => { if (img.src.includes('/maxresdefault.') && (!img.naturalWidth || img.naturalWidth <= 120)) img.src = img.src.replace('/maxresdefault.', '/hqdefault.'); };
img.onload = low;
img.onerror = low;
}
prevEl.hidden = false;
const key = eff.r.id + '|' + l.name;
if (key !== prevKey) { prevKey = key; flashPrev(); }
};
const paintTc = () => {
if (!tcEl || !window.TP) return;
const t = current();
const refs = t ? (t.streams || []).map(r => ({ r: r, o: opts(r) })).filter(x => x.o.length) : [];
const eff = refs.find(x => act && x.r.id === act.sid) || refs[0];
const items = [];
let len = 0;
if (eff) {
const s = byId.get(eff.r.id);
const k = (eff.o.find(o => act && o.name === act.k) || eff.o[0]).k;
len = lenOf((streamsOf(s).find(x => x.k === k) || {}).duration || s.duration);
const add = (u, name) => {
const url = u && safeUrl(u);
const p = url && TP.resolve(clean(url));
if (p) items.push({ t: p.t || 0, url: url, name: name });
};
(gamesBy.get(s.id) || []).forEach(g => add(k === 'vk' ? g.vkTimecode : k === 'tw' ? g.twTimecode : g.ytTimecode || g.timecode, g.name));
const mk = (text, on) => {
const all = streamsOf(s);
const base = (on && all.find(x => x.k === on)) || all[0];
if (!text || !base || base.k !== k) return;
String(text).split(/\r?\n/).forEach(line => {
const m = markRe.exec(line);
if (m) add(withT(base.url, m[1].split(':').reduce((a, x) => a * 60 + +x, 0)), m[2].trim());
});
};
mk(eff.r.marks, eff.r.marksOn);
blocksOf(t).forEach(b => { if (b.type === 'marks' && b.stream === s.id) mk(b.text, b.on); });
mk((descMarks[s.id] || {})[k], k);
}
items.sort((a, b) => a.t - b.t);
for (let i = items.length - 1; i > 0; i--) if (items[i].t === items[i - 1].t) items.splice(i, 1);
const top = items.reduce((n, x) => Math.max(n, x.t), len);
const h = items.map(x => '<a data-yt="1" href="' + x.url + '" target="_blank" rel="noopener noreferrer"><b>' + TP.fmt(x.t, top) + '</b><span>' + escHtml(x.name) + '</span></a>').join('');
if (h !== tcHtml) { tcHtml = h; tcEl.lastElementChild.innerHTML = h; }
tcEl.firstElementChild.textContent = 'Таймкоды • ' + items.length;
tcEl.hidden = !items.length;

};

const roleIcon = (d, label) => '<span class="wk-role" role="img" title="' + label + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg></span>';
const peopleBox = (t, s) => {
if (!s || t.people === false || typeof personHtml !== 'function') return '';
const names = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean).map(x => x.toLowerCase() === 'blood_man' ? 'Blood_Man' : x);
const frame = names(s.frame), voice = names(s.voice);
if (!frame.concat(voice).some(p => p !== 'Рафаэль')) return '';
const group = (list, icon, kind) => list.length ? '<span class="wk-pg">' + icon + list.map(p => {
const both = frame.includes(p) && voice.includes(p);
return personHtml(p, both ? 'в кадре и в голосе' : kind === 'frame' ? 'в кадре' : 'в голосе', both ? 'both' : kind);
}).join('') + '</span>' : '';
return '<div class="wk-people">' + group(frame, roleIcon('M3 7h12v10H3zM15 10l6-3v10l-6-3', 'В кадре'), 'frame') + group(voice.filter(p => !frame.includes(p)), roleIcon('M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3', 'В голосе'), 'voice') + '</div>';
};
const lineTitle = () => {
const b = src.querySelector('.wk-info b');
if (!b) return;
if (b.dataset.t === undefined) b.dataset.t = b.textContent.replace('·', ' · ');
const phone = window.matchMedia('(max-width: 700px)').matches || document.documentElement.getAttribute('data-mode') === 'phone';
if (!phone || !b.offsetWidth || typeof lineSplitOne !== 'function') return;
b.textContent = b.dataset.t;
lineSplitOne(b);
const first = b.querySelector('.tl');
if (first) first.innerHTML = first.innerHTML.replace(/^(#\d+) · /, '<span class="wk-num">$1</span><span class="wk-dot">·</span>');
};
let lineW = window.innerWidth;
window.addEventListener('resize', () => {
if (window.innerWidth === lineW) return;
lineW = window.innerWidth;
refresh();
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => lineTitle());
const metaDate = iso => {
if (document.documentElement.getAttribute('data-mode') !== 'phone') return fmtDate(iso);
const p = iso.slice(0, 10).split('-').map(Number);
const d = new Date(p[0], p[1] - 1, p[2]);
const now = new Date();
const diff = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
if (diff === 0) return 'Сегодня';
if (diff === -1) return 'Вчера';
return d.toLocaleDateString('ru-RU', d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
};
const nowEl = document.createElement('div');
nowEl.id = 'wk-now';
document.body.appendChild(nowEl);
const refresh = () => {
const t = current();
const refs = t ? (t.streams || []).map(r => ({ r: r, o: opts(r) })).filter(x => x.o.length) : [];
const keep = src.querySelector(':scope > .wk-vpart');
if (!window.TP || !refs.length) {
src.innerHTML = '';
nowEl.textContent = '';
} else {
const eff = refs.find(x => act && x.r.id === act.sid) || refs[0];
const seg = (items, cls) => '<div class="wk-seg' + cls + '">' + items.join('') + '</div>';
const link = (on, sid, k, url, text, plat, tip) => '<a class="wk-sb' + (on ? ' on' : '') + '" data-yt="1"' + (plat ? ' data-plat="1"' : '') + (tip ? ' title="' + escHtml(tip) + '"' : '') + ' data-sid="' + escHtml(sid) + '" data-k="' + escHtml(k) + '" href="' + safeUrl(url) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>';
const ep = refs.length < 2 ? '' : '<div class="wk-segbox">' + seg(refs.map((x, i) => {
const o = x.o.find(l => act && l.name === act.k) || x.o[0];
return link(x === eff, x.r.id, o.name, o.url, escHtml(x.r.label || String(i + 1)), false, x.r.note);
}), '') + '</div>';
const at = eff.o.findIndex(l => act && l.name === act.k);
const pl = eff.o.length < 2 ? '' : seg(eff.o.map((l, i) => link(i === Math.max(0, at), eff.r.id, l.name, l.url, '<img class="wk-ico wk-k-' + l.k + '" src="/home/' + ({ yt: 'youtube', tw: 'twitch' }[l.k] || 'vk') + '.png" alt="">' + escHtml(l.name), true)), ' wk-seg-v');
const cs = byId.get(eff.r.id);
nowEl.innerHTML = (cs.video ? '' : '<span class="wk-num">#' + cs.num + '</span>') + '<b></b>';
nowEl.lastElementChild.textContent = cs.title;
if (nowEl.offsetWidth && typeof lineSplitOne === 'function') lineSplitOne(nowEl.lastElementChild);
const cl = eff.o[Math.max(0, at)];
const meta = [cs.date ? metaDate(cs.date) : '', cl.duration ? '⏱ ' + escHtml(cl.duration) : ''].filter(Boolean).join(' · ');
src.innerHTML = '<div class="wk-vrow">' + ep + '<div class="wk-info"><b>' + (cs.video ? '' : '<span class="wk-num">#' + cs.num + '</span><span class="wk-dot">·</span>') + escHtml(cs.title) + '</b><small>' + meta + '</small></div><div class="wk-side">' + peopleBox(t, cs) + pl + '</div></div>';
}
if (keep) src.appendChild(keep);
lineTitle();
wrap.querySelectorAll('[data-for]').forEach(e => { e.hidden = !(act && act.sid === e.dataset.for); });
const vp = wrap.querySelector('.wk-vpart');
if (vp) vp.hidden = !vp.querySelector('[data-for]:not([hidden])');
paintPrev();
paintTc();
fit();
};
const hit = href => {
const key = vkey(href);
if (!key) return;
const t = current();
for (const r of (t && t.streams) || []) {
const ol = opts(r).filter(o => o.key === key);
const l = ol.find(o => act && act.sid === r.id && o.name === act.k) || ol[0];
if (l) { act = { sid: r.id, k: l.name }; setTimeout(refresh, 0); return; }
}
};
src.addEventListener('click', e => {
const a = e.target.closest ? e.target.closest('a[data-plat]') : null;
if (!a || !window.TP || !TP.now) return;
const t = Math.floor(TP.now());
if (t > 0) { const u = withT(a.getAttribute('href'), t); if (u) a.setAttribute('href', u); }
});
const autoTc = () => setTimeout(() => {
if (!tcEl || tcEl.hidden || document.documentElement.classList.contains('wk-noscroll')) return;
tcEl.open = true;
fit();
alignList();
setTimeout(alignList, 700);
}, 60);
const onClick = e => {
const a = e.target.closest ? e.target.closest('a[data-yt]') : null;
if (!a) return;
const first = !started && !!window.TP && TP.enabled();
if (window.TP && TP.enabled()) started = true;
hit(a.getAttribute('href'));
setTimeout(refresh, 0);
if (first) autoTc();
};
src.addEventListener('click', e => {
const a = e.target.closest ? e.target.closest('a.wk-sb') : null;
if (!a) return;
const other = !a.hasAttribute('data-plat') && (!act || act.sid !== a.dataset.sid);
act = { sid: a.dataset.sid, k: a.dataset.k };
if (other && started) { started = false; TP.stop(); }
if (!started) {
e.preventDefault();
e.stopImmediatePropagation();
refresh();
return;
}
setTimeout(refresh, 0);
});
page.addEventListener('click', onClick);
const wrap = page.closest('.wk2');
const listTop = () => {
const nav = document.getElementById('nav-inner');
const load = document.getElementById('page-loading');
return (nav ? (nav.querySelector('.dev-strip') || nav).getBoundingClientRect().bottom : 0) + (load ? load.offsetHeight : 0);
};
const alignList = () => {
if (!document.documentElement.classList.contains('wk-fill')) return;
const y = Math.round(tcEl.parentElement.firstElementChild.getBoundingClientRect().top + window.scrollY - listTop());
if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'smooth' });
};
const fitList = () => {
const on = !!tcEl && !tcEl.hidden && tcEl.open && tcEl.offsetParent !== null;
document.documentElement.classList.toggle('wk-fill', on);
if (tcEl && !on) tcEl.parentElement.style.removeProperty('padding-bottom');
if (!on) return;
const list = tcEl.lastElementChild;
const stage = tcEl.parentElement;
const video = stage.firstElementChild;
const up = document.getElementById('to-top');
const need = up ? up.offsetHeight + (parseFloat(getComputedStyle(up).bottom) || 0) + 8 : 0;
const after = document.body.getBoundingClientRect().bottom - tcEl.getBoundingClientRect().bottom - (parseFloat(stage.style.paddingBottom) || 0);
const gap = Math.max(0, Math.ceil(need - after)) + 'px';
if (stage.style.paddingBottom !== gap) stage.style.paddingBottom = gap;
const tail = document.body.getBoundingClientRect().bottom - video.getBoundingClientRect().top - list.offsetHeight;
const h = Math.max(120, Math.floor(window.innerHeight - listTop() - tail)) + 'px';
if (list.style.maxHeight !== h) list.style.maxHeight = h;
};
const fit = () => {
const root = document.documentElement;
const desk = !(window.matchMedia('(max-width: 700px)').matches || root.getAttribute('data-mode') === 'phone');
root.classList.toggle('wk-noscroll', desk);
const inUnder = desk && !!window.TP && !wrap.classList.contains('wk-pick');
const desc = page.querySelector('[data-tp="desc"]');
const vpNew = page.querySelector('.wk-vpart') || src.querySelector('.wk-vpart');
if (inUnder) {
if (src.parentElement !== under) under.insertBefore(src, under.firstChild);
if (vpNew) under.appendChild(vpNew);
} else {
if (window.TP && src.parentElement !== host) host.insertBefore(src, host.firstChild);
const vpOld = under.querySelector('.wk-vpart') || vpNew;
if (vpOld && !desk && window.TP) {
if (vpOld.parentElement !== src) src.appendChild(vpOld);
} else if (vpOld && desc && vpOld.parentElement !== desc) desc.appendChild(vpOld);
}
if (!desk) {
wrap.style.removeProperty('--wk-h');
wrap.style.removeProperty('--wk-lw');
wrap.style.removeProperty('--wk-vw');
wrap.style.removeProperty('--wk-vh');
wrap.style.removeProperty('--wk-th');
wrap.classList.remove('wk-snug');
under.removeAttribute('style');
fitList();
return;
}
root.classList.remove('wk-fill');
wrap.classList.remove('wk-snug');
wrap.style.removeProperty('--wk-th');
if (tcEl) tcEl.lastElementChild.style.removeProperty('max-height');
if (tcEl) tcEl.parentElement.style.removeProperty('padding-bottom');
if (tcEl) tcEl.open = true;
wrap.style.setProperty('--wk-fs', Math.max(13, Math.min(18, window.innerWidth / 210, window.innerHeight / 56)).toFixed(1) + 'px');
window.scrollTo(0, 0);
const h = Math.max(240, Math.floor(window.innerHeight - wrap.getBoundingClientRect().top - 8)) + 'px';
if (wrap.style.getPropertyValue('--wk-h') !== h) wrap.style.setProperty('--wk-h', h);
const tcw = Math.round(Math.max(230, Math.min(320, wrap.clientWidth * 0.19)));
const side = tcw + 8;
const full = parseInt(h, 10);
let vh = 0;
const size = reserve => {
const vw = Math.max(320, Math.floor(Math.min((full - reserve) * 16 / 9, wrap.clientWidth - 300 - side)));
vh = Math.round(vw * 9 / 16);
[['--wk-lw', Math.floor(wrap.clientWidth - 8 - vw - side)], ['--wk-vw', vw], ['--wk-vh', vh], ['--wk-tcw', tcw]].forEach(([k, v]) => {
if (wrap.style.getPropertyValue(k) !== v + 'px') wrap.style.setProperty(k, v + 'px');
});
};
const top = under.scrollTop;
const over = () => under.scrollHeight > under.clientHeight + 1;
const center = vw => {
const row = src.querySelector('.wk-vrow');
const info = src.querySelector('.wk-info');
if (!row || !info) return;
info.style.flex = 'none';
info.style.width = 'max-content';
const parts = [...row.children].filter(x => x.offsetWidth);
const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
const need = Math.ceil(parts.reduce((n, x) => n + x.getBoundingClientRect().width, 0) + gap * (parts.length - 1) + under.offsetWidth - row.clientWidth) + 2;
info.removeAttribute('style');
const lw = wrap.clientWidth - 8 - vw - side;
const area = lw + 8 + vw + (tcEl && !tcEl.hidden ? side : 0);
const width = need <= vw ? vw : !tcEl || tcEl.hidden ? area : Math.min(area, need);
under.style.width = width + 'px';
under.style.marginLeft = Math.max(0, Math.min(area - width, Math.round(lw + 8 + vw / 2 - width / 2))) + 'px';
};
const place = () => {
under.removeAttribute('style');
const short = !tcEl || tcEl.hidden || tcEl.offsetHeight <= vh;
wrap.classList.toggle('wk-short', short);
wrap.classList.toggle('wk-free', short);
if (!short) return;
center(parseInt(wrap.style.getPropertyValue('--wk-vw'), 10));
if (over()) {
wrap.classList.remove('wk-short');
under.removeAttribute('style');
}
};
size(130);
under.removeAttribute('style');
if (wrap.classList.contains('wk-pick')) return;
place();
if (over()) {
size(Math.min(under.scrollHeight + 10, Math.floor(full * 0.45)));
place();
}
if (!wrap.classList.contains('wk-short') && src.parentElement === under && !under.querySelector('.wk-vpart:not([hidden])')) {
wrap.classList.add('wk-snug');
const need = Math.ceil(under.getBoundingClientRect().height);
under.style.height = need + 'px';
size(need + 8);
wrap.style.setProperty('--wk-th', (vh + 8 + need) + 'px');
}
under.scrollTop = top;
};
const pf = { q: '', asc: false, by: 'updated' };
const pubDate = x => String((pf.by === 'created' && x.created) || x.updated || '');
const byLabel = () => pf.by === 'created' ? 'Создания' : 'Правки';
const paintRange = () => setDateRange(topics.map(pubDate), 'pub', [page.querySelector('.wk-date')]);
const pubIcon = (n, label, d) => n ? '<span class="wk-pub-n" role="img" title="' + n + ' ' + label + '" aria-label="' + n + ' ' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>' + n + '</span>' : '';
const pubInfo = t => {
const video = (t.streams || []).filter(r => opts(r).length).length;
const mat = blocksOf(t).reduce((n, b) => n + (b.type === 'downloads' ? (b.items || []).filter(x => safeUrl(x.url)).length : 0), 0);
return pubIcon(video, 'видео', 'M3 5h18v14H3zM10 9l5 3-5 3z') + pubIcon(mat, plural(mat, 'материал', 'материала', 'материалов'), 'M12 4v12M6 11l6 6 6-6M5 20h14');
};
const pubList = t => {
const q = pf.q.trim().toLowerCase();
const months = new Map();
topics.filter(x => !q || [x.title, x.summary].join(' ').toLowerCase().includes(q))
.sort((a, b) => (pf.asc ? 1 : -1) * pubDate(a).localeCompare(pubDate(b)))
.forEach(x => {
const d = pubDate(x);
const k = d.slice(0, 7);
if (!months.has(k)) months.set(k, []);
const s = (x.streams || []).map(r => byId.get(r.id)).find(Boolean);
const own = typeof x.cover === 'string' && /^\/(?!\/)[^\s"'<>]+$/.test(x.cover) ? x.cover : safeUrl(x.cover || '');
const cover = own || (s && typeof streamCover === 'function' ? String(streamCover(s)).replace('/mqdefault.jpg', '/hqdefault.jpg') : '');
months.get(k).push('<a class="wk-pub mc mc-' + d.slice(5, 7) + (x === t ? ' on' : '') + '" data-d="' + escHtml(d) + '" href="#' + encodeURIComponent(x.id) + '"><span class="wk-pub-img' + (own ? ' wk-own' + (x.coverShape === 'square' ? ' wk-sq' : '') : '') + '">' + (cover ? '<img src="' + escHtml(cover) + '" alt="" loading="lazy">' : '') + '</span><span class="wk-pub-t"><b>' + escHtml(x.title) + '</b>' + (x.summary ? '<i>' + escHtml(x.summary) + '</i>' : '') + '<small class="wk-pub-f">' + pubInfo(x) + (d ? '<span class="wk-pub-n"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg><time datetime="' + escHtml(d) + '">' + fmtDate(d) + '</time></span>' : '') + '</small></span></a>');
});
return [...months].map(([k, a]) => '<div class="wk-month year-sep' + (k ? ' mc mc-' + k.slice(5, 7) : '') + '">' + (k ? MONTH_NAMES[k.slice(5, 7)] + ' ' + k.slice(0, 4) : 'Без даты') + '</div><div class="wk-mgrid">' + a.join('') + '</div>').join('') || '<p>Ничего не найдено</p>';
};
const pubTools = () => {
return '<div class="page-card top-card wk-tools"><div class="search-row"><input type="search" class="wk-q" placeholder="Поиск публикации…" aria-label="Поиск" value="' + escHtml(pf.q) + '"><button id="toggleFilters" type="button" aria-expanded="false">🛠️ Настройки</button></div>' +
'<div class="filters-panel" id="filters" hidden>' +
'<div class="filter-group"><label>Перейти к дате</label><input type="hidden" class="wk-date" data-datepicker></div>' +
'<div class="filter-group sort-group"><label>Сортировать по дате</label><button type="button" class="wk-by">' + byLabel() + '</button></div>' +
'<div class="filter-group sort-group"><label>Сортировка</label><button type="button" class="wk-dir">' + (pf.asc ? '▲ Сначала старые' : '▼ Сначала новые') + '</button></div>' +
'<div class="panel-actions"><button type="button" class="accept-btn wk-ok">Принять</button><button type="button" class="wk-reset">Сброс</button><button type="button" class="wk-def">По умолчанию</button></div></div></div>';
};
let pubBefore = null;
const pubState = () => pf.by + '|' + pf.asc;
const paintLabels = () => {
page.querySelector('.wk-by').textContent = byLabel();
page.querySelector('.wk-dir').textContent = pf.asc ? '▲ Сначала старые' : '▼ Сначала новые';
};
const paintPubs = () => {
page.querySelector('.wk-pubs').innerHTML = pubList(current());
paintRange();
paintLabels();
};
const closePubs = () => {
const panel = page.querySelector('#filters');
if (!panel || panel.hidden) return;
panel.hidden = true;
page.querySelector('#toggleFilters').setAttribute('aria-expanded', 'false');
if (window.DatePicker) DatePicker.close();
if (pubState() !== pubBefore) paintPubs();
};
page.addEventListener('input', e => {
if (e.target.classList.contains('wk-q')) { pf.q = e.target.value; closePubs(); paintPubs(); }
});
page.addEventListener('change', e => {
if (!e.target.classList.contains('wk-date') || !e.target.value) return;
const m = /(\d{4})-(\d\d)-(\d\d)/.exec(e.target.value) || /(\d\d)\.(\d\d)\.(\d{4})/.exec(e.target.value);
if (!m) return;
const iso = m[1].length === 4 ? m[1] + '-' + m[2] + '-' + m[3] : m[3] + '-' + m[2] + '-' + m[1];
paintPubs();
const cards = [...page.querySelectorAll('a.wk-pub')];
const hit = cards.find(c => pf.asc ? c.dataset.d >= iso : c.dataset.d <= iso) || cards[cards.length - 1];
if (!hit) return;
hit.parentElement.previousElementSibling.scrollIntoView({ block: 'start', behavior: 'smooth' });
hit.focus({ preventScroll: true });
});
page.addEventListener('click', e => {
const b = e.target.closest && e.target.closest('#toggleFilters, .wk-ok, .wk-by, .wk-dir, .wk-reset, .wk-def');
if (!b) return;
if (b.classList.contains('wk-by')) { pf.by = pf.by === 'created' ? 'updated' : 'created'; paintLabels(); return; }
if (b.classList.contains('wk-dir')) { pf.asc = !pf.asc; paintLabels(); return; }
if (b.classList.contains('wk-def')) { pf.asc = false; pf.by = 'updated'; paintLabels(); return; }
if (b.classList.contains('wk-reset')) { const [by, asc] = pubBefore.split('|'); pf.by = by; pf.asc = asc === 'true'; paintLabels(); return; }
const panel = page.querySelector('#filters');
if (!panel.hidden) { closePubs(); return; }
pubBefore = pubState();
panel.hidden = false;
page.querySelector('#toggleFilters').setAttribute('aria-expanded', 'true');
});

const view = list => {
page.classList.toggle('wk-inlist', list);
wrap.classList.toggle('wk-pick', list);
if (list) {
if (window.TP) TP.stop();
started = false;
refresh();
}
page.scrollTop = 0;
fit();
};
page.addEventListener('click', e => {
if (!e.target.closest) return;
const b = e.target.closest('[data-view]');
if (b) { history.pushState(null, '', location.pathname + location.search); render(); }
const tb = e.target.closest('[data-tab]');
if (tb) {
const mob = window.matchMedia('(max-width: 700px)').matches || document.documentElement.getAttribute('data-mode') === 'phone';
const fp = tb.closest('.wk-pane');
if (fp) fp.classList.toggle('wk-fold', mob && tb.classList.contains('on') && !fp.classList.contains('wk-fold'));
page.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === tb));
page.querySelectorAll('[data-tp]').forEach(x => { x.hidden = x.dataset.tp !== tb.dataset.tab; });
}

});
const render = () => {
const t = current();
act = null;
started = false;
if (tcEl) tcEl.open = false;
if (window.TP) TP.stop();
document.title = (t ? t.title + ' | Вики' : 'Вики по темам') + ' | 2nd Channel';
host.inert = !t;
const bl = t ? blocksOf(t) : [];
const gen = b => (b.type === 'text' || b.type === 'note') && !b.stream;
const html = bl.map((b, i) => block(b, i, t));
const part = f => bl.map((b, i) => f(b) ? html[i] : '').join('');
const dls = part(b => b.type === 'downloads');
const stale = under.querySelector('.wk-vpart') || src.querySelector('.wk-vpart');
if (stale) stale.remove();
page.innerHTML = '<div class="wk-blk wk-main">' + pubTools() + '<div class="wk-pubs">' + pubList(t) + '</div><div class="wk-pane">' + (t ?
'<h1>' + escHtml(t.title) + '</h1>' +
'<div class="wk-tabbar"><button type="button" class="wk-back" data-view="list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Назад</button><div class="wk-tabs"><button type="button" class="wk-tab on" data-tab="desc">Описание</button>' + (dls ? '<button type="button" class="wk-tab" data-tab="dl">Материалы</button>' : '') + '</div></div>' +
'<div data-tp="desc">' + (part(gen) || (t.summary ? '<p>' + escHtml(t.summary) + '</p>' : '')) +
'<div class="wk-vpart" hidden>' + part(b => (b.type === 'text' || b.type === 'note') && b.stream) + '</div>' +
'</div>' +
(dls ? '<div data-tp="dl" hidden>' + dls + '</div>' : '') : '') + '</div></div>';
const want = new URLSearchParams(location.search).get('s');
const refs = t ? (t.streams || []).map(r => ({ r: r, o: opts(r) })).filter(x => x.o.length) : [];
const first = refs.find(x => x.r.id === want) || refs[0];
if (first) act = { sid: first.r.id, k: first.o[0].name };
if (want) history.replaceState(null, '', location.pathname + location.hash);
view(!t);
paintRange();
if (window.DatePicker) DatePicker.attach(page.querySelector('.wk-date'));
refresh();
fit();
wrap.classList.add('wk-ready');
};
window.addEventListener('hashchange', render);
window.addEventListener('resize', fit);
window.addEventListener('load', fit);
setInterval(fit, 500);
render();
})();