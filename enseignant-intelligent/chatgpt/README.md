# Collaboration avec ChatGPT

ChatGPT relit les exercices pendant la conception, jamais pendant le jeu. Règles, rôles et fiche : `PROTOCOLE.md`.

Par l'API (compte OpenAI approvisionné) :

    node tools/chatgpt.js chatgpt/01-question.md chatgpt/01-exemples.md > chatgpt/01-reponse.md

Sans crédit API : coller `01-a-coller-dans-chatgpt.md` dans une conversation ChatGPT, puis enregistrer sa réponse dans
`01-reponse.md`. La clé OpenAI n'est pas dans le dépôt : le proxy de l'environnement cloud « r2-forms » l'ajoute aux requêtes.
