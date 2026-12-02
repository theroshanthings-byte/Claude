"""Build the Murugan Dental Clinic site into the parent folder: python3 src/build.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from home import build_home  # noqa: E402
from landing import PAGES, build_landing  # noqa: E402

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def write(name, html):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(html)
    print(f"{name}: {len(html):,} bytes")


write("index.html", build_home())
for slug in PAGES:
    write(slug, build_landing(slug))
