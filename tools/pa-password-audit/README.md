# P.A Password Audit

Évaluateur de robustesse de mots de passe et générateur sécurisé — **100 % hors ligne**, bibliothèque standard Python uniquement.

## Utilisation

```bash
python3 pa_password_audit.py              # évalue un mot de passe (saisie masquée)
python3 pa_password_audit.py --generate   # génère un mot de passe sûr (~116 bits)
python3 -m unittest -v                    # lance les 11 tests
```

## Garanties de sécurité

- Aucune connexion réseau, aucune dépendance externe (vérifié par un test).
- Saisie via `getpass` : le mot de passe n'est jamais affiché, écrit ni journalisé (vérifié par un test).
- Génération par le module `secrets` (aléa cryptographique), alphabet sans caractères ambigus.
- Entrée bornée à 256 caractères.

> L'entropie affichée pour un mot de passe saisi est une estimation naïve (borne haute). Pour vos comptes, utilisez un gestionnaire de mots de passe.

Licence MIT — © 2026 P.A Nation.
