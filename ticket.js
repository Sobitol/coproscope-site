// Le nouveau ticket, comme dans le produit : on tape, un signe ouvre ses suggestions, la marge du ticket se remplit en direct.
// La démonstration se tape toute seule, puis « Terminé » envoie les mails, montre la page du ticket (les pièces à déposer
// plus tard) et la ligne créée dans le contrôle des comptes ; puis elle recommence. Un clic dans le cadre : la main est à vous.
// Charger AVANT demos.js (qui remplit le menu de gauche). Copropriété inventée, rien n'est envoyé.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const plat = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const SIGNES = {
  '/': ['Commandes', ['Nouveau ticket', 'Prévenir', 'Demander au syndic', 'Ajouter une pièce']],
  '€': ['À qui affecter la dépense', ['Bâtiment B', 'Bâtiment A', 'Bâtiment C', 'Parties communes générales']],
  '+': ["Mettre quelqu'un dans la boucle", ['Copropriétaires du bâtiment B', 'Résidents du bâtiment B', 'Copropriétaires et résidents du bâtiment B', 'Conseil syndical']],
  '!': ['Urgent', ['Travaux urgents', 'Intervention urgente', 'Sécurité des personnes']],
  '@': ['Personne ou entreprise', ['Syndic', 'Entreprise Dupont (exemple)', 'Ascensoriste (exemple)']]
};
const TUILES = [['/', 'Commandes'], ['€', 'Dépense'], ['+', 'Boucle'], ['!', 'Urgent'], ['@', 'Personne']];
const DEMO = [['tape', '/nouv'], ['prend', 'Nouveau ticket'], ['tape', "L'interphone du €batB"], ['prend', 'Bâtiment B'], ['tape', ' est en panne. /prév'], ['prend', 'Prévenir'],
  ['tape', ' +batB'], ['parcourt', 2], ['prend', 'Copropriétaires et résidents du bâtiment B'], ['tape', ' /demander'], ['prend', 'Demander au syndic'],
  ['tape', ' de faire les !trav'], ['prend', 'Travaux urgents'], ['tape', ' avec @dup'], ['prend', 'Entreprise Dupont (exemple)'], ['pause', 3600],
  ['termine'], ['pause', 5500], ['scene', 'ticket'], ['pause', 9500], ['scene', 'comptes'], ['pause', 9500], ['fin', 6000]];
const sousSuite = (q, t) => { let i = 0; for (const c of plat(t)) if (c === q[i]) i++; return i === q.length; };

function monter(hote) {
  hote.innerHTML = `<div class="app tc"><aside class="app-side" data-on="Tickets"></aside><div class="app-main">
    <div class="app-top"><b class="tc-fil">Tickets › Nouveau ticket</b><span class="tc-etat"></span><button type="button" class="tc-rel" hidden>Relancer la démonstration</button></div>
    <div class="app-body tc-b"><div class="tc-main">
      <div class="tc-bar"><span class="pr">$</span><span class="tc-toks"></span><input class="tc-in" type="text" autocomplete="off" spellcheck="false" aria-label="Décrire le problème ; tapez / € + ! @ pour les suggestions"></div>
      <div class="tc-tuiles">${TUILES.map(([s, t]) => `<button type="button" class="tuile" data-s="${s}"><b>${s}</b><span>${t}</span></button>`).join('')}</div>
      <div class="tc-pan"><div class="tc-ph"><b></b><span></span><em></em></div><ul></ul></div>
      <div class="tc-fin"><button type="button" class="tc-ok" disabled>Terminé</button><span class="tc-envoi" role="status"></span></div>
    </div><div class="tc-side"><div class="tc-titre">Le ticket</div><div class="tc-items"></div></div></div>
    <div class="app-body tc-scene" hidden></div></div></div>`;
  const inp = $('.tc-in', hote), toks = $('.tc-toks', hote), pan = $('.tc-pan', hote), ul = $('ul', pan), items = $('.tc-items', hote), etat = $('.tc-etat', hote), rel = $('.tc-rel', hote);
  const corps = $('.tc-b', hote), scene = $('.tc-scene', hote), fil = $('.tc-fil', hote), ok = $('.tc-ok', hote), envoi = $('.tc-envoi', hote);
  let jetons = [], choix = [], on = 0, signe = null, vus = new Set(), demo = true, jeton = 0, envoye = false;

  const mention = () => { const m = inp.value.match(/(^|\s)([\/€+!@])([^\s\/€+!@]*)$/); return m ? { s: m[2], q: m[3], avant: inp.value.slice(0, m.index + m[1].length) } : null; };
  const a = (s, v) => jetons.some(j => j.k === 'chip' && j.s === s && (!v || v.test(j.v)));
  const val = s => jetons.find(j => j.k === 'chip' && j.s === s)?.v;
  const entreprise = () => val('@') && !/syndic/i.test(val('@')) ? val('@') : null;
  const titre = () => jetons.filter(j => j.k === 'txt' || (j.k === 'chip' && j.s === '€')).map(j => j.v).join(' ').split(/[.!?]/)[0].trim();
  const menu = nom => $$('.app-side span', hote).forEach(s => s.classList.toggle('on', s.textContent === nom));

  const dessinerLigne = () => {
    toks.textContent = '';
    jetons.forEach(j => { if (j.k === 'txt') toks.append(el('span', 'tc-txt', j.v + ' ')); else { const p = el('span', 'tc-chip'); p.append(el('i', '', j.s), j.v); toks.append(p, ' '); } });
    inp.placeholder = jetons.length ? '' : 'Décrivez le problème… tapez / pour les commandes';
    ok.disabled = !jetons.length;
  };
  const proposer = () => {
    const m = mention(); signe = m?.s || null; ul.textContent = ''; choix = [];
    $$('.tuile', hote).forEach(b => b.classList.toggle('on', b.dataset.s === signe));
    if (!m) { pan.classList.add('off'); return; }
    pan.classList.remove('off');
    const [t, liste] = SIGNES[m.s], q = plat(m.q);
    $('.tc-ph b', pan).textContent = m.s; $('.tc-ph span', pan).textContent = t; $('.tc-ph em', pan).textContent = m.q ? '« ' + m.q + ' »' : '';
    choix = liste.filter(x => !q || sousSuite(q, x)); on = Math.min(on, Math.max(choix.length - 1, 0));
    if (!choix.length) ul.append(el('li', 'vide', 'Rien de proche.'));
    choix.forEach((x, i) => { const li = el('li', i === on ? 'on' : '', x); li.addEventListener('mousedown', e => { e.preventDefault(); prendre(x); }); ul.append(li); });
  };
  const prendre = x => {
    const m = mention(); if (!m) return;
    if (m.avant.trim()) jetons.push({ k: 'txt', v: m.avant.trim() });
    jetons.push({ k: 'chip', s: m.s, v: x.replace(/ \(exemple\)$/, '') });
    inp.value = ''; on = 0; dessinerLigne(); proposer(); marge();
  };

  // La marge du ticket, recalculée en direct à partir de la ligne
  const marge = () => {
    const l = [], ent = entreprise(), boucle = val('+');
    if (jetons.length || inp.value.trim()) l.push(['ouvert', 'ok', 'Ticket ouvert', titre() || inp.value.slice(0, 60) || 'Nouveau ticket']);
    if (a('€')) { l.push(['dep', 'ok', 'Dépense affectée', val('€')]); l.push(['cle', 'ok', 'Clé de répartition', val('€') + ', notée en compta']); }
    if (a('!', /travaux|intervention/i)) { l.push(['devis', 'att', 'En attente du devis', 'vous pourrez le déposer plus tard']); l.push(['fact', 'att', 'En attente de la facture', 'vous pourrez la déposer plus tard']); }
    if (a('!')) l.push(['urg', 'urg', val('!'), 'priorité haute']);
    if (boucle) l.push(['boucle', 'ok', 'Dans la boucle', boucle]);
    if (a('/', /^prévenir$/i)) l.push(['prev', envoye ? 'ok' : 'btn', envoye ? `${boucle || 'Personnes'} prévenus` : boucle ? 'Prévenir les ' + boucle.replace(/^./, c => c.toLowerCase()) : 'Prévenir : qui ? tapez +', envoye ? 'mail envoyé' : '']);
    if (a('/', /demander au syndic/i)) l.push(['mail', envoye ? 'ok' : 'btn go', envoye ? 'Mail envoyé au syndic' + (ent ? ' et à ' + ent.replace(/^Entreprise /, 'l’entreprise ') : '') : ent ? `Envoyer le mail au syndic et à ${ent.replace(/^Entreprise /, 'l’entreprise ')}` : 'Envoyer le mail au syndic', envoye ? 'à l’instant' : '']);
    items.textContent = ''; const nouveaux = new Set();
    l.forEach(([k, sorte, t, sous]) => {
      const d = el(sorte.startsWith('btn') ? 'button' : 'div', 'tc-it ' + sorte + (vus.has(k + t) ? '' : ' neuf')); if (d.tagName === 'BUTTON') d.type = 'button';
      d.append(el('b', '', t)); if (sous) d.append(el('small', '', sous)); items.append(d); nouveaux.add(k + t);
    });
    if (!l.length) items.append(el('p', 'tc-vide', 'Ce que vous écrivez remplit le ticket ici, en direct.'));
    vus = nouveaux;
  };

  // « Terminé » : les mails partent
  const terminer = () => {
    if (!jetons.length) return;
    envoye = true; ok.classList.add('fait'); ok.textContent = '✓ Terminé';
    const dest = [a('/', /demander au syndic/i) && 'le syndic', entreprise() && entreprise().replace(/^Entreprise /, 'l’entreprise '), a('/', /^prévenir$/i) && val('+') && val('+').replace(/^./, c => c.toLowerCase())].filter(Boolean);
    envoi.textContent = dest.length ? `✓ ${dest.length} mail${dest.length > 1 ? 's' : ''} envoyé${dest.length > 1 ? 's' : ''} : ${dest.join(', ')}` + (demo ? '' : ' (maquette : rien n’est parti)') : '✓ Ticket enregistré';
    marge();
  };

  // Les écrans suivants de la démonstration
  const montrer = quoi => {
    corps.hidden = !!quoi; scene.hidden = !quoi; scene.textContent = '';
    if (!quoi) { fil.textContent = 'Tickets › Nouveau ticket'; menu('Tickets'); return; }
    const t = titre() || 'Interphone du bâtiment B en panne';
    if (quoi === 'ticket') {
      fil.textContent = 'Tickets › T-0018'; menu('Tickets');
      scene.innerHTML = `<div class="ts"><h4></h4><div class="ts-fiche"><span><small>URGENCE</small><b class="pill r">Travaux urgents</b></span><span><small>OÙ</small><b>Bâtiment B</b></span><span><small>QUI AGIT</small><b>Syndic</b></span><span><small>EN COPIE</small><b>Entreprise Dupont</b></span></div>
        <p class="ts-h">Documents attendus</p><div class="ts-depots"><div class="depot"><b>Déposer le devis</b><small>glissez le fichier ici, quand vous l'aurez</small></div><div class="depot"><b>Déposer la facture</b><small>après les travaux</small></div></div>
        <p class="ts-h">Historique</p><table class="acc"><tbody><tr><td>Aujourd'hui</td><td>Mail au syndic, copie à l'entreprise Dupont</td></tr><tr><td>Aujourd'hui</td><td>Copropriétaires et résidents du bâtiment B prévenus</td></tr><tr><td>Aujourd'hui</td><td>Ticket ouvert</td></tr></tbody></table></div>`;
      $('h4', scene).textContent = 'T-0018 · ' + t;
      etat.textContent = 'Le ticket : les deux pièces attendues ont déjà leur place';
    }
    if (quoi === 'comptes') {
      fil.textContent = 'Contrôle › Comptes'; menu('Contrôle');
      scene.innerHTML = `<div class="ts"><h4>Dépenses de l'exercice 2026</h4><div class="scroll"><table class="acc" style="min-width:560px"><thead><tr><th>Dépense</th><th>Clé</th><th>Pièces</th><th class="nf">État</th></tr></thead><tbody>
        <tr class="ts-neuf"><td><b></b><span class="cmt2">créée depuis le ticket T-0018</span></td><td>Bâtiment B</td><td><span class="pill w">devis attendu</span> <span class="pill w">facture attendue</span></td><td>à suivre</td></tr>
        <tr><td>Entretien des ascenseurs, 1er trimestre</td><td>Bâtiments A et B</td><td><span class="pill">facture</span></td><td>vérifiée</td></tr>
        <tr><td>Assurance de l'immeuble</td><td>Générale</td><td><span class="pill">avenant</span></td><td>vérifiée</td></tr></tbody></table></div>
        <p class="ts-note">Quand le devis puis la facture seront déposés dans le ticket, cette ligne se complète toute seule.</p></div>`;
      $('.ts-neuf b', scene).textContent = t;
      etat.textContent = 'En comptabilité : la ligne de dépense est déjà créée';
    }
  };

  // La démonstration : elle tape avec les mêmes gestes qu'une personne
  let survol = false;
  const att = (ms, mon) => new Promise(r => {
    let reste = ms;
    const t = setInterval(() => {
      if (mon !== jeton) { clearInterval(t); return r(false); }
      if (!survol) reste -= 100;
      if (reste <= 0) { clearInterval(t); r(true); }
    }, 100);
  });
  hote.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && demo) { survol = true; hote.classList.add('lecture'); } });
  hote.addEventListener('pointerleave', () => { survol = false; hote.classList.remove('lecture'); });
  const vider = () => { jetons = []; inp.value = ''; vus = new Set(); envoye = false; ok.classList.remove('fait'); ok.textContent = 'Terminé'; envoi.textContent = ''; montrer(null); dessinerLigne(); proposer(); marge(); };
  async function jouer() {
    const mon = ++jeton; demo = true; rel.hidden = true; hote.classList.add('demo');
    while (mon === jeton) {
      vider(); etat.textContent = 'Démonstration · cliquez dans la barre pour essayer vous-même';
      if (!await att(1800, mon)) return;
      for (const [quoi, x] of DEMO) {
        if (quoi === 'tape') for (const ch of x) { inp.value += ch; proposer(); marge(); if (!await att(ch === ' ' ? 300 : 200, mon)) return; }
        if (quoi === 'parcourt') for (let k = 1; k <= x; k++) { if (!await att(1700, mon)) return; on = k; proposer(); }
        if (quoi === 'prend') { if (!await att(2200, mon)) return; prendre(x); if (!await att(2200, mon)) return; }
        if (quoi === 'termine') { ok.classList.add('appui'); if (!await att(1100, mon)) return; ok.classList.remove('appui'); terminer(); etat.textContent = 'Terminé : les mails partent'; }
        if (quoi === 'scene') montrer(x);
        if (quoi === 'pause') if (!await att(x, mon)) return;
        if (quoi === 'fin') { etat.textContent = 'Fin de la démonstration · elle recommence dans quelques secondes'; if (!await att(x, mon)) return; }
      }
    }
  }
  const prendreLaMain = () => {
    if (!demo) return; demo = false; jeton++; hote.classList.remove('demo');
    survol = false; hote.classList.remove('lecture'); vider(); etat.textContent = 'À vous : écrivez, et tapez / € + ! @ pour les suggestions'; rel.hidden = false;
  };

  hote.addEventListener('pointerdown', e => { if (e.isTrusted && !e.target.closest('.tc-rel')) prendreLaMain(); });
  inp.addEventListener('keydown', e => { if (e.isTrusted) prendreLaMain(); }, true);
  inp.addEventListener('input', () => { on = 0; proposer(); marge(); });
  inp.addEventListener('keydown', e => {
    if (demo) return;
    if (e.key === 'ArrowDown' && choix.length) { on = (on + 1) % choix.length; proposer(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && choix.length) { on = (on - 1 + choix.length) % choix.length; proposer(); e.preventDefault(); }
    else if ((e.key === 'Enter' || e.key === 'Tab') && signe && choix[on]) { e.preventDefault(); prendre(choix[on]); }
    else if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); jetons.push({ k: 'txt', v: inp.value.trim() }); inp.value = ''; dessinerLigne(); marge(); }
    else if (e.key === 'Backspace' && !inp.value && jetons.length) { e.preventDefault(); jetons.pop(); dessinerLigne(); marge(); }
  });
  $$('.tuile', hote).forEach(b => b.addEventListener('click', () => { inp.value += (inp.value && !/\s$/.test(inp.value) ? ' ' : '') + b.dataset.s; inp.focus(); proposer(); }));
  ok.addEventListener('click', () => { if (inp.value.trim()) { jetons.push({ k: 'txt', v: inp.value.trim() }); inp.value = ''; dessinerLigne(); } terminer(); });
  $('.tc-bar', hote).addEventListener('click', () => inp.focus());
  rel.addEventListener('click', jouer);
  vider();
  const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); jouer(); } }, { threshold: .3 }); o.observe(hote);
}
$$('[data-ticket]').forEach(monter);
}
