# P.A Parking

Gare le SUV noir et or au millimètre. Gratuit, sans pub.

**Jouer :** https://pros98.github.io/Pros98/parking/ · installable sur téléphone

## Niveaux
1. Tout droit · 2. Entre deux voitures · 3. Décalé · 4. Marche arrière · 5. En biais · 6. Le créneau · 7. Slalom de cônes · 8. Le garage

Jusqu'à 3 étoiles par niveau selon le temps ; les étoiles restent sur l'appareil.

## Commandes
- Téléphone : ⟲ ⟳ pour tourner, ▲ avancer, ▼ reculer (boutons à maintenir).
- Clavier : flèches ou W A S D.

## Technique
Canvas 2D, physique simple de direction (modèle bicyclette), collisions par axes séparateurs (SAT). Chaque niveau a été validé par un pilote automatique avant publication. © 2026 P.A Nation.


## Version 3D (décembre 2026)
- **16 niveaux** en 3D : tout droit, créneau, bataille, épi en marche arrière, demi-tour, labyrinthe, centre commercial, garage étroit, final VIP.
- Chaque niveau est **vérifié solvable** par un solveur automatique (`tools/parking-solveur.js`, même moteur `core.js` que le jeu).
- **Aide de trajectoire** (ligne prédite), **radar de recul** sonore et visuel, **vue de dessus ou vue suivie**, son moteur, vibrations, confettis.
- Français / English. Version classique 2D conservée dans `classique/` pour les vieux appareils.
