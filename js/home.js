(function () {
  'use strict';

  if (!window.SX) return;
  var SX = window.SX;
  var $ = function (id) { return document.getElementById(id); };

  /* ================= 招牌精选 ================= */
  var featuredGrid = $('featuredGrid');
  var FEATURED = ['banmian', 'bianrou', 'zhengjiao', 'dunguan'];

  function dishCard(d) {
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
  }

  if (featuredGrid) {
    featuredGrid.innerHTML = FEATURED.map(function (id) {
      var d = SX.findDish(id);
      return d ? dishCard(d) : '';
    }).join('');

    featuredGrid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.dish-add') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-id');
      SX.cart.add(id, 1);
      var d = SX.findDish(id);
      SX.toast('已加入点餐单：' + (d ? d.name : '') + '，点顶部「点餐单」去结算');
    });
  }

  /* ================= 今日签 ================= */
  var pickResult = $('pickResult');
  var pickNo = $('pickNo');
  var pickTitle = $('pickTitle');
  var pickDesc = $('pickDesc');
  var pickPrice = $('pickPrice');
  var pickBtn = $('pickBtn');
  var pickOrderBtn = $('pickOrderBtn');
  var CN_NUMS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  var currentCombo = SX.COMBOS[0];
  var rolling = false;
  var rollTimer = null;
  var rollStarted = 0;

  function showCombo(combo) {
    currentCombo = combo;
    if (pickNo) pickNo.textContent = '签 · ' + CN_NUMS[Math.max(0, SX.COMBOS.indexOf(combo)) % CN_NUMS.length];
    if (pickTitle) pickTitle.textContent = combo.title;
    if (pickDesc) pickDesc.textContent = combo.desc;
    if (pickPrice) pickPrice.textContent = '¥' + SX.comboPrice(combo);
  }

  function stopRollTimer() {
    if (rollTimer) {
      clearInterval(rollTimer);
      rollTimer = null;
    }
  }

  function finishRoll() {
    stopRollTimer();
    var finalIdx;
    do {
      finalIdx = Math.floor(Math.random() * SX.COMBOS.length);
    } while (SX.COMBOS[finalIdx] === currentCombo && SX.COMBOS.length > 1);
    showCombo(SX.COMBOS[finalIdx]);
    rolling = false;
    if (pickResult) pickResult.classList.remove('rolling');
  }

  function startRoll() {
    stopRollTimer();
    rolling = true;
    rollStarted = Date.now();
    if (pickResult) pickResult.classList.add('rolling');
    rollTimer = setInterval(function () {
      var idx = Math.floor(Math.random() * SX.COMBOS.length);
      var c = SX.COMBOS[idx];
      if (pickNo) pickNo.textContent = '签 · ' + CN_NUMS[idx % CN_NUMS.length];
      if (pickTitle) pickTitle.textContent = c.title;
      if (pickDesc) pickDesc.textContent = c.desc;
      if (pickPrice) pickPrice.textContent = '¥' + SX.comboPrice(c);
      if (Date.now() - rollStarted > 1100) finishRoll();
    }, 75);
  }

  /* 摇签过程中直接点“就点这一签”：立即定格在当前显示的组合上 */
  function settleRollNow() {
    if (!rolling) return;
    stopRollTimer();
    var shownTitle = pickTitle ? pickTitle.textContent : '';
    var match = currentCombo;
    for (var i = 0; i < SX.COMBOS.length; i++) {
      if (SX.COMBOS[i].title === shownTitle) {
        match = SX.COMBOS[i];
        break;
      }
    }
    showCombo(match);
    rolling = false;
    if (pickResult) pickResult.classList.remove('rolling');
  }

  if (pickBtn) {
    pickBtn.addEventListener('click', function () {
      startRoll();
    });
  }

  if (pickOrderBtn) {
    pickOrderBtn.addEventListener('click', function () {
      settleRollNow();
      var map = {};
      for (var i = 0; i < currentCombo.items.length; i++) map[currentCombo.items[i]] = 1;
      if (SX.cart.matches(map)) {
        SX.toast('点餐单已经是这一签啦：' + currentCombo.title);
        return;
      }
      SX.cart.replace(map);
      SX.toast('已清空原点餐单，按今日签换成：' + currentCombo.title);
    });
  }

  showCombo(currentCombo);
})();
