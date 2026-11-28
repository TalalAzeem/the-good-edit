"""Flask entry point and JSON-backed API for The Good Edit storefront."""

import json
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request


ROOT = Path(__file__).resolve().parent
PRODUCTS_FILE = ROOT / "products.json"
app = Flask(__name__)


def load_products():
    """Read the catalog on demand so edits to products.json are picked up immediately."""
    with PRODUCTS_FILE.open(encoding="utf-8") as products_file:
        return json.load(products_file)


@app.get("/")
def storefront():
    """Serve the storefront shell; product data is loaded separately through the API."""
    return render_template("index.html")


@app.get("/api/products")
def products():
    result = load_products()
    # Normalize filters for case-insensitive matching and cap search input length.
    category = request.args.get("category", "").strip().casefold()
    search = request.args.get("search", "").strip().casefold()[:200]

    # Apply category and text filters in sequence so they can be combined.
    if category and category != "all":
        result = [item for item in result if item["category"].casefold() == category]
    if search:
        result = [
            item for item in result
            if search in item["name"].casefold()
            or search in item["category"].casefold()
            or search in item["description"].casefold()
        ]
    return jsonify(result)


@app.get("/api/products/<product_id>")
def product_detail(product_id):
    """Return one catalog item, using 404 for malformed or unknown IDs."""
    if not product_id or len(product_id) > 100:
        abort(404, description="Product not found")
    product = next((item for item in load_products() if item["id"] == product_id), None)
    if product is None:
        abort(404, description="Product not found")
    return jsonify(product)


@app.get("/api/categories")
def categories():
    """Return category names with counts for the storefront's filter controls."""
    items = load_products()
    counts = {}
    for item in items:
        # Build counts from the catalog to keep the navigation in sync with its data.
        counts[item["category"]] = counts.get(item["category"], 0) + 1
    return jsonify([{"name": name, "count": count} for name, count in counts.items()])


if __name__ == "__main__":
    # Enable Flask's development server when running this file directly.
    app.run(debug=True)
