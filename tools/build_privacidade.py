#!/usr/bin/env python3
"""
Gera docs/privacidade.html a partir de PRIVACIDADE-E-TERMOS.md (fonte única do texto).

Uso (na raiz do repositório):
    pip install markdown
    python3 tools/build_privacidade.py

A página resultante não tem CSS nem JavaScript inline (CSP style-src/script-src 'self').
"""
import re
import sys
import unicodedata
from pathlib import Path

try:
    import markdown
except ImportError:
    sys.exit("Instale a dependência: pip install markdown")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "PRIVACIDADE-E-TERMOS.md"
OUT = ROOT / "docs" / "privacidade.html"
# Versão única do app (a mesma do config.js): os endereços ?v= precisam bater (tests/version.test.js)
_m = re.search(r"version: '(\d+\.\d+\.\d+)'", (ROOT / "docs" / "config.js").read_text(encoding="utf-8"))
if not _m:
    sys.exit("Não achei version: 'X.Y.Z' em docs/config.js")
V = _m.group(1)


def gh_slug(value, separator="-"):
    """Mesmo formato de âncora do GitHub: minúsculas, sem pontuação, espaços viram hífen."""
    value = unicodedata.normalize("NFC", value).strip().lower()
    value = re.sub(r"[^\w\- ]", "", value)
    return value.replace(" ", separator)


md = SRC.read_text(encoding="utf-8")
md = re.sub(r"^<div align=\"center\">.*?</div>\s*", "", md, count=1, flags=re.S)  # cabeçalho do GitHub
md = re.sub(r"^> Este arquivo.*?\n\n", "", md, count=1, flags=re.S | re.M)        # nota para quem edita
md = re.sub(r"^#### Copyright.*$", "", md, flags=re.M)

body = markdown.markdown(
    md,
    extensions=["tables", "toc"],
    extension_configs={"toc": {"slugify": gh_slug}},
    output_format="html",
)
if re.search(r"\sstyle=|<script|<style", body):
    sys.exit("O Markdown gerou estilo ou script inline: a CSP bloquearia. Revise o texto.")

html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<!-- Gerado por tools/build_privacidade.py a partir de PRIVACIDADE-E-TERMOS.md. Não edite à mão. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#3a8e3f">
<title>Política de Privacidade e Termos de Uso · CalcDirect</title>
<meta name="description" content="Como a CalcDirect trata as suas contas (nada sai do seu aparelho) e as regras para usar a calculadora.">
<link rel="canonical" href="https://calc.gerivan.me/privacidade.html">
<meta property="og:type" content="article">
<meta property="og:site_name" content="gerivan.me">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="Política de Privacidade e Termos de Uso · CalcDirect">
<meta property="og:description" content="Nada é enviado ao autor: suas contas ficam só no seu aparelho. Veja as regras de uso da CalcDirect.">
<meta property="og:url" content="https://calc.gerivan.me/privacidade.html">
<meta property="og:image" content="https://calc.gerivan.me/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="manifest" href="site.webmanifest">
<link rel="stylesheet" href="style.css?v={V}">
<script src="fresh.js?v={V}"></script>
<script src="theme.js?v={V}"></script>
</head>
<body class="docpage">
<main class="doc">
<header><a href="./">← CalcDirect</a></header>
<h1>Política de Privacidade e Termos de Uso</h1>
<p class="meta">CalcDirect · Versão 1.1 · Última atualização: 14 de dezembro de 2026</p>
{body}
<p><a class="btn" href="./">Voltar para a calculadora</a></p>
<footer>Copyright © 2026 Gerivan Costa dos Santos · <a href="https://github.com/gerivanc/CalcDirect">Código-fonte (MIT)</a></footer>
</main>
</body>
</html>
"""
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.relative_to(ROOT)} gerado ({len(html)} bytes)")
