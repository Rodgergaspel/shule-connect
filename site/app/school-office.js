/* =========================================================
   v3.2 SCHOOL OFFICE
   Bursar & fees (school's own M-Pesa Paybill) · results & report cards
   in-app messages, chats & calls (fees, results, absences, notices) · learning library
   (sing-along songs, games by age & grade) · driver portal (live links,
   bus-only access, transfers accepted by driver or administration)
   ========================================================= */
(function(){
if(window.SO)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ksh=n=>'KSh '+Math.round(n).toLocaleString('en-KE');
const todayISO=()=>new Date().toISOString().slice(0,10);
const dLeft=iso=>Math.ceil((new Date(iso+'T23:59:59')-new Date())/864e5);
const niceDate=iso=>new Date(iso+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const schoolName=()=>USER&&USER.school!=null?SCHOOLS[USER.school].n:'School';
const appLink=()=>{try{if(linksReady())return APP_LINKS.app}catch(e){}return location.href.split(/[?#]/)[0]};

/* ---------- roles ---------- */
ROLES.bursar='Bursar / Accounts';
if(!STAFF_ROLES.some(r=>r[0]==='bursar'))STAFF_ROLES.splice(1,0,['bursar','Bursar / Accounts']);
DEMO_USERS.bursar={n:'Mr. Mwangi P.',role:'bursar',school:0,age:44,phone:'0720 ••• 118',idl:'ID ••••5521',approved:true,verified:true};
if(!DB.staff.some(s=>s.role==='bursar')){DB.staff.splice(1,0,{n:'Mr. Mwangi P.',role:'bursar',detail:'Bursar · fees & accounts',idl:'••••5521'});}
QUICK.bursar=['fees','messages','results','holidays','groups','report','_notif','sos'];
const _tabsFor=tabsFor;
tabsFor=function(){if(USER&&USER.role==='bursar')return[['home','Home','home'],['fees','Fees','trophy'],['messages','Messages','chat'],['holidays','Calendar','clock'],['more','More','menu']];return _tabsFor()};

/* ---------- in-app delivery: every school message arrives inside Daro School Online (no third-party apps) ---------- */
DB.inbox=store.get('inbox',[]);
DB.waPref=store.get('waPref',{});
const nameOfPhone=to=>{const k=Object.keys(PARENTS).find(c=>PARENTS[c][1]===to);return k?PARENTS[k][0]:to};
const WA={
 live:()=>true,
 // messages: [{to (name or phone), text, act}] → each person's in-app Updates; also pushed to their phone as a notification when the app is installed
 async send(messages,kind){
  const stamp=today()+' '+nowT();let n=0;
  messages.forEach(m=>{const to=nameOfPhone(m.to||m.name);if(!to||!WA.wants(to,kind))return;n++;
   DB.inbox.unshift({id:Date.now()+Math.random(),to,from:USER?USER.n:'Daro School Online',text:m.text,kind,at:stamp,read:false,act:m.act||null})});
  DB.inbox=DB.inbox.slice(0,600);saveDB('inbox');
  return{count:n,live:true};
 },
 wants(to,kind){const p=DB.waPref[to];return !p||p[kind]!==false}
};
const KINDS={chat:'💬 Chats',fees:'💳 Fee reminders & receipts',results:'📊 Results & report cards',absence:'🚫 Absences',notices:'📢 Notices & alerts',bus:'🚌 Bus updates & live view'};

/* ---------- people & phone numbers (demo; real numbers come from registration) ---------- */
const PARENTS=store.get('parents',{
 'Amani W.':['Grace Wambui','0712000481'],'Brian O.':['Mr. Oduor','0712000482'],'Faith N.':['Mrs. Njoki','0712000483'],'Ian K.':['Mr. Kamau','0712000484'],
 'Kevin M.':['Mrs. Mutua','0712000485'],'Lucy W.':['Mrs. Wairimu','0712000486'],'Mercy A.':['Mrs. Atieno','0712000487'],'Tom J.':['Mr. Juma','0712000488'],
 'Wanjiku N.':['Mr. Njoroge','0712000489'],'Zawadi K.':['Mrs. Kiptoo','0712000490']});
const parentOf=n=>PARENTS[n]||['Parent of '+n,''];

/* ---------- fees ---------- */
DB.feeCfg=store.get('feeCfg',{paybill:'',acct:'admission',term:'Term 1 2027',due:'2027-01-20',
 structure:[['PP1 – PP2',18000],['Grade 1 – 3',22000],['Grade 4 – 6',26000],['Grade 7 – 9',32000],['Grade 10 – 12',38000]],
 remind:[14,7,3,1],lastAuto:''});
const ADMS=['MJA/2023/114','MJA/2023/087','MJA/2023/131','MJA/2023/102','MJA/2023/119','MJA/2023/095','MJA/2023/140','MJA/2023/122','MJA/2023/109','MJA/2023/136'];
DB.feeAcc=store.get('feeAcc',CLASS.map((n,i)=>({n,adm:ADMS[i]||'MJA/2023/1'+i,cls:'Grade 7 East',billed:32000,
 tx:[{d:'2026-11-03',amt:[20000,32000,12000,25000,32000,8000,30000,15000,32000,18000][i]||10000,via:'M-Pesa Paybill',ref:'SK'+(7310+i*17)+'QX'}]})));
const paid=a=>a.tx.reduce((s,t)=>s+t.amt,0);
const bal=a=>Math.max(0,a.billed-paid(a));
const accOf=n=>DB.feeAcc.find(a=>a.n===n);
const acctNo=a=>DB.feeCfg.acct==='admission'?a.adm:a.n.replace(/\W/g,'').toUpperCase();
const overdue=a=>bal(a)>0&&dLeft(DB.feeCfg.due)<0;
const reminderText=a=>{const [p]=parentOf(a.n),d=dLeft(DB.feeCfg.due);
 return `Dear ${p}, ${a.n}'s school fee balance for ${DB.feeCfg.term} is ${ksh(bal(a))}${d<0?`, which was due on ${niceDate(DB.feeCfg.due)}`:`, due on ${niceDate(DB.feeCfg.due)}${d<=7?` (${d} day${d===1?'':'s'} left)`:''}`}.${DB.feeCfg.paybill?` Pay via M-Pesa Paybill ${DB.feeCfg.paybill}, Account ${acctNo(a)}.`:''} You can also pay in the Daro School Online app. Thank you. – ${schoolName()} Accounts`};
const receiptText=(a,t)=>`Payment received: ${ksh(t.amt)} for ${a.n} (${acctNo(a)}) via ${t.via}, ref ${t.ref}. New balance: ${ksh(bal(a))}. Thank you. – ${schoolName()} Accounts`;
function canFees(){return USER&&USER.approved&&['bursar','admin'].includes(USER.role)}
async function remindFees(list,why){
 const msgs=list.filter(a=>bal(a)>0).map(a=>({to:parentOf(a.n)[1],name:parentOf(a.n)[0],text:reminderText(a)}));
 const r=await WA.send(msgs,'fees');
 SVC.sms.send(msgs.map(m=>m.to),'Daro School Online: you have a school fee balance. Details are in your Daro School Online messages.','fees');
 toast(r.count?`${r.count} reminder${r.count>1?'s':''} sent in the app${why?' · '+why:''}`:'No balances to remind','send');
 return r;
}
// automatic reminders: on the set days before the due date, once a day (runs when a bursar or admin opens the app; the server does it daily when live)
function autoRemind(){if(!canFees())return;const d=dLeft(DB.feeCfg.due),key=todayISO();if(DB.feeCfg.lastAuto===key)return;
 if(DB.feeCfg.remind.includes(d)||d===-1){DB.feeCfg.lastAuto=key;saveDB('feeCfg');remindFees(DB.feeAcc,`automatic: ${d<0?'overdue':d+' days before due date'}`)}}

function payFeesSheet(a){
 const b=bal(a),pb=DB.feeCfg.paybill;let amt=b;
 sheet(`<h3>💳 Pay school fees · ${esc(a.n)}</h3><p class="mut">${DB.feeCfg.term} · balance <b>${ksh(b)}</b> · due ${niceDate(DB.feeCfg.due)}</p>
 <div class="card" style="background:#E3F5EC;border-color:#BFE6D2;margin-top:10px"><b>Pays straight to ${esc(schoolName())}’s own M-Pesa Paybill</b>
  <div class="row" style="gap:8px;margin-top:8px"><div class="card" style="flex:1;margin:0;text-align:center;padding:10px"><div class="mut" style="font-size:12px">Paybill (business no.)</div><b style="font-size:20px">${pb||'—'}</b></div><div class="card" style="flex:1;margin:0;text-align:center;padding:10px"><div class="mut" style="font-size:12px">Account no.</div><b style="font-size:16px">${esc(acctNo(a))}</b></div></div>
  ${pb?'':'<div class="mut" style="font-size:12.5px;margin-top:6px">The bursar has not added the school Paybill yet.</div>'}</div>
 <label class="l">Amount (KSh)</label><div class="slots" id="fa">${[...new Set([b,Math.ceil(b/2/100)*100,5000,10000].filter(v=>v>0&&v<=b))].map((v,k)=>`<button data-v="${v}" class="${k?'':'on'}">${ksh(v)}</button>`).join('')}</div>
 <input class="in" id="faIn" type="number" min="10" max="${b}" placeholder="Other amount" style="margin-top:8px">
 <label class="l">M-Pesa phone number</label><input class="in" id="faPh" type="tel" placeholder="07XX XXX XXX" value="${USER.role==='parent'?parentOf(a.n)[1]:''}">
 <div id="faS" class="mut" style="font-size:13px;margin-top:8px"></div>
 <button class="btn full" style="margin-top:10px" id="faGo" ${pb?'':'disabled'}>📱 Send M-Pesa prompt to my phone</button>
 <details style="margin-top:12px"><summary style="font-weight:700;cursor:pointer">Or pay from the M-Pesa menu</summary><ol style="margin:8px 0 0 18px;font-size:14px;line-height:1.7"><li>M-Pesa → Lipa na M-Pesa → <b>Pay Bill</b></li><li>Business no.: <b>${pb||'(ask the school)'}</b></li><li>Account no.: <b>${esc(acctNo(a))}</b></li><li>Amount, then your PIN</li></ol><div class="mut" style="font-size:12.5px">The payment shows here automatically once the school’s Paybill is connected.</div></details>
 <p class="demo">${SVC.pay.methodsLive().mpesa?'You confirm with your PIN on your phone. Money goes to the school, not to Daro School Online.':'Demo — no real money moves until the school’s Paybill is connected on the server.'}</p>`);
 $('#fa').onclick=e=>{const v=e.target.dataset.v;if(!v)return;amt=+v;$('#faIn').value='';[...$('#fa').children].forEach(x=>x.classList.toggle('on',x===e.target))};
 $('#faIn').oninput=e=>{const v=+e.target.value;if(v>0){amt=Math.min(v,b);[...$('#fa').children].forEach(x=>x.classList.remove('on'))}};
 $('#faGo').onclick=async()=>{const ph=$('#faPh').value.replace(/\D/g,'');if(ph.length<9){$('#faS').innerHTML='<b style="color:var(--red)">Enter a valid phone number.</b>';return}if(!(amt>0))return;
  $('#faGo').disabled=true;const say={sending:'Sending the prompt…',prompt:'📱 Check your phone and enter your M-Pesa PIN…',paid:'✅ Paid',failed:'❌ Payment failed or cancelled',timeout:'⌛ No reply — try again'};
  try{const r=await SVC.pay.request({method:'mpesa',phone:SVC.e164(ph),amount:amt,currency:'KES',purpose:'fees',paybill:pb,account:acctNo(a),ref:'Fees '+a.n,school:USER.school},st=>{if($('#faS'))$('#faS').innerHTML='<b>'+(say[st]||st)+'</b>'});
   if(r.status==='paid'){const t={d:todayISO(),amt,via:'M-Pesa Paybill '+pb,ref:r.receipt||('SK'+Date.now().toString(36).toUpperCase())};a.tx.push(t);saveDB('feeAcc');
    WA.send([{to:parentOf(a.n)[1],name:parentOf(a.n)[0],text:receiptText(a,t)}],'fees');
    setTimeout(()=>{closeSheet();render();toast(`Paid ${ksh(amt)} · receipt ${t.ref} · new balance ${ksh(bal(a))}`,'check')},600)}
   else if($('#faGo'))$('#faGo').disabled=false}
  catch(e){$('#faS').innerHTML='<b style="color:var(--red)">'+esc(e.message||'Payment error')+'</b>';$('#faGo').disabled=false}};
}
function statementPDF(a){
 savePDF(`Fee statement · ${a.n}`,`${schoolName()} · ${DB.feeCfg.term} · Admission ${a.adm} · ${a.cls}`,[
  {h:'Summary',lines:[`Fees billed: ${ksh(a.billed)}`,`Paid: ${ksh(paid(a))}`,`Balance: ${ksh(bal(a))}`,`Due date: ${niceDate(DB.feeCfg.due)}`]},
  {h:'Transactions',lines:a.tx.length?a.tx.map(t=>`${niceDate(t.d)} - ${ksh(t.amt)} - ${t.via} - ref ${t.ref}`):['No payments yet.']},
  {h:'How to pay',lines:DB.feeCfg.paybill?[`M-Pesa Paybill: ${DB.feeCfg.paybill}`,`Account number: ${acctNo(a)}`]:['Ask the school accounts office.']}],
  `fee-statement-${a.n}`.replace(/[^\w]+/g,'-').toLowerCase()+'.pdf');
}
function parentFeeCard(a,compact){
 const b=bal(a),d=dLeft(DB.feeCfg.due),pc=Math.min(100,paid(a)/a.billed*100);
 return `<div class="card" style="${b>0&&d<=7?'border:2px solid '+(d<0?'var(--red)':'var(--bus)'):''}"><div class="row"><span style="font-size:26px">💳</span><div style="flex:1"><b>School fees · ${esc(a.n)}</b><div class="mut" style="font-size:12.5px">${DB.feeCfg.term} · due ${niceDate(DB.feeCfg.due)}</div></div><span class="chip ${b===0?'g':d<0?'r':d<=7?'y':''}">${b===0?'✓ Fully paid':d<0?'Overdue':d+' days left'}</span></div>
 <div class="qbar" style="margin:10px 0 4px"><i style="width:${pc}%;background:var(--green)"></i></div>
 <div class="row" style="font-size:13.5px"><span style="flex:1">Paid <b>${ksh(paid(a))}</b> of ${ksh(a.billed)}</span><b style="color:${b?'var(--red)':'var(--green)'}">Balance ${ksh(b)}</b></div>
 <div class="row" style="gap:8px;margin-top:10px">${b>0&&!isMinor()?`<button class="btn" style="flex:1;padding:10px" onclick="SO.pay('${esc(a.n)}')">📱 Pay with M-Pesa</button>`:''}<button class="btn ghost" style="flex:1;padding:10px" onclick="${compact?"go('fees')":`SO.statement('${esc(a.n)}')`}">${compact?'Statement & history':'🧾 Statement PDF'}</button></div></div>`;
}
VIEWS.fees=el=>{
 if(!USER||!member(USER.school)){el.innerHTML=lockedBox('School fees are only for approved parents and the school’s accounts office.');return}
 if(USER.role==='parent'||USER.role==='student'){
  const a=accOf(myChild());
  if(!a){el.innerHTML='<div class="empty">No fee account found for your child yet. The school accounts office will add it.</div>';return}
  el.innerHTML=parentFeeCard(a)+`<div class="sec-t">Payments</div>${a.tx.slice().reverse().map(t=>`<div class="card row" style="padding:12px"><span style="font-size:22px">✅</span><div style="flex:1"><b>${ksh(t.amt)}</b><div class="mut" style="font-size:12.5px">${niceDate(t.d)} · ${esc(t.via)} · ref ${esc(t.ref)}</div></div></div>`).join('')||'<div class="mut">No payments yet.</div>'}
  <div class="card row" style="background:var(--sky);border:0;cursor:pointer" onclick="go('messages')"><span style="font-size:22px">💬</span><div style="flex:1;font-size:13.5px"><b>Reminders, receipts, results and notices arrive in Messages</b><div class="mut">Chat or call the bursar from there</div></div><span class="mut">›</span></div>`;
  return}
 if(!canFees()){el.innerHTML=lockedBox('Only the bursar and the school administrator manage fees.');return}
 autoRemind();
 let filt=SO._ff||'all';const A=DB.feeAcc,tot=A.reduce((s,a)=>s+a.billed,0),col=A.reduce((s,a)=>s+paid(a),0),out=tot-col,d=dLeft(DB.feeCfg.due);
 const list=A.filter(a=>filt==='all'||(filt==='bal'&&bal(a)>0)||(filt==='over'&&overdue(a))||(filt==='paid'&&bal(a)===0));
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#0E3B5C,#16507A);color:#fff;border:0"><div class="row"><div style="flex:1"><b style="font-size:16px">💳 Fees office · ${esc(schoolName())}</b><div style="opacity:.85;font-size:13px">${DB.feeCfg.term} · due ${niceDate(DB.feeCfg.due)} · ${d<0?'overdue':d+' days left'}</div></div></div>
  <div class="row" style="gap:8px;margin-top:12px">${[['Billed',tot],['Collected',col],['Outstanding',out]].map(([l,v])=>`<div style="flex:1;background:rgba(255,255,255,.12);border-radius:12px;padding:8px 10px"><div style="font-size:11.5px;opacity:.8">${l}</div><b style="font-size:15px">${ksh(v)}</b></div>`).join('')}</div>
  <div class="qbar" style="background:rgba(255,255,255,.2);margin:10px 0 0"><i style="width:${tot?col/tot*100:0}%;background:var(--bus)"></i></div></div>
 ${DB.feeCfg.paybill?'':`<div class="card" style="background:#FFF8E1;border-color:#F6DE8D"><b>Add the school’s M-Pesa Paybill</b><div class="mut" style="font-size:13px;margin:4px 0 8px">Parents pay straight into the school’s own Paybill — Daro School Online never holds fee money.</div><button class="btn yellow" onclick="SO.feeSetup()">Set up Paybill & fee structure</button></div>`}
 <div class="row" style="gap:8px;margin-bottom:12px"><button class="btn" style="flex:1" id="remAll">🔔 Send reminders (${A.filter(a=>bal(a)>0).length})</button><button class="btn ghost" style="flex:1" onclick="SO.feeSetup()">⚙️ Paybill & fees</button></div>
 <div class="mut" style="font-size:12.5px;margin:-4px 0 10px">Automatic reminders go out ${DB.feeCfg.remind.join(', ')} days before the due date and the day after it.</div>
 <div class="chips" id="ff">${[['all','All'],['bal','With balance'],['over','Overdue'],['paid','Fully paid']].map(([k,l])=>`<button data-k="${k}" class="${k===filt?'on':''}">${l}</button>`).join('')}</div>
 <div class="search">${ic('search')}<input class="in" id="fq" placeholder="Search learner or admission no."></div>
 <div id="fl"></div>
 <div class="sec-t">Recent transactions</div>
 ${A.flatMap(a=>a.tx.map(t=>[a,t])).sort((x,y)=>y[1].d.localeCompare(x[1].d)).slice(0,8).map(([a,t])=>`<div class="card row" style="padding:11px"><div style="flex:1"><b style="font-size:14px">${esc(a.n)}</b><div class="mut" style="font-size:12px">${niceDate(t.d)} · ${esc(t.via)} · ${esc(t.ref)}</div></div><b style="color:var(--green)">+${ksh(t.amt)}</b></div>`).join('')}`;
 const draw=()=>{const q=$('#fq').value.toLowerCase();$('#fl').innerHTML=list.filter(a=>(a.n+' '+a.adm).toLowerCase().includes(q)).map(a=>{const b=bal(a);return `<div class="card"><div class="row"><div class="av" style="width:38px;height:38px;font-size:13px;background:${b?overdue(a)?'var(--red)':'#C99400':'var(--green)'}">${initials(a.n)}</div><div style="flex:1"><b>${esc(a.n)}</b><div class="mut" style="font-size:12px">${esc(a.adm)} · ${esc(a.cls)} · ${esc(parentOf(a.n)[0])}</div></div><div style="text-align:right"><b style="color:${b?'var(--red)':'var(--green)'}">${b?ksh(b):'Paid'}</b><div class="mut" style="font-size:11.5px">of ${ksh(a.billed)}</div></div></div>
  <div class="row" style="gap:6px;margin-top:10px">${b?`<button class="btn ghost" style="flex:1;padding:8px;font-size:13px" data-r="${esc(a.n)}">🔔 Remind</button>`:''}<button class="btn ghost" style="flex:1;padding:8px;font-size:13px" data-p="${esc(a.n)}">➕ Record payment</button><button class="btn ghost" style="flex:1;padding:8px;font-size:13px" data-s="${esc(a.n)}">🧾 Statement</button></div></div>`}).join('')||'<div class="empty">No learners match.</div>'};
 draw();$('#fq').oninput=draw;
 $('#ff').onclick=e=>{const k=e.target.dataset.k;if(k){SO._ff=k;render()}};
 $('#remAll').onclick=()=>remindFees(A);
 $('#fl').onclick=e=>{const b=e.target.closest('[data-r],[data-p],[data-s]');if(!b)return;const a=accOf(b.dataset.r||b.dataset.p||b.dataset.s);
  if(b.dataset.r){const msg=reminderText(a);sheet(`<h3>🔔 Reminder to ${esc(parentOf(a.n)[0])}</h3><div class="card" style="font-size:14px;background:var(--sky);border:0">${esc(msg)}</div><div class="row" style="gap:8px"><button class="btn" style="flex:1" id="rS">Send in the app</button><button class="btn ghost" style="flex:1" onclick="closeSheet();SO.chat('${esc(parentOf(a.n)[0])}')">💬 Chat</button></div>`);$('#rS').onclick=()=>{closeSheet();remindFees([a])};return}
  if(b.dataset.s){statementPDF(a);return}
  sheet(`<h3>➕ Record a payment · ${esc(a.n)}</h3><p class="mut">For bank deposits, cash or cheques. M-Pesa Paybill payments are recorded automatically once connected.</p>
   <label class="l">Amount (KSh)</label><input class="in" id="rpA" type="number" min="1" value="${bal(a)}"><label class="l">Paid by</label><select class="in" id="rpV"><option>Bank deposit</option><option>Cash at school</option><option>Cheque</option><option>M-Pesa Paybill (manual entry)</option></select>
   <label class="l">Reference / receipt no.</label><input class="in" id="rpR" placeholder="e.g. bank slip no."><button class="btn full" style="margin-top:12px" id="rpGo">Save & send receipt to the parent</button>`);
  $('#rpGo').onclick=()=>{const amt=+$('#rpA').value,ref=$('#rpR').value.trim();if(!(amt>0)||ref.length<3){toast('Enter the amount and a reference','alert');return}
   const t={d:todayISO(),amt,via:$('#rpV').value,ref:ref.replace(/</g,'')};a.tx.push(t);saveDB('feeAcc');WA.send([{to:parentOf(a.n)[1],name:parentOf(a.n)[0],text:receiptText(a,t)}],'fees');closeSheet();render();toast(`${ksh(amt)} recorded · receipt sent to ${parentOf(a.n)[0]}`,'check')}};
};
function feeSetup(){
 const c=DB.feeCfg;
 sheet(`<h3>⚙️ Paybill, term & fee structure</h3>
 <label class="l">School M-Pesa Paybill (business number)</label><input class="in" id="fsP" inputmode="numeric" value="${esc(c.paybill)}" placeholder="e.g. 522522">
 <label class="l">Account number parents use</label><select class="in" id="fsA"><option value="admission" ${c.acct==='admission'?'selected':''}>Learner’s admission number</option><option value="name" ${c.acct==='name'?'selected':''}>Learner’s name</option></select>
 <div class="row" style="gap:8px"><div style="flex:1"><label class="l">Term</label><input class="in" id="fsT" value="${esc(c.term)}"></div><div style="flex:1"><label class="l">Due date</label><input class="in" id="fsD" type="date" value="${c.due}"></div></div>
 <label class="l">Fees per term (KSh)</label>${c.structure.map(([g,v],i)=>`<div class="row" style="gap:8px;margin-bottom:6px"><span style="flex:1;font-weight:600;font-size:14px">${g}</span><input class="in" style="flex:1;margin:0" type="number" data-st="${i}" value="${v}"></div>`).join('')}
 <label class="l">Automatic reminders (days before due date)</label><input class="in" id="fsR" value="${c.remind.join(', ')}">
 <label class="row" style="gap:8px;margin-top:10px;font-size:13.5px"><input type="checkbox" id="fsB" style="width:18px;height:18px">Bill every learner for this term now (adds the term fee to each account)</label>
 <button class="btn full" style="margin-top:12px" id="fsGo">Save</button>
 <p class="demo">The Paybill must also be connected on the server (Safaricom Daraja: your shortcode, passkey and confirmation URL) so payments arrive automatically.</p>`);
 $('#fsGo').onclick=()=>{const pb=$('#fsP').value.replace(/\D/g,'');if(pb&&!/^\d{5,7}$/.test(pb)){toast('A Paybill number has 5–7 digits','alert');return}
  c.paybill=pb;c.acct=$('#fsA').value;c.term=$('#fsT').value.trim()||c.term;c.due=$('#fsD').value||c.due;
  document.querySelectorAll('[data-st]').forEach(i=>c.structure[+i.dataset.st][1]=+i.value||0);
  c.remind=$('#fsR').value.split(/[,\s]+/).map(Number).filter(n=>n>0&&n<90).sort((a,b)=>b-a);
  if($('#fsB').checked){const fee=g=>{const n=+((g.match(/\d+/)||[0])[0]),s=c.structure;return /PP/.test(g)?s[0][1]:n<=3?s[1][1]:n<=6?s[2][1]:n<=9?s[3][1]:s[4][1]};DB.feeAcc.forEach(a=>a.billed+=fee(a.cls));saveDB('feeAcc')}
  saveDB('feeCfg');closeSheet();render();toast('Fees settings saved','check')};
}

/* ---------- results & report cards ---------- */
const SUBJ=['Mathematics','English','Kiswahili','Integrated Science','Social Studies','Pre-Technical Studies','Agriculture','Creative Arts'];
const lvl=m=>m>=80?['EE','Exceeding expectations','var(--green)']:m>=60?['ME','Meeting expectations','var(--navy2)']:m>=40?['AE','Approaching expectations','#C99400']:['BE','Below expectations','var(--red)'];
const seedMarks=()=>{const o={};CLASS.forEach((n,i)=>{o[n]={};SUBJ.forEach((s,k)=>o[n][s]=Math.max(28,Math.min(98,Math.round(55+((i*37+k*53)%40)-(i%3)*4))))});return o};
DB.results=store.get('results',[{id:1,exam:'End of Term 3 · 2026',cls:'Grade 7 East',date:'2026-11-14',published:true,marks:seedMarks(),comment:{'Amani W.':'A focused learner. Keep reading every day.'}}]);
const meanOf=m=>{const v=Object.values(m||{}).filter(x=>x!=null&&x!=='');return v.length?Math.round(v.reduce((a,b)=>a+ +b,0)/v.length):0};
const rankIn=(R,n)=>{const order=Object.keys(R.marks).sort((a,b)=>meanOf(R.marks[b])-meanOf(R.marks[a]));return order.indexOf(n)+1};
function reportPDF(R,n){const m=R.marks[n]||{},mn=meanOf(m);
 savePDF(`Report card · ${n}`,`${schoolName()} · ${R.cls} · ${R.exam}`,[
  {h:'Results',lines:SUBJ.filter(s=>m[s]!=null).map(s=>`${s}: ${m[s]}% - ${lvl(m[s])[0]} (${lvl(m[s])[1]})`)},
  {h:'Summary',lines:[`Average: ${mn}% - ${lvl(mn)[1]}`,`Position in class: ${rankIn(R,n)} of ${Object.keys(R.marks).length}`]},
  {h:'Class teacher’s comment',lines:[(R.comment&&R.comment[n])||'Keep working hard.']}],
  `report-card-${n}`.replace(/[^\w]+/g,'-').toLowerCase()+'.pdf');}
function reportCard(R,n){const m=R.marks[n]||{},mn=meanOf(m),L=lvl(mn);
 return `<div class="card"><div class="row"><div style="flex:1"><b style="font-size:16px">${esc(n)}</b><div class="mut" style="font-size:12.5px">${esc(R.exam)} · ${esc(R.cls)}</div></div><div style="text-align:right"><b style="font-size:22px;color:${L[2]}">${mn}%</b><div class="mut" style="font-size:11.5px">${L[0]} · position ${rankIn(R,n)}/${Object.keys(R.marks).length}</div></div></div>
 <table class="ftbl" style="margin-top:10px">${SUBJ.filter(s=>m[s]!=null).map(s=>{const l=lvl(m[s]);return `<tr><td>${s}</td><td><span style="color:${l[2]};font-weight:800">${m[s]}% · ${l[0]}</span></td></tr>`}).join('')}</table>
 ${R.comment&&R.comment[n]?`<div class="safe" style="margin:10px 0 0;background:#F1ECFB;color:#3E2A8C">💬 ${esc(R.comment[n])}</div>`:''}
 <div class="mut" style="font-size:11.5px;margin-top:8px">EE ≥80 · ME 60–79 · AE 40–59 · BE below 40 (CBC performance levels)</div>
 <button class="btn ghost full" style="margin-top:10px" onclick="SO.reportPDF(${R.id},'${esc(n)}')">🧾 Report card PDF · print or share</button></div>`}
VIEWS.results=el=>{
 if(!USER||!member(USER.school)){el.innerHTML=lockedBox('Results are only for approved parents, students and staff of the school.');return}
 const staff=['classteacher','teacher','admin'].includes(USER.role);
 if(!staff){const n=USER.role==='student'?USER.n:myChild(),L=DB.results.filter(r=>r.published&&r.marks[n]);
  el.innerHTML=L.length?L.slice().reverse().map(R=>reportCard(R,n)).join(''):'<div class="empty">No results published yet.</div>';return}
 let R=DB.results.find(r=>r.id===SO._rid)||DB.results[DB.results.length-1];
 el.innerHTML=`<div class="row" style="gap:8px;margin-bottom:10px"><select class="in" id="rSel" style="flex:1;margin:0">${DB.results.map(r=>`<option value="${r.id}" ${r===R?'selected':''}>${esc(r.exam)} · ${esc(r.cls)}${r.published?' ✓':''}</option>`).join('')}</select><button class="btn ghost" id="rNew">➕ New exam</button></div>
 ${R?`<div class="card" style="padding:10px 12px;font-size:13.5px">${R.published?`✅ Published ${niceDate(R.date)} — parents got the results in their messages`:'📝 Draft — parents can’t see it yet'}</div>
 <div class="scroll" style="overflow-x:auto"><table class="cmp" id="mt"><tr><th>Learner</th>${SUBJ.map(s=>`<th title="${s}">${s.split(' ')[0].slice(0,5)}</th>`).join('')}<th>Avg</th></tr>
 ${Object.keys(R.marks).map(n=>`<tr><td style="white-space:nowrap;font-weight:700">${esc(n)}</td>${SUBJ.map(s=>`<td><input data-n="${esc(n)}" data-s="${s}" type="number" min="0" max="100" value="${R.marks[n][s]??''}" style="width:46px;padding:5px;border:1px solid var(--line);border-radius:7px;font-size:13px"></td>`).join('')}<td><b data-avg="${esc(n)}">${meanOf(R.marks[n])}</b></td></tr>`).join('')}</table></div>
 <div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost" style="flex:1" id="rSave">💾 Save draft</button><button class="btn" style="flex:1" id="rPub">${R.published?'🔁 Re-send to parents':'📣 Publish & send to parents'}</button></div>
 <div class="sec-t">Class summary</div><div class="card">${(()=>{const ms=Object.keys(R.marks).map(n=>[n,meanOf(R.marks[n])]).sort((a,b)=>b[1]-a[1]);const cm=Math.round(ms.reduce((a,x)=>a+x[1],0)/Math.max(1,ms.length));return `<div class="row"><b style="flex:1">Class average</b><b>${cm}% · ${lvl(cm)[0]}</b></div>${ms.slice(0,3).map((x,i)=>`<div class="row" style="padding:5px 0"><span style="flex:1">${['🥇','🥈','🥉'][i]} ${esc(x[0])}</span><b>${x[1]}%</b></div>`).join('')}`})()}</div>`:'<div class="empty">No exams yet.</div>'}`;
 $('#rSel').onchange=e=>{SO._rid=+e.target.value;render()};
 $('#rNew').onclick=()=>{sheet(`<h3>New exam</h3><label class="l">Exam name</label><input class="in" id="ne" placeholder="e.g. Opener exam · Term 1 2027"><label class="l">Class</label><input class="in" id="nc" value="${esc(USER.cls||'Grade 7 East')}"><button class="btn full" style="margin-top:12px" id="neGo">Create</button>`);
  $('#neGo').onclick=()=>{const ex=$('#ne').value.trim();if(ex.length<3)return;const m={};CLASS.forEach(n=>m[n]={});const r={id:Date.now(),exam:ex.replace(/</g,''),cls:$('#nc').value.trim()||'Grade 7 East',date:todayISO(),published:false,marks:m,comment:{}};DB.results.push(r);saveDB('results');SO._rid=r.id;closeSheet();render()}};
 if(!R)return;
 const read=()=>{document.querySelectorAll('#mt input').forEach(i=>{const v=i.value===''?null:Math.max(0,Math.min(100,+i.value));R.marks[i.dataset.n][i.dataset.s]=v;});document.querySelectorAll('[data-avg]').forEach(b=>b.textContent=meanOf(R.marks[b.dataset.avg]))};
 $('#mt').oninput=read;
 $('#rSave').onclick=()=>{read();saveDB('results');toast('Marks saved','check')};
 $('#rPub').onclick=async()=>{read();R.published=true;R.date=todayISO();saveDB('results');
  const msgs=Object.keys(R.marks).map(n=>{const m=R.marks[n],mn=meanOf(m),[p,ph]=parentOf(n);return{to:ph,name:p,act:{go:'results'},text:`${R.exam} results for ${n} (${R.cls}): average ${mn}% (${lvl(mn)[1]}), position ${rankIn(R,n)} of ${Object.keys(R.marks).length}. ${SUBJ.filter(s=>m[s]!=null).map(s=>`${s.split(' ')[0]} ${m[s]}`).join(', ')}. Open Results for the full report card – ${schoolName()}`}});
  const r=await WA.send(msgs,'results');render();toast(`Results published · ${r.count} parents notified in the app`,'send')};
};

/* ---------- absences & notices to parents' messages ---------- */
DB.attend=store.get('attend',[]);
async function absent(names){if(!names.length)return;const day=today();
 names.forEach(n=>DB.attend.unshift({n,d:day,by:USER.n}));DB.attend=DB.attend.slice(0,500);saveDB('attend');
 await WA.send(names.map(n=>{const [p,ph]=parentOf(n);return{to:ph,name:p,text:`Dear ${p}, ${n} was marked absent from ${USER.cls||'class'} today (${day}). If you did not know, please call the school. – ${USER.n}, ${schoolName()}`}}),'absence');}
let lastNotice=DB.notices[0],lastAlert=DB.alerts&&DB.alerts[0];
setInterval(()=>{if(!USER||!member(USER.school))return;
 const n=DB.notices[0];if(n&&n!==lastNotice){lastNotice=n;if(n.by===USER.n)WA.send(Object.keys(PARENTS).map(k=>({to:PARENTS[k][1],name:PARENTS[k][0],text:`📢 ${schoolName()}: ${n.t.replace(/<[^>]+>/g,'')} – ${n.by}`})),'notices').then(r=>r.count&&toast(`Notice sent to ${r.count} parents’ messages`,'send'))}
 const a=DB.alerts&&DB.alerts[0];if(a&&a!==lastAlert){lastAlert=a;if(USER.role==='admin'&&(a.school??USER.school)===USER.school&&Date.now()-(a.ts||0)<15000)WA.send(Object.keys(PARENTS).map(k=>({to:PARENTS[k][1],name:PARENTS[k][0],text:`⚠️ ${schoolName()} alert: ${a.title.replace(/<[^>]+>/g,'')}. ${a.msg.replace(/<[^>]+>/g,'')}`})),'notices')}
},2500);

/* ---------- Messages: school updates, chats and calls — all inside Daro School Online ---------- */
const STAFFN=r=>DB.staff.filter(x=>x.role===r).map(x=>x.n);
const busDriver=plate=>{const b=BUSES.find(x=>x.plate===plate);return b?b.driver:null};
const childOfParent=p=>Object.keys(PARENTS).find(k=>PARENTS[k][0]===p);
function contacts(){if(!USER)return[];const r=USER.role,me=USER.n,out=[];const add=(n,role,why)=>{if(n&&n!==me&&!out.some(x=>x.n===n))out.push({n,role,why})};
 const staffRole=s=>ROLES[s.role]||s.role;
 if(r==='parent'){const c=myChild(),rr=riderOf(c);STAFFN('classteacher').forEach(n=>add(n,'Class teacher',c+'’s class'));STAFFN('admin').forEach(n=>add(n,'Head teacher',''));STAFFN('bursar').forEach(n=>add(n,'Bursar','Fees'));if(rr)add(busDriver(rr.bus),'Bus driver',rr.bus);DB.staff.filter(x=>/counsell/i.test(x.detail||'')).forEach(x=>add(x.n,'Counsellor',''))}
 else if(r==='student'){STAFFN('classteacher').forEach(n=>add(n,'Class teacher',''));DB.staff.filter(x=>/counsell/i.test(x.detail||'')).forEach(x=>add(x.n,'Counsellor',''))}
 else if(r==='driver'){DB.riders.filter(x=>x.bus===USER.bus).forEach(x=>add(parentOf(x.n)[0],'Parent','of '+x.n));STAFFN('admin').forEach(n=>add(n,'Head teacher',''))}
 else{DB.staff.forEach(x=>add(x.n,staffRole(x),x.detail||''));Object.keys(PARENTS).forEach(c=>add(PARENTS[c][0],'Parent','of '+c));BUSES.forEach(b=>add(b.driver,'Bus driver',b.plate))}
 return out}
DB.threads=store.get('threads',[
 {id:'t1',m:['Grace Wambui','Mr. Otieno K.'],msgs:[{f:'Mr. Otieno K.',t:'Good morning Mrs. Wambui. Amani did very well in the Science quiz this week 👏🏾',at:'2 Dec 8:10 AM'},{f:'Grace Wambui',t:'Thank you teacher! She was so happy.',at:'2 Dec 8:22 AM'}]},
 {id:'t2',m:['Grace Wambui','Peter M.'],msgs:[{f:'Peter M.',t:'The bus will be 10 minutes late this afternoon because of traffic on Waiyaki Way.',at:'1 Dec 3:40 PM'}]}]);
const myThreads=()=>DB.threads.filter(t=>t.m.includes(USER.n)).sort((a,b)=>(b.ts||0)-(a.ts||0));
const other=t=>t.m.find(n=>n!==USER.n)||t.m[0];
const unreadT=t=>t.msgs.filter(m=>m.f!==USER.n&&!(m.r||[]).includes(USER.n)).length;
const unread=()=>!USER?0:DB.inbox.filter(m=>m.to===USER.n&&!m.read).length+myThreads().reduce((a,t)=>a+unreadT(t),0);
function threadWith(n){let t=DB.threads.find(x=>x.m.length===2&&x.m.includes(USER.n)&&x.m.includes(n));if(!t){t={id:'t'+Date.now(),m:[USER.n,n],msgs:[]};DB.threads.push(t);saveDB('threads')}return t}
const canCall=()=>USER&&!isMinor();
function chat(n){const t=threadWith(n);t.msgs.forEach(m=>{if(m.f!==USER.n){m.r=m.r||[];if(!m.r.includes(USER.n))m.r.push(USER.n)}});saveDB('threads');
 const c=contacts().find(x=>x.n===n)||{role:''};
 sheet(`<div class="row" style="margin-bottom:8px"><div class="av" style="width:42px;height:42px;background:var(--navy2)">${initials(n)}</div><div style="flex:1;min-width:0"><b>${esc(n)}</b><div class="mut" style="font-size:12px">${esc(c.role)}${c.why?' · '+esc(c.why):''}</div></div>${canCall()?`<button class="btn ghost" style="padding:9px 12px" onclick="SO.call('${esc(n)}',false)" aria-label="Voice call">📞</button><button class="btn ghost" style="padding:9px 12px" onclick="SO.call('${esc(n)}',true)" aria-label="Video call">🎥</button>`:''}</div>
 <div class="safe">🛡 Private chat inside Daro School Online · no phone numbers needed${isMinor()?' · your parent can read it':''}</div>
 <div class="chat" id="tc">${t.msgs.map(m=>m.type==='call'?`<div class="msg sys">${esc(m.t)} · ${esc(m.at)}</div>`:`<div class="msg ${m.f===USER.n?'me':'them'}">${m.img?`<img src="${m.img}" style="max-width:100%;border-radius:10px;display:block;margin-bottom:4px">`:''}${m.file?`<button data-fd="${t.msgs.indexOf(m)}" style="display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.2);border-radius:10px;padding:8px 10px;margin-bottom:4px;font-weight:700;color:inherit">📄 ${esc(m.file)} ⬇️</button>`:''}${esc(m.t)}<div style="font-size:10.5px;opacity:.65;margin-top:3px">${esc(m.at)}</div></div>`).join('')||'<div class="mut" style="text-align:center;padding:20px">Say hello 👋🏾</div>'}</div>
 <div class="composer"><label class="btn ghost" style="padding:10px 12px;cursor:pointer" aria-label="Attach photo">📎<input type="file" accept="image/*" id="tAtt" style="display:none"></label><input class="in" id="tIn" placeholder="Message ${esc(firstName(n))}…"><button class="btn" id="tSend">${ic('send')}</button></div>`);
 const box=$('#tc');box.scrollTop=1e6;
 box.onclick=async e=>{const b=e.target.closest('[data-fd]');if(!b)return;const m=t.msgs[+b.dataset.fd];if(m&&m.fdata)saveBlob(await dataBlob(m.fdata),m.file)};
 const push=(m)=>{t.msgs.push(Object.assign({f:USER.n,at:today()+' '+nowT()},m));t.ts=Date.now();saveDB('threads');chat(n)};
 const send=()=>{const v=$('#tIn').value.trim();if(!v)return;const chk=screenMsg(v,isMinor()?'lesson':'adult');if(chk){toast(chk.msg.replace(/^🚫 /,''),'alert');if(chk.flag)flagIncident('💬 Unsafe chat message blocked',`${USER.n} → ${n}: “${v.slice(0,90).replace(/</g,'&lt;')}”`,'🤖 Safety filter');return}push({t:v})};
 $('#tSend').onclick=send;$('#tIn').onkeydown=e=>{if(e.key==='Enter')send()};
 $('#tAtt').onchange=async e=>{const f=e.target.files[0];if(!f)return;const img=await shrink(f,900);push({t:'',img})};
}
function sendFile(title,file,note){const C=contacts();
 sheet(`<h3>💬 Send in Daro School Online</h3><p class="mut" style="margin-bottom:8px">${esc(title)}${file?' · 📄 '+esc(file.name):''}</p><div class="search">${ic('search')}<input class="in" id="sfq" placeholder="Search name or role"></div><div id="sfl" style="max-height:50vh;overflow:auto"></div>`);
 const draw=()=>{const q=$('#sfq').value.toLowerCase();$('#sfl').innerHTML=C.filter(c=>(c.n+c.role+c.why).toLowerCase().includes(q)).map(c=>`<button class="srch-r" data-n="${esc(c.n)}"><span class="e" style="background:var(--sky)">${initials(c.n)}</span><div style="flex:1"><b style="font-size:14.5px">${esc(c.n)}</b><div class="mut" style="font-size:12px">${esc(c.role)}${c.why?' · '+esc(c.why):''}</div></div><span class="mut">Send</span></button>`).join('')||'<div class="empty">No one found.</div>'};
 draw();$('#sfq').oninput=draw;
 $('#sfl').onclick=async e=>{const b=e.target.closest('[data-n]');if(!b)return;const n=b.dataset.n,t=threadWith(n);let fdata=null;
  if(file){if(file.size>3e6){toast('File is too big to send (max 3 MB)','alert');return}fdata=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(file)})}
  t.msgs.push({f:USER.n,at:today()+' '+nowT(),t:note||title,file:file?file.name:null,fdata});t.ts=Date.now();saveDB('threads');toast('Sent to '+n,'send');chat(n)}}
function newChat(){const C=contacts();sheet(`<h3>New message</h3><p class="mut" style="margin-bottom:8px">People you can contact at ${esc(schoolName())}.</p><div class="search">${ic('search')}<input class="in" id="ncq" placeholder="Search name or role"></div><div id="ncl" style="max-height:55vh;overflow:auto"></div>`);
 const draw=()=>{const q=$('#ncq').value.toLowerCase();$('#ncl').innerHTML=C.filter(c=>(c.n+c.role+c.why).toLowerCase().includes(q)).map(c=>`<button class="srch-r" data-n="${esc(c.n)}"><span class="e" style="background:var(--sky)">${initials(c.n)}</span><div style="flex:1"><b style="font-size:14.5px">${esc(c.n)}</b><div class="mut" style="font-size:12px">${esc(c.role)}${c.why?' · '+esc(c.why):''}</div></div><span class="mut">›</span></button>`).join('')||'<div class="empty">No one found.</div>'};
 draw();$('#ncq').oninput=draw;$('#ncl').onclick=e=>{const b=e.target.closest('[data-n]');if(b)chat(b.dataset.n)}}
let CALLT=null;
function call(n,video){if(!canCall()){toast('Calls are for parents and staff. Students can message their class teacher.','alert');return}
 const t=threadWith(n);let sec=0,mic=true,cam=video;clearInterval(CALLT);
 sheet(`<div style="background:linear-gradient(160deg,#0B2A44,#16507A);color:#fff;border-radius:18px;padding:26px 16px;text-align:center"><div class="av" style="width:88px;height:88px;font-size:30px;margin:0 auto;background:var(--navy2)">${initials(n)}</div><b style="display:block;font-size:20px;margin-top:10px">${esc(n)}</b><div id="cst" style="opacity:.85;margin-top:4px">${video?'🎥 Video':'📞 Voice'} call · calling…</div><div id="cvid" style="margin-top:12px"></div>
  <div class="row" style="justify-content:center;gap:14px;margin-top:18px"><button class="btn ghost" id="cMic" style="width:56px;height:56px;border-radius:50%">🎤</button>${video?'<button class="btn ghost" id="cCam" style="width:56px;height:56px;border-radius:50%">📷</button>':''}<button class="btn red" id="cEnd" style="width:56px;height:56px;border-radius:50%">📵</button></div></div>
  <p class="demo">${SVC.video.live()?'Secure call through the school’s video service.':'Demo call — connect the video service in config.js for real calls. Calls stay inside Daro School Online; no phone numbers are shared.'}</p>`);
 const end=()=>{clearInterval(CALLT);SVC.video.close();const d=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');t.msgs.push({f:USER.n,type:'call',t:`${video?'🎥 Video':'📞 Voice'} call · ${sec?d:'no answer'}`,at:today()+' '+nowT()});t.ts=Date.now();saveDB('threads');chat(n)};
 $('#cEnd').onclick=end;$('#cMic').onclick=()=>{mic=!mic;$('#cMic').textContent=mic?'🎤':'🔇'};if($('#cCam'))$('#cCam').onclick=()=>{cam=!cam;$('#cCam').textContent=cam?'📷':'🚫'};
 if(SVC.video.live())SVC.video.open($('#cvid'),{room:'call-'+[USER.n,n].sort().join('-').replace(/\W/g,''),name:USER.n,isTeacher:true,audioOnly:!video}).catch(()=>{});
 setTimeout(()=>{if(!$('#cst'))return;CALLT=setInterval(()=>{sec++;const e=$('#cst');if(!e){clearInterval(CALLT);return}e.textContent=`${video?'🎥':'📞'} Connected · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`},1000)},2200);
 const bg=$('#sheetBg');const obs=new MutationObserver(()=>{if(!bg.classList.contains('show')){clearInterval(CALLT);SVC.video.close();obs.disconnect()}});obs.observe(bg,{attributes:true});
}
let MTAB='updates';
VIEWS.messages=el=>{
 if(!USER||!USER.approved||USER.school==null){el.innerHTML=lockedBox('Messages are for approved members of the school.');return}
 const office=['admin','bursar','classteacher'].includes(USER.role);
 const mine=DB.inbox.filter(m=>m.to===USER.n),T=myThreads();
 el.innerHTML=`<div class="chips" id="mt">${[['updates',`🔔 Updates${mine.filter(m=>!m.read).length?' ('+mine.filter(m=>!m.read).length+')':''}`],['chats',`💬 Chats${T.reduce((a,t)=>a+unreadT(t),0)?' ('+T.reduce((a,t)=>a+unreadT(t),0)+')':''}`],...(office?[['sent','📤 Sent by school']]:[]),['settings','⚙️ Settings']].map(([k,l])=>`<button data-k="${k}" class="${k===MTAB?'on':''}">${l}</button>`).join('')}</div><div id="mp"></div>`;
 $('#mt').onclick=e=>{const k=e.target.dataset.k;if(k){MTAB=k;render()}};const mp=$('#mp');
 if(MTAB==='updates'){mp.innerHTML=mine.length?mine.slice(0,60).map(m=>`<div class="card" data-id="${m.id}" style="padding:12px;cursor:pointer;${m.read?'':'border:2px solid var(--navy2)'}"><div class="row" style="margin-bottom:4px"><span class="chip" style="font-size:11px">${KINDS[m.kind]||m.kind}</span><span class="mut" style="font-size:11.5px;margin-left:auto">${esc(m.at)}</span></div><div style="font-size:14px">${esc(m.text)}</div>${m.act?`<button class="btn ghost" style="margin-top:8px;padding:8px 12px" data-go="${m.act.go}">Open ›</button>`:''}</div>`).join(''):'<div class="empty">No updates yet. Fee reminders, results, absences, notices and bus updates will appear here.</div>';
  mp.onclick=e=>{const g=e.target.closest('[data-go]');const c=e.target.closest('[data-id]');if(c){const m=DB.inbox.find(x=>String(x.id)===c.dataset.id);if(m&&!m.read){m.read=true;saveDB('inbox')}}if(g){go(g.dataset.go)}else if(c)render()}}
 if(MTAB==='chats'){mp.innerHTML=`<button class="btn full" style="margin-bottom:12px" id="nc">✏️ New message</button>`+(T.length?T.map(t=>{const o=other(t),l=t.msgs[t.msgs.length-1],u=unreadT(t);return `<div class="card row" data-n="${esc(o)}" style="cursor:pointer;padding:12px"><div class="av" style="width:42px;height:42px;background:var(--navy2)">${initials(o)}</div><div style="flex:1;min-width:0"><b>${esc(o)}</b><div class="mut" style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l?esc(l.type==='call'?l.t:(l.f===USER.n?'You: ':'')+(l.img?'📷 Photo':l.t)):'No messages yet'}</div></div>${u?`<span class="chip r">${u}</span>`:''}</div>`}).join(''):'<div class="empty">No chats yet.</div>');
  $('#nc').onclick=newChat;mp.onclick=e=>{const c=e.target.closest('[data-n]');if(c)chat(c.dataset.n)}}
 if(MTAB==='sent'){const S2=DB.inbox.filter(m=>m.from===USER.n||USER.role==='admin').slice(0,50);mp.innerHTML=`<div class="row" style="gap:8px;margin-bottom:12px">${['fees','results','absence','notices','bus'].map(k=>`<div class="card" style="flex:1;margin:0;text-align:center;padding:10px 4px"><div style="font-size:11px">${KINDS[k].split(' ')[0]}</div><b>${DB.inbox.filter(m=>m.kind===k).length}</b></div>`).join('')}</div>`+(S2.map(m=>`<div class="card" style="padding:12px"><div class="row"><b style="flex:1;font-size:13.5px">To ${esc(m.to)}</b><span class="chip ${m.read?'g':''}" style="font-size:11px">${m.read?'✓ Read':'Delivered'}</span></div><div style="font-size:13.5px;margin-top:4px">${esc(m.text)}</div><div class="mut" style="font-size:11.5px;margin-top:4px">${KINDS[m.kind]||''} · ${esc(m.at)}</div></div>`).join('')||'<div class="empty">Nothing sent yet.</div>')}
 if(MTAB==='settings'){const p=DB.waPref[USER.n]||{};mp.innerHTML=`<div class="card"><b>What I receive</b><div class="mut" style="font-size:13px;margin:2px 0 6px">Messages come inside Daro School Online with a notification on your phone or computer. No WhatsApp, SMS or email needed.</div>${Object.entries(KINDS).filter(([k])=>k!=='chat').map(([k,l])=>`<label class="tog"><b style="flex:1;font-size:14px">${l}</b><input type="checkbox" class="sw" data-k="${k}" ${p[k]!==false?'checked':''}></label>`).join('')}</div>`;
  mp.onchange=e=>{const k=e.target.dataset.k;if(!k)return;const pr=DB.waPref[USER.n]=DB.waPref[USER.n]||{};pr[k]=e.target.checked;saveDB('waPref');toast('Saved','check')}}
};
// a toast when something new arrives for me
let SEEN=unread();setInterval(()=>{if(!USER)return;const u=unread();if(u>SEEN){const m=DB.inbox.find(x=>x.to===USER.n&&!x.read);toast(m?'🔔 '+m.text.slice(0,70)+(m.text.length>70?'…':''):'💬 New message','bell')}SEEN=u;const b=document.getElementById('msgBadge');if(b){b.textContent=u;b.style.display=u?'flex':'none'}},2000);
async function shrink(file,max){const url=URL.createObjectURL(file);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/jpeg',.78)}

/* ---------- learning library: sing-along songs & games by age and grade ---------- */
const SONGS=[
 {id:'s1',band:'early',sub:'Mathematics',t:'Counting on the School Bus',bg:'#F5B700,#E07B00',bpm:96,l:[['🧒🏾','One little learner waiting by the gate,'],['👧🏽','Two little learners, hurry, don’t be late!'],['🚪','Three, four, climb up through the door,'],['💺','Five, six, seven, eight, find a seat and wait!'],['🚌','Nine, ten, the bus is full again,'],['🔢','Count them all, big and small, one to ten!']]},
 {id:'s2',band:'early',sub:'Kiswahili',t:'Rangi Rangi (Colours)',bg:'#D93A3A,#8F1F1F',bpm:100,lang:'sw-KE',l:[['🍅','Nyekundu ni red, kama nyanya tamu,'],['🌿','Kijani ni green, kama majani ya mti,'],['🌞','Njano ni yellow, kama jua la asubuhi,'],['🌊','Bluu ni blue, kama anga la juu,'],['🌈','Rangi rangi, nzuri sana, tujifunze pamoja!']]},
 {id:'s3',band:'early',sub:'Health',t:'Clean Hands Song',bg:'#2D6CDF,#1A3F8A',bpm:104,l:[['🚰','Water on, soap on, rub them round and round,'],['🫧','Backs and fronts and fingers, bubbles all around,'],['⏱️','Count to twenty, rinse away, germs are going down,'],['🙌🏾','Clean hands, healthy me, the cleanest in the town!']]},
 {id:'s4',band:'early',sub:'Kiswahili',t:'Siku za Wiki (Days of the Week)',bg:'#1E9E6A,#0E6B47',bpm:96,lang:'sw-KE',l:[['📘','Jumatatu tunaanza, Jumanne tunasoma,'],['⚽','Jumatano katikati, Alhamisi tunacheza,'],['🎉','Ijumaa tunafurahi, Jumamosi tunapumzika,'],['👨‍👩‍👧','Jumapili na familia, wiki imekamilika!']]},
 {id:'s5',band:'upper',sub:'Mathematics',t:'Times Table Train (×2)',bg:'#6B4FC9,#3E2A8C',bpm:112,l:[['🚂','Choo choo! Two times one is two,'],['🛤️','Two times two is four, the train is coming through,'],['🎒','Two times three is six, two times four is eight,'],['⏰','Two times five is ten, don’t be late!'],['🚃','Two times six is twelve, seven makes fourteen,'],['🏁','Eight is sixteen, nine is eighteen, ten makes twenty — the fastest train you’ve seen!']]},
 {id:'s6',band:'upper',sub:'Science',t:'The Water Cycle Dance',bg:'#0E8F8F,#086060',bpm:100,l:[['☀️','The sun is hot, the water’s warm, it rises to the sky: evaporation!'],['☁️','It cools up high and makes the clouds that gather way up high: condensation!'],['🌧️','The clouds get heavy, down it falls on hills and on the sea: precipitation!'],['🏞️','It flows in rivers to the lake and starts again with me: collection!']]},
 {id:'s7',band:'upper',sub:'Science',t:'Parts of a Plant',bg:'#4C9A2A,#2E6B18',bpm:96,l:[['🌱','Roots hold tight and drink below,'],['🌿','The stem stands tall and helps it grow,'],['🍃','Leaves make food from the sun’s bright light,'],['🌸','Flowers make seeds — what a sight!']]},
 {id:'s8',band:'upper',sub:'Life skills',t:'Road Safety Rap',bg:'#476A85,#2B4357',bpm:108,l:[['🛑','Stop, look left, look right, look left again,'],['🚶🏾','Walk, don’t run, hold hands with a friend,'],['🦓','Use the zebra crossing, wait for the green,'],['⭐','Be the safest walker the road has ever seen!']]},
 {id:'s9',band:'junior',sub:'Mathematics',t:'Fractions Song',bg:'#C99400,#8A6600',bpm:104,l:[['⬆️','Numerator on the top tells how many parts you’ve got,'],['⬇️','Denominator underneath, the total parts is what you need,'],['🍕','A half is one of two, a quarter one of four,'],['➕','Make the bottoms match before you add some more!']]},
 {id:'s10',band:'junior',sub:'Science',t:'Planets in Order',bg:'#1A3F8A,#0B1F4B',bpm:100,l:[['☿','Mercury’s the closest, Venus is so hot,'],['🌍','Earth is where we live, and Mars is red a lot,'],['🪐','Jupiter is giant, Saturn wears a ring,'],['🔵','Uranus rolls on its side, Neptune’s blue and cold — let’s sing!']]},
 {id:'s11',band:'senior',sub:'Physics',t:'Newton’s Three Laws',bg:'#8A4FBF,#5A2C8A',bpm:108,l:[['🪨','First law: a thing at rest stays still unless a force says go,'],['⚖️','Second law: force is mass times acceleration, now you know,'],['🧱','Third law: push the wall, the wall pushes back the same,'],['🔁','Every action, equal and opposite reaction — that’s the game!']]},
 {id:'s12',band:'senior',sub:'Chemistry',t:'States of Matter',bg:'#B5487B,#7A2C52',bpm:100,l:[['🧊','Solids keep their shape, particles packed tight,'],['💧','Liquids flow and take the shape of the cup just right,'],['💨','Gases spread out everywhere, particles moving free,'],['🔥','Heat it up or cool it down — matter changes, you see!']]}
];
const GAMEBANK={
 count:{band:'early',e:'🔢',t:'Count & Tap',d:'Count the pictures and tap the number.',make:()=>{const n=1+Math.floor(Math.random()*10),em=['🍎','⚽','🐔','🌟','🚌','🐟'][Math.floor(Math.random()*6)];return q4('How many? '+em.repeat(n),n,1,12)}},
 letters:{band:'early',e:'🔤',t:'Letter Sounds',d:'Which picture starts with the letter?',make:()=>{const P=[['A','🍎 Apple'],['B','⚽ Ball'],['C','🐱 Cat'],['D','🐶 Dog'],['E','🥚 Egg'],['F','🐟 Fish'],['G','🐐 Goat'],['H','🏠 House'],['L','🦁 Lion'],['M','🥭 Mango'],['S','☀️ Sun'],['T','🌳 Tree']];const pick=P.sort(()=>Math.random()-.5).slice(0,4);return[`Which starts with “${pick[0][0]}”?`,shuffleKeep(pick.map(x=>x[1]),0)]}},
 colours:{band:'early',e:'🌈',t:'Rangi (Colours)',d:'Match the colour to its Kiswahili word.',make:()=>{const C=[['🔴','Nyekundu'],['🟢','Kijani'],['🟡','Njano'],['🔵','Bluu'],['⚫','Nyeusi'],['⚪','Nyeupe']];const p=C.sort(()=>Math.random()-.5).slice(0,4);return[`Rangi gani? ${p[0][0]}`,shuffleKeep(p.map(x=>x[1]),0)]}},
 times:{band:'upper',e:'✖️',t:'Times Table Race',d:'Answer multiplication facts fast.',make:()=>{const a=2+Math.floor(Math.random()*11),b=2+Math.floor(Math.random()*11);return q4(`${a} × ${b} = ?`,a*b,4,144)}},
 spell:{band:'upper',e:'🐝',t:'Spelling Bee',d:'Listen, then pick the correct spelling.',speak:true,make:()=>{const W=[['because','becuase','becaus','beacause'],['beautiful','beautifull','beatiful','buetiful'],['different','diffrent','diferent','differant'],['friend','freind','frend','friand'],['necessary','neccessary','necesary','nessesary'],['February','Febuary','Febrary','Februry'],['library','libary','librery','liberry'],['island','iland','ireland','islund']];const w=W[Math.floor(Math.random()*W.length)];return['🔊 Which spelling is correct?',shuffleKeep(w,0),w[0]]}},
 sort:{band:'upper',e:'🦁',t:'Living or Non-living?',d:'Sort things into living and non-living.',make:()=>{const L=[['🌳 Tree',0],['🪨 Stone',1],['🐄 Cow',0],['🚗 Car',1],['🍄 Mushroom',0],['💧 Water',1],['🐝 Bee',0],['📱 Phone',1]];const x=L[Math.floor(Math.random()*L.length)];return[`${x[0]} is…`,['Living','Non-living'],x[1]]}},
 conduct:{band:'junior',e:'⚡',t:'Science Sort',d:'Conductor or insulator? Solid, liquid or gas?',make:()=>{const L=[['Copper wire','Conductor'],['Plastic ruler','Insulator'],['Iron nail','Conductor'],['Rubber band','Insulator'],['Aluminium foil','Conductor'],['Dry wood','Insulator']],S=[['Ice','Solid'],['Milk','Liquid'],['Steam','Gas'],['Stone','Solid'],['Oil','Liquid'],['Oxygen','Gas']];if(Math.random()<.5){const x=L[Math.floor(Math.random()*L.length)];return[`${x[0]} is a…`,['Conductor','Insulator'],x[1]==='Conductor'?0:1]}const x=S[Math.floor(Math.random()*S.length)];return[`${x[0]} is a…`,['Solid','Liquid','Gas'],['Solid','Liquid','Gas'].indexOf(x[1])]}},
 frac:{band:'junior',e:'🍕',t:'Fraction Match',d:'Match fractions to decimals and percentages.',make:()=>{const F=[['1/2','0.5'],['1/4','0.25'],['3/4','0.75'],['1/5','0.2'],['2/5','0.4'],['1/10','0.1'],['3/10','0.3'],['1/8','0.125']];const p=F.sort(()=>Math.random()-.5).slice(0,4);return[`${p[0][0]} as a decimal?`,shuffleKeep(p.map(x=>x[1]),0)]}},
 elements:{band:'senior',e:'⚗️',t:'Element Symbols',d:'Know your periodic table.',make:()=>{const E=[['Sodium','Na'],['Potassium','K'],['Iron','Fe'],['Copper','Cu'],['Silver','Ag'],['Gold','Au'],['Lead','Pb'],['Calcium','Ca'],['Chlorine','Cl'],['Magnesium','Mg']];const p=E.sort(()=>Math.random()-.5).slice(0,4);return[`Symbol for ${p[0][0]}?`,shuffleKeep(p.map(x=>x[1]),0)]}},
 algebra:{band:'senior',e:'🧮',t:'Solve for x',d:'Quick linear equations.',make:()=>{const k=2+Math.floor(Math.random()*8),x=1+Math.floor(Math.random()*12),c=1+Math.floor(Math.random()*20);return q4(`${k}x + ${c} = ${k*x+c}. x = ?`,x,1,15)}},
 units:{band:'senior',e:'📏',t:'Physics Units',d:'Match the quantity to its SI unit.',make:()=>{const U=[['Force','Newton (N)'],['Energy','Joule (J)'],['Power','Watt (W)'],['Current','Ampere (A)'],['Pressure','Pascal (Pa)'],['Frequency','Hertz (Hz)'],['Charge','Coulomb (C)']];const p=U.sort(()=>Math.random()-.5).slice(0,4);return[`SI unit of ${p[0][0]}?`,shuffleKeep(p.map(x=>x[1]),0)]}}
};
function shuffleKeep(arr,correctIdx){const tagged=arr.map((v,i)=>[v,i===correctIdx]).sort(()=>Math.random()-.5);return Object.assign(tagged.map(x=>x[0]),{_c:tagged.findIndex(x=>x[1])})}
function q4(q,a,min,max){const s=new Set([a]);while(s.size<4){const v=a+Math.round((Math.random()-.5)*Math.max(6,a*.6));if(v>=min&&v<=max&&v!==a)s.add(v);if(s.size<4&&Math.random()<.05)s.add(a+s.size)}const o=[...s].sort(()=>Math.random()-.5);return[q,o.map(String),o.indexOf(a)]}
const normQ=r=>{const opts=r[1],c=r[2]!=null&&typeof r[2]==='number'?r[2]:opts._c;return{q:r[0],o:[...opts],c,word:r[2]&&typeof r[2]==='string'?r[2]:null}};
let LIBBAND=null,LIBTAB='songs';
function speak(text,lang,rate){try{if(!window.speechSynthesis)return null;const u=new SpeechSynthesisUtterance(text);u.lang=lang||'en-KE';u.rate=rate||1;u.pitch=1.15;speechSynthesis.speak(u);return u}catch(e){return null}}
VIEWS.library=el=>{
 const band=LIBBAND||myBand();
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#B5487B,#6B4FC9);color:#fff;border:0"><b style="font-size:17px">🎵 Songs, videos & games</b><div style="opacity:.9;font-size:13px;margin-top:4px">Learn by singing and playing — picked for each age and grade. Time here counts as learning time.</div></div>
 <div class="chips" id="lb">${Object.entries(BANDS).map(([k,[e,l]])=>`<button data-b="${k}" class="${k===band?'on':''}">${e} ${l}</button>`).join('')}</div>
 <div class="chips" id="lt">${[['songs','🎵 Sing-along videos'],['games','🎮 Learning games']].map(([k,l])=>`<button data-t="${k}" class="${k===LIBTAB?'on':''}">${l}</button>`).join('')}</div>
 <div class="list" id="lList"></div>`;
 const draw=()=>{if(LIBTAB==='songs'){const L=SONGS.filter(s=>s.band===band);$('#lList').innerHTML=L.map(s=>`<div class="card row" data-song="${s.id}" style="cursor:pointer"><span style="width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,${s.bg});display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0">${s.l[0][0]}</span><div style="flex:1"><b>${esc(s.t)}</b><div class="mut" style="font-size:12.5px">${s.sub} · ${BANDS[s.band][1]} · ${s.l.length} verses · ▶ sing-along</div></div><span class="mut">▶</span></div>`).join('')||'<div class="empty">More songs for this level are coming.</div>'}
  else{const G=Object.entries(GAMEBANK).filter(([,g])=>g.band===band);$('#lList').innerHTML=G.map(([k,g])=>`<div class="card row" data-game="${k}" style="cursor:pointer"><span style="font-size:34px">${g.e}</span><div style="flex:1"><b>${g.t}</b><div class="mut" style="font-size:12.5px">${g.d}</div><span class="chip y" style="margin-top:4px">Best: ${S['lib_'+k]||0}/10</span></div><span class="btn" style="padding:8px 14px">Play</span></div>`).join('')+(band==='junior'||band==='senior'?`<div class="card row" style="cursor:pointer;background:var(--sky);border:0" onclick="go('games')"><span style="font-size:28px">🕹️</span><div style="flex:1"><b>More in the Games Arcade</b><div class="mut" style="font-size:12.5px">Word Builder, Quiz Blitz, IQ Challenge & tournaments</div></div><span class="mut">›</span></div>`:'')}};
 draw();
 $('#lb').onclick=e=>{const b=e.target.dataset.b;if(b){LIBBAND=b;render()}};
 $('#lt').onclick=e=>{const t=e.target.dataset.t;if(t){LIBTAB=t;render()}};
 $('#lList').onclick=e=>{const s=e.target.closest('[data-song]'),g=e.target.closest('[data-game]');if(s)playSong(SONGS.find(x=>x.id===s.dataset.song));if(g)playLibGame(g.dataset.game)};
};
function playSong(s){
 let i=-1,timer=null,ac=null,beatT=null,playing=false,voice=true;
 sheet(`<div id="sv" style="height:min(380px,52vh);border-radius:18px;background:linear-gradient(160deg,${s.bg});color:#fff;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px">
  <div style="position:absolute;top:10px;left:12px;font-size:12px;font-weight:800;opacity:.9">🎵 ${esc(s.t)} · ${s.sub}</div>
  <div id="svE" style="font-size:86px;line-height:1;transition:transform .2s">${s.l[0][0]}</div>
  <div id="svL" style="font-size:21px;font-weight:800;margin-top:16px;max-width:420px;min-height:60px">Tap ▶ to sing along</div>
  <div id="svN" style="font-size:14px;opacity:.85;margin-top:8px;max-width:420px"></div>
  <div style="position:absolute;bottom:0;left:0;right:0;height:5px;background:rgba(255,255,255,.25)"><i id="svB" style="display:block;height:100%;width:0;background:#fff;transition:width .3s"></i></div></div>
 <div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1" id="svP">▶ Play</button><button class="btn ghost" style="flex:1" id="svV">🔊 Voice on</button><button class="btn ghost" style="flex:1" id="svR">⟲ Again</button></div>
 <div class="card" style="margin-top:10px;font-size:14px;line-height:1.7">${s.l.map((x,k)=>`<div data-ln="${k}">${x[0]} ${esc(x[1])}</div>`).join('')}</div>
 <p class="demo">Animated sing-along: the voice reads each line to a beat. Original Daro School Online song.</p>`);
 const per=Math.round(60000/s.bpm*8);
 const beat=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();let n=0;beatT=setInterval(()=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=n%4===0?110:n%2?220:160;g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.13);n++;const e=$('#svE');if(e)e.style.transform=n%2?'scale(1.12) rotate(-4deg)':'scale(1) rotate(3deg)'},60000/s.bpm)}catch(e){}};
 const stop=()=>{playing=false;clearTimeout(timer);clearInterval(beatT);try{speechSynthesis.cancel()}catch(e){}const p=$('#svP');if(p)p.textContent='▶ Play'};
 const step=()=>{if(!$('#sv')){stop();return}i++;if(i>=s.l.length){stop();i=-1;$('#svL').textContent='🎉 Well done! Sing it again?';$('#svB').style.width='100%';try{earn(1)}catch(e){}return}
  const [em,line]=s.l[i];$('#svE').textContent=em;$('#svL').textContent=line;$('#svN').textContent=s.l[i+1]?'Next: '+s.l[i+1][1]:'';$('#svB').style.width=((i+1)/s.l.length*100)+'%';
  document.querySelectorAll('[data-ln]').forEach(d=>{d.style.fontWeight=+d.dataset.ln===i?'800':'400';d.style.color=+d.dataset.ln===i?'var(--navy)':''});
  if(voice)speak(line,s.lang,.92);timer=setTimeout(step,per)};
 $('#svP').onclick=()=>{if(playing){stop();return}playing=true;$('#svP').textContent='⏸ Pause';beat();step()};
 $('#svV').onclick=()=>{voice=!voice;$('#svV').textContent=voice?'🔊 Voice on':'🔇 Voice off';if(!voice)try{speechSynthesis.cancel()}catch(e){}};
 $('#svR').onclick=()=>{stop();i=-1;$('#svP').click()};
 const bg=$('#sheetBg');const obs=new MutationObserver(()=>{if(!bg.classList.contains('show')){stop();obs.disconnect()}});obs.observe(bg,{attributes:true});
}
function playLibGame(k){
 const g=GAMEBANK[k];let r=0,score=0,cur=null;const ROUNDS=10;
 const show=()=>{if(r>=ROUNDS)return end();cur=normQ(g.make());
  sheet(`<div class="row"><span class="chip">${g.e} ${g.t}</span><span class="mut" style="margin-left:auto">${r+1} / ${ROUNDS} · ⭐ ${score}</span></div><div class="qbar"><i style="width:${r/ROUNDS*100}%"></i></div>
  <h2 style="font-size:${cur.q.length>40?20:26}px;margin:6px 0 16px;text-align:center;line-height:1.3">${esc(cur.q)}</h2>${g.speak?'<button class="btn ghost full" id="say" style="margin-bottom:10px">🔊 Hear the word again</button>':''}
  <div id="go">${cur.o.map((o,i)=>`<button class="opt" data-k="${i}" style="font-size:18px;text-align:center">${esc(o)}</button>`).join('')}</div>`);
  if(g.speak){speak(cur.word||cur.o[cur.c],'en-GB',.85);$('#say').onclick=()=>speak(cur.word||cur.o[cur.c],'en-GB',.8)}
  $('#go').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const ok=+b.dataset.k===cur.c;[...$('#go').children].forEach(x=>x.disabled=true);b.classList.add(ok?'right':'wrong');$('#go').children[cur.c].classList.add('right');if(ok)score++;r++;setTimeout(show,ok?600:1100)}};
 const end=()=>{S['lib_'+k]=Math.max(S['lib_'+k]||0,score);save();let c=0;try{c=earn(score>=8?2:score>=5?1:0)}catch(e){}
  sheet(`<div style="text-align:center;padding:10px"><div style="font-size:56px">${score>=8?'🌟':score>=5?'👏🏾':'💪🏾'}</div><h3>${score} / ${ROUNDS} correct</h3><p class="mut">${score>=8?'Superstar!':score>=5?'Great work — keep practising!':'Good try — play again to improve!'}${c?` · +${c} 🪙`:''}</p>
  <div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1" id="pa">Play again</button><button class="btn ghost" style="flex:1" onclick="closeSheet();render()">Done</button></div></div>`);$('#pa').onclick=()=>{r=0;score=0;show()}};
 show();
}
try{if(!LEARN_VIEWS.includes('library'))LEARN_VIEWS.push('library')}catch(e){}

/* ---------- driver portal: bus-only access, live-view passes, trip photos, transfers ---------- */
// live-view passes: one per family on the bus; valid until the end of the term, cancelled at once if the child leaves the bus, the parent leaves or the driver changes
DB.passes=store.get('passes',[]);
const drvSaved=store.get('busDrivers',null);if(drvSaved)BUSES.forEach(b=>{if(drvSaved[b.plate])b.driver=drvSaved[b.plate]});
function termEnd(){const L=(SVC.HOLIDAYS.KE&&SVC.HOLIDAYS.KE.list||[]).slice().sort((a,b)=>a.from.localeCompare(b.from));const now=todayISO();
 const inHol=L.find(h=>now>=h.from&&now<=h.to);const ref=inHol?inHol.to:now;const nx=L.find(h=>h.from>ref);
 if(nx){const d=new Date(nx.from+'T00:00');d.setDate(d.getDate()-1);return d.toISOString().slice(0,10)}const d=new Date();d.setDate(d.getDate()+90);return d.toISOString().slice(0,10)}
function passState(p){if(p.revoked)return{ok:false,why:p.revoked};if(todayISO()>p.exp)return{ok:false,why:'Term ended'};
 const r=riderOf(p.child);if(!r||r.bus!==p.bus)return revoke(p,'Child left this bus');
 if(busDriver(p.bus)!==p.driver)return revoke(p,'Driver changed');
 if(parentOf(p.child)[0]!==p.parent)return revoke(p,'Parent left');return{ok:true}}
function revoke(p,why){p.revoked=why;p.rt=today();saveDB('passes');return{ok:false,why}}
function issuePasses(plate,quiet){const exp=termEnd(),drv=busDriver(plate);let n=0;
 DB.riders.filter(r=>r.bus===plate).forEach(r=>{const parent=parentOf(r.n)[0];const has=DB.passes.find(p=>p.bus===plate&&p.child===r.n&&p.parent===parent&&passState(p).ok);
  if(has){if(has.exp!==exp){has.exp=exp}return}DB.passes.unshift({id:Date.now()+Math.random(),parent,child:r.n,bus:plate,driver:drv,issued:today(),exp});n++;
  if(!quiet)WA.send([{to:parent,act:{go:'bus'},text:`🚌 Live view of ${plate} is on for ${r.n} until ${niceDate(exp)} (end of term). Open Bus in Daro School Online any time to watch the bus live. – ${drv}, driver`}],'bus')});
 saveDB('passes');return n}
const passFor=(parent,child,plate)=>DB.passes.find(p=>p.parent===parent&&p.child===child&&p.bus===plate&&passState(p).ok);
if(!DB.passes.length)issuePasses('KDA 482Q',true);
const busOfUser=()=>{if(!USER)return null;if(USER.role==='driver')return USER.bus;const r=riderOf(USER.role==='student'?USER.n:myChild());return r?r.bus:null};
function canSeeBus(plate){if(!USER||!USER.approved||USER.school==null)return false;const r=USER.role;
 if(r==='admin'||r==='classteacher')return true;if(r==='driver')return USER.bus===plate&&busDriver(plate)===USER.n;
 if(r==='parent'){const c=myChild(),rr=riderOf(c);return !!rr&&rr.bus===plate&&!!passFor(USER.n,c,plate)}
 if(r==='student'){const rr=riderOf(USER.n);return !!rr&&rr.bus===plate}return false}

// trip photos: uploaded by the driver or school staff, seen only by people on that bus, deleted automatically after 7 days
const PHOTO_DAYS=7;
DB.tripPhotos=store.get('tripPhotos',[]);
const IDB={db:null,async open(){if(this.db)return this.db;this.db=await new Promise((ok,no)=>{const r=indexedDB.open('shule-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});return this.db},
 async tx(mode,fn){const db=await this.open();return new Promise((ok,no)=>{const t=db.transaction('p',mode),st=t.objectStore('p');const req=fn(st);t.oncomplete=()=>ok(req&&req.result);t.onerror=()=>no(t.error)})},
 put(id,v){return this.tx('readwrite',s=>s.put(v,id))},get(id){return this.tx('readonly',s=>s.get(id))},del(id){return this.tx('readwrite',s=>s.delete(id))}};
const MEM={};
async function photoSrc(id){if(MEM[id])return MEM[id];try{const v=await IDB.get(id);if(v)MEM[id]=v;return v}catch(e){return null}}
function purgePhotos(){const cut=Date.now()-PHOTO_DAYS*864e5,old=DB.tripPhotos.filter(x=>x.ts<cut);if(!old.length)return;old.forEach(x=>{delete MEM[x.id];IDB.del(x.id).catch(()=>{})});DB.tripPhotos=DB.tripPhotos.filter(x=>x.ts>=cut);saveDB('tripPhotos')}
purgePhotos();setInterval(purgePhotos,6*3600e3);
const canUpload=plate=>USER&&USER.approved&&(['admin','classteacher','teacher','staff'].includes(USER.role)||(USER.role==='driver'&&USER.bus===plate));
const tripLbl=k=>({am:'Morning pick-up',pm:'Afternoon drop-off',ev:'Event trip'})[k]||k;
function photosHTML(plate){const L=DB.tripPhotos.filter(x=>x.bus===plate).sort((a,b)=>b.ts-a.ts);const days=x=>Math.max(0,Math.ceil((x.ts+PHOTO_DAYS*864e5-Date.now())/864e5));
 return `<div class="sec-t">📷 Trip photos <span class="mut" style="font-size:12px;font-weight:600">${L.length} · deleted after ${PHOTO_DAYS} days</span></div>
 <div class="card" id="tp" data-bus="${esc(plate)}">${canUpload(plate)?`<div class="row" style="gap:8px;margin-bottom:10px"><select class="in" id="tpTrip" style="flex:1;margin:0">${['am','pm','ev'].map(k=>`<option value="${k}" ${k===BUS.trip?'selected':''}>${tripLbl(k)}</option>`).join('')}</select><label class="btn" style="cursor:pointer;white-space:nowrap">📤 Upload<input type="file" accept="image/*" multiple id="tpUp" style="display:none"></label></div>`:''}
 ${L.length?`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${L.map(x=>`<button data-ph="${x.id}" style="aspect-ratio:1;border-radius:10px;overflow:hidden;background:#E2E8ED;position:relative;padding:0"><img data-src="${x.id}" alt="" style="width:100%;height:100%;object-fit:cover"><span style="position:absolute;left:4px;bottom:4px;background:rgba(0,0,0,.55);color:#fff;font-size:10px;padding:1px 6px;border-radius:6px">${days(x)}d left</span></button>`).join('')}</div>
 <button class="btn ghost full" style="margin-top:10px" id="tpAll">⬇️ Download all (${L.length})</button>`:`<div class="mut" style="text-align:center;padding:12px">No photos yet.${canUpload(plate)?' Share moments from today’s trip — families on this bus will see them.':''}</div>`}
 <div class="mut" style="font-size:11.5px;margin-top:8px">🔒 Only the driver, school staff and families on ${esc(plate)} can see these. Photos delete themselves after ${PHOTO_DAYS} days.</div></div>`}
async function saveBlob(blob,filename){if(DL){try{await DL.save({filename,data:blob});return}catch(e){if(e&&e.code==='declined')return}}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.__shuleOk=true;document.body.appendChild(a);HTMLAnchorElement.prototype.click.call(a);a.remove()}
const dataBlob=async u=>(await fetch(u)).blob();
async function loadZip(){if(window.JSZip)return window.JSZip;for(const src of ['jszip.min.js','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js']){try{await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});if(window.JSZip)return window.JSZip}catch(e){}}throw new Error('zip')}
function bindPhotos(root){const box=root.querySelector('#tp');if(!box)return;const plate=box.dataset.bus;
 box.querySelectorAll('img[data-src]').forEach(async im=>{const s=await photoSrc(im.dataset.src);if(s)im.src=s});
 const up=box.querySelector('#tpUp');if(up)up.onchange=async e=>{const fs=[...e.target.files].slice(0,20);if(!fs.length)return;toast(`Uploading ${fs.length} photo${fs.length>1?'s':''}…`,'bus');
  for(const f of fs){const src=await shrink(f,1280),id='ph'+Date.now()+Math.random().toString(36).slice(2,6);MEM[id]=src;try{await IDB.put(id,src)}catch(err){}DB.tripPhotos.push({id,bus:plate,trip:box.querySelector('#tpTrip').value,by:USER.n,ts:Date.now(),date:today()})}
  saveDB('tripPhotos');WA.send(DB.riders.filter(r=>r.bus===plate).map(r=>({to:parentOf(r.n)[0],act:{go:'bus'},text:`📷 ${fs.length} new photo${fs.length>1?'s':''} from today’s ${tripLbl(box.querySelector('#tpTrip').value).toLowerCase()} on ${plate}. Available for ${PHOTO_DAYS} days.`})),'bus');render();toast('Photos shared with families on this bus','bus')};
 box.onclick=async e=>{const b=e.target.closest('[data-ph]');if(b){const x=DB.tripPhotos.find(p=>p.id===b.dataset.ph),src=await photoSrc(x.id);
   sheet(`<img src="${src||''}" style="width:100%;border-radius:14px"><div class="mut" style="margin:8px 0">${tripLbl(x.trip)} · ${esc(x.date)} · by ${esc(x.by)} · deletes in ${Math.max(0,Math.ceil((x.ts+PHOTO_DAYS*864e5-Date.now())/864e5))} days</div><div class="row" style="gap:8px"><button class="btn" style="flex:1" id="pDl">⬇️ Download</button>${x.by===USER.n||USER.role==='admin'?'<button class="btn ghost" style="flex:1" id="pDel">🗑 Delete</button>':''}</div>`);
   $('#pDl').onclick=async()=>saveBlob(await dataBlob(src),`${plate}-${x.trip}-${x.id}.jpg`.replace(/\s+/g,''));
   if($('#pDel'))$('#pDel').onclick=()=>{DB.tripPhotos=DB.tripPhotos.filter(p=>p.id!==x.id);IDB.del(x.id).catch(()=>{});saveDB('tripPhotos');closeSheet();render();toast('Photo deleted','bus')};return}
  if(e.target.id==='tpAll'){try{toast('Preparing photos…','bus');const Z=await loadZip(),z=new Z();for(const x of DB.tripPhotos.filter(p=>p.bus===plate)){const s=await photoSrc(x.id);if(s)z.file(`${x.date}-${tripLbl(x.trip)}-${x.id}.jpg`.replace(/\s+/g,'-'),s.split(',')[1],{base64:true})}saveBlob(await z.generateAsync({type:'blob'}),`${plate.replace(/\s/g,'')}-trip-photos.zip`)}catch(err){toast('Could not prepare the download here','alert')}}}}

const _busView=VIEWS.bus;
VIEWS.bus=el=>{const plate=busOfUser()||(USER&&['admin','classteacher'].includes(USER.role)?'KDA 482Q':null);
 if(!plate||!canSeeBus(plate)){const c=myChild(),rr=USER&&USER.role==='parent'?riderOf(c):null,old=rr&&DB.passes.find(p=>p.parent===USER.n&&p.child===c);
  el.innerHTML=lockedBox(rr&&old?`Your live view for ${esc(rr.bus)} ended: ${esc(passState(old).why||'expired')}. Ask the driver or school to turn it on again.`:'Live bus tracking is only for the driver, the head teacher, class teachers, and the families registered on this bus.',`<button class="btn ghost full" style="margin-top:12px" onclick="busChangeSheet&&busChangeSheet()">🔄 Ask to join or change bus</button>`);return}
 _busView(el);
 const pass=USER.role==='parent'?passFor(USER.n,myChild(),plate):null;
 el.insertAdjacentHTML('beforeend',`${pass?`<div class="card row" style="padding:12px"><span style="font-size:22px">🎫</span><div style="flex:1;font-size:13.5px"><b>Live view on until ${niceDate(pass.exp)}</b><div class="mut">End of term · stops if ${esc(myChild())} leaves this bus or the driver changes</div></div></div>`:''}
 <div class="row" style="gap:8px;margin-bottom:12px"><button class="btn ghost" style="flex:1" onclick="SO.chat('${esc(busDriver(plate))}')">💬 Message driver</button>${canCall()?`<button class="btn ghost" style="flex:1" onclick="SO.call('${esc(busDriver(plate))}',false)">📞 Call driver</button>`:''}</div>
 ${photosHTML(plate)}
 <div class="card" style="background:var(--sky);border:0;font-size:13px">🔒 Only the driver, the head teacher, class teachers and the families registered on ${esc(plate)} can see this bus.</div>`);
 bindPhotos(el);
};
const _drvView=VIEWS.driver;
VIEWS.driver=el=>{
 _drvView(el);if(!USER||USER.role!=='driver')return;
 const B=BUSES.find(b=>b.plate===USER.bus)||BUSES[0],rs=DB.riders.filter(r=>r.bus===B.plate);
 if(busDriver(B.plate)!==USER.n){el.innerHTML=lockedBox(`You are no longer the driver of ${esc(B.plate)}. Ask the school administrator.`);return}
 const P=DB.passes.filter(p=>p.bus===B.plate),act=P.filter(p=>passState(p).ok),ended=P.filter(p=>!passState(p).ok).slice(0,6);
 const inReq=DB.busReq.filter(x=>x.status==='Pending'&&x.to.startsWith(B.plate)),outReq=DB.busReq.filter(x=>x.status==='Pending'&&x.from.startsWith(B.plate));
 const heads=STAFFN('admin'),cts=STAFFN('classteacher');
 el.insertAdjacentHTML('afterbegin',`<div class="card" style="border:2px solid var(--green)"><b>📡 Live view for parents</b><div class="mut" style="font-size:13px;margin:4px 0 10px">Families on ${esc(B.plate)} can watch the bus until the end of term (${niceDate(termEnd())}). It stops by itself if a child leaves the bus, a parent leaves or the driver changes.</div>
  <div class="row" style="gap:8px"><div class="card" style="flex:1;margin:0;text-align:center;padding:10px"><div class="mut" style="font-size:12px">Active</div><b style="font-size:20px">${act.length}/${rs.length}</b></div><button class="btn" style="flex:2" id="llSend">🔔 Turn on for all families</button></div>
  ${ended.length?`<div class="mut" style="font-size:12px;margin-top:8px">Ended: ${ended.map(p=>`${esc(p.parent)} (${esc(passState(p).why)})`).join(' · ')}</div>`:''}</div>
  ${inReq.length?`<div class="card" style="border:2px solid var(--bus)"><b>🔄 Learners asking to join ${esc(B.plate)}</b>${inReq.map(x=>`<div style="padding:10px 0;border-top:1px solid var(--line);margin-top:8px"><b>${esc(x.n)}</b> <span class="mut">· ${esc(x.p)}</span><div class="mut" style="font-size:12.5px">${esc(x.from)} → <b>${esc(x.to)}</b> · ${esc(x.why)}</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn" style="flex:1;padding:9px" data-tr="${esc(x.n)}:ok">Accept onto my bus</button><button class="btn ghost" style="flex:1;padding:9px" data-tr="${esc(x.n)}:no">Decline</button></div></div>`).join('')}</div>`:''}`);
 el.insertAdjacentHTML('beforeend',`${photosHTML(B.plate)}<div class="sec-t">💬 Parents on this bus</div><div class="card">${rs.map(r=>{const [p]=parentOf(r.n);return `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><b style="font-size:14px">${esc(p)}</b><div class="mut" style="font-size:12px">${esc(r.n)} · ${esc(r.stop)}</div></div><button class="chip" onclick="SO.chat('${esc(p)}')">💬</button><button class="chip" onclick="SO.call('${esc(p)}',false)">📞</button></div>`}).join('')}</div>
  <div class="sec-t">🔒 Who can see ${esc(B.plate)}</div><div class="card" style="font-size:13.5px"><div class="timeline">
  <div>🧑🏾‍✈️ You (driver)</div><div>🛡 Head teacher: ${heads.map(esc).join(', ')||'—'}</div><div>🧑🏾‍🏫 Class teachers: ${cts.map(esc).join(', ')||'—'}</div>
  <div>👪 ${act.length} families with live view: ${act.map(p=>esc(p.child)).join(', ')||'—'}</div></div>
  ${outReq.length?`<div class="mut" style="font-size:12.5px;margin-top:6px">Leaving soon (waiting for the other bus): ${outReq.map(x=>esc(x.n)).join(', ')}</div>`:''}</div>`);
 $('#llSend').onclick=()=>{const n=issuePasses(B.plate);render();toast(n?`Live view turned on for ${n} more famil${n>1?'ies':'y'} until ${niceDate(termEnd())}`:'All families already have live view','bus')};
 bindPhotos(el);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b)return;const [n,a]=b.dataset.tr.split(':');SO.transfer(n,a==='ok',USER.n+' (driver)')});
};
// transfers can be accepted by the receiving driver or the administration
function transfer(n,ok,by){const x=DB.busReq.find(q=>q.n===n&&q.status==='Pending');if(!x)return;x.status=ok?'Approved':'Declined';x.by=by;
 if(ok){const [pl,st]=x.to.split(' · ');const r=riderOf(n);if(r)Object.assign(r,{bus:pl,stop:st});else DB.riders.push({n,p:x.p,bus:pl,stop:st});saveDB('riders');DB.passes.filter(p=>p.child===n&&p.bus!==pl).forEach(p=>passState(p));issuePasses(pl,true)}
 saveDB('busReq');const [p]=parentOf(n);WA.send([{to:p,act:ok?{go:'bus'}:null,text:ok?`✅ ${n} has been accepted on bus ${x.to} by ${by}. Live view of the new bus is on until the end of term; the old bus is no longer visible.`:`Your request to move ${n} to ${x.to} was declined by ${by}. Please message the school.`}],'bus');
 render();toast(`${n}: transfer ${ok?'accepted':'declined'} — parent notified`,'bus')}
// administration: change a bus driver (all live views for that bus end; the new driver turns them on again)
if(typeof adminTransport==='function'){const _at=adminTransport;adminTransport=function(pane){_at(pane);
 pane.insertAdjacentHTML('afterbegin',`<div class="card"><b>🧑🏾‍✈️ Bus drivers</b><div class="mut" style="font-size:12.5px;margin:2px 0 8px">Changing a driver ends parents’ live view of that bus until the new driver turns it on.</div>${BUSES.map((b,i)=>`<div class="row" style="gap:8px;margin-bottom:6px"><b style="flex:1;font-size:14px">${esc(b.plate)}</b><input class="in" style="flex:1.3;margin:0" data-drv="${i}" value="${esc(b.driver)}"></div>`).join('')}<button class="btn full" style="margin-top:6px" id="drvSave">Save drivers</button></div>`);
 const s=pane.querySelector('#drvSave');if(s)s.onclick=()=>{const map={};pane.querySelectorAll('[data-drv]').forEach(i=>{const b=BUSES[+i.dataset.drv],v=i.value.trim();if(v&&v!==b.driver){DB.passes.filter(p=>p.bus===b.plate&&!p.revoked).forEach(p=>{revoke(p,'Driver changed');WA.send([{to:p.parent,text:`🚌 ${b.plate} has a new driver (${v}). Live view will be turned on again by the new driver.`}],'bus')});b.driver=v}map[b.plate]=b.driver});store.set('busDrivers',map);render();toast('Drivers saved','bus')}}}

/* ---------- PDFs work everywhere: download, print or send inside Daro School Online ---------- */
savePDF=async function(title,meta,sections,filename){
 toast('Preparing printable PDF…','book');
 try{const J=await loadJsPDF(),d=new J({unit:'mm',format:'a4'});let y=16;const W=180;
  const add=(t,sz,b,c)=>{d.setFont('helvetica',b?'bold':'normal');d.setFontSize(sz);d.setTextColor(...(c||[20,33,43]));d.splitTextToSize(plain(t),W).forEach(l=>{if(y>282){d.addPage();y=16}d.text(l,15,y);y+=sz*.47})};
  add('DARO SCHOOL ONLINE',9,true,[160,120,0]);add(title,18,true,[14,59,92]);add(meta,10,false,[93,107,118]);y+=2;d.setDrawColor(226,232,237);d.line(15,y,195,y);y+=6;
  sections.forEach(s=>{add(s.h,13,true,[14,59,92]);y+=1;s.lines.forEach(l=>{add(l,11,false);y+=1.2});y+=4});
  add('Daro School Online supports your school - it does not replace it.',8.5,false,[93,107,118]);
  const blob=d.output('blob'),file=new File([blob],filename,{type:'application/pdf'});
  if(window.shareOrPrint){window.shareOrPrint({title,file,onDownload:async()=>{if(DL){try{await DL.save({filename,data:blob})}catch(e){}}else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.__shuleOk=true;document.body.appendChild(a);HTMLAnchorElement.prototype.click.call(a);a.remove()}}});return}
  if(DL){await DL.save({filename,data:blob});toast('Saved — ready to print or share','book');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();a.remove()}
 catch(e){if(e&&e.code==='declined')return;toast('Could not create the PDF here','alert')}
};

/* ---------- menus, home cards, routes ---------- */
const addFeat=(f,before)=>{if(FEAT.some(x=>x[0]===f[0]))return;const i=FEAT.findIndex(x=>x[0]===before);FEAT.splice(i<0?FEAT.length:i,0,f)};
addFeat(['library','Songs, videos & games','🎵','#FCE9F1','learn','songs music sing video games kids age grade early pp1 nursery'],'calendar');
addFeat(['results','Results & report cards','📊','#EAF3FA','learn','exam marks report card grades performance',()=>member(USER.school)],'calendar');
addFeat(['fees','School fees','💳','#E3F5EC','manage','fees balance paybill mpesa statement bursar receipt',()=>member(USER.school)&&['parent','bursar','admin'].includes(USER.role)],'admin');
addFeat(['messages','Messages & calls','💬','#EAF3FA','life','messages chat call inbox notifications updates teacher driver bursar',()=>USER&&USER.approved&&USER.school!=null],'holidays');
Object.assign(TITLES,{fees:'School Fees',results:'Results',messages:'Messages',library:'Songs, Videos & Games'});
Object.assign(PARENT,{fees:'more',results:'learn',messages:'home',library:'learn'});
['parent','student','classteacher','admin'].forEach(r=>{const q=QUICK[r];if(!q)return;const add=r==='parent'?['messages','fees','results']:r==='student'?['library','results','messages']:r==='classteacher'?['messages','results']:['messages','fees'];add.forEach(x=>{if(!q.includes(x))q.splice(Math.min(3,q.length),0,x)});if(q.length>8)q.length=8});
const _home=VIEWS.home;
VIEWS.home=el=>{_home(el);if(!USER||!member(USER.school))return;const h=el.querySelector('.hello');if(!h)return;
 {const u=unread();if(u)h.insertAdjacentHTML('afterend',`<div class="card row" onclick="go('messages')" style="cursor:pointer;border:2px solid var(--navy2)"><span style="font-size:26px">💬</span><div style="flex:1"><b>${u} new message${u>1?'s':''}</b><div class="mut">School updates and chats</div></div><span class="mut">›</span></div>`)}
 if(USER.role==='parent'){const a=accOf(myChild());if(a&&bal(a)>0)h.insertAdjacentHTML('afterend',parentFeeCard(a,true))}
 if(canFees()){autoRemind();const out=DB.feeAcc.reduce((s,a)=>s+bal(a),0),n=DB.feeAcc.filter(a=>bal(a)>0).length;h.insertAdjacentHTML('afterend',`<div class="card row" onclick="go('fees')" style="cursor:pointer"><span style="font-size:26px">💳</span><div style="flex:1"><b>Fees: ${ksh(out)} outstanding</b><div class="mut">${n} learners with a balance · due ${niceDate(DB.feeCfg.due)}</div></div><span class="mut">›</span></div>`)}
 if(['student'].includes(USER.role)||['early','upper'].includes(myBand())){h.insertAdjacentHTML('afterend',`<div class="card row" onclick="go('library')" style="cursor:pointer;background:linear-gradient(135deg,#FCE9F1,#F1ECFB);border:0"><span style="font-size:28px">🎵</span><div style="flex:1"><b>Sing, watch & play</b><div class="mut">${SONGS.filter(s=>s.band===myBand()).length} songs and ${Object.values(GAMEBANK).filter(g=>g.band===myBand()).length} games for ${BANDS[myBand()][1]}</div></div><span class="mut">›</span></div>`)}
};

window.SO={WA,chat,call,newChat,sendFile,absent,pay:n=>payFeesSheet(accOf(n)),statement:n=>statementPDF(accOf(n)),feeSetup,reportPDF:(id,n)=>reportPDF(DB.results.find(r=>r.id===id),n),transfer,canSeeBus,issuePasses,_ff:'all',_rid:null};
try{render()}catch(e){}
})();
