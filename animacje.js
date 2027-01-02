// Płynne animacje. Chcesz szybciej lub wolniej? Zmień czasy w CZAS (w milisekundach).

const CZAS = { ekran: 420, odstep: 45, pasek: 700, okienko: 380 };
const SPREZYNA = 'cubic-bezier(.22, 1.2, .36, 1)';
const GLADKO = 'cubic-bezier(.22, .8, .24, 1)';
const bezRuchu = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const wszystkie = s => Array.from(document.querySelectorAll(s));
const widok = () => [zakladka, podEkran, projekt].join('|');
const pozycja = () => Object.keys(widoki).indexOf(zakladka) + (podEkran || projekt != null ? 0.5 : 0);

// Elementy ekranu wjeżdżają jeden po drugim.
function wjazd(kierunek) {
    Array.from($('#app').children || []).forEach((el, i) => el.animate(
        [{ opacity: 0, transform: `translate(${kierunek * 24}px, 10px)` }, { opacity: 1, transform: 'none' }],
        { duration: CZAS.ekran, delay: Math.min(i, 8) * CZAS.odstep, easing: GLADKO, fill: 'backwards' }));
}

// Liczby „nabijają się” od zera.
function licz() {
    wszystkie('.big, .liczby b').forEach(el => {
        const cel = Number(el.textContent);
        if (!cel || el.id == 'sec') return;
        const start = performance.now();
        const krok = t => {
            const p = Math.min(1, (t - start) / 600);
            el.textContent = Math.round(cel * p);
            if (p < 1) requestAnimationFrame(krok);
        };
        requestAnimationFrame(krok);
    });
}

const odswiezBezAnimacji = odswiez;
odswiez = function () {
    if (bezRuchu()) return odswiezBezAnimacji();
    const przed = {
        widok: widok(), pozycja: pozycja(), miesiac,
        odhaczone: wszystkie('#app .ck.on').map(e => e.dataset.a + e.dataset.i),
        paski: wszystkie('#app .bar i').map(e => e.style.width),
        pierscienie: wszystkie('#app .ring .v').map(e => e.getAttribute('stroke-dashoffset')),
        okienko: $('#sheet').className == 'on' ? $('#sheet').innerHTML : ''
    };
    odswiezBezAnimacji();

    if (przed.widok != widok()) {
        wjazd(pozycja() >= przed.pozycja ? 1 : -1);
        licz();
        $('#nav .on svg')?.animate?.([{ transform: 'scale(.7)' }, { transform: 'scale(1)' }], { duration: 450, easing: SPREZYNA });
    } else {
        // Ten sam ekran: paski i pierścienie płynnie przechodzą od starej wartości do nowej.
        // Fala tylko przy świeżo odhaczonym kółku.
        wszystkie('#app .ck.on').filter(e => !przed.odhaczone.includes(e.dataset.a + e.dataset.i)).forEach(el => el.animate(
            [{ transform: 'scale(.6)', boxShadow: '0 0 0 0 var(--red)' }, { transform: 'scale(1.2)', offset: .5 }, { transform: 'scale(1)', boxShadow: '0 0 0 14px transparent' }],
            { duration: 550, easing: GLADKO }));
        wszystkie('#app .bar i').forEach((el, i) => {
            if (przed.paski[i] != null && przed.paski[i] != el.style.width)
                el.animate([{ width: przed.paski[i] }, { width: el.style.width }], { duration: CZAS.pasek, easing: GLADKO });
        });
        wszystkie('#app .ring .v').forEach((el, i) => {
            const stare = przed.pierscienie[i], nowe = el.getAttribute('stroke-dashoffset');
            if (stare != null && stare != nowe)
                el.animate([{ strokeDashoffset: stare }, { strokeDashoffset: nowe }], { duration: CZAS.pasek, easing: GLADKO });
        });
    }

    // Kalendarz: siatka przesuwa się w stronę wybranego miesiąca.
    if (przed.miesiac != miesiac)
        $('.miesiac')?.animate?.([{ opacity: 0, transform: `translateX(${miesiac > przed.miesiac ? 60 : -60}px)` }, { opacity: 1, transform: 'none' }], { duration: CZAS.ekran, easing: GLADKO });

    // Okienko: sprężyste otwarcie i miękkie zamknięcie.
    const otwarte = $('#sheet').className == 'on';
    if (otwarte && !przed.okienko)
        $('#sheet > div')?.animate?.([{ opacity: 0, transform: 'translateY(40px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: CZAS.okienko, easing: SPREZYNA });
    if (!otwarte && przed.okienko) {
        const duch = document.createElement('div');
        duch.className = 'duch';
        duch.innerHTML = przed.okienko.replace(/ id="[^"]*"/g, '');
        document.body.append(duch);
        duch.animate?.([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
        setTimeout(() => duch.remove(), 220);
    }
};

// Pierwsze wejście do aplikacji.
if (!bezRuchu()) { wjazd(0); licz(); }
