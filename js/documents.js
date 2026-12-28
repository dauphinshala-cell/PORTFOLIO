(() => {
    'use strict';
    // Place tes fichiers dans le dossier docs/ avec exactement ces noms (PDF, JPG ou PNG).
    const FILES = {
        'cv': { title: 'Curriculum vitae', base: 'docs/CV_Dauphin_Shala' }
    };
    const EXT = ['pdf', 'jpg', 'jpeg', 'png'];
    const cards = [...document.querySelectorAll('.doc')];
    const viewer = document.getElementById('viewer'), body = document.getElementById('viewerBody');
    const vTitle = document.getElementById('viewerTitle'), vOpen = document.getElementById('viewerOpen'), vDown = document.getElementById('viewerDownload');
    const found = {};

    async function locate(base) {
        for (const ext of EXT) {
            const url = `${base}.${ext}`;
            try { const r = await fetch(url, { method: 'HEAD' }); if (r.ok) return url; }
            catch (e) { return `${base}.pdf`; }          // ouverture en local sans serveur : on tente le PDF
        }
        return null;
    }
    function show(id) {
        const url = found[id]; if (!url) return;
        const isPdf = url.endsWith('.pdf');
        if (isPdf && navigator.pdfViewerEnabled === false) { window.open(url, '_blank', 'noopener'); return; }
        cards.forEach(c => c.classList.toggle('active', c.dataset.doc === id));
        vTitle.textContent = FILES[id].title; vOpen.href = url; vDown.href = url; vDown.setAttribute('download', url.split('/').pop());
        body.innerHTML = '';
        const el = document.createElement(isPdf ? 'iframe' : 'img');
        if (isPdf) { el.src = url + '#toolbar=0&navpanes=0'; el.title = FILES[id].title; }
        else { el.src = url; el.alt = FILES[id].title; }
        body.appendChild(el);
        viewer.classList.add('open');
        viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    Promise.all(cards.map(async c => {
        const id = c.dataset.doc; found[id] = await locate(FILES[id].base);
        if (!found[id]) { c.classList.add('missing'); c.querySelector('button').textContent = 'BIENTÔT DISPONIBLE'; }
        c.querySelector('button').addEventListener('click', () => show(id));
    })).then(() => { const h = location.hash.slice(1); if (FILES[h] && found[h]) show(h); });
    // boutons « Voir mon CV » / liens du pied de page
    document.addEventListener('click', e => {
        const a = e.target.closest('[data-open]'); if (!a) return;
        const id = a.dataset.open; if (!FILES[id]) return;
        const go = () => { if (found[id]) show(id); };
        if (id in found) go(); else setTimeout(go, 400);
    });
    document.getElementById('viewerClose').addEventListener('click', () => { viewer.classList.remove('open'); body.innerHTML = ''; cards.forEach(c => c.classList.remove('active')); });
})();
