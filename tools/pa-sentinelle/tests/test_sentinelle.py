import io
import json
import unittest
from contextlib import redirect_stdout
from pathlib import Path

from pa_sentinelle import analyze_message, analyze_url, extract_urls, skeleton
from pa_sentinelle.__main__ import main
from pa_sentinelle.engine import damerau_levenshtein, registered_domain

CASES = json.loads((Path(__file__).parent / "cases.json").read_text(encoding="utf-8"))
ORDER = {"faible": 0, "prudence": 1, "danger": 2}


class SharedCases(unittest.TestCase):
    def test_url_cases(self):
        for c in CASES["urls"]:
            with self.subTest(url=c["in"]):
                r = analyze_url(c["in"])
                codes = {f.code for f in r.findings}
                if "level" in c:
                    self.assertEqual(r.level, c["level"], (r.score, codes))
                for code in c.get("has", []):
                    self.assertIn(code, codes)
                if "brand" in c:
                    self.assertEqual(r.impersonates, c["brand"])

    def test_message_cases(self):
        for c in CASES["messages"]:
            with self.subTest(msg=c["in"][:40]):
                r = analyze_message(c["in"])
                self.assertEqual(r.level, c["level"], (r.score, [s.code for s in r.signals]))
                for code in c.get("signals", []):
                    self.assertIn(code, {s.code for s in r.signals})
                if "urls" in c:
                    self.assertEqual(len(r.urls), c["urls"])


class Units(unittest.TestCase):
    def test_skeleton_maps_lookalikes(self):
        self.assertEqual(skeleton("pаypal"), "paypal")  # « а » cyrillique
        self.assertEqual(skeleton("paypa1"), "paypal")
        self.assertEqual(skeleton("rnicrosoft"), "microsoft")

    def test_damerau_transposition(self):
        self.assertEqual(damerau_levenshtein("paypla", "paypal"), 1)
        self.assertEqual(damerau_levenshtein("shopify", "shopify"), 0)

    def test_registered_domain(self):
        self.assertEqual(registered_domain("a.b.example.co.uk")[0], "example.co.uk")
        self.assertEqual(registered_domain("pros98.github.io")[0], "pros98.github.io")
        self.assertEqual(registered_domain("x.saaq.gouv.qc.ca")[0], "saaq.gouv.qc.ca")

    def test_extract_ignores_emails_and_times(self):
        urls = extract_urls("Écrivez à contact@pashop.ca à 14h30, ou voyez www.exemple.com.")
        self.assertEqual(urls, ["www.exemple.com"])

    def test_offline_no_network(self):
        import socket
        real = socket.socket

        def boom(*a, **k):
            raise AssertionError("aucun accès réseau ne doit avoir lieu")

        socket.socket = boom
        try:
            analyze_message("Vérifiez https://paypa1.com/login maintenant")
        finally:
            socket.socket = real

    def test_huge_input_is_bounded(self):
        r = analyze_message("a" * 500_000)
        self.assertEqual(r.text_length, 20_000)

    def test_low_score_is_never_called_safe(self):
        r = analyze_message("Bonjour")
        self.assertIn("ne prouve pas", r.advice_fr[0])

    def test_cli_exit_codes(self):
        buf = io.StringIO()
        with redirect_stdout(buf):
            self.assertEqual(main(["--url", "https://netf1ix.com"]), 2)
            self.assertEqual(main(["Bonjour Prosper"]), 0)
            self.assertEqual(main(["--json", "Bonjour"]), 0)
        self.assertIn('"level": "faible"', buf.getvalue())


if __name__ == "__main__":
    unittest.main()
