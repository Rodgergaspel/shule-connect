#!/bin/bash
# Fills in the website address, GitHub repository and WhatsApp number everywhere they are used.
# Used by the build robot; DOMAIN, WHATSAPP and REPO come from the repository settings.
set -e
D="${DOMAIN:-${PAGES_DEFAULT}}"; D="${D#https://}"; D="${D%/}"
W="${WHATSAPP:-254723116088}"
# live services (public values only; empty ones stay __LIKE_THIS__ and the app treats them as off)
SU=""; [ -n "$SUPABASE_PROJECT_REF" ] && SU="https://$SUPABASE_PROJECT_REF.supabase.co"
grep -rl --include='*.html' --include='*.js' --include='*.json' -e '__DOMAIN__' -e '__GH_REPO__' -e '__WHATSAPP__' -e '__SUPABASE_URL__' site electron package.json 2>/dev/null | while read -r f; do
  D="$D" R="$REPO" W="$W" perl -pi -e 's/__DOMAIN__/$ENV{D}/g; s/__GH_REPO__/$ENV{R}/g; s/__WHATSAPP__/$ENV{W}/g' "$f"
done
CFGF=site/app/config.js
if [ -f "$CFGF" ]; then
  [ -n "$SU" ] && SU="$SU" perl -pi -e 's/__SUPABASE_URL__/$ENV{SU}/g' "$CFGF"
  [ -n "$SUPABASE_ANON_KEY" ] && K="$SUPABASE_ANON_KEY" perl -pi -e 's/__SUPABASE_ANON_KEY__/$ENV{K}/g' "$CFGF"
  [ "$SMS_ON" = "true" ] && perl -pi -e "s/'__SMS_ON__'/true/" "$CFGF"
  [ "$MPESA_ON" = "true" ] && perl -pi -e "s/'__MPESA_ON__'/true/" "$CFGF"
  [ -n "$JAAS_APP_ID" ] && J="$JAAS_APP_ID" perl -pi -e 's/__JAAS_APP_ID__/$ENV{J}/g' "$CFGF"
fi
if [ -n "$DOMAIN" ]; then echo "$D" > site/CNAME; fi
echo "Website: https://$D"
