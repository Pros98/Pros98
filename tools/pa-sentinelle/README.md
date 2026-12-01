# 🛡️ P.A Sentinelle

**Détecteur d'arnaques et de liens piégés, 100 % hors ligne.**
On colle un SMS, un courriel, un message WhatsApp ou un lien. Sentinelle donne un verdict (faible, prudence, danger) et explique chaque raison en français ou en anglais.

▶ **[Essayer en ligne](https://pros98.github.io/Pros98/sentinelle/)** : l'analyse se fait dans le navigateur, rien n'est envoyé.

> *« Apprenti codeur, comme apprenti sorcier. »* — Prosper, avec un clin d’œil

## Nouveautés v2 (décembre 2026)

- **5 moteurs locaux** : message ou lien, **en-têtes de courriel** (SPF, DKIM, DMARC, nom affiché qui imite une marque, réponse détournée), **numéro de téléphone** (indicatifs, numéros surtaxés 900, sans frais, plan ivoirien à 10 chiffres), **entreprise ou fournisseur** (courriel gratuit, domaine qui ne correspond pas, sosies, changement de coordonnées bancaires) et **« J'ai un problème »** (plans d'action : lien cliqué, mot de passe donné, argent envoyé, fournisseur qui change de banque, compte piraté, chantage).
- **Contre-vérification multi-moteurs** en un clic : Google Safe Browsing, VirusTotal, URLVoid, ScamAdviser, WHOIS (ICANN), Google, Bing, DuckDuckGo, Google Maps, Registre des entreprises du Québec, Corporations Canada. Rien n'est envoyé tant que l'utilisateur ne clique pas.
- Nouveau signal partagé Python + JavaScript : **changement de coordonnées bancaires** (fraude au fournisseur), et détection élargie des demandes de confidentialité.
- Rapport copiable et imprimable (PDF), avis de l'utilisateur gardé sur l'appareil, guide d'utilisation, cas d'usage particuliers et entreprises, exemple complet, modèle d'entreprise envisagé, présentation du créateur.

**Créé par P.A — fondateur de P.A Nation.**

## Pourquoi

Les arnaques actuelles visent les petites entreprises et leurs clients : faux « Shopify Support », faux colis Postes Canada, faux virements Interac, sites sosies de banques. Sentinelle est pensé pour ce terrain (Canada, Québec, Côte d'Ivoire), avec des explications compréhensibles par tout le monde.

## Ce qu'il détecte

**Dans les liens**
- Sosies de marques : lettres cyrilliques ou grecques (`pаypal.com`), chiffres (`netf1ix`), combinaisons (`rnicrosoft` → `microsoft`), punycode (`xn--…`)
- Fautes volontaires (`desjardlns`, `shopiify`), mesurées par distance d'édition avec transpositions
- Marque cachée au début (`shopify.com.account-verify.top`, `bnc.ca-verify.info`) ou avant un « @ » (`google.com@site-pirate`)
- Adresses IP (y compris déguisées en nombre : `http://3232235777`), ports inhabituels, connexion non chiffrée
- Extensions à risque, liens raccourcis, hébergements gratuits, redirections cachées, programmes déguisés (`facture.pdf.exe`)

**Dans le message**
- Pression du temps, demande de mot de passe, de NIP ou de code SMS
- Paiement par carte-cadeau, crypto ou « frais de douane »
- Faux service client ou fausse autorité, gains trop beaux, demande de secret, approche « mauvais numéro »
- Les combinaisons typiques d'arnaque (demande sensible + pression) augmentent le score

Un score faible signifie « aucun signal fort », **jamais « sûr »**.

## Architecture

```
pa_sentinelle/rules.json   ← règles uniques : 29 marques protégées, poids, seuils, motifs FR/EN
pa_sentinelle/engine.py    ← moteur Python (référence)
web/engine.js              ← même moteur en JavaScript pour la page web
build_web.py               ← assemble une page HTML unique, autonome et hors ligne
tests/cases.json           ← cas de test partagés
tests/test_parity.py       ← vérifie que Python et JavaScript rendent exactement les mêmes verdicts
```

- **Hors ligne par conception** : aucun lien ouvert, aucune requête réseau (un test le vérifie). La page publique applique une politique de sécurité stricte : `connect-src 'none'`.
- **Explicable** : chaque point de score vient d'un constat nommé, affiché avec son détail.
- **Borné** : les entrées sont limitées à 20 000 caractères et 25 liens, pour résister aux textes géants.
- **Sources d'inspiration** : la notion de « squelette » des caractères sosies vient du standard Unicode TR39, la détection de fautes de frappe s'inspire d'outils comme dnstwist. Code et règles écrits pour ce projet.

## Utilisation en ligne de commande

```bash
cd tools/pa-sentinelle
python -m pa_sentinelle "URGENT : votre colis est bloqué, payez ici https://postes-canada.top/payer"
python -m pa_sentinelle --url "http://paypa1-secure.xyz/login"
pbpaste | python -m pa_sentinelle --json          # macOS : analyse le presse-papiers
```

Code de sortie : `0` faible · `1` prudence · `2` danger. Utile pour l'intégrer à un script ou à une automatisation.

## Tests

```bash
python -m unittest discover -s tests -t . -v
```

11 tests, dont 30 liens, 12 messages et la parité Python ↔ JavaScript. Les tests tournent automatiquement sur GitHub à chaque modification.

## Feuille de route (à diriger)

1. **Bouclier P.A Shop** : intégrer Sentinelle au service client pour repérer les fausses commandes et les messages de fraude.
2. **Extension de navigateur** : alerte avant d'ouvrir un lien sosie.
3. **Analyse des en-têtes de courriel** : détecter les expéditeurs usurpés (SPF, DKIM, DMARC).
4. **Règles africaines** : enrichir Orange Money, MTN MoMo, Wave et les arnaques courantes en Côte d'Ivoire.

## Limites

Heuristique sans liste de réputation en ligne : un site piégé tout neuf avec un nom neutre peut passer inaperçu, et un site légitime au nom proche d'une marque peut être signalé « prudence ». Outil d'aide à la décision, sans garantie : il ne remplace ni votre banque ni le [Centre antifraude du Canada](https://antifraudcentre-centreantifraude.ca).

---

Code sous licence MIT · © 2026 Prosper — P.A Nation
