"""Construit deux archives autonomes sous Linux avec Python 3, Git, curl et unzip."""
from prepare import prepare
import argparse,hashlib,shutil,subprocess,tarfile,zipfile
from pathlib import Path
src=Path(__file__).resolve().parents[1]
def run(*a):subprocess.run(a,check=True)
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
parser=argparse.ArgumentParser()
parser.add_argument('--cache',type=Path,default=src/'build')
parser.add_argument('--out',type=Path,default=src/'dist')
opts=parser.parse_args()
cache=opts.cache.resolve()
out=opts.out.resolve()
for path in [cache,out]:path.mkdir(exist_ok=True,parents=True)
hashes={'linux':'3cd5f5ac6fceb1a79f4ec6c581ae533f254303836680a9a4144a1fafe889a9e3',
        'win32':'5fb3a836730c6252f53240e0ba40d0d4bfad652760e8c2975331f4d3329aa025'}
for platform,expected in hashes.items():
    name=f'electron-v45.8.0-{platform}-x64.zip'
    archive=cache/name
    if not archive.exists():
        run('curl','-fLsS','--retry','2','https://github.com/electron/electron/releases/download/v45.8.0/'+name,'-o',archive)
    if digest(archive)!=expected:raise SystemExit('Empreinte invalide '+name)
    windows=platform=='win32'
    folder=cache/('pkg-'+platform)/'Aetherium'
    if folder.exists():shutil.rmtree(folder)
    folder.mkdir(parents=True)
    run('unzip','-q',archive,'-d',folder)
    suffix='.exe' if windows else ''
    (folder/('electron'+suffix)).rename(folder/('Aetherium'+suffix))
    (folder/'resources/default_app.asar').unlink(missing_ok=True)
    app=folder/'resources/app'
    app.mkdir()
    for f in ['main.cjs','package.json']:shutil.copy2(src/'desktop'/f,app)
    prepare(app/'game')
    shutil.copy2(src/'LICENSE',folder/'LICENCE-AETHERIUM.txt')
    shutil.copy2(src/'desktop/LIRE.txt',folder/'LIRE.txt')
    for f in folder.rglob('*'):
        if f.is_dir():f.chmod(0o755)
        else:f.chmod(0o755 if f.stat().st_mode&0o111 else 0o644)
    if windows:
        target=out/'Aetherium-Windows-x64.zip'
        with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
            for f in folder.rglob('*'):
                if f.is_file():z.write(f,f.relative_to(folder.parent))
    else:
        target=out/'Aetherium-Linux-x64.tar.gz'
        with tarfile.open(target,'w:gz',compresslevel=5) as z:z.add(folder,arcname='Aetherium')
    print(target,digest(target),flush=True)
