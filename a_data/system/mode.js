(function () {
  var root = document.documentElement;
  var last = '';
  function mq(q) {
    return window.matchMedia(q).matches;
  }
  function update() {
    var w = window.innerWidth;
    var touchMain = mq('(hover: none) and (pointer: coarse)');
    var anyTouch = touchMain || navigator.maxTouchPoints > 0;
    var shortSide = Math.min(window.screen.width, window.screen.height);
    var mode = (w <= 700 || (anyTouch && shortSide <= 600)) ? 'phone' : (w < 1000 ? 'tablet' : 'pc');
    var input = touchMain ? 'touch' : 'mouse';
    var size = w <= 420 ? 'tiny' : (w <= 480 ? 'small' : (w >= 1200 ? 'wide' : 'normal'));
    var scale = (mode === 'pc' && input === 'mouse') ? Math.min(1.6, Math.max(1, Math.round(w / 1500 * 20) / 20)) : 1;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-input', input);
    root.setAttribute('data-size', size);
    root.style.setProperty('--ui-scale', String(scale));
    var key = mode + '|' + input + '|' + size;
    if (key !== last) {
      last = key;
      window.dispatchEvent(new Event('modechange'));
    }
  }  update();
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);
})();

(function () {
  var waiting = 0;
  var failedData = {};
  var failedFiles = [];
  var firstDone = false;  var since = 0;
  var held = false;

  function own(address) {
    try {
      return new URL(address, location.href).origin === location.origin;
    } catch (e) {
      return false;
    }
  }

  var realFetch = window.fetch;
  if (realFetch) {
    window.fetch = function (input, init) {
      var address = String(input && input.url ? input.url : input);
      var request = realFetch.call(window, input, init);
      if (!own(address)) return request;
      waiting++;
      var finish = function (ok) {
        if (ok) delete failedData[address];
        else failedData[address] = true;
        setTimeout(function () { waiting--; }, 0);
      };
      request.then(function (response) {
        response.clone().arrayBuffer().then(
          function () { finish(response.ok); },
          function () { finish(false); }
        );
      }, function (error) {
        finish(error && error.name === 'AbortError');
      });
      return request;
    };
  }

  window.addEventListener('error', function (event) {
    var el = event.target;
    if (!el || !el.tagName) return;
    var address = el.tagName === 'LINK' ? (el.rel === 'stylesheet' ? el.href : '') : (el.tagName === 'IMG' || el.tagName === 'SCRIPT' ? el.src : '');
    if (address && own(address) && failedFiles.indexOf(el) < 0) failedFiles.push(el);
  }, true);

  var style = document.createElement('style');
  style.textContent =
    '#page-loading{position:fixed;left:0;right:0;top:60px;z-index:10000;box-sizing:border-box;min-height:21px;padding:2px 8px;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;text-wrap:balance;background:rgb(4,4,5);border-bottom:3px solid var(--page-color,var(--page-loading-color));color:#d4af37;font:italic 11px/1.3 "IBM Plex Sans",Arial,sans-serif;pointer-events:none}' +
    'html[data-mode="phone"] #page-loading{top:42px}' +
    'html.page-loading-on .dev-strip{visibility:hidden}';
  var strip = document.createElement('div');
  strip.id = 'page-loading';
  strip.setAttribute('role', 'status');
  var section = location.pathname.match(/\/(tnu4|streams|games|wiki)\//);
  var colors = { tnu4: '#cf4100', streams: '#c00000', games: '#d8a400', wiki: '#2341b6' };
  strip.style.setProperty('--page-loading-color', section ? colors[section[1]] : '#319b0f');

  function onScreen(img) {
    var box = img.getBoundingClientRect();
    return img.getClientRects().length > 0 && box.bottom >= 0 && box.top <= window.innerHeight && box.right >= 0 && box.left <= window.innerWidth;
  }

  function busy() {    if (held || document.readyState === 'loading' || waiting > 0) return true;
    if (document.fonts && document.fonts.status === 'loading') return true;
    return Array.prototype.some.call(document.images, function (img) {
      return !img.complete && (img.loading !== 'lazy' || onScreen(img));
    });
  }

  function broken() {
    failedFiles = failedFiles.filter(function (el) {
      return el.isConnected && !(el.tagName === 'IMG' && el.complete && el.naturalWidth > 0);
    });
    return failedFiles.length > 0 || Object.keys(failedData).length > 0;
  }  function unblock() {
    var pending = Array.prototype.filter.call(document.querySelectorAll('link[rel="stylesheet"]'), function (link) {
      return !link.sheet && !link.hasAttribute('data-unblocked');
    });
    if (!pending.length) return;
    var hold = document.createElement('style');
    hold.textContent = 'body{visibility:hidden!important}';
    document.documentElement.append(hold);
    var left = pending.length;
    held = true;
    var done = function () {
      if (--left) return;
      held = false;
      hold.remove();
      window.dispatchEvent(new Event('resize'));
    };
    pending.forEach(function (link) {
      var copy = link.cloneNode();
      copy.setAttribute('data-unblocked', '');
      copy.addEventListener('load', done);
      copy.addEventListener('error', done);
      link.after(copy);
      link.remove();
    });
  }

  function hide() {
    strip.remove();
    style.remove();
    document.documentElement.classList.remove('page-loading-on');
  }

  function check() {
    var loading = busy();
    var failed = broken();
    if (!loading && !failed) {
      since = 0;
      if (document.readyState !== 'loading') firstDone = true;
      hide();
      return;
    }
    var time = 0;
    if (loading) {
      var now = performance.now();
      if (!since) since = firstDone ? now : 0.001;
      time = now - since;
    } else {
      since = 0;
    }    if (loading && time < 5000 && !failed) return hide();
    if (loading && time >= 5000) unblock();
    var text = loading && time >= 5000
      ? '⏳ Загрузка страницы…\nПохоже, она долго открывается.\nПроверьте соединение или смените сеть: Wi-Fi, мобильный интернет, VPN.'
      : '⚠️ Часть страницы не загрузилась.\nОбновите её и проверьте соединение или смените сеть.';
    if (strip.textContent !== text) strip.textContent = text;
    if (!strip.isConnected) {
      document.documentElement.append(style, strip);
      document.documentElement.classList.add('page-loading-on');
    }
    var nav = document.getElementById('nav-inner');
    if (nav) strip.style.top = Math.round(nav.getBoundingClientRect().bottom) + 'px';
  }  window.pageModeReady = true;
  var stall = document.getElementById('page-stall');
  if (stall) stall.remove();
  setInterval(check, 200);
})();