/* P.A Nation — Note de démo (noir & or)
   Affichée au lancement (1re fois par navigateur), ré-ouvrable via le badge ⓘ.
   Config facultative avant l'inclusion :
     window.PA_DEMO_APP = { name: "Nom de l'appli", kind: "awale" | "zuno" | "" };
   Se branche sur window.PAAvis.open() (widget Avis / Google Form) s'il est présent. */
(function () {
  "use strict";
  if (window.__paDemo) return; window.__paDemo = true;

  var CFG = window.PA_DEMO_APP || {};
  var slug = CFG.slug || (location.pathname.replace(/\/(index\.html?)?$/, "").split("/").filter(Boolean).pop() || "app");
  var appName = CFG.name || document.title.split(/[—–|-]/)[0].trim() || "P.A Nation";

  var lang = "";
  try { lang = (new URLSearchParams(location.search).get("lang") || "").slice(0, 2).toLowerCase(); } catch (e) {}
  if (!lang) lang = ((document.documentElement.lang || "").slice(0, 2) || (navigator.language || "fr").slice(0, 2)).toLowerCase();
  var FR = lang === "fr";

  var kind = (CFG.kind || "").toLowerCase();
  if (!kind) { if (/awal/.test(slug)) kind = "awale"; else if (/zuno/.test(slug)) kind = "zuno"; }

  var SPEC = {
    awale: {
      fr: "🌍 Ce que l'Awalé deviendra : bien plus de niveaux et de villes à visiter. En jouant, tu apprends l'histoire et tu découvres les cultures qui forment la Côte d'Ivoire — pas seulement Bondoukou, mais du Nord à l'Ouest jusqu'à l'Est, un peu de tout le pays.",
      en: "🌍 Where Awalé is heading: many more levels and towns to visit. As you play, you learn the history and discover the cultures that make up Côte d'Ivoire — not only Bondoukou, but from the North to the West and East, a bit of the whole country."
    },
    zuno: {
      fr: "🚀 Ce que Zuno deviendra : une première saison de 12 épisodes, en cours d'écriture et de perfectionnement. Rien n'est facile, mais j'aime coder et j'apprends sur le tas, l'esprit ouvert à beaucoup d'univers — avec l'envie de mettre tout ça au service de l'éducation et de l'apprentissage.",
      en: "🚀 Where Zuno is heading: a first season of 12 episodes, still being written and refined. Nothing is easy, but I love coding and I learn as I go, with an open mind to many universes — aiming to put it all at the service of education and learning."
    }
  };

  var TXT = {
    fr: {
      badge: "DÉMO · EN DÉVELOPPEMENT",
      intro: "Bienvenue 👋 Ceci est une démonstration, encore en développement. Rien n'est figé : l'idée est de te montrer la direction, l'esprit et la façon dont tout doit normalement fonctionner et se dérouler. Je partage ici mon innovation et une partie de mes projets.",
      licence: "🛡️ Projet P.A Nation sous licence et vérification. P.A Nation est une bibliothèque à idées — et c'est en marche. Merci de respecter l'originalité du travail : pas de copie conforme, pas d'emprunt d'idées.",
      usage: "Tu peux l'essayer librement pour les parties qui fonctionnent déjà, et surtout me laisser ton avis et tes commentaires pour l'améliorer.",
      rate: "Ton appréciation :",
      thanks: "Merci 🙏",
      feedback: "Laisser un avis",
      start: "Commencer",
      reopen: "Démo · infos",
      foot: "P.A Nation · Think beyond. Create differently. Build your legacy."
    },
    en: {
      badge: "DEMO · IN DEVELOPMENT",
      intro: "Welcome 👋 This is a demo, still in development. Nothing is final: the goal is to show you the direction, the spirit and how it should normally work and unfold. I'm sharing my innovation and part of my projects here.",
      licence: "🛡️ A P.A Nation project, under licence and verification. P.A Nation is a library of ideas — and it's in motion. Please respect the originality of the work: no exact copies, no borrowing of ideas.",
      usage: "Feel free to try the parts that already work, and above all leave me your feedback and comments so I can improve it.",
      rate: "Your rating:",
      thanks: "Thank you 🙏",
      feedback: "Leave feedback",
      start: "Start",
      reopen: "Demo · info",
      foot: "P.A Nation · Think beyond. Create differently. Build your legacy."
    }
  };
  var t = TXT[FR ? "fr" : "en"];
  var spec = SPEC[kind] ? SPEC[kind][FR ? "fr" : "en"] : "";

  var CSS = [
    ".pademo-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,5,2,.74);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .25s;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}",
    ".pademo-ov.on{opacity:1}",
    ".pademo-card{position:relative;width:100%;max-width:440px;max-height:88vh;overflow:auto;background:linear-gradient(170deg,#1a160c,#100d07);border:1.5px solid #d4af37;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.6),inset 0 0 0 1px rgba(212,175,55,.12);color:#f4ecd6;padding:22px 20px 18px;transform:translateY(14px) scale(.98);transition:transform .28s}",
    ".pademo-ov.on .pademo-card{transform:none}",
    ".pademo-badge{display:inline-block;font:700 10.5px/1 -apple-system,sans-serif;letter-spacing:.14em;color:#17130a;background:linear-gradient(90deg,#f3d77a,#d4af37);padding:6px 11px;border-radius:999px}",
    ".pademo-h{margin:12px 0 2px;font-size:20px;font-weight:800;color:#f6e9bf;letter-spacing:.2px}",
    ".pademo-card p{margin:11px 0;font-size:13.5px;line-height:1.5;color:#e8dcbe}",
    ".pademo-lic{background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.3);border-radius:12px;padding:11px 12px;font-size:12.8px!important}",
    ".pademo-spec{color:#f6e9bf!important}",
    ".pademo-rate{margin:14px 0 4px;text-align:center}",
    ".pademo-rate .lbl{font-size:12.5px;color:#cdbf98;display:block;margin-bottom:6px}",
    ".pademo-star{background:none;border:none;font-size:30px;line-height:1;cursor:pointer;color:#5a4e2e;padding:0 3px;transition:transform .1s,color .15s}",
    ".pademo-star:hover{transform:scale(1.15)}",
    ".pademo-star.on{color:#f3d77a;text-shadow:0 0 12px rgba(243,215,122,.5)}",
    ".pademo-thx{text-align:center;color:#f3d77a;font-weight:700;font-size:13px;height:16px;margin-top:4px}",
    ".pademo-btns{display:flex;gap:9px;margin-top:14px}",
    ".pademo-btns button{flex:1;border-radius:12px;padding:12px 10px;font:700 14px -apple-system,sans-serif;cursor:pointer;border:1px solid #d4af37}",
    ".pademo-sec{background:transparent;color:#f3d77a}",
    ".pademo-pri{background:linear-gradient(90deg,#f3d77a,#d4af37);color:#17130a;border-color:transparent}",
    ".pademo-foot{margin:13px 0 0;text-align:center;font-size:10.5px;letter-spacing:.06em;color:#8a7c54}",
    ".pademo-x{position:absolute;top:10px;right:12px;background:none;border:none;color:#b9a970;font-size:22px;line-height:1;cursor:pointer}",
    ".pademo-tab{position:fixed;left:12px;bottom:12px;z-index:2147482000;background:#15130c;color:#f3d77a;border:1px solid #d4af37;border-radius:999px;padding:9px 13px;font:600 12px -apple-system,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4)}"
  ].join("");

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

    var ov = document.createElement("div"); ov.className = "pademo-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    var saved = 0; try { saved = parseInt(localStorage.getItem("pademo_rate_" + slug) || "0", 10) || 0; } catch (e) {}

    ov.innerHTML =
      '<div class="pademo-card">' +
      '<button class="pademo-x" aria-label="Fermer">×</button>' +
      '<span class="pademo-badge">' + t.badge + '</span>' +
      '<div class="pademo-h">' + esc(appName) + '</div>' +
      '<p>' + t.intro + '</p>' +
      (spec ? '<p class="pademo-spec">' + spec + '</p>' : '') +
      '<p class="pademo-lic">' + t.licence + '</p>' +
      '<p>' + t.usage + '</p>' +
      '<div class="pademo-rate"><span class="lbl">' + t.rate + '</span>' +
      '<div class="pademo-stars">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button class="pademo-star" data-n="' + n + '" aria-label="' + n + '/5">★</button>'; }).join("") +
      '</div><div class="pademo-thx"></div></div>' +
      '<div class="pademo-btns">' +
      '<button class="pademo-sec" data-act="feedback">' + t.feedback + '</button>' +
      '<button class="pademo-pri" data-act="start">' + t.start + '</button>' +
      '</div>' +
      '<p class="pademo-foot">' + t.foot + '</p>' +
      '</div>';
    document.body.appendChild(ov);

    var stars = ov.querySelectorAll(".pademo-star");
    var thx = ov.querySelector(".pademo-thx");
    function paint(v) { stars.forEach(function (s) { s.classList.toggle("on", parseInt(s.dataset.n, 10) <= v); }); }
    paint(saved);
    stars.forEach(function (s) {
      s.onclick = function () {
        var v = parseInt(s.dataset.n, 10); paint(v);
        try { localStorage.setItem("pademo_rate_" + slug, String(v)); } catch (e) {}
        thx.textContent = t.thanks;
      };
    });

    function close() { ov.classList.remove("on"); setTimeout(function () { ov.style.display = "none"; }, 260); }
    ov.querySelector(".pademo-x").onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelector('[data-act="start"]').onclick = close;
    ov.querySelector('[data-act="feedback"]').onclick = function () {
      if (window.PAAvis && typeof window.PAAvis.open === "function") window.PAAvis.open();
      else close();
    };

    function open() { ov.style.display = "flex"; requestAnimationFrame(function () { ov.classList.add("on"); }); }

    var tab = document.createElement("button");
    tab.className = "pademo-tab"; tab.type = "button"; tab.textContent = "ⓘ " + t.reopen;
    tab.onclick = open; document.body.appendChild(tab);

    var seen = false; try { seen = !!localStorage.getItem("pademo_seen_" + slug); } catch (e) {}
    if (!seen) { try { localStorage.setItem("pademo_seen_" + slug, "1"); } catch (e) {} setTimeout(open, 450); }
    else { ov.style.display = "none"; }

    window.PADemo = { open: open, close: close };
  }

  if (document.body) build(); else addEventListener("DOMContentLoaded", build);
})();
