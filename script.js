/* ============================================
   SMARTFOCUS v2 — FULL ENHANCED APP LOGIC
   ============================================ */
'use strict';

// ============ TRANSLATIONS ============
const T = {
  en:{tagline:'Your AI-Powered Productivity OS',login:'Login',signup:'Sign Up',loginBtn:'Login →',signupBtn:'Create Account →',email:'Email',password:'Password',name:'Full Name',or:'or',tryDemo:'✨ Try Demo Mode',hello:'Hello',dashboard:'Dashboard',focusTimer:'Focus Timer',tasks:'Tasks',analytics:'Analytics',achievements:'Achievements',dashboardTitle:'Productivity Hub',focusTime:'Focus Time Today',tasksCompleted:'Tasks Completed',productivity:'Productivity',focusScore:'Focus Score',aiInsights:'AI Insights',nextInsight:'Next Insight →',quickFocus:'Quick Focus',tapToStart:'Tap to start session',dailyGoal:'Daily Goal',minutes:'min',set:'Set',goalAchieved:'Goal Achieved!',weeklyOverview:'Weekly Overview',pending:'Pending',completed:'Completed',noTasks:'No tasks yet. Start your focus journey 🚀',noCompleted:'Complete tasks to see them here',addTask:'Add a new task...',sessions:'Sessions',totalFocus:'Total Focus',distractions:'Distractions',tenMin:'10 min',twentyFiveMin:'25 min',fiftyMin:'50 min',weeklyFocus:'Weekly Focus (mins)',behaviorIntel:'Behavior Intelligence',activityHeatmap:'Activity Heatmap',todayVsYesterday:'Today vs Yesterday',nextLevel:'Next Level',account:'Account',changePassword:'Change Password',theme:'Theme',logout:'Logout',resetData:'Reset All Data',update:'Update'},
  hi:{tagline:'आपका AI-संचालित उत्पादकता OS',login:'लॉगिन',signup:'साइन अप',loginBtn:'लॉगिन करें →',signupBtn:'खाता बनाएं →',email:'ईमेल',password:'पासवर्ड',name:'पूरा नाम',or:'या',tryDemo:'✨ डेमो आज़माएं',hello:'नमस्ते',dashboard:'डैशबोर्ड',focusTimer:'फोकस टाइमर',tasks:'कार्य',analytics:'विश्लेषण',achievements:'उपलब्धियां',dashboardTitle:'उत्पादकता केंद्र',focusTime:'आज का फोकस समय',tasksCompleted:'पूर्ण कार्य',productivity:'उत्पादकता',focusScore:'फोकस स्कोर',aiInsights:'AI अंतर्दृष्टि',nextInsight:'अगली अंतर्दृष्टि →',quickFocus:'त्वरित फोकस',tapToStart:'सत्र शुरू करने के लिए टैप करें',dailyGoal:'दैनिक लक्ष्य',minutes:'मिनट',set:'सेट',goalAchieved:'लक्ष्य प्राप्त!',weeklyOverview:'साप्ताहिक अवलोकन',pending:'लंबित',completed:'पूर्ण',noTasks:'कोई कार्य नहीं। यात्रा शुरू करें 🚀',noCompleted:'पूर्ण कार्य यहाँ दिखेंगे',addTask:'नया कार्य जोड़ें...',sessions:'सत्र',totalFocus:'कुल फोकस',distractions:'विकर्षण',tenMin:'10 मिनट',twentyFiveMin:'25 मिनट',fiftyMin:'50 मिनट',weeklyFocus:'साप्ताहिक फोकस (मिनट)',behaviorIntel:'व्यवहार बुद्धिमत्ता',activityHeatmap:'गतिविधि हीटमैप',todayVsYesterday:'आज बनाम कल',nextLevel:'अगला स्तर',account:'खाता',changePassword:'पासवर्ड बदलें',theme:'थीम',logout:'लॉगआउट',resetData:'सभी डेटा रीसेट करें',update:'अपडेट'}
};

// ============ DB LAYER ============
const DB = {
  get(k){try{return JSON.parse(localStorage.getItem('sf_'+k))}catch{return null}},
  set(k,v){localStorage.setItem('sf_'+k,JSON.stringify(v))},
  del(k){localStorage.removeItem('sf_'+k)}
};

// ============ STATE ============
let state = {
  lang:'en', theme:'neo', currentUser:null, currentSection:'dashboard',
  insightIndex:0,
  timer:{duration:25*60,remaining:25*60,running:false,interval:null,mode:'focus',pomSession:0,pomTotal:4,sessionStartTime:null},
  sessionCfg:{sessionDur:25,sessionsPerDay:4,breakDur:5,longBreakDur:15,breaksEnabled:true,autoStart:false,goalBySessions:false},
  importData:null,
  confirmResolver:null
};

// ============ INIT ============
document.addEventListener('DOMContentLoaded',()=>{
  state.lang = DB.get('lang')||'en';
  state.theme = DB.get('theme')||'neo';
  applyTheme(state.theme);
  applyLang(state.lang);
  bootLoader();
});

function bootLoader(){
  const msgs=['Initializing SmartFocus...','Analyzing your productivity...','Loading behavior patterns...','Calibrating AI insights...','Almost ready...'];
  let i=0;
  const fill=document.getElementById('loader-fill');
  const txt=document.getElementById('loader-text');
  const int=setInterval(()=>{i++;if(i>=msgs.length){clearInterval(int);return;}txt.textContent=msgs[i];fill.style.width=((i/msgs.length)*100)+'%';},500);
  setTimeout(()=>{const ls=document.getElementById('loading-screen');ls.style.opacity='0';setTimeout(()=>{ls.remove();checkAuth();},600);},2800);
}

function checkAuth(){
  state.currentUser=DB.get('currentUser');
  if(state.currentUser) showApp(); else showAuthScreen();
}

// ============ AUTH ============
function showAuthScreen(){
  document.getElementById('auth-screen').classList.remove('hidden');
  renderSavedAccountsAuth();
}

function renderSavedAccountsAuth(){
  const users=DB.get('users')||[];
  const el=document.getElementById('saved-accounts-auth');
  if(!el) return;
  if(!users.length){el.innerHTML='';return;}
  el.innerHTML='<div style="font-size:12px;color:var(--text3);margin-bottom:6px;text-align:center">Quick login</div>';
  users.forEach(u=>{
    const chip=document.createElement('div');
    chip.className='saved-account-chip';
    chip.innerHTML=`<div class="sac-avatar">${u.name.charAt(0).toUpperCase()}</div><div class="sac-info"><div class="sac-name">${esc(u.name)}</div><div class="sac-email">${esc(u.email)}</div></div><span class="sac-arrow">→</span>`;
    chip.onclick=()=>{document.getElementById('login-email').value=u.email;switchAuthTab('login');};
    el.appendChild(chip);
  });
}

function showApp(){
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  loadSessionCfg();
  initApp();
}

function switchAuthTab(tab){
  document.getElementById('login-form').classList.toggle('hidden',tab!=='login');
  document.getElementById('signup-form').classList.toggle('hidden',tab!=='signup');
  document.getElementById('tab-login').classList.toggle('active',tab==='login');
  document.getElementById('tab-signup').classList.toggle('active',tab==='signup');
}

function togglePw(id,btn){const inp=document.getElementById(id);const t=inp.type==='text';inp.type=t?'password':'text';btn.textContent=t?'👁':'🙈';}

function handleLogin(){
  clearErrors(['login-email-error','login-pw-error']);
  const email=document.getElementById('login-email').value.trim();
  const pw=document.getElementById('login-password').value;
  if(!isEmail(email)){showErr('login-email-error','Enter a valid email');return;}
  if(pw.length<6){showErr('login-pw-error','Password must be 6+ chars');return;}
  const users=DB.get('users')||[];
  const user=users.find(u=>u.email===email&&u.password===hashPw(pw));
  if(!user){showErr('login-pw-error','Invalid credentials');return;}
  DB.set('currentUser',user);
  state.currentUser=user;
  showToast('Welcome back, '+user.name+'! ⚡','success');
  showApp();
}

function handleSignup(){
  clearErrors(['signup-name-error','signup-email-error','signup-pw-error']);
  const name=document.getElementById('signup-name').value.trim();
  const email=document.getElementById('signup-email').value.trim();
  const pw=document.getElementById('signup-password').value;
  if(!name){showErr('signup-name-error','Name is required');return;}
  if(!isEmail(email)){showErr('signup-email-error','Enter a valid email');return;}
  if(pw.length<6){showErr('signup-pw-error','Password must be 6+ chars');return;}
  const users=DB.get('users')||[];
  if(users.find(u=>u.email===email)){showErr('signup-email-error','Email already registered');return;}
  const user={id:Date.now(),name,email,password:hashPw(pw),createdAt:Date.now()};
  users.push(user);
  DB.set('users',users);
  DB.set('currentUser',user);
  initUserData(user.id);
  state.currentUser=user;
  showToast('Welcome to SmartFocus, '+user.name+'! 🚀','success');
  showApp();
}

function initUserData(uid){
  DB.set('tasks_'+uid,[]);
  DB.set('sessions_'+uid,[]);
  DB.set('analytics_'+uid,{dailyGoal:120,streak:0,xp:0,lastActive:todayKey()});
  DB.set('sessionCfg_'+uid,{sessionDur:25,sessionsPerDay:4,breakDur:5,longBreakDur:15,breaksEnabled:true,autoStart:false,goalBySessions:false});
}

function loadDemo(){
  const demoUser={id:'demo',name:'Alex Rivera',email:'demo@smartfocus.ai',password:hashPw('demo123'),createdAt:Date.now()-86400000*30,isDemo:true};
  const users=DB.get('users')||[];
  if(!users.find(u=>u.id==='demo')){users.push(demoUser);DB.set('users',users);}
  DB.set('currentUser',demoUser);
  state.currentUser=demoUser;
  generateDemoData('demo');
  showApp();
  showToast('Demo mode loaded! ✨ Explore SmartFocus','info');
}

function generateDemoData(uid){
  if(DB.get('analytics_'+uid)&&!DB.get('analytics_'+uid).isDemo){return;}
  const tasks=[
    {id:1,name:'Design landing page',priority:'high',done:false,createdAt:Date.now()-3600000},
    {id:2,name:'Write weekly report',priority:'medium',done:false,createdAt:Date.now()-7200000},
    {id:3,name:'Review pull requests',priority:'high',done:true,createdAt:Date.now()-86400000,doneAt:Date.now()-3600000},
    {id:4,name:'Update documentation',priority:'low',done:true,createdAt:Date.now()-172800000,doneAt:Date.now()-86400000},
    {id:5,name:'Set up CI/CD pipeline',priority:'medium',done:false,createdAt:Date.now()-3600000},
  ];
  const sessions=[];
  const days=[45,90,60,110,75,130,50];
  for(let d=6;d>=0;d--){
    const t=Date.now()-d*86400000;
    if(days[6-d]>0){sessions.push({id:d,start:t,duration:days[6-d]*60,completed:true,distractions:Math.floor(Math.random()*3)});}
  }
  DB.set('tasks_'+uid,tasks);
  DB.set('sessions_'+uid,sessions);
  DB.set('analytics_'+uid,{dailyGoal:120,streak:7,xp:340,lastActive:todayKey(),heatmap:Array.from({length:28},()=>Math.floor(Math.random()*5)),isDemo:true});
  DB.set('sessionCfg_'+uid,{sessionDur:25,sessionsPerDay:4,breakDur:5,longBreakDur:15,breaksEnabled:true,autoStart:false,goalBySessions:false});
}

function logout(){
  if(state.timer.running)stopTimer(true);
  closeAvatarDropdown();
  DB.del('currentUser');
  state.currentUser=null;
  state.currentSection='dashboard';
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  closeSettings();
  renderSavedAccountsAuth();
  showToast('Logged out successfully','info');
}

function switchAccount(userId){
  const users=DB.get('users')||[];
  const user=users.find(u=>String(u.id)===String(userId));
  if(!user)return;
  if(state.timer.running)stopTimer(true);
  DB.set('currentUser',user);
  state.currentUser=user;
  closeAvatarDropdown();
  state.currentSection='dashboard';
  loadSessionCfg();
  initApp();
  showToast('Switched to '+user.name,'success');
}

function addNewAccountDD(){
  closeAvatarDropdown();
  if(state.timer.running)stopTimer(true);
  DB.del('currentUser');
  state.currentUser=null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  switchAuthTab('signup');
  renderSavedAccountsAuth();
}

// ============ APP INIT ============
function initApp(){
  const u=state.currentUser;
  document.getElementById('greeting-name').textContent=u.name.split(' ')[0];
  document.getElementById('user-avatar').textContent=u.name.charAt(0).toUpperCase();
  // Dropdown user info
  const ddAvatar=document.getElementById('dd-avatar');const ddName=document.getElementById('dd-name');const ddEmail=document.getElementById('dd-email');
  if(ddAvatar)ddAvatar.textContent=u.name.charAt(0).toUpperCase();
  if(ddName)ddName.textContent=u.name;
  if(ddEmail)ddEmail.textContent=u.email;
  updateDateDisplay();
  updateStreak();
  renderDashboard();
  renderTasks();
  renderTimerUI();
  renderAnalytics();
  renderAchievements();
  startInsightRotation();
  renderDropdownAccounts();
  showSection(state.currentSection);
}

function updateDateDisplay(){
  const now=new Date();
  const el=document.getElementById('date-display');
  if(el)el.textContent=now.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
}

function loadSessionCfg(){
  if(!state.currentUser)return;
  const saved=DB.get('sessionCfg_'+state.currentUser.id);
  if(saved)state.sessionCfg={...state.sessionCfg,...saved};
  state.timer.duration=state.sessionCfg.sessionDur*60;
  state.timer.remaining=state.sessionCfg.sessionDur*60;
  state.timer.pomTotal=state.sessionCfg.sessionsPerDay;
}

// ============ SECTION NAV ============
function showSection(name){
  document.querySelectorAll('.section').forEach(s=>{s.classList.add('hidden');s.classList.remove('active');});
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const sec=document.getElementById('section-'+name);
  if(sec){sec.classList.remove('hidden');sec.classList.add('active');}
  const nav=document.querySelector(`[data-section="${name}"]`);
  if(nav)nav.classList.add('active');
  state.currentSection=name;
  if(name==='dashboard')renderDashboard();
  if(name==='analytics')renderAnalytics();
  if(name==='achievements')renderAchievements();
  if(name==='tasks')renderTasks();
  if(name==='timer')renderTimerUI();
}

function toggleSidebar(){document.getElementById('sidebar').classList.toggle('open');document.getElementById('sidebar-overlay').classList.toggle('visible');}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebar-overlay').classList.remove('visible');}

// ============ AVATAR DROPDOWN ============
function toggleAvatarDropdown(){
  const dd=document.getElementById('avatar-dropdown');
  const isHidden=dd.classList.contains('hidden');
  dd.classList.toggle('hidden');
  document.getElementById('user-avatar').setAttribute('aria-expanded',isHidden?'true':'false');
  if(!dd.classList.contains('hidden'))renderDropdownAccounts();
}
function closeAvatarDropdown(){
  const dd=document.getElementById('avatar-dropdown');
  if(dd)dd.classList.add('hidden');
}
document.addEventListener('click',e=>{
  const wrap=document.getElementById('avatar-wrap');
  if(wrap&&!wrap.contains(e.target))closeAvatarDropdown();
});

function renderDropdownAccounts(){
  const list=document.getElementById('dd-account-list');
  if(!list)return;
  const users=DB.get('users')||[];
  list.innerHTML='';
  if(!users.length){list.innerHTML='<div style="padding:8px 12px;font-size:12px;color:var(--text3)">No saved accounts</div>';return;}
  users.forEach(u=>{
    const btn=document.createElement('button');
    btn.className='dd-account-item'+(state.currentUser&&String(u.id)===String(state.currentUser.id)?' current':'');
    btn.innerHTML=`<div class="dd-acc-avatar">${u.name.charAt(0).toUpperCase()}</div><div class="dd-acc-info"><div class="dd-acc-name">${esc(u.name)}</div><div class="dd-acc-email">${esc(u.email)}</div></div>${state.currentUser&&String(u.id)===String(state.currentUser.id)?'<span class="dd-acc-check">✓</span>':''}`;
    if(!(state.currentUser&&String(u.id)===String(state.currentUser.id))){btn.onclick=()=>switchAccount(u.id);}
    list.appendChild(btn);
  });
}

function openSettingsTo(section){
  closeAvatarDropdown();
  openSettings();
  if(section==='pw'){
    setTimeout(()=>{const el=document.getElementById('settings-pw-section');if(el)el.scrollIntoView({behavior:'smooth'});},200);
  }
}

// ============ DASHBOARD ============
function renderDashboard(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;
  const sessions=DB.get('sessions_'+uid)||[];
  const tasks=DB.get('tasks_'+uid)||[];
  const analytics=DB.get('analytics_'+uid)||{dailyGoal:120,streak:0,xp:0};
  const todaySessions=sessions.filter(s=>isToday(s.start));
  const todayMins=Math.round(todaySessions.reduce((a,s)=>a+(s.duration||0),0)/60);
  const doneTasks=tasks.filter(t=>t.done&&isToday(t.doneAt)).length;
  const totalTasks=tasks.filter(t=>!t.done).length+doneTasks;
  const prodPct=totalTasks>0?Math.round((doneTasks/totalTasks)*100):0;
  const goal=analytics.dailyGoal||120;
  const focusScore=Math.min(100,Math.round((todayMins/goal)*100));
  animNum('stat-focus-time',todayMins+'m');
  animNum('stat-tasks-done',doneTasks);
  animNum('stat-productivity',prodPct+'%');
  animNum('stat-focus-score',focusScore);
  const yMins=Math.round(sessions.filter(s=>isYesterday(s.start)).reduce((a,s)=>a+s.duration,0)/60);
  const diff=yMins>0?Math.round(((todayMins-yMins)/yMins)*100):0;
  const trEl=document.getElementById('trend-focus');
  if(trEl){trEl.textContent=(diff>=0?'+':'')+diff+'%';trEl.style.color=diff>=0?'var(--green)':'var(--red)';}
  // Goal
  document.getElementById('goal-input').value=goal;
  document.getElementById('goal-current').textContent=todayMins;
  document.getElementById('goal-target').textContent=goal;
  const goalPct=Math.min(100,Math.round((todayMins/goal)*100));
  document.getElementById('goal-bar').style.width=goalPct+'%';
  document.getElementById('goal-glow').style.left=goalPct+'%';
  document.getElementById('goal-pct').textContent=goalPct+'%';
  document.getElementById('goal-celebrate').classList.toggle('hidden',goalPct<100);
  // Session goal info
  const cfg=state.sessionCfg;
  const todayCompletedSessions=todaySessions.filter(s=>s.completed).length;
  const sgi=document.getElementById('session-goal-info');
  if(sgi){
    if(cfg.goalBySessions){
      sgi.textContent=`📊 ${todayCompletedSessions} of ${cfg.sessionsPerDay} sessions completed`;
    } else {
      sgi.textContent='';
    }
  }
  renderMiniChart(sessions);
  updateMiniTimerDisplay();
  updateXPDisplay();
}

function renderMiniChart(sessions){
  const chart=document.getElementById('mini-chart');
  if(!chart)return;
  chart.innerHTML='';
  const days=['M','T','W','T','F','S','S'];
  const now=new Date();
  for(let i=6;i>=0;i--){
    const d=new Date(now);d.setDate(now.getDate()-i);
    const dKey=d.toDateString();
    const dayMins=sessions.filter(s=>new Date(s.start).toDateString()===dKey).reduce((a,s)=>a+(s.duration||0),0)/60;
    const wrap=document.createElement('div');wrap.className='mini-bar-wrap';
    const bar=document.createElement('div');bar.className='mini-bar';
    bar.style.height=Math.min(60,Math.max(4,(dayMins/120)*60))+'px';bar.title=Math.round(dayMins)+' min';
    const lbl=document.createElement('div');lbl.className='mini-bar-label';lbl.textContent=days[d.getDay()];
    wrap.appendChild(bar);wrap.appendChild(lbl);chart.appendChild(wrap);
  }
}

function setGoal(){
  const val=parseInt(document.getElementById('goal-input').value)||120;
  const uid=state.currentUser.id;
  const analytics=DB.get('analytics_'+uid)||{};
  analytics.dailyGoal=val;
  DB.set('analytics_'+uid,analytics);
  renderDashboard();
  showToast('Daily goal set to '+val+' min 🎯','success');
}

// ============ AI INSIGHTS ============
const BASE_INSIGHTS=[
  {text:'📈 You\'re improving steadily!',sub:'Focus time up vs last week'},
  {text:'⚠️ Too many early stops detected',sub:'Try completing full sessions'},
  {text:'🌙 You focus better in the evening',sub:'Peak productivity: 7PM – 10PM'},
  {text:'💡 Try the 50-min deep work session',sub:'Longer sessions boost flow state'},
  {text:'🧘 Minimize distractions for better scores',sub:'Try phone-free focus zones'},
  {text:'⚡ Consistency beats intensity',sub:'Daily practice outperforms bursts'},
  {text:'🏆 You\'re building great habits',sub:'Keep showing up every day'},
];
let insightInterval;
function generateInsights(){
  const uid=state.currentUser.id;
  const sessions=DB.get('sessions_'+uid)||[];
  const tasks=DB.get('tasks_'+uid)||[];
  const analytics=DB.get('analytics_'+uid)||{};
  const todayMins=sessions.filter(s=>isToday(s.start)).reduce((a,s)=>a+(s.duration||0),0)/60;
  const distractions=sessions.filter(s=>isToday(s.start)&&!s.completed).length;
  const doneTasks=tasks.filter(t=>t.done&&isToday(t.doneAt)).length;
  const streak=analytics.streak||0;
  const goal=analytics.dailyGoal||120;
  const dynamic=[];
  if(streak>=3)dynamic.push({text:`🔥 ${streak}-day streak!`,sub:'Consistency is your superpower'});
  if(distractions>=2)dynamic.push({text:'⚠️ High distraction rate today',sub:'Close distracting apps and focus'});
  if(todayMins>=goal)dynamic.push({text:'🎉 Daily goal smashed!',sub:'You hit '+Math.round(todayMins)+' min today'});
  if(todayMins>=90)dynamic.push({text:'⚡ Deep work mode: ON',sub:'Excellent sustained focus today'});
  if(doneTasks>=3)dynamic.push({text:'✅ Crushing it today!',sub:doneTasks+' tasks completed'});
  if(todayMins<30&&new Date().getHours()>14)dynamic.push({text:'💤 Low focus detected',sub:'Start a 25-min session now'});
  return [...dynamic,...BASE_INSIGHTS];
}
function startInsightRotation(){renderInsight();clearInterval(insightInterval);insightInterval=setInterval(nextInsight,8000);}
function renderInsight(){
  const insights=generateInsights();
  const i=state.insightIndex%insights.length;
  const ins=insights[i];
  const el=document.getElementById('insight-text');const sub=document.getElementById('insight-sub');
  if(el)el.textContent=ins.text;if(sub)sub.textContent=ins.sub;
  const dots=document.getElementById('insight-dots');
  if(!dots)return;
  dots.innerHTML='';
  Math.min(insights.length,6);
  for(let j=0;j<Math.min(insights.length,6);j++){
    const d=document.createElement('span');d.className='i-dot'+(j===i%Math.min(insights.length,6)?' active':'');
    d.onclick=()=>{state.insightIndex=j;renderInsight();};
    dots.appendChild(d);
  }
}
function nextInsight(){state.insightIndex++;renderInsight();}

// ============ TIMER ============
function renderTimerUI(){
  renderPomodoroDots();
  updateTimerDisplay();
  renderTimerSessionGoal();
  const uid=state.currentUser.id;
  const ss=DB.get('sessions_'+uid)||[];
  const today=ss.filter(s=>isToday(s.start));
  const totMins=Math.round(today.reduce((a,s)=>a+(s.duration||0),0)/60);
  document.getElementById('ss-sessions').textContent=today.length;
  document.getElementById('ss-total').textContent=totMins+'m';
  document.getElementById('ss-distractions').textContent=ss.filter(s=>isToday(s.start)&&!s.completed).length;
}

function renderTimerSessionGoal(){
  const el=document.getElementById('timer-session-goal');
  if(!el)return;
  const uid=state.currentUser.id;
  const ss=DB.get('sessions_'+uid)||[];
  const cfg=state.sessionCfg;
  const todayDone=ss.filter(s=>isToday(s.start)&&s.completed).length;
  const todayMins=Math.round(ss.filter(s=>isToday(s.start)).reduce((a,s)=>a+(s.duration||0),0)/60);
  if(cfg.goalBySessions){
    const pct=Math.min(100,Math.round((todayDone/cfg.sessionsPerDay)*100));
    el.innerHTML=`<span class="tsg-text">${todayDone} of ${cfg.sessionsPerDay} sessions today</span><span class="tsg-val">${pct}%</span>`;
  } else {
    const goal=DB.get('analytics_'+uid)?.dailyGoal||cfg.sessionDur*cfg.sessionsPerDay;
    const pct=Math.min(100,Math.round((todayMins/goal)*100));
    el.innerHTML=`<span class="tsg-text">${todayMins}m of ${goal}m daily goal</span><span class="tsg-val">${pct}%</span>`;
  }
}

function updateTimerDisplay(){
  const t=state.timer;
  const mm=String(Math.floor(t.remaining/60)).padStart(2,'0');
  const ss=String(t.remaining%60).padStart(2,'0');
  const str=mm+':'+ss;
  const td=document.getElementById('timer-display');const mnt=document.getElementById('mini-timer-display');
  if(td)td.textContent=str;if(mnt)mnt.textContent=str;
  const prog=(t.duration-t.remaining)/t.duration;
  const circ=816.8;
  const tc=document.getElementById('timer-circle');if(tc)tc.style.strokeDashoffset=circ-circ*prog;
  const mr=document.getElementById('mini-ring');if(mr)mr.style.strokeDashoffset=201-201*prog;
  const ml=document.getElementById('timer-mode-label');if(ml)ml.textContent=t.mode.toUpperCase();
  const si=document.getElementById('timer-session-info');if(si)si.textContent=`Session ${t.pomSession+1} of ${t.pomTotal}`;
}

function toggleTimer(){state.timer.running?pauseTimer():startTimer();}

function startTimer(){
  const t=state.timer;
  if(t.remaining===0)resetTimerInner();
  t.running=true;t.sessionStartTime=t.sessionStartTime||Date.now();
  const btn=document.getElementById('btn-start');if(btn)btn.textContent='⏸';
  const ms=document.getElementById('mini-timer-status');if(ms)ms.textContent='Session in progress...';
  t.interval=setInterval(()=>{t.remaining--;updateTimerDisplay();if(t.remaining<=0)timerComplete();},1000);
}

function pauseTimer(){
  const t=state.timer;clearInterval(t.interval);t.running=false;
  const btn=document.getElementById('btn-start');if(btn)btn.textContent='▶';
  const ms=document.getElementById('mini-timer-status');if(ms)ms.textContent='Paused — tap to resume';
}

function stopTimer(isDistraction){
  const t=state.timer;clearInterval(t.interval);t.running=false;
  const btn=document.getElementById('btn-start');if(btn)btn.textContent='▶';
  if(isDistraction&&t.sessionStartTime){
    const elapsed=Math.round((Date.now()-t.sessionStartTime)/1000);
    if(elapsed>30)saveSession(elapsed,false);
    t.sessionStartTime=null;
  }
}

function resetTimer(){stopTimer(state.timer.remaining<state.timer.duration);resetTimerInner();}
function resetTimerInner(){
  const t=state.timer;t.remaining=t.duration;t.sessionStartTime=null;
  updateTimerDisplay();const btn=document.getElementById('btn-start');if(btn)btn.textContent='▶';
}

function timerComplete(){
  const t=state.timer;clearInterval(t.interval);t.running=false;
  const btn=document.getElementById('btn-start');if(btn)btn.textContent='▶';
  const cfg=state.sessionCfg;
  if(t.mode==='focus'){
    saveSession(t.duration,true);
    t.pomSession++;
    const xp=Math.floor(t.duration/60)*5;awardXP(xp);
    showToast('🎉 Session complete! +'+xp+' XP','success');
    if(cfg.breaksEnabled){
      const isLong=t.pomSession%4===0;
      t.mode='break';t.duration=(isLong?cfg.longBreakDur:cfg.breakDur)*60;
      showToast('Take a '+(isLong?cfg.longBreakDur:cfg.breakDur)+'-min break 🧘','info');
    } else {
      t.mode='focus';t.duration=cfg.sessionDur*60;
    }
  } else {
    t.mode='focus';t.duration=cfg.sessionDur*60;
    showToast('Break over! Time to focus ⚡','info');
  }
  t.remaining=t.duration;t.sessionStartTime=null;
  updateTimerDisplay();renderPomodoroDots();renderDashboard();renderTimerUI();
  checkBadges();
  if(cfg.autoStart&&t.mode==='focus')setTimeout(startTimer,1500);
}

function saveSession(durSecs,completed){
  const uid=state.currentUser.id;
  const sessions=DB.get('sessions_'+uid)||[];
  sessions.push({id:Date.now(),start:Date.now(),duration:durSecs,completed,distractions:0});
  DB.set('sessions_'+uid,sessions);
  updateStreak();
  const a=DB.get('analytics_'+uid)||{};
  if(!a.heatmap)a.heatmap=Array.from({length:28},()=>0);
  a.heatmap[a.heatmap.length-1]=(a.heatmap[a.heatmap.length-1]||0)+1;
  if(a.heatmap[a.heatmap.length-1]>4)a.heatmap[a.heatmap.length-1]=4;
  DB.set('analytics_'+uid,a);
}

function setPreset(mins,btn){
  if(state.timer.running)return;
  document.querySelectorAll('.preset-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  state.timer.duration=mins*60;state.timer.remaining=mins*60;state.timer.mode='focus';
  updateTimerDisplay();
}

function skipToBreak(){
  if(state.timer.running)stopTimer(true);
  const cfg=state.sessionCfg;
  state.timer.mode='break';state.timer.duration=cfg.breakDur*60;state.timer.remaining=cfg.breakDur*60;
  updateTimerDisplay();showToast('Skipped to break','info');
}

function renderPomodoroDots(){
  const dots=document.getElementById('pomodoro-dots');if(!dots)return;
  dots.innerHTML='';
  for(let i=0;i<state.timer.pomTotal;i++){
    const d=document.createElement('div');
    d.className='pom-dot'+(i<state.timer.pomSession?' done':'')+(i===state.timer.pomSession?' current':'');
    dots.appendChild(d);
  }
}

function updateMiniTimerDisplay(){
  const t=state.timer;
  const mm=String(Math.floor(t.remaining/60)).padStart(2,'0');
  const ss=String(t.remaining%60).padStart(2,'0');
  const el=document.getElementById('mini-timer-display');if(el)el.textContent=mm+':'+ss;
}

// ============ SESSION CONFIG ============
function openSessionConfig(){
  const cfg=state.sessionCfg;
  document.getElementById('scfg-dur').value=cfg.sessionDur;
  document.getElementById('scfg-count').value=cfg.sessionsPerDay;
  document.getElementById('scfg-break').value=cfg.breakDur;
  document.getElementById('scfg-longbreak').value=cfg.longBreakDur;
  document.getElementById('scfg-breaks').checked=cfg.breaksEnabled;
  document.getElementById('scfg-autostart').checked=cfg.autoStart;
  document.getElementById('scfg-bysessions').checked=cfg.goalBySessions;
  updateCfgPreview();
  document.getElementById('session-config-modal').classList.remove('hidden');
}
function closeSessionConfig(){document.getElementById('session-config-modal').classList.add('hidden');}
function setScfg(id,val){document.getElementById(id).value=val;updateCfgPreview();}
function updateCfgPreview(){
  const dur=parseInt(document.getElementById('scfg-dur')?.value)||25;
  const count=parseInt(document.getElementById('scfg-count')?.value)||4;
  const bySessions=document.getElementById('scfg-bysessions')?.checked;
  const el=document.getElementById('cfg-preview-val');
  if(el)el.textContent=bySessions?`Goal: ${count} sessions per day`:`${count} sessions × ${dur} min = ${count*dur} min total`;
}
function saveSessionConfigModal(){
  const cfg={
    sessionDur:Math.max(1,parseInt(document.getElementById('scfg-dur').value)||25),
    sessionsPerDay:Math.max(1,parseInt(document.getElementById('scfg-count').value)||4),
    breakDur:Math.max(1,parseInt(document.getElementById('scfg-break').value)||5),
    longBreakDur:Math.max(1,parseInt(document.getElementById('scfg-longbreak').value)||15),
    breaksEnabled:document.getElementById('scfg-breaks').checked,
    autoStart:document.getElementById('scfg-autostart').checked,
    goalBySessions:document.getElementById('scfg-bysessions').checked
  };
  applySessionCfg(cfg);closeSessionConfig();
  showToast('Session config saved! ⚙','success');
}

function saveSessionConfig(){
  const cfg={
    sessionDur:Math.max(1,parseInt(document.getElementById('cfg-session-dur').value)||25),
    sessionsPerDay:Math.max(1,parseInt(document.getElementById('cfg-sessions-day').value)||4),
    breakDur:Math.max(1,parseInt(document.getElementById('cfg-break-dur').value)||5),
    longBreakDur:Math.max(1,parseInt(document.getElementById('cfg-long-break').value)||15),
    breaksEnabled:document.getElementById('cfg-breaks-enabled').checked,
    autoStart:document.getElementById('cfg-auto-start').checked,
    goalBySessions:document.getElementById('cfg-goal-sessions').checked
  };
  applySessionCfg(cfg);showToast('Session config applied ✓','success');
}

function applySessionCfg(cfg){
  state.sessionCfg={...state.sessionCfg,...cfg};
  if(!state.timer.running){
    state.timer.duration=cfg.sessionDur*60;state.timer.remaining=cfg.sessionDur*60;
    state.timer.pomTotal=cfg.sessionsPerDay;
    updateTimerDisplay();renderPomodoroDots();
  }
  DB.set('sessionCfg_'+state.currentUser.id,state.sessionCfg);
  // Update goal display
  const analytics=DB.get('analytics_'+state.currentUser.id)||{};
  if(!analytics.dailyGoal||analytics.dailyGoal===120){
    analytics.dailyGoal=cfg.sessionDur*cfg.sessionsPerDay;
    DB.set('analytics_'+state.currentUser.id,analytics);
  }
  renderDashboard();renderTimerUI();
}

// ============ TASKS ============
function renderTasks(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;
  const tasks=DB.get('tasks_'+uid)||[];
  const pending=tasks.filter(t=>!t.done);
  const done=tasks.filter(t=>t.done);
  document.getElementById('pending-count').textContent=pending.length;
  document.getElementById('done-count').textContent=done.length;
  renderTaskList('pending-list','empty-pending',pending);
  renderTaskList('done-list','empty-done',done);
}
function renderTaskList(listId,emptyId,tasks){
  const list=document.getElementById(listId);const empty=document.getElementById(emptyId);
  list.innerHTML='';list.appendChild(empty);
  if(!tasks.length){empty.classList.remove('hidden');return;}
  empty.classList.add('hidden');
  tasks.sort((a,b)=>({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority]));
  tasks.forEach(t=>list.appendChild(createTaskEl(t)));
}
function createTaskEl(task){
  const el=document.createElement('div');el.className='task-item'+(task.done?' done':'');
  const check=document.createElement('div');check.className='task-check'+(task.done?' checked':'');check.onclick=()=>toggleTask(task.id);
  const info=document.createElement('div');info.className='task-info';
  const name=document.createElement('div');name.className='task-name';name.textContent=task.name;
  const meta=document.createElement('div');meta.className='task-meta';
  const dot=document.createElement('span');dot.className=`priority-dot p-${task.priority}`;
  meta.appendChild(dot);meta.appendChild(document.createTextNode(task.priority+' priority'));
  info.appendChild(name);info.appendChild(meta);
  const actions=document.createElement('div');actions.className='task-actions';
  const del=document.createElement('button');del.className='task-action-btn delete';del.textContent='✕';del.title='Delete task';
  del.onclick=()=>deleteTask(task.id);actions.appendChild(del);
  el.appendChild(check);el.appendChild(info);el.appendChild(actions);
  return el;
}
function addTask(){
  const inp=document.getElementById('task-input');const name=inp.value.trim();
  if(!name){showToast('Enter a task name','error');return;}
  const priority=document.getElementById('task-priority').value;
  const uid=state.currentUser.id;const tasks=DB.get('tasks_'+uid)||[];
  tasks.push({id:Date.now(),name,priority,done:false,createdAt:Date.now()});
  DB.set('tasks_'+uid,tasks);inp.value='';renderTasks();awardXP(5);showToast('Task added! 📝','success');
}
function toggleTask(id){
  const uid=state.currentUser.id;const tasks=DB.get('tasks_'+uid)||[];
  const t=tasks.find(t=>t.id===id);if(!t)return;
  t.done=!t.done;t.doneAt=t.done?Date.now():null;
  DB.set('tasks_'+uid,tasks);
  if(t.done){awardXP(15);showToast('Task completed! +15 XP ✓','success');}
  renderTasks();renderDashboard();checkBadges();
}
function deleteTask(id){
  const uid=state.currentUser.id;
  DB.set('tasks_'+uid,(DB.get('tasks_'+uid)||[]).filter(t=>t.id!==id));
  renderTasks();
}

// ============ ANALYTICS ============
function renderAnalytics(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;
  const sessions=DB.get('sessions_'+uid)||[];
  const analytics=DB.get('analytics_'+uid)||{};
  renderWeeklyChart(sessions);renderBehaviorIntel(sessions);renderHeatmap(analytics);renderCompare(sessions);
}
function renderWeeklyChart(sessions){
  const chart=document.getElementById('weekly-chart');if(!chart)return;chart.innerHTML='';
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const vals=[];const now=new Date();
  for(let i=6;i>=0;i--){
    const d=new Date(now);d.setDate(now.getDate()-i);
    const mins=Math.round(sessions.filter(s=>new Date(s.start).toDateString()===d.toDateString()).reduce((a,s)=>a+(s.duration||0),0)/60);
    vals.push({day:days[d.getDay()],mins,isToday:i===0});
  }
  const maxV=Math.max(...vals.map(v=>v.mins),1);
  vals.forEach(v=>{
    const wrap=document.createElement('div');wrap.className='chart-bar-wrap';
    const bar=document.createElement('div');bar.className='chart-bar'+(v.isToday?' today':'');
    bar.style.height=Math.max(4,(v.mins/maxV)*140)+'px';
    const val=document.createElement('span');val.className='chart-bar-val';val.textContent=v.mins+'m';
    bar.appendChild(val);
    const lbl=document.createElement('div');lbl.className='chart-bar-day';lbl.textContent=v.day;
    wrap.appendChild(bar);wrap.appendChild(lbl);chart.appendChild(wrap);
  });
}
function renderBehaviorIntel(sessions){
  const list=document.getElementById('behavior-list');if(!list)return;list.innerHTML='';
  const todayMins=Math.round(sessions.filter(s=>isToday(s.start)).reduce((a,s)=>a+s.duration,0)/60);
  const avgMins=sessions.length?Math.round(sessions.reduce((a,s)=>a+s.duration,0)/sessions.length/60):0;
  [{icon:'⏱',label:'Avg Session Length',val:avgMins+'m'},{icon:'✓',label:'Sessions Completed',val:sessions.filter(s=>s.completed).length},{icon:'⚠️',label:'Early Stops',val:sessions.filter(s=>!s.completed).length},{icon:'📅',label:'Today\'s Focus',val:todayMins+'m'},{icon:'🧠',label:'Best Time of Day',val:'Evening'}].forEach(item=>{
    const el=document.createElement('div');el.className='behavior-item';
    el.innerHTML=`<span class="behavior-icon">${item.icon}</span><span class="behavior-text">${item.label}</span><span class="behavior-val">${item.val}</span>`;
    list.appendChild(el);
  });
}
function renderHeatmap(analytics){
  const hm=document.getElementById('heatmap');if(!hm)return;hm.innerHTML='';
  const data=analytics.heatmap||Array.from({length:28},()=>Math.floor(Math.random()*5));
  data.slice(0,28).forEach(v=>{const cell=document.createElement('div');cell.className=`hm-cell hm-${Math.min(4,v)}`;cell.title=v+' sessions';hm.appendChild(cell);});
}
function renderCompare(sessions){
  const container=document.getElementById('compare-bars');if(!container)return;container.innerHTML='';
  const todayMins=Math.round(sessions.filter(s=>isToday(s.start)).reduce((a,s)=>a+s.duration,0)/60);
  const yMins=Math.round(sessions.filter(s=>isYesterday(s.start)).reduce((a,s)=>a+s.duration,0)/60);
  const maxV=Math.max(todayMins,yMins,1);
  [{label:'Today',val:todayMins,cls:'cbar-today'},{label:'Yesterday',val:yMins,cls:'cbar-yesterday'}].forEach(item=>{
    const el=document.createElement('div');el.className='compare-item';
    el.innerHTML=`<div class="compare-label"><span>${item.label}</span><span>${item.val}m</span></div><div class="compare-bar-wrap"><div class="compare-bar-fill ${item.cls}" style="width:${Math.round((item.val/maxV)*100)}%"></div></div>`;
    container.appendChild(el);
  });
}

// ============ GAMIFICATION ============
const LEVELS=['Novice Focuser','Focus Apprentice','Concentration Cadet','Productivity Pilot','Deep Work Diver','Flow State Master','Hyperfocus Hero','Zen Architect','Cognitive Commander','Focus Grandmaster'];
const BADGES=[
  {id:'first_session',icon:'🚀',name:'First Session',desc:'Complete your first focus session',check:(s)=>s.length>=1},
  {id:'streak_3',icon:'🔥',name:'On Fire',desc:'3-day focus streak',check:(_,a)=>(a.streak||0)>=3},
  {id:'streak_7',icon:'⚡',name:'Week Warrior',desc:'7-day streak',check:(_,a)=>(a.streak||0)>=7},
  {id:'tasks_10',icon:'✅',name:'Task Master',desc:'Complete 10 tasks',check:(_,_2,t)=>t.filter(x=>x.done).length>=10},
  {id:'focus_60',icon:'⏱',name:'Hour Champion',desc:'60 min focus in one day',check:(s)=>s.filter(x=>isToday(x.start)).reduce((a,x)=>a+x.duration,0)/60>=60},
  {id:'focus_120',icon:'🏆',name:'Deep Worker',desc:'120 min focus in one day',check:(s)=>s.filter(x=>isToday(x.start)).reduce((a,x)=>a+x.duration,0)/60>=120},
  {id:'level_5',icon:'🌟',name:'Level 5 Achiever',desc:'Reach level 5',check:(_,a)=>getLevel(a.xp||0).level>=5},
  {id:'no_distract',icon:'🧘',name:'Zen Focus',desc:'Complete 3 sessions without distraction',check:(s)=>s.filter(x=>x.completed&&x.distractions===0).length>=3},
];
function getLevel(xp){const level=Math.floor(xp/100)+1;const levelXP=(level-1)*100;return{level,current:xp-levelXP,total:100,name:LEVELS[Math.min(level-1,LEVELS.length-1)]};}
function awardXP(amount){
  const uid=state.currentUser.id;const analytics=DB.get('analytics_'+uid)||{xp:0};
  const before=analytics.xp||0;analytics.xp=before+amount;DB.set('analytics_'+uid,analytics);
  if(getLevel(analytics.xp).level>getLevel(before).level){showToast('🎉 Level Up! You are now '+getLevel(analytics.xp).name,'success');}
  updateXPDisplay();checkBadges();
}
function updateXPDisplay(){
  if(!state.currentUser)return;
  const analytics=DB.get('analytics_'+state.currentUser.id)||{xp:0};
  const{level,current,total,name}=getLevel(analytics.xp||0);
  const pct=Math.round((current/total)*100);
  const sl=document.getElementById('sidebar-level');const sb=document.getElementById('sidebar-xp-bar');const slbl=document.getElementById('sidebar-xp-label');
  if(sl)sl.textContent='Lv '+level;if(sb)sb.style.width=pct+'%';if(slbl)slbl.textContent=current+' / '+total+' XP';
}
function updateStreak(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;const analytics=DB.get('analytics_'+uid)||{streak:0,lastActive:todayKey()};
  const today=todayKey();
  if(analytics.lastActive!==today){
    const last=new Date(analytics.lastActive);const diff=Math.round((new Date()-last)/(1000*60*60*24));
    analytics.streak=diff===1?(analytics.streak||0)+1:diff>1?0:(analytics.streak||0);
    analytics.lastActive=today;DB.set('analytics_'+uid,analytics);
  }
  const sc=document.getElementById('streak-count');if(sc)sc.textContent=analytics.streak||0;
}
function checkBadges(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;
  const sessions=DB.get('sessions_'+uid)||[];const tasks=DB.get('tasks_'+uid)||[];const analytics=DB.get('analytics_'+uid)||{};
  const earned=analytics.badges||[];
  BADGES.forEach(badge=>{if(!earned.includes(badge.id)&&badge.check(sessions,analytics,tasks)){earned.push(badge.id);showToast('🏅 Badge: '+badge.name+' unlocked!','success');}});
  analytics.badges=earned;DB.set('analytics_'+uid,analytics);
}
function renderAchievements(){
  if(!state.currentUser)return;
  const uid=state.currentUser.id;const analytics=DB.get('analytics_'+uid)||{xp:0};
  const{level,current,total,name}=getLevel(analytics.xp||0);
  const pct=Math.round((current/total)*100);
  const next=LEVELS[Math.min(level,LEVELS.length-1)];
  const els={
    'xp-level-big':'Level '+level,'xp-title':name,'xp-numbers':current+' / '+total+' XP','xp-next-title':next
  };
  Object.entries(els).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v;});
  const pf=document.getElementById('xp-progress-fill');if(pf)pf.style.width=pct+'%';
  const earned=analytics.badges||[];
  const grid=document.getElementById('badges-grid');if(!grid)return;grid.innerHTML='';
  BADGES.forEach(badge=>{
    const isEarned=earned.includes(badge.id);const card=document.createElement('div');
    card.className='badge-card'+(isEarned?' earned':' locked');
    card.innerHTML=`<div class="badge-emoji">${badge.icon}</div><div class="badge-name">${badge.name}</div><div class="badge-desc">${badge.desc}</div>`;
    grid.appendChild(card);
  });
}

// ============ SETTINGS ============
function openSettings(){
  const u=state.currentUser;
  document.getElementById('settings-name').value=u.name;
  document.getElementById('settings-email').value=u.email;
  syncSettingsCfgInputs();updateThemeButtons();
  document.getElementById('settings-modal').classList.remove('hidden');
}
function syncSettingsCfgInputs(){
  const cfg=state.sessionCfg;
  const f=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v;};
  const fc=(id,v)=>{const el=document.getElementById(id);if(el)el.checked=v;};
  f('cfg-session-dur',cfg.sessionDur);f('cfg-sessions-day',cfg.sessionsPerDay);
  f('cfg-break-dur',cfg.breakDur);f('cfg-long-break',cfg.longBreakDur);
  fc('cfg-breaks-enabled',cfg.breaksEnabled);fc('cfg-auto-start',cfg.autoStart);fc('cfg-goal-sessions',cfg.goalBySessions);
}
function closeSettings(){document.getElementById('settings-modal').classList.add('hidden');state.importData=null;const ipz=document.getElementById('import-preview-zone');if(ipz)ipz.classList.add('hidden');}
function closeSettingsIfOutside(e){if(e.target===document.getElementById('settings-modal'))closeSettings();}

function saveAccountSettings(){
  const name=document.getElementById('settings-name').value.trim();
  if(!name){showToast('Name cannot be empty','error');return;}
  const u=state.currentUser;u.name=name;
  const users=DB.get('users')||[];const idx=users.findIndex(x=>String(x.id)===String(u.id));
  if(idx>=0){users[idx].name=name;DB.set('users',users);}
  DB.set('currentUser',u);state.currentUser=u;
  document.getElementById('greeting-name').textContent=name.split(' ')[0];
  document.getElementById('user-avatar').textContent=name.charAt(0).toUpperCase();
  const dd=document.getElementById('dd-name');if(dd)dd.textContent=name;
  const da=document.getElementById('dd-avatar');if(da)da.textContent=name.charAt(0).toUpperCase();
  renderDropdownAccounts();showToast('Account updated ✓','success');
}

function changePassword(){
  const oldPw=document.getElementById('old-pw').value;const newPw=document.getElementById('new-pw').value;
  const errEl=document.getElementById('pw-change-error');errEl.textContent='';
  if(newPw.length<6){errEl.textContent='New password must be 6+ chars';return;}
  if(state.currentUser.isDemo){errEl.textContent='Cannot change demo account password';return;}
  const users=DB.get('users')||[];const idx=users.findIndex(u=>String(u.id)===String(state.currentUser.id));
  if(idx===-1){errEl.textContent='Cannot update this account';return;}
  if(users[idx].password!==hashPw(oldPw)){errEl.textContent='Current password incorrect';return;}
  users[idx].password=hashPw(newPw);DB.set('users',users);DB.set('currentUser',users[idx]);state.currentUser=users[idx];
  document.getElementById('old-pw').value='';document.getElementById('new-pw').value='';
  showToast('Password changed ✓','success');
}

async function resetAllData(){
  const ok=await confirm$('Reset All Data','This will permanently erase all your sessions, tasks, and progress. This cannot be undone.','⚠️');
  if(!ok)return;
  const uid=state.currentUser.id;
  DB.del('tasks_'+uid);DB.del('sessions_'+uid);DB.del('analytics_'+uid);
  initUserData(uid);loadSessionCfg();initApp();closeSettings();showToast('Data reset complete','info');
}

async function deleteAccount(){
  if(state.currentUser.isDemo){showToast('Cannot delete demo account','error');return;}
  const ok=await confirm$('Delete Account','Your account and all data will be permanently deleted. This cannot be undone.','🗑️');
  if(!ok)return;
  const uid=state.currentUser.id;
  DB.del('tasks_'+uid);DB.del('sessions_'+uid);DB.del('analytics_'+uid);DB.del('sessionCfg_'+uid);
  const users=(DB.get('users')||[]).filter(u=>String(u.id)!==String(uid));
  DB.set('users',users);DB.del('currentUser');state.currentUser=null;
  closeSettings();
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  renderSavedAccountsAuth();showToast('Account deleted','info');
}

// ============ DATA EXPORT / IMPORT ============
function exportData(){
  if(!state.currentUser){showToast('No user logged in','error');return;}
  const uid=state.currentUser.id;
  const exportObj={
    version:'sf_v2',
    exportedAt:new Date().toISOString(),
    user:{...state.currentUser,password:undefined},
    tasks:DB.get('tasks_'+uid)||[],
    sessions:DB.get('sessions_'+uid)||[],
    analytics:DB.get('analytics_'+uid)||{},
    sessionCfg:DB.get('sessionCfg_'+uid)||state.sessionCfg,
    settings:{theme:state.theme,lang:state.lang}
  };
  const blob=new Blob([JSON.stringify(exportObj,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='smartfocus-data-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(a.href);
  showToast('Data exported successfully 📤','success');
  closeAvatarDropdown();
}

function handleImportFile(e){
  const file=e.target.files[0];if(!file)return;
  if(!file.name.endsWith('.json')){showToast('Please select a .json file','error');return;}
  const reader=new FileReader();
  reader.onload=ev=>{
    try{
      const data=JSON.parse(ev.target.result);
      if(!validateImportData(data)){showToast('Invalid backup file structure','error');e.target.value='';return;}
      state.importData=data;
      showImportPreview(data);
    }catch{showToast('Could not parse file. Is it valid JSON?','error');e.target.value='';}
  };
  reader.readAsText(file);
}

function validateImportData(data){
  if(typeof data!=='object'||!data)return false;
  if(!data.version||!data.version.startsWith('sf_'))return false;
  if(!data.user||!data.user.name||!data.user.email)return false;
  if(!Array.isArray(data.tasks)||!Array.isArray(data.sessions))return false;
  return true;
}

function showImportPreview(data){
  const pz=document.getElementById('import-preview-zone');
  const pi=document.getElementById('import-preview-info');
  if(!pz||!pi)return;
  pi.innerHTML=`
    📁 <strong>${esc(data.user.name)}</strong> (${esc(data.user.email)})<br>
    📝 ${data.tasks.length} tasks &nbsp;|&nbsp; ⏱ ${data.sessions.length} sessions<br>
    📅 Exported: ${new Date(data.exportedAt).toLocaleDateString()}
  `;
  pz.classList.remove('hidden');
}

async function confirmImport(){
  if(!state.importData){showToast('No data to import','error');return;}
  const mode=document.querySelector('input[name="import-mode"]:checked')?.value||'replace';
  const ok=await confirm$('Import Data',mode==='replace'?'This will replace ALL your current data with the imported backup.':'This will merge imported data with your current data.',(mode==='replace'?'⚠️':'📥'));
  if(!ok)return;
  performImport(state.importData,mode);
}

function performImport(data,mode){
  const uid=state.currentUser.id;
  if(mode==='replace'){
    DB.set('tasks_'+uid,data.tasks);
    DB.set('sessions_'+uid,data.sessions);
    DB.set('analytics_'+uid,{...data.analytics,dailyGoal:data.analytics.dailyGoal||120});
    if(data.sessionCfg){DB.set('sessionCfg_'+uid,data.sessionCfg);state.sessionCfg={...state.sessionCfg,...data.sessionCfg};}
    if(data.settings){if(data.settings.theme)setTheme(data.settings.theme);if(data.settings.lang)setLanguage(data.settings.lang);}
  } else {
    // Merge
    const existingTasks=DB.get('tasks_'+uid)||[];
    const existingIds=new Set(existingTasks.map(t=>t.id));
    const newTasks=[...existingTasks,...data.tasks.filter(t=>!existingIds.has(t.id))];
    DB.set('tasks_'+uid,newTasks);
    const existingSessions=DB.get('sessions_'+uid)||[];
    const existingSessionIds=new Set(existingSessions.map(s=>s.id));
    DB.set('sessions_'+uid,[...existingSessions,...data.sessions.filter(s=>!existingSessionIds.has(s.id))]);
  }
  state.importData=null;
  const pz=document.getElementById('import-preview-zone');if(pz)pz.classList.add('hidden');
  const fi=document.getElementById('import-file');if(fi)fi.value='';
  loadSessionCfg();initApp();closeSettings();
  showToast('Data imported successfully! 📥','success');
}

function cancelImport(){
  state.importData=null;
  const pz=document.getElementById('import-preview-zone');if(pz)pz.classList.add('hidden');
  const fi=document.getElementById('import-file');if(fi)fi.value='';
}

// ============ CONFIRM MODAL ============
function confirm$(title,msg,icon='⚠️'){
  return new Promise(resolve=>{
    state.confirmResolver=resolve;
    document.getElementById('confirm-title').textContent=title;
    document.getElementById('confirm-msg').textContent=msg;
    document.getElementById('confirm-icon').textContent=icon;
    document.getElementById('confirm-modal').classList.remove('hidden');
  });
}
function confirmResolve(val){
  document.getElementById('confirm-modal').classList.add('hidden');
  if(state.confirmResolver){state.confirmResolver(val);state.confirmResolver=null;}
}

// ============ THEME ============
function setTheme(t){state.theme=t;DB.set('theme',t);applyTheme(t);updateThemeButtons();}
function applyTheme(t){document.documentElement.setAttribute('data-theme',t);}
function cycleTheme(){const ts=['neo','dark','light'];const i=ts.indexOf(state.theme);setTheme(ts[(i+1)%ts.length]);showToast('Theme: '+state.theme.charAt(0).toUpperCase()+state.theme.slice(1),'info');}
function updateThemeButtons(){document.querySelectorAll('.theme-opt').forEach(b=>b.classList.toggle('active',b.dataset.themeOpt===state.theme));}

// ============ LANGUAGE ============
function openLangModal(){
  document.getElementById('lang-modal').classList.remove('hidden');
  document.querySelectorAll('.lang-opt').forEach(b=>{const langId=b.id?.replace('lang-','');b.classList.toggle('active-lang',langId===state.lang);});
}
function closeLangModal(){document.getElementById('lang-modal').classList.add('hidden');}
function setLanguage(lang){
  state.lang=lang;DB.set('lang',lang);applyLang(lang);closeLangModal();showToast('Language changed ✓','success');
}
function applyLang(lang){
  const t=T[lang]||T.en;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.getAttribute('data-i18n');if(t[k])el.textContent=t[k];});
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{const k=el.getAttribute('data-i18n-placeholder');if(t[k])el.placeholder=t[k];});
}

// ============ TOAST ============
function showToast(msg,type='info'){
  const c=document.getElementById('toast-container');
  const t=document.createElement('div');t.className=`toast ${type}`;
  const icons={success:'✓',error:'✕',info:'ℹ'};
  t.innerHTML=`<span class="toast-icon">${icons[type]||'ℹ'}</span><span class="toast-msg">${esc(msg)}</span><button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  c.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(20px)';t.style.transition='.3s';setTimeout(()=>t.remove(),300);},3500);
}

// ============ HELPERS ============
function isEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}
function hashPw(pw){let h=0;for(let i=0;i<pw.length;i++){h=((h<<5)-h)+pw.charCodeAt(i);h|=0;}return h.toString(36);}
function showErr(id,msg){const el=document.getElementById(id);if(el)el.textContent=msg;}
function clearErrors(ids){ids.forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='';});}
function todayKey(){return new Date().toDateString();}
function isToday(ts){return new Date(ts).toDateString()===todayKey();}
function isYesterday(ts){const d=new Date();d.setDate(d.getDate()-1);return new Date(ts).toDateString()===d.toDateString();}
function animNum(id,val){const el=document.getElementById(id);if(!el)return;el.style.animation='none';el.offsetHeight;el.style.animation='number-count .4s ease';el.textContent=val;}
function esc(str){const d=document.createElement('div');d.textContent=str;return d.innerHTML;}

// ============ KEYBOARD ============
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeSettings();closeLangModal();closeAvatarDropdown();closeSessionConfig();confirmResolve(false);}
  if((e.ctrlKey||e.metaKey)&&e.key===' '){e.preventDefault();toggleTimer();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.timer.running)pauseTimer();});
