(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // FAQ: só uma aberta por vez
  const perguntas = $$('.qa button');
  perguntas.forEach(b => b.addEventListener('click', () => {
    const abrir = b.getAttribute('aria-expanded') !== 'true';
    perguntas.forEach(o => o.setAttribute('aria-expanded', String(o === b && abrir)));
  }));

  // medição: o GTM/GA4 lê este evento quando for instalado
  document.addEventListener('click', e => { const l = e.target.closest('a[href*="wa.me"]'); if (l) (window.dataLayer ||= []).push({ event: 'whatsapp_click', link: l.href }); });

  // topo, arco de progresso e botão flutuante
  const topo = $('.topo'), graus = $('.arco-progresso span'), arco = $('.arco-progresso .f'), flut = [$('.zap'), $('.arco-progresso')];
  let antes = 0;
  const aoRolar = () => {
    const y = scrollY, p = Math.min(1, Math.max(0, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    graus.textContent = Math.round(p * 360) + '°';
    arco.style.strokeDashoffset = 1 - p;
    topo.classList.toggle('solido', y > innerHeight * .6);
    if (Math.abs(y - antes) > 6) { topo.classList.toggle('some', y > antes && y > 200); antes = y; }
  };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();
  new IntersectionObserver(([e]) => flut.forEach(f => f.classList.toggle('oculto', e.isIntersecting))).observe($('footer'));

  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !window.gsap || !window.ScrollTrigger) return;
  document.documentElement.classList.add('anima');
  gsap.registerPlugin(ScrollTrigger);
  const ENTRADA = 'expo.out', CENA = 'power3.inOut', largo = matchMedia('(min-width:900px)');

  if (window.Lenis) {
    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  // títulos por palavras, com máscara
  const partir = el => {
    const palavras = el.textContent.split(' ');
    el.textContent = '';
    return palavras.map((t, i) => {
      const w = document.createElement('span'), s = document.createElement('span');
      w.className = 'w'; s.textContent = t; w.append(s); el.append(...(i ? [' ', w] : [w]));
      return s;
    });
  };
  $$('h1').forEach(h => gsap.from(partir(h), { yPercent: 115, duration: 1.2, stagger: .09, ease: ENTRADA, delay: .15 }));

  // cena 1 e 2: o anel gira quadro a quadro
  const giro = $('#giro');
  if (giro) {
    // cada lâmina traz 12 quadros (3 x 4)
    const cel = matchMedia('(max-width:767px)').matches, total = cel ? 95 : 147, nome = cel ? 'giro-m' : 'giro', L = cel ? 760 : 1440, A = cel ? 760 : 810;
    const tela = $('canvas', giro), ctx = tela.getContext('2d'), laminas = [], estado = { q: 0 };
    const desenhar = () => {
      let q = Math.round(estado.q);
      while (q > 0 && !laminas[Math.floor(q / 12)]) q--;
      const im = laminas[Math.floor(q / 12)], c = q % 12;
      if (!im) return;
      const e = Math.max(tela.width / L, tela.height / A), w = L * e, h = A * e;
      ctx.drawImage(im, c % 3 * L, Math.floor(c / 3) * A, L, A, (tela.width - w) / 2, (tela.height - h) / 2, w, h);
    };
    const medir = () => { const d = Math.min(devicePixelRatio, 1.5); tela.width = tela.clientWidth * d; tela.height = tela.clientHeight * d; desenhar(); };
    (async () => {
      for (let i = 0; i < Math.ceil(total / 12); i++) {
        const im = new Image(); im.src = `assets/giro/${nome}-${String(i + 1).padStart(2, '0')}.webp`;
        try { await im.decode(); laminas[i] = im; desenhar(); } catch { /* lâmina ausente: segue com a anterior */ }
      }
    })();
    medir(); addEventListener('resize', medir);

    const tl = gsap.timeline({ scrollTrigger: { trigger: giro, start: 'top top', end: 'bottom bottom', scrub: .6 } });
    tl.to(estado, { q: total - 1, duration: 10, ease: 'none', onUpdate: desenhar }, 0)
      .to('.abre', { autoAlpha: 0, y: -80, duration: 1, ease: 'power2.in' }, .5);
    $$('.frase').forEach((f, i) => {
      const t = 1.9 + i * 2.6, letras = partir(f);
      tl.set(f, { opacity: 1 }, t).from(letras, { yPercent: 115, duration: .8, stagger: .15, ease: 'power3.out' }, t);
      if (i < 2) tl.to(letras, { yPercent: -115, duration: .7, stagger: .1, ease: 'power3.in' }, t + 1.7).set(f, { opacity: 0 }, t + 2.55);
    });
  }

  $$('h2').forEach(h => gsap.from(partir(h), { yPercent: 115, duration: 1, stagger: .07, ease: ENTRADA, scrollTrigger: { trigger: h, start: 'top 86%' } }));

  // gesto próprio: tudo se abre em arco
  $$('.arco').forEach(el => {
    if (largo.matches && el.closest('.trilho')) return;
    gsap.fromTo(el, { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(142% at 50% 100%)', duration: 1.2, ease: CENA, scrollTrigger: { trigger: el, start: 'top 82%' }, clearProps: 'clipPath' });
  });
  $$('.camada').forEach(el => { const v = +el.dataset.vel * (largo.matches ? 1 : .3); gsap.fromTo(el, { y: v }, { y: -v, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  if ($('.luz')) gsap.fromTo('.luz', { xPercent: -62, x: 0 }, { xPercent: 100, ease: 'none', scrollTrigger: { trigger: '.nicho', start: 'top 70%', end: 'center 40%', scrub: .5 } });

  // galeria horizontal (só computador)
  const dias = $('.dias'), trilho = $('.trilho');
  if (dias) gsap.matchMedia().add('(min-width:900px)', () => {
    const extra = () => trilho.scrollWidth - innerWidth;
    const altura = () => { dias.style.height = `calc(100svh + ${extra()}px)`; };
    altura(); ScrollTrigger.addEventListener('refreshInit', altura);
    const anda = gsap.to(trilho, { x: () => -extra(), ease: 'none', scrollTrigger: { trigger: dias, start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true } });
    // foco por teclado: leva a peça para a tela
    const foco = e => { const c = e.target.closest('.peca'); if (c) { $('.fixo').scrollLeft = 0; const t = anda.scrollTrigger; scrollTo(0, t.start + Math.min(1, c.offsetLeft / Math.max(1, extra())) * (t.end - t.start)); } };
    trilho.addEventListener('focusin', foco);
    return () => { dias.style.height = ''; ScrollTrigger.removeEventListener('refreshInit', altura); trilho.removeEventListener('focusin', foco); };
  });

  $$('[data-conta]').forEach(el => { const n = { v: 0 }; gsap.to(n, { v: +el.dataset.conta, duration: 1.4, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(n.v), scrollTrigger: { trigger: el, start: 'top 85%' } }); });
  if ($('.volta')) gsap.fromTo('.volta circle', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.fim', start: 'top 70%', end: 'top 5%', scrub: .5 } });

  // botões magnéticos
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.btn').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
