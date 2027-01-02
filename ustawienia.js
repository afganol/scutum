// TU NAJŁATWIEJ EDYTOWAĆ: atrybuty, kolory, punkty XP, rangi, misje, cytaty, ikony.

const ATRYBUTY = [
    'Siła',
    'Praca',
    'Inteligencja',
    'Dyscyplina',
    'Kreatywność',
    'Mentalność'
];

const KOLORY_ATRYBUTOW = [
    '#e5604d',
    '#e5a23a',
    '#4c9ae8',
    '#8f7ae5',
    '#d9609b',
    '#3fae8a'
];

const KOLORY_TRUDNOSCI = ['#3fae8a', '#e5a23a', '#e5604d'];

const PUNKTY_XP = { habits: [5, 10, 20], quit: [15, 30, 60], one: [10, 15, 30] };

const RANGI = [
    [1, 'Brąz', '#c07a43'],
    [6, 'Srebro', '#9fa8b3'],
    [12, 'Złoto', '#d9a520'],
    [20, 'Platyna', '#4fb3a9'],
    [30, 'Diament', '#4c9ae8'],
    [40, 'Mistrz', '#a66be0']
];

const MISJE = [
    ['20 minut spaceru bez telefonu', 5],
    ['Przeczytaj 10 stron', 2],
    ['Zrób 30 przysiadów', 0],
    ['Posprzątaj jedno miejsce', 3],
    ['Godzina bez social mediów', 5],
    ['Narysuj lub napisz coś swojego', 4],
    ['Zrób to, co odkładasz', 1],
    ['Wypij szklankę wody zaraz po wstaniu', 3],
    ['Rozciągaj się przez 10 minut', 0],
    ['Napisz trzy rzeczy, za które dziękujesz', 5],
    ['Zadzwoń lub napisz do kogoś bliskiego', 5],
    ['25 minut pracy w pełnym skupieniu', 1],
    ['Połóż się spać bez telefonu', 3],
    ['Wyjdź na świeże powietrze na 15 minut', 0],
    ['Zaplanuj jutrzejszy dzień', 2]
];

const IKONY = {
    'Ustawienia': 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
    'Dziś': 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.500L5 19',
    'Nawyki': 'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5',
    'Cele': 'M5 21V4M5 4h13l-3 4 3 4H5',
    'Plan': 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
    'Postać': 'M12 3a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM4 21c0-8 16-8 16 0'
};

const OKRZYKI = ['Jeden mały krok też się liczy.', 'Hej, to łaskocze!', 'Wierzę w Ciebie.', 'Woda, oddech, do dzieła.'];

const CYTATY_PL = [
    'Nie musisz być dziś idealnie. Wystarczy trochę lepiej niż wczoraj.',
    'Zacznij od dwóch minut. Reszta pójdzie łatwiej.',
    'Motywacja przychodzi po starcie, nie przed nim.',
    'Każde odhaczenie to głos na osobę, którą chcesz być.',
    'Telefon poczeka. Twoje cele nie zrobią się same.',
    'Gorszy dzień to nie koniec serii w Twojej głowie. Wracaj.',
    'Mały krok dziś, duży widok ze szczytu później.'
];

const CYTATY_EN = [
    'You do not need a perfect day, just a slightly better one.',
    'Start with two minutes. The rest gets easier.',
    'Motivation shows up after you start.',
    'Every check is a vote for who you want to be.',
    'Your phone can wait. Your goals will not do themselves.',
    'A bad day is not the end. Come back.',
    'A small step today, a big view from the top later.'
];
