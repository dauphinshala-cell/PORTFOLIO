// Objet 3D (Three.js) autour de la photo : noyau en fil de fer, anneaux, particules, léger effet de souris
(() => {
    'use strict';
    const el = document.getElementById('stage3d');
    if (!el || !window.THREE) return;
    const T = THREE, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas: el, alpha: true, antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 100); camera.position.z = 8;
    const group = new T.Group(); scene.add(group);

    const wire = (geo, color, opacity) => new T.LineSegments(new T.WireframeGeometry(geo), new T.LineBasicMaterial({ color, transparent: true, opacity }));
    const core = wire(new T.IcosahedronGeometry(2.2, 1), 0x3a96aa, 0.6);
    const inner = wire(new T.IcosahedronGeometry(1.5, 0), 0x6cc3d5, 0.4);
    group.add(core, inner);

    const rings = [];
    [[2.75, 0.2, 0], [2.75, 1.1, 0.8], [2.75, -0.7, 1.9]].forEach(([r, rx, ry], i) => {
        const m = new T.Mesh(new T.TorusGeometry(r, 0.012, 8, 160), new T.MeshBasicMaterial({ color: i === 1 ? 0x6cc3d5 : 0x3a96aa, transparent: true, opacity: 0.55 }));
        m.rotation.set(rx, ry, 0); group.add(m); rings.push(m);
        const dot = new T.Mesh(new T.SphereGeometry(0.09, 12, 12), new T.MeshBasicMaterial({ color: 0xffffff }));
        m.add(dot); dot.userData = { a: i * 2.1, s: 0.012 + i * 0.004, r };
        rings[i].dot = dot;
    });

    const N = 140, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * 6.283, rr = 2.9 + Math.random() * 0.5, s = Math.sqrt(1 - u * u);
        pos.set([rr * s * Math.cos(th), rr * u, rr * s * Math.sin(th)], i * 3);
    }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ color: 0x9be3f0, size: 0.05, transparent: true, opacity: 0.8 }));
    group.add(pts);

    const size = () => { const w = el.clientWidth || 400, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    size(); window.addEventListener('resize', size);

    let mx = 0, my = 0, tx = 0, ty = 0, run = true, raf;
    window.addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

    const frame = () => {
        if (!reduce) {
            core.rotation.y += 0.004; core.rotation.x += 0.0015;
            inner.rotation.y -= 0.007; inner.rotation.z += 0.003;
            pts.rotation.y += 0.0015;
            rings.forEach((m, i) => { m.rotation.z += 0.002 * (i % 2 ? -1 : 1); const d = m.dot.userData; d.a += d.s; m.dot.position.set(Math.cos(d.a) * d.r, Math.sin(d.a) * d.r, 0); });
        }
        tx += (mx * 0.35 - tx) * 0.05; ty += (my * 0.35 - ty) * 0.05;
        group.rotation.y = tx; group.rotation.x = ty;
        renderer.render(scene, camera);
        if (run && !reduce) raf = requestAnimationFrame(frame);
    };
    frame();
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run && !reduce) { cancelAnimationFrame(raf); frame(); } }).observe(el);
})();
