"""Assemble la page web autonome : règles + moteur JS + interface → un seul fichier HTML hors ligne."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
rules = json.loads((HERE / "pa_sentinelle" / "rules.json").read_text(encoding="utf-8"))
engine = (HERE / "web" / "engine.js").read_text(encoding="utf-8")
engine = engine.replace("/*RULES*/ null", json.dumps(rules, ensure_ascii=False, separators=(",", ":")), 1)
tpl = (HERE / "web" / "template.html").read_text(encoding="utf-8")
modules = (HERE / "web" / "modules.js").read_text(encoding="utf-8")
out = tpl.replace("/*ENGINE*/", engine, 1).replace("/*MODULES*/", modules, 1)
dest = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "dist" / "index.html"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(out, encoding="utf-8")
(HERE / "dist").mkdir(exist_ok=True)
(HERE / "dist" / "engine.bundle.js").write_text(engine, encoding="utf-8")
print(f"écrit : {dest} ({len(out):,} octets)")
