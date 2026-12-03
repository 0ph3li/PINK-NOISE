/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — home
   concept, design & code by ghostly.grl ♥

   00 loader: the windows go pink one by one, the sign strikes, in through a window
   01 the flyer, lights switch (day = grey)   02 the specimen makes noise
   03 the real next night                     04 lights on? the hall flips
   05 the grid gets stamped                   06 the residents + the date
   07 countdown + qr                          08 the rules light up, line by line
   09 after dark → 04:00, it goes grey again
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, rnd, pad, RM, FINE } = PN;
  const G = window.gsap, ST = window.ScrollTrigger;
  const MOBILE = matchMedia('(max-width: 900px)').matches;

  /* ═══════════ the next night, in berlin ═══════════ */
  const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const SOUND = { 4: 'GUITARS', 5: 'HEAVY', 6: 'TECHNO' };
  const nextNight = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const g = (t) => +(p.find(x => x.type === t) || {}).value;
    const t = PN.berlin();
    const day = new Date(Date.UTC(g('year'), g('month') - 1, g('day')));
    let add = 0;
    if (PN.isOpen(t) && t.h < 4) add = -1;                 // the night started yesterday
    else if (!PN.isOpen(t)) { while (!PN.NIGHTS.includes((t.d + add + 7) % 7)) add++; }
    day.setUTCDate(day.getUTCDate() + add);
    const wd = day.getUTCDay();
    return { wd, dd: day.getUTCDate(), mm: day.getUTCMonth(), tonight: add === 0 || (add === -1), open: PN.isOpen(t) };
  };
  const N = nextNight();
  const ord = (n) => (n % 100 >= 11 && n % 100 <= 13) ? 'TH' : ({ 1: 'ST', 2: 'ND', 3: 'RD' }[n % 10] || 'TH');
  const set = (sel, v) => $$(sel).forEach(el => { el.textContent = v; });
  set('.js-next', DAYS[N.wd].slice(0, 3) + ' ' + pad(N.dd) + '.' + pad(N.mm + 1));
  set('.js-flick', N.tonight ? 'TONIGHT' : DAYS[N.wd]);
  set('.js-sound', SOUND[N.wd]);
  set('.js-date', pad(N.dd) + ' ' + MONTHS[N.mm]);
  set('.js-date2', MONTHS[N.mm] + ' ' + N.dd + ord(N.dd));
  set('.js-day', MONTHS[N.mm].slice(0, 3).toLowerCase() + ' ' + pad(N.dd));
  set('.js-th', ord(N.dd));
  set('.js-wd', DAYS[N.wd].slice(0, 3));
  if (!N.tonight) { const o2 = $('.js-open2'); o2.textContent = DAYS[N.wd]; delete o2.dataset.cut; PN.cut(o2); }
  PN.fitAll();

  /* ═══════════ 00 · loader ═══════════ */
  const s1 = $('.s1');
  const intro = () => {
    if (RM) return;
    G.from('.s1-t, .s1-sub', { xPercent: (i) => i ? 104 : -104, duration: .9, ease: 'expo.out', stagger: .08 });
    G.from('.s1-row > *, .s1-gen, .s1-foot > *', { y: 40, opacity: 0, duration: .6, ease: 'back.out(2)', stagger: .05, delay: .2 });
    G.from('.s1-ph', { clipPath: 'inset(50% 0 50% 0)', duration: 1, ease: 'expo.inOut', delay: .1 });
    G.from('.top > *', { y: -30, opacity: 0, duration: .6, ease: 'back.out(2)', stagger: .06, delay: .4 });
  };
  const ld = $('.ld');
  if (RM || !G) { ld.remove(); PN.lock(false); }
  else {
    // the warehouse at night: one window per bit of page loaded
    const NW = MOBILE ? 30 : 40, winEl = $('.js-ldwin'), nEl = $('.js-ldn');
    $('.js-ldt').textContent = NW;
    winEl.innerHTML = '<i></i>'.repeat(NW);
    const wins = $$('i', winEl).sort(() => Math.random() - .5);
    $$('.js-ldsign').forEach(s => { s.dataset.t = s.textContent; });
    const slots = $$('.slot[data-img]'), total = slots.length || 1;
    let got = 0, loaded = document.readyState === 'complete';
    // a slot counts as done when its image arrives OR when there's no file for it yet (an empty drawing spot)
    document.addEventListener('slot:in', () => { got++; });
    document.addEventListener('slot:miss', () => { got++; });
    addEventListener('load', () => { loaded = true; });
    setTimeout(() => { loaded = true; got = total; }, 5000);       // never wait more than this
    const p = { v: 0 }; let lit = 0;
    const paint = () => {
      const want = Math.floor(Math.min(p.v, .2 + .8 * Math.min(1, got / total), loaded ? 1 : .92) * NW);
      while (lit < want) { const w = wins[lit++]; w.classList.add('half'); setTimeout(() => { w.classList.remove('half'); w.classList.add('on'); }, 60 + Math.random() * 90); }
      nEl.textContent = pad(lit);
    };
    const flickOn = (el, done) => { let n = 0; const st = [1, 0, 1, 0, 0, 1]; const f = () => { el.classList.toggle('on', !!st[n]); if (++n < st.length) setTimeout(f, 40 + Math.random() * 90); else done && done(); }; f(); };
    const tl = G.timeline({ delay: .2 })
      .from('.ld-k, .ld-sign, .ld-win, .ld-say', { y: 30, opacity: 0, duration: .5, ease: 'back.out(2)', stagger: .07 })
      .to(p, { v: 1, duration: 2.2, ease: 'power1.inOut', onUpdate: paint })
      .add(() => { if (lit < NW) { tl.pause(); const wait = setInterval(() => { paint(); if (lit >= NW) { clearInterval(wait); tl.resume(); } }, 80); } })
      .add(() => { const [a, b] = $$('.js-ldsign'); flickOn(a, () => flickOn(b)); }, '+=.15')
      .add(() => {
        // fly in through a window near the middle
        const box = $('.ld-in').getBoundingClientRect(), mid = wins.slice().sort((x, y) => {
          const d = (e) => { const r = e.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight / 2); };
          return d(x) - d(y); })[0].getBoundingClientRect();
        G.set('.ld-in', { transformOrigin: `${mid.left + mid.width / 2 - box.left}px ${mid.top + mid.height / 2 - box.top}px` });
      }, '+=.9')
      .to('.ld-in', { scale: 40, duration: 1.1, ease: 'expo.in' })
      .add(() => { PN.lock(false); PN.top(); intro(); }, '-=.25')
      .to(ld, { opacity: 0, duration: .35, ease: 'none' }, '-=.2')
      .add(() => ld.remove());
    ld.addEventListener('click', () => tl.timeScale(4));
  }

  /* ═══════════ 01 · lights switch ═══════════ */
  const sw = $('.s1-sw'), swv = $('.js-sw');
  const flick = (el, cls, on, done) => {
    if (RM) { el.classList.toggle(cls, on); return done && done(); }
    let n = 0; const steps = [on, !on, on, !on, on];
    const f = () => { el.classList.toggle(cls, steps[n]); if (++n < steps.length) setTimeout(f, 50 + Math.random() * 70); else done && done(); };
    f();
  };
  sw.addEventListener('click', () => {
    const day = !s1.classList.contains('is-day');
    flick(s1, 'is-day', day);
    swv.textContent = day ? 'off' : 'on'; sw.setAttribute('aria-pressed', !day);
    PN.toast(day ? "13:00. nobody's home. grey walls, broken windows." : '23:00. you can see it from the bridge.', day ? 'by day' : 'by night');
  });
  if (G && ST && !RM) {
    G.timeline({ scrollTrigger: { trigger: s1, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.s1-t', { xPercent: -14, ease: 'none' }, 0)
      .to('.s1-sub', { xPercent: 14, ease: 'none' }, 0)
      .to('.s1-ph', { scale: 1.06, ease: 'none' }, 0)
      .to('.s1-in', { yPercent: 18, ease: 'none' }, 0);
  }

  /* ═══════════ 02 · the noise: a specimen that makes noise ═══════════ */
  $$('.s2 .l').forEach(l => { l.style.transform += ` skewX(${rnd(-12, 12).toFixed(1)}deg) scaleY(${rnd(1, 1.22).toFixed(2)})`; });
  $$('.js-play').forEach(b => b.addEventListener('click', () => {
    PN.sound(b.dataset.sound);
    b.classList.add('play'); setTimeout(() => b.classList.remove('play'), 900);
    if (G && !RM) G.fromTo($$('.l', b), { y: 0 }, { y: () => rnd(-.35, -.15) + 'em', rotate: () => rnd(-14, 14), duration: .12, ease: 'power2.out', stagger: { each: .025, from: 'random' }, yoyo: true, repeat: 1 });
  }));
  if (G && ST && !RM) {
    $$('.s2-r, .s2-t').forEach(r => G.from($$('.l', r), { yPercent: -120, rotate: () => rnd(-40, 40), opacity: 0, duration: .7, ease: 'back.out(2.4)', stagger: { each: .03, from: 'random' }, scrollTrigger: { trigger: r, start: 'top 88%' } }));
    G.from('.s2-st, .s2-stars i', { scale: 0, rotate: -180, duration: .8, ease: 'back.out(2)', stagger: .04, scrollTrigger: { trigger: '.s2-stars', start: 'top 95%' } });
    const tw = G.to('.s2-stars i, .s2-st', { scale: () => rnd(.6, 1.25), rotate: () => rnd(-30, 30), duration: () => rnd(.5, 1.1), ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: .1, from: 'random' }, paused: true });
    ST.create({ trigger: '.s2', start: 'top bottom', end: 'bottom top', onToggle: (s) => s.isActive ? tw.play() : tw.pause() });
  }

  /* ═══════════ 03 · tonight (neon blanco) ═══════════ */
  if (G && ST && !RM) {
    G.timeline({ scrollTrigger: { trigger: '.s3', start: 'top bottom', end: 'center center', scrub: true } })
      .fromTo('.s3-fr', { scale: .78, rotate: -5, yPercent: 10 }, { scale: 1, rotate: 0, yPercent: 0, ease: 'none' }, 0)
      .fromTo('.s3-bg', { yPercent: -8, scale: 1.15 }, { yPercent: 0, scale: 1, ease: 'none' }, 0);
    // neon: the pink words strike like tubes
    ST.create({ trigger: '.s3', start: 'top 45%', once: true, onEnter: () => {
      G.fromTo('.s3-t, .s3-d', { opacity: 0 }, { keyframes: [{ opacity: 1, duration: .05 }, { opacity: .1, duration: .06 }, { opacity: 1, duration: .04 }, { opacity: .3, duration: .1 }, { opacity: 1, duration: .05 }], stagger: .25 });
      G.from('.s3-g', { scaleX: 0, duration: .5, ease: 'expo.out', stagger: .15, delay: .35 });
    } });
    if (FINE) {
      const fr = $('.s3-fr'), rx = G.quickTo(fr, 'rotationY', { duration: .8, ease: 'power3' }), ry = G.quickTo(fr, 'rotationX', { duration: .8, ease: 'power3' });
      G.set(fr, { transformPerspective: 1200 });
      $('.s3').addEventListener('pointermove', e => { rx((e.clientX / innerWidth - .5) * 10); ry((e.clientY / innerHeight - .5) * -8); });
      $('.s3').addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  }

  /* ═══════════ 04 · what's up with the hall? ═══════════ */
  const band = '<b>PINK</b><b>NOISE</b>'.repeat(16);
  $$('.js-band').forEach(p => { p.innerHTML = band; });
  const s4 = $('.s4'), ask = $('.s4-ask'), askT = $('.js-ask');
  ask.addEventListener('click', () => {
    const lit = !s4.classList.contains('lit');
    flick(s4, 'lit', lit, () => {
      askT.innerHTML = lit ? 'LIGHTS<br>OFF?' : 'LIGHTS<br>ON?'; delete askT.dataset.cut; PN.cut(askT);
      ask.setAttribute('aria-pressed', lit);
    });
  });
  if (G && ST && !RM) {
    G.timeline({ scrollTrigger: { trigger: s4, start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo('.js-band:first-child', { xPercent: 0 }, { xPercent: -30, ease: 'none' }, 0)
      .fromTo('.js-band:last-child', { xPercent: -30 }, { xPercent: 0, ease: 'none' }, 0)
      .fromTo('.s4-ph', { rotate: -14 }, { rotate: 10, ease: 'none' }, 0);
    const tl = G.timeline({ scrollTrigger: { trigger: s4, start: 'top 60%' } });
    tl.from('.s4-corner', { scale: 0, rotate: -40, duration: .7, ease: 'back.out(1.8)' })
      .from('.s4-k .l, .s4-t .l', { y: -80, opacity: 0, rotate: () => rnd(-30, 30), duration: .6, ease: 'back.out(2.4)', stagger: { each: .03, from: 'random' } }, '-=.4')
      .from('.s4-ph', { scale: 0, duration: .8, ease: 'back.out(1.6)' }, '-=.5')
      .from('.s4-txt p', { x: 40, opacity: 0, duration: .6, ease: 'power3.out', stagger: .12 }, '-=.5');
    G.from('.s4-ask', { scale: 0, rotate: 20, transformOrigin: '0 100%', duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.s4-ask', start: 'top 92%' } });
  }

  /* ═══════════ 05 · property of: the grid gets stamped ═══════════ */
  const cellsEl = $('.js-cells'), NC = MOBILE ? 24 : 32, cnt = $('.js-cellsn');
  cellsEl.innerHTML = '<i><b></b></i>'.repeat(NC);
  const cells = $$('b', cellsEl), on = new Set();
  const count = () => { cnt.textContent = 'STAMPED ' + pad(on.size) + '/' + NC; };
  const stamp = (i, v = !on.has(i)) => {
    v ? on.add(i) : on.delete(i); count();
    if (!G || RM) { cells[i].style.transform = v ? 'scale(1)' : 'scale(0)'; return; }
    G.to(cells[i], { scale: v ? 1 : 0, rotate: v ? 0 : 45, duration: .45, ease: v ? 'back.out(2.4)' : 'power3.in', overwrite: true });
  };
  const first = [1, 6, 9, 13, 19, 22, 28].filter(i => i < NC);
  count();
  if (G && ST && !RM) {
    let tick;
    ST.create({ trigger: '.s5', start: 'top 70%', end: 'bottom top', once: false,
      onEnter: () => { if (!on.size) first.forEach((i, k) => setTimeout(() => stamp(i, true), k * 110)); tick = setInterval(() => stamp(Math.floor(Math.random() * NC)), 1300); },
      onEnterBack: () => { tick = setInterval(() => stamp(Math.floor(Math.random() * NC)), 1300); },
      onLeave: () => clearInterval(tick), onLeaveBack: () => clearInterval(tick) });
    G.from('.s5-t', { yPercent: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.s5-name', start: 'top 92%' } });
  } else first.forEach(i => stamp(i, true));
  $$('i', cellsEl).forEach((c, i) => c.addEventListener(FINE ? 'pointerenter' : 'click', () => stamp(i)));

  /* ═══════════ 06 · sounds by ═══════════ */
  if (G && ST && !RM) {
    const tl = G.timeline({ scrollTrigger: { trigger: '.s6', start: 'top 60%' } });
    tl.from('.s6-logo, .s6-sub', { scaleY: 0, transformOrigin: '50% 100%', duration: .7, ease: 'back.out(2)', stagger: .1 })
      .from('.s6-by', { x: 40, opacity: 0, duration: .5 }, '-=.3');
    G.to('.s6-draw', { y: -14, rotate: 1.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // the drawings sway like stickers half peeled off the wall
    $$('.s7-draw, .s8-draw, .s8-d1, .s8-d2').forEach((d, i) => G.to(d, { y: -10, rotation: (i % 2 ? '+=5' : '-=5'), duration: 2 + i * .35, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    G.from('.s6-who > *', { y: 60, opacity: 0, duration: .7, ease: 'back.out(2.2)', stagger: .08, scrollTrigger: { trigger: '.s6-who', start: 'top 90%' } });
    const d = $('.js-day'), o = { n: 1 }, mon = d.textContent.slice(0, 3);
    ST.create({ trigger: '.s6-date', start: 'top 90%', once: true, onEnter: () => G.fromTo(o, { n: 1 }, { n: N.dd, duration: 1.1, ease: 'power3.out', onUpdate: () => { d.textContent = mon + ' ' + pad(Math.round(o.n)); } }) });
    G.from('.s6-th small', { x: 40, opacity: 0, duration: .5, stagger: .1, scrollTrigger: { trigger: '.s6-date', start: 'top 90%' } });
  }

  /* ═══════════ 07 · open tonight: countdown + qr ═══════════ */
  const cEl = $('.js-count'), ck = $('.js-countk');
  const tickC = () => {
    const t = PN.berlin();
    if (PN.isOpen(t)) {
      const now = t.h * 3600 + t.m * 60 + t.s, end = (t.h >= 23 ? 28 : 4) * 3600;
      cEl.textContent = PN.hms(end - now); ck.textContent = 'until the lights go off';
    } else { cEl.textContent = PN.hms(PN.untilDoor(t)); ck.textContent = 'until the lights go on'; }
  };
  tickC(); setInterval(tickC, 1000);
  (() => { // decorative qr: 25×25, three finder squares
    const n = 25, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.fillStyle = '#0d0c0d';
    const finder = (a, b) => { x.fillRect(a, b, 7, 7); x.clearRect(a + 1, b + 1, 5, 5); x.fillRect(a + 2, b + 2, 3, 3); };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const inF = (i < 8 && j < 8) || (i > 16 && j < 8) || (i < 8 && j > 16);
      if (!inF && Math.random() < .48) x.fillRect(i, j, 1, 1);
    }
    finder(0, 0); finder(18, 0); finder(0, 18);
    $('.js-qr').append(c);
  })();
  if (G && ST && !RM) {
    G.from('.s7-h .l', { y: () => rnd(-120, -60), rotate: () => rnd(-30, 30), opacity: 0, duration: .8, ease: 'bounce.out', stagger: { each: .04, from: 'random' }, scrollTrigger: { trigger: '.s7-h', start: 'top 80%' } });
    G.to('.s7-b--l', { rotate: 360, duration: 18, ease: 'none', repeat: -1 });
    G.to('.s7-b--r', { rotate: -360, duration: 22, ease: 'none', repeat: -1 });
    G.from('.s7-zig', { scaleX: 0, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: '.s7-zig', start: 'top 92%' } });
    G.from('.s7-qr', { rotate: -20, scale: .6, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.s7-qr', start: 'top 95%' } });
  }

  /* ═══════════ 08 · the rules, line by line ═══════════ */
  const lines = $$('.s8-song p');
  const lightTo = (k) => lines.forEach((p, i) => {
    const v = i < k; if (p.classList.contains('on') === v) return;
    p.classList.toggle('on', v);
    $$('s', p).forEach(s => { if (G && !RM) G.to(s, { '--x': v ? 1 : 0, duration: .5, delay: v ? .25 : 0, ease: 'power3.out' }); else s.style.setProperty('--x', v ? 1 : 0); });
  });
  if (G && ST && !RM) ST.create({ trigger: '.s8-song', start: 'top 80%', end: 'bottom 45%', onUpdate: (s) => lightTo(Math.round(s.progress * lines.length)) });
  else lightTo(lines.length);

  /* ═══════════ 09 · after dark → 04:00 ═══════════ */
  if (G && ST && !RM) {
    G.from('.s9-fly', { scale: 1.12, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.s9', start: 'top 55%' } });
    G.to('.s9-sp', { scale: 1.3, rotate: 45, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .3 });
    G.timeline({ scrollTrigger: { trigger: '.s9', start: 'top top', end: '+=90%', pin: true, scrub: true } })
      .to('.s9-fly', { '--off': 1, ease: 'steps(6)', duration: .5 }, .45)
      .to('.s9-off', { opacity: 1, duration: .2 }, .8);
  }
})();
