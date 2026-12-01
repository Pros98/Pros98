/* P.A Sentinelle — moteur JavaScript (port fidèle de pa_sentinelle/engine.py).
   Mêmes règles (rules.json), mêmes cas de test : la parité est vérifiée automatiquement.
   © 2026 Prosper — P.A Nation. Licence MIT. */
"use strict";
const Sentinelle = (function () {
  const R = /*RULES*/ null;
  const MAX_INPUT = 20000;

  const cp = (s) => Array.from(s);
  const lvl = (score) => score >= R.thresholds.danger ? "danger" : score >= R.thresholds.caution ? "prudence" : "faible";
  const roundEven = (x) => { const f = Math.floor(x), d = x - f; if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1; return Math.round(x); };
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function damerau(a, b) {
    a = cp(a); b = cp(b);
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 3) return 99;
    const d = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) d[i][0] = i;
    for (let j = 0; j <= lb; j++) d[0][j] = j;
    for (let i = 1; i <= la; i++) for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[la][lb];
  }

  function scriptOf(ch) {
    if (ch.charCodeAt(0) < 128 && ch.length === 1) return /[A-Za-z]/.test(ch) ? "latin" : "";
    if (/[＀-￯]/.test(ch)) return /\p{L}/u.test(ch) ? "fullwidth" : "";
    const S = [["latin", /\p{Script=Latin}/u], ["cyrillic", /\p{Script=Cyrillic}/u], ["greek", /\p{Script=Greek}/u], ["armenian", /\p{Script=Armenian}/u],
      ["hebrew", /\p{Script=Hebrew}/u], ["arabic", /\p{Script=Arabic}/u], ["cjk", /\p{Script=Han}/u], ["hiragana", /\p{Script=Hiragana}/u],
      ["katakana", /\p{Script=Katakana}/u], ["hangul", /\p{Script=Hangul}/u]];
    for (const [n, rx] of S) if (rx.test(ch)) return n;
    return /\p{L}/u.test(ch) ? "other" : "";
  }

  const skCache = new Map();
  function skeleton(text) {
    if (skCache.has(text)) return skCache.get(text);
    let s = "";
    for (const ch of cp(text.toLowerCase().normalize("NFKC"))) s += R.confusables[ch] ?? ch;
    s = s.normalize("NFKD").replace(/\p{M}/gu, "");
    for (const [m, one] of Object.entries(R.multi_char_confusables)) s = s.split(m).join(one);
    skCache.set(text, s);
    return s;
  }

  // RFC 3492 — décodage punycode
  function punyDecode(input) {
    const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700;
    let n = 128, i = 0, bias = 72; const out = [];
    const b = input.lastIndexOf("-");
    for (let j = 0; j < (b > 0 ? b : 0); j++) { if (input.charCodeAt(j) >= 128) throw new Error("bad"); out.push(input.charCodeAt(j)); }
    const adapt = (delta, num, first) => { let k = 0; delta = first ? Math.floor(delta / damp) : delta >> 1; delta += Math.floor(delta / num);
      for (; delta > ((base - tMin) * tMax) >> 1; k += base) delta = Math.floor(delta / (base - tMin)); return Math.floor(k + (base - tMin + 1) * delta / (delta + skew)); };
    for (let idx = b > 0 ? b + 1 : 0; idx < input.length;) {
      const oldi = i;
      for (let w = 1, k = base; ; k += base) {
        if (idx >= input.length) throw new Error("bad");
        const c = input.charCodeAt(idx++);
        const digit = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : base;
        if (digit >= base) throw new Error("bad");
        i += digit * w;
        const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
        if (digit < t) break;
        w *= base - t;
      }
      bias = adapt(i - oldi, out.length + 1, oldi === 0);
      n += Math.floor(i / (out.length + 1)); i %= out.length + 1;
      out.splice(i++, 0, n);
    }
    return String.fromCodePoint(...out);
  }
  function decodeHost(host) {
    return host.split(".").map((l) => { if (l.startsWith("xn--")) { try { return punyDecode(l.slice(4)).toLowerCase(); } catch (e) { return l; } } return l; }).join(".");
  }

  function registeredDomain(host) {
    const labels = host.split(".").filter(Boolean);
    if (labels.length < 2) return [host, ""];
    let best = labels[labels.length - 1];
    for (const suf of R.multi_part_suffixes) {
      if (host === suf) continue;
      if (host.endsWith("." + suf) && suf.split(".").length > best.split(".").length) best = suf;
    }
    const n = best.split(".").length;
    if (labels.length <= n) return [host, best];
    return [labels.slice(-(n + 1)).join("."), best];
  }

  let BI = null;
  function brandIndex() {
    if (BI) return BI;
    BI = [];
    for (const [brand, domains] of Object.entries(R.protected_brands)) {
      const names = new Set([brand]);
      for (const d of domains) names.add(d.split(".")[0]);
      for (const nm of [...names].sort()) BI.push([brand, nm, skeleton(nm), domains]);
    }
    return BI;
  }
  const isOfficial = (host, domains) => domains.some((d) => host === d || host.endsWith("." + d));
  function officialBrand(host) { for (const [b, ds] of Object.entries(R.protected_brands)) if (isOfficial(host, ds)) return b; return ""; }

  function unquote(s) {
    return s.replace(/(%[0-9a-fA-F]{2})+/g, (m) => { try { return decodeURIComponent(m); } catch (e) { return m; } });
  }
  function parseQsl(q) {
    const out = [];
    for (const part of q.split("&")) { if (!part) continue; const i = part.indexOf("="); const k = i < 0 ? part : part.slice(0, i), v = i < 0 ? "" : part.slice(i + 1);
      out.push([unquote(k.replace(/\+/g, " ")), unquote(v.replace(/\+/g, " "))]); }
    return out;
  }
  function urlsplit(u) {
    const m = /^([A-Za-z][A-Za-z0-9+.-]*):(?:\/\/([^/?#]*))?([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/s.exec(u);
    if (!m) return null;
    return { scheme: m[1].toLowerCase(), netloc: m[2] ?? "", path: m[3] ?? "", query: m[4] ?? "", fragment: m[5] ?? "" };
  }
  function ipFromHost(h) {
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) { const p = h.split("."); if (p.every((x) => (x === "0" || !x.startsWith("0")) && +x <= 255)) return h; return null; }
    if (h.includes(":") && /^[0-9a-f:.]+$/i.test(h) && (h.match(/:/g) || []).length >= 2) return h;
    return null;
  }

  const URL_RE = /(?<![@\p{L}\p{N}_])(?:(?:https?|hxxps?|data|javascript):(?:\/\/)?[^\s<>"'`]+|www\.[^\s<>"'`]+|(?:[a-z0-9¡-￿](?:[a-z0-9¡-￿-]{0,61}[a-z0-9¡-￿])?\.)+(?:[a-z]{2,12}|xn--[a-z0-9-]{2,30})(?::\d{2,5})?(?:\/[^\s<>"'`]*)?)/giu;
  const TRAILING = ".,;:!?)»”'\"]";
  function extractUrls(text) {
    const found = [], seen = new Set();
    for (const m of cp(text).slice(0, MAX_INPUT).join("").matchAll(URL_RE)) {
      let u = m[0]; while (u && TRAILING.includes(u[u.length - 1])) u = u.slice(0, -1);
      if (!u || seen.has(u.toLowerCase())) continue;
      if (!u.includes("://") && !u.toLowerCase().startsWith("www.") && u.split(".").length - 1 === 1 && !u.includes("/")) {
        const tld = u.split(".").pop().toLowerCase();
        if (cp(tld).length > 6 && !tld.startsWith("xn--")) continue;
      }
      seen.add(u.toLowerCase()); found.push(u);
    }
    return found.slice(0, 25);
  }

  function add(rep, code, fr, en, detail = "", mult = 1) {
    rep.findings.push({ code, weight: roundEven(R.weights[code] * mult), fr, en, detail });
  }

  function analyzeUrl(raw) {
    raw = cp(raw.trim()).slice(0, 2048).join("");
    const rep = { url: raw, host: "", registered_domain: "", skeleton: "", impersonates: "", findings: [], score: 0, level: "faible" };
    const low = raw.toLowerCase();
    if (low.startsWith("data:") || low.startsWith("javascript:")) {
      add(rep, "data_or_js_scheme", "Lien qui exécute du code ou contient un fichier caché", "Link that runs code or hides a file");
      return finish(rep, null);
    }
    let text = raw;
    if (low.startsWith("hxxp://") || low.startsWith("hxxps://")) text = "http" + raw.slice(4);
    const explicit = text.slice(0, 12).includes("://");
    if (!explicit) text = "http://" + text;
    const parts = urlsplit(text);
    if (!parts) { add(rep, "encoded_chars", "Lien mal formé", "Malformed link"); return finish(rep, null); }
    let netloc = parts.netloc;
    if (netloc.includes("@")) {
      const at = netloc.lastIndexOf("@"), userinfo = netloc.slice(0, at); netloc = netloc.slice(at + 1);
      add(rep, "userinfo_at", "Le vrai site est après le « @ » : le début du lien est un leurre", "The real site comes after the « @ »: the start of the link is a decoy", cp(userinfo).slice(0, 60).join(""));
      const ui = skeleton(unquote(userinfo));
      for (const [brand, label, sl, domains] of brandIndex()) {
        if (cp(label).length >= 4 && (ui.split(/[.\-_:]/).includes(sl) || domains.some((d) => ui.includes(skeleton(d))))) {
          rep.impersonates = brand;
          add(rep, "brand_in_subdomain", `Affiche « ${label} » avant le « @ » pour imiter le site officiel`, `Shows « ${label} » before the « @ » to imitate the official site`, cp(userinfo).slice(0, 60).join(""));
          break;
        }
      }
    }
    let host = netloc, port = "";
    if (host.startsWith("[")) { const k = host.indexOf("]"); const rest = k >= 0 ? host.slice(k + 1) : ""; host = k >= 0 ? host.slice(1, k) : host.slice(1); port = rest.replace(/^:+/, ""); }
    else if ((host.match(/:/g) || []).length === 1) [host, port] = host.split(":");
    host = unquote(host).replace(/^\.+|\.+$/g, "").toLowerCase();
    if (netloc.includes("%")) add(rep, "encoded_chars", "Nom de domaine encodé pour le cacher", "Domain name encoded to hide it");
    const decoded = decodeHost(host);
    rep.host = decoded;
    if (parts.scheme === "http" && explicit) add(rep, "no_https", "Connexion non chiffrée (http)", "Unencrypted connection (http)");
    if (port && port !== "80" && port !== "443") add(rep, "nonstandard_port", "Port inhabituel", "Unusual port", port);

    let ipLike = host;
    if (/^\d{8,10}$/.test(host) || /^0x[0-9a-f]{6,8}$/.test(host)) {
      const v = BigInt(host);
      ipLike = v < 2n ** 32n ? [24n, 16n, 8n, 0n].map((s) => String((v >> s) & 255n)).join(".") : "";
    }
    const ip = ipFromHost(ipLike);
    if (ip) {
      add(rep, "ip_host", "Adresse IP au lieu d'un nom de site", "IP address instead of a site name", ip);
      rep.registered_domain = ip;
      return finish(rep, parts);
    }
    if (host.includes("xn--")) add(rep, "punycode", "Nom de domaine international (punycode) : lettres possiblement trompeuses", "Internationalised (punycode) domain: letters may be deceptive", `${host} → ${decoded}`);
    for (const label of decoded.split(".")) {
      const sc = new Set(cp(label).map(scriptOf)); sc.delete("");
      if (sc.size > 1) { add(rep, "mixed_script", "Mélange d'alphabets dans un même nom (ex. latin + cyrillique)", "Mixed alphabets in one name (e.g. Latin + Cyrillic)", `${label}: ${[...sc].sort().join(", ")}`); break; }
    }
    const [reg, suffix] = registeredDomain(decoded);
    rep.registered_domain = reg;
    const name = suffix && reg.endsWith("." + suffix) ? reg.slice(0, -(suffix.length + 1)) : reg.split(".")[0];
    rep.skeleton = skeleton(name);
    const sub = decoded.endsWith(reg) ? decoded.slice(0, decoded.length - reg.length).replace(/\.+$/, "") : "";
    const tld = decoded.split(".").pop();
    if (R.risky_tlds.includes(tld)) add(rep, "risky_tld", "Extension de domaine très utilisée par les arnaques", "Domain extension often used by scams", "." + tld);
    if (R.shorteners.includes(reg) || R.shorteners.includes(decoded)) add(rep, "shortener", "Lien raccourci : la vraie destination est cachée", "Shortened link: the real destination is hidden", reg);
    if (R.free_hosting_suffixes.some((s) => decoded.endsWith("." + s))) add(rep, "free_hosting", "Hébergement gratuit : n'importe qui peut y créer une page", "Free hosting: anyone can create a page there", suffix);
    if (sub && (sub.match(/\./g) || []).length >= 3) add(rep, "many_subdomains", "Trop de sous-domaines (nom réel noyé)", "Too many subdomains (real name buried)", sub);
    if ((name.match(/-/g) || []).length >= 3) add(rep, "many_hyphens", "Nom de domaine à rallonge avec beaucoup de tirets", "Long domain name with many hyphens", name);
    if (!officialBrand(decoded) && !rep.impersonates) brandChecks(rep, name, sub, parts);
    return finish(rep, parts);
  }

  function brandChecks(rep, name, sub, parts) {
    const sk = skeleton(name);
    const tokens = sk.split(/[-_.]/).filter(Boolean);
    const common = new Set(R.common_word_brands);
    const hostSk = skeleton(rep.host);
    for (const [brand, domains] of Object.entries(R.protected_brands)) for (const d of domains) {
      if (new RegExp(`(^|\\.)${esc(skeleton(d))}[-.]`, "u").test(hostSk)) {
        rep.impersonates = brand;
        add(rep, "brand_in_subdomain", `« ${d} » collé au début pour tromper : le vrai site est ${rep.registered_domain}`, `« ${d} » glued at the start to fool you: the real site is ${rep.registered_domain}`, rep.host);
        return;
      }
    }
    let hit = null;
    for (const [brand, label, sl, domains] of brandIndex()) {
      const L = cp(label).length;
      if (L < 3) continue;
      if (name === label) { hit = ["brand_other_tld", brand, label, domains, 1]; break; }
      if (sk === sl) { hit = ["confusable_brand", brand, label, domains, 1]; break; }
      if (common.has(label)) continue;
      const lim = L >= 9 ? 2 : L >= 6 ? 1 : 0;
      if (lim && [sk, ...tokens].some((t) => t !== sl && damerau(t, sl) <= lim)) hit = hit || ["typosquat", brand, label, domains, 1];
      if (L >= 4 && tokens.includes(sl)) hit = hit || ["brand_in_domain", brand, label, domains, 1];
      else if (L >= 6 && sk.includes(sl)) hit = hit || ["brand_in_domain", brand, label, domains, 0.6];
    }
    if (hit) {
      const [code, brand, label, domains, mult] = hit;
      rep.impersonates = brand;
      const off = domains.join(", ");
      if (code === "confusable_brand") add(rep, code, `Imite « ${label} » avec des caractères sosies`, `Mimics « ${label} » with look-alike characters`, `officiel : ${off}`);
      else if (code === "typosquat") add(rep, code, `Ressemble à « ${label} » à une lettre près : ce n'est pas le site officiel`, `Looks like « ${label} » with a letter changed: not the official site`, `officiel : ${off}`);
      else if (code === "brand_other_tld") add(rep, code, `Même nom que « ${label} » mais autre extension : vérifiez que c'est bien l'officiel`, `Same name as « ${label} » but another extension: check it is really official`, `officiel : ${off}`);
      else add(rep, code, `Contient le nom « ${label} » sans être le domaine officiel : vérifiez à qui il appartient`, `Contains the name « ${label} » without being the official domain: check who owns it`, `officiel : ${off}`, mult);
      return;
    }
    const subSk = skeleton(sub);
    const pathSk = skeleton(unquote(parts.path + "?" + parts.query));
    for (const [brand, label, sl, domains] of brandIndex()) {
      if (cp(label).length < 4) continue;
      if (sub && ((!common.has(label) && subSk.split(/[.\-_]/).includes(sl)) || domains.some((d) => subSk.includes(skeleton(d))))) {
        rep.impersonates = brand;
        add(rep, "brand_in_subdomain", `« ${label} » placé au début pour tromper : le vrai site est ${rep.registered_domain}`, `« ${label} » placed first to fool you: the real site is ${rep.registered_domain}`, sub);
        return;
      }
    }
    for (const [brand, label, sl] of brandIndex()) {
      if (cp(label).length >= 5 && !common.has(label) && new RegExp(`(?<![a-z])${esc(sl)}(?![a-z])`, "u").test(pathSk)) {
        rep.impersonates = rep.impersonates || brand;
        add(rep, "brand_in_path", `Le nom « ${label} » apparaît dans le chemin d'un site étranger à la marque`, `The name « ${label} » appears in the path of a site unrelated to the brand`);
        return;
      }
    }
  }

  function finish(rep, parts) {
    if (parts) {
      const path = unquote(parts.path + "?" + parts.query).toLowerCase();
      const hay = rep.host + " " + path;
      const lures = R.lure_words.filter((w) => new RegExp(`(?<![a-z])${esc(w)}(?![a-z])`, "u").test(hay));
      if (lures.length) add(rep, "lure_words", "Mots-appâts (connexion, vérifier, compte…)", "Bait words (login, verify, account…)", lures.slice(0, 5).join(", "), lures.length > 1 ? Math.min(lures.length, 3) / 1.5 : 1);
      if (cp(rep.url).length > 120) add(rep, "long_url", "Lien anormalement long", "Unusually long link", `${cp(rep.url).length} caractères`);
      if (((parts.path + parts.query).toLowerCase().match(/%[0-9a-f]{2}/g) || []).length >= 4) add(rep, "encoded_chars", "Beaucoup de caractères encodés", "Many encoded characters");
      if (parseQsl(parts.query).some(([, v]) => /^(https?:|\/\/|www\.)/.test(unquote(v).toLowerCase()))) add(rep, "embedded_url", "Redirige vers un autre site caché dans le lien", "Redirects to another site hidden in the link");
      const p = parts.path.toLowerCase();
      if (/\.(pdf|docx?|xlsx?|jpg|png|txt)\.(exe|scr|bat|cmd|js|vbs|apk|msi|dmg|zip|iso)$/.test(p) || /\.(exe|scr|apk|msi|bat|vbs|iso)$/.test(p))
        add(rep, "double_extension", "Télécharge un programme déguisé", "Downloads a disguised program", parts.path.split("/").pop());
    }
    rep.score = Math.min(100, rep.findings.reduce((a, f) => a + f.weight, 0));
    rep.level = lvl(rep.score);
    return rep;
  }

  let SIG = null;
  function signals() {
    if (SIG) return SIG;
    SIG = Object.entries(R.message_signals).map(([code, s]) => [code, s, new RegExp(s.patterns.map((p) => `(?:${p})`).join("|"), "giu")]);
    return SIG;
  }

  function analyzeMessage(text) {
    text = cp(text || "").slice(0, MAX_INPUT).join("");
    const rep = { text_length: cp(text).length, urls: [], signals: [], score: 0, level: "faible", advice_fr: [], advice_en: [] };
    const norm = text.normalize("NFKC");
    for (const [code, s, rx] of signals()) {
      rx.lastIndex = 0;
      const hits = [...new Set([...norm.matchAll(rx)].map((m) => m[0].trim()))].sort();
      if (hits.length) rep.signals.push({ code, weight: s.weight, fr: s.label_fr, en: s.label_en, detail: hits.slice(0, 4).join(", ") });
    }
    rep.urls = extractUrls(norm).map(analyzeUrl);
    const urlMax = Math.max(0, ...rep.urls.map((u) => u.score));
    const sum = rep.signals.reduce((a, s) => a + s.weight, 0);
    const codes = new Set(rep.signals.map((s) => s.code));
    const sens = codes.has("credentials") || codes.has("payment");
    const ctx = ["urgency", "authority", "account_problem", "too_good", "wrong_number", "family_impersonation", "bank_change"].some((c) => codes.has(c));
    const bonus = sens && (ctx || urlMax >= 25) ? R.bonus_combo : 0;
    rep.score = Math.min(100, urlMax + sum + bonus);
    rep.level = lvl(rep.score);
    advice(rep, codes);
    return rep;
  }

  function advice(rep, codes) {
    const fr = rep.advice_fr, en = rep.advice_en;
    if (rep.level === "faible") { fr.push("Aucun signal fort détecté. Cela ne prouve pas que le message est sûr : restez attentif."); en.push("No strong signal detected. This does not prove the message is safe: stay alert."); }
    else { fr.push("Ne cliquez pas sur les liens et ne répondez pas directement au message."); en.push("Do not click the links and do not reply directly to the message."); }
    if (codes.has("credentials")) { fr.push("Ne communiquez jamais un mot de passe, un NIP ou un code reçu par SMS : aucune entreprise sérieuse ne le demande."); en.push("Never share a password, PIN or SMS code: no legitimate company asks for it."); }
    if (codes.has("payment")) { fr.push("Refusez tout paiement par carte-cadeau, crypto ou transfert vers un inconnu."); en.push("Refuse any payment by gift card, crypto or transfer to a stranger."); }
    if (rep.urls.some((u) => u.impersonates) || codes.has("authority")) { fr.push("Contactez l'organisation par son site ou son numéro officiel, tapés vous-même, jamais ceux du message."); en.push("Contact the organisation through its official site or number, typed yourself, never those in the message."); }
    if (rep.level === "danger") { fr.push("Signalez-le au Centre antifraude du Canada (antifraudcentre-centreantifraude.ca) puis supprimez-le."); en.push("Report it to the Canadian Anti-Fraud Centre (antifraudcentre-centreantifraude.ca), then delete it."); }
  }

  return { analyzeUrl, analyzeMessage, extractUrls, skeleton, version: R.version };
})();
if (typeof module !== "undefined") module.exports = Sentinelle;
