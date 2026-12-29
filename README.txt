KoB – Board Game 0.1.1 | Foundry 14.371 | Prototype silencieux
Remplacer le dossier Data/modules/kob-board-game, relancer et activer le module.
Pour les tests, garder l’option du fond transparent de Clear Ring désactivée.

Réglages du monde : choisir 4 directions, activer le glisser-déposer et le clavier.
Pour bien voir chaque pas, essayer 320 ms, pause 150 ms et bond 15 %.
Sélectionner un seul pion 1 × 1 aligné sur grille carrée, hors combat et hors pause.
Glisser trois cases à droite et une vers le bas. Au relâchement, attendre quatre pas.
En 8 directions, ce trajet prend trois pas. L’aperçu pendant le glisser reste natif.
Flèches : un pas à la fois. Les répétitions durant un pas sont ignorées.
Maj + B lance le trajet vers la case survolée ou interrompt la suite après le pas en cours.
Le bond agrandit temporairement le pion entier. Aucun son ajouté.

Le module annule la demande native puis lance un mouvement par case via TokenDocument.move.
Chaque pas peut déclencher une région et compter séparément dans l’historique.
Pas de détour automatique. Un mur arrête le pion. Préférer une scène de test simple.
Les déplacements hors grille, en groupe ou spéciaux peuvent reprendre le mode natif.
Si le résultat est inattendu, filtrer la console F12 sur KoB Board et relever les erreurs.
Pour revenir à Foundry, choisir Foundry classique ou désactiver le module et recharger.
