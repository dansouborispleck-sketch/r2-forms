# Protocole de relecture des exercices

**Règle** : aucun nouvel exercice ne passe en publication sans relecture pédagogique, validation des résultats mathématiques
et décision humaine documentée.

## Rôles

- **ChatGPT** : relecteur indépendant. Il relit, il ne décide pas et ne modifie pas le code.
- **Claude** : produit les exercices et le code, examine chaque remarque et propose une décision.
- **Le porteur du projet** : décision finale.

ChatGPT intervient dans la conception des exercices, jamais pendant le jeu : les histoires créées pendant que l'enfant joue
restent traitées par le moteur de KITOKO, sans appel à ChatGPT.

## Déroulement (un numéro par relecture : 01, 02…)

1. `NN-exemples.md` : les exercices réels, générés par la page (énoncé, réponse, choix, opération attendue, méthodes, étapes,
   aide, explication), plusieurs par type et par classe.
2. `NN-question.md` : la demande de relecture.
3. `NN-reponse.md` : la fiche de ChatGPT, telle quelle. Par l'API (`node tools/chatgpt.js chatgpt/NN-question.md
   chatgpt/NN-exemples.md > chatgpt/NN-reponse.md`) ou, sans crédit API, collée depuis la conversation ChatGPT.
4. `NN-decisions.md` : chaque remarque, la décision (retenue, rejetée, à discuter), la justification, qui a décidé,
   et le commit de la correction.
5. Publication seulement quand toutes les remarques ont une décision.

## La fiche de relecture

Pour chaque exercice (par son numéro), et pour chacun des six critères : **OK**, **À corriger** ou **À discuter**,
avec la raison et une proposition précise (la nouvelle phrase, le nouveau nombre…).

| Critère | Ce qu'il faut vérifier |
|---|---|
| Exactitude mathématique | Données, opérations, résultats et réponses |
| Qualité pédagogique | Compréhension, raisonnement, niveau de difficulté pour la classe |
| Qualité linguistique | Grammaire, clarté, absence d'ambiguïté |
| Pertinence culturelle | Contextes, objets, monnaies, situations locales |
| Cohérence des réponses | Correspondance entre énoncé, question, choix proposés et solution |
| Diversité des méthodes | Possibilité de plusieurs raisonnements corrects |

Puis, à la fin : les types de problèmes qui manquent (trois au plus).

Règles de KITOKO que la relecture respecte : jamais une seule méthode imposée ; pas de méthode « je calcule dans ma tête » ;
pas de publicité ; pas de pronom il/elle pour un enfant dont on ne connaît pas le genre ; trois langues (FR, EN, ES).
