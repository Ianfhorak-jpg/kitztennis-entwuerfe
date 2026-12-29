// Buchungslink: Sobald Michi den Servevo-Link hat, HIER eintragen – dann öffnen ihn alle „Training buchen“-Knöpfe.
const SERVEVO_URL = '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- Sprache ----------
let en = false;
function sprache(neu) {
  en = neu;
  document.documentElement.lang = en ? 'en' : 'de';
  $$('[data-en]').forEach(e => { e.dataset.de ??= e.innerHTML; e.innerHTML = en ? e.dataset.en : e.dataset.de; });
  $$('[data-en-label]').forEach(e => { e.dataset.deLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', en ? e.dataset.enLabel : e.dataset.deLabel); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === 'en') === en));
  try { localStorage.setItem('kts-lang', en ? 'en' : 'de'); } catch {}
  if ($('#lvDetail')) stufe(aktiv);
}

// ---------- Hinweis + Buchung ----------
let uhr;
function hinweis(de, eng) {
  const t = $('#toast'); t.textContent = en ? eng : de; t.classList.add('show');
  clearTimeout(uhr); uhr = setTimeout(() => t.classList.remove('show'), 3200);
}
$$('.js-book').forEach(b => {
  if (SERVEVO_URL) { b.href = SERVEVO_URL; b.target = '_blank'; b.rel = 'noopener'; return; }
  b.addEventListener('click', e => { e.preventDefault(); hinweis('Die Online-Buchung über Servevo startet in Kürze.', 'Online booking via Servevo is coming soon.'); });
});
$$('.js-folgt').forEach(b => b.addEventListener('click', e => { e.preventDefault(); hinweis('Die Detailseite zur Lizenz folgt.', 'The licence detail page will follow.'); }));

// ---------- Kurse: immer höchstens einer offen ----------
const kacheln = $$('.ctile');
function kurs(i) {
  kacheln.forEach(t => { const an = t.dataset.i === i; t.classList.toggle('on', an); t.setAttribute('aria-expanded', an); });
  $$('.course').forEach(k => k.hidden = k.dataset.i !== i);
  const t = $('.ctile.on'), r = t?.parentNode;
  if (t && r.scrollWidth > r.clientWidth) r.scrollTo({ left: t.offsetLeft - 30, behavior: 'smooth' });
}
kacheln.forEach(t => t.addEventListener('click', () => kurs(t.classList.contains('on') ? null : t.dataset.i)));
$$('.chip').forEach(c => c.addEventListener('click', () => {
  $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
  kacheln.forEach(t => t.hidden = c.dataset.f !== 'all' && t.dataset.c !== 'both' && t.dataset.c !== c.dataset.f);
  if ($('.ctile.on')?.hidden) kurs(null);
}));
$$('[data-course]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); $('.chip[data-f=all]')?.click(); kurs(a.dataset.course);
  const z = innerWidth > 760 ? $('.ctiles') : $('.course:not([hidden])');
  scrollTo({ top: z.getBoundingClientRect().top + scrollY - $('header.site').offsetHeight - 28 });
}));

// ---------- Lizenzstufen ----------
let aktiv = 0;
function stufe(i) {
  aktiv = i; const L = STUFEN[i], b = $('#lvDetail');
  $$('.lv').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  b.style.setProperty('--f', `var(--${L.farbe})`);
  $$('[data-k]', b).forEach(e => e.textContent = L[e.dataset.k][+en]);
}
$$('.lv').forEach((b, i) => ['mouseenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => stufe(i))));

// ---------- Karte erst nach Klick laden (DSGVO) ----------
$('#karte')?.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://maps.google.com/maps?q=Seestra%C3%9Fe+37,+6365+Kirchberg+in+Tirol&z=15&output=embed';
  f.title = en ? 'Map: tennis courts in Kirchberg' : 'Karte: Tennisplatz Kirchberg'; f.referrerPolicy = 'no-referrer';
  $('.map').replaceChildren(f);
});

// ---------- Kopfleiste: aktueller Bereich + kleines Logo ----------
const bereiche = $$('main section[id]'); let zuletzt = null;
function rollen() {
  $('header.site').classList.toggle('klein', scrollY > 60);
  let jetzt = ''; bereiche.forEach(s => { if (s.getBoundingClientRect().top < 190) jetzt = s.id; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && bereiche.length) jetzt = bereiche.at(-1).id;
  if (jetzt === zuletzt) return; zuletzt = jetzt;
  $$('.menu a,.subnav a').forEach(a => {
    const an = !!jetzt && a.hash === '#' + jetzt; a.classList.toggle('on', an);
    if (an && a.closest('.subnav')) a.parentNode.scrollTo({ left: a.offsetLeft - 60, behavior: 'smooth' });
  });
}
addEventListener('scroll', rollen, { passive: true }); rollen();

$$('.lang button').forEach(b => b.addEventListener('click', () => sprache(b.dataset.l === 'en')));
let start = null; try { start = localStorage.getItem('kts-lang'); } catch {}
if (start === 'en') sprache(true); else if ($('#lvDetail')) stufe(0);
