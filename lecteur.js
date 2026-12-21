// Le lecteur de pièces, d'après la maquette validée GOU-2 (« je valide le lecteur pdf », 12/09/2026), repris par CTL-1.
// Un tiroir par-dessus l'écran : le sommaire numéroté des passages, un onglet par pièce, la page avec ses ZONES ENCADRÉES
// et leurs repères dans la marge ; et le pointage (« Pointer un passage » : on trace un cadre, « Garder le passage »).
// Il sert deux démonstrations : Documents (l'explorateur) et Contrôle (la décision de chaque dépense s'ouvre au bon
// endroit de sa pièce ; la pièce de la dépense aussi ; celles qui n'ont pas de passage se pointent).
// Tout est inventé : la copropriété, les entreprises, les montants. Charger après demos.js.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const doux = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

// ---------- Les pièces : chaque bloc est un paragraphe ; « z » le met dans la zone nommée ----------
const PIECES = {
  pv: { onglet: 'PV de l’AG 2025', page: 6, pages: 14, blocs: [
    { t: 'p', v: 'Le conseil syndical rappelle que la façade sur rue présente des fissures et des éclats d’enduit, constatés lors de la visite du 18 février 2025. Trois entreprises ont été consultées sur un même descriptif.' },
    { t: 'h', v: 'Résolution n° 12 — Ravalement de la façade sur rue', z: 'pv-res' },
    { t: 'i', v: 'Majorité requise : article 24.', z: 'pv-res' },
    { t: 'p', v: 'L’assemblée générale, après avoir pris connaissance des devis joints à la convocation (annexe 3) et de l’avis du conseil syndical, décide de faire réaliser le ravalement de la façade sur rue.', z: 'pv-res' },
    { t: 'table', v: [['Entreprise', 'Délai', 'Montant TTC'], ['Exemple Façades', '7 semaines', '46 900,00 €'], ['Exemple Bâtiment', '9 semaines', '51 300,00 €'], ['Exemple Peinture', '8 semaines', '54 800,00 €']] },
    { t: 'p', v: 'Elle retient l’offre de l’entreprise Exemple Façades, pour un montant de 46 900,00 € TTC, financé par un appel de fonds en deux échéances.', z: 'pv-montant' },
    { t: 'p', v: 'Elle vote les honoraires du syndic pour le suivi de ces travaux : 3 % HT du montant, soit 1 446,00 € TTC.', z: 'pv-hono' },
    { t: 'p', v: 'Votent pour : 6 120 tantièmes. Votent contre : 840 tantièmes. S’abstiennent : 310 tantièmes.' },
    { t: 'b', v: 'Cette résolution est adoptée.' },
    { t: 'h', v: 'Résolution n° 13 — Contrat d’entretien des ascenseurs' },
    { t: 'p', v: 'L’assemblée générale renouvelle le contrat d’entretien des ascenseurs pour trois ans…' }
  ] },
  devis: { onglet: 'Devis ravalement', page: 2, pages: 2, blocs: [
    { t: 'h', v: 'Exemple Façades · Devis n° D-2025-031 · 3 avril 2025' },
    { t: 'table', v: [['Désignation', 'Montant TTC'], ['Installation de chantier et échafaudage', '9 800,00 €'], ['Traitement des fissures, reprise d’enduit (jusqu’à 40 m²)', '12 600,00 €'], ['Peinture de façade, deux couches', '24 500,00 €']] },
    { t: 'b', v: 'Total TTC : 46 900,00 €', z: 'devis-total' },
    { t: 'p', v: 'Bon pour accord, pour le syndicat des copropriétaires, le 8 juillet 2025.', z: 'devis-signe' }
  ] },
  facture: { onglet: 'Facture ravalement', page: 1, pages: 1, blocs: [
    { t: 'h', v: 'Exemple Façades · Facture n° F-2025-118 · 15 novembre 2025' },
    { t: 'p', v: 'Résidence Les Platanes (fictive), représentée par son syndic.' },
    { t: 'table', v: [['Désignation', 'Montant TTC'], ['Ravalement de la façade sur rue, selon devis du 3 avril 2025', '46 900,00 €']] },
    { t: 'table', v: [['Travaux supplémentaires', 'Montant TTC'], ['Reprise d’enduit au-delà de 40 m², 24 m²', '1 300,00 €']], z: 'fac-sup' },
    { t: 'b', v: 'Total TTC : 48 200,00 €', z: 'fac-total' },
    { t: 'p', v: 'Règlement par virement à 30 jours.' }
  ] },
  asc: { onglet: 'Facture ascenseurs', page: 1, pages: 1, blocs: [
    { t: 'h', v: 'Exemple Ascenseurs · Facture n° A-2025-007 · 31 mars 2025' },
    { t: 'p', v: 'Entretien des ascenseurs A et B, selon contrat du 1er janvier 2024.' },
    { t: 'table', v: [['Période', 'Montant TTC'], ['1er trimestre 2025, deux appareils', '1 842,00 €']] },
    { t: 'b', v: 'Total TTC : 1 842,00 €', z: 'asc-total' }
  ] },
  assu: { onglet: 'Avenant assurance', page: 1, pages: 3, blocs: [
    { t: 'h', v: 'Exemple Assurances · Avenant n° 3 au contrat multirisque immeuble' },
    { t: 'p', v: 'Le présent avenant prend effet au 1er janvier 2025. Il porte la valeur assurée des bâtiments A, B et C à leur valeur de reconstruction à neuf.' },
    { t: 'p', v: 'Garanties : incendie, dégâts des eaux, responsabilité civile du syndicat, bris de glace des parties communes.' },
    { t: 'b', v: 'Prime annuelle TTC : 6 310,40 €, payable au 1er janvier.' },
    { t: 'p', v: 'Les autres conditions du contrat restent inchangées.' }
  ] },
  contrat: { onglet: 'Contrat de syndic', page: 4, pages: 9, blocs: [
    { t: 'h', v: 'Article 7.2 — Honoraires pour travaux' },
    { t: 'p', v: 'Pour les travaux votés par l’assemblée générale hors budget prévisionnel, le syndic perçoit des honoraires de suivi.' },
    { t: 'b', v: 'Taux : 3 % HT du montant des travaux, soit 1 446,00 € TTC pour le ravalement voté le 12 juin 2025.' },
    { t: 'p', v: 'Ces honoraires sont votés en même temps que les travaux.' }
  ] },
  budget: { onglet: 'PV de l’AG 2024', page: 3, pages: 11, blocs: [
    { t: 'h', v: 'Résolution n° 5 — Budget prévisionnel de l’exercice 2025' },
    { t: 'p', v: 'L’assemblée générale approuve le budget prévisionnel de l’exercice 2025, pour un montant total de 58 900,00 €, réparti comme suit :' },
    { t: 'p', v: 'Entretien des ascenseurs : 7 400,00 €', z: 'bud-asc' },
    { t: 'p', v: 'Assurance de l’immeuble : 6 300,00 €', z: 'bud-assu' },
    { t: 'p', v: 'Eau, électricité des parties communes : 9 800,00 €' },
    { t: 'p', v: 'Ménage et entretien courant : 21 400,00 €' },
    { t: 'b', v: 'Cette résolution est adoptée.' }
  ] },
  urgence: { onglet: 'Lettre du syndic', page: 1, pages: 1, blocs: [
    { t: 'h', v: 'Cabinet Exemple, syndic · Lettre aux copropriétaires · 9 septembre 2025' },
    { t: 'p', v: 'Une fuite sur la colonne d’eau du bâtiment B a été constatée le 8 septembre 2025. Elle menaçait les logements des étages inférieurs.', z: 'urg-objet' },
    { t: 'p', v: 'Nous avons fait intervenir l’entreprise Exemple Plomberie le jour même : recherche de fuite et remplacement de trois mètres de colonne.', z: 'urg-objet' },
    { t: 'b', v: 'Ces travaux urgents seront soumis à la ratification de la prochaine assemblée générale.', z: 'urg-ratif' }
  ] },
  plomb: { onglet: 'Facture plomberie', page: 1, pages: 1, blocs: [
    { t: 'h', v: 'Exemple Plomberie · Facture n° P-2025-044 · 12 septembre 2025' },
    { t: 'table', v: [['Désignation', 'Montant TTC'], ['Recherche de fuite, bâtiment B', '640,00 €'], ['Remplacement de 3 m de colonne d’eau', '2 840,00 €']] },
    { t: 'b', v: 'Total TTC : 3 480,00 €', z: 'plomb-total' }
  ] },
  jugement: { onglet: 'Jugement du 14/03/2025', page: 4, pages: 6, blocs: [
    { t: 'h', v: 'Tribunal judiciaire (fictif) · Jugement du 14 mars 2025' },
    { t: 'p', v: 'Le copropriétaire du lot 7 (fictif) demandait réparation d’un dégât des eaux venu d’une canalisation commune.' },
    { t: 'b', v: 'Le tribunal condamne le syndicat des copropriétaires à lui payer 2 600,00 € en réparation de son préjudice.', z: 'jug-montant' },
    { t: 'p', v: 'Le surplus des demandes est rejeté.' }
  ] },
  releve: { onglet: 'Relevé bancaire, avril 2025', page: 1, pages: 2, blocs: [
    { t: 'h', v: 'Banque Exemple · Compte du syndicat des copropriétaires · avril 2025' },
    { t: 'table', v: [['Date', 'Libellé', 'Débit'], ['03/04/2025', 'Virement, indemnité lot 7, jugement du 14/03/2025', '2 600,00 €']], z: 'rel-ind' },
    { t: 'table', v: [['Date', 'Libellé', 'Débit'], ['10/04/2025', 'Prélèvement, électricité des parties communes', '412,30 €']] }
  ] }
};

// ---------- Les sources : ce qu'on ouvre, et les passages repérés (n → zone d'une pièce) ----------
const SOURCES = {
  // Ce qui autorise chaque dépense (colonne « Décision » du contrôle)
  d12: { titre: 'Résolution n° 12', sous: 'AG du 12/06/2025 · Ravalement de la façade sur rue', passages: [
    { quoi: 'Texte voté', zone: 'pv-res' }, { quoi: 'Montant voté : 46 900 €', zone: 'pv-montant' }] },
  d12h: { titre: 'Résolution n° 12', sous: 'AG du 12/06/2025 · Honoraires du syndic sur travaux', passages: [{ quoi: 'Honoraires votés : 1 446 €', zone: 'pv-hono' }] },
  'b-asc': { titre: 'Budget 2025', sous: 'AG du 11/06/2024 · résolution n° 5', passages: [{ quoi: 'Prévu : 7 400 € pour l’année', zone: 'bud-asc' }] },
  'b-assu': { titre: 'Budget 2025', sous: 'AG du 11/06/2024 · résolution n° 5', passages: [{ quoi: 'Prévu : 6 300 € pour l’année', zone: 'bud-assu' }] },
  urgence: { titre: 'Travaux urgents', sous: 'Lettre du syndic du 09/09/2025 · à ratifier à la prochaine AG', passages: [
    { quoi: 'Ce qui a été fait, et pourquoi', zone: 'urg-objet' }, { quoi: 'À ratifier par la prochaine AG', zone: 'urg-ratif' }] },
  jugement: { titre: 'Jugement du 14/03/2025', sous: 'Tribunal judiciaire (fictif) · dégât des eaux du lot 7', passages: [{ quoi: 'Montant fixé : 2 600 €', zone: 'jug-montant' }] },
  // Ce qui prouve chaque dépense (colonne « Pièce »)
  ravalement: { titre: 'Sources de la dépense', sous: 'Ravalement de la façade sur rue · 48 200,00 €', passages: [
    { quoi: 'Montant facturé : 48 200 €', zone: 'fac-total' }, { quoi: 'Supplément : 1 300 €', zone: 'fac-sup' },
    { quoi: 'Devis signé : 46 900 €', zone: 'devis-total' }, { quoi: 'Montant voté : 46 900 €', zone: 'pv-montant' }
  ] },
  ascenseurs: { titre: 'Sources de la dépense', sous: 'Entretien des ascenseurs, 1er trimestre · 1 842,00 €', passages: [{ quoi: 'Montant facturé : 1 842 €', zone: 'asc-total' }] },
  fuite: { titre: 'Sources de la dépense', sous: 'Fuite sur la colonne d’eau, bâtiment B · 3 480,00 €', passages: [{ quoi: 'Montant facturé : 3 480 €', zone: 'plomb-total' }] },
  indemnite: { titre: 'Sources de la dépense', sous: 'Indemnité au lot 7, dégât des eaux · 2 600,00 €', passages: [{ quoi: 'Virement : 2 600 €', zone: 'rel-ind' }] },
  assurance: { titre: 'Sources de la dépense', sous: 'Assurance de l’immeuble · 6 310,40 €', piece: 'assu', passages: [] },
  honoraires: { titre: 'Sources de la dépense', sous: 'Honoraires du syndic sur travaux · 1 446,00 €', piece: 'contrat', passages: [] }
};
const ZONE_PIECE = {}; Object.entries(PIECES).forEach(([k, p]) => p.blocs.forEach(b => { if (b.z) ZONE_PIECE[b.z] = k; }));
const pieceDe = p => p.piece || ZONE_PIECE[p.zone];
const CE_QUIL_PROUVE = ['Montant payé', 'Dépense', 'Date', 'Texte voté'];

// ---------- Un lecteur, posé dans le cadre (app-main) d'une démonstration ----------
function creer(main) {
  main.classList.add('avec-lecteur');
  const tiroir = el('div', 'lec'); tiroir.hidden = true; tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-label', 'Lecteur de pièces');
  tiroir.innerHTML = `<div class="lec-t"><div><b></b><small></small></div><button type="button" class="lec-x" aria-label="Fermer le lecteur">×</button></div>
    <div class="lec-band" hidden></div>
    <div class="lec-som"><b class="lec-som-t"></b><ol></ol></div>
    <div class="lec-ong" role="tablist"></div>
    <div class="lec-zone"><div class="lec-page" tabindex="0" aria-label="La page"></div><div class="lec-marge" aria-hidden="true"></div></div>
    <div class="lec-pt" hidden><div class="lec-pt-l"><b>Nouveau passage</b><label>ce qu’il prouve <select></select></label></div>
      <div class="lec-pt-txt">Tracez un cadre : le texte qu’il couvre s’écrit ici, pendant le tracé.</div>
      <div class="lec-pt-b"><button type="button" class="lec-garder" disabled>Garder le passage</button><button type="button" class="lec-annuler">Annuler (Échap)</button></div></div>`;
  main.append(tiroir);
  const som = $('.lec-som ol', tiroir), ong = $('.lec-ong', tiroir), page = $('.lec-page', tiroir), marge = $('.lec-marge', tiroir);
  const band = $('.lec-band', tiroir), pt = $('.lec-pt', tiroir), ptTxt = $('.lec-pt-txt', tiroir), garder = $('.lec-garder', tiroir);
  CE_QUIL_PROUVE.forEach(c => $('select', pt).append(el('option', '', c)));
  let src = null, courante = null, pointage = null;
  const ici = main.closest('section')?.id; // un passage ne renvoie pas vers la démonstration où il est déjà
  const rond = n => el('span', 'lec-n', String(n));
  const numero = zone => src.passages.findIndex(p => p.zone === zone) + 1;

  const sommaire = () => {
    const n = src.passages.length, pcs = new Set(src.passages.map(pieceDe));
    $('.lec-som-t', tiroir).textContent = src.mot === 'zone'
      ? (n ? `${n} zone${n > 1 ? 's' : ''} encadrée${n > 1 ? 's' : ''} sur cette pièce` : 'Aucune zone encadrée sur cette pièce')
      : n ? `${n} passage${n > 1 ? 's' : ''} dans ${pcs.size} pièce${pcs.size > 1 ? 's' : ''}` : 'Aucun passage pointé';
    som.textContent = '';
    src.passages.forEach((p, i) => {
      const li = el('li'), b = el('button', 'lec-aller'), pc = PIECES[pieceDe(p)]; b.type = 'button';
      b.append(rond(i + 1), el('span', 'lec-quoi', p.quoi), el('small', '', `${pc.onglet} · p. ${pc.page}`));
      b.addEventListener('click', () => montrer(pieceDe(p), i + 1));
      li.append(b);
      if (p.lien && p.ancre !== '#' + ici) { const a = el('a', 'lec-ou ' + p.ou, p.lien); a.href = p.ancre; li.append(a); }
      som.append(li);
    });
    // Un onglet par pièce citée (et la pièce à pointer)
    ong.textContent = '';
    const cles = [...new Set([...src.passages.map(pieceDe), src.piece].filter(Boolean))];
    cles.forEach(cle => {
      const b = el('button', 'lec-o'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.cle = cle;
      b.append(el('span', '', PIECES[cle].onglet)); src.passages.forEach((p, i) => { if (pieceDe(p) === cle) b.append(rond(i + 1)); });
      b.addEventListener('click', () => montrer(cle)); ong.append(b);
    });
  };

  // La page : les blocs d'une même zone repérée sont réunis dans un cadre numéroté ; les cadres tracés à la main s'y posent
  const dessiner = cle => {
    const pc = PIECES[cle]; page.textContent = ''; courante = cle;
    page.append(el('div', 'lec-pg', `p. ${pc.page} / ${pc.pages}`));
    let cadre = null, zone = null;
    pc.blocs.forEach(bl => {
      let e;
      if (bl.t === 'table') { e = el('table'); bl.v.forEach((r, i) => { const tr = el('tr'); r.forEach(c => tr.append(el(i ? 'td' : 'th', '', c))); e.append(tr); }); }
      else e = el(bl.t === 'h' ? 'h5' : 'p', bl.t === 'i' ? 'lec-i' : bl.t === 'b' ? 'lec-b' : '', bl.v);
      const n = bl.z ? numero(bl.z) : 0;
      if (n) {
        if (zone !== bl.z) { zone = bl.z; cadre = el('div', 'lec-cadre'); cadre.dataset.n = n; cadre.append(rond(n)); page.append(cadre); }
        cadre.append(e);
      } else { zone = null; cadre = null; page.append(e); }
    });
    src.passages.forEach((p, i) => { if (p.libre && p.piece === cle) { const c = el('div', 'lec-cadre libre'); c.dataset.n = i + 1; Object.assign(c.style, p.libre); c.append(rond(i + 1)); page.append(c); } });
    const reperer = () => {
      marge.textContent = ''; const h = page.scrollHeight;
      if (h) $$('.lec-cadre', page).forEach(c => { const m = rond(c.dataset.n); m.style.top = `calc(${(c.offsetTop / h * 100).toFixed(1)}% - 10px)`; marge.append(m); });
    };
    reperer(); setTimeout(reperer, 120);
    $$('.lec-o', ong).forEach(b => b.setAttribute('aria-selected', b.dataset.cle === cle));
  };
  const montrer = (cle, n) => {
    if (cle !== courante) dessiner(cle);
    if (!n) { page.scrollTop = 0; return; }
    const c = $(`.lec-cadre[data-n="${n}"]`, page); if (!c) return;
    page.scrollTo({ top: Math.max(0, c.offsetTop - 24), behavior: doux() });
    c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
  };

  // ---------- Le pointage : tracer un cadre sur la page, garder le passage ----------
  let trace = null, depart = null;
  const point = e => { const r = page.getBoundingClientRect(); return { x: e.clientX - r.left + page.scrollLeft, y: e.clientY - r.top + page.scrollTop }; };
  const couvert = () => {
    if (!trace) return '';
    const a = trace.getBoundingClientRect();
    return $$('p, h5, td', page).filter(x => { const b = x.getBoundingClientRect(); return b.right > a.left && b.left < a.right && b.bottom > a.top && b.top < a.bottom; })
      .map(x => x.textContent).join(' · ').slice(0, 160);
  };
  const poser = (a, b) => {
    const l = Math.min(a.x, b.x), t = Math.min(a.y, b.y);
    Object.assign(trace.style, { left: l + 'px', top: t + 'px', width: Math.abs(a.x - b.x) + 'px', height: Math.abs(a.y - b.y) + 'px' });
    ptTxt.textContent = couvert() || 'Le cadre ne couvre aucun mot pour l’instant.';
  };
  const neuf = () => { trace?.remove(); trace = el('div', 'lec-cadre libre brouillon'); page.append(trace); };
  // À la souris : on trace en glissant. Au doigt : glisser fait défiler la pièce ; on touche un coin, puis le coin opposé.
  let coin = null, touche = null;
  page.addEventListener('pointerdown', e => {
    if (!pointage || e.button > 0) return;
    if (e.pointerType === 'touch') { touche = point(e); return; }
    e.preventDefault(); try { page.setPointerCapture(e.pointerId); } catch { /* sans capture, le tracé reste possible */ } depart = point(e); neuf();
  });
  page.addEventListener('pointermove', e => { if (pointage && depart) poser(depart, point(e)); });
  const fin = () => { if (!depart) return; depart = null; const ok = trace && trace.offsetWidth > 12 && trace.offsetHeight > 8; garder.disabled = !ok; if (!ok) { trace?.remove(); trace = null; } };
  page.addEventListener('pointerup', e => {
    if (pointage && e.pointerType === 'touch' && touche) {
      const p = point(e), tape = Math.hypot(p.x - touche.x, p.y - touche.y) < 10; touche = null;
      if (!tape) return;
      if (!coin) { coin = p; neuf(); poser(p, { x: p.x + 6, y: p.y + 6 }); ptTxt.textContent = 'Premier coin posé : touchez maintenant le coin opposé.'; garder.disabled = true; }
      else { poser(coin, p); coin = null; const ok = trace.offsetWidth > 12 && trace.offsetHeight > 8; garder.disabled = !ok; }
      return;
    }
    fin();
  });
  page.addEventListener('pointercancel', () => { touche = null; fin(); });
  const finirPointage = () => { pointage = null; coin = null; touche = null; page.classList.remove('pointage'); band.hidden = true; pt.hidden = true; garder.disabled = true; ptTxt.textContent = 'Tracez un cadre : le texte qu’il couvre s’écrit ici, pendant le tracé.'; };
  $('.lec-annuler', pt).addEventListener('click', () => { trace?.remove(); trace = null; finirPointage(); });
  garder.addEventListener('click', () => {
    if (!trace || !pointage) return;
    const s = trace.style, libre = { left: s.left, top: s.top, width: s.width, height: s.height };
    src.passages.push({ quoi: $('select', pt).value + ' : ' + (couvert() || 'cadre tracé').slice(0, 60), piece: courante, libre });
    trace.remove(); trace = null; const quand = pointage.quand; finirPointage();
    sommaire(); dessiner(courante); montrer(courante, src.passages.length); quand?.();
  });

  const ouvrir = (cle, opts = {}) => {
    src = typeof cle === 'string' ? SOURCES[cle] : cle; finirPointage();
    $('.lec-t b', tiroir).textContent = src.titre; $('.lec-t small', tiroir).textContent = src.sous;
    tiroir.hidden = false; main.classList.add('lit'); sommaire();
    const n = opts.n || (src.passages.length ? 1 : 0), cle1 = n ? pieceDe(src.passages[n - 1]) : src.piece;
    courante = null; dessiner(cle1); montrer(cle1, n);
    if (opts.pointer) {
      pointage = { quand: opts.quand }; page.classList.add('pointage'); band.hidden = false; pt.hidden = false;
      band.textContent = 'Pointage en cours… Encadrez le passage qui prouve la dépense : à la souris, tracez le cadre ; au doigt, touchez un coin puis le coin opposé. Puis « Garder le passage ».';
      $('select', pt).value = 'Montant payé';
    }
  };
  const fermer = () => { finirPointage(); tiroir.hidden = true; main.classList.remove('lit'); };
  $('.lec-x', tiroir).addEventListener('click', fermer);
  // Échap : annule d'abord un pointage en cours, sinon ferme
  const echap = () => { if (pointage) $('.lec-annuler', pt).click(); else fermer(); };
  tiroir.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); echap(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tiroir.hidden && !tiroir.contains(e.target)) echap(); });
  // Un clic ailleurs ferme le lecteur (demande du 21/12). Seul compte l'endroit où le geste COMMENCE : un tracé, un appui
  // long ou un glissé commencé dans le lecteur ne le ferme jamais, même s'il finit dehors. Un pointage en cours n'est pas
  // perdu sans signe : ce premier clic ailleurs l'annule (comme « Annuler (Échap) ») et le lecteur reste ouvert.
  // Un clic sur ce qui ouvre un lecteur (une pièce « Lire », une décision, « À pointer ») le laisse faire.
  document.addEventListener('pointerdown', e => {
    if (tiroir.hidden || tiroir.contains(e.target)) return;
    if (pointage) { $('.lec-annuler', pt).click(); return; }
    if (e.target.closest('tr.lisible, .lec-dec, .lec-piece')) return;
    fermer();
  }, true);
  return { ouvrir, fermer, pointes: () => src?.passages.length };
}

// ---------- 1. Documents : l'explorateur et le lecteur ----------
// Ici, un document s'ouvre juste sur lui-même (demande du 21/12) : sa page, ses zones encadrées numérotées, leurs repères en
// marge ; aucune décision, aucun lien vers les comptes. Les zones se nomment par leurs premiers mots.
const PAR_TITRE = { 'Procès-verbal de l’assemblée': 'pv', 'Devis ravalement, annexe 3': 'devis', 'Ravalement de la façade sur rue': 'facture', 'Entretien des ascenseurs, 1er trimestre': 'asc', 'Assurance de l’immeuble, avenant': 'assu', "Assurance de l'immeuble, avenant": 'assu' };
const document_ = (cle, titre, dossier) => {
  const zones = [...new Set(PIECES[cle].blocs.filter(b => b.z).map(b => b.z))];
  const premiers = z => { const b = PIECES[cle].blocs.find(x => x.z === z); const v = Array.isArray(b.v) ? b.v[1].join(' · ') : b.v; return v.length > 56 ? v.slice(0, 54) + '…' : v; };
  return { titre, sous: dossier, piece: cle, mot: 'zone', passages: zones.map(z => ({ quoi: premiers(z), zone: z })) };
};
const ex = $('#docs'), mainDocs = ex?.closest('.app-main');
if (ex && mainDocs) {
  const L = creer(mainDocs), liste = $('#docs-t tbody');
  // Une pièce par titre ; la facture d'ascenseurs de 2026 n'a pas de page dans cet exemple (seule celle du 31/03/2025)
  const cleDe = tr => { const c = PAR_TITRE[tr?.dataset.titre]; return c === 'asc' && tr.children[3]?.textContent.trim() !== '31/03/2025' ? null : c; };
  const marquer = () => $$('tr', liste).forEach(tr => {
    if (!cleDe(tr) || tr.classList.contains('lisible')) return;
    tr.classList.add('lisible'); tr.tabIndex = 0; tr.title = 'Ouvrir dans le lecteur';
    tr.firstElementChild.append(el('span', 'lec-lire', 'Lire'));
  });
  new MutationObserver(marquer).observe(liste, { childList: true }); marquer();
  const lire = tr => { const cle = cleDe(tr); if (cle) L.ouvrir(document_(cle, tr.dataset.titre, [$('#docs-fil')?.textContent, tr.children[2]?.textContent].filter(x => x && x.trim() !== '·').join(' › '))); };
  liste.addEventListener('click', e => lire(e.target.closest('tr')));
  liste.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('tr.lisible')) lire(e.target.closest('tr')); });
  const vue = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { vue.disconnect(); lire($$('tr.lisible', liste)[0]); } }, { threshold: .35 });
  vue.observe(mainDocs);
}

// ---------- 2. Contrôle : la décision et la pièce de chaque dépense s'ouvrent au bon endroit ; sans passage, on pointe ----------
// demos.js dessine le tableau : chaque ligne porte data-cle (la dépense), la cellule .c-piece reçoit le bouton de la pièce,
// et le bouton .lec-dec de la décision porte data-src.
const tbC = $('#comptes-t tbody'), mainC = tbC?.closest('.app-main');
if (tbC && mainC) {
  const L = creer(mainC);
  tbC.addEventListener('click', e => { const d = e.target.closest('.lec-dec'); if (d && SOURCES[d.dataset.src]) L.ouvrir(d.dataset.src, { n: 1 }); });
  // Le bouton de chaque dépense se déduit toujours des passages gardés : il survit au redessin du tableau
  const pointes = new Set();
  const etiqueter = b => {
    const n = SOURCES[b.dataset.cle].passages.length, fait = pointes.has(b.dataset.cle);
    b.className = 'lec-piece' + (n ? (fait ? ' pointe' : '') : ' a-pointer');
    b.textContent = n ? `${fait ? '✓ ' : ''}${n} passage${n > 1 ? 's' : ''}` : 'À pointer';
    b.title = n ? 'Ouvrir la pièce au bon endroit' : 'Ouvrir la pièce et pointer le passage qui prouve la dépense';
  };
  const marquer = () => $$('tr', tbC).forEach(tr => {
    const cle = tr.dataset.cle, td = tr.querySelector('.c-piece');
    if (!SOURCES[cle] || !td || td.querySelector('.lec-piece')) return;
    const b = el('button'); b.type = 'button'; b.dataset.cle = cle; etiqueter(b);
    b.addEventListener('click', () => L.ouvrir(cle, SOURCES[cle].passages.length ? { n: 1 } : { pointer: true, quand: () => { pointes.add(cle); $$('.lec-piece', tbC).forEach(etiqueter); } }));
    td.append(b);
  });
  new MutationObserver(marquer).observe(tbC, { childList: true }); marquer();
}
}
