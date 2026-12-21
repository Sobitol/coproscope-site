// « Les votes » : dans la marge gauche de l'accueil, la liste évolutive de ce que les gens ont envie de voir (demande du
// 21/12/2026 : le vote remplace l’ancienne colonne de mots). Les options et leurs votes viennent de notre service (config.js :
// window.COPROSCOPE.service). Tant qu'il est vide : les options de départ, sans aucun chiffre, boutons fermés. Un vote ne
// compte qu'une fois : c'est le serveur qui le rattache à une adresse confirmée ; rien n'est gardé dans le navigateur.
// Colonne ouverte sur grand écran, onglet au bord gauche sur écran moyen, petit bouton en bas sur téléphone.
// Charger après commun.js.
{
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const CS = window.CS;
// Les options de départ : les fonctions et les idées de module que montre « Le logiciel ». Le service les reprend et en ajoute.
const DEPART = [
  ['recherche', 'La recherche en trois lettres'], ['tickets', 'Les tickets suivis jusqu\u2019au bout'],
  ['documents', 'Les pièces rangées et reliées'], ['coproprietaires', 'L\u2019annuaire des copropriétaires'],
  ['comptes', 'Les comptes contrôlés à plusieurs'], ['decisions', 'De la décision à la pièce'],
  ['ia', 'Son IA, sans données personnelles'], ['echange', 'L\u2019échange de données avec le syndic'],
  ['eau', 'Le relevé des compteurs d\u2019eau'], ['entretien', 'Le carnet d\u2019entretien vivant'],
  ['sinistres', 'Les sinistres et l\u2019assurance'], ['assemblee', 'Préparer l\u2019assemblée']
].map(([id, titre]) => ({ id, titre }));
const FERME = 'Le vote ouvre avec les inscriptions.';
const ICONE = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l7 9h-4v7H9v-7H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

const hote = $('[data-votes]');
if (hote && CS) {
  hote.innerHTML = `<button type="button" class="col-onglet" aria-expanded="false" aria-controls="col-corps">${ICONE}<span>Les votes</span></button>
    <div class="col-corps" id="col-corps">
      <div class="col-tete"><b id="col-titre">Les votes</b><button type="button" class="col-fermer" aria-label="Replier les votes">×</button></div>
      <p class="vt-intro">Ce que vous avez envie de voir, classé par vos votes. <span class="vt-etat"></span></p>
      <ol class="vt-liste" aria-label="Les options"></ol>
      <form class="vt-form" novalidate hidden><label for="vt-mail">Votre adresse, pour que votre vote compte une fois</label><input id="vt-mail" type="email" autocomplete="email" placeholder="vous@example.org"><div class="vt-cx"></div><small class="vt-manque" aria-live="polite"></small><div class="vt-actes"><button type="submit" class="vt-ok" disabled>Voter ↵</button><button type="button" class="vt-non">Annuler</button></div></form>
      <form class="vt-prop" novalidate><label for="vt-idee">Une idée manque ?</label><input id="vt-idee" type="text" maxlength="80" placeholder="Votre idée"><input class="vt-prop-mail" type="email" autocomplete="email" placeholder="Votre adresse" aria-label="Votre adresse"><div class="vt-cx"></div><button type="submit" class="vt-pp">Proposer ↵</button><small class="vt-manque" aria-live="polite"></small><small>L\u2019équipe relit chaque idée avant qu\u2019elle apparaisse.</small></form>
      <p class="vt-msg" role="status"></p>
    </div>`;
  hote.setAttribute('aria-labelledby', 'col-titre');
  const ol = $('.vt-liste', hote), etat = $('.vt-etat', hote), msg = $('.vt-msg', hote);
  const form = $('.vt-form', hote), mail = $('#vt-mail', hote), prop = $('.vt-prop', hote), idee = $('#vt-idee', hote), propMail = $('.vt-prop-mail', hote);
  const dire = t => { msg.textContent = t; };
  // Une adresse vérifiée par Google ou GitHub ne vit qu'en mémoire, le temps d'un envoi
  const jetons = new WeakMap();
  const brancher = (zone, champ) => zone.append(CS.boutons(id => { CS.poser(champ, id); jetons.set(champ, id.jeton); dire(''); majVote(); majProp(); }, dire));
  brancher($('.vt-cx', form), mail); brancher($('.vt-cx', prop), propMail);
  const corps = (champ, autre) => { const j = jetons.get(champ); return j ? { ...autre, email: champ.value.trim(), jeton: j } : { ...autre, email: champ.value.trim() }; };
  const oublier = champ => { champ.value = ''; champ.readOnly = false; delete champ.dataset.verifie; jetons.delete(champ); champ.parentElement.querySelector('.cx-ok')?.remove(); };

  let ouvert = false, choix = null;
  const majVote = () => { const m = CS.MAIL.test(mail.value.trim()) ? '' : 'Il manque une adresse e-mail valide'; $('.vt-ok', hote).disabled = !!m; $('.vt-manque', form).textContent = m; };
  const majProp = () => {
    if (!ouvert) { $('.vt-manque', prop).textContent = ''; return; }
    const m = idee.value.trim().length < 3 ? 'Écrivez votre idée' : CS.MAIL.test(propMail.value.trim()) ? '' : 'Il manque une adresse e-mail valide';
    $('.vt-pp', hote).disabled = !!m; $('.vt-manque', prop).textContent = m;
  };
  form.addEventListener('input', majVote); prop.addEventListener('input', majProp);
  const dessiner = (options, avecChiffres) => {
    ol.replaceChildren(...options.map(o => {
      const li = el('li'), b = el('button', 'vt-b');
      b.type = 'button'; b.dataset.id = o.id;
      b.setAttribute('aria-label', avecChiffres ? `Voter pour « ${o.titre} », ${o.votes} vote${o.votes > 1 ? 's' : ''}` : `Voter pour « ${o.titre} »`);
      b.append(el('span', 'vt-fl', '▲'));
      if (avecChiffres) b.append(el('span', 'vt-n', String(o.votes)));
      if (!ouvert) { b.disabled = true; b.title = FERME; }
      li.append(b, el('span', 'vt-t', o.titre)); return li;
    }));
  };
  const fermer = texte => {
    ouvert = false; etat.textContent = texte; dessiner(DEPART, false);
    prop.querySelectorAll('input, button[type=submit]').forEach(x => { x.disabled = true; x.title = FERME; });
  };
  const bon = o => o && typeof o.id === 'string' && typeof o.titre === 'string' && o.titre.trim() && Number.isInteger(o.votes) && o.votes >= 0;
  if (!CS.service) fermer(FERME);
  else {
    fermer('Chargement…');
    CS.lire('/votes/options').then(options => {
      if (!Array.isArray(options) || !options.length || !options.every(bon)) throw new Error('réponse inattendue');
      ouvert = true; etat.textContent = '';
      prop.querySelectorAll('input, button[type=submit]').forEach(x => { x.disabled = false; x.removeAttribute('title'); });
      dessiner([...options].sort((a, b) => b.votes - a.votes || a.titre.localeCompare(b.titre, 'fr')), true); majProp();
    }).catch(() => fermer('Le vote est momentanément indisponible.'));
  }
  ol.addEventListener('click', e => {
    const b = e.target.closest('.vt-b'); if (!b || !ouvert) return;
    choix = b.dataset.id; ol.querySelectorAll('.vt-b').forEach(x => x.classList.toggle('choisi', x === b));
    form.hidden = false; dire(''); majVote(); mail.focus();
  });
  const annuler = () => { form.hidden = true; choix = null; ol.querySelectorAll('.choisi').forEach(x => x.classList.remove('choisi')); };
  $('.vt-non', hote).addEventListener('click', annuler);
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!ouvert || !choix) return;
    if (!CS.MAIL.test(mail.value.trim())) { dire('Il manque une adresse e-mail valide.'); mail.focus(); return; }
    const ok = $('.vt-ok', hote); ok.disabled = true;
    CS.ecrire('/votes/vote', corps(mail, { option: choix }))
      .then(() => { dire(mail.dataset.verifie ? 'Merci : votre vote est transmis.' : 'Vérifiez votre boîte : votre vote comptera après confirmation.'); oublier(mail); annuler(); })
      .catch(() => dire('Le vote n\u2019a pas pu partir. Réessayez dans un moment.'))
      .finally(() => majVote());
  });
  prop.addEventListener('submit', e => {
    e.preventDefault(); if (!ouvert) return;
    const titre = idee.value.trim();
    if (titre.length < 3) { dire('Écrivez votre idée en quelques mots.'); idee.focus(); return; }
    if (!CS.MAIL.test(propMail.value.trim())) { dire('Il manque une adresse e-mail valide.'); propMail.focus(); return; }
    CS.ecrire('/votes/proposition', corps(propMail, { titre }))
      .then(() => { dire('Merci : l\u2019équipe relit votre idée avant qu\u2019elle apparaisse.'); idee.value = ''; oublier(propMail); majProp(); })
      .catch(() => dire('L\u2019idée n\u2019a pas pu partir. Réessayez dans un moment.'));
  });

  // Ouvrir et replier (écran moyen et téléphone)
  const onglet = $('.col-onglet', hote);
  const ouvrir = oui => { hote.classList.toggle('ouvert', oui); onglet.setAttribute('aria-expanded', oui); };
  onglet.addEventListener('click', () => ouvrir(!hote.classList.contains('ouvert')));
  $('.col-fermer', hote).addEventListener('click', () => { ouvrir(false); onglet.focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && hote.classList.contains('ouvert')) ouvrir(false); });
}
}
