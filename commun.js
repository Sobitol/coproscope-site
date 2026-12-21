// Ce qui sert aux trois pages : la connexion simplifiée (Google, GitHub), la rangée de partage et ses compteurs, le bouton Forum.
// Tout passe par NOTRE service, dont l'adresse vient de config.js (window.COPROSCOPE.service). Tant qu'elle est vide :
// boutons visibles mais fermés « bientôt », aucun compteur, aucun appel réseau. Aucun compteur n'est jamais lu chez un réseau
// social ; rien n'est gardé dans le navigateur (ni cookie, ni stockage) : une connexion n'existe que si elle a eu lieu.
// Charger après config.js et avant votes.js et aventure.js.
window.CS = (() => {
  const CONF = window.COPROSCOPE || {};
  const service = String(CONF.service || '').replace(/\/+$/, '');
  const MAIL = /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const entier = n => Number.isInteger(n) && n >= 0;

  // ---------- Connexion simplifiée : elle ne fait que remplir une adresse vérifiée (et le prénom s'il est donné) ----------
  const FOURNISSEURS = {
    google: { nom: 'Google', icone: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.5v2.1h2.8c1.6-1.5 2.4-3.7 2.4-6.2z" fill="currentColor"/><path d="M12 20.5c2.3 0 4.2-.8 5.6-2.1l-2.8-2.1c-.8.5-1.7.8-2.8.8a4.9 4.9 0 0 1-4.6-3.4H4.5v2.2A8.5 8.5 0 0 0 12 20.5zM7.4 13.7a5 5 0 0 1 0-3.4V8.1H4.5a8.5 8.5 0 0 0 0 7.8zM12 6.9c1.2 0 2.4.4 3.3 1.3l2.4-2.4A8.5 8.5 0 0 0 4.5 8.1l2.9 2.2A4.9 4.9 0 0 1 12 6.9z" fill="currentColor" opacity=".75"/></svg>' },
    github: { nom: 'GitHub', icone: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.6c-2.5.5-3-1.1-3-1.1-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4 1 1.4 1 .8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.4 0-1 .4-1.8.9-2.4-.1-.2-.4-1.1.1-2.4 0 0 .8-.2 2.5.9a8.6 8.6 0 0 1 4.5 0c1.7-1.1 2.5-.9 2.5-.9.5 1.3.2 2.2.1 2.4.6.6.9 1.4.9 2.4 0 3.4-2.1 4.2-4.1 4.4.3.3.6.8.6 1.6v2.4c0 .2.2.5.6.4A9 9 0 0 0 12 3z" fill="currentColor"/></svg>' }
  };
  const RAISONS = {
    bientot: 'La connexion avec Google ou GitHub ouvre bientôt.',
    fenetre: 'La fenêtre de connexion a été bloquée : autorisez-la, ou tapez votre adresse.',
    ferme: 'Connexion abandonnée : vous pouvez taper votre adresse.',
    refus: 'La connexion n\u2019a pas abouti : vous pouvez taper votre adresse.'
  };
  // Le service ouvre le fournisseur, puis renvoie à cette page, par un message, l'adresse vérifiée et le prénom
  function connecter(fournisseur) {
    return new Promise((ok, ko) => {
      if (!service || !FOURNISSEURS[fournisseur]) return ko(new Error('bientot'));
      const origine = new URL(service).origin;
      const fen = window.open(`${service}/auth/${fournisseur}?origine=${encodeURIComponent(location.origin)}`, 'coproscope-connexion', 'width=520,height=680');
      if (!fen) return ko(new Error('fenetre'));
      const fin = () => { removeEventListener('message', recu); clearInterval(veille); };
      const recu = e => {
        if (e.origin !== origine || e.source !== fen || e.data?.type !== 'coproscope-connexion') return;
        fin(); const d = e.data;
        if (d.erreur || typeof d.email !== 'string' || !MAIL.test(d.email)) return ko(new Error('refus'));
        ok({ email: d.email, prenom: typeof d.prenom === 'string' ? d.prenom.trim().slice(0, 60) : '', jeton: typeof d.jeton === 'string' ? d.jeton : '', fournisseur });
      };
      addEventListener('message', recu);
      const veille = setInterval(() => { if (fen.closed) { fin(); ko(new Error('ferme')); } }, 700);
    });
  }
  // Les deux boutons, à poser sous un champ d'adresse. quand(identite) reçoit l'adresse vérifiée ; dire(texte) affiche un message.
  // Seuls les fournisseurs réellement branchés côté service apparaissent ; aucun s'il n'y en a pas (pas de bouton mort).
  function boutons(quand, dire) {
    const d = el('div', 'cx'); d.hidden = true;
    if (!service) return d;
    lire('/auth/fournisseurs').then(dispo => {
      const cles = Object.keys(FOURNISSEURS).filter(c => dispo?.[c] === true);
      if (!cles.length) return;
      d.append(el('span', 'cx-ou', 'ou continuer avec'));
      for (const cle of cles) {
        const f = FOURNISSEURS[cle], b = el('button', 'cx-b'); b.type = 'button'; b.innerHTML = f.icone; b.append(el('span', '', f.nom));
        b.addEventListener('click', () => connecter(cle).then(quand).catch(e => dire?.(RAISONS[e.message] || RAISONS.refus)));
        d.append(b);
      }
      d.hidden = false;
    }).catch(() => {});
    return d;
  }
  // Pose une adresse vérifiée dans un champ : lecture seule, avec la mention du fournisseur
  function poser(champ, identite) {
    champ.value = identite.email; champ.readOnly = true; champ.dataset.verifie = identite.fournisseur;
    let m = champ.parentElement.querySelector('.cx-ok');
    if (!m) { m = el('small', 'cx-ok'); champ.after(m); }
    m.textContent = `✓ Adresse vérifiée par ${FOURNISSEURS[identite.fournisseur].nom}`;
  }

  // ---------- Lire et écrire chez notre service ----------
  const lire = chemin => service ? fetch(service + chemin, { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))) : Promise.reject(new Error('bientot'));
  const ecrire = (chemin, corps, garder) => service ? fetch(service + chemin, { method: 'POST', keepalive: !!garder, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }).then(r => { if (!r.ok) throw new Error(String(r.status)); }) : Promise.reject(new Error('bientot'));

  // ---------- La rangée de partage, sous le titre de chaque page ----------
  const URL_SITE = 'https://coproscope.org', TEXTE = 'Je soutiens CoproScope, un logiciel libre et gratuit pour reprendre la main sur notre copropriété';
  // Chaque réseau partage l'adresse avec une étiquette de source (campagne « partage » + réseau) : la mesure d'audience sait ce qui amène du monde, sans donnée personnelle
  const SRC = { copier: 'lien', email: 'mail', whatsapp: 'whatsapp', linkedin: 'linkedin', facebook: 'facebook' };
  const adresse = id => `${URL_SITE}/?campaign=partage&src=${SRC[id] || id}`;
  const t = encodeURIComponent(TEXTE), uu = id => encodeURIComponent(adresse(id));
  const RESEAUX = [
    { id: 'copier', nom: 'Copier le lien', icone: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
    { id: 'email', nom: 'Partager par e-mail', href: `mailto:?subject=${encodeURIComponent('CoproScope : reprendre la main sur notre copropriété')}&body=${t}%20%3A%20${uu('email')}`, icone: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>' },
    { id: 'whatsapp', nom: 'Partager sur WhatsApp', href: `https://wa.me/?text=${t}%20%3A%20${uu('whatsapp')}`, icone: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' },
    { id: 'linkedin', nom: 'Partager sur LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${uu('linkedin')}`, lettre: 'in' },
    { id: 'facebook', nom: 'Partager sur Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${uu('facebook')}`, lettre: 'f' }
  ];
  document.querySelectorAll('[data-partage]').forEach(rang => {
    rang.setAttribute('aria-label', 'Partager la page');
    // Dans l'en-tête : sur téléphone, un seul bouton « Partager » qui ouvre le choix
    const dansEnTete = rang.classList.contains('nav-partage');
    const liste = dansEnTete ? el('div', 'pt-liste') : rang;
    if (dansEnTete) {
      const ouvre = el('button', 'pt-ouvre'); ouvre.type = 'button'; ouvre.setAttribute('aria-expanded', 'false'); ouvre.title = 'Partager';
      ouvre.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="19" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.7 10.6l6.6-4M8.7 13.4l6.6 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      ouvre.append(el('span', 'pt-ouvre-t', 'Partager'));
      const ferme = () => { rang.classList.remove('ouvert'); ouvre.setAttribute('aria-expanded', 'false'); };
      ouvre.addEventListener('click', e => { e.stopPropagation(); const o = rang.classList.toggle('ouvert'); ouvre.setAttribute('aria-expanded', String(o)); });
      document.addEventListener('click', e => { if (!rang.contains(e.target)) ferme(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') ferme(); });
      rang.append(ouvre, liste);
    }
    liste.append(el('span', 'pt-lib', 'Partager'));
    const ok = el('span', 'pt-ok'); ok.setAttribute('role', 'status');
    for (const r of RESEAUX) {
      const b = r.href ? el('a', 'pt') : el('button', 'pt');
      if (r.href) { b.href = r.href; if (r.id !== 'email') { b.target = '_blank'; b.rel = 'noopener noreferrer'; } } else b.type = 'button';
      b.dataset.reseau = r.id; b.setAttribute('aria-label', r.nom); b.title = r.nom;
      if (r.icone) b.innerHTML = r.icone; else b.textContent = r.lettre;
      const n = el('span', 'pt-n'); n.hidden = true; b.append(n);
      b.addEventListener('click', () => {
        ecrire('/partages', { reseau: r.id }, true).catch(() => {});
        if (r.id === 'copier') navigator.clipboard?.writeText(adresse('copier')).then(() => { ok.textContent = 'Lien copié'; }, () => { ok.textContent = adresse('copier'); }).finally(() => setTimeout(() => { ok.textContent = ''; }, 2500));
      });
      liste.append(b);
    }
    liste.append(ok);
  });
  // Les compteurs : seulement les clics sur NOS boutons, comptés par notre service
  if (service && document.querySelector('[data-partage]')) {
    lire('/partages').then(c => {
      document.querySelectorAll('[data-partage] .pt').forEach(b => {
        const v = c?.[b.dataset.reseau]; const n = b.querySelector('.pt-n');
        if (entier(v)) { n.textContent = v > 999 ? Math.floor(v / 1000) + ' k' : String(v); n.hidden = false; n.classList.toggle('zero', v === 0); b.setAttribute('aria-label', `${b.title} (${v} partage${v > 1 ? 's' : ''})`); }
      });
    }).catch(() => {});
  }

  // ---------- Le bouton Forum de l'en-tête ----------
  document.querySelectorAll('[data-forum]').forEach(a => {
    a.replaceChildren(el('span', '', 'Forum'));
    const n = el('span', 'forum-n'); n.hidden = true; a.append(n);
    if (!CONF.forum) {
      a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.classList.add('bientot');
      a.title = 'Le forum d\u2019entraide ouvre bientôt'; a.append(el('small', '', 'bientôt'));
      return;
    }
    a.href = CONF.forum;
    if (CONF.compteurs) fetch(CONF.compteurs, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(c => {
      if (c && entier(c.forum)) { n.textContent = String(c.forum); n.hidden = false; a.title = `${c.forum} inscrit${c.forum > 1 ? 's' : ''} au forum`; }
    }).catch(() => {});
  });

  // Les liens vers le forum posés dans la page (l'offre d'accueil) : cachés tant que le forum n'a pas d'adresse
  document.querySelectorAll('[data-forum-lien]').forEach(a => { if (CONF.forum) a.href = CONF.forum; else a.hidden = true; });

  // Le lien d'un réseau avec le mot de partage choisi (jamais pour « copier » : pas de lien)
  const lien = (id, texte) => {
    const sansSchema = /coproscope\.org/.test(texte || '');
    const corps = sansSchema ? texte.replace(/coproscope\.org(?![\/\w])/, `coproscope.org/?campaign=partage&src=${SRC[id] || id}`) : (texte || TEXTE);
    const tt = encodeURIComponent(corps), plus = sansSchema ? '' : `%20%3A%20${uu(id)}`;
    return { email: `mailto:?subject=${encodeURIComponent('CoproScope : reprendre la main sur notre copropriété')}&body=${tt}${plus}`,
      whatsapp: `https://wa.me/?text=${tt}${plus}`, linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${uu('linkedin')}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${uu('facebook')}` }[id] || null;
  };
  const compter = id => ecrire('/partages', { reseau: id }, true).catch(() => {});
  const icone = id => { const r = RESEAUX.find(x => x.id === id); return r ? { svg: r.icone, lettre: r.lettre } : null; };
  // Comme ecrire, mais rend la réponse JSON ; l'erreur porte le code HTTP dans son message
  const envoyer = (chemin, corps) => service ? fetch(service + chemin, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }).then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))) : Promise.reject(new Error('bientot'));
  return { service, MAIL, connecter, boutons, poser, lire, ecrire, envoyer, icone, lien, compter, adresse };
})();
