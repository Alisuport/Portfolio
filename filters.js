// filters.js — gestion des filtres de la section #missions (Réalisations Professionnelles)
window.missionFilters = { ctx: 'all', comp: 'all' };

function filterMissions(type, value, btnEl) {
    var groupClass = type === 'ctx' ? '.ctx-btn' : '.comp-btn';

    var groupBtns = document.querySelectorAll(groupClass);
    for (var i = 0; i < groupBtns.length; i++) {
        groupBtns[i].classList.remove('active');
    }
    btnEl.classList.add('active');

    window.missionFilters[type] = value.toLowerCase();

    var items = document.querySelectorAll('.project-item');
    for (var j = 0; j < items.length; j++) {
        var item = items[j];
        var segments   = (item.dataset.segment || '').toLowerCase().split(' ');
        var categories = (item.dataset.categories || '').toLowerCase().split(' ');

        var ctxOk  = window.missionFilters.ctx  === 'all' || segments.indexOf(window.missionFilters.ctx) > -1;
        var compOk = window.missionFilters.comp === 'all' || categories.indexOf(window.missionFilters.comp) > -1;

        item.style.display = (ctxOk && compOk) ? '' : 'none';
    }
}
const activeFilters = {
    ctx: new Set(),   // Professionnel, École, Personnel, E6
    comp: new Set()   // Patrimoine, Incidents, Présence en ligne, Projet, Service
};

function filterMissions(group, value, btn) {
    const key = value.toLowerCase();
    const selected = activeFilters[group];
    const buttons = document.querySelectorAll('.' + group + '-btn');
    const allBtn = buttons[0]; // premier bouton du groupe : "Tous" / "Tout"

    if (key === 'all') {
        selected.clear();
        buttons.forEach(b => b.classList.remove('active'));
        allBtn.classList.add('active');
    } else {
        if (selected.has(key)) {
            selected.delete(key);
            btn.classList.remove('active');
        } else {
            selected.add(key);
            btn.classList.add('active');
        }
        allBtn.classList.toggle('active', selected.size === 0);
    }

    applyFilters();
}

function applyFilters() {
    const cards = document.querySelectorAll('.m-card-new');
    let visibles = 0;

    cards.forEach(card => {
        const segments = (card.dataset.segment || '').toLowerCase().split(/\s+/);
        const categories = (card.dataset.categories || '').toLowerCase().split(/\s+/);

        const okCtx = activeFilters.ctx.size === 0 ||
            [...activeFilters.ctx].some(v => segments.includes(v));
        const okComp = activeFilters.comp.size === 0 ||
            [...activeFilters.comp].some(v => categories.includes(v));

        const show = okCtx && okComp;
        card.style.display = show ? '' : 'none';
        if (show) visibles++;
    });

    // Message si aucune réalisation ne correspond
    const grid = document.querySelector('.mission-grid-flex');
    let msg = document.getElementById('no-result');
    if (!msg && grid) {
        msg = document.createElement('p');
        msg.id = 'no-result';
        msg.textContent = 'Aucune réalisation ne correspond à ces filtres.';
        msg.style.gridColumn = '1 / -1';
        msg.style.textAlign = 'center';
        msg.style.opacity = '0.7';
        grid.appendChild(msg);
    }
    if (msg) msg.style.display = visibles === 0 ? '' : 'none';
}