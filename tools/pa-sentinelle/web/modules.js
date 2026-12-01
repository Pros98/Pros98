/* P.A Sentinelle — modules complémentaires (téléphone, entreprise, situations, contre-vérification).
   100 % local : aucune requête réseau. Les liens « contre-vérifier » ne s'ouvrent que si l'utilisateur clique. */
var SentinelleX = (function () {
  "use strict";
  var LEVEL = function (s) { return s >= 55 ? "danger" : s >= 25 ? "prudence" : "faible"; };
  var cap = function (s) { return Math.max(0, Math.min(100, Math.round(s))); };

  /* ---------- Moteur « numéro de téléphone » ---------- */
  var CC = {
    "1": ["Canada / États-Unis", "Canada / United States"], "225": ["Côte d'Ivoire", "Côte d'Ivoire"], "33": ["France", "France"],
    "32": ["Belgique", "Belgium"], "41": ["Suisse", "Switzerland"], "44": ["Royaume-Uni", "United Kingdom"], "49": ["Allemagne", "Germany"],
    "39": ["Italie", "Italy"], "34": ["Espagne", "Spain"], "221": ["Sénégal", "Senegal"], "223": ["Mali", "Mali"], "224": ["Guinée", "Guinea"],
    "226": ["Burkina Faso", "Burkina Faso"], "227": ["Niger", "Niger"], "228": ["Togo", "Togo"], "229": ["Bénin", "Benin"],
    "231": ["Libéria", "Liberia"], "233": ["Ghana", "Ghana"], "234": ["Nigeria", "Nigeria"], "237": ["Cameroun", "Cameroon"],
    "241": ["Gabon", "Gabon"], "242": ["Congo", "Congo"], "243": ["RD Congo", "DR Congo"], "212": ["Maroc", "Morocco"],
    "213": ["Algérie", "Algeria"], "216": ["Tunisie", "Tunisia"], "971": ["Émirats arabes unis", "United Arab Emirates"],
    "86": ["Chine", "China"], "91": ["Inde", "India"], "7": ["Russie / Kazakhstan", "Russia / Kazakhstan"], "55": ["Brésil", "Brazil"]
  };
  var TOLLFREE = ["800", "833", "844", "855", "866", "877", "888"];
  function splitCC(d) { for (var n = 3; n >= 1; n--) { var c = d.slice(0, n); if (CC[c]) return c; } return ""; }
  function analyzePhone(raw, ctx, home) {
    ctx = ctx || {}; home = home || "1";
    var s = String(raw || "").trim().slice(0, 40), f = [], score = 0;
    var add = function (w, fr, en, det) { score += w; f.push({ weight: w, fr: fr, en: en, detail: det || "" }); };
    var intl = /^(\+|00)/.test(s), d = s.replace(/\D/g, "");
    if (intl && s.indexOf("00") === 0) d = d.slice(2);
    var r = { input: s, digits: d, cc: "", country: ["", ""], kind: "", findings: f };
    if (!d) return null;
    if (!intl && d.length <= 6) { r.kind = "short"; add(0, "Code court (service SMS) : utilisé par de vrais services, mais aussi par des abonnements payants.", "Short code (SMS service): used by real services, but also by paid subscriptions.", d); }
    else if (!intl && d.length === 10 && d[0] === "0") { r.cc = "225"; }
    else if (!intl && (d.length === 10 || (d.length === 11 && d[0] === "1"))) { r.cc = "1"; if (d.length === 11) d = d.slice(1); r.digits = d; }
    else if (intl) { r.cc = splitCC(d); if (r.cc) d = d.slice(r.cc.length); r.digits = d; }
    else { add(15, "Format de numéro inhabituel.", "Unusual number format.", s); }
    if (r.cc) r.country = CC[r.cc];
    if (r.cc === "1") {
      var area = d.slice(0, 3);
      if (d.length !== 10) add(25, "Longueur incorrecte pour un numéro canadien ou américain (10 chiffres attendus).", "Wrong length for a Canadian or US number (10 digits expected).", d);
      else if (area[0] === "0" || area[0] === "1") add(30, "Indicatif régional impossible : numéro probablement faux ou falsifié.", "Impossible area code: number likely fake or spoofed.", area);
      if (area === "900") add(60, "Numéro surtaxé (900) : chaque minute peut coûter très cher.", "Premium-rate number (900): every minute can be very expensive.", area);
      if (TOLLFREE.indexOf(area) >= 0) { r.kind = "tollfree"; add(0, "Numéro sans frais : utilisé par de vraies entreprises, mais facile à usurper.", "Toll-free number: used by real businesses, but easy to spoof.", area); }
    } else if (r.cc === "225") {
      var p2 = d.slice(0, 2), ops = { "01": "Moov Africa (mobile)", "05": "MTN (mobile)", "07": "Orange (mobile)", "21": "Moov Africa (fixe)", "25": "MTN (fixe)", "27": "Orange (fixe)" };
      if (d.length !== 10) add(20, "Les numéros ivoiriens ont 10 chiffres depuis 2021.", "Ivorian numbers have 10 digits since 2021.", d);
      else if (ops[p2]) r.kind = ops[p2] + " · indice (portabilité possible)";
      else add(15, "Préfixe ivoirien inhabituel.", "Unusual Ivorian prefix.", p2);
    } else if (intl && !r.cc) add(15, "Indicatif de pays inconnu de Sentinelle : vérifiez son origine.", "Country code unknown to Sentinelle: check where it comes from.", d.slice(0, 4));
    if (r.cc && r.cc !== home) add(15, "Numéro étranger : soyez prudent s'il prétend être une entreprise ou une administration d'ici.", "Foreign number: be careful if it claims to be a local business or government office.", r.country[0]);
    if (ctx.callback) add(20, "On vous demande de rappeler : les rappels vers l'étranger ou les numéros surtaxés coûtent cher.", "You are asked to call back: calls to foreign or premium numbers are expensive.");
    if (ctx.bank) add(25, "Se présente comme votre banque ou une administration : raccrochez et rappelez le numéro officiel.", "Claims to be your bank or a government office: hang up and call the official number.");
    if (ctx.code) add(40, "Demande un code reçu par SMS : aucune vraie organisation ne le demande.", "Asks for a code received by SMS: no real organisation asks for it.");
    if (ctx.money) add(35, "Demande un paiement (carte-cadeau, crypto, transfert) : signe classique d'arnaque.", "Asks for payment (gift card, crypto, transfer): classic scam sign.");
    if (ctx.missed) add(15, "Appel manqué d'un numéro inconnu : ne rappelez pas sans vérifier.", "Missed call from an unknown number: don't call back without checking.");
    r.score = cap(score); r.level = LEVEL(r.score);
    r.pretty = (r.cc ? "+" + r.cc + " " : "") + (r.cc === "1" && r.digits.length === 10 ? r.digits.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3") : r.cc === "225" && r.digits.length === 10 ? r.digits.replace(/(\d{2})(?=\d)/g, "$1 ") : r.digits);
    return r;
  }

  /* ---------- Moteur « entreprise / fournisseur » ---------- */
  var FREE = ["gmail.com", "googlemail.com", "yahoo.com", "yahoo.fr", "yahoo.ca", "hotmail.com", "hotmail.fr", "outlook.com", "outlook.fr", "live.com", "live.fr", "msn.com", "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "gmx.fr", "mail.com", "yandex.com", "zoho.com"];
  var FLAGS = {
    bank: [35, "Demande de changer les coordonnées bancaires ou de payer sur un nouveau compte", "Asks to change bank details or pay into a new account"],
    urgent: [15, "Paiement urgent, pression ou menace de pénalité", "Urgent payment, pressure or penalty threat"],
    cheap: [20, "Prix nettement plus bas que le marché", "Price far below the market"],
    pay: [35, "Paiement uniquement par crypto, carte-cadeau ou transfert d'argent", "Payment only by crypto, gift card or money transfer"],
    noaddr: [15, "Pas d'adresse physique ni de numéro vérifiable", "No physical address or verifiable phone number"],
    secret: [20, "Demande de garder l'échange confidentiel ou de ne pas appeler", "Asks to keep it confidential or not to call"],
    channel: [15, "Contact uniquement par WhatsApp, Telegram ou réseau social", "Contact only through WhatsApp, Telegram or social media"],
    invoice: [20, "Facture inattendue ou pour un service jamais commandé", "Unexpected invoice or for a service never ordered"]
  };
  function domOf(x) { x = String(x || "").trim().toLowerCase(); if (!x) return ""; if (x.indexOf("@") >= 0) x = x.split("@").pop(); x = x.replace(/^[a-z]+:\/\//, "").split(/[\/?#:]/)[0].replace(/^www\./, ""); return x; }
  function analyzeBusiness(inp) {
    var f = [], score = 0, add = function (w, fr, en, det) { score += w; f.push({ weight: w, fr: fr, en: en, detail: det || "" }); };
    var site = domOf(inp.site), mail = domOf(inp.email), urlReps = [];
    if (mail && FREE.indexOf(mail) >= 0) add(25, "Courriel gratuit (Gmail, Hotmail…) pour une entreprise : vérifiez son identité.", "Free email (Gmail, Hotmail…) for a business: verify its identity.", mail);
    var reg = function (d) { try { return (typeof Sentinelle !== "undefined" && d) ? (Sentinelle.analyzeUrl(d).registered_domain || d) : d; } catch (e) { return d; } };
    if (site && mail && FREE.indexOf(mail) < 0 && reg(site) !== reg(mail)) add(20, "Le domaine du courriel ne correspond pas au site web.", "The email domain doesn't match the website.", mail + " ≠ " + site);
    [site, mail && FREE.indexOf(mail) < 0 ? mail : ""].forEach(function (d) {
      if (!d || typeof Sentinelle === "undefined") return;
      var u = Sentinelle.analyzeUrl(d); urlReps.push(u);
      if (u.score > 0) add(Math.round(u.score * 0.6), "Analyse du domaine « " + d + " » : " + (u.impersonates ? "imite " + u.impersonates : "signaux de risque"), "Domain « " + d + " » analysis: " + (u.impersonates ? "imitates " + u.impersonates : "risk signals"), u.findings.map(function (x) { return x.fr; }).slice(0, 2).join(" · "));
    });
    (inp.flags || []).forEach(function (k) { var x = FLAGS[k]; if (x) add(x[0], x[1], x[2]); });
    if (!site && !mail && !(inp.flags || []).length) return null;
    return { name: inp.name || "", site: site, email: mail, emailFree: FREE.indexOf(mail) >= 0, findings: f, urls: urlReps, score: cap(score), level: LEVEL(score) };
  }


  /* ---------- Moteur « en-têtes de courriel » (usurpation, SPF/DKIM/DMARC) ---------- */
  var BRANDS = { "desjardins": ["desjardins.com"], "paypal": ["paypal.com", "paypal.ca"], "shopify": ["shopify.com"], "apple": ["apple.com", "icloud.com"], "microsoft": ["microsoft.com", "outlook.com", "office.com"], "amazon": ["amazon.ca", "amazon.com", "amazon.fr"], "netflix": ["netflix.com"], "banque nationale": ["bnc.ca"], "rbc": ["rbc.com"], "td": ["td.com"], "bmo": ["bmo.com"], "scotia": ["scotiabank.com"], "interac": ["interac.ca"], "postes canada": ["postescanada.ca", "canadapost.ca"], "canada post": ["canadapost.ca", "postescanada.ca"], "revenu québec": ["revenuquebec.ca"], "orange": ["orange.ci", "orange.com", "orange.fr"], "mtn": ["mtn.ci", "mtn.com"], "wave": ["wave.com"] };
  function unfold(raw) { return String(raw || "").slice(0, 20000).replace(/\r/g, "").replace(/\n[ \t]+/g, " "); }
  function hdr(t, name) { var m = t.match(new RegExp("^" + name + ":\\s*(.*)$", "im")); return m ? m[1].trim() : ""; }
  function addrOf(v) { var m = v.match(/<([^>]+)>/); var a = (m ? m[1] : v).trim().replace(/^mailto:/i, ""); return /@/.test(a) ? a.toLowerCase() : ""; }
  function nameOf(v) { var m = v.match(/^\s*"?([^"<]*)"?\s*</); return m ? m[1].trim() : ""; }
  function regDom(d) { try { return (typeof Sentinelle !== "undefined" && d) ? (Sentinelle.analyzeUrl(d).registered_domain || d) : d; } catch (e) { return d; } }
  function analyzeHeaders(raw) {
    var t = unfold(raw), f = [], score = 0, add = function (w, fr, en, det) { score += w; f.push({ weight: w, fr: fr, en: en, detail: det || "" }); };
    var fromV = hdr(t, "From"), from = addrOf(fromV); if (!from) return null;
    var disp = nameOf(fromV), fromDom = from.split("@")[1], fromReg = regDom(fromDom);
    var rt = addrOf(hdr(t, "Reply-To")), rp = addrOf(hdr(t, "Return-Path")), auth = (t.match(/^(Authentication-Results|ARC-Authentication-Results):.*$/gim) || []).join(" ").toLowerCase(), rspf = hdr(t, "Received-SPF").toLowerCase();
    var spf = (auth.match(/spf=(\w+)/) || [])[1] || (rspf.match(/^(\w+)/) || [])[1] || "", dkim = (auth.match(/dkim=(\w+)/) || [])[1] || "", dmarc = (auth.match(/dmarc=(\w+)/) || [])[1] || "";
    if (spf === "fail") add(25, "SPF échoue : le serveur d'envoi n'est pas autorisé par ce domaine.", "SPF fails: the sending server is not authorised by this domain.", "spf=" + spf);
    else if (spf === "softfail") add(15, "SPF « softfail » : envoi douteux pour ce domaine.", "SPF softfail: doubtful sender for this domain.", "spf=" + spf);
    if (dkim === "fail") add(20, "Signature DKIM invalide : le message a pu être modifié ou falsifié.", "Invalid DKIM signature: the message may be altered or forged.", "dkim=" + dkim);
    if (dmarc === "fail") add(30, "DMARC échoue : le domaine affiché n'a pas autorisé ce message.", "DMARC fails: the displayed domain did not authorise this message.", "dmarc=" + dmarc);
    if (!spf && !dkim && !dmarc) add(0, "Aucun résultat SPF/DKIM/DMARC trouvé : collez les en-têtes complets (« Afficher l'original »).", "No SPF/DKIM/DMARC results found: paste the full headers (« Show original »).");
    if (rt && regDom(rt.split("@")[1]) !== fromReg) add(25, "La réponse partira vers une autre adresse que l'expéditeur affiché.", "Replies will go to a different address than the displayed sender.", from + " → " + rt);
    if (rp && regDom(rp.split("@")[1]) !== fromReg) add(8, "Adresse de retour différente (fréquent avec les envois de masse, à vérifier).", "Different return path (common with bulk senders, worth checking).", rp);
    var dl = disp.toLowerCase();
    Object.keys(BRANDS).forEach(function (b) {
      if (new RegExp("(^|[^a-zà-ÿ])" + b + "([^a-zà-ÿ]|$)").test(dl) && BRANDS[b].indexOf(fromReg) < 0) add(35, "Le nom affiché (« " + disp + " ») imite une marque, mais l'adresse ne vient pas de son domaine officiel.", "The display name (« " + disp + " ») imitates a brand, but the address is not from its official domain.", from);
    });
    if (FREE.indexOf(fromDom) >= 0 && disp && /service|support|banque|bank|sécurité|security|équipe|team|admin|compta|facturation|billing/i.test(disp)) add(25, "Se présente comme un service officiel depuis une adresse gratuite.", "Presents itself as an official service from a free address.", disp + " <" + from + ">");
    if (typeof Sentinelle !== "undefined") { var u = Sentinelle.analyzeUrl(fromDom); if (u.score > 0) add(Math.round(u.score * 0.6), "Analyse du domaine de l'expéditeur « " + fromDom + " »" + (u.impersonates ? " : imite " + u.impersonates : ""), "Sender domain « " + fromDom + " » analysis" + (u.impersonates ? ": imitates " + u.impersonates : ""), u.findings.map(function (x) { return x.fr; }).slice(0, 2).join(" · ")); }
    return { from: from, display: disp, replyTo: rt, returnPath: rp, spf: spf || "—", dkim: dkim || "—", dmarc: dmarc || "—", findings: f, score: cap(score), level: LEVEL(score) };
  }

  /* ---------- Contre-vérification : plusieurs moteurs ---------- */
  var E = encodeURIComponent;
  function engines(kind, v) {
    var L = [];
    var se = function (q) { return [["Google", "https://www.google.com/search?q=" + E(q)], ["Bing", "https://www.bing.com/search?q=" + E(q)], ["DuckDuckGo", "https://duckduckgo.com/?q=" + E(q)]]; };
    if (kind === "url") {
      var d = domOf(v);
      L.push(["Google Safe Browsing", "https://transparencyreport.google.com/safe-browsing/search?url=" + E(d), "sb"]);
      L.push(["VirusTotal", "https://www.virustotal.com/gui/search/" + E(v), "vt"]);
      L.push(["URLVoid", "https://www.urlvoid.com/scan/" + E(d) + "/", "uv"]);
      L.push(["ScamAdviser", "https://www.scamadviser.com/check-website/" + E(d), "sa"]);
      L.push(["ICANN (WHOIS)", "https://lookup.icann.org/en/lookup?name=" + E(d), "who"]);
      se('"' + d + '" arnaque OR scam OR avis').forEach(function (x) { L.push([x[0], x[1], "se"]); });
    } else if (kind === "phone") {
      se('"' + v + '" arnaque OR scam').forEach(function (x) { L.push([x[0], x[1], "se"]); });
    } else if (kind === "biz") {
      se('"' + v + '" avis arnaque').forEach(function (x) { L.push([x[0], x[1], "se"]); });
      L.push(["Google Maps", "https://www.google.com/maps/search/" + E(v), "map"]);
      L.push(["Registre des entreprises du Québec", "https://www.quebec.ca/entreprises-et-travailleurs-autonomes/obtenir-renseignements-entreprise/recherche-registre-entreprises/acceder-registre-entreprises", "reg"]);
      L.push(["Corporations Canada", "https://ised-isde.canada.ca/cc/lgcy/fdrlCrpSrch.html", "reg"]);
    }
    return L;
  }

  /* ---------- Plans d'action selon la situation ---------- */
  var CAFC = { tel: "1-888-495-8501", url: "https://antifraudcentre-centreantifraude.ca/report-signalez-fra.htm" };
  var SIT = {
    clicked: { fr: ["Fermez la page sans rien saisir.", "Si vous avez téléchargé un fichier, ne l'ouvrez pas et supprimez-le.", "Lancez une analyse antivirus et mettez à jour votre appareil.", "Si vous avez saisi un mot de passe, passez à la situation « J'ai donné un mot de passe ou un code »."],
      en: ["Close the page without typing anything.", "If you downloaded a file, don't open it and delete it.", "Run an antivirus scan and update your device.", "If you typed a password, go to the situation « I gave a password or a code »."] },
    password: { fr: ["Changez tout de suite ce mot de passe depuis le site officiel (tapez l'adresse vous-même).", "Changez-le aussi partout où vous l'utilisiez.", "Activez la validation en deux étapes.", "Si c'est un code bancaire ou un NIP : appelez votre banque avec le numéro au dos de votre carte.", "Signalez au Centre antifraude du Canada : " + CAFC.tel + "."],
      en: ["Change that password right away on the official site (type the address yourself).", "Change it wherever else you used it.", "Turn on two-step verification.", "If it's a banking code or PIN: call your bank using the number on the back of your card.", "Report to the Canadian Anti-Fraud Centre: " + CAFC.tel + "."] },
    paid: { fr: ["Appelez immédiatement votre banque ou l'émetteur de la carte avec le numéro officiel : demandez l'opposition ou le rappel du paiement.", "Gardez toutes les preuves : captures, reçus, numéros, adresses.", "Ne payez jamais de « frais de récupération » : c'est une deuxième arnaque.", "Portez plainte à la police et au Centre antifraude du Canada (" + CAFC.tel + ").", "En Côte d'Ivoire : présentez-vous à la PLCC avec vos preuves (service gratuit, méfiez-vous des fausses pages PLCC)."],
      en: ["Call your bank or card issuer right away using the official number: ask to stop or recall the payment.", "Keep all evidence: screenshots, receipts, numbers, addresses.", "Never pay « recovery fees »: it's a second scam.", "File a report with the police and the Canadian Anti-Fraud Centre (" + CAFC.tel + ").", "In Côte d'Ivoire: go to the PLCC with your evidence (free service; beware of fake PLCC pages)."] },
    supplier: { fr: ["Ne payez pas sur le nouveau compte pour l'instant.", "Appelez le fournisseur au numéro que vous connaissiez déjà (pas celui du courriel).", "Faites confirmer le changement par deux personnes chez vous avant tout virement.", "Analysez le courriel ici : domaine sosie, urgence, adresse gratuite.", "Si un paiement est parti : appelez votre banque immédiatement."],
      en: ["Don't pay into the new account for now.", "Call the supplier at the number you already had (not the one in the email).", "Have two people on your side confirm the change before any transfer.", "Analyse the email here: look-alike domain, urgency, free address.", "If a payment already left: call your bank immediately."] },
    hacked: { fr: ["Utilisez « mot de passe oublié » sur le site ou l'application officiels.", "Déconnectez toutes les sessions et activez la validation en deux étapes.", "Prévenez vos contacts de ne pas répondre aux demandes d'argent venant de ce compte.", "Pour une boutique (Shopify…) : vérifiez les accès du personnel, les applications installées et les coordonnées de versement."],
      en: ["Use « forgot password » on the official site or app.", "Sign out of all sessions and turn on two-step verification.", "Warn your contacts not to answer money requests from that account.", "For an online store (Shopify…): check staff access, installed apps and payout details."] },
    threat: { fr: ["Ne payez pas et ne répondez plus.", "Gardez les preuves (captures avec date, nom du compte, liens).", "Bloquez et signalez le compte sur la plateforme.", "Signalez à la police. Si une personne mineure est concernée, prévenez un adulte de confiance et la police."],
      en: ["Don't pay and stop replying.", "Keep evidence (dated screenshots, account name, links).", "Block and report the account on the platform.", "Report to the police. If a minor is involved, tell a trusted adult and the police."] }
  };
  return { analyzePhone: analyzePhone, analyzeBusiness: analyzeBusiness, analyzeHeaders: analyzeHeaders, engines: engines, situations: SIT, CAFC: CAFC, domOf: domOf, FLAGS: FLAGS };
})();
