# AREF · Supervision de la sécurité réseau

Tableau de bord de supervision (type SOC) du réseau scolaire régional de
l'**AREF Souss-Massa**. Il visualise 30 jours de trafic réseau simulé et compare
deux approches de détection des menaces : des **règles écrites à la main** et une
**IA non supervisée** (Isolation Forest).

Projet réalisé dans le cadre du thème *« L'intégration de l'IA dans l'école
marocaine »*, orienté sécurité réseau.

---

## Prérequis

- **Node.js 20 ou plus** (développé avec Node 24)
- npm (fourni avec Node)

Vérifier l'installation :

```bash
node -v
```

## Installation

Depuis le dossier `dashboard/` :

```bash
npm install
```

## Lancer en développement

```bash
npm run dev
```

Puis ouvrir **http://localhost:3000**.

> **Remarque :** si une extension de navigateur type *Dark Reader* est active,
> désactivez-la sur `localhost` — elle modifie les couleurs et empêche de voir
> le thème clair tel qu'il a été conçu.

## Version optimisée (production)

```bash
npm run build
```

```bash
npm run start
```

> Arrêtez le serveur de développement avant de lancer `npm run build` : les deux
> utilisent le même dossier `.next` et se gênent mutuellement.

---

## Données

Le tableau de bord ne possède **ni backend ni base de données**. Il lit un seul
fichier CSV, côté navigateur, avec `papaparse` :

```
public/network_events_full_analysis.csv
```

Ce fichier est produit par les scripts Python du dossier parent
(`generate_traffic.py` puis `detect_threats.py`). Pour mettre à jour le tableau
de bord, il suffit de **remplacer ce CSV** — toutes les statistiques sont
recalculées automatiquement à l'affichage.

### Colonnes utilisées

| Colonne | Rôle |
| --- | --- |
| `timestamp`, `user`, `source_ip`, `site`, `action`, `bytes`, `status` | Contenu du journal |
| `label`, `is_actually_attack` | Vérité terrain (calcul de précision / rappel) |
| `flagged_by_rules` | Détection par les 4 règles |
| `flagged_by_ml_v2` | Détection par l'IA (Isolation Forest v2) |

### Chiffres clés (jeu de données actuel)

- **669** événements sur **30 jours**, répartis sur **4 sites**
- **24 intrusions injectées** (6 par type) — qui se traduisent par **161
  événements d'attaque**, car une seule intrusion génère plusieurs lignes
  (un balayage de ports = 10 à 20 sondes)
- **Règles :** précision 100 % · rappel 100 %
- **IA (Isolation Forest v2) :** précision 94 % · rappel 59 %

> Les règles atteignent 100 % parce qu'elles ont été écrites en connaissant les
> attaques injectées. L'IA, non supervisée, découvre seule les anomalies : son
> rappel est plus faible, mais sa détection n'est pas guidée.

---

## Structure

```
dashboard/
├─ public/
│  ├─ network_events_full_analysis.csv   # source de données
│  ├─ aref-emblem.png                    # emblème (barre latérale)
│  └─ aref-logo.png                      # logo officiel complet
├─ scripts/
│  └─ genmap.mjs                         # génère le fond de carte (voir plus bas)
└─ src/
   ├─ app/            # layout, page, styles globaux (thèmes clair/sombre)
   ├─ components/     # en-tête, cartes, graphiques, carte régionale, journal
   └─ lib/            # chargement CSV, statistiques, thème, données carte
```

## Sections du tableau de bord

1. **En-tête** — titre, période couverte, export du rapport, accès aux alertes
2. **4 cartes d'indicateurs** — événements totaux, signalés par règles, signalés
   par IA, types d'attaque détectés
3. **4 graphiques** — activité quotidienne, répartition des attaques,
   comparaison règles / IA, activité par heure
4. **Carte régionale Souss-Massa** — les 4 sites, avec mise en évidence en rouge
   du site attaqué en temps réel
5. **Journal des événements** — filtrable par site, type d'attaque et statut

## Thème clair / sombre

Le thème clair est appliqué par défaut. Le bouton en bas de la barre latérale
bascule vers le thème sombre ; le choix est mémorisé dans le navigateur
(`localStorage`).

---

## Imprimer / exporter en PDF

Le bouton **« Imprimer / PDF »** (en haut) prépare une version papier du
tableau de bord, puis ouvre la boîte de dialogue d'impression. Dans Chrome ou
Edge, choisir **« Enregistrer au format PDF »** comme destination.

La version imprimée :

- ajoute un **en-tête officiel** (emblème, intitulés du Ministère et de l'AREF,
  période analysée, date de génération) et une **synthèse des chiffres clés** ;
- force le **thème clair**, quel que soit le thème affiché à l'écran ;
- masque la barre latérale, les filtres, la pagination et les boutons ;
- **déplie le journal complet** : toutes les lignes correspondant aux filtres
  actifs sont imprimées, et non les 20 lignes de la page affichée ;
- rappelle en tête de journal **quels filtres ont produit la liste**, et répète
  l'en-tête du tableau sur chaque page.

> 💡 **Conseil :** sans filtre, le journal représente 669 lignes, soit une
> trentaine de pages. Pour un rapport destiné à la direction, activer d'abord
> **« Uniquement signalés »** (161 lignes, ~8 pages), ou filtrer par site ou par
> type d'attaque. La ligne de provenance imprimée indiquera le filtre retenu.

> **Remarque :** pensez à cocher **« Graphiques d'arrière-plan »** (ou
> *Background graphics*) dans les options d'impression du navigateur si les
> couleurs des graphiques n'apparaissent pas.

---

## Fond de carte

La carte régionale utilise les **frontières administratives réelles** du Maroc
(source : [geoBoundaries](https://www.geoboundaries.org/) gbOpen MAR ADM1,
dérivé d'OpenStreetMap, licence **ODbL** — l'attribution affichée dans
l'interface doit être conservée).

La géométrie est projetée **une seule fois, à la compilation**, par
`scripts/genmap.mjs`, qui écrit `src/lib/moroccoMap.json` (~2 Ko). L'application
n'embarque donc aucune bibliothèque cartographique à l'exécution, et les points
des villes s'alignent exactement sur le tracé côtier (même projection).

Pour régénérer le fond de carte :

```bash
node scripts/genmap.mjs chemin/vers/geoBoundaries-MAR-ADM1_simplified.geojson
```

> ⚠️ **Attention (piège d3-geo) :** les anneaux du fichier source sont orientés
> à l'envers. d3 interprète alors le polygone comme « tout le globe sauf cette
> forme » et dessine le complément (l'océan à la place des terres). Le script
> corrige cela en inversant tout polygone dont `geoArea() > 2π`. Ne pas
> supprimer cette correction.

---

## Pile technique

| Élément | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Langage | TypeScript |
| Styles | Tailwind CSS v4 (variables CSS, thèmes clair/sombre) |
| Graphiques | Recharts |
| Lecture CSV | papaparse |
| Cartographie | d3-geo (à la compilation uniquement) |
| Polices | IBM Plex Sans / IBM Plex Mono |

## Limites connues

- Les données sont **simulées**, pas issues du réseau réel de l'AREF.
- Les règles de détection ont été calibrées en connaissant les attaques
  injectées : leurs 100 % ne sont pas transposables tels quels à un réseau réel.
- Le flux « temps réel » de la carte rejoue les attaques du fichier CSV ; il ne
  s'agit pas d'une capture réseau en direct.
