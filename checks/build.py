from pathlib import Path
import hashlib,json
parts=sorted(Path("bundle").glob("*.part"))
assert len(parts)==90
files=json.loads(Path("manifest.json").read_text())
assert len(files)==182
assert len([f for f in files if f["path"].endswith(".mp4")])==32
src=memoryview(b"".join(p.read_bytes() for p in parts))
offset=0
for f in files:
    path=Path("site")/f["path"]
    assert path.resolve().is_relative_to(Path("site").resolve())
    n=f["size"]
    data=src[offset:offset+n]
    assert len(data)==n
    digest=hashlib.sha1(("blob %d\0" % n).encode())
    digest.update(data)
    assert digest.hexdigest()==f["sha"], path
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(data)
    offset+=n
assert offset==len(src) and Path("site/index.html").is_file()
Path("site/.nojekyll").touch()
print("Verified all 182 original files, 32 videos,",offset,"bytes")
