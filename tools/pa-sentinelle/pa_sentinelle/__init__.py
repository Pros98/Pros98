"""P.A Sentinelle — détecteur hors ligne de liens et messages d'arnaque."""
from .engine import analyze_message, analyze_url, extract_urls, load_rules, skeleton

__all__ = ["analyze_message", "analyze_url", "extract_urls", "load_rules", "skeleton"]
__version__ = "1.0.0"
