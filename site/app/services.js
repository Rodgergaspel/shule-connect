/* Shule Connect — services layer.
   One place where the app talks to real services. Every call falls back to a
   safe demo when config.js has no settings, so the app always runs.
     SVC.auth   – phone sign-in with SMS code (Supabase Auth + Africa's Talking via the Send SMS hook)
     SVC.data   – shared school data in Supabase, live across phones (Realtime)
     SVC.sms    – alerts by SMS (Africa's Talking, through your server)
     SVC.pay    – M-Pesa STK push (Safaricom Daraja) and MTN MoMo request-to-pay
     SVC.video  – live classes on Jitsi (JaaS / self-hosted), safe settings for children
     SVC.gps    – driver phone GPS → live bus position
     HOLIDAYS   – official school holidays; paid tuition is blocked in them (Kenya: Basic Education Act s.37) */
(function(){
const CFG=Object.assign({API_BASE:'',SUPABASE_URL:'',SUPABASE_ANON_KEY:'',VIDEO:{provider:'demo',domain:'',appId:''},PAY:{mpesa:false,momo:false},SMS:false,DEMO_MODE:true},window.SHULE_CONFIG||{});
const api=async(path,body)=>{const r=await fetch(CFG.API_BASE+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',...(SVC.auth.token?{authorization:'Bearer '+SVC.auth.token}:{})},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||('HTTP '+r.status)),{data:j});return j};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let sb=null;
async function supa(){if(sb||!CFG.SUPABASE_URL)return sb;
 if(!window.supabase){await new Promise((ok,no)=>{const s=document.createElement('script');s.src=CFG.SUPABASE_JS||'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
 sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);return sb}

/* ---------- official school holidays (no tuition) ----------
   Source: Ministry of Education school calendars 2026 & 2027. Admin can update when the Ministry changes them. */
const HOLIDAYS={
 KE:{law:'Basic Education Act, 2013 — Section 37 (no holiday tuition). Penalty: fine up to KSh 100,000, up to 1 year in prison, or both.',
  list:[
   {n:'April holiday 2026',from:'2026-04-03',to:'2026-04-26'},
   {n:'August holiday 2026',from:'2026-08-01',to:'2026-08-23'},
   {n:'December holiday 2026',from:'2026-10-24',to:'2027-01-03'},
   {n:'April holiday 2027',from:'2027-04-02',to:'2027-04-25'},
   {n:'August holiday 2027',from:'2027-07-31',to:'2027-08-29'},
   {n:'December holiday 2027',from:'2027-11-06',to:'2028-01-02'}]}
};
const ymd=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function holidayOn(date,country){const h=HOLIDAYS[country||'KE'];if(!h)return null;const k=ymd(date||new Date());return h.list.find(x=>k>=x.from&&k<=x.to)||null}
function nextTermDay(date,country){const h=holidayOn(date,country);if(!h)return null;const d=new Date(h.to+'T00:00');d.setDate(d.getDate()+1);return d}

/* ---------- auth ---------- */
const auth={token:null,live:()=>!!CFG.SUPABASE_URL,
 async sendCode(phone){if(!CFG.SUPABASE_URL)return{demo:true,code:String(Math.floor(100000+Math.random()*900000))};
  const c=await supa();const{error}=await c.auth.signInWithOtp({phone:e164(phone)});if(error)throw error;return{demo:false}},
 async verify(phone,code,demoCode){if(!CFG.SUPABASE_URL)return code===demoCode;
  const c=await supa();const{data,error}=await c.auth.verifyOtp({phone:e164(phone),token:code,type:'sms'});if(error)return false;auth.token=data.session&&data.session.access_token;return true},
 async saveProfile(p){if(!CFG.SUPABASE_URL)return;const c=await supa();const{data:{user}}=await c.auth.getUser();if(!user)return;
  await c.from('profiles').upsert({id:user.id,full_name:p.n,role_requested:p.role,school_id:p.school,country:p.country,id_last4:p.idl,approved:false})}
};
function e164(p){p=String(p).replace(/[^\d+]/g,'');if(p.startsWith('+'))return p;const cc={KE:'254',UG:'256',TZ:'255',RW:'250',BI:'257',SS:'211'}[(window.myCountry&&myCountry())||'KE'];return '+'+cc+p.replace(/^0/,'')}

/* ---------- shared school data, live ----------
   Each DB key (alerts, missing, lessons…) is one row in school_data, per school.
   Saves go up; changes from other phones come down and the screen refreshes. */
const data={live:()=>!!CFG.SUPABASE_URL,school:null,
 async start(school,onChange){if(!CFG.SUPABASE_URL||school==null)return;data.school=school;const c=await supa();
  const{data:rows}=await c.from('school_data').select('key,value').eq('school_id',school);(rows||[]).forEach(r=>onChange(r.key,r.value,true));
  c.channel('school-'+school).on('postgres_changes',{event:'*',schema:'public',table:'school_data',filter:'school_id=eq.'+school},p=>{if(p.new&&p.new.key)onChange(p.new.key,p.new.value,false)}).subscribe()},
 async put(key,value){if(!CFG.SUPABASE_URL||data.school==null)return;try{const c=await supa();await c.from('school_data').upsert({school_id:data.school,key,value,updated_at:new Date().toISOString()})}catch(e){console.warn('sync',e)}}
};

/* ---------- SMS ---------- */
const sms={live:()=>!!(CFG.SMS&&CFG.API_BASE),
 async send(to,message,kind){if(!sms.live())return{demo:true,sent:[].concat(to).length};return api('/api/sms',{to:[].concat(to),message,kind})}};

/* ---------- payments ---------- */
const pay={
 methodsLive:()=>({mpesa:!!(CFG.PAY.mpesa&&CFG.API_BASE),momo:!!(CFG.PAY.momo&&CFG.API_BASE)}),
 /* opts: {method:'mpesa'|'momo', phone, amount (local currency), purpose:'lesson'|'donation'|'support', ref, lessonDate, teacher, school} */
 async request(opts,onStatus){const live=pay.methodsLive()[opts.method];onStatus&&onStatus('sending');
  if(!live){await wait(900);onStatus&&onStatus('prompt');await wait(1400);onStatus&&onStatus('paid');return{status:'paid',demo:true,receipt:'DEMO'+Date.now().toString(36).toUpperCase()}}
  const r=await api(opts.method==='mpesa'?'/api/pay/mpesa':'/api/pay/momo',opts);onStatus&&onStatus('prompt');
  for(let i=0;i<30;i++){await wait(3000);const s=await api('/api/pay/status/'+r.id);if(s.status!=='pending'){onStatus&&onStatus(s.status);return s}}
  onStatus&&onStatus('timeout');return{status:'timeout'}}
};

/* ---------- video ---------- */
const video={live:()=>CFG.VIDEO&&CFG.VIDEO.provider==='jitsi'&&!!CFG.VIDEO.domain,api:null,
 async open(parent,{room,name,isTeacher,audioOnly}){if(!video.live())return false;
  if(!window.JitsiMeetExternalAPI){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://'+CFG.VIDEO.domain+'/external_api.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  let jwt;if(CFG.VIDEO.appId){try{jwt=(await api('/api/video/token',{room,name,moderator:!!isTeacher})).token}catch(e){}}
  parent.innerHTML='';
  video.api=new JitsiMeetExternalAPI(CFG.VIDEO.domain,{roomName:(CFG.VIDEO.appId?CFG.VIDEO.appId+'/':'')+room,parentNode:parent,jwt,width:'100%',height:360,userInfo:{displayName:name},
   configOverwrite:{prejoinPageEnabled:false,startWithVideoMuted:!isTeacher||!!audioOnly,startAudioOnly:!!audioOnly,startWithAudioMuted:!isTeacher,disableDeepLinking:true,disablePrivateChat:true,
    enableLobbyChat:false,fileRecordingsEnabled:false,liveStreamingEnabled:false,disableInviteFunctions:true,remoteVideoMenu:{disableKick:!isTeacher},
    toolbarButtons:isTeacher?['microphone','camera','desktop','raisehand','participants-pane','tileview','hangup','security','mute-everyone']:['microphone','camera','raisehand','tileview','hangup']},
   interfaceConfigOverwrite:{SHOW_JITSI_WATERMARK:false,MOBILE_APP_PROMO:false}});
  if(isTeacher)video.api.addEventListener('videoConferenceJoined',()=>{try{video.api.executeCommand('toggleLobby',true)}catch(e){}});
  return true},
 close(){try{video.api&&video.api.dispose()}catch(e){}video.api=null}
};

/* ---------- driver GPS ---------- */
const gps={id:null,
 start(onPos){if(!navigator.geolocation||gps.id!=null)return false;gps.id=navigator.geolocation.watchPosition(p=>{const v={ll:[p.coords.latitude,p.coords.longitude],sp:p.coords.speed,ts:Date.now()};onPos&&onPos(v);data.put('buspos',v)},()=>{},{enableHighAccuracy:true,maximumAge:5000});return true},
 stop(){if(gps.id!=null)navigator.geolocation.clearWatch(gps.id);gps.id=null}
};

window.SVC={cfg:CFG,auth,data,sms,pay,video,gps,holidayOn,nextTermDay,HOLIDAYS,ymd,e164,
 status(){return[['Logins & data','Supabase',auth.live()],['SMS','Africa’s Talking',sms.live()],['M-Pesa','Safaricom Daraja',pay.methodsLive().mpesa],['MTN MoMo','MoMo API',pay.methodsLive().momo],['Live video','Jitsi / JaaS',video.live()]]}};
})();
