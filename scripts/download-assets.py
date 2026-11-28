"""Archive the original public Tensora media without modifying the files."""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "original/index.html").read_text()
clips = sorted(set(re.findall(r'data-clip="([^"]+)"', html)))
assets = [(f"brand/{name}", "") for name in (
    "tensora-logo.webp", "tensora-icon-64.png", "tensora-icon-180.png"
)]
for clip in clips:
    for suffix, version in (("", "4"), ("-dark", "5")):
        for extension in ("webm", "mp4", "jpg"):
            assets.append((f"media/{clip}{suffix}.{extension}", f"?v={version}"))


def download(asset):
    relative, query = asset
    target = ROOT / "public" / relative
    url = f"https://tensora.fit/{relative}{query}"
    subprocess.run(
        ["curl", "-L", "--fail", "--silent", "--show-error", "--retry", "2",
         "--max-time", "90", url, "-o", str(target)],
        check=True,
    )
    content = target.read_bytes()
    return {"path": relative, "source": url, "bytes": len(content),
            "sha256": sha256(content).hexdigest()}


with ThreadPoolExecutor(max_workers=6) as pool:
    manifest = list(pool.map(download, assets))
(ROOT / "original/asset-manifest.json").write_text(
    json.dumps(manifest, indent=2) + "\n"
)
print(f"Archived {len(manifest)} original files, "
      f"{sum(a['bytes'] for a in manifest) / 1e6:.1f} MB. SHA-256 manifest saved.")
