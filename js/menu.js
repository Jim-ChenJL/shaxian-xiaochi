(function () {
  'use strict';

  if (!window.SX) return;
  var SX = window.SX;
  var $ = function (id) { return document.getElementById(id); };
  var MENU = SX.MENU;

  /* ================= 菜单渲染 ================= */
  var dishGrid = $('dishGrid');
  var catTabs = $('catTabs');
  var currentCat = 'all';

  function renderDishes() {
    if (!dishGrid) return;
    dishGrid.innerHTML = MENU.filter(function (d) {
      return currentCat === 'all' || d.cat === currentCat;
    }).map(function (d) {
      return '<article class="dish-card" style="--ic1:' + d.c1 + ';--ic2:' + d.c2 + '">' +
        '<span class="dish-watermark" aria-hidden="true">' + d.icon + '</span>' +
        '<div class="dish-top">' +
          '<span class="dish-icon" aria-hidden="true">' + d.icon + '</span>' +
          '<div>' +
            '<div class="dish-name">' + d.name + '<span class="dish-tag">' + d.tag + '</span></div>' +
            '<div class="dish-cat">' + SX.CAT_NAMES[d.cat] + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="dish-desc">' + d.desc + '</p>' +
        '<div class="dish-foot">' +
          '<span class="dish-price"><b>¥' + d.price + '</b> / 份</span>' +
          '<button type="button" class="dish-add" data-id="' + d.id + '">加入点餐单</button>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  if (catTabs) {
    catTabs.addEventListener('click', function (e) {
      var tab = e.target.closest ? e.target.closest('.cat-tab') : null;
      if (!tab) return;
      currentCat = tab.getAttribute('data-cat');
      var tabs = catTabs.querySelectorAll('.cat-tab');
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle('active', tabs[i] === tab);
      }
      renderDishes();
    });
  }

  /* ================= 点餐单渲染 ================= */
  var cartList = $('cartList');
  var cartEmpty = $('cartEmpty');
  var cartTotalEl = $('cartTotal');
  var cartClearBtn = $('cartClearBtn');
  var lastTotal = null;

  function renderCart() {
    if (!cartList) return;
    var list = SX.cart.entries();
    if (!list.length) {
      cartList.innerHTML = '';
      if (cartEmpty) cartEmpty.hidden = false;
      if (cartClearBtn) cartClearBtn.hidden = true;
      if (cartTotalEl) cartTotalEl.textContent = '¥0';
      lastTotal = 0;
      return;
    }
    if (cartEmpty) cartEmpty.hidden = true;
    if (cartClearBtn) cartClearBtn.hidden = false;
    cartList.innerHTML = list.map(function (item) {
      var d = item.dish;
      return '<li class="cart-item">' +
        '<span class="cart-item-name">' + d.name + '<small>¥' + d.price + ' / 份</small></span>' +
        '<span class="qty-box">' +
          '<button type="button" class="qty-btn" data-id="' + d.id + '" data-delta="-1" aria-label="减少">−</button>' +
          '<span class="qty-num">' + item.qty + '</span>' +
          '<button type="button" class="qty-btn" data-id="' + d.id + '" data-delta="1" aria-label="增加">+</button>' +
        '</span>' +
      '</li>';
    }).join('');
    var total = SX.cart.total();
    if (cartTotalEl) {
      cartTotalEl.textContent = '¥' + total;
      if (lastTotal !== null && total !== lastTotal) {
        cartTotalEl.classList.remove('bump');
        void cartTotalEl.offsetWidth;
        cartTotalEl.classList.add('bump');
      }
    }
    lastTotal = total;
  }

  function pulseCart() {
    var card = document.querySelector('.cart-card');
    if (!card) return;
    card.classList.remove('cart-flash');
    void card.offsetWidth;
    card.classList.add('cart-flash');
  }

  if (dishGrid) {
    dishGrid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.dish-add') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-id');
      SX.cart.add(id, 1);
      var dish = SX.findDish(id);
      SX.toast('已加入点餐单：' + (dish ? dish.name : ''));
    });
  }

  if (cartList) {
    cartList.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.qty-btn') : null;
      if (!btn) return;
      SX.cart.add(btn.getAttribute('data-id'), parseInt(btn.getAttribute('data-delta'), 10) || 0);
    });
  }

  if (cartClearBtn) {
    cartClearBtn.addEventListener('click', function () {
      SX.cart.clear();
      SX.toast('点餐单已清空');
    });
  }

  var comboBtn = $('comboBtn');
  var comboIdx = -1;

  function comboMap(combo) {
    var map = {};
    for (var i = 0; i < combo.items.length; i++) map[combo.items[i]] = 1;
    return map;
  }

  if (comboBtn) {
    comboBtn.addEventListener('click', function () {
      var total = SX.COMBOS.length;
      var pick = null;
      for (var step = 1; step <= total; step++) {
        var idx = (comboIdx + step) % total;
        var c = SX.COMBOS[idx];
        if (!SX.cart.matches(comboMap(c))) {
          pick = { idx: idx, combo: c };
          break;
        }
      }
      if (!pick) {
        comboIdx = (comboIdx + 1) % total;
        pick = { idx: comboIdx, combo: SX.COMBOS[comboIdx] };
      }
      comboIdx = pick.idx;
      SX.cart.replace(comboMap(pick.combo));
      SX.toast('已清空原点餐单，换成经典搭配：' + pick.combo.title + '（¥' + SX.comboPrice(pick.combo) + '）');
      pulseCart();
    });
  }

  /* ================= 点餐单弹窗 ================= */
  var orderOverlay = $('orderOverlay');
  var orderNoEl = $('orderNo');
  var orderItemsEl = $('orderItems');
  var orderTotalEl = $('orderTotal');
  var lastOrderText = '';

  function openOrderModal() {
    var list = SX.cart.entries();
    if (!list.length) {
      SX.toast('点餐单还是空的，先选几样想吃的吧');
      return;
    }
    var no = 'A' + (100 + Math.floor(Math.random() * 900));
    var total = SX.cart.total();
    if (orderNoEl) orderNoEl.textContent = no;
    if (orderItemsEl) {
      orderItemsEl.innerHTML = list.map(function (item) {
        var d = item.dish;
        return '<li><span>' + d.name + ' × ' + item.qty + '</span><span>¥' + (d.price * item.qty) + '</span></li>';
      }).join('');
    }
    if (orderTotalEl) orderTotalEl.textContent = '¥' + total;

    lastOrderText = '【沙县小吃 · 点餐单】\n取餐号：' + no + '\n' +
      list.map(function (item) {
        return '· ' + item.dish.name + ' × ' + item.qty + '  ¥' + (item.dish.price * item.qty);
      }).join('\n') +
      '\n合计：¥' + total;

    if (orderOverlay) {
      orderOverlay.classList.add('show');
      orderOverlay.setAttribute('aria-hidden', 'false');
    }
  }

  function closeOrderModal() {
    if (!orderOverlay) return;
    orderOverlay.classList.remove('show');
    orderOverlay.setAttribute('aria-hidden', 'true');
  }

  var submitOrderBtn = $('submitOrderBtn');
  if (submitOrderBtn) submitOrderBtn.addEventListener('click', openOrderModal);
  var orderCloseBtn = $('orderCloseBtn');
  if (orderCloseBtn) orderCloseBtn.addEventListener('click', closeOrderModal);
  var orderDoneBtn = $('orderDoneBtn');
  if (orderDoneBtn) orderDoneBtn.addEventListener('click', closeOrderModal);
  if (orderOverlay) {
    orderOverlay.addEventListener('click', function (e) {
      if (e.target === orderOverlay) closeOrderModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && orderOverlay && orderOverlay.classList.contains('show')) closeOrderModal();
  });

  var copyOrderBtn = $('copyOrderBtn');
  if (copyOrderBtn) {
    copyOrderBtn.addEventListener('click', function () {
      SX.copy(lastOrderText).then(function (ok) {
        SX.toast(ok ? '点餐单已复制' : '复制失败，请手动截图保存');
      });
    });
  }

  var askAgentBtn = $('askAgentBtn');
  if (askAgentBtn) {
    askAgentBtn.addEventListener('click', function () {
      var list = SX.cart.entries();
      var text = list.length
        ? '我在沙县小吃点餐，目前选了：' + list.map(function (item) {
            return item.dish.name + '×' + item.qty;
          }).join('、') + '，合计 ¥' + SX.cart.total() + '。请帮我看看搭配是否合理，再推荐一两样适合加点的菜品。'
        : '我想吃沙县小吃，但拿不定主意，请根据我的口味偏好推荐一份经典搭配。';
      SX.copy(text).then(function (ok) {
        if (window.FoodAgent) {
          window.FoodAgent.open();
          SX.toast(ok ? '点餐需求已复制，粘贴到对话框即可咨询美食顾问' : '已打开美食顾问，把你的需求发给它吧');
        } else {
          location.href = 'advisor.html';
        }
      });
    });
  }

  /* 卡片跟随光斑 */
  document.addEventListener('mousemove', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.dish-card, .advisor-info, .prompt-item') : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ================= 初始化 ================= */
  SX.cart.onChange(renderCart);
  renderDishes();
  renderCart();
})();
