/* ═══════════════════════════════════════════════════════════════
   PINK NOISE — the noise
   01 letters that make noise   02 a 16-step machine   03 the room + a live meter
   04 how high can you hear?
   all the sound is made here, live (webaudio). nothing to download.
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const PN = window.PN, $ = PN.$, $$ = PN.$$;
  const G = window.gsap, ST = window.ScrollTrigger, RM = PN.RM, rnd = PN.rnd, pad = PN.pad;
  const MOBILE = matchMedia('(max-width: 900px)').matches;
  if (G && ST) G.registerPlugin(ST);

  /* ═══════════ the voices (one hit each) + a tap for the meter ═══════════ */
  let A, bus, an, data;
  const audio = () => {
    if (A) { if (A.AC.state === 'suspended') A.AC.resume(); return A; }
    A = PN.audio();
    bus = A.AC.createGain(); bus.gain.value = 1;
    an = A.AC.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .7;
    data = new Uint8Array(an.frequencyBinCount);
    bus.connect(A.master); bus.connect(an);
    return A;
  };
  const V = {
    kick: (t) => {
      const { AC, env } = A, o = AC.createOscillator(), g = AC.createGain();
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .13);
      o.connect(g); g.connect(bus); env(g, t, .002, .34, 1.7); o.start(t); o.stop(t + .4);
    },
    snare: (t) => {
      const { AC, env, pinkBuf } = A, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = pinkBuf(.25); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .7;
      s.connect(f); f.connect(g); g.connect(bus); env(g, t, .002, .18, 1.5); s.start(t);
      const o = AC.createOscillator(), og = AC.createGain(); o.frequency.value = 190; o.connect(og); og.connect(bus); env(og, t, .002, .08, .5); o.start(t); o.stop(t + .12);
    },
    hat: (t) => {
      const { AC, env, pinkBuf } = A, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = pinkBuf(.06); f.type = 'highpass'; f.frequency.value = 7200;
      s.connect(f); f.connect(g); g.connect(bus); env(g, t, .002, .05, .55); s.start(t);
    },
    guitar: (t, heavy) => {
      const { AC, env, dist } = A, g = AC.createGain(), d = dist(heavy ? 160 : 70), f = AC.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = heavy ? 1300 : 2500; d.connect(f); f.connect(g); g.connect(bus); env(g, t, .006, heavy ? .5 : .28, .55);
      (heavy ? [36.71, 55, 73.42] : [82.41, 123.47, 164.81]).forEach(fr => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = rnd(-9, 9); o.connect(d); o.start(t); o.stop(t + .7); });
    },
    noise: (t) => {
      const { AC, env, pinkBuf } = A, s = AC.createBufferSource(), g = AC.createGain();
      s.buffer = pinkBuf(.5); s.connect(g); g.connect(bus); env(g, t, .01, .42, .9); s.start(t);
    },
  };

  /* ═══════════ 01 · N01SE ═══════════ */
  const letters = $$('.js-l');
  letters.forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.sound;
    if (s === 'kick') { audio(); V.kick(A.AC.currentTime + .01); } else PN.sound(s);
    b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 300);
    if (G && !RM) G.fromTo(b, { scaleY: .72, scaleX: 1.18 }, { scaleY: 1, scaleX: 1, duration: .9, ease: 'elastic.out(1.2, .3)', overwrite: true });
  }));
  if (G && !RM) {
    G.from(letters, { yPercent: 120, scaleY: 1.4, duration: 1, ease: 'elastic.out(1, .45)', stagger: .07, delay: .2 });
    G.from('.x1-k, .x1-hint', { opacity: 0, y: 20, duration: .6, stagger: .15, delay: .8 });
    // they breathe a little, like a speaker
    const br = G.to(letters, { scaleY: 1.04, scaleX: .98, duration: .46875, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: .12 }, paused: true, delay: 1.4 });
    if (ST) ST.create({ trigger: '.x1', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? br.play() : br.pause() });
  }

  /* ═══════════ 02 · the machine ═══════════ */
  const ROWS = [['kick', 'kick'], ['snare', 'snare'], ['hat', 'hat'], ['guitar', 'guitar'], ['noise', 'noise']];
  const P = (s) => s.replace(/ /g, '').split('').map(c => c === 'x');
  const PRESETS = {
    guitars: { bpm: 168, heavy: false, steps: ['x.......x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x..x..x...x.x...', '...............x'] },
    heavy: { bpm: 84, heavy: true, steps: ['x.x.....x.x.x...', '........x.......', 'x...x...x...x...', 'x.......x...x.x.', '................'] },
    techno: { bpm: 132, heavy: false, steps: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', '................', '...........x...x'] },
    clear: { bpm: null, heavy: false, steps: Array(5).fill('................') },
  };
  let grid = ROWS.map(() => Array(16).fill(false)), bpm = 132, heavy = false;
  const gEl = $('.js-grid');
  gEl.innerHTML = ROWS.map(([name], r) => `<p class="x2-lab"><button type="button" data-r="${r}" data-cursor="hear it">${name}</button></p>` +
    Array.from({ length: 16 }, (_, c) => `<button type="button" class="x2-st" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${name} step ${c + 1}" aria-pressed="false"></button>`).join('')).join('');
  const cells = ROWS.map((_, r) => $$(`.x2-st[data-r="${r}"]`, gEl));
  const paint = () => cells.forEach((row, r) => row.forEach((b, c) => { b.classList.toggle('on', grid[r][c]); b.setAttribute('aria-pressed', grid[r][c]); }));
  const bpmEl = $('.js-bpmv');
  const setBpm = (v) => { bpm = Math.max(60, Math.min(190, v)); bpmEl.textContent = bpm; };
  const hit = (r, t) => { const n = ROWS[r][1]; n === 'guitar' ? V.guitar(t, heavy) : V[n](t); };
  gEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    audio();
    const r = +b.dataset.r;
    if (b.dataset.c == null) { hit(r, A.AC.currentTime + .01); return; }
    const c = +b.dataset.c; grid[r][c] = !grid[r][c]; paint();
    if (grid[r][c]) hit(r, A.AC.currentTime + .01);
    if (G && !RM) G.fromTo(b, { scale: .6 }, { scale: 1, duration: .4, ease: 'back.out(3)', clearProps: 'transform' });
  });
  const load = (name, anim = true) => {
    const p = PRESETS[name]; grid = p.steps.map(P); heavy = p.heavy; if (p.bpm) setBpm(p.bpm);
    $$('.x2-pre button').forEach(b => b.classList.toggle('on', b.dataset.p === name));
    paint();
    if (anim && G && !RM) G.from($$('.x2-st.on', gEl), { scale: 0, rotate: 45, duration: .4, ease: 'back.out(2.5)', stagger: { each: .008, from: 'random' }, clearProps: 'transform' });
  };
  $$('.x2-pre button').forEach(b => b.addEventListener('click', () => { load(b.dataset.p); if (b.dataset.p !== 'clear') PN.toast(b.textContent + ' loaded. press play.', 'the machine'); }));
  $$('.js-bpm').forEach(b => b.addEventListener('click', () => setBpm(bpm + +b.dataset.d)));
  load('techno', false);

  // the clock: schedule a little ahead, paint the playhead when the step actually sounds
  let playing = false, step = 0, nextT = 0, timer = 0;
  const queue = [];
  const tick = () => {
    const AC = A.AC;
    while (nextT < AC.currentTime + .12) {
      grid.forEach((row, r) => { if (row[step]) hit(r, nextT); });
      queue.push({ step, t: nextT });
      nextT += 60 / bpm / 4; step = (step + 1) % 16;
    }
  };
  let shown = -1;
  const draw = () => {
    if (!playing) return;
    const now = A.AC.currentTime;
    while (queue.length && queue[0].t <= now) { const q = queue.shift(); if (q.step !== shown) { cells.forEach(row => { if (shown >= 0) row[shown].classList.remove('now'); row[q.step].classList.add('now'); }); shown = q.step; } }
    requestAnimationFrame(draw);
  };
  const playBtn = $('.js-playstop');
  const setPlay = (on) => {
    audio(); playing = on;
    playBtn.classList.toggle('on', on); playBtn.setAttribute('aria-pressed', on); $('span', playBtn).textContent = on ? 'stop' : 'play';
    clearInterval(timer);
    if (on) { step = 0; nextT = A.AC.currentTime + .06; queue.length = 0; tick(); timer = setInterval(tick, 25); requestAnimationFrame(draw); }
    else { cells.forEach(row => row.forEach(b => b.classList.remove('now'))); shown = -1; }
  };
  playBtn.addEventListener('click', () => setPlay(!playing));
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  addEventListener('keydown', (e) => { if (e.code === 'Space' && e.target === document.body && $('.x2').getBoundingClientRect().top < innerHeight * .6 && $('.x2').getBoundingClientRect().bottom > innerHeight * .3) { e.preventDefault(); setPlay(!playing); } });

  if (G && ST && !RM) {
    G.from('.x2-t', { y: 60, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.x2', start: 'top 70%' } });
    G.from('.x2-s, .x2-ctl > *', { y: 30, opacity: 0, duration: .5, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '.x2', start: 'top 60%' } });
    G.from($$('.x2-st', gEl), { scale: 0, duration: .35, ease: 'back.out(2)', stagger: { each: .004, grid: 'auto', from: 'start' }, clearProps: 'transform', scrollTrigger: { trigger: gEl, start: 'top 85%' } });
  }

  /* ═══════════ 03 · the room: words come into focus, the meter listens to the machine ═══════════ */
  if (G && ST && !RM) {
    G.timeline({ scrollTrigger: { trigger: '.x3-words', start: 'top 85%', end: 'top 25%', scrub: true } })
      .fromTo('.x3-w--sharp', { opacity: 0 }, { opacity: 1, ease: 'none' })
      .fromTo('.x3-w--blur', { opacity: 1 }, { opacity: 0, ease: 'none' }, 0);
    G.from('.x3-list li', { x: 50, opacity: 0, duration: .5, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '.x3-list', start: 'top 85%' } });
  } else { $('.x3-w--sharp').style.opacity = 1; $('.x3-w--blur').style.opacity = 0; }
  const NB = MOBILE ? 16 : 28, barsEl = $('.js-bars');
  barsEl.innerHTML = '<i></i>'.repeat(NB);
  const bars = $$('i', barsEl), dbEl = $('.js-db'), sayEl = $('.js-dbsay');
  const SAY = [[40, 'quiet. press play up there.'], [70, 'a bar on a tuesday.'], [85, 'the U-Bahn coming in.'], [95, 'the floor at 1am.'], [101, 'the floor at 3am. we stop here.']];
  let meterOn = false, lastSay = '';
  const meter = () => {
    if (!meterOn) return;
    let sum = 0;
    if (an) {
      an.getByteFrequencyData(data);
      bars.forEach((b, i) => { const v = data[Math.floor(i * (data.length * .7) / NB)] / 255; sum += v; b.style.transform = `scaleY(${Math.max(.04, v).toFixed(3)})`; });
    }
    const db = Math.round(30 + Math.min(1, sum / NB * 1.6) * 71);   // a made-up scale that stops at 101, like us
    dbEl.textContent = pad(db);
    const s = (SAY.find(([lim]) => db <= lim) || SAY[SAY.length - 1])[1];
    if (s !== lastSay) { sayEl.textContent = s; lastSay = s; }
    requestAnimationFrame(meter);
  };
  if (ST) ST.create({ trigger: '.x3', start: 'top bottom', end: 'bottom top', onToggle: s => { meterOn = s.isActive; if (meterOn) requestAnimationFrame(meter); } });

  /* ═══════════ 04 · how high can you hear? ═══════════ */
  const earBtn = $('.js-ear'), hzEl = $('.js-hz'), res = $('.js-earres');
  let ear = null;
  const earStop = (heard) => {
    if (!ear) return;
    const { o, g, raf } = ear, t = A.AC.currentTime, hz = Math.round(o.frequency.value);
    cancelAnimationFrame(raf); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .03); o.stop(t + .2); ear = null;
    earBtn.textContent = 'again';
    if (!heard) { res.textContent = 'You heard all of it, up to 17 000 hz. Either you are very young or your speakers are lying.'; return; }
    hzEl.textContent = hz;
    res.textContent = hz < 4000 ? `${hz} hz? That's the easy part, everybody hears that. Try again and wait till it really disappears.`
      : hz > 15000 ? `${hz} hz. Ears like new. Keep them like that: earplugs are free at the bar.`
      : hz > 12000 ? `${hz} hz. Pretty good. A few too many front rows, maybe. Earplugs are free at the bar.`
      : `${hz} hz. Your ears have been to a lot of concerts (or your speakers are small). Earplugs, please.`;
    if (G && !RM) G.fromTo(hzEl, { scale: 1.3 }, { scale: 1, duration: .6, ease: 'elastic.out(1, .4)' });
  };
  earBtn.addEventListener('click', () => {
    if (ear) { earStop(true); return; }
    audio(); res.textContent = '';
    const { AC } = A, o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime, len = 20;
    o.type = 'sine'; o.frequency.setValueAtTime(400, t); o.frequency.exponentialRampToValueAtTime(17000, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .3);
    o.connect(g); g.connect(A.master); o.start(t);
    earBtn.textContent = "stop, I can't hear it";
    const loop = () => {
      if (!ear) return;
      hzEl.textContent = Math.round(o.frequency.value);
      if (A.AC.currentTime > t + len) { earStop(false); return; }
      ear.raf = requestAnimationFrame(loop);
    };
    ear = { o, g, raf: requestAnimationFrame(loop) };
  });
  if (G && ST && !RM) {
    G.timeline({ scrollTrigger: { trigger: '.x4', start: 'top 60%' } })
      .from('.x4-t .l', { y: -70, opacity: 0, rotate: () => rnd(-30, 30), duration: .5, ease: 'back.out(2.4)', stagger: { each: .02, from: 'random' } })
      .from('.x4-draw', { scale: .5, rotate: -20, opacity: 0, duration: .8, ease: 'back.out(1.8)' }, 0);
    G.to('.x4-draw', { y: -12, rotation: 4, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
})();
