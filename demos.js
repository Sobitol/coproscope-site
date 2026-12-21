// Démos du site : copropriété inventée, rien n'est envoyé nulle part.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const quandVisible = (node, fn, seuil = .35) => { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: seuil }); o.observe(node); };



// ---------- Le menu de gauche du produit, dans chaque cadre ----------
$$('.app-side[data-on]').forEach(a => {
  a.append(el('b', '', 'CoproScope'), el('small', '', 'ACTIVITÉS'));
  [['01', 'Tableau de bord'], ['TK', 'Tickets'], ['03', 'Pièces manquantes'], ['04', 'Travaux suivis'], ['06', 'Contrôle'], ['CP', 'Copropriétaires']].forEach(([k, t]) => { const s = el('span', t === a.dataset.on ? 'on' : '', t); s.dataset.k = k; a.append(s); });
  a.append(el('small', '', 'DOCUMENTS')); const d = el('span', a.dataset.on === 'Documents' ? 'on' : '', 'Documents'); d.dataset.k = '08'; a.append(d);
});

// ---------- 2. La recherche (REC-5) : barre flottante, volet qui suit la surbrillance ----------
const TYPES = { Ticket: '#1d5fd8', Contrat: '#2e7d4f', Devis: '#b5651d', 'Procès-verbal': '#3b4a5a', Facture: '#6750a4', Lot: '#7b3fd1', Résolution: '#0e7490', Règlement: '#9a2d24' };
const ACTIONS = { Ticket: ['Relancer le syndic', 'Ajouter une note', 'Mettre quelqu’un dans la boucle'], Résolution: ['Voir la décision, la dépense et ses pièces', 'Demander une pièce au syndic'], Règlement: ['Citer dans une demande', 'Voir les modificatifs'], Lot: ['Ouvrir le dossier du copropriétaire', 'Créer un ticket sur ce lot'], Facture: ['Rapprocher de sa décision', 'Demander une pièce au syndic'], Devis: ['Inscrire à l’assemblée', 'Comparer'], Contrat: ['Voir les échéances', 'Créer un ticket'], 'Procès-verbal': ['Voir les résolutions', 'Exporter'] };
const PIECES = [
  ['Ticket', "Ascenseur B en panne, cabine bloquée au 3e", 'ouvert', '03/03/2026', [['État', 'ouvert depuis le 03/03/2026'], ['Lieu', 'bâtiment B'], ['Qui répare', 'ASCENSEURS DURAND (fictif)'], ['Attendu', "rapport d'intervention"]]],
  ['Contrat', "Ascenseur B, contrat d'entretien", 'en cours', '01/01/2024', [['Échéance', '31/12/2026'], ['Prestataire', 'ASCENSEURS DURAND (fictif)'], ['Lié à', '2 tickets, 4 factures']]],
  ['Devis', 'Ascenseur B, remplacement des câbles', 'à voter', '12/02/2026', [['Montant', '8 450 € TTC'], ['État', "annexé à la convocation de l'assemblée 2026"]]],
  ['Résolution', 'Résolution 12 : ravalement de la façade sur rue', 'adoptée', '12/06/2025', [['Assemblée', 'du 12/06/2025'], ['Montant voté', '46 900 € TTC'], ['Lié à', 'devis signé, facture payée'], ['Manque', 'procès-verbal de réception']]],
  ['Règlement', 'Règlement de copropriété, article 8 : usage des parties communes', '', '1987', [['Chapitre', 'Parties communes'], ['Modifié', 'par le modificatif de 2009']]],
  ['Lot', 'État descriptif de division : lot B14', '1 ticket ouvert', '', [['Situation', 'bâtiment B, 3e étage'], ['Tantièmes', '312 / 10 000'], ['Copropriétaire', 'Copropriétaire 12']]],
  ['Ticket', 'Interphone du bâtiment B en panne', 'ouvert', '18/04/2026', [['État', 'devis attendu, facture attendue'], ['Lieu', 'bâtiment B'], ['Dans la boucle', 'copropriétaires et résidents du bâtiment B']]],
  ['Procès-verbal', 'Assemblée générale du 12/06/2025', '', '24/06/2025', [['Résolutions', '14, dont le ravalement (n° 12)'], ['Annexes', '3 devis']]],
  ['Facture', 'Ravalement de la façade sur rue', 'payée', '15/11/2025', [['Montant', '48 200 € TTC'], ['Écart', '1 300 € de plus que le devis'], ['Manque', 'procès-verbal de réception']]],
  ['Ticket', 'Toiture du bâtiment A, infiltration', 'clos', '02/10/2025', [['État', 'clos le 20/11/2025'], ['Lieu', 'bâtiment A, dernier étage']]]
];
const plat = ch => ch.normalize('NFD')[0].toLowerCase();
function rapprocher(q, titre) {
  const cherche = [...q].map(plat).filter(c => /[a-z0-9]/.test(c));
  if (!cherche.length) return null;
  const pris = []; let i = 0, score = 0, prec = -2;
  for (let k = 0; k < titre.length && i < cherche.length; k++) {
    if (plat(titre[k]) !== cherche[i]) continue;
    const debut = k === 0 || !/[\p{L}\p{N}]/u.test(titre[k - 1]);
    score += (debut ? 3 : 1) + (k === prec + 1 ? 2 : 0) - k / 200;
    pris.push(k); prec = k; i++;
  }
  return i === cherche.length && score >= cherche.length * 1.5 ? { score, pris } : null;
}
const pal = $('#pal');
if (pal) {
  const inp = $('input', pal), ul = $('.pal-res', pal), prev = $('.pal-p', pal), tete = $('.pal-h', pal);
  let trouves = [], on = 0;
  const apercu = () => {
    $$('li', ul).forEach((li, j) => li.classList.toggle('on', j === on));
    prev.textContent = ''; const x = trouves[on]; if (!x) return;
    const [, titre, , date, champs] = x.p;
    prev.append(el('b', '', titre)); champs.forEach(([k, v]) => { prev.append(el('small', '', k.toUpperCase())); prev.append(el('div', '', v)); });
    if (date) { prev.append(el('small', '', 'DATE')); prev.append(el('div', '', date)); }
    const act = el('div', 'pal-act'); act.append(el('small', '', 'AU CLAVIER : $ PUIS')); (ACTIONS[x.p[0]] || []).forEach(a => act.append(el('span', '', a))); prev.append(act);
  };
  const montrer = () => {
    const q = inp.value.trim();
    trouves = PIECES.map(p => ({ p, r: rapprocher(q, p[1]) })).filter(x => x.r).sort((a, b) => b.r.score - a.r.score);
    on = 0; ul.textContent = '';
    tete.textContent = q ? `RÉSULTATS POUR « ${q} » · ${trouves.length}` : 'TAPEZ QUELQUES LETTRES';
    if (!q) { ul.append(el('li', 'vide', 'Essayez « asb », « edd b14 », « regl » ou « res 12 »')); prev.textContent = ''; return; }
    if (!trouves.length) { ul.append(el('li', 'vide', 'Rien de proche dans cette copropriété inventée.')); prev.textContent = ''; return; }
    trouves.forEach(({ p, r }, j) => {
      const li = el('li'), d = el('span', 'd'); d.style.background = TYPES[p[0]];
      const n = el('span', 'n'); [...p[1]].forEach((ch, k) => n.append(r.pris.includes(k) ? el('mark', '', ch) : ch));
      if (p[2]) { n.append(' '); n.append(el('span', 'pill', p[2])); }
      li.append(d, el('span', 't', p[0]), n, el('span', 'y', p[3].slice(-4)));
      li.addEventListener('mouseenter', () => { on = j; apercu(); });
      ul.append(li);
    });
    apercu();
  };
  // Le champ invite à taper : un halo, une étiquette, et une frappe qui essaie les exemples, jusqu'au premier geste du visiteur
  const zone = $('.pal-in', pal), tag = el('span', 'pal-tag', 'Tapez ici'); zone.append(tag); zone.classList.add('invite');
  let frappe = 0;
  const pause = (ms, n) => new Promise(r => setTimeout(() => r(n === frappe), ms));
  async function essayer() {
    const n = ++frappe;
    for (let tour = 0; n === frappe; tour++) {
      for (const mot of ['asb', 'edd b14', 'regl', 'res 12']) {
        while (inp.value) { inp.value = inp.value.slice(0, -1); montrer(); if (!await pause(90, n)) return; }
        if (!await pause(700, n)) return;
        for (const ch of mot) { inp.value += ch; montrer(); if (!await pause(260, n)) return; }
        if (!await pause(1400, n)) return;
        for (let k = 1; k < Math.min(trouves.length, 3); k++) { on = k; apercu(); if (!await pause(1100, n)) return; }
        if (!await pause(1600, n)) return;
      }
    }
  }
  const aVous = e => {
    if (!e.isTrusted || !zone.classList.contains('invite')) return;
    frappe++; zone.classList.remove('invite'); tag.remove();
    if (e.type !== 'keydown') { inp.value = ''; montrer(); }
    inp.focus();
  };
  ['pointerdown', 'focusin', 'keydown'].forEach(t => pal.addEventListener(t, aVous, true));
  const vue = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { vue.disconnect(); if (zone.classList.contains('invite')) essayer(); } }, { threshold: .4 });
  vue.observe(pal);
  inp.addEventListener('input', montrer);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { on = Math.min(on + 1, trouves.length - 1); apercu(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { on = Math.max(on - 1, 0); apercu(); e.preventDefault(); }
  });
  montrer();
}

// ---------- 3. Le contrôle : chaque dépense, sa décision, voté contre payé, sa pièce, l'avis de chacun ----------
// D'après CTL-1 (validée le 18/12) : la marge des avis en tête de ligne, « ce qui l'autorise » cliquable vers sa pièce,
// voté et payé côte à côte, le caddie en trait des pièces à demander au syndic. Nouveau (à valider) : un avis PAR
// personne, en pastilles (initiale et symbole), et la bulle « pièces demandées ». Le lecteur s'ouvre par lecteur.js.
// Tout est inventé : C, M et S sont trois membres fictifs du conseil syndical.
const SVG = {
  bulle: '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M4 5h16v10H9l-4 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  caddie: '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M3 4h2.2l2.1 10.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L19.5 8H6.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.6" fill="currentColor"/><circle cx="17" cy="19.5" r="1.6" fill="currentColor"/></svg>'
};
const AVIS = {
  ok: { mot: 'acceptée', signe: '✓' },
  ko: { mot: 'refusée', signe: '✗' },
  bulle: { mot: 'pièces demandées', signe: SVG.bulle },
  caddie: { mot: 'ajouté à la demande au syndic', signe: SVG.caddie }
};
const LIGNES = [
  { cle: 'ascenseurs', d: 'Entretien des ascenseurs, 1er trimestre', dec: ['AG', 'Budget 2025 · AG du 11/06/2024', 'b-asc'], vote: '7 400,00 €', voteSous: 'pour l’année', paye: '1 842,00 €',
    avis: [['C', 'ok'], ['M', 'ok']] },
  { cle: 'ravalement', d: 'Ravalement de la façade sur rue', dec: ['AG', 'Résolution n° 12 · AG du 12/06/2025', 'd12'], vote: '46 900,00 €', paye: '48 200,00 €', ecart: '+1 300 €',
    avis: [['S', 'ko', '1 300 € facturés en plus, sans décision'], ['M', 'bulle', 'procès-verbal de réception demandé'], ['C', 'caddie', 'procès-verbal de réception']] },
  { cle: 'fuite', d: 'Fuite sur la colonne d’eau, bâtiment B', dec: ['!', 'Travaux urgents · 09/09/2025', 'urgence'], decSous: 'à ratifier à la prochaine AG', vote: '—', voteSous: 'pas encore voté', paye: '3 480,00 €',
    avis: [['M', 'ok'], ['C', 'caddie', 'devis de la plomberie']] },
  { cle: 'indemnite', d: 'Indemnité au lot 7, dégât des eaux', dec: ['⚖', 'Jugement du 14/03/2025', 'jugement'], vote: '2 600,00 €', voteSous: 'fixé par le jugement', paye: '2 600,00 €',
    avis: [['M', 'ok'], ['S', 'ok'], ['C', 'ok']] },
  { cle: 'assurance', d: 'Assurance de l’immeuble', dec: ['AG', 'Budget 2025 · AG du 11/06/2024', 'b-assu'], vote: '6 300,00 €', voteSous: 'pour l’année', paye: '6 310,40 €', ecart: '+10,40 €',
    avis: [] },
  { cle: 'honoraires', d: 'Honoraires du syndic sur travaux', dec: ['AG', 'Résolution n° 12 · AG du 12/06/2025', 'd12h'], vote: '1 446,00 €', paye: '1 446,00 €',
    avis: [['M', 'bulle', 'détail du calcul demandé']] }
];
const tb = $('#comptes-t tbody');
if (tb) {
  const moi = LIGNES.map(() => null);
  let menuDe = -1;
  const pastille = (qui, sorte, pourquoi, vous) => {
    const a = AVIS[sorte], p = el(vous ? 'button' : 'span', 'av av-' + sorte + (vous ? ' av-moi' : ''));
    const phrase = `${vous ? 'Vous' : qui + ' (membre fictif)'} : ${a.mot}${pourquoi ? ' — ' + pourquoi : ''}`;
    p.title = phrase; p.setAttribute('aria-label', phrase);
    if (vous) { p.type = 'button'; p.dataset.menu = '1'; }
    const i = el('i'); i.innerHTML = a.signe;
    p.append(el('b', '', vous ? 'Vous' : qui), i);
    return p;
  };
  const menu = i => {
    const m = el('div', 'av-menu'); m.setAttribute('role', 'menu');
    [['ok', 'J’accepte'], ['ko', 'Je refuse'], ['bulle', 'Demander des pièces'], ['caddie', 'Ajouter à la demande au syndic']].forEach(([k, t]) => {
      const b = el('button', 'av-choix av-' + k); b.type = 'button'; b.setAttribute('role', 'menuitem');
      const s = el('i'); s.innerHTML = AVIS[k].signe; b.append(s, t);
      b.addEventListener('click', () => { moi[i] = k; menuDe = -1; dessiner(); });
      m.append(b);
    });
    if (moi[i]) { const r = el('button', 'av-choix av-retirer', 'Retirer mon avis'); r.type = 'button'; r.addEventListener('click', () => { moi[i] = null; menuDe = -1; dessiner(); }); m.append(r); }
    return m;
  };
  // Le menu des avis se place sous son bouton, en position fixe (le tableau défile de gauche à droite et ne doit pas le
  // couper) ; il suit le bouton quand la page défile.
  const placer = () => {
    const m = $('.av-menu', tb), bm = m && tb.children[menuDe]?.querySelector('[data-menu]');
    if (!m || !bm) return;
    const r = bm.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    m.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px';
  };
  const dessiner = () => {
    tb.textContent = '';
    LIGNES.forEach((l, i) => {
      const tr = el('tr'); tr.dataset.cle = l.cle;
      // La marge des avis, en tête de ligne (comme « Ma conclusion » de CTL-1)
      const tdv = el('td', 'c-avis'), who = el('div', 'who');
      l.avis.forEach(([q, s, p]) => who.append(pastille(q, s, p)));
      if (moi[i]) who.append(pastille('', moi[i], '', true));
      else { const plus = el('button', 'av-plus', '+'); plus.type = 'button'; plus.dataset.menu = '1'; plus.title = 'Donner votre avis'; plus.setAttribute('aria-label', 'Donner votre avis sur : ' + l.d); who.append(plus); }
      tdv.append(who); if (menuDe === i) tdv.append(menu(i));
      // Ce qui l'autorise : un lien vers la pièce de la décision (le lecteur l'ouvre au bon endroit)
      const tdd = el('td', 'c-dec'), b = el('button', 'lec-dec'); b.type = 'button'; b.dataset.src = l.dec[2];
      b.title = 'Ouvrir la pièce de la décision'; b.append(el('i', l.dec[0] === '!' ? 'k-urg' : l.dec[0] === '⚖' ? 'k-jus' : 'k-ag', l.dec[0]), l.dec[1]);
      tdd.append(b); if (l.decSous) tdd.append(el('small', 'a-faire', l.decSous));
      const tdvo = el('td', 'n', l.vote); if (l.voteSous) tdvo.append(el('small', '', l.voteSous));
      const tdp = el('td', 'n', l.paye); if (l.ecart) { const e = el('small', 'ecart-n', l.ecart); e.title = 'Payé au-delà du montant voté'; tdp.append(e); }
      tr.append(tdv, el('td', 'c-dep', l.d), tdd, tdvo, tdp, el('td', 'c-piece'));
      tb.append(tr);
    });
    const tous = LIGNES.map((l, i) => l.avis.map(a => a[1]).concat(moi[i] ? [moi[i]] : []));
    const faits = tous.filter(s => s.filter(x => x === 'ok').length >= 2 && !s.includes('ko')).length;
    $('#comptes-n').textContent = `${faits} dépenses sur ${LIGNES.length} acceptées par au moins deux membres`;
    $('#comptes-bar').style.width = (faits / LIGNES.length * 100) + '%';
    const panier = LIGNES.map((l, i) => [...l.avis.filter(a => a[1] === 'caddie').map(a => a[2]), ...(moi[i] === 'caddie' ? ['pièce de « ' + l.d + ' »'] : [])]).flat();
    placer();
    const cad = $('#comptes-cad');
    if (cad) { cad.innerHTML = SVG.caddie.replace(/width="11" height="11"/, 'width="16" height="16"'); cad.append(el('b', '', String(panier.length))); cad.title = 'À demander au syndic : ' + panier.join(' · '); cad.setAttribute('aria-label', panier.length + ' pièces à demander au syndic'); }
  };
  tb.addEventListener('click', e => {
    const b = e.target.closest('[data-menu]'); if (!b) return;
    const i = [...tb.children].indexOf(b.closest('tr')); menuDe = menuDe === i ? -1 : i; dessiner();
    tb.children[i]?.querySelector('.av-choix')?.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', e => { if (menuDe >= 0 && !e.target.closest('.av-menu, [data-menu]')) { menuDe = -1; dessiner(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuDe >= 0) { menuDe = -1; dessiner(); } });
  document.addEventListener('scroll', placer, { capture: true, passive: true });
  addEventListener('resize', placer);
  dessiner();
}

// ---------- 5. L'IA ne voit pas les noms : quatre temps ----------
$$('[data-ia]').forEach(bloc => {
  const etapes = $$('.iaf > div', bloc); let jeton = 0;
  const jouer = async () => {
    const mon = ++jeton; etapes.forEach(e => e.classList.remove('on'));
    for (const e of etapes) { if (mon !== jeton) return; e.classList.add('on'); await new Promise(r => setTimeout(r, 2400)); }
  };
  $('button', bloc)?.addEventListener('click', jouer);
  quandVisible(bloc, jouer, .4);
});

// ---------- 6. Les documents (explorateur en arbre) ----------
const D = (type, titre, date, lien = '') => ({ type, titre, date, lien });
const ARBRE = { n: 'Tous les documents', c: [
  { n: 'Assemblées', c: [
    { n: 'AG du 12/06/2025', c: [D('Procès-verbal', 'Procès-verbal de l’assemblée', '24/06/2025', '14 résolutions'), D('Convocation', 'Convocation et ordre du jour', '20/05/2025'), D('Devis', 'Devis ravalement, annexe 3', '03/04/2025', '46 900 € TTC'), D('Devis', 'Devis élagage, annexe 4', '05/04/2025', '2 150 € TTC')] },
    { n: 'AG du 11/06/2026', c: [D('Convocation', 'Convocation et ordre du jour', '12/05/2026', '9 annexes'), D('Devis', 'Devis remplacement des câbles, annexe 2', '12/02/2026', '8 450 € TTC')] }] },
  { n: 'Comptes', c: [
    { n: 'Exercice 2025', c: [
      { n: 'Annexes comptables', c: [D('Annexes', 'Annexes 1 à 5', '30/04/2026', '412 dépenses lues')] },
      { n: 'Factures', c: [D('Facture', 'Ravalement de la façade sur rue', '15/11/2025', '48 200 € TTC'), D('Facture', 'Entretien des ascenseurs, 1er trimestre', '31/03/2025', '1 842 € TTC'), D('Facture', 'Élagage des arbres', '12/10/2025', '2 150 € TTC')] },
      { n: 'Relevés bancaires', c: [D('Relevé', 'Relevé de décembre 2025', '05/01/2026')] }] },
    { n: 'Exercice 2026', c: [{ n: 'Factures', c: [D('Facture', 'Entretien des ascenseurs, 1er trimestre', '31/03/2026', '1 880 € TTC')] }, { n: 'Relevés bancaires', c: [D('Relevé', 'Relevé de mars 2026', '05/04/2026')] }] }] },
  { n: 'Contrats', c: [D('Contrat', "Ascenseurs, contrat d'entretien", '01/01/2024', 'échéance 31/12/2026'), D('Avenant', "Assurance de l'immeuble, avenant", '15/01/2026')] },
  { n: 'Règlement et état descriptif', c: [D('Règlement', 'Règlement de copropriété', '1987'), D('Modificatif', 'Modificatif du règlement', '2009'), D('État descriptif', 'État descriptif de division', '1987', '64 lots')] },
  { n: 'Sinistres', c: [D('Déclaration', 'Dégât des eaux, lot B14', '12/02/2026', 'ticket ouvert')] },
  { n: 'À classer', c: [D('Courrier', 'Courrier du syndic du 02/03/2026', '02/03/2026', 'type proposé : courrier')] }] };
const ex = $('#docs');
if (ex) {
  const arbre = $('.ex-tree', ex), liste = $('#docs-t tbody'), fil = $('#docs-fil');
  const dossier = x => x && x.c;
  const tous = n => n.c.flatMap(x => dossier(x) ? tous(x).map(([d, ch]) => [d, [x.n, ...ch]]) : [[x, []]]);
  // Le chemin d'un dossier : ses noms joints par « | » (un nom peut contenir « / », comme « AG du 12/06/2025 »)
  const ouverts = new Set(['Assemblées', 'Comptes', 'Comptes|Exercice 2025']); let courant = 'Assemblées|AG du 12/06/2025';
  const trouver = chemin => chemin.split('|').reduce((n, nom) => n.c.find(x => x.n === nom), ARBRE);
  const branche = (n, chemin, niv, hote) => n.c.filter(dossier).forEach(x => {
    const ch = chemin ? chemin + '|' + x.n : x.n, sous = x.c.some(dossier), b = el('button', ch === courant ? 'on' : '');
    b.type = 'button'; b.style.paddingLeft = (8 + niv * 16) + 'px'; b.setAttribute('aria-expanded', ouverts.has(ch));
    b.append(el('span', 'fl', sous ? (ouverts.has(ch) ? '▾' : '▸') : ''), el('span', '', x.n), el('em', '', tous(x).length));
    b.addEventListener('click', () => { if (sous) { if (ouverts.has(ch) && courant === ch) ouverts.delete(ch); else ouverts.add(ch); } courant = ch; dessiner(); });
    hote.append(b); if (sous && ouverts.has(ch)) branche(x, ch, niv + 1, hote);
  });
  const dessiner = () => {
    arbre.textContent = ''; branche(ARBRE, '', 0, arbre);
    const n = trouver(courant); fil.textContent = courant.split('|').join(' › ');
    liste.textContent = '';
    tous(n).forEach(([d, ch]) => { const tr = el('tr'), t = el('td', '', d.titre); tr.dataset.titre = d.titre; if (d.lien) t.append(el('span', 'cmt2', d.lien)); tr.append(t, el('td', '', d.type), el('td', '', ch.join(' › ') || '·'), el('td', 'n', d.date)); liste.append(tr); });
  };
  dessiner();
}

// ---------- 7. Les copropriétaires : l'annuaire de la vie courante (d'après COP-11b, validée le 18/12) ----------
// Ce qui sert vraiment : qui est qui (rôle), où (lot, bâtiment, étage, qui y habite), et comment le joindre d'un geste
// (☎ appelle, ✉ écrit), avec le contact d'urgence de chaque lot. Les « Contacts clés » en tête : le conseil syndical
// (chaque membre choisit ce qu'il publie), le syndic, et ceux que le conseil saisit (gardien, plombier).
// Deux vues, comme la bascule validée : « Conseil syndical » et « Simple copropriétaire » ; la vue simple retire les
// coordonnées des autres, l'occupation et les contacts d'urgence, et la modification des fiches.
// Les données sont celles de la copropriété fictive (noms par numéro, numéros en 06 00 00 …, adresses @example.org).
const COPRO_FICTIVE = {
  parties: { A: 'bâtiment A', B: 'bâtiment B', C: 'bâtiment C' },
  personnes: [
    { nom: 'Copropriétaire 22', role: 'Présidente du conseil', publie: true, tel: '06 00 00 00 22', mail: 'copro22@example.org', lots: [['C12', 'C', '3e', 'habite']], urgence: ['Contact 22 (son fils)', '06 00 00 01 22'] },
    { nom: 'Copropriétaire 12', role: 'Conseil syndical', publie: true, tel: '06 00 00 00 12', mail: 'copro12@example.org', lots: [['B14', 'B', '3e', 'habite']], urgence: ['Contact 12 (sa fille)', '06 00 00 01 12'] },
    { nom: 'Copropriétaire 7', role: 'Conseil syndical', publie: false, tel: '06 00 00 00 07', mail: 'copro7@example.org', lots: [['C05', 'C', '1er', 'habite']], urgence: ['Voisin du lot C06 (a les clés)', '06 00 00 01 07'] },
    { nom: 'Copropriétaire 3', role: '', tel: '06 00 00 00 03', mail: 'copro3@example.org', lots: [['A02', 'A', 'RDC', 'loué à Occupant 31']], urgence: ['Occupant 31 (locataire)', '06 00 00 03 31'] },
    { nom: 'Copropriétaire 18', role: '', tel: '06 00 00 00 18', mail: 'copro18@example.org', lots: [['B21', 'B', '4e', 'habite']], urgence: null },
    { nom: 'Copropriétaire 9', role: '', tel: '06 00 00 00 09', mail: 'copro9@example.org', lots: [['A11', 'A', '2e', 'habite'], ['P07', 'A', 'parking', '']], urgence: ['Contact 9 (sa sœur)', '06 00 00 01 09'] }
  ],
  cles: [
    { qui: 'Gardien', nom: 'Gardien (exemple)', tel: '06 00 00 09 01', ou: 'loge du bâtiment A' },
    { qui: 'Syndic', nom: 'Cabinet Exemple', tel: '01 00 00 00 50', mail: 'syndic@example.org' },
    { qui: 'Plombier, urgences', nom: 'Exemple Plomberie', tel: '06 00 00 09 02' }
  ]
};
const an = $('#annuaire');
if (an) {
  const D = COPRO_FICTIVE, fiche = $('#fiche');
  let sel = 0, simple = false;
  const telHref = t => 'tel:+33' + t.replace(/\s/g, '').slice(1);
  const geste = (type, valeur, qui) => {
    const a = el('a', 'geste ' + type, type === 'tel' ? '☎ ' + valeur : '✉');
    a.href = type === 'tel' ? telHref(valeur) : 'mailto:' + valeur;
    a.setAttribute('aria-label', (type === 'tel' ? 'Appeler ' : 'Écrire à ') + qui + (type === 'mail' ? ' (' + valeur + ')' : ''));
    if (type === 'mail') a.title = valeur;
    a.addEventListener('click', e => e.stopPropagation());
    return a;
  };
  const verrou = () => { const s = el('span', 'verrou', '🔒'); s.title = 'Réservé au conseil syndical'; s.setAttribute('aria-label', 'Réservé au conseil syndical'); return s; };
  const lieu = ([lot, p, etage]) => `${lot} · ${D.parties[p]}, ${etage}`;
  const visible = x => !simple || x.publie;

  // La bascule des deux vues, dans la bande du haut du cadre
  const top = an.closest('.app-main').querySelector('.app-top');
  const bascule = el('div', 'vues'); bascule.setAttribute('role', 'group'); bascule.setAttribute('aria-label', 'Vue');
  const vues = ['Conseil syndical', 'Simple copropriétaire'].map((l, i) => { const b = el('button', '', l); b.type = 'button'; b.addEventListener('click', () => { simple = i === 1; dessiner(); }); bascule.append(b); return b; });
  top.append(bascule);

  an.textContent = '';
  const gauche = el('div', 'an-g'), cles = el('div', 'cles'), defile = el('div', 'scroll'), table = el('table', 'acc an-t');
  table.innerHTML = '<thead><tr><th>Copropriétaire</th><th>Lot</th><th>Joindre</th><th class="urg">Contact d’urgence</th></tr></thead><tbody></tbody>';
  defile.append(table); gauche.append(cles, defile);
  const fi = fiche || el('div', 'fiche'); fi.id = 'fiche'; an.append(gauche, fi);
  const tb = $('tbody', table);

  const dessiner = () => {
    vues.forEach((b, i) => b.setAttribute('aria-pressed', (i === 1) === simple));
    an.classList.toggle('simple', simple);
    // Les contacts clés : visibles de tous
    cles.textContent = ''; cles.append(el('span', 'cles-t', '📇 Contacts clés'));
    [...D.personnes.filter(x => x.publie).map(x => ({ qui: x.role, nom: x.nom, tel: x.tel, mail: x.mail })), ...D.cles].forEach(c => {
      // Compact : le rôle et deux icônes ; le nom, le lieu et le numéro au survol (et lus par les lecteurs d'écran)
      const d = el('span', 'cle'), qui = c.nom + (c.ou ? ', ' + c.ou : ''); d.title = `${c.qui} : ${qui} · ${c.tel}`;
      const t = geste('tel', c.tel, `${c.qui} (${qui})`); t.textContent = '☎'; t.title = d.title;
      d.append(el('b', '', c.qui), t);
      if (c.mail) d.append(geste('mail', c.mail, `${c.qui} (${qui})`));
      cles.append(d);
    });
    // La liste
    tb.textContent = '';
    D.personnes.forEach((x, i) => {
      const tr = el('tr', i === sel ? 'on' : ''); tr.tabIndex = 0;
      const t1 = el('td'); t1.append(el('b', '', x.nom)); if (x.role) t1.append(el('span', 'pill', x.role));
      const t2 = el('td'); x.lots.forEach(l => { t2.append(el('div', '', lieu(l))); if (l[3] && !simple) t2.append(el('small', '', l[3])); });
      const t3 = el('td'), j = el('div', 'joindre'); t3.append(j); if (visible(x)) j.append(geste('tel', x.tel, x.nom), geste('mail', x.mail, x.nom)); else j.append(verrou());
      const t4 = el('td', 'urg'); if (simple) { /* la vue simple n'écrit pas les contacts d'urgence */ } else if (x.urgence) t4.append(el('span', '', x.urgence[0]), geste('tel', x.urgence[1], x.urgence[0])); else t4.append(el('small', 'manque', 'aucun'));
      tr.append(t1, t2, t3, t4);
      const choisir = () => { sel = i; dessiner(); };
      tr.addEventListener('click', choisir); tr.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === tr) choisir(); });
      tb.append(tr);
    });
    // La fiche : l'essentiel en haut, les gestes en gros
    const x = D.personnes[sel]; fi.textContent = '';
    fi.append(el('b', '', x.nom)); if (x.role) fi.append(el('span', 'pill', x.role));
    fi.append(el('small', '', 'LOT')); x.lots.forEach(l => fi.append(el('div', 'champ', lieu(l) + (l[3] && !simple ? ' · ' + l[3] : ''))));
    if (visible(x)) {
      const g = el('div', 'gestes'); const t = geste('tel', x.tel, x.nom); t.textContent = '☎ Appeler'; const m = geste('mail', x.mail, x.nom); m.textContent = '✉ Écrire';
      g.append(t, m); fi.append(g, el('div', 'champ coord', x.tel + ' · ' + x.mail));
    } else { const v = el('div', 'champ'); v.append(verrou(), ' coordonnées réservées au conseil syndical'); fi.append(v); }
    if (!simple) {
      fi.append(el('small', '', 'CONTACT D’URGENCE'));
      if (x.urgence) { const u = el('div', 'urgence'); u.append(el('span', '', x.urgence[0])); const a = geste('tel', x.urgence[1], x.urgence[0]); a.textContent = '☎ Appeler'; u.append(a); fi.append(u); }
      else fi.append(el('div', 'champ manque', 'aucun contact d’urgence'));
      const mod = el('button', 'fiche-mod', 'Modifier'); mod.type = 'button';
      mod.addEventListener('click', () => { const ed = mod.textContent === 'Modifier'; $$('.champ', fi).forEach(d => { d.contentEditable = ed; d.classList.toggle('edit', ed); }); mod.textContent = ed ? 'Enregistrer' : 'Modifier'; if (ed) $('.champ', fi)?.focus(); });
      fi.append(mod);
    }
  };
  dessiner();
}

// ---------- 8. Le suivi des tickets (tableau TIC-7) ----------
const TICKETS = [
  ['T-0014', "Digicode de l'entrée C qui ne répond plus", 'Incident', 'Moyennement urgent', 'Syndic', '16 j', 'w'],
  ['T-0017', 'Interphone du bâtiment B en panne', 'Incident', 'Travaux urgents', 'Syndic', '2 j', 'u'],
  ['T-0009', 'Fuite sous l\'évier, dégât chez le voisin du dessous', 'Sinistre', 'Urgent', 'Assureur', '31 j', 'u'],
  ['T-0011', 'Devis élagage à inscrire à l\'assemblée', 'Demande', 'Normal', 'Conseil syndical', '9 j', ''],
  ['T-0006', 'Ampoules du parking', 'Incident', 'Normal', 'Syndic', 'clos', 'c']
];
const tkT = $('#tickets-t tbody');
if (tkT) TICKETS.forEach(([n, t, sorte, urg, qui, depuis, k]) => {
  const tr = el('tr'), tdu = el('td'); tdu.append(el('span', 'pill' + (k === 'u' ? ' r' : k === 'w' ? ' w' : ''), urg));
  tr.append(el('td', '', n), el('td', '', t), el('td', '', sorte), tdu, el('td', '', qui), el('td', 'n', depuis)); tkT.append(tr);
});


// ---------- 8. Le repère de lecture près de l'ascenseur ----------
const parties = $$('[data-rail]');
if (parties.length > 2) {
  const rail = el('nav', 'rail'); rail.setAttribute('aria-label', 'Parties de la page');
  parties.forEach(p => { const a = el('a'); a.href = '#' + p.id; a.append(el('span', '', p.dataset.rail), el('i')); rail.append(a); });
  document.body.append(rail);
  const barre = el('div', 'prog-top'); document.body.append(barre);
  const liens = $$('a', rail);
  const suivre = () => {
    const h = document.documentElement; barre.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
    let k = 0; parties.forEach((p, j) => { if (p.getBoundingClientRect().top < innerHeight * .4) k = j; });
    liens.forEach((a, j) => a.classList.toggle('on', j === k));
  };
  addEventListener('scroll', suivre, { passive: true }); suivre();
}
}
