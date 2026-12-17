(function () {
  'use strict';

  var USERS_KEY = 'sx_users';
  var SESSION_KEY = 'sx_session';
  var CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  var $ = function (id) { return document.getElementById(id); };

  var form = $('loginForm');
  var accountEl = $('account');
  var passwordEl = $('password');
  var confirmEl = $('confirmPassword');
  var confirmField = $('confirmField');
  var captchaEl = $('captcha');
  var captchaCanvas = $('captchaCanvas');
  var rememberEl = $('remember');
  var formRow = $('formRow');
  var formTitle = $('formTitle');
  var formSub = $('formSub');
  var formError = $('formError');
  var submitBtn = $('submitBtn');
  var switchModeEl = $('switchMode');
  var demoHint = $('demoHint');
  var togglePwdBtn = $('togglePwd');
  var forgotLink = $('forgotLink');
  var toastEl = $('toast');

  var captchaCode = '';
  var mode = 'login';
  var toastTimer = null;

  /* ---------- 本地账号存储 ---------- */
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (e) {
      return false;
    }
  }

  function ensureDefaultUser() {
    var users = getUsers();
    if (!users.admin) {
      users.admin = '123456';
      saveUsers(users);
    }
  }

  function getSession() {
    try {
      return sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    } catch (e) {
      return null;
    }
  }

  /* ---------- 提示 ---------- */
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  function setError(msg, isInfo) {
    formError.textContent = msg || '';
    formError.classList.toggle('show', !!msg);
    formError.classList.toggle('info', !!isInfo);
  }

  /* ---------- 验证码 ---------- */
  function drawCaptcha() {
    var dpr = window.devicePixelRatio || 1;
    var cssW = 112;
    var cssH = 48;
    captchaCanvas.width = cssW * dpr;
    captchaCanvas.height = cssH * dpr;
    var ctx = captchaCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = ctx.createLinearGradient(0, 0, cssW, cssH);
    bg.addColorStop(0, '#fffaf2');
    bg.addColorStop(1, '#f8ecd9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    var colors = ['#a51f1a', '#c8322b', '#b8862b', '#155e75', '#7a4a24'];
    captchaCode = '';
    for (var i = 0; i < 4; i++) {
      var ch = CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
      captchaCode += ch;
      var size = 22 + Math.random() * 5;
      var x = 16 + i * 23 + Math.random() * 3;
      var y = 25 + (Math.random() * 6 - 3);
      var angle = Math.random() * 0.5 - 0.25;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = '700 ' + size + 'px Georgia, "Times New Roman", serif';
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }

    for (var l = 0; l < 4; l++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * cssW, Math.random() * cssH);
      ctx.bezierCurveTo(
        Math.random() * cssW, Math.random() * cssH,
        Math.random() * cssW, Math.random() * cssH,
        Math.random() * cssW, Math.random() * cssH
      );
      ctx.strokeStyle = 'rgba(' + (140 + Math.random() * 60) + ',' + (70 + Math.random() * 50) + ',' + (30 + Math.random() * 40) + ',0.32)';
      ctx.lineWidth = 1 + Math.random();
      ctx.stroke();
    }

    for (var d = 0; d < 26; d++) {
      ctx.beginPath();
      ctx.arc(Math.random() * cssW, Math.random() * cssH, Math.random() * 1.3 + 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(165,31,26,0.24)';
      ctx.fill();
    }
  }

  /* ---------- 登录 / 注册模式切换 ---------- */
  function setMode(next) {
    mode = next;
    setError('');
    var isRegister = mode === 'register';

    formTitle.textContent = isRegister ? '创建账号' : '欢迎回来';
    formSub.textContent = isRegister ? '注册一个新账号，开启今天这一餐' : '登录你的账号，开启今天这一餐';
    confirmField.hidden = !isRegister;
    formRow.hidden = isRegister;
    demoHint.hidden = isRegister;
    submitBtn.textContent = isRegister ? '注 册' : '登 录';
    switchModeEl.textContent = isRegister ? '去登录' : '立即注册';
    switchModeEl.previousSibling.textContent = isRegister ? '已有账号？' : '还没有账号？';

    passwordEl.value = '';
    confirmEl.value = '';
    captchaEl.value = '';
    passwordEl.placeholder = isRegister ? '请设置密码（至少 6 位）' : '请输入密码';
    drawCaptcha();
    (isRegister ? accountEl : passwordEl).focus();
  }

  /* ---------- 提交 ---------- */
  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    var account = accountEl.value.trim();
    var password = passwordEl.value;
    var confirmPwd = confirmEl.value;
    var captcha = captchaEl.value.trim();

    if (!account) {
      setError('请输入账号');
      accountEl.focus();
      return;
    }
    if (account.length < 2) {
      setError('账号长度至少 2 位');
      accountEl.focus();
      return;
    }
    if (!password) {
      setError('请输入密码');
      passwordEl.focus();
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('密码长度至少 6 位');
      passwordEl.focus();
      return;
    }
    if (!captcha) {
      setError('请输入验证码');
      captchaEl.focus();
      return;
    }
    if (captcha.toUpperCase() !== captchaCode) {
      setError('验证码不正确，请重新输入');
      captchaEl.value = '';
      drawCaptcha();
      captchaEl.focus();
      return;
    }

    var users = getUsers();

    if (mode === 'register') {
      if (users[account] !== undefined) {
        setError('该账号已被注册，请更换一个账号');
        accountEl.focus();
        return;
      }
      if (password !== confirmPwd) {
        setError('两次输入的密码不一致');
        confirmEl.value = '';
        confirmEl.focus();
        return;
      }
      users[account] = password;
      if (!saveUsers(users)) {
        setError('当前浏览器禁用了本地存储，无法注册，请关闭无痕模式或更换浏览器');
        return;
      }
      setMode('login');
      accountEl.value = account;
      showToast('注册成功，请登录');
      return;
    }

    if (users[account] === undefined || users[account] !== password) {
      setError('账号或密码错误，请重新输入');
      passwordEl.value = '';
      captchaEl.value = '';
      drawCaptcha();
      passwordEl.focus();
      return;
    }

    var session = JSON.stringify({ account: account, loginAt: Date.now() });
    try {
      if (rememberEl.checked) {
        localStorage.setItem(SESSION_KEY, session);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, session);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (err) {
      setError('当前浏览器禁用了本地存储，无法保持登录，请关闭无痕模式或更换浏览器');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '登录中…';
    setTimeout(function () {
      location.href = 'main.html';
    }, 360);
  }

  /* ---------- 左侧暖色光尘 ---------- */
  function startDust(canvas) {
    var panel = canvas.parentElement;
    var ctx = canvas.getContext('2d');
    var W = 0;
    var H = 0;
    var flakes = [];

    function build() {
      W = panel.clientWidth;
      H = panel.clientHeight;
      canvas.width = W;
      canvas.height = H;
      var count = Math.max(26, Math.min(64, Math.round((W * H) / 17000)));
      flakes = [];
      for (var i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 2 + 0.6,
          vy: -(Math.random() * 0.5 + 0.22),
          vx: Math.random() * 0.3 - 0.15,
          o: Math.random() * 0.5 + 0.22,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    build();
    window.addEventListener('resize', build);

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.18;
        if (f.y < -6) {
          f.y = H + 6;
          f.x = Math.random() * W;
        }
        if (f.x < -6) f.x = W + 6;
        if (f.x > W + 6) f.x = -6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,236,200,' + f.o + ')';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 事件绑定 ---------- */
  function init() {
    if (getSession()) {
      location.replace('main.html');
      return;
    }

    ensureDefaultUser();
    drawCaptcha();
    startDust($('dustCanvas'));

    if (window.matchMedia && window.matchMedia('(min-width: 981px)').matches) {
      accountEl.focus();
    }

    captchaCanvas.addEventListener('click', function () {
      drawCaptcha();
      captchaEl.value = '';
      captchaEl.focus();
    });

    togglePwdBtn.addEventListener('click', function () {
      var show = passwordEl.type === 'password';
      passwordEl.type = show ? 'text' : 'password';
      togglePwdBtn.classList.toggle('visible', show);
      togglePwdBtn.title = show ? '隐藏密码' : '显示密码';
    });

    switchModeEl.addEventListener('click', function (e) {
      e.preventDefault();
      setMode(mode === 'login' ? 'register' : 'login');
    });

    forgotLink.addEventListener('click', function (e) {
      e.preventDefault();
      setError('演示项目：默认账号 admin，密码 123456；也可以点击“立即注册”创建新账号。', true);
    });

    form.addEventListener('submit', handleSubmit);

    [accountEl, passwordEl, confirmEl, captchaEl].forEach(function (el) {
      el.addEventListener('input', function () {
        if (formError.classList.contains('show') && !formError.classList.contains('info')) {
          setError('');
        }
      });
    });
  }

  init();
})();
