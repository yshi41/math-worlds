(()=>{
'use strict';
const $=s=>document.querySelector(s);
const ri=n=>Math.floor(Math.random()*n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pickOne=a=>a[ri(a.length)];
const rand=(a,b)=>a+Math.random()*(b-a);
const MW=window.MWC, CO=window.COACH, S=MW.S;
CO.init();

/* three worlds: the axolotl lagoon, the candy sweetshop and the football stadium (Patrick's, 12/18/2026) */
const WK=['lagoon','candy','football'];
const WNAME={lagoon:'Lagoon',candy:'Sweetshop',football:'Stadium',canopy:'Rainforest',ocean:'Ocean',bows:'Bow Boutique',boba:'Boba Shop',birds:'Terror Birds',cheer:'Cheer Gym'};
const WGRAD={lagoon:'linear-gradient(135deg,#CFF0F1,#9BDCE0)',candy:'linear-gradient(135deg,#FFF3F8,#FFD3E6)',football:'linear-gradient(135deg,#E6F4DF,#A9D99A)',canopy:'linear-gradient(135deg,#E4F3D6,#AFDA95)',ocean:'linear-gradient(135deg,#E3E7FF,#B9C3F5)',bows:'linear-gradient(135deg,#FFF0F6,#F8C8DD)',boba:'linear-gradient(135deg,#FFF6EC,#F5D9BD)',birds:'linear-gradient(135deg,#F6E9CF,#E6CFA3)',cheer:'linear-gradient(135deg,#FCE8F3,#E6D6FB)'};
/* the players: Riley (3rd grade), Charlie (4th grade) and Patrick (3rd grade, added 12/18/2026) in the 2026-27 school
   year, plus Yan as the test account.
   The grade moves up each August (gy is the school year the grade is given for). It picks where the placement check
   begins and what the parent report compares with. */
const KIDS=[{id:'charlie',name:'Charlie',theme:'candy',grade:4,gy:2026,start:4},{id:'riley',name:'Riley',theme:'lagoon',grade:3,gy:2026},{id:'patrick',name:'Patrick',theme:'football',grade:3,gy:2026,start:3},{id:'yan',name:'Yan',theme:'lagoon',grade:4,gy:2026}];
const gradeOf=(k,t)=>clamp(k.grade+CO.schoolTime(t||Date.now()).year-k.gy,2,12);
const CHAR_COST=[0,60,120,200,300,420];
/* ---------- the football stadium (Yan, 12/18/2026: Patrick "likes football") ----------
   Built here, not in Spelling Worlds: the words the game uses (brand, currency, cheers, streak bonuses, confetti) and
   six characters drawn like the others (a face from faceSVG, so they smile, wince and blink the same way). */
WORLDS.football={brand:'Math Stadium',cur:'footballs',
  sumTitles:['Touchdown round!','Great drive!','Good practice!'],
  praise:['Touchdown!','First down!','Right on target!','Great catch!','Nailed it!','What a play!','It\'s good!','MVP move!','So smart!','Wow, wow, wow!'],
  confetti:['#2E8B4A','#FFFFFF','#F2C94C','#8B4A2B','#3D7BD9','#E0483B'],
  milestones:{3:{t:'First Down!',b:5},5:{t:'Touchdown Bonus!',b:10},10:{t:'MVP Streak!',b:20},15:{t:'Hall of Fame!',b:30},20:{t:'Unstoppable!',b:50},30:{t:'Math Champion!',b:100}}};
const FOOTBALL_CHARS=[['football','Football','Spiral'],['helmet','Helmet','Helm'],['foamfinger','Foam Finger','Foamy'],['goalpost','Goal Post','Uprights'],['jersey','Jersey','Jersey'],['whistle','Coach Whistle','Coach']];
{const base=charListFor;charListFor=k=>k==='football'?FOOTBALL_CHARS:base(k)}
DRAW.football=K=>({back:'<ellipse cx="92" cy="236" rx="22" ry="10" fill="#5A2E18"/><ellipse cx="168" cy="236" rx="22" ry="10" fill="#5A2E18"/>',
  main:'<ellipse cx="130" cy="140" rx="118" ry="84" fill="#8B4A2B" stroke="#5A2E18" stroke-width="5"/>'
  +'<path d="M44 92 Q30 140 44 188 M216 92 Q230 140 216 188" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>'
  +'<path d="M96 70 H164" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'+[104,118,130,142,156].map(x=>'<path d="M'+x+' 61 V79" stroke="#fff" stroke-width="5" stroke-linecap="round"/>').join('')
  +'<ellipse cx="130" cy="134" rx="62" ry="46" fill="#F6E3C8"/>'+blush(92,168,140)+faceSVG(K,27,120,148)});
DRAW.helmet=K=>({back:'',
  main:'<path d="M30 150 Q30 34 140 34 Q236 34 236 140 L236 214 Q236 236 212 236 L60 236 Q30 236 30 206 Z" fill="#1F5FAF" stroke="#173F75" stroke-width="5"/>'
  +'<path d="M140 36 V96" stroke="#fff" stroke-width="12"/><path d="M152 36 V96" stroke="#F2C94C" stroke-width="6"/>'
  +'<ellipse cx="130" cy="146" rx="70" ry="58" fill="#FFE0C2"/>'
  +'<path d="M64 182 H198 M64 204 H198" stroke="#C9CED6" stroke-width="9" stroke-linecap="round"/><path d="M98 170 V214 M162 170 V214" stroke="#C9CED6" stroke-width="8" stroke-linecap="round"/>'
  +'<circle cx="214" cy="128" r="9" fill="#173F75"/>'+blush(94,166,140)+faceSVG(K,27,124,150)});
DRAW.foamfinger=K=>({back:'<rect x="104" y="232" width="52" height="24" rx="8" fill="#1E6B3A"/>',
  main:'<rect x="104" y="6" width="56" height="130" rx="28" fill="#F2C94C" stroke="#D9A72E" stroke-width="4"/>'
  +'<rect x="44" y="110" width="176" height="130" rx="44" fill="#F2C94C" stroke="#D9A72E" stroke-width="4"/>'
  +'<path d="M60 150 Q52 120 74 112 M200 150 Q208 120 186 112" stroke="#D9A72E" stroke-width="4" fill="none"/>'
  +'<text x="132" y="84" text-anchor="middle" font-weight="700" font-size="34" fill="#1E6B3A">#1</text>'
  +blush(90,170,186)+faceSVG(K,30,166,196)});
DRAW.goalpost=K=>({back:'<rect x="122" y="150" width="16" height="100" rx="5" fill="#E0B23A"/><rect x="92" y="240" width="76" height="14" rx="6" fill="#2E8B4A"/>',
  main:'<rect x="38" y="140" width="184" height="18" rx="8" fill="#F2C94C" stroke="#D9A72E" stroke-width="3"/>'
  +'<rect x="38" y="10" width="18" height="146" rx="8" fill="#F2C94C" stroke="#D9A72E" stroke-width="3"/><rect x="204" y="10" width="18" height="146" rx="8" fill="#F2C94C" stroke="#D9A72E" stroke-width="3"/>'
  +'<path d="M40 16 l-14 -8 v16 Z M220 16 l14 -8 v16 Z" fill="#E0483B"/>'
  +'<circle cx="130" cy="110" r="58" fill="#FFE27A" stroke="#D9A72E" stroke-width="4"/>'+blush(98,162,118)+faceSVG(K,22,98,124,{r:7})});
DRAW.jersey=K=>({back:'',
  main:'<path d="M74 44 L108 32 Q130 54 152 32 L186 44 L238 92 L206 132 L188 118 L188 246 L72 246 L72 118 L54 132 L22 92 Z" fill="#2E8B4A" stroke="#1E6B3A" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M108 32 Q130 58 152 32" stroke="#fff" stroke-width="7" fill="none"/><path d="M30 100 L60 128 M230 100 L200 128" stroke="#fff" stroke-width="8"/>'
  +'<text x="130" y="228" text-anchor="middle" font-weight="700" font-size="50" fill="#fff">9</text>'
  +'<ellipse cx="130" cy="124" rx="50" ry="40" fill="#CDEBD3"/>'+blush(96,164,130)+faceSVG(K,24,112,138,{r:7})});
DRAW.whistle=K=>({back:'<path d="M60 70 Q20 10 90 6 Q170 2 190 70" stroke="#E0483B" stroke-width="9" fill="none" stroke-linecap="round"/>',
  main:'<rect x="170" y="82" width="80" height="46" rx="12" fill="#B7C2CC" stroke="#7E8C99" stroke-width="4"/><rect x="236" y="88" width="10" height="34" rx="4" fill="#7E8C99"/>'
  +'<circle cx="120" cy="152" r="92" fill="#D6DEE5" stroke="#7E8C99" stroke-width="5"/><path d="M60 110 Q88 76 128 72" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>'
  +'<circle cx="190" cy="100" r="10" fill="#7E8C99"/>'+blush(82,158,166)+'<g transform="translate(-10 0)">'+faceSVG(K,28,142,174)+'</g>'});
const CUR_ICON={
  football:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="9" ry="5.6" fill="#8B4A2B" transform="rotate(-30 10 10)"/><path d="M6.6 9.6L13.4 6.4M8.4 7.6l.9 1.6M10.2 6.8l.9 1.6M12 6l.9 1.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></svg>',
  lagoon:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#F4EEF8" stroke="#C9BCD9" stroke-width="1.4"/><circle cx="7.4" cy="7" r="2.4" fill="#fff"/></svg>',
  candy:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="1" width="6" height="18" rx="3" fill="#FF5C8A" transform="rotate(30 10 10)"/></svg>',
  canopy:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17C3 7 9 2 18 2C18 11 13 17 3 17Z" fill="#5FAF5A"/><path d="M3 17L13 7" stroke="#2E7D3A" stroke-width="1.5"/></svg>',
  ocean:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#E4D4FF" stroke="#9C7BFF" stroke-width="1.6"/><circle cx="7" cy="7" r="2.2" fill="#fff"/></svg>',
  bows:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L2 4V16Z M10 10L18 4V16Z" fill="#FF7EB6"/><circle cx="10" cy="10" r="2.6" fill="#E0559A"/></svg>',
  boba:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#3B2418"/><circle cx="7.2" cy="7" r="2.2" fill="#9A7A6A"/></svg>',
  birds:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 3C9 3 4 9 3 17c6-1 11-6 13-14z" fill="#D9772B"/><path d="M3 17L14 5" stroke="#B5541A" stroke-width="1.4"/></svg>',
  cheer:'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="#E0338A"/><circle cx="7" cy="8" r="2.6" fill="#FF7EB6"/><circle cx="12.5" cy="12" r="2.4" fill="#B48CFF"/></svg>'};
const starSvg=on=>`<svg viewBox="0 0 24 24" class="st${on?' on':''}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`;
const stars3=n=>`<span class="stars3">${[0,1,2].map(i=>starSvg(i<n)).join('')}</span>`;
const curName=k=>WORLDS[k].cur;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* a lesson's trick, as pictures and short lines (Yan, 12/6/2026: "use more diagrams then long sentences. break down
   long sentences into easy to follow phrases"). The concept's picture (pic) comes first, then one short phrase to a
   line, and a line of math ('#' in trick) on its own, big. A concept with no trick lines yet has its tip cut into
   sentences. o.nopic leaves the picture out (a lesson step that already shows a problem). */
const trickLines=c=>c.trick?c.trick.map(String):String(c.tip||'').split(/(?<=[.!?])\s+(?=[A-Z0-9(−])/);
const isMathLine=t=>{const b=String(t).replace(/<[^>]+>/g,'').trim();return b.length>0&&b.length<=48&&/\d/.test(b)&&!/[A-Za-z]{3,}/.test(b)&&!/\b(?:is|of|in|to|so|it|by|on|or|an|as|at)\b/.test(b)};
function trickHTML(c,o){o=o||{};let pic='';if(!o.nopic&&c.pic){try{pic=typeof c.pic==='function'?c.pic():c.pic}catch(e){pic=''}}
  return `<div class="tk">${pic?`<div class="tk-pic">${pic}</div>`:''}<ul class="tk-lines">${trickLines(c).map(l=>{const m=/^#/.test(l),t=l.replace(/^#\s*/,'');return `<li${m?` class="m"${mathFit(t)}`:''}>${esc(t)}</li>`}).join('')}</ul></div>`}
/* a long line of math is set smaller so it stays on one line on a phone (21 characters fit at full size) */
const mathFit=t=>t.length>20?` style="font-size:${Math.max(.85,26/t.length).toFixed(2)}rem"`:'';
/* anything in a lesson still wider than its box (a table, a long sum in a worked step) is scaled down to fit, so
   nothing runs off a phone and nothing needs a sideways scroll. Run when the lesson, a step or a video frame shows. */
function fitWide(root){if(!root)return;root.querySelectorAll('.tk-pic>*,.tk-lines li.m,.hv-line.tk-l.m,.sl-m,#lsExVis>*').forEach(e=>{
  if(!e.offsetParent)return;e.style.zoom='';const box=e.parentElement,cs=getComputedStyle(box),avail=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2,w=e.scrollWidth;
  if(w>avail+1&&avail>40)e.style.zoom=Math.max(.5,avail/w).toFixed(3)})}
addEventListener('resize',()=>{if(typeof screen==='string'&&(screen==='lesson'||screen==='help'))fitWide($('#'+screen))});
/* a worked step cut into short lines: one sentence to a line, and "Add the hops: 2 + 30 + 6 = 38." becomes the
   phrase, then the sum on a line of its own */
function stepHTML(h){const out=[],
    /* a long sum goes down the page, one = to a line, the way it is written on paper */
    mline=t=>{t=t.replace(/\.$/,'');const parts=[];if(t.replace(/<[^>]+>/g,'').length>24){let d=0,a=0;for(let i=0;i<t.length;i++){const ch=t[i];if(ch==='(')d++;else if(ch===')')d--;else if(!d&&t.startsWith(' = ',i)){parts.push(t.slice(a,i));a=i+3;i+=2}}parts.push(t.slice(a))}else parts.push(t);parts.forEach((x,i)=>out.push(`<span class="sl-m">${i?'= ':''}${x}</span>`))};String(h).split(/(?<=[.!?](?:<\/b>)?)\s+(?=[A-Z0-9(−]|<b>)/).forEach(sen=>{
    const m=sen.match(/^(.{6,}?[a-z)]):\s+(.+)$/);const bal=s=>(s.match(/\(/g)||[]).length===(s.match(/\)/g)||[]).length,sum=s=>isMathLine(s)&&/[=+−×÷→<>≤≥]/.test(s);if(m&&bal(m[1])&&sum(m[2])){out.push(`<span class="sl">${m[1]}:</span>`);mline(m[2]);return}
    if(sum(sen)){mline(sen);return}
    sen.split(/,\s+(?=then\b)/).forEach((x,i,a)=>out.push(`<span class="sl">${x}${i<a.length-1?',':''}</span>`))});
  return out.join('')}

/* ---------- sound and voice ---------- */
const Snd={ctx:null,on:true,
  /* iPhones and iPads treat page sounds like a ringtone and drop them when the mute switch is on; asking for the
     "playback" kind keeps the game's sounds audible (the Sounds setting in the game still turns them off) */
  init(){try{if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
      this.ctx=new AC();this.out=this.ctx.createGain();this.out.gain.value=.85;this.out.connect(this.ctx.destination)}if(this.ctx.state!=='running')this.ctx.resume()}catch(e){}},
  f(m){return 440*Math.pow(2,(m-69)/12)},
  tone(freq,dur,o={}){const c=this.ctx;if(!c||!this.on)return;const when=c.currentTime+(o.delay||0),osc=c.createOscillator(),g=c.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(freq,when);if(o.slide)osc.frequency.exponentialRampToValueAtTime(Math.max(30,o.slide),when+dur);
    const v=o.vol!=null?o.vol:.2;g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(v,when+.01);g.gain.exponentialRampToValueAtTime(.0001,when+dur);osc.connect(g);g.connect(this.out);osc.start(when);osc.stop(when+dur+.05)},
  click(){this.tone(660,.06,{type:'triangle',vol:.08})},
  /* a bell: a sine with two quieter overtones that ring off faster */
  bell(m,dur,o={}){const f=this.f(m),v=o.vol!=null?o.vol:.22,d=o.delay||0;this.tone(f,dur,{vol:v,delay:d});this.tone(f*2,dur*.7,{vol:v*.35,delay:d});this.tone(f*3,dur*.45,{vol:v*.12,delay:d})},
  /* a right answer: two bright bell notes, "ding-ding!", that climb the scale as the streak grows; every third in a
     row adds a sparkle on top */
  right(k){k=Math.max(k|0,1);const sc=[0,2,4,5,7,9,11,12],r=72+sc[Math.min(k,8)-1];this.bell(r,.24,{vol:.2});this.bell(r+7,.6,{vol:.24,delay:.11});
    if(k%3===0)[12,16,19,24].forEach((d,i)=>this.tone(this.f(r+d),.12,{type:'triangle',vol:.07,delay:.3+i*.06}))},
  /* right on the second try: one gentler bell */
  again(){this.bell(76,.45,{vol:.17})},
  /* an answer taken in an assessment: the same plain tick whether it was right or wrong */
  tick(){this.tone(520,.07,{type:'triangle',vol:.1})},
  wrong(){this.tone(220,.25,{type:'triangle',vol:.12,slide:150})},
  coin(){this.tone(988,.08,{type:'square',vol:.05});this.tone(1319,.25,{type:'square',vol:.05,delay:.07})},
  key(){this.tone(880,.03,{type:'triangle',vol:.05})},
  star(i){this.tone(this.f(79+i*5),.35,{type:'triangle',vol:.18})},
  win(at){[[72,0,.14],[76,.12,.14],[79,.24,.14],[84,.36,.4]].forEach(([m,d,l])=>this.tone(this.f(m),l,{type:'triangle',vol:.17,delay:d+(at||0)}))}};
const Voice={on:false,v:null,
  pick(){const s=window.speechSynthesis;if(!s)return null;const L=s.getVoices().filter(v=>/^en/i.test(v.lang));const score=v=>(/female|aria|jenny|samantha|zira|ava|allison|google us english/i.test(v.name)?5:0)+(/en-US/i.test(v.lang)?2:0)+(/natural|online/i.test(v.name)?2:0);L.sort((a,b)=>score(b)-score(a));return L[0]||null},
  say(t){const s=window.speechSynthesis;if(!s||!t)return;try{s.cancel();const u=new SpeechSynthesisUtterance(t);this.v=this.v||this.pick();if(this.v)u.voice=this.v;u.rate=.92;u.pitch=1.1;s.speak(u)}catch(e){}}};

/* ---------- worlds ---------- */
function buildScene(){const k=world();let seed={lagoon:7,candy:11,canopy:5,ocean:13,bows:17,boba:19,birds:23,cheer:29}[k]||7;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  const tops={lagoon:lagoonTop,candy:candyTop,canopy:canopyTop,ocean:oceanTop,bows:bowsTop,boba:bobaTop,birds:birdsTop,cheer:cheerTop},bots={lagoon:lagoonBottom,candy:candyBottom,canopy:canopyBottom,ocean:oceanBottom,bows:bowsBottom,boba:bobaBottom,birds:birdsBottom,cheer:cheerBottom};
  return '<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+tops[k](rnd)+bots[k](rnd)+'</svg>'}
function charSVG(id,mood){const d=DRAW[id](K_INK);return '<svg class="axo" viewBox="-15 -15 290 270" data-mood="'+(mood||'neutral')+'" aria-hidden="true">'+d.back+d.main+'</svg>'}
function charName(k,id){const L=charListFor(k);for(const c of L)if(c[0]===id)return c[1];return L[0][1]}
function setSceneLevel(root,lv){root.querySelectorAll('[data-lv]').forEach(e=>e.classList.toggle('on',+e.getAttribute('data-lv')<=lv))}
function ambient(){const b=$('#bubbles');b.innerHTML='';for(let i=0;i<12;i++){const s=document.createElement('span');const z=8+Math.random()*22;
  s.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;animation-duration:${(10+Math.random()*12).toFixed(1)}s;animation-delay:-${(Math.random()*20).toFixed(1)}s;--c:${RAINBOW[i%6]}`;b.append(s)}}
let shownWorld=null;
function applyWorld(k,lv){CUR_WORLD=k;document.documentElement.setAttribute('data-world',k);
  /* no scenery or floating bubbles behind the page: it stays plain for reading */
  if(shownWorld!==k){shownWorld=k;$('#pageScene').innerHTML='';$('#bubbles').innerHTML=''}
  setSceneLevel($('#pageScene'),lv||1)}

/* ---------- saves (online only) ---------- */
let screen='menu',ready=false,saveMode='loading';
const saves={};let player=null;
function blank(){return {cur:0,cs:{},mist:{},owned:[],char:{},look:null,games:0,pre:null,now:null,round:null,set:null,log:{},apace:null,help:[],blk:null,ppace:null,bhist:[],asm:[],reset:null,sg:0,tut:null,tune:null,pset:null,tt:null,ld:null}}
/* a save from the first version (lessons and stars) keeps its treats and characters; the concept path and the
   placement check start fresh because the concepts are new */
function normalize(d){const o=JSON.parse(JSON.stringify(d||{}));const b=Object.assign(blank(),o);
  for(const k of ['cs','mist','char'])b[k]=(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))?o[k]:{};
  /* a concept taken out of the game keeps its record untouched: the save service refuses any save that drops a mastered
     concept, so deleting it refused every save from then on (Charlie's p_hundred, removed 12/7, found 12/15/2026) */
  for(const id in b.cs){const c=b.cs[id];if(!c||typeof c!=='object')delete b.cs[id];else if(S[id])b.cs[id]=Object.assign({lv:0,st:0,ml:0,r:0,w:0,t:0,m:0,due:0,iv:0},c)}
  for(const id in b.mist)if(!S[id])delete b.mist[id];
  b.cur=Math.max(0,o.cur|0);b.games=Math.max(0,o.games|0);b.owned=Array.isArray(o.owned)?o.owned.filter(x=>typeof x==='string'&&x.includes(':')):[];
  b.look=WORLDS[o.look]?o.look:null;b.pre=o.pre&&typeof o.pre==='object'&&o.pre.v===2&&o.pre.st?CO.pretestFix(o.pre):null;b.apace=typeof o.apace==='number'&&isFinite(o.apace)?o.apace:null;b.help=Array.isArray(o.help)?o.help.filter(h=>h&&typeof h==='object'&&S[h.id]&&h.t).slice(-60):[];b.now=S[o.now]?o.now:null;
  b.round=o.round&&typeof o.round==='object'?o.round:null;b.hl=o.hl&&typeof o.hl==='object'&&!Array.isArray(o.hl)?o.hl:null;b.blk=o.blk&&typeof o.blk==='object'&&!Array.isArray(o.blk)?o.blk:null;b.ppace=typeof o.ppace==='number'&&isFinite(o.ppace)?o.ppace:null;b.bhist=Array.isArray(o.bhist)?o.bhist.filter(x=>x&&typeof x==='object'&&x.t0).slice(-30):[];b.set=o.set&&typeof o.set==='object'?{snd:o.set.snd!==false,voice:!!o.set.voice}:null;
  b.asm=Array.isArray(o.asm)?o.asm.filter(x=>x&&typeof x==='object'&&x.t0).slice(-50):[];b.reset=o.reset&&typeof o.reset==='object'&&typeof o.reset.t==='number'?o.reset:null;b.sg=o.sg|0;
  /* the tailoring profile (written by the coach skill) and the parent's settings; both carry the time they were changed */
  b.tune=CO.tuneClean(o.tune);b.pset=o.pset&&typeof o.pset==='object'&&!Array.isArray(o.pset)?{bmin:CO.bminOf(o),off:!!o.pset.off,t:+o.pset.t||0}:null;
  b.tut=o.tut&&typeof o.tut==='object'&&Array.isArray(o.tut.items)?{t:+o.tut.t||0,from:o.tut.from||'practice',i:o.tut.i|0,done:!!o.tut.done,ph:o.tut.ph?1:0,xn:o.tut.xn|0,xo:o.tut.xo|0,items:o.tut.items.filter(x=>x&&S[x.id]&&typeof x.seed==='number').slice(0,10)}:null;
  const lg={};if(o.log&&typeof o.log==='object')for(const d in o.log){const e=o.log[d];if(!/^\d{4}-\d\d-\d\d$/.test(d)||!e||typeof e!=='object')continue;const x={};for(const f in e)if(typeof e[f]==='number'&&isFinite(e[f]))x[f]=Math.max(0,e[f]);lg[d]=x}b.log=lg;
  b.tt=ttClean(o.tt);b.ld=ldClean(o.ld);
  delete b.stars;delete b.best;delete b.sk;return b}
/* times tables: f holds each fact ("7x8", smaller number first) and h the drills, the last 30 */
function ttClean(t){if(!t||typeof t!=='object'||Array.isArray(t))return null;const f={};
  if(t.f&&typeof t.f==='object')for(const k in t.f){const e=t.f[k],m=/^(\d+)x(\d+)$/.exec(k);if(!m||+m[1]<1||+m[1]>+m[2]||+m[2]>10||!e||typeof e!=='object')continue;f[k]={r:e.r|0,w:e.w|0,s:e.s|0,t:+e.t||0,ms:+e.ms||0}}
  /* each drill: when, which tables, how many facts (or pyramids), right first try, time; pyramids also say which kind
     and how many bricks */
  const num=v=>typeof v==='number'&&isFinite(v)?v:0,h=(Array.isArray(t.h)?t.h:[]).filter(x=>x&&typeof x==='object'&&num(x.t)>0&&Array.isArray(x.tabs)).map(x=>{
    const o={t:num(x.t),tabs:[...new Set(x.tabs.filter(v=>Number.isInteger(v)&&v>=1&&v<=10))].sort((a,b)=>a-b),n:Math.max(0,num(x.n)|0),ok:Math.max(0,num(x.ok)|0),ms:Math.max(0,num(x.ms))};
    if(x.kind==='pyr'){o.kind='pyr';o.pk=x.pk==='mix'?'mix':'up';o.bricks=Math.max(0,num(x.bricks)|0)}return o}).filter(x=>x.tabs.length).slice(-30);
  return {f,h}}
function P(){return saves[player]||(saves[player]=blank())}
function kid(id){return KIDS.find(k=>k.id===id)||KIDS[0]}
function lookOf(id){const p=saves[id];return p&&p.look&&WK.includes(p.look)?p.look:kid(id).theme}
function owns(p,k,id){const L=charListFor(k);return L[0][0]===id||p.owned.includes(k+':'+id)}
function charOf(p,k){const L=charListFor(k);const id=p&&p.char&&p.char[k];return id&&L.some(c=>c[0]===id)&&owns(p,k,id)?id:L[0][0]}
/* the save service: the Math Worlds Worker. Progress lives only there, never in the browser. Each save names the revision
   and the copy it started from, so the service can merge saves from two devices. */
const CLOUD=(typeof window.MW_CLOUD==='string'&&window.MW_CLOUD)?window.MW_CLOUD:null;
const Net=(()=>{
  const REV={},BASE={},DIRTY={},SENDING={},TIMERS={};let LOADED=false,fails=0,retryT=null,warned=false;
  const snap=o=>JSON.parse(JSON.stringify(o));
  async function call(method,path,body){const o={method,cache:'no-store'};if(body){o.body=JSON.stringify(body);o.headers={'Content-Type':'text/plain'};o.keepalive=o.body.length<60000}
    const r=await fetch(CLOUD+path,o);if(r.status!==200)throw new Error('HTTP '+r.status);return r.json()}
  function adopt(id,rev,state){REV[id]=rev;if(state){saves[id]=normalize(state);BASE[id]=snap(saves[id]);setTimeout(()=>Arch.sync(id),0)}else{delete saves[id];BASE[id]=null}
    if(screen==='menu')renderMenu();else if(screen==='hub'&&player===id)renderHub();else if(screen==='parent'&&PV===id)renderParent()}
  function failed(){fails++;clearTimeout(retryT);retryT=setTimeout(retry,Math.min(30000,3000*fails));
    if(!LOADED)setReady('error');else if(!warned){warned=true;toast('Can’t reach the save server. Progress is not saved until it reconnects.')}}
  function retry(){if(!LOADED)return refresh();let any=false;for(const id in DIRTY)if(DIRTY[id]){any=true;push(id)}if(!any)refresh()}
  async function refresh(){if(!CLOUD)return;try{const r=await call('GET','/saves');fails=0;warned=false;const ps=r.players||{};
      for(const k of KIDS){const id=k.id;if(SENDING[id]||DIRTY[id]||TIMERS[id])continue;const x=ps[id];
        /* the same kid on another device moved this help lesson on: pick up from there */
        if(HL&&player===id&&screen==='help'){if(x&&REV[id]!==x.rev&&!HL.playing&&helpAhead(saves[id],x.state)){adopt(id,x.rev,x.state);helpTakeOver()}continue}
        /* the same kid on another device moved this round on: pick up from there */
        if(RD&&player===id){if(x&&REV[id]!==x.rev&&screen==='play'&&RD.phase==='ask'&&remoteAhead(saves[id],x.state)){adopt(id,x.rev,x.state);takeOver()}continue}
        if(!x){if(REV[id]==null){REV[id]=0;BASE[id]=null}continue}if(REV[id]!==x.rev)adopt(id,x.rev,x.state)}
      if(!LOADED){LOADED=true;setReady('on')}else if(screen==='menu')renderMenu()}catch(e){failed()}}
  async function push(id){clearTimeout(TIMERS[id]);TIMERS[id]=null;if(SENDING[id]||!saves[id])return;
    const st=snap(saves[id]);st.updated=Date.now();const body={rev:REV[id]||0,state:st,base:BASE[id]||blank()};SENDING[id]=true;DIRTY[id]=false;
    try{const r=await call('POST','/saves/'+encodeURIComponent(id),body);SENDING[id]=false;fails=0;warned=false;
      if(r.conflict)adopt(id,r.rev,r.state);
      else{REV[id]=r.rev;if(r.state){const was=DIRTY[id];adopt(id,r.rev,r.state);DIRTY[id]=was}else{BASE[id]=st;Arch.sync(id)}}
      if(DIRTY[id])push(id)}
    catch(e){SENDING[id]=false;DIRTY[id]=true;failed()}}
  function schedule(id){if(!id||!saves[id])return;DIRTY[id]=true;clearTimeout(TIMERS[id]);TIMERS[id]=setTimeout(()=>push(id),400)}
  function flush(){for(const id in TIMERS)if(TIMERS[id])push(id)}
  document.addEventListener('visibilitychange',()=>{if(!CLOUD)return;if(document.hidden)flush();else if(LOADED)refresh()});
  /* every device on the page checks for the other devices' progress every 15 seconds, so they stay in step */
  setInterval(()=>{if(CLOUD&&LOADED&&!document.hidden)refresh()},15000);
  window.addEventListener('pagehide',()=>{if(CLOUD)flush()});
  window.addEventListener('online',()=>{if(CLOUD)retry()});
  return {refresh,schedule,retry,idle:()=>{for(const id in SENDING)if(SENDING[id])return false;for(const id in TIMERS)if(TIMERS[id])return false;return true},rev:id=>REV[id]||0}
})();
/* the block archive: every block with its questions is also kept for good on the save service (/blocks), so the parent
   can go back over any block later, even after the save has let go of old ones (it keeps the questions of the last 15
   practice blocks and 12 assessments). Every device sends the blocks it sees that the archive doesn't have yet; the
   block in progress goes in once it is finished (or left for another day). */
const Arch=(()=>{const A={},GOT={},LOADING={},BUSY={},AGAIN={};
  const sig=b=>(b.q?b.q.length:0)+':'+(b.done?1:0)+':'+(b.n|0);
  async function load(id){if(!CLOUD)return;if(LOADING[id])return LOADING[id];
    return LOADING[id]=(async()=>{try{const r=await fetch(CLOUD+'/blocks/'+encodeURIComponent(id),{cache:'no-store'});if(r.status!==200)throw 0;const j=await r.json(),M={};
      (j.blocks||[]).forEach(b=>{if(b&&b.key&&Array.isArray(b.q))M[b.key]=b});A[id]=M;GOT[id]=true;if(screen==='parent'&&PV===id)renderParent()}catch(e){}LOADING[id]=null})()}
  async function sync(id){if(!CLOUD||!saves[id])return;if(BUSY[id]){AGAIN[id]=true;return}BUSY[id]=true;
    try{if(!GOT[id])await load(id);if(!GOT[id])return;const M=A[id];
      const L=CO.blockList(saves[id]).filter(b=>b.q&&b.q.length&&!b.open&&(!M[b.key]||sig(M[b.key])!==sig(b)&&b.q.length>=M[b.key].q.length)).slice(0,40);
      if(!L.length)return;const r=await fetch(CLOUD+'/blocks/'+encodeURIComponent(id),{method:'POST',cache:'no-store',headers:{'Content-Type':'text/plain'},body:JSON.stringify({blocks:L})});
      if(r.status===200){L.forEach(b=>{M[b.key]=JSON.parse(JSON.stringify(b))});if(L.length===40)AGAIN[id]=true}}
    catch(e){}finally{BUSY[id]=false;if(AGAIN[id]){AGAIN[id]=false;setTimeout(()=>sync(id),500)}}}
  /* the save's own blocks, with the questions it has let go of put back from the archive, plus the archived blocks it
     no longer lists */
  function merge(id,L){const M=A[id];if(!M)return L;const have=new Set(L.map(b=>b.key));
    const out=L.map(b=>(!b.q||!b.q.length)&&M[b.key]?Object.assign({},b,{q:M[b.key].q}):b);
    for(const k in M)if(!have.has(k))out.push(Object.assign({},M[k],{arch:1,open:false}));
    return out.sort((x,y)=>((y.t||y.t0)-(x.t||x.t0))||((y.i|0)-(x.i|0)))}
  return {load,sync,merge,has:id=>!!GOT[id],idle:()=>!Object.keys(BUSY).some(k=>BUSY[k])&&!Object.keys(LOADING).some(k=>LOADING[k]),get:id=>A[id]||null}})();
function persist(){if(RD&&player&&RD.kind!=='pre')saveRound();if(CLOUD&&player)Net.schedule(player)}
/* the round in progress lives in the online save too, as recipes (seeds) rather than whole problems, so it can be
   picked up on another device exactly where it stopped */
const ROUND_KEYS=['audMs','ready','sized','ids','focus','aud','refresh','reveals','helped','kind','skill','concept','mainTotal','mainDone','right','streak','bestStreak','earned','missed','inserted','results','fixMiss','fixRight','fixTotal','testRight','lvUps','deeperAdded','masteredNow','stop','rv3','rv7'];
const itemRef=it=>it&&it.p&&it.p.ref?{r:it.p.ref,kind:it.kind,concept:it.concept||it.p.concept||null,aid:it.aid||null}:null;
function saveRound(){const o={v:1,t:Date.now()};ROUND_KEYS.forEach(k=>{if(RD[k]!==undefined)o[k]=RD[k]});
  o.queue=RD.queue.map(itemRef).filter(Boolean);o.endQ=RD.endQ.map(itemRef).filter(Boolean);o.cur=RD.phase==='ask'?itemRef(RD.cur):null;P().round=o}
function endRound(){if(player)P().round={done:true,t:Date.now()}}
function liveRound(p){const r=p&&p.round;return r&&!r.done&&r.v===1&&Date.now()-r.t<14*864e5&&(r.kind==='review'||((r.kind==='audit'||r.kind==='warm')&&Array.isArray(r.ids))||S[r.skill]||S[r.concept])?r:null}
function itemFrom(x){const q=fromRef(x.r);if(!q)return null;if(x.concept)q.concept=x.concept;return {p:q,kind:x.kind,concept:x.concept||undefined,aid:x.aid||undefined}}
function resumeRound(){const r=liveRound(P());if(!r)return;Snd.init();Snd.click();newRound({});ROUND_KEYS.forEach(k=>{if(r[k]!==undefined)RD[k]=r[k]});
  RD.missed=RD.missed||{};RD.inserted=RD.inserted||{};RD.results=RD.results||[];
  try{RD.queue=(r.queue||[]).map(itemFrom).filter(Boolean);RD.endQ=(r.endQ||[]).map(itemFrom).filter(Boolean);const c=r.cur&&itemFrom(r.cur);if(c)RD.queue.unshift(c)}catch(e){RD.queue=[];RD.endQ=[]}
  if(RD.kind==='learn'&&RD.skill&&!CO.isMastered(P(),RD.skill))P().now=RD.skill;
  /* a round picked up again at a level whose worked example she has not seen: the lesson page first */
  if(RD.kind==='learn'&&RD.skill&&levelNew(P(),RD.skill))RD.lvWait=RD.skill;beginPlay()}
/* the same kid playing on two devices: the stored copy is ahead of this round when the other device has answered more
   of it (a practice round saved later, or more assessment answers in the same assessment) */
const preCount=pr=>pr&&pr.st&&pr.order?pr.order.reduce((a,s)=>a+((pr.st[s]&&pr.st[s].log)||[]).length,0):0;
function remoteAhead(local,remote){if(!RD||!remote||!local)return false;
  if(RD.kind==='pre'){const a=local.pre,b=remote.pre;return !!(a&&b)&&(b.started||0)===(a.started||0)&&(preCount(b)>preCount(a)||(b.bi|0)>(a.bi|0)||(!!b.done&&!a.done))}
  const lr=local.round,rr=remote.round,rh=liveHelp(remote);return (!!rr&&(rr.t||0)>((lr&&lr.t)||0))||(!!rh&&rh.t>Math.max((lr&&lr.t)||0,(local.hl&&local.hl.t)||0))}
function takeOver(){if(!RD)return;const p=P(),R0=RD;clearTimeout(R0.autoT);
  if(R0.kind==='pre'){const pre=p.pre,more=pre&&!pre.done&&CO.pretestNext(pre);if(more){RD.phase='ask';nextQ()}else{RD=null;openHub()}}
  else{RD=null;const h=liveHelp(p),r=liveRound(p);if(h&&(!r||h.t>=r.t)){Narr.stop();openHelp(h.id,h.fromRound,h)}else if(r)resumeRound();else openHub()}
  toast('Picked up where you left off on another device.')}
/* help lessons are saved step by step (p.hl), so one started on one device carries on on another */
function liveHelp(p){const h=p&&p.hl;return h&&!h.done&&h.v===1&&S[h.id]&&Date.now()-(h.t||0)<14*864e5?h:null}
function helpAhead(local,remote){const a=local&&local.hl,b=remote&&remote.hl;return !!b&&(b.t||0)>((a&&a.t)||0)}
function helpTakeOver(){const p=P(),h=liveHelp(p);Narr.stop();if(window.speechSynthesis)speechSynthesis.cancel();
  if(h)openHelp(h.id,h.fromRound,h);else{const was=HL;HL=null;if(was&&was.fromRound&&RD){show('play');nextQ()}else if(liveRound(p)){RD=null;resumeRound()}else openHub()}
  toast('Picked up where you left off on another device.')}
const HL_KEYS=['id','fromRound','stage','frame','watched','replays','ti','adone','rec','counted','exd','clue','cd','back'];
function hlSave(){if(!HL||!player)return;const o={v:1,t:Date.now()};HL_KEYS.forEach(k=>{if(HL[k]!==undefined)o[k]=JSON.parse(JSON.stringify(HL[k]))});
  if(HL.tasks)o.tasks=HL.tasks.map(t=>({k:t.kind,r:t.p&&t.p.ref,cid:t.cid,how:t.how,show:t.show,rs:t.rs,intro:t.kind==='read'?null:t.intro}));
  P().hl=o;if(CLOUD)Net.schedule(player)}
function hlEnd(){if(player&&P().hl)P().hl={done:true,t:Date.now()}}
function resumeHelp(){const h=liveHelp(P());if(!h)return;Snd.init();Snd.click();openHelp(h.id,h.fromRound,h)}
function renderSaveNote(){const n=$('#saveNote');
  n.textContent=saveMode==='loading'?'Loading saves…':saveMode==='on'?'Progress saves online for every player.':saveMode==='error'?'Can’t reach the save server. Check the connection and try again.':'Saving is off in this copy, so progress won’t be kept.';
  $('#saveRetry').hidden=saveMode!=='error'}
function setReady(mode){saveMode=mode;ready=mode==='on'||mode==='off';renderSaveNote();if(screen==='menu')renderMenu()}
$('#saveRetry').onclick=()=>{Snd.init();Snd.click();saveMode='loading';renderSaveNote();Net.retry()};
if(CLOUD)Net.refresh();else setReady('off');

/* ---------- progress ---------- */
const conceptName=id=>S[id]?S[id].title:id;
const strandName=id=>{const s=CO.strandOf(id);return s?s.name:''};
function sceneLevel(p){return clamp(1+Math.floor(CO.masteredCount(p)/5),1,10)}
function preDone(p){return !!(p&&p.pre&&p.pre.done)}
function mistList(p){return Object.entries(p.mist||{}).filter(([id,m])=>m&&m.ok<3&&S[id]).sort((a,b)=>(b[1].n-a[1].n)||(b[1].t-a[1].t))}
function recordMiss(id,why){const p=P();const m=p.mist[id]||(p.mist[id]={n:0,ok:0,t:0});m.n=(m.n|0)+1;m.ok=0;m.t=Date.now();if(why)m.why=why}
/* the daily activity log behind the parent report: problems answered, right first try, hints, time spent (capped at
   5 minutes a problem), break-down steps and placement questions */
function logAns(kind,first,right){if(!player||!RD)return;const p=P(),k=CO.dayKey(Date.now()),e=p.log[k]||(p.log[k]={n:0,ok:0,ms:0});
  e.ms=(e.ms|0)+clamp(Date.now()-(RD.t0||Date.now()),0,300000);
  if(kind!=='pre'&&RD.kind!=='tut'){blkAdd(Date.now()-(RD.t0||Date.now()),kind==='step'?0:1,kind!=='step'&&first&&right?1:0,0,kind!=='step'&&RD.cur&&RD.cur.p&&S[RD.cur.p.skill]?CO.pracSec(RD.cur.p.skill)*1000:0);blkQ(first,right)}
  if(kind==='pre'){e.pre=(e.pre|0)+1;if(right)e.pok=(e.pok|0)+1;return}if(kind==='step'){e.st=(e.st|0)+1;return}
  e.n=(e.n|0)+1;if(first&&right)e.ok=(e.ok|0)+1;if(RD.usedHint)e.h=(e.h|0)+1}
/* ---------- practice blocks ----------
   Practice comes in blocks planned at about 20 minutes: a number of problems (the goal) set from the concept she is on
   and her pace (CO.blockGoal). No clock ever cuts a block short; each round is sized to the problems left, and the block
   ends when they are done. Its time (answering, at most 4 minutes a problem, and help lessons) over an average kid's
   time for the same problems updates her pace, which sizes the next block. A block opens with a memory check when
   mastered concepts are due, then works along the path; CO.blockNext decides each step. It lives in the online save. */
const BLK_CAP=4*60000;
function blkLive(p){const b=p&&p.blk;return b&&!b.done&&b.day===CO.dayKey(Date.now())?b:null}
function ensureBlock(){const p=P();let b=blkLive(p);if(b)return b;const day=CO.dayKey(Date.now()),n=p.blk&&p.blk.day===day?(p.blk.num|0):0;
  /* a block left part way on an earlier day: its mistakes are gone over too (startBlock opens them first) */
  if(p.blk&&!p.blk.done&&(p.blk.n|0)>0){blkArchive(p,p.blk,true);if(!tutPending(p))tutFromBlock(p,p.blk)}
  const nb={num:n+1,day,t0:Date.now(),t:Date.now(),goal:CO.blockGoal(p),bmin:CO.bminOf(p),goal0:0,el:0,ms:0,exp:0,n:0,ok:0,rounds:0,seen:[],fc:[],mastered:[],refreshed:[],held:0,lapsed:[],justMastered:false,done:false};nb.goal0=nb.goal;return p.blk=nb}
/* every problem of a practice block is kept for the parent view: [concept, level, seed, break-down step, kind (m practice,
   r review, a memory check, f tricky spot, t test-out, s break-down step), right first try, right in the end, ms, what she
   typed first when it was wrong, skipped]; the seed rebuilds the exact problem */
function blkQ(first,right){const b=blkLive(P()),it=RD&&RD.cur;if(!b||!it||!it.p)return;const p=it.p,r=p.ref||{},Q=b.q||(b.q=[]);if(Q.length>=300)return;
  const tag=it.kind==='step'?'s':it.kind==='aud'?'a':it.kind==='warm'?'w':(RD.kind==='fix'||it.kind==='fix'||it.kind==='prac')?'f':RD.kind==='test'?'t':(it.kind==='rev'||RD.kind==='review')?'r':'m';
  Q.push([r.id||p.skill||null,r.d!=null?r.d:null,r.seed!=null?r.seed:null,r.step!=null?r.step:null,tag,first&&right?1:0,right?1:0,Math.round(clamp(Date.now()-(RD.t0||Date.now()),0,300000)),it.typed!=null?String(it.typed).slice(0,24):null,it.skip?1:0])}
/* a finished block (or one left unfinished on an earlier day) goes into the history the parent view lists; the newest
   keep their problems */
function blkArchive(p,bk,partial){if(!bk||!bk.t0||!(bk.n|0))return;const e={t0:bk.t0,t:bk.t||Date.now(),n:bk.n|0,ok:bk.ok|0,ms:Math.round(bk.ms||0),el:Math.round(bk.el||0),exp:Math.round(bk.exp||0),goal:bk.goal,goal0:bk.goal0||null,bmin:bk.bmin||null,next:bk.next||null,pace:p.ppace,rounds:bk.rounds|0,
  mastered:(bk.mastered||[]).slice(),refreshed:(bk.refreshed||[]).slice(),seen:(bk.seen||[]).length,held:bk.held|0,lapsed:(bk.lapsed||[]).slice(),q:(bk.q||[]).slice()};if(partial)e.partial=1;
  const L=(p.bhist||[]).filter(x=>x&&x.t0!==bk.t0).concat([e]).sort((a,b)=>a.t0-b.t0).slice(-30);
  /* the newest blocks keep their problems, 1500 in all (long blocks are big; every block is also in the block archive) */
  let rows=0;for(let i=L.length-1;i>=0;i--){const x=L[i];if(!Array.isArray(x.q))continue;if(L.length-i>15||rows+x.q.length>1500)delete x.q;else rows+=x.q.length}p.bhist=L}
function blkAdd(ms,n,ok,capMs,exp){const b=blkLive(P());if(!b)return;const now=Date.now();b.el=(b.el||0)+clamp(now-(b.t||now),0,capMs||CO.GAP_MS);b.ms+=clamp(ms,0,capMs||BLK_CAP);b.exp=(b.exp||0)+(exp||0);b.n+=n|0;b.ok+=ok|0;b.t=Date.now()}
const probs=n=>n+' problem'+(n===1?'':'s');
const doneToday=p=>!!(p.blk&&p.blk.done&&p.blk.day===CO.dayKey(Date.now()))
/* which tiles in Up next were done today (Yan, 12/24/2026): a practice block finished, a review mix finished (counted
   in the day's log, which the save service merges across devices), a times-tables or long-division session finished */
/* when she last finished a whole practice block (Yan, 12/24/2026): a block stopped part way does not count */
function lastFullBlock(p){let t=0;for(const b of p.bhist||[])if(b&&!b.partial&&+b.t>t)t=+b.t;if(p.blk&&p.blk.done&&+p.blk.t>t)t=+p.blk.t;return t}
function dayWord(t){const k=CO.dayKey(t);if(k===CO.dayKey(Date.now()))return 'today';const y=new Date(Date.now());y.setDate(y.getDate()-1);if(k===CO.dayKey(y.getTime()))return 'yesterday';
  return new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
function tilesDone(p){const today=CO.dayKey(Date.now()),on=t=>!!t&&CO.dayKey(t)===today,h=d=>d&&Array.isArray(d.h)?d.h:[];
  return {block:doneToday(p)||(p.bhist||[]).some(b=>b&&!b.partial&&on(b.t)),review:((p.log||{})[today]||{}).rv>0,tt:h(p.tt).some(x=>on(x.t)),ld:h(p.ld).some(x=>on(x.t))}};
/* a map left open past midnight is drawn again, so "Done today", "Last full block: today" and "Today’s block is done" do
   not carry into the next day (nothing else redraws a map that no other device has changed) */
let HUB_DAY='';
function hubDay(){if(screen==='hub'&&player&&HUB_DAY&&HUB_DAY!==CO.dayKey(Date.now()))renderHub()}
setInterval(hubDay,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)hubDay()});
function startBlock(){Snd.init();if(tutPending(P())){startTut();return}const p=P(),b=ensureBlock();if(tutPending(p)){startTut();return}const nx=CO.blockNext(p,b);b.justMastered=false;
  if(nx.kind==='audit'){if(nx.focus)b.fc.push(nx.focus);b.early=(b.early|0)+(nx.early|0);startAudit(nx.ids,nx.focus);return}
  if(nx.kind==='warm'){b.warmed=1;startWarm(nx.items);return}
  if(nx.kind==='learn'){Snd.click();playConcept(nx.id);return}
  if(nx.kind==='review'){startReview();return}
  b.done=true;b.t=Date.now();blkArchive(p,b);tutFromBlock(p,b);persist();openHub();toast('Today’s block is done. Great work!')}
function recordFix(id){const m=P().mist[id];if(!m||m.ok>=3)return;m.ok++;m.t=Date.now();if(m.ok>=3){toast(`Tricky spot fixed: ${conceptName(id)}!`);Snd.win()}}
/* every concept is either a pencil-and-paper concept (written methods, word problems, most algebra and up) or a
   shortcut done in your head; the game says which on every problem */
const isPaper=id=>!!(S[id]&&(S[id].paper||S[id].s==='story'||S[id].mode==='ppp'));
const IC_HEAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 15.5a4 4 0 0 1-.6-7.9 5 5 0 0 1 9.5-.9 4.2 4.2 0 0 1 .9 8.8z"/><circle cx="7.2" cy="19.2" r="1.2"/><circle cx="4.6" cy="21.6" r=".7"/></svg>';
const IC_PAPER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.4L16.6 4.2a2 2 0 0 1 2.9 0l.3.3a2 2 0 0 1 0 2.9L8.4 18.8z"/><path d="M14.6 6.2l3.2 3.2"/></svg>';
/* the mode strip: what it is and what to do, the same words and colors everywhere */
function modeHTML(paper,sub,title){return `<span class="qm-ic">${paper?IC_PAPER:IC_HEAD}</span><span class="qm-t"><b>${title||(paper?'Pencil and paper':'In your head')}</b><small>${sub||(paper?'Work it out on paper, then type your answer':'No pencil needed')}</small></span>`}
function setMode(el,paper,sub,pop,title){el.className='q-mode '+(paper?'paper':'head')+(pop?' pop':'');el.innerHTML=modeHTML(paper,sub,title)}
/* a concept's mode at each level: all in your head, all on paper, or easy in your head and harder on paper */
function conceptMode(id){const m=[0,1,2].map(d=>MW.paperAt(id,d));return m.every(x=>x)?'paper':m.some(x=>x)||(S[id]&&S[id].heavy)?'mixed':'head'}
/* Common Core: the standards a concept practises, or an extra that goes beyond Common Core */
const isExtra=id=>!!(S[id]&&(S[id].extra||S[id].shortcut||!(S[id].cc&&S[id].cc.length)));
function stdLine(id){const c=S[id],cc=(c.cc||[]).filter(x=>MW.STD[x]);if(!cc.length)return {short:'★ Extra: beyond Common Core',long:'A bonus shortcut or idea that goes beyond the Common Core standards.'};
  return {short:'Common Core '+cc.join(', '),long:cc.map(x=>x+': '+MW.STD[x].text).join(String.fromCharCode(10))}}
const pips=n=>`<span class="pips" aria-label="${n} of 3 levels">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;

/* ---------- screens ---------- */
function show(id){disarm();document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==id);screen=id;window.scrollTo(0,0);if(window.speechSynthesis)speechSynthesis.cancel()}
let toastT=null;
function toast(msg){document.querySelectorAll('.toast2').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast2';t.textContent=msg;document.body.append(t);clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),2600)}
function bubble(el,text){el.textContent=text;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}

function renderMenu(){applyWorld('lagoon',3);const box=$('#kids');box.innerHTML='';
  KIDS.forEach(k=>{const p=saves[k.id],w=lookOf(k.id);
    const b=document.createElement('button');b.type='button';b.className='profile-card';b.disabled=!ready;b.style.background=WGRAD[w];
    b.innerHTML=`${charSVG(charOf(p,w))}<span class="pc-name">${k.name}</span><span class="pc-world">${WNAME[w]}</span><span class="pc-meta"><span title="Concepts mastered">${starSvg(true)} ${p?CO.masteredCount(p):0}</span><span>${CUR_ICON[w]} ${p?p.cur:0}</span></span>`;
    b.onclick=()=>{Snd.init();Snd.click();player=k.id;openHub()};box.append(b)})}

function openHub(){RD=null;CARRY=null;const p0=P();if(applyStart(p0,kid(player)))persist();if(p0.set){if(typeof p0.set.snd==='boolean')Snd.on=p0.set.snd}show('hub');renderHub();const k=lookOf(player),p=P();
  const lines=preDone(p)?[`Hi ${kid(player).name}! Ready for a trick?`,'Mistakes show us what to practice!','Shortcuts make math fast!','Spot the pattern!']:[`Hi ${kid(player).name}! Let's find where to start.`];
  bubble($('#hubLine'),pickOne(lines))}
/* a new concept, or one that just failed a memory check, opens on its lesson (the trick and a worked example) first */
/* A new concept opens on its lesson page. So does a new level (Yan, 12/30/2026: "these little tricks should be taught as
   they are introduced"): the first time she reaches level 2 or 3 of a concept, the lesson page comes back with a worked
   example at that level, before the first problem that needs the new step. Once per level: ls on the concept's record
   is the highest level whose example she has started from. Not while she masters a slipped concept again: she has
   been through its levels, and its lesson page already opened when it slipped. */
const levelNew=(p,id)=>{const s=p.cs[id];return !!s&&!CO.isMastered(p,id)&&!CO.isLapsed(p,id)&&(s.lv|0)>0&&(s.ls|0)<(s.lv|0)+1};
function playConcept(id){if(!id)return;const p=P(),s=p.cs[id];if((!CO.started(p,id)&&!CO.isMastered(p,id))||(CO.isLapsed(p,id)&&(s.t||0)<=s.lx)||levelNew(p,id))openLesson(id);else startLearn(id)}
function renderHub(){const p=P(),k=lookOf(player),mc=CO.masteredCount(p),lv=sceneLevel(p);applyWorld(k,lv);
  $('#hubBrand').textContent=WORLDS[k].brand.replace('Spelling','Math');
  $('#statCur').innerHTML=`${CUR_ICON[k]} ${p.cur}`;$('#statStars').innerHTML=`${starSvg(true)} ${mc}`;$('#statStars').title='Concepts mastered';
  const ch=charOf(p,k);$('#hubHero').innerHTML=charSVG(ch,'happy');$('#hubName').textContent=`${kid(player).name} & ${charName(k,ch)}`;
  $('#lvTitle').textContent=`${WNAME[k]} level ${lv}`;
  if(lv<10){$('#lvBar').style.width=clamp((mc-5*(lv-1))/5*100,0,100)+'%';$('#lvNext').textContent=`Next level at ${5*lv} concepts mastered`}else{$('#lvBar').style.width='100%';$('#lvNext').textContent='Your world is complete!'}
  /* placement check */
  const pc=$('#preCard'),done=preDone(p);pc.hidden=done;
  if(!done){const pre=p.pre,order=pre?pre.order:CO.pretestStart(gradeOf(kid(player)),{floor:floorOf(kid(player))}).order,started=pre&&pre.order.some(s=>pre.st[s].log.length);const prog=pre?CO.pretestProgress(pre):{done:0,total:order.length};
    const nm=checkName(pre),pg=pre?CO.pretestProgress(pre):null;$('#preTitle').textContent=started?'Keep going with the '+nm.toLowerCase():nm;
    $('#preText').textContent=`${pre&&pre.by==='parent'?'A check-up your parent started. ':''}A check of everything up to ${ord(pre&&pre.cap?pre.cap:gradeOf(kid(player))+1)} grade, in blocks of about 20 minutes (${pg?pg.blocks:3} for now). One block a day is fine: it takes as long as it needs to find exactly where you are. Have a pencil and paper ready. You can skip what you haven't learned, and take a break between blocks. The game won't say right or wrong as you go: you see how you did at the end of each block.`;
    const nx=pre&&CO.pretestNext(JSON.parse(JSON.stringify(pre)));
    $('#preParts').innerHTML=order.map(sid=>{const s=CO.STR.find(x=>x.id===sid);return `<span class="pre-part${pre&&pre.st[sid].done?' done':nx&&nx.strand===sid?' now':''}">${s.short}</span>`}).join('');
    $('#preBtn').textContent=pg&&(started||pg.block>1)?`Start block ${pg.block} of ${pg.blocks} (about ${clamp(pg.estMin,5,25)} minutes)`:'Start the '+nm.toLowerCase()}
  /* up next */
  const cur=CO.current(p);
  if(tutPending(p)){const n=p.tut.items.length;$('#nextTitle').textContent='Go over your mistakes';
    $('#nextSub').textContent=`First, the ${n===1?'problem':n+' problems'} you missed last time, step by step, and a few more like ${n===1?'it':'them'}`;$('#nextBtn').onclick=startTut}
  else if(!done){const pg=p.pre?CO.pretestProgress(p.pre):null;$('#nextTitle').textContent=checkName(p.pre);$('#nextSub').textContent=pg?`Block ${pg.block} of ${pg.blocks}, about 20 minutes`:'Find out where to start';$('#nextBtn').onclick=startPre}
  else if(liveHelp(p)&&(!liveRound(p)||liveHelp(p).t>=liveRound(p).t)){const h=liveHelp(p);$('#nextTitle').textContent='Continue where you left off';
    $('#nextSub').textContent=`Help lesson: ${conceptName(h.id)} · ${h.stage==='video'?'the video':h.stage==='feel1'?'after the video':h.stage==='check'?'quick check':h.stage==='lesson'?`step ${(h.ti|0)+1} of ${(h.tasks||[]).length}`:'almost done'}`;$('#nextBtn').onclick=resumeHelp}
  else if(liveRound(p)){const r=liveRound(p),t=r.kind==='review'?'Review mix':r.kind==='fix'?'Tricky spot: '+conceptName(r.concept):r.kind==='test'?'Test out: '+conceptName(r.skill):conceptName(r.skill);
    $('#nextTitle').textContent='Continue where you left off';$('#nextSub').textContent=`${t} · ${r.kind==='fix'?(r.results||[]).length:r.mainDone} of ${r.mainTotal} done`;$('#nextBtn').onclick=resumeRound}
  else{const b=blkLive(p),fin=!b&&doneToday(p),nx=CO.blockNext(p,b||{}),c=cur&&S[cur];
    const what=(nx.kind==='audit'?'A memory check, then ':nx.kind==='warm'?'A short warm-up, then ':'')+(c?`<span class="nx-c">${esc(c.title)}</span> · grade ${c.g} · ${CO.isLapsed(p,cur)?'needs a refresh':pips(CO.levelsDone(p,cur))} · ${MW.paperAt(cur,(p.cs[cur]||{}).lv|0)?'✎ pencil and paper':'in your head'}`:'a review mix');
    $('#nextTitle').textContent=fin?'Today’s block is done ✓':b?'Keep going':'Today’s practice';
    $('#nextSub').innerHTML=fin?'Great work! Start another block any time.':b?`${probs(CO.blockLeft(b))} left in this block · ${what}`:`About ${CO.bminOf(p)} minutes (${probs(CO.blockGoal(p))}) · ${what}`;$('#nextBtn').onclick=startBlock}
  const dueN=CO.due(p).length;$('#reviewBtn').disabled=!(mc>0||mistList(p).length);
  $('#reviewSub').textContent='10 problems from concepts you have mastered, with extra practice on tricky spots';
  {const d=p.ld&&p.ld.h&&p.ld.h.length?p.ld:null;$('#ldSub').textContent=d?`${LD_ST[d.un].t} · ${LD_LV[d.lv].toLowerCase()}`:'Step by step, with help that fades as you get it'}
  {const fast=ttFastCount(p);$('#ttSub').textContent=fast?`Facts and pyramids, 1 × 1 to 10 × 10 · ${fast} of 55 facts fast`:'Facts from 1 × 1 to 10 × 10, and multiplication pyramids'}
  /* the top tile only carries them while it is the practice tile: not while it says "Go over your mistakes" or is an assessment */
  const own=done&&!tutPending(p);
  {const t=own?lastFullBlock(p):0,el=$('#nextLast');el.hidden=!t;el.textContent=t?'Last full block: '+dayWord(t):''}
  {const D=tilesDone(p);HUB_DAY=CO.dayKey(Date.now());$('#nextDone').hidden=!(D.block&&own);$('#reviewDone').hidden=!D.review;$('#ttDone').hidden=!D.tt;$('#ldDone').hidden=!D.ld}
  $('#sumLine').textContent=`${mc} of ${CO.ORDER.length} concepts mastered, from 2nd to 12th grade`;
  /* tricky spots */
  const sp=$('#spots'),ml=mistList(p).slice(0,5);sp.innerHTML='';
  if(!ml.length)sp.innerHTML='<p class="empty-note">No tricky spots right now. When a mistake shows an idea that needs work, it lands here with practice to fix it.</p>';
  ml.forEach(([id,m])=>{const d=document.createElement('div');d.className='spot';
    d.innerHTML=`<span class="spot-name">${esc(conceptName(id))}</span><small>Missed ${m.n} ${m.n===1?'time':'times'} · fixed when 3 in a row are right <span class="okdots">${[0,1,2].map(i=>`<i class="${i<m.ok?'on':''}"></i>`).join('')}</span></small>`;
    const b=document.createElement('button');b.type='button';b.className='btn btn-sm';b.textContent='Practice';b.onclick=()=>startFix(id);d.append(b);sp.append(d)});
  /* the map: one card per grade */
  const map=$('#map');map.innerHTML='';const openG=cur?S[cur].g:gradeOf(kid(player));
  for(let g=2;g<=12;g++){const ids=CO.ORDER.filter(id=>S[id].g===g);if(!ids.length)continue;const m=ids.filter(id=>CO.isMastered(p,id)).length;
    const det=document.createElement('details');det.className='grade';det.open=g===openG;
    det.innerHTML=`<summary><span class="st-ic">${g}</span><span>${ord(g)} grade</span><span class="gbar"><i style="width:${(m/ids.length*100).toFixed(1)}%"></i></span><span class="st-count">${m} of ${ids.length}</span></summary>`;
    const box=document.createElement('div');box.className='chips';
    ids.forEach(id=>{const c=S[id],dn=CO.isMastered(p,id),op=CO.isOpen(p,id),pg=!dn&&CO.started(p,id),st=CO.strandOf(id);
      const b=document.createElement('button');b.type='button';const lp=CO.isLapsed(p,id);b.className='chip'+(dn?' done':lp?' prog lapsed':pg?' prog':op?' open':' locked')+(id===cur&&done?' now':'')+(isExtra(id)?' extra':'');
      b.innerHTML=`<span class="ci">${dn?'✓':lp?'↻':st.icon}</span><span class="chip-t">${esc(c.title)}</span>`;b.title=st.name+' · '+stdLine(id).short+(dn?' · mastered':lp?' · needs a refresh: master it again':pg?' · level '+(CO.levelsDone(p,id)+1)+' of 3':op?'':' · locked');
      b.onclick=()=>{Snd.init();Snd.click();openLesson(id)};box.append(b)});
    det.append(box);map.append(det)}
  /* characters and worlds */
  $('#charsTitle').textContent=`${WNAME[k]} characters`;const cb=$('#chars');cb.innerHTML='';
  charListFor(k).forEach((c,i)=>{const id=c[0],own=owns(p,k,id),on=id===ch,cost=CHAR_COST[i]||420;
    const d=document.createElement('div');d.className='ch'+(on?' on':'');d.innerHTML=`${charSVG(id,on?'happy':'neutral')}<span class="ch-name">${c[1]}</span>`;
    const btn=document.createElement('button');btn.type='button';btn.className='btn btn-sm '+(own?'btn-good':'');
    if(on){btn.textContent='Playing';btn.disabled=true}else if(own)btn.textContent='Play as';else{btn.innerHTML=`${CUR_ICON[k]} ${cost}`;if(p.cur<cost){btn.disabled=true;btn.title=`${cost-p.cur} more ${curName(k)} needed`}}
    btn.onclick=()=>pickChar(k,id,cost);d.append(btn);cb.append(d)});
  const wb=$('#worlds');wb.innerHTML='';
  WK.forEach(w=>{const b=document.createElement('button');b.type='button';b.className='wp'+(w===k?' on':'');b.style.background=WGRAD[w];
    b.innerHTML=`<span class="wp-name">${WNAME[w]}</span>${w===kid(player).theme?'<br>home':''}`;b.onclick=()=>{Snd.click();P().look=w;persist();renderHub()};wb.append(b)});
  $('#tSound').setAttribute('aria-pressed',String(Snd.on));
}
const ord=g=>g+(g===1?'st':g===2?'nd':g===3?'rd':'th');
function pickChar(k,id,cost){const p=P();
  if(!owns(p,k,id)){if(p.cur<cost)return;p.cur-=cost;p.owned.push(k+':'+id);Snd.coin();toast(`${charName(k,id)} joined you!`);fxBurst(innerWidth/2,innerHeight*.4,60)}else Snd.click();
  p.char[k]=id;persist();renderHub()}
$('#switchBtn').onclick=()=>{Snd.click();show('menu');renderMenu()};
$('#preBtn').onclick=()=>startPre();
$('#reviewBtn').onclick=()=>startReview();
$('#ttBtn').onclick=()=>openTT();
$('#ldBtn').onclick=()=>openLD();
$('#tSound').onclick=()=>{Snd.init();Snd.on=!Snd.on;$('#tSound').setAttribute('aria-pressed',String(Snd.on));Snd.click();P().set=Object.assign({},P().set,{snd:Snd.on});persist()};
$('#redoPre').onclick=()=>{const p=P();p.pre=newCheck(p,player);persist();renderHub();toast('The placement check starts fresh. Concepts you already mastered stay mastered.')};

/* ---------- concept intro ---------- */
let LS=null,LS_EXVIS='';
function hashStr(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
function openLesson(id){const p=P(),c=S[id],open=CO.isOpen(p,id),dn=CO.isMastered(p,id),k=lookOf(player);LS=id;show('lesson');applyWorld(k,sceneLevel(p));
  $('#lessonStrand').textContent=strandName(id);$('#lsKicker').textContent=`${ord(c.g)} grade · ${strandName(id)}`;$('#lsTitle').textContent=c.title;$('#lsStars').innerHTML=stars3(CO.levelsDone(p,id));
  $('#lsHero').innerHTML=charSVG(charOf(p,k),'happy');$('#lsTip').innerHTML=trickHTML(c);
  {const cm=conceptMode(id);setMode($('#lsMode'),cm==='paper',cm==='paper'?'Copy the example onto your paper as you go':cm==='mixed'?'Pencil and paper when it gets harder. Each problem says which.':'A shortcut you do in your head',false,cm==='mixed'?'In your head when easy':'')}
  $('#printBtn').onclick=()=>{Snd.click();printSheet(id)};$('#videoBtn').onclick=()=>{Snd.init();Snd.click();openHelp(id,false)};
  const ls=$('#lsStd'),sd=stdLine(id);ls.className='ls-std'+(isExtra(id)?' extra':'');ls.textContent=sd.short;ls.title=sd.long;
  const s0=p.cs[id],exd=!dn&&s0?Math.max(0,Math.min(2,s0.lv|0)):0,ex=MW.gen(id,exd,MW.makeR(hashStr(exd?id+'#L'+exd:id)));$('#lsExH').textContent=exd?'Watch one at level '+(exd+1):'Watch one';$('#lsExQ').innerHTML=ex.text;$('#lsExVis').innerHTML=ex.vis||'';
  const ol=$('#lsExSteps');ol.innerHTML=ex.how.map((h,i)=>`<li class="${i?'hide':''}">${stepHTML(h)}</li>`).join('')+`<li class="hide">Answer: <b>${MW.ansShow(ex)}</b></li>`;
  LS_EXVIS=ex.howVis||'';
  const sb=$('#lsStepBtn');sb.hidden=false;sb.textContent='Next step';
  sb.onclick=()=>{Snd.click();const h=ol.querySelector('li.hide');if(h)h.classList.remove('hide');if(!ol.querySelector('li.hide')&&!sb.hidden){sb.hidden=true;if(LS_EXVIS)$('#lsExVis').insertAdjacentHTML('beforeend',LS_EXVIS)}fitWide($('#lesson'))};
  requestAnimationFrame(()=>fitWide($('#lesson')));
  const s=p.cs[id];
  $('#lsStatus').innerHTML=dn?'Mastered! Practice it any time.':CO.isLapsed(p,id)?`A memory check showed this one slipped. Master it again before anything new. Level ${s.lv+1} of 3 ${pips(s.lv)}`:open?(levelNew(p,id)?`New level. Watch one first. Level ${s.lv+1} of 3 ${pips(s.lv)}`:CO.started(p,id)?`Level ${s.lv+1} of 3 ${pips(s.lv)}`:'New concept'):'';
  const inRound=!!(RD&&RD.kind==='learn'&&RD.lvWait===id&&RD.skill===id&&!RD.stop);/* opened inside a round for a new level: Keep going is always there */
  if(inRound)$('#lsStatus').innerHTML=`New level. Watch one first. Level ${s.lv+1} of 3 ${pips(s.lv)}`;
  $('#lsLocked').hidden=open||inRound;$('#lsLocked').textContent=open||inRound?'':CO.whyLocked(p,id)+' Or test out: get 5 hard ones right in a row.';
  $('#startBtn').hidden=!open&&!inRound;$('#startBtn').textContent=inRound?'Keep going':dn?'Practice':CO.started(p,id)?'Keep going':'Start';$('#startBtn').onclick=()=>{if(RD&&RD.kind==='learn'&&RD.lvWait===id&&RD.skill===id&&!RD.stop){Snd.init();Snd.click();levelSeen(id)}else startLearn(id)};
  $('#testOutBtn').hidden=open||inRound;$('#testOutBtn').onclick=()=>startTest(id);$('#starRules').hidden=!open||dn}
/* a practice sheet to print: 12 problems, easy to hard, with room to work, and an answer key with the worked solutions
   on its own page. Nothing is saved; it is for working away from the screen. */
function printSheet(id){const c=S[id],R=MW.makeR(),pp=isPaper(id),probs=[0,0,0,0,1,1,1,1,2,2,2,2].map(d=>MW.gen(id,d,R));
  const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
  const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print a practice sheet.');return}
  w.document.write(`<!doctype html><html lang="en" data-world="${CUR_WORLD}"><head><meta charset="utf-8"><title>${esc(c.title)}: practice</title><style>${css}
html,body{background:#fff!important;color:#1d2a30;margin:0}body{padding:24px 28px;font:16px Nunito,system-ui,sans-serif}
h1{font:700 1.6rem var(--display),sans-serif;margin:0 0 4px}.ws-tip{margin:0 0 4px;font-weight:700}.ws-name{margin:0 0 14px;color:#555}
.ws-q{break-inside:avoid;border-bottom:1px dashed #bbb;padding:10px 0 ${pp?120:56}px;font-size:1.15rem}.ws-q .fig,.ws-q svg{max-width:300px}
.ws-a{margin-top:8px;color:#555}.ws-key{break-before:page}.ws-key ol{margin:4px 0 12px}.noprint{margin:16px 0}
@media print{.noprint{display:none}body{padding:0}}</style></head><body>
<h1>${esc(c.title)}</h1><div class="ws-tip">${trickHTML(c)}</div><p class="ws-name">Name: ${esc(kid(player).name)} · ${ord(c.g)} grade · ${esc(stdLine(id).short)} · ${pp?'Show your work.':'Do it in your head, or jot notes.'}</p>
<button class="noprint btn" onclick="print()">Print</button>
${probs.map((q,i)=>`<div class="ws-q"><b>${i+1}.</b> ${q.text}${q.vis?`<div>${q.vis}</div>`:''}<div class="ws-a">Answer: ______________</div></div>`).join('')}
<div class="ws-key"><h1>Answer key</h1>${probs.map((q,i)=>`<div><b>${i+1}. ${MW.ansShow(q)}</b><ol>${q.how.map(h=>`<li>${h}</li>`).join('')}</ol></div>`).join('')}</div></body></html>`);
  w.document.close()}
$('#lessonBack').onclick=()=>{Snd.click();openHub()};

/* ---------- rounds ----------
   A learning round is 10 problems on one concept at its current level; mastered concepts that are due come back
   in two of the slots. A first miss gets a retry with a hint aimed at the likely mistake; a second miss shows the
   worked shortcut and breaks the problem into steps with the same numbers. When the mistake points at an earlier
   concept, that concept becomes a tricky spot and gets practice at the end of the round. Mastering a concept ends
   the round with a celebration, and the path moves on. */
let RD=null;
/* a block runs straight through (see finishRound): what goes into the next round with her is the streak she is on, the
   "pencil and paper ready" tap she has already given, and the way of working (so the strip marks a change) */
let CARRY=null;
const carried=quietRound=>{const c=CARRY||{};CARRY=null;const n=quietRound?0:c.streak|0;return {streak:n,bestStreak:n,ready:c.ready?1:0,mode:c.mode||''}};
function newRound(o){RD=Object.assign({queue:[],endQ:[],mainDone:0,mainTotal:10,right:0,streak:0,bestStreak:0,earned:0,missed:{},inserted:{},results:[],keys:new Set(),R:MW.makeR(),fixMiss:0,fixRight:0,fixTotal:0,testRight:0,lvUps:0,phase:'ask',undo:[]},o)}
/* every problem is made from its own seed and remembers it (ref), so the round in progress can be saved online as a
   short recipe and rebuilt exactly on any device */
function mk(id,d,concept){const seed=Math.floor(Math.random()*2147483647),q=MW.gen(id,d,MW.makeR(seed));q.ref={id,d,seed};if(concept)q.concept=concept;return q}
function fromRef(r){let q=MW.gen(r.id,r.d,MW.makeR(r.seed));q.ref={id:r.id,d:r.d,seed:r.seed};if(r.step!=null){const st=q.steps[r.step];if(!st)return null;st.ref=Object.assign({},q.ref,{step:r.step});q=st}return q}
function fixItems(id,two){return (two?[0,1]:[0,0,1,1,2,2]).map(d=>mk(id,d,id))}
function uniqueGen(id,d){let p;for(let i=0;i<14;i++){p=mk(id,d);if(!RD.keys.has(p.key))break}RD.keys.add(p.key);return p}
/* mistakes left to go over come first, whichever way practice is started (the map, a concept, a review mix, a tricky spot) */
const tutFirst=()=>{if(!tutPending(P()))return false;CARRY=null;startTut();return true};
function startLearn(id){if(tutFirst())return;Snd.init();Snd.click();const p=P();if(!CO.isMastered(p,id))p.now=id;CO.openLevel(p,id);if(!CO.isMastered(p,id)){const s=CO.cs(p,id);s.ls=Math.max(s.ls|0,(s.lv|0)+1)}newRound(Object.assign({kind:'learn',skill:id},carried()));beginPlay()}
function startTest(id){if(tutFirst())return;Snd.init();Snd.click();newRound({kind:'test',skill:id,mainTotal:5});beginPlay()}
function startReview(){if(tutFirst())return;Snd.init();Snd.click();newRound(Object.assign({kind:'review'},carried()));beginPlay()}
/* a memory check: two problems on each concept (medium, then hard), mixed together, with no feedback until the end */
function startAudit(ids,focus){Snd.init();Snd.click();newRound(Object.assign({kind:'audit',ids:ids.slice(),focus:focus||null,aud:{}},carried(true)));const b=ensureBlock();ids.forEach(id=>{if(!b.seen.includes(id))b.seen.push(id)});
  RD.queue=[1,2].flatMap(d=>ids.map(id=>({p:mk(id,d),kind:'aud',aid:id})));RD.mainTotal=RD.queue.length;beginPlay()}
/* a warm-up: a few medium problems on the concepts her tailoring profile puts in focus (CO.warmPick), near the start of a
   block. Feedback, hints and break-downs as in practice; it counts toward the block but never changes a concept's level. */
function startWarm(items){Snd.init();Snd.click();newRound(Object.assign({kind:'warm',ids:items.map(x=>x.id)},carried()));
  RD.queue=items.flatMap(x=>Array.from({length:x.n},()=>({p:uniqueGen(x.id,1),kind:'warm'})));RD.mainTotal=RD.queue.length;beginPlay()}
function startFix(cid){if(tutFirst())return;Snd.init();Snd.click();newRound({kind:'fix',concept:cid});
  RD.queue=fixItems(cid).map(q=>({p:q,kind:'prac',concept:cid}));RD.fixTotal=RD.queue.length;RD.mainTotal=RD.fixTotal;beginPlay()}
/* a kid set to start at a grade (KIDS start) gets a first check that counts everything below it as known */
const floorOf=k=>k.start?Math.min(gradeOf(k),k.start+gradeOf(k)-k.grade):0;
function newCheck(p,id,by){applyStart(p,kid(id));const pace=p.apace||1,m=CO.masteredCount(p);return Object.assign(CO.pretestStart(gradeOf(kid(id)),{p:m?p:null,by:by||null,pace,floor:floorOf(kid(id))}),{t:Date.now()})}
/* once per kid (p.sg): everything below the starting grade is marked known, and a check already under way stops
   searching below it. True when the save changed. */
function applyStart(p,k){const f=floorOf(k);if(!f||!p)return false;let ch=false;if(p.sg!==f){CO.applyFloor(p,f);p.sg=f;ch=true}if(p.pre&&!p.pre.done&&p.pre.floor!==f){CO.pretestFloor(p.pre,f);ch=true}return ch}
const checkName=pre=>pre&&pre.by==='parent'?'Assessment':'Placement check';
function startPre(){Snd.init();Snd.click();const p=P();if(tutPending(p)){startTut();return}if(!p.pre||p.pre.done)p.pre=newCheck(p,player);newRound({kind:'pre'});beginPlay()}
/* ---------- going over the mistakes ----------
   At the end of every block (practice or assessment) she goes over each problem she got wrong, before anything else:
   the problem again, what she answered and the right answer, the worked shortcut, then the problem broken into small
   steps that she answers one at a time. The list lives in the save (p.tut) until she has been through it, so closing
   the game doesn't skip it; it picks up at the problem she was on.
   After the last mistake on each concept come new problems like it, at the same level (Yan, 11/29/2026: "go over their
   incorrect answers and make them do a couple extra to reinforce the concept"): practice until 2 are right on the
   first try, at most 4. They have hints, a second try and break-down steps, like practice, and never change a level.
   p.tut.ph is set once she is on them (picking up goes straight back to them), xn counts them and xo the right ones. */
const TUT_MAX=8,TUT_MORE=2,TUT_MORE_MAX=4;
const tutPending=p=>!!(p&&p.tut&&!p.tut.done&&p.tut.items&&p.tut.items.length&&p.tut.i<p.tut.items.length);
/* the mistakes on one concept sit together, in the order the concepts first came up, so the extra problems follow them */
function tutSet(p,from,items){if(window.__mwNoTut)return null;const seen=new Set(),L=[];items.forEach(x=>{const k=x.id+':'+x.seed;if(!S[x.id]||typeof x.seed!=='number'||seen.has(k))return;seen.add(k);L.push(x)});
  const K=L.slice(-TUT_MAX),at={};K.forEach((x,i)=>{if(at[x.id]==null)at[x.id]=i});K.sort((a,b)=>at[a.id]-at[b.id]);
  p.tut=K.length?{t:Date.now(),from,i:0,done:false,ph:0,xn:0,xo:0,items:K}:null;return p.tut}
/* the last mistake on its concept in the list: the extra problems come after it */
const tutLast=(T,i)=>!T.items.slice(i+1).some(y=>y.id===T.items[i].id);
/* the wrong answers of a practice block: problems missed twice, and memory-check problems missed or not remembered */
function tutFromBlock(p,bk){return tutSet(p,'practice',(bk.q||[]).filter(q=>q[4]!=='s'&&!q[6]&&q[2]!=null).map(q=>({id:q[0],d:q[1]|0,seed:q[2],typed:q[9]?null:q[8],sk:q[9]?1:0,mc:q[4]==='a'?1:0})))}
/* the wrong answers of an assessment block (not the ones she said she hasn't learned yet) */
function tutFromPre(p,pre,bi){return tutSet(p,'asm',CO.asmQuestions(pre).filter(q=>q[9]===bi&&!q[8]&&!q[3]&&!q[4]&&q[6]!=null).map(q=>({id:q[1],d:q[2]|0,seed:q[6],typed:q[7]})))}
function startTut(){Snd.init();Snd.click();const p=P();if(!tutPending(p))return openHub();const T=p.tut;newRound({kind:'tut'});RD.queue=[];
  T.items.forEach((x,i)=>{if(i<T.i)return;const q=fromRef({id:x.id,d:x.d,seed:x.seed});if(!q)return;RD.keys.add(q.key);const ex=tutLast(T,i);
    if(!(i===T.i&&T.ph)){RD.queue.push({p:q,kind:'tut',ti:i,x,ex});
      (q.steps||[]).forEach((st,j)=>{st.ref=Object.assign({},q.ref,{step:j});RD.queue.push({p:st,kind:'step',ti:i})})}
    if(ex)RD.queue.push({kind:'more',ti:i,id:x.id,d:x.d|0})});
  RD.mainTotal=T.items.length;RD.mainDone=T.i;if(!RD.queue.length){T.done=true;T.t=Date.now();persist();return openHub()}beginPlay()}
/* the next extra problem on a mistake's concept, made when its turn comes; null once 2 are right or 4 are done */
function tutMore(it){const T=P().tut;if(!T||!S[it.id]||(T.xo|0)>=TUT_MORE||(T.xn|0)>=TUT_MORE_MAX)return null;
  T.i=it.ti;T.ph=1;RD.mainDone=it.ti;return {p:uniqueGen(it.id,it.d),kind:'more',ti:it.ti,id:it.id,d:it.d}}
/* an extra problem answered (right, or missed twice): one that wasn't right on the first try brings another */
function moreDone(it,first){const T=P().tut;if(!T)return;T.xn=(T.xn|0)+1;if(first)T.xo=(T.xo|0)+1;
  if((T.xo|0)<TUT_MORE&&(T.xn|0)<TUT_MORE_MAX)RD.queue.unshift({kind:'more',ti:it.ti,id:it.id,d:it.d})}
/* one mistake, shown again: no keys, just what happened and how it works */
function showTut(it){const p=it.p,x=it.x,T=P().tut,n=T.items.length;T.i=it.ti;T.ph=0;T.xn=0;T.xo=0;RD.mainDone=it.ti;
  $('#answerArea').hidden=true;$('#checkBtn').hidden=true;$('#hintBtn').hidden=true;$('#skipBtn').hidden=true;$('#backBtn').hidden=true;
  let her='';if(x.sk)her=x.mc?'You said you didn’t remember this one.':'You skipped this one.';else if(x.typed!=null){let v=null;try{v=MW.parse(p,x.typed)}catch(e){}her=`You answered <b>${v!=null?MW.ansText(p,v):esc(x.typed)}</b>.`}else her='You missed this one.';
  const more=(p.steps||[]).length;
  showFb('try',`<div class="fb-h">Mistake ${it.ti+1} of ${n}</div><div>${her} The answer is <b>${MW.ansShow(p)}</b>.</div><div>Here is how it works:</div><ol class="steps">${p.how.map(h=>`<li>${h}</li>`).join('')}</ol>${p.howVis?`<div class="vis-wrap">${p.howVis}</div>`:''}${more?`<div>Now you try it, one small step at a time.${it.ex?' Then two more like it.':''}</div>`:it.ex?'<div>Now you try two more like it.</div>':''}`);
  $('#nextQBtn').hidden=false;$('#nextQBtn').textContent=more?'Step by step':it.ex?'Try one like it':it.ti+1<n?'Next mistake':'Done';RD.phase='done';
  bubble($('#playBubble'),'Mistakes help you learn!');persist()}
const quiet=()=>!!RD&&(RD.kind==='pre'||RD.kind==='audit');
/* a round of practice (a concept, a review mix, a memory check that counted) inside a block that still has problems
   left runs straight on into whatever comes next, with no results screen in between */
const runsOn=(R,b)=>!!R&&!!b&&!b.done&&!(b.goal&&b.n>=b.goal)&&(R.kind==='learn'||R.kind==='review'||R.kind==='warm'||(R.kind==='audit'&&!R.fast));
function beginPlay(){const p=P(),k=lookOf(player);if(RD.kind!=='pre'&&RD.kind!=='tut'){const b=ensureBlock();
    /* a practice round fits the problems left in the block (4 to 10), so the block ends at the end of a round */
    if((RD.kind==='learn'||RD.kind==='review')&&!RD.sized){RD.mainTotal=clamp(CO.blockLeft(b),4,10);RD.sized=1}}applyWorld(k,sceneLevel(p));show('play');$('#playHero').innerHTML=charSVG(charOf(p,k),'neutral');
  $('#playTitle').textContent=RD.kind==='warm'?'Warm-up':RD.kind==='learn'?conceptName(RD.skill):RD.kind==='test'?'Test out: '+conceptName(RD.skill):RD.kind==='review'?'Review mix':RD.kind==='fix'?'Tricky spot: '+conceptName(RD.concept):RD.kind==='audit'?'Memory check':RD.kind==='tut'?'Going over your mistakes':checkName(p.pre);
  /* an assessment keeps the treat counter out of sight, because a counter that ticks up gives the answer away */
  $('#playCur').hidden=quiet();$('#playHero').classList.remove('jump','shake');
  bubble($('#playBubble'),RD.kind==='pre'?'Do your best! You will see how you did at the end.':RD.kind==='audit'?'Ideas you learned before. Do your best: you will see how you did at the end.':'You can do it!');nextQ()}
function pickWeighted(list,wf){const w=list.map(wf);let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){r-=w[i];if(r<=0)return list[i]}return list[list.length-1]}
function reviewProblem(){const p=P(),ml=mistList(p).slice(0,3),dl=CO.due(p);
  /* tricky spots and her focus concepts (tailoring) take a share of the mix: 35%, or what her profile says */
  CO.focusLive(p).forEach(f=>{if(!ml.some(([id])=>id===f.id))ml.push([f.id,{n:0,ok:0}])});
  if(ml.length&&Math.random()<CO.reviewWeak(p)){const [cid]=pickOne(ml);const q=mk(cid,ri(2),cid);RD.keys.add(q.key);return {p:q,kind:'main',concept:cid}}
  /* a trick she was never taught (marked known by an old placement check, never practised) is not asked cold */
  const cold=CO.assumedList(p).filter(isExtra),mast=Object.keys(p.cs).filter(id=>S[id]&&CO.live(p.cs[id])&&!cold.includes(id));
  if(!mast.length){if(!ml.length)return null;const [cid]=ml[0];const q=mk(cid,1,cid);return {p:q,kind:'main',concept:cid}}
  const id=dl.length&&Math.random()<.7?pickOne(dl.slice(0,4)):pickWeighted(mast,x=>{const s=p.cs[x];return 1+4*s.w/(s.r+s.w+1)+Math.min(3,(Date.now()-(s.t||0))/864e5)});
  return {p:uniqueGen(id,Math.random()<.75?2:1),kind:'rev'}}
function makeMain(){const p=P();
  if(RD.kind==='learn'){if(RD.stop||RD.mainDone>=RD.mainTotal)return null;
    const d=CO.isMastered(p,RD.skill)?2:CO.cs(p,RD.skill).lv;return {p:uniqueGen(RD.skill,d),kind:'main'}}
  if(RD.kind==='test'){if(RD.stop||RD.mainDone>=RD.mainTotal)return null;return {p:uniqueGen(RD.skill,2),kind:'main'}}
  if(RD.kind==='review'){if(RD.mainDone>=RD.mainTotal)return null;return reviewProblem()}
  if(RD.kind==='pre'){const nx=CO.pretestNext(p.pre);if(!nx)return null;return {p:uniqueGen(nx.skill,nx.d),kind:'pre',nx}}
  return null}
function nextItem(){if(RD.queue.length)return RD.queue.shift();if(RD.stop)return null;const m=makeMain();if(m)return m;if(RD.endQ.length)return RD.endQ.shift();return null}

let KP=null,ANS=null;
const counted=it=>it.kind==='main'||it.kind==='rev'||it.kind==='prac'||it.kind==='warm';
/* the round is waiting on a new level's worked example: the lesson page first, then Keep going comes back here */
function levelLesson(){if(!RD||RD.kind!=='learn'||!RD.lvWait)return false;const id=RD.lvWait;/* no more problems of the concept in this round: the page opens when its next round starts (playConcept) */
  if(RD.stop||id!==RD.skill||!levelNew(P(),id)||RD.mainDone>=RD.mainTotal){RD.lvWait=null;return false}clearTimeout(RD.autoT);openLesson(id);return true}
function levelSeen(id){const p=P(),s=CO.cs(p,id);s.ls=Math.max(s.ls|0,(s.lv|0)+1);if(RD)RD.lvWait=null;persist();show('play');applyWorld(lookOf(player),sceneLevel(p));$('#playHero').innerHTML=charSVG(charOf(p,lookOf(player)),'neutral');nextQ()}
function nextQ(){if(levelLesson())return;let it=nextItem();while(it&&it.kind==='more'&&!it.p)it=tutMore(it)||nextItem();if(!it){finishRound();return}
  if(it.kind==='help'){openHelp(it.p.skill,true);return}
  disarm();RD.cur=it;RD.tries=it.tries0|0;delete it.tries0;RD.usedHint=false;RD.phase='ask';RD.t0=Date.now();KP=null;
  RD.part=it.p.first&&it.kind!=='step'&&it.kind!=='tut'?1:0;delete it.t1;delete it.ok1;
  $('#backBtn').hidden=!((it.kind==='pre'||it.kind==='aud')&&RD.undo&&RD.undo.length);
  const p=it.p,cid=it.concept||p.concept;
  const bd=$('#qBadge');bd.hidden=false;bd.className='q-badge'+(it.kind==='step'?' build':it.kind==='fix'||it.kind==='prac'||cid?' fix':'');
  bd.textContent=it.kind==='warm'?'Warm-up: '+conceptName(p.skill):it.kind==='more'?'More practice':it.kind==='tut'?'Going over a mistake':RD.kind==='tut'&&it.kind==='step'?`Mistake ${it.ti+1} of ${P().tut.items.length} · step by step`:it.kind==='aud'?'Memory check':it.kind==='step'?'Step by step':cid?'Tricky spot: '+conceptName(cid):it.kind==='rev'?'Review: '+conceptName(p.skill):it.kind==='pre'?`${P().pre&&P().pre.by==='parent'?'Assessment':'Placement'} · ${CO.STR.find(s=>s.id===it.nx.strand).name}`:RD.kind==='test'?'Test out · hard':['Easy','Medium','Hard'][p.d]+` · level ${p.d+1} of 3`;
  const pp=!!p.paper,mk=pp?'paper':'head';setMode($('#qMode'),pp,it.kind==='step'?(pp?'Write this step on your paper':'One small step'):'',!!RD.mode&&RD.mode!==mk);RD.mode=mk;
  const qc=$('#play .qcard');qc.classList.toggle('paper',pp);qc.classList.toggle('head',!pp);
  $('#qVis').innerHTML=p.vis||(it.kind==='step'&&p.pvis)||'';
  /* a pencil-and-paper round starts by saying so: one tap once the pencil and paper are ready */
  const rdy=$('#qReady'),ask=pp&&!RD.ready&&(RD.kind==='learn'||RD.kind==='test'||RD.kind==='fix')&&it.kind!=='step';rdy.hidden=!ask;
  if(ask){RD.ready=1;$('#qReadyBtn').onclick=()=>{Snd.click();rdy.hidden=true;if(RD&&RD.cur===it&&RD.phase==='ask')RD.t0=Date.now()}}
  const fb=$('#feedback');fb.hidden=true;fb.className='feedback';fb.innerHTML='';
  $('#clueBtn').hidden=true;$('#nextQBtn').hidden=true;$('#skipBtn').hidden=it.kind!=='pre'&&it.kind!=='aud';$('#skipBtn').textContent=it.kind==='aud'?'I don’t remember':'I haven’t learned this yet';$('#hintBtn').hidden=it.kind==='pre'||it.kind==='aud'||RD.kind==='test'||!p.how||!p.how.length;$('#hintBtn').disabled=false;
  /* right with a hint several times in a row: this one without, so she can move up (CO.record keeps hr) */
  if(RD.kind==='learn'&&it.kind==='main'&&!CO.isMastered(P(),p.skill)&&(CO.cs(P(),p.skill).hr|0)>=CO.HINT_RUN){$('#hintBtn').hidden=true;bubble($('#playBubble'),'You got the last ones right with a hint. Try this one on your own!')}
  drawPart();$('#checkBtn').hidden=false;$('#checkBtn').disabled=false;
  if(it.kind==='tut'){showTut(it);renderDots();return}
  fitQ();
  renderDots();$('#playCur').innerHTML=`${CUR_ICON[lookOf(player)]} ${P().cur}`;
  $('#streak').textContent=RD.streak>=2?`${RD.streak} in a row!`:'';
  setMood('neutral');persist()}
/* one problem, one screen: if the page is taller than the window, shrink the picture, then the text, then the keys and
   gaps, and last of all text, keys and picture a little more, until the question, the picture, the keys and Check are
   all in view without scrolling. It runs when a problem is shown and when the window changes size.
   The picture is part of the question, so it only shrinks while its words can still be read: the smallest label that
   is readable at full size stays at 9.5 px or more. Until 12/8/2026 the picture went to half size before anything else
   was tried, and stayed there: on a phone the numbers of a clock came out at 6 px, of a coordinate grid at 5 px, the
   sides of a net at 6 px, in 52 of the 283 concepts up to 7th grade. Now the text and the keys get compact first, the
   picture goes under its readable size only after that, and when a later step makes room the picture grows back into it. */
/* The whole problem stays on one screen in every state, not only when it is asked: after a hint, a wrong answer, the
   answer shown, a right answer, part 2. After the steps above, a long message box shrinks a little; if it is still too
   tall, its worked steps fold under "Show the steps" (opening them fits the screen again); last of all the whole card is
   scaled down until it fits. fitQ runs again whenever anything in the card appears, disappears or changes. */
let FITTING=false,fitObs=null;
function fitQ(){if(screen!=='play')return;FITTING=true;try{fitRun()}finally{FITTING=false;if(fitObs)fitObs.takeRecords()}}
/* the smallest scale at which the words of a picture can still be read (never under min): measured at full size */
function readFloor(el,min){const READ=9.5;let m=1e9;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  for(let n;(n=w.nextNode());){if(!n.nodeValue.trim())continue;const e=n.parentElement;let px=parseFloat(getComputedStyle(e).fontSize);if(!px)continue;
    const tx=e.closest('text');if(tx){const c=tx.getScreenCTM&&tx.getScreenCTM();if(!c)continue;px*=Math.sqrt(Math.abs(c.a*c.d-c.b*c.c))}
    if(px>=READ&&px<m)m=px}
  return m>1e8?min:Math.min(1,Math.max(min,READ/m))}
function fitRun(){const qc=$('#play .qcard'),vis=$('#qVis'),fb=$('#feedback'),de=document.documentElement;
  qc.classList.remove('fit1','fit2','fit3');vis.style.setProperty('--vz','1');qc.style.zoom='';fb.style.zoom='';
  const over=()=>de.scrollHeight-innerHeight,fbOn=()=>!fb.hidden&&fb.innerHTML;
  if(over()<=0)return;
  const zr=vis.innerHTML?readFloor(vis,.5):.5;let zmin=zr;
  const shrinkVis=()=>{const o=over();if(o<=0||!vis.innerHTML)return;const h=vis.getBoundingClientRect().height;if(h<40)return;
    const z0=parseFloat(vis.style.getPropertyValue('--vz'))||1,z=Math.max(zmin,z0*(h-o-2)/h);if(z<z0)vis.style.setProperty('--vz',z.toFixed(3))};
  /* the picture takes back the room a later step made */
  const grow=()=>{if(!vis.innerHTML)return;let lo=parseFloat(vis.style.getPropertyValue('--vz'))||1,hi=1;if(lo>=1)return;
    for(let k=0;k<6&&hi-lo>.02;k++){const m=(lo+hi)/2;vis.style.setProperty('--vz',m.toFixed(3));if(over()<=0)lo=m;else hi=m}vis.style.setProperty('--vz',lo.toFixed(3))};
  const zoomTo=(el,min)=>{for(let k=0;k<4;k++){const o=over();if(o<=0)return;const h=el.getBoundingClientRect().height;if(h<20)return;
    const z0=parseFloat(el.style.zoom)||1,z=Math.max(min,z0*(h-o-1)/h);if(z>=z0-.004){if(z0<=min)return;el.style.zoom=String(Math.max(min,z0-.02));continue}el.style.zoom=z.toFixed(3)}};
  /* a long message first gets a little smaller (a picture in it keeps its words readable), then the picture; if the
     worked steps still don't fit they fold away and everything starts over with the picture full size */
  if(fbOn()){const fz=()=>{const pics=[...fb.querySelectorAll('.vis-wrap')];return pics.length?Math.max(.75,...pics.map(p=>readFloor(p,.75))):.75};
    zoomTo(fb,fz());if(over()<=0)return;shrinkVis();if(over()<=0)return;
    const long=[...fb.children].filter(c=>c.matches('ol.steps,.vis-wrap'));
    if(long.length&&!fb.querySelector('.fb-more')){const d=document.createElement('details');d.className='fb-more';d.innerHTML='<summary>Show the steps</summary>';
      long[0].before(d);long.forEach(c=>d.appendChild(c));d.addEventListener('toggle',()=>fitQ());fb.style.zoom='';vis.style.setProperty('--vz','1');if(over()<=0)return;zoomTo(fb,fz());if(over()<=0)return}}
  shrinkVis();if(over()<=0)return;
  qc.classList.add('fit1');if(over()<=0){grow();return}
  qc.classList.add('fit2');if(over()<=0){grow();return}
  qc.classList.add('fit3');if(over()<=0){grow();return}
  if(fbOn()){zoomTo(fb,.75);if(over()<=0){grow();return}}
  zmin=Math.min(zr,.5);shrinkVis();if(over()<=0)return;
  zmin=.4;shrinkVis();if(over()<=0)return;
  zoomTo(qc,.3)}
/* the step-by-step lesson (help lessons and "I have no clue") is answered the same way, so its card fits the screen too.
   Until 12/8/2026 the only tool was scaling the whole card, and on a phone a step with its problem above it came out
   at 57 to 74% in 180 of the 283 concepts up to 7th grade: every word small. Now, in order: tighter gaps and keys
   (hf1), smaller keys (hf2), the picture smaller while its words can still be read (readFloor, as on a problem), then
   the words of the problem fold under their heading while a step is asked (the step says its own numbers and the
   picture stays; a tap opens them, and they stay as she left them), then the picture down to half, and only then the
   card scales. Smaller words wrap less, so the first guess at the scale is too small: it grows back as far as still
   fits, and so does the picture when a later step made room. */
let hlObs=null;
function fitHL(){if(screen!=='help')return;const c=$('#help .hl-card'),de=document.documentElement;FITTING=true;
  try{c.style.zoom='';c.classList.remove('hf1','hf2');const pt=c.querySelector('.hl-pt'),auto=pt&&!pt.dataset.user;if(auto){pt.open=true;pt.classList.remove('fold')}
    const pics=[...c.querySelectorAll('#hlLesson .hv-vis')];pics.forEach(v=>{v.style.zoom=''});
    if($('#hlLesson').hidden)return;const over=()=>de.scrollHeight-innerHeight;
    if(over()<=0)return;c.classList.add('hf1');if(over()<=0)return;c.classList.add('hf2');if(over()<=0)return;
    const zr=pics.map(v=>readFloor(v,.5));
    const shrink=min=>pics.forEach((v,i)=>{const o=over();if(o<=0)return;const h=v.getBoundingClientRect().height;if(h<40)return;
      const z0=parseFloat(v.style.zoom)||1,z=Math.max(min||zr[i],z0*(h-o-2)/h);if(z<z0)v.style.zoom=z.toFixed(3)});
    const grow=()=>pics.forEach(v=>{let lo=parseFloat(v.style.zoom)||1,hi=1;if(lo>=1)return;
      for(let k=0;k<6&&hi-lo>.02;k++){const m=(lo+hi)/2;v.style.zoom=m.toFixed(3);if(over()<=0)lo=m;else hi=m}v.style.zoom=lo.toFixed(3)});
    shrink();if(over()<=0)return;
    if(auto&&HL&&HL.task&&HL.task.kind==='step'){pt.classList.add('fold');pt.open=false;if(over()<=0){grow();return}}
    shrink(.5);if(over()<=0)return;
    for(let k=0;k<5;k++){const o=over();if(o<=0)break;const h=c.getBoundingClientRect().height;if(h<20)break;const z0=parseFloat(c.style.zoom)||1,z=Math.max(.3,z0*(h-o-1)/h);
      if(z>=z0-.004){if(z0<=.3)break;c.style.zoom=String(Math.max(.3,z0-.02));continue}c.style.zoom=z.toFixed(3)}
    if(over()<=0){let lo=parseFloat(c.style.zoom)||1,hi=1;for(let k=0;k<6&&hi-lo>.012;k++){const m=(lo+hi)/2;c.style.zoom=m.toFixed(3);if(over()<=0)lo=m;else hi=m}c.style.zoom=lo.toFixed(3)}}
  finally{FITTING=false;if(hlObs)hlObs.takeRecords()}}
{let raf=0;hlObs=new MutationObserver(()=>{if(FITTING||screen!=='help')return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>fitHL())});
  hlObs.observe($('#help .hl-card'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})}
let fitT=0;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>{if(RD)fitQ();fitHL()},120)});
/* anything shown, hidden or redrawn in the card (feedback, hint, keys folding away, part 2, Next) fits the screen again */
{let raf=0;fitObs=new MutationObserver(()=>{if(FITTING||screen!=='play')return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>fitQ())});
  fitObs.observe($('#play .qcard'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})}
function renderDots(pop){const d=$('#dots');if(RD.kind==='tut'){const T=P().tut,n=T?T.items.length:0,c=RD.cur;d.innerHTML=`<span class="streak">${c&&c.kind==='more'&&T?`${Math.min(T.xo|0,TUT_MORE)} of ${TUT_MORE} right`:`Mistake ${Math.min((c&&c.ti|0)+1,n)} of ${n}`}</span>`;return}if(RD.kind==='audit'){d.innerHTML=`<span class="streak">${Math.min(RD.mainDone+1,RD.mainTotal)} of ${RD.mainTotal}</span>`;return}if(RD.kind==='pre'){const pr=CO.pretestProgress(P().pre);d.innerHTML=`<span class="streak">Part ${Math.min(pr.done+1,pr.total)} of ${pr.total}</span>`;return}
  let h='';const total=RD.mainTotal;for(let i=0;i<total;i++){const r=RD.results[i];h+=`<i class="${r===true?'ok':r===false?'no':i===RD.results.length&&RD.cur&&counted(RD.cur)?'now':''}${pop&&i===RD.results.length-1?' pop':''}"></i>`}d.innerHTML=h}
function setMood(m){const s=$('#playHero svg');if(s)s.setAttribute('data-mood',m)}

/* a two-part problem (p.first): part 1 is asked first, on the same picture, and typed and checked like any answer;
   then comes the main question as part 2. The problem is right only when both parts are right. In practice a
   wrong part 1 is a miss like any other (a hint and one more try, then the worked answer). An assessment or a
   memory check takes both answers without a word and judges them together; Back in part 2 returns to part 1. */
function partQ(){const it=RD&&RD.cur;return it?(RD.part===1&&it.p.first?it.p.first:it.p):null}
function drawPart(){const q=partQ(),qt=$('#qText');qt.innerHTML=(RD.part?`<span class="q-part">Part ${RD.part} of 2</span>`:'')+(q.html||q.text);qt.classList.toggle('long',!!q.read&&q.read.w>16);
  const area=$('#answerArea');area.innerHTML='';area.hidden=false;ANS=null;buildKeypad(area,q)}
function partOne(v){const it=RD.cur,ok=MW.eqAns(it.p.first,v),still=it.kind==='pre'||it.kind==='aud';
  if(!ok&&!still){onWrong(v);return}
  it.t1=KP&&KP.raw?KP.raw:MW.rawFor(it.p.first,v);it.ok1=ok;RD.part=2;disarm();Snd.tick();drawPart();
  if(still)$('#backBtn').hidden=false;else showFb('note','<div class="fb-h">Part 1 is right. Now part 2.</div>');
  fitQ();persist()}
/* what she typed, for the parent view and the mistake review: "part 1: 100" for a miss in part 1, "10, then 442"
   when part 1 was taken and part 2 came after */
/* a word aimed at a likely wrong answer to part 1 (its own traps), shown with the try-again */
const trapWhy=(q,v)=>{const t=(q.traps||[]).find(t=>t&&t.v!=null&&MW.eqAns({type:q.type,ans:t.v},v));return t?t.why:null};
const typedOf=(it,v)=>{const raw=KP&&KP.raw?KP.raw:MW.rawFor(partQ(),v);return RD.part===1?'part 1: '+raw:it.t1!=null?it.t1+', then '+raw:raw};
/* the keypad: digits plus only the extra keys this problem's grade calls for (. / − r) */
/* There is one keypad in the page at a time, and it writes to its own answer box (KP.box), never to one looked up by
   id. The practice screen and the help lesson each have a place for a keypad; a lesson used to leave its last keypad
   behind, hidden, and it came first in the page, so after any help lesson or "I have no clue" tutorial everything typed
   in practice went into that hidden box and the box on screen stayed empty until the page was reloaded (fixed
   11/26/2026; test/keypad.js types with real taps and reads the box on screen). */
const kpBox=()=>KP&&KP.box&&KP.box.isConnected?KP.box:null;
const stackFr=(n,d,cls)=>`<span class="fr${cls?' '+cls:''}"><span class="fr-n">${n}</span><span class="fr-d">${d}</span></span>`;
const KEY_FR='<span class="kfr" aria-hidden="true"><i></i><b></b><i></i></span>';
const KEY_MIX='<span class="kmix" aria-hidden="true">1</span>'+KEY_FR;
function buildKeypad(area,p){document.querySelectorAll('.kp').forEach(k=>k.remove());
  const kind=p.type==='money'?(p.fmt==='d'?'dollars':'cents'):p.type;KP={p,kind,raw:'',box:null};ANS={kind:'keypad'};
  const extra=MW.keysFor(p),one=extra.length===1?extra[0]:'',top=extra.length>1?extra:[];
  /* Fractions are typed top number, fraction key, bottom number, and the box draws them stacked as they go, with an
     empty box where the next number goes (Yan, 11/30/2026: "make it less ambiguous as to how to input them"). The
     fraction key shows a stacked fraction, not a bare "/", and the mixed-number key shows a whole number beside one. */
  const kLabel={'/':KEY_FR,' ':KEY_MIX},kAria={'/':'fraction: top number, then this, then bottom number',' ':'mixed number: whole number, then this, then the fraction'};
  const kWord={'/':'fraction',' ':'mixed number'};
  const key=k=>`<button type="button" class="key${k?'':' blank'}${k===' '?' key-sm':''}${kWord[k]?' key-fr':''}" data-k="${k}" ${k?'':'tabindex="-1" aria-hidden="true"'}${kAria[k]?` aria-label="${kAria[k]}"`:''}>${kWord[k]?`<span class="kicon">${kLabel[k]}</span><small aria-hidden="true">${kWord[k]}</small>`:k}</button>`;
  const chip=k=>`<span class="kp-chip">${kLabel[k]||k}</span>`,then=' → ';
  const fracHint=`<span class="kp-how fr1">Fraction: 3 ${chip('/')} 4${then}${stackFr('3','4')}</span>`+(p.low?' <span class="kp-how">in lowest terms</span>':'')+(extra.includes(' ')?`<span class="kp-how mix">Mixed number: 1 ${chip(' ')} 2 ${chip('/')} 3${then}1${stackFr('2','3')}</span>`:'');
  const hint=kind==='time'?(p.dur?'Type hours, then minutes: 1 4 5 for 1 hour 45 minutes':'Type the time: 3 1 5 for 3:15'):kind==='rem'?'Tap r between the answer and the leftovers: 3 r 2':kind==='frac'?fracHint:'';
  const wrap=document.createElement('div');wrap.className='kp';
  wrap.innerHTML=`<div class="kp-display" id="kpDisp" aria-live="polite"></div>${hint?`<div class="kp-hint">${hint}</div>`:''}${top.length?`<div class="kp-keys" style="grid-template-columns:repeat(${top.length},1fr)">${top.map(key).join('')}</div>`:''}<div class="kp-keys">${['1','2','3','4','5','6','7','8','9',one,'0','⌫'].map(key).join('')}</div>`;
  area.append(wrap);KP.box=wrap.querySelector('.kp-display');wrap.querySelectorAll('.key').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();kpPress(b.dataset.k)}));kpRender()}
function kpRender(){if(!KP)return;const r=KP.raw,el=kpBox();if(!el)return;let h,m;
  if(KP.kind==='time')h=!r?'<span class="ph">_:__</span>':r.length<=2&&!KP.p.dur?`${r}<span class="ph">:__</span>`:r.length<=2?`<span class="ph">0:</span>${r.padStart(2,'0')}`:`${r.slice(0,-2)}:${r.slice(-2)}`;
  else if(KP.kind==='dollars')h='$'+(r||'<span class="ph">0.00</span>');
  else if(KP.kind==='cents')h=(r||'<span class="ph">?</span>')+'<span class="unit">¢</span>';
  else if(KP.kind==='rem')h=r?esc(r.replace('r',' r ')):'<span class="ph">?</span>';
  else if((KP.kind==='num'||KP.kind==='frac')&&(/[\/ ]/.test(r)||KP.kind==='frac'&&!(KP.p.ans&&KP.p.ans.d===1)&&!r.includes('.'))&&(m=r.match(/^(−?)(?:(\d+) )?(\d*)(?:\/(\d*))?$/))){
    /* A fraction, drawn stacked as it is typed (a fraction answer shows the empty top and bottom boxes before anything
       is typed). The part the next digit goes into is lit: the top until the fraction key, then the bottom. */
    const [,sg,w,nm,dn]=m,at=dn!=null?'d':'n',part=(s,v)=>v?`<span class="${s==='n'?'fr-n':'fr-d'}${at===s?' on':''}">${v}</span>`:`<span class="${s==='n'?'fr-n':'fr-d'}"><span class="ph slot${at===s?' now':''}"></span></span>`;
    h=sg+(w?`<span class="kp-whole">${w}</span>`:'')+`<span class="fr kp-fr">${part('n',nm)}${part('d',dn)}</span>`+(KP.p.unit?`<span class="unit">${KP.p.unit}</span>`:'')}
  else h=(r?esc(r):'<span class="ph">?</span>')+(KP.p.unit?`<span class="unit">${KP.p.unit}</span>`:'');
  el.innerHTML=h;if(KP.onRender)KP.onRender(r)}
function kpPress(k){if(!KP||!k)return;if(screen==='help'){if(!HL||!HL.ask)return}else if(screen==='tt'){if(!TT||TT.phase!=='ask')return}else if(screen==='ld'){if(!LD||LD.phase!=='ask')return}else if(!RD||RD.phase!=='ask')return;let r=KP.raw;const numish=KP.kind==='num'||KP.kind==='frac';
  if(k==='⌫')r=r.slice(0,-1);
  else if(k==='.'){if(!(numish||KP.kind==='dollars'))return;const part=r.split(/[\/ ]/).pop();if(part.includes('.')||r.includes('/'))return;r+=(/\d$/.test(part)?'':'0')+'.'}
  else if(k==='/'){if(!numish||r.includes('/')||r.includes('.')||!/\d$/.test(r))return;r+='/'}
  else if(k==='−'||k==='-'){if(!numish)return;r=r.startsWith('−')?r.slice(1):'−'+r}
  else if(k===' '){if(!numish||!/\d$/.test(r)||/[ \/.]/.test(r))return;r+=' '}
  else if(k==='r'){if(KP.kind!=='rem'||r.includes('r')||!r)return;r+='r'}
  else if(/^\d$/.test(k)){const max=KP.kind==='time'?4:12;if(r.replace(/\D/g,'').length>=max)return;if(KP.kind==='dollars'&&r.includes('.')&&r.split('.')[1].length>=2)return;if(KP.kind==='time'&&!r&&k==='0'&&!KP.p.dur)return;r+=k}
  else return;
  KP.raw=r;Snd.key();kpRender();const box=kpBox();if(box)box.classList.remove('bad')}
function currentValue(){if(!ANS||!KP)return null;return MW.parse(KP.p,KP.raw)}
/* Every Check (practice, help-lesson steps, Times tables, Long division) and "I haven't learned this yet" take two presses: the first lights the button up and says "Tap again";
   a second press within 4 seconds goes ahead. Enter works the same way. */
let ARM=null;
function disarm(){if(!ARM)return;clearTimeout(ARM.timer);const b=$('#'+ARM.id);if(b){b.classList.remove('armed');b.textContent=ARM.label}ARM=null}
function armed(id,again,cur){const b=$('#'+id);if(cur===undefined)cur=RD&&RD.cur;if(ARM&&ARM.id===id&&cur&&ARM.it===cur&&Date.now()-ARM.t<4000){disarm();return true}
  disarm();ARM={id,it:cur,t:Date.now(),label:b.textContent,timer:setTimeout(disarm,4000)};b.textContent=again;b.classList.add('armed');Snd.click();return false}
$('#checkBtn').onclick=()=>{if(!RD||RD.phase!=='ask')return;Snd.init();const v=currentValue();
  if(v==null){disarm();const d=kpBox();if(d){d.classList.remove('bad');void d.offsetWidth;d.classList.add('bad')}toast(KP&&KP.raw?'That isn’t a whole answer yet.':'Type your answer first.');return}
  if(!armed('checkBtn','Tap again to check'))return;
  submit(v,null)};
$('#hintBtn').onclick=()=>{if(!RD||RD.phase!=='ask')return;Snd.click();RD.usedHint=true;const p=RD.cur.p;showFb('try',`<div class="fb-h">Hint</div><div>${partQ().hint||p.hint||p.how[0]}</div>`);$('#hintBtn').disabled=true};
$('#skipBtn').onclick=()=>{if(!RD||RD.phase!=='ask')return;if(RD.cur.kind!=='aud'&&RD.cur.kind!=='pre')return;
  if(!armed('skipBtn',RD.cur.kind==='aud'?'Tap again: I don’t remember':'Tap again: I haven’t learned this'))return;undoSnap();
  if(RD.cur.kind==='aud'){Snd.click();RD.cur.skip=1;logAns('q',true,false);auditAns(false,true);return}if(RD.cur.kind!=='pre')return;Snd.click();RD.phase='done';logAns('pre',true,false);CO.pretestSkip(P().pre,Date.now()-RD.t0,{seed:RD.cur.p.ref&&RD.cur.p.ref.seed});P().pre.t=Date.now();persist();afterPre(true)};
/* "I have no clue": after 3 minutes on one problem the button appears. Two presses (like Check) open a tutorial on the
   concept: one worked problem to watch, then a similar one taken step by step, each step typed. In practice the problem
   takes one miss and is asked again after the tutorial. In an assessment or a memory check the question counts as not
   known (kept as "no clue" for the parent view) and the next question follows the tutorial. */
const clueMs=()=>window.__mwClueMs!=null?window.__mwClueMs:180000;
setInterval(()=>{const b=$('#clueBtn'),on=screen==='play'&&!!RD&&RD.phase==='ask'&&!!RD.cur&&RD.cur.kind!=='tut'&&RD.cur.kind!=='help'&&$('#qReady').hidden&&Date.now()-RD.t0>=clueMs();
  if(b.hidden===on){if(!on&&ARM&&ARM.id==='clueBtn')disarm();b.hidden=!on;if(on)fitQ()}},500);
function noClue(){const it=RD.cur,p=it.p,pl=P(),quietQ=it.kind==='pre'||it.kind==='aud';Snd.click();
  if(it.kind==='pre'){undoSnap();RD.phase='done';it.skip=1;logAns('pre',true,false);CO.pretestSkip(pl.pre,Date.now()-RD.t0,{seed:p.ref&&p.ref.seed,ans:'no clue'});pl.pre.t=Date.now()}
  else if(it.kind==='aud'){undoSnap();it.skip=1;it.typed='no clue';logAns('q',true,false);auditAns(false,true);clearTimeout(RD.autoT)}
  else{if(RD.tries===0){RD.tries=1;it.typed='no clue';missOnce(it,{id:p.skill,why:null})}it.tries0=RD.tries;if(RD.kind==='learn')RD.helped=1;RD.queue.unshift(it);RD.phase='done'}
  $('#clueBtn').hidden=true;persist();openHelp(p.skill,true,null,{clue:true,d:p.d|0,back:quietQ?'questions':'problem'})}
$('#clueBtn').onclick=()=>{if(!RD||RD.phase!=='ask'||!RD.cur)return;Snd.init();if(!armed('clueBtn','Tap again: I have no clue'))return;noClue()};
$('#nextQBtn').onclick=()=>{Snd.click();nextQ()};
/* stopping part way through going over mistakes keeps the rest for later (it used to count them all as gone over) */
$('#quitBtn').onclick=()=>{Snd.click();persist();if(RD&&RD.kind!=='pre'&&RD.kind!=='tut'&&RD.mainDone+RD.results.length>0){finishRound(true);return}RD=null;endRound();persist();openHub()};
function showFb(cls,html){const fb=$('#feedback');fb.hidden=false;fb.className='feedback '+cls;fb.innerHTML=html}

/* ---------- checking an answer ---------- */
function submit(v,el){if(!RD||RD.phase!=='ask')return;const it=RD.cur,p=it.p;if(RD.part===1){partOne(v);return}if(MW.eqAns(p,v)&&it.ok1!==false)onRight(el);else onWrong(v,el)}
function award(n){if(n<=0)return;const p=P();p.cur+=n;RD.earned+=n;$('#playCur').innerHTML=`${CUR_ICON[lookOf(player)]} ${p.cur}`}
/* a right answer, seen and heard: the answer box turns green with a check mark and the keys fold away so the praise
   sits right under it, with the streak and the treats earned; stars burst from the box; the counter bumps; the character
   jumps; two bell notes ring, higher as the streak grows. (An assessment shows and plays none of this.) */
const CHECK_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8l4.4 4.4L19 7.6"/></svg>';
function markAnswer(ok,fold){const d=kpBox();if(!d)return;d.classList.remove('bad','ok');void d.offsetWidth;d.classList.add(ok?'ok':'bad');
  if(ok){d.insertAdjacentHTML('beforeend',`<span class="kp-ok">${CHECK_SVG}</span>`);if(fold&&d.parentNode)d.parentNode.classList.add('done')}}
function bumpCur(){const c=$('#playCur');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}
function heroDo(cls){const h=$('#playHero');h.classList.remove('jump','shake');void h.offsetWidth;h.classList.add(cls)}
function cheer(first,gain,fold){markAnswer(true,fold);const from=kpBox()||$('#answerArea');fxStars(from,first?26:12);if(gain>0&&screen==='play')bumpCur();if(screen==='play')heroDo('jump')}
const fbTop=(word,streak,gain)=>`<div class="fb-top"><span class="fb-hero axo-box" aria-hidden="true">${charSVG(charOf(P(),lookOf(player)),'happy')}</span><div class="fb-h"><span class="fb-ck">${CHECK_SVG}</span><span>${word}</span></div>${streak>=2||gain>0?`<div class="fb-chips">${streak>=2?`<span class="fb-streak">${streak} in a row!</span>`:''}${gain>0?`<span class="fb-gain">+${gain} ${CUR_ICON[lookOf(player)]}</span>`:''}</div>`:''}</div>`;
/* going back: in an assessment or a memory check (which say nothing about right or wrong as they go), Back undoes the
   last answer and asks that question again, as many questions back as this round has gone */
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
function undoSnap(){const it=RD&&RD.cur;if(!it||(it.kind!=='pre'&&it.kind!=='aud'))return;const p=P(),k=CO.dayKey(Date.now()),sk=it.p.skill;
  RD.undo.push({it,sk,k,pre:clone(p.pre),cs:clone(p.cs[sk]),log:clone(p.log[k]),cur:p.cur,blk:clone(p.blk),
    rd:clone({mainDone:RD.mainDone,right:RD.right,earned:RD.earned,audMs:RD.audMs|0,aud:RD.aud||null,results:RD.results,done:Object.keys(RD).filter(x=>x.startsWith('done_'))})});
  if(RD.undo.length>30)RD.undo.shift()}
function goBack(){if(!RD)return;const c=RD.cur;
  if(RD.part===2&&RD.phase==='ask'&&c&&(c.kind==='pre'||c.kind==='aud')){disarm();delete c.t1;delete c.ok1;RD.part=1;Snd.click();drawPart();$('#backBtn').hidden=!(RD.undo&&RD.undo.length);fitQ();return}
  if(!RD.undo||!RD.undo.length)return;clearTimeout(RD.autoT);disarm();const s=RD.undo.pop(),p=P();
  if(RD.cur&&RD.phase==='ask'&&RD.cur!==s.it&&RD.cur.kind==='aud')RD.queue.unshift(RD.cur);
  p.pre=s.pre;if(s.cs)p.cs[s.sk]=s.cs;else delete p.cs[s.sk];if(s.log)p.log[s.k]=s.log;else delete p.log[s.k];p.cur=s.cur;p.blk=s.blk;
  const r=s.rd;RD.mainDone=r.mainDone;RD.right=r.right;RD.earned=r.earned;RD.audMs=r.audMs;if(r.aud)RD.aud=r.aud;RD.results=r.results;
  Object.keys(RD).filter(x=>x.startsWith('done_')&&!r.done.includes(x)).forEach(x=>delete RD[x]);
  const it=s.it;delete it.typed;delete it.skip;delete it.diag;delete it.t1;delete it.ok1;RD.queue.unshift(it);RD.phase='ask';Snd.click();persist();nextQ()}
$('#backBtn').onclick=()=>goBack();
function onRight(el){const it=RD.cur,p=it.p,first=RD.tries===0,k=lookOf(player),pl=P(),cur0=pl.cur;undoSnap();RD.phase='done';
  logAns(it.kind==='pre'?'pre':it.kind==='step'?'step':'q',first,true);
  /* an assessment says nothing about right or wrong as it goes; the treats for it show up with the results */
  if(it.kind==='pre'){CO.pretestRecord(pl.pre,true,Date.now()-RD.t0,{seed:p.ref&&p.ref.seed});pl.pre.t=Date.now();award(2);persist();afterPre(false);return}
  if(it.kind==='aud'){auditAns(true);return}
  let extra='',fanfare=false;
  if(it.kind!=='step'){
    if(first){RD.streak++;RD.bestStreak=Math.max(RD.bestStreak,RD.streak)}
    if(counted(it)){RD.results.push(first);if(it.kind!=='prac'){RD.mainDone++;if(first)RD.right++}else if(first)RD.fixRight++}
    if(it.kind==='more'){moreDone(it,first);if(first)RD.right++}
    const cid=it.concept||p.concept;
    if(first){award(it.kind==='prac'||it.kind==='fix'||it.kind==='more'||cid?6:10);if(cid)recordFix(cid);else if((it.kind==='warm'||it.kind==='more')&&pl.mist[p.skill])recordFix(p.skill)}
    if(first&&it.kind==='rev'){CO.record(pl,p.skill,true,true,RD.usedHint)}
    if(first&&RD.kind==='learn'&&it.kind==='main'){const ev=CO.record(pl,p.skill,true,true,RD.usedHint);
      if(ev.levelUp!=null){RD.lvUps++;fanfare=true;award(15);extra=`<div><b>Level ${ev.levelUp+1} of 3!</b> The problems get a little harder now.</div>`;toast(`Level up! Level ${ev.levelUp+1} of 3`);
        /* the new level starts with a worked example: the lesson page comes up before the next problem (nextQ) */
        if(levelNew(pl,p.skill)){RD.lvWait=p.skill;extra=`<div><b>Level ${ev.levelUp+1} of 3!</b> Next: watch one at the new level.</div>`}}
      if(ev.mastered){RD.masteredNow=p.skill;RD.refresh=!!ev.refreshed;RD.stop=true;RD.queue=[];fanfare=true;award(40);extra=`<div><b>${ev.refreshed?'Mastered again':'Concept mastered'}: ${esc(conceptName(p.skill))}!</b></div>`}}
    if(first&&RD.kind==='test'&&it.kind==='main'&&!RD.usedHint)RD.testRight++;
    const m=WORLDS[k].milestones&&WORLDS[k].milestones[RD.streak];if(first&&m&&(RD.streak===5||RD.streak===10)){award(m.b);toast(`${m.t} +${m.b} ${curName(k)}`)}}
  else if(first){award(2);if(RD.kind==='tut')RD.right++}
  /* a quick step in your head moves on by itself, so its keys stay put; everything else waits for Next */
  const auto=first&&!extra&&it.kind==='step'&&!p.paper,streak=it.kind==='step'?0:RD.streak;
  if(first)Snd.right(Math.max(1,streak));else Snd.again();if(fanfare)Snd.win(.5);
  setMood('happy');cheer(first,pl.cur-cur0,!auto);$('#streak').textContent=RD.streak>=2?`${RD.streak} in a row!`:'';
  if(RD.masteredNow&&it.kind==='main')setTimeout(()=>fxConfetti(120),200);
  /* the worlds come from Spelling Worlds, and so do their cheers: here it is math that was perfect */
  const praise=pickOne(WORLDS[k].praise||['Nice!','Great!','Yes!']).replace(/spelling/i,'math');
  /* no automatic next: kids are writing on paper, so they move on when ready. Paper problems show the whole written
     solution to check their work against, line by line. */
  if(first){const pp=p.paper&&it.kind!=='step'&&p.how.length>1;
    showFb('good',fbTop(praise,streak,pl.cur-cur0)+(it.kind==='step'?'':pp?`<div>Check your work against this:</div><ol class="steps">${p.how.map(h=>`<li>${h}</li>`).join('')}</ol>`:`<div>${p.how[p.how.length-1]}</div>`)+extra);renderDots(counted(it));
    $('#nextQBtn').hidden=false;$('#nextQBtn').textContent=RD.stop?(runsOn(RD,blkLive(pl))?'Keep going':'See how you did'):'Next';$('#checkBtn').hidden=true;$('#hintBtn').hidden=true;clearTimeout(RD.autoT);
    if(auto)RD.autoT=setTimeout(()=>{if(RD&&RD.cur===it&&screen==='play')nextQ()},1100)}
  else{showFb('good',fbTop('You got it!',0,0)+`<div>Here is the shortcut again:</div><ol class="steps">${p.how.map(h=>`<li>${h}</li>`).join('')}</ol>`);renderDots();$('#nextQBtn').hidden=false;$('#nextQBtn').textContent='Next';$('#checkBtn').hidden=true;$('#hintBtn').hidden=true}
  bubble($('#playBubble'),RD.masteredNow&&it.kind==='main'?'You mastered it!':first?praise:'Way to keep trying!');persist()}
/* the first miss on a problem (a wrong answer, or "I have no clue"): the streak ends, the concept's record takes the
   miss, and the idea behind the mistake is noted as a tricky spot */
function missOnce(it,diag){const p=it.p,pl=P();it.diag=diag;RD.streak=0;$('#streak').textContent='';
    if(it.kind!=='step'){
      const own=it.kind==='warm'||it.kind==='more',learning=RD.kind==='learn'||RD.kind==='test'?RD.skill:RD.kind==='fix'?RD.concept:own?p.skill:null,cid=it.concept||p.concept||(own?p.skill:null);
      if(RD.kind==='learn'&&it.kind==='main'){const ev=CO.record(pl,p.skill,false,true,RD.usedHint);if(ev.levelDown!=null)toast(`Back to level ${ev.levelDown+1} for a little more practice.`)}
      if(it.kind==='rev'){CO.reviewResult(pl,p.skill,false);CO.record(pl,p.skill,false,true,false)}
      const spot=it.kind==='rev'?(CO.spotFor(pl,it.diag,null)||p.skill):CO.spotFor(pl,it.diag,learning);
      if(spot){recordMiss(spot,it.diag.why);RD.missed[spot]=(RD.missed[spot]||0)+1;it.spot=spot}
      if(cid){const m=pl.mist[cid];if(m)m.ok=0}
      if(RD.kind==='fix'){RD.fixMiss++;const dp=CO.deeper(RD.concept);if(RD.fixMiss>=2&&dp&&!RD.deeperAdded){RD.deeperAdded=dp;if(!pl.mist[dp]||pl.mist[dp].ok>=3)pl.mist[dp]={n:1,ok:0,t:Date.now()}}}}}
function onWrong(v,el){const it=RD.cur,p=it.p,pl=P();if(it.kind==='pre'||it.kind==='aud')undoSnap();RD.tries++;if(RD.tries===1)it.typed=typedOf(it,v);
  /* an assessment takes the answer and moves on, exactly as it does for a right one */
  if(it.kind==='pre'){logAns('pre',true,false);RD.phase='done';CO.pretestRecord(pl.pre,false,Date.now()-RD.t0,{seed:p.ref&&p.ref.seed,ans:typedOf(it,v)});pl.pre.t=Date.now();persist();afterPre(false);return}
  if(it.kind==='aud'){logAns('q',true,false);auditAns(false);return}
  Snd.wrong();setMood('oops');heroDo('shake');
  if(RD.tries===1)missOnce(it,RD.part===1?{id:p.skill,why:trapWhy(p.first,v)}:CO.diagnose(p,v));
  if(RD.tries===1){const why=it.diag&&it.diag.why;showFb('try',`<div class="fb-h">Not quite. Try again!</div><div>${why?why:'Hint: '+(partQ().hint||p.hint||p.how[0])}</div>${p.paper?'<div>Look back over your paper, one line at a time.</div>':''}`);
    if(KP){KP.raw='';kpRender();markAnswer(false)}bubble($('#playBubble'),'Try once more!');persist();return}
  /* second miss: show the worked shortcut, then break it down */
  logAns(it.kind==='step'?'step':'q',false,false);
  RD.phase='done';if(counted(it)){RD.results.push(false);if(it.kind!=='prac')RD.mainDone++}
  if(it.kind==='more')moreDone(it,false);
  $('#answerArea').hidden=true;
  const sp=it.spot&&it.spot!==p.skill?it.spot:null;
  showFb('bad',`<div class="fb-h">The answer is ${MW.ansShow(p)}</div><div>${p.paper&&it.kind!=='step'?'Compare your paper with these lines. Find the first line where your work is different: that is the step to fix.':'Here is the shortcut:'}</div><ol class="steps">${p.how.map(h=>`<li>${h}</li>`).join('')}</ol>${p.howVis?`<div class="vis-wrap">${p.howVis}</div>`:''}${sp?`<div><span class="fb-spot">Tricky spot: ${esc(conceptName(sp))}</span> We'll practice that idea too.</div>`:''}`);
  let label='Next';
  /* not getting it: the second shown answer in a round (or under half right after six tries) brings a help lesson */
  if(RD.kind==='learn'&&it.kind==='main'){RD.reveals=(RD.reveals||0)+1;if(!RD.helped&&helpTrigger(pl,p.skill)){RD.helped=1;RD.queue.unshift({kind:'help',p:{skill:p.skill}});label='Watch a short lesson'}}
  if(label==='Next'&&it.kind!=='step'&&p.steps&&p.steps.length&&!RD.inserted[p.key]){RD.inserted[p.key]=1;RD.queue.unshift(...p.steps.map((q,i)=>{if(p.ref)q.ref=Object.assign({},p.ref,{step:i});return {p:q,kind:'step',ti:it.ti}}));label="Let's break it down"}
  /* going over mistakes stays on its own concepts: a tricky spot found there goes to the map, not onto the end */
  if(it.kind!=='step'&&sp&&RD.kind!=='fix'&&RD.kind!=='tut'&&!RD.inserted[sp]){RD.inserted[sp]=1;RD.endQ.push(...fixItems(sp,true).map(q=>({p:q,kind:'fix',concept:sp})))}
  $('#nextQBtn').hidden=false;$('#nextQBtn').textContent=label;$('#checkBtn').hidden=true;$('#hintBtn').hidden=true;renderDots();
  bubble($('#playBubble'),label==='Next'?'Now you know the trick!':'Let’s take it one step at a time.');persist()}
/* after an assessment answer: no word on right or wrong. The same tick, the same short note and the same pause either
   way, then the next question; how she did comes with the results at the end of the block. */
/* a memory-check answer: kept for the end of the check, where each concept is judged on both of its problems */
function auditAns(ok,skipped){const it=RD.cur,pl=P();RD.phase='done';RD.audMs=(RD.audMs|0)+Math.max(0,Date.now()-RD.t0);(RD.aud[it.aid]||(RD.aud[it.aid]=[])).push(!!ok);CO.record(pl,it.p.skill,!!ok,true,false);RD.mainDone++;if(ok){RD.right++;award(2)}persist();afterPre(skipped)}
function afterPre(skipped){const pre=RD.kind==='pre'?P().pre:null;
  const strandJustDone=pre&&pre.order.find(s=>pre.st[s].done&&!RD['done_'+s]);if(strandJustDone){RD['done_'+strandJustDone]=1}
  const sname=strandJustDone?CO.STR.find(s=>s.id===strandJustDone).name:'';
  if(!skipped)Snd.tick();
  showFb('note',`<div class="fb-h">${skipped?'Skipped. That’s OK!':'Answer saved.'}</div>${strandJustDone?`<div>That part is finished: <b>${sname}</b>.</div>`:''}`);
  renderDots();$('#checkBtn').hidden=true;$('#skipBtn').hidden=true;$('#hintBtn').hidden=true;$('#backBtn').hidden=true;
  clearTimeout(RD.autoT);RD.autoT=setTimeout(()=>{if(quiet()&&screen==='play')nextQ()},strandJustDone?1300:650)}

/* ---------- end of a round ---------- */
function finishRound(early){const p=P(),k=lookOf(player);if(!RD)return;clearTimeout(RD.autoT);const R0=RD;
  const ST=WORLDS[k].sumTitles||['Great work!','Nice work!','Good practice!'];
  let title=ST[0],sub='',starsShown=null,note='',nextId=null,chainMsg='';
  if(R0.kind==='learn'){const id=R0.skill;sub=conceptName(id);starsShown=CO.levelsDone(p,id);p.games++;
    if(R0.masteredNow){title=R0.refresh?'Mastered again!':'Concept mastered!';nextId=CO.current(p);p.now=nextId;note=nextId?`Next up: “${conceptName(nextId)}”.`:'You have mastered every concept!'}
    else if(CO.isMastered(p,id)){note='A practice round on a concept you have mastered.';if(R0.right<7)title=ST[2]}
    else{const lv=CO.cs(p,id).lv;nextId=id;title=R0.lvUps?'Level up!':R0.right>=7?ST[1]:ST[2];
      note=(R0.lvUps?`You reached level ${lv+1} of 3. `:`You're on level ${lv+1} of 3. `)+'Get 3 right in a row, first try, to go up. Finish level 3 to master it.'}}
  else if(R0.kind==='test'){const id=R0.skill;sub='Test out: '+conceptName(id);
    if(!early&&R0.testRight>=5){CO.master(p,id);CO.cs(p,id).to=1;title='Tested out!';starsShown=3;note=`“${conceptName(id)}” is mastered.`}else{title=ST[2];note=early?'Stopped early. Try again any time.':'Not this time. All 5 need to be right on the first try, with no hints.'}}
  else if(R0.kind==='review'){sub='Review mix';p.games++;if(!early){const lg=p.log[CO.dayKey(Date.now())]||(p.log[CO.dayKey(Date.now())]={n:0,ok:0,ms:0});lg.rv=(lg.rv|0)+1}}
  else if(R0.kind==='warm'){sub='Warm-up';note=`${R0.right} of ${R0.mainDone} warm-up problems right the first time.`}
  else if(R0.kind==='audit'){sub='Memory check';const lg=p.log[CO.dayKey(Date.now())]||(p.log[CO.dayKey(Date.now())]={n:0,ok:0,ms:0});
    /* a check answered faster than anyone can read it (under 7 s a problem on average) was tapped through: it does not
       count, nothing changes, and the same ideas come back in a later block */
    const nAns=Object.values(R0.aud||{}).reduce((a,x)=>a+x.length,0),rushMs=window.__mwRushMs!=null?window.__mwRushMs:CO.RUSH_MS,fast=nAns>0&&(R0.audMs|0)/nAns<rushMs;
    R0.ids.forEach(id=>delete AUD[id]);
    if(fast){lg.ar=(lg.ar|0)+1;R0.ids.forEach(id=>{const s=p.cs[id];if(s)(R0.aud[id]||[]).forEach(o=>{if(o)s.r=Math.max(0,(s.r|0)-1);else s.w=Math.max(0,(s.w|0)-1)})})}
    else R0.ids.forEach(id=>{const a=R0.aud[id]||[];if(a.length<2)return;const r=CO.auditResult(p,id,a);if(!r)return;AUD[id]=r;lg.ac=(lg.ac|0)+1;if(r==='pass')lg.ap=(lg.ap|0)+1;if(r==='lapse')lg.al=(lg.al|0)+1});
    const ids=R0.ids.filter(id=>AUD[id]),n=r=>ids.filter(id=>AUD[id]===r).length,bk=blkLive(p);if(bk){bk.held=(bk.held|0)+n('pass');ids.filter(id=>AUD[id]==='lapse').forEach(id=>bk.lapsed.push(id))}
    title=fast?'Too fast to count':!ids.length?'Saved!':n('lapse')?'Memory check done':n('pass')===ids.length?'Still strong!':'Memory check done';
    R0.fast=fast;if(!fast&&ids.length)chainMsg=n('pass')===ids.length?'Memory check: all still strong!':`Memory check: ${n('pass')} of ${ids.length} still strong.`;
    sub="Ideas you learned before";note=fast?'That went by too fast to count, so nothing changed. These come back another time. Read each one and take your time.':!ids.length?'Not finished, so nothing changed. It comes back next time.':(R0.focus?`These are the ideas “${conceptName(R0.focus)}” is built on. `:'')+(n('lapse')?`${n('lapse')===1?'One idea needs':n('lapse')+' ideas need'} a refresh. It goes back on your path, and you master it again before anything new.`:n('pass')===ids.length?'Everything you checked is still strong.':'Wobbly ones come back tomorrow.')}
  else if(R0.kind==='fix'){const m=p.mist[R0.concept];sub='Tricky spot: '+conceptName(R0.concept);
    note=m&&m.ok>=3?'Fixed! That idea is solid now.':`${R0.fixRight} of ${R0.fixTotal} practice problems right the first time. Fixed after 3 in a row.`;
    if(R0.deeperAdded)note+=` Next, go one step back with “${conceptName(R0.deeperAdded)}”, which is in your tricky spots.`}
  else if(R0.kind==='tut'){sub='Going over your mistakes';const n=p.tut?p.tut.items.length:0;if(p.tut){p.tut.done=true;p.tut.i=n;p.tut.t=Date.now()}
    /* a block opened just before it (mistakes left from an earlier day) starts its clock now */
    {const b=blkLive(p);if(b&&!(b.n|0)){b.t0=b.t=Date.now()}}
    title='All gone over!';note=`You went over ${n===1?'the problem':'all '+n+' problems'} you missed, one step at a time, and practised more like ${n===1?'it':'them'}. Each mistake teaches you something.`}
  else if(R0.kind==='pre'){const pre=p.pre;sub=checkName(pre);
    if(pre&&!CO.pretestNext(pre)){const more=CO.pretestAdvance(pre);pre.t=Date.now();tutFromPre(p,pre,pre.bi-1);
      if(!more){pre.done=true;const res=CO.pretestApply(p,pre);p.apace=Math.round((p.apace?(p.apace+pre.pace)/2:pre.pace)*100)/100;title='All done!';note=`${res.total} concepts you already know are marked mastered. They'll come back now and then for review.`}
      else{CO.pretestApply(p,pre,Date.now(),true);const pg=CO.pretestProgress(pre);title=`Block ${pre.bi} of ${pg.blocks} done!`;note=(pre.again&&pre.again.length?`Some parts went by too fast to count (${pre.again.map(s=>CO.STR.find(x=>x.id===s).name).join(', ')}), so they come again. Take your time and read each one. `:'')+`Take a break. The next block is planned at about ${clamp(pg.estMin,5,30)} minutes. Start it from the map whenever you're ready, today or another day.`}
      CO.asmNote(p,pre)}
    else{if(pre&&!pre.done){CO.pretestApply(p,pre,Date.now(),true);CO.asmNote(p,pre)}title='Saved!';note='Your check is saved. Pick up where you left off any time.'}}
  /* the block: count the round; when its problems are done, the block ends, her pace is updated and the next block is sized */
  const bk=R0.kind!=='pre'&&R0.kind!=='tut'?blkLive(p):null;let bEnd=false;
  if(bk){bk.rounds=(bk.rounds|0)+1;bk.justMastered=!!R0.masteredNow;
    /* kept for the results at the end of the block: the best streak, the treats earned and the tricky spots found */
    bk.bs=Math.max(bk.bs|0,R0.bestStreak|0);bk.earn=(bk.earn|0)+(R0.earned|0);Object.keys(R0.missed||{}).forEach(id=>{const L=bk.spots||(bk.spots=[]);if(!L.includes(id))L.push(id)});
    if(R0.masteredNow)(R0.refresh?bk.refreshed:bk.mastered).push(R0.masteredNow);
    /* a block keeps the size it started with (Yan, 12/21/2026); her pace sizes the next one when this one ends */
    bk.t=Date.now();
    /* the next block is sized with this one in her history, so the summary gives the size the next block really has
       (it used to be worked out first, without this block: a fast block still said the old size) */
    if(bk.goal&&bk.n>=bk.goal){bk.done=true;bEnd=true;CO.blockPace(p,bk);blkArchive(p,bk);bk.next=CO.blockGoal(p);tutFromBlock(p,bk);
      blkArchive(p,bk)}}
  RD=null;LAST=R0;endRound();persist();
  /* a block runs straight through: while it has problems left, the end of a round is not a stop. The next thing starts
     at once (more of the concept, the next concept and its lesson, a memory check), and the results come once, at the
     end of the block. Still a stop: a round she ended herself, a tricky-spot or test-out round, and a memory check
     that went by too fast to count, whose note she needs to read. */
  if(!early&&!bEnd&&runsOn(R0,bk)&&R0.mainDone>0&&!tutPending(p)){CARRY={streak:R0.streak,ready:R0.ready,mode:R0.mode};startBlock();if(screen!=='lesson')CARRY=null;
    if(chainMsg&&screen!=='hub')toast(chainMsg);else if(RD&&RD.kind==='learn'&&RD.skill!==R0.skill)toast('Next: '+conceptName(RD.skill));return}
  show('results');applyWorld(k,sceneLevel(p));$('#resHero').innerHTML=charSVG(charOf(p,k),'happy');$('#resTitle').textContent=title;$('#resSub').textContent=sub;
  $('#resStars').innerHTML=starsShown!=null?[0,1,2].map(i=>starSvg(i<starsShown)).join(''):'';
  $('#rRight').textContent=R0.kind==='pre'?R0.earned/2|0:R0.kind==='audit'||R0.kind==='tut'?R0.right:R0.kind==='fix'?R0.fixRight:R0.right;$('#rStreak').textContent=R0.bestStreak;$('#rCur').textContent='+'+R0.earned;
  /* the end of a block shows the whole block, not just its last round */
  if(bEnd&&bk){$('#rRight').textContent=bk.ok|0;$('#rStreak').textContent=bk.bs|0;$('#rCur').textContent='+'+(bk.earn|0)}
  $('#rCurL').textContent=cap(curName(k));
  $('#resNote').textContent=note;
  /* tricky spots found this round, with practice right here */
  const rs=$('#resSpots');rs.innerHTML='';const found=(bEnd&&bk&&bk.spots?bk.spots:Object.keys(R0.missed)).filter(id=>S[id]&&(!p.mist[id]||p.mist[id].ok<3));
  if(found.length&&R0.kind!=='fix'){rs.innerHTML='<h3>Tricky spots found</h3>';const box=document.createElement('div');box.className='spots';
    found.slice(0,4).forEach(id=>{const d=document.createElement('div');d.className='spot';d.innerHTML=`<span class="spot-name">${esc(conceptName(id))}</span><small>${esc((p.mist[id]&&p.mist[id].why)||S[id].tip)}</small>`;const b=document.createElement('button');b.type='button';b.className='btn btn-sm';b.textContent='Practice';b.onclick=()=>startFix(id);d.append(b);box.append(d)});rs.append(box)}
  /* placement results */
  const pl=$('#resPlaces');pl.innerHTML='';
  /* how each idea of a memory check did: after the check when it stops there, and at the end of the block for every check in it */
  const audIds=(bEnd&&bk?[...new Set((bk.seen||[]).concat(R0.kind==='audit'?R0.ids:[]))]:R0.kind==='audit'?R0.ids:[]).filter(id=>AUD[id]);
  if(audIds.length&&R0.kind!=='audit')pl.insertAdjacentHTML('beforeend','<h3>Memory check</h3>');
  audIds.forEach(id=>{const r=AUD[id],s=p.cs[id];pl.insertAdjacentHTML('beforeend',`<div class="place aud-${r}"><span class="st-ic">${r==='pass'?'✓':r==='shaky'?'~':'↻'}</span><span class="place-name">${esc(conceptName(id))}</span><small>${r==='pass'?`Still strong. Next check in ${s.iv} day${s.iv===1?'':'s'}.`:r==='shaky'?'A little wobbly. Checked again tomorrow.':'Needs a refresh. The trick: '+esc(S[id].tip)}</small></div>`)});
  if(R0.kind==='pre'&&p.pre&&p.pre.done){p.pre.order.forEach(sid=>{const st=CO.STR.find(s=>s.id===sid),x=p.pre.st[sid],start=st.core[x.start];pl.insertAdjacentHTML('beforeend',`<div class="place"><span class="st-ic">${st.icon}</span><span class="place-name">${st.name}</span><small>${start?'Starts at: '+esc(conceptName(start)):'Everything here up to '+ord(p.pre.grade+1)+' grade is mastered'}</small></div>`)})}
  const cur=CO.current(p),nb=$('#nextLessonBtn'),rb=$('#resBlock');
  if(R0.kind==='pre'){nb.hidden=!cur||!preDone(p);nb.textContent='Next concept';nb.onclick=()=>{Snd.click();startBlock()};
    $('#againBtn').hidden=preDone(p);$('#againBtn').textContent='Next block';rb.hidden=true}
  else{/* practice: one way forward, "Keep going", which asks the block what comes next */
    nb.hidden=bEnd||!bk;nb.textContent='Keep going';nb.onclick=()=>startBlock();
    $('#againBtn').hidden=bEnd||!(R0.kind==='fix'&&!(p.mist[R0.concept]&&p.mist[R0.concept].ok>=3))&&!(R0.kind==='test'&&!CO.isMastered(p,R0.skill));$('#againBtn').textContent=R0.kind==='fix'?'Practice again':'Try again';
    rb.hidden=!bk;if(bk)rb.innerHTML=bEnd?blockSummary(bk):`About ${probs(CO.blockLeft(bk))} left in today’s block.`}
  $('#hubBtn').textContent=bEnd?'Back to the map':'Map';$('#hubBtn').hidden=false;
  if(R0.kind==='tut'){nb.hidden=true;$('#againBtn').hidden=true;$('#hubBtn').textContent='Back to the map';rb.hidden=true}
  if(tutPending(p)&&R0.kind!=='tut'){const n=p.tut.items.length;nb.hidden=false;nb.textContent=`Go over my mistakes (${n})`;nb.onclick=()=>startTut();$('#againBtn').hidden=true;$('#hubBtn').hidden=true;
    $('#resNote').textContent=($('#resNote').textContent+' ').trimStart()+`First, let’s go over the ${n===1?'problem':n+' problems'} you missed, step by step, and try a few more like ${n===1?'it':'them'}.`}
  if(starsShown)for(let i=0;i<starsShown;i++)setTimeout(()=>Snd.star(i),300+i*250);
  if(!early)setTimeout(()=>fxConfetti(R0.masteredNow||(R0.kind==='pre'&&preDone(p))?160:70),250);Snd.win()}
let LAST=null;const AUD={};
/* the end of a block: what it did, in plain words */
function blockSummary(b){const mins=Math.max(1,Math.round(CO.blockMin(b))),g0=b.goal0||b.goal,L=[],plan=+b.bmin||20,took=CO.blockMin(b);
  L.push(`<div class="rb-h">Today’s block is done! ✓</div>`);
  L.push(`<div>${mins} minutes · ${b.n} problems · ${b.ok} right on the first try</div>`);
  if(b.mastered.length)L.push(`<div>Mastered: ${b.mastered.map(id=>esc(conceptName(id))).join(', ')}</div>`);
  if(b.refreshed.length)L.push(`<div>Mastered again: ${b.refreshed.map(id=>esc(conceptName(id))).join(', ')}</div>`);
  if(b.seen.length)L.push(`<div>Memory check: ${b.held|0} of ${b.seen.length} still strong${b.lapsed.length?', '+b.lapsed.length+' to refresh next time':''}</div>`);
  if(b.next)L.push(`<div>Next block: about ${probs(b.next)}${b.next<g0&&took>plan?' (a bit fewer: this one took longer than planned)':b.next>g0&&took<plan?' (a few more: you worked fast)':''}.</div>`);
  L.push('<div class="pv-soft">Take a break! Start another block from the map any time.</div>');return L.join('')}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
$('#againBtn').onclick=()=>{const L0=LAST;if(!L0)return openHub();if(L0.kind==='audit'||L0.kind==='warm')return startBlock();if(L0.kind==='learn')startLearn(L0.skill);else if(L0.kind==='test')startTest(L0.skill);else if(L0.kind==='review')startReview();else if(L0.kind==='fix')startFix(L0.concept);else startPre()};
$('#hubBtn').onclick=()=>{Snd.click();openHub()};

/* keyboard: digits, . / − space r, Backspace, Enter */
document.addEventListener('keydown',e=>{if(screen!=='play'||!RD||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'){e.preventDefault();if(!$('#nextQBtn').hidden)$('#nextQBtn').click();else if(!$('#checkBtn').hidden)$('#checkBtn').click();return}
  if(RD.phase!=='ask'||!KP)return;
  if(/^\d$/.test(e.key))kpPress(e.key);else if(e.key==='Backspace'){e.preventDefault();kpPress('⌫')}else if(e.key==='.'||e.key==='/'||e.key==='-'){e.preventDefault();kpPress(e.key)}else if(e.key===' '){e.preventDefault();kpPress(' ')}else if(e.key==='r'||e.key==='R')kpPress('r')});

/* ---------- times tables: 1 × 1 up to 10 × 10 ----------
   Yan, 12/5/2026: "Math world needs to have a multiplication mode for 1 x 1 up to 10 x 10". A drill of its own, outside
   the practice blocks: pick the tables (any of 1 to 10, or all), how many facts (10, 20 or 30), then type each answer.
   A fact is the same both ways round (7 × 8 is 8 × 7) and is kept in the save as "7x8", smaller number first: right
   first try (r), missed (w), right first try in a row (s), when (t) and how long the last right one took (ms). A fact is
   fast once 3 in a row are right first try, the last in 5 seconds or less. Facts that are not fast yet come up more.
   A miss shows the fact; she types the right answer to go on, and the fact comes back 3 facts later. */
let TT=null,TT_PICK=null;const TT_FAST=5000,TT_NS=[10,20,30],TT_W={new:3,tricky:6,learn:3,fast:1};
function ttData(p){if(!p.tt)p.tt={f:{},h:[]};return p.tt}
/* A drill is saved when it ends or is left, and at most every 20 seconds while it runs. A fact every 2 or 3 seconds would
   otherwise send the whole save each time, and a quarter of an hour of drilling would push every older copy out of the
   save service's history (it keeps the last 300 saves of each kid for recovery). Found in testing, 12/5/2026. */
let TT_SAVED=0;
function ttSave(force){if(!force&&Date.now()-TT_SAVED<20000){if(TT)TT.unsaved=true;return}TT_SAVED=Date.now();if(TT)TT.unsaved=false;persist()}
{const leave=()=>{if(TT&&TT.unsaved){ttSave(true);Net.retry()}};document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});window.addEventListener('pagehide',leave)}
const ttKey=(a,b)=>Math.min(a,b)+'x'+Math.max(a,b);
function ttState(e){if(!e||!((e.r|0)+(e.w|0)))return 'new';if(e.s>=3&&e.ms>0&&e.ms<=TT_FAST)return 'fast';return e.s>=1?'learn':'tricky'}
function ttCounts(p){const f=(p&&p.tt&&p.tt.f)||{},c={fast:0,learn:0,tricky:0,new:0};for(let a=1;a<=10;a++)for(let b=a;b<=10;b++)c[ttState(f[a+'x'+b])]++;return c}
function ttFastCount(p){return ttCounts(p).fast}
function ttTabsName(t){if(t.length===10)return 'All tables, 1 to 10';if(t.length===1)return `The ${t[0]} table`;return `The ${t.slice(0,-1).join(', ')} and ${t[t.length-1]} tables`}
const ttClockText=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* the 10 × 10 chart, each fact colored by how well it is known (both ways round get the same color) */
function ttGridHTML(p){const f=(p.tt&&p.tt.f)||{},c=ttCounts(p);let h='<div class="tt-grid" role="img" aria-label="Times table chart: '+c.fast+' of 55 facts fast"><span class="h">×</span>';
  for(let b=1;b<=10;b++)h+=`<span class="h">${b}</span>`;
  for(let a=1;a<=10;a++){h+=`<span class="h">${a}</span>`;for(let b=1;b<=10;b++){const s=ttState(f[ttKey(a,b)]);h+=`<span class="${s==='new'?'':s}">${a*b}</span>`}}
  return h+`</div><div class="tt-key"><span><i class="fast"></i>Fast ${c.fast}</span><span><i class="learn"></i>Learning ${c.learn}</span><span><i class="tricky"></i>Tricky ${c.tricky}</span><span><i></i>Not yet ${c.new}</span></div>`}
function openTT(){Snd.init();Snd.click();RD=null;CARRY=null;const p=P(),h=(p.tt&&p.tt.h)||[],last=h[h.length-1],lf=h.filter(x=>x.kind!=='pyr').pop(),lp=h.filter(x=>x.kind==='pyr').pop();
  if(!TT_PICK||TT_PICK.kid!==player){const tabs=last&&last.tabs.filter(x=>x>=1&&x<=10);TT_PICK={kid:player,tabs:new Set(tabs&&tabs.length?tabs:[1,2,3,4,5,6,7,8,9,10]),n:lf&&TT_NS.includes(lf.n)?lf.n:20,
    mode:last&&last.kind==='pyr'?'pyr':'facts',pk:lp&&lp.pk==='mix'?'mix':'up',pn:lp&&TT_PN.includes(lp.n)?lp.n:5}}
  show('tt');applyWorld(lookOf(player),sceneLevel(p));ttPick()}
function ttPane(id){['ttPickPane','ttPlayPane','ttDonePane'].forEach(x=>$('#'+x).hidden=x!==id);window.scrollTo(0,0)}
function ttPick(){if(TT){clearTimeout(TT.autoT);if(TT.unsaved)ttSave(true)}TT=null;KP=null;document.querySelectorAll('.kp').forEach(k=>k.remove());ttPane('ttPickPane');const p=P(),S0=TT_PICK.tabs,all=S0.size===10;
  const tb=$('#ttTabs');tb.innerHTML='';
  const tab=(label,on,fn,cls)=>{const b=document.createElement('button');b.type='button';b.className='tt-tab'+(cls?' '+cls:'');b.textContent=label;b.setAttribute('aria-pressed',String(on));b.onclick=()=>{Snd.click();fn();ttPick()};tb.append(b)};
  tab('All',all,()=>{TT_PICK.tabs=new Set(all?[]:[1,2,3,4,5,6,7,8,9,10])},'all');
  /* with every table on, tapping a number picks just that table (it used to turn that one off, and tapping it again
     turned all 10 back on: Yan, 12/6/2026 "'all' gets checked every time you select a number") */
  for(let i=1;i<=10;i++)tab(String(i),!all&&S0.has(i),()=>{if(all)TT_PICK.tabs=new Set([i]);else if(S0.has(i))S0.delete(i);else S0.add(i)});
  const seg=(box,list,cur,label,set)=>{box.innerHTML='';list.forEach(v=>{const b=document.createElement('button');b.type='button';b.className='tt-n';b.textContent=label(v);b.setAttribute('aria-pressed',String(cur===v));b.onclick=()=>{Snd.click();set(v);ttPick()};box.append(b)})};
  const pyr=TT_PICK.mode==='pyr';
  seg($('#ttModes'),['facts','pyr'],TT_PICK.mode,v=>v==='pyr'?'Pyramids':'Facts',v=>{TT_PICK.mode=v});
  $('#ttPyrOpts').hidden=!pyr;seg($('#ttPks'),['up','mix'],TT_PICK.pk,v=>PYR_KIND[v],v=>{TT_PICK.pk=v});
  $('#ttPyrHow').textContent=TT_PICK.pk==='mix'?'Each brick is the two bricks under it multiplied. Some bricks are given anywhere, so some are found by dividing: which number times 4 makes 20?':'Each brick is the two bricks under it multiplied. The bottom row is given: fill in the bricks up to the top.';
  $('#ttNsH').textContent=pyr?'How many pyramids?':'How many facts?';
  if(pyr)seg($('#ttNs'),TT_PN,TT_PICK.pn,n=>n+' pyramids',n=>{TT_PICK.pn=n});else seg($('#ttNs'),TT_NS,TT_PICK.n,n=>n+' facts',n=>{TT_PICK.n=n});
  const tabs=[...S0].sort((a,b)=>a-b),go=$('#ttGo');go.disabled=!tabs.length;go.textContent=!tabs.length?'Pick a table first':pyr?`Start: ${TT_PICK.pn} pyramids · ${PYR_KIND[TT_PICK.pk].toLowerCase()} · ${ttTabsName(tabs).replace(/^The /,'the ')}`:`Start: ${TT_PICK.n} facts · ${ttTabsName(tabs).replace(/^The /,'the ')}`;
  const c=ttCounts(p);$('#ttSum').textContent=c.fast===55?'All 55 facts are fast. Amazing!':`${c.fast} of 55 facts are fast. A fact is fast after 3 right in a row, the last in 5 seconds or less. 7 × 8 and 8 × 7 are the same fact.`;
  $('#ttGrid').innerHTML=ttGridHTML(p)}
function ttStart(){const tabs=[...TT_PICK.tabs].sort((a,b)=>a-b);if(!tabs.length)return;Snd.init();Snd.click();if(TT_PICK.mode==='pyr')return pyrStart(tabs);$('#ttPlayPane').classList.remove('pyr');const pool={};
  for(const a of tabs)for(let b=1;b<=10;b++){const k=ttKey(a,b);if(!pool[k])pool[k]={k,a:Math.min(a,b),b:Math.max(a,b)}}
  TT={tabs,n:TT_PICK.n,pool:Object.values(pool),done:0,right:0,streak:0,miss:{},again:[],recent:[],t0:Date.now(),cur:null,phase:'ask'};ttPane('ttPlayPane');ttNext()}
function ttPickFact(){const f=ttData(P()).f,L=TT.pool.length>5?TT.pool.filter(x=>!TT.recent.includes(x.k)):TT.pool;return pickWeighted(L,x=>TT_W[ttState(f[x.k])])}
function ttNext(){if(!TT||screen!=='tt')return;disarm();clearTimeout(TT.autoT);let it=null;const ai=TT.again.findIndex(x=>x.at<=TT.done||TT.done>=TT.n);
  if(ai>=0)it=TT.again.splice(ai,1)[0];else if(TT.done<TT.n){const x=ttPickFact(),sw=Math.random()<.5;it={k:x.k,a:sw?x.b:x.a,b:sw?x.a:x.b,rep:0,again:false}}else{ttFinish();return}
  TT.recent.push(it.k);if(TT.recent.length>4)TT.recent.shift();TT.cur=Object.assign(it,{tries:0,t:Date.now()});TT.phase='ask';
  $('#ttQ').innerHTML=(it.again?'<span class="again">One more time</span>':'')+`${it.a} × ${it.b} =`;
  $('#ttProg').textContent=`${Math.min(TT.done+1,TT.n)} of ${TT.n}`;$('#ttBar').style.width=(TT.done/TT.n*100)+'%';
  $('#ttFb').hidden=true;$('#ttCheck').hidden=false;buildKeypad($('#ttAns'),{type:'num',ans:it.a*it.b});ttTick()}
function ttFb(cls,html){const f=$('#ttFb');f.hidden=false;f.className='feedback '+cls;f.innerHTML='<div>'+html+'</div>'}
function ttCheck(){if(!TT||TT.phase!=='ask'||!KP||screen!=='tt')return;if(TT.kind==='pyr')return pyrCheck();const raw=KP.raw;if(!/^\d+$/.test(raw)){toast('Type your answer first.');return}
  if(!armed('ttCheck','Tap again to check',TT.cur))return;
  const it=TT.cur,ans=it.a*it.b,f=ttData(P()).f,e=f[it.k]||(f[it.k]={r:0,w:0,s:0,t:0,ms:0}),ms=Date.now()-it.t;
  if(+raw===ans){TT.phase='done';$('#ttCheck').hidden=true;
    if(!it.tries){e.r++;e.s++;e.ms=ms;e.t=Date.now();if(!it.again)TT.right++;TT.streak++;Snd.right(Math.max(1,Math.min(TT.streak,8)));markAnswer(true);fxStars(kpBox(),ms<=TT_FAST?24:12);
      ttFb('good',ms<=TT_FAST?pickOne(['Fast!','Quick!','Zoom!','Speedy!']):'Right!')}
    else{Snd.right(1);markAnswer(true);ttFb('good',`That’s it: ${it.a} × ${it.b} = ${ans}.${it.rep<2?' It comes back soon.':''}`)}
    if(!it.again)TT.done++;$('#ttBar').style.width=(TT.done/TT.n*100)+'%';ttSave();
    TT.autoT=setTimeout(()=>{if(TT&&TT.cur===it&&screen==='tt')ttNext()},it.tries?1400:600);return}
  it.tries++;TT.streak=0;Snd.wrong();markAnswer(false);
  if(it.tries===1){e.w++;e.s=0;e.t=Date.now();TT.miss[it.k]=(TT.miss[it.k]|0)+1;if(it.rep<2)TT.again.push({k:it.k,a:it.a,b:it.b,rep:it.rep+1,again:true,at:TT.done+3});ttSave()}
  ttFb('bad',`${it.a} × ${it.b} = <b>${ans}</b>. Type ${ans} to go on.`);KP.raw='';kpRender()}
function ttFinish(){const p=P(),d=ttData(p),now=Date.now(),ms=now-TT.t0,R=TT;R.phase='end';KP=null;
  $('#ttRightL').textContent='Right first try';$('#ttEachL').textContent='Seconds a fact';
  const same=d.h.filter(x=>x.kind!=='pyr'&&x.n===R.n&&String(x.tabs)===String(R.tabs)&&x.ok===x.n).map(x=>x.ms),perfect=R.right===R.n,best=perfect&&same.length&&ms<Math.min(...same);
  d.h.push({t:now,tabs:R.tabs,n:R.n,ok:R.right,ms});d.h=d.h.slice(-30);ttSave(true);ttPane('ttDonePane');
  $('#ttResTitle').textContent=perfect?'Perfect!':R.right>=R.n*.8?'Great work!':'Good practice!';$('#ttResSub').textContent=`${ttTabsName(R.tabs)} · ${R.n} facts`;
  $('#ttRight').textContent=`${R.right} of ${R.n}`;$('#ttTime').textContent=ttClockText(ms);$('#ttEach').textContent=(ms/1000/R.n).toFixed(1);
  const c=ttCounts(p);$('#ttResNote').textContent=(best?'New best time! ':'')+`${c.fast} of 55 facts are fast${c.learn?`, ${c.learn} more on the way`:''}.`+(Object.keys(R.miss).length?' Practice these:':'');
  $('#ttMissed').innerHTML=Object.keys(R.miss).map(k=>{const [a,b]=k.split('x').map(Number);return `<span>${a} × ${b} = ${a*b}</span>`}).join('');
  Snd.win();if(perfect)setTimeout(()=>fxConfetti(best?140:90),200)}
function ttTick(){const c=$('#ttClock');if(c&&TT&&TT.phase!=='end')c.textContent=ttClockText(Date.now()-TT.t0)}
setInterval(()=>{if(screen==='tt'&&TT)ttTick()},1000);
$('#ttGo').onclick=()=>ttStart();$('#ttCheck').onclick=()=>ttCheck();
$('#ttStop').onclick=()=>{Snd.click();ttPick()};$('#ttBack').onclick=()=>{Snd.click();openHub()};
$('#ttAgain').onclick=()=>ttStart();$('#ttChange').onclick=()=>{Snd.click();ttPick()};$('#ttMap').onclick=()=>{Snd.click();openHub()};
document.addEventListener('keydown',e=>{if(screen!=='tt'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'){e.preventDefault();if(TT&&TT.phase==='ask')ttCheck();else if(TT&&TT.phase==='done'&&TT.kind!=='pyr')ttNext();else if(!TT&&!$('#ttPickPane').hidden)ttStart();return}
  if(!TT||TT.phase!=='ask'||!KP)return;if(/^\d$/.test(e.key))kpPress(e.key);else if(e.key==='Backspace'){e.preventDefault();kpPress('⌫')}});
/* ---------- multiplication pyramids ----------
   Yan, 12/5/2026: "Make multiplication mode that also has a mode to have kids fill in the multiplication pyramid".
   Three rows of bricks; each brick is the two bricks under it multiplied. Bricks are numbered 0 1 2 (bottom), 3 4
   (middle), 5 (top). The middle bricks are at most 10, so every step is a fact up to 10 × 10. Pyramids whose steps use
   the picked tables (and not × 1) come up most. "Build up" gives the bottom row; "Missing bricks" gives 3 bricks
   anywhere, at least one found by dividing (which number times 4 makes 20?). Typing goes straight into the lit brick;
   the bricks it comes from are outlined. Any brick that can be worked out can be tapped. A miss says how to find it;
   a second miss shows the answer to type. Each brick counts for its fact in the times-table chart. */
const TT_PN=[3,5,8],PYR_KIND={up:'Build up',mix:'Missing bricks'},PYR_R=[[3,0,1],[4,1,2],[5,3,4]],PYR_ROWS=[[5],[3,4],[0,1,2]];
function pyrMake(tabs,kind,prev){const T=new Set(tabs),L=[];
  for(let b=1;b<=10;b++)for(let a=1;a*b<=10;a++)for(let c=1;b*c<=10;c++){const m1=a*b,m2=b*c,F=[[a,b],[b,c],[m1,m2]];
    const use=F.filter(([x,y])=>x>1&&y>1&&(T.has(x)||T.has(y))).length,any=F.some(([x,y])=>T.has(x)||T.has(y)),ones=[a,b,c].filter(x=>x===1).length;
    if(prev&&String(prev)===String([a,b,c]))continue;L.push({v:[a,b,c,m1,m2,m1*m2],w:(use*use*4+(any?1:0.05))/(1+ones)})}
  const v=pickWeighted(L,x=>x.w).v;let given=[0,1,2];
  if(kind==='mix'){const subs=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++){const g=[i,j,k],r=pyrSolve(g);if(r.ok&&r.div>0)subs.push(g)}given=pickOne(subs)}
  return {v,given:new Set(given),known:new Set(given),sel:-1,tries:0,t:Date.now()}}
/* can the whole pyramid be worked out from these bricks, and how many bricks need dividing */
function pyrSolve(g){const K=new Set(g);let div=0,ch=true;while(ch){ch=false;for(const [p,l,r] of PYR_R){
  if(!K.has(p)&&K.has(l)&&K.has(r)){K.add(p);ch=true}else if(K.has(p)&&K.has(l)&&!K.has(r)){K.add(r);div++;ch=true}else if(K.has(p)&&K.has(r)&&!K.has(l)){K.add(l);div++;ch=true}}}
  return {ok:K.size===6,div}}
/* how brick i can be found now: multiply the two under it, or divide the one above by its neighbor */
function pyrHow(Y,i){if(i<0||Y.known.has(i))return null;const K=Y.known,v=Y.v;
  for(const [p,l,r] of PYR_R)if(p===i&&K.has(l)&&K.has(r))return {op:'mul',use:[l,r],a:v[l],b:v[r],k:ttKey(v[l],v[r])};
  for(const [p,l,r] of PYR_R){if(l===i&&K.has(p)&&K.has(r))return {op:'div',use:[p,r],top:v[p],s:v[r],left:true,k:ttKey(v[r],v[i])};
    if(r===i&&K.has(p)&&K.has(l))return {op:'div',use:[p,l],top:v[p],s:v[l],left:false,k:ttKey(v[l],v[i])}}
  return null}
function pyrNextSel(Y){for(const i of [0,1,2,3,4,5])if(pyrHow(Y,i))return i;return -1}
function pyrStart(tabs){TT={kind:'pyr',tabs,pk:TT_PICK.pk,n:TT_PICK.pn,i:0,done:0,right:0,bricks:0,streak:0,miss:{},t0:Date.now(),phase:'ask'};
  $('#ttPlayPane').classList.add('pyr');ttPane('ttPlayPane');pyrNew()}
function pyrNew(){if(!TT||screen!=='tt')return;clearTimeout(TT.autoT);if(TT.i>=TT.n){pyrFinish();return}
  const Y=TT.pyr=pyrMake(TT.tabs,TT.pk,TT.pyr&&TT.pyr.v.slice(0,3));TT.bricks+=6-Y.given.size;TT.phase='ask';$('#ttFb').hidden=true;$('#ttCheck').hidden=false;
  buildKeypad($('#ttAns'),{type:'num',ans:0});pyrSel(pyrNextSel(Y),true)}
function pyrSel(i,quiet){const Y=TT&&TT.pyr;if(!Y||TT.phase!=='ask')return;if(!pyrHow(Y,i)){if(!quiet)toast('Fill in a brick next to it first.');return}
  if(!quiet&&i!==Y.sel)Snd.click();if(i!==Y.sel){disarm();Y.sel=i;Y.tries=0;Y.t=Date.now();$('#ttFb').hidden=true}pyrDraw()}
function pyrDraw(){const Y=TT.pyr,how=pyrHow(Y,Y.sel),use=how?how.use:[];
  $('#ttQ').innerHTML=`<div class="pyr" role="group" aria-label="Multiplication pyramid">${PYR_ROWS.map(r=>`<div class="pyr-row">${r.map(i=>{const k=Y.known.has(i);
    return `<button type="button" class="tt-brick${Y.given.has(i)?' given':k?' filled':' empty'}${i===Y.sel?' sel':''}${use.includes(i)?' rel':''}" data-i="${i}"${k?' tabindex="-1"':''} aria-label="${k?Y.v[i]:'empty brick'}">${k?Y.v[i]:''}</button>`}).join('')}</div>`).join('')}</div>`+
    `<div class="pyr-note">${how?how.op==='mul'?'Multiply the two outlined bricks under it.':'Which number times the outlined brick makes the one above?':''}</div>`;
  $('#ttQ').querySelectorAll('.tt-brick.empty').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();pyrSel(+b.dataset.i)}));
  const bx=$('#ttQ').querySelector('.tt-brick.sel');if(KP&&bx){KP.raw='';KP.box=bx;kpRender()}
  const tot=TT.n,frac=(TT.i+Y.known.size/6)/tot;$('#ttProg').textContent=`Pyramid ${Math.min(TT.i+1,tot)} of ${tot}`;$('#ttBar').style.width=(frac*100)+'%';ttTick()}
function pyrCheck(){const Y=TT.pyr,i=Y.sel,how=pyrHow(Y,i),raw=KP.raw;if(!how)return;if(!/^\d+$/.test(raw)){toast('Type your answer first.');return}
  if(!armed('ttCheck','Tap again to check',Y))return;
  const ans=Y.v[i],f=ttData(P()).f,e=f[how.k]||(f[how.k]={r:0,w:0,s:0,t:0,ms:0}),ms=Date.now()-Y.t;
  if(+raw===ans){TT.phase='done';
    if(!Y.tries){e.r++;e.s++;e.ms=ms;e.t=Date.now();TT.right++;TT.streak++;Snd.right(Math.max(1,Math.min(TT.streak,8)));fxStars(kpBox(),14)}else Snd.right(1);
    markAnswer(true);Y.known.add(i);TT.done++;ttSave();
    if(Y.known.size===6){TT.i++;$('#ttCheck').hidden=true;ttFb('good',pickOne(['Pyramid done!','You built it!','All the way to the top!']));$('#ttBar').style.width=(TT.i/TT.n*100)+'%';
      setTimeout(()=>fxConfetti(40),150);TT.autoT=setTimeout(()=>{if(TT&&TT.pyr===Y&&screen==='tt')pyrNew()},1500)}
    else TT.autoT=setTimeout(()=>{if(TT&&TT.pyr===Y&&screen==='tt'){TT.phase='ask';$('#ttFb').hidden=true;Y.sel=-1;pyrSel(pyrNextSel(Y),true)}},Y.tries?900:450);
    return}
  Y.tries++;TT.streak=0;Snd.wrong();markAnswer(false);{const nt=$('#ttQ .pyr-note');if(nt)nt.style.display='none'}
  if(Y.tries===1){e.w++;e.s=0;e.t=Date.now();TT.miss[how.k]=(TT.miss[how.k]|0)+1;ttSave();
    ttFb('bad',how.op==='mul'?`Not quite. Multiply the two bricks under it: ${how.a} × ${how.b}.`:`Not quite. Which number times ${how.s} makes ${how.top}? ${how.left?`? × ${how.s}`:`${how.s} × ?`} = ${how.top}`)}
  else ttFb('bad',how.op==='mul'?`${how.a} × ${how.b} = <b>${ans}</b>. Type ${ans} to go on.`:`${how.left?`${ans} × ${how.s}`:`${how.s} × ${ans}`} = ${how.top}. Type <b>${ans}</b> to go on.`);
  KP.raw='';kpRender()}
function pyrFinish(){const p=P(),d=ttData(p),now=Date.now(),ms=now-TT.t0,R=TT;R.phase='end';KP=null;
  const same=d.h.filter(x=>x.kind==='pyr'&&x.pk===R.pk&&x.n===R.n&&String(x.tabs)===String(R.tabs)&&x.ok===x.bricks).map(x=>x.ms),perfect=R.right===R.bricks,best=perfect&&same.length&&ms<Math.min(...same);
  d.h.push({t:now,kind:'pyr',pk:R.pk,tabs:R.tabs,n:R.n,ok:R.right,bricks:R.bricks,ms});d.h=d.h.slice(-30);ttSave(true);ttPane('ttDonePane');
  $('#ttResTitle').textContent=perfect?'Perfect pyramids!':R.right>=R.bricks*.8?'Great building!':'Good practice!';$('#ttResSub').textContent=`${R.n} pyramids · ${PYR_KIND[R.pk].toLowerCase()} · ${ttTabsName(R.tabs).replace(/^The /,'the ')}`;
  $('#ttRightL').textContent='Bricks right first try';$('#ttEachL').textContent='Seconds a pyramid';
  $('#ttRight').textContent=`${R.right} of ${R.bricks}`;$('#ttTime').textContent=ttClockText(ms);$('#ttEach').textContent=Math.round(ms/1000/R.n);
  const c=ttCounts(p);$('#ttResNote').textContent=(best?'New best time! ':'')+`${c.fast} of 55 facts are fast${c.learn?`, ${c.learn} more on the way`:''}.`+(Object.keys(R.miss).length?' Practice these:':'');
  $('#ttMissed').innerHTML=Object.keys(R.miss).map(k=>{const [a,b]=k.split('x').map(Number);return `<span>${a} × ${b} = ${a*b}</span>`}).join('');
  Snd.win();if(perfect)setTimeout(()=>fxConfetti(best?140:90),200)}
/* the parent view: the chart and the last drills */
function ttCard(k,p){const H=((p.tt&&p.tt.h)||[]).slice(-5).reverse();if(!H.length&&!ttCounts(p).fast)return '';
  return `<div class="card pv-card"><h3>Times tables</h3><p class="pv-p">${esc(k.name)}'s 1 × 1 to 10 × 10 facts. A fact is fast after 3 right first try in a row, the last in 5 seconds or less.</p>${ttGridHTML(p)}
    ${H.length?`<p class="pv-p" style="margin-top:10px"><b>Last drills</b></p><ul class="pv-p">${H.map(x=>`<li>${dShort(x.t)}: ${x.kind==='pyr'?`${x.n} pyramids (${PYR_KIND[x.pk]||PYR_KIND.up}), ${esc(ttTabsName(x.tabs).replace(/^The /,'the '))}, ${x.ok} of ${x.bricks} bricks right first try`:`${esc(ttTabsName(x.tabs))}, ${x.ok} of ${x.n} right first try`} in ${ttClockText(x.ms)}</li>`).join('')}</ul>`:''}</div>`}

/* ---------- long division, step by step ----------
   Yan, 12/5/2026: "Make a mode to teach long division. It should do a continuous step-by-step long division problem
   that scrolls down as the kids work. It should really hold their hand a lot in the beginning and then progressively
   give fewer clues as they master the steps. If they get confused, it should revert back to the handholding. Make
   several levels of handholding." and "Explain using diagrams and arrows when possible". Interview answers: 1-digit
   divisors, then 2-digit; one small question per step; one help level for the whole problem; its own button on the map.

   The problem is written the way it is on paper and grows down the page as she works: Divide (the digit on top),
   Multiply (written under), Subtract, Bring down, and round again, then the answer with its remainder and a check by
   multiplying. The divisor, the number and the answer so far stay pinned at the top while the work scrolls under them,
   and typing goes straight into the lit place on the paper. The top bar names the problem the way she knows it
   ("75 ÷ 4"), so the bracket reads as a division from the first step. Four help levels for the whole problem:
     1 Lots of help: the question in words (the first Divide says where to begin), a picture (hops of the divisor on
       a number line for Divide, each hop that fits with its number; groups, or an area model for a 2-digit divisor,
       for Multiply; counting up in numbered hops on an open number line for Subtract), arrows on the
       paper (from the digit on top and the divisor to the product; from the next digit down to its place), the
       numbers being used lit up, labels on the answer and the remainder, and the step names.
     2 Some help: the question in words, the numbers being used lit up, and the step names.
     3 A little help: the step names and the lit place to type.
     4 On your own: the place to type and nothing else.
   A problem with no mistakes moves the help down one level. A miss moves it up one level at once and explains with a
   picture of her own answer ("4 hops of 4 reach 16, past 15"); a second miss in a row goes back to level 1 and works
   the step out to copy. While that box is up the general hint steps aside, so there is one thing to read, and the
   lines the step works with stay on the screen (ldScroll; Yan, 12/8/2026: "see if there's any way to make it more
   clear"). The Help button moves it up one level too (at level 1 it works the step out), and a step left
   alone for 40 seconds makes Help pulse. Two problems in a row with no mistakes on her own move her on to the next
   kind of problem, which starts with some help again (lots for the first 2-digit divisors). Saved as p.ld: un (kinds
   unlocked), lv (help level), cs (problems in a row on her own with no mistakes), h (the last 30 sessions) and t (when
   it changed; the newer copy wins across devices). */
const LD_LV=['','Lots of help','Some help','A little help','On your own'],LD_N=4,LD_OPS={D:['Divide','÷'],M:['Multiply','×'],S:['Subtract','−'],B:['Bring down','↓']};
const ldRi=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),ldNum=n=>Number(n).toLocaleString('en-US');
const ldQDigits=(N,v)=>ldPlan(N,v).steps.filter(s=>s.op==='D').map(s=>s.ans);
const LD_ST=[
  {t:'Two-digit numbers',d:'84 ÷ 4: each step comes out even.',lv0:1,g(){const L=[];for(let v=2;v<=4;v++)for(let a=1;a*v<=9;a++)for(let b=1;b*v<=9;b++)L.push([(a*10+b)*v,v]);return L[ldRi(0,L.length-1)]}},
  {t:'Carry the leftover down',d:'72 ÷ 3: something is left after the first step, and it goes with the next digit.',lv0:2,g(){const v=ldRi(2,8),N=ldRi(10,99);return Math.floor(N/10)>=v&&N%v===0&&Math.floor(N/10)%v!==0?[N,v]:null}},
  {t:'A remainder at the end',d:'75 ÷ 4 = 18 r 3: what is left at the end is the remainder.',lv0:2,g(){const v=ldRi(2,9),N=ldRi(10,99);return Math.floor(N/10)>=v&&N%v!==0?[N,v]:null}},
  {t:'Start with two digits',d:'157 ÷ 4: 4 doesn’t fit in 1, so start with 15.',lv0:2,g(){const v=ldRi(3,9),N=ldRi(100,999);return Math.floor(N/100)<v&&!ldQDigits(N,v).includes(0)?[N,v]:null}},
  {t:'Three-digit numbers',d:'745 ÷ 3: three times round.',lv0:2,g(){const v=ldRi(2,9),N=ldRi(100,999);return Math.floor(N/100)>=v&&!ldQDigits(N,v).includes(0)?[N,v]:null}},
  {t:'Zeros in the answer',d:'612 ÷ 6 = 102: when it doesn’t fit, write 0 on top and keep going.',lv0:2,g(){const v=ldRi(2,9),N=ldRi(100,9999);return ldQDigits(N,v).includes(0)?[N,v]:null}},
  {t:'Four-digit numbers',d:'5,382 ÷ 7: the same steps, more times round.',lv0:2,g(){return [ldRi(1000,9999),ldRi(3,9)]}},
  {t:'Two-digit divisors: first steps',d:'364 ÷ 14: hop by 14s to see how many fit.',lv0:1,g(){const v=ldRi(11,25),N=ldRi(100,999);return N>=10*v&&!ldQDigits(N,v).includes(0)?[N,v]:null}},
  {t:'Two-digit divisors',d:'2,915 ÷ 37: round 37 to 40 to guess, then check.',lv0:2,g(){const v=ldRi(12,99),N=ldRi(200,9999);return N>=10*v?[N,v]:null}}];
/* the last 8 problems (this session and the one before) are not given again (Yan, 12/6/2026: the same few problems
   came round in kind 1) */
let LD_SEEN=[];
function ldMake(st,prev,seen){seen=seen||new Set();for(let i=0;i<4000;i++){const x=LD_ST[st].g();if(x&&x[0]!==prev&&(i>3000||!seen.has(x[0]+':'+x[1])))return {N:x[0],v:x[1]}}return {N:84,v:4}}
/* the paper layout: row 1 is the answer on top, row 2 the divisor and the number, then one row per written line.
   Columns are the number's digits (0 is the first); -1 is the place in front of them, for a minus sign. */
function ldPlan(N,v){const D=String(N).split('').map(Number),n=D.length;let k=1,cur=D[0];while(cur<v&&k<n){cur=cur*10+D[k];k++}
  let pos=k-1,row=2,curRow=2,curC0=0;const S=[];
  for(;;){const qd=Math.floor(cur/v),prod=qd*v,diff=cur-prod,first=!S.length;
    S.push({op:'D',cur,curRow,curC0,pos,ans:qd,row:1,c0:pos,c1:pos,first,k});
    const pr=++row;S.push({op:'M',cur,qd,pos,ans:prod,row:pr,c0:pos-String(prod).length+1,c1:pos,curRow,curC0});
    const dr=++row;S.push({op:'S',cur,prod,pos,ans:diff,row:dr,c0:pos-String(diff).length+1,c1:pos,prodRow:pr,curRow,curC0});
    if(pos<n-1){S.push({op:'B',pos:pos+1,ans:D[pos+1],row:dr,c0:pos+1,c1:pos+1,diff});curRow=dr;curC0=pos-String(diff).length+1;cur=diff*10+D[pos+1];pos++}
    else{S.push({op:'A',q:Math.floor(N/v),r:diff,row:dr,c0:pos-String(diff).length+1,c1:pos});break}}
  return {N,v,D,n,k,steps:S,rows:row}}
function ldClean(o){if(!o||typeof o!=='object'||Array.isArray(o))return null;const num=v=>typeof v==='number'&&isFinite(v)?v:0;
  /* each session: when, which kind, problems, problems with no mistakes, time, misses by step, help level before and after */
  const h=(Array.isArray(o.h)?o.h:[]).filter(x=>x&&typeof x==='object'&&num(x.t)>0).map(x=>{const m={};for(const k of ['D','M','S','B','A'])m[k]=Math.max(0,num(x.miss&&x.miss[k])|0);
    return {t:num(x.t),st:clamp(num(x.st)|0,0,LD_ST.length-1),n:Math.max(0,num(x.n)|0),clean:Math.max(0,num(x.clean)|0),ms:Math.max(0,num(x.ms)),miss:m,lv0:clamp(num(x.lv0)|0||1,1,4),lv1:clamp(num(x.lv1)|0||1,1,4)}}).slice(-30);
  return {t:num(o.t),un:clamp(num(o.un)|0,0,LD_ST.length-1),lv:clamp(num(o.lv)|0||1,1,4),cs:Math.max(0,num(o.cs)|0),h}}
function ldData(p){if(!p.ld)p.ld={t:0,un:0,lv:1,cs:0,h:[]};return p.ld}
let LD=null,LD_PICK=null;
/* ---- pictures: arrowheads, hops on a number line, groups, the area model, counting up, the four steps ---- */
function LDH(x,y,a,cls){const L=7,w=.5,f=n=>n.toFixed(1);return `<path class="hd${cls?' '+cls:''}" d="M${f(x)},${f(y)}L${f(x-L*Math.cos(a-w))},${f(y-L*Math.sin(a-w))}L${f(x-L*Math.cos(a+w))},${f(y-L*Math.sin(a+w))}Z"/>`}
const ldHopH=(xa,xb)=>Math.min(20,(xb-xa)*.55+4);
function ldHop(xa,xb,yL,cls){const mid=(xa+xb)/2,h=ldHopH(xa,xb);return `<path class="hop ${cls}" d="M${xa.toFixed(1)},${yL-1} Q${mid.toFixed(1)},${(yL-2*h).toFixed(1)} ${(xb-1).toFixed(1)},${yL-2}"/>`+LDH(xb,yL-1,Math.atan2(2*h,xb-mid),cls)}
/* Divide: hops of the divisor from 0, green while they land on the number or before it, red past it. With g (her
   answer) it draws her hops instead, and a dashed hop when another one would still fit. Each hop that fits carries
   its number (with g, every hop of hers does), so nobody counts arcs: the last number is how many (12/8/2026; a
   number that would sit on the flag's line moves beside it). */
function ldFitDia(cur,v,g){const fit=Math.floor(cur/v),m=g==null?fit+1:g,ghost=g!=null&&g*v<cur&&cur-g*v>=v,end=Math.max(cur,m*v,ghost?(g+1)*v:0,1);
  const W=320,H=78,x0=16,x1=W-16,yL=52,X=val=>x0+(x1-x0)*val/end,xf=X(cur);let s=`<line class="ax" x1="${x0}" y1="${yL}" x2="${x1}" y2="${yL}"/>`;
  const T=new Set([0]);for(let i=1;i<=m;i++)T.add(i*v);if(ghost)T.add((g+1)*v);
  T.forEach(t=>{const x=X(t).toFixed(1);s+=`<line class="ax" x1="${x}" y1="${yL-4}" x2="${x}" y2="${yL+4}"/><text class="tk" x="${x}" y="${yL+17}">${t}</text>`});
  for(let i=0;i<m;i++){const xa=X(i*v),xb=X((i+1)*v),ok=(i+1)*v<=cur;s+=ldHop(xa,xb,yL,ok?'ok':'over');
    if(ok||g!=null){let x=(xa+xb)/2;if(Math.abs(x-xf)<9)x=xf+(x<xf?-9:9);s+=`<text class="hn${ok?'':' over'}" x="${x.toFixed(1)}" y="${(yL-ldHopH(xa,xb)-5).toFixed(1)}">${i+1}</text>`}}
  if(ghost)s+=ldHop(X(g*v),X((g+1)*v),yL,'ghost');
  const xc=xf.toFixed(1);s+=`<line class="flag" x1="${xc}" y1="14" x2="${xc}" y2="${yL+5}"/><text class="fl" x="${xc}" y="11">${cur}</text>`;
  return `<svg class="ld-dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hops of ${v} on a number line, and ${cur}">${s}</svg>`}
/* Multiply: that many groups of the divisor with the running total under each but the last; for a 2-digit divisor, an
   area model split into tens and ones */
function ldMulDia(a,v){if(!a)return '';let s='';
  if(v<10){const rows=Math.ceil(v/2),gw=26,sp=8,W=Math.max(120,a*gw+14),H=rows*sp+30;
    for(let i=0;i<a;i++){const gx=8+i*gw;s+=`<rect class="grp" x="${gx}" y="3" width="${gw-6}" height="${rows*sp+6}" rx="5"/>`;
      for(let j=0;j<v;j++)s+=`<circle class="dot" cx="${gx+6+(j%2)*8}" cy="${9+Math.floor(j/2)*sp}" r="3"/>`;
      s+=`<text class="tk${i===a-1?' q':''}" x="${gx+(gw-6)/2}" y="${rows*sp+24}">${i<a-1?(i+1)*v:'?'}</text>`}
    return `<svg class="ld-dia" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W*1.1)}px" role="img" aria-label="${a} groups of ${v}">${s}</svg>`}
  const t=Math.floor(v/10)*10,o=v%10,W=300,H=76,x0=30,x1=W-8,y0=20,y1=52,ym=(y0+y1)/2+4;
  s+=`<text class="tk" x="${x0-13}" y="${ym}">${a}</text>`;
  if(o){const xm=x0+(x1-x0)*.6;s+=`<rect class="area" x="${x0}" y="${y0}" width="${xm-x0}" height="${y1-y0}"/><rect class="area b" x="${xm}" y="${y0}" width="${x1-xm}" height="${y1-y0}"/>`
    +`<text class="tk" x="${(x0+xm)/2}" y="${y0-6}">${t}</text><text class="tk" x="${(xm+x1)/2}" y="${y0-6}">${o}</text>`
    +`<text class="in" x="${(x0+xm)/2}" y="${ym}">${a} × ${t} = ${a*t}</text><text class="in" x="${(xm+x1)/2}" y="${ym}">${a} × ${o} = ${a*o}</text>`
    +`<text class="tk q" x="${(x0+x1)/2}" y="${y1+18}">${a*t} + ${a*o} = ?</text>`}
  else s+=`<rect class="area" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/><text class="tk" x="${(x0+x1)/2}" y="${y0-6}">${t}</text><text class="in" x="${(x0+x1)/2}" y="${ym}">${a} × ${t/10} tens = ? tens</text>`;
  return `<svg class="ld-dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="${a} times ${v}, split into tens and ones">${s}</svg>`}
/* Subtract: count up from the number taken away to the number on top, on an open number line: one hop at a time up
   to 10, each hop with its number (the last number is what is left), else to the next ten, the tens in one hop, then
   the ones, with each hop's size to add. No empty band above the hops: the picture is short, so the lines being
   subtracted stay on a phone's screen with it. */
function ldSubDia(from,to){const d=to-from;if(d<=0||!from)return '';let pts=[from];
  if(d<=10)for(let i=from+1;i<=to;i++)pts.push(i);else{const nt=Math.ceil(from/10)*10,ft=Math.floor(to/10)*10;if(nt>from&&nt<to)pts.push(nt);if(ft>pts[pts.length-1]&&ft<to)pts.push(ft);pts.push(to)}
  const W=320,H=62,x0=18,x1=W-18,yL=40,n=pts.length-1,X=i=>x0+(x1-x0)*i/n;let s=`<line class="ax" x1="${x0}" y1="${yL}" x2="${x1}" y2="${yL}"/>`;
  pts.forEach((p,i)=>{const x=X(i).toFixed(1);s+=`<line class="ax" x1="${x}" y1="${yL-4}" x2="${x}" y2="${yL+4}"/>`+(d>10||i===0||i===n?`<text class="tk" x="${x}" y="${yL+17}">${p}</text>`:'')});
  for(let i=0;i<n;i++){const xa=X(i),xb=X(i+1);s+=ldHop(xa,xb,yL,'ok')+`<text class="hl2" x="${((xa+xb)/2).toFixed(1)}" y="${(yL-ldHopH(xa,xb)-5).toFixed(1)}">${d>10?'+'+(pts[i+1]-pts[i]):i+1}</text>`}
  return `<svg class="ld-dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="Counting up from ${from} to ${to}">${s}</svg>`}
/* the four steps going round, for the start page: a loop of four boxes, two to a row, so the words are big enough to
   read on a phone (in one row of four they were 9px) */
function ldCycleSVG(){const W=320,H=134,bw=126,bh=38,xs=[8,W-8-bw],ys=[4,68],at=[[0,0],[1,0],[1,1],[0,1]];let s='';
  Object.entries(LD_OPS).forEach(([k,[t,ic]],i)=>{const x=xs[at[i][0]],y=ys[at[i][1]];s+=`<rect class="nd" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10"/><text class="nt" x="${x+bw/2}" y="${y+bh/2+5}"><tspan class="ni">${ic}</tspan> ${t}</text>`});
  const xl=xs[0]+bw/2,xr=xs[1]+bw/2,yt=ys[0]+bh/2,yb=ys[1]+bh/2,a=xs[0]+bw+3,b=xs[1]-3,y1=ys[0]+bh+3,y2=ys[1]-3;
  s+=`<path class="cy" d="M${a},${yt}L${b-6},${yt}"/>`+LDH(b,yt,0,'cy')+`<path class="cy" d="M${xr},${y1}L${xr},${y2-6}"/>`+LDH(xr,y2,Math.PI/2,'cy')
    +`<path class="cy" d="M${b},${yb}L${a+6},${yb}"/>`+LDH(a,yb,Math.PI,'cy')+`<path class="cy" d="M${xl},${y2}L${xl},${y1+6}"/>`+LDH(xl,y1,-Math.PI/2,'cy');
  s+=`<text class="nc" x="${W/2}" y="${H-5}">Round again, until no digits are left</text>`;
  return `<svg class="ld-dia ld-cyc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Divide, then multiply, then subtract, then bring down, and round again">${s}</svg>`}
/* ---- the screens ---- */
/* coming in from the map, the start page is on the kind she has reached (also when another device moved her on);
   an earlier kind picked for practice is kept only while she stays in long division */
function openLD(){Snd.init();Snd.click();RD=null;CARRY=null;const p=P(),d=ldData(p);LD_PICK={kid:player,st:d.un};
  show('ld');applyWorld(lookOf(player),sceneLevel(p));ldPick()}
function ldPane(id){['ldPickPane','ldPlayPane','ldDonePane'].forEach(x=>$('#'+x).hidden=x!==id);window.scrollTo(0,0)}
const ldDots=lv=>`<span class="ld-dots" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=4-lv?'on':''}"></i>`).join('')}</span>`;
function ldPick(){if(LD)clearTimeout(LD.autoT);LD=null;KP=null;document.querySelectorAll('.kp').forEach(k=>k.remove());const w=$('#ldWrap').querySelector('svg.ld-ar');if(w)w.remove();
  ldPane('ldPickPane');const d=ldData(P()),st=LD_PICK.st,S0=LD_ST[st];
  $('#ldNowT').innerHTML=`<small class="ld-kind">Kind ${st+1} of ${LD_ST.length}</small>${esc(S0.t)}`;$('#ldNowP').textContent=S0.d;
  $('#ldMeter').innerHTML=`<b>${ldDots(d.lv)}Help now: ${LD_LV[d.lv]}</b><small>Finish a problem with no mistakes and the help gets smaller. When something is tricky, the help comes back.</small>`;
  $('#ldGo').textContent=`Start: ${LD_N} problems`+(st<d.un?' (practice)':'');$('#ldCycle').innerHTML=ldCycleSVG();
  const box=$('#ldStages');box.innerHTML='';LD_ST.forEach((s,i)=>{const b=document.createElement('button');b.type='button';const dn=i<d.un,now=i===d.un;
    b.className='chip'+(dn?' done':now?' prog':' locked')+(i===st?' now':'');b.disabled=i>d.un;b.innerHTML=`<span class="ci">${dn?'✓':i+1}</span><span class="chip-t">${esc(s.t)}</span>`;
    b.title=dn?'Done: practice it again':now?'You are here':'Comes later';b.onclick=()=>{Snd.click();LD_PICK.st=i;ldPick()};box.append(b)})}
function ldStart(){Snd.init();Snd.click();const d=ldData(P());LD={st:LD_PICK.st,i:0,done:0,clean:0,miss:{D:0,M:0,S:0,B:0,A:0},t0:Date.now(),lv0:d.lv,phase:'ask',P:null};ldPane('ldPlayPane');ldNew()}
function ldNew(){if(!LD||screen!=='ld')return;clearTimeout(LD.autoT);if(LD.i>=LD_N){ldFinish();return}const m=ldMake(LD.st,LD.P&&LD.P.N,new Set(LD_SEEN));LD_SEEN.push(m.N+':'+m.v);LD_SEEN=LD_SEEN.slice(-8);
  LD.P=ldPlan(m.N,m.v);LD.si=0;LD.consec=0;LD.pmiss=false;LD.phase='ask';LD.fb=null;LD.doneHTML='';LD.last=2;$('#ldWork').scrollTop=0;ldStep()}
function ldLv(){return ldData(P()).lv}
function ldSetLv(v){const d=ldData(P());v=clamp(v,1,4);if(d.lv!==v){d.lv=v;d.t=Date.now();persist()}}
const ldCur=()=>LD.P.steps[LD.si];
/* the numbers a step works with, lit up at levels 1 and 2 (and after a miss) */
function ldUses(s,lv){const u=[],num=(row,c0,c1)=>{for(let c=c0;c<=c1;c++)u.push(row+':'+c)},on=lv<=2||LD.tries>0;if(!on)return u;
  if(s.op==='D'){num(s.curRow,s.curC0,s.pos);u.push('v')}
  else if(s.op==='M')u.push('1:'+s.pos,'v');
  else if(s.op==='S'){num(s.curRow,s.curC0,s.pos);num(s.prodRow,s.pos-String(s.prod).length+1,s.pos)}
  else if(s.op==='B'&&(lv===1||LD.tries>0))u.push('2:'+s.pos);
  return u}
/* the words and the picture for a step */
function ldWords(s,lv){const P=LD.P,v=P.v;
  switch(s.op){
    case 'D':{const lead=!s.first?'':s.k>1?`${v} doesn’t fit in ${String(P.N).slice(0,s.k-1)}, so start with ${s.cur}. `:'Start on the left. ';
      return {q:(lv===1?lead:'')+`How many <b>${v}</b>s fit in <b>${s.cur}</b>?`+(lv===2&&v>=10&&v%10?` Round ${v} to ${Math.round(v/10)*10} to guess, then check.`:''),
        h:s.cur<v?[`${v} is bigger than ${s.cur}`,`No ${v}s fit`,'Write 0 on top']:[`Hop by ${v}s from 0`,`Green hops stop at ${s.cur} or before`,'The last number is how many fit'],dia:ldFitDia(s.cur,v,null)}}
    /* the hints are short (two lines on a phone) so the work, the hint and its picture stay in view together; they
       never point at a line of the work that may have scrolled under the pinned rows */
    case 'M':return {q:`<b>${s.qd} × ${v} = ?</b>`,h:!s.qd?[`0 groups of ${v} is 0`,'Write 0 in the box']:s.qd===1?[`The 1 on top means 1 group of ${v}`,'Write how many that is in the box']:v<10?[`The ${s.qd} on top means ${s.qd} groups of ${v}`,`Skip count by ${v}s`,'Write the last one in the box']:v%10?[`Split ${v} into ${Math.floor(v/10)*10} and ${v%10}`,`Times each part by ${s.qd}`,'Add the two answers']:[`${v} is ${v/10} tens`,`${s.qd} × ${v/10} tens is how many tens?`],dia:ldMulDia(s.qd,v)};
    case 'S':return {q:`<b>${s.cur} − ${s.prod} = ?</b>`,h:!s.prod?['Take away 0',`${s.cur} stays ${s.cur}`]:s.cur===s.prod?[`${s.cur} take away ${s.prod}`,'Nothing is left','Write 0']:[s.cur-s.prod<=10?`Count the hops from ${s.prod} up to ${s.cur}`:`Count up from ${s.prod} to ${s.cur}, add the hops`,`What is left is less than ${v}`],dia:ldSubDia(s.prod,s.cur)};
    case 'B':return {q:'Bring down the next digit. Which digit is it?',h:[`Follow the arrow down from ${ldNum(P.N)}`,`Write that digit beside the ${s.diff}`,'Together they make the next number'],dia:''};
    default:return {q:`Nothing left to bring down. What is <b>${ldNum(P.N)} ÷ ${v}</b>?`,h:s.r?['The answer is on top','What is left over is at the bottom','Type the top, then r, then the leftover']:['The answer is on top','Nothing is left over'],dia:''}}}
/* the paper: every line written so far, the lit place for the next number, and the labels */
function ldDraw(){const P=LD.P,lv=ldLv(),done=LD.phase==='done',s=ldCur(),uses=new Set(done?[]:ldUses(s,lv)),C=[],gc=c=>c+3;
  const put=(row,col,ch,cls)=>C.push(`<span class="ld-c${row<3?' r'+row:''}${cls?' '+cls:''}${uses.has(row+':'+col)?' hl':''}" data-rc="${row}:${col}" style="grid-row:${row};grid-column:${gc(col)}">${ch}</span>`);
  C.push('<span class="ld-head" style="grid-row:1 / 3;grid-column:1 / -1" aria-hidden="true"></span>');
  C.push(`<span class="ld-c r2 ld-v${uses.has('v')?' hl':''}" data-rc="v" style="grid-row:2;grid-column:1">${P.v}</span>`);
  P.D.forEach((d,i)=>put(2,i,d,'dv'+(i===0?' first':'')));
  const lim=done?P.steps.length:LD.si;let last=2;
  for(let j=0;j<lim;j++){const t=P.steps[j];
    if(t.op==='D')put(1,t.pos,t.ans,'q');
    else if(t.op==='M'){put(t.row,t.c0-1,'−','ul mi');[...String(t.ans)].forEach((ch,x)=>put(t.row,t.c0+x,ch,'ul'));last=Math.max(last,t.row)}
    else if(t.op==='S'){const nx=P.steps[j+1],z=t.ans===0&&nx&&nx.op==='B'&&j+1<lim;[...String(t.ans)].forEach((ch,x)=>put(t.row,t.c0+x,ch,z?'z':''));last=Math.max(last,t.row)}
    else if(t.op==='B')put(t.row,t.c0,t.ans,'bd')}
  if(!done&&s.op!=='A'){if(s.op==='M')put(s.row,s.c0-1,'−','ul mi');
    C.push(`<span id="ldIn" class="ld-in${s.row<3?' r1':''}${lv>=4?' quiet':''}${s.op==='M'?' ul':''}" data-op="${s.op}" style="grid-row:${s.row};grid-column:${gc(s.c0)} / ${gc(s.c1)+1}" aria-label="Type here"></span>`);last=Math.max(last,s.row)}
  const A=P.steps[P.steps.length-1];
  if(done||(s.op==='A'&&(lv===1||LD.tries>0))){C.push('<span class="ld-tag r1" style="grid-row:1;grid-column:-2">← answer</span>');C.push(`<span class="ld-tag" style="grid-row:${A.row};grid-column:-2">${A.r?'← left over':'← none left'}</span>`)}
  const sh=$('#ldSheet');sh.style.gridTemplateColumns=`auto .7em repeat(${P.n},1.05em) 4.2em`;sh.innerHTML=C.join('');LD.last=last;
  /* typing goes into the lit place on the paper; the answer at the end is typed into the line under it */
  const tgt=$('#ldIn');
  if(tgt&&KP&&!done){KP.box=tgt;KP.onRender=s.op==='A'?null:r=>{const w=s.c1-s.c0+1,t=r.length>w?r:r.padStart(w,' ');tgt.innerHTML=[...t].map(ch=>`<i>${ch===' '?'':esc(ch)}</i>`).join('');tgt.style.gridTemplateColumns=`repeat(${t.length},1fr)`};kpRender()}
  ldArrows();ldScroll()}
/* arrows on the paper, drawn where the numbers are on screen (the top two rows stay pinned while the work scrolls) */
function ldArrows(){const wrap=$('#ldWrap'),old=wrap.querySelector('svg.ld-ar');if(old)old.remove();if(!LD||!LD.P||screen!=='ld'||$('#ldPlayPane').hidden)return;
  const P=LD.P,lv=ldLv(),done=LD.phase==='done',s=ldCur(),sh=$('#ldSheet'),W=wrap.getBoundingClientRect();
  const el=rc=>sh.querySelector(`[data-rc="${rc}"]`),bx=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x1:r.left-W.left,x2:r.right-W.left,y1:r.top-W.top,y2:r.bottom-W.top}};
  const hd=bx(sh.querySelector('.ld-head')),hb=hd?hd.y2:0;let g='';
  const down=(col,te,cls)=>{const a=bx(el('2:'+col)),b=bx(te);if(!a||!b||b.y1<hb-1)return;const x=((a.x1+a.x2)/2).toFixed(1),y1=a.y2+2,y2=b.y1+1;if(y2-y1<12)return;g+=`<g class="${cls}"><path d="M${x},${y1.toFixed(1)}L${x},${(y2-6).toFixed(1)}"/>${LDH(+x,y2,Math.PI/2)}</g>`};
  const lim=done?P.steps.length:LD.si;
  for(let j=0;j<lim;j++){const t=P.steps[j];if(t.op==='B')down(t.pos,el(t.row+':'+t.c0),'past')}
  if(!done&&s.op==='B'&&(lv===1||LD.tries>0))down(s.pos,$('#ldIn'),'now');
  if(!done&&s.op==='M'&&(lv===1||LD.tries>0)){const q=bx(el('1:'+s.pos)),tg=bx($('#ldIn')),v=bx(el('v')),mi=bx(el(s.row+':'+(s.c0-1)));
    if(q&&tg&&v&&mi&&tg.y1>=hb-1){const dl=bx(el('2:'+(P.n-1))),ym=(tg.y1+tg.y2)/2,qy=(q.y1+q.y2)/2,xr=Math.min(W.width-14,Math.max(q.x2,tg.x2,dl?dl.x2:0)+26),f=n=>n.toFixed(1);
      g+=`<g class="mul"><path d="M${f(q.x2+3)},${f(qy)} C${f(xr)},${f(qy)} ${f(xr)},${f(ym)} ${f(tg.x2+9)},${f(ym)}"/>${LDH(tg.x2+3,ym,Math.PI)}<circle class="badge" cx="${f(xr-7)}" cy="${f((qy+ym)/2)}" r="10"/><text class="bt" x="${f(xr-7)}" y="${f((qy+ym)/2+4.5)}">×</text></g>`;
      const vx=(v.x1+v.x2)/2,vy=v.y2+2,ex=mi.x1-1;g+=`<g class="mul"><path d="M${f(vx)},${f(vy)} C${f(vx)},${f(ym)} ${f(vx)},${f(ym)} ${f(ex-7)},${f(ym)}"/>${LDH(ex,ym,0)}</g>`}}
  if(g)wrap.insertAdjacentHTML('beforeend',`<svg class="ld-ar" aria-hidden="true">${g}</svg>`)}
/* the work scrolls down as she goes: the rows the step works with and the note under them stay in view, under the
   pinned top rows */
function ldScroll(){const wk=$('#ldWork'),sh=$('#ldSheet'),note=$('#ldNote'),s=ldCur(),done=LD.phase==='done',K=wk.getBoundingClientRect();
  const at=e=>{const r=e.getBoundingClientRect();return {t:r.top-K.top+wk.scrollTop,b:r.bottom-K.top+wk.scrollTop}},hd=sh.querySelector('.ld-head'),hh=hd?hd.getBoundingClientRect().height:0;
  /* The work moves up a whole line at a time, so a line is either in full view or out of it, never half under the
     pinned rows. As many of the last lines as fit stay in view with the note under them. When even the line being
     written and the note are together taller than the view (a small phone, lots of help), the line being written
     comes first, right under the pinned rows, and the note follows as far as it fits; a place to type in the pinned
     top row (Divide) or in the note (the answer) is in sight anyway, so the note leads then. The space under the note
     grows just enough for the line to reach the top. */
  const rowH=hh/2,top=r=>at(sh).t+(r-1)*rowH,view=wk.clientHeight,botOf=()=>note.hidden?at(sh).b:at(note).b+8;
  /* The lines a step works with come before its picture (12/8/2026: on a phone, Subtract showed a box hanging under
     the pinned rows, with the two numbers to subtract scrolled away). Those lines are the number being divided (Divide,
     Multiply, Subtract: its row down to the place to type), and for Bring down and the answer the line above too, so
     the arrow has room. When they and the note are together taller than the view, the picture gets smaller, down to
     three quarters, before any of those lines is given up. */
  const need=done?0:Math.max(3,s.op==='B'||s.op==='A'?s.row-1:s.curRow),dia=note.hidden?null:note.querySelector('.ld-dia');
  if(dia){dia.style.maxHeight='';if(need&&need<=LD.last){const over=botOf()-top(need)-(view-hh+1);if(over>0){const h0=dia.getBoundingClientRect().height;dia.style.maxHeight=Math.max(h0-over-1,h0*.75).toFixed(1)+'px'}}}
  const sp=$('#ldSpace'),H0=wk.scrollHeight-sp.offsetHeight,bot=botOf(),inSheet=!done&&s.op!=='D'&&s.op!=='A';
  let y=0;
  if(bot>view){let k=3;while(k<=LD.last&&bot-top(k)>view-hh+1)k++;
    y=k<=LD.last?top(k)-hh:inSheet?top(s.row)-hh:note.hidden?bot-view:at(note).t-4-hh}
  y=Math.max(0,Math.round(y));sp.style.height=Math.max(0,Math.ceil(y+view-H0))+'px';
  if(Math.abs(wk.scrollTop-y)>1)wk.scrollTo({top:y,behavior:window.__mwNoSmooth?'auto':'smooth'})}
/* the note under the work: the question, what went wrong, the hint and its picture, or the problem done */
function ldShow(){const P=LD.P,s=ldCur(),lv=ldLv(),done=LD.phase==='done',W=ldWords(s,lv),note=$('#ldNote');
  const st=$('#ldSteps');st.hidden=done||lv>=4||s.op==='A';st.innerHTML=Object.entries(LD_OPS).map(([k,[t,ic]])=>`<span class="${k===s.op?'on':''}"><b>${ic}</b>${t}</span>`).join('');
  let h='';
  if(done)h=LD.doneHTML;
  else{if(s.op==='A')h+=`<p class="ld-q">${W.q}</p><div class="ld-eq">${ldNum(P.N)} ÷ ${P.v} = <span id="ldIn" class="ld-in ld-ansbox${lv>=4?' quiet':''}" data-op="A"></span></div>`+(lv>1?'<p class="ld-fine">If something is left over, tap r and then type it: 3 r 2</p>':'');
    else if(lv<=2)h+=`<p class="ld-q">${W.q}</p>`;
    if(LD.fb)h+=`<div class="feedback ${LD.fb.cls}"><div>${LD.fb.html}</div>${LD.fb.dia||''}</div>`;
    if(lv===1&&!LD.fb)h+=`<div class="ld-hint"><ul class="ld-lines">${[].concat(W.h).map(x=>`<li>${x}</li>`).join('')}</ul>${W.dia||''}</div>`}
  note.innerHTML=h;note.hidden=!h;
  $('#ldProg').innerHTML=`<small>Problem ${done?LD.i:LD.i+1} of ${LD_N}</small><b>${ldNum(P.N)} ÷ ${P.v}</b>`;$('#ldHelp').innerHTML=ldDots(lv)+`<span>${LD_LV[lv]}</span>`;$('#ldHelp').title='Help level: '+LD_LV[lv];
  $('#ldHelpBtn').hidden=done;$('#ldCheck').hidden=done;$('#ldNext').hidden=!done;$('#ldNext').textContent=LD.i>=LD_N?'See how you did':'Next problem'}
function ldRender(){ldShow();ldDraw()}
function ldStep(){disarm();const s=ldCur();LD.tries=0;LD.fb=null;LD.st0=Date.now();$('#ldHelpBtn').classList.remove('nudge');
  buildKeypad($('#ldAns'),s.op==='A'?{type:'rem',ans:{q:s.q,r:s.r}}:{type:'num',ans:s.ans});ldRender()}
function ldCheck(){if(!LD||LD.phase!=='ask'||!KP||screen!=='ld')return;const s=ldCur(),raw=KP.raw;if(!raw){toast('Type your answer first.');return}
  if(!armed('ldCheck','Tap again to check',s))return;
  const ok=s.op==='A'?(raw===(s.r?`${s.q}r${s.r}`:String(s.q))||(!s.r&&raw===`${s.q}r0`)):/^\d+$/.test(raw)&&+raw===s.ans;
  if(ok)ldRight(s);else ldWrong(s,raw)}
function ldRight(s){LD.consec=0;LD.fb=null;Snd.right(Math.min(8,1+LD.si%6));markAnswer(true);$('#ldHelpBtn').classList.remove('nudge');
  if(s.op==='A'){ldDone(s);return}
  LD.phase='wait';LD.autoT=setTimeout(()=>{if(!LD||screen!=='ld'||LD.phase!=='wait')return;LD.si++;LD.phase='ask';ldStep()},window.__mwFast?15:LD.tries?700:350)}
function ldWrong(s,raw){const P=LD.P,v=P.v,x=parseInt(raw,10);LD.tries++;LD.consec++;LD.pmiss=true;LD.miss[s.op]++;Snd.wrong();let html,dia='';
  if(LD.consec>=2){ldSetLv(1);html='Let’s do this one together.'+ldWorked(s);dia=ldWorkedDia(s)}
  else{ldSetLv(ldLv()-1);
    if(s.op==='D'){const hops=`${x} ${x===1?'hop':'hops'} of ${v} ${x===1?'reaches':'reach'} ${x*v}`;html=x*v>s.cur?`${hops}, past ${s.cur}. Try a smaller number.`:`${hops}. There is room for another ${v} before ${s.cur}: try a bigger number.`;if(x<=12)dia=ldFitDia(s.cur,v,x)}
    else if(s.op==='M'){html=s.qd===1?`Not quite. 1 group of ${v} is how many?`:`Not quite. ${s.qd} groups of ${v}: ${v<10?'skip count to the last one.':'add the two parts.'}`;dia=ldMulDia(s.qd,v)}
    else if(s.op==='S'){html=!s.prod?'Not quite. Taking away 0 changes nothing.':s.cur===s.prod?'Not quite. The two numbers are the same, so what is left?':(x>=v&&x<s.cur?`What is left has to be less than ${v}. `:'Not quite. ')+`Count up from ${s.prod} to ${s.cur}.`;dia=ldSubDia(s.prod,s.cur)}
    else if(s.op==='B')html=`Not quite. Follow the arrow: which digit of ${ldNum(P.N)} comes down next?`;
    else html=s.r&&raw===String(s.q)?'The top is right. Now tap r and type what is left over at the bottom.':'Look at the labels: the answer is on top, and what is left over is at the bottom.'}
  LD.fb={cls:'bad',html,dia};KP.raw='';ldRender();markAnswer(false);persist()}
function ldWorked(s){const P=LD.P,v=P.v;switch(s.op){
  case 'D':return s.ans===0?ldL([`${v} is bigger than ${s.cur}`,`No ${v}s fit`,'Type <b>0</b>']):ldL([`${s.ans} × ${v} = ${s.ans*v}: fits in ${s.cur}`,`${s.ans+1} × ${v} = ${(s.ans+1)*v}: too big`,`So <b>${s.ans}</b> ${v}s fit. Type ${s.ans}`]);
  case 'M':return ldL([`${s.qd} × ${v} = <b>${s.ans}</b>`,`Type ${s.ans}`]);
  case 'S':return ldL([`${s.cur} − ${s.prod} = <b>${s.ans}</b>`,`Type ${s.ans}`]);
  case 'B':return ldL([`The next digit of ${ldNum(P.N)} is <b>${s.ans}</b>`,`Bring it down: type ${s.ans}`]);
  default:return s.r?ldL([`The top says ${s.q}`,`${s.r} is left over`,`So it is <b>${s.q} r ${s.r}</b>`,`Type ${s.q}, the r key, then ${s.r}`]):ldL([`The top says ${s.q}`,'Nothing is left over',`Type <b>${s.q}</b>`])}}
const ldL=a=>`<ul class="ld-lines">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const ldWorkedDia=s=>s.op==='D'?ldFitDia(s.cur,LD.P.v,null):'';
/* Help: one level more help now (at level 1, the step worked out); the problem no longer counts as no mistakes */
function ldHelp(){if(!LD||LD.phase!=='ask')return;Snd.click();const lv=ldLv();LD.pmiss=true;$('#ldHelpBtn').classList.remove('nudge');
  if(lv>1){ldSetLv(lv-1);LD.fb=null}else LD.fb={cls:'try',html:ldWorked(ldCur()),dia:ldWorkedDia(ldCur())};ldRender()}
/* a problem finished: no mistakes means less help next time; on her own twice in a row means the next kind */
function ldDone(s){const p=P(),d=ldData(p),P0=LD.P,clean=!LD.pmiss,lv=d.lv;LD.phase='done';LD.i++;LD.done++;if(clean)LD.clean++;let note='';
  /* two in a row with no mistakes at "a little help" or "on your own" move her on (12/6/2026: on her own twice in a row
     was too far; one slip sent her back to lots of help and kind 1 never ended) */
  if(clean){const up=lv<4?lv+1:4,more=up>lv?` Next problem: ${LD_LV[up].toLowerCase()}.`:'';
    if(lv>=3&&LD.st===d.un){d.cs++;
      if(d.cs>=2&&d.un<LD_ST.length-1){d.un++;d.cs=0;d.lv=LD_ST[d.un].lv0;LD.st=d.un;LD_PICK.st=d.un;note=`Two in a row with no mistakes! Next: <b>${esc(LD_ST[d.un].t)}</b>, with ${LD_LV[d.lv].toLowerCase()} to start.`;setTimeout(()=>fxConfetti(120),200)}
      else{d.lv=up;note=d.cs>=2?'No mistakes. You have done every kind!'+more:'No mistakes! One more like that and you move on.'+more}}
    else{d.lv=up;note='No mistakes!'+more}}
  else{d.cs=0;note=`Some steps were tricky, so there is ${LD_LV[d.lv].toLowerCase()} for now.`}
  d.t=Date.now();persist();fxStars($('#ldIn')||$('#ldAns'),24);Snd.win();
  LD.doneHTML=`<div class="feedback good ld-done"><div class="ld-eq">${ldNum(P0.N)} ÷ ${P0.v} = <b>${s.q}${s.r?` r ${s.r}`:''}</b></div><div class="ld-chk">Check by multiplying: ${s.q} × ${P0.v}${s.r?` + ${s.r}`:''} = ${ldNum(P0.N)} ✓</div><div>${note}</div></div>`;
  ldRender()}
function ldFinish(){const p=P(),d=ldData(p),now=Date.now(),ms=now-LD.t0,R=LD;R.phase='end';KP=null;const w=$('#ldWrap').querySelector('svg.ld-ar');if(w)w.remove();
  d.h.push({t:now,st:R.st,n:R.done,clean:R.clean,ms,miss:R.miss,lv0:R.lv0,lv1:d.lv});d.h=d.h.slice(-30);d.t=now;persist();ldPane('ldDonePane');
  $('#ldResTitle').textContent=R.clean===R.done?'Perfect!':R.clean?'Great work!':'Good practice!';$('#ldResSub').textContent=LD_ST[R.st].t;
  $('#ldRDone').textContent=R.done;$('#ldRClean').textContent=R.clean;$('#ldRTime').textContent=ttClockText(ms);
  const tricky=Object.entries(R.miss).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);
  $('#ldResNote').innerHTML=`Help now: <b>${LD_LV[d.lv]}</b>${d.lv>R.lv0?' (less help than when you started!)':''}.`+(tricky.length?' Steps to watch:':'');
  $('#ldTricky').innerHTML=tricky.map(([k,n])=>`<span>${k==='A'?'Reading the answer':LD_OPS[k][0]} · ${n} ${n===1?'miss':'misses'}</span>`).join('');
  Snd.win();if(R.clean===R.done)setTimeout(()=>fxConfetti(90),200)}
$('#ldGo').onclick=()=>ldStart();$('#ldCheck').onclick=()=>ldCheck();$('#ldNext').onclick=()=>{Snd.click();ldNew()};$('#ldHelpBtn').onclick=()=>ldHelp();
$('#ldStop').onclick=()=>{Snd.click();ldPick()};$('#ldBack').onclick=()=>{Snd.click();openHub()};
$('#ldAgain').onclick=()=>{LD_PICK.st=Math.min(LD_PICK.st,ldData(P()).un);ldStart()};$('#ldMap').onclick=()=>{Snd.click();openHub()};
{let raf=0;const re=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(screen==='ld'&&LD&&LD.P)ldArrows()})};
  $('#ldWork').addEventListener('scroll',()=>{$('#ldWork').classList.toggle('scrolled',$('#ldWork').scrollTop>2);re()},{passive:true});window.addEventListener('resize',re)}
setInterval(()=>{if(screen==='ld'&&LD&&LD.phase==='ask'&&ldLv()>=3&&Date.now()-(LD.st0||Date.now())>40000)$('#ldHelpBtn').classList.add('nudge')},1000);
document.addEventListener('keydown',e=>{if(screen!=='ld'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'){e.preventDefault();if(LD&&LD.phase==='ask')ldCheck();else if(LD&&LD.phase==='done')$('#ldNext').click();else if(!LD&&!$('#ldPickPane').hidden)ldStart();return}
  if(!LD||LD.phase!=='ask'||!KP)return;if(/^\d$/.test(e.key))kpPress(e.key);else if(e.key==='Backspace'){e.preventDefault();kpPress('⌫')}else if(e.key==='r'||e.key==='R')kpPress('r')});
/* the parent view: where she is, the help level, the last sessions and the step missed most */
function ldCard(k,p){const d=p.ld;if(!d||!(d.h||[]).length)return '';const H=d.h.slice(-5).reverse(),n=esc(k.name);
  return `<div class="card pv-card"><h3>Long division</h3><p class="pv-p">${n} is on kind ${d.un+1} of ${LD_ST.length}: <b>${esc(LD_ST[d.un].t)}</b>. Help level: <b>${LD_LV[d.lv]}</b> (of: lots of help, some help, a little help, on your own). The help gets smaller after a problem with no mistakes and comes back after a miss; two problems in a row with no mistakes on ${n}'s own move on to the next kind.</p>
    <ul class="pv-p">${H.map(x=>{const t=Object.entries(x.miss||{}).filter(([,c])=>c).sort((a,b)=>b[1]-a[1])[0];return `<li>${dShort(x.t)}: ${esc(LD_ST[x.st]?LD_ST[x.st].t:'')}, ${x.clean} of ${x.n} with no mistakes in ${ttClockText(x.ms)}${t?`; most misses: ${t[0]==='A'?'reading the answer':LD_OPS[t[0]][0].toLowerCase()}`:''}</li>`}).join('')}</ul></div>`}

/* ---------- effects ---------- */
const fxc=$('#fx');let FX=[];
function fxCols(){return (WORLDS[CUR_WORLD]&&WORLDS[CUR_WORLD].confetti)||RAINBOW}
function fxFit(){const d=Math.min(2,window.devicePixelRatio||1),w=innerWidth,h=innerHeight;if(fxc.width!==Math.round(w*d)||fxc.height!==Math.round(h*d)){fxc.width=Math.round(w*d);fxc.height=Math.round(h*d)}const c=fxc.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,w,h}}
function fxBurst(x,y,n){const cols=fxCols();for(let i=0;i<n;i++){const a=rand(0,6.283),sp=rand(120,380);FX.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.5,1),r:rand(3,6),col:pickOne(cols),g:380})}kick()}
function fxFrom(el,n){if(!el)return;const r=el.getBoundingClientRect();fxBurst(r.left+r.width/2,r.top+Math.min(r.height/2,60),n)}
/* a right answer: stars and dots fly out from the answer box, from both ends and the middle */
function fxStars(el,n){if(!el)return;const r=el.getBoundingClientRect(),cols=fxCols(),y=r.top+r.height/2;
  for(let i=0;i<n;i++){const a=rand(-3.6,.46),sp=rand(160,460),st=i%2===0;FX.push({x:r.left+r.width*(i%3)/2,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.7,1.25),r:st?rand(7,12):rand(3,6),col:pickOne(cols),g:520,star:st,rot:rand(0,6),vr:rand(-6,6)})}kick()}
function starPath(c,r){c.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*.62832,q=i%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
function fxConfetti(n){const cols=fxCols();for(let i=0;i<n;i++)FX.push({x:rand(0,innerWidth),y:rand(-120,-10),vx:rand(-60,60),vy:rand(80,240),life:rand(2.4,3.6),r:rand(5,9),col:pickOne(cols),rect:true,rot:rand(0,6),vr:rand(-8,8),g:40});kick()}
let fxRun=false,last=0;
function kick(){if(fxRun)return;fxRun=true;last=performance.now();requestAnimationFrame(step)}
function step(now){const dt=Math.min(.05,(now-last)/1000);last=now;const {c,w,h}=fxFit();c.clearRect(0,0,w,h);
  for(const p of FX){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;c.globalAlpha=clamp(p.life*1.5,0,1);c.fillStyle=p.col;
    if(p.rect){p.rot+=p.vr*dt;c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillRect(-p.r/2,-p.r,p.r,p.r*2);c.restore()}else if(p.star){p.rot+=p.vr*dt;c.save();c.translate(p.x,p.y);c.rotate(p.rot);starPath(c,p.r);c.fill();c.restore()}else{c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill()}}
  c.globalAlpha=1;FX=FX.filter(p=>p.life>0&&p.y<h+40);if(FX.length)requestAnimationFrame(step);else{c.clearRect(0,0,w,h);fxRun=false}}


/* ---------- help lessons ----------
   When a kid isn't getting a concept (two answers shown in one round, or under half right after six tries), the
   round offers a help lesson; the lesson page offers it any time. It goes:
   1. a short narrated diagram video: the trick, then a worked example built up one step at a time with its pictures;
   2. "Did that make sense?" with a quick check problem;
   3. an interactive lesson: the simpler ideas the concept is built from (one problem each), then a new problem broken
      into its steps, each typed and checked, then one to try alone;
   4. "How do you feel about it now?"
   The narration uses the device's built-in voice (nothing is recorded); captions show the same words. Each lesson and
   its answers are saved online for the parent report. */
let HL=null;
const strip2=h=>String(h).replace(/<sup>2<\/sup>/g,' squared').replace(/<sup>3<\/sup>/g,' cubed').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
function sayify(h){return strip2(h).replace(/×/g,' times ').replace(/÷/g,' divided by ').replace(/−/g,' minus ').replace(/(\d)\s*-\s*(\d)/g,'$1 minus $2').replace(/=/g,' equals ').replace(/≈/g,' is about ').replace(/→/g,', then ').replace(/√/g,'the square root of ').replace(/π/g,'pi').replace(/\?/g,' what? ').replace(/\s+/g,' ').trim()}
/* the narrator: the device's voice when it has one, else timed captions; resolves when the line is done */
const Narr={on:true,tok:0,
  speak(text){const tok=++this.tok,ms=Math.max(1400,text.split(/\s+/).length*(window.__mwFast?8:380));
    return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res(tok===this.tok)}};const s=window.speechSynthesis;
      if(this.on&&s&&typeof SpeechSynthesisUtterance!=='undefined'){try{s.cancel();const u=new SpeechSynthesisUtterance(sayify(text));Voice.v=Voice.v||Voice.pick();if(Voice.v)u.voice=Voice.v;u.rate=.9;u.pitch=1.08;u.onend=fin;u.onerror=fin;s.speak(u);setTimeout(fin,ms*3+4000);return}catch(e){}}
      setTimeout(fin,ms)})},
  stop(){this.tok++;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}};
function helpTrigger(p,id){const s=p.cs[id];return (RD&&RD.reveals>=2)||(s&&s.r+s.w>=6&&s.r/(s.r+s.w)<0.5)}
function openHelp(id,fromRound,saved,o){o=o||{};const p=P(),c=S[id];Narr.stop();if(window.speechSynthesis)speechSynthesis.cancel();
  const lv=CO.levelsDone(p,id),seed=hashStr(id+'#video'),exd=saved&&saved.exd!=null?saved.exd:o.clue?Math.max(0,Math.min(2,o.d|0)):Math.min(1,lv);
  HL={id,fromRound:!!fromRound,stage:'video',clue:o.clue?1:undefined,cd:o.clue?exd:undefined,back:o.back,rec:{id,t:Date.now(),from:o.clue?'clue':fromRound?'round':'lesson'},exd,ex:MW.gen(id,exd,MW.makeR(seed)),frame:-1,playing:false,ask:false};
  show('help');applyWorld(lookOf(player),sceneLevel(p));$('#hlTitle').textContent=c.title;$('#hlKicker').textContent=`${ord(c.g)} grade · ${strandName(id)}`;
  $('#hlSound').setAttribute('aria-pressed',String(Narr.on));buildVideo();
  if(saved){HL_KEYS.forEach(k=>{if(saved[k]!==undefined)HL[k]=JSON.parse(JSON.stringify(saved[k]))});HL.fromRound=!!fromRound;
    if(saved.tasks)HL.tasks=saved.tasks.map(x=>{let q=null;try{q=x.r&&fromRef(x.r)}catch(e){}return q?lessonTask(x.k,q,x.k==='read'?readIntro(q,x.rs):x.intro,{cid:x.cid,how:x.how,show:x.show,rs:x.rs}):null}).filter(Boolean);
    const st=HL.stage;
    if(st==='video'){const f=Math.min(HL.frames.length-1,HL.frame|0);if(HL.frame>=0)showFrame(f);HL.playing=false;$('#hvPlay').textContent='Play';$('#hvAfter').hidden=!HL.watched}
    else if(st==='feel1')showFeel1();
    else if((st==='check'||st==='lesson')&&HL.tasks&&HL.tasks.length){$('#hlVideo').hidden=true;$('#hlFeel').hidden=true;$('#hlLesson').hidden=false;$('#hlLessonTitle').textContent=st==='check'?'Quick check':'Step by step';
      HL.afterTasks=st==='check'?startLesson:finishLesson;HL.ti=(HL.adone!=null&&HL.adone===HL.ti?HL.ti:(HL.ti|0)-1);nextTask()}
    else if(st==='feel2'){$('#hlVideo').hidden=true;finishLesson()}
    else playVideo(0);
    return}
  hlSave();playVideo(0)}
/* the video: frames built from the concept's trick and a worked example */
function buildVideo(){const c=S[HL.id],ex=HL.ex,F=[];
  /* the trick comes in one short line at a time, its picture first */
  {let pic='';if(c.pic){try{pic=typeof c.pic==='function'?c.pic():c.pic}catch(e){}}
   const L=trickLines(c);F.push({cap:'The trick',say:'Here is the trick.',html:`<div class="hv-card hv-trick"><div class="hv-k">The trick</div>${pic?`<div class="tk-pic">${pic}</div>`:''}</div>`});
   L.forEach(l=>{const m=/^#/.test(l),t=l.replace(/^#\s*/,'');F.push({cap:'The trick',say:t,html:`<div class="hv-line tk-l${m?' m':''}"${m?mathFit(t):''}><span>${esc(t)}</span></div>`})})}
  F.push({cap:'Watch one',say:"Let's try one. "+(ex.say||strip2(ex.text)),html:`<div class="hv-card"><div class="hv-k">Watch one</div><div class="hv-q">${ex.html||ex.text}</div>${ex.vis?`<div class="hv-vis">${ex.vis}</div>`:''}</div>`});
  ex.how.forEach((h,i)=>F.push({cap:'Step '+(i+1),say:strip2(h),html:`<div class="hv-line"><span class="hv-n">${i+1}</span><span>${stepHTML(h)}</span></div>`,step:true}));
  if(ex.howVis)F.push({cap:'The picture',say:'Here is a picture of it.',html:`<div class="hv-vis">${ex.howVis}</div>`});
  F.push({cap:'The answer',say:'So the answer is '+strip2(MW.ansShow(ex))+'.',html:`<div class="hv-ans">Answer: <b>${MW.ansShow(ex)}</b></div>`});
  HL.frames=F;$('#hvStage').innerHTML='';$('#hvBar').innerHTML=F.map(()=>'<i></i>').join('');
  ['#hlVideo','#hlFeel','#hlLesson','#hlDone'].forEach(s=>$(s).hidden=s!=='#hlVideo');$('#hvAfter').hidden=true}
function showFrame(i){const F=HL.frames,st=$('#hvStage');HL.frame=i;
  while(st.children.length>i)st.lastChild.remove();
  for(let k=st.children.length;k<=i;k++){const d=document.createElement('div');d.className='hv-f';d.innerHTML=F[k].html;st.append(d);fitWide(d);requestAnimationFrame(()=>d.classList.add('in'))}
  [...st.children].forEach((d,k)=>d.classList.toggle('now',k===i));
  const last=st.children[i];if(last&&last.scrollIntoView)last.scrollIntoView({block:'nearest',behavior:'smooth'});
  $('#hvCap').textContent=F[i].say;$('#hvBar').querySelectorAll('i').forEach((b,k)=>b.className=k<i?'done':k===i?'now':'')}
async function playVideo(from){if(!HL)return;HL.playing=true;const run=++HL.run||(HL.run=1),my=HL.run;$('#hvPlay').textContent='Pause';
  for(let i=from;i<HL.frames.length;i++){if(!HL||HL.run!==my||!HL.playing||screen!=='help')return;showFrame(i);const ok=await Narr.speak(HL.frames[i].say);if(!ok||!HL||HL.run!==my||!HL.playing)return;await new Promise(r=>setTimeout(r,window.__mwFast?5:450))}
  if(!HL||HL.run!==my)return;HL.playing=false;HL.watched=true;hlSave();$('#hvPlay').textContent='Play';$('#hvAfter').hidden=false;$('#hvAfter').scrollIntoView&&$('#hvAfter').scrollIntoView({block:'nearest'})}
$('#hvPlay').onclick=()=>{Snd.click();if(!HL)return;if(HL.playing){HL.playing=false;HL.run++;Narr.stop();$('#hvPlay').textContent='Play';hlSave()}else{const f=HL.frame>=HL.frames.length-1?0:Math.max(0,HL.frame);if(f===0)$('#hvStage').innerHTML='';playVideo(f)}};
$('#hvReplay').onclick=()=>{Snd.click();if(!HL)return;HL.run++;Narr.stop();$('#hvStage').innerHTML='';HL.replays=(HL.replays||0)+1;playVideo(0)};
$('#hlSound').onclick=()=>{Narr.on=!Narr.on;$('#hlSound').setAttribute('aria-pressed',String(Narr.on));if(!Narr.on)Narr.stop()};
/* feedback buttons: yes / a little / not yet */
const FEEL={yes:'Yes, I get it',some:'A little',no:'Not yet'};
function feelButtons(box,onPick){box.innerHTML=Object.entries(FEEL).map(([k,t])=>`<button type="button" class="btn ${k==='yes'?'btn-good':k==='some'?'btn-sky':'btn-ghost'}" data-f="${k}">${t}</button>`).join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{Snd.click();onPick(b.dataset.f)})}
$('#hvDone').onclick=()=>{Snd.click();Narr.stop();HL.rec.replays=HL.replays||0;if(HL.clue){$('#hlVideo').hidden=true;$('#hlLesson').hidden=false;startLesson()}else showFeel1();hlSave()};
function showFeel1(){HL.stage='feel1';
  $('#hlVideo').hidden=true;$('#hlFeel').hidden=false;$('#hfQ').textContent='Did the video make sense?';
  feelButtons($('#hfBtns'),f=>{HL.rec.video=f;Narr.speak(f==='yes'?'Great! Show me with a quick one.':'That is OK. Try a quick one, then we will break it into smaller pieces.');startCheck()});
  Narr.speak('Did the video make sense?')}
/* the interactive part: a list of small tasks, each a typed problem (or a short read), checked one at a time */
function lessonTask(kind,p,intro,extra){return Object.assign({kind,p,intro},extra||{})}
function startCheck(){HL.stage='check';HL.adone=null;HL.tasks=[lessonTask('check',mk(HL.id,0),'Quick check: try this one.')];HL.ti=-1;HL.afterTasks=startLesson;$('#hlFeel').hidden=true;$('#hlLesson').hidden=false;$('#hlLessonTitle').textContent='Quick check';nextTask()}
/* a finished step as a line of work: its little sum with the answer filled in, or its question and the answer */
const stepLine=s=>{const t=String(s.text),a=MW.ansText(s),m=t.match(/= \?((?:<\/b>)?)\s*$/);return m?t.slice(0,m.index)+'= '+a+m[1]:t+' <b>'+a+'</b>'};
function readIntro(p,rs){return rs?`${HL&&HL.clue?'Here is one like yours':'Now a new one'}, broken into small steps. Copy it onto your paper.<div class="hv-q">${p.html||p.text}</div>${p.vis?`<div class="hv-vis">${p.vis}</div>`:''}`:`Now a new one. Read how it works, one line at a time.<div class="hv-q">${p.html||p.text}</div>${p.vis?`<div class="hv-vis">${p.vis}</div>`:''}<ol class="steps">${p.how.map(h=>`<li>${stepHTML(h)}</li>`).join('')}</ol>`}
function startLesson(){const id=HL.id,clue=!!HL.clue,parts=clue?[]:CO.prereqs(id).filter(x=>S[x]).slice(0,2),T=[],lvl=clue?HL.cd|0:Math.min(1,CO.levelsDone(P(),id));
  parts.forEach(x=>{T.push(lessonTask('part',mk(x,0),`This idea is built from a simpler one: <b>${esc(S[x].title)}</b>.${trickHTML(S[x],{nopic:1})}`,{cid:x}))});
  let p=mk(id,lvl);for(let i=0;i<4&&clue&&!(p.steps&&p.steps.length);i++)p=mk(id,lvl);for(let i=0;i<6&&!(p.steps&&p.steps.length);i++)p=mk(id,i%2);
  if(p.steps&&p.steps.length){T.push(lessonTask('read',p,readIntro(p,1),{rs:1}));
    p.steps.forEach((s,i)=>{s.ref=Object.assign({},p.ref,{step:i})});
    p.steps.forEach((s,i)=>T.push(lessonTask('step',s,`Step ${i+1} of ${p.steps.length}`,{how:p.how[i]||p.how[p.how.length-1]})));
    T.push(lessonTask('whole',p,'Put the steps together. What is the answer to the whole problem?',{show:true}))}
  else T.push(lessonTask('read',p,readIntro(p,0),{rs:0}));
  if(!clue||!(p.steps&&p.steps.length))T.push(lessonTask('try',mk(id,lvl),clue?'Now try one like it.':'Your turn: one on your own. Use your paper.'));
  HL.tasks=T;HL.ti=-1;HL.adone=null;HL.afterTasks=finishLesson;HL.stage='lesson';HL.rec.parts=parts;HL.rec.right=0;HL.rec.total=T.filter(t=>t.kind!=='read').length;
  $('#hlLessonTitle').textContent='Step by step';nextTask()}
function nextTask(){disarm();HL.ti++;const t=HL.tasks[HL.ti];if(!t){HL.afterTasks();return}HL.task=t;HL.tries=0;
  const n=HL.tasks.length,box=$('#hlTask');$('#hlTaskN').textContent=`${HL.ti+1} of ${n}`;
  /* a step, or putting the steps together: the problem stays in view with its picture, and each finished step is a
     line of work under it */
  const ri=t.kind==='step'||t.kind==='whole'?HL.tasks.slice(0,HL.ti).map(x=>x.kind).lastIndexOf('read'):-1,par=ri>=0?HL.tasks[ri].p:null,
    work=par?HL.tasks.slice(ri+1,HL.ti).filter(x=>x.kind==='step').map(x=>stepLine(x.p)):[];
  box.innerHTML=(par?`<div class="hl-prob"><details class="hl-pt" open><summary class="hl-k">The problem</summary><div class="hv-q">${par.html||par.text}</div></details>${par.vis?`<div class="hv-vis">${par.vis}</div>`:''}${work.length?`<div class="hl-k">Your work so far</div><ol class="hl-work">${work.map((h,i)=>`<li${i===work.length-1?' class="new"':''}>${h}</li>`).join('')}</ol>`:''}</div>`:'')+`<div class="hl-intro">${t.intro}</div>${t.kind==='read'?'':`<div class="hv-q">${t.kind==='whole'?'':(t.p.html||t.p.text)}</div>${t.kind!=='whole'&&t.p.vis&&t.kind!=='step'?`<div class="hv-vis">${t.p.vis}</div>`:''}`}`;
  {const pt=box.querySelector('.hl-pt');if(pt)pt.firstElementChild.onclick=e=>{if(!pt.classList.contains('fold')){e.preventDefault();return}pt.dataset.user='1';requestAnimationFrame(()=>fitHL())}}
  $('#hlFb').hidden=true;$('#hlFb').innerHTML='';const area=$('#hlAns');area.innerHTML='';$('#answerArea').innerHTML='';
  if(t.kind==='read'){HL.ask=false;KP=null;area.hidden=true;$('#hlCheck').hidden=true;$('#hlNext').hidden=false;$('#hlNext').textContent='Got it, next';Narr.speak(strip2(t.intro))}
  else{HL.ask=true;area.hidden=false;buildKeypad(area,t.p);$('#hlCheck').hidden=false;$('#hlNext').hidden=true;Narr.speak(strip2(t.intro)+'. '+(t.kind==='whole'?'':(t.p.say||strip2(t.p.text))))}
  hlSave()}
function taskAnswer(){if(!HL||!HL.ask||!KP)return;const v=MW.parse(KP.p,KP.raw);if(v==null){toast(KP.raw?'That isn’t a whole answer yet.':'Type your answer first.');return}
  if(!armed('hlCheck','Tap again to check',HL.task))return;
  const t=HL.task,p=t.p,ok=MW.eqAns(p,v);HL.tries++;logAnsHelp(ok&&HL.tries===1);
  if(ok){HL.ask=false;if(HL.tries===1&&t.kind!=='check')HL.rec.right++;if(t.kind==='check')HL.rec.check=HL.tries===1;if(HL.tries===1)Snd.right(1);else Snd.again();cheer(HL.tries===1,0,true);
    const say=t.kind==='step'&&t.how?strip2(t.how):p.how[p.how.length-1]?strip2(p.how[p.how.length-1]):'';
    hlFb('good',`<div class="fb-top"><div class="fb-h"><span class="fb-ck">${CHECK_SVG}</span><span>${pickOne(['Yes!','Right!','Nice!'])}</span></div></div>${t.kind==='step'&&t.how?`<div>${t.how}</div>`:t.kind==='part'||t.kind==='check'||t.kind==='try'?`<div>${p.how[p.how.length-1]}</div>`:t.kind==='whole'?`<div>${p.how[p.how.length-1]}</div>${p.howVis?`<div class="hv-vis">${p.howVis}</div>`:''}`:''}`);Narr.speak(pickOne(['Yes!','Right!','Nice!'])+' '+say);toNext()}
  else if(HL.tries===1){Snd.wrong();const d=CO.diagnose(p,v);hlFb('try',`<div class="fb-h">Not quite. Try again!</div><div>${d.why||'Hint: '+(p.hint||p.how[0])}</div>`);Narr.speak('Not quite. '+strip2(d.why||p.hint||p.how[0]));KP.raw='';kpRender();markAnswer(false)}
  else{HL.ask=false;if(t.kind==='check')HL.rec.check=false;Snd.wrong();hlFb('bad',`<div class="fb-h">The answer is ${MW.ansShow(p)}</div><ol class="steps">${p.how.map(h=>`<li>${stepHTML(h)}</li>`).join('')}</ol>`);Narr.speak('The answer is '+strip2(MW.ansShow(p))+'. '+p.how.map(strip2).join(' '));toNext()}}
function hlFb(cls,html){const f=$('#hlFb');f.hidden=false;f.className='feedback '+cls;f.innerHTML=html}
function toNext(){HL.adone=HL.ti;hlSave();$('#hlCheck').hidden=true;$('#hlNext').hidden=false;$('#hlNext').textContent=HL.ti>=HL.tasks.length-1?'Finish':'Next'}
function logAnsHelp(ok){const p=P(),k=CO.dayKey(Date.now()),e=p.log[k]||(p.log[k]={n:0,ok:0,ms:0});e.hq=(e.hq|0)+1;if(ok)e.hok=(e.hok|0)+1}
$('#hlCheck').onclick=()=>{Snd.init();taskAnswer()};
$('#hlNext').onclick=()=>{Snd.click();Narr.stop();nextTask()};
function finishLesson(){HL.stage='feel2';HL.ask=false;KP=null;hlSave();$('#hlLesson').hidden=true;$('#hlFeel').hidden=false;$('#hfQ').textContent='How do you feel about it now?';
  Narr.speak(`You got ${HL.rec.right} of ${HL.rec.total} right. How do you feel about it now?`);
  feelButtons($('#hfBtns'),f=>{HL.rec.lesson=f;saveHelp();$('#hlFeel').hidden=true;$('#hlDone').hidden=false;
    $('#hdText').textContent=f==='yes'?'Great work! Back to practice, and keep your paper handy.':f==='some'?'Good effort. Practice makes it stick. The hints and step-by-step help are there when you need them.':'That is OK. Ask a grown-up to sit with you on this one. Your parent can see that this concept needs help.';
    if(HL.clue)$('#hdText').textContent=HL.back==='questions'?(f==='no'?'That is OK. On to the next question.':'Good work. On to the next question.'):(f==='no'?'That is OK. Try your problem again, and use the hint if you need it.':'Good work. Now try your problem again.');
    Narr.speak($('#hdText').textContent);$('#hdBtn').textContent=HL.clue?(HL.back==='questions'?'Back to my questions':'Back to my problem'):HL.fromRound?'Back to practice':'Back to the concept'})}
function saveHelp(){const p=P(),r=Object.assign({},HL.rec);if(!HL.counted){HL.counted=1;blkAdd(Date.now()-(HL.rec.t||Date.now()),0,0,12*60000)}p.help=(p.help||[]).concat([r]).slice(-60);hlEnd();persist()}
$('#hdBtn').onclick=()=>{Snd.click();Narr.stop();const h=HL;HL=null;hlEnd();if(h&&h.fromRound&&RD){show('play');applyWorld(lookOf(player),sceneLevel(P()));$('#playHero').innerHTML=charSVG(charOf(P(),lookOf(player)),'neutral');nextQ()}else if(h&&h.fromRound&&liveRound(P()))resumeRound();else if(h)openLesson(h.id);else openHub()};
$('#hlBack').onclick=()=>{Snd.click();Narr.stop();const h=HL;if(h&&h.stage!=='video'&&h.rec&&!h.saved&&(h.rec.video||h.rec.check!=null)){h.rec.quit=true;HL.rec.lesson=HL.rec.lesson||null;saveHelp()}HL=null;hlEnd();if(CLOUD&&player)Net.schedule(player);if(h&&h.fromRound&&RD){show('play');nextQ()}else if(h&&h.fromRound&&liveRound(P()))resumeRound();else if(h)openLesson(h.id);else openHub()};
document.addEventListener('keydown',e=>{if(screen!=='help'||!HL||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'){e.preventDefault();if(!$('#hlNext').hidden&&!$('#hlLesson').hidden)$('#hlNext').click();else if(!$('#hlCheck').hidden&&!$('#hlLesson').hidden)$('#hlCheck').click();return}
  if(!HL.ask||!KP)return;if(/^\d$/.test(e.key))kpPress(e.key);else if(e.key==='Backspace'){e.preventDefault();kpPress('⌫')}else if(e.key==='.'||e.key==='/'||e.key==='-'){e.preventDefault();kpPress(e.key)}else if(e.key===' '){e.preventDefault();kpPress(' ')}else if(e.key==='r'||e.key==='R')kpPress('r')});

/* ---------- parent view ----------
   One report per child, read from the online save: grade level overall and by domain, an estimated national
   percentile (NWEA MAP Growth 2025 norms), practice over the last two weeks, what is mastered, in progress and tricky,
   and the placement check. All the numbers come from CO.report, which node tests. */
let PV=null;
const fmtGE=ge=>ge>=13?'12.9+':ge.toFixed(1);
function gradeWords(ge){if(ge>=13)return 'beyond 12th grade';const g=Math.floor(ge),f=ge-g;return (f<1/3?'early ':f<2/3?'mid-':'late ')+ord(g)+' grade'}
function diffWords(d){const a=Math.abs(d);if(a<0.25)return {cls:'on',icon:'●',t:'On grade level'};return d>0?{cls:'up',icon:'▲',t:a.toFixed(1)+' grade'+(a>=1.05?'s':'')+' ahead'}:{cls:'down',icon:'▼',t:a.toFixed(1)+' grade'+(a>=1.05?'s':'')+' behind'}}
const pctWord=n=>n+(n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th');
const mins=ms=>{const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const accTxt=(r,n)=>n?Math.round(100*r/n)+'%':'—';
const dShort=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const savedAt=t=>{const d=new Date(t),tm=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});return new Date().toDateString()===d.toDateString()?'at '+tm:dShort(t)+' at '+tm};
const dLong=t=>new Date(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
function openParent(id){PV=id||PV||(KIDS.find(k=>saves[k.id]&&CO.masteredCount(saves[k.id]))||KIDS[0]).id;show('parent');applyWorld(lookOf(PV),3);renderParent();if(CLOUD){Net.refresh();KIDS.forEach(k=>Arch.load(k.id).then(()=>Arch.sync(k.id)))}}
function renderParent(){const keep=pvKeep(),k=kid(PV),p=saves[PV]?saves[PV]:blank(),grade=gradeOf(k),R=CO.report(p,grade),O=R.overall;applyWorld(lookOf(PV),3);
  $('#pvTabs').innerHTML=KIDS.map(x=>`<button type="button" class="tog" data-kid="${x.id}" aria-pressed="${x.id===PV}">${x.name}</button>`).join('');
  $('#pvTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{Snd.click();PV=b.dataset.kid;renderParent()});
  const out=[];const card=(h,body,cls)=>out.push(`<div class="card pv-card${cls?' '+cls:''}"><h3>${h}</h3>${body}</div>`);
  const head=`<div class="pv-head"><div><div class="pv-name">${esc(k.name)}</div><div class="pv-sub">${ord(grade)} grade · report for ${dLong(R.now)} · week ${Math.round(R.week)} of 36 in the school year${p.updated?` · progress saved ${savedAt(p.updated)}, updates on its own`:''}</div></div><button type="button" class="btn btn-ghost btn-sm pv-goto" data-goto="pvBlocks">Review past blocks</button></div>`;
  if(!R.placed&&!R.answered&&!R.mastered){out.push(`<div class="card pv-card">${head}${assessRow(k,p)}<p class="pv-p">${esc(k.name)} hasn't started yet. The report fills in once the placement check is done; it finds which concepts ${esc(k.name)} already knows.</p></div>`);out.push(blockSetCard(k,p),ttCard(k,p),ldCard(k,p));$('#pvBody').innerHTML=out.join('');wireAssess(k);wireBlockSet(k);return}
  /* summary tiles */
  const dw=diffWords(O.diff),ceilO=O.ceil?'+':'';
  const tiles=[[fmtGE(O.ge)+ceilO,'Grade level',`${gradeWords(O.ge)}; the average ${ord(grade)} grader is at ${R.expect.toFixed(1)} now`],
    [R.placed?`${pctWord(R.pct.pct)}`:'—','National percentile',R.placed?'estimate from NWEA 2025 national norms':'after the placement check'],
    [String(R.mastered),'Concepts mastered',`${R.byPlacement} from the placement check or assessments, ${R.mastered-R.byPlacement} learned in the game${R.learnedWeek?`, ${R.learnedWeek} this week`:''}`],
    [accTxt(R.month.ok,R.month.n),'Right first try',R.month.n?`last 30 days, ${R.month.n} problems`:'no practice problems yet'],
    [String(R.blocks.count),'Blocks done',R.blocks.count?`${R.blocks.asm} assessment, ${R.blocks.prac} practice · ${mins(R.blocks.ms)} in all`:'none yet'],
    [String(R.streak),'Day streak',`${R.streak===1?'day in a row':'days in a row'} · ${mins(R.week7.ms)} this week`]];
  const strong=R.domains.slice().sort((a,b)=>b.diff-a.diff),weak=strong.slice().reverse();
  let sum=`${esc(k.name)} is working at about a <b>${gradeWords(O.ge)}</b> level overall (${fmtGE(O.ge)}${ceilO}), <b>${dw.t.toLowerCase()}</b>${dw.cls==='on'?'':' compared with the average '+ord(grade)+' grader at this point in the year'}.`;
  if(R.placed)sum+=` That is about the <b>${pctWord(R.pct.pct)} percentile</b> nationally${O.ceil?' or higher':''}.`;
  sum+=` Strongest: ${esc(strong[0].name)} (${fmtGE(strong[0].ge)}). Most room to grow: ${esc(weak[0].name)} (${fmtGE(weak[0].ge)})${weak[1].ge<strong[0].ge?` and ${esc(weak[1].name)} (${fmtGE(weak[1].ge)})`:''}.`;
  const BT=R.blocks,pl_=(n,w)=>n+' '+w+(n===1?'':'s');
  const conf=(BT.count?`These numbers are worked out from every block ${esc(k.name)} has done, not from the assessment alone: ${pl_(BT.asm,'assessment block')} (${pl_(BT.asmQ,'question')}) and ${pl_(BT.prac,'practice block')} (${pl_(BT.pracN,'problem')}). Assessment blocks place what she already knows; practice blocks add what she masters, and memory checks take away anything that slipped. `:'No blocks done yet. ')+
    {none:'Until an assessment is at least half done, the grade levels only count concepts mastered in practice.',low:'With this few questions they are rough, and they firm up with every block.',medium:'That is a fair amount of work, so they are reasonably firm.',high:'That is a lot of work, so they are firm.'}[R.confidence];
  out.push(`<div class="card pv-card">${head}${assessRow(k,p)}<div class="pv-tiles">${tiles.map(t=>`<div class="sbox pv-tile"><b>${t[0]}</b><span>${t[1]}</span><small>${t[2]}</small></div>`).join('')}</div><p class="pv-p">${sum}</p>${R.partial?`<p class="pv-p"><b>The ${checkName(p.pre).toLowerCase()} is not finished:</b> ${R.placement.parts.filter(x=>x.done).length} of ${R.placement.parts.length} parts done. Its finished parts count so far, together with every practice block. The numbers update after every block, on any device, and are worked out again when ${esc(k.name)} finishes it.</p>`:''}${floorOf(k)?`<p class="pv-p pv-soft">${esc(k.name)} is set to start at ${ord(floorOf(k))} grade: every concept below that counts as known, and a memory check spot-checks one or two of them in each practice block.</p>`:''}<p class="pv-p pv-soft">${conf}</p></div>`);
  out.push(blockSetCard(k,p),tuneCard(k,p),ttCard(k,p),ldCard(k,p));
  /* grade level by domain */
  const lo=2,hi=Math.max(grade+3,Math.ceil(Math.max(...R.domains.map(d=>d.ge),O.ge)+0.5)),X=v=>((clamp(v,lo,hi)-lo)/(hi-lo)*100).toFixed(2);
  const ticks=[];for(let g=lo;g<=hi;g++)ticks.push(`<span style="left:${X(g)}%">${g}</span>`);
  const row=(name,about,d,acc,extra)=>{const w=diffWords(d.diff);return `<div class="pv-dom"><div class="pv-dom-h"><b>${esc(name)}</b><span class="pv-ge">${fmtGE(d.ge)}${d.ceil?'+':''}</span><span class="pv-chip ${w.cls}">${w.icon} ${w.t}</span></div>${about?`<small class="pv-soft">${esc(about)}</small>`:''}
    <div class="pv-track" data-tip="${esc(name)}: ${fmtGE(d.ge)}${d.ceil?'+':''} (${gradeWords(d.ge)}). The average ${ord(grade)} grader is at ${R.expect.toFixed(1)}."><i class="pv-fill" style="width:${X(d.ge)}%"></i><i class="pv-now" style="left:${X(R.expect)}%"></i></div>
    <small class="pv-soft">${d.atGrade} of ${d.atGradeTotal} concepts through ${ord(grade)} grade mastered · right first try ${acc}${extra||''}</small></div>`};
  card('Grade level by area',`<p class="pv-p pv-soft">The bar is the grade level; the line marks where the average ${ord(grade)} grader is now (${R.expect.toFixed(1)}). A + means everything the placement check covered is mastered, so the true level may be higher.</p>
    ${row('Overall','',O,accTxt(O.r,O.r+O.w))}<div class="pv-sep"></div>${R.domains.map(d=>row(d.name,d.about,d,accTxt(d.r,d.r+d.w),d.first>grade+1?` · starts in ${ord(d.first)} grade`:'')).join('')}<div class="pv-ticks">${ticks.join('')}</div><div class="pv-axis">grade level</div>`);
  /* percentile */
  if(R.placed){const P0=R.pct;card('National percentile (estimate)',`<p class="pv-p">About the <b>${pctWord(P0.pct)} percentile</b>${O.ceil?' or higher':''} among U.S. ${ord(grade)} graders at this point in the school year.</p>
    <p class="pv-p pv-soft">How: a grade level of ${fmtGE(O.ge)} matches a MAP Growth math score of about ${Math.round(P0.rit)}, the national average for students at that point in school. The national average for ${ord(grade)} graders now is ${Math.round(P0.mean)}, with a spread (standard deviation) of ${Math.round(P0.sd)}, so ${Math.round(P0.rit)} sits at the ${pctWord(P0.pct)} percentile.${R.ceilPct!=null?` The placement check went up to ${ord(R.capG)} grade, so for now the highest this can show is about the ${pctWord(R.ceilPct)} percentile; it rises as harder concepts are mastered.`:''}</p>
    <p class="pv-p pv-soft">This is an estimate from the game, not a test score. A school MAP or other standardized test is the real measure.</p>`)}
  const CW=clamp(($('#pvBody').clientWidth||640)-36,300,640);
  out.push(histCard(k,p,grade,CW));out.push(qsetCard(p));
  /* now, mastered, attention */
  const cur=R.current,cl=id=>`<div>${esc(conceptName(id))} <small class="pv-soft">${ord(S[id].g)} grade · ${esc(strandName(id))}</small></div>`;
  card('Working on now',`${cur?`<p class="pv-p">Next on the path: <b>${esc(conceptName(cur))}</b> (${ord(S[cur].g)} grade, ${esc(strandName(cur))}).</p>`:''}
    ${R.working.length?`<ul class="pv-list">${R.working.slice(0,8).map(w=>`<li>${cl(w.id)}<span>level ${w.lv+1} of 3 · ${accTxt(w.r,w.r+w.w)} right</span></li>`).join('')}</ul>`:'<p class="pv-p pv-soft">Nothing in progress yet.</p>'}
    <p class="pv-p pv-soft">${R.due} mastered concept${R.due===1?' is':'s are'} due for review.</p>`);
  out.push(blocksCard(k,p));
  {const RT=R.retention;card('Memory checks',`<p class="pv-p">${RT.checked?`${RT.pass} passed, ${RT.shaky} a little wobbly, ${RT.lapses} needed a refresh.`:'No memory checks yet.'} ${RT.due} concept${RT.due===1?'':'s'} due for a check now.</p>${RT.early.left+RT.early.checked+RT.early.vouched?`<p class="pv-p"><b>Earlier-grade spot checks:</b> ${RT.early.checked+RT.early.vouched+RT.early.left} concept${RT.early.checked+RT.early.vouched+RT.early.left===1?' was':'s were'} counted as known without being practised here (placed by a check, or below the starting grade). ${RT.early.checked} checked so far${RT.early.vouched?`, which also vouch for ${RT.early.vouched} just before them`:''}${RT.early.slipped?`; ${RT.early.slipped} needed a refresh`:''}. ${RT.early.left} still to check, one or two in each practice block, the most advanced first.</p>`:''}${R.fastChecks?`<p class="pv-p pv-soft">${R.fastChecks} memory check${R.fastChecks===1?' was':'s were'} answered too fast to count (under 7 seconds a problem). Nothing changed, and those ideas come back later.</p>`:''}${RT.lapsed.length?`<p class="pv-p"><b>Being mastered again:</b></p><ul class="pv-list">${RT.lapsed.map(x=>`<li>${cl(x.id)}<span>slipped ${dShort(x.at)}</span></li>`).join('')}</ul>`:''}${RT.recent.length?`<p class="pv-p"><b>Latest checks:</b></p><ul class="pv-list">${RT.recent.slice(0,8).map(x=>`<li>${cl(x.id)}<span>${x.res==='pass'?'held':x.res==='shaky'?'wobbly':'slipped'} · ${dShort(x.at)}</span></li>`).join('')}</ul>`:''}<p class="pv-p pv-soft">Each mastered concept is checked again 1, 3, 9, 27 and 81 days later: two problems, no hints, no feedback until the end. One that slipped goes back on the path ahead of anything new and must be mastered again. When ${esc(k.name)} struggles with a concept, the ideas it is built on are checked too.</p>`)}
  card('Recently mastered',R.learned.length?`<ul class="pv-list">${R.learned.slice(0,10).map(x=>`<li>${cl(x.id)}<span>${dShort(x.at)}${x.how==='test'?' · tested out':''}</span></li>`).join('')}</ul>`:'<p class="pv-p pv-soft">Nothing mastered in practice yet. Concepts from the placement check are counted above.</p>');
  const att=R.spots.map(s=>`<li>${cl(s.id)}<span>tricky spot · missed ${s.n}× · ${s.ok} of 3 fixed</span>${s.why?`<small class="pv-soft">${esc(s.why)}</small>`:''}</li>`).concat(R.hard.filter(h=>!R.spots.some(s=>s.id===h.id)).slice(0,6).map(h=>`<li>${cl(h.id)}<span>${Math.round(h.acc*100)}% right first try (${h.r+h.w} tries)</span></li>`));
  card('Needs attention',att.length?`<ul class="pv-list">${att.join('')}</ul>`:'<p class="pv-p pv-soft">Nothing stands out. Tricky spots (mistakes that point at an earlier idea) and concepts under 75% right show up here.</p>');
  /* help lessons */
  const FW={yes:'got it',some:'a little',no:'not yet'};
  if(R.help.length)card('Help lessons',`<p class="pv-p pv-soft">A help lesson (a short narrated video, then the idea broken into smaller steps) starts when ${esc(k.name)} misses a concept twice in a round, presses “I have no clue” (offered after 3 minutes on one problem), or opens one from a concept's page. After the video and again at the end, she says how well she understood.</p><ul class="pv-list">${R.help.map(h=>`<li><div>${esc(conceptName(h.id))} <small class="pv-soft">${dShort(h.t)}${h.from==='lesson'?' · she opened it':''}</small></div><span>video: ${FW[h.video]||'—'} · quick check ${h.check==null?'—':h.check?'right':'missed'} · steps ${h.right!=null?h.right+' of '+h.total:'—'} · at the end: ${FW[h.lesson]||(h.quit?'stopped early':'—')}</span></li>`).join('')}</ul>`);
  /* placement */
  if(R.placement){const PL=R.placement,asked=PL.parts.reduce((a,x)=>a+x.asked,0),right=PL.parts.reduce((a,x)=>a+x.right,0),sk=PL.parts.reduce((a,x)=>a+x.skipped,0);
    const bl=PL.bms.length?` Blocks took ${PL.bms.map(ms=>mins(ms)).join(', ')} (each planned at about 20 minutes; the rest is re-planned at her pace).`:'';
    card(PL.by==='parent'?'Latest assessment':'Placement check',`<p class="pv-p">${PL.done?'Finished':'In progress, last worked on'} ${PL.t?dShort(PL.t):''}: ${right} of ${asked} questions right${sk?`, ${sk} skipped as not learned yet`:''}. It checked up to ${ord(PL.cap)} grade.${bl}${asked>=8&&right/asked<0.5&&PL.done?' Under half right is low for the start of the check. If it was rushed, Redo placement check (in the game’s Settings) runs it again; concepts mastered so far stay mastered.':''}</p>
      <table class="pv-table"><tr><th>Part</th><th>Right</th><th>Starts at</th></tr>${PL.parts.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.right} of ${x.asked}${x.skipped?` (${x.skipped} skipped)`:''}</td><td>${!x.done&&x.redo?'asked again: went by too fast'+(x.prev?` (${x.prev.n} in ${Math.max(1,Math.round(x.prev.ms/1000))} s)`:''):!x.done?'not finished':x.start?esc(conceptName(x.start))+` <small class="pv-soft">${ord(S[x.start].g)}</small>`:'all mastered'}</td></tr>`).join('')}</table>`)}
  card('How these numbers are worked out',`<ul class="pv-notes">
    <li><b>Grade level</b> = 2.0 (the start of 2nd grade) plus the share of each grade's Common Core concepts that are mastered. All of 2nd grade and half of 3rd gives 3.5. Extras beyond the Common Core don't count. The average student is at their grade plus the share of the school year gone (36 weeks from mid-August, breaks left out), so ${R.expect.toFixed(1)} for a ${ord(grade)} grader today.</li>
    <li><b>Mastered</b> means 3 right in a row, first try and no hint, at each of the 3 levels (2 to 5 in an area that tailoring has adjusted, listed under Tailored above); or a test-out (5 hard ones in a row); or placed by the placement check. A concept that fails a memory check stops counting until it is mastered again.</li>
    <li><b>Blocks</b>: everything is counted across every block done so far, assessment and practice together. Assessment blocks place what she already knows; practice blocks master new concepts; memory checks inside them keep or take away what was counted before. The Blocks card lists every block and every question in it.</li>
    <li><b>Practice</b> comes in blocks planned at about ${CO.bminOf(p)} minutes (set under Practice blocks above): a memory check when concepts are due, then the next concept on the path. The path never moves past a concept until it is mastered. A block is never cut off by the clock; it ends when its problems are done. How long it took (answering, at most 4 minutes a problem, and help lessons) compared with an average kid, and how hard the concept is (written methods and word problems take longer), set the size of the next block.</li>
    <li><b>Percentile</b> uses the NWEA MAP Growth 2025 national norms for math (student achievement, Technical Manual Table A.1: mean and standard deviation by grade in fall, winter and spring). The grade level becomes the average score for that point in school, compared with ${ord(grade)} graders today. It assumes ${esc(k.name)} is like a typical student at that grade level, so treat it as a rough guide.</li>
    <li><b>Right first try</b> counts every problem answered in practice, review and tricky-spot rounds; break-down steps and placement questions are left out. Time is capped at 5 minutes a problem.</li></ul>`);
  $('#pvBody').innerHTML=out.join('');$('#pvBody').dataset.kid=PV;wireAssess(k);wireReset(k);wireBlockSet(k);wireTune(k);
  $('#pvBody').querySelectorAll('details.pv-qs').forEach(d=>{d.addEventListener('toggle',()=>{const b=d.querySelector('.pv-qbody');if(d.open&&!b.innerHTML)b.innerHTML=d.dataset.bi!=null?blockBody(BSETS[+d.dataset.bi]):qsetOpen(+d.dataset.qi,+d.dataset.t0||0)});if(keep.kid===PV&&keep.open.includes(d.dataset.t0))d.open=true});window.scrollTo(0,keep.kid===PV?keep.y:0);
  $('#pvBody').querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{Snd.click();PVR=b.dataset.range;renderParent()})}
/* ---------- every question of each assessment, for parents: the exact question when its seed was saved, otherwise
   one like it; what she typed when it was wrong ---------- */
let QSETS=[];
/* the parent view redraws itself whenever new progress arrives (every block, from any device): it keeps the question sets
   that were open and the place on the page */
function pvKeep(){const b=$('#pvBody');return {kid:b.dataset.kid||null,y:window.scrollY,open:[...b.querySelectorAll('details.pv-qs[open]')].map(d=>d.dataset.t0)}}
function asmQs(p,a){if(Array.isArray(a.q))return a.q;const pre=p.pre;return pre&&pre.st&&(pre.started||pre.t)===a.t0?CO.asmQuestions(pre):[]}
function qsetCard(p){const pre=p.pre,AL=(p.asm||[]).slice().reverse(),t0=pre&&(pre.started||pre.t);
  const list=(pre&&pre.st&&!AL.some(a=>a.t0===t0)&&pre.order.some(s=>pre.st[s].log.length)?[{t0,t:pre.t,by:pre.by,done:!!pre.done}]:[]).concat(AL);
  QSETS=list.map(a=>asmQs(p,a));QLIST=list;if(!list.length)return '';
  return `<div class="card pv-card"><h3>Questions asked</h3><p class="pv-p pv-soft">Every question of each assessment and placement check, part by part, with the right answer and how she answered. Open one to see it.</p>${list.map((a,i)=>{const Q=QSETS[i],c=Q.filter(q=>!q[8]),ok=c.filter(q=>q[3]).length,sk=c.filter(q=>q[4]).length;
    return `<details class="pv-qs" data-qi="${i}" data-t0="${a.t0}"><summary><b>${dShort(a.t0)}${a.t-a.t0>864e5/2?'–'+dShort(a.t):''}</b> ${a.by==='parent'?'assessment':'placement check'}${a.done?'':' (in progress)'} · ${Q.length?`${ok} of ${c.length} right${sk?`, ${sk} skipped`:''}`:'questions not saved'}</summary><div class="pv-qbody"></div></details>`}).join('')}</div>`}
const askOf=q=>(q.parts||[]).filter(x=>x.k==='ask').map(x=>MW.bare(x.h)).join(' ');
/* two-part questions began with the 11/22/2026 build: a record from before that was asked as one question, so it is shown as one */
const TWO_T=Date.UTC(2026,10,22,12),isTwo=(pr,t)=>!!pr.first&&(!t||t>=TWO_T);
const twoPart=(pr,t)=>isTwo(pr,t)?`<small class="pv-soft">Asked in two parts. Part 1: ${esc(askOf(pr.first))} Part 2:</small>`:'';
const ansLine=(pr,t)=>isTwo(pr,t)?`Answers: <b>${MW.ansText(pr.first)}</b>, then <b>${MW.ansText(pr)}</b>`:`Answer: <b>${MW.ansText(pr)}</b>`;
function qsetBody(Q,t0){let h='',last=null;
  Q.forEach(q=>{const [sid,id,d,ok,sk,ms,seed,typed,nc]=q;if(!S[id])return;
    if(sid!==last){last=sid;const st=CO.STR.find(s=>s.id===sid);h+=`<h4 class="pv-h4">${esc(st?st.name:sid)}</h4>`}
    const exact=seed!=null,pr=MW.gen(id,d,MW.makeR(exact?seed:hashStr(id+':'+d)));
    let her;if(sk)her=typed==='no clue'?'Said “I have no clue” after 3 minutes, then did the step-by-step lesson':'Skipped: “I haven’t learned this yet”';else if(ok)her='Right';else if(typed!=null){const v=MW.parse(pr,typed);her='Wrong. She answered '+(v!=null?MW.ansText(pr,v):esc(typed))}else her='Wrong';
    h+=`<div class="pv-q ${sk?'sk':ok?'ok':'no'}${nc?' nc':''}"><div class="pv-qh"><span class="pv-qi">${sk?'–':ok?'✓':'✗'}</span><b>${esc(conceptName(id))}</b><small class="pv-soft">${ord(S[id].g)} grade · ${d>=2?'hard':'medium'} · ${ms<0?`about ${Math.max(1,Math.round(-ms/1000))} s (the part's average)`:Math.max(1,Math.round(ms/1000))+' s'}${nc?' · went by too fast, so the part was asked again':''}</small></div>
      ${exact?'':'<small class="pv-soft">A question like hers (the exact one was not saved before 11/19):</small>'}${twoPart(pr,t0)}<div class="pv-qt">${pr.html||pr.text}</div>${pr.vis?`<div class="pv-qvis">${pr.vis}</div>`:''}
      <div class="pv-qa"><span>${ansLine(pr,t0)}</span><span>${exact||sk||ok?her:her.replace(/\. She answered.*/,'')}</span></div></div>`});
  return h||'<p class="pv-p pv-soft">The questions of this one were not saved.</p>'}
/* ---------- every block, newest first: assessment blocks and practice blocks, each opened to review its questions ---------- */
let BSETS=[];
const BTAG={m:'practice',r:'review',a:'memory check',f:'tricky spot',t:'test-out',s:'break-down step',w:'warm-up'};
function blocksCard(k,p){const L0=CO.blockList(p),T=CO.blockTotals(L0),L=Arch.merge(PV,L0),xa=L.filter(b=>b.arch).length;BSETS=L;RVSRC=[];
  const pl_=(n,w)=>n+' '+w+(n===1?'':'s');
  if(!L.length)return `<div class="card pv-card" id="pvBlocks"><h3>Blocks</h3><p class="pv-p pv-soft">No blocks done yet. Each block is planned at about 20 minutes and sized to ${esc(k.name)}'s pace.</p></div>`;
  const row=(b,i)=>{const what=b.kind==='asm'?`${b.by==='parent'?'Assessment':'Placement check'}, block ${b.i+1} of ${b.of}`:'Practice block',
    st=b.kind==='asm'?(b.done?'':' (in progress)'):b.open?' (in progress)':!b.done?' (unfinished)':'',
    res=b.kind==='asm'?(b.n?`${b.ok} of ${b.n} right${b.sk?`, ${b.sk} skipped`:''}`:'no questions saved'):`${probs(b.n)}, ${b.n?Math.round(100*b.ok/b.n):0}% right first try`;
    return `<details class="pv-qs pv-blk" data-bi="${i}" data-t0="${b.key}"><summary><b>${dShort(b.t||b.t0)}</b> ${what}${st} · ${res} · ${Math.max(1,Math.round((b.ms||0)/60000))} min${b.arch?' · <span class="pv-soft">archive</span>':''}</summary><div class="pv-qbody"></div></details>`};
  return `<div class="card pv-card" id="pvBlocks"><h3>Blocks</h3><p class="pv-p">${pl_(T.count,'block')} so far: ${pl_(T.asm,'assessment block')} (${T.asmOk} of ${T.asmQ} right) and ${pl_(T.prac,'practice block')} (${T.pracN?Math.round(100*T.pracOk/T.pracN):0}% of ${pl_(T.pracN,'problem')} right first try), ${mins(T.ms)} in all. The report above is worked out from all of them together.</p>
    <p class="pv-p pv-soft">Open a block to see every question in it, the right answer and how ${esc(k.name)} answered, or go through them one at a time. Every block is saved for good in the block archive${xa?`; ${pl_(xa,'older block')} the report no longer counts ${xa===1?'is':'are'} listed from there, for review only`:''}.${CLOUD&&!Arch.has(PV)?' Loading the archive…':''}</p>${L.map(row).join('')}
    ${paceNote(p,k)}</div>`}
/* how the next block is planned: her last practice blocks in minutes, her pace from them, and the plan */
function paceNote(p,k){const H=(p.bhist||[]).filter(b=>b&&b.t0).slice(-5).reverse(),m=H.map(b=>Math.max(1,Math.round(CO.blockMin(b)))),pc=CO.calPace(p);
  return `<p class="pv-p pv-soft">Next practice block: about ${probs(CO.blockGoal(p))}, planned at 20 minutes. ${m.length?`${esc(k.name)}'s last ${m.length===1?'block':m.length+' practice blocks'} took ${m.join(', ')} minutes (newest first). `:''}She works at about ${pc.toFixed(1)}× the time an average kid takes, worked out from her last 5 blocks with the newest counting most. During a block, when she is going faster than planned, problems are added at the end of each round so it still runs about 20 minutes. A block that runs long is never cut short; the next one is planned smaller.</p>`}
function rvButtons(src){const I=rvItems(src);if(!I.length)return '';const miss=I.filter(x=>x.cls!=='ok').length,ix=RVSRC.push(src)-1;
  return `<div class="pv-rvrow"><button type="button" class="btn btn-sm" data-rv="${ix}" data-f="all">Go through one at a time (${I.length})</button>${miss?`<button type="button" class="btn btn-ghost btn-sm" data-rv="${ix}" data-f="miss">Only the ones not right first try (${miss})</button>`:''}</div>`}
function blockBody(b){if(!b)return '';
  if(b.kind==='asm'){const parts=(b.parts||[]).map(sid=>{const st=CO.STR.find(x=>x.id===sid);return st?st.name:sid});
    return `<p class="pv-p pv-soft">${parts.length?'Parts: '+esc(parts.join(', '))+'. ':''}${b.est?'Date worked out from the daily log. ':''}${mins(b.ms||0)}.</p>`+(b.q&&b.q.length?rvButtons(b)+qsetBody(b.q,b.t||b.t0):'<p class="pv-p pv-soft">No questions were saved for this block.</p>')}
  const nm=a=>a.filter(id=>S[id]).map(id=>esc(conceptName(id))).join(', '),L=[];
  if(b.mastered.length)L.push(`<b>Mastered:</b> ${nm(b.mastered)}`);
  if(b.refreshed.length)L.push(`<b>Mastered again:</b> ${nm(b.refreshed)}`);
  if(b.seen)L.push(`<b>Memory check:</b> ${b.held} of ${b.seen} still strong${b.lapsed.length?`; to refresh: ${nm(b.lapsed)}`:''}`);
  let h=L.length?`<p class="pv-p">${L.join('<br>')}</p>`:'';
  if(!b.q)return h+'<p class="pv-p pv-soft">The problems of this block were not saved (blocks before Nov 21 kept only the totals). From now on every problem is.</p>';
  h+=rvButtons(b);let last=null;
  b.q.forEach(q=>{const [id,d,seed,step,tag,ok1,ok,ms,typed,sk]=q;if(!S[id])return;
    let pr=null;try{pr=seed!=null?fromRef(step!=null?{id,d:d|0,seed,step}:{id,d:d|0,seed}):MW.gen(id,d|0,MW.makeR(hashStr(id+':'+d)))}catch(e){pr=null}if(!pr)return;
    if(id!==last){last=id;h+=`<h4 class="pv-h4">${esc(conceptName(id))} <small class="pv-soft">${ord(S[id].g)} grade</small></h4>`}
    const good=ok1||(tag==='a'&&ok),clue=typed==='no clue',fa=clue?' (after “I have no clue” and the step-by-step lesson)':typed!=null?` (first answer ${esc(typed)})`:'';
    const her=sk?(clue?'Said “I have no clue”, then did the step-by-step lesson':'Skipped'):tag==='a'?(ok?'Right':'Wrong'+(typed!=null?'. She answered '+esc(typed):'')):ok1?'Right first try':ok?'Right on the second try'+fa:'Missed twice, then shown the answer'+fa;
    h+=`<div class="pv-q ${sk?'sk':good?'ok':'no'}"><div class="pv-qh"><span class="pv-qi">${sk?'–':good?'✓':ok?'~':'✗'}</span><b>${esc(BTAG[tag]||'practice')}</b><small class="pv-soft">${['easy','medium','hard'][d|0]||''} · ${Math.max(1,Math.round(ms/1000))} s</small></div>
      ${twoPart(pr,b.t||b.t0)}<div class="pv-qt">${pr.html||pr.text}</div>${pr.vis?`<div class="pv-qvis">${pr.vis}</div>`:''}<div class="pv-qa"><span>${ansLine(pr,b.t||b.t0)}</span><span>${her}</span></div></div>`});
  return h||'<p class="pv-p pv-soft">No problems in this block.</p>'}
/* ---------- history: charts over a chosen span ---------- */
let PVR='30d';
const RANGES=[['7d','7 days'],['30d','30 days'],['3m','3 months'],['1y','1 year'],['all','All']];
const niceMax=v=>{if(v<=0)return 1;const e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return (f<=1?1:f<=2?2:f<=5?5:10)*e};
function histCard(k,p,grade,CW){const H=CO.history(p,grade,PVR),B=H.buckets,U=H.unit,W=CW,L=40,RP=12,T=10,BOT=24,xw=(W-L-RP)/B.length,cx=i=>L+xw*(i+.5);
  const per=U==='day'?'day':U==='week'?'week':'month';
  const when=o=>U==='month'?new Date(o.a).toLocaleDateString('en-US',{month:'long',year:'numeric'}):U==='week'?'Week of '+dShort(o.a):dShort(o.a);
  const tick=o=>{const d=new Date(o.a);return U==='month'?d.toLocaleDateString('en-US',{month:'short'}):PVR==='7d'?d.toLocaleDateString('en-US',{weekday:'short'}):(d.getMonth()+1)+'/'+d.getDate()};
  const every=Math.max(1,Math.ceil(B.length/(W<420?5:8))),xAxis=h=>B.map((o,i)=>i%every?'':`<text x="${cx(i).toFixed(1)}" y="${h-6}" text-anchor="middle" class="pv-axt">${tick(o)}</text>`).join('');
  const hit=(i,h,tip)=>`<rect x="${(cx(i)-xw/2).toFixed(1)}" y="${T}" width="${Math.max(1,xw).toFixed(1)}" height="${h-T-BOT}" class="pv-hitbar" data-tip="${esc(tip)}"/>`;
  const grid=(ys,lo,hi,step,fmt)=>{let g='';for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${L}" x2="${W-RP}" y1="${ys(v).toFixed(1)}" y2="${ys(v).toFixed(1)}" class="pv-grid"/><text x="${L-6}" y="${(ys(v)+4).toFixed(1)}" text-anchor="end" class="pv-axt">${fmt(v)}</text>`;return g};
  function line(get,o){const h=o.h||160,ys=v=>T+(o.hi-clamp(v,o.lo,o.hi))/(o.hi-o.lo)*(h-T-BOT);
    const seg=(f,cls)=>{let d='',pen=false;B.forEach((q,i)=>{const v=f(q);if(v==null){pen=false;return}d+=(pen?'L':'M')+cx(i).toFixed(1)+' '+ys(v).toFixed(1);pen=true});return d?`<path d="${d}" class="${cls}"/>`:''};
    const pts=B.map((q,i)=>{const v=get(q);return v==null?'':`<circle cx="${cx(i).toFixed(1)}" cy="${ys(v).toFixed(1)}" r="${B.length>40?2:3}" class="pv-pt"/>`}).join('');
    const marks=(o.marks||[]).map(m=>{const i=B.findIndex(q=>m.t>=q.a&&m.t<q.b);return i<0?'':`<circle cx="${cx(i).toFixed(1)}" cy="${ys(m.v).toFixed(1)}" r="6" class="pv-asm"/>`}).join('');
    return `<svg class="pv-chart" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.name)}">${grid(ys,o.lo,o.hi,o.step,o.fmt)}${o.ref?seg(o.ref,'pv-ref'):''}${seg(get,'pv-line')}${pts}${marks}${B.map((q,i)=>hit(i,h,o.tip(q))).join('')}${xAxis(h)}</svg>`}
  function bars(series,o){const h=o.h||150,tot=B.map(q=>series.reduce((a,s)=>a+s.get(q),0)),mx=niceMax(Math.max(o.min||1,...tot)),ys=v=>T+(1-v/mx)*(h-T-BOT),bw=Math.max(2,Math.min(28,xw*.7));
    const bs=B.map((q,i)=>{let y=h-BOT,r='';series.forEach(s=>{const v=s.get(q);if(!v)return;const hh=v/mx*(h-T-BOT);y-=hh;r+=`<rect x="${(cx(i)-bw/2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="2" class="pv-bar ${s.cls}"/>`});return `<g>${r}${hit(i,h,o.tip(q))}</g>`}).join('');
    return `<svg class="pv-chart" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.name)}">${grid(ys,0,mx,mx/2,v=>o.fmt(v))}<line x1="${L}" x2="${W-RP}" y1="${h-BOT}" y2="${h-BOT}" class="pv-base"/>${bs}${xAxis(h)}</svg>`}
  const tabs=`<div class="pv-range" role="group" aria-label="Time span">${RANGES.map(([r,t])=>`<button type="button" class="tog" data-range="${r}" aria-pressed="${r===PVR}">${t}</button>`).join('')}</div>`;
  const has=B.some(q=>q.ge!=null),A=H.asm,parts=[];
  if(has){const vals=B.filter(q=>q.ge!=null).map(q=>q.ge).concat(B.map(q=>q.exp)).concat(A.map(a=>a.ge)),lo=Math.floor(Math.min(...vals)*2)/2,hi=Math.max(lo+1,Math.ceil(Math.max(...vals)*2)/2),step=hi-lo>3?1:.5;
    const am=A.map(a=>({t:a.t,v:a.ge}));
    parts.push(`<h4 class="pv-h4">Grade level</h4>${line(q=>q.ge,{lo,hi,step,fmt:v=>v.toFixed(step<1?1:0),ref:q=>q.exp,marks:am,name:'Grade level over time',tip:q=>q.ge==null?when(q)+': no grade level yet':`${when(q)}: grade level ${q.ge.toFixed(1)} (average ${ord(grade)} grader ${q.exp.toFixed(1)})`})}
      <div class="pv-legend"><span><i class="pv-key"></i>${esc(k.name)}</span><span><i class="pv-key ref"></i>Average student in her grade</span>${A.length?'<span><i class="pv-key dot"></i>Assessment</span>':''}</div>`);
    parts.push(`<h4 class="pv-h4">National percentile (estimate)</h4>${line(q=>q.pct,{lo:0,hi:100,step:25,fmt:v=>String(v),marks:A.map(a=>({t:a.t,v:a.pct})),name:'Estimated national percentile over time',tip:q=>q.pct==null?when(q)+': no estimate yet':`${when(q)}: about the ${pctWord(q.pct)} percentile`})}`);
    const mm=Math.max(4,...B.map(q=>q.m||0))+1,ms=niceMax(mm/4),mx=ms*Math.ceil(mm/ms);
    parts.push(`<h4 class="pv-h4">Concepts mastered</h4>${line(q=>q.m,{lo:0,hi:mx,step:ms,fmt:v=>String(Math.round(v)),name:'Concepts mastered over time',tip:q=>q.m==null?when(q)+': none yet':`${when(q)}: ${q.m} concepts mastered`})}`)}
  else parts.push('<p class="pv-p pv-soft">Grade level, percentile and concepts mastered are charted once the placement check or an assessment has placed some concepts.</p>');
  parts.push(`<h4 class="pv-h4">Problems each ${per}</h4>${bars([{get:q=>q.ok,cls:''},{get:q=>Math.max(0,q.n-q.ok),cls:'b'},{get:q=>q.pre,cls:'c'}],{name:'Problems answered each '+per,fmt:v=>String(Math.round(v)),min:10,tip:q=>`${when(q)}: ${q.n} practice problems (${accTxt(q.ok,q.n)} right first try), ${q.pre} assessment questions (${q.pok} right)`})}
    <div class="pv-legend"><span><i class="pv-key box"></i>Right first try</span><span><i class="pv-key box b"></i>Other practice</span><span><i class="pv-key box c"></i>Assessment questions</span></div>`);
  parts.push(`<h4 class="pv-h4">Minutes each ${per}</h4>${bars([{get:q=>q.ms/60000,cls:''}],{name:'Minutes spent each '+per,fmt:v=>String(Math.round(v)),min:10,tip:q=>`${when(q)}: ${mins(q.ms)}${q.days&&U!=='day'?` over ${q.days} day${q.days===1?'':'s'}`:''}`})}`);
  const all=CO.history(p,grade,'all').tot,row=(n,s)=>`<tr><td>${n}</td><td>${s.n}</td><td>${accTxt(s.ok,s.n)}</td><td>${s.pre}${s.pre?` <small class="pv-soft">(${accTxt(s.pok,s.pre)})</small>`:''}</td><td>${mins(s.ms)} <small class="pv-soft">${s.days} day${s.days===1?'':'s'}</small></td></tr>`;
  parts.push(`<table class="pv-table tight"><tr><th></th><th>Practice</th><th>Right 1st try</th><th>Assessment</th><th>Time</th></tr>${row(RANGES.find(r=>r[0]===PVR)[1]==='All'?'All time':'Last '+RANGES.find(r=>r[0]===PVR)[1],H.tot)}${PVR!=='all'?row('All time',all):''}</table>`);
  const AL=(p.asm||[]).slice().reverse();
  if(AL.length)parts.push(`<h4 class="pv-h4">Assessments</h4><table class="pv-table tight"><tr><th>Date</th><th>Right</th><th>Grade level</th><th>Percentile</th></tr>${AL.map(a=>`<tr><td>${dShort(a.t0)}${a.t-a.t0>864e5/2?'–'+dShort(a.t):''} <small class="pv-soft">${a.by==='parent'?'assessment':'placement'}${a.done?'':` · ${a.partsDone} of ${a.parts} parts`}</small></td><td>${a.ok} of ${a.n}</td><td>${fmtGE(a.ge)}</td><td>${pctWord(a.pct)}</td></tr>`).join('')}</table>`);
  return `<div class="card pv-card"><h3>History</h3>${tabs}${parts.join('')}<p class="pv-p pv-soft">Each point is where things stood at the end of that ${per}. Grade level and percentile are worked out from the concepts mastered by then${p.reset?`, counted from the reset on ${dShort(p.reset.t)}`:''}; rings mark assessments.</p></div>`}
/* a parent can start an assessment any time: the child gets it as the next thing in the game, in blocks of about
   20 minutes, starting from what she has already mastered */
function assessRow(k,p){const pre=p.pre;let st='';
  if(pre&&!pre.done){const pg=CO.pretestProgress(pre);st=`<b>${checkName(pre)} in progress:</b> block ${pg.block} of ${pg.blocks} is next (${pg.done} of ${pg.total} parts done). ${esc(k.name)} sees it first thing in the game.`}
  else st=pre&&pre.done?`Last ${checkName(pre).toLowerCase()}: ${dShort(pre.t)}.`:'No assessment yet.';
  const canReset=pre&&pre.order.some(s=>pre.st[s].log.length);
  return `<div class="pv-assess"><p class="pv-p">${st}</p><button id="pvAssess" class="btn btn-sm" type="button">${pre&&!pre.done?'Restart the assessment':'Start a new assessment'}</button>${canReset?'<button id="pvReset" class="btn btn-sm btn-ghost" type="button">Reset to this assessment</button>':''}</div>`}
let resetArm=0;
/* ---------- the parent's settings: how long a practice block is, and the coach's tailoring ----------
   Both live in the kid's save (pset, tune) with the time they were changed, so the newest change wins on every device. */
function bminNote(p,m){const q=Object.assign({},p,{pset:Object.assign({},p.pset,{bmin:m})}),cur=CO.current(p),b=blkLive(p);
  return `About ${probs(CO.blockGoal(q))}${cur?` on “${esc(conceptName(cur))}”`:''} at this pace. ${b?'The block in progress keeps its plan; this applies from the next one.':'Applies from the next block.'} Assessment blocks stay at about 20 minutes.`}
function blockSetCard(k,p){const m=CO.bminOf(p);
  return `<div class="card pv-card"><h3>Practice blocks</h3><p class="pv-p">How long each practice block should take for ${esc(k.name)}. The game sizes every block to fill this time at ${esc(k.name)}'s own pace, and a block always finishes the problem it is on.</p>
    <div class="pv-range"><input type="range" id="pvBmin" min="5" max="60" step="5" value="${m}" aria-label="Minutes for each practice block"><b id="pvBminV">${m} minutes</b></div><p class="pv-p pv-soft" id="pvBminN">${bminNote(p,m)}</p></div>`}
function wireBlockSet(k){const r=$('#pvBmin');if(!r)return;const lab=()=>{$('#pvBminV').textContent=r.value+' minutes';$('#pvBminN').innerHTML=bminNote(saves[k.id]||blank(),+r.value)};
  r.oninput=lab;r.onchange=()=>{const p=saves[k.id]||(saves[k.id]=blank());p.pset=Object.assign({bmin:20,off:false},p.pset,{bmin:clamp(+r.value,5,60),t:Date.now()});lab();if(CLOUD)Net.schedule(k.id);Snd.click();toast(`${k.name}'s practice blocks: about ${r.value} minutes`)}}
const tuneEmpty=t=>!t||!(Object.keys(t.strand).length||t.focus.length||t.review.weak!=null);
function tuneLines(p,t){const L=[],live=CO.focusLive(p).map(f=>f.id),why=w=>w?`<small class="pv-soft">${esc(w)}</small>`:'';
  Object.entries(t.strand).forEach(([sid,x])=>{const st=CO.STR.find(s=>s.id===sid),b=[];
    if(x.up)b.push(`${x.up} right in a row to move up a level (usually 3)`);if(x.start)b.push('new concepts start at the medium level');
    if(x.iv)b.push(x.iv<1?'memory checks come sooner than usual':'memory checks wait longer than usual');
    L.push(`<li><div><b>${esc(st?st.name:sid)}</b>: ${b.join('; ')}</div><span></span>${why(x.why)}</li>`)});
  t.focus.forEach(f=>L.push(`<li><div><b>Warm-up</b>: ${f.n} problem${f.n===1?'':'s'} of “${esc(conceptName(f.id))}” near the start of each block</div><span>${live.includes(f.id)?'in progress':'done ✓'}</span>${why(f.why)}</li>`));
  if(t.review.weak!=null)L.push(`<li><div><b>Review mixes</b>: ${Math.round(t.review.weak*100)}% from tricky spots and warm-up ideas (usually 35%)</div><span></span></li>`);
  return L}
function tuneCard(k,p){const off=!!(p.pset&&p.pset.off),t=CO.tuneClean(p.tune,p),n=esc(k.name);
  const about=`<p class="pv-p pv-soft">After each block the coach looks at how ${n} is doing in each area and adjusts the practice: fewer repeats where ${n} is strong, more practice and sooner memory checks where something is hard, and short warm-ups on the ideas behind repeated mistakes. It never changes what counts as mastered, the assessments, or how memory checks are judged.</p>`;
  const undo=t&&t.t?'<button id="pvTuneUndo" class="btn btn-sm btn-ghost" type="button">Undo last change</button>':'';
  let body;
  if(off)body=`<p class="pv-p"><b>Tailoring is paused.</b> ${n} gets the usual practice rules.</p>${about}<div class="pv-assess"><button id="pvTuneOff" class="btn btn-sm" type="button">Turn tailoring back on</button></div>`;
  else if(tuneEmpty(t))body=`<p class="pv-p">${t&&t.t?`Checked ${dShort(t.t)}: ${n} has the usual practice rules for now.`:'Nothing adjusted yet. The coach looks again after the next block.'}</p>${t&&t.why?`<p class="pv-p">${esc(t.why)}</p>`:''}${about}<div class="pv-assess">${t&&t.prev&&!tuneEmpty(t.prev)?undo:''}<button id="pvTuneOff" class="btn btn-sm btn-ghost" type="button">Pause tailoring</button></div>`;
  else body=`${t.why?`<p class="pv-p">${esc(t.why)}</p>`:''}<ul class="pv-list">${tuneLines(p,t).join('')}</ul><p class="pv-p pv-soft">Last adjusted ${dShort(t.t)}.</p>${about}<div class="pv-assess">${undo}<button id="pvTuneOff" class="btn btn-sm btn-ghost" type="button">Pause tailoring</button></div>`;
  return `<div class="card pv-card"><h3>Tailored for ${n}</h3>${body}</div>`}
let tuneArm=0;
/* Undo (two taps) puts back the profile from before the last change, and keeps the one undone so the coach does not
   simply bring it back; Pause turns tailoring off (and on) */
function wireTune(k){const u=$('#pvTuneUndo'),o=$('#pvTuneOff');
  if(u)u.onclick=()=>{Snd.click();const p=saves[k.id],cur=p&&CO.tuneClean(p.tune);if(!cur)return;
    if(Date.now()-tuneArm>5000){tuneArm=Date.now();u.textContent='Tap again: undo the last change';return}tuneArm=0;
    const back=CO.tuneClean(cur.prev||{}),gone=Object.assign({},cur);delete gone.prev;delete gone.undo;delete back.prev;delete back.undo;
    Object.assign(back,{t:Date.now(),by:'parent',bk:cur.bk,why:`Back to the settings from before ${dShort(cur.t)}, undone by a parent.`,undo:gone});p.tune=back;
    if(CLOUD)Net.schedule(k.id);toast('Last change undone.');renderParent()};
  if(o)o.onclick=()=>{Snd.click();const p=saves[k.id]||(saves[k.id]=blank()),off=!(p.pset&&p.pset.off);p.pset=Object.assign({bmin:CO.bminOf(p)},p.pset,{off,t:Date.now()});
    if(CLOUD)Net.schedule(k.id);toast(off?'Tailoring paused.':'Tailoring is on again.');renderParent()}}
/* the reset: progress rebuilt from the latest assessment alone (COACH.resetToAssessment); two taps, like starting one */
function wireReset(k){const b=$('#pvReset');if(!b)return;b.onclick=()=>{Snd.click();const p=saves[k.id];if(!p||!p.pre)return;
  if(Date.now()-resetArm>5000){resetArm=Date.now();b.textContent=`Tap again: rebuild ${k.name}'s progress from the ${dShort(p.pre.t||Date.now())} assessment only`;return}resetArm=0;
  const r=CO.resetToAssessment(p);if(!r)return;saves[k.id]=normalize(r.p);if(CLOUD)Net.schedule(k.id);
  toast(`Reset. ${r.mastered} concepts from the assessment are mastered${r.again.length?`; ${r.again.length} part${r.again.length===1?'':'s'} she went through too fast come again next time she plays`:''}.`);renderParent()}}
let assessArm=0;
function wireAssess(k){const b=$('#pvAssess');if(!b)return;b.onclick=()=>{Snd.click();
  if(Date.now()-assessArm>4000){assessArm=Date.now();b.textContent=`Tap again to start it for ${k.name}`;return}assessArm=0;
  const p=saves[k.id]||(saves[k.id]=blank());p.pre=newCheck(p,k.id,'parent');if(CLOUD)Net.schedule(k.id);toast(`Assessment ready. ${k.name} gets it next time she plays.`);renderParent()}}
/* hover and tap tips for the report's charts */
(()=>{const tip=document.createElement('div');tip.className='pv-tip';tip.hidden=true;document.body.append(tip);
  const showTip=e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t||screen!=='parent'){tip.hidden=true;return}tip.textContent=t.getAttribute('data-tip');tip.hidden=false;
    const x=Math.min(innerWidth-tip.offsetWidth-8,Math.max(8,e.clientX-tip.offsetWidth/2)),y=e.clientY-tip.offsetHeight-14;tip.style.left=x+'px';tip.style.top=(y<8?e.clientY+18:y)+'px'};
  document.addEventListener('pointermove',showTip);document.addEventListener('pointerdown',showTip);window.addEventListener('scroll',()=>{tip.hidden=true},{passive:true})})();
$('#parentBtn').onclick=()=>{Snd.init();Snd.click();openParent()};
$('#hubParent').onclick=()=>{Snd.click();openParent(player)};
/* ---------- review: a block's questions one at a time, as she saw them, with her answer, the right answer and the
   worked answer. Opened from any block or assessment in the parent view, all of them or only the ones not right first try ---------- */
let RVSRC=[],QLIST=[],RV=null;
function qsetOpen(i,t0){const Q=QSETS[i]||[],a=QLIST[i]||{};return Q.length?rvButtons({kind:'asm',key:'s'+t0,q:Q,t0,t:a.t,by:a.by,whole:1})+qsetBody(Q,t0):qsetBody([],0)}
function rvItems(src){const out=[],t=src.t||src.t0;
  (src.q||[]).forEach(q=>{try{
    if(src.kind==='asm'){const [sid,id,d,ok,sk,ms,seed,typed,nc]=q;if(!S[id])return;const exact=seed!=null,pr=MW.gen(id,d,MW.makeR(exact?seed:hashStr(id+':'+d)));
      let her;if(sk)her=typed==='no clue'?'Said “I have no clue” after 3 minutes, then did the step-by-step lesson':'Skipped: “I haven’t learned this yet”';else if(ok)her='Right';else if(typed!=null&&exact){const v=MW.parse(pr,typed);her='Wrong. She answered '+(v!=null?MW.ansText(pr,v):esc(typed))}else her='Wrong';
      const st=CO.STR.find(s=>s.id===sid);
      out.push({id,pr,t,exact,cls:sk?'sk':ok?'ok':'no',icon:sk?'–':ok?'✓':'✗',her,label:(st?st.name:sid)+(nc?' · asked again later (went by too fast)':''),level:d>=2?'hard':'medium',secs:ms<0?`about ${Math.max(1,Math.round(-ms/1000))} s`:Math.max(1,Math.round(ms/1000))+' s'})}
    else{const [id,d,seed,step,tag,ok1,ok,ms,typed,sk]=q;if(!S[id])return;
      const pr=seed!=null?fromRef(step!=null?{id,d:d|0,seed,step}:{id,d:d|0,seed}):MW.gen(id,d|0,MW.makeR(hashStr(id+':'+d)));if(!pr)return;
      const good=ok1||(tag==='a'&&ok),clue=typed==='no clue',fa=clue?' (after “I have no clue” and the step-by-step lesson)':typed!=null?`. First answer: ${esc(typed)}`:'';
      const her=sk?(clue?'Said “I have no clue”, then did the step-by-step lesson':'Skipped'):tag==='a'?(ok?'Right':'Wrong'+(typed!=null?'. She answered '+esc(typed):'')):ok1?'Right first try':ok?'Right on the second try'+fa:'Missed twice, then shown the answer'+fa;
      out.push({id,pr,t,exact:seed!=null,cls:sk?'sk':good?'ok':ok?'mid':'no',icon:sk?'–':good?'✓':ok?'~':'✗',her,label:BTAG[tag]||'practice',level:['easy','medium','hard'][d|0]||'',secs:Math.max(1,Math.round(ms/1000))+' s'})}
  }catch(e){}});return out}
function rvName(src){if(src.kind!=='asm')return 'Practice block';const w=src.by==='parent'?'Assessment':'Placement check';return src.whole||src.of==null?w:`${w}, block ${src.i+1} of ${src.of}`}
function openReview(src,f){const all=rvItems(src);if(!all.length)return;RV={src,all,f:f==='miss'&&all.some(x=>x.cls!=='ok')?'miss':'all',i:0,y:window.scrollY,kid:PV};
  show('review');$('#rvTitle').textContent=`${kid(PV).name} · ${rvName(src)} · ${dShort(src.t||src.t0)}`;drawReview()}
const rvList=()=>RV.f==='miss'?RV.all.filter(x=>x.cls!=='ok'):RV.all;
function drawReview(){if(!RV)return;const L=rvList(),i=RV.i=clamp(RV.i,0,L.length-1),x=L[i],pr=x.pr,ok=RV.all.filter(y=>y.cls==='ok').length;
  $('#rvCount').textContent=`Question ${i+1} of ${L.length}`+(RV.f==='miss'?` not right first try (${RV.all.length} in the block)`:` · ${ok} right first try`);
  $('#rvFilt').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.f===RV.f));b.hidden=b.dataset.f==='miss'&&ok===RV.all.length});
  $('#rvDots').innerHTML=L.map((y,j)=>`<button type="button" class="${y.cls}" data-j="${j}" aria-label="Question ${j+1}"${j===i?' aria-current="true"':''}>${j+1}</button>`).join('');
  const how=Array.isArray(pr.how)&&pr.how.length?`<details class="rv-how"><summary>How to work it out</summary><ol class="steps">${pr.how.map(h=>`<li>${h}</li>`).join('')}</ol></details>`:'';
  $('#rvBody').innerHTML=`<div class="rv-tags"><span class="pv-chip">${esc(x.label)}</span><b>${esc(conceptName(x.id))}</b><small class="pv-soft">${ord(S[x.id].g)} grade${x.level?' · '+x.level:''} · ${x.secs}</small></div>
    ${x.exact?'':'<small class="pv-soft">A question like hers (the exact one was not saved before 11/19):</small>'}${twoPart(pr,x.t)}<div class="q-text rv-qt">${pr.html||pr.text}</div>${pr.vis?`<div class="q-vis rv-vis">${pr.vis}</div>`:''}
    <div class="rv-ans ${x.cls}"><span class="pv-qi">${x.icon}</span><div><b>${esc(kid(PV).name)}:</b> ${x.her}</div></div><div class="rv-right">${ansLine(pr,x.t)}</div>${how}`;
  $('#rvPrev').disabled=i===0;$('#rvNext').textContent=i===L.length-1?'Done':'Next →'}
function rvGo(d){if(!RV)return;const L=rvList();if(RV.i+d>=L.length){closeReview();return}RV.i=clamp(RV.i+d,0,L.length-1);drawReview();window.scrollTo(0,0)}
function closeReview(){const y=RV?RV.y:0;RV=null;show('parent');renderParent();window.scrollTo(0,y)}
$('#rvPrev').onclick=()=>{Snd.click();rvGo(-1)};$('#rvNext').onclick=()=>{Snd.click();rvGo(1)};$('#rvBack').onclick=()=>{Snd.click();closeReview()};
$('#rvDots').onclick=e=>{const b=e.target.closest('[data-j]');if(!b||!RV)return;Snd.click();RV.i=+b.dataset.j;drawReview()};
$('#rvFilt').onclick=e=>{const b=e.target.closest('[data-f]');if(!b||!RV||b.dataset.f===RV.f)return;Snd.click();RV.f=b.dataset.f;RV.i=0;drawReview()};
document.addEventListener('keydown',e=>{if(screen!=='review'||!RV||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'){e.preventDefault();rvGo(1)}else if(e.key==='ArrowLeft'){e.preventDefault();rvGo(-1)}else if(e.key==='Escape')closeReview()});
$('#pvBody').addEventListener('click',e=>{const r=e.target.closest('[data-rv]');if(r){Snd.click();openReview(RVSRC[+r.dataset.rv],r.dataset.f);return}
  const g=e.target.closest('[data-goto]');if(g){const el=document.getElementById(g.dataset.goto);if(el){Snd.click();el.scrollIntoView({behavior:'smooth',block:'start'})}}});
$('#pvBack').onclick=()=>{Snd.click();show('menu');renderMenu()};
$('#pvPrint').onclick=()=>{Snd.click();window.print()};

renderMenu();renderSaveNote();
function wrongFor(p){const a=p.ans;switch(p.type){case 'frac':return {n:a.n+a.d,d:a.d};case 'time':return p.dur?{h:a.h+1,m:a.m}:{h:a.h%12+1,m:a.m};case 'rem':return {q:a.q+1,r:a.r};default:return a+1}}
/* a newer build is picked up when nobody is in the middle of something (the menu or the map), so a fix reaches every
   device without anyone having to reload. build.js writes version.json next to the page. */
(()=>{if(!/^https?:$/.test(location.protocol)||!window.MW_BUILD)return;let last=0;const free=()=>(screen==='menu'||screen==='hub')&&!RD&&Net.idle();
  async function check(){if(Date.now()-last<6e5||!free())return;last=Date.now();
    try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).build;
      if(v&&v!==window.MW_BUILD&&new URLSearchParams(location.search).get('b')!==v&&free())location.replace(location.pathname+'?b='+encodeURIComponent(v))}catch(e){}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});setInterval(check,6e5);setTimeout(check,5000)})();
window.__mw={get TT(){return TT},openTT,pyrMake,pyrSolve,get LD(){return LD},openLD,ldPlan,LD_ST,ldFitDia,ldMulDia,ldSubDia,snd:Snd,startBlock,startAudit,startWarm,openHub,hubDay,get blk(){return blkLive(P())},get fx(){return FX.length},openParent,openHelp,get HL(){return HL},get PV(){return PV},get RD(){return RD},resumeRound,startLesson,arch:Arch,get RV(){return RV},openReview,get RVSRC(){return RVSRC},get saves(){return saves},get player(){return player},MW,CO,submit,currentValue,startLearn,startTest,startFix,startPre,startReview,openLesson,playConcept,net:Net,cloud:CLOUD,
  answerRight(){if(!RD||!RD.cur)return;if(RD.part===1)submit(RD.cur.p.first.ans,null);submit(RD.cur.p.ans,null)},goBack,noClue,
  answerWrong(){if(!RD||!RD.cur)return;const p=RD.cur.p,t=p.traps&&p.traps[0];if(RD.part===1){submit(wrongFor(p.first),null);if(RD.part!==2||RD.phase!=='ask')return}submit(t?t.v:wrongFor(p),null)},
  type(raw){if(!KP)return false;KP.raw='';for(const ch of raw)kpPress(ch);return true}};
})();
