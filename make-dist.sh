#!/bin/sh
# Copies just the files the live site needs into dist/ (no sources, no ref/).
# Upload dist/ to Cloudflare Pages, or let Cloudflare run this: build command "sh make-dist.sh", output "dist".
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist/js
cp *.html dist/
cp -r css dist/
cp js/*.js dist/js/ && cp -r js/pages dist/js/
rm -f dist/js/pigment-globe.js            # the source; the page loads pigment-globe.min.js
cp -r assets dist/
rm -f dist/assets/logo.png dist/assets/logo-src.png dist/assets/pages/manifest.json   # sources, unused online
echo "dist/: $(find dist -type f | wc -l) files"
