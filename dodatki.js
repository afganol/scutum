// Kopia zapasowa, podsumowanie dnia, przegląd tygodnia i nagrody za XP.

stan.dziennik ||= {};   // XP zdobyte każdego dnia
stan.wydane ||= 0;      // XP wydane na nagrody (poziom się nie cofa)
stan.nagrody ||= [['Odcinek serialu', 100], ['Godzina grania', 150], ['Coś dla siebie', 500]];

let podEkran = null;    // null, 'dzien' albo 'tydzien'
let kodKopii = '';
let potwierdz = '';

const doWydania = () => Math.max(0, stan.xp - stan.wydane);
const ostatnie7 = () => [6, 5, 4, 3, 2, 1, 0].map(n => dodajDni(DZISIAJ, -n));
const linia = (lewa, prawa = '') => `<div class="row"><span class="grow">${lewa}</span><small>${prawa}</small></div>`;

// ---------- Podsumowanie dnia ----------
function ekranDnia() {
    const nawyki = stan.habits.filter(h => czyNaDzis(h, DZISIAJ));
    const zrobione = nawyki.filter(h => h.d.includes(DZISIAJ));
    const kroki = [...stan.goals.flatMap(g => g.s), ...(stan.cele || [])].filter(s => s[1] == DZISIAJ);
    const akcje = stan.one.filter(o => o.d == DZISIAJ);
    const jutro = dodajDni(DZISIAJ, 1);
    const xp = stan.dziennik[DZISIAJ]?.xp || 0;
    return `${przycisk('ekran', '', '‹ Dziś')}
    <h1>Twój dzień</h1>
    <div class="liczby">
        <div><b>${xp}</b><small>XP dzisiaj</small></div>
        <div><b>${zrobione.length}/${nawyki.length}</b><small>nawyki</small></div>
        <div><b>${kroki.length + akcje.length}</b><small>kroki i akcje</small></div>
    </div>
    <h2>Udało się</h2>${karta([...zrobione, ...akcje].map(x => linia(bezpiecznyTekst(x.n), '✓')).concat(kroki.map(s => linia(bezpiecznyTekst(s[0]), '✓'))), 'Jeszcze nic. Jeden mały krok wystarczy.')}
    <h2>Zostało</h2>${karta(nawyki.filter(h => !h.d.includes(DZISIAJ)).map(h => linia(bezpiecznyTekst(h.n))), 'Wszystko zrobione.')}
    <h2>Jedna rzecz na jutro</h2>
    ${karta(stan.ev.filter(e => e.d == jutro).map(e => linia(bezpiecznyTekst(e.n))), 'Nic jeszcze nie zaplanowane.')}
    <form data-f="jutro">${poleDodawania('Co jutro jest najważniejsze?')}</form>`;
}

// ---------- Przegląd tygodnia ----------
function ekranTygodnia() {
    const dni = ostatnie7();
    const xp = dni.map(d => stan.dziennik[d]?.xp || 0);
    const max = Math.max(1, ...xp);
    const nawyki = stan.habits.map(h => {
        const plan = dni.filter(d => d >= stan.start && czyNaDzis(h, d));
        const ok = plan.filter(d => h.d.includes(d)).length;
        return { n: h.n, ok, ile: plan.length, proc: plan.length ? Math.round(ok / plan.length * 100) : 0 };
    }).filter(h => h.ile).sort((a, b) => b.proc - a.proc);
    const atrybuty = ATRYBUTY.map((a, i) => [a, Math.round(dni.reduce((s, d) => s + (stan.dziennik[d]?.at[i] || 0), 0)), i]);
    const najslabszy = [...atrybuty].sort((a, b) => a[1] - b[1])[0];
    const saDane = atrybuty.some(a => a[1] > 0);
    return `${przycisk('ekran', '', '‹ Dziś')}
    <h1>Twój tydzień</h1>
    <h2>XP z ostatnich 7 dni</h2>
    <div class="slupki">${dni.map((d, i) => `<div><small>${xp[i]}</small><i style="height:${Math.max(3, xp[i] / max * 90)}px"></i><small>${new Date(d + 'T12:00').toLocaleDateString(stan.lang || 'pl', { weekday: 'short' })}</small></div>`).join('')}</div>
    <h2>Nawyki</h2>${karta(nawyki.map(h => `<div class="row"><div class="grow">${bezpiecznyTekst(h.n)}<div class="bar"><i style="width:${h.proc}%"></i></div></div><small>${h.ok}/${h.ile}</small></div>`), 'Brak nawyków.')}
    ${nawyki.length > 1 ? `<h2>Wnioski</h2>${karta([linia(bezpiecznyTekst(nawyki[0].n), 'idzie najlepiej'), linia(bezpiecznyTekst(nawyki.at(-1).n), 'wymaga uwagi')], '')}` : ''}
    <h2>Atrybuty</h2>${karta(atrybuty.map(a => linia(a[0], a[1] + ' XP')), '')}
    <p>${saDane ? 'Najbardziej zaniedbany:' : 'Dane o atrybutach zbierają się od dziś.'}</p>
    ${saDane ? `<p><b>${najslabszy[0]}</b></p>` : ''}`;
}

const dzisStare = widoki['Dziś'];
widoki['Dziś'] = () => {
    if (podEkran == 'dzien') return ekranDnia();
    if (podEkran == 'tydzien') return ekranTygodnia();
    const wieczor = new Date().getHours() >= 18;
    const guziki = `<div class="skroty">${przycisk('ekran', 'dzien', 'Podsumowanie dnia', wieczor ? 'btn' : 'skrot')}${przycisk('ekran', 'tydzien', 'Mój tydzień', 'skrot')}</div>`;
    return wieczor ? guziki + dzisStare() : dzisStare() + guziki;
};

// ---------- Nagrody ----------
const postacStara = widoki['Postać'];
widoki['Postać'] = () => postacStara() + `
    <h2>Nagrody</h2>
    <p><b>${doWydania()} XP</b></p><p>Tyle masz do wydania. Poziom się nie cofa.</p>
    ${karta(stan.nagrody.map((n, i) => `<div class="row"><div class="grow">${bezpiecznyTekst(n[0])}<small>${n[1]} XP, odebrano ${n[2] || 0}</small></div>
        ${przycisk('kup', i, potwierdz == 'kup' + i ? 'Potwierdź' : 'Odbierz', doWydania() >= n[1] ? 'btn' : 'skrot')}${przyciskUsun('nagrody.' + i)}</div>`), 'Dodaj pierwszą nagrodę.')}
    <form data-f="nagroda">${poleDodawania('Nowa nagroda', '<input type="number" name="koszt" min="10" step="10" value="100" required>')}</form>`;

// ---------- Kopia zapasowa ----------
const ustawieniaStare = widoki['Ustawienia'];
widoki['Ustawienia'] = () => ustawieniaStare() + (trybUstawien != 'ogolne' ? '' : `
    <h2>Kopia zapasowa</h2>
    <p>Skopiuj kod i zapisz go np. w notatkach. Aby przywrócić dane, wklej go tutaj.</p>
    <textarea id="kopia" rows="4" placeholder="Kod kopii">${bezpiecznyTekst(kodKopii)}</textarea>
    <div class="skroty">${przycisk('eksport', 0, 'Eksportuj', 'btn')}${przycisk('import', 0, potwierdz == 'import' ? 'Potwierdź import' : 'Importuj', 'skrot')}</div>`);

function wczytajKopie() {
    try {
        const s = JSON.parse(kodKopii);
        const listy = ['habits', 'quit', 'goals', 'ev', 'one'].every(k => Array.isArray(s[k]));
        if (!listy || s.v != 2 || typeof s.xp != 'number') throw 0;
        s.cele ||= [];
        s.dziennik ||= {};
        s.nagrody ||= [];
        s.wydane ||= 0;
        stan = s;
        kodKopii = '';
        projekt = null;
        pokazKomunikat('Dane przywrócone');
    } catch {
        pokazKomunikat('To nie jest poprawny kod');
    }
}

// ---------- Kliknięcia i formularze ----------
document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const { a, i } = b.dataset;
    const poprzednie = potwierdz;
    potwierdz = '';
    if (a == 'ekran') { podEkran = i || null; scrollTo(0, 0); }
    if (a == 'tab') podEkran = null;
    if (a == 'season' && doPotwierdzenia == 'season') { stan.wydane = 0; stan.dziennik = {}; }
    if (a == 'kup') {
        const n = stan.nagrody[i];
        if (doWydania() < n[1]) pokazKomunikat('Za mało XP');
        else if (poprzednie != 'kup' + i) potwierdz = 'kup' + i;
        else { stan.wydane += n[1]; n[2] = (n[2] || 0) + 1; pokazKomunikat('Nagroda Twoja. Ciesz się.'); iskry(e.clientX, e.clientY, 30); }
    }
    if (a == 'eksport') {
        kodKopii = JSON.stringify(stan);
        navigator.clipboard?.writeText(kodKopii).then(
            () => pokazKomunikat('Skopiowano kod'),
            () => pokazKomunikat('Zaznacz i skopiuj kod'));
    }
    if (a == 'import') {
        if (poprzednie != 'import') potwierdz = 'import';
        else wczytajKopie();
    }
});

// Dziennik XP: porównuje stan przed i po każdym kliknięciu.
document.addEventListener('click', e => {
    const akcja = e.target.closest('[data-a]')?.dataset?.a;
    if (akcja == 'season' || akcja == 'import') return;
    const xp = stan.xp, at = [...stan.at];
    setTimeout(() => {
        if (stan.xp == xp) return;
        const dzien = stan.dziennik[DZISIAJ] ||= { xp: 0, at: [0, 0, 0, 0, 0, 0] };
        dzien.xp += stan.xp - xp;
        stan.at.forEach((v, i) => dzien.at[i] += v - at[i]);
        zapisz();
        odswiez();
    });
}, true);

document.addEventListener('input', e => {
    if (e.target.id == 'kopia') kodKopii = e.target.value;
});

document.addEventListener('submit', e => {
    const dane = new FormData(e.target);
    const n = dane.get('n')?.trim();
    if (!n) return;
    if (e.target.dataset.f == 'jutro') stan.ev.push({ n, t: '', d: dodajDni(DZISIAJ, 1) });
    if (e.target.dataset.f == 'nagroda') stan.nagrody.push([n, Math.max(10, +dane.get('koszt') || 100)]);
});

Object.assign(TLUMACZENIA, {
    '‹ Dziś': '‹ Today', 'Twój dzień': 'Your day', 'Twój tydzień': 'Your week', 'XP dzisiaj': 'XP today', 'nawyki': 'habits',
    'kroki i akcje': 'steps and actions', 'Udało się': 'Done', 'Zostało': 'Left', 'Jeszcze nic. Jeden mały krok wystarczy.': 'Nothing yet. One small step is enough.',
    'Wszystko zrobione.': 'All done.', 'Jedna rzecz na jutro': 'One thing for tomorrow', 'Nic jeszcze nie zaplanowane.': 'Nothing planned yet.',
    'Co jutro jest najważniejsze?': 'What matters most tomorrow?', 'XP z ostatnich 7 dni': 'XP over the last 7 days', 'Nawyki': 'Habits',
    'Brak nawyków.': 'No habits.', 'Wnioski': 'Takeaways', 'idzie najlepiej': 'going best', 'wymaga uwagi': 'needs attention',
    'Najbardziej zaniedbany:': 'Most neglected:', 'Dane o atrybutach zbierają się od dziś.': 'Attribute data is collected from today.',
    'Podsumowanie dnia': 'Daily summary', 'Mój tydzień': 'My week', 'Nagrody': 'Rewards', 'Tyle masz do wydania. Poziom się nie cofa.': 'Available to spend. Your level stays.',
    'Odbierz': 'Claim', 'Dodaj pierwszą nagrodę.': 'Add your first reward.', 'Nowa nagroda': 'New reward', 'Odcinek serialu': 'An episode of a show',
    'Godzina grania': 'An hour of gaming', 'Coś dla siebie': 'Something for yourself', 'Za mało XP': 'Not enough XP', 'Nagroda Twoja. Ciesz się.': 'Reward unlocked. Enjoy.',
    'Kopia zapasowa': 'Backup', 'Skopiuj kod i zapisz go np. w notatkach. Aby przywrócić dane, wklej go tutaj.': 'Copy the code and keep it, e.g. in your notes. To restore, paste it here.',
    'Kod kopii': 'Backup code', 'Eksportuj': 'Export', 'Importuj': 'Import', 'Potwierdź import': 'Confirm import', 'Skopiowano kod': 'Code copied',
    'Zaznacz i skopiuj kod': 'Select and copy the code', 'Dane przywrócone': 'Data restored', 'To nie jest poprawny kod': 'That is not a valid code'
});
TLUMACZENIA_WZORY.push([/^(\d+) XP, odebrano (\d+)$/, '$1 XP, claimed $2']);
