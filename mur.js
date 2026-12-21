// Le mur des mots, dans la marge gauche de l'accueil, et la rangée de partage du haut de page.
// Le mur : une colonne étroite qui défile doucement (arrêt au survol ; aucun défilement si l'on refuse les animations),
// repliée en onglet sur écran moyen, absente sur petit écran. Tant qu'aucun vrai mot n'est publié, des exemples
// étiquetés « Exemple », jamais présentés comme vrais. Un mot n'y entre qu'après confirmation de l'adresse.
// Charger AVANT aventure.js (qui ajoute les mots publiés dans #wall et branche les liens data-av).
{
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const EXEMPLES = [
  ['Enfin un outil pour comprendre ce que le syndic nous envoie.', 'membre de conseil syndical'],
  ['J\u2019aimerais voir chaque facture reliée au vote de l\u2019assemblée.', 'copropriétaire'],
  ['Un logiciel libre pour nos copros, c\u2019est la bonne voie.', 'syndic bénévole'],
  ['Tout retrouver en trois lettres : j\u2019en rêve depuis des années.', 'copropriétaire']
];
const ICONE = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

const hote = $('[data-mur]');
if (hote) {
  hote.innerHTML = `<button type="button" class="mur-onglet" aria-expanded="false" aria-controls="mur-corps">${ICONE}<span>Le mur</span></button>
    <div class="mur-corps" id="mur-corps"><div class="mur-tete"><b id="mur-titre">Le mur</b><span class="mur-compte"></span><button type="button" class="mur-fermer" aria-label="Replier le mur">×</button></div>
      <button type="button" class="mur-jouer" aria-pressed="false"></button>
      <p class="mur-vide">Les premiers mots apparaîtront ici, après confirmation de leur adresse. En attendant, quelques exemples.</p>
      <div class="mur-fenetre" tabindex="0" aria-label="Les mots du mur"><div class="mur-piste"><div id="wall" class="mur-liste"></div><div class="mur-liste mur-copie" aria-hidden="true"></div></div></div>
      <a class="mur-ecrire" href="#aventure" data-av="mot">Laisser un mot</a></div>`;
  hote.setAttribute('aria-labelledby', 'mur-titre');
  const liste = $('#wall', hote), copie = $('.mur-copie', hote), compte = $('.mur-compte', hote), vide = $('.mur-vide', hote);
  EXEMPLES.forEach(([texte, qui]) => { const c = el('div', 'mot exemple'); c.append(el('span', 'tag-ex', 'Exemple'), el('p', '', '« ' + texte + ' »'), el('small', '', qui)); liste.append(c); });
  // La copie sert au défilement sans couture ; le compteur ne compte que les vrais mots
  const majCopie = () => {
    copie.replaceChildren(...[...liste.children].map(c => c.cloneNode(true)));
    const n = liste.querySelectorAll('.mot:not(.exemple)').length;
    compte.textContent = n ? `${n} mot${n > 1 ? 's' : ''}` : 'aucun vrai mot pour l\u2019instant';
    vide.hidden = n > 0;
    hote.style.setProperty('--duree', Math.max(30, liste.children.length * 9) + 's');
  };
  new MutationObserver(majCopie).observe(liste, { childList: true, subtree: true }); majCopie();
  // Le défilement : de lui-même si l'on accepte les animations ; sinon, seulement si on le demande
  const jouer = $('.mur-jouer', hote);
  const defiler = oui => { hote.classList.toggle('defile', oui); jouer.setAttribute('aria-pressed', oui); jouer.textContent = oui ? 'Arrêter le défilement' : 'Faire défiler'; };
  defiler(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  jouer.addEventListener('click', () => defiler(!hote.classList.contains('defile')));
  // Onglet sur écran moyen : il ouvre et referme la colonne
  const onglet = $('.mur-onglet', hote);
  const ouvrir = oui => { hote.classList.toggle('ouvert', oui); onglet.setAttribute('aria-expanded', oui); };
  onglet.addEventListener('click', () => ouvrir(!hote.classList.contains('ouvert')));
  $('.mur-fermer', hote).addEventListener('click', () => { ouvrir(false); onglet.focus(); });
  $('.mur-ecrire', hote).addEventListener('click', () => ouvrir(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && hote.classList.contains('ouvert')) ouvrir(false); });
}

// La rangée de partage : rien ne part de nos serveurs, ce sont les liens de partage des services eux-mêmes
document.querySelectorAll('[data-copier]').forEach(b => b.addEventListener('click', async () => {
  const ok = b.closest('.partage')?.querySelector('.pt-ok');
  try { await navigator.clipboard.writeText(b.dataset.copier); if (ok) ok.textContent = 'Lien copié'; }
  catch { if (ok) ok.textContent = b.dataset.copier; }
  setTimeout(() => { if (ok) ok.textContent = ''; }, 2500);
}));
}
