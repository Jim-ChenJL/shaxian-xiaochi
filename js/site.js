(function () {
  'use strict';

  var SESSION_KEY = 'sx_session';
  var CART_KEY = 'sx_cart';

  var CAT_NAMES = { staple: '主食', soup: '汤品', lu: '卤味', snack: '小吃', sweet: '甜品' };

  var MENU = [
    { id: 'banmian', name: '沙县拌面', price: 5, cat: 'staple', tag: '招牌', icon: '拌', c1: '#f0a13a', c2: '#d96a1e', desc: '花生酱香浓郁，面条筋道爽滑，趁热拌开才够味。' },
    { id: 'bianrou', name: '扁肉', price: 6, cat: 'staple', tag: '现包', icon: '扁', c1: '#e8842c', c2: '#c8322b', desc: '皮薄如纸、肉馅手打上劲，一口一个鲜。' },
    { id: 'zhengjiao', name: '蒸饺', price: 7, cat: 'staple', tag: '皮薄', icon: '饺', c1: '#e6b25a', c2: '#c98a2b', desc: '现包现蒸，皮薄馅足，蘸上香醋更解腻。' },
    { id: 'dunguan', name: '炖罐', price: 12, cat: 'soup', tag: '慢煨', icon: '罐', c1: '#b85a3a', c2: '#8a2f1e', desc: '小瓦罐慢火煨足钟点，汤清味浓，暖胃又暖心。' },
    { id: 'doufu', name: '烫嘴豆腐', price: 6, cat: 'soup', tag: '热乎', icon: '豆', c1: '#f0c26a', c2: '#d99a2b', desc: '嫩豆腐配高汤现烫，撒上葱花，烫嘴才好吃。' },
    { id: 'yatu', name: '卤鸭腿', price: 10, cat: 'lu', tag: '入味', icon: '腿', c1: '#a8552e', c2: '#7a3418', desc: '老卤慢浸，皮香肉紧，配饭配面都合适。' },
    { id: 'ludan', name: '卤蛋', price: 2, cat: 'lu', tag: '加料', icon: '蛋', c1: '#d9a63c', c2: '#a5731e', desc: '卤到入味的小卤蛋，两块钱的快乐加料。' },
    { id: 'yujiao', name: '芋饺', price: 8, cat: 'snack', tag: '软糯', icon: '芋', c1: '#9a7ab8', c2: '#6b4a8a', desc: '芋头揉皮包肉馅，软糯弹牙，沙县特色小吃。' },
    { id: 'huashengtang', name: '花生汤', price: 4, cat: 'sweet', tag: '清甜', icon: '汤', c1: '#f0b45a', c2: '#d9862b', desc: '花生慢煮到绵软，清甜不腻，饭后一碗刚刚好。' }
  ];

  var COMBOS = [
    { title: '拌面 + 扁肉', items: ['banmian', 'bianrou'], desc: '沙县最经典的“黄金搭档”，一碗香浓、一碗鲜嫩。' },
    { title: '炖罐 + 蒸饺', items: ['dunguan', 'zhengjiao'], desc: '热汤配热饺，慢火煨出的鲜，暖胃又满足。' },
    { title: '卤鸭腿 + 卤蛋 + 花生汤', items: ['yatu', 'ludan', 'huashengtang'], desc: '有肉有蛋有甜汤，解馋又顶饱。' },
    { title: '拌面 + 卤蛋', items: ['banmian', 'ludan'], desc: '学生党最爱，七块钱吃出幸福感。' },
    { title: '扁肉 + 蒸饺 + 烫嘴豆腐', items: ['bianrou', 'zhengjiao', 'doufu'], desc: '三件套小满足，鲜、香、嫩一次到位。' },
    { title: '芋饺 + 花生汤', items: ['yujiao', 'huashengtang'], desc: '软糯配清甜，下午茶式的沙县小食光。' },
    { title: '拌面 + 扁肉 + 卤蛋', items: ['banmian', 'bianrou', 'ludan'], desc: '经典加料版，营养与味道都在线。' }
  ];

  function $(id) { return document.getElementById(id); }

  function findDish(id) {
    for (var i = 0; i < MENU.length; i++) {
      if (MENU[i].id === id) return MENU[i];
    }
    return null;
  }

  function comboPrice(combo) {
    var sum = 0;
    for (var i = 0; i < combo.items.length; i++) {
      var d = findDish(combo.items[i]);
      if (d) sum += d.price;
    }
    return sum;
  }

  /* ================= 登录守卫 ================= */
  function readSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  var session = readSession();
  if (!session || !session.account) {
    location.replace('index.html');
    return;
  }

  /* ================= 提示 / 复制 ================= */
  var toastEl = $('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /* ================= 购物车 ================= */
  var listeners = [];
  var memCart = null; /* 仅当 localStorage 不可用时作为内存兜底 */

  function readCart() {
    try {
      var o = JSON.parse(localStorage.getItem(CART_KEY));
      if (o && typeof o === 'object') return o;
    } catch (e) { /* ignore */ }
    return memCart || {};
  }

  function cartEntries(map) {
    map = map || readCart();
    var list = [];
    for (var i = 0; i < MENU.length; i++) {
      var q = map[MENU[i].id];
      if (q > 0) list.push({ dish: MENU[i], qty: q });
    }
    return list;
  }

  function cartTotal(map) {
    var sum = 0;
    var list = cartEntries(map);
    for (var i = 0; i < list.length; i++) sum += list[i].dish.price * list[i].qty;
    return sum;
  }

  function cartCount(map) {
    var list = cartEntries(map);
    var n = 0;
    for (var i = 0; i < list.length; i++) n += list[i].qty;
    return n;
  }

  function updateHeaderCart() {
    var el = $('cartCount');
    if (el) el.textContent = String(cartCount());
  }

  function emit() {
    updateHeaderCart();
    for (var i = 0; i < listeners.length; i++) listeners[i]();
  }

  function writeCart(map) {
    memCart = map;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(map));
    } catch (e) { /* ignore */ }
    emit();
  }

  function addToCart(id, delta) {
    if (!findDish(id)) return;
    var map = readCart();
    var next = (map[id] || 0) + (delta || 1);
    if (next <= 0) delete map[id];
    else map[id] = next;
    writeCart(map);
  }

  function replaceCart(mapNew) {
    var clean = {};
    for (var k in mapNew) {
      if (Object.prototype.hasOwnProperty.call(mapNew, k) && mapNew[k] > 0 && findDish(k)) {
        clean[k] = mapNew[k];
      }
    }
    writeCart(clean);
  }

  function clearCart() {
    writeCart({});
  }

  /* 判断当前点餐单是否与给定组合完全一致（菜品与数量都相同） */
  function sameCart(expected) {
    var map = readCart();
    var have = [];
    for (var i = 0; i < MENU.length; i++) {
      if (map[MENU[i].id] > 0) have.push(MENU[i].id);
    }
    var want = [];
    for (var k in expected) {
      if (Object.prototype.hasOwnProperty.call(expected, k) && expected[k] > 0) want.push(k);
    }
    if (have.length !== want.length) return false;
    for (var j = 0; j < want.length; j++) {
      if (map[want[j]] !== expected[want[j]]) return false;
    }
    return true;
  }

  /* ================= 顶部用户区 ================= */
  var usernameEl = $('username');
  if (usernameEl) usernameEl.textContent = session.account;
  var avatarEl = $('avatar');
  if (avatarEl) avatarEl.textContent = session.account.trim().charAt(0).toUpperCase() || 'U';
  var logoutBtn = $('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      location.href = 'index.html';
    });
  }
  updateHeaderCart();

  /* ================= 滚动进度条 ================= */
  var progressEl = $('scrollProgress');
  if (progressEl) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressEl.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ================= 卡片跟随光斑 ================= */
  document.addEventListener('mousemove', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.dish-card, .prompt-item, .story-card') : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  window.SX = {
    MENU: MENU,
    COMBOS: COMBOS,
    CAT_NAMES: CAT_NAMES,
    findDish: findDish,
    comboPrice: comboPrice,
    toast: showToast,
    copy: copyText,
    account: session.account,
    cart: {
      map: readCart,
      entries: cartEntries,
      total: cartTotal,
      count: cartCount,
      add: addToCart,
      replace: replaceCart,
      clear: clearCart,
      matches: sameCart,
      onChange: function (fn) { listeners.push(fn); }
    }
  };

  /* ================= 顶部点餐单悬浮小卡片 ================= */
  var cartLink = document.querySelector('.cart-link');
  if (cartLink) {
    var api = window.SX;
    var pop = document.createElement('div');
    pop.className = 'cart-pop';
    pop.id = 'cartPop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', '我的点餐单');
    pop.hidden = true;
    pop.innerHTML =
      '<div class="cart-pop-head"><b>我的点餐单</b><span id="cartPopCount">空</span></div>' +
      '<ul class="cart-pop-list" id="cartPopList"></ul>' +
      '<div class="cart-pop-empty" id="cartPopEmpty">点餐单还是空的，<br>去菜单页挑几样想吃的吧。</div>' +
      '<div class="cart-pop-foot">' +
        '<div class="cart-pop-total"><span>合计</span><b id="cartPopTotal">¥0</b></div>' +
        '<div class="cart-pop-actions">' +
          '<button type="button" class="cart-pop-clear" id="cartPopClear">清空</button>' +
          '<a class="cart-pop-go" id="cartPopGo" href="menu.html">去点餐页</a>' +
          '<button type="button" class="cart-pop-order" id="cartPopOrder">生成点餐单</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(pop);

    var popList = pop.querySelector('#cartPopList');
    var popEmpty = pop.querySelector('#cartPopEmpty');
    var popCount = pop.querySelector('#cartPopCount');
    var popTotal = pop.querySelector('#cartPopTotal');
    var popClear = pop.querySelector('#cartPopClear');
    var popOrder = pop.querySelector('#cartPopOrder');
    var popGo = pop.querySelector('#cartPopGo');

    if (document.getElementById('submitOrderBtn')) {
      /* 菜单页：本页就能结算，隐藏“去点餐页”，只留“生成点餐单” */
      popGo.hidden = true;
    } else {
      popOrder.hidden = true;
      popGo.classList.add('is-primary');
    }

    function renderPop() {
      var list = api.cart.entries();
      var totalQty = api.cart.count();
      popCount.textContent = totalQty ? ('共 ' + totalQty + ' 份') : '空';
      popTotal.textContent = '¥' + api.cart.total();
      popClear.hidden = !list.length;
      if (!list.length) {
        popList.innerHTML = '';
        popEmpty.hidden = false;
        return;
      }
      popEmpty.hidden = true;
      popList.innerHTML = list.map(function (item) {
        var d = item.dish;
        return '<li class="cart-pop-item">' +
          '<span class="cart-pop-name">' + d.name + '<small>¥' + d.price + '</small></span>' +
          '<span class="cart-pop-qty">' +
            '<button type="button" class="cart-pop-btn" data-id="' + d.id + '" data-delta="-1" aria-label="减少">−</button>' +
            '<b>' + item.qty + '</b>' +
            '<button type="button" class="cart-pop-btn" data-id="' + d.id + '" data-delta="1" aria-label="增加">+</button>' +
          '</span>' +
        '</li>';
      }).join('');
    }

    function placePop() {
      var r = cartLink.getBoundingClientRect();
      var w = pop.offsetWidth || 324;
      var left = Math.min(Math.max(12, r.right - w), window.innerWidth - w - 12);
      pop.style.left = left + 'px';
      pop.style.top = (r.bottom + 10) + 'px';
    }

    function openPop() {
      renderPop();
      pop.hidden = false;
      placePop();
      pop.classList.remove('show');
      void pop.offsetWidth;
      pop.classList.add('show');
      cartLink.setAttribute('aria-expanded', 'true');
    }

    function closePop() {
      pop.hidden = true;
      pop.classList.remove('show');
      cartLink.setAttribute('aria-expanded', 'false');
    }

    cartLink.setAttribute('aria-haspopup', 'true');
    cartLink.setAttribute('aria-expanded', 'false');

    cartLink.addEventListener('click', function (e) {
      e.preventDefault();
      if (pop.hidden) openPop(); else closePop();
    });

    popList.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.cart-pop-btn') : null;
      if (!btn) return;
      api.cart.add(btn.getAttribute('data-id'), parseInt(btn.getAttribute('data-delta'), 10) || 0);
    });

    popClear.addEventListener('click', function () {
      api.cart.clear();
      showToast('点餐单已清空');
    });

    popOrder.addEventListener('click', function () {
      if (api.cart.count() === 0) {
        showToast('点餐单还是空的，先选几样想吃的吧');
        return;
      }
      closePop();
      var trigger = document.getElementById('submitOrderBtn');
      if (trigger) trigger.click();
    });

    popGo.addEventListener('click', function () {
      closePop();
    });

    document.addEventListener('click', function (e) {
      if (pop.hidden) return;
      /* 卡片内加减数量会重绘列表，点击目标可能已从文档移除，此时不能当成“点击外部” */
      if (!e.target || !document.contains(e.target)) return;
      if (e.target.closest && (e.target.closest('#cartPop') || e.target.closest('.cart-link'))) return;
      closePop();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pop.hidden) closePop();
    });

    window.addEventListener('resize', function () { if (!pop.hidden) placePop(); });
    window.addEventListener('scroll', function () { if (!pop.hidden) placePop(); }, { passive: true });

    api.cart.onChange(function () {
      renderPop();
      if (!pop.hidden) placePop();
    });

    renderPop();
  }
})();
