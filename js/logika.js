// Dane aplikacji, zapis, daty i punkty XP.

const $ = s => document.querySelector(s);

const formatDaty = (d = new Date) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const dodajDni = (s, n) => {
    const d = new Date(s + 'T12:00');
    d.setDate(d.getDate() + n);
    return formatDaty(d);
};

const ileDni = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

const bezpiecznyTekst = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

const nowyNawyk = (n, a) => ({ n, a, d: [] });

const DZISIAJ = formatDaty();

let stan = {
    start: DZISIAJ,
    xp: 0,
    at: [0, 0, 0, 0],
    active: {},
    habits: [nowyNawyk('Trening', 0), nowyNawyk('Pościelone łóżko', 2), nowyNawyk('Picie wody', 0), nowyNawyk('Poranna rutyna', 2), nowyNawyk('Wieczorna rutyna', 3)],
    quit: [{ n: 'Doomscrolling', since: DZISIAJ, best: 0 }],
    goals: [{ n: 'Prawo jazdy', s: [['Zapisać się na kurs', 0], ['Zdać teorię', 0], ['Zdać praktykę', 0]] }, { n: 'Korona Gór Polski', s: [['Wybrać pierwszy szczyt', 0], ['Zdobyć pierwszy szczyt', 0]] }],
    ev: [],
    one: []
};

try {
    stan = JSON.parse(localStorage.s90) || stan;
}
catch (e) {
}

if (stan.v != 2) {
    const M = [0, 2, 3, 5], mv = (o, d) => {
        const r = [
            d,
            d,
            d,
            d,
            d,
            d
        ];
        o.forEach((x, i) => r[M[i]] = x);
        return r;
    };
    stan.at = mv(stan.at, 0);
    if (stan.want)
        stan.want = mv(stan.want, 5);
    stan.habits.forEach(h => h.a = [M[h.a]]);
    stan.one.forEach(o => o.a = M[o.a]);
    stan.v = 2;
}

const ileXP = (k, o) => PUNKTY_XP[k][o.dif ?? 1];

let okienko = null;

let tekstOgnika = '';

let zakladka = 'Dziś';

let wybranyDzien = DZISIAJ;

let doPotwierdzenia = '';

const zapisz = () => {
    try {
        localStorage.s90 = JSON.stringify(stan);
    }
    catch (e) {
    }
};

function dodajXP(n, a, d = DZISIAJ) {
    const l = stan.xp / 200 | 0, A = [].concat(a);
    stan.xp = Math.max(0, stan.xp + n);
    A.forEach(k => stan.at[k] = Math.max(0, stan.at[k] + n / A.length));
    stan.active[d] = Math.max(0, (stan.active[d] || 0) + (n > 0 ? 1 : -1));
    if (n > 0) {
        const up = (stan.xp / 200 | 0) > l;
        pokazKomunikat(up ? 'Nowy poziom!' : '+' + n + ' XP, ' + A.map(k => ATRYBUTY[k]).join(' + '));
        if (up)
            iskry(innerWidth / 2, innerHeight / 2, 48);
    }
}

const czyNaDzis = (h, d) => !h.days || h.days.includes((new Date(d + 'T12:00').getDay() + 6) % 7);

const seria = h => {
    let d = h.d.includes(DZISIAJ) ? DZISIAJ : dodajDni(DZISIAJ, -1), n = 0;
    for (let k = 0; k < 400; k++) {
        if (h.d.includes(d))
            n++;
        else if (czyNaDzis(h, d))
            break;
        d = dodajDni(d, -1);
    }
    return n;
};

const ranga = () => RANGI.filter(r => (stan.xp / 200 | 0) + 1 >= r[0]).pop();

const cel = () => stan.want || (stan.want = [
    5,
    5,
    5,
    5,
    5,
    5
]);

let last = -1;
