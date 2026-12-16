/* 爱心弹窗默认背景图上的字：可换成别的节日或自己写；英文界面里背景只出现英文。
 * 页面只需在 applyBg 里调用 WishyHeartBg.image(S)，并用 WishyHeartBg.onChange(applyBg) 在生成完成后重新套用。 */
(function () {
  'use strict';
  if (window.WishyHeartBg) return;
  var BASE = 'heart-bg/';
  var DEFAULT_ZH = '生日快乐';
  // 节日快捷：中文界面用现成的手写图，英文界面只用英文那一行重新画。
  var PRESETS = [
    { zh: '生日快乐', en: 'Happy Birthday', file: '' },
    { zh: '圣诞节快乐', en: 'Merry Christmas', file: 'christmas.jpg' },
    { zh: '纪念日快乐', en: 'Happy Anniversary', file: 'anniversary.jpg' },
    { zh: '新年快乐', en: 'Happy New Year', file: 'newyear.jpg' },
    { zh: '情人节快乐', en: "Happy Valentine's Day", file: 'valentine.jpg' },
    { zh: '万圣节快乐', en: 'Happy Halloween', file: 'halloween.jpg' }
  ];
  var CJK = /[　-ヿ㐀-鿿豈-﫿＀-￯]/;
  var listeners = [], cache = {}, pending = {};
  // 英文统一用站内自带的手写体，任何手机电脑画出来都是同一种手写 Happy Birthday。
  var scriptFont = null;
  function loadScriptFont() {
    if (!scriptFont) {
      try {
        scriptFont = window.FontFace && document.fonts
          ? new FontFace('WishyInkScript', 'url(fonts/ink-script.woff2)').load().then(function (face) { document.fonts.add(face); }).catch(function () {})
          : Promise.resolve();
      } catch (e) { scriptFont = Promise.resolve(); }
    }
    return scriptFont;
  }

  function locale() {
    if (window.WishyDefaults) return window.WishyDefaults.locale();
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (lang === 'en' || lang === 'ja') return lang;
    if (lang === 'zh-cn') return 'zh-CN';
    try { var saved = localStorage.getItem('wishy.locale'); if (saved === 'en' || saved === 'ja') return saved; } catch (e) {}
    return 'zh-CN';
  }
  function english() { return locale() === 'en'; }
  function clean(value, max) { return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max); }
  function presetByZh(title) { for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].zh === title) return PRESETS[i]; return null; }

  /** 当前语言下背景上应该写什么：{ title, sub, preset }；null 表示用页面自带的默认图。 */
  function plan(state) {
    // 中文大字最多 10 个字；英文节日名（如 Happy Valentine's Day）更长，放宽到 30 个字符，避免被截断。
    var rawTitle = state && state.bgTitle, title = clean(rawTitle, CJK.test(String(rawTitle || '')) ? 10 : 30), sub = clean(state && state.bgSub, 30);
    if (english()) {
      // 英文界面：背景里只能有英文。中文大字换成下面那行英文或对应节日的英文。
      var text = title && !CJK.test(title) ? title : (sub && !CJK.test(sub) ? sub : (presetByZh(title || DEFAULT_ZH) || PRESETS[0]).en);
      return { title: text, sub: '', latin: true };
    }
    if (!title || (title === DEFAULT_ZH && (!sub || /^happy birthday$/i.test(sub)))) return null;
    var preset = presetByZh(title);
    if (preset && preset.file && (!sub || sub === preset.en)) return { preset: preset.file };
    return { title: title, sub: sub, latin: !CJK.test(title) };
  }

  function draw(job, done) {
    var image = new Image();
    image.onload = function () {
      var W = image.naturalWidth, H = image.naturalHeight, canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      var x = canvas.getContext('2d');
      x.drawImage(image, 0, 0);
      var zh = '"STXingkai","华文行楷","Xingkai SC","Kaiti SC","STKaiti","KaiTi","楷体",serif';
      var en = '"WishyInkScript","Snell Roundhand","Segoe Script","Brush Script MT","Lucida Handwriting",cursive';
      var cy = H * 0.47, size;
      x.textBaseline = 'middle';
      if (job.latin) {
        // 英文大字：手写体，自动缩放到画面宽度的一半左右，略微倾斜。
        // 背景是 cover 铺满：竖屏手机只看得到图片中间一条，按屏幕实际能看到的宽度排字，太长就拆成两行。
        var maxW = W * Math.min(0.6, visibleFraction(W, H) * 0.84);
        size = H * 0.13;
        x.font = '400 ' + size + 'px ' + en;
        var lines = [job.title], tw = x.measureText(job.title).width;
        if (tw > maxW && job.title.indexOf(' ') > 0 && visibleFraction(W, H) < 0.7) {
          var words = job.title.split(' '), best = null;
          for (var k = 1; k < words.length; k++) {
            var a = words.slice(0, k).join(' '), c = words.slice(k).join(' ');
            var wide = Math.max(x.measureText(a).width, x.measureText(c).width);
            if (!best || wide < best.wide) best = { lines: [a, c], wide: wide };
          }
          lines = best.lines; tw = best.wide;
        }
        if (tw > maxW) { size *= maxW / tw; x.font = '400 ' + size + 'px ' + en; }
        x.save(); x.translate(W / 2, cy); x.rotate(-0.04);
        x.textAlign = 'center'; x.fillStyle = '#ec5a86';
        x.shadowColor = 'rgba(236,90,134,.35)'; x.shadowBlur = size * 0.06;
        lines.forEach(function (line, i) { x.fillText(line, 0, (i - (lines.length - 1) / 2) * size * 1.05); });
        x.restore();
      } else {
        size = H * 0.13;
        x.font = '700 ' + size + 'px ' + zh;
        var chars = Array.from(job.title), gap = size * 0.12;
        var width = x.measureText(job.title).width + gap * (chars.length - 1);
        if (width > W * 0.44) { size *= (W * 0.44) / width; x.font = '700 ' + size + 'px ' + zh; gap = size * 0.12; }
        var widths = chars.map(function (ch) { return x.measureText(ch).width; });
        var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (chars.length - 1), px = W / 2 - total / 2;
        x.save(); x.fillStyle = '#ec5a86'; x.shadowColor = 'rgba(236,90,134,.35)'; x.shadowBlur = size * 0.05;
        chars.forEach(function (ch, i) {
          var dy = Math.sin(i * 1.7 + 0.6) * size * 0.06, rot = Math.sin(i * 2.3 + 1.1) * 0.06;
          x.save(); x.translate(px + widths[i] / 2, cy + dy); x.rotate(rot - 0.03); x.fillText(ch, -widths[i] / 2, 0); x.restore();
          px += widths[i] + gap;
        });
        x.restore();
      }
      if (job.sub) {
        var es = size * 0.62;
        x.font = '400 ' + es + 'px ' + en;
        var ew = x.measureText(job.sub).width;
        if (ew > W * 0.46) { es *= (W * 0.46) / ew; x.font = '400 ' + es + 'px ' + en; }
        x.save(); x.translate(W / 2 + size * 0.08, cy + size * 0.55); x.rotate(-0.02);
        x.textAlign = 'center'; x.fillStyle = 'rgba(240,108,150,.62)'; x.fillText(job.sub, 0, 0); x.restore();
      }
      try { done(canvas.toDataURL('image/jpeg', 0.86)); } catch (e) { done(''); }
    };
    image.onerror = function () { done(''); };
    image.src = BASE + 'clean.jpg';
  }

  // 屏幕上能看到的图片宽度占比（背景按 cover 居中铺满）。
  function visibleFraction(W, H) {
    var vw = window.innerWidth || 1, vh = window.innerHeight || 1;
    return Math.min(1, (vw / vh) / (W / H));
  }
  function aspectKey() {
    var r = (window.innerWidth || 1) / (window.innerHeight || 1);
    return r < 0.62 ? 'p' : r < 1.1 ? 's' : 'l';
  }

  function notify() { listeners.slice().forEach(function (fn) { try { fn(); } catch (e) {} }); }

  /** 返回要铺在爱心背景上的图片地址；'' 表示用页面自带默认图。生成中先给不带字的底图。 */
  function imageFor(state) {
    if (state && state.bgMode === 'color') return '';
    var job = plan(state);
    document.documentElement.classList.toggle('wz-bg-en', english());
    if (!job) return '';
    if (job.preset) return BASE + job.preset;
    var key = (job.latin ? 'L' + aspectKey() : 'C') + '|' + job.title + '|' + job.sub;
    if (cache[key]) return cache[key];
    if (!pending[key]) {
      pending[key] = true;
      loadScriptFont().then(function () {
        draw(job, function (url) { pending[key] = false; if (url) { cache[key] = url; notify(); } });
      });
    }
    return BASE + 'clean.jpg';
  }

  // 英文界面里，页面自带的中文「生日快乐」底图在第一帧就换成不带字的底图，避免闪出中文。
  var style = document.createElement('style');
  style.textContent = 'html.wz-bg-en,html.wz-bg-en body{background-image:url(' + BASE + 'clean.jpg)}';
  (document.head || document.documentElement).appendChild(style);
  document.documentElement.classList.toggle('wz-bg-en', english());
  // 语言在页面加载后才确定或被切换时，重新套用背景。
  new MutationObserver(function () {
    document.documentElement.classList.toggle('wz-bg-en', english());
    var old = document.querySelector('.wz-bgt');
    if (old && old.dataset.locale !== locale()) { old.remove(); mountEditor(); }
    notify();
  })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // 修改面板里的节日快捷按钮和两个输入框（页面通用的 data-key 处理负责保存）。
  var lastAspect = aspectKey();
  addEventListener('resize', function () { var a = aspectKey(); if (a !== lastAspect) { lastAspect = a; notify(); } });

  function mountEditor() {
    var anchor = document.getElementById('be-bg-default');
    var row = anchor && anchor.closest('.st-actions');
    if (!row || document.getElementById('be-bgt-quick')) return;
    var en = english();
    var wrap = document.createElement('div');
    wrap.className = 'wz-bgt';
    wrap.dataset.locale = locale();
    wrap.innerHTML = '<p class="st-sub">背景图上的字<span class="st-sub-note">' + (en ? '' : '改成别的节日或纪念日；选“生日快乐”恢复原图的手写字（只对默认背景图有效）') + '</span></p>'
      + '<div class="st-chips" id="be-bgt-quick"></div>';
    var chips = wrap.querySelector('#be-bgt-quick');
    PRESETS.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button';
      b.textContent = en ? p.en : p.zh;
      b.dataset.title = en ? (p.zh === DEFAULT_ZH ? '' : p.en) : (p.zh === DEFAULT_ZH ? '' : p.zh);
      b.dataset.sub = en || p.zh === DEFAULT_ZH ? '' : p.en;
      chips.appendChild(b);
    });
    var state = function () { return typeof window.__wzState === 'function' ? window.__wzState() : null; };
    var fill = function () {
      var s = state() || {};
      chips.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-on', (s.bgTitle || '') === b.dataset.title); });
    };
    chips.addEventListener('click', function (event) {
      var b = event.target.closest && event.target.closest('button'); if (!b) return;
      var s = state(); if (s) { s.bgMode = 'img'; s.bgSub = ''; }
      // 通过隐藏 input 来触发 data-key 变更处理
      var hidden = document.createElement('input');
      hidden.type = 'hidden'; hidden.dataset.key = 'bgTitle'; hidden.value = b.dataset.title;
      wrap.appendChild(hidden); hidden.dispatchEvent(new Event('input', { bubbles: true }));
      var hiddenSub = document.createElement('input');
      hiddenSub.type = 'hidden'; hiddenSub.dataset.key = 'bgSub'; hiddenSub.value = b.dataset.sub || '';
      wrap.appendChild(hiddenSub); hiddenSub.dispatchEvent(new Event('input', { bubbles: true }));
      fill();
    });
    row.parentNode.insertBefore(wrap, row.nextSibling);
    fill();
    listeners.push(fill);
    document.addEventListener('wishy:features', fill);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountEditor, { once: true });
  else mountEditor();

  window.WishyHeartBg = { image: imageFor, onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); } };
})();
