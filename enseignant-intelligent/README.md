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
node tests/t21.js                 # langues : séance complète en anglais et en espagnol (service de lecture réel, réponses en cache), textes restés en français
node tests/t22.js                 # carnet de progrès : profil, journal, savoir-faire, autonomie, message de la semaine, défi du mois
node tests/t23.js                 # pays et parcours CP1 à CM2 : 6 × 78 exercices × 7 pays × 3 langues, erreurs, variantes, révisions
node tests/t24.js                 # test de positionnement : 6 profils d’enfants (montée, descente, étape proposée), questions dans chaque pays et langue
node tests/t25.js [fr|en|es] [pays]  # vivre le calcul (CP1 à CM2) : chaque méthode de chaque exercice jouée au doigt, erreurs, indices, « Montre-moi »
node tests/t20.js                 # durées : trois méthodes au choix (conversion, colonnes, bonds), changement de méthode, vérification croisée, bilan
EI_CLAUDE_KEY=... node tests/bench.js   # (variable de l’environnement)   # vrai Claude sur les énoncés de tests/bench.json
EI_CLAUDE_KEY=... node tests/bench.js --vig   # idem + vignettes : planches PNG dans tests/vig/
```

## Langues (français, anglais, espagnol)

L’enfant choisit sa langue au premier écran ; le bouton FR / EN / ES en haut permet d’en changer.
Dans le code, chaque texte affiché est écrit en français dans `$t\`…\``. Le texte français sert de clé ;
les traductions sont dans `i18n/en.json` et `i18n/es.json`, puis recopiées dans `index.html` (la page reste un seul fichier).
Dans une traduction, `{0}`, `{1}`… sont les valeurs insérées ; `{1|one|many}` choisit le singulier ou le pluriel
d’après la terminaison française insérée en `{1}`.

Après avoir ajouté ou modifié des textes :

```bash
cd tools && npm install && cd ..
EI_CLAUDE_KEY=… node tools/i18n_translate.js   # traduit seulement les textes nouveaux, avec vérifications
python3 tools/i18n_build.py                     # recopie les traductions dans index.html
```

## Pays et parcours

Après la langue, l’enfant (ou le parent) choisit son pays : Togo, Bénin, Côte d’Ivoire, Sénégal, Cameroun, Ghana ou « Autre pays ».
Le pays fixe la monnaie (F CFA ou cedi), le nom des classes (CP1, CI, SIL, Primary 1, Class 1…) et les prénoms des histoires ;
à l’intérieur, KITOKO garde une seule échelle CP1 → CM2. Le bouton drapeau en haut permet d’en changer.

Le parcours CP1 compte 78 exercices en 13 étapes (`PATH.CP1`), le parcours CP2 aussi (`PATH.CP2` : nombres jusqu’à 100,
compter de 2 en 2…, additions et soustractions avec et sans retenue, doubles et moitiés, multiplier, partager, monnaie, heure, règle).
Le parcours CE1 (`PATH.CE1`) va jusqu’à 1 000 : centaines, opérations posées avec retenues, tables de 2 à 5,
multiplier un nombre à deux chiffres, diviser (avec reste), rendre la monnaie, quarts d’heure et durées, m/cm et kg/g, problèmes à deux étapes.
Le parcours CE2 (`PATH.CE2`) va jusqu’à 10 000 : arrondir, opérations posées à 4 chiffres, tables de 6 à 9, multiplier par 10/100
et par un nombre à deux chiffres, division posée (en potence, ou « long division » si le pays l’utilise, par exemple le Ghana),
fractions, périmètre, durées et heures/minutes, km/m, L/cL, kg/g, achats et problèmes à plusieurs étapes.
Le parcours CM1 (`PATH.CM1`) : grands nombres jusqu’au million, nombres décimaux (lecture, comparaison, opérations),
multiplications à 3 × 2 chiffres, divisions par un nombre à deux chiffres, fractions égales et fraction d’une quantité,
multiples et diviseurs, aire, angles, conversions avec décimaux, durées, proportionnalité.
Le parcours CM2 (`PATH.CM2`) : nombres jusqu’au milliard, décimaux multipliés et divisés par 10, 100, 1 000, produit de deux décimaux,
division décimale, fractions (simplifier, additionner, écrire en décimal), pourcentages et réductions, échelle, vitesse,
aire du triangle et du disque, périmètre du cercle, volumes, mesures (t, m², ha, L, dm³, cm³), moyennes, problèmes avec des informations inutiles.
À la fin du CM2, la page dit que tout le programme du primaire est vu ; chaque étape reste refaisable depuis le chemin.

Vivre le calcul (CP1 et CP2, `L` dans les modèles `PG`, module `lv…`) : comme dans l’autre module, l’enfant ne choisit plus la
réponse parmi trois propositions, il fait le calcul. Pour un problème, il choisit d’abord l’opération (ajouter, enlever, faire
des groupes égaux, partager). Puis il choisit sa méthode, jamais imposée, et peut en changer : manipuler les objets (compter
en touchant, mettre ensemble, donner, remplir la boîte, faire des paquets de 10, distribuer dans les assiettes, compter les pièces),
avancer sur la droite des nombres (bonds d’un pas au CP1 ; bonds de 10 puis passage par la dizaine au CP2), poser l’opération
chiffre par chiffre avec les retenues (le même moteur que l’autre module), ou ajouter groupe après groupe. Il n’y a pas de méthode « Je calcule dans ma tête » : l’enfant fait toujours le calcul
d’une façon qu’on voit (une seule case réponse reste quand il n’y a qu’une méthode, et les façons de compter qui ont leur propre nom,
comme « Je compte avec les yeux », restent ; filtre posé sur `PG` juste avant `PFLAT`).
Après une manipulation, il écrit le calcul qui correspond à ce qu’il a fait ; la page vérifie chaque étape. Les indices viennent
un par un ; « Montre-moi » fait l’étape à sa place, et l’exercice compte alors comme fait avec aide (un autre du même genre suit).
Les exercices de reconnaissance (lire un nombre entendu, comparer, ranger, formes, longueurs, heure) restent à choix.
Au CE1 s’ajoutent : poser les additions et soustractions à 3 chiffres et la multiplication (bonds de 100 possibles sur la
droite des nombres), décomposer une multiplication (dizaines puis unités), compléter par bonds jusqu’à 100 ou 1 000 et rendre
la monnaie en complétant depuis le prix, faire des paquets avec les objets (avec ou sans reste) ou compter de k en k, compter
centaines, dizaines et unités, découper une durée sur l’horloge, et résoudre les problèmes à deux étapes une étape après l’autre.
Au CE2 s’ajoutent : poser les opérations à 4 chiffres, la multiplication à deux chiffres et la division (potence), décomposer
une multiplication en centaines, dizaines et unités, réciter la table pour diviser, chercher les boîtes pleines puis le reste,
placer un nombre entre deux nombres ronds pour arrondir, un schéma en barre pour « le tiers de… », compter les parts d’une
fraction, faire le tour d’une figure côté par côté, convertir les heures en minutes, et les problèmes à plusieurs étapes.
Au CM1 s’ajoutent : poser les additions, soustractions et multiplications de décimaux (la virgule se place dans la grille),
calculer sans la virgule puis la placer, multiplier par un nombre à deux chiffres, diviser par un nombre à deux chiffres en
cherchant avec les multiples (10 fois, 20 fois… puis la table), trouver la fraction égale en cherchant par combien on multiplie,
« les 3/4 de… » avec le schéma en barre, l’aire en comptant lignes et colonnes ou ligne après ligne, l’aire d’un grand rectangle en
décomposant, minutes en secondes, et la proportionnalité en passant par le prix d’un seul ou par « combien de fois plus ».
Les réponses décimales s’écrivent avec une virgule ou un point (`lvVal`, en dixièmes ou centièmes entiers, sans erreur d’arrondi).
Lire et comparer des nombres, reconnaître un angle, un multiple ou un diviseur, et l’heure d’arrivée restent à choix.
Au CM2 s’ajoutent : poser la multiplication de deux décimaux et la division décimale (le quotient continue après la virgule),
simplifier une fraction en cherchant le plus grand diviseur commun, additionner des fractions de même dénominateur,
écrire une fraction sur 100, les pourcentages et les réductions en passant par une fraction (20 % = 1/5), l’échelle centimètre
par centimètre, la vitesse heure par heure, l’aire du triangle (base × hauteur, puis la moitié), le cercle et le disque
(diamètre ou rayon × rayon, puis × 3,14, posé ou non), le volume couche par couche, la moyenne, et les problèmes avec des
données inutiles. Lire un grand nombre et comparer restent à choix, ainsi que l’heure d’arrivée au CM1.
Le carnet garde la méthode utilisée.

Les échanges (une section au CE2, au CM1 et au CM2, avant « Tout revoir » ; modèles `prRev`, `benef`, `perte`, `budget`, `echChain`) :
prix d’achat + frais = prix de revient ; prix de vente − prix de revient = bénéfice ; prix de revient − prix de vente = perte ;
gains = dépenses + économies. Chaque modèle cherche tour à tour chacune des quantités (k : `PR`, `PA`, `F`, `B`, `PV`, `P`, `E`, `D`, `G`).
Un schéma en barre accompagne l’énoncé (la quantité cherchée en jaune), et deux barres pour le bénéfice et la perte (l’écart en
pointillé). L’enfant choisit l’opération, puis sa méthode (étape par étape avec le schéma, ou poser l’opération). Au CM1 et au CM2, `echChain`
enchaîne deux étapes : le prix de revient, puis le bénéfice. Ces idées viennent du catalogue `catalogue-exercices.md`
(programmes d’Afrique de l’Ouest et Centrale, « problèmes d’échanges »). Le tableau à compléter (prix d’achat, frais, prix de revient) reste à faire.

Problèmes de toutes les sortes (une section à la fin du CP1 et du CP2, avant « Tout revoir » du CE1 au CM2), vérifiés sur la grille
des types de problèmes du Common Core (voir `catalogue-exercices.md`, §13) :
`chg` (on connaît la fin : on cherche ce qui a été donné ou le début ; « il en reste…, combien au début ? » se résout par une addition),
`cmpA` (comparaison avec deux barres : l’écart, le plus grand ou le plus petit ; avec `trap`, l’énoncé dit « moins » quand il faut
ajouter, ou « plus » quand il faut enlever), `cmpM` (« fois plus cher », « fois moins cher », « combien de fois »), `cart` (chemises
et pantalons : toutes les tenues, dans un tableau), `boxN` (combien de boîtes pour tout ranger : une boîte de plus pour le reste),
`fracShare` (partager des galettes : chaque enfant reçoit p/k), `propShare` (partage « fois plus », puis partage selon la mise),
`fnTab` (la machine à nombres : trouver la règle, puis le nombre qui sort ou qui est entré), `both` (toutes les façons de ranger
n objets dans deux paniers). Au CP1, la section 2 devient « Beaucoup, peu, autant » (`lots` : beaucoup / peu sans compter,
autant en reliant un à un).

Test de positionnement (« Trouver où commencer », sur la carte de l’enfant et sur la carte du chemin) : il commence une classe
en dessous de celle de l’enfant et pose 6 questions par classe, une dans les sections 2, 4, 6, 8, 10 et 12, sans aide, avec
un bouton « Je ne sais pas ». 5 bonnes réponses ou plus : on monte d’une classe (au plus une classe au-dessus de la sienne) ;
moins : on descend. L’étape proposée est le début de la section qui précède la première erreur. Rien n’est changé tant que
l’adulte n’a pas touché « Commencer ici » ; « Choisir moi-même » ouvre le chemin, où chaque pierre se touche pour commencer
à cet exercice.
Les exercices sont débloqués un par un ; à la fin d’un parcours, le suivant est proposé, et la carte du chemin permet de changer de parcours. Chaque exercice est tiré d’un modèle (`PG`) :
nombres et objets changent à chaque essai, la réponse est calculée par la page. Une erreur montre une aide ; deux erreurs
montrent la solution et proposent un autre exercice du même genre. Tous les 8 exercices réussis, une révision reprend
un exercice plus ancien. Un exercice déjà vu par l’enfant ne revient pas.

## Scènes animées (prototype)

Dans les histoires de partage (`animScene`, `aPlan`), la scène s’anime réplique par réplique, sans vidéo : les personnages entrent
en marchant et LUMI arrive en volant ; celui qui parle bouge la bouche et le bras (la voix reste celle de la page) ; tout le monde
cligne des yeux. Quand le donneur dit « Je vous donne… », il s’avance et pose les billets (ou les objets) sur la table un par un,
puis l’étiquette du total apparaît. Pour un partage « de plus », la réplique de l’écart met à part les billets de l’écart, avec
« + 3 000 F » et une flèche vers celui qui reçoit le plus. L’enfant qui demande « comment allons-nous partager ? » a un point
d’interrogation. Chaque billet ou objet est dessiné par KITOKO (`aSplit` : billets du plus gros au plus petit ; au-delà de
12 objets, des paquets de 10), donc ce que l’enfant compte est toujours exact, et la réponse n’est jamais montrée.
Une réplique déjà jouée s’affiche dans son état final (toucher un personnage ne rejoue pas l’animation) ; « animations réduites »
du téléphone respecté. Les histoires générales gardent les images dessinées par Claude.

## Relecture des exercices par ChatGPT

Aucun nouvel exercice ne passe en publication sans relecture pédagogique, validation des résultats mathématiques et décision
humaine documentée. ChatGPT relit (fiche à six critères), Claude examine et corrige, le porteur du projet décide.
Tout est archivé dans `chatgpt/` (voir `chatgpt/PROTOCOLE.md`). ChatGPT n'intervient jamais pendant le jeu de l'enfant.
