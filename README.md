# Analyseur Tachygraphe — Web

App Streamlit qui analyse les PDF tachygraphes (export TkeySoft/Viaposte) et génère un récap (jours, conduite, dispo, alertes, hebdo, total).

## Lancer en local

```bash
pip install -r requirements.txt
streamlit run app.py
```

## Déploiement Streamlit Cloud

1. Pousser ce dossier sur un repo GitHub (privé recommandé).
2. Aller sur https://share.streamlit.io
3. Connecter GitHub, choisir le repo, fichier principal : `app.py`.
4. Dans **Settings → Secrets**, ajouter :
   ```
   app_password = "ton-mot-de-passe"
   ```
5. Deploy. L'URL publique est prête.
