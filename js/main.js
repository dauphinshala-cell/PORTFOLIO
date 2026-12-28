(() => {
    'use strict';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    /* ---------- Intro (une fois par session) ---------- */
    const loader = $('#loader');
    function runLoader() {
        const lines = ['> INITIALIZING SYSTEM...', '> chargement : conception · bases de données · développement', '> utilisateur : dauphin.shala  [OK]', '> système prêt.'];
        const log = $('#loaderLog');
        requestAnimationFrame(() => loader.classList.add('run'));
        lines.forEach((l, i) => setTimeout(() => { log.textContent += (i ? '\n' : '') + l; }, 250 + i * 420));
        setTimeout(() => loader.classList.add('done'), 2100);
    }
    if (loader) {
        let seen = false;
        try { seen = sessionStorage.getItem('dsIntro') === '1'; } catch (e) {}
        if (seen || reduce) loader.classList.add('done');
        else { try { sessionStorage.setItem('dsIntro', '1'); } catch (e) {} runLoader(); }
    }

    /* ---------- Menu ---------- */
    const nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
    const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    toggle.addEventListener('click', () => { const o = links.classList.toggle('open'); toggle.setAttribute('aria-expanded', o); });
    $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }));

    // lien actif selon la section visible
    const navA = $$('a[href^="#"]', links);
    const spy = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) navA.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('header[id], section[id]').forEach(s => spy.observe(s));

    /* ---------- Texte qui s'écrit ---------- */
    const typed = $('#typed');
    const roles = ['Conception de systèmes d’information', 'Bases de données', 'Solutions informatiques sur mesure'];
    if (typed && !reduce) {
        let r = 0, c = 0, del = false; typed.textContent = '';
        const tick = () => {
            const w = roles[r]; typed.textContent = w.slice(0, c);
            let wait = del ? 28 : 65;
            if (!del && c === w.length) { del = true; wait = 1700; }
            else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
            else c += del ? -1 : 1;
            setTimeout(tick, wait);
        };
        setTimeout(tick, loader && !loader.classList.contains('done') ? 2200 : 300);
    }

    /* ---------- Réseau de particules ---------- */
    const cv = $('#net'), hero = $('#accueil');
    if (cv && !reduce) {
        const ctx = cv.getContext('2d'); let W, H, pts = [], run = true, raf;
        const size = () => {
            const d = Math.min(window.devicePixelRatio || 1, 2);
            W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
            pts = Array.from({ length: W < 700 ? 28 : 56 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
        };
        const draw = () => {
            ctx.clearRect(0, 0, W, H);
            for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 6.283); ctx.fillStyle = 'rgba(108,195,213,.6)'; ctx.fill(); }
            for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
                const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
                if (d < 120) { ctx.strokeStyle = `rgba(108,195,213,${.2 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
            }
            if (run) raf = requestAnimationFrame(draw);
        };
        size(); draw(); window.addEventListener('resize', size);
        new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) { cancelAnimationFrame(raf); draw(); } }).observe(hero);
    }

    /* ---------- Apparition, compteurs, carte SQL ---------- */
    $$('.code-line').forEach((l, i) => { l.style.setProperty('--n', l.textContent.length); l.style.setProperty('--t', (.3 + i * 1.05) + 's'); });
    $$('.code-result div').forEach((d, i) => d.style.setProperty('--r', (3.5 + i * .35) + 's'));
    const count = el => {
        const target = +el.dataset.count; if (reduce) { el.textContent = target; return; }
        const t0 = performance.now();
        const step = t => { const k = Math.min((t - t0) / 1300, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
    };
    // compteurs du hero : lancés après l'intro
    const startCounters = () => $$('[data-count]').forEach(count);
    setTimeout(startCounters, loader && !loader.classList.contains('done') ? 2200 : 400);

    const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
    }), { threshold: .15 });
    $$('.reveal, .code-card').forEach(el => io.observe(el));

    /* ---------- Onglets Expérience / Formation ---------- */
    const tabs = $$('.tabs [role="tab"]');
    tabs.forEach(t => t.addEventListener('click', () => {
        tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); $('#' + x.getAttribute('aria-controls')).classList.toggle('active', on); });
    }));

    /* ---------- Filtre des projets ---------- */
    const fbtn = $$('.filters button'), cards = $$('#projGrid .card');
    fbtn.forEach(b => b.addEventListener('click', () => {
        fbtn.forEach(x => x.classList.toggle('on', x === b));
        cards.forEach(c => {
            const show = b.dataset.filter === 'all' || c.dataset.cat === b.dataset.filter;
            c.classList.toggle('hide', !show);
            if (show) { c.classList.add('in'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
        });
    }));

    /* ---------- Fiche projet (fenêtre) ---------- */
    const dlg = $('#pmodal'), mBody = $('#mBody');
    $$('[data-project]').forEach(b => b.addEventListener('click', () => {
        const t = $('#t-' + b.dataset.project); if (!t || !dlg.showModal) return;
        mBody.innerHTML = ''; mBody.appendChild(t.content.cloneNode(true)); dlg.scrollTop = 0; dlg.showModal();
    }));
    $('#mClose').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { mBody.innerHTML = ''; });

    /* ---------- Halo sur les cartes ---------- */
    $$('.card').forEach(card => card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));

    /* ---------- Formulaire de contact ---------- */
    const form = $('#contactForm'), msg = $('#formMsg');
    form.addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(form), nom = (f.get('nom') || '').trim(), email = (f.get('email') || '').trim(), txt = (f.get('message') || '').trim();
        let ok = true;
        [['nom', nom], ['email', /^\S+@\S+\.\S+$/.test(email) && email], ['message', txt]].forEach(([n, v]) => { const el = form.elements[n]; el.classList.toggle('invalid', !v); if (!v) ok = false; });
        if (!ok) { msg.textContent = 'Merci de remplir correctement tous les champs.'; return; }
        msg.textContent = '';
        const body = `Bonjour Dauphin,\n\nJe suis ${nom} (${email}).\n\n${txt}`;
        location.href = `mailto:dauphinshala@gmail.com?subject=${encodeURIComponent('Contact depuis votre portfolio – ' + nom)}&body=${encodeURIComponent(body)}`;
    });

    /* ---------- Année ---------- */
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
