#!/usr/bin/env python3
"""P.A Password Audit — évaluateur de robustesse de mots de passe, 100 % hors ligne.

Principes de sécurité appliqués :
- aucune connexion réseau, aucune dépendance externe (bibliothèque standard uniquement) ;
- le mot de passe est saisi via getpass (jamais affiché à l'écran) ;
- le mot de passe n'est jamais écrit dans un fichier, un journal ou la sortie ;
- longueur d'entrée bornée pour éviter les abus de ressources ;
- l'entropie affichée pour un mot de passe saisi est une estimation naïve (borne
  haute) : un mot de passe humain est toujours plus prévisible qu'elle ne l'indique.

Usage :
    python3 pa_password_audit.py            # saisie masquée
    python3 pa_password_audit.py --generate # génère un mot de passe aléatoire sûr (~116 bits)

© 2026 P.A Nation — licence MIT (voir LICENSE dans ce dossier).
"""
from __future__ import annotations

import argparse
import getpass
import math
import secrets
import string
import sys
from dataclasses import dataclass, field

MAX_LENGTH = 256
MIN_RECOMMENDED = 14

# Échantillon de mots de passe parmi les plus utilisés (comparaison insensible à la casse).
COMMON = frozenset({
    "123456", "123456789", "12345678", "password", "qwerty", "azerty", "111111",
    "123123", "abc123", "motdepasse", "iloveyou", "admin", "welcome", "monkey",
    "dragon", "football", "letmein", "000000", "sunshine", "princess", "soleil",
    "bonjour", "password1", "qwerty123", "1q2w3e4r", "aa123456", "loulou",
})

SEQUENCES = ("abcdefghijklmnopqrstuvwxyz", "0123456789", "azertyuiop", "qwertyuiop",
             "qsdfghjklm", "asdfghjkl", "wxcvbn", "zxcvbnm")

# Alphabet sans caractères ambigus (pas de 0/O, 1/l/I) pour le générateur.
SAFE_ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"


@dataclass
class Report:
    length: int
    pool: int
    entropy_bits: float
    score: int  # 0 à 4
    verdict: str
    warnings: list[str] = field(default_factory=list)


def _pool_size(pw: str) -> int:
    pool = 0
    if any(c.islower() for c in pw):
        pool += 26
    if any(c.isupper() for c in pw):
        pool += 26
    if any(c.isdigit() for c in pw):
        pool += 10
    if any(c in string.punctuation or c == " " for c in pw):
        pool += 33
    if any(ord(c) > 127 for c in pw):
        pool += 64
    return pool


def _has_sequence(pw: str, run: int = 4) -> bool:
    low = pw.lower()
    for seq in SEQUENCES:
        for s in (seq, seq[::-1]):
            for i in range(len(s) - run + 1):
                if s[i:i + run] in low:
                    return True
    return False


def _has_repeat(pw: str, run: int = 3) -> bool:
    return any(pw[i] * run == pw[i:i + run] for i in range(len(pw) - run + 1))


def audit(pw: str) -> Report:
    """Évalue un mot de passe. Ne conserve ni ne journalise jamais la valeur."""
    if not isinstance(pw, str):
        raise TypeError("le mot de passe doit être une chaîne")
    if len(pw) > MAX_LENGTH:
        raise ValueError(f"longueur maximale : {MAX_LENGTH} caractères")

    warnings: list[str] = []
    length = len(pw)
    pool = _pool_size(pw)
    entropy = length * math.log2(pool) if pool and length else 0.0

    if length == 0:
        return Report(0, 0, 0.0, 0, "Vide", ["Aucun mot de passe saisi."])
    if pw.lower() in COMMON:
        warnings.append("Mot de passe parmi les plus utilisés au monde.")
        entropy = min(entropy, 8.0)
    if length < MIN_RECOMMENDED:
        warnings.append(f"Trop court : visez au moins {MIN_RECOMMENDED} caractères.")
    if _has_sequence(pw):
        warnings.append("Contient une suite prévisible (abcd, 1234, azerty…).")
        entropy *= 0.75
    if _has_repeat(pw):
        warnings.append("Contient un caractère répété trois fois ou plus.")
        entropy *= 0.85
    if pool <= 26:
        warnings.append("Un seul type de caractères : mélangez ou allongez.")

    if entropy < 28:
        score, verdict = 0, "Très faible"
    elif entropy < 36:
        score, verdict = 1, "Faible"
    elif entropy < 60:
        score, verdict = 2, "Moyen"
    elif entropy < 80:
        score, verdict = 3, "Fort"
    else:
        score, verdict = 4, "Très fort"
    if warnings and score == 4:
        score, verdict = 3, "Fort"
    return Report(length, pool, round(entropy, 1), score, verdict, warnings)


def generate_password(groups: int = 4, size: int = 5, sep: str = "-") -> tuple[str, float]:
    """Mot de passe aléatoire cryptographiquement sûr (module secrets).

    Retourne (mot de passe, entropie réelle en bits). Par défaut : 4 groupes de
    5 caractères tirés parmi 56, soit environ 116 bits d'entropie réelle.
    """
    if not 3 <= groups <= 8 or not 4 <= size <= 8:
        raise ValueError("groupes : 3 à 8 · taille : 4 à 8")
    pw = sep.join("".join(secrets.choice(SAFE_ALPHABET) for _ in range(size)) for _ in range(groups))
    return pw, round(groups * size * math.log2(len(SAFE_ALPHABET)), 1)


def _print_report(r: Report) -> None:
    bar = "█" * (r.score + 1) + "░" * (4 - r.score)
    print(f"\nRobustesse : {r.verdict}  [{bar}]")
    print(f"Longueur : {r.length} · alphabet estimé : {r.pool} · entropie estimée ≈ {r.entropy_bits} bits (borne haute)")
    for w in r.warnings:
        print(f"  ⚠ {w}")
    print("\nRappel : rangez vos mots de passe dans un gestionnaire (ex. app Mots de passe d'Apple).")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Évalue la robustesse d'un mot de passe, hors ligne.")
    ap.add_argument("--generate", action="store_true", help="génère un mot de passe aléatoire sûr")
    ap.add_argument("--groups", type=int, default=4, help="nombre de groupes (3 à 8)")
    args = ap.parse_args(argv)

    if args.generate:
        try:
            pw, bits = generate_password(args.groups)
        except ValueError as exc:
            print(f"Erreur : {exc}", file=sys.stderr)
            return 2
        print(pw)
        print(f"Entropie réelle : {bits} bits (tirage aléatoire uniforme).")
        print("Copiez-le directement dans votre gestionnaire de mots de passe.")
        return 0

    try:
        pw = getpass.getpass("Mot de passe à évaluer (saisie masquée) : ")
    except (EOFError, KeyboardInterrupt):
        print("\nAnnulé.", file=sys.stderr)
        return 1
    try:
        _print_report(audit(pw))
    except ValueError as exc:
        print(f"Erreur : {exc}", file=sys.stderr)
        return 2
    finally:
        pw = ""  # on ne garde pas la valeur plus longtemps que nécessaire
    return 0


if __name__ == "__main__":
    sys.exit(main())
