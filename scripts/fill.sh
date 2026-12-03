#!/bin/bash
# Fills in the website address, GitHub repository and WhatsApp number everywhere they are used.
# Used by the build robot; DOMAIN, WHATSAPP and REPO come from the repository settings.
set -e
D="${DOMAIN:-${PAGES_DEFAULT}}"; D="${D#https://}"; D="${D%/}"
W="${WHATSAPP:-254723116088}"
grep -rl --include='*.html' --include='*.js' --include='*.json' -e '__DOMAIN__' -e '__GH_REPO__' -e '__WHATSAPP__' site electron package.json 2>/dev/null | while read -r f; do
  D="$D" R="$REPO" W="$W" perl -pi -e 's/__DOMAIN__/$ENV{D}/g; s/__GH_REPO__/$ENV{R}/g; s/__WHATSAPP__/$ENV{W}/g' "$f"
done
if [ -n "$DOMAIN" ]; then echo "$D" > site/CNAME; fi
echo "Website: https://$D"
