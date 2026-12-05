# Enseignant intelligent — maquette

Page unique (`index.html`) : un énoncé de maths du primaire devient une histoire avec LUMI.
Claude lit l'énoncé (personnages, données, tâches, répliques) ; la page calcule tous les nombres et les indices.
Pendant le récit, Claude dessine une vignette (SVG) par réplique, avec les personnages fournis par la page ; la page nettoie chaque dessin (pas de texte, de script ni de lien externe).

## Tests

```bash
python3 tests/make_test.py        # crée tests/test.html (page + accès de test)
node tests/t7.js                  # 600 opérations posées au hasard
node tests/t14.js                 # réponses de Claude simulées (bonne, fausse puis corrigée, refus, erreur)
node tests/t15.js                 # vignettes simulées : affichage au fil du récit, bande d'images, nettoyage
EI_CLAUDE_KEY=... node tests/bench.js   # (variable de l’environnement)   # vrai Claude sur les énoncés de tests/bench.json
EI_CLAUDE_KEY=... node tests/bench.js --vig   # idem + vignettes : planches PNG dans tests/vig/
```
