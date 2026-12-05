/* Daro School Online live settings.
   DEMO_MODE false = live: demo-only tools are hidden. Set it back to true to show them again.
   The build robot fills in the __VALUES__ from the GitHub repository variables
   (Settings > Secrets and variables > Actions > Variables), so you never edit this file:
     SUPABASE_PROJECT_REF, SUPABASE_ANON_KEY   logins, approvals and shared school data
     SMS_ON = true                             once Africa's Talking keys are saved as secrets
     MPESA_ON = true                           once Safaricom Daraja keys are saved as secrets
     JAAS_APP_ID                               live classes on Jitsi as a Service (vpaas-magic-cookie-...)
   Anything left unset stays switched off. Only PUBLIC values go here: secret keys live on the server. */
window.SHULE_CONFIG = {
  DEMO_MODE: false,
  API_BASE: '',                          // empty = the Supabase server (…supabase.co/functions/v1)
  SUPABASE_URL: '__SUPABASE_URL__',
  SUPABASE_ANON_KEY: '__SUPABASE_ANON_KEY__',
  SMS: '__SMS_ON__',
  PAY: { mpesa: '__MPESA_ON__', momo: false },
  VIDEO: { provider: 'jitsi', domain: '8x8.vc', appId: '__JAAS_APP_ID__' },
  AI: false
};
