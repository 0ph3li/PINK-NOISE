/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — the hall
   01 scroll = the day goes by, 13:00 → 23:00, grey → pink   02 four doors, sideways
   03 the plan: touch a room                                 04 the years roll
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = window.PN, $ = PN.$, $$ = PN.$$;
  const G = window.gsap, ST = window.ScrollTrigger, RM = PN.RM, pad = PN.pad, rnd = PN.rnd;
  if (G && ST) G.registerPlugin(ST);

  /* ═══════════ 01 · 13:00 → 23:00 ═══════════ */
  const h1 = $('.h1'), clock = $('.js-clock');
  const showClock = (p) => {
    const min = Math.round(13 * 60 + p * 10 * 60), night = min >= 23 * 60 - 1;
    clock.textContent = pad(Math.floor(min / 60)) + ':' + pad(min % 60);
    h1.classList.toggle('is-night', night);
  };
  if (G && ST && !RM) {
    G.from('.h1-txt > *, .h1-scroll', { y: 40, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .08, delay: .2 });
    const st = { p: 0 };
    G.timeline({ scrollTrigger: { trigger: h1, start: 'top top', end: 'bottom bottom', scrub: .4 } })
      .to(st, { p: 1, ease: 'none', duration: 1, onUpdate: () => showClock(st.p) }, 0)
      // the light changes in the last part of the day, and the windows flicker on at the end
      .to('.h1-night', { opacity: .35, ease: 'none', duration: .3 }, .55)
      .to('.h1-night', { keyframes: [{ opacity: .9 }, { opacity: .5 }, { opacity: 1 }], ease: 'none', duration: .1 }, .88)
      .fromTo('.h1-ph', { scale: 1.12 }, { scale: 1, ease: 'none', duration: 1 }, 0);
  } else { showClock(1); $('.h1-night').style.opacity = 1; }

  /* ═══════════ 02 · four doors ═══════════ */
  const track = $('.js-track'), doorN = $('.js-door'), cards = $$('.h2-c');
  if (G && ST && !RM) {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    G.timeline({ scrollTrigger: { trigger: '.h2', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true,
      onUpdate: (s) => { doorN.textContent = pad(Math.min(cards.length, 1 + Math.floor(s.progress * cards.length * .999))); } } })
      .to(track, { x: () => -dist(), ease: 'none' }, 0)
      .to('.js-bar', { scaleX: 1, ease: 'none' }, 0);
    cards.forEach((c) => G.from($$('.h2-t, p', c), { y: 40, opacity: 0, duration: .6, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '.h2', start: 'top 60%' } }));
  }

  /* ═══════════ 03 · the plan ═══════════ */
  const ROOMS = {
    door: ['the door', 'Steel, a pink bulb. Konrad. 10€, cash or card. If the bulb is off, nobody\'s home.'],
    corridor: ['the corridor', 'The old loading tunnel, 40 m. You hear it before you see it.'],
    coats: ['coats', '2€ a hanger. Take your ticket, we\'ve seen too many black jackets.'],
    wc: ['wc', 'For everyone, step free, at the back of the bar. Water from the tap is fine to drink.'],
    bar: ['bar', 'Beer, Mate, water for free. Earplugs for free too, just ask.'],
    floor: ['the floor', '40 × 18 m, nine up to the roof. No stage. Windows on three sides, that\'s the pink you see from the bridge.'],
    decks: ['decks / band', 'At floor level in the corner. On thursday the drums, on saturday the decks.'],
    quiet: ['quiet room', 'Sofas, no music, phones allowed. Awareness team in pink shirts if you need someone.'],
    yard: ['the yard', 'Out the back, the river. Smoking only here. Back in by the same door, no stamp needed.'],
  };
  const plan = $('.js-plan'), you = $('.h3-you'), rk = $('.js-rk'), rt = $('.js-rt');
  const go = (b, anim = true) => {
    $$('.h3-r', plan).forEach(x => x.classList.toggle('on', x === b));
    const [k, t] = ROOMS[b.dataset.r]; rk.textContent = k; rt.textContent = t;
    const pr = plan.getBoundingClientRect(), r = b.getBoundingClientRect();
    const x = r.left - pr.left + r.width / 2, y = r.top - pr.top + r.height * .45;
    if (G && anim && !RM) {
      G.to(you, { x, y, duration: .7, ease: 'power3.inOut' });
      G.fromTo(you.firstChild, { y: 0 }, { y: -18, duration: .35, ease: 'power2.out', yoyo: true, repeat: 1 });
      G.fromTo('.h3-info', { rotate: rnd(-3, 3), scale: .94 }, { rotate: 0, scale: 1, duration: .5, ease: 'back.out(2.5)' });
    } else { you.style.transform = `translate(${x}px,${y}px)`; }
  };
  let touched = false;
  $$('.h3-r', plan).forEach(b => {
    b.addEventListener('click', () => { touched = true; go(b); });
    if (PN.FINE) b.addEventListener('mouseenter', () => { touched = true; go(b); });
  });
  const first = $('.h3-door');
  const place = () => go($('.h3-r.on', plan) || first, false);
  place(); addEventListener('resize', place);
  if (G && ST && !RM) {
    G.from('.h3-t', { y: 80, rotate: -10, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.h3', start: 'top 70%' } });
    G.fromTo($$('.h3-r', plan), { scale: 0, rotation: () => rnd(-20, 20) }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(2.2)', stagger: { each: .06, from: 'random' }, clearProps: 'transform', scrollTrigger: { trigger: plan, start: 'top 80%' }, onComplete: place });
    // walk the plan once by itself: door → corridor → floor
    ST.create({ trigger: plan, start: 'top 55%', once: true, onEnter: () => {
      ['corridor', 'floor'].forEach((r, i) => setTimeout(() => { if (!touched) go($(`[data-r="${r}"]`, plan)); }, 1100 + i * 1100));
    } });
  }

  /* ═══════════ 04 · the years roll ═══════════ */
  $$('.js-roll').forEach((b) => {
    const n = +b.dataset.n;
    if (!G || !ST || RM) return;
    const o = { v: 1900 };
    b.textContent = '1900';
    ST.create({ trigger: b, start: 'top 85%', once: true, onEnter: () => G.to(o, { v: n, duration: 1.4, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); } }) });
    G.from(b.nextElementSibling, { x: 40, opacity: 0, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 85%' } });
  });
})();
