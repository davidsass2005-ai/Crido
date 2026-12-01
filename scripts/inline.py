"""Packt dist/ in eine einzelne HTML-Datei (zum Teilen als Link, ohne Server)."""
import base64, re, sys
from pathlib import Path

dist = Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
out = Path(sys.argv[2] if len(sys.argv) > 2 else 'enviro-credit-prototyp.html')
html = (dist / 'index.html').read_text(encoding='utf-8')

def b64(p, mime):
    return f"data:{mime};base64," + base64.b64encode((dist / p.lstrip('/')).read_bytes()).decode()

def inline_css(m):
    css = (dist / m.group(1).lstrip('/')).read_text(encoding='utf-8')
    # nur woff2 behalten, .woff-Fallbacks entfernen
    css = re.sub(r',\s*url\([^)]+\.woff\)\s*format\("woff"\)', '', css)
    css = re.sub(r'url\((/assets/[^)]+\.woff2)\)', lambda f: f"url({b64(f.group(1), 'font/woff2')})", css)
    return f'<style>{css}</style>'

def inline_js(m):
    js = (dist / m.group(1).lstrip('/')).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return f'<script type="module">{js}</script>'

html = re.sub(r'<link rel="stylesheet" crossorigin href="([^"]+)">', inline_css, html)
html = re.sub(r'<script type="module" crossorigin src="([^"]+)"></script>', inline_js, html)
html = re.sub(r'<link rel="manifest"[^>]*>', '', html)
html = re.sub(r'<script id="vite-plugin-pwa:register-sw"[^>]*></script>', '', html)
html = html.replace('href="/icon.svg"', f'href="{b64("icon.svg", "image/svg+xml")}"')
html = re.sub(r'<link rel="apple-touch-icon"[^>]*>', '', html)
out.write_text(html, encoding='utf-8')
print(out, round(out.stat().st_size / 1024), 'KB')
