# KoB – Board Game

Déplacez un pion case par case sur une grille carrée dans Foundry VTT 14. Chaque pas peut inclure une rotation, une courte pause et un léger bond. Le module fonctionne sans dépendance et sans son.

## Installation et mises à jour

Dans la configuration de Foundry, ouvrez **Modules complémentaires → Installer un module**. Collez cette adresse dans le champ du manifeste.

```text
https://github.com/Dynalt-lab/foundry-board-game/releases/latest/download/module.json
```

Activez le module dans le monde. Pour les prochaines versions, utilisez **Mettre à jour** depuis la liste des modules. Si vous avez installé le prototype sans adresse de mise à jour, fermez Foundry et déplacez son dossier hors de Data/modules avant de réinstaller via le manifeste. Conservez la copie jusqu'à vérification.

## Essai rapide

Sélectionnez un seul pion 1 × 1 hors combat. Glissez-le de trois cases vers la droite et d'une case vers le bas. Après le relâchement, le mode quatre directions produit quatre pas et le mode huit directions en produit trois. Les flèches déplacent le pion. **Maj + B** vise la case survolée ou interrompt le trajet après le pas en cours.

Un mur arrête le pion. Chaque pas est un déplacement réel susceptible de déclencher les régions. La prévisualisation reste celle de Foundry. Consultez [les instructions de test](README.txt) pour les limites de la version 0.1.1.

## English

Board Game adds silent, step-by-step movement for single 1 × 1 tokens on square grids outside combat. Tested with Foundry 14.371. The settings are in French.

Paste the manifest URL above into **Add-on Modules → Install Module**, then enable the module in your world. Use **Update** for future releases. Drag a token, use the arrow keys or press **Shift + B** to move to the hovered cell or interrupt a route. Walls stop movement. Each step can trigger regions.

## Publication

Sur main, modifiez la version et le lien download dans module.json ensemble après validation du code. Le workflow vérifie les scripts et le trajet, prépare une archive à plat, puis publie une nouvelle version GitHub. Les versions existantes sont conservées. Gardez le lien manifest stable.
