"""Render the Flask storefront template and assets for static hosting."""

import shutil
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
SITE_DIR = ROOT / "site"

# Make the application importable when this script is run from the repository root.
sys.path.insert(0, str(ROOT))
from app import app


def build_site():
    """Create a static site bundle with paths that work under a GitHub project URL."""
    with app.test_client() as client:
        response = client.get("/")
        if response.status_code != 200:
            raise RuntimeError(f"Could not render storefront (HTTP {response.status_code})")
        html = response.get_data(as_text=True)

    # Flask emits root-based asset URLs; relative paths also work under /the-good-edit/.
    html = html.replace('<html lang="en">', '<html lang="en" data-static-catalog="true">')
    html = html.replace('href="/static/', 'href="./static/')
    html = html.replace('src="/static/', 'src="./static/')
    SITE_DIR.mkdir(parents=True, exist_ok=True)
    (SITE_DIR / "index.html").write_text(html, encoding="utf-8")
    shutil.copytree(ROOT / "static", SITE_DIR / "static", dirs_exist_ok=True)


if __name__ == "__main__":
    build_site()
    print(f"Static storefront built in {SITE_DIR}")
