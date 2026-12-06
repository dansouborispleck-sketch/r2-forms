# KITOKO — maquette

Page unique (`index.html`) : un énoncé de maths du primaire devient une histoire avec LUMI.
Claude lit l'énoncé (personnages, données, tâches, répliques) ; la page calcule tous les nombres et les indices.
Partages et groupements (« 23 mangues dans des sachets de 5 ») se manipulent : l'enfant distribue ou range les objets, puis écrit, sur la même page, le calcul qui correspond à son plateau ; la page vérifie que les deux concordent.
Pendant le récit, Claude dessine une vignette (SVG) par réplique, avec les personnages fournis par la page ; la page nettoie chaque dessin (pas de texte, de script ni de lien externe).

## Tests

```bash
python3 tests/make_test.py        # crée tests/test.html (page + accès de test)
node tests/t7.js                  # 600 opérations posées au hasard
node tests/t14.js                 # réponses de Claude simulées (bonne, fausse puis corrigée, refus, erreur)
node tests/t15.js                 # vignettes simulées : affichage au fil du récit, bande d'images, nettoyage
node tests/t16.js                 # groupement joué comme un enfant (erreurs comprises) et calcul de confirmation
node tests/t17.js                 # voix par personnage, lecture à chaque étape, reprise au premier toucher ; effet manga
node tests/t18.js                 # partages avec reste (objets et argent), grands rangements (paquets de 10, jusqu’à 300 objets un par un, 25 paquets), opération posée
node tests/t19.js                 # durée pas à pas (bonds de 5 minutes, frise), division décimale au centième, rappel des tâches précédentes
node tests/t20.js                 # durées : trois méthodes au choix (conversion, colonnes, bonds), changement de méthode, vérification croisée, bilan
EI_CLAUDE_KEY=... node tests/bench.js   # (variable de l’environnement)   # vrai Claude sur les énoncés de tests/bench.json
EI_CLAUDE_KEY=... node tests/bench.js --vig   # idem + vignettes : planches PNG dans tests/vig/
```
