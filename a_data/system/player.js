(function () {
var KEY = 'tp-inline', enabled = true, host = null, box, vid, slot, seq = 0, tok = 0;
var lastJump = null;
var vkDirty = false, vkDur = 0;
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
var on = big > w;
f.style.width = on ? big + 'px' : '';
f.style.height = on ? Math.round(big * 9 / 16) + 'px' : '';
f.style.transformOrigin = on ? '0 0' : '';
f.style.transform = on ? 'scale(' + (w / big) + ')' : '';
}
function fmt(s, len) {
s = Math.max(0, Math.floor(s || 0));
var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
var p = function (n) { return (n < 10 ? '0' : '') + n; };
var top = Math.max(s, Math.floor(len || 0));
if (top >= 3600) {
var th = String(Math.floor(top / 3600)).length;
return String(h).padStart(th, '0') + ':' + p(m) + ':' + p(r);
}
return (top >= 600 ? p(m) : m) + ':' + p(r);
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
vkp = null; vkReady = false; vkWant = null; vkDirty = false; vkDur = 0;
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
}
function yt(p) {
if (cur && cur.k === 'yt' && ytp) {
if (!ytReady) { ytWant = p; return; }
if (cur.id === p.id) {
var vd = null;
try { vd = ytp.getVideoData(); } catch (e) {}
if (vd && vd.video_id && vd.video_id !== p.id) { ytp.loadVideoById({ videoId: p.id, startSeconds: p.t }); return; }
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
},
onStateChange: function (e) {
if (e.data === 0 && cur && cur.k === 'yt') e.target.cueVideoById(cur.id);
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
twp.addEventListener(Twitch.Player.ENDED, function () { twp.pause(); });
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
var vkMute = false;
function readMute() {
try { if (vkp) vkMute = !!vkp.isMuted() || vkp.getVolume() === 0; } catch (e) {}
}
function vkLen() {
try {
if (vkp && typeof vkp.getDuration === 'function') {
var d = Number(vkp.getDuration());
return isFinite(d) && d > 0 ? d : 0;
}
} catch (e) {}
return 0;
}
function keepLen() {
if (!vkDur && !vkDirty) vkDur = vkLen();
}
function vkSrc(p) {
return 'https://vk.ru/video_ext.php?oid=' + p.oid + '&id=' + p.id + '&hd=4&js_api=1&autoplay=1&muted=' + (vkMute ? 1 : 0) + (p.hash ? '&hash=' + p.hash : '') + (p.t > 0 ? '&t=' + hms(p.t) : '');
}
function vkReload(p) {
if (vkReady) readMute();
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
keepLen();
if (vkWant) { var w = vkWant; vkWant = null; vk(w); }
};
try {
vkp = VK.VideoPlayer(f);
vkp.on('inited', function () { if (vkReady) vkDirty = true; else flush(); });
var early = false, late = false, watch = false;
var apply = function () {
if (cur !== mine || !vkp) return;
try {
if (vkMute) vkp.mute();
else {
vkp.unmute();
if (vkp.getVolume() === 0) vkp.setVolume(1);
}
} catch (e) {}
};
var note = function () { if (watch && cur === mine) readMute(); };
vkp.on('inited', function () { if (!early) { early = true; apply(); } });
vkp.on('started', function () {
keepLen();
if (late) return;
late = true;
apply();
setTimeout(function () { watch = true; }, 1500);
});
vkp.on('ended', function () {
if (cur === mine) f.src = vkSrc(mine).replace('&autoplay=1', '&autoplay=0').replace(/&t=[^&]*/, '');
});
vkp.on('volumechange', note);
vkp.on('timeupdate', note);
vkp.on('timeupdate', keepLen);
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
if (vkDirty && !(vkDur && Math.abs(vkLen() - vkDur) < 2)) { vkReload(p); return; }
vkDirty = false;
try { var fa = document.activeElement; if (fa && fa.tagName === 'IFRAME') fa.blur(); } catch (e) {}
try { vkp.seek(p.t); vkp.play(); } catch (e) { vkReload(p); }
return;
}
vkReload(p);
}
function stopAny() {
if (!cur) return;
if (cur.k === 'yt') { if (ytReady) { try { ytp.pauseVideo(); } catch (e) {} } else reset(); }
else if (cur.k === 'tw') { if (twReady) { try { twp.pause(); } catch (e) {} } else reset(); }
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
if (!v) stopAny();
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
function nowT() {
try {
if (cur && cur.k === 'yt' && ytReady && ytp) return ytp.getCurrentTime() || 0;
if (cur && cur.k === 'tw' && twReady && twp) return twp.getCurrentTime() || 0;
if (cur && cur.k === 'vk' && vkReady && vkp && typeof vkp.getCurrentTime === 'function') return vkp.getCurrentTime() || 0;
} catch (e) {}
return lastJump ? lastJump.t : 0;
}
function addClose() {
var bar = el('div', 'tp-bar');
var x = el('button', 'tp-b', '✕');
x.type = 'button';
x.title = 'Закрыть плеер';
x.addEventListener('click', function () { stopAny(); box.hidden = true; });
bar.appendChild(x);
box.appendChild(bar);
}
function stick() {
if (!host || host.classList.contains('gp-float')) return;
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
if (host.hasAttribute('data-switch')) {
try { enabled = localStorage.getItem(KEY) !== '0'; } catch (e) {}
paint();
}
build();
if (host.id === 'tp-host') addClose();
host.appendChild(box);
box.hidden = true;
window.addEventListener('scroll', stick, { passive: true });
window.addEventListener('resize', stick);
setInterval(stick, 250);
if (window.ResizeObserver) new ResizeObserver(sharpen).observe(vid);
}
window.addEventListener('blur', function () {
setTimeout(function () {
var a = document.activeElement;
if (cur && cur.k === 'vk' && a && a.tagName === 'IFRAME' && vid && vid.contains(a)) vkDirty = true;
}, 0);
});
document.addEventListener('click', function (e) {
if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
var a = e.target.closest ? e.target.closest('a[data-yt]') : null;
if (!a) return;
var p = resolve(a.getAttribute('href'));
if (p) lastJump = { t: p.t || 0 };
if (play(a.getAttribute('href'))) e.preventDefault();
});
document.addEventListener('visibilitychange', function () {
var a = document.activeElement;
if (document.hidden && (document.documentElement.getAttribute('data-mode') === 'phone' || (a && a.tagName === 'IFRAME' && vid && vid.contains(a)))) stopAny();
});
document.addEventListener('click', function (e) {
if (e.defaultPrevented) return;
var a = e.target.closest ? e.target.closest('a[href]') : null;
if (a && (parse(a.href) || ext(a.href))) stopAny();
});
window.TP = { stop: function () { tok++; stopAny(); if (box) box.hidden = true; }, enabled: function () { return enabled; }, mount: mount, switchEl: switchEl, play: play, parse: parse, ext: ext, fmt: fmt, mirrors: setMirrors, resolve: resolve, now: nowT };
})();