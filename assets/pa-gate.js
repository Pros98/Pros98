/* P.A Nation — Porte d'accès (code) noir & or.
   À inclure dans le <head> AVANT le contenu :
     <script>window.PA_GATE={title:"Nom de la page"};</script>
     <script src="../assets/pa-gate.js"></script>
   Code d'accès provisoire : 2698 (modifiable ci-dessous, variable CODE).
   NOTE : protection « douce » côté navigateur — elle masque la page aux visiteurs
   de passage, mais le code reste lisible dans le code source d'un dépôt public.
   Pour une vraie protection : dépôt privé ou retrait des pages sensibles du public. */
(function () {
  "use strict";
  if (window.__paGate) return; window.__paGate = true;

  var CODE = "2698";
  var CFG = window.PA_GATE || {};
  var slug = CFG.slug || (location.pathname.replace(/\/(index\.html?)?$/, "").split("/").filter(Boolean).pop() || "page");
  var title = CFG.title || document.title.split(/[—–|]/)[0].trim() || "P.A Nation";

  var lang = ((document.documentElement.lang || "").slice(0, 2) || (navigator.language || "fr").slice(0, 2)).toLowerCase();
  var FR = lang !== "en";
  var T = FR
    ? { badge: "ACCÈS PROTÉGÉ", sub: "Projet P.A Nation en cours — accès réservé.", ph: "Code d'accès", go: "Entrer", err: "Code incorrect.", foot: "Prosper K. Adjoumani · P.A Nation" }
    : { badge: "PROTECTED ACCESS", sub: "P.A Nation project in progress — access reserved.", ph: "Access code", go: "Enter", err: "Wrong code.", foot: "Prosper K. Adjoumani · P.A Nation" };

  var unlocked = false;
  try { unlocked = sessionStorage.getItem("pagate_" + slug) === "1"; } catch (e) {}
  if (unlocked) return;

  // Masque le contenu tout de suite (avant le premier rendu) pour éviter tout aperçu.
  var st = document.createElement("style");
  st.id = "pagate-style";
  st.textContent = "body{visibility:hidden!important}" +
    ".pagate-ov{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(120% 120% at 50% 0%,#1a160c,#070603);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
    ".pagate-card{width:100%;max-width:360px;text-align:center;color:#f4ecd6}" +
    ".pagate-lock{font-size:40px;margin-bottom:6px}" +
    ".pagate-badge{display:inline-block;font:700 10.5px/1 sans-serif;letter-spacing:.16em;color:#17130a;background:linear-gradient(90deg,#f3d77a,#d4af37);padding:6px 12px;border-radius:999px}" +
    ".pagate-h{margin:14px 0 4px;font-size:21px;font-weight:800;color:#f6e9bf}" +
    ".pagate-sub{margin:0 0 18px;font-size:13px;color:#b9a970;line-height:1.4}" +
    ".pagate-f{display:flex;gap:8px;justify-content:center}" +
    ".pagate-in{flex:1;max-width:190px;background:#15130c;border:1.5px solid #d4af37;border-radius:12px;color:#f6e9bf;font-size:20px;letter-spacing:.3em;text-align:center;padding:12px}" +
    ".pagate-in:focus{outline:none;border-color:#f3d77a;box-shadow:0 0 0 3px rgba(243,215,122,.18)}" +
    ".pagate-go{background:linear-gradient(90deg,#f3d77a,#d4af37);color:#17130a;border:none;border-radius:12px;font:700 15px sans-serif;padding:12px 18px;cursor:pointer}" +
    ".pagate-err{min-height:16px;margin-top:10px;color:#e8956b;font-size:12.5px}" +
    ".pagate-foot{margin-top:22px;font-size:10.5px;letter-spacing:.05em;color:#8a7c54}";
  (document.head || document.documentElement).appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function build() {
    var ov = document.createElement("div");
    ov.className = "pagate-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML =
      '<div class="pagate-card">' +
      '<div class="pagate-lock">🔒</div>' +
      '<span class="pagate-badge">' + T.badge + '</span>' +
      '<div class="pagate-h">' + esc(title) + '</div>' +
      '<p class="pagate-sub">' + T.sub + '</p>' +
      '<div class="pagate-f"><input class="pagate-in" type="password" inputmode="numeric" autocomplete="off" aria-label="' + T.ph + '" placeholder="••••"><button class="pagate-go" type="button">' + T.go + '</button></div>' +
      '<div class="pagate-err" role="alert"></div>' +
      '<p class="pagate-foot">' + T.foot + '</p>' +
      '</div>';
    document.documentElement.appendChild(ov); // sur <html> : visible même quand <body> est masqué

    var inp = ov.querySelector(".pagate-in"), btn = ov.querySelector(".pagate-go"), err = ov.querySelector(".pagate-err");
    function tryCode() {
      if (inp.value.trim() === CODE) {
        try { sessionStorage.setItem("pagate_" + slug, "1"); } catch (e) {}
        ov.remove(); var s = document.getElementById("pagate-style"); if (s) s.remove();
      } else { err.textContent = T.err; inp.value = ""; inp.focus(); }
    }
    btn.onclick = tryCode;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") tryCode(); });
    setTimeout(function () { inp.focus(); }, 60);
  }

  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
