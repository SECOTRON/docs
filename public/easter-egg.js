// docs.secotron.eu easter eggs. Nothing here touches the docs content or sends anything anywhere.
//  1. The π in the bottom-right corner (a nod to "The Net", 1995), also opened by the Konami code:
//     a pile of "secure terminal" windows trying to get a private key out of Key Vault, then the verdict.
//  2. A greeting in the browser console for whoever opens the developer tools.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 2. Console greeting ----------
  try {
    console.log(
      '%c SECOTRON %c  Reading the source? We like you already.',
      'background:#30638e;color:#fff;font-weight:700;padding:2px 6px;border-radius:4px',
      'color:#3e92cc'
    );
    console.log(
      'The private key is not in here either. It never leaves Key Vault.\n' +
        'Testers and bug reports welcome: https://github.com/SECOTRON/azure-key-vault-key-storage-provider/issues\n' +
        'Tip: try ↑ ↑ ↓ ↓ ← → ← → B A. Or go straight to /heist/ and try to steal the key yourself.'
    );
  } catch (e) {}

  // ---------- 1. π ----------
  var lines = [
    'GET /keys/root-ca-r1?api-version=7.5',
    'key_ops: ["sign"]  exportable: false',
    'POST /keys/root-ca-r1/export -> 403 Forbidden',
    'NCryptExportKey: NTE_NOT_SUPPORTED',
    'certutil -exportPFX -> 0x80090016 NTE_BAD_KEYSET',
    'mimikatz # crypto::capi -> nothing to patch',
    'lsass.exe dump: 0 private keys found',
    'privateKey: [never leaves the HSM]',
    'Managed HSM: FIPS 140-3 Level 3',
    'role: KSP Signer (sign only)',
    'audit: AzureDiagnostics +1 row (hi, SOC)',
    'retrying with sudo... still 403',
    'Δt: 0.003s  checksum OK',
    'brute force ETA: 3.4e+21 years',
    'clearance: TOP SECRET, irrelevant',
  ];
  var badges = ['KSP', 'HSM', 'CNG', 'AD CS', 'AKV', 'PKI'];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }
  function pick(a) {
    return a[(Math.random() * a.length) | 0];
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var overlay, stack, msg, closeBtn, trigger, active = false, restoreFocus = null, timer = null;

  function makeWindow(i) {
    var w = el('div', 'sx-window');
    w.style.width = Math.floor(rand(230, 360)) + 'px';
    w.style.left = Math.floor(rand(2, 72)) + 'vw';
    w.style.top = Math.floor(rand(4, 66)) + 'vh';
    w.style.setProperty('--sx-rot', rand(-6, 6).toFixed(1) + 'deg');
    w.style.animationDelay = (reduceMotion ? 0 : i * 0.08) + 's';

    var bar = el('div', 'sx-titlebar');
    bar.appendChild(el('span', 'sx-dot sx-red'));
    bar.appendChild(el('span', 'sx-dot sx-yellow'));
    bar.appendChild(el('span', 'sx-dot sx-green'));
    if (Math.random() < 0.6) bar.appendChild(el('span', 'sx-badge', pick(badges)));
    bar.appendChild(el('span', 'sx-title', 'SECURE TERMINAL \u03C0'));
    w.appendChild(bar);

    var body = el('div', 'sx-body');
    var n = 3 + ((Math.random() * 4) | 0);
    var pool = lines.slice();
    for (var k = 0; k < n; k++) body.appendChild(el('div', 'sx-line', pool.splice((Math.random() * pool.length) | 0, 1)[0]));
    body.appendChild(el('div', 'sx-watermark', 'CONFIDENTIAL'));
    w.appendChild(body);
    return w;
  }

  function build() {
    overlay = el('div', 'sx-overlay');
    overlay.hidden = true;
    stack = el('div', 'sx-stack');
    stack.setAttribute('aria-hidden', 'true');
    overlay.appendChild(stack);

    msg = el('div', 'sx-message');
    msg.setAttribute('role', 'dialog');
    msg.setAttribute('aria-modal', 'true');
    msg.setAttribute('aria-labelledby', 'sx-msg-title');
    msg.hidden = true;
    var head = el('div', 'sx-msg-head');
    var h = el('h2', 'sx-glitch', 'Access Denied');
    h.id = 'sx-msg-title';
    h.setAttribute('data-text', 'Access Denied');
    closeBtn = el('button', 'sx-close', '\u00D7');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close');
    head.appendChild(h);
    head.appendChild(closeBtn);
    msg.appendChild(head);
    msg.appendChild(
      el(
        'p',
        null,
        'Nice try. The private key never leaves Key Vault, not even for Sandra Bullock. ' +
          'You can sign with it all day, though.'
      )
    );
    var p = el('p', 'sx-small');
    var a = el('a', null, 'See how that works \u2192');
    a.href = '/ksp/security/security-model/';
    p.appendChild(a);
    p.appendChild(document.createTextNode(' \u00B7 '));
    var g = el('a', null, 'Think you can do better? Play Key Heist \u2192');
    g.href = '/heist/';
    p.appendChild(g);
    msg.appendChild(p);
    overlay.appendChild(msg);

    trigger = el('button', 'sx-trigger');
    trigger.type = 'button';
    trigger.title = '\u03C0';
    trigger.setAttribute('aria-label', 'Easter egg');
    trigger.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h16M8 6v12m8-12c-2 0-3 1.5-3 4v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    document.body.appendChild(overlay);
    document.body.appendChild(trigger);

    trigger.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && !msg.hidden) close();
    });
  }

  function open() {
    if (active) return;
    active = true;
    restoreFocus = document.activeElement;
    stack.textContent = '';
    for (var i = 0; i < 14; i++) stack.appendChild(makeWindow(i));
    overlay.hidden = false;
    msg.hidden = true;
    document.documentElement.style.overflow = 'hidden';
    timer = setTimeout(function () {
      msg.hidden = false;
      closeBtn.focus();
    }, reduceMotion ? 300 : 1800);
  }

  function close() {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    overlay.hidden = true;
    msg.hidden = true;
    stack.textContent = '';
    document.documentElement.style.overflow = '';
    try {
      if (restoreFocus) restoreFocus.focus();
    } catch (e) {}
  }

  // Konami code: ↑ ↑ ↓ ↓ ← → ← → B A
  var konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var pos = 0;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && active) return close();
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = key === konami[pos] ? pos + 1 : key === konami[0] ? 1 : 0;
    if (pos === konami.length) {
      pos = 0;
      open();
    }
  });

  if (document.readyState !== 'loading') build();
  else document.addEventListener('DOMContentLoaded', build);
})();
