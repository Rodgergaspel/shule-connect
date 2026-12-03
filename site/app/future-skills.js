/* =========================================================
   v3.3 AI & FUTURE SKILLS + SHULE OFFICE
   Understand AI · prompting (KAZI recipe + prompt coach) · human skills that
   don't need AI (unplugged challenges) · living and working with AI and new
   technology. Lessons by band (PP1 to Grade 12), quizzes, the AI promise,
   and a teacher guide.
   ========================================================= */
(function(){
if(window.FS)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const E=['early'],U=['upper'],J=['junior'],SN=['senior'],UJ=['upper','junior'],JS=['junior','senior'],UJS=['upper','junior','senior'],ALL=['early','upper','junior','senior'];
const TRACKS={ai:['🤖','Understand AI','#2D5BD0','#E8F0FE'],prompt:['✍️','Prompting','#7A3FC4','#F1ECFB'],human:['🧠','Human skills','#1E8A5A','#E3F5EC'],coexist:['🌍','Living with AI & tech','#C2563A','#FDF0E6']};

/* ---------- lessons: s = key points, ex = example, tr = try it, tk = talk about it ---------- */
const L=[
// Understand AI
{id:'ai1',k:'ai',b:E,e:'🤖',t:'What is a computer helper?',s:['Some computers can talk, draw and answer questions. We call this AI.','AI is not alive. It has no feelings and it does not know you.','People made AI. People must check what it says.'],ex:'When a phone says "Turn left" on a map, a computer helper is working.',tr:'Point to 3 things at home or school that use a screen or a voice helper.',tk:'Is a talking phone a person? Why not?'},
{id:'ai2',k:'ai',b:E,e:'🙋🏾',t:'Ask a grown-up first',s:['Only use AI with a parent or teacher nearby.','Never tell a computer your full name, home, school or phone number.','If something on a screen makes you feel bad, tell a grown-up.'],ex:'Amani wanted a story about a lion. She asked her teacher to help her type it.',tr:'Practise saying: "I need help with the computer, please."',tk:'Who are the grown-ups you can ask for help?'},
{id:'ai3',k:'ai',b:UJ,e:'🧩',t:'How AI learns from patterns',s:['AI learns by looking at millions of examples, like many photos of cats, until it spots patterns.','It does not "understand" like you do. It predicts what usually comes next.','More and better examples make AI better. Poor examples make it worse.'],ex:'After seeing thousands of maize leaves, an app can guess if a leaf has a disease from a farmer\'s photo.',tr:'Sort 10 pictures (or drawings) into "animals" and "not animals". Write the rule you used — that rule is a pattern.',tk:'If an app only saw photos of brown cows, would it know a black-and-white cow?'},
{id:'ai4',k:'ai',b:UJS,e:'⚠️',t:'AI can be wrong (and sound sure)',s:['AI chatbots sometimes invent facts, names, dates or quotes. This is called a "hallucination".','AI can sound confident even when it is wrong.','Always check important facts in a textbook, a trusted website or with a teacher.'],ex:'A chatbot said Mt Kenya is the highest mountain in Africa. It is Kilimanjaro.',tr:'Ask an AI (with your teacher) 3 questions you already know the answers to. Did it get all of them right?',tk:'Why is a confident wrong answer more dangerous than "I don\'t know"?'},
{id:'ai5',k:'ai',b:JS,e:'⚖️',t:'Bias: when AI is unfair',s:['AI learns from data made by people, so it can copy people\'s unfairness.','If data misses some groups (for example African faces, Kiswahili or Sheng), the AI works worse for them.','Fair AI needs diverse data and people who test it — including Africans building it.'],ex:'Some early face-recognition tools made more mistakes with darker skin because they were trained mostly on lighter-skinned faces.',tr:'Ask an image AI for "a doctor" and "a nurse" 5 times each. Note who appears. Is it fair?',tk:'Who should check that AI is fair in Kenya?'},
{id:'ai6',k:'ai',b:JS,e:'🔐',t:'Your data and privacy',s:['What you type into many AI tools can be stored and used to train them.','Never share ID numbers, passwords, M-Pesa PINs, health details or photos of others without permission.','Read who owns a tool and whether you can delete your history.'],ex:'A student pasted a friend\'s private message into a chatbot to ask for advice. That message is now outside their control.',tr:'Write 5 things you will never type into an AI tool.',tk:'Is a free app really free? What do you give instead?'},
{id:'ai7',k:'ai',b:SN,e:'🧠',t:'Kinds of AI you meet',s:['Predictive AI: forecasts (weather, credit scoring, crop yields).','Generative AI: makes text, images, audio, video and code.','Computer vision and speech: reading photos, voices and handwriting.','Agents: AI that takes steps for you, like booking or filling forms — powerful, so keep a human in charge.'],ex:'Kenyan banks use predictive AI to spot fraud on mobile money; farmers use vision AI to check crops.',tr:'Make a table: 6 AI tools you know, their kind, what they do well, and one risk.',tk:'Which kind of AI will change your dream career most?'},

// Prompting
{id:'pr1',k:'prompt',b:E,e:'🗣️',t:'Asking clearly',s:['Good questions get good answers — from people and from computers.','Say what you want, and add one detail.','"Tell me about animals" is big. "Tell me 3 facts about elephants" is clear.'],ex:'Not clear: "A song." Clear: "A short song about washing hands for small children."',tr:'Make a question clearer: "Tell me about food" → ______',tk:'Why does a clear question help your teacher too?'},
{id:'pr2',k:'prompt',b:UJS,e:'🍲',t:'The KAZI prompt recipe',s:['K — Kazi (task): start with an action word: explain, list, compare, quiz me, plan.','A — About: who it is for and the background: "for a Grade 6 learner in Kenya".','Z — Zoom in on the format: "in 5 bullet points", "a table", "under 100 words", "in Kiswahili".','I — Inspect: check it, then improve: "Ask me questions first", "Show your sources", "What might be wrong here?"'],ex:'Weak: "photosynthesis". KAZI: "Explain photosynthesis for a Grade 7 learner in Kenya, using a maize plant as the example, in 5 short steps. Then give me 3 quiz questions."',tr:'Open the Prompt coach and turn a one-word prompt into a full KAZI prompt that scores 4/4.',tk:'Which part of KAZI do people forget most?'},
{id:'pr3',k:'prompt',b:UJS,e:'🎓',t:'Use AI as a tutor, not a cheat',s:['Ask AI to teach you, not to do your work: "Give me hints, not the answer."','Ask it to quiz you, explain your mistakes, or give a similar practice question.','Always tell your teacher when and how you used AI. Copying AI work as your own is cheating.'],ex:'Cheat prompt: "Write my composition about my holiday." Tutor prompt: "Here is my composition. Point out 3 ways to improve it, but don\'t rewrite it."',tr:'Rewrite these into tutor prompts: "Solve question 4", "Write my essay on pollution".',tk:'If AI did your homework, what would you learn? What happens in the exam?'},
{id:'pr4',k:'prompt',b:JS,e:'🔁',t:'Improve with follow-ups',s:['The first answer is a draft. Talk back: "Shorter", "Simpler", "Give a Kenyan example", "Turn it into a table".','Give examples of what you want ("like this: …").','Ask it to check itself: "List any facts above that I should double-check."'],ex:'"Make it simpler" → "Now add a real example from Kisumu" → "Now give me 5 flashcards."',tr:'Take one answer and improve it with 3 follow-up prompts. Which change helped most?',tk:'How is chatting with AI like editing your own work?'},
{id:'pr5',k:'prompt',b:SN,e:'🛠️',t:'Prompting for real work',s:['Give a role: "Act as a career counsellor / an examiner / a customer".','Give constraints: budget, time, word count, audience, tone.','For big tasks, split into steps: outline → draft → check → final.','Never paste secrets, and always verify numbers, laws and medical advice with a professional.'],ex:'"Act as a small-business coach. I sell mandazi near a school with KSh 2,000 a week. Suggest 5 ways to increase sales. Use a table: idea, cost, risk."',tr:'Write a prompt to plan a 4-week revision timetable for your subjects, with rest days. Check it is realistic.',tk:'Where should a human always make the final decision?'},

// Human skills
{id:'hu1',k:'human',b:E,e:'🤝🏾',t:'Kind hands, kind words',s:['Sharing, helping and saying sorry are things only people can truly do for each other.','Playing together teaches turn-taking and fairness.','A hug from family can\'t come from a computer.'],ex:'Baraka helped a new classmate find the toilets on her first day.',tr:'Do one kind thing today and tell your family about it.',tk:'How do you feel when someone helps you?'},
{id:'hu2',k:'human',b:E,e:'✋🏾',t:'Making with my hands',s:['Drawing, building, planting and cooking use your hands and your brain together.','Mistakes are part of making.','Things you make yourself are special.'],ex:'Make a car from a bottle, bottle tops and sticks.',tr:'Build something from things you find at home. Show a grown-up.',tk:'What would you like to learn to make?'},
{id:'hu3',k:'human',b:UJS,e:'🔍',t:'Critical thinking',s:['Ask: Who said this? How do they know? What is the evidence? Who gains if I believe it?','Look for at least two trusted sources.','Notice feelings: if a message makes you very angry or scared, slow down — it may be designed to trick you.'],ex:'A WhatsApp forward says "Drinking hot water cures malaria." Check with the Ministry of Health or a doctor — it is false.',tr:'Find one claim online or in a forward. Answer the 4 questions above about it.',tk:'Why do false stories spread faster than true ones?'},
{id:'hu4',k:'human',b:UJS,e:'💡',t:'Creativity and original ideas',s:['AI remixes what already exists. People can notice new problems in their own community.','Ideas come from curiosity, mixing different things, and trying many times.','Your culture, language and experiences are things no AI has lived.'],ex:'A Grade 8 class designed a simple rainwater tank alarm from a bottle and a bell after the school tank overflowed.',tr:'List 10 problems you see at school or home. Pick one and sketch 3 solutions — no screens.',tk:'What can you create that AI never could, because only you have lived it?'},
{id:'hu5',k:'human',b:UJS,e:'🗣️',t:'Communication and teamwork',s:['Listen fully before you reply. Repeat back what you heard.','Speak clearly to a group; write simply.','Teams beat individuals: share roles, agree, and respect each other.'],ex:'In a group project, one researches, one draws, one presents, one keeps time — and all check the work.',tr:'Explain how to make chai to a partner without using your hands. Did they understand?',tk:'What makes a good team member?'},
{id:'hu6',k:'human',b:JS,e:'❤️',t:'Empathy, care and leadership',s:['Jobs that need trust and care — nursing, teaching, counselling, caring for elders and children — need humans.','Leaders take responsibility, make fair decisions and support others.','Ethics: knowing right from wrong when nobody is watching.'],ex:'A prefect noticed a quiet student eating alone and invited her to join the group.',tr:'Interview a nurse, teacher or community leader: what part of their job could AI never do?',tk:'Would you trust a robot to comfort a sick child? Why?'},
{id:'hu7',k:'human',b:JS,e:'🔧',t:'Hands-on trades and real-world skills',s:['Plumbers, electricians, mechanics, builders, tailors, chefs, farmers and solar technicians work in the physical world — hard for AI to replace.','Many trades now use smart tools; a skilled hand who also uses technology earns more.','TVET colleges in Kenya train for these careers.'],ex:'A solar installer uses a phone app to size panels, but climbs the roof and wires it by hand.',tr:'Learn one practical skill this term: fixing a puncture, sewing a button, a simple meal, planting a kitchen garden.',tk:'Which trade would you like to try?'},
{id:'hu8',k:'human',b:UJS,e:'🧮',t:'Brain power without a screen',s:['Mental maths, handwriting, reading whole books and memorising help your brain grow.','In exams and real life you won\'t always have a phone.','Deep focus — 25 minutes without notifications — is a rare superpower.'],ex:'Work out 15% of KSh 400 in your head: 10% is 40, 5% is 20, so 60.',tr:'Do a 25-minute "phone-down" study session. How much did you finish?',tk:'What do you lose if a machine always thinks for you?'},

// Living with AI and new technology
{id:'co1',k:'coexist',b:E,e:'⏰',t:'Screen time and play time',s:['Screens are fun, but our bodies need to run, play and sleep.','Stop when a grown-up says time is up.','Play outside every day.'],ex:'Watch one learning video, then go and play a game outside.',tr:'Draw your day: school, play, food, sleep — and a little screen time.',tk:'What is your favourite game without a screen?'},
{id:'co2',k:'coexist',b:UJS,e:'🎭',t:'Deepfakes, scams and fake news',s:['AI can make fake voices, videos and photos that look real.','Scammers may fake a relative\'s voice asking for money — call back on a number you know.','Never send money, codes or PINs because a message tells you to hurry.'],ex:'"Hi, it\'s your uncle, my phone is off, send KSh 1,000 to this number." Call your uncle first.',tr:'Make a family "safe word" to check a call or message is real.',tk:'How can you tell a video might be fake?'},
{id:'co3',k:'coexist',b:UJS,e:'🛰️',t:'New technology around us',s:['Drones map farms and deliver medicine; solar powers homes and schools.','Mobile money changed how Kenyans pay and save.','Robots, 3D printers, electric motorbikes and smart farming are growing in Africa.'],ex:'Electric boda bodas and solar mini-grids are being used in parts of Kenya.',tr:'Find one new technology used in your county. Who does it help?',tk:'Which new technology would most help your community?'},
{id:'co4',k:'coexist',b:JS,e:'💼',t:'Jobs are changing, not ending',s:['AI changes tasks inside jobs more often than it removes whole jobs. People who use AI well may replace people who don\'t.','New jobs appear: AI trainers, data labellers, drone pilots, cybersecurity analysts, solar and EV technicians.','Lifelong learning matters: keep learning new skills after school.'],ex:'An accountant uses AI to sort receipts in minutes, then spends the time advising clients.',tr:'Pick a career. List 3 tasks AI could help with and 3 tasks that still need a person.',tk:'Which skills will still matter in 20 years?'},
{id:'co5',k:'coexist',b:JS,e:'💻',t:'Become a creator, not just a user',s:['Learn the basics of coding (Scratch, then Python), data and how the internet works.','Build things: a website, a simple app, a robot, a spreadsheet budget.','Africa needs people who build AI for African problems and languages.'],ex:'Kenyan developers have built apps for farmers, health workers and Kiswahili speech.',tr:'Make a simple Scratch game or a budget spreadsheet this month.',tk:'What problem would you solve with your own app?'},
{id:'co6',k:'coexist',b:SN,e:'🛡️',t:'Cyber safety and your digital footprint',s:['Use long passphrases and 2-step verification; never reuse passwords.','What you post stays: employers and universities may look.','Kenya\'s Data Protection Act gives you rights over your personal data.'],ex:'A strong passphrase: "Ugali-Mboga-Tuesday-42!" is long and memorable.',tr:'Check your privacy settings on one app with a parent or teacher.',tk:'What would you like an employer to find when they search your name?'},
{id:'co7',k:'coexist',b:SN,e:'🧭',t:'Your future-ready plan',s:['Mix three kinds of skills: human skills, a practical or professional skill, and smart use of technology.','Build a portfolio: projects, volunteering, certificates — not only grades.','Use AI to explore careers and practise interviews, but decide with mentors and family.'],ex:'Wanjiru loves biology, volunteers at a clinic, and learns data skills — ready for health tech careers.',tr:'Write your plan: 1 human skill, 1 practical skill and 1 tech skill to build this year.',tk:'Who can mentor you?'},
];

/* ---------- quiz bank ---------- */
const Q=[
['ai',E,'Is a computer helper alive?',['No, people made it','Yes, it is a person','It is an animal'],0],
['ai',E,'What should you NEVER tell a computer?',['Your home and phone number','Your favourite colour','A colour you like'],0],
['ai',ALL,'Who should check what AI says?',['People — you and grown-ups','Nobody','Only the AI'],0],
['ai',UJS,'How does AI mostly learn?',['From lots of examples and patterns','By going to school','By dreaming'],0],
['ai',UJS,'An AI "hallucination" is when it…',['Invents wrong facts confidently','Gets tired','Turns off'],0],
['ai',UJS,'The best way to check an AI fact is…',['A textbook, trusted site or teacher','Ask the same AI again','Believe it if it sounds sure'],0],
['ai',JS,'AI can be unfair (biased) because…',['It learns from data that may be unfair or incomplete','It is angry','It is always fair'],0],
['ai',JS,'Which is safe to type into a chatbot?',['A general question about photosynthesis','Your M-Pesa PIN','Your friend\'s private chat'],0],
['ai',SN,'Generative AI is AI that…',['Creates text, images, audio or code','Only predicts the weather','Only counts money'],0],
['prompt',E,'Which question is clearer?',['Tell me 3 facts about elephants','Animals','Tell me stuff'],0],
['prompt',UJS,'In KAZI, "K" stands for…',['Kazi — the task, with an action word','Kenya','Keyboard'],0],
['prompt',UJS,'Which prompt is a TUTOR prompt?',['Give me hints for question 4, not the answer','Solve question 4 for me','Write my homework'],0],
['prompt',UJS,'Adding "for a Grade 6 learner" helps because…',['It tells the AI who it is for','It makes it longer','It is required'],0],
['prompt',UJS,'"In 5 bullet points" is which part of KAZI?',['Z — Zoom in on the format','K — task','I — inspect'],0],
['prompt',JS,'The first AI answer is best treated as…',['A draft to improve with follow-ups','The final answer','Always wrong'],0],
['prompt',JS,'If you used AI on your assignment you should…',['Tell your teacher how you used it','Hide it','Copy it all'],0],
['prompt',SN,'For medical or legal answers from AI you should…',['Check with a qualified professional','Trust it fully','Share it as fact'],0],
['human',E,'Which can only people truly give?',['A hug and kindness','A song from a speaker','A picture on a screen'],0],
['human',UJS,'A message makes you very angry. First you should…',['Slow down and check it','Forward it to everyone','Reply angrily'],0],
['human',UJS,'Good listening means…',['Listening fully, then repeating back what you heard','Waiting to talk','Looking at your phone'],0],
['human',UJS,'Mental maths: 10% of KSh 500 is…',['KSh 50','KSh 5','KSh 500'],0],
['human',JS,'Which job is hardest for AI to replace?',['A nurse caring for patients','Sorting a list','Spelling check'],0],
['human',JS,'Where can you train as an electrician in Kenya?',['A TVET college','Only abroad','Nowhere'],0],
['coexist',E,'After screen time you should…',['Go and play or rest','Watch more forever','Stay up late'],0],
['coexist',UJS,'"Uncle" messages asking for money urgently. You…',['Call uncle on a number you know','Send money fast','Share your PIN'],0],
['coexist',UJS,'A deepfake is…',['A fake video, voice or photo made with AI','A deep swimming pool','A type of fish'],0],
['coexist',JS,'AI most often…',['Changes tasks inside jobs','Ends every job','Does nothing'],0],
['coexist',JS,'Which is a NEW tech job?',['Drone pilot','None','Only farming by hand'],0],
['coexist',SN,'A strong password is…',['A long passphrase used only once','123456','Your name'],0],
['coexist',SN,'Kenya\'s law about personal data is the…',['Data Protection Act','Traffic Act','Wildlife Act'],0],
];

/* ---------- unplugged challenges (skills that don't need AI) ---------- */
const CH={early:['Tell a story to your family using only your voice','Build a tower from 10 things at home','Sort beans by colour and count them','Plant a seed and water it every day','Draw your family and name everyone','Help set the table for supper'],
 upper:['Write a letter by hand to a grandparent','Do 20 mental-maths sums in 5 minutes','Fix or make something with your hands','Read a whole short book and retell it','Interview an elder about life before phones','Plan and cook a simple meal with a grown-up'],
 junior:['Debate a topic with a friend — one for, one against','Design a solution to a school problem on paper','Teach a younger child something new','Make a monthly budget for pocket money','Learn a practical skill: sew, repair, plant','Spend a day with no social media and journal it'],
 senior:['Volunteer in your community for one afternoon','Mentor a younger student for a month','Start a tiny business plan and test it','Write a 500-word opinion piece without AI','Learn a trade skill from a fundi','Organise a team event from plan to finish']};

/* ---------- prompt coach (offline) ---------- */
const VERB=/\b(explain|list|compare|summari[sz]e|describe|quiz|test|plan|create|write|make|give|suggest|check|teach|help|translate|show|outline|define|solve|design|draft|improve|review|eleza|andika|orodhesha)\b/i;
const ABOUT=/\b(for (a|my|grade|form|class|children|kids|learners?|students?|beginners?|parents?)|grade \d+|form \d|pp[12]|kenya|kenyan|kiswahili|because|i am|i'm|my (teacher|class|school)|background|context|using .* example|act as|you are)\b/i;
const FORMAT=/\b(\d+\s*(bullet|points?|steps?|words?|sentences?|questions?|lines?|ideas?|examples?)|bullet|table|list|steps?|paragraphs?|short|simple|in kiswahili|in english|flashcards?|under \d+|poem|song|chart|outline|summary)\b/i;
const INSPECT=/\b(ask me|check|sources?|evidence|double-check|what might be wrong|mistakes?|hints?|not the answer|don't (give|tell)|quiz me|explain (why|your)|step by step|verify|feedback|improve)\b/i;
const CHEAT=/\b(write my|do my|solve (my|this|question)|answer (for me|my)|complete my|my (homework|assignment|essay|composition|exam))\b/i;
const PRIV=/(\b07\d{8}\b|\b01\d{8}\b|\+254|\bpin\b|password|id number|\bid no|nambari ya kitambulisho|\b\d{7,8}\b)/i;
function coach(p){const r={k:VERB.test(p),a:ABOUT.test(p),z:FORMAT.test(p),i:INSPECT.test(p)};r.score=[r.k,r.a,r.z,r.i].filter(Boolean).length;r.cheat=CHEAT.test(p)&&!/hints?|not the answer|feedback|point out|improve/i.test(p);r.priv=PRIV.test(p);r.short=p.trim().split(/\s+/).length<6;return r}
function better(p){const topic=(p.replace(/[?.!]/g,'').replace(CHEAT,'').trim().split(/\s+/).slice(-6).join(' '))||'your topic';const g=(USER&&USER.grade)?('Grade '+String(USER.grade).replace(/\D/g,'')||USER.grade):'my grade';
 return `Explain ${topic} for a ${g} learner in Kenya, using an everyday example. Use 5 short bullet points. Then ask me 3 questions to check I understood, and tell me which facts I should double-check in my textbook.`}

/* ---------- state ---------- */
const st=()=>{if(!S.fs)S.fs=store.get('fs',null)||{done:{},quiz:{},ch:{},promise:false};return S.fs};
let TRK='ai',BAND=null;
const bandNow=()=>BAND||myBand();
const lessonsFor=(k,b)=>L.filter(x=>x.k===k&&x.b.includes(b));
const prog=b=>{const all=L.filter(x=>x.b.includes(b));const d=all.filter(x=>st().done[x.id]).length;return[d,all.length]};

VIEWS.future=el=>{
 const b=bandNow(),[d,n]=prog(b);const s=st();
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#0B2A44,#2D5BD0 60%,#7A3FC4);color:#fff;border:0">
  <b style="font-size:18px">🚀 AI & Future Skills</b><div style="opacity:.92;font-size:13.5px;margin-top:4px">Use AI wisely, ask it good questions, grow the skills machines can't copy, and get ready for tomorrow's jobs.</div>
  <div style="background:rgba(255,255,255,.2);border-radius:99px;height:8px;margin-top:12px;overflow:hidden"><i style="display:block;height:100%;width:${n?d/n*100:0}%;background:#F5B700"></i></div>
  <div style="font-size:12.5px;margin-top:6px;opacity:.9">${d} of ${n} lessons done for ${BANDS[b][1]}${s.promise?' · ✅ AI promise signed':''}</div></div>
 <div class="chips" id="fb">${Object.entries(BANDS).map(([k,[e,l]])=>`<button data-b="${k}" class="${k===b?'on':''}">${e} ${l}</button>`).join('')}</div>
 <div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0">
  <button class="card" id="fCoach" style="margin:0;text-align:left;background:#F1ECFB;border:0"><div style="font-size:26px">✍️</div><b>Prompt coach</b><div class="mut" style="font-size:12.5px">Score your prompt with KAZI</div></button>
  <button class="card" id="fCh" style="margin:0;text-align:left;background:#E3F5EC;border:0"><div style="font-size:26px">🌱</div><b>Unplugged challenges</b><div class="mut" style="font-size:12.5px">Skills with no screen</div></button>
  <button class="card" id="fQuiz" style="margin:0;text-align:left;background:#FFF4D1;border:0"><div style="font-size:26px">🏆</div><b>AI quiz</b><div class="mut" style="font-size:12.5px">${s.quiz[b]!=null?'Best: '+s.quiz[b]+'/10':'10 questions'}</div></button>
  <button class="card" id="fPromise" style="margin:0;text-align:left;background:#FDECEC;border:0"><div style="font-size:26px">🤝🏾</div><b>My AI promise</b><div class="mut" style="font-size:12.5px">${s.promise?'Signed ✅':'Use AI honestly'}</div></button>
 </div>
 ${['classteacher','teacher','admin','head'].includes(USER&&USER.role)?'<button class="btn ghost full" id="fGuide" style="margin-bottom:10px">📋 Teacher guide: how to teach this</button>':''}
 <div class="chips" id="ft">${Object.entries(TRACKS).map(([k,[e,l]])=>`<button data-t="${k}" class="${k===TRK?'on':''}">${e} ${l}</button>`).join('')}</div>
 <div class="list" id="fList"></div>`;
 const draw=()=>{const ls=lessonsFor(TRK,b),[e,,c,bg]=TRACKS[TRK];
  $('#fList').innerHTML=ls.map(x=>`<div class="card row" data-l="${x.id}" style="cursor:pointer"><span style="width:52px;height:52px;border-radius:16px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">${x.e}</span><div style="flex:1"><b>${esc(x.t)}</b><div class="mut" style="font-size:12.5px">${TRACKS[x.k][1]} · ${x.s.length} key ideas · try-it activity</div></div><span style="color:${st().done[x.id]?'#1E9E6A':'var(--mut)'};font-weight:800">${st().done[x.id]?'✓':'›'}</span></div>`).join('')||'<div class="empty">More lessons for this level are coming.</div>'};
 draw();
 $('#fb').onclick=e=>{const t=e.target.closest('[data-b]');if(t){BAND=t.dataset.b;render()}};
 $('#ft').onclick=e=>{const t=e.target.closest('[data-t]');if(!t)return;TRK=t.dataset.t;$('#ft').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===t));draw()};
 $('#fList').onclick=e=>{const t=e.target.closest('[data-l]');if(t)lesson(t.dataset.l)};
 $('#fCoach').onclick=promptCoach;$('#fCh').onclick=()=>challenges(b);$('#fQuiz').onclick=()=>quiz(b);$('#fPromise').onclick=promise;
 if($('#fGuide'))$('#fGuide').onclick=guide;
};

function lesson(id){const x=L.find(l=>l.id===id),[,tl,c,bg]=TRACKS[x.k];
 const say=[x.t,...x.s,'For example. '+x.ex].join('. ');
 sheet(`<div class="row"><span class="chip" style="background:${bg};color:${c}">${TRACKS[x.k][0]} ${tl}</span><button class="btn ghost" id="lSay" style="margin-left:auto;padding:8px 12px">🔊 Listen</button></div>
 <h2 style="font-size:22px;margin:10px 0 8px">${x.e} ${esc(x.t)}</h2>
 <ol style="padding-left:20px;line-height:1.6">${x.s.map(p=>`<li style="margin:6px 0">${esc(p)}</li>`).join('')}</ol>
 <div class="card" style="background:${bg};border:0"><b>💬 Example</b><div style="margin-top:4px">${esc(x.ex)}</div></div>
 <div class="card" style="background:#FFF4D1;border:0"><b>🛠️ Try it</b><div style="margin-top:4px">${esc(x.tr)}</div></div>
 <div class="card" style="background:#EAF3FA;border:0"><b>🗣️ Talk about it</b><div style="margin-top:4px">${esc(x.tk)}</div></div>
 ${x.k==='prompt'&&x.b!==E?'<button class="btn ghost full" id="lCoach" style="margin-bottom:8px">✍️ Practise in the Prompt coach</button>':''}
 <button class="btn full" id="lDone">${st().done[x.id]?'✓ Done — close':'Mark as done (+1 🪙)'}</button>`);
 $('#lSay').onclick=()=>{try{speak(say,'en-GB',.95)}catch(e){try{const u=new SpeechSynthesisUtterance(say);u.rate=.95;speechSynthesis.speak(u)}catch(_){}}};
 if($('#lCoach'))$('#lCoach').onclick=promptCoach;
 $('#lDone').onclick=()=>{try{speechSynthesis.cancel()}catch(e){}if(!st().done[x.id]){st().done[x.id]=Date.now();save();let c=0;try{c=earn(1)}catch(e){}toast('Lesson done'+(c?' · +'+c+' 🪙':''),'check')}closeSheet();render()};
}

function promptCoach(){
 sheet(`<h3 style="margin:0 0 4px">✍️ Prompt coach</h3><p class="mut" style="margin:0 0 10px;font-size:13.5px">Type a prompt you would give an AI. The coach checks it with the <b>KAZI</b> recipe. It works offline and never sends your words anywhere.</p>
 <textarea id="pc" class="input" style="width:100%;min-height:110px;padding:12px;border:1px solid var(--line);border-radius:12px;font:inherit" placeholder="e.g. photosynthesis"></textarea>
 <div class="row" style="gap:8px;margin:10px 0"><button class="btn" style="flex:1" id="pcGo">Check my prompt</button><button class="btn ghost" id="pcEx">Example</button></div><div id="pcOut"></div>`);
 const ex=['volcanoes','write my composition about my holiday','Explain how M-Pesa works for a Grade 8 learner in Kenya in 5 bullet points, then quiz me with 3 questions.'];let ei=0;
 $('#pcEx').onclick=()=>{$('#pc').value=ex[ei++%ex.length];$('#pcGo').click()};
 $('#pcGo').onclick=()=>{const p=$('#pc').value.trim();if(!p){toast('Type a prompt first','alert');return}const r=coach(p);
  const row=(ok,l,t)=>`<div class="row" style="align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="font-size:20px">${ok?'✅':'⬜'}</span><div><b>${l}</b><div class="mut" style="font-size:13px">${t}</div></div></div>`;
  $('#pcOut').innerHTML=`${r.priv?'<div class="card" style="background:#FDECEC;border:0"><b>🔐 Careful!</b> It looks like your prompt has a phone number, ID, PIN or password. Never share these with AI.</div>':''}
  ${r.cheat?'<div class="card" style="background:#FFF4D1;border:0"><b>🎓 Tutor, not cheat</b> Asking AI to do your work means you don\'t learn. Ask for hints, feedback or practice questions instead — and tell your teacher how you used AI.</div>':''}
  <div class="card"><div class="row"><b style="font-size:17px">Score: ${r.score} / 4</b><span style="margin-left:auto;font-size:24px">${['😶','🙂','👍🏾','🌟','🏆'][r.score]}</span></div>
  ${row(r.k,'K — Kazi (task)','Start with an action word: explain, list, compare, quiz me, plan…')}
  ${row(r.a,'A — About','Say who it\'s for and the background: "for a Grade 7 learner in Kenya".')}
  ${row(r.z,'Z — Zoom in on the format','"5 bullet points", "a table", "under 100 words", "in Kiswahili".')}
  ${row(r.i,'I — Inspect','"Ask me questions", "give hints not answers", "what should I double-check?"')}</div>
  ${r.score<4?`<div class="card" style="background:#E3F5EC;border:0"><b>💡 A stronger version</b><div style="margin-top:6px">${esc(better(p))}</div><button class="btn ghost full" id="pcUse" style="margin-top:10px">Use this and keep editing</button></div>`:'<div class="card" style="background:#E3F5EC;border:0"><b>🏆 Excellent prompt!</b> Remember: check the answer against your textbook or teacher.</div>'}`;
  if($('#pcUse'))$('#pcUse').onclick=()=>{$('#pc').value=better(p);$('#pc').focus()};
  if(r.score===4&&!st().coach4){st().coach4=1;save();try{const c=earn(2);if(c)toast('+'+c+' 🪙 for a 4/4 prompt','check')}catch(e){}}};
}

function challenges(b){const s=st();s.ch[b]=s.ch[b]||{};
 const drawC=()=>sheet(`<h3 style="margin:0 0 4px">🌱 Unplugged challenges</h3><p class="mut" style="margin:0 0 10px;font-size:13.5px">Skills that don't need AI. Do them away from screens, then tick them off.</p>
 ${CH[b].map((c,i)=>`<button class="opt" data-c="${i}" style="text-align:left;display:flex;gap:10px;align-items:center"><span style="font-size:20px">${s.ch[b][i]?'✅':'⬜'}</span><span>${esc(c)}</span></button>`).join('')}
 <p class="mut" style="text-align:center;margin-top:10px">${Object.keys(s.ch[b]).length} of ${CH[b].length} done</p>`);
 drawC();
 document.getElementById('sheet').onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const i=t.dataset.c;if(s.ch[b][i])delete s.ch[b][i];else{s.ch[b][i]=Date.now();try{const c=earn(1);if(c)toast('+'+c+' 🪙 Great job!','check')}catch(e){}}save();drawC()};
}

function quiz(b){const pool=Q.filter(q=>q[1].includes(b));const qs=pool.sort(()=>Math.random()-.5).slice(0,Math.min(10,pool.length)).map(q=>{const o=q[3].map((t,i)=>[t,i===q[4]]).sort(()=>Math.random()-.5);return{k:q[0],q:q[2],o:o.map(x=>x[0]),c:o.findIndex(x=>x[1])}});
 let r=0,score=0;const N=qs.length;
 const show=()=>{if(r>=N)return end();const q=qs[r];
  sheet(`<div class="row"><span class="chip">${TRACKS[q.k][0]} ${TRACKS[q.k][1]}</span><span class="mut" style="margin-left:auto">${r+1} / ${N} · ⭐ ${score}</span></div><div class="qbar"><i style="width:${r/N*100}%"></i></div>
  <h2 style="font-size:21px;margin:8px 0 16px;line-height:1.35">${esc(q.q)}</h2><div id="qo">${q.o.map((o,i)=>`<button class="opt" data-k="${i}">${esc(o)}</button>`).join('')}</div>`);
  $('#qo').onclick=e=>{const t=e.target.closest('[data-k]');if(!t||t.disabled)return;const ok=+t.dataset.k===q.c;[...$('#qo').children].forEach(x=>x.disabled=true);t.classList.add(ok?'right':'wrong');$('#qo').children[q.c].classList.add('right');if(ok)score++;r++;setTimeout(show,ok?650:1300)}};
 const end=()=>{const s=st(),sc=Math.round(score/N*10);s.quiz[b]=Math.max(s.quiz[b]||0,sc);save();let c=0;try{c=earn(sc>=8?2:sc>=5?1:0)}catch(e){}
  sheet(`<div style="text-align:center;padding:10px"><div style="font-size:56px">${sc>=8?'🌟':sc>=5?'👏🏾':'💪🏾'}</div><h3>${score} / ${N} correct</h3><p class="mut">${sc>=8?'AI-smart superstar!':sc>=5?'Good — read a few lessons and try again.':'Keep learning — every lesson helps!'}${c?` · +${c} 🪙`:''}</p>
  <div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1" id="qa">Try again</button><button class="btn ghost" style="flex:1" onclick="closeSheet();render()">Done</button></div></div>`);$('#qa').onclick=()=>quiz(b)};
 show();
}

function promise(){const s=st(),n=(USER&&USER.name)||'Student';
 const P=['I will use AI to learn, not to cheat.','I will tell my teacher when and how I used AI.','I will check important facts with trusted sources.','I will never share private information with AI.','I will be kind and honest online, and never make fake pictures or videos of others.','I will keep building skills that don\'t need AI, and spend time off screens.'];
 sheet(`<h3 style="margin:0 0 6px">🤝🏾 My AI promise</h3><div class="card" style="background:#FFF9E8;border:1px solid #F5D77A"><ol style="padding-left:20px;line-height:1.6;margin:0">${P.map(p=>`<li style="margin:6px 0">${esc(p)}</li>`).join('')}</ol>
 <p style="margin:12px 0 0"><b>Signed:</b> ${esc(n)} ${s.promise?'· '+new Date(s.promise).toLocaleDateString('en-KE'):''}</p></div>
 ${s.promise?'<button class="btn ghost full" onclick="closeSheet()">Close</button>':'<button class="btn full" id="pSign">✍️ I promise — sign it</button>'}`);
 if($('#pSign'))$('#pSign').onclick=()=>{s.promise=Date.now();save();try{earn(1)}catch(e){}toast('Promise signed — well done!','check');closeSheet();render()};
}

function guide(){
 sheet(`<h3 style="margin:0 0 6px">📋 Teacher guide: AI & Future Skills</h3>
 <div class="card"><b>A 40-minute lesson</b><ol style="padding-left:20px;line-height:1.55;margin:6px 0 0">
 <li><b>Hook (5 min):</b> show an AI answer with a mistake in it. Can learners spot it?</li>
 <li><b>Teach (10 min):</b> read one lesson together (🔊 Listen works for young learners).</li>
 <li><b>Try it (15 min):</b> groups do the activity. For prompting, use the Prompt coach on the class screen.</li>
 <li><b>Talk (5 min):</b> discuss the "Talk about it" question.</li>
 <li><b>Close (5 min):</b> 3 quiz questions or an exit card: "One thing AI can't do for me is…"</li></ol></div>
 <div class="card"><b>Suggested term plan</b><div class="mut" style="font-size:13.5px;margin-top:4px">Weeks 1–3 Understand AI · Weeks 4–6 Prompting · Weeks 7–9 Human skills (unplugged) · Weeks 10–12 Living with AI & tech, then the AI promise and a project.</div></div>
 <div class="card"><b>Fits the CBC</b><div class="mut" style="font-size:13.5px;margin-top:4px">Digital literacy, critical thinking and problem solving, creativity and imagination, communication and collaboration, citizenship, learning to learn; pre-technical studies and computer science in junior and senior school.</div></div>
 <div class="card" style="background:#FFF4D1;border:0"><b>Class rules for AI</b><div style="font-size:13.5px;margin-top:4px">Under-13s use AI only with an adult. No personal data. AI use is declared on every assignment ("I used AI to…"). Marks are for the learner's own thinking. Check the age limits and terms of any AI tool before using it in class.</div></div>
 <button class="btn ghost full" onclick="closeSheet()">Close</button>`);
}

/* ---------- Shule Office (Docs, Sheets, Slides, typing tutor) ---------- */
VIEWS.office=el=>{const n=(()=>{try{return JSON.parse(localStorage.getItem('shule-typing')||'{}').best||0}catch(e){return 0}})();
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#0B2A44,#14557F 55%,#2D5BD0);color:#fff;border:0"><b style="font-size:18px">🗂️ Shule Office</b><div style="opacity:.92;font-size:13.5px;margin-top:4px">Docs, Sheets and Slides like Word, Excel and PowerPoint, with ✨ Shule AI helpers and a typing tutor. Saved in Shule Data › Office.</div></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0">${[['office.html#new-doc','📝','Docs','Write (Word)','#E8F0FE'],['office.html#new-sheet','📊','Sheets','Tables (Excel)','#E3F5EC'],['office.html#new-slides','📽️','Slides','Present (PowerPoint)','#FDF0E6'],['office.html#typing','⌨️','Typing tutor',n?'Best: '+n+' wpm':'Learn to touch-type','#F1ECFB']].map(([h,e,t,s,bg])=>`<a class="card" href="${h}" style="margin:0;background:${bg};border:0;text-decoration:none;color:inherit"><div style="font-size:28px">${e}</div><b>${t}</b><div class="mut" style="font-size:12.5px">${s}</div></a>`).join('')}</div>
 <a class="btn full" href="office.html" style="text-decoration:none">📁 Open Shule Data › Office (my files)</a>`};
try{if(!FEAT.some(x=>x[0]==='office')){const i=FEAT.findIndex(x=>x[0]==='future');FEAT.splice(i<0?FEAT.length:i+1,0,['office','Shule Office','🗂️','#E8F0FE','learn','office docs word excel powerpoint sheets slides spreadsheet document presentation typing tutor keyboard write data entry'])}}catch(e){}
try{TITLES.office='Shule Office';PARENT.office='learn';if(!LEARN_VIEWS.includes('office'))LEARN_VIEWS.push('office')}catch(e){}

/* ---------- register ---------- */
try{if(!FEAT.some(x=>x[0]==='future')){const i=FEAT.findIndex(x=>x[0]==='library');FEAT.splice(i<0?FEAT.length:i+1,0,['future','AI & Future Skills','🚀','#E8F0FE','learn','ai artificial intelligence prompt chatgpt future skills technology coding careers jobs robots digital literacy kazi deepfake'])}}catch(e){}
try{TITLES.future='AI & Future Skills';PARENT.future='learn'}catch(e){}
try{if(!LEARN_VIEWS.includes('future'))LEARN_VIEWS.push('future')}catch(e){}
try{['student','classteacher'].forEach(r=>{const q=QUICK[r];if(q&&!q.includes('future'))q.splice(1,0,'future');if(q&&!q.includes('office'))q.splice(2,0,'office');if(q&&q.length>8)q.length=8})}catch(e){}
const _home=VIEWS.home;
VIEWS.home=el=>{_home(el);try{if(!USER||!['student','parent','classteacher'].includes(USER.role))return;const h=el.querySelector('.hello');if(!h)return;const[d,n]=prog(myBand());
 h.insertAdjacentHTML('afterend',`<div class="card row" onclick="go('future')" style="cursor:pointer;background:linear-gradient(135deg,#E8F0FE,#F1ECFB);border:0"><span style="font-size:28px">🚀</span><div style="flex:1"><b>AI & Future Skills</b><div class="mut">${USER.role==='parent'?'What your child learns about AI, prompting and future-ready skills':d?`${d} of ${n} lessons done · keep going!`:'Learn to use AI wisely and grow skills machines can\'t copy'}</div></div><span class="mut">›</span></div>`)}catch(e){}};
window.FS={coach,lessons:L,quiz:Q};
try{render()}catch(e){}
})();
