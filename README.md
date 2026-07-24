# AREF Souss-Massa — Sécurité du réseau scolaire régional

Projet de fin de stage sur le thème *« L'intégration de l'IA dans l'école
marocaine »*, orienté **sécurité réseau**, pour l'Académie Régionale d'Éducation
et de Formation (**AREF**) de la région **Souss-Massa**.

Le projet reconstitue une chaîne complète de supervision, du réseau physique
jusqu'à un tableau de bord de type **SOC** (*Security Operations Center*) :

```
Réseau (Packet Tracer)  →  Trafic simulé (Python)  →  Détection (règles + IA)  →  Tableau de bord (web)
```

---

## Les trois volets

### 1. Réseau — Cisco Packet Tracer
`AREF-network-topology.pkt`

Réseau régional en **étoile** : 3 sites écoles (Agadir, Inezgane, Taroudant)
reliés à un site central AREF. Adressage en `/24` par site, liaisons
point-à-point en `/30`, **routage statique**. Deux liaisons Ethernet et une
liaison **série (V.35)** vers Taroudant, en raison d'une contrainte réelle de
ports sur le routeur central.

### 2. Trafic simulé & détection — Python
`generate_traffic.py`, `detect_threats.py`

- **Génération** de 30 jours de trafic : **669 événements**, dont **24
  intrusions injectées** (force brute, exfiltration, accès à heure inhabituelle,
  balayage de ports), chaque ligne étiquetée pour l'évaluation.
- **Détection comparée** de deux approches :
  - **Règles** écrites à la main → précision **100 %**, rappel **100 %**
  - **IA non supervisée** (Isolation Forest) → précision **94 %**, rappel **59 %**

> Les règles atteignent 100 % parce qu'elles connaissent les attaques injectées.
> L'IA, elle, découvre seule les anomalies sans qu'aucune attaque ne lui ait été
> décrite : rappel plus faible, mais détection non guidée.

### 3. Tableau de bord — Next.js / TypeScript
Dossier [`dashboard/`](dashboard/) · voir le [README détaillé](dashboard/README.md)

Cockpit de supervision lisible par un public non technique : indicateurs clés,
graphiques, **carte régionale du Souss-Massa** (géodonnées réelles, incidents en
temps réel), journal filtrable, thèmes clair/sombre et **export PDF** du rapport.

---

## Lancer le tableau de bord

```bash
cd dashboard
npm install
npm run dev
```

Puis ouvrir **http://localhost:3000**. Détails, build de production et export PDF
dans [`dashboard/README.md`](dashboard/README.md).

<!-- Démo en ligne : ajoutez ici l'URL Vercel une fois le déploiement fait
     (ex. https://aref-souss-massa-security-dashboard.vercel.app) -->

---

## Pile technique

Cisco Packet Tracer · Python (scikit-learn, pandas) · Next.js 16 · TypeScript ·
Tailwind CSS · Recharts · d3-geo

## Limites connues

Les données sont **simulées**, et non issues du réseau réel de l'AREF. Les
règles de détection ayant été calibrées en connaissant les attaques injectées,
leur score de 100 % n'est pas transposable tel quel à un réseau de production.
