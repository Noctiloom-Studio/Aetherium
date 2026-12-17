"""Optimise uniquement les ressources d’interface dans la copie de distribution."""
from PIL import Image


def webp(source, target, width, quality):
    with Image.open(source) as image:
        if image.width > width:
            image.thumbnail((width, image.height), Image.Resampling.LANCZOS)
        image.save(target, quality=quality, method=5)


def prepare_textures(assets):
    # Le plateau ne dépasse pas 620 px et les quatre tuiles occupent deux colonnes.
    for path in (assets / 'ui-v2/hub').glob('*-1080.webp'):
        webp(path, path.with_name(path.name.replace('-1080', '-600')), 600, 91)
    for path in (assets / 'scenery').glob('codex-*.webp'):
        webp(path, path.with_stem(path.stem + '-fond'), 1024, 84)
    for path in (assets / 'ui-v2/hd/icons').glob('*.png'):
        with Image.open(path) as image:
            if max(image.size) > 160:
                image.thumbnail((160, 160), Image.Resampling.LANCZOS)
                image.save(path)
    # Les illustrations de cartes et les originaux du dépôt restent intacts.
    for folder in ('sanctuary', 'confrontations/marches-de-verre'):
        for path in (assets / folder).glob('*.png'):
            webp(path, path.with_suffix('.webp'), 1280, 94)
            path.unlink()
