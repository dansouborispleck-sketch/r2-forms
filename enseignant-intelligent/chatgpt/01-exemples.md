### lots {"k":"A"}
Énoncé : Y a-t-il autant de mangues que de livres ?
Réponse : non
Aide : Relie chaque objet du haut à un objet du bas. S’il n’en reste aucun tout seul, il y en a autant.
Explication : Il reste des objets tout seuls : il n’y en a pas autant.

### chg {"max":10,"k":"AC"}
Énoncé : Yao a 4 pains. Afi en donne d’autres à Yao. Maintenant, Yao a 6 pains. Combien en a-t-on donné à Yao ?
Réponse : 2
Aide : On connaît la fin et le début : ce qu’on a donné, c’est la fin moins le début.
Explication : 6 − 4 = 2.
Étapes : 6 − 4 = ? → 2
Si mauvaise opération : Relis : on connaît le total à la fin et une partie, le début. On enlève la partie connue.

### chg {"max":10,"k":"AS"}
Énoncé : Ama a des pains. Afi lui en donne 2. Maintenant, Ama a 3 pains. Combien en avait Ama au début ?
Réponse : 1
Aide : On connaît la fin et ce qu’on a donné : le début, c’est la fin moins ce qu’on a donné.
Explication : 3 − 2 = 1.
Étapes : 3 − 2 = ? → 1
Si mauvaise opération : Relis : on connaît le total à la fin et une partie, ce qu’on a donné. On enlève la partie connue.

### chg {"max":20,"k":"RC"}
Énoncé : Yao a 19 mangues. Yao en donne à Afi. Maintenant, il en reste 9 à Yao. Combien en a donné Yao ?
Réponse : 10
Aide : Le début, c’est ce qui reste et ce qui est donné.
Explication : 19 − 9 = 10.
Étapes : 19 − 9 = ? → 10
Si mauvaise opération : Relis : on connaît le début (le total) et ce qui reste. On enlève ce qui reste.

### chg {"max":20,"k":"RS"}
Énoncé : Yao a des poissons. Yao en donne 6 à Kofi. Il en reste 13 à Yao. Combien en avait Yao au début ?
Réponse : 19
Aide : Attention : on a donné, mais on cherche le début. Au début, il y avait ce qui reste et ce qui est donné.
Explication : 13 + 6 = 19.
Étapes : 13 + 6 = ? → 19
Si mauvaise opération : Relis bien : au début, il y en avait plus qu’à la fin. Le début, c’est ce qui reste plus ce qui a été donné : on ajoute.

### cmpA {"max":20,"k":"D"}
Énoncé : Ama a 15 crayons. Afi a 13 crayons. Ama en a combien de plus que Afi ?
Réponse : 2
Aide : L’écart, c’est le plus grand nombre moins le plus petit.
Explication : 15 − 13 = 2.
Étapes : 15 − 13 = ? → 2
Si mauvaise opération : Relis : on compare deux quantités. L’écart, c’est le plus grand moins le plus petit.

### cmpA {"max":20,"k":"G","trap":1}
Énoncé : Afi a 6 mangues. Afi en a 1 de moins que Kofi. Combien de mangues a Kofi ?
Réponse : 7
Aide : Attention au mot « moins » : c’est Afi qui en a moins, donc Kofi en a plus.
Explication : 6 + 1 = 7.
Étapes : 6 + 1 = ? → 7
Si mauvaise opération : Relis bien : qui en a le plus ? On cherche le plus grand nombre : on ajoute l’écart au plus petit.

### cmpA {"max":100,"k":"P","trap":1}
Énoncé : Kofi a 34 livres. Kofi en a 28 de plus que Ama. Combien de livres a Ama ?
Réponse : 6
Aide : Attention au mot « plus » : c’est Kofi qui en a plus, donc Ama en a moins.
Explication : 34 − 28 = 6.
Étapes : 34 − 28 = ? → 6
Si mauvaise opération : Relis bien : qui en a le moins ? On cherche le plus petit nombre : on enlève l’écart au plus grand.

### cmpM {"L":1,"k":"P"}
Énoncé : Un cahier coûte 250 F. Un livre coûte 3 fois plus cher. Combien coûte le livre ?
Réponse : 750
Aide : « 3 fois plus cher » : le prix du livre, c’est 3 fois le prix du cahier.
Explication : 250 F × 3 = 750 F.
Étapes : 250 × 3 = ? → 750
Si mauvaise opération : Relis : « 3 fois plus cher » ne veut pas dire « 3 de plus ». On prend 3 fois le prix du cahier.

### cmpM {"L":2,"k":"T"}
Énoncé : Un livre coûte 1 200 F. Un cahier coûte 4 fois moins cher. Combien coûte le cahier ?
Réponse : 300
Aide : Le prix du livre, c’est 4 fois le prix du cahier : on partage le prix du livre en 4 parts égales.
Explication : 1 200 F ÷ 4 = 300 F.
Étapes : 1 200 ÷ 4 = ? → 300
Si mauvaise opération : Relis : le livre coûte 4 fois le prix du cahier. Pour trouver le cahier, on partage le prix du livre en 4 parts égales.

### cmpM {"L":2,"k":"N"}
Énoncé : Un livre coûte 2 250 F. Un cahier coûte 250 F. Combien de fois plus cher est le livre ?
Réponse : 9
Aide : Cherche combien de fois le prix du cahier tient dans le prix du livre.
Explication : 2 250 F ÷ 250 F = 9.
Étapes : 2 250 ÷ 250 = ? → 9
Si mauvaise opération : Relis : on cherche combien de fois le prix du cahier tient dans le prix du livre : on fait des paquets de 250 F.

### cart {"L":1}
Énoncé : Afi a 3 chemises et 3 pantalons. Une tenue, c’est une chemise avec un pantalon. Combien de tenues différentes peut faire Afi ?
Réponse : 9
Aide : Chaque chemise peut aller avec chacun des 3 pantalons.
Explication : 3 chemises × 3 pantalons = 9 tenues.
Étapes : Avec une seule chemise, combien de tenues ? → 3 | Avec les 3 chemises : 3 × 3 = ? → 9
Si mauvaise opération : Relis : chaque chemise va avec chaque pantalon. Cela fait 3 groupes de 3 tenues.

### boxN {"L":1}
Énoncé : On veut ranger 71 œufs dans des boîtes de 10. Combien de boîtes faut-il pour ranger tous les œufs ?
Réponse : 8
Aide : Cherche combien de boîtes on remplit. Les œufs qui restent ont besoin d’une boîte de plus.
Explication : 71 = 10 × 7 + 1 : 7 boîtes pleines, et une boîte de plus pour les 1 œufs qui restent : 8 boîtes.
Étapes : Combien de boîtes pleines ? (71 ÷ 10) → 7 | Combien d’œufs restent ? 71 − 70 = ? → 1 | Combien de boîtes faut-il en tout ? → 8

### fracShare {"L":1}
Énoncé : On partage 2 galettes en parts égales entre 3 enfants. Quelle part de galette reçoit chaque enfant ?
Réponse : 2/3
Aide : Coupe chaque galette en 3 parts égales. Chaque enfant reçoit une part de chaque galette.
Explication : Chaque enfant reçoit 2 parts de 1/3 : c’est 2/3 de galette.

### propShare {"k":"R"}
Énoncé : Ama et Yao se partagent 15 œufs. Yao en reçoit 4 fois plus que Ama. Combien d’œufs reçoit Yao ?
Réponse : 12
Aide : Ama a une part, Yao a 4 parts pareilles : cela fait 5 parts en tout.
Explication : 15 ÷ 5 = 3 ; 3 × 4 = 12.
Étapes : Combien de parts égales en tout ? → 5 | Une part : 15 ÷ 5 = ? → 3 | La part de Yao : 3 × 4 = ? → 12

### propShare {"k":"C"}
Énoncé : Yao met 30 000 F et Afi met 75 000 F pour acheter des marchandises. Ils les revendent 210 000 F et partagent cet argent selon ce que chacun a mis. Combien reçoit Yao ?
Réponse : 60000
Aide : Cherche d’abord combien ils ont mis en tout, puis combien rapporte chaque franc mis.
Explication : 30 000 F + 75 000 F = 105 000 F ; 210 000 F ÷ 105 000 F = 2 ; 30 000 F × 2 = 60 000 F.
Étapes : Mis en tout : 30 000 + 75 000 = ? → 105000 | Combien de fois le total mis dans la vente ? 210 000 ÷ 105 000 = ? → 2 | La part de Yao : 30 000 × 2 = ? → 60000

### fnTab {"k":"O"}
Énoncé : La machine à nombres fait toujours la même chose au nombre qui entre. Quel nombre sort à la place du « ? » ?
Réponse : 9
Aide : Trouve d’abord la règle de la machine en regardant les autres colonnes.
Explication : La règle est « × 3 ». 3 × 3 = 9.
Étapes : Par combien la machine multiplie-t-elle ? 27 ÷ 9 = ? → 3 | 3 × 3 = ? → 9

### both {"lo":4,"hi":5}
Énoncé : Kofi range 5 pains dans deux paniers. Aucun panier ne doit rester vide. De combien de façons peut-on faire ?
Réponse : 4
Aide : Mets 1 dans le premier panier, puis 2, puis 3… et compte les façons.
Explication : 1 + 4 ; 2 + 3 ; 3 + 2 ; 4 + 1.
Étapes : Si le premier panier a 1 pain, combien en met-on dans l’autre ? → 4 | Si le premier panier a 2 pains, combien en met-on dans l’autre ? → 3 | Si le premier panier a 3 pains, combien en met-on dans l’autre ? → 2 | Si le premier panier a 4 pains, combien en met-on dans l’autre ? → 1 | De combien de façons peut-on faire ? → 4
