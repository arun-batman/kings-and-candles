#!/bin/sh
# Collects the site into _site/ and stamps the offline helper with a fingerprint of the files.
set -eu
cd "$(dirname "$0")/.."
rm -rf _site
mkdir _site
cp -r index.html *.js manifest.webmanifest fonts icons data _site/
v=$(cat index.html *.js manifest.webmanifest fonts/*.woff2 icons/*.png | cksum | tr -s ' ' '-')
sed "s/const V='dev'/const V='$v'/" sw.js > _site/sw.js
grep -q "const V='$v'" _site/sw.js
echo "Built version $v"
