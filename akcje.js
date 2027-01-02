// Co się dzieje po kliknięciu, wpisaniu tekstu i starcie aplikacji.

function pokazKomunikat(m) {
    const t = $('#toast');
    t.textContent = przetlumacz(m);
    t.className = 'on';
    clearTimeout(pokazKomunikat.i);
    pokazKomunikat.i = setTimeout(() => t.className = '', 1600);
}

function iskry(x, y, n = 14) {
    for (let i = 0; i < n; i++) {
        const p = document.createElement('i'), r = 40 + Math.random() * (n > 20 ? 170 : 40), g = i / n * 6.283;
        p.className = 'p';
        p.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(g) * r}px;--y:${Math.sin(g) * r}px`;
        document.body.append(p);
        setTimeout(() => p.remove(), 700);
    }
}

function powiedz(t) {
    if (!t) {
        let k;
        do
            k = Math.random() * 7 | 0;
        while (k == last);
        last = k;
        t = (stan.lang == 'en' ? CYTATY_EN : CYTATY_PL)[k];
    }
    tekstOgnika = t;
    const b = $('#say');
    if (b)
        b.textContent = t;
}

let shown;

function odswiez() {
    if (stan.color)
        document.documentElement.style.setProperty('--red', stan.color);
    if (stan.theme)
        document.documentElement.dataset.theme = stan.theme;
    $('#app').className = shown == zakladka ? '' : 'in';
    shown = zakladka;
    $('#app').innerHTML = widoki[zakladka]();
    $('#nav').innerHTML = Object.keys(widoki).filter(k => k != 'Ustawienia').map(k => przycisk('tab', k, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IKONY[k]}"/></svg>${k == 'Plan' ? 'Kalendarz' : k}`, k == zakladka ? 'on' : '')).join('');
    rysujOkienko();
    przetlumaczStrone();
}

document.addEventListener('input', e => {
    const f = { en: 'n', edesc: 'desc', eplan: 'plan' }[e.target.id];
    if (f) {
        okienko[f] = e.target.value;
        return;
    }
    if (e.target.hasAttribute('data-color')) {
        stan.color = e.target.value;
        document.documentElement.style.setProperty('--red', stan.color);
        zapisz();
        return;
    }
    if (e.target.hasAttribute('data-name')) {
        stan.name = e.target.value.trim();
        zapisz();
        return;
    }
    const i = e.target.dataset.w;
    if (i == null)
        return;
    cel()[i] = +e.target.value;
    e.target.nextElementSibling.textContent = e.target.value;
    $('.radar').outerHTML = pajeczyna();
    zapisz();
});

let timer;

let pokusa = 0;

function startOddechu() {
    let s = 60;
    $('#calm').style.display = 'grid';
    $('#win').hidden = true;
    $('#sec').textContent = s;
    clearInterval(timer);
    timer = setInterval(() => {
        $('#sec').textContent = --s;
        if (!s) {
            clearInterval(timer);
            $('#win').hidden = false;
        }
    }, 1000);
}

$('#close').onclick = () => {
    clearInterval(timer);
    $('#calm').style.display = 'none';
    clearInterval(window.tekstPokusy);
};

$('#win').onclick = () => {
    dodajXP(20, 3);
    zapisz();
    $('#close').onclick();
    odswiez();
};

document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b)
        return;
    const { a, i } = b.dataset;
    let arm = '';
    // Otwórz okienko nawyku / rzucania / akcji
    if (a == 'open') {
        const [k, x] = i.split('.'), o = stan[k][x];
        okienko = {
            k,
            i: +x,
            n: o ? o.n : '',
            a: o ? [].concat(o.a ?? 5) : [],
            dif: o?.dif ?? 1,
            days: [...(o?.days || [
                    0,
                    1,
                    2,
                    3,
                    4,
                    5,
                    6
                ])]
        };
    }
    if (a == 'ustTryb')
        trybUstawien = i;
    if (a == 'dif')
        okienko.dif = +i;
    // Wybór dni
    if (a == 'dow') {
        const k = +i, j = okienko.days.indexOf(k);
        if (j < 0)
            okienko.days.push(k);
        else if (okienko.days.length > 1)
            okienko.days.splice(j, 1);
    }
    if (a == 'close')
        okienko = null;
    if (a == 'att') {
        const k = +i, j = okienko.a.indexOf(k);
        j >= 0 ? okienko.a.splice(j, 1) : okienko.a.length < 2 ? okienko.a.push(k) : pokazKomunikat('Maksymalnie dwa atrybuty');
    }
    // Okienko celu
    if (a == 'goal') {
        const g = stan.goals[+i];
        okienko = {
            k: 'goals',
            i: +i,
            n: g ? g.n : '',
            desc: g?.desc || '',
            plan: g ? g.s.map(x => x[0]).join('\n') : ''
        };
    }
    // Przycisk Zapisz
    if (a == 'ok' && okienko.k == 'goals') {
        const n = okienko.n.trim();
        if (!n)
            return $('#en').focus();
        const g = stan.goals[okienko.i] || { s: [] }, old = [...g.s];
        g.n = n;
        g.desc = okienko.desc.trim();
        g.s = okienko.plan.split('\n').map(x => x.trim()).filter(Boolean).map(t => {
            const k = old.findIndex(o => o[0] == t);
            return k < 0 ? [t, 0] : old.splice(k, 1)[0];
        });
        if (okienko.i < 0)
            stan.goals.push(g);
        okienko = null;
    }
    else if (a == 'ok') {
        const n = okienko.n.trim();
        if (!n)
            return $('#en').focus();
        const k = okienko.k, o = stan[k][okienko.i] || (k == 'habits' ? nowyNawyk(n, 0) : k == 'quit' ? { since: DZISIAJ, best: 0 } : { d: DZISIAJ });
        o.n = n;
        o.a = okienko.a.length ? okienko.a : [3];
        o.dif = okienko.dif;
        if (k == 'habits')
            o.days = okienko.days;
        if (okienko.i < 0) {
            stan[k].push(o);
            if (k == 'one') {
                o.xp = ileXP(k, o);
                dodajXP(o.xp, o.a);
            }
        }
        okienko = null;
    }
    if (a == 'rm') {
        if (doPotwierdzenia == 'rm') {
            stan[okienko.k].splice(okienko.i, 1);
            okienko = null;
        }
        else
            arm = 'rm';
    }
    if (a == 'color')
        stan.color = i;
    if (a == 'lang') {
        stan.lang = i;
        tekstOgnika = '';
    }
    if (a == 'tab') {
        zakladka = i;
        scrollTo(0, 0);
    }
    if (a == 'day')
        wybranyDzien = i;
    // Odhaczenie nawyku
    if (a == 'hab') {
        const h = stan.habits[i], k = h.d.indexOf(DZISIAJ);
        k < 0 ? (h.d.push(DZISIAJ), (h.got = ileXP('habits', h), dodajXP(h.got, h.a))) : (h.d.splice(k, 1), dodajXP(-(h.got || 10), h.a));
    }
    if (a == 'ev') {
        const v = stan.ev[i];
        v.done = v.done ? 0 : DZISIAJ;
        v.done ? dodajXP(10, 2) : dodajXP(-10, 2);
    }
    // Odhaczenie kroku celu
    if (a == 'step') {
        const [g, j] = i.split('.'), s = stan.goals[g].s[j];
        if (s[1]) {
            dodajXP(-30, 1, s[1]);
            s[1] = 0;
        }
        else {
            s[1] = DZISIAJ;
            dodajXP(30, 1);
        }
    }
    if (a == 'urge')
        startOddechu();
    if (a == 'poke') {
        powiedz();
        iskry(e.clientX, e.clientY, 8);
    }
    if (a == 'theme')
        stan.theme = i;
    if (a == 'season') {
        if (doPotwierdzenia == 'season') {
            stan.start = DZISIAJ;
            stan.xp = 0;
            stan.at = [0, 0, 0, 0, 0, 0];
            stan.active = {};
            pokazKomunikat('Nowy sezon rozpoczęty');
        }
        else
            arm = 'season';
    }
    if (a == 'quest' && stan.q != DZISIAJ) {
        stan.q = DZISIAJ;
        iskry(e.clientX, e.clientY, 30);
        dodajXP(25, MISJE[i][1]);
    }
    if ((a == 'hab' && !stan.habits[i].d.includes(DZISIAJ)) || (a == 'ev' && !stan.ev[i].done))
        iskry(e.clientX, e.clientY);
    // Wpadka (minus XP)
    if (a == 'slip') {
        const q = stan.quit[i];
        if (doPotwierdzenia == 'slip' + i) {
            q.best = Math.max(q.best, ileDni(q.since, DZISIAJ));
            q.since = DZISIAJ;
            const v = ileXP('quit', q), A = [].concat(q.a ?? 5);
            stan.xp = Math.max(0, stan.xp - v);
            A.forEach(k => stan.at[k] = Math.max(0, stan.at[k] - v / A.length));
            pokazKomunikat(`−${v} XP. Nowy start, rekord zostaje.`);
        }
        else
            arm = 'slip' + i;
    }
    // Usuwanie
    if (a == 'del') {
        if (doPotwierdzenia == i) {
            const [k, x] = i.split('.');
            stan[k].splice(x, 1);
        }
        else
            arm = i;
    }
    doPotwierdzenia = arm;
    zapisz();
    odswiez();
});

document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, k = f.dataset.f, v = Object.fromEntries(new FormData(f)), n = v.n.trim();
    if (!n)
        return;
    if (k == 'habits')
        stan.habits.push(nowyNawyk(n, +v.a));
    if (k == 'quit')
        stan.quit.push({ n, since: DZISIAJ, best: 0 });
    if (k == 'goals')
        stan.goals.push({ n, s: [] });
    if (k == 'step')
        stan.goals[f.dataset.i].s.push([n, 0]);
    if (k == 'ev')
        stan.ev.push({ n, t: v.t, d: wybranyDzien });
    if (k == 'one') {
        stan.one.push({ n, a: +v.a, d: DZISIAJ });
        dodajXP(15, +v.a);
    }
    zapisz();
    odswiez();
});

document.addEventListener('change', e => {
    if (e.target.id == 'pick' && e.target.value) {
        wybranyDzien = e.target.value;
        odswiez();
    }
});

odswiez();

powiedz((stan.name ? stan.name + ', ' : '') + (stan.name ? 'miło Cię widzieć. ' : 'Miło Cię widzieć. ') + 'Co robimy najpierw?');
