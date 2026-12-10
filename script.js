(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=s=>{ s=Math.max(0,Math.floor(s+0.001)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
const len=s=>fmt(Math.round(s));

/* ---------- reveal on scroll + count-up ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); if(e.target.matches('.stats')) countUp(e.target);} }),{threshold:.15});
$$('.reveal').forEach(el=>io.observe(el));
function countUp(root){ if(reduce) return; $$('[data-count]',root).forEach(b=>{ const end=+b.dataset.count, dec=+(b.dataset.dec||0), t0=performance.now();
  (function f(t){ const k=Math.min(1,(t-t0)/1400), v=end*(1-Math.pow(1-k,3)); b.textContent=v.toFixed(dec); if(k<1) requestAnimationFrame(f); })(t0); }); }

/* ---------- section nav: current page, plus in-page highlight on the page with several sections ---------- */
const page=location.pathname.split('/').pop()||'index.html';
const local=$$('.secnav a').filter(a=>{ const u=new URL(a.href,location.href); return u.hash && (u.pathname.split('/').pop()||'index.html')===page && $(u.hash); });
if(local.length){
  const spy=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ local.forEach(a=>a.classList.toggle('on', new URL(a.href).hash==='#'+e.target.id)); } else if(e.boundingClientRect.top>0){ local.forEach(a=>{ if(new URL(a.href).hash==='#'+e.target.id) a.classList.remove('on'); }); } }),{rootMargin:'-45% 0px -50% 0px'});
  local.forEach(a=>spy.observe($(new URL(a.href).hash)));
}

/* ---------- scroll story ---------- */
const imgs=$$('.story-media img');
const so=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const n=e.target.dataset.step; $$('.step').forEach(s=>s.classList.toggle('on',s===e.target)); imgs.forEach(i=>i.classList.toggle('on',i.dataset.step===n)); } }),{rootMargin:'-45% 0px -45% 0px'});
$$('.step').forEach(s=>so.observe(s));

/* ---------- one night slider ---------- */
if($('#nightSvg')){
const body=[0,0,1,1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,1,1,1,0,0];
const X0=110,X1=870,xs=m=>X0+(m/480)*(X1-X0),by=s=>[56,98,140][s];
const FS='font-family="Inter, sans-serif"',FR='font-family="Newsreader, Georgia, serif"';
const INK='#121212',SOFT='#44474d',BLUE='#2b3a8f';
const label=(x,y,text,size,fill,extra='')=>`<text x="${x}" y="${y}" fill="${fill}" ${FS} font-size="${size}" ${extra}>${text}</text>`;
let h=`<text x="8" y="26" fill="${INK}" ${FR} font-size="22">Body</text><text x="8" y="188" fill="${INK}" ${FR} font-size="22">Mind</text>`;
for(let i=0;i<=8;i++) h+=`<line x1="${xs(i*60)}" x2="${xs(i*60)}" y1="40" y2="240" stroke="#d3d6de"/>`+label(xs(i*60),264,`${String((23+i)%24).padStart(2,'0')}:00`,14,SOFT,'text-anchor="middle"');
['Awake','Light','Deep'].forEach((l,i)=>h+=label(X0-14,by(i)+5,l,15,SOFT,'text-anchor="end"')+`<line x1="${X0}" x2="${X1}" y1="${by(i)}" y2="${by(i)}" stroke="#c5cad6" stroke-dasharray="3 4"/>`);
let p=`M${X0} ${by(body[0])}`; body.forEach((s,i)=>p+=` L${xs(i*10)} ${by(s)} L${xs((i+1)*10)} ${by(s)}`);
h+=`<path d="${p}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-linejoin="round"/>`;
const block=(a,b,fill)=>`<rect x="${xs(a)}" y="198" width="${xs(b)-xs(a)}" height="38" fill="${fill}"/>`;
h+=block(0,20,'#c5cad6')+block(20,440,BLUE)+block(440,480,'#f0c46a');
h+=label((xs(20)+xs(440))/2,222,'Awake in Drift · about 7 hours',16,'#ffffff','text-anchor="middle" font-weight="600"')+label((xs(440)+xs(480))/2,222,'Wake',14,INK,'text-anchor="middle" font-weight="600"');
h+=`<line id="nCur" x1="0" x2="0" y1="40" y2="240" stroke="#d0342c" stroke-width="2.5"/>`;
$('#nightSvg').innerHTML=h;
const sT=['Settling','Light sleep','Deep sleep'], mT=['Falling asleep','Awake in Drift','Waking up'], nt=$('#nightT');
function night(){ const m=+nt.value,i=Math.min(47,Math.floor(m/10)),mi=(23*60+m)%1440; $('#nCur').setAttribute('x1',xs(m)); $('#nCur').setAttribute('x2',xs(m));
  $('#nTime').textContent=String(Math.floor(mi/60)).padStart(2,'0')+':'+String(mi%60).padStart(2,'0'); $('#nBody').textContent=sT[body[i]]; $('#nMind').textContent=mT[i<2?0:i<44?1:2]; }
nt.addEventListener('input',night); night();
}

/* ---------- interviews ----------
   Each interview is one MP4 at videos/<file>.mp4. Each clip is one question: it starts at t
   seconds and lasts d seconds, matching the "Question X of N" banner in the video.
   Optional subtitles: put videos/<file>.vtt next to the MP4 and set vtt:true for that person. */
const V=[
 {n:'Shen Yiran',i:'SY',c:'#2b3a8f',role:'Co-founder and CEO, Veil Neurosystems',s:'sup',file:'shen-yiran',clips:[
  {q:'What is SOMNIS?',t:0,d:16.467,topic:'Technology',a:'SOMNIS lets your body sleep while your mind stays awake. Sleep without losing the night.'},
  {q:'Where did the idea come from?',t:16.467,d:22.6,topic:'Health',a:'People were still in there, but they couldn’t reach us. I co-founded Veil to give those patients a way to talk to their families.'},
  {q:'How does it actually work?',t:39.067,d:26.333,topic:'Technology',a:'A normal dream is noise. Drift is a place.'},
  {q:'Who uses it today?',t:65.4,d:17.8,topic:'Work',a:'Thirty-eight percent of our users spend their Drift time studying or on personal projects. That’s people getting their lives back.'},
  {q:'Critics say Night Shift turned sleep into work hours. What about Kestrel Logistics?',t:83.2,d:14.433,topic:'Work',a:'Choosing to use your night is freedom. Being forced to is an employer problem, not a technology problem.'},
  {q:'One in nine long-term users now has cognitive fatigue. Is SOMNIS safe?',t:97.633,d:18.9,topic:'Health',a:'The device is safe. People just need to listen to it.'},
  {q:'After 3.2 million Archive files leaked, why should anyone trust Veil with their dreams?',t:116.533,d:14.067,topic:'Privacy',a:'That was the worst day in our company’s history.'},
  {q:'What’s next?',t:130.6,d:8.6,topic:'Technology',a:'If the first two gave you back the night, the next one will change what a night can be.'}]},
 {n:'Dr. Mara Lindgren',i:'ML',c:'#c0392b',role:'Sleep neuroscientist, Halden Institute for Sleep Research',s:'crit',file:'mara-lindgren',clips:[
  {q:'What does SOMNIS actually do to the brain?',t:0,d:14.033,topic:'Health',a:'Veil calls that extra time. I call it a brain that never gets to go dark.'},
  {q:'Veil says users still wake up rested. Is that true?',t:14.033,d:17.667,topic:'Health',a:'We are running the largest sleep experiment in history, on 140 million people, and the results are still coming in.'},
  {q:'What is CFS-S?',t:31.7,d:20.033,topic:'Health',a:'If a product is only safe when you don’t use it the way it’s advertised, that’s a design problem.'},
  {q:'How has Night Shift changed work?',t:51.733,d:18.367,topic:'Work',a:'Sleep used to be the one part of the day nobody could buy. Night Shift changed that.'},
  {q:'What worries you about the Archive?',t:70.1,d:19.233,topic:'Privacy',a:'You can’t anonymize a memory of your mother’s kitchen.'},
  {q:'Does SOMNIS do any good?',t:89.333,d:11.833,topic:'Technology',a:'A treatment for coma became a productivity app.'},
  {q:'Would you use it?',t:101.167,d:4,topic:'Identity',a:'No. I want my dreams to stay strange, forgettable, and mine.'}]},
 {n:'Chen Lu',i:'CL',c:'#a16a07',role:'Charge nurse, Stasis ward, Lakeside General Hospital, Shanghai',s:'mix',file:'chen-lu',clips:[
  {q:'What’s a night like on the Stasis ward?',t:0,d:10.333,topic:'Health',a:'Every patient is asleep. But in Drift, nobody’s asleep.'},
  {q:'You were there for the first trial. What happened?',t:10.333,d:20.8,topic:'Relationships',a:'When he woke up, he said those visits were the only reason he knew he was still a person.'},
  {q:'What’s the hardest part of the job?',t:31.133,d:11.6,topic:'Identity',a:'Some of them ask me if I’m real. You learn to say yes very gently.'},
  {q:'What are “Drift refusers”?',t:42.733,d:14,topic:'Relationships',a:'I’m a nurse, not a judge, but I’m the one standing next to the pod.'},
  {q:'What do families worry about?',t:56.733,d:13.533,topic:'Inequality',a:'I don’t have an answer for them. Nobody does.'},
  {q:'Would you recommend SOMNIS?',t:70.267,d:8,topic:'Health',a:'I see what happens when people stop wanting to come back.'}]},
 {n:'Jax Lin',i:'JL',c:'#2f7d4f',role:'Business finance student, Night Shift user',s:'mix',file:'jax-lin',clips:[
  {q:'How do you use SOMNIS?',t:0,d:13.533,topic:'Work',a:'My body sleeps, and I’m in my studio in Drift until morning.'},
  {q:'Why use it?',t:13.533,d:8.367,topic:'Work',a:'Everyone in my year uses it. You can’t really opt out.'},
  {q:'What do you like about it?',t:21.9,d:12.1,topic:'Technology',a:'I get seven extra hours a night. I finished my whole portfolio in Drift.'},
  {q:'Mostly?',t:34,d:12.967,topic:'Health',a:'Some mornings, real life feels a bit grey.'},
  {q:'Are you on the paid plan or the free tier?',t:46.967,d:13.8,topic:'Inequality',a:'There was a billboard in my grandmother’s apartment, inside a memory from when I was six. That one felt wrong.'},
  {q:'Would you ever stop?',t:60.767,d:7.1,topic:'Identity',a:'Maybe after I graduate. Ask me then.'}]}
];
const SL={sup:'Supportive',mix:'Mixed',crit:'Critical'};

/* Any quote taken from an interview gets a link to that exact answer in the video. */
function linkQuotes(){
  $$('.spull, .uquote, .band blockquote').forEach(q=>{
    if(q.querySelector('.qwatch')) return;
    const said=((q.textContent.match(/“([^”]+)”/)||[])[1]||'').trim(); if(!said) return;
    V.forEach((v,p)=>v.clips.forEach((k,c)=>{ if(k.a.includes(said)&&!q.querySelector('.qwatch'))
      q.insertAdjacentHTML('beforeend',`<a class="qwatch" href="interviews.html?p=${p}&c=${c}" aria-label="Watch ${v.n} say this">▶ Watch this answer</a>`); }));
  });
}
linkQuotes();
if($('#screen')){
const scr=$('#screen'), IN=0.05;   // start just inside each answer
let cur=[-1,0], vid=null, file=null;
$('#people').innerHTML=V.map((v,i)=>`<button class="person" type="button" data-p="${i}" aria-pressed="false"><span class="av" style="background:${v.c}">${v.i}</span>${v.n.replace('Dr. ','')}</button>`).join('');
$$('.person').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.p,0,false)));
function show(p,c){
  const v=V[p], k=v.clips[c];
  if(cur[0]!==p){
    $$('.person').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===p));
    $('#who').innerHTML=`<span class="stance s-${v.s}">${SL[v.s]}</span><b>${v.n}</b><span>${v.role}</span>`;
    $('#clips').innerHTML=v.clips.map((x,j)=>`<li><button class="clip" type="button" data-c="${j}" aria-current="false"><span class="ts">${fmt(x.t)}</span><span class="q">${x.q}</span><span class="d">${len(x.d)}</span></button></li>`).join('');
    $$('.clip').forEach(b=>b.addEventListener('click',()=>pick(p,+b.dataset.c,true)));
  }
  $$('.clip').forEach(b=>b.setAttribute('aria-current',+b.dataset.c===c));
  $('#clipcap').textContent=`${v.n} · ${fmt(k.t)} · ${k.q}`;
  cur=[p,c];
}
const clipAt=(v,t)=>v.clips.reduce((i,k,j)=>t>=k.t?j:i,0);
function placeholder(){ const v=V[cur[0]], k=v.clips[cur[1]]; vid=null; file=null;
  scr.innerHTML=`<div class="poster" style="background:radial-gradient(circle at 50% 40%, ${v.c}66, #07080f 72%)"><div class="face" style="background:${v.c}">${v.i}</div></div><span class="flag">Clip ${fmt(k.t)}–${fmt(k.t+k.d)}</span><div class="lower"><div class="lt"><b>${v.n}</b><span>${v.role}</span></div><p class="subt">“${k.a}”</p></div>`; }
function follow(){ if(!vid||vid.seeking||vid.readyState<1) return; const i=clipAt(V[cur[0]],vid.currentTime); if(i!==cur[1]) show(cur[0],i); }   // highlight the question now playing
function load(v){
  scr.innerHTML=''; file=v.file;
  vid=document.createElement('video'); vid.controls=true; vid.playsInline=true; vid.preload='metadata';
  vid.addEventListener('error',placeholder,{once:true});
  if(v.vtt) vid.addEventListener('loadedmetadata',()=>{ const tr=document.createElement('track'); tr.kind='captions'; tr.label='English'; tr.srclang='en'; tr.default=true; tr.src=`videos/${v.file}.vtt`; vid.appendChild(tr); },{once:true});
  vid.addEventListener('seeked',follow);
  vid.addEventListener('timeupdate',follow);
  scr.appendChild(vid); vid.src=`videos/${v.file}.mp4`;
}
function pick(p,c,play){
  const v=V[p], k=v.clips[c];
  show(p,c);
  if(!vid||file!==v.file) load(v);
  const go=()=>{ vid.currentTime=k.t+(k.t?IN:0); if(play) vid.play().catch(()=>{}); };
  if(vid.readyState>=1) go(); else vid.addEventListener('loadedmetadata',go,{once:true});
}
const qs=new URLSearchParams(location.search), qp=Math.min(V.length-1,Math.max(0,+qs.get('p')||0)), qc=Math.min(V[qp].clips.length-1,Math.max(0,+qs.get('c')||0));
pick(qp,qc,false);
if(qs.has('p')) scr.scrollIntoView({block:'center'});
const TOP=['Health','Work','Inequality','Identity','Privacy','Relationships','Technology'];
let topic='Health';
function topics(){ $('#topics').innerHTML=TOP.map(t=>`<button class="chip" type="button" aria-pressed="${t===topic}">${t}</button>`).join('');
  $$('#topics .chip').forEach(b=>b.addEventListener('click',()=>{ topic=b.textContent; topics(); }));
  const out=[]; V.forEach((v,p)=>v.clips.forEach((k,c)=>{ if(k.topic===topic) out.push(`<button class="qcard" type="button" data-p="${p}" data-c="${c}"><span class="av" style="background:${v.c}">${v.i}</span><span><b>${k.q}</b><span>${v.n} · ${SL[v.s]} · ${len(k.d)}</span></span></button>`); }));
  $('#qgrid').innerHTML=out.join('');
  $$('#qgrid .qcard').forEach(b=>b.addEventListener('click',()=>{ pick(+b.dataset.p,+b.dataset.c,true); scr.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}); }));
}
topics();
}

/* ---------- who uses it ---------- */
const U=[
 {s:'coma-patients',img:'images/stasis-ward-family.jpg',k:'Coma patients & families',use:'Stasis pods, with family visits in Drift.',g:'Connection with someone who seemed lost.',c:'Wake gap, and the bill.',q:['When he woke up, he said those visits were the only reason he knew he was still a person.','Chen Lu, charge nurse']},
 {s:'students',img:'images/student-desk.jpg',k:'Students',use:'Night Shift for studying.',g:'Study time: 38% of users study or work on projects in Drift.',c:'Fatigue, and pressure to keep up.',q:['Everyone in my year uses it. You can’t really opt out.','Jax Lin, business finance student']},
 {s:'night-workers',img:'images/warehouse-nightshift.jpg',k:'Shift & office workers',use:'Night Shift, often paid for by employers.',g:'Extra hours and income.',c:'Kestrel Logistics ranked staff on overnight work: “the 16-hour day.”',q:null},
 {s:'therapy',img:'images/grief-circle.jpg',k:'Therapy patients',use:'PTSD and grief work through Archive replays, therapist present in Drift.',g:'64% fewer nightmares in the Haven Clinics study.',c:'Hard memories can come back unprompted.',q:null},
 {s:'free-tier',img:'images/rider-free-tier.jpg',k:'Free-tier users',use:'The free tier, paid for by ads inside Drift.',g:'Free access.',c:'Ads in dreams. Critics call it “selling the poor’s sleep.”',q:['That one felt wrong.','Jax Lin, on a billboard inside a childhood memory']},
 {s:'drift-worlds',img:'images/drift.jpg',k:'Gamers & Drift communities',use:'Shared Drift worlds.',g:'Company and play every night.',c:'People who prefer Drift to waking life.',q:null},
 {s:'body-ledger',img:'images/body-ledger.jpg',k:'Everyone, via Body Ledger',use:'An overnight health dashboard.',g:'Early warnings; insurer discounts.',c:'Some insurers charge more for poor recovery scores; some job applications ask for sleep data.',q:null}
];
if($('#userTabs')){
let ui=0;
function users(){ $('#userTabs').innerHTML=U.map((u,i)=>`<button class="tab" type="button" role="tab" aria-selected="${i===ui}">${u.k}</button>`).join('');
  $$('#userTabs .tab').forEach((b,i)=>b.addEventListener('click',()=>{ ui=i; users(); }));
  const u=U[ui];
  $('#userPanel').outerHTML=`<div class="upanel" id="userPanel" role="tabpanel"><figure class="uimg"><img src="${u.img}" alt="" loading="lazy"></figure><h3>${u.k}</h3><div class="urow"><div><small>How they use it</small><span>${u.use}</span></div><div class="g"><small>What it gives</small><span>${u.g}</span></div><div class="c"><small>What it costs</small><span>${u.c}</span></div></div>${u.q?`<blockquote class="uquote">“${u.q[0]}”<cite>${u.q[1]}</cite></blockquote>`:''}<a class="btn ustory" href="story-${u.s}.html">Read the full story →</a></div>`;
  linkQuotes();
}
users();
}

/* ---------- critiques ---------- */
const K=[
 {img:'images/warehouse-nightshift.jpg',t:'Sleep was the last part of life no one could use',a:'Once seven hours can be used, an employer, a school or you will expect them to be.',w:'Right to Rest Network',r:'“Night Shift is opt-in. We ban employer accounts that rank staff on it, everywhere.”'},
 {img:'images/stasis-pod.jpg',t:'Ninety percent is not a full night',a:'Long-term effects are unknown, and most studies are funded by Veil. Fatigue already shows up in 1 in 9 long-term users.',w:'Dr. Mara Lindgren, Halden Institute',r:'“Body Ledger shortens Drift when recovery drops. We publish all our results.”'},
 {img:'images/archive-hall.jpg',t:'A company now holds people’s memories',a:'Archives sat on Veil’s servers and leaked in 2049. Stasis patients depend on Veil staying in business.',w:'Common Night data co-op',r:'“Archives are now encrypted on users’ devices. We stopped training on dreams.”'},
 {img:'images/blank-billboard.jpg',t:'The poor get a worse night',a:'Free users get 3 hours with ads in their memories. Paying users get 7 hours and none.',w:'Free Tier collective',r:'“Ads pay for a free tier used by tens of millions. Without it they’d have nothing.”'},
 {img:'images/city-night.jpg',t:'The design is a political choice',a:'Trading rest for hours was decided by one company for 140 million people.',w:'After Langdon Winner, “Do Artifacts Have Politics?”',r:'“Users choose their own Lucid Window. Anyone can set it to zero.”'}
];
if($('#crits')){
$('#crits').innerHTML=K.map((k,i)=>`<button class="crit reveal" type="button" aria-pressed="false"><div class="flip"><div class="face2"><span class="cimg" style="background-image:url(${k.img})"></span><span class="n">Critique ${i+1}</span><h3>${k.t}</h3><p>${k.a}</p><span class="by">${k.w}</span><span class="hint">Tap for Veil’s reply →</span></div><div class="face2 back"><span class="n">Veil responds</span><h3>${k.r}</h3><span class="hint">← Back to the critique</span></div></div></button>`).join('');
$$('.crit').forEach(b=>{ b.addEventListener('click',()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')); io.observe(b); });
}

/* ---------- communities ---------- */
const C=[
 {s:'right-to-rest',img:'images/right-to-rest-protest.jpg',n:'Right to Rest Network',m:'Workers’ movement · 6 cities',p:'Night work expected without being required',d:'Former warehouse and delivery workers pushing for an Asian version of the EU’s Right to Rest Act.'},
 {s:'clear-night',img:'images/rider-free-tier.jpg',n:'Clear Night',m:'Riders’ collective · 40,000 members',p:'Ads inside free users’ dreams',d:'Delivery riders who built and share a patch that strips ads from free-tier Drift. Veil says it breaks its terms.'},
 {s:'grief-circles',img:'images/grief-circle.jpg',n:'Drift Grief Circles',m:'Support groups · Shanghai, Taipei, online',p:'Replaying Archives of people who died',d:'Families and counsellors who set limits on how often members revisit the dead in Drift.'},
 {s:'common-night',img:'images/archive-hall.jpg',n:'Common Night',m:'Data co-op · 210,000 members',p:'Who owns dream data',d:'Users pooling their Archive rights to bargain with Veil as one group and keep dreams out of model training.'},
 {s:'stasis-families-network',img:'images/stasis-ward-family.jpg',n:'Stasis Families Network',m:'Advocacy · hospitals in 30 countries',p:'Patients who won’t wake; dependence on one company',d:'Families asking for a “right to wake” law and public backups of patients’ Drift worlds.'},
 {s:'analog-sleepers',img:'images/sleep-cafe.jpg',n:'Analog Sleepers',m:'Movement · sleep cafés in 12 cities',p:'Pressure to use the extra hours',d:'People who refuse SOMNIS, running device-free sleep cafés and night classes that end at 10 p.m.'}
];
if($('#comms')){
$('#comms').innerHTML=C.map(c=>`<a class="comm reveal" href="story-${c.s}.html"><figure class="cphoto"><img src="${c.img}" alt="" loading="lazy"></figure><span class="meta">${c.m}</span><h3>${c.n}</h3><span class="prob">Tackles: ${c.p}</span><p>${c.d}</p><span class="more">Read the full story →</span></a>`).join('');
$$('.comm').forEach(el=>io.observe(el));
}

/* ---------- art (cards without a photo get a generated cover) ---------- */
const A=[
 ['365 Nights','Lin Qiao',2045,'Questions','Dream cinema','A year of recorded dreams cut into a 3-hour headset film. Her ex-partner appears without consent.','Who owns a dream with other people in it?',[
   ['images/365-nights.jpg',1344,756,'A seated audience in headsets before a curved screen showing a man and a woman on a rainy street at night.','25%']
 ]],
 ['Shared Sleep Concerts','The Hollow Choir','2047–','Celebrates','Shared-dream concert','Up to 400 people sleep in one hall and dream the same concert.','Dreaming can be something we do together.',[
   ['images/shared-sleep-concerts.jpg',1408,768,'Hundreds of people asleep on mats in a dark concert hall, with musicians on stage under glowing constellations.']
 ]],
 ['Architecture for the Asleep','Amara Okonjo',2048,'Celebrates','Drift architecture','Impossible rooms, like a library that rearranges around your fears. She sells “Drift deeds.”','Drift allows buildings waking life cannot.',[
   ['images/architecture-for-the-asleep.jpg',1344,756,'A vast wooden library with twisting staircases, hanging stacks of books and floors dropping into mist.']
 ]],
 ['Recovery Score','Dara Feng',2048,'Questions','Tapestry','A year of Body Ledger data woven into a 6-metre tapestry.','What can a score say about a life?',[
   ['images/recovery-score.jpg',1248,832,'A tall woven tapestry of wavy red, cream and blue bands hanging in a white gallery, with two visitors nearby.']
 ]],
 ['Blank Billboard','Free Tier collective',2046,'Critiques','In-dream intervention','“This space is not for sale” boards placed inside free-tier dreams. Veil removed them in nine days.','Dreams should not be ad space.',[
   ['images/blank-billboard.jpg',1344,756,'A white billboard reading “This space is not for sale” standing in a misty field at dusk.']
 ]],
 ['Orphan Dreams','Ren Akiyama',2050,'Critiques','Looped display','Fragments of strangers’ dreams that resurfaced from Drift’s model.','Training data can come back without its owner.',[
   ['images/orphan-dreams-1.jpg',1672,941,'A visitor in headphones sits before a curved wall of dream fragments, including a whale in the clouds.']
 ]]
];
const PAL={Celebrates:['#2f7d4f','#a8e0b8'],Critiques:['#c0392b','#f4b3a6'],Questions:['#2b3a8f','#b8c0ff']};
if($('#works')){
let af='All';
function art(){
  $('#artFilter').innerHTML=['All','Celebrates','Critiques','Questions'].map(f=>`<button class="chip" type="button" aria-pressed="${f===af}">${f}</button>`).join('');
  $$('#artFilter .chip').forEach(b=>b.addEventListener('click',()=>{ af=b.textContent; art(); }));
  const list=A.map((w,i)=>[w,i]).filter(([w])=>af==='All'||w[3]===af);
  $('#works').innerHTML=list.map(([w,i])=>`<button class="work" type="button" data-i="${i}">${w[7]?`<img src="${w[7][0][0]}" style="object-position:${w[7][0][4]||'center'}" alt="" loading="lazy">`:'<canvas width="400" height="500" aria-hidden="true"></canvas>'}<span class="lens">${w[3]}</span><span class="cap"><b>${w[0]}</b><span>${w[1]}, ${w[2]}</span></span></button>`).join('');
  $$('.work').forEach(b=>{ const cv=b.querySelector('canvas'); if(cv) cover(cv,+b.dataset.i); b.addEventListener('click',()=>openArt(+b.dataset.i,b)); });
}
function cover(cv,i){ const x=cv.getContext('2d'), w=A[i], [c1,c2]=PAL[w[3]]; let s=i*977+13; const r=()=>(s=(s*16807)%2147483647)/2147483647;
  x.fillStyle='#0d1020'; x.fillRect(0,0,400,500);
  const g=x.createRadialGradient(200,200,10,200,220,320); g.addColorStop(0,c1+'99'); g.addColorStop(1,'#0d102000'); x.fillStyle=g; x.fillRect(0,0,400,500);
  x.strokeStyle=c2; x.lineWidth=1.2;
  const mode=i%4;
  for(let k=0;k<26;k++){ x.globalAlpha=.15+r()*.6; x.beginPath();
    if(mode===0){ x.arc(200,220,20+k*9,r()*6,r()*6+2); }
    else if(mode===1){ const y=60+k*15; x.moveTo(30,y); for(let q=30;q<=370;q+=20) x.lineTo(q,y+Math.sin(q/30+k)*10*r()); }
    else if(mode===2){ x.rect(60+r()*200,60+r()*260,20+r()*90,20+r()*90); }
    else { x.moveTo(200,220); x.lineTo(200+Math.cos(k/26*6.28)*180*r(),220+Math.sin(k/26*6.28)*180*r()); }
    x.stroke(); }
  x.globalAlpha=1; }
const dlg=$('#artDialog'); let opener=null;
function openArt(i,from){ const w=A[i]; opener=from;
  $('#adBody').innerHTML=`<p class="kicker">${w[3]}</p><h3 id="adTitle">${w[0]}</h3><dl><dt>Artist</dt><dd>${w[1]}</dd><dt>Year</dt><dd>${w[2]}</dd><dt>Medium</dt><dd>${w[4]}</dd><dt>What it is</dt><dd>${w[5]}</dd><dt>What it says</dt><dd>${w[6]}</dd></dl>${(w[7]||[]).map(([src,wd,ht,alt])=>`<img src="${src}" width="${wd}" height="${ht}" alt="${alt}">`).join('')}`;
  dlg.classList.toggle('has-img',!!w[7]);
  dlg.showModal(); }
$('[data-close]',dlg).addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
dlg.addEventListener('close',()=>opener&&opener.focus());
art();
}

/* ---------- timeline ---------- */
const T=[['2001','Researchers find “islands” of awareness in coma patients’ brains.'],['2009','Shen Yiran co-founds Veil Neurosystems in Shanghai.'],['2014','First Stasis pods. At Lakeside General, 9 of 12 coma patients meet family in Drift.'],['2019','The consumer headband launches.'],['2021','Night Shift launches; use takes off.'],['2022–25','Meridian-4: a 3-year sealed Mars-mission simulation in Stasis pods.'],['2023','Kestrel Logistics scandal: staff ranked on overnight Drift work: “the 16-hour day.”'],['2024','EU passes the Right to Rest Act. Most of Asia does not.'],['2025','Archive leak exposes 3.2 million dream files.'],['2026','140 million users. Veil announces SOMNIS 3.']];
const tl=$('#tl');
if(tl){
tl.innerHTML=T.map(e=>`<div class="ev"><span class="y">${e[0]}</span><p>${e[1]}</p></div>`).join('');
let sx=null,sl=0;
tl.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse') return; sx=e.clientX; sl=tl.scrollLeft; tl.classList.add('drag'); });
addEventListener('pointermove',e=>{ if(sx!==null) tl.scrollLeft=sl-(e.clientX-sx); });
addEventListener('pointerup',()=>{ sx=null; tl.classList.remove('drag'); });
tl.addEventListener('keydown',e=>{ if(e.key==='ArrowRight'){ tl.scrollBy({left:296,behavior:'smooth'}); e.preventDefault(); } if(e.key==='ArrowLeft'){ tl.scrollBy({left:-296,behavior:'smooth'}); e.preventDefault(); } });
}

/* ---------- poll (saved on this device) ---------- */
if($('#pollRes')){
const KEY='somnis-poll', names=['Every night','Only in a hospital','Never'];
let votes=[0,0,0]; try{ const d=JSON.parse(localStorage.getItem(KEY)); if(Array.isArray(d)&&d.length===3) votes=d.map(n=>+n||0); }catch(e){}
function drawPoll(){ const tot=votes.reduce((a,b)=>a+b,0); if(!tot){ $('#pollRes').innerHTML=''; return; }
  $('#pollRes').innerHTML=names.map((n,i)=>{ const pc=Math.round(votes[i]/tot*100); return `<div class="pbar"><span>${n}</span><i style="width:${pc}%"></i><span>${pc}%</span></div>`; }).join(''); }
$$('.pollbtns button').forEach(b=>b.addEventListener('click',()=>{ votes[+b.dataset.v]++; try{ localStorage.setItem(KEY,JSON.stringify(votes)); }catch(e){} drawPoll(); }));
drawPoll();
}

/* ---------- keep reading (every page) ---------- */
const PAGES=[
 ['how-it-works.html','images/headband-dock.jpg','Explainer','How SOMNIS works'],
 ['interviews.html','images/pod-night.jpg','Interviews','Four people, short answers'],
 ['society.html#users','images/student-desk.jpg','Who uses it','One device, very different nights'],
 ['medicine.html','images/stasis-ward-family.jpg','Medicine','Awake while the body waits'],
 ['critiques.html','images/right-to-rest-protest.jpg','Critiques','The case against'],
 ['communities.html','images/sleep-cafe.jpg','Communities','New problems, new groups'],
 ['art.html','images/shared-sleep-concerts.jpg','Art','Art made around SOMNIS']
];
const card=p=>`<a class="pcard reveal" href="${p[0]}"><figure><img src="${p[1]}" alt="" loading="lazy"></figure><span class="kicker">${p[2]}</span><h3>${p[3]}</h3></a>`;
if($('#next')){
  const here=PAGES.findIndex(p=>p[0].split('#')[0]===page);
  const list=[1,2,3].map(k=>PAGES[(Math.max(here,-1)+k+PAGES.length)%PAGES.length]);
  $('#next').innerHTML=list.map(card).join(''); $$('#next .reveal').forEach(el=>io.observe(el));
}
if($('#explore')){ $('#explore').innerHTML=PAGES.map(card).join(''); $$('#explore .reveal').forEach(el=>io.observe(el)); }

/* ---------- home: photo essay carousel ---------- */
if($('#essay')){
  const E=[
   ['images/headband-dock.jpg','22:40','The headband charges on the nightstand. Most users put it on before 11.'],
   ['images/city-night.jpg','23:30','Across Shanghai, windows glow teal: someone is awake in Drift.'],
   ['images/student-desk.jpg','00:15','A student falls asleep mid-assignment. She keeps working in Drift.'],
   ['images/warehouse-nightshift.jpg','01:00','In a warehouse break room, the next shift sleeps. Their employer paid for the headbands.'],
   ['images/stasis-ward-family.jpg','02:30','On the Stasis ward, a mother visits her son, in Drift and beside the pod.'],
   ['images/archive-hall.jpg','03:45','Every dream is saved here. In 2049, 3.2 million of them leaked.'],
   ['images/rider-free-tier.jpg','05:30','A delivery rider gets three free hours, with ads inside his dreams.'],
   ['images/right-to-rest-protest.jpg','09:00','By morning, the marchers are out: “My sleep is not your shift.”']
  ];
  const tr=$('#essay'), dots=$('#essayDots'); let k=0;
  tr.innerHTML=E.map((e,i)=>`<figure class="slide" data-i="${i}"><img src="${e[0]}" alt="" loading="${i<2?'eager':'lazy'}"><figcaption><span class="time">${e[1]}</span>${e[2]}</figcaption></figure>`).join('');
  dots.innerHTML=E.map((e,i)=>`<button type="button" aria-label="Photo ${i+1}: ${e[1]}"></button>`).join('');
  const go=i=>{ k=(i+E.length)%E.length; tr.scrollTo({left:tr.children[k].offsetLeft-tr.offsetLeft,behavior:reduce?'auto':'smooth'}); };
  const mark=()=>{ const x=tr.scrollLeft; let best=0,bd=1e9; [...tr.children].forEach((c,i)=>{ const d=Math.abs(c.offsetLeft-tr.offsetLeft-x); if(d<bd){bd=d;best=i;} }); k=best; [...dots.children].forEach((d,i)=>d.setAttribute('aria-current',i===k)); };
  tr.addEventListener('scroll',()=>requestAnimationFrame(mark)); mark();
  [...dots.children].forEach((d,i)=>d.addEventListener('click',()=>go(i)));
  $('#essayPrev').addEventListener('click',()=>go(k-1)); $('#essayNext').addEventListener('click',()=>go(k+1));
}
/* ---------- home: interview teasers ---------- */
if($('#voiceTeasers')){
  $('#voiceTeasers').innerHTML=V.map((v,p)=>{ const c=Math.min(1,v.clips.length-1), k=v.clips[c]; return `<a class="vt reveal" href="interviews.html?p=${p}&c=${c}"><span class="vt-face" style="background:radial-gradient(circle at 50% 35%, ${v.c}aa, #07080f 75%)"><span class="av" style="background:${v.c}">${v.i}</span><span class="play">▶ ${len(k.d)}</span></span><span class="stance s-${v.s}">${SL[v.s]}</span><b>${v.n}</b><span class="vt-role">${v.role}</span><span class="vt-q">“${k.a}”</span></a>`; }).join('');
  $$('#voiceTeasers .reveal').forEach(el=>io.observe(el));
}

/* ---------- medicine: timeline filter ---------- */
if($('.tlfilter')){
  $$('.tlfilter .chip').forEach(b=>b.addEventListener('click',()=>{
    $$('.tlfilter .chip').forEach(c=>c.setAttribute('aria-pressed',c===b));
    const t=b.dataset.tag; $$('.vtl .tli').forEach(li=>li.hidden=!(t==='All'||li.dataset.tag===t));
  }));
}
/* ---------- art: gallery + dialog ---------- */
if($('#gallery')){
  const WK=JSON.parse($('#artData').textContent); let gf='All', opener=null;
  const gd=$('#galDialog');
  function gal(){
    $('#galFilter').innerHTML=['All','Celebrates','Critiques','Questions'].map(f=>`<button class="chip" type="button" aria-pressed="${f===gf}">${f}</button>`).join('');
    $$('#galFilter .chip').forEach(b=>b.addEventListener('click',()=>{ gf=b.textContent; gal(); }));
    $('#gallery').innerHTML=WK.map((w,i)=>[w,i]).filter(([w])=>gf==='All'||w.l===gf).map(([w,i])=>`<button class="gw" type="button" data-i="${i}"><img src="images/art/${w.f}.jpg" alt="" loading="lazy"><span class="lens l-${w.l.toLowerCase()}">${w.l}</span><span class="gwc"><b>${w.t}</b><span>${w.a}, ${w.y}</span></span></button>`).join('');
    $$('#gallery .gw').forEach(b=>b.addEventListener('click',()=>openW(+b.dataset.i,b)));
  }
  function openW(i,from){ const w=WK[i]; opener=from;
    $('#gdBody').innerHTML=`<div class="gd"><div class="gdi"><img src="images/art/${w.f}.jpg" alt=""></div><div class="gdt"><p class="kicker">${w.l} · ${w.feat}</p><h3 id="gdT">${w.t}</h3><p class="gdm">${w.a} · ${w.y} · ${w.m}</p><p>${w.what}</p><dl><dt>SOMNIS data</dt><dd>${w.data}</dd><dt>What it says</dt><dd>${w.says}</dd></dl></div></div>`;
    gd.showModal(); }
  $('[data-close]',gd).addEventListener('click',()=>gd.close());
  gd.addEventListener('click',e=>{ if(e.target===gd) gd.close(); });
  gd.addEventListener('close',()=>opener&&opener.focus());
  $$('.artist').forEach(b=>b.addEventListener('click',()=>openW(+b.dataset.i,b)));
  gal();
}
/* ---------- art studio: generative pieces ---------- */
function rng(seed){ let s=seed>>>0||1; return ()=>(s=(s*16807)%2147483647)/2147483647; }
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
if($('#genWeave')){
  const cv=$('#genWeave'), x=cv.getContext('2d'); let seed=7;
  function weave(){ const F=+$('#gwF').value/100, r=rng(seed), W=cv.width, H=cv.height, cols=365, rows=48, cw=W/cols, rh=H/rows;
    x.fillStyle='#f4efe6'; x.fillRect(0,0,W,H);
    for(let n=0;n<cols;n++){ const fat=F*n/cols; let st=0;
      for(let k=0;k<rows;k++){ const ph=k/rows;
        const pDeep=Math.max(0,Math.sin(ph*Math.PI)*0.7-fat*0.5), pLight=0.35;
        const v=r(); st = ph<0.04||ph>0.95 ? 0 : (v<pDeep?2:(v<pDeep+pLight?1:(r()<0.15?0:st||1)));
        let c = st===0?'#efe3cf':st===1?'#c96f45':`rgb(${Math.round(40+180*fat)},${Math.round(70-50*fat)},${Math.round(150-110*fat)})`;
        x.fillStyle=c; x.fillRect(n*cw,k*rh,cw+0.6,rh+0.6); } }
    x.globalAlpha=.08; x.fillStyle='#000'; for(let y=0;y<H;y+=3){ x.fillRect(0,y,W,1); } x.globalAlpha=1; }
  $('#gwF').addEventListener('input',weave); $('#gwR').addEventListener('click',()=>{ seed=Math.floor(Math.random()*1e6)+1; weave(); }); weave();
}
if($('#genSync')){
  const cv=$('#genSync'), x=cv.getContext('2d'), r=rng(42), N=120, L=[...Array(N)].map(()=>({p:r()*6.28,f:0.8+r()*0.6,a:6+r()*10}));
  let t0=0, vis=false;
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; },{threshold:.1}).observe(cv);
  function draw(t){ const W=cv.width,H=cv.height, T=+$('#gsT').value/100, lock=1/(1+Math.exp(-(T*12-6)));
    x.fillStyle='#0d1020'; x.fillRect(0,0,W,H);
    L.forEach((l,i)=>{ const y0=20+i*(H-40)/N; x.strokeStyle=`hsla(${230-lock*40},80%,${55+lock*20}%,${.25+lock*.5})`; x.lineWidth=1; x.beginPath();
      for(let px=0;px<=W;px+=6){ const ph=l.p*(1-lock), f=l.f*(1-lock)+1*lock; const y=y0+Math.sin(px/40*f+ph+t/600)*l.a*(1-lock*.4); px?x.lineTo(px,y):x.moveTo(px,y); } x.stroke(); });
    x.fillStyle='#aab4ff'; x.font='500 13px JetBrains Mono, monospace'; x.fillText(`sync ${Math.round(lock*100)}%`,16,H-14); }
  function loop(t){ if(vis||!t0) draw(t); t0=t; if(!RM) requestAnimationFrame(loop); }
  $('#gsT').addEventListener('input',()=>draw(t0)); RM?draw(0):requestAnimationFrame(loop);
}
if($('#genRays')){
  const cv=$('#genRays'), x=cv.getContext('2d'); let seed=3;
  function rays(){ const P=+$('#grP').value, r=rng(seed), W=cv.width,H=cv.height, cx=W/2, cy=H/2, R=Math.min(W,H)/2-20;
    x.fillStyle='#0d1020'; x.fillRect(0,0,W,H);
    const marks=new Set(); while(marks.size<P) marks.add(Math.floor(r()*365));
    for(let n=0;n<365;n++){ const a=n/365*Math.PI*2-Math.PI/2, len=R*(0.35+0.45*(0.5+0.5*Math.sin(n/58))+r()*0.2), hue=[200,280,20,140,45][Math.floor(r()*5)];
      for(let d=0;d<len;d+=4){ x.fillStyle=`hsla(${hue},75%,62%,${0.9-d/len*0.8})`; x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,2.4,2.4); }
      if(marks.has(n)){ x.fillStyle='#fff'; x.beginPath(); x.arc(cx+Math.cos(a)*(len+6),cy+Math.sin(a)*(len+6),2.6,0,7); x.fill(); } } }
  $('#grP').addEventListener('input',rays); $('#grR').addEventListener('click',()=>{ seed=Math.floor(Math.random()*1e6)+1; rays(); }); rays();
}
})();
