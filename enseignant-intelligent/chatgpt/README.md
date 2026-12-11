# Collaboration avec ChatGPT

ChatGPT aide pendant la conception seulement : la page KITOKO ne l'appelle jamais.

    node tools/chatgpt.js chatgpt/01-question-problemes.md chatgpt/01-exemples.md > chatgpt/01-reponse.md

La clé OpenAI n'est pas dans le dépôt : le proxy de l'environnement cloud « r2-forms » l'ajoute aux requêtes vers api.openai.com.
Modèle par défaut : `gpt-5.5` (changer avec la variable `CHATGPT_MODEL`).
Chaque échange garde la question, les fichiers montrés et la réponse, numérotés.
