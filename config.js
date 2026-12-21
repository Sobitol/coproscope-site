// Réglages du site coproscope.org : le seul endroit à changer entre l'essai local et la mise en ligne.
window.COPROSCOPE = {
  // La liste d'attente (Listmonk). Vide tant que https://liste.coproscope.org n'existe pas : la page affiche alors
  // « Les inscriptions ouvrent bientôt » à la validation. Le jour venu : liste: 'https://liste.coproscope.org'
  liste: '',
  // Les deux compteurs (inscrits confirmés seulement), mis à jour par la coordination. Masqués tant que liste est vide.
  compteurs: 'compteurs.json',
  // Notre service (votes, compteurs de partage, connexion avec Google ou GitHub). Vide tant qu'il n'existe pas :
  // boutons visibles mais fermés « bientôt », aucun compteur, aucun appel réseau.
  service: '',
  // Le forum d'entraide (prévu : https://forum.coproscope.org). Vide tant qu'il n'est pas en ligne : bouton « bientôt ».
  forum: '',
  // La page sur les données personnelles (brouillon, texte final à venir)
  confidentialite: 'https://github.com/bthollet/coproscope-org/blob/main/docs/donnees-personnelles.md'
};
