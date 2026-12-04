/* =========================================================
   Clínica Janice Lamas · Proposta — interações
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const WA_NUMBER = '556132135162';
  const finePointer = matchMedia('(pointer:fine)').matches;

  /* ---------- Preloader ---------- */
  const start = performance.now();
  window.addEventListener('load', () => {
    const wait = Math.max(0, 900 - (performance.now() - start));
    setTimeout(() => {
      $('#preload').classList.add('done');
      document.body.classList.add('is-ready');
      runCounters($('.hero-meta'));
    }, wait);
  });

  /* ---------- Header / menu ---------- */
  const hdr = $('#hdr');
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $$('#mnav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // rolagem suave com compensação do header
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault();
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
  }));

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .img-rv').forEach(el => io.observe(el));

  /* ---------- Contadores ---------- */
  function runCounters(scope) {
    $$('[data-count]', scope).forEach(el => {
      if (el.dataset.done) return; el.dataset.done = 1;
      const to = +el.dataset.count, plain = el.hasAttribute('data-plain');
      const from = plain ? to - 60 : 0, t0 = performance.now(), dur = 1800;
      const step = now => {
        const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  const cio = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { runCounters(x.target); cio.unobserve(x.target); } }), { threshold: .4 });
  $$('.numbers').forEach(el => cio.observe(el));

  /* ---------- Hero: janela com scanner ---------- */
  const apImgs = $$('.aperture-frame img');
  const dotsWrap = $('#apDots');
  let apIdx = 0, apTimer;
  apImgs.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Imagem ' + (i + 1));
    if (!i) b.classList.add('on');
    b.addEventListener('click', () => { showAp(i); restartAp(); });
    dotsWrap.appendChild(b);
  });
  function showAp(i) {
    apImgs[apIdx].classList.remove('on'); dotsWrap.children[apIdx].classList.remove('on');
    apIdx = i;
    apImgs[i].classList.add('on'); dotsWrap.children[i].classList.add('on');
    $('#hudTxt').textContent = apImgs[i].dataset.hud;
    $('#hudLoc').textContent = apImgs[i].dataset.loc;
    $('#hudN').textContent = String(i + 1).padStart(2, '0');
  }
  function restartAp() { clearInterval(apTimer); apTimer = setInterval(() => showAp((apIdx + 1) % apImgs.length), 5500); }
  restartAp();

  /* ---------- Manifesto: palavras acendem com a rolagem ---------- */
  const man = $('#manifesto');
  const redWords = ['capítulo', 'história', 'cuidado', 'precisão', 'vida'];
  man.innerHTML = man.textContent.trim().split(/\s+/).map(w => {
    const clean = w.replace(/[.,]/g, '').toLowerCase();
    return `<span class="w${redWords.includes(clean) ? ' red' : ''}">${w}</span>`;
  }).join(' ');
  const manWords = $$('.w', man);

  /* ---------- Exames: acordeão + preview flutuante ---------- */
  $$('.exam').forEach(ex => {
    $('.exam-row', ex).addEventListener('click', () => {
      const open = ex.classList.contains('open');
      $$('.exam.open').forEach(o => o.classList.remove('open'));
      if (!open) ex.classList.add('open');
    });
  });
  const prev = $('#hoverPrev'), prevImg = $('img', prev);
  let mx = 0, my = 0, px = 0, py = 0;
  if (finePointer) {
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    $$('.exam').forEach(ex => {
      const row = $('.exam-row', ex);
      row.addEventListener('mouseenter', () => {
        if (ex.classList.contains('open')) return;
        prevImg.src = ex.dataset.img; prev.classList.add('show');
      });
      row.addEventListener('mouseleave', () => prev.classList.remove('show'));
      row.addEventListener('click', () => prev.classList.remove('show'));
    });
    (function loop() {
      px += (mx - px) * .14; py += (my - py) * .14;
      prev.style.left = px + 'px'; prev.style.top = py + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Série histórica ---------- */
  const years = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  const metrics = {
    dexa: { title: 'T-score · Coluna lombar', unit: 'T-SCORE', vals: [-0.6, -0.8, -1.1, -1.4, -1.3, -1.1, -0.9, -0.8], min: -2.0, max: 0, band: [-1, 0], bandLbl: 'FAIXA NORMAL · ≥ -1,0', good: 1 },
    comp: { title: '% de gordura corporal · DXA', unit: '% GORDURA', vals: [33.5, 32.8, 31.9, 30.2, 29.1, 27.8, 26.9, 26.2], min: 20, max: 36, band: [21, 28], bandLbl: 'FAIXA SAUDÁVEL', good: -1 },
    elas: { title: 'Rigidez hepática · Elastografia', unit: 'kPa', vals: [8.4, 8.1, 7.6, 7.0, 6.4, 5.9, 5.5, 5.2], min: 4, max: 9, band: [4, 7], bandLbl: 'REFERÊNCIA · < 7 kPa', good: -1 }
  };
  const W = 560, T = 16, B = 206, L = 22, R = 538;
  const chart = $('#chart'), scrub = $('#scrub');
  let mk = 'dexa';
  const gx = i => L + (R - L) * i / (years.length - 1);
  const gy = (v, m) => B - (B - T) * (v - m.min) / (m.max - m.min);
  const fmt = v => v.toFixed(1).replace('.', ',');
  // grade
  const grid = $('.grid', chart);
  for (let i = 0; i < 5; i++) { const y = T + (B - T) * i / 4; grid.insertAdjacentHTML('beforeend', `<line x1="${L}" x2="${R}" y1="${y}" y2="${y}"/>`); }
  $('#yrs').innerHTML = years.map((y, i) => `<text class="yr" x="${gx(i)}" y="230" text-anchor="middle">’${String(y).slice(2)}</text>`).join('');
  function smooth(pts) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function drawMetric() {
    const m = metrics[mk];
    const pts = m.vals.map((v, i) => [gx(i), gy(v, m)]);
    const d = smooth(pts);
    const path = $('#path');
    path.setAttribute('d', d);
    $('#area').setAttribute('d', d + ` L${R},${B} L${L},${B} Z`);
    const len = path.getTotalLength();
    path.style.transition = 'none';
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    path.getBoundingClientRect();
    path.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.22,.8,.2,1)';
    path.style.strokeDashoffset = 0;
    const y1 = gy(m.band[1], m), y2 = gy(m.band[0], m);
    const band = $('#band');
    band.setAttribute('x', L); band.setAttribute('width', R - L);
    band.setAttribute('y', Math.min(y1, y2)); band.setAttribute('height', Math.abs(y2 - y1));
    $('#bandLbl').setAttribute('y', Math.min(y1, y2) + 12); $('#bandLbl').setAttribute('x', L + 6);
    $('#bandLbl').textContent = m.bandLbl;
    $('#pts').innerHTML = pts.map((p, i) => `<circle class="pt" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('');
    $('#mTitle').textContent = m.title; $('#mUnit').textContent = m.unit;
    $$('#pts .pt').forEach(c => c.addEventListener('click', () => { scrub.value = c.dataset.i; setYear(); }));
    setYear();
  }
  function setYear() {
    const i = +scrub.value, m = metrics[mk];
    $$('#pts .pt').forEach((c, k) => { c.classList.toggle('active', k === i); c.setAttribute('r', k === i ? 7 : 4.5); });
    const cur = $('#cursor'); cur.setAttribute('x1', gx(i)); cur.setAttribute('x2', gx(i));
    $('#mVal').textContent = fmt(m.vals[i]);
    $('#mYear').textContent = years[i];
    const delta = $('#mDelta');
    if (i === 0) { delta.textContent = '1º exame · referência'; delta.classList.remove('warn'); }
    else {
      const dv = m.vals[i] - m.vals[i - 1];
      const better = Math.sign(dv) === m.good;
      delta.textContent = `${dv > 0 ? '+' : ''}${fmt(dv)} vs. ${years[i - 1]}`;
      delta.classList.toggle('warn', !better && dv !== 0);
    }
  }
  scrub.addEventListener('input', setYear);
  $$('#histTabs button').forEach(b => b.addEventListener('click', () => {
    $$('#histTabs button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    mk = b.dataset.k; drawMetric();
  }));
  // anima a linha do tempo ao entrar na tela
  const hio = new IntersectionObserver(en => en.forEach(x => {
    if (!x.isIntersecting) return; hio.disconnect();
    drawMetric(); let i = 0; scrub.value = 0; setYear();
    const t = setInterval(() => { i++; scrub.value = i; setYear(); if (i >= 7) clearInterval(t); }, 260);
  }), { threshold: .45 });
  hio.observe($('.monitor'));
  drawMetric();

  /* ---------- Check-up interativo ---------- */
  const CK = {
    f1: { tag: 'Roteiro mulher · 30–45 anos', name: 'Prevenção que constrói a sua base', list: ['Ecografia de mamas', 'Ecografia transvaginal', 'Ecografia de tireoide com Doppler', 'Composição corporal por DXA', 'Elastografia hepática'], fase: 'Mulher · 30 a 45 anos' },
    f2: { tag: 'Longevidade · Mulher 45+', name: 'Acompanhar para envelhecer bem', list: ['Mamografia com tomossíntese 3D', 'Densitometria óssea', 'Composição corporal por DXA', 'Ecografia de mamas', 'Ecografia transvaginal', 'Ecografia de tireoide', 'Ecografia de abdome total', 'Elastografia hepática'], fase: 'Mulher · 45+ Longevidade' },
    m1: { tag: 'Roteiro homem · 30–45 anos', name: 'Dados para cuidar do futuro', list: ['Composição corporal por DXA', 'Elastografia hepática', 'Ecografia de tireoide', 'Ecografia de abdome total'], fase: 'Homem · 30 a 45 anos' },
    m2: { tag: 'Longevidade · Homem 45+', name: 'Prevenção com série histórica', list: ['Densitometria óssea', 'Composição corporal por DXA', 'Ecografia de próstata', 'Estudo multiparamétrico do fígado', 'Ecografia de tireoide', 'Ecografia de abdome total'], fase: 'Homem · 45+ Longevidade' }
  };
  let sex = 'f', ckKey = 'f1';
  const seg = $('#ckSex'), pill = $('.pill', seg), range = $('#ckRange');
  function movePill() { const b = $('button.on', seg); pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; }
  $$('button', seg).forEach(b => b.addEventListener('click', () => {
    $$('button', seg).forEach(x => x.classList.remove('on')); b.classList.add('on'); sex = b.dataset.v; movePill(); updateCk();
  }));
  range.addEventListener('input', updateCk);
  function updateCk() {
    const age = +range.value;
    range.style.setProperty('--p', ((age - 30) / 50 * 100) + '%');
    $('#ckAge').textContent = age; $('#ckAgeBig').textContent = age + ' anos';
    const key = sex + (age >= 45 ? '2' : '1');
    const imgKey = age >= 65 ? 's' : key;
    $$('#ckPic img').forEach(im => {
      const on = im.dataset.k === imgKey;
      im.classList.toggle('on', on);
      if (on) $('#ckBlur').style.backgroundImage = `url(${im.getAttribute('src')})`;
    });
    if (key === ckKey && $('#ckList').children.length) return;
    ckKey = key;
    const d = CK[key];
    $('#ckTag').textContent = d.tag; $('#ckName').textContent = d.name;
    $('#ckList').innerHTML = d.list.map((x, i) => `<li style="animation-delay:${i * 60}ms"><span class="ix">${String(i + 1).padStart(2, '0')}</span>${x}</li>`).join('');
  }
  $('#ckBtn').addEventListener('click', () => Form.open({ motivo: 'Check-up preventivo', fase: CK[ckKey].fase }));
  window.addEventListener('resize', movePill);
  setTimeout(movePill, 50); updateCk();

  /* ---------- Unidades ---------- */
  const UNITS = {
    lago: {
      imgs: ['lago-4', 'lago-1', 'lago-13', 'lago-10', 'lago-14', 'lago-2', 'lago-12'],
      tag: 'Exclusivo: Ressonância magnética',
      addr: 'SHIS QI 15, Comércio Local, Bloco F, Térreo · Lago Sul, Brasília/DF · 71635-575',
      hours: 'Seg a sex · 7h às 20h<br>Sáb e dom · 7h às 18h',
      exams: 'Mamografia 3D, ultrassom e Doppler, ressonância magnética, densitometria, DXA, elastografia e biópsias',
      map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Clínica Janice Lamas Lago Sul SHIS QI 15 Brasília')
    },
    asa: {
      imgs: ['asa-5', 'asa-4', 'asa-6', 'asa-1', 'asa-3', 'asa-7'],
      tag: 'Exclusivo: Nutrição',
      addr: 'Ed. Oswaldo Cruz · SHLS 716, Conj. F, Sala 507, 5º andar · Asa Sul, Brasília/DF · 70390-700',
      hours: 'Seg a sex · 8h às 18h',
      exams: 'Mamografia, ultrassom e Doppler, densitometria, DXA, elastografia, biópsias e nutrição',
      map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Clínica Janice Lamas Asa Sul SHLS 716 Brasília')
    }
  };
  const gal = $('#uGallery'), thumbs = $('#uThumbs'), uInfo = $('#uInfo');
  let uKey = 'lago', uIdx = 0, uTimer;
  function renderUnit(key, first) {
    uKey = key; uIdx = 0;
    $$('img', gal).forEach(i => i.remove());
    const u = UNITS[key];
    u.imgs.forEach((n, i) => {
      const im = document.createElement('img');
      im.src = `assets/img/${n}.jpg`; im.alt = `Unidade ${key === 'lago' ? 'Lago Sul' : 'Asa Sul'}, foto ${i + 1}`;
      im.loading = 'lazy'; if (!i) im.classList.add('on');
      gal.insertBefore(im, thumbs);
    });
    thumbs.innerHTML = u.imgs.map((_, i) => `<button class="${i ? '' : 'on'}" aria-label="Foto ${i + 1}"></button>`).join('');
    $$('button', thumbs).forEach((b, i) => b.addEventListener('click', () => { goU(i); loopU(); }));
    const set = () => {
      uInfo.innerHTML = `
        <span class="tag red excl">${u.tag}</span>
        <h3>Unidade ${key === 'lago' ? 'Lago Sul' : 'Asa Sul'}</h3>
        <dl><div><dt>Endereço</dt><dd>${u.addr}</dd></div><div><dt>Horário</dt><dd>${u.hours}</dd></div><div><dt>Na unidade</dt><dd>${u.exams}</dd></div></dl>
        <div class="btns"><button class="btn btn-red" data-unit="${key}">Agendar aqui</button><a class="btn btn-ghost" href="${u.map}" target="_blank" rel="noopener">Como chegar</a></div>`;
      $('[data-unit]', uInfo).addEventListener('click', () => Form.open({ unidade: key === 'lago' ? 'Lago Sul' : 'Asa Sul' }));
      uInfo.classList.remove('out');
    };
    if (first) set(); else { uInfo.classList.add('out'); setTimeout(set, 380); }
    loopU();
  }
  function goU(i) {
    const ims = $$('img', gal);
    ims.forEach(x => x.classList.remove('prev'));
    ims[uIdx].classList.remove('on'); ims[uIdx].classList.add('prev');
    uIdx = i; ims[i].classList.add('on');
    $$('button', thumbs).forEach((b, k) => { b.classList.remove('on'); if (k === i) { void b.offsetWidth; b.classList.add('on'); } });
  }
  function loopU() { clearInterval(uTimer); uTimer = setInterval(() => goU((uIdx + 1) % UNITS[uKey].imgs.length), 4200); }
  $$('#unitSwitch button').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('on')) return;
    $$('#unitSwitch button').forEach(x => x.classList.remove('on')); b.classList.add('on'); renderUnit(b.dataset.u);
  }));
  renderUnit('lago', true);

  /* ---------- Convênios ---------- */
  const PLANS = ['AFEB-BRASAL', 'AFFEGO', 'Allianz Saúde', 'AMIL (One Health)', 'ANAFE', 'ASAGUAS', 'ASSEFAZ', 'BACEN', 'Bradesco', 'Bradesco Operadora', 'BRB', 'CAEME-GO', 'Caixa', 'Câmara dos Deputados / Pró-Saúde', 'CAMED', 'CAPESESP', 'CASEC / CODEVASF', 'CASEMBRAPA', 'CASSI', 'CNTI', 'CONAB', 'CRA-DF', 'CBMDF', 'Embratel', 'Embratel Telos', 'EMECDIVISA', 'E-VIDA', 'FABRIK', 'FAPES (BNDES)', 'FASCAL', 'GEAP', 'GRAVIA', 'Life Empresarial', 'Mediservice', 'MedSênior', 'MPU', 'Nutrivitta', 'OAB-CAA DF', 'Omint Saúde', 'Petrobras', 'Polícia Federal', 'Postal Saúde', 'PROASA', 'Real Grandeza', 'Salud Valor', 'SESC DF', 'SERPRO', 'SINDATE DF', 'SIS-Senado', 'STF-Med', 'STJ Pró-Ser', 'STM-PLAS JMU', 'Sua Saúde', 'SulAmérica', 'TRE', 'TJDFT Pró-Saúde', 'TRF', 'TRT', 'TST', 'Ultra Academia', 'Unafisco Saúde / Sindifisco', 'Unimed Seguros Saúde', 'Vale Saúde', 'Virtus'];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cloud = $('#planCloud');
  cloud.innerHTML = PLANS.map(p => `<span>${p}</span>`).join('');
  const chipsP = $$('span', cloud);
  $('#planSearch').addEventListener('input', e => {
    const q = norm(e.target.value), res = $('#planRes');
    if (!q) { chipsP.forEach(c => c.classList.remove('hit', 'dim')); res.textContent = ''; return; }
    let hits = 0;
    chipsP.forEach(c => { const h = norm(c.textContent).includes(q); c.classList.toggle('hit', h); c.classList.toggle('dim', !h); hits += h; });
    if (hits) res.innerHTML = `<b>✓ Atendemos ${hits === 1 ? 'este convênio' : hits + ' planos com esse nome'}.</b> A cobertura de cada exame é confirmada no agendamento.`;
    else res.innerHTML = `Não encontramos “${e.target.value}”. <a href="#" style="color:var(--red);text-decoration:underline" data-open-form>Fale com a equipe</a> e verificamos para você.`;
  });

  /* ---------- Cards com brilho ---------- */
  $$('.qcard').forEach(c => c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- FAQ ---------- */
  $$('.faq-item button').forEach(b => b.addEventListener('click', () => {
    const it = b.parentElement, o = it.classList.contains('open');
    $$('.faq-item.open').forEach(x => x.classList.remove('open'));
    if (!o) it.classList.add('open');
  }));

  /* ---------- Rolagem: header, régua, manifesto, tech, timeline, parallax ---------- */
  const techPin = $('#techPin'), techTrack = $('#techTrack');
  const tl = $('#timeline'), tlProg = $('#tlProg'), tlItems = $$('.tl-item');
  const ctaImg = $('#ctaImg'), ctaBox = $('#ctaBox'), fab = $('#fab');
  let ticking = false;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    hdr.classList.toggle('scrolled', y > 30);
    // régua de scan
    const p = y / (document.documentElement.scrollHeight - vh);
    $('#railDot').style.top = (p * 100) + '%'; $('#railTxt').style.top = (p * 100) + '%';
    $('#railTxt').textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
    // fab
    fab.classList.toggle('expanded', y < 400);
    // manifesto
    const mr = man.getBoundingClientRect();
    const mp = clamp((vh * .82 - mr.top) / (mr.height + vh * .25), 0, 1);
    const lit = Math.round(mp * manWords.length);
    manWords.forEach((w, i) => w.classList.toggle('lit', i < lit));
    // tecnologia (horizontal)
    if (innerWidth > 760) {
      const r = techPin.getBoundingClientRect();
      const tp = clamp(-r.top / (techPin.offsetHeight - vh), 0, 1);
      const max = techTrack.scrollWidth - innerWidth + Math.max(24, (innerWidth - 1240) / 2);
      techTrack.style.transform = `translate3d(${-tp * max}px,0,0)`;
      $('#techN').textContent = String(Math.min(5, Math.floor(tp * 4.999) + 1)).padStart(2, '0');
    }
    // timeline
    const tr = tl.getBoundingClientRect();
    const tp2 = clamp((vh * .62 - tr.top) / tr.height, 0, 1);
    tlProg.style.height = (tp2 * (tr.height - 12)) + 'px';
    tlItems.forEach(it => it.classList.toggle('lit', it.getBoundingClientRect().top < vh * .64));
    // parallax CTA
    const cr = ctaBox.getBoundingClientRect();
    if (cr.top < vh && cr.bottom > 0) ctaImg.style.transform = `scale(1.12) translateY(${(cr.top / vh) * -30}px)`;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* =========================================================
     FORMULÁRIO · Ficha de atendimento → WhatsApp
     ========================================================= */
  const ICON = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/><path d="M3 12h4l2-3 3 6 2-3h7"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    lake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2-1.5 4.5-1.5S19 21 21 21"/><path d="M6 13V8l6-4 6 4v5"/></svg>',
    any: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 7h10M7 7l3-3M7 7l3 3M17 17H7M17 17l-3-3M17 17l-3 3"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 7H5a2 2 0 0 1 0-4h12v4M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.3" fill="currentColor"/></svg>',
    f: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/></svg>',
    m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path d="M5 12l5 5 9-10"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'
  };
  const EXAMS = ['Mamografia / Tomossíntese', 'Ultrassonografia / Doppler', 'Ressonância magnética', 'Densitometria óssea', 'Composição corporal (DXA)', 'Elastografia hepática', 'Biópsia mamária', 'Nutrição', 'Ainda não sei'];
  const MOTIVOS = [
    { v: 'Agendar exame', i: 'cal', s: 'Já sei o exame que preciso' },
    { v: 'Check-up preventivo', i: 'heart', s: 'Roteiro por fase da vida' },
    { v: 'Resultado ou laudo', i: 'doc', s: 'Dúvidas sobre o meu exame' },
    { v: 'Outra dúvida', i: 'chat', s: 'Convênios, preparo e mais' }
  ];
  const FASES = [
    { v: 'Mulher · 30 a 45 anos', i: 'f', s: 'Base da prevenção' },
    { v: 'Mulher · 45+ Longevidade', i: 'f', s: 'Mamografia 3D e mais' },
    { v: 'Homem · 30 a 45 anos', i: 'm', s: 'Metabolismo e fígado' },
    { v: 'Homem · 45+ Longevidade', i: 'm', s: 'Próstata, ossos e fígado' }
  ];
  const fresh = () => ({ motivo: '', exames: [], fase: '', unidade: '', atend: '', convenio: '', pedido: '', nome: '', fone: '', periodo: [], msg: '', lgpd: false });
  let S = fresh(), cur = 0, proto = '', lastUrl = '';

  const STEPS = [
    {
      id: 'motivo', applies: () => true, title: 'Como podemos <em>ajudar</em> você hoje?', sub: 'Escolha uma opção para começarmos sua ficha.',
      html: () => `<div class="opts">${MOTIVOS.map(o => optHTML('motivo', o, S.motivo === o.v)).join('')}</div>`,
      valid: () => !!S.motivo
    },
    {
      id: 'exames', applies: () => S.motivo === 'Agendar exame', title: 'Quais <em>exames</em> você precisa?', sub: 'Pode marcar mais de um.',
      html: () => `<div class="chips">${EXAMS.map(e => `<button type="button" class="chip${S.exames.includes(e) ? ' sel' : ''}" data-multi="exames" data-v="${e}">${e}</button>`).join('')}</div>`,
      valid: () => S.exames.length > 0
    },
    {
      id: 'fase', applies: () => S.motivo === 'Check-up preventivo', title: 'Qual é a sua <em>fase da vida?</em>', sub: 'Assim já separamos o roteiro de exames indicado.',
      html: () => `<div class="opts">${FASES.map(o => optHTML('fase', o, S.fase === o.v)).join('')}</div>`,
      valid: () => !!S.fase
    },
    {
      id: 'unidade', applies: () => S.motivo !== 'Outra dúvida', title: 'Qual <em>unidade</em> fica melhor para você?', sub: 'As duas têm estacionamento próximo e equipe completa.',
      html: () => {
        const rm = S.exames.includes('Ressonância magnética'), nu = S.exames.includes('Nutrição');
        const opts = [
          { v: 'Lago Sul', i: 'lake', s: 'Todos os dias', dis: nu && !rm },
          { v: 'Asa Sul', i: 'pin', s: 'Seg a sex', dis: rm && !nu },
          { v: 'Tanto faz', i: 'any', s: 'A mais rápida' }
        ];
        let hint = '';
        if (rm && nu) hint = 'A ressonância é feita no Lago Sul e a nutrição na Asa Sul. Nossa equipe organiza os dois horários para você.';
        else if (rm) hint = 'A ressonância magnética é realizada exclusivamente na unidade Lago Sul.';
        else if (nu) hint = 'A consulta de nutrição é realizada exclusivamente na unidade Asa Sul.';
        return `<div class="opts three">${opts.map(o => optHTML('unidade', o, S.unidade === o.v, o.dis)).join('')}</div>
          <div class="hint${hint ? ' show' : ''}">${ICON.info}<span>${hint}</span></div>`;
      },
      valid: () => !!S.unidade
    },
    {
      id: 'atend', applies: () => ['Agendar exame', 'Check-up preventivo'].includes(S.motivo), title: 'Como será o seu <em>atendimento?</em>', sub: 'Atendemos mais de 60 convênios.',
      html: () => `
        <div class="opts">${[{ v: 'Convênio', i: 'card', s: 'Plano de saúde' }, { v: 'Particular', i: 'wallet', s: 'Pagamento direto' }].map(o => optHTML('atend', o, S.atend === o.v)).join('')}</div>
        <div class="field" id="convField" style="display:${S.atend === 'Convênio' ? 'grid' : 'none'}">
          <label for="fConv">Qual convênio?</label>
          <input id="fConv" data-text="convenio" value="${esc(S.convenio)}" placeholder="Digite para buscar…" autocomplete="off">
          <div class="suggest" id="convSug"></div>
        </div>
        <div class="field"><label>Você já tem pedido médico?</label>
          <div class="chips">${['Sim, já tenho', 'Ainda não', 'Não sei se preciso'].map(p => `<button type="button" class="chip${S.pedido === p ? ' sel' : ''}" data-single="pedido" data-v="${p}">${p}</button>`).join('')}</div>
        </div>`,
      valid: () => !!S.atend && !!S.pedido && (S.atend === 'Particular' || S.convenio.trim().length > 1)
    },
    {
      id: 'dados', applies: () => true, title: 'Para finalizar, <em>como te chamamos?</em>', sub: 'Usamos seus dados apenas para este atendimento.',
      html: () => `
        <div class="row2">
          <div class="field" id="fwNome"><label for="fNome">Nome completo</label><input id="fNome" data-text="nome" value="${esc(S.nome)}" placeholder="Seu nome" autocomplete="name"><span class="msg">Informe seu nome</span></div>
          <div class="field" id="fwFone"><label for="fFone">WhatsApp</label><input id="fFone" data-text="fone" value="${esc(S.fone)}" placeholder="(61) 90000-0000" inputmode="tel" autocomplete="tel"><span class="msg">Informe um número válido</span></div>
        </div>
        <div class="field"><label>Melhor período para contato</label>
          <div class="chips">${['Manhã', 'Tarde', 'Noite', 'Fim de semana'].map(p => `<button type="button" class="chip${S.periodo.includes(p) ? ' sel' : ''}" data-multi="periodo" data-v="${p}">${p}</button>`).join('')}</div>
        </div>
        <div class="field"><label for="fMsg">Quer contar algo a mais? (opcional)</label><input id="fMsg" data-text="msg" value="${esc(S.msg)}" placeholder="Ex.: tenho exames anteriores em outra clínica"></div>
        <label class="lgpd"><input type="checkbox" id="fLgpd" ${S.lgpd ? 'checked' : ''}> Autorizo a Clínica Janice Lamas a entrar em contato comigo pelo WhatsApp para este atendimento.</label>`,
      valid: () => S.nome.trim().length >= 3 && S.fone.replace(/\D/g, '').length >= 10 && S.lgpd
    }
  ];

  function optHTML(key, o, sel, dis) {
    return `<button type="button" class="opt${sel ? ' sel' : ''}${dis ? ' disabled' : ''}" data-single="${key}" data-v="${o.v}">
      <span class="oi">${ICON[o.i]}</span><b>${o.v}</b><small>${o.s}</small><span class="ck">${ICON.tick}</span></button>`;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  const modal = $('#modal'), stepsEl = $('#steps'), btnNext = $('#btnNext'), btnBack = $('#btnBack');
  const done = $('#done'), askNav = $('#askNav');
  const active = () => STEPS.filter(s => s.applies());

  function render(dir = 1) {
    const list = active(), st = list[cur];
    stepsEl.innerHTML = `<div class="step on ${dir < 0 ? 'back' : ''}"><h3 id="askTitle">${st.title}</h3><p class="sub">${st.sub}</p>${st.html()}</div>`;
    $('#askCount').innerHTML = `ETAPA <b>${String(cur + 1).padStart(2, '0')}</b> / ${String(list.length).padStart(2, '0')}`;
    $('#fichaSteps').innerHTML = list.map((_, i) => `<i class="${i < cur ? 'ok' : ''}"></i>`).join('');
    btnBack.classList.toggle('show', cur > 0);
    $('#nextLbl').textContent = cur === list.length - 1 ? 'Enviar para o WhatsApp' : 'Continuar';
    bindStep(st);
    validate();
    const first = $('input:not([type=checkbox])', stepsEl);
    if (first && finePointer) setTimeout(() => first.focus(), 350);
  }

  function bindStep(st) {
    $$('[data-single]', stepsEl).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.single;
      S[k] = b.dataset.v;
      if (k === 'motivo') { S.exames = []; S.fase = ''; S.atend = ''; S.pedido = ''; S.convenio = ''; }
      $$(`[data-single="${k}"]`, stepsEl).forEach(x => x.classList.toggle('sel', x === b));
      if (k === 'atend') { $('#convField').style.display = S.atend === 'Convênio' ? 'grid' : 'none'; if (S.atend === 'Convênio') $('#fConv').focus(); }
      syncFicha(); validate();
      if (['motivo', 'fase', 'unidade'].includes(k)) setTimeout(next, 420);
    }));
    $$('[data-multi]', stepsEl).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.multi, v = b.dataset.v, arr = S[k];
      if (k === 'exames' && v === 'Ainda não sei') S.exames = arr.includes(v) ? [] : [v];
      else { const i = arr.indexOf(v); i > -1 ? arr.splice(i, 1) : arr.push(v); if (k === 'exames') S.exames = S.exames.filter(x => x !== 'Ainda não sei'); }
      $$(`[data-multi="${k}"]`, stepsEl).forEach(x => x.classList.toggle('sel', S[k].includes(x.dataset.v)));
      syncFicha(); validate();
    }));
    $$('[data-text]', stepsEl).forEach(inp => inp.addEventListener('input', () => {
      if (inp.id === 'fFone') inp.value = maskPhone(inp.value);
      S[inp.dataset.text] = inp.value;
      inp.closest('.field').classList.remove('err');
      syncFicha(); validate();
      if (inp.id === 'fConv') suggest(inp.value);
    }));
    const lg = $('#fLgpd'); if (lg) lg.addEventListener('change', () => { S.lgpd = lg.checked; validate(); });
    const nm = $('#fNome'); if (nm) nm.addEventListener('blur', () => { if (S.nome && S.nome.trim().length < 3) $('#fwNome').classList.add('err'); });
    const fn = $('#fFone'); if (fn) fn.addEventListener('blur', () => { if (S.fone && S.fone.replace(/\D/g, '').length < 10) $('#fwFone').classList.add('err'); });
  }

  // autocomplete de convênios
  let sugIdx = -1;
  function suggest(v) {
    const box = $('#convSug'), q = norm(v);
    if (!q) { box.classList.remove('show'); return; }
    const hits = PLANS.filter(p => norm(p).includes(q)).slice(0, 6);
    sugIdx = -1;
    box.innerHTML = hits.length ? hits.map(h => `<button type="button">${h}</button>`).join('') : `<button type="button" data-other>Outro: “${esc(v)}”</button>`;
    box.classList.add('show');
    $$('button', box).forEach(b => b.addEventListener('mousedown', e => {
      e.preventDefault();
      S.convenio = b.hasAttribute('data-other') ? v : b.textContent;
      $('#fConv').value = S.convenio; box.classList.remove('show'); syncFicha(); validate();
    }));
  }
  stepsEl.addEventListener('focusout', e => { if (e.target.id === 'fConv') setTimeout(() => $('#convSug') && $('#convSug').classList.remove('show'), 120); });

  function maskPhone(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function validate() { const st = active()[cur]; btnNext.disabled = !st.valid(); return st.valid(); }

  // ficha ao vivo (com efeito de digitação)
  const typing = new Map();
  function fichaValues() {
    const exams = S.motivo === 'Check-up preventivo' ? (S.fase ? 'Check-up · ' + S.fase : '') : S.exames.join(', ');
    return {
      motivo: S.motivo, exames: exams, unidade: S.unidade,
      atend: S.atend === 'Convênio' ? (S.convenio ? 'Convênio · ' + S.convenio : 'Convênio') : S.atend,
      pedido: S.pedido, nome: S.nome, fone: S.fone, periodo: S.periodo.join(', ')
    };
  }
  function syncFicha() {
    const vals = fichaValues();
    Object.entries(vals).forEach(([k, v]) => {
      const row = $(`.frow[data-f="${k}"]`), dd = $('dd', row);
      if (dd.dataset.v === v) return;
      const isText = ['nome', 'fone', 'convenio'].includes(k) || (k === 'atend' && S.convenio);
      dd.dataset.v = v;
      clearInterval(typing.get(k));
      if (isText || !v) { dd.textContent = v; return; }
      row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
      let i = 0; dd.textContent = ''; dd.classList.add('typing');
      const t = setInterval(() => { i += 2; dd.textContent = v.slice(0, i); if (i >= v.length) { clearInterval(t); dd.classList.remove('typing'); } }, 22);
      typing.set(k, t);
    });
  }

  function next() {
    if (!validate()) return;
    const list = active();
    if (cur < list.length - 1) { cur++; render(1); }
    else finish();
  }
  function back() { if (cur > 0) { cur--; render(-1); } }
  btnNext.addEventListener('click', next);
  btnBack.addEventListener('click', back);
  stepsEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') {
      const box = $('#convSug');
      if (box && box.classList.contains('show') && e.target.id === 'fConv') { const b = $('button', box); if (b) b.dispatchEvent(new MouseEvent('mousedown')); e.preventDefault(); return; }
      e.preventDefault(); next();
    }
  });

  function buildMessage() {
    const v = fichaValues(), L = [];
    L.push('Olá! Vim pelo site da Clínica Janice Lamas e preenchi minha ficha de atendimento:');
    L.push('');
    L.push(`*Protocolo:* ${proto}`);
    L.push(`*Nome:* ${S.nome.trim()}`);
    L.push(`*WhatsApp:* ${S.fone}`);
    L.push(`*Motivo:* ${S.motivo}`);
    if (v.exames) L.push(`*${S.motivo === 'Check-up preventivo' ? 'Check-up' : 'Exames'}:* ${S.motivo === 'Check-up preventivo' ? S.fase : v.exames}`);
    if (S.unidade) L.push(`*Unidade:* ${S.unidade}`);
    if (S.atend) L.push(`*Atendimento:* ${v.atend}`);
    if (S.pedido) L.push(`*Pedido médico:* ${S.pedido}`);
    if (S.periodo.length) L.push(`*Melhor período:* ${v.periodo}`);
    if (S.msg.trim()) { L.push(''); L.push(`*Observação:* ${S.msg.trim()}`); }
    return L.join('\n');
  }

  function finish() {
    lastUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildMessage())}`;
    window.open(lastUrl, '_blank', 'noopener');
    $('#waAgain').href = lastUrl;
    $('#protoDone').textContent = proto;
    $('#doneMsg').textContent = `${S.nome.trim().split(' ')[0]}, abrimos o WhatsApp com a sua ficha preenchida. É só tocar em enviar e a nossa equipe continua o atendimento por lá.`;
    $$('#fichaSteps i').forEach(i => i.classList.add('ok'));
    stepsEl.style.display = 'none'; askNav.style.display = 'none';
    $('#askCount').innerHTML = 'FICHA <b>CONCLUÍDA</b>';
    done.classList.remove('on'); void done.offsetWidth; done.classList.add('on');
    confetti();
  }

  function confetti() {
    const c = $('#confetti'); c.innerHTML = '';
    const cols = ['#a80001', '#ff5a52', '#1d1b1a', '#b3b3b3', '#25d366'];
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = cols[i % cols.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (.7 + Math.random() * .5) + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      c.appendChild(p);
    }
  }

  function newProto() {
    const d = new Date();
    return `JL-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function reset(pre = {}) {
    S = Object.assign(fresh(), pre);
    cur = 0;
    if (pre.exames) cur = 1;
    if (pre.fase) cur = 1;
    proto = newProto();
    $('#protoTop').textContent = 'Nº ' + proto;
    $$('#fichaRows dd').forEach(d => { d.textContent = ''; d.dataset.v = ''; });
    done.classList.remove('on');
    stepsEl.style.display = ''; askNav.style.display = '';
    syncFicha(); render(1);
  }

  let lastFocus;
  const Form = {
    open(pre = {}) {
      lastFocus = document.activeElement;
      reset(pre);
      modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      document.body.classList.remove('menu-open');
    },
    close() {
      modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
  };
  window.JLForm = Form;

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (!t) return;
    e.preventDefault();
    const ex = t.dataset.exam;
    Form.open(ex ? { motivo: 'Agendar exame', exames: [ex] } : {});
  });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', Form.close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) Form.close(); });
  $('#redo').addEventListener('click', () => reset());
})();
