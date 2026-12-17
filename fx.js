// Portfolio Ali Arbaoui · effets d'ambiance "Cyberpunk 2077"
// Écran de démarrage, skyline, pluie néon, flashs glitch, curseur viseur,
// terminal qui se tape, horloge du menu et apparitions au défilement.
// Tout est coupé si le système demande de réduire les animations.
document.addEventListener('DOMContentLoaded', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];

    /* ===== 1. ÉCRAN DE DÉMARRAGE (une fois par session) ===== */
    const boot = $('#cpBoot');
    if (boot) {
        let fini = false;
        const terminer = () => {
            if (fini) return;
            fini = true;
            boot.classList.add('done');
            try { sessionStorage.setItem('cpBoot', '1'); } catch (e) {}
            setTimeout(() => boot.remove(), 500);
        };
        if (reduce || document.documentElement.classList.contains('cp-noboot')) boot.remove();
        else {
            const log = $('#cpBootLog'), barre = $('.cp-boot-bar span', boot);
            const lignes = [
                ['> Initialisation NETRUNNER_OS v2.0.77'],
                ['> Connexion au réseau de Night City ......', 'ok', '[ OK ]'],
                ['> Analyse ICE du pare-feu ................', 'ok', '[ BYPASS ]'],
                ['> Chargement du profil : ALI ARBAOUI'],
                ['> Option : SISR // Alternance Vulcain ......', 'ok', '[ OK ]'],
                ['> Accès autorisé. Bienvenue, choom.', 'warn'],
            ];
            lignes.forEach(([texte, cls, etat], i) => setTimeout(() => {
                if (fini) return;
                const p = document.createElement('div');
                p.textContent = texte + (etat ? ' ' : '');
                if (etat) { const s = document.createElement('span'); s.className = cls; s.textContent = etat; p.appendChild(s); }
                else if (cls) p.className = cls;
                log.appendChild(p);
                barre.style.transform = `scaleX(${(i + 1) / lignes.length})`;
            }, i * 230));
            setTimeout(terminer, lignes.length * 230 + 450);
            boot.addEventListener('click', terminer);
            document.addEventListener('keydown', terminer, { once: true });
        }
    }

    /* ===== 2. SKYLINE DE NIGHT CITY (dessinée une seule fois) ===== */
    const skyline = $('.cp-skyline');
    if (skyline) {
        let graine = 2077;
        const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
        const W = 1600, H = 420, cols = ['#fcee0a', '#5ef6ff', '#f75049'];
        let svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">`;
        [[0.55, '#160c14', 0.75, 60, 130], [1, '#09060a', 1, 40, 110]].forEach(([haut, fond, opa, lMin, lVar]) => {
            let x = -20, imm = '', fen = '';
            while (x < W) {
                const l = lMin + alea() * lVar, h = (90 + alea() * 300) * haut, y = H - h;
                imm += `<rect x="${x | 0}" y="${y | 0}" width="${l | 0}" height="${h | 0}"/>`;
                if (alea() < 0.25) imm += `<rect x="${(x + l / 2) | 0}" y="${(y - 30) | 0}" width="2" height="30"/>`;
                if (opa === 1) {
                    for (let fy = y + 12; fy < H - 10; fy += 14)
                        for (let fx = x + 6; fx < x + l - 6; fx += 10)
                            if (alea() < 0.07) fen += `<rect x="${fx | 0}" y="${fy | 0}" width="4" height="3" fill="${cols[(alea() * 3) | 0]}" opacity="${(0.35 + alea() * 0.5).toFixed(2)}"/>`;
                    if (alea() < 0.12 && h > 150) fen += `<rect x="${(x + 4) | 0}" y="${(y + 20) | 0}" width="3" height="${(40 + alea() * 60) | 0}" fill="${cols[(alea() * 3) | 0]}" opacity="0.8"/>`;
                }
                x += l + alea() * 8;
            }
            svg += `<g fill="${fond}" opacity="${opa}">${imm}</g>${fen}`;
        });
        skyline.innerHTML = svg + '</svg>';
    }

    /* ===== 3. HORLOGE + SECTION AFFICHÉE dans le menu ===== */
    const hudTime = $('#cpHudTime'), hudSec = $('#cpHudSec');
    const deux = n => String(n).padStart(2, '0');
    const tick = () => { const d = new Date(); if (hudTime) hudTime.textContent = `${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`; };
    tick(); setInterval(tick, 1000);
    if (hudSec) {
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (!e.isIntersecting) return;
            const head = e.target.querySelector('.cp-head');
            const titre = e.target.querySelector('.section-title');
            hudSec.textContent = e.target.id === 'accueil' ? '00 // Accueil'
                : `${head ? head.dataset.num : '09'} // ${titre ? titre.textContent.split(',')[0].slice(0, 22) : ''}`;
        }), { rootMargin: '-45% 0px -50% 0px' });
        $$('#accueil, main section[id]').forEach(s => io.observe(s));
    }

    if (reduce) return;   // tout ce qui suit est animé

    /* ===== 4. PLUIE NÉON (en pause pendant le défilement) ===== */
    const pluie = $('#cpRain');
    if (pluie) {
        const ctx = pluie.getContext('2d');
        const NB = (navigator.hardwareConcurrency || 8) <= 4 ? 60 : 110, IPS = 30;
        let W = 0, H = 0, gouttes = [], raf = null, dernier = 0, defile = false, fin = null;
        const nouvelle = haut => ({ x: Math.random() * W * 1.2, y: haut ? -Math.random() * H : Math.random() * H, v: 9 + Math.random() * 9, l: 10 + Math.random() * 22, c: Math.random() < 0.18 });
        const taille = () => { W = pluie.width = innerWidth; H = pluie.height = innerHeight; gouttes = Array.from({ length: NB }, () => nouvelle(false)); };
        const dessiner = (t = performance.now()) => {
            if (defile || document.hidden) { raf = null; return; }
            raf = requestAnimationFrame(dessiner);
            if (t - dernier < 1000 / IPS - 2) return;
            dernier = t;
            ctx.clearRect(0, 0, W, H);
            for (const coul of [false, true]) {
                ctx.strokeStyle = coul ? 'rgba(94,246,255,0.32)' : 'rgba(200,190,210,0.13)';
                ctx.beginPath();
                for (const g of gouttes) if (g.c === coul) { ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - g.l * 0.18, g.y + g.l); }
                ctx.stroke();
            }
            gouttes.forEach((g, i) => { g.y += g.v; g.x -= g.v * 0.18; if (g.y > H) gouttes[i] = nouvelle(true); });
        };
        addEventListener('resize', taille);
        addEventListener('scroll', () => { defile = true; clearTimeout(fin); fin = setTimeout(() => { defile = false; if (!raf) dessiner(); }, 200); }, { passive: true });
        document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) dessiner(); });
        taille(); dessiner();
    }

    /* ===== 5. FLASH DE GLITCH OCCASIONNEL ===== */
    const barres = $('.cp-glitchbars');
    if (barres) {
        const flash = () => {
            if (!document.hidden) {
                barres.classList.add('on');
                setTimeout(() => barres.classList.remove('on'), 90);
                setTimeout(() => { barres.classList.add('on'); setTimeout(() => barres.classList.remove('on'), 60); }, 160);
            }
            setTimeout(flash, 9000 + Math.random() * 9000);
        };
        setTimeout(flash, 6000);
    }

    /* ===== 6. ACCUEIL : métier qui change + terminal qui se tape ===== */
    const typed = $('.typed');
    if (typed) {
        const phrases = typed.dataset.phrases.split('|');
        let p = 0;
        const type = (text, i = 0) => {
            typed.textContent = text.slice(0, i);
            if (i < text.length) setTimeout(() => type(text, i + 1), 38 + Math.random() * 45);
            else setTimeout(() => erase(text, text.length), 2300);
        };
        const erase = (text, i) => {
            typed.textContent = text.slice(0, i);
            if (i > 0) setTimeout(() => erase(text, i - 1), 18);
            else { p = (p + 1) % phrases.length; setTimeout(() => type(phrases[p]), 350); }
        };
        setTimeout(() => erase(phrases[0], phrases[0].length), 3200);
    }
    const term = $('.term');
    const termBody = $('#term');
    if (term && termBody) {
        const lines = [...termBody.children];
        term.classList.add('is-typing');
        let k = 0;
        const typeCmd = (el, done) => {
            const cmd = el.querySelector('.t-cmd');
            if (!cmd) { done(); return; }
            const text = cmd.textContent;
            cmd.textContent = '';
            let i = 0;
            const t = () => { cmd.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(t, 40 + Math.random() * 45); else setTimeout(done, 220); };
            setTimeout(t, 150);
        };
        const next = () => {
            if (k >= lines.length) { term.classList.remove('is-typing'); return; }
            const el = lines[k++];
            el.classList.add('is-shown');
            if (el.classList.contains('t-line')) typeCmd(el, next); else setTimeout(next, 140);
        };
        setTimeout(next, document.documentElement.classList.contains('cp-noboot') ? 500 : 2200);
    }

    /* ===== 7. APPARITIONS AU DÉFILEMENT ===== */
    const sel = '.timeline li, .job, .skill-group, .project, .ref, .e6-card, .dp, .vm, .lab-shot, .doc, .method li, .news li, .veille-tools, .filters, .lab-block';
    const els = $$(sel);
    els.forEach(el => {
        el.classList.add('reveal');
        const sibs = [...el.parentElement.children].filter(c => c.matches(sel));
        el.style.setProperty('--ri', Math.min(sibs.indexOf(el), 6));
    });
    const revealIO = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
    }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => revealIO.observe(el));
    $$('main .section').forEach(s => revealIO.observe(s));   // déclenche le glitch du titre

    /* ===== 8. CURSEUR VISEUR (souris uniquement) ===== */
    if (!finePointer) return;
    const dot = $('#cpCursorDot'), ring = $('#cpCursorRing'), html = document.documentElement;
    let mx = -100, my = -100, rx = -100, ry = -100, actif = false;
    addEventListener('pointermove', e => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        if (!actif) { actif = true; rx = mx; ry = my; html.classList.add('cursor-on'); requestAnimationFrame(suivre); }
        html.classList.remove('cursor-out');
        html.classList.toggle('cursor-hover', !!e.target.closest('a, button, [role="tab"], [role="option"], input, .chip'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => html.classList.add('cursor-out'));
    addEventListener('pointerdown', () => html.classList.add('cursor-down'));
    addEventListener('pointerup', () => html.classList.remove('cursor-down'));
    function suivre() {
        rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        requestAnimationFrame(suivre);
    }
});
