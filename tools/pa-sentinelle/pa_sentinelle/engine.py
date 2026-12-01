"""P.A Sentinelle — moteur d'analyse hors ligne des liens et messages suspects.

Principes :
- 100 % hors ligne : aucun lien n'est ouvert, aucune requête réseau, aucune donnée envoyée.
- Explicable : chaque point de risque vient d'un constat nommé, en français et en anglais.
- Prudent : un score bas signifie « aucun signal détecté », jamais « sûr ».

© 2026 Prosper — P.A Nation. Licence MIT (voir LICENSE).
"""
from __future__ import annotations

import ipaddress
import json
import re
import unicodedata
from dataclasses import asdict, dataclass, field
from functools import lru_cache
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlsplit

RULES_PATH = Path(__file__).with_name("rules.json")
MAX_INPUT = 20_000  # caractères analysés au maximum (protection contre les entrées géantes)

LEVELS = (("faible", "low"), ("prudence", "caution"), ("danger", "danger"))


@lru_cache(maxsize=1)
def load_rules() -> dict:
    with RULES_PATH.open(encoding="utf-8") as fh:
        return json.load(fh)


@dataclass
class Finding:
    code: str
    weight: int
    fr: str
    en: str
    detail: str = ""


@dataclass
class UrlReport:
    url: str
    host: str = ""
    registered_domain: str = ""
    skeleton: str = ""
    impersonates: str = ""
    findings: list = field(default_factory=list)
    score: int = 0
    level: str = "faible"

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class MessageReport:
    text_length: int
    urls: list = field(default_factory=list)
    signals: list = field(default_factory=list)
    score: int = 0
    level: str = "faible"
    advice_fr: list = field(default_factory=list)
    advice_en: list = field(default_factory=list)

    def to_dict(self) -> dict:
        return asdict(self)


# ---------------------------------------------------------------- outils

def level_for(score: int) -> str:
    t = load_rules()["thresholds"]
    if score >= t["danger"]:
        return "danger"
    if score >= t["caution"]:
        return "prudence"
    return "faible"


def damerau_levenshtein(a: str, b: str) -> int:
    """Distance d'édition avec transposition de deux lettres voisines (« paypla » → « paypal »)."""
    la, lb = len(a), len(b)
    if abs(la - lb) > 3:
        return 99
    d = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        d[i][0] = i
    for j in range(lb + 1):
        d[0][j] = j
    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)
    return d[la][lb]


def script_of(ch: str) -> str:
    if ch.isascii():
        return "latin" if ch.isalpha() else ""
    try:
        name = unicodedata.name(ch)
    except ValueError:
        return "other"
    for s in ("LATIN", "CYRILLIC", "GREEK", "ARMENIAN", "HEBREW", "ARABIC", "CJK", "HIRAGANA", "KATAKANA", "HANGUL"):
        if name.startswith(s):
            return s.lower()
    if "FULLWIDTH" in name:
        return "fullwidth"
    return "other" if ch.isalpha() else ""


def skeleton(text: str) -> str:
    """Forme « squelette » : remplace les caractères trompeurs par leur sosie latin (inspiré d'Unicode TR39)."""
    rules = load_rules()
    conf = rules["confusables"]
    out = []
    for ch in unicodedata.normalize("NFKC", text.lower()):
        out.append(conf.get(ch, ch))
    s = "".join(out)
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    for multi, single in rules["multi_char_confusables"].items():
        s = s.replace(multi, single)
    return s


def decode_host(host: str) -> str:
    labels = []
    for label in host.split("."):
        if label.startswith("xn--"):
            try:
                labels.append(label.encode("ascii").decode("idna"))
                continue
            except (UnicodeError, ValueError):
                pass
        labels.append(label)
    return ".".join(labels)


def registered_domain(host: str) -> tuple[str, str]:
    """Retourne (domaine enregistré, suffixe). Approximation sans liste publique complète des suffixes."""
    labels = [l for l in host.split(".") if l]
    if len(labels) < 2:
        return host, ""
    suffixes = load_rules()["multi_part_suffixes"]
    best = labels[-1]
    for suf in suffixes:
        if host == suf:
            continue
        if host.endswith("." + suf) and suf.count(".") + 1 > best.count(".") + 1:
            best = suf
    n = best.count(".") + 1
    if len(labels) <= n:
        return host, best
    return ".".join(labels[-(n + 1):]), best


@lru_cache(maxsize=1)
def brand_index() -> list[tuple[str, str, str, tuple]]:
    """Liste (marque, libellé de domaine, squelette du libellé, domaines officiels)."""
    out = []
    for brand, domains in load_rules()["protected_brands"].items():
        names = {brand}
        for d in domains:
            names.add(d.split(".")[0])
        for n in sorted(names):
            out.append((brand, n, skeleton(n), tuple(domains)))
    return out


def is_official(host: str, domains: tuple) -> bool:
    return any(host == d or host.endswith("." + d) for d in domains)


def official_brand(host: str) -> str:
    for brand, domains in load_rules()["protected_brands"].items():
        if is_official(host, tuple(domains)):
            return brand
    return ""


# ---------------------------------------------------------------- liens

URL_RE = re.compile(
    r"""(?ix)
    (?<![@\w])
    (?:
      (?:https?|hxxps?|data|javascript):(?://)?[^\s<>"'`]+
      |
      www\.[^\s<>"'`]+
      |
      (?:[a-z0-9¡-￿](?:[a-z0-9¡-￿-]{0,61}[a-z0-9¡-￿])?\.)+
      (?:[a-z]{2,12}|xn--[a-z0-9-]{2,30})
      (?::\d{2,5})?
      (?:/[^\s<>"'`]*)?
    )
    """
)
TRAILING = ".,;:!?)»”'\"]"


def extract_urls(text: str) -> list[str]:
    found, seen = [], set()
    for m in URL_RE.finditer(text[:MAX_INPUT]):
        u = m.group(0).rstrip(TRAILING)
        if not u or u.lower() in seen:
            continue
        # ignorer les mots comme « M.Dupont » ou « etc.fr » sans point dans le nom de domaine réel
        if "://" not in u and not u.lower().startswith("www.") and u.count(".") == 1 and "/" not in u:
            tld = u.rsplit(".", 1)[1].lower()
            if len(tld) > 6 and not tld.startswith("xn--"):
                continue
        seen.add(u.lower())
        found.append(u)
    return found[:25]


def _add(rep: UrlReport, code: str, fr: str, en: str, detail: str = "", mult: float = 1.0) -> None:
    w = round(load_rules()["weights"][code] * mult)
    rep.findings.append(Finding(code, w, fr, en, detail))


def analyze_url(raw: str) -> UrlReport:
    rules = load_rules()
    raw = raw.strip()[:2048]
    rep = UrlReport(url=raw)
    low = raw.lower()

    if low.startswith(("data:", "javascript:")):
        _add(rep, "data_or_js_scheme", "Lien qui exécute du code ou contient un fichier caché", "Link that runs code or hides a file")
        return _finish(rep)

    text = raw
    if low.startswith(("hxxp://", "hxxps://")):
        text = "http" + raw[4:]
    explicit_scheme = "://" in text[:12]
    if not explicit_scheme:
        text = "http://" + text
    try:
        parts = urlsplit(text)
    except ValueError:
        _add(rep, "encoded_chars", "Lien mal formé", "Malformed link")
        return _finish(rep)

    netloc = parts.netloc
    if "@" in netloc:
        userinfo, _, netloc = netloc.rpartition("@")
        _add(rep, "userinfo_at", "Le vrai site est après le « @ » : le début du lien est un leurre",
             "The real site comes after the « @ »: the start of the link is a decoy", userinfo[:60])
        ui = skeleton(unquote(userinfo))
        for brand, label, sl, domains in brand_index():
            if len(label) >= 4 and (sl in re.split(r"[.\-_:]", ui) or any(skeleton(d) in ui for d in domains)):
                rep.impersonates = brand
                _add(rep, "brand_in_subdomain", f"Affiche « {label} » avant le « @ » pour imiter le site officiel",
                     f"Shows « {label} » before the « @ » to imitate the official site", userinfo[:60])
                break
    host = netloc
    port = ""
    if host.startswith("["):
        host, _, rest = host[1:].partition("]")
        port = rest.lstrip(":")
    elif host.count(":") == 1:
        host, port = host.split(":")
    host = unquote(host).strip(".").lower()
    if "%" in netloc:
        _add(rep, "encoded_chars", "Nom de domaine encodé pour le cacher", "Domain name encoded to hide it")

    decoded = decode_host(host)
    rep.host = decoded
    if parts.scheme == "http" and explicit_scheme:
        _add(rep, "no_https", "Connexion non chiffrée (http)", "Unencrypted connection (http)")
    if port and port not in ("80", "443"):
        _add(rep, "nonstandard_port", "Port inhabituel", "Unusual port", port)

    # Adresse IP à la place d'un nom
    ip_like = host
    if re.fullmatch(r"\d{8,10}", host) or re.fullmatch(r"0x[0-9a-f]{6,8}", host):
        n = int(host, 0)
        ip_like = str(ipaddress.IPv4Address(n)) if n < 2**32 else ""
    try:
        ipaddress.ip_address(ip_like)
        _add(rep, "ip_host", "Adresse IP au lieu d'un nom de site", "IP address instead of a site name", ip_like)
        rep.registered_domain = ip_like
        return _finish(rep, parts)
    except ValueError:
        pass

    if "xn--" in host:
        _add(rep, "punycode", "Nom de domaine international (punycode) : lettres possiblement trompeuses",
             "Internationalised (punycode) domain: letters may be deceptive", f"{host} → {decoded}")
    for label in decoded.split("."):
        scripts = {script_of(c) for c in label} - {""}
        if len(scripts) > 1:
            _add(rep, "mixed_script", "Mélange d'alphabets dans un même nom (ex. latin + cyrillique)",
                 "Mixed alphabets in one name (e.g. Latin + Cyrillic)", f"{label}: {', '.join(sorted(scripts))}")
            break

    reg, suffix = registered_domain(decoded)
    rep.registered_domain = reg
    name = reg[: -(len(suffix) + 1)] if suffix and reg.endswith("." + suffix) else reg.split(".")[0]
    rep.skeleton = skeleton(name)
    sub = decoded[: -len(reg)].rstrip(".") if decoded.endswith(reg) else ""

    tld = decoded.rsplit(".", 1)[-1]
    if tld in rules["risky_tlds"]:
        _add(rep, "risky_tld", "Extension de domaine très utilisée par les arnaques", "Domain extension often used by scams", "." + tld)
    if reg in rules["shorteners"] or decoded in rules["shorteners"]:
        _add(rep, "shortener", "Lien raccourci : la vraie destination est cachée", "Shortened link: the real destination is hidden", reg)
    if any(decoded.endswith("." + s) for s in rules["free_hosting_suffixes"]):
        _add(rep, "free_hosting", "Hébergement gratuit : n'importe qui peut y créer une page", "Free hosting: anyone can create a page there", suffix)
    if sub and sub.count(".") >= 3:
        _add(rep, "many_subdomains", "Trop de sous-domaines (nom réel noyé)", "Too many subdomains (real name buried)", sub)
    if name.count("-") >= 3:
        _add(rep, "many_hyphens", "Nom de domaine à rallonge avec beaucoup de tirets", "Long domain name with many hyphens", name)

    # Usurpation de marque
    official = official_brand(decoded)
    if not official and not rep.impersonates:
        _brand_checks(rep, name, sub, parts)

    return _finish(rep, parts)


def _brand_checks(rep: UrlReport, name: str, sub: str, parts) -> None:
    sk = skeleton(name)
    tokens = [t for t in re.split(r"[-_.]", sk) if t]
    common = set(load_rules()["common_word_brands"])
    host_sk = skeleton(rep.host)
    for brand, domains in load_rules()["protected_brands"].items():
        for d in domains:
            if re.search(rf"(^|\.){re.escape(skeleton(d))}[-.]", host_sk):
                rep.impersonates = brand
                _add(rep, "brand_in_subdomain", f"« {d} » collé au début pour tromper : le vrai site est {rep.registered_domain}",
                     f"« {d} » glued at the start to fool you: the real site is {rep.registered_domain}", rep.host)
                return
    hit = None
    for brand, label, sl, domains in brand_index():
        if len(label) < 3:
            continue
        if name == label:
            hit = ("brand_other_tld", brand, label, domains, 1.0)  # même nom, autre extension (ex. paypal.xyz)
            break
        if sk == sl:
            hit = ("confusable_brand", brand, label, domains, 1.0)
            break
        if label in common:
            continue
        lim = 2 if len(label) >= 9 else 1 if len(label) >= 6 else 0
        if lim and any(t != sl and damerau_levenshtein(t, sl) <= lim for t in {sk, *tokens}):
            hit = hit or ("typosquat", brand, label, domains, 1.0)
        if len(label) >= 4 and sl in tokens:
            hit = hit or ("brand_in_domain", brand, label, domains, 1.0)
        elif len(label) >= 6 and sl in sk:
            hit = hit or ("brand_in_domain", brand, label, domains, 0.6)
    if hit:
        code, brand, label, domains, mult = hit
        rep.impersonates = brand
        official = ", ".join(domains)
        if code == "confusable_brand":
            _add(rep, code, f"Imite « {label} » avec des caractères sosies", f"Mimics « {label} » with look-alike characters",
                 f"officiel : {official}")
        elif code == "typosquat":
            _add(rep, code, f"Ressemble à « {label} » à une lettre près : ce n'est pas le site officiel",
                 f"Looks like « {label} » with a letter changed: not the official site", f"officiel : {official}")
        elif code == "brand_other_tld":
            _add(rep, code, f"Même nom que « {label} » mais autre extension : vérifiez que c'est bien l'officiel",
                 f"Same name as « {label} » but another extension: check it is really official", f"officiel : {official}")
        else:
            _add(rep, code, f"Contient le nom « {label} » sans être le domaine officiel : vérifiez à qui il appartient",
                 f"Contains the name « {label} » without being the official domain: check who owns it",
                 f"officiel : {official}", mult=mult)
        return
    sub_sk = skeleton(sub)
    path_sk = skeleton(unquote(parts.path + "?" + parts.query))
    for brand, label, sl, domains in brand_index():
        if len(label) < 4:
            continue
        if sub and ((label not in common and sl in re.split(r"[.\-_]", sub_sk)) or any(skeleton(d) in sub_sk for d in domains)):
            rep.impersonates = brand
            _add(rep, "brand_in_subdomain", f"« {label} » placé au début pour tromper : le vrai site est {rep.registered_domain}",
                 f"« {label} » placed first to fool you: the real site is {rep.registered_domain}", sub)
            return
    for brand, label, sl, domains in brand_index():
        if len(label) >= 5 and label not in common and re.search(rf"(?<![a-z]){re.escape(sl)}(?![a-z])", path_sk):
            rep.impersonates = rep.impersonates or brand
            _add(rep, "brand_in_path", f"Le nom « {label} » apparaît dans le chemin d'un site étranger à la marque",
                 f"The name « {label} » appears in the path of a site unrelated to the brand")
            return


def _finish(rep: UrlReport, parts=None) -> UrlReport:
    rules = load_rules()
    if parts is not None:
        path = unquote(parts.path + "?" + parts.query).lower()
        hay = rep.host + " " + path
        lures = [w for w in rules["lure_words"] if re.search(rf"(?<![a-z]){re.escape(w)}(?![a-z])", hay)]
        if lures:
            _add(rep, "lure_words", "Mots-appâts (connexion, vérifier, compte…)", "Bait words (login, verify, account…)",
                 ", ".join(lures[:5]), mult=min(len(lures), 3) / 1.5 if len(lures) > 1 else 1)
        if len(rep.url) > 120:
            _add(rep, "long_url", "Lien anormalement long", "Unusually long link", f"{len(rep.url)} caractères")
        if len(re.findall(r"%[0-9a-f]{2}", (parts.path + parts.query).lower())) >= 4:
            _add(rep, "encoded_chars", "Beaucoup de caractères encodés", "Many encoded characters")
        if any(re.match(r"(https?:|//|www\.)", unquote(v).lower()) for _, v in parse_qsl(parts.query, keep_blank_values=True)):
            _add(rep, "embedded_url", "Redirige vers un autre site caché dans le lien", "Redirects to another site hidden in the link")
        if re.search(r"\.(pdf|docx?|xlsx?|jpg|png|txt)\.(exe|scr|bat|cmd|js|vbs|apk|msi|dmg|zip|iso)$", parts.path.lower()) \
                or re.search(r"\.(exe|scr|apk|msi|bat|vbs|iso)$", parts.path.lower()):
            _add(rep, "double_extension", "Télécharge un programme déguisé", "Downloads a disguised program", parts.path.rsplit("/", 1)[-1])
    rep.score = min(100, sum(f.weight for f in rep.findings))
    rep.level = level_for(rep.score)
    return rep


# ---------------------------------------------------------------- messages

@lru_cache(maxsize=1)
def _compiled_signals():
    out = []
    for code, sig in load_rules()["message_signals"].items():
        rx = re.compile("|".join(f"(?:{p})" for p in sig["patterns"]), re.IGNORECASE)
        out.append((code, sig, rx))
    return out


def analyze_message(text: str) -> MessageReport:
    text = (text or "")[:MAX_INPUT]
    rep = MessageReport(text_length=len(text))
    norm = unicodedata.normalize("NFKC", text)
    for code, sig, rx in _compiled_signals():
        hits = sorted({m.group(0).strip() for m in rx.finditer(norm)})
        if hits:
            rep.signals.append(Finding(code, sig["weight"], sig["label_fr"], sig["label_en"], ", ".join(hits[:4])))
    rep.urls = [analyze_url(u) for u in extract_urls(norm)]

    url_max = max((u.score for u in rep.urls), default=0)
    sig_sum = sum(s.weight for s in rep.signals)
    codes = {s.code for s in rep.signals}
    bonus = 0
    if codes & {"credentials", "payment"} and (codes & {"urgency", "authority", "account_problem", "too_good", "wrong_number", "family_impersonation", "bank_change"} or url_max >= 25):
        bonus = load_rules()["bonus_combo"]  # combinaison typique d'une arnaque : pression + demande sensible
    rep.score = min(100, url_max + sig_sum + bonus)
    rep.level = level_for(rep.score)
    rep.advice_fr, rep.advice_en = _advice(rep, codes)
    return rep


def _advice(rep: MessageReport, codes: set) -> tuple[list, list]:
    fr, en = [], []
    if rep.level == "faible":
        fr.append("Aucun signal fort détecté. Cela ne prouve pas que le message est sûr : restez attentif.")
        en.append("No strong signal detected. This does not prove the message is safe: stay alert.")
    else:
        fr.append("Ne cliquez pas sur les liens et ne répondez pas directement au message.")
        en.append("Do not click the links and do not reply directly to the message.")
    if "credentials" in codes:
        fr.append("Ne communiquez jamais un mot de passe, un NIP ou un code reçu par SMS : aucune entreprise sérieuse ne le demande.")
        en.append("Never share a password, PIN or SMS code: no legitimate company asks for it.")
    if "payment" in codes:
        fr.append("Refusez tout paiement par carte-cadeau, crypto ou transfert vers un inconnu.")
        en.append("Refuse any payment by gift card, crypto or transfer to a stranger.")
    imp = sorted({u.impersonates for u in rep.urls if u.impersonates})
    if imp or "authority" in codes:
        fr.append("Contactez l'organisation par son site ou son numéro officiel, tapés vous-même, jamais ceux du message.")
        en.append("Contact the organisation through its official site or number, typed yourself, never those in the message.")
    if rep.level == "danger":
        fr.append("Signalez-le au Centre antifraude du Canada (antifraudcentre-centreantifraude.ca) puis supprimez-le.")
        en.append("Report it to the Canadian Anti-Fraud Centre (antifraudcentre-centreantifraude.ca), then delete it.")
    return fr, en
