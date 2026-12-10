/* Xifra Consultores Patrimoniales · "La Raíz y el Legado"
   Vanilla JS. Un solo bucle rAF para scrubs, orbe, halo y hojas.
   El contenido es visible por defecto: todo aquí solo lo mejora. */
(() => {
  'use strict';

  /* ===== Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos) ===== */
  const WHATSAPP_NUMBER = "529512090708";

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width:1024px)');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  /* ===== WhatsApp ===== */
  const waLink = txt => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(txt)}`;
  if (!WHATSAPP_NUMBER) {
    html.classList.add('sin-wa');
  } else {
    const wa = $('#wa');
    if (wa) wa.href = waLink('Hola Enrique, vi su página y quiero información');
  }

  /* ===== Cargador ===== */
  const cargador = $('#cargador');
  const pct = $('#cargador-pct');
  const t0 = performance.now();
  let cerrado = false;
  function cerrar() {
    if (cerrado) return;
    cerrado = true;
    if (pct) pct.textContent = '100%';
    if (cargador) {
      cargador.classList.add('salir');
      setTimeout(() => { cargador.style.display = 'none'; }, 850);
    }
    html.classList.add('listo');
    setTimeout(() => { geoReveal(); }, 300);
    setTimeout(() => {
      const b = $('#wa-burbuja');
      if (b && WHATSAPP_NUMBER) { b.classList.add('ver'); setTimeout(() => b.classList.remove('ver'), 5000); }
    }, 6000);
  }
  (function contador() {
    if (cerrado) return;
    const p = clamp((performance.now() - t0) / 1600);
    if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
    if (p < 1) requestAnimationFrame(contador);
  })();
  const minimo = 1200, maximo = 1700;
  window.addEventListener('load', () => {
    setTimeout(cerrar, Math.max(0, minimo - (performance.now() - t0)));
  });
  setTimeout(cerrar, maximo);

  /* ===== Header, menú, progreso ===== */
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#menu');
  function toggleMenu(abrir) {
    const open = typeof abrir === 'boolean' ? abrir : !html.classList.contains('menu-abierto');
    html.classList.toggle('menu-abierto', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
  }
  burger && burger.addEventListener('click', () => toggleMenu());
  $$('#menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

  /* ===== Reveal con respaldo por geometría ===== */
  const revs = $$('.reveal');
  const show = el => el.classList.add('visible');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: .15 });
    revs.forEach(el => io.observe(el));
  } else revs.forEach(show);
  function geoReveal() {
    revs.forEach(el => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh() * .92 && r.bottom > 0) show(el);
    });
  }
  let geoPend = false;
  const pedirGeo = () => { if (geoPend) return; geoPend = true; requestAnimationFrame(() => { geoPend = false; geoReveal(); }); };
  window.addEventListener('scroll', pedirGeo, { passive: true });
  window.addEventListener('resize', pedirGeo);
  setTimeout(geoReveal, 2000);
  geoReveal();

  /* ===== Contadores (2008 / 2023) ===== */
  const conts = $$('.cont').map(el => ({ el, to: +el.dataset.to, hecho: false }));
  function animarCont(c) {
    c.hecho = true;
    const from = c.to - 40, d = 1600, s = performance.now();
    (function paso(n) {
      const p = clamp((n - s) / d);
      c.el.textContent = Math.round(lerp(from, c.to, ease(p)));
      if (p < 1) requestAnimationFrame(paso); else c.el.textContent = c.to;
    })(s);
  }

  /* ===== Hojas (canvas del hero) ===== */
  const hojas = (() => {
    const cv = $('#hojas');
    if (!cv || reduce) return null;
    const ctx = cv.getContext('2d');
    const hero = $('#inicio');
    let W = 0, H = 0, dpr = 1, visible = true;
    const mobile = vw() < 768;
    const nL = mobile ? 28 : 60, nS = mobile ? 24 : 40;
    const leaves = [], sparks = [];
    const mouse = { x: -999, y: -999 };
    const cols = ['#1F5C36', '#8DB59A', '#1F5C36', '#8DB59A', '#1F5C36', '#8DB59A', '#1F5C36', '#B98557', '#B98557', '#DDB48A'];
    function size() {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nuevaHoja(inicial) {
      return {
        x: Math.random() * W, y: inicial ? Math.random() * H : H + 30,
        s: 7 + Math.random() * 14, r: Math.random() * 6.28, vr: (Math.random() - .5) * .02,
        vx: .15 + Math.random() * .35, vy: -(.2 + Math.random() * .4),
        ph: Math.random() * 6.28, amp: .3 + Math.random() * .6,
        c: cols[Math.floor(Math.random() * cols.length)], a: .25 + Math.random() * .35
      };
    }
    function init() {
      size();
      leaves.length = 0; sparks.length = 0;
      for (let i = 0; i < nL; i++) leaves.push(nuevaHoja(true));
      for (let i = 0; i < nS; i++) sparks.push({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 1.8, ph: Math.random() * 6.28, sp: .01 + Math.random() * .02 });
    }
    init();
    window.addEventListener('resize', () => { size(); });
    window.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    function hoja(l) {
      const s = l.s;
      ctx.save();
      ctx.translate(l.x, l.y); ctx.rotate(l.r);
      ctx.globalAlpha = l.a; ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * .8, -s * .5, s * .8, s * .5, 0, s);
      ctx.bezierCurveTo(-s * .8, s * .5, -s * .8, -s * .5, 0, -s);
      ctx.fill();
      ctx.globalAlpha = l.a * .7; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = .6;
      ctx.beginPath(); ctx.moveTo(0, -s * .85); ctx.lineTo(0, s * .85); ctx.stroke();
      ctx.restore();
    }
    return {
      step(t) {
        if (!visible || document.hidden) return;
        ctx.clearRect(0, 0, W, H);
        for (const l of leaves) {
          const dx = l.x - mouse.x, dy = l.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 120 && d > 0) { const f = (120 - d) / 120; l.x += dx / d * f * 3; l.y += dy / d * f * 3; }
          l.x += l.vx + Math.sin(t * .001 + l.ph) * l.amp;
          l.y += l.vy;
          l.r += l.vr;
          if (l.y < -30 || l.x > W + 30) Object.assign(l, nuevaHoja(false), { x: Math.random() * W * .8 - 30 });
          hoja(l);
        }
        for (const s of sparks) {
          s.ph += s.sp;
          const a = (Math.sin(s.ph) + 1) / 2;
          ctx.globalAlpha = a * .85;
          ctx.fillStyle = '#DDB48A';
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (.6 + a * .6), 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };
  })();

  /* ===== Manifiesto: palabras ===== */
  const man = $('#manifiesto');
  let palabras = [], tallo = null, talloLen = 0, hojasVid = [];
  if (man && !reduce) {
    const p = $('#manifiesto-txt');
    const texto = p.textContent.trim();
    p.setAttribute('aria-label', texto);
    p.innerHTML = '';
    texto.split(/\s+/).forEach(w => {
      const s = document.createElement('span');
      s.className = 'pal'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
      s.style.opacity = '1';
      p.appendChild(s);
    });
    palabras = $$('.pal', p);
    tallo = $('#vid-tallo');
    if (tallo) { talloLen = tallo.getTotalLength(); tallo.style.strokeDasharray = talloLen; tallo.style.strokeDashoffset = '0'; }
    hojasVid = $$('.vid__h');
    man.classList.add('scrub');
  }

  /* ===== Scrubs ===== */
  const secAbre = $('#legado'), frame = $('#frame'), abreTxt = $('#abre-txt');
  const prot = $('#proteccion'), track = $('#prot-track');
  const metodo = $('#metodo'), pasos = $$('.paso'), pasosCont = $('#pasos'), pasosLinea = $('#pasos-linea');
  const curva = $('#curva'), cvTrazo = $('#cv-trazo'), cvRect = $('#cv-rect'), pts = $$('.pt'), nodos = $$('.nodo');
  const gig = $('#gigante');
  const arriba = $('#arriba'), arribaR = $('#arriba-r');

  const S = {}; // progresos suavizados
  const suave = (k, target, f = .08) => {
    if (S[k] === undefined) S[k] = target;
    S[k] = lerp(S[k], target, f);
    if (Math.abs(S[k] - target) < .0004) S[k] = target;
    return S[k];
  };
  const progSticky = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); };

  if (secAbre && !reduce) secAbre.classList.add('scrub');
  let tallo2 = null;
  if (curva && cvTrazo && !reduce) {
    curva.classList.add('scrub');
    // Posiciona nodos con getPointAtLength
    const L = cvTrazo.getTotalLength();
    tallo2 = L;
    cvTrazo.style.strokeDasharray = L; cvTrazo.style.strokeDashoffset = '0';
    const vb = { w: 1000, h: 420 };
    [0, 1 / 3, 2 / 3, 1].forEach((f, i) => {
      const pnt = cvTrazo.getPointAtLength(L * f);
      const x = (pnt.x / vb.w * 100).toFixed(2) + '%', y = (pnt.y / vb.h * 100).toFixed(2) + '%';
      if (pts[i]) { pts[i].style.setProperty('--x', x); pts[i].style.setProperty('--y', y); }
      if (nodos[i]) { nodos[i].style.setProperty('--x', x); nodos[i].style.setProperty('--y', y); }
    });
    // estrellas
    const fondo = $('#estrellas');
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('i'); s.className = 'star';
      s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * -3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
      fondo.appendChild(s);
    }
  }

  // Galería horizontal (desktop)
  let hOn = false, hLen = 0;
  function layoutProt() {
    if (!prot || !track) return;
    const quiere = desk.matches && !reduce;
    if (quiere) {
      prot.classList.add('hscroll');
      hLen = Math.max(0, track.scrollWidth - vw());
      prot.style.height = (hLen + vh()) + 'px';
      hOn = true;
    } else {
      prot.classList.remove('hscroll');
      prot.style.height = ''; track.style.transform = '';
      hOn = false;
    }
  }
  layoutProt();
  window.addEventListener('resize', () => { layoutProt(); });
  window.addEventListener('load', () => { layoutProt(); });
  setTimeout(layoutProt, 2500);
  const cards = $$('.card');
  const protCont = $('#prot-cont'), protBarra = $('#prot-barra');

  // Tilt 3D de tarjetas (desktop)
  if (finePointer && !reduce) {
    cards.forEach(c => {
      c.addEventListener('pointermove', e => {
        if (!desk.matches) return;
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }

  /* ===== Orbe: inclinación con el puntero, halo del cursor, botones magnéticos ===== */
  const orb = $('#orb'), halo = $('.halo');
  const ptr = { x: vw() / 2, y: vh() / 2 }, hal = { x: vw() / 2, y: vh() / 2 }, tilt = { x: 0, y: 0 };
  window.addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  if (finePointer && !reduce) {
    $$('.btn-mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 14}px,${((e.clientY - r.top) / r.height - .5) * 10}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ===== Bucle principal ===== */
  let ultimoScroll = -1;
  function bucle(t) {
    const sy = window.scrollY;
    const docH = document.documentElement.scrollHeight - vh();
    const pg = docH > 0 ? clamp(sy / docH) : 0;

    // barra y header
    document.body.style.setProperty('--p', '0');
    html.style.setProperty('--p', pg.toFixed(4));
    if (sy !== ultimoScroll) {
      header.classList.toggle('scrolled', sy > 10);
      if (arriba) { arriba.classList.toggle('ver', sy > 700); arribaR.style.strokeDashoffset = (132 * (1 - pg)).toFixed(1); }
      ultimoScroll = sy;
    }

    // halo y orbe
    if (finePointer && !reduce) {
      hal.x = lerp(hal.x, ptr.x, .12); hal.y = lerp(hal.y, ptr.y, .12);
      if (halo) halo.style.transform = `translate(${hal.x}px,${hal.y}px)`;
      if (orb && desk.matches) {
        tilt.x = lerp(tilt.x, (ptr.y / vh() - .5) * -20, .06);
        tilt.y = lerp(tilt.y, (ptr.x / vw() - .5) * 20, .06);
        orb.style.setProperty('--rx', tilt.x.toFixed(2) + 'deg');
        orb.style.setProperty('--ry', tilt.y.toFixed(2) + 'deg');
      }
    }
    if (hojas) hojas.step(t);

    // contadores
    conts.forEach(c => { if (!c.hecho) { const r = c.el.getBoundingClientRect(); if (r.top < vh() * .9 && r.bottom > 0) animarCont(c); } });

    if (!reduce) {
      // Manifiesto
      if (man && palabras.length) {
        const r = man.getBoundingClientRect();
        if (r.bottom > -100 && r.top < vh() + 100) {
          const p = suave('man', progSticky(man));
          const N = palabras.length, q = clamp((p - .08) / .72) * (N + 3);
          palabras.forEach((w, i) => { w.style.opacity = (.14 + .86 * clamp((q - i) / 3)).toFixed(3); });
          if (tallo) tallo.style.strokeDashoffset = (talloLen * (1 - clamp(p / .85))).toFixed(1);
          hojasVid.forEach((h, i) => { const s = ease(clamp(p * 1.15 * 7 - i, 0, 1)); h.style.transform = `scale(${s.toFixed(3)})`; });
        }
      }
      // Imagen que se abre
      if (secAbre && frame) {
        const r = secAbre.getBoundingClientRect();
        if (r.bottom > -100 && r.top < vh() + 100) {
          const p = suave('abre', progSticky(secAbre));
          const e = ease(clamp(p / .72));
          const m = vw() < 768;
          const tt = lerp(m ? 14 : 16, 0, e), ss = lerp(m ? 8 : 24, 0, e), rr = lerp(m ? 24 : 32, 0, e);
          frame.style.clipPath = `inset(${tt.toFixed(2)}% ${ss.toFixed(2)}% round ${rr.toFixed(1)}px)`;
          frame.firstElementChild.style.setProperty('--z', lerp(1.3, 1, e).toFixed(3));
          // Texto visible en cuanto la sección entra y ya no se vuelve a ocultar (evita secciones vacías)
          if (p > .06 || r.top < vh() * .15) secAbre.classList.add('on');
        }
      }
      // Galería horizontal
      if (prot && hOn) {
        const r = prot.getBoundingClientRect();
        if (r.bottom > -100 && r.top < vh() + 100) {
          const p = suave('prot', clamp(-r.top / Math.max(1, r.height - vh())), .1);
          track.style.transform = `translate3d(${(-p * hLen).toFixed(1)}px,0,0)`;
          const total = cards.length;
          // Tarjeta actual = la última cuyo borde izquierdo ya pasó el 45 % de la pantalla
          const corte = vw() * .45, desp = p * hLen;
          const idx = Math.max(1, cards.reduce((n, c) => n + (c.offsetLeft - desp < corte ? 1 : 0), 0));
          if (protCont) protCont.textContent = String(idx).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
          if (protBarra) protBarra.style.transform = `scaleX(${p.toFixed(3)})`;
        }
      } else if (prot && !desk.matches) {
        // tarjetas apiladas: escala al llegar la siguiente
        cards.forEach((c, i) => {
          const nx = cards[i + 1];
          if (!nx) return;
          const rc = c.getBoundingClientRect(), rn = nx.getBoundingClientRect();
          const p = clamp(1 - (rn.top - rc.top) / Math.max(1, rc.height));
          c.style.setProperty('--sc', (1 - .04 * p).toFixed(3));
        });
      }
      // Método
      if (metodo && pasos.length) {
        const mid = vh() * .5;
        let best = 0, bd = 1e9;
        pasos.forEach((p, i) => { const r = p.getBoundingClientRect(); const d = Math.abs((r.top + r.height / 2) - mid); if (d < bd) { bd = d; best = i; } });
        pasos.forEach((p, i) => p.classList.toggle('activo', i === best));
        metodo.dataset.paso = String(best + 1);
        if (pasosCont && pasosLinea) {
          const r = pasosCont.getBoundingClientRect();
          pasosLinea.style.setProperty('--lp', clamp((mid - r.top) / Math.max(1, r.height)).toFixed(3));
          pasosLinea.parentElement.style.setProperty('--lp', clamp((mid - r.top) / Math.max(1, r.height)).toFixed(3));
        }
      }
      // Curva del legado
      if (curva && cvTrazo && tallo2) {
        const r = curva.getBoundingClientRect();
        if (r.bottom > -100 && r.top < vh() + 100) {
          const p = suave('curva', progSticky(curva));
          const f = clamp((p - .05) / .8);
          cvTrazo.style.strokeDashoffset = (tallo2 * (1 - ease(f))).toFixed(1);
          if (cvRect) cvRect.setAttribute('width', (1000 * ease(f)).toFixed(1));
          const fe = ease(f);
          nodos.forEach((n, i) => {
            const on = fe >= i / 3 - .001 && (i === 0 ? p > .02 : true);
            n.classList.toggle('on', on);
            if (pts[i]) pts[i].classList.toggle('off', !on);
          });
        }
      }
      // Footer: relleno de "XIFRA"
      if (gig) {
        const r = gig.getBoundingClientRect();
        if (r.top < vh() * 1.2) gig.style.setProperty('--f', (clamp((vh() - r.top) / (vh() * .65 + r.height * .5)) * 100).toFixed(1) + '%');
      }
    }
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);
  // El relleno inicial del pie queda lleno si no hay JS; con JS arranca vacío hasta que se scrollee
  if (gig && !reduce) gig.style.setProperty('--f', '0%');

  /* ===== Submenú de Seguros (escritorio): se abre con hover/teclado y con el botón de flecha ===== */
  const grupoNav = $('#nav-seguros');
  if (grupoNav) {
    const caret = $('.nav__caret', grupoNav);
    const cerrarNav = () => { grupoNav.classList.remove('abierto'); caret.setAttribute('aria-expanded', 'false'); };
    caret.addEventListener('click', e => {
      e.stopPropagation();
      const abre = !grupoNav.classList.contains('abierto');
      grupoNav.classList.toggle('abierto', abre);
      caret.setAttribute('aria-expanded', String(abre));
    });
    document.addEventListener('click', e => { if (!grupoNav.contains(e.target)) cerrarNav(); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarNav(); if (grupoNav.contains(document.activeElement)) caret.focus(); } });
    // Al elegir algo, el submenú se cierra aunque el cursor siga encima; vuelve a abrirse al salir y entrar o al navegar con Tab
    $$('a', grupoNav).forEach(a => a.addEventListener('click', () => { cerrarNav(); grupoNav.classList.add('cerrando'); }));
    grupoNav.addEventListener('mouseleave', () => grupoNav.classList.remove('cerrando'));
    grupoNav.addEventListener('focusin', () => grupoNav.classList.remove('cerrando'));
  }

  /* ===== Submenú de Seguros (menú móvil) ===== */
  const menuSeg = $('#menu-seg'), menuSub = $('#menu-sub');
  if (menuSeg && menuSub) {
    menuSeg.addEventListener('click', () => {
      const abre = menuSeg.getAttribute('aria-expanded') !== 'true';
      menuSeg.setAttribute('aria-expanded', String(abre));
      menuSub.classList.toggle('abierto', abre);
    });
  }

  /* ===== Ir a la tarjeta de un seguro (Protección, Ahorro, Retiro...) =====
     En escritorio las tarjetas van en una galería horizontal movida por el scroll vertical,
     así que el salto se calcula con la posición de la tarjeta dentro de esa galería. */
  function irATarjeta(card) {
    if (!prot || !card) return;
    const suaveOAuto = reduce ? 'auto' : 'smooth';
    const topProt = prot.getBoundingClientRect().top + window.scrollY;
    let y;
    if (hOn) {
      const izq = card.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || '0');
      y = topProt + clamp(izq, 0, hLen);
    } else if (desk.matches) {
      // Escritorio con movimiento reducido: la galería se desplaza sola en horizontal
      const stage = $('.prot__stage');
      if (stage) stage.scrollTo({ left: Math.max(0, card.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || '0')), behavior: 'auto' });
      y = topProt;
    } else {
      // Tarjetas apiladas (celular/tableta): posición natural de la tarjeta, sin el desplazamiento "sticky"
      const intro = $('.prot__intro');
      const i = cards.indexOf(card);
      let acum = intro.getBoundingClientRect().top + window.scrollY + intro.offsetHeight + parseFloat(getComputedStyle(intro).marginBottom || '0');
      for (let j = 0; j < i; j++) acum += cards[j].offsetHeight + parseFloat(getComputedStyle(cards[j]).marginBottom || '0');
      y = acum - (84 + 14 * i);
    }
    window.scrollTo({ top: Math.max(0, y), behavior: suaveOAuto });
  }
  $$('a[href^="#seg-"]').forEach(a => a.addEventListener('click', e => {
    const card = document.getElementById(a.getAttribute('href').slice(1));
    if (!card || !card.classList.contains('card')) return;
    e.preventDefault();
    if (html.classList.contains('menu-abierto')) { toggleMenu(false); setTimeout(() => irATarjeta(card), 80); }
    else irATarjeta(card);
  }));

  /* ===== Enlaces directos a WhatsApp con mensaje propio (data-wa) ===== */
  if (WHATSAPP_NUMBER) {
    $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  }

  /* ===== Intereses precargados desde las tarjetas ===== */
  $$('[data-interes]').forEach(a => a.addEventListener('click', () => {
    const v = a.dataset.interes;
    $$('input[name="interes"]').forEach(i => { if (i.value === v) i.checked = true; });
  }));

  /* ===== Formulario → WhatsApp ===== */
  const form = $('#form');
  if (form) {
    const nombre = $('#f-nombre'), err = $('#e-nombre');
    nombre.addEventListener('input', () => { if (nombre.value.trim()) { err.hidden = true; nombre.removeAttribute('aria-invalid'); } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const n = nombre.value.trim();
      if (!n) { err.hidden = false; nombre.setAttribute('aria-invalid', 'true'); nombre.focus(); return; }
      const ints = $$('input[name="interes"]:checked', form).map(i => i.value);
      const msg = $('#f-msg').value.trim();
      let txt = `Hola Enrique, soy ${n}.`;
      txt += ints.length ? ` Me interesa: ${ints.join(', ')}.` : ' Me gustaría conocer mis opciones.';
      if (msg) txt += ` ${msg}`;
      const w = window.open(waLink(txt), '_blank', 'noopener');
      if (!w) window.location.href = waLink(txt);
    });
  }

  /* ===== Volver arriba ===== */
  arriba && arriba.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();

/* Respaldo por geometría: si #legado ya está en pantalla, su texto se revela siempre */
(() => {
  const s = document.getElementById('legado');
  if (!s) return;
  const rev = () => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom > 0) s.classList.add('on'); };
  let t = 0;
  const lanzar = () => { cancelAnimationFrame(t); t = requestAnimationFrame(rev); };
  addEventListener('scroll', lanzar, { passive: true });
  addEventListener('resize', lanzar);
  addEventListener('load', () => setTimeout(rev, 2000));
})();
