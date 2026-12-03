/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — rules
   01 the wall: drag the stickers, they slap back down     02 nine badges, click = flip
   03 the door test: five questions, konrad stamps you     04 if something's wrong
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = window.PN, $ = PN.$, $$ = PN.$$;
  const G = window.gsap, ST = window.ScrollTrigger, RM = PN.RM, pad = PN.pad, rnd = PN.rnd;
  if (G && ST) G.registerPlugin(ST);

  /* ═══════════ 01 · the wall ═══════════ */
  const wall = $('.r1'), stks = $$('.stk');
  if (G && !RM) {
    const tl = G.timeline({ delay: .2 });
    tl.from('.r1-tags span', { opacity: 0, scale: 1.6, duration: .5, ease: 'power3.out', stagger: .06 })
      .from($$('.r1-t .l'), { yPercent: 120, rotate: () => rnd(-30, 30), duration: .7, ease: 'back.out(2.2)', stagger: .05 }, .15)
      .from('.r1-s', { y: 20, opacity: 0, duration: .5 }, .5)
      // the stickers get slapped on, one by one, a bit too hard
      .from(stks, { scale: 2.2, opacity: 0, duration: .45, ease: 'back.out(3)', stagger: .07, onStart: () => PN.sound('noise') }, .55);
    // the background tags drift a little on scroll, like the wall is breathing
    if (ST) G.to('.r1-tags', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: wall, start: 'top top', end: 'bottom top', scrub: true } });
  }

  // drag: pointer events, transform only. let go and it slaps down with a new tilt
  let zTop = 10;
  stks.forEach((s) => {
    let sx, sy, ox = 0, oy = 0, b0, moved = false;
    const down = (e) => {
      e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (_) {}
      sx = e.clientX; sy = e.clientY; moved = false; b0 = s.getBoundingClientRect();
      s.classList.add('drag'); s.style.zIndex = ++zTop;
      if (G) G.to(s, { scale: 1.12, duration: .2, ease: 'power2.out' });
    };
    const move = (e) => {
      if (!s.classList.contains('drag')) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      // keep it on the wall
      const r = wall.getBoundingClientRect(), cl = (v, a, b) => Math.min(Math.max(v, a), b);
      const nx = ox + cl(dx, r.left - b0.left, r.right - b0.right), ny = oy + cl(dy, r.top - b0.top, r.bottom - b0.bottom);
      if (G) G.set(s, { x: nx, y: ny, rotation: Math.max(-14, Math.min(14, (e.movementX || 0) * 1.4)) });
    };
    const up = () => {
      if (!s.classList.contains('drag')) return;
      s.classList.remove('drag');
      ox = G ? G.getProperty(s, 'x') : 0; oy = G ? G.getProperty(s, 'y') : 0;
      if (G) G.to(s, { scale: 1, rotation: rnd(-8, 8), duration: .5, ease: 'back.out(3)' });
      if (!moved) { PN.toast(RULES.find(r => r.stk === s.textContent.trim())?.why || s.textContent, 'rule'); }
      PN.sound('noise');
    };
    s.addEventListener('pointerdown', down);
    s.addEventListener('pointermove', move);
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', up);
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); PN.toast(RULES.find(r => r.stk === s.textContent.trim())?.why || s.textContent, 'rule'); } });
  });

  /* ═══════════ 02 · nine badges ═══════════ */
  const RULES = [
    { t: '18+', stk: '18+', why: 'Konrad asks everybody. Bring an ID, a photo of it is fine.' },
    { t: 'no photos on the floor', stk: 'no photos on the floor', why: 'We put a pink sticker on your camera at the door. Nobody ends up online for dancing badly. The yard is fine.' },
    { t: 'ask first', stk: 'ask first', why: 'Before you touch anybody, before you jump on anybody in the pit. "No" is a full answer.' },
    { t: 'no list', stk: 'no list', why: 'No guest list, no VIP, no table. Ten euros, everybody, the bands too if they want to stay.' },
    { t: 'earplugs free', stk: 'earplugs free', why: 'In a bowl at the door and at the bar. Take two. It\'s loud asf, your ears are for life.' },
    { t: 'water free', why: 'Taps by the toilets and a jug on the bar, all night. Just ask.' },
    { t: 'no hate', stk: 'no hate', why: 'Racist, sexist, homophobic, transphobic: out, and you don\'t come back. Same for the band.' },
    { t: 'pink shirts', why: 'The awareness team. Talk to them about anything, they won\'t ask why.' },
    { t: '04:00 go home', stk: '04:00 go home', why: 'Lights on at four. The neighbours are fish, but the cops aren\'t.' },
  ];
  const grid = $('.js-badges');
  grid.innerHTML = RULES.map((r, i) => `<li class="bdg"><button type="button" aria-pressed="false" aria-label="rule ${i + 1}: ${r.t}">
    <span class="bdg-f"><b>${pad(i + 1)}</b><span>${r.t}</span></span><span class="bdg-b">${r.why}</span></button></li>`).join('');
  const badges = $$('.bdg');
  badges.forEach((b) => b.querySelector('button').addEventListener('click', () => {
    const on = b.classList.toggle('flip');
    b.querySelector('button').setAttribute('aria-pressed', on);
    PN.sound('noise');
  }));
  if (G && ST && !RM) {
    G.from($$('.r2-t, .r2-s'), { y: 50, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .1, scrollTrigger: { trigger: '.r2', start: 'top 70%' } });
    // the badges get pinned on one by one, like on a jacket
    G.from(badges, { scale: 0, rotation: () => rnd(-40, 40), duration: .6, ease: 'back.out(2.4)', stagger: { each: .07, from: 'random' },
      scrollTrigger: { trigger: grid, start: 'top 75%' } });
  }

  /* ═══════════ 03 · the door test ═══════════ */
  const QS = [
    { q: 'Are you 18 or older?', ok: 1, yes: 'Good. ID?', no: 'Then not tonight. Come back with a birthday.' },
    { q: 'Will you take photos on the floor?', ok: 0, yes: 'Sticker on the camera, then. The yard is fine.', no: 'Good. Nobody ends up online.' },
    { q: 'Someone says no. Do you ask again?', ok: 0, yes: 'No is a full answer. Think about it.', no: 'Right.' },
    { q: 'Are you on the list?', ok: 0, yes: 'There\'s no list. Ten euros, like everybody.', no: 'Nobody is. Ten euros.' },
    { q: 'Will you go home at 04:00?', ok: 1, yes: 'Lights on at four. See you inside.', no: 'The lights go on anyway.' },
  ];
  let qi = 0, score = 0;
  const qn = $('.js-qn'), qt = $('.js-qt'), say = $('.js-say'), qBox = $('.js-q'), res = $('.js-res');
  const show = () => {
    qn.textContent = qi + 1; qt.textContent = QS[qi].q;
    if (G && !RM) G.fromTo(qt, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'back.out(2)' });
  };
  let busy = false;
  $$('.js-ans').forEach((b) => b.addEventListener('click', () => {
    if (busy) return; busy = true;
    const a = +b.dataset.a, Q = QS[qi], right = a === Q.ok;
    if (right) score++;
    say.textContent = '— ' + (a ? Q.yes : Q.no);
    PN.sound(right ? 'guitars' : 'noise');
    if (G && !RM) G.fromTo(say, { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
    // first question wrong = you don't get in, no matter what
    const stop = qi === 0 && !right;
    setTimeout(() => {
      busy = false; say.textContent = '';
      if (stop || ++qi >= QS.length) return end(stop);
      show();
    }, 1500);
  }));
  const end = (under) => {
    const n = PN.nights(1)[0], inn = !under && score >= 4;
    qBox.hidden = true; res.hidden = false;
    const stamp = $('.js-stamp');
    stamp.classList.toggle('no', !inn);
    $('.js-stampt').innerHTML = inn ? 'PINK<br>NOISE' : 'NOT<br>TONIGHT';
    $('.js-stampd').textContent = inn ? pad(n.dd) + '.' + pad(n.mm + 1) + ' · IN' : score + ' / 5';
    $('.js-rt').textContent = under ? 'Konrad doesn\'t argue. Come back when you\'re 18.'
      : inn ? `${score} / 5. Konrad stamps your hand. Next door: ${PN.DAYS[n.wd].toLowerCase()} ${n.dd} at 23:00, ${PN.SOUND[n.wd].toLowerCase()}.`
      : `${score} / 5. Konrad looks at you for a long time. Read the badges above and try again.`;
    if (G && !RM) G.fromTo(stamp, { scale: 3, opacity: 0, rotation: 20 }, { scale: 1, opacity: 1, rotation: -14, duration: .5, ease: 'power4.in',
      onComplete: () => { PN.sound(inn ? 'techno' : 'heavy'); G.fromTo(res, { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' }); } });
  };
  $('.js-again').addEventListener('click', () => { qi = 0; score = 0; res.hidden = true; qBox.hidden = false; show(); });

  if (G && ST && !RM) {
    G.from($$('.r3-l > *'), { y: 50, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .1, scrollTrigger: { trigger: '.r3', start: 'top 65%' } });
    G.from('.r3-r', { x: 60, rotation: 4, opacity: 0, duration: .8, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.r3', start: 'top 55%' } });
  }

  /* ═══════════ 04 · if something's wrong ═══════════ */
  if (G && ST && !RM) {
    G.from('.r4-t', { yPercent: 60, opacity: 0, duration: .8, ease: 'power4.out', scrollTrigger: { trigger: '.r4', start: 'top 70%' } });
    G.from($$('.r4-list li'), { y: 60, opacity: 0, duration: .6, ease: 'back.out(1.8)', stagger: .1, scrollTrigger: { trigger: '.r4-list', start: 'top 80%' } });
    G.from($$('.r4-list b'), { scale: 0, rotation: -30, duration: .6, ease: 'back.out(3)', stagger: .1, scrollTrigger: { trigger: '.r4-list', start: 'top 80%' } });
  }
})();
