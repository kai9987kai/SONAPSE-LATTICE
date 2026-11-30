"""Package the local source release and verify every entry against its source bytes."""
import hashlib
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
dest=root/"release/SONAPSE-LATTICE-0.1.0.zip"
dest.parent.mkdir(exist_ok=True)
names="README.md LICENSE CONTRIBUTING.md CHANGELOG.md package.json package-lock.json index.html style.css ui.js server.js cli.js".split()
folders="src experiments examples docs tests research scripts integrations".split()
files=[root/p for p in names]+[p for name in folders for p in (root/name).rglob("*") if p.is_file() and "__pycache__" not in p.parts]
with ZipFile(dest,"w",ZIP_DEFLATED) as archive:
    for p in sorted(files):archive.write(p,p.relative_to(root))
with ZipFile(dest) as archive:
    assert archive.testzip() is None
    for p in files:assert archive.read(p.relative_to(root).as_posix())==p.read_bytes()
digest=hashlib.sha256(dest.read_bytes()).hexdigest()
dest.with_suffix(".sha256").write_text(digest+"  "+dest.name+"\n")
print(dest.name,len(files),"verified entries",digest)
