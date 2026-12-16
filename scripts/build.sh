#!/bin/sh
# Collects the site into _site/ and stamps the offline helper with a fingerprint of the files.
set -eu
cd "$(dirname "$0")/.."
if grep -q 'CONTACT EMAIL' privacy.html; then
  echo "Add a contact email to privacy.html before publishing." >&2
  exit 1
fi
rm -rf _site
mkdir _site
cp -r *.html *.js manifest.webmanifest fonts icons data _site/
if grep -q __FIREBASE_API_KEY__ firebase-config.js; then
  # On GitHub the key comes from the repository secret FIREBASE_API_KEY; on your own computer, from .firebase-key
  key=${FIREBASE_API_KEY:-$(cat .firebase-key 2>/dev/null || true)}
  if [ -z "$key" ]; then
    echo "Set FIREBASE_API_KEY, or put the key in .firebase-key." >&2
    exit 1
  fi
  sed "s/__FIREBASE_API_KEY__/$key/" firebase-config.js > _site/firebase-config.js
fi
v=$(cat *.html *.js _site/firebase-config.js manifest.webmanifest fonts/*.woff2 icons/*.png | cksum | tr -s ' ' '-')
sed "s/const V='dev'/const V='$v'/" sw.js > _site/sw.js
grep -q "const V='$v'" _site/sw.js
echo "Built version $v"
