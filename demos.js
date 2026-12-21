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

// ---------- 3. La chaîne de décision ----------
const chaine = $('#chaine-l');
if (chaine) {
  $$('.node button', chaine).forEach(b => b.addEventListener('click', () => {
    const n = b.closest('.node');
    if (n.classList.contains('miss')) { $('#chaine-ask').hidden = false; b.textContent = 'Demande préparée'; b.disabled = true; return; }
    const ok = n.classList.toggle('ok');
    b.textContent = ok ? 'Validé par vous' : 'Je valide';
    n.nextElementSibling?.classList.toggle('ok', ok);
  }));
}

// ---------- 4. Les comptes contrôlés à plusieurs ----------
const LIGNES = [
  ['Entretien des ascenseurs, 1er trimestre', '1 842,00 €', 'Facture', ['C', 'M'], ''],
  ['Ravalement de la façade sur rue', '48 200,00 €', 'Facture', ['S'], 'Sophie : 1 300 € de plus que le devis ?'],
  ["Assurance de l'immeuble", '6 310,40 €', 'Avenant', ['C', 'M', 'S'], ''],
  ['Élagage des arbres', '2 150,00 €', '', [], ''],
  ['Honoraires du syndic sur travaux', '1 446,00 €', 'Contrat', ['M'], '']
];
const tb = $('#comptes-t tbody');
if (tb) {
  const moi = LIGNES.map(() => false);
  const dessiner = () => {
    tb.textContent = '';
    LIGNES.forEach(([d, m, p, v, c], i) => {
      const tr = el('tr'), td1 = el('td', '', d);
      if (c) td1.append(el('span', 'cmt', c));
      const who = el('div', 'who'); v.forEach(x => who.append(el('span', 'avt', x)));
      if (moi[i]) who.append(el('span', 'avt me', 'Vous'));
      const b = el('button', '', moi[i] ? 'Vérifié' : 'Je vérifie'); b.type = 'button'; b.setAttribute('aria-pressed', moi[i]);
      b.addEventListener('click', () => { moi[i] = !moi[i]; dessiner(); });
      const tdp = el('td'); tdp.append(el('span', p ? 'pill' : 'pill w', p || 'Aucune pièce'));
      const tdv = el('td'); tdv.append(who); const tdb = el('td'); tdb.append(b);
      tr.append(td1, el('td', 'n', m), tdp, tdv, tdb); tb.append(tr);
    });
    const faits = LIGNES.filter((l, i) => l[3].length + (moi[i] ? 1 : 0) >= 2).length;
    $('#comptes-n').textContent = `${faits} dépenses sur ${LIGNES.length} vérifiées par au moins deux membres`;
    $('#comptes-bar').style.width = (faits / LIGNES.length * 100) + '%';
  };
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

// ---------- 7. Les copropriétaires (annuaire) ----------
const COPROS = [
  ['B14', 'Copropriétaire 12', 'B', 312, 'Conseil syndical', 1], ['A02', 'Copropriétaire 3', 'A', 254, '', 0],
  ['B21', 'Copropriétaire 18', 'B', 298, '', 2], ['C05', 'Copropriétaire 7', 'C', 187, 'Conseil syndical', 0],
  ['A11', 'Copropriétaire 9', 'A', 341, '', 0], ['C12', 'Copropriétaire 22', 'C', 205, 'Présidente du conseil', 1]
];
const an = $('#annuaire');
if (an) {
  const tbA = $('tbody', an), fiche = $('#fiche'); let sel = 0;
  const dessiner = () => {
    tbA.textContent = '';
    COPROS.forEach(([lot, nom, bat, tant, role, tk], i) => {
      const tr = el('tr', i === sel ? 'on' : ''); tr.tabIndex = 0;
      const tdr = el('td'); if (role) tdr.append(el('span', 'pill', role));
      tr.append(el('td', '', lot), el('td', '', nom), el('td', '', bat), el('td', 'n', tant), tdr, el('td', 'n', tk || '·'));
      const choisir = () => { sel = i; dessiner(); };
      tr.addEventListener('click', choisir); tr.addEventListener('keydown', e => { if (e.key === 'Enter') choisir(); });
      tbA.append(tr);
    });
    const [lot, nom, bat, tant, role, tk] = COPROS[sel];
    fiche.textContent = '';
    fiche.append(el('b', '', nom), el('small', '', 'LOT'), el('div', '', `${lot}, bâtiment ${bat}, ${tant} / 10 000`));
    fiche.append(el('small', '', 'RÔLE'), el('div', '', role || 'Copropriétaire'), el('small', '', 'TICKETS OUVERTS'), el('div', '', tk ? `${tk} en cours` : 'aucun'));
    fiche.append(el('small', '', 'DOCUMENTS'), el('div', '', "titre de propriété, appels de fonds 2026"));
    const mod = el('button', 'fiche-mod', 'Modifier'); mod.type = 'button';
    mod.addEventListener('click', () => { const ed = mod.textContent === 'Modifier'; $$('#fiche > div').slice(0, 2).forEach(d => { d.contentEditable = ed; d.classList.toggle('edit', ed); }); mod.textContent = ed ? 'Enregistrer' : 'Modifier'; if (ed) $('#fiche > div')?.focus(); });
    fiche.append(mod);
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
