import {questions,types,calculateResult} from './quiz-content.mjs?v=3';
const TOTAL=questions.length;

const app=document.querySelector('#app');
const storageKey = 'awakening-archive-v3';
let advanceTimer;
let mode='home', index=0, toastTimer, transitionTimer;
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=()=>[0,1,2,3].map(v=>({v,r:Math.random()})).sort((a,b)=>a.r-b.r).map(a=>a.v);
const fresh=(lastResult='')=>({lastResult,answers:Array(TOTAL).fill(null),orders:Array.from({length:TOTAL},()=>shuffle()),cursor:0});
let session=readSession();
function readSession(){
  try{
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) {
      // Old option indexes belong to a different quiz. Only the last identity carries over.
      const previous = JSON.parse(localStorage.getItem('awakening-archive-v2'));
      const answers = previous?.answers;
      if (Array.isArray(answers) && answers.includes(null) && answers.some(Number.isInteger)) {
        notify('题目已更新，这次从第 1 题开始。');
      }
      return fresh(previous?.lastResult);
    }
    const validAnswers = Array.isArray(saved.answers) && saved.answers.length === TOTAL &&
      saved.answers.every(answer => answer === null || (Number.isInteger(answer) && answer >= 0 && answer < 4));
    const validOrders = Array.isArray(saved.orders) && saved.orders.length === TOTAL &&
      saved.orders.every(order => Array.isArray(order) && order.length === 4 &&
        [0, 1, 2, 3].every(value => order.includes(value)));
    if (validAnswers && validOrders) {
      return {...saved, cursor: Math.max(0, Math.min(TOTAL - 1, Number(saved.cursor) || 0))};
    }
  }catch{}
  return fresh();
}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(session));}catch{}}
function scrollTop(){window.scrollTo({top:0,behavior:'instant'});}
function focusHeading(){const h=app.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function notify(s){const t=document.querySelector('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3200);}

export function sigil(kind='hero',id='sigil',accent='#c84356'){
  const symbols={
    pulse:'<path d="M107 200h44l14-40 23 83 24-107 24 64h57"/><circle cx="200" cy="200" r="78" stroke-dasharray="2 10"/>',
    rain:'<path d="M130 173q70-100 140 0ZM200 121v137q0 27-25 12"/><path d="m143 203-12 21m37-16-12 21m87-26-12 21m37-16-12 21"/>',
    terminal:'<rect x="123" y="143" width="154" height="112" rx="2"/><path d="m148 174 23 20-23 20m40 2h50M159 275h82M200 256v19"/><path d="M123 157h154"/>',
    chess:'<path d="M176 144h48l-7 46 15 61h-64l15-61ZM162 251h76v18h-76ZM173 140v-20h17v12h20v-12h17v20"/><path d="M137 281h126"/>',
    flower:'<path d="M200 200c-73-3-83-64-44-68 31-3 40 43 44 68Zm0 0c-40-62-7-111 20-88 26 22-7 61-20 88Zm0 0c28-67 87-57 74-21-11 31-54 28-74 21Zm0 0c71 5 80 66 41 68-32 2-38-44-41-68Zm0 0c39 61 3 108-23 84-25-22 10-63 23-84Zm0 0c-29 63-86 50-70 16 13-29 50-23 70-16Z"/><path d="M200 215v77m0-38q-25-24-41-19 8 26 41 29m0-9q23-25 42-19-10 27-42 30"/><circle cx="200" cy="200" r="9"/>',
    seal:'<path d="m200 105 77 144H123ZM200 295l-77-144h154Z"/><circle cx="200" cy="200" r="36"/><path d="m184 200 16-23 16 23-16 23ZM200 125v26m0 98v26m-75-75h39m72 0h39"/>',
    sword:'<path d="m200 99 15 33-7 103h-16l-7-103Zm-40 128q40 22 80 0m-40 8v42m-15 5h30m-23-29h16"/><path d="m200 116 0 111m-37 66h74"/>',
    orbit:'<ellipse cx="200" cy="200" rx="96" ry="39" transform="rotate(-40 200 200)"/><ellipse cx="200" cy="200" rx="96" ry="39" transform="rotate(40 200 200)"/><circle cx="200" cy="200" r="38"/><circle cx="200" cy="200" r="6"/><circle cx="265" cy="143" r="8" fill="'+accent+'"/>',
    hero:'<path d="M200 95 270 250H130ZM200 305l-70-155h140Z" opacity=".22"/><path d="M110 200q90-100 180 0-90 100-180 0Z" stroke-width="1.2"/><circle cx="200" cy="200" r="31" fill="url(#'+id+'-core)" stroke-width="1"/><path d="M185 180q25 5 29 30M177 196q18-9 36-1" opacity=".55"/><path d="m200 83 0-36m0 306v-36M83 200H47m306 0h-36M116 116l-23-23m191 191 23 23m-191-23-23 23m191-191 23-23"/><path d="m132 302-9 31 17-11 2 22m117-245 12-28-18 8-1-23" opacity=".7"/>'
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" class="sigil" aria-hidden="true" style="color:${accent}"><defs><radialGradient id="${id}-core"><stop stop-color="#e96772"/><stop offset=".65" stop-color="${accent}"/><stop offset="1" stop-color="#572031"/></radialGradient></defs><g fill="none" stroke="currentColor" stroke-width=".7"><circle cx="200" cy="200" r="169" opacity=".2"/><circle cx="200" cy="200" r="156" opacity=".48"/><circle cx="200" cy="200" r="142" stroke-dasharray="1 9" opacity=".7"/><circle cx="200" cy="200" r="119" opacity=".2"/><path d="M200 18v15m0 334v15M18 200h15m334 0h15m-311-129 11 11m247 247 11 11M71 329l11-11M318 82l11-11" opacity=".6"/>${symbols[kind]||symbols.hero}<path d="m195 31 5-9 5 9-5 9Zm0 338 5-9 5 9-5 9ZM31 195l9 5-9 5-9-5Zm338 0 9 5-9 5-9-5Z" fill="${accent}" stroke="none" opacity=".7"/></g></svg>`;
}

function renderHome(){
  clearTimeout(transitionTimer);clearTimeout(advanceTimer);mode='home';
  document.title='测测你是哪种嘉豪 · 嘉欣｜觉醒档案';
  document.documentElement.style.setProperty('--accent','#cf4c59');
  const completed=session.answers.filter(v=>v!==null).length;
  const hasReport=completed===TOTAL||types.some(type=>type.id===session.lastResult);
  app.innerHTML=`<section class="cover page-enter" aria-labelledby="cover-title"><div class="cover-main"><div class="cover-copy"><p class="eyebrow">THE UNSEALING · 隐藏人格测试</p><h1 id="cover-title"><span class="intro">测测你是哪种</span>嘉豪<span class="hero-dot">·</span>嘉欣</h1><p class="cover-description">凭直觉选 15 次，揭开你的隐藏人设。<br>那些未曾说出口的设定，早已写进灵魂。</p><div class="cover-stats"><div><strong>15</strong><span>道直觉题</span></div><div><strong>8</strong><span>重隐藏身份</span></div><div><strong>3</strong><span>分钟解封</span></div></div><div class="cover-action"><button class="button primary" id="start">${completed>0&&completed<15?'继续解封':'开启觉醒仪式'} <span class="seal-small" aria-hidden="true"></span></button>${hasReport?'<button class="text-button" id="last-result">查看上次档案</button>':''}</div><p class="cover-whisper">${completed>0&&completed<15?`上次已完成 ${completed} / 15 题 · 进度已保留`:'不需要懂梗，凭直觉作答。'}</p></div><div class="cover-art">${sigil('hero','cover')}<span class="art-annotation">封印尚稳 · 禁止窥探<br>THE SELF BEYOND THE ORDINARY</span><span class="art-foot">你的封印，正在松动。</span></div></div><div class="cover-rule"><p>有人在等下课。有人在等觉醒。</p><span>答题进度仅保存在当前浏览器</span></div></section>`;
  document.querySelector('#start').addEventListener('click',()=>startQuiz());
  document.querySelector('#last-result')?.addEventListener('click',latestReport);
}

function renderQuiz(){
  clearTimeout(advanceTimer);advanceTimer=undefined;mode='quiz';session.cursor=index;save();
  document.title=`第${index+1}题 · 觉醒档案`;
  const [question,options]=questions[index];
  const order=session.orders[index];
  app.innerHTML=`<section class="quiz page-enter" aria-labelledby="question-title"><div class="quiz-topline"><span class="eyebrow">THE UNSEALING · 封印解析中</span><span class="quiz-count"><strong>${String(index+1).padStart(2,'0')}</strong> / 15</span></div><div class="progress-track" role="progressbar" aria-label="答题进度" aria-valuemin="0" aria-valuemax="15" aria-valuenow="${index}"><span style="width:${index/15*100}%"></span></div><p class="question-kicker">凭直觉，选一个就好</p><h1 class="question-title" id="question-title">${escapeHTML(question)}</h1><div class="choices" role="radiogroup" aria-labelledby="question-title">${order.map((o,k)=>`<button type="button" class="choice" role="radio" aria-checked="${session.answers[index]===o}" data-option="${o}" tabindex="${session.answers[index]===o||session.answers[index]===null&&k===0?'0':'-1'}"><span class="choice-letter" aria-hidden="true">${'ABCD'[k]}</span><span>${escapeHTML(options[o][0])}</span></button>`).join('')}</div><div class="quiz-nav"><button class="text-button" id="previous" ${index===0?'disabled':''}>上一题</button><button class="text-button" id="pause">暂存并返回首页</button></div><p class="quiz-help" id="answer-status" role="status">点选后自动继续</p></section>`;
  app.querySelectorAll('.choice').forEach(b=>{
    b.addEventListener('click',()=>selectOption(Number(b.dataset.option)));
    b.addEventListener('keydown',event=>{
      if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(event.key)){
        event.preventDefault();const at=order.indexOf(Number(b.dataset.option));const step=['ArrowDown','ArrowRight'].includes(event.key)?1:-1;
        const target=order[(at+step+4)%4];app.querySelector(`[data-option="${target}"]`).focus();
      }
    });
  });
  document.querySelector('#previous').addEventListener('click',()=>{if(index>0){index--;renderQuiz();scrollTop();focusHeading();}});
  document.querySelector('#pause').addEventListener('click',()=>{save();renderHome();scrollTop();focusHeading();});
}
function selectOption(value){
  if(advanceTimer)return;
  session.answers[index]=value;save();
  app.querySelectorAll('.choice').forEach(b=>{const checked=Number(b.dataset.option)===value;b.setAttribute('aria-checked',String(checked));b.tabIndex=checked?0:-1;});
  app.querySelector('#answer-status').textContent='已选定';
  advanceTimer=setTimeout(()=>{
    advanceTimer=undefined;
    if(mode!=='quiz')return;
    if(index<TOTAL-1){index++;renderQuiz();scrollTop();focusHeading();}
    else submitAnswers();
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:220);
}
function reveal(type,immediate=false){
  clearTimeout(transitionTimer);
  if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){renderResult(type,true);scrollTop();focusHeading();return;}
  mode='unsealing';scrollTop();
  app.innerHTML=`<section class="unsealing page-enter" aria-live="polite">${sigil('hero','loading')}<h1>封印正在松动</h1><p>那些日常里的细节，正在显露你的名字。</p><div class="loading-line" aria-hidden="true"></div></section>`;
  transitionTimer=setTimeout(()=>{renderResult(type,true);scrollTop();focusHeading();},1700);
}
function section(label,en,id,content,scene=false){
  const lines=content.split('\n').filter(Boolean);
  const copy=lines.map((line,i)=>{
    const lead=id!=='awakening'&&i===0;
    const punchline=scene&&i===lines.length-1;
    return `<p class="${lead?'section-lead':punchline?'scene-final':''}">${escapeHTML(line)}</p>`;
  }).join('');
  return `<section class="folio-section" id="${id}" aria-labelledby="${id}-heading"><div class="section-label"><h2 id="${id}-heading">${label}</h2><small>${en}</small></div><div class="prose ${scene?'scene':''}">${copy}</div></section>`;}
function resultCircle(type){
  return `<div class="result-emblem" aria-hidden="true">
    <div class="circle-aura"></div>
    <svg class="circle-rings" viewBox="0 0 400 400" fill="none">
      <circle class="circle-guide" cx="200" cy="200" r="178"/>
      <circle class="circle-trace circle-trace-outer" cx="200" cy="200" r="174" pathLength="100"/>
      <circle class="circle-trace circle-trace-inner" cx="200" cy="200" r="141" pathLength="100"/>
      <g class="circle-runes">
        <circle cx="200" cy="200" r="157" stroke-dasharray="2 11"/>
        <path d="M200 23l8 14-8 14-8-14Z M377 200l-14 8-14-8 14-8Z M200 377l-8-14 8-14 8 14Z M23 200l14-8 14 8-14 8Z"/>
        <path d="M90 90l15 15 M310 90l-15 15 M310 310l-15-15 M90 310l15-15"/>
      </g>
    </svg>
    ${sigil(type.symbol,'result',type.accent)}
  </div>`;
}
function renderResult(type,push=false){
  if(!type?.name||!type?.personality){renderHome();return;}
  mode='result';
  if(push){const u=new URL(location.href);u.search='';u.hash='';history.pushState({},'',u);}
  document.title=`${type.name}｜你的觉醒档案`;
  document.documentElement.style.setProperty('--accent',type.accent);
  app.innerHTML=`<article class="result page-enter" style="--accent:${type.accent}" aria-labelledby="result-title"><div class="result-topline"><span class="eyebrow">AWAKENING ARCHIVE · 封印已解</span><button class="text-button" id="result-home">返回首页</button></div><div class="result-hero"><div><p class="identity-status">你的隐藏身份已显现</p><h1 id="result-title">${type.name}</h1><p class="role-title">${type.title}</p><p class="role-subtitle">${type.subtitle}</p><div class="tag-list">${type.tags.map(t=>`<span>${t}</span>`).join('')}</div></div>${resultCircle(type)}</div><nav class="result-links" aria-label="档案章节"><a href="#personality">人格侧写</a><a href="#spirit">精神图景</a><a href="#awakening">觉醒时刻</a></nav>${section('人格侧写','PERSONALITY','personality',type.personality)}${section('精神图景','INNER WORLD','spirit',type.spirit)}${section('觉醒时刻','THE AWAKENING','awakening',type.awakening,true)}<div class="result-pair"><section><h2>专属信物</h2><p>${type.relic}</p></section><section><h2>命定禁语</h2><p class="forbidden">“${type.forbidden}”</p></section></div><section class="inscription" aria-labelledby="inscription-title"><span class="seal-small" aria-hidden="true"></span><h2 id="inscription-title">灵魂铭文</h2><blockquote>${escapeHTML(type.inscription)}</blockquote></section><div class="result-actions"><button class="button primary" id="save-poster">保存身份卡</button></div><div class="result-end"><p>把这份档案，交给那个看得懂你的人。</p><button class="text-button" id="restart">重新解封</button><span> · </span><span>角色名不对应玩家性别</span></div><div class="result-bottom-mark" aria-hidden="true"></div></article>`;
  for(const link of app.querySelectorAll('.result-links a')){
    link.addEventListener('click',event=>{
      event.preventDefault();
      const section=document.getElementById(link.hash.slice(1));
      const heading=section?.querySelector('h2');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
      section?.scrollIntoView({block:'start'});
    });
  }
  document.querySelector('#result-home').addEventListener('click',home);
  document.querySelector('#restart').addEventListener('click',()=>startQuiz(true));
  document.querySelector('#save-poster').addEventListener('click',()=>showPoster(type));
}
function home(){const u=new URL(location.href);u.search='';u.hash='';history.pushState({},'',u);renderHome();scrollTop();focusHeading();}
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();home();});
window.addEventListener('popstate',()=>{clearTimeout(transitionTimer);route();scrollTop();});
document.addEventListener('keydown',e=>{
  if(mode==='quiz'&&!e.repeat&&!document.querySelector('dialog[open]')&&['1','2','3','4'].includes(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();const value=session.orders[index][Number(e.key)-1];selectOption(value);app.querySelector(`[data-option="${value}"]`).focus();
  }
});
function wrapText(ctx,text,x,y,maxWidth,lineHeight){let line='';for(const ch of text){if(ctx.measureText(line+ch).width>maxWidth&&line){ctx.fillText(line,x,y);line=ch;y+=lineHeight;}else line+=ch;}if(line)ctx.fillText(line,x,y);return y+lineHeight;}
async function makePoster(type){
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1710;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#100e11';ctx.fillRect(0,0,canvas.width,canvas.height);
  const glow=ctx.createRadialGradient(540,460,20,540,460,400);glow.addColorStop(0,type.accent+'28');glow.addColorStop(1,'#100e1100');ctx.fillStyle=glow;ctx.fillRect(0,80,1080,820);
  ctx.strokeStyle=type.accent;ctx.lineWidth=1;ctx.strokeRect(42,42,996,1626);ctx.strokeStyle='#46323b';ctx.strokeRect(58,58,964,1594);
  ctx.textAlign='center';ctx.fillStyle='#b3a1a8';ctx.font='22px sans-serif';ctx.fillText('觉 醒 档 案  /  AWAKENING ARCHIVE',540,124);
  const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sigil(type.symbol,'poster',type.accent));await image.decode();ctx.drawImage(image,280,170,520,520);
  ctx.fillStyle=type.accent;ctx.font='22px sans-serif';ctx.fillText('你 的 隐 藏 身 份',540,739);
  ctx.fillStyle='#efe4d7';ctx.font='64px "Songti SC", "STSong", serif';ctx.fillText(type.name,540,837);
  ctx.fillStyle='#cbb9b9';ctx.font='35px "Songti SC", "STSong", serif';ctx.fillText(type.title,540,906);
  ctx.fillStyle='#9f9099';ctx.font='25px sans-serif';ctx.fillText(type.subtitle,540,958);
  ctx.strokeStyle='#4a333d';ctx.beginPath();ctx.moveTo(180,1005);ctx.lineTo(900,1005);ctx.stroke();
  ctx.fillStyle=type.accent;ctx.font='23px sans-serif';ctx.fillText(type.tags.join('   ·   '),540,1061);
  ctx.fillStyle='#e0d1c6';ctx.font='34px "Songti SC", "STSong", serif';let y=1170;for(const line of type.inscription.split('\n'))y=wrapText(ctx,line,540,y,870,53);
  const profileCode=new Image();
  profileCode.src='assets/xiaohongshu-profile.jpg?v=20261209';
  await profileCode.decode();
  ctx.drawImage(profileCode,392,1290,296,296);
  ctx.fillStyle='#f2e4dc';
  ctx.font='29px sans-serif';
  ctx.fillText('小红书 · 小羊的AI笔记',540,1622);
  ctx.font='23px sans-serif';
  ctx.fillText('扫码进入小红书主页',540,1660);
  return canvas.toDataURL('image/png');
}
async function showPoster(type){
  const button=document.querySelector('#save-poster');button.disabled=true;button.textContent='正在封存档案';
  try{const src=await makePoster(type);document.querySelector('#poster-image').src=src;document.querySelector('#poster-image').alt=`${type.name}的专属觉醒身份卡`;const download=document.querySelector('#download-poster');download.href=src;download.download=type.name+'-觉醒档案.png';document.querySelector('#poster-dialog').showModal();}
  catch{notify('身份卡暂时未生成，请重试或截图保存。');}
  finally{button.disabled=false;button.textContent='保存身份卡';}
}
const posterDialog=document.querySelector('#poster-dialog');
document.querySelector('#close-poster').addEventListener('click',()=>posterDialog.close());
posterDialog.addEventListener('click',e=>{if(e.target===posterDialog){const r=posterDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)posterDialog.close();}});
function route(){renderHome();}
function startQuiz(reset=false){
  if(reset||session.answers.every(a=>a!==null)) session=fresh(session.lastResult||(session.answers.every(a=>a!==null)?calculateResult(session.answers):''));
  index=session.answers.findIndex(a=>a===null);
  renderQuiz();
  scrollTop();
  focusHeading();
}
function submitAnswers(){
  if(mode==='quiz') showSavedResult(false);
}
function showSavedResult(immediate=true){
  const typeId=calculateResult(session.answers);
  session.lastResult=typeId;
  save();
  reveal(types.find(type=>type.id===typeId),immediate);
}
function latestReport(){
  if(session.answers.every(a=>a!==null)) showSavedResult();
  else {
    const lastType=types.find(type=>type.id===session.lastResult);
    if(lastType) reveal(lastType,true);
    else notify('还没有完成的测试。');
  }
}
route();
