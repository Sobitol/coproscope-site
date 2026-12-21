// Réglages du site coproscope.org : le seul endroit à changer entre l'essai local et la mise en ligne.
window.COPROSCOPE = {
  // La liste d'attente (Listmonk). Vide tant que https://liste.coproscope.org n'existe pas : la page affiche alors
  // « Les inscriptions ouvrent bientôt » à la validation. Le jour venu : liste: 'https://liste.coproscope.org'
  liste: 'https://liste.coproscope.org',
  // Les deux compteurs (inscrits confirmés seulement), mis à jour par la coordination. Masqués tant que liste est vide.
  compteurs: 'https://liste.coproscope.org/compteurs.json',
  // Notre service (votes, compteurs de partage, connexion avec Google ou GitHub). Vide tant qu'il n'existe pas :
  // boutons visibles mais fermés « bientôt », aucun compteur, aucun appel réseau.
  service: 'https://api.coproscope.org',
  // Le forum d'entraide (prévu : https://forum.coproscope.org). Vide tant qu'il n'est pas en ligne : bouton « bientôt ».
  forum: 'https://forum.coproscope.org',
  // Les pages légales du site et le responsable (un réglage : le texte des pages et des formulaires le lit ici)
  confidentialite: 'https://coproscope.org/confidentialite.html',
  mentions: 'https://coproscope.org/mentions-legales.html',
  responsable: 'Sobitol',
  contact: 'contact@coproscope.org'
};
