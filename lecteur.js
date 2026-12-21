// « Documents » : le lecteur de pièces, d'après la maquette validée GOU-2 (« je valide le lecteur pdf », 12/09/2026).
// Un tiroir par-dessus l'explorateur : le sommaire numéroté des passages, un onglet par pièce, la page avec ses ZONES
// ENCADRÉES (les passages repérés), et leurs repères dans la marge. Chaque passage dit où il sert : dans les comptes ou
// dans la gouvernance, et y mène (les démonstrations plus bas dans cette page). Tout est inventé : la copropriété, les
// entreprises, les montants. Charger après demos.js.
{
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

// Les pièces : chaque bloc est un paragraphe de la page ; « z » met le bloc dans le cadre du passage n°
const PIECES = {
  pv: { onglet: 'PV de l’AG 2025', page: 6, pages: 14, blocs: [
    { t: 'p', v: 'Le conseil syndical rappelle que la façade sur rue présente des fissures et des éclats d’enduit, constatés lors de la visite du 18 février 2025. Trois entreprises ont été consultées sur un même descriptif.' },
    { t: 'h', v: 'Résolution n° 12 — Ravalement de la façade sur rue', z: 1 },
    { t: 'i', v: 'Majorité requise : article 24.', z: 1 },
    { t: 'p', v: 'L’assemblée générale, après avoir pris connaissance des devis joints à la convocation (annexe 3) et de l’avis du conseil syndical, décide de faire réaliser le ravalement de la façade sur rue.', z: 1 },
    { t: 'table', v: [['Entreprise', 'Délai', 'Montant TTC'], ['Exemple Façades', '7 semaines', '46 900,00 €'], ['Exemple Bâtiment', '9 semaines', '51 300,00 €'], ['Exemple Peinture', '8 semaines', '54 800,00 €']] },
    { t: 'p', v: 'Elle retient l’offre de l’entreprise Exemple Façades, pour un montant de 46 900,00 € TTC, honoraires du syndic compris, financé par un appel de fonds en deux échéances.', z: 2 },
    { t: 'p', v: 'Votent pour : 6 120 tantièmes. Votent contre : 840 tantièmes. S’abstiennent : 310 tantièmes.' },
    { t: 'b', v: 'Cette résolution est adoptée.' },
    { t: 'h', v: 'Résolution n° 13 — Contrat d’entretien des ascenseurs' },
    { t: 'p', v: 'L’assemblée générale renouvelle le contrat d’entretien des ascenseurs pour trois ans…' }
  ] },
  facture: { onglet: 'Facture ravalement', page: 1, pages: 1, blocs: [
    { t: 'h', v: 'Exemple Façades · Facture n° F-2025-118' },
    { t: 'p', v: 'Résidence Les Platanes (fictive), représentée par son syndic · le 15 novembre 2025' },
    { t: 'table', v: [['Désignation', 'Montant TTC'], ['Ravalement de la façade sur rue, selon devis du 3 avril 2025', '46 900,00 €'], ['Reprise d’enduit supplémentaire, 24 m²', '1 300,00 €']] },
    { t: 'b', v: 'Total TTC : 48 200,00 €', z: 3 },
    { t: 'p', v: 'Règlement par virement à 30 jours. Pénalités de retard selon les conditions générales.' }
  ] }
};
// Les passages repérés : où ils sont, et où ils servent
const PASSAGES = [
  { n: 1, quoi: 'Texte voté', piece: 'pv', ou: 'gouvernance', lien: 'Gouvernance · résolution n° 12', ancre: '#gouvernance' },
  { n: 2, quoi: 'Montant voté : 46 900 €', piece: 'pv', ou: 'comptes', lien: 'Comptes · travaux votés', ancre: '#comptes' },
  { n: 3, quoi: 'Montant facturé : 48 200 €', piece: 'facture', ou: 'comptes', lien: 'Comptes · 1 300 € de plus que le devis', ancre: '#comptes' }
];
// Quelle pièce de l'explorateur ouvre quel onglet
const PAR_TITRE = { 'Procès-verbal de l’assemblée': 'pv', 'Devis ravalement, annexe 3': 'pv', 'Ravalement de la façade sur rue': 'facture' };

const ex = $('#docs');
const main = ex?.closest('.app-main');
if (ex && main) {
  const tiroir = el('div', 'lec'); tiroir.hidden = true; tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-label', 'Lecteur de pièces');
  tiroir.innerHTML = `<div class="lec-t"><div><b>Sources de la décision n° 12</b><small>Ravalement de la façade sur rue · AG du 12/06/2025</small></div><button type="button" class="lec-x" aria-label="Fermer le lecteur">×</button></div>
    <div class="lec-som"><b class="lec-som-t">3 passages dans 2 pièces</b><ol></ol></div>
    <div class="lec-ong" role="tablist"></div>
    <div class="lec-zone"><div class="lec-page" tabindex="0" aria-label="La page"></div><div class="lec-marge" aria-hidden="true"></div></div>`;
  main.append(tiroir);
  const som = $('.lec-som ol', tiroir), ong = $('.lec-ong', tiroir), page = $('.lec-page', tiroir), marge = $('.lec-marge', tiroir);
  let courante = 'pv';

  const rond = n => el('span', 'lec-n', String(n));
  PASSAGES.forEach(p => {
    const li = el('li'), b = el('button', 'lec-aller'); b.type = 'button';
    b.append(rond(p.n), el('span', 'lec-quoi', p.quoi), el('small', '', `${PIECES[p.piece].onglet} · p. ${PIECES[p.piece].page}`));
    b.addEventListener('click', () => montrer(p.piece, p.n));
    const a = el('a', 'lec-ou ' + p.ou, p.lien); a.href = p.ancre;
    li.append(b, a); som.append(li);
  });
  Object.entries(PIECES).forEach(([cle, pc]) => {
    const b = el('button', 'lec-o'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.cle = cle;
    b.append(el('span', '', pc.onglet)); PASSAGES.filter(p => p.piece === cle).forEach(p => b.append(rond(p.n)));
    b.addEventListener('click', () => montrer(cle));
    ong.append(b);
  });

  // La page : les blocs d'un même passage sont réunis dans un cadre numéroté
  const dessiner = cle => {
    const pc = PIECES[cle]; page.textContent = ''; marge.textContent = '';
    page.append(el('div', 'lec-pg', `p. ${pc.page} / ${pc.pages}`));
    let cadre = null, num = 0;
    pc.blocs.forEach(bl => {
      let e;
      if (bl.t === 'table') { e = el('table'); bl.v.forEach((r, i) => { const tr = el('tr'); r.forEach(c => tr.append(el(i ? 'td' : 'th', '', c))); e.append(tr); }); }
      else e = el(bl.t === 'h' ? 'h5' : bl.t === 'b' ? 'p' : 'p', bl.t === 'i' ? 'lec-i' : bl.t === 'b' ? 'lec-b' : '', bl.v);
      if (bl.z) {
        if (num !== bl.z) { num = bl.z; cadre = el('div', 'lec-cadre'); cadre.dataset.n = bl.z; cadre.append(rond(bl.z)); page.append(cadre); }
        cadre.append(e);
      } else { num = 0; cadre = null; page.append(e); }
    });
    // Les repères de la marge, à la hauteur de chaque cadre
    const reperer = () => {
      marge.textContent = ''; const h = page.scrollHeight;
      if (h) page.querySelectorAll('.lec-cadre').forEach(c => { const m = rond(c.dataset.n); m.style.top = `calc(${(c.offsetTop / h * 100).toFixed(1)}% - 10px)`; marge.append(m); });
    };
    reperer(); setTimeout(reperer, 120);
    ong.querySelectorAll('.lec-o').forEach(b => b.setAttribute('aria-selected', b.dataset.cle === cle));
    courante = cle;
  };
  const montrer = (cle, n) => {
    if (cle !== courante || !page.childElementCount) dessiner(cle);
    if (!n) { page.scrollTop = 0; return; }
    const c = page.querySelector(`.lec-cadre[data-n="${n}"]`); if (!c) return;
    page.scrollTo({ top: Math.max(0, c.offsetTop - 24), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
  };
  const ouvrir = (cle, n) => { tiroir.hidden = false; main.classList.add('lit'); dessiner(cle); montrer(cle, n); };
  const fermer = () => { tiroir.hidden = true; main.classList.remove('lit'); };
  $('.lec-x', tiroir).addEventListener('click', fermer);
  tiroir.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });

  // Un clic sur une pièce de l'explorateur l'ouvre dans le lecteur
  // (seules les pièces de la résolution n° 12 ont leurs passages repérés dans cet exemple : elles portent « Lire »)
  const liste = $('#docs-t tbody');
  const marquer = () => liste.querySelectorAll('tr').forEach(tr => {
    if (!PAR_TITRE[tr.dataset.titre] || tr.classList.contains('lisible')) return;
    tr.classList.add('lisible'); tr.tabIndex = 0; tr.title = 'Ouvrir dans le lecteur';
    tr.firstElementChild.append(el('span', 'lec-lire', 'Lire'));
  });
  new MutationObserver(marquer).observe(liste, { childList: true }); marquer();
  liste.addEventListener('click', e => {
    const cle = PAR_TITRE[e.target.closest('tr')?.dataset.titre];
    if (cle) ouvrir(cle, cle === 'facture' ? 3 : 1);
  });
  liste.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('tr.lisible')) e.target.closest('tr').click(); });
  // Le lecteur se montre de lui-même, ouvert sur le procès-verbal, quand la section arrive à l'écran
  const vue = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { vue.disconnect(); ouvrir('pv', 1); } }, { threshold: .35 });
  vue.observe(main);
}
}
