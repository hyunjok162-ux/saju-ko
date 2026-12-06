/* ==========================================================================
   한국어판 · 무료 에디션
   --------------------------------------------------------------------------
   Runs in <head>, before anything else on the page:
     1. opens every reading on this device (the same localStorage flags the
        English site's paid products write) — so nothing is locked here;
     2. marks the document as "waiting for the Korean layer" so the English
        source text is never painted;
     3. mutes the English oracle voice.
   A small observer then keeps the page free of leftover purchase buttons.
   ========================================================================== */
(function () {
  "use strict";

  /* 1. everything open ------------------------------------------------ */
  try {
    [
      "the_four_pillars_paid",
      "the_four_pillars_2027_paid",
      "the_four_pillars_love_paid",
      "the_four_pillars_wealth_paid",
      "the_four_pillars_compat_paid",
      "the_four_pillars_owner"
    ].forEach(function (k) { localStorage.setItem(k, "1"); });
  } catch (e) {}

  window.__KO_FREE = true;

  /* 2. no flash of English -------------------------------------------- */
  document.documentElement.className += " ko-pending";

  /* 3. no English voice ------------------------------------------------ */
  try {
    var NativeAudio = window.Audio;
    window.Audio = function (src) {
      var a = NativeAudio ? new NativeAudio(src) : {};
      try {
        var noop = function () { return Promise.resolve(); };
        a.play = noop;
        a.pause = function () {};
        a.load = function () {};
      } catch (e) {}
      return a;
    };
  } catch (e) {}
  window.fpDockVoice = function () {};
  window.fpDockVoiceState = function () { return { voiceOn: false, playing: false }; };

  /* 4. leftover purchase UI ------------------------------------------- */
  var PRICE = /(US\s?\$|＄|\$\s?\d)/;
  function strip(root) {
    if (!root || !root.querySelectorAll) return;
    var kill = root.querySelectorAll(
      '#fp-buy-bar,#paid-top,#paid-shelf,.paid-shelf,#fp27-locked-panel,.fp27-unlock,' +
      '.fh-lock,.fp-read-lock,.fp-conv-lock,.fpv-lock,.fpv-gate,.is-lock,' +
      '#fp-voice-btn,.fp-voice,.fprv-sec,#owner-banner,#paid-banner,' +
      '.fp-hm-tag.price,.lock-badge,[data-ko-hide]'
    );
    for (var i = 0; i < kill.length; i++) {
      if (kill[i].parentNode) kill[i].parentNode.removeChild(kill[i]);
    }
    var btns = root.querySelectorAll('[onclick*="Checkout"],[onclick*="checkout"],[onclick*="Restore"],[onclick*="revoke"]');
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (b.closest && b.closest(".fp-hm-grid")) { b.removeAttribute("onclick"); continue; }
      var host = b.closest(".fh-lock,.fp-read-lock,.fp-conv-lock,.fp27-unlock,.paid-top,.paid-shelf") || b;
      if (host.parentNode) host.parentNode.removeChild(host);
    }
  }
  function boot() {
    strip(document.body);
    loop();
    if (!window.MutationObserver) return;
    var t = 0;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = 0; strip(document.body); }, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }
  /* 5. 결제 문구 최종 정리 — 번역이 끝난 뒤에도 남는 가격 표기를 무료로 바꾼다 */
  var PRICE_RE = /(?:US)?\$\s?\d+(?:\.\d+)?/g;
  function scrubPrices() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var batch = [], n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || n.nodeValue.indexOf("$") === -1) continue;
      if (n.parentNode && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.tagName)) continue;
      batch.push(n);
    }
    for (var i = 0; i < batch.length; i++) {
      var t = batch[i].nodeValue;
      var v = t.replace(PRICE_RE, "무료")
               .replace(/정가\s*무료/g, "정가")
               .replace(/\(\s*Reg\.?\s*무료\s*\)/g, "")
               .replace(/,\s*₩?\s*무료/g, "");
      if (v !== t) batch[i].nodeValue = v;
    }
  }
  function loop() {
    scrubPrices();
    setTimeout(scrubPrices, 900);
    setTimeout(scrubPrices, 2200);
    setTimeout(scrubPrices, 4000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
