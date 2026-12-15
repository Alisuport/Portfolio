// Portfolio Ali Arbaoui · effets visuels (fond réseau, textes, trafic, inclinaison)
// Tout est désactivé si le système demande de réduire les animations.
document.addEventListener('DOMContentLoaded', () => {

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const CABLES = ['#f2953f', '#45c97e', '#5ea8ff', '#c9905f', '#9b8cff', '#ea6fae'];

    /* =====================================================
       1. FOND : un réseau vivant (nœuds, liens, paquets)
       ===================================================== */
    const canvas = $('#netbg');
    const ctx = canvas.getContext('2d');
    const LABELS = ['10.0.0.1', '192.168.10.254', ':443', ':53 dns', 'ssh :22', ':3389', 'dhcp :67', 'ldap :389', '172.16.0.0/12', 'gw', 'vlan 10', 'icmp', 'ad.local', 'tcp/ip', 'https', ':88 kerberos'];
    let W, H, dpr, nodes = [], packets = [], mouse = { x: -9999, y: -9999, on: false };
    let running = true, lastSpawn = 0;

    function resize() {
        dpr = Math.min(devicePixelRatio || 1, 1.5);
        W = innerWidth; H = innerHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.min(78, Math.max(26, (W * H) / 21000)));
        nodes = Array.from({ length: count }, (_, i) => ({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
            kind: Math.random() < .22 ? 'server' : 'host',
            label: Math.random() < .2 ? LABELS[i % LABELS.length] : null,
            color: CABLES[i % CABLES.length],
            pulse: 0
        }));
        packets = [];
    }

    const LINK = 150;
    function neighbors(n) {
        return nodes.filter(m => m !== n && Math.hypot(m.x - n.x, m.y - n.y) < LINK);
    }
    function spawnPacket(from) {
        const a = from || nodes[(Math.random() * nodes.length) | 0];
        const nb = neighbors(a);
        if (!nb.length) return;
        const b = nb[(Math.random() * nb.length) | 0];
        packets.push({ a, b, t: 0, speed: .008 + Math.random() * .012, color: a.color, hops: 2 + ((Math.random() * 3) | 0) });
    }

    function draw(now) {
        ctx.clearRect(0, 0, W, H);

        // déplacement très lent + légère attraction vers le curseur
        for (const n of nodes) {
            n.x += n.vx; n.y += n.vy;
            if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
            if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
            if (mouse.on) {
                const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
                if (d < 200) { n.x += (mouse.x - n.x) * .0016; n.y += (mouse.y - n.y) * .0016; }
            }
            n.pulse *= .94;
        }

        // liens entre nœuds proches
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < LINK) {
                    ctx.strokeStyle = `rgba(140,170,190,${(1 - d / LINK) * .14})`;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            // le curseur se comporte comme un poste qui rejoint le réseau
            if (mouse.on) {
                const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
                if (d < 190) {
                    ctx.strokeStyle = `rgba(242,149,63,${(1 - d / 190) * .35})`;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                }
            }
        }

        // nœuds : serveurs en carré, postes en rond
        for (const n of nodes) {
            const glow = n.pulse;
            ctx.fillStyle = glow > .05 ? n.color : 'rgba(160,185,200,.35)';
            if (glow > .05) { ctx.shadowColor = n.color; ctx.shadowBlur = 12 * glow; }
            if (n.kind === 'server') ctx.fillRect(n.x - 3, n.y - 3, 6, 6);
            else { ctx.beginPath(); ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2); ctx.fill(); }
            ctx.shadowBlur = 0;
            if (n.label) {
                ctx.font = '10px "IBM Plex Mono", monospace';
                ctx.fillStyle = `rgba(140,160,175,${.22 + glow * .5})`;
                ctx.fillText(n.label, n.x + 7, n.y - 6);
            }
        }

        // paquets qui voyagent de nœud en nœud
        if (now - lastSpawn > 260 && packets.length < 26) { spawnPacket(); lastSpawn = now; }
        for (let i = packets.length - 1; i >= 0; i--) {
            const p = packets[i];
            p.t += p.speed;
            const x = p.a.x + (p.b.x - p.a.x) * p.t;
            const y = p.a.y + (p.b.y - p.a.y) * p.t;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            // traînée
            const tx = p.a.x + (p.b.x - p.a.x) * Math.max(0, p.t - .18);
            const ty = p.a.y + (p.b.y - p.a.y) * Math.max(0, p.t - .18);
            const g = ctx.createLinearGradient(tx, ty, x, y);
            g.addColorStop(0, 'transparent'); g.addColorStop(1, p.color);
            ctx.strokeStyle = g; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
            ctx.lineWidth = 1;
            if (p.t >= 1) {
                p.b.pulse = 1;
                packets.splice(i, 1);
                if (p.hops > 0) {
                    const nb = neighbors(p.b).filter(m => m !== p.a);
                    if (nb.length) packets.push({ a: p.b, b: nb[(Math.random() * nb.length) | 0], t: 0, speed: p.speed, color: p.color, hops: p.hops - 1 });
                }
            }
        }

        // halo doux autour du curseur
        if (mouse.on) {
            const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
            g.addColorStop(0, 'rgba(242,149,63,.07)'); g.addColorStop(1, 'transparent');
            ctx.fillStyle = g; ctx.fillRect(mouse.x - 220, mouse.y - 220, 440, 440);
        }

        if (running) requestAnimationFrame(draw);
    }

    resize();
    addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
    if (reduce) {
        draw(0); running = false; // une image fixe, sans mouvement
    } else {
        addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });
        document.addEventListener('pointerleave', () => { mouse.on = false; });
        addEventListener('click', e => { // un clic émet une rafale de paquets depuis le nœud le plus proche
            let best = null, bd = 1e9;
            nodes.forEach(n => { const d = Math.hypot(n.x - e.clientX, n.y - e.clientY); if (d < bd) { bd = d; best = n; } });
            if (best && bd < 160) { best.pulse = 1; for (let k = 0; k < 4; k++) spawnPacket(best); }
        });
        document.addEventListener('visibilitychange', () => {
            running = !document.hidden;
            if (running) requestAnimationFrame(draw);
        });
        requestAnimationFrame(draw);
    }

    if (reduce) return; // les effets suivants sont tous des animations

    /* =====================================================
       2. TEXTES : déchiffrement façon terminal
       ===================================================== */
    const GLYPHS = '01<>/\\#$%&*+=?ABCDEF{}[]';
    function decrypt(el, duration = 750) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const parts = [];
        while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) parts.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
        const start = performance.now();
        el.classList.add('is-decrypting');
        const frame = now => {
            const t = Math.min((now - start) / duration, 1);
            parts.forEach(({ node, text }) => {
                const done = Math.floor(text.length * t);
                node.nodeValue = text.slice(0, done) + text.slice(done).replace(/\S/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
            });
            if (t < 1) requestAnimationFrame(frame);
            else { parts.forEach(({ node, text }) => { node.nodeValue = text; }); el.classList.remove('is-decrypting'); }
        };
        requestAnimationFrame(frame);
    }

    // Le nom se déchiffre au chargement
    setTimeout(() => decrypt($('.hero-name'), 900), 150);

    // Titres de section et chemins ~/xxx quand ils arrivent à l'écran
    const typePath = el => {
        const text = el.textContent;
        el.textContent = '';
        let i = 0;
        const tick = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 28); };
        tick();
    };
    const titleIO = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        titleIO.unobserve(en.target);
        const path = en.target.querySelector('.path');
        const title = en.target.querySelector('.section-title');
        if (path) typePath(path);
        if (title) setTimeout(() => decrypt(title, 650), 120);
    }), { threshold: .25 });
    $$('main .section').forEach(s => titleIO.observe(s));

    /* =====================================================
       3. TERMINAL DU HERO : plusieurs commandes en boucle
       ===================================================== */
    const typed = $('.typed');
    if (typed) {
        const phrases = typed.dataset.phrases.split('|');
        let p = 0;
        typed.textContent = '';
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
        setTimeout(() => type(phrases[0]), 900);
    }

    /* =====================================================
       4. TERMINAL DE PRÉSENTATION : les commandes se tapent
       ===================================================== */
    const term = $('#term');
    if (term) {
        const lines = [...term.children];
        term.classList.add('is-typing');
        let k = 0;
        const typeCmd = (el, done) => {
            const cmd = el.querySelector('.t-cmd');
            if (!cmd) { done(); return; }
            const text = cmd.textContent;
            cmd.textContent = '';
            let i = 0;
            const tick = () => {
                cmd.textContent = text.slice(0, ++i);
                if (i < text.length) setTimeout(tick, 45 + Math.random() * 55);
                else setTimeout(done, 260);
            };
            setTimeout(tick, 200);
        };
        const next = () => {
            if (k >= lines.length) { term.classList.remove('is-typing'); return; }
            const el = lines[k++];
            el.classList.add('is-shown');
            if (el.classList.contains('t-line')) typeCmd(el, next);
            else setTimeout(next, 180);
        };
        setTimeout(next, 900);
    }

    /* =====================================================
       5. APPARITION AU DÉFILEMENT, décalée par groupe
       ===================================================== */
    const revealSel = '.timeline li, .job, .skill-group, .project, .ref, .e6-card, .dp, .vm, .lab-shot, .doc, .method li, .news li, .veille-tools, .filters';
    const revealEls = $$(revealSel);
    revealEls.forEach(el => {
        el.classList.add('reveal');
        const sibs = [...el.parentElement.children].filter(c => c.matches(revealSel));
        el.style.setProperty('--ri', Math.min(sibs.indexOf(el), 8));
    });
    const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealIO.observe(el));

    /* Durée de la session, façon "uptime" */
    const up = $('#uptime');
    const t0 = Date.now();
    setInterval(() => {
        const s = Math.floor((Date.now() - t0) / 1000);
        up.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);

    if (!finePointer) return;

    /* =====================================================
       6. INCLINAISON 3D des cartes + boutons aimantés
       ===================================================== */
    $$('.project, .e6-card, .dp, .job').forEach(card => {
        card.classList.add('tilt');
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - .5;
            const py = (e.clientY - r.top) / r.height - .5;
            card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
            card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
        });
        card.addEventListener('pointerleave', () => {
            card.style.setProperty('--ry', '0deg');
            card.style.setProperty('--rx', '0deg');
        });
    });

    $$('.btn-primary, .nav-cta').forEach(btn => {
        btn.classList.add('magnet');
        btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            btn.style.setProperty('--mx2', ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px');
            btn.style.setProperty('--my2', ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px');
        });
        btn.addEventListener('pointerleave', () => {
            btn.style.setProperty('--mx2', '0px');
            btn.style.setProperty('--my2', '0px');
        });
    });

});
