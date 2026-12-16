/* 「弹窗变烟花」：所有带爱心弹窗的合集共用这一份效果（爱心弹窗 + 星河/百合/雪山、三合一、定制台、交付礼物）。
   顺序与「生日祝福-爱心星河-爱心变烟花」一致：先切到下一个场景（弹窗留在最上层），
   等场景开场完成后，挑出几个弹窗依次发光、缩成光点，沿弧线拖着光尾飞到场景上方炸成烟花并蹦出祝福语；
   没被挑中的弹窗慢慢淡出。下一个场景自己的开场（星河、流星雨、烛光自下而上渐入）照常播放。 */
(function (root) {
  "use strict";
  if (root.WishyHeartFireworks) return;
  var STYLE_ID = "wishy-heart-fireworks-style";
  var COLORS = [["#fff3c4", "rgba(255,200,110,.85)"], ["#ffd6ea", "rgba(255,120,190,.85)"], ["#d9f1ff", "rgba(110,190,255,.85)"], ["#efe2ff", "rgba(170,130,255,.85)"], ["#e0ffef", "rgba(110,240,180,.8)"]];
  var live = new Set();
  var run = 0;

  function css(doc) {
    if (doc.getElementById(STYLE_ID)) return;
    var style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".wz-spark-pick{box-shadow:0 0 0 2px #fff,0 0 26px 8px rgba(255,214,140,.9)!important;filter:brightness(1.08)!important}" +
      ".wz-to-spark{border-radius:50%!important;background-color:#fff6d8!important;background-image:none!important;border-color:#fff6d8!important;box-shadow:0 0 120px 60px rgba(255,205,120,.95),0 0 40px 18px #fff!important;filter:none!important}" +
      ".wz-to-spark>*{opacity:0!important;transition:opacity .18s}" +
      ".wz-spark-trail{position:fixed;z-index:5950;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;pointer-events:none;background:#fff3c8;box-shadow:0 0 8px 3px rgba(255,190,100,.9)}" +
      ".wz-fw-spark{position:fixed;z-index:5960;left:0;top:0;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;pointer-events:none;box-shadow:0 0 8px 3px currentColor}" +
      ".wz-fw-flash{position:fixed;z-index:5955;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0 14%,#fff4c8 30%,rgba(255,185,107,.6) 55%,transparent 72%)}" +
      ".wz-bless-word{position:fixed;left:0;top:0;z-index:5970;pointer-events:none;white-space:nowrap;font:400 var(--fs,14px)/1.3 \"PingFang SC\",\"Microsoft YaHei\",\"Noto Sans SC\",system-ui,sans-serif;letter-spacing:.08em;color:var(--c,#fff3c4);text-shadow:0 1px 2px rgba(8,5,25,.9),0 0 8px var(--g,rgba(255,200,120,.75)),0 0 16px var(--g,rgba(255,170,90,.4));will-change:transform,opacity}";
    (doc.head || doc.documentElement).appendChild(style);
  }

  function track(element) { live.add(element); return element; }
  function drop(element) { live.delete(element); if (element && element.remove) element.remove(); }
  function after(animation, done) {
    if (!animation) { setTimeout(done, 0); return; }
    animation.onfinish = done;
    animation.oncancel = done;
  }
  function animate(element, frames, options) {
    try { if (typeof element.animate === "function") return element.animate(frames, options); } catch (error) {}
    return null;
  }

  /* 祝福语：电脑上绕着烟花中心散开；手机屏幕窄时一句一行，竖着排在烟花中心，避免挤在一行。 */
  function words(x, y, list) {
    var width = root.innerWidth, height = root.innerHeight, count = list.length;
    var radius = Math.min(120, Math.max(70, width * .09)), start = Math.random() * 6.283, narrow = width < 700;
    list.forEach(function (text, index) {
      var element = track(document.createElement("div")), color = COLORS[Math.random() * COLORS.length | 0];
      element.className = "wz-bless-word";
      element.textContent = text;
      element.style.setProperty("--c", color[0]);
      element.style.setProperty("--g", color[1]);
      element.style.setProperty("--fs", (width < 600 ? 12 : 14) + Math.round(Math.random() * 2) + "px");
      document.body.appendChild(element);
      var angle = start + index * 6.283 / count + (Math.random() - .5) * .4, distance = radius * (.8 + Math.random() * .35), half = element.offsetWidth / 2;
      var dx = narrow ? 0 : Math.cos(angle) * distance;
      var dy = narrow ? (index - (count - 1) / 2) * Math.max(30, element.offsetHeight * 1.9) : Math.sin(angle) * distance * .75;
      var tx = Math.max(half + 10, Math.min(width - half - 10, x + dx)), ty = Math.max(24, Math.min(height - 80, y + dy));
      dx = tx - x; dy = ty - y;
      after(animate(element, [
        { transform: "translate(" + x + "px," + y + "px) translate(-50%,-50%) scale(.3)", opacity: 0 },
        { transform: "translate(" + (x + dx * .85) + "px," + (y + dy * .85) + "px) translate(-50%,-50%) scale(1.04)", opacity: 1, offset: .2 },
        { transform: "translate(" + (x + dx) + "px," + (y + dy) + "px) translate(-50%,-50%) scale(1)", opacity: 1, offset: .72 },
        { transform: "translate(" + (x + dx) + "px," + (y + dy + 28) + "px) translate(-50%,-50%) scale(.97)", opacity: 0 },
      ], { duration: 4200 + Math.random() * 600, delay: 80, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }), function () { drop(element); });
    });
  }

  /* 下一个场景没有 3D 烟花时（玫瑰、交付沙箱）用画布烟花：照搬星河蛋糕里 3D 烟花的参数
     （牡丹 / 菊花 / 双层 / 噼啪 / 垂柳五种、颜色、拖尾、闪烁、噼啪小爆、重力和阻力、爆炸声），
     这样「爱心 + 玫瑰 + 星河」和「爱心 + 星河蛋糕」炸开的样子一致。祝福语排布与 3D 版相同。 */
  var PALETTE = { rose: [2.6, .75, 1.5], gold: [2.7, 1.8, .6], ice: [.8, 1.9, 2.9], lilac: [1.7, 1.1, 2.9], white: [2.5, 2.4, 2.3], mint: [.8, 2.7, 1.6], red: [2.9, .55, .45], blue: [.45, .95, 3], orange: [2.9, 1.3, .35], purple: [1.9, .6, 2.9], cyan: [.5, 2.5, 2.8] };
  var KINDS = ["peony", "chrys", "double", "crackle", "willow", "peony"];
  var fx = { canvas: null, ctx: null, parts: [], raf: 0, last: 0, audio: null, noise: null };
  function unit() { return Math.min(root.innerHeight || 600, (root.innerWidth || 400) * 1.25) / 4.9; } // 3D 场景里 1 个单位约占的像素
  function boom() {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!fx.audio) {
        fx.audio = new AC();
        var rate = fx.audio.sampleRate, buffer = fx.audio.createBuffer(1, Math.floor(rate * 1.3), rate), data = buffer.getChannelData(0);
        for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        fx.noise = buffer;
      }
      var c = fx.audio;
      if (c.state !== "running") c.resume();
      var t = c.currentTime + .01;
      var low = c.createBufferSource(); low.buffer = fx.noise;
      var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(110, t + .8);
      var g1 = c.createGain(); g1.gain.setValueAtTime(1e-4, t); g1.gain.exponentialRampToValueAtTime(.75, t + .012); g1.gain.exponentialRampToValueAtTime(1e-4, t + 1.15);
      low.connect(lp); lp.connect(g1); g1.connect(c.destination); low.start(t); low.stop(t + 1.25);
      var high = c.createBufferSource(); high.buffer = fx.noise; high.playbackRate.value = 1.6;
      var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2200;
      var g2 = c.createGain(); g2.gain.setValueAtTime(1e-4, t + .05); g2.gain.exponentialRampToValueAtTime(.22, t + .07); g2.gain.exponentialRampToValueAtTime(1e-4, t + .6);
      high.connect(hp); hp.connect(g2); g2.connect(c.destination); high.start(t + .05); high.stop(t + .65);
    } catch (error) {}
  }
  function layer() {
    if (fx.canvas && fx.canvas.isConnected) return fx.ctx;
    var canvas = document.createElement("canvas");
    if (typeof canvas.getContext !== "function" || typeof root.requestAnimationFrame !== "function") return null; // 没有画布的环境只出祝福语
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:5958;pointer-events:none";
    document.body.appendChild(canvas);
    fx.canvas = canvas; fx.ctx = canvas.getContext("2d");
    return fx.ctx;
  }
  function rgb(c, k) {
    return "rgba(" + Math.min(255, c[0] / 2.6 * 255 | 0) + "," + Math.min(255, c[1] / 2.6 * 255 | 0) + "," + Math.min(255, c[2] / 2.6 * 255 | 0) + "," + k.toFixed(3) + ")";
  }
  function spray(x, y, colors, count, speed, o) {
    var u = unit();
    for (var b = 0; b < count; b++) {
      var k = 1 - 2 * (b + .5) / count, r = Math.sqrt(1 - k * k), g = b * 2.39996 + Math.random() * .05, sp = speed * (.92 + Math.random() * .12) * u;
      var life = o.life[0] + Math.random() * (o.life[1] - o.life[0]), c0 = colors[b % colors.length];
      fx.parts.push({ x: x, y: y, vx: Math.cos(g) * r * sp, vy: -k * sp, c0: c0, c1: o.c1 || colors[(b + 1) % colors.length], life: life, max: life,
        size: o.size * (.8 + Math.random() * .5), tails: o.tails, drag: o.drag, grav: o.grav * u, glitter: Math.random() < o.glitter, crackle: Math.random() < o.crackle, hist: [] });
    }
  }
  function crackle(p) {
    var u = unit();
    for (var i = 0; i < 6; i++) {
      var a = Math.random() * 6.283, sp = (.5 + Math.random() * .5) * .5 * u;
      fx.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c0: [3, 2.6, 1.6], c1: PALETTE.gold, life: .35 + Math.random() * .3, max: .6, size: .9, tails: 1, drag: 2.5, grav: .4 * u, glitter: true, hist: [] });
    }
  }
  function frame(now) {
    var ctx = fx.ctx, canvas = fx.canvas;
    if (!ctx || !canvas.isConnected) { fx.raf = 0; fx.parts = []; return; }
    var dt = Math.min(.05, Math.max(0, (now - fx.last) / 1000)); fx.last = now;
    var dpr = Math.min(2, root.devicePixelRatio || 1), w = root.innerWidth, h = root.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    var next = [];
    for (var i = 0; i < fx.parts.length; i++) {
      var p = fx.parts[i];
      p.life -= dt;
      if (p.life <= 0) { if (p.crackle) crackle(p); continue; }
      var t = p.life / p.max;
      if (p.flash) {
        var radius = p.size * 2.6 * (1.4 - t * .4), glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        glow.addColorStop(0, rgb([3, 3, 3], .9 * t)); glow.addColorStop(.25, rgb(p.c0, .55 * t)); glow.addColorStop(1, rgb(p.c0, 0));
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, 6.283); ctx.fill();
        next.push(p); continue;
      }
      var drag = Math.exp(-p.drag * dt);
      p.vx *= drag; p.vy = p.vy * drag + p.grav * dt;
      p.hist.push(p.x, p.y);
      if (p.hist.length > p.tails * 2) p.hist.splice(0, p.hist.length - p.tails * 2);
      p.x += p.vx * dt; p.y += p.vy * dt;
      var mix = 1 - t, col = [p.c0[0] + (p.c1[0] - p.c0[0]) * mix, p.c0[1] + (p.c1[1] - p.c0[1]) * mix, p.c0[2] + (p.c1[2] - p.c0[2]) * mix];
      var alpha = Math.min(1, t * 1.8) * (p.glitter ? .35 + Math.random() * .65 : 1), size = p.size * 1.25;
      if (p.hist.length >= 2) {
        ctx.strokeStyle = rgb(col, alpha * .45); ctx.lineWidth = size;
        ctx.beginPath(); ctx.moveTo(p.hist[0], p.hist[1]);
        for (var j = 2; j < p.hist.length; j += 2) ctx.lineTo(p.hist[j], p.hist[j + 1]);
        ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.fillStyle = rgb(col, alpha * .22); ctx.beginPath(); ctx.arc(p.x, p.y, size * 2.6, 0, 6.283); ctx.fill();
      ctx.fillStyle = rgb([col[0] * .6 + 1.1, col[1] * .6 + 1.1, col[2] * .6 + 1.1], alpha); ctx.beginPath(); ctx.arc(p.x, p.y, size * .8, 0, 6.283); ctx.fill();
      next.push(p);
    }
    fx.parts = next;
    if (fx.parts.length) fx.raf = root.requestAnimationFrame(frame);
    else { fx.raf = 0; ctx.clearRect(0, 0, w, h); }
  }
  function domBurst(x, y, list) {
    // 组合礼物里玫瑰等场景单独打开时只调用 burst，不经过 play()：这里也要先装上祝福语的样式。
    css(document);
    if (!layer()) { if (list && list.length) setTimeout(function () { words(x, y, list); }, 0); return; }
    var names = Object.keys(PALETTE), pick = function () { return PALETTE[names[Math.random() * names.length | 0]]; };
    var colors = [pick(), pick(), Math.random() < .5 ? PALETTE.white : pick()], kind = KINDS[Math.random() * KINDS.length | 0];
    var full = !(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches), speed = 2.3 + Math.random() * .7;
    if (kind === "willow") spray(x, y, colors, full ? 220 : 80, speed * .95, { life: [2.6, 3.4], size: 1.4, tails: 7, drag: 1.7, grav: .62, glitter: .45, crackle: 0, c1: PALETTE.gold });
    else if (kind === "chrys") spray(x, y, colors, full ? 280 : 90, speed, { life: [2, 2.6], size: 1.5, tails: 8, drag: 1.45, grav: .3, glitter: .6, crackle: .12 });
    else if (kind === "crackle") spray(x, y, colors, full ? 200 : 70, speed * .9, { life: [1.4, 1.9], size: 1.5, tails: 4, drag: 1.6, grav: .35, glitter: .2, crackle: .75 });
    else if (kind === "double") {
      spray(x, y, colors, full ? 240 : 80, speed, { life: [1.9, 2.5], size: 1.6, tails: 5, drag: 1.5, grav: .32, glitter: .25, crackle: .1 });
      spray(x, y, colors.slice().reverse(), full ? 120 : 40, speed * .5, { life: [1.6, 2.1], size: 1.7, tails: 3, drag: 1.5, grav: .3, glitter: .5, crackle: 0, c1: PALETTE.white });
    } else spray(x, y, colors, full ? 300 : 90, speed, { life: [1.9, 2.6], size: 1.6, tails: 5, drag: 1.5, grav: .32, glitter: .3, crackle: .15 });
    fx.parts.push({ x: x, y: y, c0: colors[0], life: .42, max: .42, size: 34, flash: true });
    boom();
    if (!fx.raf) { fx.last = root.performance ? root.performance.now() : Date.now(); fx.raf = root.requestAnimationFrame(frame); }
    if (list && list.length) setTimeout(function () { words(x, y, list); }, 0);
  }

  function sparkDot(x, y) {
    var dot = track(document.createElement("div"));
    dot.className = "wz-spark-trail";
    dot.style.left = x + "px";
    dot.style.top = y + "px";
    document.body.appendChild(dot);
    after(animate(dot, [{ opacity: .95, scale: 1 }, { opacity: 0, scale: .2 }], { duration: 520, easing: "ease-out", fill: "forwards" }), function () { drop(dot); });
  }

  function frameWindow(target) {
    try { return target && target.tagName === "IFRAME" ? target.contentWindow : null; } catch (error) { return null; }
  }

  /* 在下一个场景里炸开：同源星河/百合/雪山场景用场景内的 3D 烟花，其余用页面层光点烟花。 */
  function sceneBurst(options, target, x, y, list) {
    if (typeof options.burst === "function") {
      try { if (options.burst(x, y, list) !== false) return; } catch (error) {}
    }
    var scene = frameWindow(target);
    try {
      if (scene && typeof scene.__blessBurst === "function") {
        var rect = target.getBoundingClientRect();
        var scaleX = rect.width / (scene.innerWidth || rect.width) || 1, scaleY = rect.height / (scene.innerHeight || rect.height) || 1;
        scene.__blessBurst((x - rect.left) / scaleX, (y - rect.top) / scaleY, list);
        return;
      }
    } catch (error) {}
    domBurst(x, y, list);
  }

  function launch(options, element, target, left, list, done) {
    var box = element.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    var area = target && target.getBoundingClientRect ? target.getBoundingClientRect() : { left: 0, top: 0, width: root.innerWidth, height: root.innerHeight };
    if (!area.width || !area.height) area = { left: 0, top: 0, width: root.innerWidth, height: root.innerHeight };
    var width = area.width, height = area.height, narrow = width < 700;
    var tx = area.left + width * (left ? (narrow ? .14 : .13) + Math.random() * .14 : (narrow ? .72 : .73) + Math.random() * .14);
    var ty = area.top + height * (.16 + Math.random() * .2);
    element.style.zIndex = "5900";
    element.style.transition = "background-color .35s ease, border-radius .35s ease, box-shadow .35s ease, border-color .35s ease";
    element.classList.add("wz-spark-pick");
    setTimeout(function () {
      if (!element.isConnected) { done(null); return; }
      element.classList.add("wz-to-spark");
      after(animate(element, [{ scale: 1.12 }, { scale: .07 }], { duration: 520, easing: "cubic-bezier(.55,0,.75,1)", fill: "forwards" }), function () {
        if (!element.isConnected) { done(null); return; }
        var dx = tx - cx, dy = ty - cy, lift = -Math.min(170, Math.abs(dy) * .5 + 70);
        var flight = animate(element, [
          { translate: "0px 0px", scale: .07 },
          { translate: (dx * .5) + "px " + (dy * .5 + lift) + "px", scale: .065, offset: .5 },
          { translate: dx + "px " + dy + "px", scale: .055 },
        ], { duration: 950, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
        var trail = setInterval(function () {
          var now = element.getBoundingClientRect();
          sparkDot(now.left + now.width / 2, now.top + now.height / 2);
        }, 26);
        after(flight, function () {
          clearInterval(trail);
          var arrived = element.isConnected;
          drop(element);
          if (arrived) sceneBurst(options, target, tx, ty, list);
          done(arrived ? { x: tx, y: ty, words: list } : null);
        });
      });
    }, 380);
  }

  /* 等下一个场景真正出现：3D 场景要等烟花接口和开场浮层都就绪，其他场景等页面加载完成。 */
  function whenReady(options, target, token, callback) {
    var tries = 0;
    (function check() {
      if (token !== run) return;
      var ok = false;
      if (typeof options.ready === "function") {
        try { ok = !!options.ready(); } catch (error) { ok = true; }
      } else {
        var scene = frameWindow(target);
        try {
          if (!scene) ok = true;
          else {
            var doc = scene.document, gate = doc && doc.getElementById("audio-gate");
            var loaded = doc && doc.readyState === "complete" && doc.URL !== "about:blank";
            ok = !gate && (typeof scene.__blessBurst === "function" || (loaded && tries >= 8));
          }
        } catch (error) { ok = tries >= 8; }
      }
      if (!ok && ++tries < 60) { setTimeout(check, 200); return; }
      callback();
    })();
  }

  function shuffled(list) {
    var first = list.shift();
    for (var index = list.length - 1; index > 0; index--) {
      var swap = Math.random() * (index + 1) | 0, value = list[index];
      list[index] = list[swap]; list[swap] = value;
    }
    if (first !== undefined) list.unshift(first);
    return list;
  }

  /**
   * 播放「弹窗变烟花」。
   * popups: 爱心弹窗元素，调用方先把它们从自己的弹窗列表里拿出来，切场景时不要删除；
   * target: 下一个场景（iframe 或元素），烟花落在它的上方；enter: 切到下一个场景；
   * phrases: 祝福语；shuffle: 默认祝福语时保留第一句、其余打乱；burst/ready: 自定义落点烟花和就绪判断。
   * 返回每朵烟花的位置和祝福语。
   */
  function play(options) {
    options = options || {};
    var token = ++run;
    var entered = false;
    var enter = function () {
      if (entered) return;
      entered = true;
      if (typeof options.enter === "function") options.enter();
    };
    var popups = Array.prototype.slice.call(options.popups || []).filter(function (element) { return element && element.isConnected; });
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !popups.length) {
      popups.forEach(function (element) { element.remove(); });
      enter();
      return Promise.resolve([]);
    }
    css(document);
    var phrases = Array.prototype.slice.call(options.phrases || []).map(function (text) { return String(text || "").trim(); }).filter(Boolean);
    if (!phrases.length) phrases = ["生日快乐"];
    if (options.shuffle) phrases = shuffled(phrases);
    popups.forEach(function (element, index) {
      track(element);
      element.style.zIndex = String(5600 + index);
      element.style.pointerEvents = "none";
    });
    enter();
    var target = options.target || null;
    var total = Math.min(9, Math.max(5, Math.ceil(phrases.length / 3)));
    var step = popups.length / total, chosen = [];
    for (var index = 0; index < total && popups.length; index++) {
      var pick = popups[Math.min(popups.length - 1, Math.floor(index * step + step / 2))];
      if (chosen.indexOf(pick) < 0) chosen.push(pick);
    }
    var rest = popups.filter(function (element) { return chosen.indexOf(element) < 0; });
    return new Promise(function (resolve) {
      whenReady(options, target, token, function () {
        rest.forEach(function (element) {
          after(animate(element, [{ opacity: 1 }, { opacity: 0, scale: .9 }], { duration: 700, delay: Math.random() * 700, easing: "ease-in", fill: "forwards" }), function () { drop(element); });
        });
        var bursts = [], waiting = chosen.length, cursor = 0, launched = 0;
        if (!waiting) { resolve(bursts); return; }
        (function next() {
          if (token !== run || launched >= chosen.length) return;
          var list = phrases.slice(cursor, cursor + 3);
          cursor += 3;
          if (!list.length) { cursor = 3; list = phrases.slice(0, 3); }
          launch(options, chosen[launched], target, launched % 2 === 0, list, function (burst) {
            if (burst) bursts.push(burst);
            if (--waiting === 0) resolve(bursts);
          });
          launched++;
          setTimeout(next, launched === 1 ? 2400 : 2100);
        })();
      });
    });
  }

  /** 中途返回上一个场景时，收掉还在飞的弹窗、光尾和祝福语。 */
  function cancel() {
    run++;
    fx.parts = [];
    live.forEach(function (element) { if (element && element.remove) element.remove(); });
    live.clear();
  }

  root.WishyHeartFireworks = { play: play, cancel: cancel, burst: domBurst };
})(window);
