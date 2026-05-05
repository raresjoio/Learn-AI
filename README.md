# 📚 Learn AI v2 — cu Login Google + Backup

## Variabile de mediu necesare pe Railway:

| Variabila | Valoare |
|---|---|
| `GROQ_API_KEY` | Cheia ta de la console.groq.com |
| `GOOGLE_CLIENT_ID` | De la Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | De la Google Cloud Console |
| `SESSION_SECRET` | Orice text random (ex: `abc123xyz`) |

## Cum obtii credentialele Google:
1. Mergi la https://console.cloud.google.com
2. Creaza un proiect nou
3. APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
4. Application type: Web application
5. Authorized redirect URIs: https://[url-ul-tau].railway.app/auth/google/callback
