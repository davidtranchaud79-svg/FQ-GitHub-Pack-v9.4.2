# Fouquet’s Suite v9.4.2 — PWA (GitHub Pages)

Multilingue (FR/EN/ES/IT), Dashboard (4 graphes), pertes, inventaire journalier, recettes (multiplicateur), inventaire mensuel (zone+mois).

## Déploiement GitHub Pages
1. Crée un dépôt (public ou privé avec Pages).
2. Dépose **tous** les fichiers de ce dossier à la racine.
3. Active **GitHub Pages**: Settings → Pages → Source = GitHub Actions.
4. Laisse l’Action `deploy.yml` faire le déploiement.

URL finale: `https://<ton-compte>.github.io/<ton-repo>/`

## Configuration de l’app (à l’ouverture)
- Clique **⚙️** → renseigne:
  - **API URL**: ton URL Apps Script **/exec**
  - **API Key**: ta clé (doit correspondre à `API_KEY` dans Code.gs)

Ou ouvre directement avec hash params:
```
https://<...>/index.html#api=TON_EXEC_URL&key=TA_CLE&lang=fr
```

## Endpoints backend attendus
- `whoami`, `kpi`, `stats`, `zones`, `produits` (optionnel), `templates`, `recettes`, `mouvement`, `produire`

## Service Worker
- offline-first pour les assets.
