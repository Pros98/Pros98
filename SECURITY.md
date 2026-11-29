# Politique de sécurité

## Signaler une vulnérabilité
Merci de ne pas ouvrir d'issue publique. Utilisez l'onglet **Security › Report a vulnerability** de ce dépôt (signalement privé). Réponse visée : 7 jours.

## Principes appliqués
- Aucune donnée personnelle collectée par les projets publiés ici.
- Aucun secret (mot de passe, clé, jeton) dans le code ou l'historique Git.
- Pages web servies avec une politique de sécurité du contenu (CSP) restrictive.
- Dépendances minimales ; tests automatisés à chaque modification (GitHub Actions, permissions en lecture seule).

## Mesures appliquées dans ce dépôt

- Pages publiques avec politique de sécurité du contenu stricte : aucun script externe, aucune connexion réseau, aucun formulaire envoyé.
- Calculateurs (fiche véhicule, chauffeur privé) : calcul 100 % local, aucune donnée collectée.
- Données publiées uniquement fictives : aucun client, prix réel, document personnel ni secret.
- Dependabot surveille les actions GitHub ; CODEOWNERS impose la revue du propriétaire.
