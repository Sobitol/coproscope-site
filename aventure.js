// « Entrer dans l'aventure » : la barre et sa liste d'aide, comme dans le produit.
// 1. On coche une ou plusieurs envies ; à droite, « Les étapes » apparaissent, chacune avec les envies qu'elle sert.
// 2. Entrée ouvre une boîte d'étapes, l'avancée visible en haut ; chaque étape se coche quand elle est faite.
// 3. La dernière étape valide tout ; le mot de passe n'est jamais affiché ni gardé.
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const plat = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const MAIL = /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/;

const TEXTE_PARTAGE = 'Je soutiens CoproScope, un logiciel libre et gratuit pour reprendre la main sur notre copropriété : coproscope.org';
const CONF = window.COPROSCOPE || {};
// Le lien de soutien vient du réglage du site (config.js, clé « don »), jamais écrit ici. Sans lien https, l'envie « soutien » n'existe pas.
// Réglages facultatifs : « don_objectif » (ex. « 1 000 € ») et « don_fin » (ex. « 21/03/2027 ») : la phrase de l'objectif ne s'écrit que si les deux existent.
const PAGE_DON = /^https:\/\//.test(CONF.don || '') ? CONF.don : '';
const MEDIAS = ['Par e-mail', 'WhatsApp', 'LinkedIn', 'Facebook', 'Copier le lien'];
// L'icône de chaque moyen de partage : la même que dans la rangée de partage du haut (commun.js)
const MEDIA_RESEAU = { 'Par e-mail': 'email', WhatsApp: 'whatsapp', LinkedIn: 'linkedin', Facebook: 'facebook', 'Copier le lien': 'copier' };
const AVEC_MAIL = ['sortie', 'beta', 'newsletter', 'forum', 'asso'];
const PSEUDO = /^[A-Za-z0-9][A-Za-z0-9_.-]{1,18}[A-Za-z0-9]$/;
const ENVIES = [
  { k: 'partager', t: 'Partager la page', court: 'Partage', d: 'Par e-mail, messagerie ou réseau social, plusieurs à la fois si vous voulez.', mots: 'envoyer inviter diffuser reseau' },
  { k: 'sortie', t: 'Être prévenu de la sortie officielle', court: 'Prévenu à la sortie', d: 'Un seul message, le jour où le logiciel se télécharge.', mots: 'prevenir sortie telecharger version attente' },
  { k: 'newsletter', t: 'Recevoir la newsletter', court: 'Newsletter', d: 'Les nouvelles du projet, de temps en temps. Rien d’autre, désinscription en un clic.', mots: 'newsletter lettre infos nouvelles actualites abonner' },
  { k: 'beta', t: 'Devenir bêta-testeur', court: 'Bêta', d: 'Première vague : cinq places.', mots: 'tester essayer beta testeur premiere vague' },
  { k: 'forum', t: 'Créer mon compte sur le forum d’entraide', court: 'Forum', d: 'Votre compte est créé tout de suite, avec la même adresse que vos autres envies : rien à ressaisir sur le forum.', mots: 'forum entraide communaute questions compte' },
  { k: 'asso', t: 'Promettre d’adhérer à la future association', court: 'Association', d: 'Vous serez invité à sa création. Rien à payer aujourd’hui.', mots: 'association adherer promesse regles transparence' },
  { k: 'contact', t: 'Poser une question, donner un avis', court: 'Question', d: 'Sur le forum d’entraide : une question, une idée, un encouragement. Les autres membres peuvent répondre aussi.', mots: 'contact question ecrire message idee avis encouragement equipe forum' },
];
if (PAGE_DON) ENVIES.push({ k: 'don', t: 'Soutenir le projet', court: 'Soutien', d: 'Soutien facultatif, sans contrepartie, pour couvrir des frais du projet (outils, abonnements, démarches).', mots: 'soutien soutenir don aider frais' });
const court = k => ENVIES.find(e => e.k === k).court;
// La vraie liste d'attente (Listmonk, double confirmation) : son adresse vient de config.js, jamais d'ici.
const CONTACT = 'contact@coproscope.org';
// Chaque envie a SA liste, trouvée par son nom (jamais par sa position dans la réponse du serveur).
const LISTES = { sortie: 'Liste d\u2019attente CoproScope', beta: 'Bêta-testeurs CoproScope', newsletter: 'Newsletter CoproScope', asso: 'Association CoproScope' };
const VERS_LA_LISTE = Object.keys(LISTES);
const nomPlat = s => plat(String(s)).replace(/[\u2019']/g, '\u2019').trim();
class ListeIntrouvable extends Error {}
async function inscrire(email, nom, envies) {
  if (!CONF.liste) throw new Error('liste non réglée');
  const r0 = await fetch(CONF.liste + '/api/public/lists'); if (!r0.ok) throw new Error('listes ' + r0.status);
  const publiques = await r0.json();
  const uuids = envies.filter(k => LISTES[k]).map(k => publiques.find(l => nomPlat(l.name) === nomPlat(LISTES[k]))?.uuid);
  // Une seule liste manquante : on n'inscrit à rien plutôt qu'à moitié
  if (!uuids.length || uuids.some(u => !u)) throw new ListeIntrouvable();
  const r = await fetch(CONF.liste + '/api/public/subscription', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name: nom || '', list_uuids: uuids }) });
  if (!r.ok) throw new Error('inscription ' + r.status);
  return (await r.json())?.data?.has_optin;
}
// Les étapes : chacune sait pour quelles envies elle sert, et quand elle est faite
const ETAPES = [
  { id: 'media', court: 'Moyens de partage', lib: 'Cocher les moyens de partage', t: 'multi', options: MEDIAS, pour: ['partager'], fait: r => r.media?.length },
  { id: 'partage', court: 'Mot de partage', lib: 'Écrire le mot de partage', t: 'zone', defaut: TEXTE_PARTAGE, pour: ['partager'], si: r => !r.media || r.media.some(m => m !== 'Copier le lien'), fait: r => r.partage },
  { id: 'envoi', court: 'Envoi', lib: 'Ouvrir vos moyens de partage', t: 'liens', pour: ['partager'], fait: r => r.envoye },
  { id: 'mail', court: 'Adresse', lib: 'Saisir mon adresse e-mail', t: 'mail', pour: AVEC_MAIL, fait: r => r.mail },
  { id: 'nom', court: 'Pseudonyme', lib: 'Choisir mon pseudonyme pour le forum', t: 'texte', ph: 'Lettres, chiffres, point, tiret (3 à 20)', pour: ['forum'], fait: r => r.nom },
  { id: 'role', court: 'Votre rôle', lib: 'Indiquer mon rôle dans la copropriété', t: 'pastilles', options: ['Membre du conseil syndical', 'Copropriétaire', 'Syndic bénévole', 'Syndic professionnel'], pour: ['beta'], fait: r => r.role },
  { id: 'assemblee', court: 'Assemblée', lib: 'Indiquer la date de la prochaine assemblée (facultatif)', t: 'date', pour: ['beta'], fait: r => typeof r.assemblee === 'string' },
  { id: 'lots', court: 'Lots', lib: 'Indiquer le nombre de lots (à peu près)', t: 'nombre', ph: '40', pour: ['beta'], fait: r => r.lots },
  { id: 'ia', court: 'Assistant IA', lib: 'Utilisez-vous déjà un assistant IA ?', t: 'pastilles', options: ['Oui', 'Non'], aide: 'ChatGPT, Claude, Mistral ou un autre · ', exige: true, pour: ['beta'], fait: r => r.ia },
  { id: 'mdp', court: 'Mot de passe', lib: 'Choisir un mot de passe pour le forum', t: 'mdp', pour: ['forum'], fait: r => r.mdp },
  { id: 'forumlien', court: 'Forum', lib: 'Écrire sur le forum', t: 'lien', pour: ['contact'], fait: r => r.forumlien }
];
if (PAGE_DON) ETAPES.push({ id: 'don', court: 'Soutien', lib: 'Soutenir le projet', t: 'don', pour: ['don'], fait: r => r.don });
const OBJECTIF = CONF.don_objectif && CONF.don_fin ? ' Objectif : ' + CONF.don_objectif + ' jusqu’au ' + CONF.don_fin + '.' : '';
const DON_AIDE = 'Soutien facultatif au projet, sans contrepartie.' + OBJECTIF + ' Pour couvrir des frais du projet (outils, abonnements, démarches). Le logiciel reste libre et gratuit, avec ou sans soutien. Un soutien n’ouvre aucun droit, aucun support, aucune fonction réservée. Le paiement se fait chez le service de soutien, jamais sur ce site.';
const COEUR = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" fill="currentColor"/></svg>';
const FORUM_AIDE = 'Le forum d’entraide est ouvert : posez votre question ou partagez votre idée, les autres membres pourront répondre. Votre compte du forum se crée avec l’envie « Créer mon compte sur le forum ».';

function monter(f) {
  f.innerHTML = `<div class="av-grid"><div class="av-main">
      <div class="av-vague" hidden><b>Cinq places pour la première vague</b><span>Nous cherchons des conseils syndicaux prêts à installer et essayer seuls, que leur assistant IA peut épauler. Les autres restent bienvenus sur la liste.</span></div>
      <div class="av-line"><span class="pr">$</span><span class="av-toks"></span><input class="av-in" type="text" autocomplete="off" spellcheck="false" aria-label="Comment voulez-vous entrer dans l'aventure ?"></div>
      <div class="av-pan"><div class="tv-sh"><b>/</b><span>Mes envies</span><em>plusieurs choix possibles</em></div><ul role="listbox" aria-multiselectable="true"></ul>
        <div class="av-pied"><span class="av-compte-envies"></span><span class="av-go-z"><button type="button" class="btn p av-go">Continuer ↵</button><small class="av-ou">ou appuyez sur Entrée</small></span></div></div>
      <div class="av-box" hidden><ol class="av-steps"></ol><div class="av-q"><label class="av-ql"></label><div class="av-champ"></div><p class="av-astuce"></p></div>
        <div class="av-nav"><small class="av-manque" aria-live="polite"></small><button type="button" class="av-ret">Retour</button><span class="av-go-z"><button type="button" class="btn p av-suiv">Continuer ↵</button><small class="av-ou">ou appuyez sur Entrée</small></span></div></div>
    </div>
    <div class="av-side"><div class="tv-t">Les étapes</div><div class="av-taches"></div><p class="av-vide">Cochez une ou plusieurs envies : les étapes nécessaires s'affichent ici.</p></div></div>
    <p class="av-msg" role="status" hidden></p>
    <p class="av-rgpd">Votre adresse sert uniquement à ce que vous avez choisi ici. Vous pouvez vous désinscrire en un clic dans chaque mail. Nos mails comptent les clics sur leurs liens (via Brevo). <a target="_blank" rel="noopener">Vos données personnelles</a></p>`;
  const lienDonnees = f.querySelector('.av-rgpd a'); lienDonnees.href = CONF.confidentialite || '#';
  // Le responsable (pseudo) vient du réglage du site, jamais d'un fichier versionné : sans réglage, la phrase générale reste
  if (CONF.responsable) {
    const r = f.querySelector('.av-rgpd'), lien = r.querySelector('a');
    r.textContent = CONF.responsable + ' garde votre adresse pour cela seulement, jusqu’à votre désinscription. Vous pouvez vous désinscrire en un clic dans chaque mail. Nos mails comptent les clics sur leurs liens (via Brevo). Détails : ';
    lien.textContent = 'confidentialité'; r.append(lien, document.createTextNode('. Contact : '));
    const c = document.createElement('a'); c.href = 'mailto:' + CONTACT; c.textContent = CONTACT; r.append(c, document.createTextNode('.'));
    document.querySelectorAll('[data-rgpd-note]').forEach(x => { x.textContent = ''; });
  }
  const inp = $('.av-in', f), toks = $('.av-toks', f), pan = $('.av-pan', f), ul = $('ul', pan), box = $('.av-box', f), champ = $('.av-champ', f), taches = $('.av-taches', f), msg = $('.av-msg', f);
  let choisis = new Set(), rep = {}, invites = [], liste = [], on = 0, actives = [], i = 0;
  let secret = ''; // le mot de passe du forum : en mémoire le temps de l'envoi, jamais affiché ni gardé ailleurs
  const faits = new Set();
  const enregistrer = () => [...choisis].some(k => !['don', 'partager', 'contact'].includes(k));
  const dire = (t, err) => { msg.textContent = t; msg.hidden = !t; msg.classList.toggle('err', !!err); };
  const manque = () => {
    const st = actives[i]; if (!st || box.hidden) return '';
    const x = $('input, textarea', champ), v = x?.value.trim() ?? '';
    if (st.t === 'zone' && !v) return 'Il manque votre texte';
    if (st.t === 'texte' && !v && !st.libre) return 'Il manque votre pseudonyme';
    if (st.t === 'texte' && st.id === 'nom' && choisis.has('forum') && !st.libre && !PSEUDO.test(v)) return '3 à 20 signes : lettres, chiffres, point, tiret';
    if (st.t === 'mail' && !MAIL.test(v)) return 'Il manque une adresse e-mail valide';
    if (st.t === 'mdp' && v.length < 10) return 'Au moins 10 caractères';
    if (st.t === 'nombre' && !(Number.isInteger(+v) && +v >= 1)) return 'Il manque le nombre de lots';
    if (st.t === 'pastilles' && !rep[st.id]) return 'Choisissez une réponse';
    if (st.t === 'multi' && !rep[st.id]?.length) return 'Cochez au moins un moyen de partage';
    return '';
  };
  const majSuiv = () => { const m = manque(); $('.av-suiv', f).disabled = !!m; $('.av-manque', f).textContent = m; };
  const etapesActives = () => ETAPES.filter(s => s.pour.some(k => choisis.has(k)) && (!s.si || s.si(rep, choisis)));

  // La colonne de droite : les étapes, chacune avec les envies qu'elle sert, cochée quand elle est faite
  const colonne = flash => {
    taches.textContent = '';
    etapesActives().forEach((s, j) => {
      const ok = !!s.fait(rep, invites), b = el('div', 'av-env' + (ok ? ' fait' : '') + (!box.hidden && j === i ? ' ici' : '') + (flash ? ' flash' : ''));
      b.append(el('b', ok ? 'ok' : 'att', s.lib));
      const tags = el('span', 'av-tags'); s.pour.filter(k => choisis.has(k)).forEach(k => tags.append(el('i', '', court(k)))); b.append(tags);
      taches.append(b);
    });
    $('.av-vide', f).hidden = choisis.size > 0;
  };
  const puces = () => {
    $('.av-vague', f).hidden = !choisis.has('beta');
    toks.textContent = '';
    ENVIES.filter(e => choisis.has(e.k)).forEach(e => { const p = el('span', 'chip'); p.append(el('i', '', '/'), e.t); toks.append(p, ' '); });
    inp.placeholder = choisis.size ? (box.hidden ? 'Une autre envie ? ou Entrée pour continuer' : '') : 'Saisissez ici comment vous voulez entrer dans l’aventure…';
  };

  // La liste d'aide sous la barre
  const proposer = () => {
    const q = plat(inp.value.replace(/^\//, '').trim());
    liste = ENVIES.filter(e => !q || q.split(/\s+/).every(m => plat(e.t + ' ' + e.mots).includes(m)));
    on = Math.min(on, Math.max(liste.length - 1, 0)); ul.textContent = '';
    if (!liste.length) ul.append(el('li', 'vide', 'Rien ne correspond. Essayez « mot », « partager », « bêta » ou « forum ».'));
    liste.forEach((e, j) => {
      const li = el('li', (j === on ? 'on ' : '') + (choisis.has(e.k) ? 'coche' : '')); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', choisis.has(e.k));
      const txt = el('span', 'lib'); txt.append(el('b', '', e.t), el('small', '', e.d));
      li.append(el('span', 'case'), txt); if (faits.has(e.k)) li.append(el('em', 'fait', 'fait'));
      li.addEventListener('mousedown', ev => { ev.preventDefault(); basculer(e.k); });
      li.addEventListener('mouseenter', () => { on = j; $$('li', ul).forEach((x, k) => x.classList.toggle('on', k === on)); });
      ul.append(li);
    });
    const n = etapesActives().length;
    $('.av-compte-envies', f).textContent = choisis.size ? `${choisis.size} envie${choisis.size > 1 ? 's' : ''} · ${n} étape${n > 1 ? 's' : ''}` : 'Cochez au moins une envie';
    $('.av-go', f).disabled = !choisis.size;
  };
  const basculer = k => { choisis.has(k) ? choisis.delete(k) : choisis.add(k); inp.value = ''; dire(''); puces(); proposer(); colonne(); inp.focus(); };

  // La boîte d'étapes
  const ouvrir = () => { if (!choisis.size) return dire('Cochez au moins une envie dans la liste.', true); pan.hidden = true; box.hidden = false; i = 0; dire(''); puces(); etape(); };
  const fermer = () => { box.hidden = true; pan.hidden = false; puces(); proposer(); colonne(); inp.focus(); };
  const etape = () => {
    actives = [...etapesActives(), { id: 'fin', court: 'Valider', lib: 'Tout est prêt', t: 'fin', pour: [] }]; i = Math.min(i, actives.length - 1);
    const st = actives[i], ol = $('.av-steps', f); ol.textContent = '';
    actives.forEach((s, j) => { const li = el('li', j < i ? 'fait' : j === i ? 'ici' : ''); const b = el('button', '', s.court); b.type = 'button'; b.disabled = j > i; b.addEventListener('click', () => { i = j; etape(); }); li.append(b); ol.append(li); });
    const pour = st.pour.filter(k => choisis.has(k)).map(court);
    $('.av-ql', f).textContent = `Étape ${i + 1} sur ${actives.length} · ${st.lib}` + (pour.length ? ` (pour : ${pour.join(', ')})` : '');
    champ.textContent = ''; $('.av-astuce', f).textContent = '';
    const id = 'av-' + st.id + '-' + Math.random().toString(36).slice(2, 7); $('.av-ql', f).htmlFor = id;
    let focus = null;
    if (st.t === 'zone') { const z = el('textarea'); z.id = id; z.rows = 3; z.placeholder = st.ph || ''; z.value = rep[st.id] ?? st.defaut ?? ''; z.addEventListener('input', () => { z.style.height = 'auto'; z.style.height = z.scrollHeight + 'px'; }); champ.append(z); focus = z; $('.av-astuce', f).textContent = 'Entrée pour continuer · Maj + Entrée pour aller à la ligne'; }
    if (['texte', 'mail', 'mdp', 'date', 'nombre'].includes(st.t)) {
      const x = el('input'); x.id = id; x.type = { mail: 'email', mdp: 'password', date: 'date', nombre: 'number' }[st.t] || 'text';
      x.autocomplete = { mail: 'email', mdp: 'new-password', texte: 'nickname' }[st.t] || 'off'; x.placeholder = st.ph || (st.t === 'mail' ? 'vous@example.org' : st.t === 'mdp' ? '10 caractères au moins' : '');
      if (st.t === 'nombre') { x.min = 1; x.inputMode = 'numeric'; }
      if (st.t !== 'mdp') x.value = rep[st.id] || (st.t === 'texte' ? rep.prenomFourni || '' : ''); champ.append(x); focus = x;
      if (st.t === 'mail' && window.CS) {
        if (rep.verifie) window.CS.poser(x, rep.verifie);
        champ.append(window.CS.boutons(id => { window.CS.poser(x, id); rep.verifie = id; if (id.prenom) rep.prenomFourni = id.prenom; dire(''); majSuiv(); }, t => dire(t, true)));
      }
      $('.av-astuce', f).textContent = st.t === 'mdp' ? 'Le mot de passe reste masqué. Il sert à créer votre compte sur le forum, et nulle part ailleurs.' : st.t === 'date' ? 'Si elle n’est pas fixée, Entrée pour passer' : st.libre ? 'Entrée pour passer' : 'Entrée pour continuer';
    }
    if (st.t === 'pastilles' || st.t === 'multi') {
      // Des lignes cochables, comme la liste des envies : une vraie case (carrée si plusieurs choix, ronde si un seul),
      // l'icône du moyen de partage, flèches pour se déplacer, Espace pour cocher, Entrée pour continuer
      const multi = st.t === 'multi', d = el('div', 'av-choix'); d.setAttribute('role', multi ? 'group' : 'radiogroup'); d.setAttribute('aria-label', st.lib);
      const coche = o => multi ? !!rep[st.id]?.includes(o) : rep[st.id] === o;
      const opts = st.options.map(o => {
        const b = el('button', 'av-opt'); b.type = 'button'; b.setAttribute('role', multi ? 'checkbox' : 'radio'); b.setAttribute('aria-checked', coche(o));
        b.append(el('span', 'case'));
        const ic = window.CS?.icone?.(MEDIA_RESEAU[o]); if (ic) { const s = el('span', 'ic'); s.setAttribute('aria-hidden', 'true'); if (ic.svg) s.innerHTML = ic.svg; else s.textContent = ic.lettre; b.append(s); }
        b.append(el('span', 'av-opt-l', o));
        return b;
      });
      const choisir = (o, avancer) => {
        if (multi) { const v = new Set(rep[st.id] || []); v.has(o) ? v.delete(o) : v.add(o); rep[st.id] = st.options.filter(x => v.has(x)); }
        else rep[st.id] = o;
        opts.forEach((b, k) => b.setAttribute('aria-checked', coche(st.options[k])));
        colonne(); majSuiv(); if (!multi && avancer) suivant();
      };
      const depart = Math.max(0, st.options.findIndex(coche));
      opts.forEach((b, j) => {
        const o = st.options[j]; b.tabIndex = j === depart ? 0 : -1;
        b.addEventListener('click', ev => choisir(o, ev.detail > 0));
        b.addEventListener('keydown', ev => {
          const k = ev.key, n = opts.length;
          if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(k)) {
            ev.preventDefault();
            const c = k === 'Home' ? 0 : k === 'End' ? n - 1 : (j + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + n) % n;
            opts.forEach((x, m) => { x.tabIndex = m === c ? 0 : -1; }); opts[c].focus();
          } else if (k === ' ') { ev.preventDefault(); choisir(o, false); }
          else if (k === 'Enter') { ev.preventDefault(); ev.stopPropagation(); if (!multi && !coche(o)) choisir(o, false); suivant(); }
        });
        d.append(b);
      });
      // « exige » : à l'arrivée, aucune réponse n'a la main, pour qu'Entrée seule ne réponde pas à la place de la personne.
      // Le curseur est sur le groupe : les flèches (ou Tab) mènent à une réponse, Entrée la choisit ensuite.
      const aChoisir = st.exige && !st.options.some(coche);
      if (aChoisir) {
        d.tabIndex = -1;
        d.addEventListener('keydown', ev => {
          if (ev.target !== d) return;
          const n = opts.length, c = { ArrowDown: 0, ArrowRight: 0, Home: 0, ArrowUp: n - 1, ArrowLeft: n - 1, End: n - 1 }[ev.key];
          if (ev.key === ' ') ev.preventDefault();
          if (c == null) return;
          ev.preventDefault(); opts.forEach((x, m) => { x.tabIndex = m === c ? 0 : -1; }); opts[c].focus();
        });
      }
      focus = aChoisir ? d : opts[depart];
      champ.append(d); $('.av-astuce', f).textContent = multi ? 'Cochez un ou plusieurs moyens · Espace pour cocher · Entrée pour continuer' : (st.aide || '') + 'Cliquez un choix · ou flèches, puis Entrée';
    }
    if (st.t === 'don') {
      const d = el('div', 'av-donb');
      const a = el('a', 'av-don'); a.href = PAGE_DON; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = COEUR; a.append(el('span', '', 'Soutenir le projet'));
      a.addEventListener('click', () => { rep.don = true; colonne(); }); d.append(a, el('p', 'av-don-aide', DON_AIDE)); champ.append(d); focus = a;
      $('.av-astuce', f).textContent = 'La page s’ouvre à côté. Puis Continuer.';
    }
    if (st.t === 'lien') {
      const d = el('div', 'av-donb'), b = el('a', 'av-don av-lien'); b.href = CONF.forum || '#'; b.target = '_blank'; b.rel = 'noopener'; b.append(el('span', '', 'Écrire sur le forum'));
      b.addEventListener('click', () => { rep.forumlien = true; colonne(); });
      const m = el('a', 'av-don av-lien'); m.href = 'mailto:' + CONTACT; m.append(el('span', '', 'Écrire un e-mail'));
      m.addEventListener('click', () => { rep.forumlien = true; colonne(); });
      d.append(b, m, el('p', 'av-don-aide', FORUM_AIDE), el('p', 'av-don-aide', 'Ou par e-mail, à ' + CONTACT + ' : le message arrive à l’équipe. Pour l’instant on ne répond pas encore depuis cette adresse.')); champ.append(d); focus = b;
      $('.av-astuce', f).textContent = 'Le forum ou votre messagerie s’ouvre à côté. Puis Continuer.';
    }
    if (st.t === 'liens') {
      const d = el('div', 'av-choix'); d.setAttribute('aria-label', st.lib);
      (rep.media || []).forEach(m => {
        const id = MEDIA_RESEAU[m], ic = window.CS?.icone?.(id), href = id === 'copier' ? null : window.CS?.lien(id, rep.partage);
        const b = href ? el('a', 'av-opt') : el('button', 'av-opt'); if (href) { b.href = href; if (id !== 'email') { b.target = '_blank'; b.rel = 'noopener noreferrer'; } } else b.type = 'button';
        if (ic) { const s = el('span', 'ic'); s.setAttribute('aria-hidden', 'true'); if (ic.svg) s.innerHTML = ic.svg; else s.textContent = ic.lettre; b.append(s); }
        b.append(el('span', 'av-opt-l', id === 'copier' ? 'Copier le lien' : id === 'email' ? 'Ouvrir ma messagerie' : 'Ouvrir ' + m));
        b.addEventListener('click', () => { rep.envoye = true; colonne(); window.CS?.compter(id); if (id === 'copier') navigator.clipboard?.writeText(window.CS.adresse('copier')).then(() => dire('Lien copié.'), () => dire('Le lien est : https://coproscope.org')); });
        d.append(b);
      });
      champ.append(d); $('.av-astuce', f).textContent = 'Chaque lien s’ouvre dans votre messagerie ou à côté : rien ne part sans votre clic.';
    }
    if (st.t === 'fin') {
      const u = el('ul', 'av-recap');
      ENVIES.filter(e => choisis.has(e.k)).forEach(e => u.append(el('li', '', e.t)));
      if (rep.mail) u.append(el('li', 'sous', 'Adresse : ' + rep.mail)); if (rep.media?.length) u.append(el('li', 'sous', 'Partage : ' + rep.media.join(', ')));
      if (rep.mdp) u.append(el('li', 'sous', 'Compte du forum : ' + rep.nom));
      if (choisis.has('beta')) {
        const le = rep.assemblee ? rep.assemblee.split('-').reverse().join('/') : 'non précisée';
        u.append(el('li', 'sous', `Rôle : ${rep.role} · Prochaine assemblée : ${le} · Lots : ${rep.lots} · Assistant IA : ${rep.ia}`));
        u.append(el('li', 'sous', 'Ensuite : nous vous écrivons, puis nous vous aidons à démarrer. Aucune date n’est promise.'));
      }
      champ.append(u); $('.av-astuce', f).textContent = !CONF.liste && enregistrer() ? 'Entrée ou Valider. Les inscriptions ouvrent bientôt : rien ne sera enregistré pour l’instant.' : rep.mail && VERS_LA_LISTE.some(k => choisis.has(k)) ? 'Entrée ou Valider : votre adresse part vers la liste d’attente, un mail vous demandera de confirmer.' : 'Entrée ou Valider.';
    }
    $('.av-suiv', f).textContent = st.t === 'fin' ? 'Valider ↵' : 'Continuer ↵';
    $('.av-ret', f).textContent = i === 0 ? '← Mes envies' : '← Retour';
    focus?.focus(); colonne(); majSuiv();
  };
  const suivant = () => {
    const st = actives[i], x = $('input, textarea', champ), v = x?.value.trim() ?? '';
    if (st.t === 'zone') { if (!v) return dire('Il manque votre texte.', true); rep[st.id] = v; }
    if (st.t === 'texte') { if (!v && !st.libre) return dire('Il manque votre pseudonyme.', true); if (st.id === 'nom' && choisis.has('forum') && !st.libre && !PSEUDO.test(v)) return dire('Pseudonyme : 3 à 20 signes, lettres, chiffres, point ou tiret.', true); if (v) rep[st.id] = v; else delete rep[st.id]; if (st.libre) rep.nomVu = true; }
    if (st.t === 'mail') { if (!MAIL.test(v)) return dire('Il manque une adresse e-mail valide.', true); rep.mail = v; if (rep.verifie && rep.verifie.email !== v) delete rep.verifie; }
    if (st.t === 'mdp') { if (v.length < 10) return dire('Au moins 10 caractères.', true); if (v.toLowerCase() === (rep.nom || '').toLowerCase()) return dire('Le mot de passe ne doit pas être votre pseudonyme.', true); rep.mdp = true; secret = v; x.value = ''; }
    if (st.t === 'date') rep[st.id] = v;
    if (st.t === 'nombre') { if (!(Number.isInteger(+v) && +v >= 1)) return dire('Il manque le nombre de lots.', true); rep[st.id] = v; }
    if (st.t === 'pastilles' && !rep[st.id]) return dire('Choisissez une réponse.', true);
    if (st.t === 'multi' && !rep[st.id]?.length) return dire('Cochez au moins un moyen de partage.', true);
    if (st.t === 'don') rep.don = true;
    if (st.t === 'fin') return valider();
    dire(''); i++; etape();
  };
  const reculer = () => { if (i === 0) return fermer(); i--; dire(''); etape(); };

  const valider = () => {
    if (rep.media?.includes('Copier le lien')) navigator.clipboard?.writeText(window.CS.adresse('copier')).catch(() => {});
    if (!CONF.liste && enregistrer()) {
      dire('Les inscriptions ouvrent bientôt : votre souhait n’est pas encore enregistré, revenez nous voir.');
      setTimeout(() => { choisis = new Set(); rep = {}; invites = []; fermer(); }, 4500);
      return;
    }
    const versListe = rep.mail && VERS_LA_LISTE.some(k => choisis.has(k));
    const reste = '';
    const finir = texte => { colonne(true); choisis.forEach(k => faits.add(k)); dire(texte); setTimeout(() => { choisis = new Set(); rep = {}; invites = []; secret = ''; fermer(); }, 2600); };
    const versForum = choisis.has('forum') && rep.mail && secret && rep.nom;
    if (!versListe && !versForum) return finir('C’est fait, merci.');
    const bouton = $('.av-suiv', f); bouton.disabled = true; dire('Inscription en cours…');
    let forumFait = null;
    // Le compte du forum d'abord (le pseudonyme peut être pris), puis les listes : la même adresse sert aux deux
    const compte = versForum
      ? window.CS.envoyer('/forum/compte', { email: rep.mail, pseudo: rep.nom, mot_de_passe: secret, ...(rep.verifie && rep.verifie.email === rep.mail && rep.verifie.jeton ? { jeton: rep.verifie.jeton } : {}) })
          .then(r => { forumFait = r; secret = ''; })
      : Promise.resolve();
    compte
      .then(() => versListe ? inscrire(rep.mail, rep.nom || rep.prenomFourni, VERS_LA_LISTE.filter(k => choisis.has(k))) : null)
      .then(() => finir([
        forumFait ? (forumFait.actif ? 'Votre compte du forum est prêt : vous pouvez vous connecter.' : 'Votre compte du forum est créé : un mail vous demande de l’activer.') : '',
        versListe ? 'Vérifiez votre boîte : un mail vous demande de confirmer votre inscription aux listes. Vous ne serez inscrit qu’après avoir cliqué.' : ''
      ].filter(Boolean).join(' ') + reste))
      .catch(e => e instanceof ListeIntrouvable
        ? dire('Cette inscription n’est pas disponible pour le moment : rien n’a été enregistré. Revenez nous voir.')
        : e.message === '409' && !forumFait
          ? (i = Math.max(0, actives.findIndex(s => s.id === 'nom')), etape(), dire('Ce pseudonyme est déjà pris : choisissez-en un autre.', true))
          : e.message === '429' ? dire('Trop d’essais pour le moment : réessayez dans une heure.', true)
          : forumFait ? dire('Votre compte du forum est créé, mais l’inscription aux listes n’a pas pu partir : réessayez dans un moment.', true)
          : dire('L’inscription n’a pas pu partir. Réessayez dans un moment : vos réponses sont gardées.', true))
      .finally(() => { bouton.disabled = false; });
  };

  inp.addEventListener('input', () => { if (!box.hidden) fermer(); on = 0; dire(''); proposer(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && liste.length) { on = (on + 1) % liste.length; proposer(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && liste.length) { on = (on - 1 + liste.length) % liste.length; proposer(); e.preventDefault(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (inp.value.replace(/^\//, '').trim() && liste[on]) basculer(liste[on].k); else if (box.hidden) ouvrir(); }
    else if (e.key === ' ' && !inp.value && liste[on]) { e.preventDefault(); basculer(liste[on].k); }
    else if (e.key === 'Backspace' && !inp.value && choisis.size) { e.preventDefault(); const der = ENVIES.filter(x => choisis.has(x.k)).pop(); basculer(der.k); }
  });
  inp.addEventListener('focus', () => { if (!box.hidden) fermer(); });
  champ.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !(e.target.tagName === 'BUTTON' || e.target.tagName === 'A')) { e.preventDefault(); suivant(); }
    if (e.key === 'Escape') reculer();
  });
  $('.av-go', f).addEventListener('click', ouvrir);
  $('.av-suiv', f).addEventListener('click', suivant);
  champ.addEventListener('input', majSuiv);
  champ.addEventListener('click', () => setTimeout(majSuiv));
  $('.av-ret', f).addEventListener('click', reculer);
  f.addEventListener('submit', e => e.preventDefault());
  puces(); proposer(); colonne();

  // Le geste principal (« Je suis au conseil syndical, je veux l'essayer ») : l'envie de testeur est cochée et le
  // questionnaire s'ouvre sur sa première étape. Même effet quand l'adresse finit par « #essayer ».
  const essayer = doux => {
    if (!box.hidden) fermer();
    choisis.add('beta'); inp.value = ''; dire(''); puces(); proposer(); colonne(); ouvrir();
    f.scrollIntoView({ behavior: doux && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto', block: 'start' });
  };
  $$('[data-essayer]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); essayer(true); }));
  const depuisAdresse = () => { if (location.hash === '#essayer') essayer(false); };
  addEventListener('hashchange', depuisAdresse);
  if (document.readyState === 'complete') depuisAdresse(); else addEventListener('load', depuisAdresse);

  // Les boutons de la page (« Devenir bêta-testeur »…) cochent l'envie correspondante
  $$('[data-don]').forEach(a => { a.hidden = !PAGE_DON; a.style.display = PAGE_DON ? '' : 'none'; });
  $$('[data-av]').forEach(b => b.addEventListener('click', e => {
    const k = { attente: 'sortie', ecrire: 'contact' }[b.dataset.av] || b.dataset.av; if (!ENVIES.some(x => x.k === k)) return;
    e.preventDefault(); if (!box.hidden) fermer(); if (!choisis.has(k)) choisis.add(k);
    f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    puces(); proposer(); colonne(); inp.focus({ preventScroll: true });
  }));
}
$$('form.av').forEach(monter);

// Les deux compteurs : inscrits CONFIRMÉS seulement, lus dans compteurs.json (adresse dans config.js), jamais une adresse.
// Masqués tant que les inscriptions sont fermées, ou si le fichier manque ou se lit mal : aucun chiffre inventé.
const blocs = $$('[data-compteurs]');
// Sous ce seuil, un compteur ne s'affiche pas : un « 1 » ou un « 0 » en gros décourage (maquette du 24/12/2026).
// Le bloc entier disparaît si aucun des deux ne l'atteint.
const SEUIL_COMPTEUR = 10;
if (blocs.length && CONF.liste && CONF.compteurs) {
  fetch(CONF.compteurs, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(c => {
    const bon = n => Number.isInteger(n) && n >= 0;
    if (!c || !bon(c.attente) || !bon(c.testeurs) || (c.attente < SEUIL_COMPTEUR && c.testeurs < SEUIL_COMPTEUR)) return; // sous le seuil : rien à montrer, aucun chiffre inventé
    const [a, m, j] = String(c.mis_a_jour || '').split('-');
    const date = /^\d{4}$/.test(a) && /^\d{2}$/.test(m) && /^\d{2}$/.test(j) ? `chiffres au ${j}/${m}/${a}, inscriptions confirmées` : 'inscriptions confirmées';
    blocs.forEach(b => {
      b.querySelector('[data-c="attente"]').textContent = c.attente;
      b.querySelector('[data-c="attente-l"]').textContent = 'en liste d\u2019attente';
      b.querySelector('[data-c="testeurs"]').textContent = c.testeurs;
      b.querySelector('[data-c="testeurs-l"]').textContent = c.testeurs > 1 ? 'bêta-testeurs' : 'bêta-testeur';
      b.querySelector('[data-c="date"]').textContent = date;
      b.querySelector('[data-c="attente"]').parentElement.hidden = c.attente < SEUIL_COMPTEUR;
      b.querySelector('[data-c="testeurs"]').parentElement.hidden = c.testeurs < SEUIL_COMPTEUR;
      b.hidden = false;
    });
  }).catch(() => {});
}
}
