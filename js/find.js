/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — find us
   01 the bulb, live from berlin     02 scroll = you walk, 0' → 11'
   03 pick your night, get home      04 write a sticker, slap it on the door
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = window.PN, $ = PN.$, $$ = PN.$$;
  const G = window.gsap, ST = window.ScrollTrigger, RM = PN.RM, rnd = PN.rnd;
  if (G && ST) G.registerPlugin(ST);

  /* ═══════════ 01 · find us ═══════════ */
  const bulb = $('.js-bulb'), bulbT = $('.js-bulbt'), bulbN = $('.js-bulbn');
  const tick = () => {
    const open = PN.isOpen();
    bulb.classList.toggle('on', open);
    bulbT.textContent = open ? 'on' : 'off';
    bulbN.textContent = open ? 'we\'re open. come in, it\'s loud.' : 'next door in ' + PN.hms(PN.untilDoor());
  };
  tick(); setInterval(tick, 1000);

  if (G && !RM) {
    G.timeline({ delay: .2 })
      .from('.f1-w', { yPercent: 110, skewX: -20, opacity: 0, duration: .8, ease: 'power4.out', stagger: .12 })
      .from('.f1-line', { scaleX: 0, duration: .7, ease: 'power3.inOut' }, .35)
      .from('.f1-star', { scale: 0, rotation: -180, duration: .9, ease: 'back.out(2.4)' }, .7)
      .from('.f1-s, .f1-info p', { y: 30, opacity: 0, duration: .55, ease: 'back.out(2)', stagger: .07 }, .8);
    // the star keeps turning, a bit, like a lighthouse
    G.to('.f1-star', { rotation: 90, duration: 6, ease: 'none', repeat: -1, delay: 1.6 });
    if (ST) G.to('.f1-logo', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.f1', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ═══════════ 02 · follow the pink ═══════════ */
  const route = $('.js-route'), stops = $$('.f2-stop'), you = $('.js-you');
  if (G && ST && !RM) {
    G.from('.f2-t .l', { yPercent: 100, opacity: 0, rotate: () => rnd(-20, 20), duration: .6, ease: 'back.out(2.2)', stagger: .03, scrollTrigger: { trigger: '.f2', start: 'top 70%' } });
    ST.create({ trigger: route, start: 'top 60%', end: 'bottom 60%', scrub: .4,
      onUpdate: (s) => {
        G.set('.js-fill', { scaleY: s.progress });
        G.set(you, { y: s.progress * route.offsetHeight });
        // the stop you just reached lights up
        const y = s.progress * route.offsetHeight;
        stops.forEach((st) => st.classList.toggle('here', y >= st.offsetTop + st.offsetHeight * .3));
      } });
    stops.forEach((st) => {
      G.from(st.querySelector('.f2-ph'), { y: 80, rotation: () => rnd(-10, 10), opacity: 0, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: st, start: 'top 80%' } });
      G.from(st.querySelectorAll('.f2-min, .f2-txt > *'), { x: -40, opacity: 0, duration: .6, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: st, start: 'top 75%' } });
    });
  } else { $('.js-fill').style.transform = 'scaleY(1)'; }

  /* ═══════════ 03 · getting home ═══════════ */
  const HOME = {
    4: [['u-bahn', 'It sleeps on weeknights. Night buses leave from Warschauer Straße, about every 30 minutes.'],
        ['bike', 'Racks in the yard. Lights on, it\'s dark by the river.'],
        ['taxi', 'Ask at the bar, they call one. Wait inside, it\'s cold.'],
        ['alone?', 'Ask a pink shirt. Somebody walks you to the station.']],
    5: [['u-bahn', 'Friday night it runs all night, U1 from Warschauer Straße, every 15 minutes or so.'],
        ['s-bahn', 'All night too. The platform is full of people from the other clubs, you\'re not alone.'],
        ['taxi', 'Ask at the bar, they call one. Wait inside.'],
        ['alone?', 'Ask a pink shirt. Somebody walks you to the station.']],
    6: [['u-bahn', 'Saturday night it runs all night, U1 from Warschauer Straße, every 15 minutes or so.'],
        ['s-bahn', 'All night. Sunday morning, the sun comes up over the bridge. Worth it.'],
        ['breakfast', 'The bakery at the station opens at 05:00. Everybody from the floor ends up there.'],
        ['alone?', 'Ask a pink shirt. Somebody walks you to the station.']],
  };
  const homeL = $('.js-home'), tabs = $$('.f3-tabs button');
  const showHome = (n) => {
    homeL.innerHTML = HOME[n].map(([k, t]) => `<li><b>${k}</b><span>${t}</span></li>`).join('');
    tabs.forEach((b) => b.classList.toggle('on', +b.dataset.n === n));
    if (G && !RM) G.from(homeL.children, { x: 30, opacity: 0, duration: .4, ease: 'power3.out', stagger: .06 });
  };
  tabs.forEach((b) => b.addEventListener('click', () => { showHome(+b.dataset.n); PN.sound(PN.SOUND[+b.dataset.n].toLowerCase()); }));
  // open on the next night (or tonight)
  showHome(PN.nights(1)[0].wd);
  if (G && ST && !RM) {
    G.from('.f3-t', { yPercent: 40, opacity: 0, duration: .8, ease: 'power4.out', scrollTrigger: { trigger: '.f3', start: 'top 70%' } });
    G.from('.f3-r', { y: 80, rotation: -6, opacity: 0, duration: .9, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.f3', start: 'top 60%' } });
  }

  /* ═══════════ 04 · the door ═══════════ */
  const steel = $('.js-steel'), KINDS = ['', 'c', 'k', 'o'];
  const SEED = ['mega void ate my ears', 'pfand was here', 'nullnull ♥', 'thu = best', 'konrad smiled once', 'lost my lighter', 'spree swim 04:30'];
  // find a free spot on the door: a few tries, keep the one farthest from the others
  const spots = [];
  const spot = () => {
    let best, bestD = -1;
    for (let i = 0; i < 40; i++) {
      const p = [rnd(4, 46), rnd(5, 90)];
      const d = spots.length ? Math.min(...spots.map(q => Math.hypot((p[0] - q[0]) * .5, p[1] - q[1]))) : 99;
      if (d > bestD) { bestD = d; best = p; }
    }
    spots.push(best); return best;
  };
  const slap = (txt, mine, anim) => {
    const s = document.createElement('span');
    s.className = 'dstk ' + KINDS[Math.floor(rnd(0, KINDS.length))] + (mine ? ' mine' : '');
    s.textContent = txt;
    const [x, y] = spot();
    s.style.cssText = `--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--r:${rnd(-24, 24).toFixed(0)}deg`;
    steel.append(s);
    if (anim && G && !RM) G.from(s, { scale: 2.6, opacity: 0, duration: .4, ease: 'power4.in', onComplete: () => G.fromTo('.f4-door', { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }) });
    return s;
  };
  const mine = PN.get('stickers', []);
  SEED.forEach((t) => slap(t));
  mine.forEach((t) => slap(t, true));
  $('.js-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('.js-in'), t = inp.value.trim().slice(0, 24);
    if (!t) return;
    mine.push(t); PN.set('stickers', mine.slice(-12));
    slap(t, true, true); PN.sound('noise');
    inp.value = '';
    PN.toast('it\'s on the door now. see you inside.');
  });
  if (G && ST && !RM) {
    G.from($$('.f4-l > *:not(.f4-draw)'), { y: 50, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .08, scrollTrigger: { trigger: '.f4', start: 'top 65%' } });
    G.from('.f4-door', { y: 120, rotation: 6, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.f4', start: 'top 60%' } });
    // the bulb flickers now and then, like a real one
    G.timeline({ repeat: -1, repeatDelay: 3.5 }).to('.f4-bulb', { opacity: .2, duration: .05 }).to('.f4-bulb', { opacity: 1, duration: .05 }).to('.f4-bulb', { opacity: .4, duration: .06 }).to('.f4-bulb', { opacity: 1, duration: .1 });
  }
})();
