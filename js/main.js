/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — shared engine (window.PN)
   concept, design & code by ghostly.grl ♥

   image slots, lenis, fit lines, cut letters, berlin time
   (day = looks abandoned, night = lights on), cursor, magnetic,
   scramble, toast, pages not open yet, tab title, konami
   (power cut), console
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = (window.PN = {});
  const RM = (PN.RM = matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE = (PN.FINE = matchMedia('(hover: hover) and (pointer: fine)').matches);
  const $ = (PN.$ = (s, r = document) => r.querySelector(s));
  const $$ = (PN.$$ = (s, r = document) => [...r.querySelectorAll(s)]);
  const rnd = (PN.rnd = (a, b) => a + Math.random() * (b - a));
  const pad = (PN.pad = (n) => String(n).padStart(2, '0'));
  PN.get = (k, d) => { try { const v = localStorage.getItem('pn-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  PN.set = (k, v) => { try { v == null ? localStorage.removeItem('pn-' + k) : localStorage.setItem('pn-' + k, JSON.stringify(v)); } catch (e) {} };
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ═══════════ image slots: drop a file in img/ and it appears ═══════════ */
  PN.fillSlot = (el) => {
    const path = el.dataset.img;
    el.dataset.label = 'img/' + path + (el.dataset.note ? ' — ' + el.dataset.note : '');
    const base = path.replace(/\.(jpe?g|png|webp|gif)$/i, '');
    const tries = [path, base + '.png', base + '.webp', base + '.jpg', base + '.gif'].filter((v, i, a) => a.indexOf(v) === i);
    const go = (i) => {
      if (i >= tries.length) { el.dispatchEvent(new CustomEvent('slot:miss', { bubbles: true })); return; }   // no file yet: the empty frame stays
      const im = new Image(); im.alt = ''; im.decoding = 'async';
      im.onload = () => { el.prepend(im); el.classList.add('has-img'); el.dispatchEvent(new CustomEvent('slot:in', { bubbles: true })); };
      im.onerror = () => go(i + 1);
      im.src = 'img/' + tries[i];
    };
    go(0);
  };
  $$('.slot[data-img]').forEach(PN.fillSlot);

  /* ═══════════ lenis ═══════════ */
  if (window.Lenis && !RM) {
    const lenis = (PN.lenis = new Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true }));
    if (window.ScrollTrigger) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  PN.lock = (on) => { document.body.classList.toggle('is-loading', on); if (PN.lenis) on ? PN.lenis.stop() : PN.lenis.start(); };
  PN.top = () => { scrollTo(0, 0); if (PN.lenis) PN.lenis.scrollTo(0, { immediate: true, force: true }); };
  PN.top();

  /* ═══════════ fit: poster lines fill the width ═══════════ */
  PN.fit = (el) => {
    el.style.fontSize = '100px';
    const avail = el.clientWidth;
    el.style.width = 'max-content';
    const w = el.offsetWidth;
    el.style.width = '';
    if (w > 0 && avail > 0) el.style.fontSize = (100 * avail / w * .995).toFixed(2) + 'px';
  };
  PN.fitAll = () => { $$('.fit').forEach(PN.fit); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  PN.fitAll();
  if (document.fonts) document.fonts.ready.then(PN.fitAll);
  let rT, lastW = innerWidth;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (Math.abs(innerWidth - lastW) > 2) { lastW = innerWidth; PN.fitAll(); } }, 150); });

  /* ═══════════ cut letters: each one a bit off, fixed per letter ═══════════ */
  PN.cut = (el) => {
    if (!el || el.dataset.cut) return $$('.l', el);
    el.dataset.cut = 1;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        [...n.textContent].forEach((c, i) => {
          if (c === ' ') { f.append(' '); return; }
          const s = document.createElement('span'); s.className = 'l'; s.textContent = c;
          s.style.transform = `translateY(${rnd(-.05, .05).toFixed(3)}em) rotate(${rnd(-5, 5).toFixed(1)}deg) scale(${rnd(.94, 1.08).toFixed(2)})`;
          f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
    return $$('.l', el);
  };
  $$('.cut').forEach(PN.cut);

  /* ═══════════ berlin time: thu, fri, sat 23:00 → 04:00 ═══════════ */
  const NIGHTS = (PN.NIGHTS = [4, 5, 6]);
  PN.berlin = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = (t) => (p.find(x => x.type === t) || {}).value;
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), h: +g('hour'), m: +g('minute'), s: +g('second') };
  };
  PN.isOpen = (t = PN.berlin()) => (NIGHTS.includes(t.d) && t.h >= 23) || (NIGHTS.includes((t.d + 6) % 7) && t.h < 4);
  PN.isDark = (t = PN.berlin()) => t.h >= 19 || t.h < 7;
  // seconds until the next door (thu/fri/sat 23:00)
  PN.untilDoor = (t = PN.berlin()) => {
    const now = t.d * 86400 + t.h * 3600 + t.m * 60 + t.s;
    let best = Infinity;
    NIGHTS.forEach((d) => { let at = d * 86400 + 23 * 3600; if (at <= now) at += 7 * 86400; best = Math.min(best, at - now); });
    return best;
  };
  PN.hms = (sec) => { const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h >= 24 ? Math.floor(h / 24) + 'd ' + pad(h % 24) : pad(h)) + ':' + pad(m) + ':' + pad(s); };
  const st = $('.js-status');
  const status = () => {
    const t = PN.berlin(), open = PN.isOpen(t), hm = pad(t.h) + ':' + pad(t.m);
    const txt = open ? `ber ${hm} · lights on till 04:00` : PN.isDark(t) ? `ber ${hm} · dark, lights off` : `ber ${hm} · day: looks abandoned`;
    PN.open = open;
    if (st) { st.classList.toggle('on', open); $('span', st).textContent = txt; }
  };
  status(); setInterval(status, 15000);

  /* ═══════════ noise: made live with webaudio, nothing to download ═══════════ */
  let AC, master;
  const ac = () => {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .32; master.connect(AC.destination); }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  };
  const env = (g, t, a, d, peak = 1) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const dist = (k) => { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } const w = AC.createWaveShaper(); w.curve = c; w.oversample = '2x'; return w; };
  const pinkBuf = (sec) => {
    const n = Math.floor(AC.sampleRate * sec), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) { // paul kellet's pink noise
      const w = Math.random() * 2 - 1;
      b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
    }
    return b;
  };
  const chord = (freqs, k, cut, len) => {
    const t = AC.currentTime, g = AC.createGain(), d = dist(k), f = AC.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = cut; d.connect(f); f.connect(g); g.connect(master); env(g, t, .01, len);
    freqs.forEach(fr => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = rnd(-8, 8); o.connect(d); o.start(t); o.stop(t + len + .1); });
  };
  const SOUNDS = {
    noise: () => { const t = AC.currentTime, s = AC.createBufferSource(), g = AC.createGain(); s.buffer = pinkBuf(1.4); s.connect(g); g.connect(master); env(g, t, .02, 1.3, 1.4); s.start(t); },
    guitars: () => { chord([82.41, 123.47, 164.81], 60, 2600, 1.1); },
    heavy: () => { chord([36.71, 55, 73.42], 140, 1400, 1.7); },
    techno: () => {
      const t0 = AC.currentTime;
      for (let i = 0; i < 4; i++) {
        const t = t0 + i * .4615, o = AC.createOscillator(), g = AC.createGain();
        o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
        o.connect(g); g.connect(master); env(g, t, .002, .32, 1.6); o.start(t); o.stop(t + .4);
        const h = AC.createBufferSource(), hg = AC.createGain(), hf = AC.createBiquadFilter();
        h.buffer = pinkBuf(.06); hf.type = 'highpass'; hf.frequency.value = 7000; h.connect(hf); hf.connect(hg); hg.connect(master); env(hg, t + .23, .002, .05, .5); h.start(t + .23);
      }
    },
  };
  PN.sound = (name) => { try { ac(); SOUNDS[name](); } catch (e) {} };
  // the raw parts, for pages that build their own noise (the machine on noise.html)
  PN.audio = () => { ac(); return { AC, master, env, dist, pinkBuf }; };

  /* ═══════════ the calendar: next nights, in berlin ═══════════ */
  PN.MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  PN.DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  PN.SOUND = { 4: 'GUITARS', 5: 'HEAVY', 6: 'TECHNO' };
  PN.ord = (n) => (n % 100 >= 11 && n % 100 <= 13) ? 'TH' : ({ 1: 'ST', 2: 'ND', 3: 'RD' }[n % 10] || 'TH');
  // the next `count` nights. if it's open right now (even after midnight), that night comes first.
  PN.nights = (count = 1) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const g = (k) => +(p.find(x => x.type === k) || {}).value;
    const t = PN.berlin(), open = PN.isOpen(t);
    const day = new Date(Date.UTC(g('year'), g('month') - 1, g('day')));
    if (open && t.h < 4) day.setUTCDate(day.getUTCDate() - 1);
    else if (!open) while (!NIGHTS.includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() + 1);
    const out = [];
    while (out.length < count) {
      const wd = day.getUTCDay();
      if (NIGHTS.includes(wd)) out.push({ wd, dd: day.getUTCDate(), mm: day.getUTCMonth(), yy: day.getUTCFullYear(), first: !out.length, tonight: !out.length && (open || t.d === wd) });
      day.setUTCDate(day.getUTCDate() + 1);
    }
    return out;
  };

  /* ═══════════ cursor ═══════════ */
  const cur = $('.cur');
  if (cur && FINE && !RM) {
    document.documentElement.classList.add('has-cur');
    const t = $('.cur-t', cur);
    addEventListener('pointermove', e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-cursor],a,button');
      if (el) { const l = el.dataset.cursor || (el.tagName === 'A' ? 'go' : 'click'); if (t.textContent !== l) t.textContent = l; cur.classList.add('big'); }
      else cur.classList.remove('big');
    });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
    document.addEventListener('pointerleave', () => cur.classList.remove('big'));
  }

  /* ═══════════ magnetic ═══════════ */
  PN.magnet = (el, k = .3) => {
    if (!FINE || RM || !window.gsap) return;
    const qx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * k); qy((e.clientY - r.top - r.height / 2) * k); });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  };
  $$('.mgn').forEach(el => PN.magnet(el));

  /* ═══════════ scramble (the small print decodes) ═══════════ */
  const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789✦+—/#';
  PN.scramble = (el, dur = 900) => {
    if (RM || !el) return;
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), k = Math.floor(p * final.length);
      el.textContent = final.slice(0, k) + [...final.slice(k)].map(c => c === ' ' ? ' ' : GL[Math.floor(Math.random() * GL.length)]).join('');
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  if (window.ScrollTrigger) $$('main .js-scr').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => PN.scramble(el) }));

  /* ═══════════ toast ═══════════ */
  const toast = $('.toast'); let toT = 0;
  PN.toast = (msg, k = 'pink noise') => {
    if (!toast) return;
    $('.toast-t', toast).textContent = msg; $('.toast-k', toast).textContent = k;
    toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    clearTimeout(toT); toT = setTimeout(() => toast.classList.remove('on'), 4200);
  };

  /* ═══════════ burger (mobile) ═══════════ */
  const burger = $('.burger');
  burger && burger.addEventListener('click', () => { const on = !document.body.classList.contains('nav-open'); document.body.classList.toggle('nav-open', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'close' : 'menu'; });

  /* ═══════════ nav: here + pages not built yet ═══════════ */
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === here));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"], a[href*=".html#"]');
    if (!a || a.target || e.metaKey || e.ctrlKey || location.protocol === 'file:') return;
    const href = a.getAttribute('href');
    e.preventDefault();
    fetch(href.split('#')[0], { method: 'HEAD', cache: 'no-store' }).then(r => {
      if (r.ok) location.href = href;
      else { document.body.classList.remove('nav-open'); PN.toast(`“${a.textContent.trim().toLowerCase()}” is still dark. the lights there go on next weekend.`, 'not yet'); }
    }).catch(() => { location.href = href; });
  });

  /* ═══════════ tab title ═══════════ */
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? '(1) somebody left the pink on' : title; });

  /* ═══════════ konami: power cut ═══════════ */
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ki = 0;
  PN.powercut = () => {
    const b = document.body; let n = 0;
    b.classList.add('cut-power');
    PN.toast('power cut. somebody kicked the cable. hold on.', '↑↑↓↓←→←→ba');
    setTimeout(() => { const f = setInterval(() => { b.classList.toggle('cut-power'); if (++n > 6) { clearInterval(f); b.classList.remove('cut-power'); } }, 90); }, 1800);
  };
  addEventListener('keydown', e => {
    ki = (e.key === K[ki] || e.key.toLowerCase() === K[ki]) ? ki + 1 : (e.key === K[0] ? 1 : 0);
    if (ki === K.length) { ki = 0; PN.powercut(); }
  });

  /* ═══════════ console ═══════════ */
  console.log(`%c
        ___________________________________
       |  _   _   _   _   _   _   _   _   |
       | |_| |_| |#| |_| |_| |#| |_| |_|  |   by day: nothing.
       |  _   _   _   _   _   _   _   _   |
       | |#| |_| |_| |_| |#| |_| |_| |#|  |   23:00: the pink.
       |  _   _   _  ._______.  _   _   _ |
       | |_| |#| |_| | ))))) | |_| |#| |_||   04:00: nothing again.
       |_____________|_______|____________|
    ~~~~~~~~~~~~~~~~~~ spree ~~~~~~~~~~~~~~~~~~

       PINK NOISE · berlin · thu–sat 23:00—04:00
       concept, design & code by ghostly.grl ♥`, 'font-family:monospace;color:#ff1f9b');
  console.log('%ctry PN.help()', 'font:12px monospace;background:#ff1f9b;color:#000;padding:2px 6px');
  PN.help = () => {
    console.log(['PN.isOpen() ......... are the lights on now (berlin)', 'PN.untilDoor() ...... seconds to the next 23:00', 'PN.powercut() ....... kick the cable', '↑↑↓↓←→←→ b a ........ same as PN.powercut()'].join('\n'));
    return 'turn it up.';
  };
})();
