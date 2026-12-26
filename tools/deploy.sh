#!/bin/sh
# Builds and publishes the four sites. Needs the Vercel command line and access to the projects.
set -e
cd "$(dirname "$0")/.."
npm test >/dev/null
node tools/build.mjs >/dev/null
for pair in app:still-broken-nyc records:tenant-records-nyc code:housing-code-nyc forms:tenant-forms-nyc; do
  cd "dist/${pair%%:*}"
  vercel link --yes --project "${pair##*:}" >/dev/null 2>&1
  rm -f .env.local
  vercel deploy --prod --yes >/tmp/still-broken-deploy.log 2>&1 || { cat /tmp/still-broken-deploy.log; exit 1; }
  rm -f .env.local
  cd ../..
  echo "https://${pair##*:}.vercel.app published"
done
