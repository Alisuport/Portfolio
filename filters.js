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
        vms: $$('.vm').length,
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

    /* ---------- Entrée du hero : commande tapée puis paquet ---------- */
    requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));
    const typed = $('.typed');
    const packet = $('.packet');
    if (typed && !reduceMotion) {
        const text = typed.dataset.text;
        typed.textContent = '';
        let i = 0;
        const tick = () => {
            typed.textContent = text.slice(0, ++i);
            if (i < text.length) setTimeout(tick, 40 + Math.random() * 40);
        };
        setTimeout(tick, 700);
    }
    if (packet && !reduceMotion) {
        setTimeout(() => packet.classList.add('is-running'), 1600);
        setTimeout(() => packet.classList.remove('is-running'), 4300);
    }

    /* ---------- Lumière qui suit la souris sur les blocs ---------- */
    if (matchMedia('(hover: hover)').matches) {
        $$('.project, .ref, .skill-group, .vm, .doc, .veille-tools, .stats > div').forEach(el => {
            el.classList.add('spot');
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                el.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        });
    }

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

    /* ---------- Référentiel : tuiles ---------- */
    $$('.ref').forEach(btn => {
        const comp = btn.dataset.comp;
        const n = projects.filter(p => p.dataset.comp.split(/\s+/).includes(comp)).length;
        btn.querySelector('.ref-count').textContent = n === 0 ? 'Aucune réalisation pour l\'instant'
            : n === 1 ? '1 réalisation' : `${n} réalisations`;
        btn.addEventListener('click', () => showComp(comp));
    });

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

    /* ---------- Fenêtre de détail (avec lien direct et navigation) ---------- */
    const dialog = $('#project-dialog');
    const mTitle = $('#modal-title'), mCtx = $('#modal-ctx'), mComp = $('#modal-comp'), mBody = $('#modal-body');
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
        mComp.innerHTML = card.dataset.comp.split(/\s+/).filter(Boolean)
            .map(c => `<span><i class="c c-${c}"></i>${COMPS[c] ? COMPS[c].label : c}</span>`).join('');
        const summary = card.querySelector('p:not(.project-ctx)').outerHTML;
        const tools = card.querySelector('.tools') ? card.querySelector('.tools').outerHTML : '';
        mBody.innerHTML = summary + tools + card.querySelector('.details').innerHTML;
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
            group: 'Sections', label: s.querySelector('.section-title').textContent, hint: s.querySelector('.path')?.textContent || '',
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
        ...$$('.doc').map(d => {
            const view = d.querySelector('[data-view]');
            const dl = d.querySelector('[download]');
            return {
                group: 'Documents', label: d.querySelector('h3').textContent, hint: view ? 'Aperçu' : 'Télécharger',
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
});
