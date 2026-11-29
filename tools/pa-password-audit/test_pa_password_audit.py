import unittest
from unittest import mock

import pa_password_audit as pa


class AuditTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(pa.audit("").score, 0)

    def test_common_password_is_very_weak(self):
        r = pa.audit("Password")
        self.assertEqual(r.score, 0)
        self.assertTrue(any("plus utilisés" in w for w in r.warnings))

    def test_sequence_detected(self):
        self.assertTrue(any("suite" in w for w in pa.audit("abcd9876xyz!").warnings))

    def test_repeat_detected(self):
        self.assertTrue(any("répété" in w for w in pa.audit("Baobaaab-2026!").warnings))

    def test_long_passphrase_is_strong(self):
        r = pa.audit("Orion-savane-calebasse-Lanterne-47")
        self.assertGreaterEqual(r.score, 3)

    def test_length_limit(self):
        with self.assertRaises(ValueError):
            pa.audit("a" * (pa.MAX_LENGTH + 1))

    def test_type_check(self):
        with self.assertRaises(TypeError):
            pa.audit(12345)  # type: ignore[arg-type]

    def test_generated_passwords_are_unique_and_high_entropy(self):
        seen = set()
        for _ in range(200):
            pw, bits = pa.generate_password()
            self.assertGreaterEqual(bits, 110)
            self.assertTrue(all(c in pa.SAFE_ALPHABET or c == "-" for c in pw))
            seen.add(pw)
        self.assertEqual(len(seen), 200)

    def test_generate_bounds(self):
        with self.assertRaises(ValueError):
            pa.generate_password(2)

    def test_password_never_printed(self):
        secret = "Zx9!secret-Value-Never-Shown"  # noqa: S105 (valeur de test fictive)
        with mock.patch("getpass.getpass", return_value=secret), \
             mock.patch("builtins.print") as p:
            self.assertEqual(pa.main([]), 0)
        printed = " ".join(str(a) for c in p.call_args_list for a in c.args)
        self.assertNotIn(secret, printed)

    def test_no_network_modules_imported(self):
        with open(pa.__file__, encoding="utf-8") as fh:
            src = fh.read()
        for mod in ("socket", "urllib", "requests", "http.client"):
            self.assertNotIn(f"import {mod}", src)


if __name__ == "__main__":
    unittest.main()
