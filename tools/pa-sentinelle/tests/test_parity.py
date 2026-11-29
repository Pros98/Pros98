"""Parité Python ↔ JavaScript : les deux moteurs doivent rendre exactement les mêmes verdicts."""
import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

from pa_sentinelle import analyze_message, analyze_url

HERE = Path(__file__).parent
ROOT = HERE.parent
CASES = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
EXTRA_URLS = [
    "https://amazon.ca", "https://radio-canada.ca", "https://paypal-community.com", "https://shopifystatus.com",
    "https://tunecore.ca", "https://amaz0n-refund.com", "https://apple-id-unlock.support", "https://interac-etransfer-deposit.com/accept",
    "https://instagram-copyright-appeal.web.app", "https://tdcanadatrust.secure-online.click", "https://www.paypal.com.cgi-bin.webscr.ru/",
    "https://canada.ca.benefit-claim.online/apply", "https://myshopify-billing.com", "http://[::1]:8080/x", "https://ｐaypal.com",
    "http://0xC0A80001/", "https://a.b.c.d.e.example.com/", "https://example.com/%61%62%63%64%65", "www.exemple.com",
    "https://xn--80ak6aa92e.com", "https://site.com/paypal/login", "https://faсebook.com",
]
EXTRA_MSGS = [
    "Bonjour", "", "Écrivez à contact@pashop.ca à 14h30, ou voyez www.exemple.com.",
    "Votre code Interac : envoyez-le moi immédiatement sur WhatsApp",
    "Congratulations! You have won a prize. Pay a small fee with Bitcoin: http://192.168.1.5/claim",
]

NODE = r"""
const S=require(process.argv[1]);const inp=JSON.parse(require('fs').readFileSync(0,'utf8'));
const red=u=>({level:u.level,score:u.score,imp:u.impersonates,codes:u.findings.map(f=>f.code),reg:u.registered_domain});
const out={urls:inp.urls.map(u=>red(S.analyzeUrl(u))),msgs:inp.msgs.map(m=>{const r=S.analyzeMessage(m);return{level:r.level,score:r.score,sig:r.signals.map(s=>s.code),urls:r.urls.map(red),adv:r.advice_fr}})};
process.stdout.write(JSON.stringify(out));
"""


def red(u):
    return {"level": u.level, "score": u.score, "imp": u.impersonates, "codes": [f.code for f in u.findings], "reg": u.registered_domain}


@unittest.skipUnless(shutil.which("node"), "Node.js absent : parité JS non vérifiée")
class Parity(unittest.TestCase):
    def test_same_verdicts(self):
        subprocess.run([sys.executable, str(ROOT / "build_web.py")], check=True, capture_output=True)
        urls = [c["in"] for c in CASES["urls"]] + EXTRA_URLS
        msgs = [c["in"] for c in CASES["messages"]] + EXTRA_MSGS
        bundle = str(ROOT / "dist" / "engine.bundle.js")
        res = subprocess.run(["node", "-e", NODE, bundle], input=json.dumps({"urls": urls, "msgs": msgs}),
                             capture_output=True, text=True, check=True)
        js = json.loads(res.stdout)
        for u, j in zip(urls, js["urls"]):
            with self.subTest(url=u):
                self.assertEqual(red(analyze_url(u)), j)
        for m, j in zip(msgs, js["msgs"]):
            with self.subTest(msg=m[:40]):
                r = analyze_message(m)
                py = {"level": r.level, "score": r.score, "sig": [s.code for s in r.signals], "urls": [red(x) for x in r.urls], "adv": r.advice_fr}
                self.assertEqual(py, j)


if __name__ == "__main__":
    unittest.main()
