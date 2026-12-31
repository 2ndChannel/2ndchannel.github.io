(function() {
if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|.+\.local)$/.test(location.hostname) || location.protocol === 'file:') return;
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
ym(108755980, "init", { clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:true });
var clarityId = "ВСТАВЬТЕ_ID";
if (clarityId !== "ВСТАВЬТЕ_ID") {
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",clarityId);
}
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","ze7yswuyd9");
var ga = document.createElement('script');
ga.async = true;
ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-GQ6ZY3PPVJ';
document.head.appendChild(ga);
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-GQ6ZY3PPVJ');
})();
function openImg(src){
const fs = document.getElementById("fs");
if(fs) { fs.style.display = "flex"; const img = fs.querySelector("img"); if(img) img.src = src; }
}
function closeImg(){
const fs = document.getElementById("fs");
if(fs) fs.style.display = "none";
}
function loadLive(relPath) {
const at = v => new Date(v + '+04:00');
let cached;
try { const raw = localStorage.getItem('liveStrip'); if (raw) cached = JSON.parse(raw); } catch (e) {}
const alive = n => {
if (!n) return null;
const end = n.until ? at(n.until) : n.liveHours ? new Date(at(n.event).getTime() + n.liveHours * 36e5) : null;
return end && end <= Date.now() ? null : n;
};
if (cached) cached = alive(cached);
const fresh = fetch(relPath + 'a_data/news/news.json', { cache: 'no-cache' }).then(r => r.json()).then(news => {
const pub = news.filter(n => n.stream && n.event && (!n.date || at(n.date) <= Date.now())).sort((x, y) => at(y.event) - at(x.event) || at(y.date || y.event) - at(x.date || x.event));
const now = Date.now();
const onAir = n => alive(n) && !n.stream.ended && !n.stream.off && at(n.event) <= now && now < at(n.event).getTime() + (n.stream.hours || 4) * 36e5;
const top = pub.find(onAir) || pub.filter(n => at(n.event) > now && !n.stream.off && alive(n)).pop();
const item = top && pub.filter(n => n.event === top.event).find(alive) || null;
try { localStorage.setItem('liveStrip', JSON.stringify(item)); } catch (e) {}
return item;
}).catch(() => cached || null);
const first = cached !== undefined ? Promise.resolve(cached) : Promise.race([fresh, new Promise(r => setTimeout(r, 1500, null))]);
return { first, fresh };
}
let liveTimer = 0;
let liveSize;
function showLive(navCont, item) {
const channels = { youtube: ['YouTube', 'https://www.youtube.com/@2ndChannel-Pirate'], vk: ['VK Live', 'https://live.vkvideo.ru/2ndchannel'], twitch: ['Twitch', 'https://www.twitch.tv/2ndchannelgo'] };
const at = v => new Date(v + '+04:00');
clearInterval(liveTimer);
if (liveSize) liveSize.disconnect();
document.documentElement.style.removeProperty('--sp');
document.documentElement.style.removeProperty('--spp');
const prev = navCont.querySelector('.live-strip');
if (prev) prev.remove();
if (!item || item.stream.off) return;
const s = item.stream;
const over = () => s.ended || Date.now() >= at(item.event).getTime() + (s.hours || 4) * 36e5;
if (over()) return;
const host = navCont.querySelector('.nav');
if (!host) return;
const make = (tag, cls, text) => { const el = document.createElement(tag); el.className = cls; if (text) el.textContent = text; return el; };
const link = (cls, url, text) => { const a = make('a', cls, text); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
const keys = Object.keys(channels).filter(k => k in s);
if (!keys.length) keys.push('youtube');
const url = k => s[k] || channels[k][1];
const strip = make('div', 'dev-strip live-strip');
const dot = make('span', 'live-dot');
const label = make('b', 'live-label');
const title = s.title || (item.text || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\{\w+\}/g, '');
const main = make('button', 'live-main');
main.type = 'button';
const titleBox = make('span', 'live-title');
const run = make('span', 'live-run');
const runText = make('span', 'live-text', title);
run.append(runText);
titleBox.append(run);
main.append(dot, label, titleBox);
if (window.ResizeObserver) {
const fit = new ResizeObserver(() => {
const over = runText.offsetWidth - run.clientWidth;
runText.style.setProperty('--shift', -over + 'px');
runText.style.animationDuration = Math.max(6, over / 25 + 3) + 's';
runText.classList.toggle('move', over > 1);
});
fit.observe(run);
fit.observe(runText);
}
strip.append(main);
const id = ((s.youtube || '').match(/(?:youtu\.be\/|v=|\/live\/)([\w-]{11})/) || [])[1];
const cover = s.cover || (id ? 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' : '');
const icons = { youtube: 'youtube', vk: 'vkvideolive', twitch: 'twitch' };
const card = make('div', 'live-card');
const plats = make('div', 'live-plats');
keys.forEach(k => {
const el = link('live-plat live-' + k, url(k));
const img = make('img', '');
img.src = '/home/' + icons[k] + '.png';
img.alt = '';
el.append(img, channels[k][0]);
plats.append(el);
});
const body = link('live-body', url(keys[0]));
if (cover) { const img = make('img', ''); img.src = cover; img.alt = ''; body.append(img); }
body.append(make('b', '', title));
if (s.desc) body.append(make('span', '', s.desc));
card.append(plats, body);
let hideT = 0;
const hide = () => card.classList.remove('show');
card.addEventListener('click', e => { if (card.classList.contains('titled') && !e.target.closest('.live-plat')) hide(); });
const show = (anchor, key) => {
clearTimeout(hideT);
if (anchor === main) body.removeAttribute('href');
else body.href = url(key);
plats.style.display = anchor === main ? '' : 'none';
card.className = 'live-card live-' + key + (anchor === main ? ' titled' : '') + ' show';
const box = strip.getBoundingClientRect();
const r = anchor.getBoundingClientRect();
const phone = box.width <= 480 || document.documentElement.dataset.mode === 'phone';
const left = phone ? (box.width - card.offsetWidth) / 2 : r.left + r.width / 2 - box.left - card.offsetWidth / 2;
card.style.left = Math.max(6, Math.min(box.width - card.offsetWidth - 6, left)) + 'px';
};
const hover = (el, key) => el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(el, key); });
keys.forEach(k => {
const btn = link('live-btn live-' + k, url(k), '');
const img = make('img', '');
img.src = '/home/' + icons[k] + '.png';
img.alt = channels[k][0];
btn.setAttribute('aria-label', channels[k][0]);
btn.append(img);
hover(btn, k);
strip.append(btn);
});
const shade = make('div', 'live-shade');
shade.addEventListener('click', hide);
strip.append(card, shade);
strip.addEventListener('pointerenter', () => clearTimeout(hideT));
strip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideT = setTimeout(hide, 200); });
main.addEventListener('click', () => {
if (card.classList.contains('show')) hide();
else show(main, keys[0]);
});
document.addEventListener('pointerdown', e => { if (!strip.contains(e.target)) hide(); });
const dev = host.querySelector('.dev-strip:not(.live-strip)');
host.insertBefore(strip, dev);
if (dev) {
liveSize = new ResizeObserver(() => {
const h = dev.offsetHeight;
strip.style.top = 'calc(100% + ' + (3 + h) + 'px)';
document.documentElement.style.setProperty('--sp', (28 + h) + 'px');
document.documentElement.style.setProperty('--spp', (25 + h) + 'px');
});
liveSize.observe(dev);
}
const two = n => String(n).padStart(2, '0');
const start = at(item.event);
const tick = () => {
if (over()) {
clearInterval(liveTimer);
if (liveSize) liveSize.disconnect();
strip.remove();
document.documentElement.style.removeProperty('--sp');
document.documentElement.style.removeProperty('--spp');
return;
}
const left = Math.ceil((start - Date.now()) / 1000);
const time = two(start.getHours()) + ':' + two(start.getMinutes());
let text;
if (left > 0) {
const d = Math.floor(left / 86400);
text = 'Стрим через ' + (d ? d + ' д ' : '') + two(Math.floor(left / 3600) % 24) + ':' + two(Math.floor(left / 60) % 60) + ':' + two(left % 60);
} else {
let to = 0;
const list = s.labels || [];
const cur = list.find(p => -left < (to += p.h) * 3600) || list[list.length - 1];
text = ((cur && cur.text) || 'Стрим начался в {time}').split('{time}').join(time);
}
label.textContent = text;
dot.classList.toggle('on', left <= 0);
dot.classList.toggle('soon', left > 0);
};
tick();
liveTimer = setInterval(tick, 1000);
}
async function loadNavbar() {
const navCont = document.getElementById('nav');
if (!navCont) return;
try {
const pth = window.location.pathname;
const secM = pth.match(/\/(games|streams|tnu4|wiki)\//);
const relPath = '/';
const live = loadLive(relPath);
const response = await fetch(relPath + 'a_data/system/nav.html');
const html = await response.text();
const item = await live.first;
navCont.innerHTML = html;
if (!secM || secM[1] !== 'tnu4') {
const devStrip = navCont.querySelector('.dev-strip');
if (devStrip) devStrip.remove();
}
showLive(navCont, item);
live.fresh.then(n => { if (JSON.stringify(n) !== JSON.stringify(item)) showLive(navCont, n); });
const navInner = document.getElementById('nav-inner');
const menuList = document.getElementById('menu-list');
const menuBtn = document.getElementById('menu-btn');
const menuTitle = document.getElementById('menuTitle');
const checkFitting = () => {
navInner.classList.remove('mobile-mode', 'tight', 'icons', 'short', 'all', 'snug');
endPeek();
const iconsFit = () => {
const over = () => menuList.scrollWidth > navInner.clientWidth - 16;
const wasCompact = navInner.classList.contains('compact');
navInner.classList.remove('compact');
navInner.classList.add('mobile-mode', 'icons');
const tryFit = (from, to) => {
for (let fs = from; fs >= to; fs -= 0.5) {
navInner.style.setProperty('--nav-fs', fs + 'px');
if (!over()) return true;
}
return false;
};
const tryAll = () => {
navInner.classList.add('all');
if (tryFit(14, 12)) return true;
navInner.classList.remove('all');
return false;
};
const ok = tryAll() || tryFit(14, 9.5) || (navInner.classList.add('snug'), tryFit(11, 8.5));
if (wasCompact) navInner.classList.add('compact');
if (ok) return true;
navInner.classList.remove('icons', 'snug');
navInner.style.removeProperty('--nav-fs');
return false;
};
if (document.documentElement.dataset.mode === 'phone') {
if (!iconsFit()) navInner.classList.add('mobile-mode');
return;
}
const overflow = () => menuList.scrollWidth > navInner.clientWidth - 20;
if (!overflow()) return;
navInner.classList.add('tight');
if (!overflow()) return;
navInner.classList.remove('tight');
if (iconsFit()) return;
navInner.classList.add('mobile-mode');
};
let holdT = 0, held = false, peekFs = '', peeked = null, tip = null, startX = 0, startY = 0;
const endPeek = () => {
clearTimeout(holdT);
if (peeked) {
peeked.classList.remove('peek');
navInner.style.setProperty('--nav-fs', peekFs);
}
if (tip) tip.remove();
peeked = tip = null;
};
const peek = link => {
endPeek();
peeked = link;
const over = () => menuList.scrollWidth > navInner.clientWidth - 16;
link.classList.add('peek');
peekFs = navInner.style.getPropertyValue('--nav-fs');
for (let size = parseFloat(peekFs); size >= 10; size -= 0.5) {
navInner.style.setProperty('--nav-fs', size + 'px');
if (!over()) return;
}
navInner.style.setProperty('--nav-fs', peekFs);
link.classList.remove('peek');
tip = document.createElement('div');
tip.className = 'nav-tip';
tip.textContent = link.getAttribute('aria-label');
tip.style.borderColor = getComputedStyle(link).getPropertyValue('--btn-color');
document.body.appendChild(tip);
const r = link.getBoundingClientRect();
const max = document.documentElement.clientWidth - tip.offsetWidth - 6;
tip.style.left = Math.max(6, Math.min(max, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
tip.style.top = r.bottom + 8 + 'px';
};
menuList.addEventListener('touchstart', e => {
clearTimeout(holdT);
held = false;
const link = e.target.closest('a');
if (!link || link.classList.contains('active') || !navInner.classList.contains('icons') || navInner.classList.contains('all')) return;
startX = e.touches[0].clientX;
startY = e.touches[0].clientY;
holdT = setTimeout(() => {
held = true;
if (link !== peeked) peek(link);
}, 350);
}, { passive: true });
menuList.addEventListener('touchmove', e => {
if (!held && Math.hypot(e.touches[0].clientX - startX, e.touches[0].clientY - startY) > 10) clearTimeout(holdT);
}, { passive: true });
menuList.addEventListener('touchend', e => {
clearTimeout(holdT);
if (held && e.cancelable) e.preventDefault();
if (tip) endPeek();
});
menuList.addEventListener('touchcancel', () => {
clearTimeout(holdT);
if (tip) endPeek();
});
document.addEventListener('touchstart', e => {
if (!menuList.contains(e.target)) endPeek();
}, { passive: true });
menuList.addEventListener('contextmenu', e => {
if (navInner.classList.contains('icons') && !navInner.classList.contains('all')) e.preventDefault();
});
menuBtn.onclick = (e) => {
e.stopPropagation();
menuList.classList.toggle('active'); if (window.DatePicker) window.DatePicker.close();
};
document.addEventListener('click', () => {
menuList.classList.remove('active');
});
const links = document.querySelectorAll('.menu-links a');
const currentPath = window.location.pathname.replace(/\/$/, "").toLowerCase();
let foundActive = false;
links.forEach(link => {
const rawHref = link.getAttribute('href');
link.href = relPath + rawHref;
const linkPath = link.pathname.replace(/\/$/, "").toLowerCase();
const fullLabel = (link.querySelector('.ml-full') || link).textContent.trim();
link.title = fullLabel;
link.setAttribute('aria-label', fullLabel);
const btnColor = getComputedStyle(link).getPropertyValue('--btn-color').trim();
if (btnColor.includes('216, 164, 0') || btnColor.includes('#d8a400')) {
link.classList.add('is-yellow');
}
const isHome = (currentPath === "" || currentPath.endsWith("index.html")) &&
(rawHref === "./" || rawHref === "index.html");
const isCurrent = (currentPath === linkPath && rawHref !== "./") || (rawHref === "tnu4/" && currentPath.indexOf("/tnu4/") !== -1) ||
(rawHref === "streams/combined.html" && /\/(streams|games)(\/index\.html)?$/.test(currentPath));
if (isHome || isCurrent) {
link.classList.add('active');
foundActive = true;
if (menuTitle) menuTitle.textContent = fullLabel;
if (btnColor) {
navInner.style.setProperty('--active-color', btnColor);
document.documentElement.style.setProperty('--page-color', btnColor);
document.documentElement.style.setProperty('--page-ink', link.classList.contains('is-yellow') ? '#000' : '#fff');
document.documentElement.style.setProperty('--scrollbar-color', btnColor);
navInner.classList.add('color-loaded');
}
}
});
if (!foundActive) {
if (menuTitle) menuTitle.textContent = "Страница не найдена";
navInner.style.setProperty('--active-color', '#888888');
document.documentElement.style.setProperty('--scrollbar-color', '#888888');
navInner.classList.add('color-loaded');
}
checkFitting();
window.addEventListener('resize', checkFitting);
window.addEventListener('modechange', checkFitting);
window.addEventListener('load', checkFitting);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkFitting);
function playMenuIntro() {
const menuIcon = document.getElementById('menuIcon');
const items = Array.from(links);
const icons = items.map(a => a.querySelector('.menu-icon'));
const cur = items.findIndex(a => a.classList.contains('active'));
if (cur < 0 || !menuIcon || !icons[cur]) return;
const mk = svg => { const c = svg.cloneNode(true); c.classList.remove('menu-icon'); c.classList.add('mh-icon'); c.removeAttribute('width'); c.removeAttribute('height'); return c; };
menuIcon.innerHTML = '';
menuIcon.appendChild(mk(icons[cur]));
if (!navInner.classList.contains('mobile-mode') || navInner.classList.contains('icons')) return;
let reduce = false;
try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
let introShown = false;
try {
if (sessionStorage.getItem('menuIntroShown')) introShown = true;
else sessionStorage.setItem('menuIntroShown', '1');
} catch (e) {}
if (reduce || typeof menuBtn.animate !== 'function') return;
const frames = [];
for (let i = 0; i < icons.length; i++) frames.push(icons[(cur + i) % icons.length]);
const hamburger = menuBtn.querySelector('.hamburger-icon');
if (!hamburger) return;
const SIDES = ['l', 'r', 't', 'b'];
const SLIDE_MS = 140, INTRO_HOLD_MS = 200, IDLE_HOLD_MS = 1500, IDLE_MS = 8000, EASE = 'steps(6, end)';
const rest = 'translate(0px, 0px)';
const offset = side => {
const w = menuBtn.offsetWidth, h = menuBtn.offsetHeight;
return side === 'l' ? 'translate(' + (-w) + 'px, 0px)' : side === 'r' ? 'translate(' + w + 'px, 0px)' : side === 't' ? 'translate(0px, ' + (-h) + 'px)' : 'translate(0px, ' + h + 'px)';
};
const anySide = () => SIDES[Math.floor(Math.random() * SIDES.length)];
const otherSide = not => { const others = SIDES.filter(s => s !== not); return others[Math.floor(Math.random() * others.length)]; };
let stage = null, timer = null, idleTimer = null, anim = null;
const slide = (el, from, to, fill, cb) => {
if (anim) { anim.onfinish = null; anim.cancel(); }
anim = el.animate([{ transform: from }, { transform: to }], { duration: SLIDE_MS, easing: EASE, fill: fill });
anim.onfinish = cb;
};
const kill = () => {
clearTimeout(timer);
if (anim) { anim.onfinish = null; anim.cancel(); anim = null; }
if (stage) { stage.remove(); stage = null; }
hamburger.style.visibility = '';
};
const isMobile = () => navInner.classList.contains('mobile-mode') && !navInner.classList.contains('icons');
const scheduleIdle = () => {
clearTimeout(idleTimer);
idleTimer = setTimeout(() => {
if (!isMobile()) return;
const list = document.getElementById('menu-list');
if (document.hidden || (list && list.classList.contains('active'))) { scheduleIdle(); return; }
run([icons[cur]], IDLE_HOLD_MS);
}, IDLE_MS);
};
const run = (list, hold) => {
kill();
const play = (i, from) => {
stage = document.createElement('span');
stage.className = 'menu-anim';
menuBtn.appendChild(stage);
stage.appendChild(mk(list[i]));
slide(stage, offset(from), rest, 'backwards', () => {
timer = setTimeout(() => {
const out = anySide();
slide(stage, rest, offset(out), 'forwards', () => {
stage.remove();
stage = null;
if (i + 1 < list.length) play(i + 1, otherSide(out));
else back(otherSide(out));
});
}, hold);
});
};
const back = from => {
hamburger.style.visibility = '';
slide(hamburger, offset(from), rest, 'backwards', () => { anim = null; scheduleIdle(); });
};
const first = anySide();
slide(hamburger, rest, offset(first), 'forwards', () => {
hamburger.style.visibility = 'hidden';
play(0, otherSide(first));
});
};
menuBtn.addEventListener('pointerdown', () => { kill(); scheduleIdle(); });
window.addEventListener('modechange', () => {
kill();
clearTimeout(idleTimer);
if (isMobile()) scheduleIdle();
});
if (introShown) scheduleIdle();
else idleTimer = setTimeout(() => run(frames, INTRO_HOLD_MS), 400);
}
playMenuIntro();
const onNavScroll = () => {
const y = window.scrollY || document.documentElement.scrollTop;
if (y > 40) navInner.classList.add('compact');
else if (y < 10) navInner.classList.remove('compact');
};
window.addEventListener('scroll', onNavScroll, { passive: true });
onNavScroll();
if (typeof fixNumbers === 'function') fixNumbers();
} catch (err) {
console.error('Ошибка загрузки навигации:', err);
}
}
function fixNumbers() {
document.querySelectorAll('h1, h2, h3, .menu-links a .ml-full, .menu-links a .ml-short').forEach(el => {
if (window.getComputedStyle(el).fontFamily.toLowerCase().includes("machina") && !el.querySelector('.num-fix')) {
Array.from(el.childNodes).forEach(node => {
if (node.nodeType === Node.TEXT_NODE) {
const text = node.textContent;
if (/\d+/.test(text)) {
const span = document.createElement('span');
span.innerHTML = text.replace(/(\d+)/g, '<span class="num-fix">$1</span>');
el.replaceChild(span, node);
}
}
});
}
});
}
function setupToTop() {
  if (document.getElementById('to-top')) return;
  const b = document.createElement('button');
  b.id = 'to-top';
  b.type = 'button';
  b.title = 'Наверх';
  b.setAttribute('aria-label', 'Наверх');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  b.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(b);  const check = () => {
    const rule = typeof window.toTopRule === 'function' ? window.toTopRule() : null;
    const show = typeof rule === 'boolean' ? rule : (window.scrollY || document.documentElement.scrollTop) >= (/\/(tnu4|wiki)\//.test(location.pathname) ? 250 : window.innerHeight);
    b.classList.toggle('show', show);
  };
  window.refreshToTop = check;
  window.addEventListener('scroll', check, { passive: true });  window.addEventListener('resize', check);
  check();
  let idle = 0;
  const wake = () => {
    document.documentElement.classList.remove('fab-idle');
    clearTimeout(idle);
    idle = setTimeout(() => document.documentElement.classList.add('fab-idle'), 3000);
  };
  window.addEventListener('wheel', wake, { passive: true });
  window.addEventListener('touchmove', wake, { passive: true });
  window.addEventListener('keydown', wake);
  document.addEventListener('touchend', () => setTimeout(wake, 350), { passive: true });
  wake();
}
document.addEventListener("DOMContentLoaded", () => {loadNavbar(); fixNumbers(); setupToTop(); });
window.addEventListener("load", fixNumbers);

function escHtml(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
let internalHosts = ['2ndchannel.github.io', 'obsidianhr4-coder.github.io'];
fetch('/a_data/system/internal-sites.json', { cache: 'no-cache', optional: true }).then(r => r.ok ? r.json() : null).then(list => { if (Array.isArray(list)) internalHosts = list; }).catch(() => {});
function ownFile(u) {
  let x;
  try { x = new URL(u, location.href); } catch (e) { return false; }
  const hosts = [location.hostname, ...internalHosts];
  const ext = /\.([a-z0-9]{1,8})$/i.exec(x.pathname);
  return /^https?:$/.test(x.protocol) && hosts.includes(x.hostname) && !!ext && !/^(html?|php|json|xml|txt|pdf|png|jpe?g|gif|webp|svg|ico|mp3|mp4|webm)$/i.test(ext[1]);
}
document.addEventListener('click', e => {
  const a = e.target.closest ? e.target.closest('a[href]') : null;
  if (!a || !ownFile(a.href)) return;
  a.removeAttribute('target');
  a.setAttribute('download', '');
}, true);
function safeUrl(u) {
  return /^https?:\/\//i.test(u || "") ? escHtml(u) : "";
}
const MONTH_NAMES = { '01': 'Январь', '02': 'Февраль', '03': 'Март', '04': 'Апрель', '05': 'Май', '06': 'Июнь', '07': 'Июль', '08': 'Август', '09': 'Сентябрь', '10': 'Октябрь', '11': 'Ноябрь', '12': 'Декабрь' };
function fmtDate(iso) {
  const p = iso.split('-');  const mn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];  return mn[+p[1] - 1] + ' ' + (+p[2]) + ' \u2019' + p[0].slice(2);
}
function plural(n, a, b, c) {
  const m = Math.abs(n) % 100, d = m % 10;
  if (m > 10 && m < 20) return c;
  if (d > 1 && d < 5) return b;
  return d === 1 ? a : c;
}
function fillSelect(sel, values, first) {
  sel.innerHTML = '<option value="all">' + first + '</option>' + values.map(v => '<option value="' + escHtml(v) + '">' + escHtml(v) + '</option>').join('');
}


function setupStickyBar() {
const card = document.querySelector('.top-card');
if (!card || card._sticky) return;
card._sticky = true;
if (!card.classList.contains('wk-top')) window.toTopRule = () => stuck;
const anchor = document.createElement('div');
anchor.className = 'sticky-anchor';
card.parentNode.insertBefore(anchor, card);
let stuck = false, timer = null, barH = 56, preH = 0;
function update() {
const nav = document.getElementById('nav-inner');
const strip = nav ? nav.querySelector('.dev-strip') : null;
const load = document.getElementById('page-loading');
const nb = (nav ? Math.round((strip || nav).getBoundingClientRect().bottom) : 66) + (load && !(strip && strip.classList.contains('live-strip')) ? load.offsetHeight : 0);
document.documentElement.style.setProperty('--nav-h', nb + 'px');
const edge = stuck ? anchor.getBoundingClientRect().bottom - 4 : anchor.getBoundingClientRect().top + card.offsetHeight;
const want = edge <= nb + 2;
if (want === stuck) return;
stuck = want;
if (window.refreshToTop) setTimeout(window.refreshToTop, 0);
if (want) {  ['toggleFilters', 'toggleView', 'toggleMore'].forEach(id => { const b = document.getElementById(id); if (b && b.getAttribute('aria-expanded') === 'true') b.click(); });  const h1 = card.offsetHeight; anchor.style.height = (h1 + 4) + 'px'; if (preH > h1) window.scrollBy({ top: h1 - preH, behavior: 'instant' });
card.classList.add('stuck'); barH = card.offsetHeight;
const tb = document.getElementById('toggleFilters');
if (tb && tb.getAttribute('aria-expanded') === 'true') tb.click();
const vb = document.getElementById('toggleView');
if (vb && vb.getAttribute('aria-expanded') === 'true') vb.click();
} else {
const ghost = card.cloneNode(true);
ghost.removeAttribute('id');
const srcInputs = card.querySelectorAll('input'), dstInputs = ghost.querySelectorAll('input');
dstInputs.forEach((el, i) => { if (srcInputs[i]) el.value = srcInputs[i].value; });
ghost.classList.add('unstick');
ghost.setAttribute('aria-hidden', 'true');
ghost.inert = true;
card.after(ghost);
setTimeout(() => ghost.remove(), 260);
card.classList.remove('stuck');
anchor.style.height = '0';
}
}
function later() { update(); clearTimeout(timer); timer = setTimeout(update, 320); }
window.addEventListener('scroll', later, { passive: true });
window.addEventListener('resize', later);
update();
}
function collate(a, b) {
  const cls = s => {
    const c = String(s).trim().charAt(0);
    if (/[0-9]/.test(c)) return 1;
    if (/[A-Za-z]/.test(c)) return 2;
    if (/[А-Яа-яЁё]/.test(c)) return 3;
    return 0;
  };
  return cls(a) - cls(b) || String(a).localeCompare(String(b), 'ru', { numeric: true, sensitivity: 'base' });
}
function placeGroup(g) {
  const tg = g.querySelector('.plat-toggle'), box = g.querySelector('.plat-list'), panel = g.closest('.filters-panel');
  if (!tg || !box || !panel) return;
  box.style.top = Math.round(tg.getBoundingClientRect().bottom - panel.getBoundingClientRect().top - panel.clientTop + 4) + 'px';
}
function closeGroups() {
  document.querySelectorAll('.plat-group.open').forEach(g => {
    g.classList.remove('open');
    const b = g.querySelector('.plat-toggle');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
}
document.addEventListener('mousedown', e => { if (!e.target.closest('.plat-group, .panel-actions')) closeGroups(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeGroups(); });
window.addEventListener('resize', () => document.querySelectorAll('.plat-group.open').forEach(placeGroup));
function chipGroup(box, values, allBtn, noneBtn, labels) {
  box.innerHTML = values.map(v => '<label class="plat-chip"><input type="checkbox" class="plat-cb" value="' + escHtml(v) + '" checked>' + escHtml(labels && labels[v] ? labels[v] : v) + '</label>').join('');
  if (noneBtn) noneBtn.remove();
  if (allBtn) box.insertBefore(allBtn, box.firstChild);
  const boxes = () => [...box.querySelectorAll('.plat-cb')];
  const selected = () => new Set(boxes().filter(c => c.checked).map(c => c.value));
  const setAll = on => { boxes().forEach(c => c.checked = on); box.dispatchEvent(new Event('change', { bubbles: true })); };
  if (allBtn) allBtn.onclick = () => setAll(selected().size !== values.length);
  
  const group = box.parentNode;
  const title = group.querySelector('.plat-title');
  const tg = document.createElement('button');
  tg.type = 'button';
  tg.className = 'plat-toggle';
  tg.setAttribute('aria-expanded', 'false');
  tg.innerHTML = '<span class="plat-name"></span><span class="plat-n"></span>';
  tg.querySelector('.plat-name').textContent = title ? title.textContent : '';
  if (title) title.replaceWith(tg); else group.insertBefore(tg, group.firstChild);
  const count = () => {
    const n = selected().size, all = n === values.length;
    tg.querySelector('.plat-n').textContent = n + '/' + values.length;
    tg.classList.toggle('all', all);
    if (allBtn) allBtn.textContent = all ? 'Снять все' : 'Выделить все';
  };
  tg.onclick = () => {
    const willOpen = !group.classList.contains('open');
    document.querySelectorAll('.plat-group.open').forEach(g => {
      g.classList.remove('open');
      const b = g.querySelector('.plat-toggle');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
    if (willOpen) { group.classList.add('open'); tg.setAttribute('aria-expanded', 'true'); placeGroup(group); }
  };
  box.addEventListener('change', count);
  count();  const set = vals => { boxes().forEach(c => c.checked = vals.has(c.value)); box.dispatchEvent(new Event('change', { bubbles: true })); };
  return { el: box, selected, set, active: () => selected().size !== values.length, reset: () => { boxes().forEach(c => c.checked = true); count(); } };
}
function setDateRange(dates, kind, inputs) {
  const d = dates.filter(Boolean).map(x => x.slice(0, 10)).sort();
  if (!d.length) return;
  const dm = x => x.split('-').reverse().join('.');
  const first = { game: 'Самая ранняя игра была на стриме от ', pub: 'Самая давняя публикация от ' }[kind] || 'Самый ранний стрим был ';
  const last = { game: 'Самая поздняя игра была на стриме от ', pub: 'Самая новая публикация от ' }[kind] || 'Самый поздний стрим был ';
  (inputs || ['f-date-start', 'f-date-end'].map(id => document.getElementById(id))).forEach(el => {
    if (!el) return;
    el.dataset.min = d[0];
    el.dataset.max = d[d.length - 1];
    el.dataset.minMsg = first + dm(d[0]) + '.' + (kind === 'pub' ? '' : '\nЭфиры после бана прежнего канала.');
    el.dataset.maxMsg = last + dm(d[d.length - 1]) + '.';
  });
}
document.addEventListener('click', e => {
  const t = e.target;
  if (!t || !t.closest || t.closest('.top-card, .dp-popup, .cs-popup, #nav')) return;  ['toggleFilters', 'toggleView', 'toggleMore'].forEach(id => { const b = document.getElementById(id); if (b && b.getAttribute('aria-expanded') === 'true') b.click(); });
});
function setupFilters(render, defaults, extra) {
  const $ = id => document.getElementById(id);
  const panel = $('filters'), btn = $('toggleFilters'), cnt = $('fcount');  const ids = Object.keys(defaults);
  const extras = !extra ? [] : (Array.isArray(extra) ? extra : [extra]);
  if (window.CustomSelect) document.querySelectorAll('#filters select').forEach(el => window.CustomSelect.attach(el));
  if (window.DatePicker) document.querySelectorAll('#filters input[data-datepicker]').forEach(el => window.DatePicker.attach(el));
  function updateCount() {
    const n = ids.filter(id => $(id).value !== defaults[id]).length + extras.filter(x => x.active()).length;
    cnt.textContent = n ? n : '';
  }  const deferred = panel.id === 'filters';
  const boxes = () => [...panel.querySelectorAll('input.plat-cb')];  const snapshot = () => ({ values: ids.map(id => $(id).value), checks: boxes().map(c => c.checked), extra: extras.map(x => x.state ? x.state() : null) });
  let before = null;
  const changed = () => { updateCount(); if (!deferred || panel.hasAttribute('hidden')) render(); };
  const toDefaults = () => {
    ids.forEach(id => $(id).value = defaults[id]);
    extras.forEach(x => x.reset());
  };
  btn.onclick = () => {
    closeGroups();
    const open = panel.hasAttribute('hidden');
    if (open) {
      panel.removeAttribute('hidden');
      before = snapshot();
    } else {
      panel.setAttribute('hidden', '');
      if (deferred && before && JSON.stringify(snapshot()) !== JSON.stringify(before)) render();
      before = null;
    }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  document.querySelectorAll('#filters select, #filters input:not(.plat-cb)').forEach(el => el.addEventListener('change', changed));
  extras.forEach(x => x.el.addEventListener('change', changed));
  setupStickyBar();
  const acceptBtn = $('acceptFilters'); if (acceptBtn) acceptBtn.onclick = () => { if (!panel.hasAttribute('hidden')) btn.click(); };
  $('f-search').addEventListener('input', () => { if (deferred && !panel.hasAttribute('hidden')) btn.click(); render(); });
  $('resetFilters').onclick = () => {
    if (deferred && before) {
      ids.forEach((id, i) => $(id).value = before.values[i]);      boxes().forEach((c, i) => c.checked = before.checks[i]);
      extras.forEach((x, i) => { if (x.restore) x.restore(before.extra[i]); });
      extras.forEach(x => x.el.dispatchEvent(new Event('change', { bubbles: true })));
      return;
    }
    $('f-search').value = '';
    toDefaults();
    updateCount(); render();
  };
  const defBtn = $('defaultFilters'); if (defBtn) defBtn.onclick = () => { toDefaults(); changed(); };
  updateCount(); render();
}

const PORTRAIT_DIR = '../a_data/system/portraits/';
const PORTRAIT_FILES = {
  'Blood_Man': 'Blood_man',
  'Emerald Weapon': 'Emerald Weapon',
  'Lev Zion': 'Lev Zion',
  'VIKnick': 'VIKnick',
  'Артур': 'Артур',
  'Жыкенден': 'Жыкенден',
  'Игорь': 'Игорь Дрыгин',
  'Максим': 'Максим',
  'Гришац': 'Пашо Гришац',
  'Про Игрок': 'Про Игрок',
  'Рафаэль': 'Рафаэль'
};
const PORTRAIT_LABELS = { 'Игорь': 'Игорь Дрыгин', 'Гришац': 'Пашо Гришац' };
function personLabel(p) {
  return PORTRAIT_LABELS[p] || p;
}
function personHtml(p, role, kind) {
  const label = personLabel(p);
  const file = PORTRAIT_FILES[p] || 'Неизвестно';
  return '<span class="person" tabindex="0" data-person="' + escHtml(p) + '" data-kind="' + kind + '" data-tip="' + escHtml(label + ' — ' + role) + '"><img src="' + PORTRAIT_DIR + encodeURIComponent(file) + '.png" alt="' + escHtml(label) + '" width="34" height="50" loading="lazy" draggable="false"></span>';
}
const STREAM_TYPES = { game: ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="6.5" r="3.5"/><path d="M12 10v5"/><rect x="3.5" y="15" width="17" height="5.5" rx="2"/><path d="M8 17.8h.01M16 17.8h.01"/></svg>', 'Игровой стрим'], movie: ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3.6 7.4 19.2 4l.9 4.1L4.6 11.4z"/><path d="M7.5 10.8l2.1-4.5M12.5 9.7l2.1-4.5"/></svg>', 'Кинопросмотр'], dev: ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>', 'Программирование'], design: ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/><path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"/></svg>', 'Работа над оформлением'] };
function streamTypesHtml(s) {
  const list = s.types && s.types.length ? s.types : ['game'];
  return '<span class="stream-types">' + list.filter(k => STREAM_TYPES[k]).map(k => '<span class="st st-' + k + '" title="' + STREAM_TYPES[k][1] + '">' + STREAM_TYPES[k][0] + '</span>').join('') + '</span>';
}
function peopleHtml(s, v) {
  const mk = (list, role, kind) => list.filter(p => v.raf || p !== 'Рафаэль').map(p => personHtml(p, role, kind)).join('');
  if (!v.frame && !v.voice) return '';
  return '<div class="stream-people">' + (v.frame ? '<div class="people-group people-frame">' + mk(s._frame, 'в кадре', 'frame') + '</div>' : '') +
    (v.voice ? '<div class="people-group people-voice">' + mk(s._voice, 'в голосе', 'voice') + '</div>' : '') + '</div>';
}
function splitLines(list) {
  const items = list.map(t => {
    const chars = t.textContent.trim().match(/\S\s*/g) || [];
    t.textContent = '';
    const sp = chars.map(c => {
      const s = document.createElement('span');
      s.textContent = c;
      t.appendChild(s);
      return s;
    });
    return { t: t, sp: sp };
  });
  const result = items.map(it => {
    const lines = [];
    let top = null;
    it.sp.forEach(s => {
      const y = s.offsetTop;
      if (top === null || Math.abs(y - top) > 3) { lines.push([]); top = y; }
      lines[lines.length - 1].push(s.textContent);
    });
    return { t: it.t, lines: lines };
  });
  result.forEach(r => {
    r.t.textContent = '';
    r.lines.forEach((l, i) => {
      const d = document.createElement('span');
      d.className = 'tl ' + (i === 0 ? 'tl-first' : i === r.lines.length - 1 ? 'tl-last' : 'tl-mid');
      d.textContent = l.join('').trim();
      r.t.appendChild(d);
    });
  });
}
function lineStreamTitles() {
  const titles = Array.from(document.querySelectorAll('#streams-list .stream-title, #games .stream-header h3 a[data-sid]'));
  titles.forEach(t => {
    if (t.dataset.t === undefined) t.dataset.t = t.textContent;
    t.classList.remove('lined');
    t.textContent = t.dataset.t;
  });
  if (document.documentElement.dataset.mode !== 'phone') return;
  splitLines(titles);
  titles.forEach(t => t.classList.add('lined'));
}
(function () {
  let lastW = window.innerWidth, timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(lineStreamTitles, 150);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lineStreamTitles);
  window.addEventListener('modechange', lineStreamTitles);
})();
function lineSplitOne(t) {
  if (t) splitLines([t]);
}
function youtubeId(u) {
  const m = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(u || '');
  return m ? m[1] : '';
}
const VK_LOGO = '/home/vkvideolive.png';
const TW_LOGO = '/home/twitch.png';
const vkName = u => /^https?:\/\/live\.vkvideo\.ru\//i.test(u || '') ? 'VK Live' : 'VK';
const vkLogo = u => vkName(u) === 'VK Live' ? VK_LOGO : '/home/vk.png';
function streamLinks(s) {
  const out = [];
  const add = (k, name, url, cover, duration) => {
    if (/^https?:\/\//i.test(url || '') && !out.some(o => o.url === url)) out.push({ k: k, name: name, url: url, cover: cover, duration: duration || '' });
  };
  const isVk = u => { try { return /(^|\.)(vk\.com|vk\.ru|vkvideo\.ru)$/.test(new URL(u).hostname); } catch (e) { return false; } };
  const isTw = u => { try { return /(^|\.)twitch\.tv$/.test(new URL(u).hostname); } catch (e) { return false; } };
  const id = youtubeId(s.link);
  const ytCover = id ? (s.cover || 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg') : (s.cover || '');
  if (id) add('yt', 'YouTube', s.link, ytCover, s.duration);
  else if (isVk(s.link)) add('vk', vkName(s.link), s.link, s.vkCover || s.cover || vkLogo(s.link), s.duration);
  else if (isTw(s.link)) add('tw', 'Twitch', s.link, s.twCover || s.cover || TW_LOGO, s.duration);
  else add('other', s.channel || 'Ссылка', s.link, s.cover || '', s.duration);
  if (s.vk) add('vk', vkName(s.vk), s.vk, s.vkCover || ytCover || vkLogo(s.vk), s.vkDuration);
  if (s.twitch) add('tw', 'Twitch', s.twitch, s.twCover || ytCover || TW_LOGO, s.twDuration || s.duration);
  (Array.isArray(s.more) ? s.more : []).forEach(m => {
    const u = m && m.url;
    if (isVk(u)) add('vk', vkName(u), u, s.vkCover || ytCover || vkLogo(u), m.duration);
    else if (isTw(u)) add('tw', 'Twitch', u, s.twCover || ytCover || TW_LOGO, m.duration);
    else if (youtubeId(u)) add('yt', 'YouTube', u, ytCover, m.duration);
    else add('other', s.channel || 'Ссылка', u, ytCover || '', m.duration);
  });
  return out;
}
function streamCover(s) {
  const l = streamLinks(s)[0];
  return l ? l.cover : (s.cover || '');
}
const BOOK_ICON = '<svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2"/><path d="M5 8h4M5 12h4M5 18h12M5 22h8"/><path class="bm" d="M11.5 1.5h6v13l-3-3-3 3z"/></svg>';
const splitPeople = v => (v || '').split(',').map(x => x.trim()).filter(Boolean).map(x => x.toLowerCase() === 'blood_man' ? 'Blood_Man' : x);
const loadTopics = () => fetch('/wiki/topics.json').then(r => r.ok ? r.json() : []).catch(() => []);
const topicsFor = (topics, sid) => topics.filter(t => (t.streams || []).some(x => x.id === sid));
const wikiHref = (sid, t) => '/wiki/?s=' + encodeURIComponent(sid) + '#' + encodeURIComponent(t.id);
const wikiRibs = (topics, sid) => topicsFor(topics, sid).map(t => '<a class="wiki-rib" href="' + wikiHref(sid, t) + '" title="Публикация в Вики: ' + escHtml(t.title) + '" aria-label="Публикация в Вики: ' + escHtml(t.title) + '">' + BOOK_ICON + '</a>').join('');
function setupStreamPreview(box, all, opt) {
  const getView = opt.view, rowSel = opt.row || '.stream-row', linkSel = opt.link || 'a.stream-title';  const canHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);
  const byId = new Map(all.map(s => [s.id, s]));
  const card = document.createElement('a');
  card.className = 'stream-preview';
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  document.body.appendChild(card);  let showT = 0, hideT = 0, current = '', mx = null, lastPtr = canHover ? 'mouse' : 'touch', shownY = 0;
  const hide = () => {
    clearTimeout(showT);
    clearTimeout(hideT);
    card.classList.remove('show');
    current = '';
  };  const place = (anchor, px) => {
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const nav = document.getElementById('nav-inner');
    const strip = nav ? nav.querySelector('.dev-strip') : null;
    const topLimit = (nav ? Math.round((strip || nav).getBoundingClientRect().bottom) : 66) + 8;    const bottomLimit = window.innerHeight - (canHover ? 36 : 8);    if (lastPtr === 'mouse' && px != null) {
      const gap = 48, right = px + gap + w <= window.innerWidth - 8;
      if (right || px - gap - w >= 8) {
        const row = (anchor.closest(rowSel) || anchor).getBoundingClientRect();
        card.style.left = (right ? px + gap : px - gap - w) + 'px';
        card.style.top = Math.max(topLimit, Math.min((row.top + row.bottom) / 2 - 24, bottomLimit - h)) + 'px';
        return;
      }
    }
    const left = Math.min(Math.max(8, px == null ? r.left : px - 16), window.innerWidth - w - 8);
    let top = r.bottom + 6;
    if (top + h > bottomLimit) {
      const above = r.top - h - 6;
      top = above >= topLimit ? above : Math.max(topLimit, bottomLimit - h);
    }
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  };
  const show = anchor => {    const s = byId.get(anchor.dataset.sid);
    if (s && opt.isOpen && opt.isOpen(s.id)) return;
    if (s) { [...card.classList].filter(c => c === 'mc' || c.startsWith('mc-')).forEach(c => card.classList.remove(c)); if (opt.tint !== false) card.classList.add('mc', 'mc-' + s.date.slice(5, 7)); }    if (!s) return;
    if (lastPtr === 'mouse' && document.querySelector('.game-pop:not([hidden])')) return;
    const cover = streamCover(s);
    
    const info = [];
    info.push(streamTypesHtml(s));
    const plats = streamLinks(s).map(l => l.name); if (s.channel && !plats.includes(s.channel)) plats.unshift(s.channel); if (plats.length && streamLinks(s).length < 2) info.push(escHtml(plats.join(' + ')));    info.push(fmtDate(s.date));
    const infoBase = info.slice(); const durInfo = d => d ? ['⏱ ' + escHtml(d)] : []; info.push(...durInfo((streamLinks(s)[0] || {}).duration));
    const names = list => list.map(personLabel).join(', ');
    const links = (opt.links || streamLinks)(s); card.href = links[0] ? links[0].url : '#';
    const tabsHtml = links.length > 1 ? '<div class="sp-tabs">' + links.map((l, i) => '<span class="sp-tab sp-tab-' + l.k + (l.name === 'VK Live' ? ' sp-tab-vklive' : '') + (i ? '' : ' on') + '" data-i="' + i + '" title="Показать: ' + escHtml(l.name) + '"><img class="sp-ico" src="' + (l.name === 'VK Live' ? VK_LOGO : '/home/' + ({ yt: 'youtube', tw: 'twitch' }[l.k] || 'vk') + '.png') + '" alt="">' + escHtml(l.name) + '</span>').join('') + '</div>' : '';
    card.innerHTML = tabsHtml + '<div class="sp-thumb' + (/^\/home\//.test(cover) ? ' sp-logo' : '') + '"' + (cover ? '' : ' style="display:none"') + '><img src="' + escHtml(cover) + '" alt="" draggable="false">' +
      (links[0] && links[0].duration ? '<span class="sp-dur">' + escHtml(links[0].duration) + '</span>' : '') + '</div>' +
      '<div class="sp-title">' + escHtml(s.title) + '</div>' +
      '<div class="sp-meta">' + info.join(' • ') + '</div>' +      ((!getView || getView().frame) && splitPeople(s.frame).length ? '<div class="sp-people"><b class="sp-frame">В кадре:</b> <i>' + escHtml(names(splitPeople(s.frame))) + '</i></div>' : '') +      ((!getView || getView().voice) && splitPeople(s.voice).length ? '<div class="sp-people"><b class="sp-voice">В голосе:</b> <i>' + escHtml(names(splitPeople(s.voice))) + '</i></div>' : '') + topicsFor(opt.topics, s.id).map(t => '<span class="sp-wiki" data-href="' + wikiHref(s.id, t) + '"><span class="wiki-rib">' + BOOK_ICON + '</span><span><b>Есть публикация в Вики</b><i>' + escHtml(t.title) + '</i></span></span>').join('');    lineSplitOne(card.querySelector('.sp-title'));
    const img = card.querySelector('img');
    img.addEventListener('error', () => { if (img.parentNode) img.parentNode.remove(); });
    const bindImg = () => { const im = card.querySelector('.sp-thumb img'); if (im) im.addEventListener('error', () => { if (im.parentNode) im.parentNode.remove(); }); };
    card._links = links;
    card._select = i => {
      const l = links[i];
      if (!l) return;
      card.href = l.url; card.querySelector('.sp-meta').innerHTML = infoBase.concat(durInfo(l.duration)).join(' • ');
      card.querySelectorAll('.sp-tab').forEach(t => t.classList.toggle('on', +t.dataset.i === i));
      const html = '<div class="sp-thumb' + (/^\/home\//.test(l.cover) ? ' sp-logo' : '') + '"' + (l.cover ? '' : ' style="display:none"') + '><img src="' + escHtml(l.cover) + '" alt="" draggable="false">' + (l.duration ? '<span class="sp-dur">' + escHtml(l.duration) + '</span>' : '') + '</div>';
      const th = card.querySelector('.sp-thumb');
      if (th) th.outerHTML = html; else card.querySelector('.sp-tabs').insertAdjacentHTML('afterend', html);      bindImg();
    };
    card._mark = () => card.querySelectorAll('.sp-tab').forEach(t => t.classList.toggle('dim', !!opt.sw && TP.enabled() && !opt.canPlay(links[+t.dataset.i])));
    if (opt.sw) {
      card.appendChild(opt.sw);
      card._mark();
      const first = links.findIndex(opt.canPlay);
      if (TP.enabled() && first > 0 && !opt.canPlay(links[0])) card._select(first);
    }
    place(anchor, mx);    current = anchor.dataset.sid;
    shownY = window.scrollY || 0;
    card.classList.add('show');
  };  box.addEventListener('mousemove', e => { mx = e.clientX; }); box.addEventListener('mouseover', e => { mx = e.clientX;    if (!canHover || lastPtr !== 'mouse') return;
    const a = hostOf(e.target);    if (!a) return;    clearTimeout(hideT);
    const visible = card.classList.contains('show');
    if (visible && current === a.dataset.sid) return;
    clearTimeout(showT);
    showT = setTimeout(() => show(a), visible ? 60 : 250);
  });  box.addEventListener('mouseout', e => {    if (!canHover || lastPtr !== 'mouse') return;
    const a = hostOf(e.target);
    if (!a) return;
    const rt = e.relatedTarget;
    if (rt && ((a.closest(rowSel).contains(rt) && !(rt.closest && rt.closest('.person, .wiki-rib'))) || card.contains(rt))) return;
    clearTimeout(showT);
    hideT = setTimeout(hide, 150);
  });  const hostOf = t => { if (!t || !t.closest || t.closest('.person, ' + rowSel + ' .wiki-rib')) return null; const row = t.closest(rowSel); return row && box.contains(row) ? row.querySelector(linkSel) : null; };  box.addEventListener('touchstart', e => {
    const a = e.target.closest ? e.target.closest(linkSel) : null;
    if (a && box.contains(a) && e.touches.length === 1) mx = e.touches[0].clientX;
  }, { passive: true });
  box.addEventListener('contextmenu', e => {
    if (!canHover && e.target.closest && e.target.closest(linkSel)) e.preventDefault();
  });  document.addEventListener('pointerdown', e => { if (e.pointerType) lastPtr = e.pointerType; }, true);
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') lastPtr = 'mouse'; }, true);
  document.addEventListener('touchstart', e => {
    const t = e.target;
    if (card.contains(t) || (t.closest && t.closest(rowSel) && !t.closest('.person'))) return;
    hide();
  }, { passive: true });  box.addEventListener('click', () => { if (lastPtr === 'mouse') hide(); }, true);  if (opt.sw) opt.sw.addEventListener('click', () => card._mark && card._mark());
  card.addEventListener('mouseenter', () => clearTimeout(hideT));
  card.addEventListener('mouseleave', () => { if (lastPtr === 'mouse') hideT = setTimeout(hide, 150); });  window.addEventListener('scroll', () => {
    if (lastPtr !== 'mouse' && card.classList.contains('show') && Math.abs((window.scrollY || 0) - shownY) < 24) return;
    hide();
  }, { passive: true });
  document.addEventListener('input', hide);
  document.addEventListener('click', hide);  box.addEventListener('click', e => {
    const a = e.target.closest ? e.target.closest(linkSel) : null;
    if (!a || !box.contains(a) || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const s = byId.get(a.dataset.sid);
    if (!s) return;
    if (opt.play && opt.play(s.id)) { e.stopPropagation(); e.preventDefault(); hide(); return; }
    if (lastPtr === 'mouse') return;
    const shownHere = card.classList.contains('show') && current === a.dataset.sid;
    e.stopPropagation();
    e.preventDefault();
    if (!shownHere) { show(a); return; }
    const url = card.href;
    hide();
    window.open(url, '_blank', 'noopener,noreferrer');
  }, true);  card.addEventListener('mouseover', e => {
    const t = e.target.closest ? e.target.closest('.sp-tab') : null;    if (t && card._select && lastPtr === 'mouse') card._select(+t.dataset.i);
  });
  card.addEventListener('click', e => {
    const w = e.target.closest ? e.target.closest('.sp-wiki') : null;
    if (w) {
      e.preventDefault();
      e.stopPropagation();
      location.href = w.dataset.href;
      return;
    }
    const t = e.target.closest ? e.target.closest('.sp-tab') : null;
    if (!t || !card._links) return;    const i = +t.dataset.i;
    if (!card._links[i]) return;
    const go = lastPtr === 'mouse' || t.classList.contains('on');
    if (card._select) card._select(i);
    if (go) return;
    e.preventDefault();
    e.stopPropagation();
  });
  card.addEventListener('click', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !opt.play || !current) return;    if (opt.play(current, card.href)) { e.preventDefault(); hide(); }
    else if (card.querySelector('.sp-tab.on.dim') && card.querySelector('.sp-tab:not(.dim)')) e.preventDefault();
  });
  return { hide };
}

async function initStreamsPage() {
  const box = document.getElementById("streams-list");
  if (!box) return;
  const all = (await fetch('streams.json').then(r => r.json())).filter(s => !s.hidden);
  const topics = await loadTopics();
  const $ = id => document.getElementById(id);
  all.forEach(s => { s._frame = splitPeople(s.frame); s._voice = splitPeople(s.voice); s._year = s.date.slice(0, 4); s._month = s.date.slice(5, 7); });
  const ranked = lists => {
    const cnt = new Map();
    lists.forEach(l => l.forEach(p => cnt.set(p, (cnt.get(p) || 0) + 1)));    return [...cnt.keys()].sort(collate);
  };
  setDateRange(all.map(s => s.date));  const years = [...new Set(all.map(s => s._year))].sort().reverse();  const gYear = chipGroup($('f-year'), years, $('year-all'), $('year-none'));  const months = [...new Set(all.map(s => s._month))].sort();
  const gMonth = chipGroup($('f-month'), months, $('month-all'), $('month-none'), MONTH_NAMES);
  const gFrame = chipGroup($('f-frame'), ranked(all.map(s => s._frame)), $('frame-all'), $('frame-none'));  const gVoice = chipGroup($('f-voice'), ranked(all.map(s => s._voice)), $('voice-all'), $('voice-none'));  const vc = { frame: $('v-frame'), voice: $('v-voice'), raf: $('v-raf') }, vDef = { frame: true, voice: true, raf: false };
  const view = {
    el: $('f-view'),
    state: () => ({ frame: vc.frame.checked, voice: vc.voice.checked, raf: vc.raf.checked }),
    active: () => Object.keys(vDef).some(k => vc[k].checked !== vDef[k]),
    reset: () => Object.keys(vDef).forEach(k => { vc[k].checked = vDef[k]; })
  };
  const sp = window.StreamsPlayer ? StreamsPlayer(box, $('tp-host'), all, topics) : null;
  setupStreamPreview(box, all, { view: view.state, topics: topics, play: sp && sp.open, isOpen: sp && sp.isOpen, links: sp && sp.links, canPlay: sp && sp.canPlay, sw: sp && sp.sw });
  if (window.CustomSelect) window.CustomSelect.attach($('f-group'));  $('f-group').addEventListener('change', render);
  const pickBar = $('pick-bar');
  let pick = null, applying = false;
  const groupOf = kind => kind === 'frame' ? gFrame : gVoice;
  const apply = (group, vals) => { applying = true; group.set(vals); applying = false; };
  const showPick = () => {
    const parts = [];
    if (pick.frame) parts.push('в кадре — <i>' + escHtml(personLabel(pick.frame)) + '</i>');
    if (pick.voice) parts.push('в голосе — <i>' + escHtml(personLabel(pick.voice)) + '</i>');
    pickBar.querySelector('.pick-text').innerHTML = 'Показаны только стримы: ' + parts.join(', ');
    pickBar.hidden = false;
  };
  const endPick = restore => {
    if (!pick) return;
    const snap = pick.snap;
    pick = null;
    pickBar.hidden = true;
    if (restore) { apply(gFrame, snap.frame); apply(gVoice, snap.voice); }
  };
  const pickPerson = (name, kind) => {
    if (!name || !kind) return;
    if (!pick) pick = { snap: { frame: gFrame.selected(), voice: gVoice.selected() }, frame: null, voice: null };
    if (pick[kind] === name) {
      pick[kind] = null;
      apply(groupOf(kind), pick.snap[kind]);
      if (!pick.frame && !pick.voice) { endPick(false); return; }
    } else {
      pick[kind] = name;
      apply(groupOf(kind), new Set([name]));
    }
    showPick();
  };
  box.addEventListener('click', e => {
    const el = e.target.closest ? e.target.closest('.person') : null;
    if (el && box.contains(el)) pickPerson(el.dataset.person, el.dataset.kind);
  });
  box.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest ? e.target.closest('.person') : null;
    if (!el) return;
    e.preventDefault();
    pickPerson(el.dataset.person, el.dataset.kind);
  });  box.addEventListener('click', e => {
    if (e.target.closest('a, .person')) return;
    const row = e.target.closest('.stream-row');
    const a = row && row.querySelector('a.stream-title');    if (!a || String(window.getSelection()).length) return;
    a.click();
    e.stopPropagation();
  });
  $('pick-reset').addEventListener('click', () => endPick(true));
  [gFrame, gVoice].forEach(g => g.el.addEventListener('change', () => { if (!applying) endPick(false); }));
  const norm = x => x.toLowerCase();

  function render() {
    const q = norm($('f-search').value.trim());
    const dStart = $('f-date-start').value, dEnd = $('f-date-end').value, sort = $('f-sort').value;    const ySel = gYear.selected();    const yOn = gYear.active() && ySel.size ? ySel : null;    const mSel = gMonth.selected();    const mOn = gMonth.active() && mSel.size ? mSel : null;    const byMonth = $('f-group').value === 'month';
    const v = view.state();
    box.classList.toggle('no-people', !v.frame && !v.voice);    const fSel = gFrame.selected();
    const fOn = gFrame.active() && fSel.size ? fSel : null;    const vSel = gVoice.selected();
    const vOn = gVoice.active() && vSel.size ? vSel : null;
    let list = all.filter(s =>
      (!q || norm(s.title).includes(q)) &&      (!yOn || yOn.has(s._year)) &&
      (!mOn || mOn.has(s._month)) &&
      (!fOn || s._frame.some(p => fOn.has(p))) &&
      (!vOn || s._voice.some(p => vOn.has(p))) &&
      (!dStart || s.date >= dStart) && (!dEnd || s.date <= dEnd));
    const durSec = s => { const m = /^(\d+):(\d{2}):(\d{2})$/.exec(s.duration || ''); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : -1; };
    const durCmp = (a, b, dir) => { const x = durSec(a), y = durSec(b); if (x < 0 || y < 0) return (x < 0) - (y < 0); return dir * (x - y); };
    const byDur = sort === 'dur';
    const dirSign = gDir.asc() ? 1 : -1;
    list.sort((a, b) => byDur ? durCmp(a, b, dirSign) || b.date.localeCompare(a.date) || b.num - a.num : dirSign * (a.date.localeCompare(b.date) || a.num - b.num));
    $('summary').innerHTML = (list.length === all.length ? plural(list.length, 'Показан весь ', 'Показаны все ', 'Показаны все ') : plural(list.length, 'Отображён ', 'Отображено ', 'Отображено ')) + '<b>' + list.length + '</b> ' + plural(list.length, 'стрим', 'стрима', 'стримов') + (list.length === all.length ? '' : ' из ' + all.length);
    if (!list.length) { box.innerHTML = '<div class="empty">Ничего не найдено</div>'; return; }
    let html = '', lastYear = '';
    list.forEach(s => {
      const y = s.date.slice(0, 4);      const groupKey = byMonth ? s.date.slice(0, 7) : y;      if (!byDur && groupKey !== lastYear) { html += '<div class="year-sep' + (byMonth ? ' mc mc-' + s.date.slice(5, 7) : '') + '">' + (byMonth ? MONTH_NAMES[s.date.slice(5, 7)] + ' ' + y : y) + '</div>'; lastYear = groupKey; }
      const url = safeUrl(s.link);      const title = url ? '<a class="stream-title" href="' + url + '" data-sid="' + escHtml(s.id) + '" target="_blank" rel="noopener noreferrer">' + escHtml(s.title) + '</a>'
                        : '<span class="stream-title">' + escHtml(s.title) + '</span>';
      html += '<div id="' + escHtml(s.id) + '" class="stream-row mc mc-' + s.date.slice(5, 7) + '"><div class="stream-num">#' + s.num + '</div><div class="stream-main">' + streamTypesHtml(s) + title + '</div><div class="stream-extra"><div class="stream-wiki">' + wikiRibs(topics, s.id) + '</div>' + peopleHtml(s, v) + '</div>' +
        '<div class="stream-side"><span class="stream-date">' + fmtDate(s.date) + '</span>' +
        (s.duration ? '<span>⏱ ' + s.duration + '</span>' : '') + '</div></div>';
    });    box.innerHTML = html;
    lineStreamTitles();
  }  const dirBtn = $('f-dir');
  let dirAsc = false;
  const drawDir = () => { dirBtn.textContent = dirAsc ? '▲' : '▼'; dirBtn.title = dirAsc ? 'По возрастанию' : 'По убыванию'; dirBtn.setAttribute('aria-label', dirBtn.title); };
  const gDir = { el: dirBtn, asc: () => dirAsc, state: () => dirAsc, restore: v => { dirAsc = v; drawDir(); }, active: () => dirAsc, reset: () => { dirAsc = false; drawDir(); } };
  dirBtn.addEventListener('click', () => { dirAsc = !dirAsc; drawDir(); dirBtn.dispatchEvent(new Event('change', { bubbles: true })); });
  drawDir();
  setupFilters(render, { 'f-date-start': '', 'f-date-end': '', 'f-sort': 'date' }, [gYear, gMonth, gDir]);
  setTimeout(() => {
    const row = location.hash && document.getElementById(location.hash.slice(1));
    if (!row) return;
    row.classList.add('hit');
    row.scrollIntoView({ block: 'center' });
  }, 100);
  const vBtn = $('toggleView'), vPanel = $('view-panel'), fBtn = $('toggleFilters'), fPanel = $('filters');
  const mBtn = $('toggleMore'), mRow = mBtn.closest('.search-row');
  mBtn.addEventListener('click', () => {
    const on = !mRow.classList.contains('more-open');    mRow.classList.toggle('more-open', on);    if (!on) [[fBtn, fPanel], [vBtn, vPanel]].forEach(([b, p]) => { if (!p.hasAttribute('hidden')) b.click(); });
    mBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    mBtn.setAttribute('aria-label', on ? 'Скрыть' : 'Показать остальное');
    mBtn.title = on ? 'Скрыть' : 'Показать остальное';
  });
  const setOpen = (btn, panel, open) => { if (open) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };  const vBoxes = () => [...vPanel.querySelectorAll('input[type="checkbox"]')];
  const vSnap = () => JSON.stringify(vBoxes().map(c => c.checked));
  let vBefore = null;
  const vCount = () => { $('vcount').textContent = Object.keys(vDef).filter(k => vc[k].checked !== vDef[k]).length + (gFrame.active() ? 1 : 0) + (gVoice.active() ? 1 : 0) || ''; };
  const vChanged = () => { vCount(); if (vPanel.hasAttribute('hidden')) render(); };
  const closeView = () => {
    if (vPanel.hasAttribute('hidden')) return;
    setOpen(vBtn, vPanel, false);
    if (vSnap() !== vBefore) render();
  };
  vBtn.addEventListener('click', () => {
    if (!vPanel.hasAttribute('hidden')) { closeGroups(); closeView(); return; }
    if (!fPanel.hasAttribute('hidden')) fBtn.click();
    closeGroups();
    setOpen(vBtn, vPanel, true);
    vBefore = vSnap();
  });
  fBtn.addEventListener('click', () => { if (!fPanel.hasAttribute('hidden')) closeView(); });
  $('acceptView').addEventListener('click', () => { closeGroups(); closeView(); });
  [gFrame, gVoice].forEach(g => g.el.addEventListener('change', vChanged));
  view.el.addEventListener('change', vChanged);
  $('resetView').addEventListener('click', () => {
    if (vSnap() === vBefore) return;
    const was = JSON.parse(vBefore);
    vBoxes().forEach((c, i) => c.checked = was[i]);
    [gFrame, gVoice, view].forEach(g => g.el.dispatchEvent(new Event('change', { bubbles: true })));
  });
  $('defaultView').addEventListener('click', () => { endPick(false); gFrame.reset(); gVoice.reset(); view.reset(); vChanged(); });
}

async function initGamesPage() {
  const gamesContainer = document.getElementById("games");
  if (!gamesContainer) return;
  const [streams, rawGames, topics] = await Promise.all([
    fetch('../streams/streams.json').then(r => r.json()),
    fetch('games.json').then(r => r.json()),
    loadTopics()  ]);
  setupStreamPreview(gamesContainer, streams, { topics: topics, row: '.stream-header', link: 'a[data-sid]', tint: false });
  const $ = id => document.getElementById(id);
  const sById = {};  streams.forEach(s => sById[s.id] = s);
  const tpHost = $('tp-host');
  if (window.TP && tpHost) { TP.mount(tpHost); TP.mirrors(streams); }
  const attByIdx = new Map();
  const secOf = u => {
    const m = /[?&#](?:t|tc)=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?(?=$|[&#])/.exec(u || '');
    if (!m || (!m[1] && !m[2] && !m[3])) return null;
    return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
  };
  const byTime = (a, b) => {
    const x = a.t == null ? Infinity : a.t, y = b.t == null ? Infinity : b.t;
    return x === y ? 0 : x - y;
  };  const merged = new Map();
  const perStream = new Map();rawGames.forEach((g, i) => {    const k = g.streamId + '|' + (g.group ? 'g:' + g.group : 'i:' + i);
    let m = merged.get(k);
    if (!m) { m = Object.assign({}, g, { attempts: [] }); merged.set(k, m); }
    const at = { status: g.status, timecode: g.timecode, vkTimecode: g.vkTimecode, twTimecode: g.twTimecode, ytTimecode: g.ytTimecode, vkVideoTimecode: g.vkVideoTimecode, marks: g.marks, sid: g.streamId, game: m, t: secOf(g.timecode) ?? secOf(g.vkTimecode), idx: i }; attByIdx.set(i, at);
    m.attempts.push(at);
    if (!perStream.has(g.streamId)) perStream.set(g.streamId, []);
    perStream.get(g.streamId).push(at);
    if (!m.download && g.download) m.download = g.download;
    if (!m.icon && g.icon) m.icon = g.icon;
    if (!m.note && g.note) m.note = g.note;
    if (!m.keys && g.keys) m.keys = g.keys;
  });
  // Порядковый номер запуска внутри стрима: по таймкоду; при равенстве/отсутствии
  // таймкода — по порядку в games.json (там новые сверху, поэтому idx берём в обратную сторону)
  perStream.forEach(list => {
    list.sort((a, b) => b.idx - a.idx);
    list.forEach((a, i) => { a.no = i + 1; });
  });
  const allGames = [...merged.values()]; allGames.forEach((m, i) => { m.gi = i; });
  setDateRange(allGames.map(g => sById[g.streamId] && sById[g.streamId].date), 'game');
  allGames.forEach(m => {
    m.attempts.sort((a, b) => a.no - b.no);    m.no = m.attempts[0].no;
    m.nos = m.attempts.map(a => a.no).join(', ');
    const st = m.attempts.map(a => a.status);
    m.status = st.includes('green') ? 'green' : st.includes('red') ? 'red' : 'yellow';
  });
  const platforms = [...new Set(allGames.map(g => g.platform).filter(Boolean))].sort(collate);
  const gPlat = chipGroup($('f-plat'), platforms, $('plat-all'), $('plat-none'));
  const statusBox = $('f-status');
  const statusCbs = () => [...statusBox.querySelectorAll('.plat-cb')];
  const gStatus = {
    el: statusBox,
    selected: () => new Set(statusCbs().filter(c => c.checked).map(c => c.value)),
    active: () => statusCbs().some(c => !c.checked),
    reset: () => statusCbs().forEach(c => { c.checked = true; })
  };
  const inBox = $('f-in');
  const inCbs = () => [...inBox.querySelectorAll('.plat-cb')];
  const gIn = {
    el: inBox,
    selected: () => new Set(inCbs().filter(c => c.checked).map(c => c.value)),
    active: () => inCbs().some(c => c.checked !== c.defaultChecked),
    reset: () => inCbs().forEach(c => { c.checked = c.defaultChecked; })
  };
  const statusIcon = { red: 'не пройдено', yellow: 'просто смотрели', green: 'пройдено' };

  function applyFilters() {
    const words = $('f-search').value.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
    const inOn = gIn.selected();
    const platOn = gPlat.active() ? gPlat.selected() : null, stOn = gStatus.selected();
    const dStart = $('f-date-start').value, dEnd = $('f-date-end').value, sortVal = $('f-sort').value;
    let list = allGames.filter(g => {
      const s = sById[g.streamId];
      if (!s) return false;
      const hay = [inOn.has('name') ? g.name : '', inOn.has('keys') ? g.keys || '' : '', inOn.has('stream') ? s.title : ''].join(' ').toLowerCase();
      return words.every(w => hay.includes(w)) &&
        (!platOn || platOn.has(g.platform)) &&
        stOn.has(g.status) &&
        (!dStart || s.date >= dStart) && (!dEnd || s.date <= dEnd);
    });
    const total = list.length;
    $('summary').innerHTML = (total === allGames.length ? plural(total, 'Показана вся ', 'Показаны все ', 'Показаны все ') : plural(total, 'Отображена ', 'Отображено ', 'Отображено ')) + '<b>' + total + '</b> ' + plural(total, 'игра', 'игры', 'игр') + (total === allGames.length ? '' : ' из ' + allGames.length);
    if (sortVal === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
      renderByLetter(list);
      return;
    }
    renderGrouped(list, sortVal === 'date-asc');
  }  const chip = l => {
    const k = l.name === 'VK Live' ? 'vklive' : l.k;
    const icon = { yt: '/home/youtube.png', vklive: VK_LOGO, vk: '/home/vk.png', tw: TW_LOGO }[k];
    return '<a class="pop-item pop-chip pop-' + k + '" data-yt="1" href="' + escHtml(l.url) + '" target="_blank" rel="noopener noreferrer">' + (icon ? '<img src="' + icon + '" alt="">' : '') + '<span>' + escHtml(l.name) + '</span></a>';
  };
  const chipRow = ls => '<div class="pop-row">' + ls.map(chip).join('') + '</div>';

  function momentLinks(a) {
    const s = sById[a.sid];
    const out = [];    const add = u => {
      if (!/^https?:\/\//i.test(u || '') || out.some(o => o.url === u)) return;
      const vk = /^https?:\/\/([^/]*\.)?(vk\.com|vk\.ru|vkvideo\.ru)(\/|$)/i.test(u);      const tw = !vk && /^https?:\/\/([^/]*\.)?twitch\.tv(\/|$)/i.test(u);      out.push({ k: vk ? (vkName(u) === 'VK Live' ? 'vklive' : 'vk') : tw ? 'tw' : 'yt', name: vk ? vkName(u) : tw ? 'Twitch' : 'YouTube', url: u });
    };    add(a.ytTimecode); add(a.timecode);
    add(a.vkTimecode); add(a.vkVideoTimecode); add(a.twTimecode);
    const mu = s ? (Array.isArray(s.more) ? s.more : []).map(m => m && m.url).filter(x => /^https?:\/\/([^/]*\.)?(vk\.com|vk\.ru|vkvideo\.ru)(\/|$)/i.test(x || '')) : [];
    const vkBase = s && (s.vk || mu.find(x => /^https?:\/\/live\.vkvideo\.ru\//i.test(x)) || mu[0]);
    if (!out.some(o => o.k.startsWith('vk')) && vkBase) add(vkBase);
    const rank = { yt: 0, vklive: 1, vk: 2, tw: 3 };    const list = out.some(x => x.k !== 'vk') ? out.filter(x => x.k !== 'vk') : out;
    return list.sort((x, y) => rank[x.k] - rank[y.k]);
  }

  function momentLink(a, cls, text, title) {
    const ls = momentLinks(a); const tc = ls.length ? escHtml(ls[0].url) : ''; const att = ' data-a="' + a.idx + '"' + (ls.length > 1 ? ' data-att="' + a.idx + '"' : '');
    return '<a class="' + (cls ? cls + ' ' : '') + (tc ? '' : 'off') + '"' + (tc ? ' data-yt="1" href="' + tc + '" target="_blank" rel="noopener noreferrer"' + att : '') + ' title="' + escHtml(title) + '">' + text + '</a>';
  }

  let tipMode = false;
  function tipOf(g) {
    const base = [(statusIcon[g.status] || '').replace(/^./, c => c.toUpperCase()), g.note, g.attempts.length > 1 ? 'Попыток: ' + g.attempts.length : '', g.platform].filter(Boolean).join(' · ');
    if (!tipMode) return base;
    const s = sById[g.streamId];
    return s ? s.title + '\n' + fmtDate(s.date) + (base ? ' · ' + base : '') : base;
  }

  function badge(g) {
    const dl = safeUrl(g.download);
    const n = g.attempts.length;
    const meta = g.platform ? escHtml(g.platform) : '';
    const moments = n > 1
      ? g.attempts.map((a, i) => momentLink(a, 'try ' + a.status, '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><mask id="cm' + a.idx + '"><rect width="24" height="24" fill="#fff"/><text x="9.5" y="16.3" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#000" style="text-shadow:none">' + (i + 1) + '</text></mask><path d="M3 2.5 22.5 12 3 21.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" mask="url(#cm' + a.idx + ')"/></svg>', 'Попытка ' + (i + 1) + ' (запуск №' + a.no + '): ' + (statusIcon[a.status] || ''))).join('')
      : momentLink(g.attempts[0], '', '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.5 20 12 7 19.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', 'Момент на стриме');
    return '<div class="badge ' + g.status + '" data-gi="' + g.gi + '" title="' + escHtml(tipOf(g)) + '">' +
      '<div class="game-lead">' + (g.icon ? '<img class="game-icon" src="' + escHtml(g.icon) + '" alt="" loading="lazy">' : '') +
      '<span class="launch-no" title="Порядок запуска в эфире">' + g.nos + '</span></div><div class="game-content"><span class="game-name">' + escHtml(g.name) + '</span>' + (g.note ? '<span class="game-note">' + escHtml(g.note) + '</span>' : '') +
      (meta ? '<span class="plat-label">' + meta + '</span>' : '') + '</div>' +
      '<div class="game-links">' + moments +
      '<a ' + (dl ? 'href="' + dl + '" target="_blank" rel="noopener noreferrer"' : 'class="off"') + ' title="Скачать / страница игры"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg></a>' +
      '</div></div>';
  }

  function renderGrouped(list, asc) {
    if (!list.length) { gamesContainer.innerHTML = '<div class="empty">Ничего не найдено</div>'; return; }
    const groups = new Map();
    list.forEach(g => { if (!groups.has(g.streamId)) groups.set(g.streamId, []); groups.get(g.streamId).push(g); });
    const order = [...groups.keys()].map(id => sById[id]).sort((a, b) => {
      const c = a.date.localeCompare(b.date) || a.num - b.num;
      return asc ? c : -c;
    });
    gamesContainer.innerHTML = order.map(s => {
      const url = safeUrl(s.link);
      const title = url ? '<a href="' + url + '" data-sid="' + escHtml(s.id) + '" target="_blank" rel="noopener noreferrer">' + escHtml(s.title) + '</a>' : escHtml(s.title);      return '<div class="game-card"><div class="stream-header"><h3>' + title + '</h3><span class="sh-side">' + (s.num > 0 ? '<span class="stream-no" title="Номер стрима">#' + s.num + '</span>' : '') + '<span class="stream-date-header">' + fmtDate(s.date) + '</span></span><span class="sh-wiki">' + wikiRibs(topics, s.id) + '</span></div>' +
        '<div class="list-body">' + groups.get(s.id).slice().sort((a, b) => a.no - b.no).map(badge).join('') + '</div></div>';    }).join('');
    lineStreamTitles();
  }

  function renderByLetter(list) {
    if (!list.length) { gamesContainer.innerHTML = '<div class="empty">Ничего не найдено</div>'; return; }
    const letterOf = g => {
      const c = String(g.name || '').trim().charAt(0).toUpperCase();
      if (/[0-9]/.test(c)) return '0–9';
      return /[A-ZА-ЯЁ]/.test(c) ? c : '#';
    };
    const groups = new Map();
    list.forEach(g => { const l = letterOf(g); if (!groups.has(l)) groups.set(l, []); groups.get(l).push(g); });
    tipMode = true;
    gamesContainer.innerHTML = [...groups.keys()].sort(collate).map(l => {
      const items = groups.get(l);
      return '<div class="game-card letter-card"><div class="stream-header"><h3>' + escHtml(l) + '</h3><span class="stream-date-header">' + items.length + ' ' + plural(items.length, 'игра', 'игры', 'игр') + '</span></div>' +
        '<div class="list-body">' + items.map(badge).join('') + '</div></div>';
    }).join('');
    tipMode = false;
  }

  function renderFlat(list) {
    if (!list.length) { gamesContainer.innerHTML = '<div class="empty">Ничего не найдено</div>'; return; }
    gamesContainer.innerHTML = '<div class="game-card"><div class="list-body">' + list.map(badge).join('') + '</div></div>';
  }

  const pop = document.createElement('div');
  pop.className = 'game-pop';
  pop.hidden = true;
  document.body.appendChild(pop);
  const openPop = (title, items, x, y) => {    pop.innerHTML = '<div class="pop-title">' + escHtml(title) + '</div>' + items.join('');    pop.dataset.gi = '';
    decoratePop();
    pop.hidden = false;
    const r = pop.getBoundingClientRect();
    const left = Math.max(8, Math.min(x, window.innerWidth - r.width - 8));
    let top = y + 8;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - 8;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(8, top) + 'px';
  };  let decoratePop = () => {};
  const closePop = () => { pop.hidden = true; pop.dataset.gi = ''; pop.dataset.a = ''; };
  gamesContainer.addEventListener('click', e => {
    const b = e.target.closest('.badge');
    if (!b || e.target.closest('.game-links')) return;
    e.stopPropagation();    const g = allGames[+b.dataset.gi];
    if (!g) return;
    if (!pop.hidden && pop.dataset.gi === b.dataset.gi) { closePop(); return; }    const urls = [], items = [];
    g.attempts.forEach((a, i) => {
      const ls = momentLinks(a);
      if (!ls.length) return;
      if (g.attempts.length > 1) items.push('<div class="pop-try ' + a.status + '">Попытка ' + (i + 1) + ' · запуск №' + a.no + ' · ' + (statusIcon[a.status] || '') + '</div>');
      items.push(chipRow(ls));
      urls.push(...ls.map(l => l.url));
    });
    const dl = safeUrl(g.download);
    if (dl) {
      urls.push(dl);
      items.push('<a class="pop-item pop-dl" href="' + dl + '" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>Скачать / страница игры</a>');
    }
    if (!urls.length) { closePop(); return; }
    if (urls.length === 1 && urls[0] === dl) {
      closePop();
      if (ownFile(g.download)) { const f = document.createElement('a'); f.href = g.download; f.download = ''; f.click(); }
      else window.open(g.download, '_blank', 'noopener,noreferrer');
      return;
    }
    pop.innerHTML = '<div class="pop-title">' + escHtml(g.name) + '</div>' + items.join('');    pop.dataset.gi = b.dataset.gi;
    pop.dataset.a = '';
    decoratePop();
    pop.hidden = false;
    const r = pop.getBoundingClientRect();
    const left = Math.max(8, Math.min(e.clientX, window.innerWidth - r.width - 8));
    let top = e.clientY + 8;
    if (top + r.height > window.innerHeight - 8) top = e.clientY - r.height - 8;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(8, top) + 'px';
  });
  pop.addEventListener('click', () => setTimeout(closePop, 0));
  document.addEventListener('click', closePop);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
  window.addEventListener('scroll', closePop, { passive: true });
  window.addEventListener('resize', closePop);
  gamesContainer.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    if (e.target.closest && e.target.closest('a[data-sid]')) closePop();
    const el = e.target.closest ? e.target.closest('a[data-a]') : null;
    if (!el || !gamesContainer.contains(el)) return;
    const at = attByIdx.get(+el.dataset.a);
    const title = at ? at.game.name : '', ls = at ? momentLinks(at) : [];
    if (!ls.length) return;
    e.preventDefault();
    e.stopPropagation();    const own = el.closest('.badge');
    if (!pop.hidden && (pop.dataset.a === el.dataset.a || (own && pop.dataset.gi === own.dataset.gi))) { closePop(); return; }
    const r = el.getBoundingClientRect();
    const hasPt = e.clientX || e.clientY;    openPop(title, [chipRow(ls)], hasPt ? e.clientX : r.left, hasPt ? e.clientY : r.bottom);
    pop.dataset.a = el.dataset.a;
  }, true);  setupFilters(applyFilters, { 'f-date-start': '', 'f-date-end': '', 'f-sort': 'date-desc' }, [gPlat, gStatus, gIn]);  if (window.TP && tpHost) {
    const root = document.documentElement;
    const box = tpHost.parentElement;
    const side = document.createElement('div');
    side.id = 'gp-side';
    tpHost.appendChild(side);
    tpHost.classList.add('gp-float');
    tpHost.style.top = '';
    let now = null, card = null, saved = '', asked = null;
    const pref = () => { try { return localStorage.getItem('gp-plat') || 'yt'; } catch (e) { return 'yt'; } };
    const noTc = u => /\/\/([^/]*\.)?(vk\.com|vk\.ru|vkvideo\.ru)\//i.test(u) && !/[?&#](t|tc|start)=/.test(u);
    const playable = a => {
      const ls = momentLinks(a).filter(l => TP.resolve(l.url)), timed = ls.filter(l => !noTc(l.url));
      return timed.length ? timed : ls;
    };
    const pick = a => { const ls = playable(a); return ls.find(l => l.k === pref()) || ls[0]; };    const placeBox = () => {
      if (!card) return;
      tpHost.classList.remove('gp-pin');
      const body = card.querySelector('.list-body');
      const zoom = parseFloat(getComputedStyle(box).zoom) || 1;
      const o = box.getBoundingClientRect(), c = card.getBoundingClientRect(), b = body.getBoundingClientRect();
      const wide = root.dataset.mode === 'pc';
      const pad = b.left - c.left;
      tpHost.style.left = ((wide ? b.right + 8 : b.left) - o.left) / zoom + 'px';      tpHost.style.width = (wide ? c.right - pad - b.right - 8 : b.width) / zoom + 'px';      const dot = side.querySelector('.gp-dot');
      if (dot) {
        side.classList.remove('gp-two');
        dot.hidden = false;
        const low = dot.previousElementSibling.offsetTop + dot.previousElementSibling.offsetHeight;
        const two = dot.nextElementSibling.offsetTop >= low || side.lastElementChild.offsetTop >= low;
        side.classList.toggle('gp-two', two);
        dot.hidden = two;
      }
      body.style.marginTop = wide ? '' : tpHost.offsetHeight + 6 + 'px';
      card.style.minHeight = wide ? (b.top - c.top) / zoom + tpHost.offsetHeight + 10 + 'px' : '';
      const r = body.getBoundingClientRect();
      tpHost.style.top = (r.top - o.top) / zoom - (wide ? 0 : tpHost.offsetHeight + 6) + 'px';
    };    const place = () => {      placeBox();
      pin();
      const art = card && card.querySelector('.gp-art');
      if (!art) return;
      const zoom = parseFloat(getComputedStyle(box).zoom) || 1;
      const c = card.getBoundingClientRect(), v = tpHost.querySelector('.tp-box').getBoundingClientRect(), b = card.querySelector('.list-body').getBoundingClientRect();
      const free = (c.right - v.right) / zoom - 24;
      art.hidden = root.dataset.mode !== 'pc' || free < 100;
      art.style.left = (v.right - c.left) / zoom + 12 + 'px';
      art.style.width = Math.max(0, free) + 'px';      art.style.top = (b.top - c.top) / zoom + 'px';
      showMarks(art, free, zoom);    };    const stretch = () => {
      const list = tpHost.querySelector('.gp-marks');
      if (!list) return;
      const zoom = parseFloat(getComputedStyle(box).zoom) || 1;
      const bar = root.dataset.mode === 'phone' && document.querySelector('.top-card.stuck:not(.unstick)');      const edge = Math.max(topEdge(), bar ? bar.offsetTop + bar.offsetHeight + 4 : 0);
      const rest = tpHost.getBoundingClientRect().height - list.getBoundingClientRect().height;      let head = 0;
      if (card && root.dataset.mode === 'phone') {
        const body = card.querySelector('.list-body');
        head = body.getBoundingClientRect().top - card.getBoundingClientRect().top - (parseFloat(body.style.marginTop) || 0) * zoom;
      }
      const max = Math.floor(Math.max(120, window.innerHeight - edge - head - rest - 1) / zoom) + 'px';
      if (list.style.maxHeight !== max) list.style.maxHeight = max;
    };    const pin = () => {
      if (!card || root.dataset.mode !== 'phone') return;
      stretch();
const c = card.getBoundingClientRect(), b = card.querySelector('.list-body').getBoundingClientRect();
      const h = tpHost.getBoundingClientRect().height;
      const bar = document.querySelector('.top-card.stuck:not(.unstick)');
      const edge = Math.max(topEdge(), bar ? bar.offsetTop + bar.offsetHeight : 0) + 6;      const opened = !!tpHost.querySelector('.gp-marks:not(.gp-min)');      if (!opened && h <= window.innerHeight * 0.6 && b.top - h - 6 < edge - 12) {
        tpHost.classList.add('gp-pin');
        tpHost.style.left = b.left + 'px';
        tpHost.style.width = b.width + 'px';        tpHost.style.top = Math.min(edge, c.bottom - h - 8) + 'px';
      } else if (tpHost.classList.contains('gp-pin')) placeBox();
    };    const showMarks = (art, free, zoom) => {      let list = card.querySelector('.gp-marks') || tpHost.querySelector('.gp-marks');
      const l = pick(now);
      const k = l.k === 'yt' ? 'yt' : l.k === 'tw' ? '' : 'vk';
      const rows = [];
      now.game.attempts.forEach(a => String((a.marks && a.marks[k]) || '').split('\n').forEach(line => {
        const m = /^\s*(\d{1,2}(?::\d{2}){1,2})\s*(.*)$/.exec(line);
        if (m) rows.push({ t: m[1].split(':').reduce((s, x) => s * 60 + +x, 0), time: m[1], name: m[2] });
      }));      const beside = root.dataset.mode === 'pc' && free >= 200;      if (!rows.length) {
        if (list) list.remove();
        return;
      }
if (beside) art.hidden = true;
if (!list) {
        list = document.createElement('div');
        list.className = 'gp-marks';
        card.appendChild(list);
        list.addEventListener('click', e => {          const btn = e.target.closest('button');
          if (!btn) return;
          if (btn.classList.contains('gp-fold')) {
            const min = list.classList.toggle('gp-min');
            btn.setAttribute('aria-expanded', !min);            list.scrollTop = 0;            if (root.dataset.mode === 'phone') requestAnimationFrame(() => { toPlayer(true); requestAnimationFrame(() => toPlayer(true)); });
            return;
          }
const cur = pick(now);
          const base = cur.url.replace(/([?&])(t|tc)=[^&#]*&?/, '$1').replace(/[?&]$/, '');          TP.play(base + (base.includes('?') ? '&' : '?') + (cur.k === 'yt' ? 't=' + btn.dataset.t + 's' : 'tc=' + btn.dataset.t));          toPlayer(true);
        });
      }
      rows.sort((a, b) => a.t - b.t);      const min = list.classList.contains('gp-min');      const html = '<button type="button" class="gp-fold" aria-expanded="' + !min + '"><i>' + rows.length + ' ' + plural(rows.length, 'таймкод', 'таймкода', 'таймкодов') + '</i>' + (allGames.filter(g => g.streamId === now.sid).length > 1 ? '<span>• ' + escHtml(now.game.name) + '</span>' : '') + '</button>' + rows.map(r => '<button type="button" data-t="' + r.t + '"><b>' + r.time + '</b><span>' + escHtml(r.name) + '</span></button>').join('');      if (list.dataset.src !== html) { list.dataset.src = html; list.innerHTML = html; }
      const body = card.querySelector('.list-body');      list.classList.toggle('gp-inline', !beside);
      list.classList.toggle('gp-min', min);      if (!beside) {
        list.style.left = list.style.top = list.style.width = list.style.height = '';
        if (tpHost.lastElementChild !== list) tpHost.appendChild(list);
        stretch();
        return;
      }
      list.style.maxHeight = '';
if (list.parentElement !== card) card.appendChild(list);
      const b = body.getBoundingClientRect(), end = body.lastElementChild ? body.lastElementChild.getBoundingClientRect().bottom : b.top;
      list.style.left = art.style.left;
      list.style.width = art.style.width;
      list.style.top = art.style.top;
      list.style.height = (Math.max(side.getBoundingClientRect().bottom, end) - b.top) / zoom + 'px';
};
    const addArt = el => {
const art = document.createElement('div');
      art.className = 'gp-art';
      art.setAttribute('aria-hidden', 'true');
      el.appendChild(art);
      const lines = [0, 1, 2, 3, 4].map(() => art.appendChild(document.createElement('i')));
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !art.animate) { lines.forEach(x => { x.style.opacity = '0.3'; }); return; }      let last = -1, bag = [];
const next = () => {
        if (!art.isConnected) return;        if (!bag.length) {
          bag = [0, 1, 2, 3, 4];
          for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
          if (bag[4] === last) bag.unshift(bag.pop());
        }
        const n = bag.pop();
        last = n;
        lines[n].animate([{ transform: 'scaleY(0.2)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.25 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.75 }, { transform: 'scaleY(1)', opacity: 0 }], 2500);
        setTimeout(next, 1875);
      };
      setTimeout(next, 500);
    };
    const collapse = () => {
      if (!card) return;      card.classList.remove('gp-card');
      card.style.minHeight = '';
      const body = card.querySelector('.list-body');      body.style.marginTop = '';
      body.innerHTML = saved;
      const art = card.querySelector('.gp-art');      if (art) art.remove();      const list = card.querySelector('.gp-marks') || tpHost.querySelector('.gp-marks');
      if (list) list.remove();
      card = null;
    };
    const expand = el => {
      card = el;      card.classList.add('gp-card');
      addArt(card);
      const body = card.querySelector('.list-body');
      saved = body.innerHTML;
      body.innerHTML = allGames.filter(g => g.streamId === now.sid).sort((a, b) => a.no - b.no).map(badge).join('');      const rows = Array.from(body.querySelectorAll('.badge'), el => {
        const a = allGames[+el.dataset.gi].attempts.find(x => pick(x));
        return a ? { el: el, t: TP.resolve(pick(a).url).t } : null;
      }).filter(Boolean);
      const top = Math.max(0, ...rows.map(r => r.t));
      rows.forEach(r => r.el.querySelector('.game-lead').insertAdjacentHTML('beforebegin', '<b class="gp-tc">' + TP.fmt(r.t, top) + '</b>'));
    };
    const mark = () => {
      if (!card) return;
      card.querySelectorAll('.badge').forEach(b => b.classList.toggle('gp-now', +b.dataset.gi === now.game.gi));
    };    const summary = games => {
      const count = st => games.filter(g => g.status === st).length;
      const g = count('green'), r = count('red'), y = count('yellow'), n = games.length;
      const paint = (k, text) => '<span class="st-' + k + '">' + text + '</span>';
      const done = x => plural(x, 'пройдена', 'пройдены', 'пройдено');
      const head = n + ' ' + plural(n, 'игра', 'игры', 'игр');
      if (n === 1) return g ? head + ' ' + paint('g', 'пройдена') : r ? head + ' ' + paint('r', 'не пройдена') : '1 игру ' + paint('y', 'просто смотрели');
      const every = n === 2 ? 'обе' : 'все';
      if (g === n) return head + ': ' + paint('g', every + ' пройдены');
      if (r === n) return head + ': ' + paint('r', every + ' не пройдены');
      if (y === n) return head + ': ' + paint('y', every + ' просто смотрели');
      const parts = [];
      if (g) parts.push(paint('g', g + ' ' + done(g)));
      if (r) parts.push(paint('r', g ? r + ' — нет' : r + ' не ' + done(r)));
      if (y) parts.push(paint('y', y + ' просто смотрели'));
      const last = parts.pop();
      return head + ': ' + parts.join(', ') + ' и ' + last;
    };
    const draw = () => {      let l = pick(now);
      if (l.k === 'vklive' && TP.resolve(l.url).k === 'vk') l = { k: 'vk', name: 'VK' };
      const icon = { yt: '/home/youtube.png', vklive: VK_LOGO, vk: '/home/vk.png', tw: TW_LOGO }[l.k];
      side.innerHTML = '<b class="gp-src pop-' + l.k + '"><img src="' + icon + '" alt="">' + escHtml(l.name) + '</b><b class="gp-dot">•</b><span>' + summary(allGames.filter(g => g.streamId === now.sid)) + '</span><button type="button" class="gp-close">✕ Закрыть</button>';
    };    const jump = document.createElement('button');
    jump.id = 'to-player';
    jump.type = 'button';
    jump.title = 'К плееру';
    jump.setAttribute('aria-label', 'К плееру');
    jump.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>';
    document.body.appendChild(jump);    const topEdge = () => {
      const tops = [document.getElementById('nav-inner'), document.querySelector('#nav .dev-strip'), document.getElementById('page-loading')].filter(Boolean);
      return Math.max(0, ...tops.map(el => el.getBoundingClientRect().bottom)) + (root.dataset.mode === 'phone' ? 4 : 44);
    };
    const away = () => {
      const r = tpHost.getBoundingClientRect(), t = topEdge();
      return r.top < t - 8 || (r.bottom > window.innerHeight + 8 && r.top > t + 8);
    };
    const shifted = () => {
      const bar = root.dataset.mode === 'phone' && document.querySelector('.top-card.stuck:not(.unstick)');
      const r = tpHost.getBoundingClientRect(), c = card.getBoundingClientRect();
      const t = Math.max(topEdge(), bar ? bar.offsetTop + bar.offsetHeight + 4 : 0);
      const top = r.bottom - c.top <= window.innerHeight - t ? c.top : r.top;
      const first = card === gamesContainer.querySelector('.game-card') && r.bottom + window.scrollY <= window.innerHeight;
      const y = first ? 0 : Math.max(0, window.scrollY + top - t);
      return Math.abs(Math.min(y, document.documentElement.scrollHeight - window.innerHeight) - window.scrollY) > 24;
    };
    let arrow = null, drop = 0;
    const sync = () => {
      if (!arrow && (arrow = document.getElementById('to-top'))) new MutationObserver(sync).observe(arrow, { attributeFilter: ['class'] });      const show = !!(now && card) && (away() || shifted() || tpHost.classList.contains('gp-pin')), up = !!arrow && arrow.classList.contains('show');
      if (show && !jump.classList.contains('show')) {
        jump.classList.toggle('up', up);
        void jump.offsetWidth;
      } else if (show && up) {
        clearTimeout(drop);
        drop = 0;
        jump.classList.add('up');
      } else if (show && jump.classList.contains('up') && !drop) {
        drop = setTimeout(() => {
          drop = 0;
          if (jump.classList.contains('show') && !arrow.classList.contains('show')) jump.classList.remove('up');
        }, 250);
      }
      jump.classList.toggle('show', show);
    };    const toPlayer = force => {
      if (!now || !card) return;
      place();      if (force || away()) {
        placeBox();        const bar = root.dataset.mode === 'phone' && document.querySelector('.top-card.stuck:not(.unstick)');
        const r = tpHost.getBoundingClientRect(), c = card.getBoundingClientRect();
        const t = Math.max(topEdge(), bar ? bar.offsetTop + bar.offsetHeight + 4 : 0);
        const top = r.bottom - c.top <= window.innerHeight - t ? c.top : r.top;        const first = card === gamesContainer.querySelector('.game-card') && r.bottom + window.scrollY <= window.innerHeight;        window.scrollTo({ top: first ? 0 : Math.max(0, window.scrollY + top - t), behavior: 'instant' });
        pin();
      }
      sync();
    };    jump.addEventListener('click', () => {
      toPlayer(true);
      requestAnimationFrame(() => requestAnimationFrame(() => toPlayer(true)));
      setTimeout(() => toPlayer(true), 350);
    });
    window.addEventListener('blur', () => setTimeout(() => {
      const el = document.activeElement;
      if (el && el.tagName === 'IFRAME' && tpHost.contains(el)) toPlayer();
    }, 0));
    window.addEventListener('scroll', pin, { passive: true });
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    const open = (a, from) => {
      const l = pick(a);
      if (!l || !TP.play(l.url)) return false;      const moved = !card || !now || now.sid !== a.sid;      now = a;
      document.body.classList.add('gp-open');
      const folded = tpHost.querySelector('.gp-marks');
      if (folded) folded.classList.remove('gp-min');
      draw();
      if (moved) {
        const next = from || card;
        collapse();
        expand(next);
      }
      mark();
      place();      requestAnimationFrame(() => toPlayer(true));
      setTimeout(() => toPlayer(true), 300);
      return true;
    };
    const close = () => {
      if (!now) return;
      TP.stop();
      document.body.classList.remove('gp-open');
      side.innerHTML = '';
      const el = card;      collapse();
      now = null;
      sync();
      if (el && el.isConnected) el.scrollIntoView({ block: 'nearest' });
    };
    const popSw = TP.switchEl('Открывать в плеере');    const markExt = () => {
      pop.querySelectorAll('a.vk-copy').forEach(c => c.remove());
      const on = TP.enabled();
      pop.querySelectorAll('a.pop-chip').forEach(c => {
        const url = c.getAttribute('href'), r = TP.resolve(url), live = vkName(url) === 'VK Live';        c.classList.toggle('dim', noTc(url) || (on && (live || !r)));
        if (!live || !r || r.k !== 'vk') return;
        const copy = c.cloneNode(true);        copy.className = 'pop-item pop-chip pop-vk vk-copy';        if (!on) copy.href = 'https://vk.ru/video' + r.oid + '_' + r.id;
        else if (noTc(url)) copy.classList.add('dim');
        copy.querySelector('img').src = '/home/vk.png';
        copy.querySelector('span').textContent = 'VK';
        c.after(copy);
      });
    };
    window.addEventListener('click', e => {
      if (!e.target.closest || !e.target.closest('.game-pop a.dim')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    popSw.addEventListener('click', e => {
      e.stopPropagation();
      if (!TP.enabled()) close();
      markExt();
    });
    decoratePop = () => { pop.appendChild(popSw); markExt(); };    side.addEventListener('click', e => { if (e.target.closest('.gp-close')) close(); });
    document.addEventListener('click', e => {      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !gamesContainer.contains(e.target)) return;
      const link = e.target.closest('a');
      const badgeEl = e.target.closest('.badge');      let a = null;
      if (link) a = link.dataset.a ? attByIdx.get(+link.dataset.a) : null;
      else if (badgeEl) a = allGames[+badgeEl.dataset.gi].attempts.find(x => pick(x));
      if (!a) return;      const from = e.target.closest('.game-card');      if (!TP.enabled() || !now || now.sid !== a.sid) { asked = { game: a.game, card: from }; return; }      if (open(a, from)) { e.preventDefault(); e.stopPropagation(); closePop(); }
    }, true);
    document.addEventListener('click', e => {
      const chipEl = e.target.closest ? e.target.closest('.game-pop a.pop-chip') : null;
      if (!chipEl || !asked || !TP.enabled() || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const url = chipEl.getAttribute('href');
      const a = asked.game.attempts.find(x => playable(x).some(l => l.url === url));
      if (!a || !asked.card.isConnected) return;
      try { localStorage.setItem('gp-plat', playable(a).find(l => l.url === url).k); } catch (x) {}
      if (open(a, asked.card)) { e.preventDefault(); e.stopPropagation(); closePop(); }
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    new MutationObserver(() => {
      if (!now) return;
      card = null;
      const el = gamesContainer.querySelector('.badge[data-gi="' + now.game.gi + '"]');
      if (!el) { close(); return; }
      expand(el.closest('.game-card'));
      mark();
      place();
    }).observe(gamesContainer, { childList: true });
    if (window.ResizeObserver) {
      const watcher = new ResizeObserver(place);
      [box, gamesContainer, tpHost].forEach(el => watcher.observe(el));
    }
    window.addEventListener('resize', place);
    window.addEventListener('modechange', place);
  }
}
