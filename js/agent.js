(function () {
  'use strict';

  var cfg = window.APP_CONFIG || {};
  var AGENT_URL = (cfg.AGENT_URL || '').trim();

  var body = document.body;
  var dock = document.getElementById('agentDock');
  var frame = document.getElementById('agentFrame');
  var fallback = document.getElementById('agentFallback');
  var loading = document.getElementById('agentLoading');
  var openNew = document.getElementById('agentOpenNew');
  var openNewLink = document.getElementById('agentOpenNewLink');
  var fab = document.getElementById('agentFab');
  var closeBtn = document.getElementById('agentClose');
  var refreshBtn = document.getElementById('agentRefresh');
  var expandBtn = document.getElementById('agentExpand');

  var loaded = false;

  function showLoading() {
    if (!loading) return;
    var p = loading.querySelector('p');
    if (p) p.textContent = '美食顾问正在赶来…';
    loading.hidden = false;
    clearTimeout(loading._slowTimer);
    loading._slowTimer = setTimeout(function () {
      if (!loading.hidden && p) p.textContent = '网络有点慢…可点右下角「在新窗口打开」';
    }, 8000);
  }

  function hideLoading() {
    if (!loading) return;
    clearTimeout(loading._slowTimer);
    loading.hidden = true;
  }

  function applyUrl() {
    var hasUrl = !!AGENT_URL;
    if (openNew) {
      openNew.href = hasUrl ? AGENT_URL : '#';
      openNew.hidden = !hasUrl;
    }
    if (openNewLink) {
      openNewLink.href = hasUrl ? AGENT_URL : '#';
      openNewLink.hidden = !hasUrl;
    }
    if (!hasUrl) {
      frame.hidden = true;
      fallback.hidden = false;
      hideLoading();
      return;
    }
    frame.hidden = false;
    fallback.hidden = true;
    if (!loaded) {
      showLoading();
      frame.src = AGENT_URL;
      loaded = true;
    }
  }

  if (frame) {
    frame.addEventListener('load', hideLoading);
  }

  function open() {
    applyUrl();
    body.classList.add('agent-open');
  }

  function close() {
    body.classList.remove('agent-open');
  }

  function toggle() {
    if (body.classList.contains('agent-open')) {
      close();
    } else {
      open();
    }
  }

  function refresh() {
    if (!AGENT_URL) return;
    showLoading();
    frame.src = AGENT_URL;
    loaded = true;
  }

  function toggleExpand() {
    var expanded = dock.classList.toggle('expanded');
    expandBtn.title = expanded ? '还原' : '展开';
  }

  if (fab) fab.addEventListener('click', toggle);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (refreshBtn) refreshBtn.addEventListener('click', refresh);
  if (expandBtn) expandBtn.addEventListener('click', toggleExpand);

  var navBtn = document.getElementById('openAgentNav');
  var heroBtn = document.getElementById('openAgentHero');
  if (navBtn) {
    navBtn.addEventListener('click', function (e) {
      e.preventDefault();
      open();
    });
  }
  if (heroBtn) {
    heroBtn.addEventListener('click', function () {
      open();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('agent-open')) {
      close();
    }
  });

  window.FoodAgent = {
    open: open,
    close: close,
    url: AGENT_URL
  };
})();
