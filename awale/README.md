# P.A Awalé

Le jeu de semailles africain, version P.A Nation. Gratuit, sans pub, sans compte.

**Jouer :** https://pros98.github.io/Pros98/awale/ · installable sur téléphone (Ajouter à l'écran d'accueil)

## Ce qu'on trouve dedans
- Contre l'ordinateur : **Facile**, **Moyen**, **Difficile** (recherche minimax alpha-bêta).
- **2 joueurs** sur le même appareil.
- Règles traditionnelles (Abapa) : prises de 2 ou 3, prises en chaîne, saut de la case de départ à 12 graines, obligation de nourrir, pas de « grand chelem », victoire à 25.
- Français / English, animation du semis graine par graine, fonctionne hors ligne.

## Technique
- `engine.js` : moteur de règles pur JavaScript, sans dépendance, testé (38 vérifications : semis, prises, chaîne, grand chelem, obligation de nourrir, conservation des 48 graines sur 30 parties, l'IA forte bat le hasard).
- `index.html` : interface (HTML/CSS/JS), `sw.js` + `manifest.webmanifest` : application installable (PWA).

Inspiré du jeu traditionnel d'Afrique de l'Ouest, réalisé de zéro. © 2026 P.A Nation.
