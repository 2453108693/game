/* 预览计时与场景联动。 */
(function () {
  'use strict';
  if (window.WishyPreview) return;
  if (window.__WISHY_DELIVERY__ === true) {
    window.WishyPreview = { active: false, running: function () { return true; }, tick: function (dt) { return dt; }, draw: function () {}, locked: function () {}, start: function () {} };
    return;
  }
  var parentPreview, elapsed = 0;
  try { if (parent !== window && parent.WishyPreview && parent.WishyPreview.active) parentPreview = parent.WishyPreview; } catch (_) {}
  function running() { return !document.hidden && (!parentPreview || parentPreview.running()); }
  function start() {
    if (parentPreview) return parentPreview.start();
    window.dispatchEvent(new CustomEvent('wishy:preview-start'));
  }
  window.WishyPreview = {
    active: true, running: running, start: start, stop: function () {}, locked: function () {},
    tick: function (dt) { var step = running() ? dt : 0; elapsed += step; return step; },
    time: function () { return elapsed; }, draw: function () {},
  };
})();
