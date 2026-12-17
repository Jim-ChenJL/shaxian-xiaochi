(function () {
  'use strict';

  var cfg = window.APP_CONFIG || {};
  var url = (cfg.AGENT_URL || '').trim();
  var $ = function (id) { return document.getElementById(id); };

  var frame = $('advisorFrame');
  var loading = $('advisorLoading');
  var fallback = $('advisorFallback');
  var refresh = $('advisorRefresh');
  var openNew = $('advisorOpenNew');
  var statusEl = $('advisorStatus');
  var statusText = $('advisorStatusText');

  function setStatus(text, offline) {
    if (statusText) statusText.textContent = text;
    if (statusEl) statusEl.classList.toggle('offline', !!offline);
  }

  var loadingTimer = null;

  function showLoading() {
    if (!loading) return;
    var p = loading.querySelector('p');
    if (p) p.textContent = '美食顾问正在赶来…';
    loading.hidden = false;
    clearTimeout(loadingTimer);
    loadingTimer = setTimeout(function () {
      if (!loading.hidden && p) p.textContent = '加载较慢？可点右上角按钮在新窗口打开';
    }, 8000);
  }

  function hideLoading() {
    clearTimeout(loadingTimer);
    if (loading) loading.hidden = true;
  }

  if (!url) {
    if (frame) frame.hidden = true;
    hideLoading();
    if (fallback) fallback.hidden = false;
    if (refresh) refresh.hidden = true;
    if (openNew) openNew.hidden = true;
    setStatus('未配置', true);
  } else {
    if (openNew) openNew.href = url;
    if (frame) {
      showLoading();
      frame.src = url;
      frame.addEventListener('load', function () {
        hideLoading();
        setStatus('在线', false);
      });
    }
    if (refresh) {
      refresh.addEventListener('click', function () {
        showLoading();
        setStatus('连接中…', false);
        if (frame) frame.src = url;
      });
    }
  }

  /* 推荐问题：点击复制，粘贴到右侧对话框发送 */
  function buildCartPrompt() {
    if (!window.SX) return { empty: true };
    var list = SX.cart.entries();
    if (!list.length) return { empty: true };
    var items = list.map(function (item) {
      return item.dish.name + '×' + item.qty;
    }).join('、');
    var total = SX.cart.total();
    return {
      empty: false,
      text: '我在沙县小吃点餐，目前选了：' + items + '，合计 ¥' + total + '。请帮我看看搭配是否合理，再推荐一两样适合加点的菜品。',
      count: list.length,
      total: total
    };
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.prompt-item') : null;
    if (!btn) return;

    var text;
    var toastText = '已复制，去右侧对话框粘贴发送吧';

    if (btn.getAttribute('data-prompt-cart')) {
      var info = buildCartPrompt();
      if (info.empty) {
        if (window.SX) SX.toast('点餐单还是空的：先去菜单页选几样，或直接把想吃的发给我');
        return;
      }
      text = info.text;
      toastText = '已复制你的点餐单（' + info.count + ' 样，合计 ¥' + info.total + '），去右侧粘贴发送吧';
    } else {
      text = btn.getAttribute('data-prompt') || btn.textContent.trim();
    }

    if (window.SX && SX.copy) {
      SX.copy(text).then(function (ok) {
        SX.toast(ok ? toastText : '复制失败，请手动输入问题');
      });
    } else {
      window.alert(text);
    }
  });
})();
