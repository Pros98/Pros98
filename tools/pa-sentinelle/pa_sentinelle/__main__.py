"""Interface en ligne de commande.

Exemples :
  python -m pa_sentinelle "Votre colis est bloqué : https://postes-canada.top/payer"
  python -m pa_sentinelle --url "http://paypa1-secure.xyz/login"
  pbpaste | python -m pa_sentinelle --json        (macOS : analyse le presse-papiers)

Code de sortie : 0 = faible, 1 = prudence, 2 = danger, 3 = erreur d'utilisation.
"""
from __future__ import annotations

import argparse
import json
import sys

from .engine import MAX_INPUT, analyze_message, analyze_url

ICON = {"faible": "🟢", "prudence": "🟠", "danger": "🔴"}
LABEL = {"fr": {"faible": "FAIBLE", "prudence": "PRUDENCE", "danger": "DANGER"},
         "en": {"faible": "LOW", "prudence": "CAUTION", "danger": "DANGER"}}
EXIT = {"faible": 0, "prudence": 1, "danger": 2}


def _print_url(u, lang, indent="  "):
    print(f"{indent}{ICON[u.level]} {u.url}  →  {u.registered_domain or u.host}  ({u.score}/100)")
    for f in u.findings:
        txt = f.fr if lang == "fr" else f.en
        print(f"{indent}   +{f.weight:<3} {txt}" + (f"  [{f.detail}]" if f.detail else ""))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="pa_sentinelle", description="Analyse hors ligne d'un message ou d'un lien suspect.")
    ap.add_argument("texte", nargs="?", help="message à analyser (sinon lu sur l'entrée standard)")
    ap.add_argument("--url", help="analyser un seul lien")
    ap.add_argument("--json", action="store_true", help="sortie JSON")
    ap.add_argument("--lang", choices=["fr", "en"], default="fr")
    a = ap.parse_args(argv)

    if a.url:
        rep = analyze_url(a.url)
        if a.json:
            print(json.dumps(rep.to_dict(), ensure_ascii=False, indent=2))
        else:
            print(f"P.A SENTINELLE · {LABEL[a.lang][rep.level]} · {rep.score}/100")
            _print_url(rep, a.lang)
        return EXIT[rep.level]

    text = a.texte if a.texte is not None else sys.stdin.read(MAX_INPUT + 1)
    if not text or not text.strip():
        ap.print_usage(sys.stderr)
        return 3
    rep = analyze_message(text)
    if a.json:
        print(json.dumps(rep.to_dict(), ensure_ascii=False, indent=2))
        return EXIT[rep.level]
    print(f"P.A SENTINELLE · {ICON[rep.level]} {LABEL[a.lang][rep.level]} · {rep.score}/100")
    if rep.signals:
        print("Signaux :" if a.lang == "fr" else "Signals:")
        for s in rep.signals:
            print(f"  +{s.weight:<3} {s.fr if a.lang == 'fr' else s.en}  [{s.detail}]")
    if rep.urls:
        print("Liens :" if a.lang == "fr" else "Links:")
        for u in rep.urls:
            _print_url(u, a.lang)
    print("Conseils :" if a.lang == "fr" else "Advice:")
    for t in (rep.advice_fr if a.lang == "fr" else rep.advice_en):
        print(f"  • {t}")
    return EXIT[rep.level]


if __name__ == "__main__":
    sys.exit(main())
