# The Good Edit

A responsive, full-stack storefront for thoughtfully selected everyday products. The site uses a Flask backend and JSON product catalog, with a vanilla JavaScript frontend that remains usable if the API is unavailable.

## Features

- Responsive product grid, featured categories, category filters, and sorting
- Debounced live search with matching text highlights and a friendly empty state
- Product detail dialog with stock status, quantity selection, and related products
- Shopping bag drawer with quantity controls, subtotal, and local persistence
- Persistent wishlist and light/dark theme preferences
- Light palette: green `#16A34A`, warm yellow `#FACC15`, background `#F7FEF9`, text `#14281D`
- Dark palette: background `#0F172A`, card surface `#1E293B`, text `#F1F5F9`, primary `#60A5FA`
- Keyboard support, accessible labels, reduced-motion support, loading skeletons, and image fallbacks
- Twelve sample products across five categories

The checkout button is a demo interaction; payment and order processing are not configured.

## Tech stack

- **Frontend:** HTML5, custom CSS, and vanilla JavaScript
- **Backend:** Python and Flask
- **Catalog:** `products.json`, served through the Flask REST API

## Project structure

```text
the-good-edit/
├── app.py
├── products.json
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── styles.css
    ├── images/
    │   ├── favicon.svg
    │   └── product-placeholder.svg
    └── js/
        └── app.js
```

## Run locally

Requires Python 3.9 or later.

### Windows PowerShell

```powershell
cd D:\projects\e-commerce
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

### macOS or Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser. The Flask development server is intended for local development; use a production WSGI server when deploying.

## Public website on GitHub Pages

Once GitHub Pages is enabled and the first deployment succeeds, the static storefront will be available at [https://talalazeem.github.io/the-good-edit/](https://talalazeem.github.io/the-good-edit/). A GitHub Actions workflow builds it from the Flask template whenever changes are pushed to `main`.

GitHub Pages does not run Flask. The hosted storefront uses the bundled JavaScript catalog, so browsing, filtering, product details, cart, wishlist, and theme controls work; the REST API endpoints are available when running the Flask app locally.

For the first deployment, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Pages is not enabled yet, so the first workflow run cannot deploy until this setting is changed. After enabling Pages, rerun the failed deployment from the **Actions** tab. Subsequent pushes to `main` deploy automatically.

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List products; optionally filter with `?category=Audio` and/or `?search=headphones` |
| `GET` | `/api/products/<id>` | Get a product by ID; unknown IDs return `404` |
| `GET` | `/api/categories` | List product categories with their product counts |

Search is case-insensitive and limited to 200 characters. It matches product names, categories, and descriptions.

## Catalog images

Product photos use Unsplash URLs and require an internet connection. If a photo cannot load, the frontend displays the local `static/images/product-placeholder.svg` image instead.
