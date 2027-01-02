// Wygląd ekranów: co i w jakiej kolejności się wyświetla.

const przycisk = (act, i, txt, c = 'ghost', label = '') => `<button class="${c}" data-a="${act}" data-i="${i}" ${label ? `aria-label="${bezpiecznyTekst(label)}"` : ''}>${txt}</button>`;

const przyciskUsun = k => przycisk('del', k, doPotwierdzenia == k ? 'Na pewno?' : 'Usuń');

const wiersz = (act, i, on, n, sub, extra = '') => `<div class="row ${on ? 'done' : ''}">${przycisk(act, i, on ? '✓' : '', on ? 'ck on' : 'ck', n)}<div class="grow"><span class="t">${bezpiecznyTekst(n)}</span><small>${sub}</small></div>${extra}</div>`;

const karta = (a, empty) => `<div class="box">${a.join('') || `<p class="row">${empty}</p>`}</div>`;

const poleDodawania = (ph, extra = '') => `<input type="text" name="n" placeholder="${ph}" aria-label="${ph}" required maxlength="60">${extra}<button class="btn">Dodaj</button>`;

const wyborAtrybutu = `<select name="a" aria-label="Atrybut">${ATRYBUTY.map((a, i) => `<option value="${i}">${a}</option>`).join('')}</select>`;

const listaPlanu = d => karta(stan.ev.map((e, i) => [e, i]).filter(x => x[0].d == d).sort((a, b) => a[0].t.localeCompare(b[0].t)).map(([e, i]) => wiersz('ev', i, e.done, e.n, e.t || 'Bez godziny', przyciskUsun('ev.' + i))), 'Nic tu jeszcze nie ma. Zaplanuj jedną rzecz.');

const pierscien = (p, t, c = '') => `<svg class="ring ${c}" viewBox="0 0 40 40" ${c ? `style="--rc:${ranga()[2]}"` : ''}><circle cx="20" cy="20" r="17"/><circle class="v" cx="20" cy="20" r="17" pathLength="100" stroke-dashoffset="${100 - p}" transform="rotate(-90 20 20)"/><text x="20" y="24.5">${t}</text></svg>`;

const punktPajeczyny = (i, r) => [150 + Math.cos((i * 60 - 90) * Math.PI / 180) * r, 110 + Math.sin((i * 60 - 90) * Math.PI / 180) * r];

const punktyPajeczyny = v => v.map((x, i) => punktPajeczyny(i, Math.min(x, 10) * 8).join()).join(' ');

const pajeczyna = () => `<svg class="radar" viewBox="0 0 300 220">${[2, 4, 6, 8, 10].map(k => `<polygon class="g" points="${punktyPajeczyny(Array(6).fill(k))}"/>`).join('')}<polygon class="now" points="${punktyPajeczyny(stan.at.map(x => 1 + x / 100))}"/><polygon class="want" points="${punktyPajeczyny(cel())}"/>${ATRYBUTY.map((a, i) => {
    const [x, y] = punktPajeczyny(i, 96);
    return `<text x="${x + (i % 3 ? (i < 3 ? 18 : -18) : 0)}" y="${y + 4}">${a}</text>`;
}).join('')}</svg>`;

const misjaDnia = () => {
    const i = ileDni(stan.start, DZISIAJ) % MISJE.length;
    return `<div class="quest">Misja dnia<b>${MISJE[i][0]}</b>${stan.q == DZISIAJ ? 'Wykonana. Jutro czeka nowa.' : przycisk('quest', i, 'Zrobione, +25 XP', 'btn')}</div>`;
};

const odznaki = () => [
    ['🌱', 'Pierwszy krok', stan.xp > 0],
    ['🔥', 'Seria 7 dni', stan.habits.some(h => seria(h) >= 7)],
    ['🛡️', 'Tydzień czysto', stan.quit.some(q => Math.max(q.best, ileDni(q.since, DZISIAJ)) >= 7)],
    ['⭐', 'Poziom 5', stan.xp >= 800],
    ['🏔️', 'Cel zdobyty', stan.goals.some(g => g.s.length && g.s.every(s => s[1]))],
    ['🌳', 'Seria 30 dni', stan.habits.some(h => seria(h) >= 30)],
    ['🧘', 'Miesiąc czysto', stan.quit.some(q => Math.max(q.best, ileDni(q.since, DZISIAJ)) >= 30)],
    ['🌟', 'Poziom 10', stan.xp >= 1800],
    ['👑', 'Poziom 20', stan.xp >= 3800],
    ['🎯', '5 celów', (stan.cele || []).filter(c => c[1]).length >= 5],
    ['⚡', '10 akcji', stan.one.length >= 10],
    ['📅', '30 aktywnych dni', Object.values(stan.active).filter(Boolean).length >= 30],
    ['💎', '5000 XP', stan.xp >= 5000],
    ['💯', '1000 XP', stan.xp >= 1000]
].map(([e, n, on]) => `<div class="${on ? 'on' : ''}"><i>${e}</i>${n}</div>`).join('');

const ognik = () => {
    const L = stan.habits.filter(h => czyNaDzis(h, DZISIAJ)), n = L.filter(h => h.d.includes(DZISIAJ)).length, all = L.length, h = new Date().getHours(), full = all && n == all, s = Math.min(0.85 + (stan.xp / 200 | 0) * 0.04, 1.1);
    const hi = (h < 5 || h >= 18 ? 'Dobry wieczór' : h < 12 ? 'Dzień dobry' : 'Cześć') + (stan.name ? ', ' + bezpiecznyTekst(stan.name) : '');
    const msg = full ? 'Komplet! Ale dziś płonę.' : n ? `Czuję ciepło. Jeszcze ${all - n} do kompletu.` : 'Przysypiam... Odhacz coś, żeby mnie rozpalić.';
    const eyes = n ? '<g class="eye" fill="#2a2828"><circle cx="40" cy="72" r="4"/><circle cx="60" cy="72" r="4"/></g>' : '<path d="M35 72h10M55 72h10" stroke="#2a2828" stroke-width="3" stroke-linecap="round"/>';
    return `<button class="buddy" data-a="poke" aria-label="Twój płomyk"><svg viewBox="0 0 100 112" aria-hidden="true"><g transform="translate(50 108) scale(${s}) translate(-50 -108)"><path class="f" style="fill:var(--red)" d="M50 4C58 28 86 44 86 74a36 34 0 01-72 0C14 54 26 44 32 30c4 10 8 14 12 15C42 30 44 16 50 4z"/><path class="f2" fill="#ff9b45" d="M50 42c6 15 24 24 24 42a24 22 0 01-48 0c0-18 18-27 24-42z"/>${eyes}<path d="${full ? 'M40 84q10 14 20 0z' : n ? 'M43 86q7 6 14 0' : 'M46 88h8'}" stroke="#2a2828" stroke-width="3" fill="${full ? '#2a2828' : 'none'}" stroke-linecap="round"/></g></svg></button>`;
};

const nazwyAtrybutow = a => [].concat(a).map(k => ATRYBUTY[k]).join(' + ');

const naglowek = (t, k) => `<div class="head">
<h2>${t}</h2>${przycisk('open', k + '.-1', '+', 'plus', 'Dodaj')}</div>`;

const nazwaDoEdycji = (k, i, n, sub) => `<button class="grow open" data-a="open" data-i="${k}.${i}">${bezpiecznyTekst(n)}<small>${sub}</small></button>`;

const listaNawykow = (n, all) => naglowek(`Nawyki ${n}/${all}`, 'habits') + karta(stan.habits.map((h, i) => {
    if (!czyNaDzis(h, DZISIAJ))
        return '';
    const on = h.d.includes(DZISIAJ);
    return `<div class="row ${on ? 'done' : ''}">${przycisk('hab', i, on ? '✓' : '', on ? 'ck on' : 'ck', h.n)}${nazwaDoEdycji('habits', i, h.n, `Seria: ${seria(h)} dni, ${nazwyAtrybutow(h.a)}<span class="dots">${[].concat(h.a).map(k => `<i style="background:${KOLORY_ATRYBUTOW[k]}"></i>`).join('')}</span>`)}</div>`;
}), 'Na dziś nic. Dodaj nawyk plusem.') + (stan.habits.some(h => !czyNaDzis(h, DZISIAJ)) ? `<h2>Inne dni</h2>${karta(stan.habits.map((h, i) => czyNaDzis(h, DZISIAJ) ? '' : `<div class="row">${nazwaDoEdycji('habits', i, h.n, nazwyAtrybutow(h.a))}</div>`), '')}` : '') + naglowek('Rzucam', 'quit') + (stan.quit.length ? `<div class="tiles">${stan.quit.map((q, i) => `<div class="tile">${nazwaDoEdycji('quit', i, q.n, '')}<div class="big">${ileDni(q.since, DZISIAJ)}</div><small>dni bez tego, rekord ${Math.max(q.best, ileDni(q.since, DZISIAJ))}</small>${przycisk('urge', i, 'Mam pokusę', 'btn')}${przycisk('slip', i, `${doPotwierdzenia == 'slip' + i ? 'Potwierdź' : 'Wpadka'} −${ileXP('quit', q)} XP`)}</div>`).join('')}</div>` : karta([], 'Nic na liście.'));

function rysujOkienko() {
    const el = $('#sheet');
    el.className = okienko ? 'on' : '';
    if (!okienko) {
        el.innerHTML = '';
        return;
    }
    if (okienko.k == 'goals') {
        el.innerHTML = `<div>
<button class="ghost" data-a="close">Zamknij</button>
<h1>${okienko.i < 0 ? 'Nowy projekt' : 'Edycja'}</h1>
<input id="en" type="text" value="${bezpiecznyTekst(okienko.n)}" maxlength="60" placeholder="Nazwa projektu">
<h2>Opis</h2>
<textarea id="edesc" rows="3" placeholder="Dlaczego ten projekt jest dla Ciebie ważny?">${bezpiecznyTekst(okienko.desc)}</textarea>
<h2>Plan działania</h2>
<p>Każda linia to jeden krok.</p>
<textarea id="eplan" rows="5">${bezpiecznyTekst(okienko.plan)}</textarea>
<button class="btn wide" data-a="ok">Zapisz</button>${okienko.i < 0 ? '' : przycisk('rm', 0, doPotwierdzenia == 'rm' ? 'Na pewno?' : 'Usuń')}</div>`;
        return;
    }
    const k = okienko.k, sign = k == 'quit' ? '−' : '+';
    const title = okienko.i >= 0 ? 'Edycja' : k == 'habits' ? 'Nowy nawyk' : k == 'quit' ? 'Co rzucasz?' : 'Nowa akcja';
    el.innerHTML = `<div>
<button class="ghost" data-a="close">Zamknij</button>
<h1>${title}</h1>
<input id="en" type="text" value="${bezpiecznyTekst(okienko.n)}" maxlength="60" placeholder="Nazwa">
<h2>Atrybuty</h2>
<p>Wybierz jeden lub dwa.</p>
<div class="chips">${ATRYBUTY.map((a, j) => przycisk('att', j, `<i class="d" style="background:${KOLORY_ATRYBUTOW[j]}"></i><span>${a}</span>`, okienko.a.includes(j) ? 'chip on' : 'chip')).join('')}</div>
<h2>Trudność</h2>
<div class="chips">${['Łatwy', 'Średni', 'Trudny'].map((d, j) => przycisk('dif', j, `<i class="d" style="background:${KOLORY_TRUDNOSCI[j]}"></i><span>${d}</span> <b>${sign}${PUNKTY_XP[k][j]} XP</b>`, okienko.dif == j ? 'chip on' : 'chip')).join('')}</div>${k == 'habits' ? `<h2>Dni</h2>
<div class="chips">${[
        'Pn',
        'Wt',
        'Śr',
        'Cz',
        'Pt',
        'So',
        'Nd'
    ].map((d, j) => przycisk('dow', j, d, okienko.days.includes(j) ? 'chip on' : 'chip')).join('')}</div>` : ''}<button class="btn wide" data-a="ok">Zapisz</button>${okienko.i < 0 ? '' : przycisk('rm', 0, doPotwierdzenia == 'rm' ? 'Na pewno?' : 'Usuń')}</div>`;
}

const przetlumacz = t => {
    if (stan.lang != 'en')
        return t;
    if (TLUMACZENIA[t])
        return TLUMACZENIA[t];
    TLUMACZENIA_WZORY.forEach(r => t = t.replace(r[0], r[1]));
    ATRYBUTY.forEach(a => {
        if (/XP|Streak/.test(t))
            t = t.replace(a, TLUMACZENIA[a]);
    });
    return t;
};

function przetlumaczStrone() {
    const w = document.createTreeWalker(document.body, 4);
    let n;
    while (n = w.nextNode()) {
        if (n.parentNode.closest('script,style,textarea'))
            continue;
        n._pl ??= n.nodeValue;
        const v = przetlumacz(n._pl);
        if (v != n.nodeValue)
            n.nodeValue = v;
    }
    document.querySelectorAll('[placeholder]').forEach(e => {
        e.dataset.ph ??= e.placeholder;
        e.placeholder = przetlumacz(e.dataset.ph);
    });
}

const trzyPierscienie = (v, c, t) => `<svg class="ring tri" viewBox="0 0 100 100">${v.map((p, i) => {
    const r = 44 - i * 11;
    return `<circle cx="50" cy="50" r="${r}" style="stroke:${c[i]};opacity:.2"/>${p > 0 ? `<circle class="v" cx="50" cy="50" r="${r}" pathLength="100" style="stroke:${c[i]}" stroke-dashoffset="${100 - p * 100}" transform="rotate(-90 50 50)"/>` : ''}`;
}).join('')}<text x="50" y="55">${t}</text></svg>`;

const statystyka = (c, v, l) => `<div><b style="color:${c}">${v}</b><small>${l}</small></div>`;

let trybUstawien = 'ogolne';

const widoki = {
    'Dziś'() {
        const L = stan.habits.filter(h => czyNaDzis(h, DZISIAJ)), n = L.filter(h => h.d.includes(DZISIAJ)).length, all = L.length, l = stan.xp / 200 | 0;
        const C = ['var(--red)', ranga()[2], '#30b0c7'], q = stan.q == DZISIAJ ? 1 : 0;
        return `<p class="date">${new Date().toLocaleDateString(stan.lang || 'pl', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
<div class="head">
<h1>Dziś</h1>
<p>Dzień ${ileDni(stan.start, DZISIAJ) + 1} z 90</p></div>
<div class="sum">
<div class="top">${trzyPierscienie([all ? n / all : 0, stan.xp % 200 / 200, q], C, l + 1)}${ognik()}<div class="say" id="say">${bezpiecznyTekst(tekstOgnika)}</div></div>
<div class="stats">${statystyka(C[0], n + '/' + all, 'Nawyki')}${statystyka(C[1], stan.xp % 200 + '/200', ranga()[1])}${statystyka(C[2], q + '/1', 'Misja')}</div></div>${misjaDnia()}
${listaNawykow(n, all)}
<h2>Plan na dziś</h2>${listaPlanu(DZISIAJ)}
${naglowek('Produktywne akcje', 'one')}<p>Jednorazowe rzeczy poza rutyną. XP zależy od trudności.</p>${stan.one.some(o => o.d == DZISIAJ) ? karta(stan.one.filter(o => o.d == DZISIAJ).map(o => `<div class="row">
<div class="grow">${bezpiecznyTekst(o.n)}<small>+${o.xp || 15} XP, ${nazwyAtrybutow(o.a)}</small></div></div>`), '') : ''}`;
    },
    'Cele'() {
        return `<div class="head">
<h1>Cele i projekty</h1>${przycisk('goal', -1, '+', 'plus', 'Nowy cel')}</div>${stan.goals.map((g, i) => {
            const n = g.s.filter(s => s[1]).length, p = g.s.length ? Math.round(n / g.s.length * 100) : 0;
            return `<div class="head">
<h2>${bezpiecznyTekst(g.n)}</h2>${przycisk('goal', i, 'Edytuj')}</div>${g.desc ? `<p class="desc">${bezpiecznyTekst(g.desc)}</p>` : ''}<div class="bar"><i style="width:${p}%"></i></div>
<p>${p}% drogi </p>${karta(g.s.map((s, j) => wiersz('step', i + '.' + j, s[1], s[0], '30 XP')), 'Rozbij cel na pierwszy mały krok.')}<form data-f="step" data-i="${i}">${poleDodawania('Następny krok')}</form>`;
        }).join('')}`;
    },
    'Plan'() {
        const w = [
            0,
            1,
            2,
            3,
            4,
            5,
            6
        ].map(i => dodajDni(DZISIAJ, i));
        return `<h1>${new Date(wybranyDzien + 'T12:00').toLocaleDateString(stan.lang || 'pl', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
<div class="week">${w.map(d => przycisk('day', d, `${new Date(d + 'T12:00').toLocaleDateString(stan.lang || 'pl', { weekday: 'short' })}<b>${+d.slice(8)}</b>`, d == wybranyDzien ? 'on' : '')).join('')}</div>
<input type="date" id="pick" value="${wybranyDzien}" aria-label="Wybierz datę">${listaPlanu(wybranyDzien)}<form data-f="ev">${poleDodawania('Co planujesz?', '<input type="time" name="t" aria-label="Godzina">')}</form>`;
    },
    'Postać'() {
        const n = ileDni(stan.start, DZISIAJ);
        return `<div class="head">
<h1>Postać</h1>${przycisk('tab', 'Ustawienia', '<svg viewBox="0 0 24 24"><path d="' + IKONY['Ustawienia'] + '"/></svg>', 'gear', 'Ustawienia')}</div>
<div class="hero">${pierscien(stan.xp % 200 / 2, (stan.xp / 200 | 0) + 1, 'big')}<div>
<h2>${ranga()[1]}</h2>
<p>${stan.xp} XP w tym sezonie</p></div></div>

<h2>Pajęczyna atrybutów</h2>
<div class="box">${pajeczyna()}<p>Kolorowa to Ty teraz, przerywana to Twój cel. Ustaw go suwakami (poziom 1–10).</p>${ATRYBUTY.map((a, i) => `<label class="row"><span style="width:90px">${a}</span>
<input type="range" min="1" max="10" value="${cel()[i]}" data-w="${i}"><b>${cel()[i]}</b></label>`).join('')}</div>
<h2>Mapa sezonu</h2>
<div class="season" role="img" aria-label="Mapa 90 dni">${Array.from({ length: 90 }, (_, i) => `<i class="${stan.active[dodajDni(stan.start, i)] ? 'on' : ''} ${i == n ? 'now' : ''}"></i>`).join('')}</div>
<p>Każdy kwadrat to dzień. Czerwony oznacza, że coś zrobiłeś lub zrobiłaś.</p>
<h2>Poziomy atrybutów</h2>
<div class="box">${ATRYBUTY.map((a, i) => `<div class="row"><span style="--rc:${KOLORY_ATRYBUTOW[i]}">${pierscien(stan.at[i] % 100, (stan.at[i] / 100 | 0) + 1)}</span>
<div class="grow">${a}<small>${100 - stan.at[i] % 100} XP do kolejnego</small></div></div>`).join('')}</div>`;
    },
    'Ustawienia'() {
        return `${przycisk('tab', 'Postać', '‹ Postać')}<h1>Ustawienia</h1>${przelacznik('ustTryb', trybUstawien, [['ogolne', 'Ogólne'], ['odznaki', 'Odznaki']])}${trybUstawien == 'odznaki' ? `<div class="badges">${odznaki()}</div>` : `

<h2>Twoje imię</h2>
<input type="text" data-name value="${bezpiecznyTekst(stan.name || '')}" maxlength="20" aria-label="Twoje imię" placeholder="Jak mam się do Ciebie zwracać?" style="width:100%">
<h2>Wygląd</h2>${przycisk('theme', 'dark', 'Ciemny', 'btn')} ${przycisk('theme', 'light', 'Jasny', 'btn')}<h2>Kolor</h2>
<div class="sw">${[
            '#e03535',
            '#e87a1e',
            '#2f9e6b',
            '#3b7de0',
            '#8b5cf6',
            '#d9488b'
        ].map(c => `<button data-a="color" data-i="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-color value="${stan.color || '#e03535'}" aria-label="Kolor"></div>
<h2>Język</h2>${przycisk('lang', 'pl', 'Polski', 'btn')} ${przycisk('lang', 'en', 'English', 'btn')}<h2>Sezon</h2>
<p>Nowy sezon zeruje XP i mapę. Nawyki i cele zostają.</p>${przycisk('season', 0, doPotwierdzenia == 'season' ? 'Potwierdź nowy sezon' : 'Zacznij nowy sezon')}
<h2>Rangi</h2>
<div class="box">${RANGI.map(r => `<div class="row"><i class="dot" style="background:${r[2]}"></i><span class="grow">${r[1]}</span><small>od poziomu ${r[0]}</small></div>`).join('')}</div>`}`;
    }
};
