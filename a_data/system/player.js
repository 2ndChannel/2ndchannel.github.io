(function () {
var KEY = 'tp-inline', enabled = true, host = null, box, vid, slot, seq = 0, tok = 0;
var bar = null, barPrev = null, barNext = null, barLbl = null, hot = null, fs = false, fsMode = '', idleT = 0, marksCtx = null, lastJump = null, flashT = 0, flashMsg = '';
var cur = null, ytp = null, ytReady = false, ytWant = null, twp = null, twReady = false, twWant = null, vkp = null, vkReady = false, vkWant = null, mirrors = {}, groups = {}, jobs = {}, switches = [];
function el(tag, cls, txt) {
var n = document.createElement(tag);
if (cls) n.className = cls;
if (txt != null) n.textContent = txt;
return n;
}
function toSec(v) {
v = String(v || '').trim();
if (!v) return 0;
if (/^\d+(\.\d+)?$/.test(v)) return Math.floor(parseFloat(v));
var m = v.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
if (m && (m[1] || m[2] || m[3])) return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
if (v.indexOf(':') > 0) return v.split(':').reduce(function (a, x) { return a * 60 + (parseInt(x, 10) || 0); }, 0);
return 0;
}
function urlOf(u) {
try { return new URL(u, location.href); } catch (e) { return null; }
}
function timeOf(x) {
return toSec(x.searchParams.get('t') || x.searchParams.get('start') || (x.hash.match(/t=([^&]+)/) || [])[1] || '');
}
function parse(u) {
var x = urlOf(u);
if (!x) return null;
var h = x.hostname.replace(/^www\.|^m\./i, '').toLowerCase(), m, id = '';
if (h === 'youtu.be' || h === 'youtube.com') {
if (h === 'youtu.be') id = x.pathname.slice(1).split('/')[0];
else {
id = x.searchParams.get('v') || '';
m = x.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/);
if (m) id = m[1];
}
return /^[\w-]{11}$/.test(id) ? { k: 'yt', id: id, t: timeOf(x) } : null;
}
if (h === 'twitch.tv') {
m = x.pathname.match(/^\/videos\/(\d+)/) || x.pathname.match(/^\/[^\/]+\/video\/(\d+)/);
return m ? { k: 'tw', id: m[1], t: timeOf(x) } : null;
}
if (h === 'vk.com' || h === 'vk.ru' || h === 'vkvideo.ru') {
m = x.pathname.match(/\/(?:video|live)(-?\d+)_(\d+)/) || (x.searchParams.get('z') || '').match(/(?:video|live)(-?\d+)_(\d+)/);
if (!m) return null;
var hs = x.searchParams.get('hash') || '';
return { k: 'vk', oid: m[1], id: m[2], hash: /^\w+$/.test(hs) ? hs : '', t: timeOf(x) };
}
return null;
}
function ext(u) {
var x = urlOf(u);
if (!x) return null;
var h = x.hostname.toLowerCase();
if (h !== 'live.vkvideo.ru' && h !== 'live.vkplay.ru' && h !== 'vkplay.live') return null;
if (!/\/(?:record|video)\//.test(x.pathname)) return null;
return { k: 'vkl', id: x.pathname.split('/').filter(Boolean).pop(), t: toSec(x.searchParams.get('tc') || x.searchParams.get('t') || '') };
}
function isVkLive(u) {
var x = urlOf(u), h = x ? x.hostname.toLowerCase() : '';
return h === 'live.vkvideo.ru' || h === 'live.vkplay.ru' || h === 'vkplay.live';
}
function isVkVid(u) {
var p = parse(u);
return !!(p && p.k === 'vk');
}
function vkKey(u) {
var p = parse(u);
if (p) return p.k === 'vk' ? p.oid + '_' + p.id : '';
var e = ext(u);
return e && e.id ? 'live:' + e.id : '';
}
function setMirrors(streams) {
(streams || []).forEach(function (s, n) {
var urls = [s.link, s.vk, s.twitch].concat((s.more || []).map(function (m) { return m && m.url; })).filter(function (u) { return typeof u === 'string' && u; });
var vids = urls.filter(isVkVid);
if (!vids.length) return;
urls.forEach(function (u) {
var k = vkKey(u);
if (k) groups[k] = n + 1;
});
urls.filter(isVkLive).forEach(function (u) {
var e = ext(u);
if (e && e.id) mirrors[e.id] = vids[0];
});
});
}
function resolve(url) {
var p = parse(url);
if (p) return p;
var e = ext(url);
if (!e || !mirrors[e.id]) return null;
var m = parse(mirrors[e.id]);
if (m) m.t = e.t;
return m;
}
function toActive(url, p) {
if (!p || p.k !== 'vk' || !cur || cur.k !== 'vk') return p;
var g = groups[vkKey(url)];
if (!g || g !== groups[cur.oid + '_' + cur.id]) return p;
return { k: 'vk', oid: cur.oid, id: cur.id, hash: cur.hash, t: p.t };
}
function sharpen() {
var f = vid && vid.querySelector('iframe');
if (!f) return;
var w = vid.clientWidth, big = 0;
if (cur && cur.k === 'yt' && w && !(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches)) {
big = Math.round(Math.min(1920 / (window.devicePixelRatio || 1), w / 0.6));
}
var on = big > w && !fs;
f.style.width = on ? big + 'px' : '';
f.style.height = on ? Math.round(big * 9 / 16) + 'px' : '';
f.style.transformOrigin = on ? '0 0' : '';
f.style.transform = on ? 'scale(' + (w / big) + ')' : '';
}
function fmt(s) {
s = Math.max(0, Math.floor(s || 0));
var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
var p = function (n) { return (n < 10 ? '0' : '') + n; };
return h ? h + ':' + p(m) + ':' + p(r) : m + ':' + p(r);
}
function hms(t) {
t = Math.max(0, Math.floor(t || 0));
return Math.floor(t / 3600) + 'h' + Math.floor(t % 3600 / 60) + 'm' + (t % 60) + 's';
}
function loadYt() {
if (window.YT && YT.Player) return Promise.resolve();
if (jobs.yt) return jobs.yt;
jobs.yt = new Promise(function (res, rej) {
var prev = window.onYouTubeIframeAPIReady;
window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(); };
var s = document.createElement('script');
s.src = 'https://www.youtube.com/iframe_api';
s.onerror = function () { jobs.yt = null; rej(new Error('api')); };
document.head.appendChild(s);
});
return jobs.yt;
}
function loadTw() {
if (window.Twitch && Twitch.Player) return Promise.resolve();
if (jobs.tw) return jobs.tw;
jobs.tw = new Promise(function (res, rej) {
var s = document.createElement('script');
s.src = 'https://player.twitch.tv/js/embed/v1.js';
s.onload = function () { if (window.Twitch && Twitch.Player) res(); else { jobs.tw = null; rej(new Error('api')); } };
s.onerror = function () { jobs.tw = null; rej(new Error('net')); };
document.head.appendChild(s);
});
return jobs.tw;
}
function reset() {
if (ytp) { try { ytp.destroy(); } catch (e) {} }
ytp = null; ytReady = false; ytWant = null;
twp = null; twReady = false; twWant = null;
vkp = null; vkReady = false; vkWant = null;
cur = null;
vid.textContent = '';
slot = el('div');
slot.id = 'tp-slot-' + (++seq);
vid.appendChild(slot);
}
function build() {
box = el('div', 'tp-box');
vid = el('div', 'tp-vid');
box.appendChild(vid);
reset();
buildBar();
}
function yt(p) {
if (cur && cur.k === 'yt' && ytp) {
if (!ytReady) { ytWant = p; return; }
if (cur.id === p.id) {
ytp.seekTo(p.t, true);
ytp.playVideo();
} else {
cur = p;
ytp.loadVideoById({ videoId: p.id, startSeconds: p.t });
}
return;
}
reset();
cur = p;
ytp = new YT.Player(slot, {
videoId: p.id,
playerVars: { start: p.t, autoplay: 1, rel: 0, playsinline: 1 },
events: {
onReady: function (e) {
ytReady = true;
sharpen();
e.target.playVideo();
if (ytWant) { var w = ytWant; ytWant = null; yt(w); }
}
}
});
sharpen();
}
function tw(p) {
if (cur && cur.k === 'tw' && twp) {
if (!twReady) { twWant = p; return; }
if (cur.id === p.id) {
twp.seek(p.t);
twp.play();
} else {
cur = p;
twp.setVideo('v' + p.id, p.t);
twp.play();
}
return;
}
reset();
cur = p;
twp = new Twitch.Player(slot.id, { video: 'v' + p.id, parent: [location.hostname], autoplay: true, time: hms(p.t), width: '100%', height: '100%' });
twp.addEventListener(Twitch.Player.READY, function () {
twReady = true;
if (twWant) { var w = twWant; twWant = null; tw(w); }
});
}
function loadVk() {
if (window.VK && VK.VideoPlayer) return Promise.resolve();
if (jobs.vk) return jobs.vk;
var hosts = ['vk.ru', 'vk.com'];
var one = function (i) {
return new Promise(function (res, rej) {
var s = document.createElement('script');
s.src = 'https://' + hosts[i] + '/js/api/videoplayer.js';
s.onload = function () { if (window.VK && VK.VideoPlayer) res(); else rej(new Error('api')); };
s.onerror = function () { s.remove(); rej(new Error('net')); };
document.head.appendChild(s);
});
};
jobs.vk = one(0).catch(function () { return one(1); }).catch(function (e) { jobs.vk = null; throw e; });
return jobs.vk;
}
function vkSrc(p) {
return 'https://vk.ru/video_ext.php?oid=' + p.oid + '&id=' + p.id + '&hd=4&js_api=1&autoplay=1' + (p.hash ? '&hash=' + p.hash : '') + (p.t > 0 ? '&t=' + hms(p.t) : '');
}
function vkReload(p) {
reset();
cur = p;
var mine = p;
var f = el('iframe');
f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
f.setAttribute('allowfullscreen', '');
f.src = vkSrc(p);
vid.appendChild(f);
loadVk().then(function () {
if (cur !== mine) return;
var flush = function () {
if (cur !== mine || !vkp || vkReady) return;
vkReady = true;
if (vkWant) { var w = vkWant; vkWant = null; vk(w); }
};
try {
vkp = VK.VideoPlayer(f);
vkp.on('inited', flush);
setTimeout(flush, 3000);
} catch (e) { vkp = null; }
}).catch(function () { vkp = null; });
}
function vk(p) {
if (cur && cur.k === 'vk' && cur.oid === p.oid && cur.id === p.id && vkp) {
if (!vkReady) {
vkWant = p;
setTimeout(function () { if (vkWant === p) { vkWant = null; vkReload(p); } }, 4000);
return;
}
try { vkp.seek(p.t); vkp.play(); } catch (e) { vkReload(p); }
return;
}
vkReload(p);
}
function stopAny() {
if (!cur) return;
if (cur.k === 'yt' && ytReady) { try { ytp.pauseVideo(); } catch (e) {} }
else if (cur.k === 'tw' && twReady) { try { twp.pause(); } catch (e) {} }
else if (cur.k === 'vk') { if (vkReady && vkp) { try { vkp.pause(); } catch (e) { reset(); } } else reset(); }
}
function play(url) {
var p = toActive(url, resolve(url));
if (!p || !enabled || !host) return false;
var my = ++tok;
box.hidden = false;
var job;
if (p.k === 'yt') job = loadYt().then(function () { if (my === tok) yt(p); });
else if (p.k === 'tw') job = loadTw().then(function () { if (my === tok) tw(p); });
else job = Promise.resolve().then(function () { if (my === tok) vk(p); });
job.catch(function () {
if (my !== tok) return;
if (!cur) box.hidden = true;
window.open(url, '_blank', 'noopener');
});
return true;
}
function paint() {
switches.forEach(function (b) {
b.setAttribute('aria-checked', enabled ? 'true' : 'false');
b.classList.toggle('tp-on', enabled);
});
}
function setEnabled(v) {
enabled = v;
try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
if (!v) { leaveFs(); stopAny(); }
if (box) box.hidden = !(v && cur);
paint();
}
function switchEl(label) {
var b = el('button', 'tp-sw');
b.type = 'button';
b.setAttribute('role', 'switch');
var t = el('span', 'tp-sw-t', label || 'Плеер на странице');
var k = el('span', 'tp-sw-k');
b.appendChild(t);
b.appendChild(k);
b.addEventListener('click', function () { setEnabled(!enabled); });
switches.push(b);
paint();
return b;
}
function grab(a) {
var c = a.closest ? a.closest('.wiki-marks') : null;
if (!c) { marksCtx = null; lastJump = null; paintBar(); return; }
var out = [];
Array.prototype.forEach.call(c.querySelectorAll('a[data-yt]'), function (x) {
var u = x.getAttribute('href'), p = resolve(u);
if (p) out.push({ t: p.t || 0, url: u, text: String(x.textContent || '').replace(/\s+/g, ' ').trim() });
});
out.sort(function (a1, b1) { return a1.t - b1.t; });
marksCtx = out.length ? out : null;
var cp = resolve(a.getAttribute('href'));
lastJump = cp ? { t: cp.t || 0, at: Date.now() } : null;
paintBar();
}
function sameVid(p, q) {
if (!p || !q || p.k !== q.k) return false;
return p.k === 'vk' ? p.oid === q.oid && p.id === q.id : p.id === q.id;
}
function autoMarks() {
if (!cur) return;
var cs = document.querySelectorAll('.wiki-marks');
for (var i = 0; i < cs.length; i++) {
var f = cs[i].querySelector('a[data-yt]');
if (f && sameVid(resolve(f.getAttribute('href')), cur)) {
grab(f);
lastJump = null;
return;
}
}
}
function nowT() {
try {
if (cur && cur.k === 'yt' && ytReady && ytp) return ytp.getCurrentTime() || 0;
if (cur && cur.k === 'tw' && twReady && twp) return twp.getCurrentTime() || 0;
if (cur && cur.k === 'vk' && vkReady && vkp && typeof vkp.getCurrentTime === 'function') return vkp.getCurrentTime() || 0;
} catch (e) {}
return lastJump ? lastJump.t : 0;
}
function target(d, t) {
var L = marksCtx, j = lastJump, i, k;
var quick = !!(j && Date.now() - j.at < 2000 && t >= j.t - 1 && t <= j.t + 3);
var ref = quick ? j.t : t;
if (d > 0) {
for (i = 0; i < L.length; i++) if (L[i].t > ref + 0.15) return i;
return -1;
}
var gap = quick ? 0.3 : 1.5, last = -1;
for (i = 0; i < L.length; i++) if (L[i].t < ref - gap) last = i;
if (last < 0) return -1;
for (k = 0; k < L.length; k++) if (L[k].t === L[last].t) return k;
return last;
}
function curIdx(t) {
var i = -1, k;
for (k = 0; k < marksCtx.length; k++) if (marksCtx[k].t <= t + 0.3 && (i < 0 || marksCtx[k].t > marksCtx[i].t)) i = k;
return i;
}
function markText(i) {
return (i + 1) + '/' + marksCtx.length + ' · ' + marksCtx[i].text;
}
function paintBar() {
if (!bar) return;
if (!marksCtx && (fs || document.documentElement.getAttribute('data-mode') === 'phone')) autoMarks();
var has = !!(marksCtx && marksCtx.length);
var d = has ? '' : 'none';
barPrev.style.display = d;
barNext.style.display = d;
barLbl.style.display = d;
if (!has) return;
var t = nowT(), i = curIdx(t);
barPrev.disabled = target(-1, t) < 0;
barNext.disabled = target(1, t) < 0;
barLbl.textContent = flashMsg || (i < 0 ? 'Меток: ' + marksCtx.length : markText(i));
barLbl.title = barLbl.textContent;
}
function flash(msg) {
flashMsg = msg;
if (flashT) clearTimeout(flashT);
flashT = setTimeout(function () { flashT = 0; flashMsg = ''; paintBar(); }, 1800);
paintBar();
wake();
}
function jump(d) {
if (!marksCtx) return;
var t = nowT(), i = target(d, t);
if (i < 0) { flash(d > 0 ? 'Дальше меток нет' : 'Раньше меток нет'); return; }
var m = marksCtx[i];
lastJump = { t: m.t, at: Date.now() };
play(m.url);
flash('📍 ' + markText(i));
}
function wake() {
if (!box) return;
box.classList.remove('tp-idle');
if (idleT) { clearTimeout(idleT); idleT = 0; }
if (fs) idleT = setTimeout(function () {
idleT = 0;
if (!fs) return;
if (bar && bar.matches && bar.matches(':hover')) { wake(); return; }
box.classList.add('tp-idle');
}, 3000);
}
function fsEl() {
return document.fullscreenElement || document.webkitFullscreenElement || null;
}
function setFs(on, mode) {
if (fs === on) return;
fs = on;
fsMode = on ? mode : '';
box.classList.toggle('tp-fs', on);
var fb = bar.querySelector('.tp-fsb');
fb.textContent = on ? '✕' : '⛶';
fb.title = on ? 'Выйти из полного экрана' : 'Во весь экран';
if (!on) {
box.classList.remove('tp-idle');
if (idleT) { clearTimeout(idleT); idleT = 0; }
}
sharpen();
paintBar();
wake();
}
function enterFs() {
if (fs || !box || box.hidden) return;
var r = box.requestFullscreen || box.webkitRequestFullscreen;
if (!r) { setFs(true, 'pseudo'); return; }
try {
var pr = r.call(box);
if (pr && pr.catch) pr.catch(function () { setFs(true, 'pseudo'); });
} catch (e) { setFs(true, 'pseudo'); }
}
function leaveFs() {
if (!fs) return;
if (fsMode === 'native') {
var x = document.exitFullscreen || document.webkitExitFullscreen;
try {
if (x && fsEl()) x.call(document);
else setFs(false);
} catch (e) { setFs(false); }
} else setFs(false);
}
function toggleFs() {
if (fs) leaveFs();
else enterFs();
}
function onFsChange() {
var f = fsEl();
if (f === box) { setFs(true, 'native'); return; }
if (f && vid && vid.contains(f)) {
try {
var r = box.requestFullscreen || box.webkitRequestFullscreen;
var pr = r.call(box);
if (pr && pr.catch) pr.catch(function () {});
} catch (e) {}
return;
}
if (fs && fsMode === 'native') setFs(false);
}
function btn(cls, txt, title, fn) {
var b = el('button', cls, txt);
b.type = 'button';
b.title = title;
b.addEventListener('click', function (e) { e.stopPropagation(); fn(); wake(); });
return b;
}
function buildBar() {
bar = el('div', 'tp-bar');
barPrev = btn('tp-b', '⏮', 'Предыдущий таймкод', function () { jump(-1); });
barLbl = el('div', 'tp-lbl');
barNext = btn('tp-b', '⏭', 'Следующий таймкод', function () { jump(1); });
var fsb = btn('tp-b tp-fsb', '⛶', 'Во весь экран', toggleFs);
var xb = btn('tp-b tp-x', '✕', 'Закрыть плеер', function () { stopAny(); box.hidden = true; });
bar.appendChild(barPrev);
bar.appendChild(barLbl);
bar.appendChild(barNext);
bar.appendChild(fsb);
bar.appendChild(xb);
box.appendChild(bar);
hot = el('div', 'tp-hot');
box.appendChild(hot);
['pointermove', 'pointerdown', 'touchstart'].forEach(function (n) { box.addEventListener(n, wake, { passive: true }); });
hot.addEventListener('pointerenter', wake);
var ob = btn('tp-b tp-fsopen', '⛶', 'Во весь экран (с переключением таймкодов)', enterFs);
box.appendChild(ob);
if (window.MutationObserver) new MutationObserver(function () {
Array.prototype.forEach.call(vid.querySelectorAll('iframe'), function (f) {
if (f.getAttribute('data-tp-nofs')) return;
f.setAttribute('data-tp-nofs', '1');
f.removeAttribute('allowfullscreen');
f.setAttribute('allow', String(f.getAttribute('allow') || '').replace(/fullscreen\s*;?/g, '').replace(/^[\s;]+|[\s;]+$/g, ''));
});
}).observe(vid, { childList: true, subtree: true });
setInterval(function () { if (box && !box.hidden) paintBar(); }, 500);
paintBar();
}
document.addEventListener('fullscreenchange', onFsChange);
document.addEventListener('webkitfullscreenchange', onFsChange);
document.addEventListener('keydown', function (e) {
if (fs && fsMode === 'pseudo' && e.key === 'Escape') leaveFs();
});
function stick() {
if (!host) return;
var top = '';
var n = document.getElementById('nav-inner');
if (n && document.documentElement.getAttribute('data-mode') === 'phone') {
var s = document.querySelector('#nav .dev-strip');
top = Math.floor(Math.max(n.getBoundingClientRect().bottom, s ? s.getBoundingClientRect().bottom : 0)) + 'px';
}
if (host.style.top !== top) host.style.top = top;
}
function mount(h) {
host = h;
if (!host) return;
build();
host.appendChild(box);
box.hidden = true;
window.addEventListener('scroll', stick, { passive: true });
window.addEventListener('resize', stick);
setInterval(stick, 250);
if (window.ResizeObserver) new ResizeObserver(sharpen).observe(vid);
}
document.addEventListener('click', function (e) {
if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
var a = e.target.closest ? e.target.closest('a[data-yt]') : null;
if (!a) return;
grab(a);
if (play(a.getAttribute('href'))) e.preventDefault();
});
window.TP = { stop: function () { leaveFs(); stopAny(); if (box) box.hidden = true; }, enabled: function () { return enabled; }, mount: mount, switchEl: switchEl, play: play, parse: parse, ext: ext, fmt: fmt, mirrors: setMirrors, resolve: resolve, now: nowT };
})();