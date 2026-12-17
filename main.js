// Portfolio Ali Arbaoui · interactions
document.addEventListener('DOMContentLoaded', () => {

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const COMPS = {
        patrimoine: { label: 'Gérer le patrimoine informatique', short: 'Patrimoine' },
        incident:   { label: 'Répondre aux incidents et aux demandes', short: 'Incidents' },
        presence:   { label: 'Développer la présence en ligne', short: 'Présence' },
        projet:     { label: 'Travailler en mode projet', short: 'Projet' },
        service:    { label: 'Mettre à disposition un service informatique', short: 'Service' },
        devpro:     { label: 'Organiser son développement professionnel', short: 'Dév. pro' }
    };
    const smooth = reduceMotion ? 'auto' : 'smooth';

    /* Savoir-faire du bloc 1 du référentiel BTS SIO (codes utilisés dans data-sub) */
    const SUBS = {
        P1: ['patrimoine', 'Recenser et identifier les ressources numériques'],
        P2: ['patrimoine', 'Exploiter des référentiels, normes et standards adoptés par le prestataire informatique'],
        P3: ['patrimoine', 'Mettre en place et vérifier les niveaux d\'habilitation associés à un service'],
        P4: ['patrimoine', 'Vérifier les conditions de la continuité d\'un service informatique'],
        P5: ['patrimoine', 'Gérer des sauvegardes'],
        P6: ['patrimoine', 'Vérifier le respect des règles d\'utilisation des ressources numériques'],
        I1: ['incident', 'Collecter, suivre et orienter des demandes'],
        I2: ['incident', 'Traiter des demandes concernant les services réseau et système, applicatifs'],
        I3: ['incident', 'Traiter des demandes concernant les applications'],
        W1: ['presence', 'Participer à la valorisation de l\'image de l\'organisation sur les médias numériques'],
        W2: ['presence', 'Référencer les services en ligne de l\'organisation et mesurer leur visibilité'],
        W3: ['presence', 'Participer à l\'évolution d\'un site Web exploitant les données de l\'organisation'],
        J1: ['projet', 'Analyser les objectifs et les modalités d\'organisation d\'un projet'],
        J2: ['projet', 'Planifier les activités'],
        J3: ['projet', 'Évaluer les indicateurs de suivi d\'un projet et analyser les écarts'],
        S1: ['service', 'Réaliser les tests d\'intégration et d\'acceptation d\'un service'],
        S2: ['service', 'Déployer un service'],
        S3: ['service', 'Accompagner les utilisateurs dans la mise en place d\'un service'],
        D1: ['devpro', 'Mettre en place son environnement d\'apprentissage personnel'],
        D2: ['devpro', 'Mettre en œuvre des outils et stratégies de veille informationnelle'],
        D3: ['devpro', 'Gérer son identité professionnelle'],
        D4: ['devpro', 'Développer son projet professionnel']
    };
    const COMP_FULL = {
        patrimoine: 'Gérer le patrimoine informatique',
        incident: 'Répondre aux incidents et aux demandes d\'assistance et d\'évolution',
        presence: 'Développer la présence en ligne de l\'organisation',
        projet: 'Travailler en mode projet',
        service: 'Mettre à disposition des utilisateurs un service informatique',
        devpro: 'Organiser son développement professionnel'
    };
    const prep = new URLSearchParams(location.search).has('prep');
    if (prep) { document.body.classList.add('is-prep'); $('#prep-banner').hidden = false; }

    /* ---------- Petit message de confirmation ---------- */
    const toastEl = $('#toast');
    let toastTimer;
    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
    }
    async function copy(text, msg) {
        try { await navigator.clipboard.writeText(text); toast(msg); }
        catch { toast('Copie impossible, sélectionnez le texte à la main'); }
    }

    /* ---------- Menu mobile ---------- */
    const toggle = $('.nav-toggle');
    const menu = $('#nav-menu');
    const closeMenu = () => { toggle.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open'); };
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        menu.classList.toggle('is-open', !open);
    });
    $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));

    /* ---------- Lien actif selon la section visible ---------- */
    const navLinks = $$('a:not(.nav-cta)', menu);
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));

    /* ---------- Barre de progression + bouton retour en haut ---------- */
    const progress = $('.scroll-progress');
    const toTop = $('.to-top');
    const ring = $('.to-top .ring');
    const RING = 2 * Math.PI * 19;
    ring.style.strokeDasharray = RING;
    function onScroll() {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        progress.style.transform = `scaleX(${p})`;
        ring.style.strokeDashoffset = RING * (1 - p);
        toTop.classList.toggle('is-visible', scrollY > innerHeight * 0.8);
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Cartes : numéro, bande "câbles", teinte ---------- */
    const projects = $$('.project');
    const subsOf = p => (p.dataset.sub || '').split(/\s+/).filter(c => SUBS[c]);
    projects.forEach(p => {
        if (p.dataset.sub) p.dataset.comp = [...new Set(subsOf(p).map(c => SUBS[c][0]))]
            .sort((x, y) => Object.keys(COMPS).indexOf(x) - Object.keys(COMPS).indexOf(y)).join(' ');
    });
    projects.forEach((card, i) => {
        const comps = card.dataset.comp.split(/\s+/).filter(Boolean);
        const bar = document.createElement('div');
        bar.className = 'project-cables';
        bar.setAttribute('aria-hidden', 'true');
        comps.forEach(c => {
            const s = document.createElement('span');
            s.style.background = `var(--c-${c})`;
            bar.appendChild(s);
        });
        const num = document.createElement('span');
        num.className = 'project-num';
        num.setAttribute('aria-hidden', 'true');
        num.textContent = '#' + String(i + 1).padStart(2, '0');
        card.prepend(bar, num);
        card.style.setProperty('--card-c', `var(--c-${comps[0]})`);
    });

    /* ---------- Chiffres clés du hero ---------- */
    const covered = Object.keys(COMPS).filter(c => projects.some(p => p.dataset.comp.split(/\s+/).includes(c)));
    const stats = {
        projects: projects.length,
        comps: covered.length,
        e6: projects.filter(p => p.dataset.ctx.split(/\s+/).includes('e6')).length,
        news: $$('#news li').length
    };
    $$('[data-stat]').forEach(dd => {
        const key = dd.dataset.stat;
        const target = stats[key];
        const suffix = key === 'comps' ? '/6' : '';
        if (reduceMotion) { dd.textContent = target + suffix; return; }
        const start = performance.now() + 900;
        const step = now => {
            const t = Math.min(Math.max((now - start) / 900, 0), 1);
            dd.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });

    /* ---------- Entrée du hero ---------- */
    requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));

    /* ---------- Filtres combinés ---------- */
    const state = { ctx: 'all', comp: 'all' };
    const countEl = $('#count');
    const emptyEl = $('#empty');

    function applyFilters() {
        let visible = 0;
        projects.forEach(card => {
            const ctx = card.dataset.ctx.toLowerCase().split(/\s+/);
            const comp = card.dataset.comp.toLowerCase().split(/\s+/);
            const show = (state.ctx === 'all' || ctx.includes(state.ctx))
                      && (state.comp === 'all' || comp.includes(state.comp));
            card.hidden = !show;
            if (show) visible++;
        });
        countEl.textContent = visible;
        countEl.nextSibling.textContent = visible > 1 ? ' réalisations' : ' réalisation';
        emptyEl.hidden = visible !== 0;
    }
    function setFilter(group, value) {
        state[group] = value;
        $$(`.chips[data-filter="${group}"] .chip`).forEach(chip => {
            const on = chip.dataset.value === value;
            chip.classList.toggle('is-active', on);
            chip.setAttribute('aria-pressed', String(on));
        });
        applyFilters();
    }
    $$('.chips[data-filter]').forEach(group => {
        group.addEventListener('click', e => {
            const chip = e.target.closest('.chip');
            if (chip) setFilter(group.dataset.filter, chip.dataset.value);
        });
    });
    $('#reset-filters').addEventListener('click', () => { setFilter('ctx', 'all'); setFilter('comp', 'all'); });
    applyFilters();

    const goTo = el => el.scrollIntoView({ behavior: smooth, block: 'start' });
    function showComp(comp) {
        setFilter('ctx', 'all');
        setFilter('comp', comp);
        goTo($('#realisations'));
    }

    /* ---------- Référentiel : compétences détaillées (générées) ---------- */
    const esc = t => t.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    /* La section Référentiel affiche le programme officiel (HTML statique) : ce bloc ne s'exécute que si les anciennes tuiles existent */
    const tiles = $('#ref-tiles');
    if (tiles) {
    tiles.innerHTML = Object.keys(COMPS).map(k => {
        const inComp = projects.filter(p => p.dataset.comp.split(/\s+/).includes(k));
        const subs = Object.entries(SUBS).filter(([, v]) => v[0] === k);
        const coveredSubs = subs.filter(([code]) => projects.some(p => subsOf(p).includes(code)));
        const items = subs.map(([code, [, label]]) => {
            const proofs = projects.filter(p => subsOf(p).includes(code));
            const links = proofs.map(p => `<button data-open="${p.dataset.id}">${esc(p.querySelector('h3').textContent)}</button>`).join('');
            return `<li class="${proofs.length ? 'is-covered' : 'is-missing'}" id="sf-${code}">
                <span class="sf-code">${code}</span>
                <div><p>${label}</p>${proofs.length ? `<div class="sf-proofs">${links}</div>` : '<p class="sf-todo">Aucune réalisation pour l\'instant</p>'}</div>
            </li>`;
        }).join('');
        return `<article class="ref" style="--rc: var(--c-${k})">
            <button class="ref-head" data-comp="${k}">
                <i class="cable"></i>
                <span class="ref-name">${COMP_FULL[k]}</span>
                <span class="ref-count">${inComp.length} réalisation${inComp.length > 1 ? 's' : ''}<span class="ref-sf"> · ${coveredSubs.length}/${subs.length} savoir-faire</span></span>
            </button>
            <ul class="ref-subs">${items}</ul>
        </article>`;
    }).join('');
    $$('.ref-head', tiles).forEach(btn => btn.addEventListener('click', () => showComp(btn.dataset.comp)));
    $$('[data-open]', tiles).forEach(b => b.addEventListener('click', () => openProject(cardById(b.dataset.open))));

    /* ---------- Référentiel : matrice de couverture ---------- */
    const table = $('.matrix');
    const keys = Object.keys(COMPS);
    table.tHead.innerHTML = '<tr><th scope="col">Réalisation</th>' + keys.map(k =>
        `<th scope="col" style="--mc: var(--c-${k})"><button data-comp="${k}" title="${COMPS[k].label}"><i class="c c-${k}"></i>${COMPS[k].short}</button></th>`
    ).join('') + '</tr>';
    table.tBodies[0].innerHTML = projects.map(p => {
        const has = p.dataset.comp.split(/\s+/);
        return `<tr><th scope="row"><button data-open="${p.dataset.id}">${p.querySelector('h3').textContent}</button><span>${p.querySelector('.project-ctx').textContent}</span></th>` +
            keys.map(k => has.includes(k)
                ? `<td style="--mc: var(--c-${k})"><span class="dot" role="img" aria-label="oui"></span></td>`
                : '<td><span class="sr-only">non</span></td>').join('') + '</tr>';
    }).join('');
    table.tFoot.innerHTML = '<tr><th scope="row">Total</th>' + keys.map(k =>
        `<td style="--mc: var(--c-${k})">${projects.filter(p => p.dataset.comp.split(/\s+/).includes(k)).length}</td>`
    ).join('') + '</tr>';
    $$('thead button', table).forEach(b => b.addEventListener('click', () => showComp(b.dataset.comp)));
    $$('[data-open]', table).forEach(b => b.addEventListener('click', () => openProject(cardById(b.dataset.open))));

    $$('[data-view-mode]').forEach(btn => btn.addEventListener('click', () => {
        const matrix = btn.dataset.viewMode === 'matrix';
        $('#ref-tiles').hidden = matrix;
        $('#ref-matrix').hidden = !matrix;
        $$('[data-view-mode]').forEach(b => {
            const on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', String(on));
        });
    }));
    }

    /* ---------- Épreuve E6 (générée à partir des réalisations marquées e6) ---------- */
    const e6 = projects.filter(p => p.dataset.ctx.split(/\s+/).includes('e6'));
    const e6List = $('#e6-list');
    /* La section E6 est facultative : si #e6-list n'existe pas dans la page, on passe */
    if (e6List) {
    e6List.innerHTML = e6.map((p, i) => {
        const res = p.querySelector('.details .doc-links');
        return `<article class="e6-card" style="--card-c: ${p.style.getPropertyValue('--card-c')}">
            <div class="e6-num">Réalisation ${i + 1}</div>
            <div class="e6-main">
                <p class="project-ctx">${p.dataset.period || ''} · ${p.querySelector('.project-ctx').textContent}</p>
                <h3>${p.querySelector('h3').textContent}</h3>
                <p>${p.querySelector('p:not(.project-ctx)').textContent}</p>
                ${p.querySelector('.tools') ? p.querySelector('.tools').outerHTML : ''}
                <p class="e6-sf">${subsOf(p).map(c => `<span class="sf-code" title="${SUBS[c][1]}">${c}</span>`).join('')}</p>
            </div>
            <div class="e6-side">
                <h4>Documents et ressources</h4>
                ${res ? res.outerHTML : '<p class="sf-todo">À ajouter</p>'}
                <button class="btn btn-ghost btn-sm" data-open="${p.dataset.id}">Ouvrir la fiche complète</button>
            </div>
        </article>`;
    }).join('') + (prep && e6.length < 2
        ? '<div class="e6-missing">L\'épreuve E6 s\'appuie sur deux réalisations professionnelles. Ajoutez « e6 » au data-ctx de votre seconde réalisation.</div>' : '');
    $$('[data-open]', e6List).forEach(b => b.addEventListener('click', () => openProject(cardById(b.dataset.open))));
    }

    /* ---------- Fenêtre de détail (avec lien direct et navigation) ---------- */
    const dialog = $('#project-dialog');
    const mTitle = $('#modal-title'), mCtx = $('#modal-ctx'), mMeta = $('#modal-meta'), mBody = $('#modal-body');
    const prevBtn = $('#modal-prev'), nextBtn = $('#modal-next');
    let current = null;
    let lastFocus = null;
    const cardById = id => $(`.project[data-id="${id}"]`);

    function openProject(card) {
        if (!card) return;
        if (!dialog.open) lastFocus = document.activeElement;
        current = card;
        mTitle.textContent = card.querySelector('h3').textContent;
        mCtx.textContent = card.querySelector('.project-ctx').textContent;
        dialog.style.setProperty('--card-c', card.style.getPropertyValue('--card-c'));
        const tools = card.querySelector('.tools') ? card.querySelector('.tools').outerHTML : '—';
        const bySub = {};
        subsOf(card).forEach(code => { (bySub[SUBS[code][0]] ||= []).push(code); });
        const compsHtml = Object.keys(COMPS).filter(k => bySub[k]).map(k => `
            <li style="--mc: var(--c-${k})"><span class="mc-name"><i class="c c-${k}"></i>${COMP_FULL[k]}</span>
            <ul>${bySub[k].map(code => `<li><span class="sf-code">${code}</span>${SUBS[code][1]}</li>`).join('')}</ul></li>`).join('');
        mMeta.innerHTML = `
            <div><dt>Période</dt><dd>${card.dataset.period || '—'}</dd></div>
            <div><dt>Cadre</dt><dd>${card.querySelector('.project-ctx').textContent}</dd></div>
            <div class="meta-wide"><dt>Environnement technologique</dt><dd>${tools}</dd></div>`;
        const summary = card.querySelector('p:not(.project-ctx)').outerHTML;
        mBody.innerHTML = summary + card.querySelector('.details').innerHTML +
            (compsHtml ? `<h4>Compétences et savoir-faire mobilisés</h4><ul class="modal-comps">${compsHtml}</ul>` : '');
        $$('.close-and-go', mBody).forEach(a => a.addEventListener('click', e => {
            e.preventDefault();
            dialog.close();
            goTo($(a.getAttribute('href')));
        }));
        const i = projects.indexOf(card);
        const prev = projects[(i - 1 + projects.length) % projects.length];
        const next = projects[(i + 1) % projects.length];
        prevBtn.querySelector('.modal-nav-label').textContent = prev.querySelector('h3').textContent;
        nextBtn.querySelector('.modal-nav-label').textContent = next.querySelector('h3').textContent;
        prevBtn.onclick = () => openProject(prev);
        nextBtn.onclick = () => openProject(next);
        history.replaceState(null, '', '#projet-' + card.dataset.id);
        mBody.scrollTop = 0;
        if (!dialog.open) dialog.showModal();
    }
    $('#modal-copy').addEventListener('click', () => copy(location.href, 'Lien du projet copié'));
    dialog.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' && e.target.tagName !== 'INPUT') nextBtn.click();
        if (e.key === 'ArrowLeft' && e.target.tagName !== 'INPUT') prevBtn.click();
    });
    projects.forEach(card => card.querySelector('.project-open').addEventListener('click', () => openProject(card)));

    /* Liens du schéma et des compétences : défile jusqu'à la carte et l'ouvre */
    $$('[data-project]').forEach(link => {
        link.addEventListener('click', e => {
            const card = cardById(link.dataset.project);
            if (!card) return;
            e.preventDefault();
            setFilter('ctx', 'all');
            setFilter('comp', 'all');
            card.scrollIntoView({ behavior: smooth, block: 'center' });
            card.classList.add('is-highlight');
            setTimeout(() => card.classList.remove('is-highlight'), 1800);
            setTimeout(() => openProject(card), 450);
        });
    });

    /* ---------- Visionneuse PDF ---------- */
    const viewer = $('#viewer');
    const vFrame = $('#viewer-iframe'), vTitle = $('#viewer-title'), vDl = $('#viewer-dl');
    const vLoading = $('.viewer-loading', viewer);
    function openDoc(file, title) {
        lastFocus = document.activeElement;
        vTitle.textContent = title || file;
        vDl.href = file;
        vLoading.hidden = false;
        vFrame.src = file;
        viewer.showModal();
    }
    $$('[data-view]').forEach(btn => btn.addEventListener('click', () => openDoc(btn.dataset.view, btn.dataset.title)));
    vFrame.addEventListener('load', () => { vLoading.hidden = true; });
    $('#viewer-full').addEventListener('click', () => {
        const box = $('.viewer-frame', viewer);
        if (box.requestFullscreen) box.requestFullscreen();
        else window.open(vFrame.src, '_blank');
    });

    /* Fermeture commune des fenêtres */
    [dialog, viewer].forEach(d => {
        $('.modal-close', d).addEventListener('click', () => d.close());
        d.addEventListener('click', e => { if (e.target === d) d.close(); });
        d.addEventListener('close', () => {
            if (d === viewer) vFrame.src = 'about:blank';
            if (d === dialog) history.replaceState(null, '', location.pathname + location.search);
            if (lastFocus) lastFocus.focus();
        });
    });

    /* Ouvre directement un projet si l'adresse contient #projet-xxx */
    const fromHash = location.hash.match(/^#projet-(.+)$/);
    if (fromHash && cardById(fromHash[1])) {
        cardById(fromHash[1]).scrollIntoView({ block: 'center' });
        setTimeout(() => openProject(cardById(fromHash[1])), 300);
    }

    /* ---------- Onglets de veille ---------- */
    const tabs = $$('[role="tab"]');
    function selectTab(tab, focus = true) {
        tabs.forEach(t => {
            const on = t === tab;
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
            document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
        if (focus) tab.focus();
    }
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => selectTab(tab));
        tab.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length]);
            if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length]);
        });
    });

    /* ---------- Fil d'actualité : filtre + "voir tout" ---------- */
    const NEWS_PREVIEW = 5;
    const news = $$('#news li');
    const moreBtn = $('#news-more');
    const newsState = { topic: 'all', expanded: false };
    function renderNews() {
        const matching = news.filter(li => newsState.topic === 'all' || li.dataset.topic === newsState.topic);
        news.forEach(li => { li.hidden = true; });
        matching.forEach((li, i) => { li.hidden = !newsState.expanded && i >= NEWS_PREVIEW; });
        moreBtn.hidden = matching.length <= NEWS_PREVIEW;
        moreBtn.textContent = newsState.expanded ? 'Réduire' : `Voir toutes les actualités (${matching.length})`;
        moreBtn.setAttribute('aria-expanded', String(newsState.expanded));
    }
    $('[data-news-filter]').addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        newsState.topic = chip.dataset.value;
        $$('.chip', chip.parentElement).forEach(c => {
            c.classList.toggle('is-active', c === chip);
            c.setAttribute('aria-pressed', String(c === chip));
        });
        renderNews();
    });
    moreBtn.addEventListener('click', () => { newsState.expanded = !newsState.expanded; renderNews(); });
    renderNews();

    /* ---------- Contact : copier l'e-mail ---------- */
    const mail = $('#mail-link').getAttribute('href').replace('mailto:', '');
    $('#copy-mail').addEventListener('click', () => copy(mail, `Adresse copiée : ${mail}`));

    /* ---------- Palette de commandes (Ctrl + K) ---------- */
    const cmdk = $('#cmdk'), q = $('#cmdk-q'), list = $('#cmdk-list');
    const commands = [
        ...$$('main section[id]').map(s => ({
            group: 'Sections', label: s.querySelector('.section-title')?.textContent || s.id, hint: s.querySelector('.path')?.textContent || '',
            keywords: s.textContent,
            run: () => goTo(s)
        })),
        ...projects.map(p => ({
            group: 'Réalisations', label: p.querySelector('h3').textContent, hint: p.querySelector('.project-ctx').textContent,
            color: p.style.getPropertyValue('--card-c'),
            keywords: p.textContent,
            run: () => { goTo($('#realisations')); setTimeout(() => openProject(p), 350); }
        })),
        ...Object.keys(COMPS).map(k => ({
            group: 'Compétences', label: COMPS[k].label, hint: 'Filtrer les réalisations', color: `var(--c-${k})`,
            run: () => showComp(k)
        })),
        ...Object.entries(SUBS).map(([code, [k, label]]) => ({
            group: 'Savoir-faire', label: `${code} · ${label}`, hint: COMPS[k].short, color: `var(--c-${k})`,
            run: () => {
                const el = $(`#sf-${code}`);
                if (!el) { goTo($('#referentiel')); return; }
                el.scrollIntoView({ behavior: smooth, block: 'center' });
                el.classList.add('is-flash');
                setTimeout(() => el.classList.remove('is-flash'), 1600);
            }
        })),
        ...$$('.doc').map(d => {
            const view = d.querySelector('[data-view]');
            const dl = d.querySelector('[download]');
            return {
                group: 'Documents', label: d.querySelector('h3').textContent, hint: view ? 'Aperçu' : 'Télécharger',
                keywords: (view?.dataset.view || dl?.getAttribute('href') || '') + (/curriculum/i.test(d.textContent) ? ' cv' : ''),
                run: () => view ? openDoc(view.dataset.view, view.dataset.title) : dl.click()
            };
        }),
        { group: 'Veille', label: 'Ordinateur quantique et RSA', hint: 'Sujet de veille', run: () => { selectTab(tabs[0], false); goTo($('#veille')); } },
        { group: 'Veille', label: 'Rançongiciels', hint: 'Sujet de veille', run: () => { selectTab(tabs[1], false); goTo($('#veille')); } },
        { group: 'Actions', label: 'Copier mon adresse e-mail', hint: mail, run: () => copy(mail, `Adresse copiée : ${mail}`) },
        { group: 'Actions', label: 'Ouvrir LinkedIn', hint: 'linkedin.com', run: () => open('https://www.linkedin.com/in/ali-arbaoui-6868a738a/', '_blank', 'noopener') },
        { group: 'Actions', label: 'Ouvrir GitHub', hint: 'github.com/Alisuport', run: () => open('https://github.com/Alisuport', '_blank', 'noopener') }
    ];
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    let results = [], active = 0;

    function renderCmdk() {
        const terms = norm(q.value).split(/\s+/).filter(Boolean);
        results = commands.filter(c => terms.every(t => norm(c.label + ' ' + c.hint + ' ' + c.group + ' ' + (c.keywords || '')).includes(t)));
        active = 0;
        if (!results.length) {
            list.innerHTML = '<li class="cmdk-empty">Aucun résultat. Essayez « dhcp », « cv » ou « veille ».</li>';
            return;
        }
        let html = '', lastGroup = '';
        results.forEach((c, i) => {
            if (c.group !== lastGroup) { html += `<li class="cmdk-group" role="presentation">${c.group}</li>`; lastGroup = c.group; }
            html += `<li role="option" id="cmd-${i}" data-i="${i}" aria-selected="${i === 0}" style="--oc: ${c.color || 'var(--muted)'}">
                <i class="cmdk-dot"></i><span class="cmdk-label">${c.label}</span><span class="cmdk-hint">${c.hint}</span></li>`;
        });
        list.innerHTML = html;
        q.setAttribute('aria-activedescendant', 'cmd-0');
    }
    function setActive(i) {
        active = (i + results.length) % results.length;
        $$('[role="option"]', list).forEach(o => o.setAttribute('aria-selected', String(+o.dataset.i === active)));
        const el = $(`#cmd-${active}`);
        q.setAttribute('aria-activedescendant', `cmd-${active}`);
        el?.scrollIntoView({ block: 'nearest' });
    }
    function runCmd(i) {
        const c = results[i];
        if (!c) return;
        cmdk.close();
        setTimeout(c.run, 60);
    }
    function openCmdk() {
        closeMenu();
        if (dialog.open) dialog.close();
        q.value = '';
        renderCmdk();
        cmdk.showModal();
        q.focus();
    }
    q.addEventListener('input', renderCmdk);
    q.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
        if (e.key === 'Enter') { e.preventDefault(); runCmd(active); }
    });
    list.addEventListener('click', e => {
        const opt = e.target.closest('[role="option"]');
        if (opt) runCmd(+opt.dataset.i);
    });
    list.addEventListener('pointermove', e => {
        const opt = e.target.closest('[role="option"]');
        if (opt && +opt.dataset.i !== active) setActive(+opt.dataset.i);
    });
    cmdk.addEventListener('click', e => { if (e.target === cmdk) cmdk.close(); });
    $('.cmdk-trigger').addEventListener('click', openCmdk);
    addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            cmdk.open ? cmdk.close() : openCmdk();
        }
        if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) {
            e.preventDefault();
            openCmdk();
        }
    });
    if (/Mac|iPhone|iPad/.test(navigator.platform)) $('.cmdk-trigger kbd').textContent = '⌘ K';
    /* ---------- Lumière qui suit la souris sur les blocs ---------- */
    function setupSpot() {
        if (!matchMedia('(hover: hover)').matches) return;
        $$('.project, .ref, .skill-group, .vm, .doc, .veille-tools, .stats > div, .e6-card').forEach(el => {
            el.classList.add('spot');
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                el.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        });
    }

    // setupSpot(); // lumière qui suit la souris : retirée (thème sobre)
});