/* 原生蛋糕页面的多图相框；每张照片使用独立相框，旧快照仍兼容单张 photo。 */
(function () {
  'use strict';
  var SAFE_IMAGE = /^(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}|https:\/\/)/i;
  var POSITIONS = [
    ['4%', '9vh', '2vw', '96px', '-2.5deg'],
    ['18%', '11vh', '27vw', '102px', '2deg'],
    ['32%', '8vh', '52vw', '92px', '-1deg'],
    ['46%', '12vh', '77vw', '100px', '2.8deg'],
    ['4%', '42vh', '2vw', '236px', '1.5deg'],
    ['18%', '45vh', '27vw', '244px', '-2.8deg'],
    ['32%', '40vh', '52vw', '232px', '2.3deg'],
    ['46%', '44vh', '77vw', '240px', '-1.6deg'],
    ['4%', '72vh', '2vw', '376px', '-2deg'],
    ['18%', '75vh', '27vw', '384px', '2.5deg'],
    ['32%', '70vh', '52vw', '372px', '-1.2deg'],
    ['46%', '74vh', '77vw', '380px', '1.8deg'],
  ];

  function state() {
    try {
      return typeof window.__wzState === 'function' ? window.__wzState() : window.__BIRTHDAY_CONFIG__ || {};
    } catch (_) {
      return {};
    }
  }
  function sources(value) {
    if (Array.isArray(value.photos) && value.photos.length > 0 && value.photos.length <= 12
        && value.photos.every(function (source) { return typeof source === 'string' && SAFE_IMAGE.test(source); })) {
      return value.photos.slice();
    }
    return typeof value.photo === 'string' && value.photo !== 'none' && SAFE_IMAGE.test(value.photo) ? [value.photo] : [];
  }
  function prepareFrame(figure, index) {
    var frame = figure.querySelector('.bp-frame');
    if (!frame) {
      frame = document.createElement('div');
      frame.className = 'bp-frame';
      figure.append(frame);
    }
    var image = frame.querySelector('img');
    if (!image) {
      image = document.createElement('img');
      frame.append(image);
    }
    var caption = frame.querySelector('.bp-cap');
    if (!caption) {
      caption = document.createElement('div');
      caption.className = 'bp-cap';
      frame.append(caption);
    }
    var count = figure.querySelector('.bp-count');
    if (count) count.remove();
    var position = POSITIONS[index];
    figure.setAttribute('data-wishy-photo-frame', '');
    figure.setAttribute('data-photo-index', String(index));
    figure.style.setProperty('--wishy-photo-right', position[0]);
    figure.style.setProperty('--wishy-photo-top', position[1]);
    figure.style.setProperty('--wishy-photo-mobile-right', position[2]);
    figure.style.setProperty('--wishy-photo-mobile-top', position[3]);
    figure.style.setProperty('--wishy-photo-rotate', position[4]);
    figure.style.setProperty('--wishy-photo-delay', String(index * -0.45) + 's');
    return { figure: figure, image: image, caption: caption };
  }
  function createFrame(host, index) {
    var figure = document.createElement('figure');
    figure.className = 'birthday-photo';
    host.append(figure);
    return prepareFrame(figure, index);
  }
  function mount() {
    var gallery = document.getElementById('birthday-photo');
    if (!gallery || gallery.getAttribute('data-wishy-gallery-bound') === 'true' || !gallery.parentNode) return;
    gallery.setAttribute('data-wishy-gallery-bound', 'true');
    var host = gallery.parentNode;
    var frames = [prepareFrame(gallery, 0)];
    var revealTimers = [], revealKey = '';
    // 合集（爱心 + 星河等）的蛋糕跑在 #star-frame 里，照片配置由外层页面用 cfg 消息送进来；
    // 这时以外层的修改面板为准：拖动结果写回外层状态，外层再把新配置送回来。
    var lastCfg = null;
    function starHost() {
      try {
        var frame = window.frameElement;
        if (!frame || frame.id !== 'star-frame' || window.parent === window) return null;
        return typeof window.parent.__wzState === 'function' ? window.parent : null;
      } catch (_) { return null; }
    }
    function current() { return lastCfg && starHost() ? lastCfg : state(); }
    // 送礼人在编辑页里可以拖动照片；收礼人看到的位置就是保存下来的位置。
    function editable() {
      if (window.__WISHY_DELIVERY__) return false;
      var hostPage = starHost();
      if (hostPage) {
        try {
          return !hostPage.__BIRTHDAY_CONFIG__ && !hostPage.__WISHY_DELIVERY__
            && !!hostPage.document.querySelector('#birthday-editor,.studio');
        } catch (_) { return false; }
      }
      return typeof window.__wzState === 'function' && !window.__BIRTHDAY_CONFIG__
        && typeof document.querySelector === 'function' && !!document.querySelector('#birthday-editor,.studio');
    }
    function layoutOf(value, index) {
      var layout = Array.isArray(value.photoLayout) ? value.photoLayout[index] : null;
      return layout && isFinite(layout.x) && isFinite(layout.y) ? layout : null;
    }
    function place(entry, layout) {
      var style = entry.figure.style;
      if (layout) {
        style.left = Math.min(100, Math.max(0, layout.x)) + '%';
        style.top = Math.min(100, Math.max(0, layout.y)) + '%';
        style.right = 'auto';
      } else {
        style.left = ''; style.top = ''; style.right = '';
      }
    }
    // 照片出现方式：all 一次全部出现；one 开场结束后一张一张弹出来。
    function reveal(value, photos) {
      var key = (value.photoReveal === 'one' ? 'one:' : 'all:') + photos.length;
      if (key === revealKey) return;
      revealKey = key;
      revealTimers.forEach(function (id) { if (typeof clearTimeout === 'function') clearTimeout(id); }); revealTimers = [];
      frames.forEach(function (entry) { entry.figure.classList.toggle('wz-photo-wait', false); entry.figure.classList.toggle('wz-photo-pop', false); });
      if (value.photoReveal !== 'one' || photos.length < 2) return;
      frames.forEach(function (entry) { entry.figure.classList.toggle('wz-photo-wait', true); });
      (function start(tries) {
        var gate = document.getElementById('audio-gate') || document.getElementById('start-gate');
        if (gate && gate.isConnected && tries < 150) { revealTimers.push(setTimeout(function () { start(tries + 1); }, 200)); return; }
        frames.forEach(function (entry, index) {
          revealTimers.push(setTimeout(function () {
            entry.figure.classList.toggle('wz-photo-wait', false);
            entry.figure.classList.toggle('wz-photo-pop', true);
          }, 600 + index * 1100));
        });
      })(0);
    }
    function saveLayout() {
      var value = current(), photos = sources(value), rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var layout = frames.slice(0, photos.length).map(function (entry, index) {
        var saved = layoutOf(value, index);
        if (saved && !entry.moved) return { x: saved.x, y: saved.y };
        var box = entry.figure.getBoundingClientRect();
        return { x: Math.round((box.left - rect.left) / rect.width * 1000) / 10, y: Math.round((box.top - rect.top) / rect.height * 1000) / 10 };
      });
      frames.forEach(function (entry) { entry.moved = false; });
      var hostPage = starHost();
      if (hostPage) {
        if (lastCfg) lastCfg.photoLayout = layout;
        try {
          var hostState = hostPage.__wzState();
          if (typeof hostPage.__wzApply === 'function') hostPage.__wzApply({ photoLayout: layout });
          else if (hostState) hostState.photoLayout = layout;
          hostPage.dispatchEvent(new hostPage.CustomEvent('wishy:media-change', { detail: { field: 'photoLayout' } }));
        } catch (_) {}
        return;
      }
      if (typeof window.__wzApply === 'function') window.__wzApply({ photoLayout: layout });
      else value.photoLayout = layout;
      window.dispatchEvent(new CustomEvent('wishy:media-change', { detail: { field: 'photoLayout' } }));
    }
    function bindDrag(entry) {
      if (entry.dragBound) return;
      entry.dragBound = true;
      var drag = null;
      entry.figure.addEventListener('pointerdown', function (event) {
        if (!editable() || !entry.figure.classList.contains('has-photo')) return;
        event.preventDefault(); event.stopPropagation();
        var box = entry.figure.getBoundingClientRect(), rect = host.getBoundingClientRect();
        drag = { id: event.pointerId, dx: event.clientX - box.left, dy: event.clientY - box.top, rect: rect, w: box.width, h: box.height };
        entry.figure.classList.toggle('wz-photo-dragging', true);
        try { entry.figure.setPointerCapture(event.pointerId); } catch (_) {}
      });
      entry.figure.addEventListener('pointermove', function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        event.preventDefault(); event.stopPropagation();
        var r = drag.rect;
        var left = Math.max(0, Math.min(r.width - drag.w, event.clientX - r.left - drag.dx));
        var top = Math.max(0, Math.min(r.height - drag.h, event.clientY - r.top - drag.dy));
        entry.moved = true;
        place(entry, { x: left / r.width * 100, y: top / r.height * 100 });
      });
      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        drag = null;
        entry.figure.classList.toggle('wz-photo-dragging', false);
        if (entry.moved) saveLayout();
      }
      entry.figure.addEventListener('pointerup', end);
      entry.figure.addEventListener('pointercancel', end);
    }
    function paint(value) {
      value = value || current();
      var photos = sources(value), wanted = Math.max(1, photos.length);
      while (frames.length < wanted) frames.push(createFrame(host, frames.length));
      while (frames.length > wanted) frames.pop().figure.remove();
      frames.forEach(function (entry, index) {
        var source = photos[index] || '';
        if (source) entry.image.src = source; else entry.image.removeAttribute('src');
        entry.figure.classList.toggle('has-photo', !!source);
        entry.figure.classList.toggle('polaroid', value.photoStyle === 'polaroid');
        entry.figure.setAttribute('data-photo-count', String(photos.length));
        entry.caption.textContent = value.photoStyle === 'polaroid' ? String(value.photoCaption || '').slice(0, 20) : '';
        entry.figure.tabIndex = -1;
        entry.figure.setAttribute('aria-label', source ? '照片 ' + (index + 1) + '，共 ' + photos.length + ' 张' : '送礼人选择的照片');
        entry.figure.classList.toggle('wz-photo-movable', editable() && !!source);
        if (editable() && source) entry.figure.title = '按住照片可以拖动位置';
        else entry.figure.removeAttribute('title');
        if (!entry.moved) place(entry, layoutOf(value, index));
        bindDrag(entry);
      });
      reveal(value, photos);
    }
    window.addEventListener('wishy:photos-changed', function () { paint(); });
    window.addEventListener('wishy:particle-change', function () { paint(); });
    window.addEventListener('message', function (event) {
      var data = event.data;
      if (window.parent !== window && event.source === window.parent && data && data.key === 'cfg'
          && data.cfg && typeof data.cfg === 'object' && !Array.isArray(data.cfg)) { lastCfg = data.cfg; paint(data.cfg); }
    });
    paint();
  }

  var style = document.createElement('style');
  style.textContent = '.birthday-photo[data-wishy-photo-frame]{right:var(--wishy-photo-right);top:var(--wishy-photo-top);width:clamp(92px,11vw,150px);animation-delay:var(--wishy-photo-delay);pointer-events:none}.birthday-photo[data-wishy-photo-frame] .bp-frame{transform:rotate(var(--wishy-photo-rotate))}.birthday-photo[data-wishy-photo-frame].wz-photo-movable{pointer-events:auto;cursor:grab;touch-action:none}.birthday-photo[data-wishy-photo-frame].wz-photo-dragging{cursor:grabbing;z-index:40;animation:none}.birthday-photo[data-wishy-photo-frame].wz-photo-dragging .bp-frame{outline:2px dashed rgba(255,214,234,.9);outline-offset:4px}.birthday-photo[data-wishy-photo-frame].wz-photo-wait{visibility:hidden;opacity:0}.birthday-photo[data-wishy-photo-frame].wz-photo-pop{animation:wzPhotoPop .75s cubic-bezier(.2,.9,.3,1.25) both}@keyframes wzPhotoPop{from{opacity:0;transform:translateY(14px) scale(.6)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.birthday-photo[data-wishy-photo-frame].wz-photo-pop{animation:none}}@media(max-width:700px){.birthday-photo[data-wishy-photo-frame]{right:var(--wishy-photo-mobile-right);top:var(--wishy-photo-mobile-top);width:clamp(72px,22vw,88px)}.birthday-photo[data-wishy-photo-frame][data-photo-count="1"]{right:14px;top:96px;width:110px}.birthday-photo[data-wishy-photo-frame] .bp-frame{padding:5px;border-radius:10px}.birthday-photo[data-wishy-photo-frame] .bp-frame img{border-radius:7px}}';
  document.head.append(style);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
