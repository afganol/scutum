// Zakładki „Cele” (lista) i „Projekty” (kafelki), ekran „Plan” i teksty przy pokusie.

let trybCelow = 'cele';
let projekt = null; // numer otwartego projektu
stan.cele ||= [];

const POKUSY = [
    ['Pokusa to fala. Urośnie i opadnie.', 'An urge is a wave. It rises and falls.'],
    ['Nie musisz wygrać na zawsze. Wygraj tę minutę.', 'You only need to win this minute.'],
    ['Czego tak naprawdę teraz potrzebujesz? Przerwy? Ruchu?', 'What do you really need right now? A break? Movement?'],
    ['Jutro podziękujesz sobie za to „nie”.', 'Tomorrow you will thank yourself for this no.'],
    ['Odłóż telefon, wstań i napij się wody.', 'Put the phone down, stand up, drink some water.']
];
Object.assign(TLUMACZENIA, Object.fromEntries(POKUSY), {
    'Projekty': 'Projects', 'Nowy cel…': 'New goal…', 'Brak celów. Dopisz pierwszy.': 'No goals yet. Add one.',
    'Brak projektów. Dodaj plusem.': 'No projects yet. Use the plus.', '‹ Projekty': '‹ Projects',
    'Termin': 'Deadline', 'Notatki': 'Notes', 'Linki i materiały': 'Links and materials',
    'Pomysły, ustalenia, koszty…': 'Ideas, decisions, costs…', 'Jeden link w linii': 'One link per line',
    'Nowy projekt': 'New project', 'Nazwa projektu': 'Project name', 'Nawyki tego dnia': 'Habits that day',
    'Terminy projektów': 'Project deadlines', 'Przenieś niezrobione na jutro': 'Move unfinished to tomorrow'
});

const przelacznik = (akcja, wybrane, opcje) => `<div class="seg">${opcje.map(([id, nazwa]) =>
    przycisk(akcja, id, nazwa, id == wybrane ? 'on' : '')).join('')}</div>`;

const postep = g => g.s.length ? Math.round(g.s.filter(s => s[1]).length / g.s.length * 100) : 0;

const ekranCelow = () => karta(stan.cele.map((c, i) =>
    wiersz('cel', i, c[1], c[0], '30 XP', przyciskUsun('cele.' + i))), 'Brak celów. Dopisz pierwszy.')
    + `<form data-f="cel">${poleDodawania('Nowy cel…')}</form>`;

const kafelki = () => stan.goals.map((g, i) => `
    <button class="baner" data-a="proj" data-i="${i}" style="--k:${KOLORY_ATRYBUTOW[i % 6]}">
        <b>${bezpiecznyTekst(g.n)}</b>
        <small>${g.s.filter(s => s[1]).length}/${g.s.length} · ${postep(g)}%${g.termin ? ' · ' + g.termin : ''}</small>
        <span class="bar"><i style="width:${postep(g)}%"></i></span>
    </button>`).join('') || karta([], 'Brak projektów. Dodaj plusem.');

function ekranProjektu(g, i) {
    const linki = (g.linki || '').split('\n').filter(l => /^https?:\/\//.test(l.trim()));
    return `${przycisk('proj', -1, '‹ Projekty')}
    <div class="head"><h1>${bezpiecznyTekst(g.n)}</h1>${przycisk('goal', i, 'Edytuj')}</div>
    <p class="desc">${bezpiecznyTekst(g.desc || '')}</p>
    <div class="bar"><i style="width:${postep(g)}%"></i></div>
    <h2>Plan działania</h2>
    ${karta(g.s.map((s, j) => wiersz('step', i + '.' + j, s[1], s[0], '30 XP')), 'Rozbij cel na pierwszy mały krok.')}
    <form data-f="step" data-i="${i}">${poleDodawania('Następny krok')}</form>
    <h2>Termin</h2><input type="date" data-pole="termin" value="${g.termin || ''}">
    <h2>Notatki</h2><textarea data-pole="notes" rows="5" placeholder="Pomysły, ustalenia, koszty…">${bezpiecznyTekst(g.notes || '')}</textarea>
    <h2>Linki i materiały</h2><textarea data-pole="linki" rows="3" placeholder="Jeden link w linii">${bezpiecznyTekst(g.linki || '')}</textarea>
    ${linki.map(l => `<p><a href="${bezpiecznyTekst(l.trim())}" target="_blank" rel="noopener">${bezpiecznyTekst(l.trim())}</a></p>`).join('')}`;
}

widoki['Cele'] = () => {
    if (stan.goals[projekt]) return ekranProjektu(stan.goals[projekt], projekt);
    return `<div class="head"><h1>Cele</h1>${trybCelow == 'projekty' ? przycisk('goal', -1, '+', 'plus', 'Nowy projekt') : ''}</div>
    ${przelacznik('tryb', trybCelow, [['cele', 'Cele'], ['projekty', 'Projekty']])}
    ${trybCelow == 'cele' ? ekranCelow() : kafelki()}`;
};

// ---------- Kalendarz ----------
let widokKalendarza = 'miesiac';
let miesiac = DZISIAJ.slice(0, 7); // np. 2027-01

Object.assign(TLUMACZENIA, {
    'Kalendarz': 'Calendar', 'Miesiąc': 'Month', 'Dzień': 'Day', 'Dzisiaj': 'Today', 'Cały dzień': 'All day'
});

const dataNapis = (d, opcje) => new Date(d + 'T12:00').toLocaleDateString(stan.lang || 'pl', opcje);

function siatkaMiesiaca() {
    const [rok, mies] = miesiac.split('-').map(Number);
    const ileDniMiesiaca = new Date(rok, mies, 0).getDate();
    const puste = (new Date(rok, mies - 1, 1).getDay() + 6) % 7; // tydzień od poniedziałku
    const naglowki = [1, 2, 3, 4, 5, 6, 7].map(n => `<span>${dataNapis('2024-01-0' + n, { weekday: 'narrow' })}</span>`).join('');
    let dni = '<span></span>'.repeat(puste);
    for (let n = 1; n <= ileDniMiesiaca; n++) {
        const d = miesiac + '-' + String(n).padStart(2, '0');
        const cos = stan.ev.some(e => e.d == d) || stan.goals.some(g => g.termin == d);
        const klasy = [d == wybranyDzien ? 'wybrany' : '', d == DZISIAJ ? 'dzis' : ''].join(' ');
        dni += przycisk('day', d, `<b>${n}</b><i class="${cos ? 'kropka' : ''}"></i>`, klasy);
    }
    return `<div class="miesiac"><div class="kal naglowki">${naglowki}</div><div class="kal">${dni}</div></div>`;
}

function osDnia() {
    const wydarzenia = stan.ev.map((e, i) => [e, i]).filter(([e]) => e.d == wybranyDzien);
    const wiersze = lista => lista.map(([e, i]) => wiersz('ev', i, e.done, e.n, e.t || 'Cały dzień', przyciskUsun('ev.' + i))).join('');
    const godziny = [...Array(24).keys()].filter(h => h >= 6 || wydarzenia.some(([e]) => e.t && +e.t.slice(0, 2) == h));
    const calyDzien = wydarzenia.filter(([e]) => !e.t);
    return `<div class="box os">
        ${calyDzien.length ? `<div class="godzina"><span></span><div>${wiersze(calyDzien)}</div></div>` : ''}
        ${godziny.map(h => {
            const teraz = wydarzenia.filter(([e]) => e.t && +e.t.slice(0, 2) == h).sort((a, b) => a[0].t.localeCompare(b[0].t));
            return `<div class="godzina"><span>${h}:00</span><div>${wiersze(teraz)}</div></div>`;
        }).join('')}
    </div>`;
}

widoki['Plan'] = () => {
    const terminy = stan.goals.filter(g => g.termin == wybranyDzien);
    const nawyki = stan.habits.filter(h => czyNaDzis(h, wybranyDzien));
    const niezrobione = stan.ev.some(e => e.d == wybranyDzien && !e.done);
    const wMiesiacu = widokKalendarza == 'miesiac';
    return `<div class="head"><h1>${dataNapis(miesiac + '-01', { month: 'long' })}</h1>${przycisk('dzisiaj', 0, 'Dzisiaj')}</div>
    <div class="head"><p>${miesiac.slice(0, 4)}</p><div>${przycisk('przesun', -1, '‹', 'strzalka')}${przycisk('przesun', 1, '›', 'strzalka')}</div></div>
    ${przelacznik('kalendarz', widokKalendarza, [['miesiac', 'Miesiąc'], ['dzien', 'Dzień']])}
    ${wMiesiacu ? siatkaMiesiaca() : ''}
    <h2>${dataNapis(wybranyDzien, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    ${wMiesiacu ? listaPlanu(wybranyDzien) : osDnia()}
    <form data-f="ev">${poleDodawania('Co planujesz?', '<input type="time" name="t">')}</form>
    ${niezrobione ? przycisk('jutro', 0, 'Przenieś niezrobione na jutro') : ''}
    ${terminy.length ? `<h2>Terminy projektów</h2>${karta(terminy.map(g => `<p class="row">${bezpiecznyTekst(g.n)}</p>`), '')}` : ''}
    <h2>Nawyki tego dnia</h2><div class="chips">${nawyki.map(h => `<span class="chip">${bezpiecznyTekst(h.n)}</span>`).join('')}</div>`;
};

// Strzałki: w widoku miesiąca zmieniają miesiąc, w widoku dnia zmieniają dzień.
function przesunKalendarz(krok) {
    if (widokKalendarza == 'dzien') {
        wybranyDzien = dodajDni(wybranyDzien, krok);
        miesiac = wybranyDzien.slice(0, 7);
        return;
    }
    const [rok, mies] = miesiac.split('-').map(Number);
    miesiac = formatDaty(new Date(rok, mies - 1 + krok, 15)).slice(0, 7);
    wybranyDzien = miesiac == DZISIAJ.slice(0, 7) ? DZISIAJ : miesiac + '-01';
}

// Ten nasłuch działa przed głównym z akcje.js, który potem zapisuje i odświeża ekran.
document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const { a, i } = b.dataset;
    if (a == 'tryb') trybCelow = i;
    if (a == 'kalendarz') widokKalendarza = i;
    if (a == 'przesun') przesunKalendarz(+i);
    if (a == 'dzisiaj') { wybranyDzien = DZISIAJ; miesiac = DZISIAJ.slice(0, 7); }
    if (a == 'proj') { projekt = +i < 0 ? null : +i; scrollTo(0, 0); }
    if (a == 'tab') projekt = null;
    if (a == 'rm' && doPotwierdzenia == 'rm' && okienko.k == 'goals') projekt = null;
    if (a == 'cel') {
        const c = stan.cele[i];
        if (c[1]) { dodajXP(-30, 1, c[1]); c[1] = 0; }
        else { c[1] = DZISIAJ; dodajXP(30, 1); iskry(e.clientX, e.clientY); }
    }
    if (a == 'jutro') stan.ev.filter(x => x.d == wybranyDzien && !x.done).forEach(x => x.d = dodajDni(wybranyDzien, 1));
    if (a == 'urge') {
        const losuj = () => $('#calm-text').textContent = przetlumacz(POKUSY[Math.random() * POKUSY.length | 0][0]);
        losuj();
        clearInterval(losuj.timer);
        clearInterval(window.tekstPokusy);
        window.tekstPokusy = setInterval(losuj, 12000);
    }
});

document.addEventListener('submit', e => {
    const n = new FormData(e.target).get('n')?.trim();
    if (n && e.target.dataset.f == 'cel') stan.cele.push([n, 0]);
});

document.addEventListener('input', e => {
    const pole = e.target.dataset.pole;
    if (pole && stan.goals[projekt]) { stan.goals[projekt][pole] = e.target.value; zapisz(); }
});

// ---------- Animacja przełączników (Cele/Projekty, Miesiąc/Dzień, Ogólne/Odznaki) ----------
document.addEventListener('click', e => {
    const b = e.target.closest('.seg button');
    if (!b?.classList || b.classList.contains('on')) return;
    const kierunek = b.previousElementSibling ? 1 : -1; // 1 = w prawo, -1 = w lewo
    const plynnie = { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' };
    setTimeout(() => { // czekamy, aż ekran się odświeży
        const seg = document.querySelector('.seg');
        if (!seg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        seg.querySelector('.on').animate([{ transform: `translateX(${-kierunek * 100}%)` }, { transform: 'none' }], plynnie);
        for (let el = seg.nextElementSibling; el; el = el.nextElementSibling) {
            el.animate([{ opacity: 0, transform: `translateX(${kierunek * 40}px)` }, { opacity: 1, transform: 'none' }], plynnie);
        }
    });
});
