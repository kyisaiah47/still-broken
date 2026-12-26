#!/bin/sh
# Builds and publishes the four sites on Cloudflare. Needs the Wrangler command line, signed in.
# Still Broken lives at kyisaiah47.dev/hackathons/still-broken/. The three helper sites each have
# their own address, because the browser must be able to tell them apart from the main site.
set -e
cd "$(dirname "$0")/.."
WRANGLER="${WRANGLER:-npx --yes wrangler}"
npm test >/dev/null
node tools/build.mjs >/dev/null
rm -rf dist/publish
publish() { # folder, Worker name, path the site lives under, route
  dir="dist/publish/$1"
  mkdir -p "$dir/public$3"
  cp -R "dist/$1/." "$dir/public$3/"
  rm "$dir/public$3/_headers"
  sed "s#^/#$3/#" "dist/$1/_headers" > "$dir/public/_headers"
  cat > "$dir/wrangler.jsonc" <<JSON
{
  "name": "$2",
  "compatibility_date": "2026-12-06",
  "workers_dev": false,
  "preview_urls": false,
  "assets": {"directory": "./public", "html_handling": "auto-trailing-slash", "not_found_handling": "none"},
  "routes": [$4]
}
JSON
  (cd "$dir" && $WRANGLER deploy) >/tmp/still-broken-deploy.log 2>&1 || { cat /tmp/still-broken-deploy.log; exit 1; }
  echo "$2 published"
}
for pair in records:tenant-records code:housing-code forms:tenant-forms; do
  publish "${pair%%:*}" "${pair##*:}-nyc" "" "{\"pattern\": \"${pair##*:}.kyisaiah47.dev\", \"custom_domain\": true}"
done
publish app still-broken /hackathons/still-broken '{"pattern": "kyisaiah47.dev/hackathons/still-broken*", "zone_name": "kyisaiah47.dev"}'
