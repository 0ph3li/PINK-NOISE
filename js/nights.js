/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — nights
   01 the next night, a poster that fills itself   02 next 12 nights: filter, hear, + cal
   03 loud based: the three sounds                 04 who is this guy? the residents
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = window.PN, $ = PN.$ || ((s, c = document) => c.querySelector(s)), $$ = PN.$$ || ((s, c = document) => [...c.querySelectorAll(s)]);
  const G = window.gsap, ST = window.ScrollTrigger, RM = PN.RM, pad = PN.pad, rnd = PN.rnd;
  const MOBILE = matchMedia('(max-width: 900px)').matches;
  if (G && ST) G.registerPlugin(ST);

  /* ═══════════ who plays: same date, same lineup, every time you look ═══════════ */
  const RES = { 4: 'PFAND', 5: 'MEGA VOID', 6: 'NULLNULL' };
  const GUESTS = {
    4: ['SPREE RATS', 'KEIN SIGNAL', "NOBODY'S SISTER", 'PLATTENBAU', 'GLASS CEILING FAN', 'SPÄTI BOYS', 'MAMA SAID NEIN', 'RUST BELT BERLIN'],
    5: ['KALTFRONT', 'NINTH FLOOR', 'MOTHER OF RUST', 'DOOMSCROLL', 'CONCRETE PSALM', 'WARSCHAUER WOLF', 'BLACK PFAND'],
    6: ['RINGBAHN', '4AM DÖNER', 'HERTZ ATTACK', 'U1 OVERGROUND', 'PINK FLOOR', 'KALTE HÄNDE', 'SIGNAL LOST'],
  };
  const lineup = (n) => {
    const list = GUESTS[n.wd], seed = n.yy * 372 + n.mm * 31 + n.dd;
    const a = list[seed % list.length], b = list[(seed * 7 + 3) % list.length];
    return { head: a, guest: b === a ? list[(seed + 1) % list.length] : b, res: RES[n.wd] };
  };
  const NIGHTS = PN.nights(12), L = NIGHTS.map(lineup);
  const set = (sel, v) => $$(sel).forEach(el => { el.textContent = v; });

  /* ═══════════ + cal: an .ics file for that night ═══════════ */
  const ics = (i) => {
    const n = NIGHTS[i], l = L[i], d = (y, m, dd) => `${y}${pad(m + 1)}${pad(dd)}`;
    const end = new Date(Date.UTC(n.yy, n.mm, n.dd + 1));
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pink noise//nights//EN', 'BEGIN:VEVENT',
      `UID:pn-${d(n.yy, n.mm, n.dd)}@pinknoise`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;TZID=Europe/Berlin:${d(n.yy, n.mm, n.dd)}T230000`, `DTEND;TZID=Europe/Berlin:${d(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())}T040000`,
      `SUMMARY:PINK NOISE · ${PN.SOUND[n.wd]} · ${l.head}`, `DESCRIPTION:${l.head}\\, ${l.res}\\, ${l.guest}. 10€ at the door\\, no list. earplugs free at the bar.`,
      'LOCATION:the warehouse on the spree\\, friedrichshain\\, berlin', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
    a.download = `pink-noise-${d(n.yy, n.mm, n.dd)}.ics`;
    document.body.append(a); a.click(); a.remove();
    PN.toast(`${PN.DAYS[n.wd].toLowerCase()} ${n.dd} ${PN.MONTHS[n.mm].toLowerCase()} is in your calendar. 23:00, don't be early.`, '+ cal');
  };

  /* ═══════════ 01 · the next night ═══════════ */
  const N = NIGHTS[0], L0 = L[0];
  set('.js-sound', PN.SOUND[N.wd]);
  set('.js-head', L0.head); set('.js-res', L0.res); set('.js-guest', L0.guest);
  set('.js-l1', L0.head); set('.js-l2', L0.res); set('.js-l3', L0.guest);
  set('.js-wd', N.tonight ? 'TONIGHT' : PN.DAYS[N.wd]);
  set('.js-date', pad(N.dd) + ' ' + PN.MONTHS[N.mm] + ' ' + N.yy);
  set('.js-codeTxt', `PN-${pad(N.dd)}${pad(N.mm + 1)} · DOOR 23:00 · OUT 04:00 · ${PN.SOUND[N.wd]} · FRIEDRICHSHAIN · SPREE · NOBODY'S HOME BY DAY`);
  $$('.js-ics').forEach(b => b.addEventListener('click', () => ics(+b.dataset.i)));

  // the tape smear: stretched copies of the last letters
  const word = $('.js-wd').textContent, tail = word.slice(-2), wave = $('.js-wave');
  wave.innerHTML = Array.from({ length: 9 }, () => `<b>${tail}</b>`).join('');
  const waves = $$('b', wave);
  waves.forEach((b, i) => { b.style.transform = `scaleX(${(1.6 + i * .45).toFixed(2)}) scaleY(${(1 - i * .05).toFixed(2)}) skewX(${-14 - i * 3}deg)`; b.style.opacity = (.95 - i * .08).toFixed(2); });
  PN.fitAll();

  if (G && ST && !RM) {
    const tl = G.timeline({ delay: .15 });
    tl.from('.n1-bar', { scaleX: 0, transformOrigin: '0 50%', duration: .7, ease: 'power4.out' })
      .from('.n1-bar .fit', { yPercent: 110, duration: .6, ease: 'power3.out' }, '-=.3')
      .from('.n1-sub', { x: -40, opacity: 0, duration: .5 }, '-=.3')
      .from('.n1-a, .n1-b', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power3.inOut', stagger: .12 }, '-=.3')
      .from('.n1-head span', { x: 60, opacity: 0, duration: .6, ease: 'power3.out', stagger: .08 }, '-=.6');
    // the smear waves only while you can see it
    const wt = G.to(waves, { y: (i) => (i % 2 ? 1 : -1) * 6, scaleY: () => rnd(.8, 1.15), duration: .5, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: .07, repeat: -1, yoyo: true }, paused: true });
    ST.create({ trigger: '.n1-dayrow', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? wt.play() : wt.pause() });
    G.from('.n1-day', { xPercent: -30, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.n1-dayrow', start: 'top 90%' } });
    G.from(waves, { scaleX: 0, duration: .7, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: '.n1-dayrow', start: 'top 90%' } });
    G.from('.n1-line p, .n1-l2 span', { y: 40, opacity: 0, duration: .6, ease: 'back.out(2)', stagger: .1, scrollTrigger: { trigger: '.n1-line', start: 'top 88%' } });
    G.from('.n1-badge', { scale: 0, rotate: -90, duration: .8, ease: 'back.out(2)', stagger: .12, scrollTrigger: { trigger: '.n1-low', start: 'top 90%' } });
    G.from('.n1-foot p', { y: 50, opacity: 0, duration: .6, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '.n1-foot', start: 'top 95%' } });
    G.to('.n1-badge--b', { rotate: 8, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* ═══════════ 02 · next 12 nights ═══════════ */
  const list = $('.js-list');
  list.innerHTML = NIGHTS.map((n, i) => {
    const s = PN.SOUND[n.wd].toLowerCase(), l = L[i];
    return `<li class="n2-r${i ? '' : ' is-first'}" data-s="${s}">
      <p class="n2-dd">${pad(n.dd)}.${pad(n.mm + 1)}</p>
      <p class="n2-wd">${n.tonight ? 'TONIGHT' : PN.DAYS[n.wd]}<small>23:00 — 04:00</small></p>
      <p class="n2-who"><b>${l.head}</b> · ${l.res} · ${l.guest}</p>
      <button type="button" class="n2-snd js-play" data-sound="${s}" data-cursor="hear it">${s}</button>
      <button type="button" class="n2-cal js-ics" data-i="${i}" data-cursor="save it">+ cal</button>
    </li>`;
  }).join('');
  $$('.js-ics', list).forEach(b => b.addEventListener('click', () => ics(+b.dataset.i)));
  const rows = $$('.n2-r', list);
  $$('.n2-f button').forEach(b => b.addEventListener('click', () => {
    $$('.n2-f button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f, show = rows.filter(r => f === 'all' || r.dataset.s === f);
    rows.forEach(r => r.classList.toggle('hide', !show.includes(r)));
    if (f !== 'all') PN.sound(f);
    if (G && !RM) G.fromTo(show, { y: 24, opacity: 0, rotate: () => rnd(-2, 2) }, { y: 0, opacity: 1, rotate: 0, duration: .45, ease: 'back.out(2)', stagger: .04, overwrite: true });
    if (ST) ST.refresh();
  }));
  if (G && ST && !RM) {
    G.from('.n2-bar', { scaleX: 0, transformOrigin: '0 50%', duration: .7, ease: 'power4.out', scrollTrigger: { trigger: '.n2', start: 'top 75%' } });
    G.from(rows, { x: (i) => (i % 2 ? 80 : -80), opacity: 0, duration: .6, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: list, start: 'top 85%' } });
  }

  /* ═══════════ sounds (the rows and loud based) ═══════════ */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.js-play'); if (!b) return;
    PN.sound(b.dataset.sound);
    b.classList.add('play'); setTimeout(() => b.classList.remove('play'), 900);
  });

  /* ═══════════ 03 · loud based ═══════════ */
  $('.js-col').textContent = 'pink noise · '.repeat(14);
  if (G && ST && !RM) {
    const tl = G.timeline({ scrollTrigger: { trigger: '.n3', start: 'top 65%' } });
    tl.from('.n3-t .l', { y: -90, opacity: 0, rotate: () => rnd(-30, 30), duration: .6, ease: 'back.out(2.4)', stagger: { each: .04, from: 'random' } })
      .from('.n3-txt > *', { x: -40, opacity: 0, duration: .5, ease: 'power3.out', stagger: .08 }, '-=.3');
    G.from('.n3-star', { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.n3-star', start: 'top 95%' } });
    G.fromTo('.js-col', { yPercent: 0 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.n3', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('.n3-star-a', { rotate: 0 }, { rotate: 60, ease: 'none', scrollTrigger: { trigger: '.n3', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ═══════════ 04 · who is this guy? ═══════════ */
  const WHO = [
    { name: 'PFAND', who: 'GUY', bio: "Say hi to Pfand! He plays guitars on Thursday and picks up every empty bottle on the floor, 25 cents each. Nobody knows what he does with the money. He says it's for strings, and quite frankly, we're afraid to ask." },
    { name: 'MEGA VOID', who: 'GUY', bio: "Mega Void is very tall and very quiet. On Friday he tunes down until the walls hum. If the glasses at the bar start to shake, that's him saying hello." },
    { name: 'NULLNULL', who: 'GIRL', bio: "Two zeros, one person. Nullnull plays Saturday, four hours, never looks up. The only time she smiled was the night the power went out and the kick kept going in her head." },
    { name: 'KONRAD', who: 'GUY', bio: "Konrad has been on the door since the first night. He says no to almost nobody. He says no to phones on the floor. He has never once said what's in the bag." },
  ];
  let wi = 0;
  const draws = $$('.n4-draw'), nameEl = $('.js-name'), whoEl = $('.js-who'), bio = $('.js-bio'), nEl = $('.js-n');
  const recut = (el, txt) => { el.textContent = txt; delete el.dataset.cut; return PN.cut(el); };
  const showWho = (i, anim = true) => {
    const w = WHO[i];
    draws.forEach((d, k) => d.classList.toggle('on', k === i));
    bio.textContent = w.bio; nEl.textContent = `${i + 1}/${WHO.length}`;
    const ln = recut(nameEl, w.name), lw = recut(whoEl, w.who);
    if (!anim || !G || RM) return;
    G.from(ln, { y: 120, rotate: () => rnd(-40, 40), opacity: 0, duration: .6, ease: 'back.out(2.2)', stagger: { each: .04, from: 'random' } });
    G.from(lw, { scale: 0, rotate: () => rnd(-60, 60), duration: .5, ease: 'back.out(3)', stagger: .05 });
    G.from(bio, { opacity: 0, x: 30, duration: .4 });
    draws.forEach(d => G.set(d, { clearProps: 'all' })); G.from(draws[i], { y: 80, rotate: -8, opacity: 0, duration: .6, ease: 'back.out(1.8)', clearProps: 'all' });
  };
  showWho(0, false);
  $('.js-nextguy').addEventListener('click', () => { wi = (wi + 1) % WHO.length; showWho(wi); });
  if (G && ST && !RM) {
    const tl = G.timeline({ scrollTrigger: { trigger: '.n4', start: 'top 60%' } });
    tl.from('.n4-burst', { scale: 0, rotate: 40, transformOrigin: '80% 20%', duration: .8, ease: 'back.out(1.6)' })
      .from('.n4-q .l', { scale: 0, rotate: () => rnd(-50, 50), duration: .5, ease: 'back.out(3)', stagger: { each: .03, from: 'random' } }, '-=.4')
      .from('.n4-draws', { y: 120, opacity: 0, duration: .8, ease: 'power3.out' }, '-=.4')
      .from('.n4-txt', { opacity: 0, x: 40, duration: .5 }, '-=.4')
      .from('.n4-m .l, .n4-name .l', { y: 140, opacity: 0, rotate: () => rnd(-30, 30), duration: .7, ease: 'back.out(2)', stagger: .04 }, '-=.3');
    G.to('.n4-burst', { rotate: 6, scale: 1.04, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
})();
