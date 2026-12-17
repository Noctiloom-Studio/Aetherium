"""Assembler l’édition de bureau sans modifier les sources de la version web."""
import shutil
from textures import prepare_textures
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def prepare(target, *, tests=False):
    target = Path(target)
    target.mkdir(parents=True, exist_ok=True)
    for name in ('LICENSE', 'manifest.webmanifest'):
        shutil.copy2(ROOT / name, target)
    for name in ('assets', 'src'):
        shutil.copytree(ROOT / name, target / name,
                        ignore=shutil.ignore_patterns('aetheric-front.js'))
    edition = ROOT / 'desktop' / 'edition'
    if tests:
        shutil.copytree(ROOT / 'tests', target / 'tests')
    shutil.copytree(edition, target, dirs_exist_ok=True,
                    ignore=None if tests else shutil.ignore_patterns(
                        'tests', 'finitions.html', 'recto-lab.css'))
    prepare_textures(target / "assets")
    return target

if __name__ == '__main__':
    import tempfile
    output = Path(tempfile.mkdtemp(prefix='aetherium-'))
    print(prepare(output, tests=True))
