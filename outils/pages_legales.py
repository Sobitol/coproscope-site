#!/usr/bin/env python3
"""Fabrique mentions-legales.html et confidentialite.html a partir des reglages ci-dessous et du gabarit de rejoindre.html.

Les textes viennent du juridique (relus le 21/12/2026). Les valeurs qui changent (responsable, contact, hebergeurs, etat du suivi)
sont des REGLAGES : on les change ici, jamais dans les phrases. Usage : python outils/pages_legales.py  (depuis la racine du site)
"""
import html
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REGLAGES = {
    "RESPONSABLE_PSEUDO": "Sobitol",
    "ADRESSE_CONTACT": "contact@coproscope.org",
    "DATE_RELEVE": "21/12/2026",
    # Lignes conditionnelles : True seulement quand la chose est reellement en ligne.
    "CONNEXION_GITHUB_ACTIVE": True,   # actif le 21/12/2026 (lot connexions)
    "CONNEXION_GOOGLE_ACTIVE": True,   # actif le 21/12/2026 vers 17 h (lot connexions)
    "DON_EN_LIGNE": False,
}

e = html.escape
R = REGLAGES
CONTACT = f'<a href="mailto:{e(R["ADRESSE_CONTACT"])}">{e(R["ADRESSE_CONTACT"])}</a>'
PSEUDO = e(R["RESPONSABLE_PSEUDO"])

MENTIONS = f"""
<h2>Qui édite ce site</h2>
<p>Ce site est édité à titre non professionnel. Comme la loi le permet, seules les coordonnées des hébergeurs sont indiquées ci-dessous ; l'éditeur a communiqué son identité complète à chacun d'eux.</p>
<p>Responsable de la publication et des données personnelles : <b>{PSEUDO}</b>, joignable à {CONTACT}.</p>

<h2>Où est hébergé ce site</h2>
<ul>
<li><b>Page d'accueil</b> : GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, CA 94107, États-Unis, et GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Pays-Bas. Adresses lues sur la déclaration de confidentialité de GitHub le {R["DATE_RELEVE"]}. À notre connaissance, GitHub ne publie pas de numéro de téléphone. Contact : <a href="https://support.github.com/contact">formulaire de support de GitHub</a> ; délégué à la protection des données : dpo@github.com.</li>
<li><b>Liste d'attente, forum et service des votes</b> : IONOS SARL, 7 place de la Gare, BP 70109, 57200 Sarreguemines Cedex, RCS Sarreguemines 431 303 775, téléphone 0970 808 911 (lus sur les conditions générales de vente d'ionos.fr le {R["DATE_RELEVE"]}). Le serveur est en Allemagne, à Karlsruhe.</li>
</ul>

<h2>Autres services qui gardent des données pour ce site</h2>
<ul>
<li><b>Brevo SAS</b>, 9-17 rue Salneuve, 75017 Paris : envoi des mails.</li>
<li><b>OVH SAS</b>, 2 rue Kellermann, 59100 Roubaix : nom de domaine.</li>
</ul>

<h2>Nous écrire</h2>
<p>{CONTACT}. Nous répondons en français. C'est aussi l'adresse pour les autorités publiques.</p>

<h2>Droit de réponse</h2>
<p>Toute personne nommée sur ce site peut demander à répondre, dans les trois mois après la publication du message, en écrivant à {CONTACT}. La demande peut aussi passer par l'hébergeur, qui la transmet.</p>

<h2>Signaler un contenu</h2>
<p>Sur le forum, le bouton « Signaler » sous chaque message, ou un mail à {CONTACT} avec le lien exact du message et la raison.</p>

<h2>Le logiciel</h2>
<p>Le code de CoproScope sera publié sous licence AGPL-3.0. Le nom et le logo ne sont pas couverts par la licence.</p>
"""

# Decision de Brice (21/12/2026) : il GARDE le suivi de Brevo, en mode « suivi anonyme » ; duree d'un mois des journaux d'envoi VUE dans l'interface Brevo le 21/12 (Reglages > Email transactionnel > Regles de retention, enregistre) (suivi anonyme confirme par Brice, non verifie par nous dans l'interface Brevo : ecrire « selon Brevo »). Releve du meme jour sur un vrai mail : liens reecrits par Brevo ET image d'ouverture presente.
# Ne parler que de faits : pas de base legale ni de duree chiffree tant que le juridique ne les a pas ecrites. Si le pixel d'ouverture est coupe un jour, retirer le membre de phrase.
PISTAGE = ("<p>Nos mails partent par Brevo. Brevo compte les clics sur leurs liens (ces liens passent par un domaine de Brevo) et les ouvertures de mails grâce à une image invisible, "
           "mais, avec le réglage « suivi anonyme » que nous avons activé, il ne les associe pas à une personne précise (description donnée par Brevo dans son interface). "
           "Nous nous en servons pour savoir, globalement, quelles informations intéressent. Les journaux d'envoi de Brevo sont gardés 1 mois (réglage de notre compte), puis effacés. "
           "Pour ne plus être concerné : désinscrivez-vous ou écrivez à " + CONTACT + ". Le site n'utilise aucun cookie publicitaire. Le forum pose des cookies de connexion, nécessaires pour rester connecté.</p>")

LIGNE_CONNEXION = ""
HORS_UE_GITHUB = ""
if R["CONNEXION_GITHUB_ACTIVE"]:
    LIGNE_CONNEXION = ("<tr><td>Vous vous connectez avec GitHub</td><td>Notre service lit chez GitHub votre adresse principale vérifiée et votre prénom, les affiche sur la page, puis les oublie ; rien n'est conservé. "
                       "Pour un vote, il ne garde qu'une empreinte de l'adresse. Sur le forum, un compte créé par GitHub garde l'adresse vérifiée, votre nom d'utilisateur GitHub (proposé comme pseudo) et l'identifiant GitHub qui relie le compte</td>"
                       "<td>Vous éviter de retaper votre adresse</td><td>Pour le forum : comme un compte forum (tant qu'il existe). Pour notre service : rien n'est conservé. GitHub sait que vous vous connectez à ce forum</td></tr>")
    HORS_UE_GITHUB = (" Si vous vous connectez avec GitHub, vos données sont échangées avec GitHub, société américaine. Selon sa déclaration de confidentialité "
                      "(version du 27/04/2026, lue le 21/12/2026), GitHub adhère au cadre de protection des données UE-États-Unis et utilise les clauses contractuelles types de la Commission européenne.")

if R["CONNEXION_GOOGLE_ACTIVE"]:
    LIGNE_CONNEXION += ("<tr><td>Vous vous connectez avec Google</td><td>Notre service lit chez Google votre adresse vérifiée et votre prénom, les affiche sur la page, puis les oublie ; rien n'est conservé. "
                        "Sur le forum, un compte créé par Google garde l'adresse vérifiée, votre nom et l'identifiant Google du compte</td>"
                        "<td>Vous éviter de retaper votre adresse</td><td>Pour le forum : comme un compte forum (tant qu'il existe). Pour notre service : rien n'est conservé. Google sait que vous vous connectez à ce forum</td></tr>")
    # Garanties de transfert (cadre UE-Etats-Unis, clauses types) NON ecrites pour Google : non lues dans sa politique (juridique, 21/12/2026).
    HORS_UE_GITHUB += (" Si vous vous connectez avec Google, vos données sont échangées avec Google. Pour les utilisateurs de l'Espace économique européen, le responsable du traitement est "
                       "Google Ireland Limited (Dublin), qui fait partie d'un groupe américain ; Google peut traiter des données hors de l'Union, comme il l'explique dans sa politique de confidentialité.")

CONFIDENTIALITE = f"""
<h2>Qui est responsable ?</h2>
<p>Le responsable des données est <b>{PSEUDO}</b>, qui édite ce site à titre non professionnel. Pour toute question : {CONTACT}.</p>

<h2>Ce qui est gardé, pourquoi, combien de temps</h2>
<div class="tab"><table>
<thead><tr><th>Ce que vous faites</th><th>Ce qu'on garde</th><th>Pourquoi</th><th>Combien de temps</th></tr></thead>
<tbody>
<tr><td>Vous vous inscrivez à la liste d'attente, à la bêta, à la lettre ou à la liste « Association CoproScope »</td><td>Votre adresse mail, la liste choisie, la date de votre accord (nous ne gardons pas l'adresse technique de votre connexion à l'inscription)</td><td>Vous prévenir de l'ouverture de CoproScope et des nouveautés ; prouver que vous avez dit oui</td><td>Si vous ne confirmez pas votre inscription : effacement au bout de 14 jours. Passé ce délai sans confirmation, le lien ne fonctionne plus : il suffit de vous réinscrire. Ensuite, jusqu'à votre désinscription. Sans réponse de votre part, nous vous redemandons votre accord avant 3 ans ; sans réponse, nous effaçons votre adresse</td></tr>
<tr><td>Vous votez ou proposez une idée</td><td>Une empreinte de votre adresse (pas l'adresse elle-même) liée à votre vote ; pour une idée proposée, votre adresse jusqu'à ce que l'idée soit acceptée ou refusée</td><td>Compter un vote par personne et par envie</td><td>Tant que le vote existe ; vous pouvez demander son retrait</td></tr>
<tr><td>Vous ouvrez un compte sur le forum</td><td>Adresse mail, pseudo, mot de passe (gardé brouillé), messages, adresse technique de connexion</td><td>Faire fonctionner le forum et le protéger</td><td>Tant que le compte existe ; un compte jamais activé est supprimé après 14 jours ; l'adresse technique de connexion est gardée tant que le compte existe ; un message masqué depuis plus de 30 jours est effacé automatiquement. Pour faire effacer un de vos messages : retirez-le vous-même (il est effacé après 24 heures) ou écrivez à {CONTACT}</td></tr>
<tr><td>Vous visitez le site (compteur de visites)</td><td>Votre adresse IP et votre navigateur servent quelques heures, en mémoire, à ne pas compter deux fois la même visite, puis sont oubliés. La base garde la page d'origine de la visite et des compteurs par page et par heure</td><td>Savoir quelles pages servent</td><td>13 mois</td></tr>
{LIGNE_CONNEXION}<tr><td>Vous visitez le site</td><td>Notre serveur ne garde pas de journal d'accès aux pages ; il garde seulement des messages de fonctionnement, sans donnée nominative attendue, plafonnés en taille. La page d'accueil est servie par GitHub, qui applique sa propre politique</td><td>La sécurité et le dépannage</td><td>Messages de fonctionnement : jusqu'à rotation (les fichiers sont remplacés quand ils atteignent leur taille maximale, 30 Mo par service)</td></tr>
</tbody></table></div>

<h2>Sur quelle base ?</h2>
<p>Pour la lettre, la liste et les votes : votre accord, que vous pouvez retirer à tout moment, aussi simplement que vous l'avez donné. Pour le forum : le service que vous avez demandé en ouvrant un compte. Pour les journaux de sécurité : notre intérêt à protéger le site.</p>

<h2>Qui reçoit vos données ?</h2>
<p>Nous-mêmes ; nos prestataires Brevo (envoi des mails), IONOS (serveur) et GitHub (page d'accueil) : ils traitent des données pour notre compte, selon leurs propres conditions et politiques de confidentialité, consultables sur leurs sites. Le public, pour ce que vous publiez sur le forum. Nous ne revendons jamais une adresse.</p>

<h2>Hors de l'Union européenne ?</h2>
<p>Notre serveur est en Allemagne (centre de données IONOS, à Karlsruhe). Brevo (envoi des mails) est une société française ; ses prestataires éventuels hors de l'Union, comme ceux de GitHub, société américaine qui sert la page d'accueil, sont décrits dans leurs politiques de confidentialité. Nous ne pouvons pas affirmer qu'aucune donnée ne sorte de l'Union via ces prestataires.{HORS_UE_GITHUB}</p>

<h2>Mesure des visites</h2>
<p>Nous comptons les visites du site avec GoatCounter, un outil libre hébergé chez nous, pour savoir quelles pages servent. Il ne pose aucun cookie. Votre adresse IP et votre navigateur servent seulement quelques heures, en mémoire, à ne pas compter deux fois la même visite, puis sont oubliés : ils ne sont jamais écrits dans la base. La base ne garde que des compteurs par page et par heure, avec la page d'où vous venez, pendant 13 mois. Rien n'est transmis à un tiers ni recoupé avec autre chose. Pour ne pas être compté : <a href="/#toggle-goatcounter">ouvrez cette adresse</a>. Ce réglage est enregistré dans votre navigateur, seulement si vous le demandez ; vous le retirez en rouvrant l'adresse.</p>

<h2>Mesure des clics et des ouvertures</h2>
{PISTAGE}

<h2>Vos droits</h2>
<p>Voir ce qu'on a sur vous, le corriger, l'effacer, vous opposer, recevoir une copie, retirer votre accord. Pour la lettre, vous pouvez aussi exporter ou effacer vos données, et gérer vos préférences, depuis le lien en bas de chaque mail. Sinon, écrivez à {CONTACT} : réponse sous un mois. L'effacement s'applique aussi aux copies de sauvegarde, qui disparaissent au plus tard 14 jours après. Si vous pensez que vos droits ne sont pas respectés, vous pouvez écrire à la <a href="https://www.cnil.fr">CNIL</a>.</p>

<h2>Sécurité</h2>
<p>Connexions chiffrées, administration de la lettre non accessible au public, copies de sauvegarde sur le serveur, gardées 14 jours.</p>
"""

PAGES = [
    ("mentions-legales.html", "Mentions légales", "Mentions légales de CoproScope : éditeur, hébergeurs, contact, droit de réponse.", MENTIONS),
    ("confidentialite.html", "Confidentialité", "Ce que CoproScope garde sur vous, pourquoi et combien de temps ; vos droits.", CONFIDENTIALITE),
]

modele = open(os.path.join(RACINE, "rejoindre.html"), encoding="utf-8").read().replace("\r\n", "\n")
symbole = re.search(r'<svg width="0" height="0".*?</svg>', modele, re.S).group(0)
nav = re.search(r'<nav class="top">.*?</nav>', modele, re.S).group(0).replace(' aria-current="page"', "")
pied = re.search(r"<footer>.*?</footer>", modele, re.S).group(0)
pied = pied.replace('<a href="#" data-av="newsletter">', '<a href="rejoindre.html">')  # pas de formulaire sur ces pages : on renvoie vers la page d'inscription

for fichier, titre, description, corps in PAGES:
    page = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titre)} | CoproScope</title>
<meta name="description" content="{e(description)}">
<link rel="icon" href="favicon.svg">
<link rel="stylesheet" href="site.css">
<style>
.legal{{max-width:860px;margin:0 auto;padding:48px max(5vw,16px) 72px}}
.legal h1{{font-size:clamp(34px,5vw,56px);margin-bottom:28px}}
.legal h2{{font-size:clamp(22px,2.6vw,30px);margin:34px 0 10px;letter-spacing:-.01em}}
.legal ul{{padding-left:22px}} .legal li{{margin:8px 0}}
.legal .tab{{overflow-x:auto}} .legal table{{border-collapse:collapse;min-width:720px;font-size:15px;line-height:1.5}}
.legal th,.legal td{{border:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}}
.legal th{{background:var(--soft)}}
</style>
</head>
<body>

{symbole}

{nav}

<main class="legal">
<h1>{e(titre)}</h1>
{corps}
<p class="note">Mis à jour le {R["DATE_RELEVE"]}.</p>
</main>

{pied}

<script src="config.js"></script>
<script src="commun.js"></script>
</body>
</html>
"""
    open(os.path.join(RACINE, fichier), "w", encoding="utf-8", newline="\n").write(page)
    print("écrit :", fichier, len(page), "octets")
