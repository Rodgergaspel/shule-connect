/* Shule Connect live settings.
   Leave as it is and the app runs in demo mode (everything works, nothing is sent for real).
   Fill in a section when that service's account is ready. Only PUBLIC keys go here:
   secret keys (M-Pesa, Africa's Talking, JaaS) belong on your server (API_BASE), never in this file. */
window.SHULE_CONFIG = {
  DEMO_MODE: true,
  API_BASE: '',                 // your server, e.g. 'https://api.shuleconnect.co.ke'
  SUPABASE_URL: '',             // Supabase project URL (logins + shared school data)
  SUPABASE_ANON_KEY: '',        // Supabase anon public key
  SMS: false,                   // true once /api/sms on your server sends via Africa's Talking
  PAY: { mpesa: false, momo: false },
  VIDEO: { provider: 'demo', domain: '', appId: '' },  // Jitsi: provider 'jitsi', domain '8x8.vc', appId 'vpaas-magic-cookie-...'
  AI: false                     // true once /api/ai on your server answers Shule AI questions (offline helpers work without it)
};
