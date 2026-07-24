# Sécurité réseau et intelligence artificielle dans l'école marocaine

**Projet réalisé dans le cadre d'un stage à l'AREF Souss-Massa**
**Auteur : Yonas El Messaoudi — Étudiant ingénieur, ISGA Rabat**

---

## En une phrase

Ce projet montre, à travers un exemple concret et fonctionnel, comment l'intelligence
artificielle peut aider à protéger les réseaux informatiques des établissements
scolaires marocains contre les tentatives d'intrusion.

---

## 1. Le contexte

Ce projet a été réalisé suite à une orientation donnée par la direction de l'AREF
Souss-Massa, sur le thème **« L'intégration de l'IA dans l'école marocaine »**.

Plutôt que de traiter ce sujet de façon uniquement théorique, ce projet a été pensé
comme une **démonstration technique réelle**, orientée vers un domaine précis :
la **sécurité des réseaux informatiques**, puisque les établissements scolaires et les
académies gèrent aujourd'hui des données sensibles (dossiers d'élèves, résultats,
informations administratives) qui doivent être protégées.

## 2. Le problème que ce projet cherche à illustrer

Un réseau régional comme celui d'une AREF connecte plusieurs établissements à un
centre administratif. Chaque jour, des dizaines de connexions, d'accès à des
fichiers et d'échanges de données ont lieu. La question posée par ce projet est
simple :

> **Comment repérer, parmi toute cette activité normale, les quelques événements qui
> représentent une réelle menace (tentative de piratage, vol de données, etc.) ?**

Faire cela manuellement, en lisant des journaux d'activité un par un, n'est
réaliste pour aucune équipe informatique. C'est exactement le type de problème que
l'intelligence artificielle peut aider à résoudre.

## 3. Ce qui a été construit

Le projet se compose de quatre éléments, construits dans cet ordre logique :

### a) Un réseau régional simulé
Une reproduction fidèle, avec un vrai logiciel professionnel de simulation réseau
(Cisco Packet Tracer), d'un réseau régional réaliste : trois établissements scolaires
(Agadir, Inezgane, Taroudant) connectés à un site central représentant l'AREF, qui
héberge un serveur de données. Ce réseau a été entièrement configuré et testé — les
connexions entre chaque site fonctionnent réellement dans la simulation.

![Topologie du réseau régional simulé](docs/screenshots/topologie-reseau.png)

### b) Des données d'activité réalistes
Puisqu'un vrai réseau administratif ne peut pas être utilisé pour ce genre de test
(pour des raisons évidentes de confidentialité et de sécurité), un programme a été
écrit pour **générer des données d'activité réseau réalistes sur 30 jours** : des
connexions normales (des enseignants, du personnel administratif qui consultent des
fichiers), mais aussi, discrètement mélangées à cette activité normale, **24
tentatives d'intrusion** représentant 4 types de menaces réelles et bien connues en
cybersécurité :

- **Force brute** : quelqu'un qui essaie de deviner un mot de passe en tentant de se
  connecter de très nombreuses fois en quelques secondes.
- **Accès à horaire suspect** : une connexion en pleine nuit, alors qu'aucune activité
  légitime ne devrait avoir lieu.
- **Exfiltration de données** : quelqu'un qui télécharge une quantité de données
  anormalement importante, ce qui peut indiquer un vol d'informations.
- **Balayage de ports** : une machine qui sonde rapidement le réseau à la recherche de
  points d'entrée, un comportement typique avant une attaque.

### c) Deux méthodes de détection, comparées honnêtement
C'est le cœur technique du projet. Deux approches différentes ont été mises en place
pour détecter ces menaces automatiquement, puis **comparées objectivement** :

- **Une approche par règles** : des critères précis écrits à l'avance (par exemple :
  « si plus de 5 connexions échouent en moins de 2 minutes, c'est suspect »). Cette
  méthode a détecté 100 % des intrusions injectées, ce qui est normal puisque les
  règles ont été conçues en connaissant à l'avance les caractéristiques exactes des
  attaques simulées.
- **Une approche par intelligence artificielle** (un modèle d'apprentissage non
  supervisé appelé *Isolation Forest*) : cette fois, le système n'a reçu **aucune
  règle toute faite**. Il a appris, seul, à repérer les comportements qui sortent de
  l'ordinaire à partir des données. Résultat : il a correctement détecté **59 % des
  intrusions**, avec une fiabilité de 94 % dans ses alertes (c'est-à-dire que quand il
  signale quelque chose, il a raison 94 % du temps).

Cette comparaison honnête est volontaire : elle montre que les règles fonctionnent
très bien pour des menaces déjà connues et bien définies, tandis que l'intelligence
artificielle est capable de repérer des comportements anormaux **qu'on ne lui a
jamais explicitement décrits** — ce qui est justement tout l'intérêt de l'IA face à
des menaces nouvelles ou imprévues.

### d) Un tableau de bord de supervision
Enfin, toutes ces informations sont présentées dans une interface visuelle claire et
professionnelle, conçue pour être compréhensible **même sans connaissances
techniques** : cartes de statistiques, graphiques d'activité, carte régionale
interactive des établissements, et un journal des événements filtrable.

**Démonstration en ligne :** [dashboard-aref-sec.vercel.app](https://dashboard-aref-sec.vercel.app)

![Vue d'ensemble du tableau de bord](docs/screenshots/dashboard-overview.png)

![Carte régionale et journal des événements](docs/screenshots/dashboard-carte-journal.png)

## 4. Ce que ce projet démontre concrètement

- Une compréhension pratique des réseaux informatiques (adressage, routage,
  connexion de plusieurs sites)
- Une capacité à générer et analyser des données de façon rigoureuse
- Une compréhension réelle — pas seulement théorique — des principes de détection
  d'intrusion utilisés dans les vrais outils de cybersécurité professionnels
- Une capacité à communiquer un sujet technique de façon claire, y compris à un
  public non spécialiste

## 5. Limites importantes, présentées en toute transparence

Par honnêteté intellectuelle, il est important de préciser :

- **Les données utilisées sont simulées**, pas issues d'un vrai réseau de l'AREF.
  Aucune donnée réelle d'élève, de personnel ou d'établissement n'a été utilisée.
- **Le score de 100 % de la méthode par règles** ne reflète pas une performance
  réelle en conditions réelles : les règles ont été écrites en connaissant à l'avance
  les attaques à détecter. Dans un vrai réseau, les résultats seraient différents.
- Ce projet est un **prototype de démonstration**, pas un outil prêt à être déployé
  tel quel sur un réseau de production.

## 6. Explorer le projet

- **Tableau de bord en ligne** : [dashboard-aref-sec.vercel.app](https://dashboard-aref-sec.vercel.app)
- **Code source complet** (réseau simulé, scripts Python, tableau de bord) :
  disponible dans ce dépôt

---

*Projet réalisé en juillet 2026 dans le cadre d'une collaboration avec la direction
de l'AREF Souss-Massa.*
