/* Marca site: App Store campaign links and the mobile download bar.
 *
 * Every App Store link carries pt (Adaba Studio's provider token) and a ct naming
 * the page, set in the HTML: App Store Connect > App Analytics > Sources > Campaigns
 * shows which page brought each download. If the visitor arrived from an AI
 * assistant, ct becomes "ai-<assistant>-<page>", so those downloads are counted
 * apart. The HTML keeps the plain web-<page> ct, so links work without JavaScript.
 *
 * No analytics on purpose (2026-12-17): Search Console, Bing Webmaster Tools and
 * App Store Connect campaigns answer what we need for now.
 */
(function () {
  "use strict";

  var page = document.body.getAttribute("data-page") || "web";

  // ---------- Where did this visit come from? ----------
  var AI = [
    [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "chatgpt"],
    [/(^|\.)perplexity\.ai$/, "perplexity"],
    [/(^|\.)claude\.ai$/, "claude"],
    [/(^|\.)gemini\.google\.com$|(^|\.)bard\.google\.com$/, "gemini"],
    [/(^|\.)copilot\.microsoft\.com$/, "copilot"],
    [/(^|\.)you\.com$/, "you"],
    [/(^|\.)phind\.com$/, "phind"],
    [/(^|\.)kagi\.com$/, "kagi"],
    [/(^|\.)deepseek\.com$/, "deepseek"],
    [/(^|\.)meta\.ai$/, "metaai"],
    [/(^|\.)grok\.com$|(^|\.)x\.ai$/, "grok"],
    [/(^|\.)mistral\.ai$/, "mistral"]
  ];

  function aiFrom(value) {
    if (!value) return null;
    var host = String(value).toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
    for (var i = 0; i < AI.length; i++) if (AI[i][0].test(host)) return AI[i][1];
    return null;
  }

  var params = new URLSearchParams(location.search);
  var source = aiFrom(params.get("utm_source")) || aiFrom(document.referrer && new URL(document.referrer).hostname);
  // Remember the assistant for this tab only, so a visitor who lands on a guide
  // and clicks through to the home page still counts as AI-referred.
  try {
    if (source) sessionStorage.setItem("marca_ai", source);
    else source = sessionStorage.getItem("marca_ai");
  } catch (e) { /* storage blocked: fine */ }

  // ---------- Campaign links ----------
  if (source) {
    document.querySelectorAll('a[href*="apps.apple.com/app/id6782170437"]').forEach(function (a) {
      var url = new URL(a.href);
      var ct = url.searchParams.get("ct") || ("web-" + page);
      url.searchParams.set("ct", ("ai-" + source + "-" + ct.replace(/^web-/, "")).slice(0, 40));
      a.href = url.toString();
    });
  }

  // ---------- Header border on scroll, mobile download bar ----------
  var head = document.querySelector(".site-head");
  var sticky = document.querySelector(".sticky-cta");
  var hero = document.querySelector("[data-hero]");
  function onScroll() {
    if (head) head.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  if (sticky) {
    document.body.classList.add("has-sticky");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        sticky.classList.toggle("show", !entries[0].isIntersecting);
      }, { rootMargin: "0px 0px -40% 0px" }).observe(hero);
    } else {
      sticky.classList.add("show");
    }
  }

})();
