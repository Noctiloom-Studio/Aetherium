"""Regroupe les ressources de l’aperçu HTTP privé dans un nouveau dossier."""
import hashlib
from pathlib import Path
import re
import subprocess
import sys
from prepare import prepare


def bundle(game):
    index = game / 'index.html'
    html = index.read_text(encoding='utf-8')
    js = subprocess.check_output([
        'esbuild', 'src/interface.js', '--bundle', '--format=esm', '--minify',
        '--target=es2022'
    ], cwd=game)

    def write(name, extension, content):
        digest = hashlib.sha256(content).hexdigest()[:10]
        path = f'src/{name}-{digest}.{extension}'
        (game / path).write_bytes(content)
        return './' + path

    html = re.sub('<link rel="modulepreload"[^>]*>', '', html)
    script = write('jeu', 'js', js)
    html = re.sub(r'src="\./src/interface\.js[^"]+"', f'src="{script}"', html)
    # Toutes les feuilles de style partagent le même répertoire pour leurs URL relatives.
    link = r'<link rel="stylesheet" href="(\./src/[^"]+)">'
    sheets = re.findall(link, html)
    styles = b'\n'.join((game / path.split('?')[0]).read_bytes() for path in sheets)
    css = write('ecrans', 'css', styles)
    html = re.sub(link, '', html)
    html = html.replace('</head>', f'<link rel="stylesheet" href="{css}"></head>')
    index.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    target = Path(sys.argv[1])
    target.mkdir(parents=True, exist_ok=False)
    bundle(prepare(target))
