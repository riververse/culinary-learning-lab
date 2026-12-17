/* 家常菜谱只有固定内容会进入 HTML 模板。查找词仅用于比较，
 * 本地保存的配方键、份量、采购勾选先按当前目录过滤。 */
(()=>{
'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const main=$('#main'),basket=$('#basket'),stove=$('#stove');
const lookup=id=>recipes.find(r=>r.id===id);
const icon=name=>'<svg aria-hidden="true" class="i-'+name+'"><use href="#'+name+'"/></svg>';
const ordinal=n=>String(n).padStart(2,'0');
const minute=r=>r.prep+r.cook;
const day=()=>Math.floor((Date.now()+28800000)/86400000);
const daily=()=>day()%recipes.length;
const photo=(r,step=0,priority='lazy')=>'<img src="assets/'+r.id+(step?'-'+step:'')+'.webp" loading="'+priority+'" width="800" height="600" alt="'+r.name+' · '+(step?r.steps[step-1][0]:'成品')+'示意图">';
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const key='river.kitchen.v1';
let state={},local=true;
try{state=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{local=false}
const selected=new Set(recipes.filter(r=>Array.isArray(state.menu)&&state.menu.includes(r.id)).map(r=>r.id));
const checked=new Set(Array.isArray(state.checked)?state.checked:[]);
const portions=Object.fromEntries(recipes.map(r=>[r.id,[1,2,3,4,5,6].includes(state.sizes?.[r.id])?state.sizes[r.id]:2]));
let current,featured=daily(),step=0,flash,stepRecipe;
function save(){
  try{localStorage.setItem(key,JSON.stringify({menu:[...selected],sizes:portions,checked:[...checked]}));local=true}catch{local=false}
  const badge=$('#badge');badge.textContent=selected.size;badge.hidden=!selected.size;
}
function notify(text){
  const node=basket.open?$('#list-status'):$('.tip');
  node.textContent=text;clearTimeout(flash);flash=setTimeout(()=>node.textContent='',2800);
}
function motion(node){
  if(node&&!quiet.matches)node.animate?.([{opacity:.12,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:330,easing:'cubic-bezier(.22,1,.36,1)'});
}
// 份量立即切到目标读数，颜色只标出发生变化的数字。连续点击时取消前一次强调。
function writeValue(node,value){
  if(node.textContent===value)return;
  node.textContent=value;
  if(quiet.matches||!node.animate)return;
  node.getAnimations().forEach(a=>a.cancel());
  node.animate([{color:'#9b2c19',transform:'translateY(3px)'},{color:'#9b2c19',offset:.45},{transform:'none'}],
    {duration:390,easing:'cubic-bezier(.22,1,.36,1)'});
}
const amount=(row,r)=>pantry.amount(row,portions[r.id]);
const units=(row,r)=>amount(row,r)+' '+row[2];
const format=(r,text)=>pantry.instruction(r,text,portions[r.id]);
// 每道菜只在最容易做错的一步演示三种情况，菜谱和跟做共用同一套解释。
// 选择描述的是当前锅况，不作为答题记录，更不代替温度检查。
function decision(r,i){
  const {focus,explain,choices}=r.lesson;
  if(i!==focus)return '';
  const first=r.id==='lamb'?0:1;
  return '<div class="decision"><p>'+explain+'</p><strong>锅里现在怎样？点选看变化</strong>'+
    '<div role="group" aria-label="按锅里的情况看下一步">'+choices.map(([label],j)=>
      '<button type="button" data-act="observe" data-id="'+j+'" aria-pressed="'+(j===first)+'">'+label+'</button>').join('')+
    '</div><figure class="pot-study">'+potGuide.show(r.id,first)+'</figure><p class="response" role="status">'+choices[first][1]+'</p></div>';
}
const sizes=r=>`<div class="sizes" aria-label="${r.name}用餐人数" role="group">
  <button data-act="less" data-id="${r.id}" aria-label="减少一人" ${portions[r.id]<=1?'disabled':''}>−</button>
  <output>${portions[r.id]} 人份</output>
  <button data-act="more" data-id="${r.id}" aria-label="增加一人" ${portions[r.id]>=6?'disabled':''}>＋</button></div>`;
const byline=r=>`<div class="byline"><span>${icon('clock')}约 ${minute(r)} 分钟</span><span>${icon('level')}${r.level}</span><span>${r.method}</span><span>${r.taste}</span></div>`;
const entry=(r,i)=>`<article data-recipe="${r.id}"><a class="card" href="#${r.id}">
  <div class="crop">${photo(r)}<span class="index"><i>${ordinal(i+1)}　</i>${r.skill}</span></div>
  <h3>${r.name}${icon('arrow')}</h3>
  <span class="ask">${r.question}</span>
  <span class="bite">${r.bite}</span>
  <span class="small">${r.scene} · ${minute(r)} 分钟 · ${r.level}</span>
</a></article>`;

// 在当前推荐菜里选图，保留跳到菜谱的链接。换图与进入跟做共用同一张过程图、同一条判断依据。
function stillFrame(n){
  const r=recipes[featured],canvas=$('.print'),[title,heat,,,signal]=r.steps[n-1]||[];
  const buttons=$$('.film button');
  buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
  canvas.innerHTML=photo(r,n,'eager');
  canvas.setAttribute('aria-label','看'+r.name+'做法');
  $('.read-frame').innerHTML=n
    ? '<b>'+title+' · '+heat+'</b>'+signal
    : '<b>生成示意图 · 点小图看步骤</b>'+r.lesson.ready;
  if(n&&!quiet.matches)motion(canvas.firstElementChild);
}
// 动态换菜时旧图只沿纸页边缘撤出。按钮和日期留在原位，多次点击也不排队。
function feature(dir=0){
  const r=recipes[featured],area=$('.spot'),canvas=$('.print',area);
  const old=canvas.firstElementChild;
  const now=new Date(day()*86400000);
  const dayText=ordinal(now.getUTCMonth()+1)+' 月 '+ordinal(now.getUTCDate())+' 日';
  $('.lead',area).innerHTML=`<div class="kicker"><i></i>${featured===daily()?'今日推荐':'换个口味'} · ${r.scene}<em></em>${dayText}</div>
    <h1>${r.name}</h1><p class="clue">${r.question}</p>
    <p class="intro">${r.bite}。${r.move}</p>
    ${byline(r)}
    <p class="main-list">主料　${r.main.map(x=>x[0]).join(' · ')}</p>
    <a class="action" href="#${r.id}">看做法 ${icon('arrow')}</a>
    <a href="#fridge" class="fridge-link">按食材选菜 ↗</a>`;
  canvas.href='#'+r.id;
  $('.film',area).innerHTML=['成品',...r.steps.map(row=>row[0])].map((title,i)=>
    '<button data-act="frame" data-id="'+i+'" aria-label="查看'+(i?'第'+i+'步，':'')+title+'">'+
      photo(r,i)+'<span>'+(i?ordinal(i):'成品')+'</span></button>').join('');
  stillFrame(0);
  $('.steam',area).hidden=r.id==='chicken';
  $('.counter',area).textContent=ordinal(featured+1)+' / '+ordinal(recipes.length);
  $('.seal b',area).textContent=r.skill.slice(0,2);
  $('.seal strong',area).textContent=r.skill.slice(2);
  if(!dir||quiet.matches)return;
  const node=canvas.firstElementChild;
  if(old&&node.animate){
    old.setAttribute('aria-hidden','true');canvas.append(old);
    const depart=old.animate([{clipPath:'inset(0)'},{clipPath:dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:520,easing:'cubic-bezier(.65,0,.2,1)',fill:'both'});
    depart.onfinish=()=>old.remove();
  }
  motion($('.lead',area));
  $('.seal').animate?.([{transform:'rotate(-14deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-6deg)'}],{duration:500,easing:'ease-out'});
}
function rotate(dir){featured=(featured+dir+recipes.length)%recipes.length;feature(dir)}
function home(){
  main.innerHTML=`<section class="spot" aria-label="推荐菜品" aria-roledescription="轮播">
      <div class="lead" aria-live="polite" aria-atomic="true"></div>
      <div class="preview"><div class="picture"><a class="print"></a>
        <svg class="steam" viewBox="0 0 300 240" aria-hidden="true">
          <path d="M112 247 C35 148 188 138 122 56 S90 15 109 -26"/>
          <path d="M170 251 C102 175 229 130 155 90 S153 19 124 -22"/>
          <path d="M195 255 C298 176 133 116 231 51 Q255 11 189 -32"/>
        </svg>
        <span class="seal" aria-hidden="true"><b></b><strong></strong></span>
        <div class="turn">
          <button aria-label="上一道" data-act="prev">${icon('arrow')}</button>
          <span class="counter"></span>
          <button aria-label="下一道" data-act="next">${icon('arrow')}</button>
        </div>
      </div>
        <div class="film" role="group" aria-label="从成品看做法"></div>
        <p class="read-frame" aria-live="polite"></p>
      </div>
    </section>
    <section class="collection">
      <div class="bar"><h2>家常菜谱 <small id="amount" role="status"></small></h2>
        <div class="searchbar"><label>${icon('search')}<input type="search" placeholder="菜名、食材或技法" aria-label="按菜名、食材或技法搜索"></label>
        <button data-act="filters" aria-expanded="false" aria-controls="filters">${icon('filter')}筛选</button></div>
      </div>
      <div id="filters" hidden>
      ${[['分类','group',[...new Set(recipes.flatMap(r=>r.group.split(' ')))]],['总时长','time',['30 分钟以内','30–45 分钟','45 分钟以上']],['难度','level'],['口味','taste'],['做法','method']].map(([label,k,items])=>`<label>${label}<select name="${k}"><option value="">全部</option>${(items||Array.from(new Set(recipes.map(r=>r[k])))).map(a=>'<option>'+a+'</option>').join('')}</select></label>`).join('')}
      <button data-act="clear">清空条件</button></div>
      <div class="catalog">${recipes.map(entry).join('')}</div>
      <div id="empty" hidden>没找到合适的菜，试试换个食材。 <button data-act="clear">查看全部</button></div>
    </section>
    <section class="skills"><div class="bar"><h2>技法与食材</h2></div>
    ${recipes.map((r,i)=>`<details><summary><span class="num">${ordinal(i+1)}</span><b>${r.skill}</b>${r.name}</summary>
    <div class="insight"><h3>下锅前怎么挑</h3><p>${r.mass}</p><h3>${r.clue}</h3><p>${r.why}</p><a class="text-link" href="#${r.id}">去做${r.name} ↗</a></div></details>`).join('')}</section>`;
  feature();
  $('.collection input').value=filters.q;
  if(filters.show)openFilters(true);
  for(const el of $$('#filters select'))el.value=filters[el.name]||'';
  $('.collection').addEventListener('input',filter);
  filter();
  const area=$('.picture');let start;
  area.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('button'))start=[e.clientX,e.clientY]});
  area.addEventListener('pointercancel',()=>start=null);
  area.addEventListener('pointerup',e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
    if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4)return;
    const prevent=e=>{e.preventDefault();e.stopPropagation()};
    area.addEventListener('click',prevent,{capture:true,once:true});setTimeout(()=>area.removeEventListener('click',prevent,true),240);
    rotate(dx<0?1:-1);
  });
  area.addEventListener('dragstart',e=>e.preventDefault());
  $('.spot').addEventListener('keydown',e=>{
    if(e.target.closest('.film')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      const frames=$$('.film button');
      const n=(Number(e.target.dataset.id)+(e.key==='ArrowRight'?1:-1)+frames.length)%frames.length;
      stillFrame(n);frames[n].focus();return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-1:1)}
  });
}
// 冰箱选择只在本次页面会话中保留。用户明确打开菜谱或生成清单时，
// 再把这次约定的人数带过去，避免试选几种搭配就改掉原有份量。
const fridge={people:2,minutes:30,stock:new Set(),expanded:false};
let fromFridge='';
const primary=pantry.group(recipes,'main').sort((a,b)=>{
  const priority=name=>['番茄','鸡蛋','土豆','青椒','小葱','挂面'].indexOf(name);
  return (priority(a)<0?99:priority(a))-(priority(b)<0?99:priority(b));
});
const seasonings=pantry.group(recipes,'seasoning').filter(name=>!primary.includes(name));
function fridgePage(){
  const choices=names=>names.map(name=>`<label><input type="checkbox" value="${name}" ${fridge.stock.has(name)?'checked':''}><span>${name}</span></label>`).join('');
  const options=(values,value,unit)=>values.map(n=>`<option value="${n}" ${value===n?'selected':''}>${n===Infinity?'不限时间':n+' '+unit}</option>`).join('');
  main.innerHTML=`<div class="crumb"><a href="#recipes">← 全部菜谱</a><span>下厨之前　/　冰箱选菜</span></div>
    <section class="finder">
      <h1>今天冰箱里有什么？</h1>
      <p class="intro">选出手边有的食材，看看能做哪道菜，还需要买什么。</p>
      <div class="pantry-grid">
        <div class="pantry-options">
          <div class="when">
            <label>几人吃<select name="people">${options([1,2,3,4,5,6],fridge.people,'人')}</select></label>
            <label>可用时间<select name="minutes">${options([10,15,20,30,45,60,90,Infinity],fridge.minutes,'分钟')}</select></label>
          </div>
          <div class="pantry-head"><h2 id="primary-label">现有主料</h2><button data-act="fridge-clear">清空食材</button></div>
          <div class="pantry-tags" role="group" aria-labelledby="primary-label">${choices(primary)}</div>
          <details ${fridge.expanded?'open':''}><summary>调味料与配料 <span class="small" id="stock-count"></span></summary>
            <div class="pantry-tags">${choices(seasonings)}</div>
          </details>
          <p class="note">勾选表示这一道用得够。调料没勾的也会列入补买单。多道菜合用同一样食材时，请核对总量。</p>
        </div>
        <div class="matches">
          <h2 id="matches-title" role="status"></h2>
          <p class="note">按两人份估时，含备料。多人份分批炒要多留些时间。</p>
          <div id="pantry-list"></div>
        </div>
      </div>
    </section>`;
  $('.pantry-options details').addEventListener('toggle',e=>fridge.expanded=e.target.open);
  $('.pantry-options').addEventListener('change',e=>{
    const node=e.target;
    if(node.type==='checkbox'){
      if(node.checked)fridge.stock.add(node.value);
      else fridge.stock.delete(node.value);
    }else if(node.name==='minutes'||node.name==='people'){
      fridge[node.name]=Number(node.value);
    }
    suggest();
  });
  suggest();
}
function suggest(){
  const {stock,people,minutes}=fridge;
  const {items,hasMain,soonest}=pantry.browse(recipes,stock,people,minutes);
  const time=minutes===Infinity?'':minutes+' 分钟内';
  const ingredients=rows=>rows.map(([name,n,u])=>name+' '+n+' '+u).join('、');
  const done=items.filter(item=>!item.need.length).length;
  $('#stock-count').textContent='已选 '+seasonings.filter(name=>stock.has(name)).length+' 种';
  $('[data-act=fridge-clear]').disabled=!stock.size;
  $('#matches-title').textContent=items.length===0?'时间有点紧':hasMain
    ?(done?done+' 道食材齐了':'还缺几样食材')+' · '+items.length+' 道可选'
    :(time||'全部')+' · '+items.length+' 道菜';
  const area=$('#pantry-list');
  area.innerHTML=items.length?items.map(({r,have,need,missing,time})=>{
    const note=need.length?(missing?'还缺 '+missing+' 种主料':'主料齐了，核对调料'):'食材齐了，可以做';
    return `<article class="match">
      <a class="match-photo crop" data-serve="${r.id}" href="#${r.id}" aria-label="按 ${people} 人份做${r.name}">${photo(r)}</a>
      <div>
        <p class="small"><b class="${need.length?'red':'ready'}">${hasMain?note:r.scene}</b> · 约 ${time} 分钟</p>
        <h3>${r.name}</h3>
        <p class="small">${r.question}${r.move}</p>
        ${have.length?`<p class="in-stock">已有　${ingredients(have)}</p>`:''}
        ${need.length?`<p class="to-buy">${stock.size?'补买':'备料'}　${ingredients(need)}</p>`:''}
        <div class="match-actions">
          <a href="#${r.id}" data-serve="${r.id}">按 ${people} 人份做 ${icon('arrow')}</a>
          <button data-act="fridge-add" data-id="${r.id}" aria-haspopup="dialog">${selected.has(r.id)?'更新采购单':need.length?'加入采购单':'核对用量'}</button>
        </div>
      </div>
    </article>`;
  }).join(''):`<p class="slow">${time}还没有合适的做法。现有菜单里，${hasMain?'用这些主料':''}最快也要约 ${soonest} 分钟。</p>
    <button data-act="all-time" class="sub">不限时间，再选一次</button>`;
  motion(area);
}
// 清单合并同名同单位原料。冰箱里有的食材只能证明单道菜够用，
// 对多道菜的共用部分沿用原清单的总量核对机制，避免少买。
function useFridge(r,add){
  portions[r.id]=fridge.people;
  if(add){
    selected.add(r.id);
    const rows=goods();
    for(const row of [...r.main,...r.seasoning]){
      const total=rows.find(item=>item[0]===row[0]&&item[2]===row[2]);
      if(!total||total[1]!==amount(row,r))continue;
      if(fridge.stock.has(row[0]))checked.add(signature(total));
      else checked.delete(signature(total));
    }
  }
  refreshCart();
  if(add){
    list();
    $('#list-status').textContent='已按 '+fridge.people+' 人份加入'+r.name+'。可复制下方未备食材。';
  }else fromFridge=r.id;
}
const filters={q:'',show:false};
function openFilters(show=!filters.show){
  filters.show=show;
  $('#filters').hidden=!filters.show;
  $('[data-act=filters]').setAttribute('aria-expanded',String(filters.show));
  if(filters.show)motion($('#filters'));
}
function filter(event){
  // 仅在筛选结果改变时调整可见卡片。用真实显示位置续接连续输入，不等上次动效跑完。
  const prior=event&&!quiet.matches?new Map($$('.catalog article:not([hidden])').map(el=>[el,el.getBoundingClientRect()])):null;
  const q=filters.q=$('.collection input').value.trim();
  const words=q.replace(/西红柿/g,'番茄').replace(/怎么|怎样|为什么|如何|了|[？?]/g,' ').trim().split(/\s+/);
  const selects=$$('#filters select');
  selects.forEach(s=>filters[s.name]=s.value);
  let count=0;
  for(const r of recipes){
    const content=[r.name,r.skill,r.intro,r.scene,r.question,r.move,r.clue,r.method,r.taste,r.bite,r.flavor,r.nutrition,...r.main,...r.seasoning,...r.fixes,r.lesson.explain,...r.lesson.choices,...r.steps].join(' ');
    const hit=words.every(word=>content.includes(word))&&selects.every(s=>{
      if(!s.value)return true;
      if(s.name==='time')return [false,minute(r)<=30,minute(r)>30&&minute(r)<=45,minute(r)>45][s.selectedIndex];
      return r[s.name].includes(s.value);
    });
    if(hit)count++;
    $('[data-recipe="'+r.id+'"]').hidden=!hit;
  }
  $('#empty').hidden=!!count;
  $('#amount').textContent=ordinal(count)+' 道';
  const total=selects.filter(s=>!!s.value).length;
  $('[data-act=filters]').innerHTML=icon('filter')+'筛选'+(total?' · '+total:'');
  if(!prior)return;
  const cards=$$('.catalog article:not([hidden])');
  if(prior.size===cards.length&&cards.every(el=>prior.has(el)))return;
  for(const el of $$('.catalog article'))el.getAnimations().forEach(a=>a.cancel());
  cards.forEach((el,i)=>{
    const from=prior.get(el),to=el.getBoundingClientRect();
    const dx=from?from.left-to.left:0,dy=from?from.top-to.top:0;
    if(from&&!dx&&!dy)return;
    const start=from?{transform:'translate('+dx+'px,'+dy+'px)'}:{opacity:0,transform:'translateY(10px)'};
    el.animate?.([start,{opacity:1,transform:'none'}],{duration:320,delay:from?0:i*28,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
  });
  if(!count)motion($('#empty'));
}
const checklist=(r,rows)=>'<ul class="quantities">'+rows.map(row=>'<li><span>'+row[0]+'</span><b>'+units(row,r)+'</b></li>').join('')+'</ul>';
const safeLink=(slug,label)=>'<a href="https://www.cfs.gov.hk/'+slug+'.html" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const common=r=>`<section class="care"><h3>${r.diet?'食材处理与留餐':'生熟分开，按中心温度判断'}</h3>
  <p>${r.diet==='egg'?'接触蛋壳和生蛋液后洗手。炒蛋完全凝固再盛到干净盘中，不要用打蛋的碗盛熟菜。':r.diet==='plant'?'处理蔬菜前洗手，用流动的清水洗净蔬菜，刀板与处理生肉的分开。做好的菜尽量现做现吃。':'生肉在冰箱冷藏室内密封解冻。不要用流水冲洗生肉，接触生肉后洗手，生熟食分开用刀、板和夹子。探针用前用后清洁。时间仅供安排，最厚处中心达到 75°C 并保持至少 30 秒再出锅。'}</p>
  <p>留餐尽早分到干净浅盒，两小时内放入 4°C 或更低的冰箱冷藏，超过三天丢弃。取出要吃的份量，复热到中心 75°C 并保持至少 30 秒，只复热一次。存放时间不明就丢弃。</p>
  <div class="sources">香港食物安全中心　${safeLink('tc_chi/trade_zone/safe_kitchen/Prevention_of_cross_contamination','防交叉污染')}${safeLink('sc_chi/trade_zone/safe_kitchen/Cooking_and_reheating','烹煮与复热')}${safeLink('tc_chi/consumer_zone/safefood_all/five_keys_apply_leftovers','剩菜处理')}</div></section>`;

// 进入菜谱时构建纸面，调份量只替换数值，保持阅读位置和学习反馈编辑区稳定。
function recipe(r){
  // 用菜谱标识串联两次练习，首页换菜、目录筛选与采购清单互不影响。
  const next=lookup(r.practice.next),other=lookup(r.practice.other);
  main.innerHTML=`<article>
    <div class="crumb">${fromFridge===r.id?'<a href="#fridge">← 冰箱选菜</a>':'<a href="#recipes">← 全部菜谱</a>'}<span>${r.scene}　/　${r.method}</span></div>
    <div class="front">
      <div class="crop">${photo(r,0,'eager')}</div>
      <div>
        <div class="kicker"><i></i>今日一课<em></em>${r.skill}</div>
        <h1>${r.name}</h1>
        <p class="intro">${r.question}${r.move}</p>
        ${byline(r)}
        <p class="duration">准备 ${r.prep} 分钟　·　制作 ${r.cook} 分钟　·　按 2 人估时</p>
        <p class="first-task">${r.lesson.ready}</p>
        <div class="btns"><button class="action" data-act="cook" aria-haspopup="dialog">${icon('book')} 逐步跟做</button><button class="sub" data-act="prep">看备料 ↓</button></div>
      </div>
    </div>
    <dl class="dish-notes" aria-label="味道、营养与搭配">
      <div><dt>食材与口感</dt><dd>${r.flavor}</dd></div>
      <div><dt>营养看点</dt><dd>${r.nutrition}</dd></div>
      <div><dt>怎么搭配</dt><dd>${r.pairing}</dd></div>
    </dl>
    <div class="recipe-grid">
      <aside class="prep">
        <div class="bar"><h2>备料</h2>${sizes(r)}</div>
        <div class="grams"></div>
        <button class="sub add" data-act="add"></button>
        <p class="note">食材和调味料按人数折算。时间按两人份估计，增量时分批下锅，水量看液面，别把时间直接翻倍。</p>
        <h3>厨具</h3><p>${r.kit}</p>
        <h3>挑选与处理</h3><p>${r.mass}</p>
      </aside>
      <div class="method"><div class="bar"><h2>图解做法</h2><small>过程图为生成示意</small></div>
        <p class="preface">${r.why}</p>
        <div class="caution"><b>动手前</b>　${r.diet?'':'生熟器具分开。生肉不要冲洗，测最厚处确认熟透。'}${r.caution}</div>
        <section class="mise" aria-label="按先后分好食材"></section>
        ${r.steps.map(([title,heat,time,detail,signal],i)=>`<section class="row">
          <h3><span class="num">${ordinal(i+1)}</span>${title}</h3>
          <div class="pair">
            <button aria-label="跟做第${i+1}步" data-act="cook" data-start="${i}" class="shot crop">${photo(r,i+1)}<span>跟做 ↗</span></button>
            <div><b class="red">${heat}　·　${time}</b><p class="step-text">${format(r,detail)}</p></div>
          </div>
          <p class="cue"><b>看这里</b>　${signal}</p>
          ${decision(r,i)}
        </section>`).join('')}
        <section class="checkpoint" aria-labelledby="try-title">
          <b class="red">火候小测</b><h3 id="try-title">${r.test[0]}</h3>
          <div>${r.test[1].map((v,i)=>`<button type="button" data-act="guess" data-id="${i}" aria-pressed="false">${v}</button>`).join('')}</div>
          <p role="status"></p>
        </section>
        <section class="after"><h2>遇到问题</h2>
          ${[...r.fixes,['缺少食材，怎么替换？',r.swap],['留到下一餐，怎么复热？',r.store]].map(([t,v])=>`<details><summary>${t}</summary><p>${v}</p></details>`).join('')}
        </section>
        ${common(r)}
        <details class="food-sources">
          <summary>营养说明与参考资料</summary>
          <p>这里说的是主要食材能提供哪些营养。食材的品种、分量、做法和实际吃下的调味汁都不同，因此没有按人数估算热量或营养素克数。</p>
          <div class="sources">
            ${r.diet==='egg'?'<a href="https://www.change4health.gov.hk/sc/healthy_diet/facts/calories_nutrients/proteins/index_t.html" target="_blank" rel="noopener noreferrer">鸡蛋与蛋白质 ↗</a><a href="https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety" target="_blank" rel="noopener noreferrer">炒蛋安全 ↗</a>':''}
            ${r.diet?'<a href="https://ods.od.nih.gov/factsheets/VitaminC-Consumer/" target="_blank" rel="noopener noreferrer">蔬菜与维生素 C ↗</a>':'<a href="https://www.nhs.uk/live-well/eat-well/food-types/meat-nutrition/" target="_blank" rel="noopener noreferrer">肉类与蛋白质 ↗</a>'}
            <a href="https://www.nhs.uk/live-well/eat-well/food-types/starchy-foods-and-carbohydrates/" target="_blank" rel="noopener noreferrer">土豆与主食 ↗</a>
            <a href="https://www.nhs.uk/conditions/vitamins-and-minerals/iron/" target="_blank" rel="noopener noreferrer">铁的作用 ↗</a>
            <a href="https://www.nhs.uk/live-well/eat-well/food-types/different-fats-nutrition/" target="_blank" rel="noopener noreferrer">膳食脂肪 ↗</a>
            <a href="https://www.who.int/zh/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener noreferrer">世界卫生组织 · 健康饮食 ↗</a>
          </div>
        </details>
        <div class="debrief"><h3>这次做得怎么样？</h3><p>${r.lesson.reflect}</p>
          <div data-river-lesson="${r.name}"></div></div>
        <a class="practice-next" href="#${next.id}">
          <div class="crop">${photo(next)}</div>
          <div><span class="small">下一道 · ${next.skill} · ${minute(next)} 分钟</span>
            <h3>${next.name} ${icon('arrow')}</h3></div>
          <p>${r.practice.why}</p>
        </a>
        <div class="end"><a href="#recipes">← 菜谱</a><a href="#${other.id}">${r.practice.occasion} · ${other.name} →</a></div>
      </div>
    </div>
  </article>`;
  updateRecipe();
}
function updateRecipe(){
  const r=current;if(!r)return;
  const rows=[...r.main,...r.seasoning];
  if(!$('.grams li'))$('.grams').innerHTML='<h3>主料</h3>'+checklist(r,r.main)+'<h3>调味与用水</h3>'+checklist(r,r.seasoning);
  else $$('.grams li b').forEach((el,i)=>writeValue(el,units(rows[i],r)));
  $('.add').innerHTML=icon('bag')+(selected.has(r.id)?'已加入 · 查看采购清单':'加入采购清单');
  $$('.step-text').forEach((node,i)=>node.textContent=format(r,r.steps[i][3]));
  $('.mise').innerHTML=potGuide.arrange(r,format);
  writeValue($('.prep output'),portions[r.id]+' 人份');
  $('.front [data-act=cook]').innerHTML=icon('book')+' 跟做 · '+portions[r.id]+' 人份';
  $('.prep [data-act=less]').disabled=portions[r.id]===1;
  $('.prep [data-act=more]').disabled=portions[r.id]===6;
}
function goods(){
  const combined=new Map();
  for(const r of recipes.filter(r=>selected.has(r.id))){
    for(const row of [...r.main,...r.seasoning]){
      if(!pantry.countsAsFood(row[0]))continue;
      const key=row[0]+row[2];
      const total=combined.get(key)||[row[0],0,row[2]];
      total[1]+=amount(row,r);combined.set(key,total);
    }
  }
  return Array.from(combined.values());
}
const signature=row=>row.join('-');
// 进度线放在固定标题下方，滚到清单末尾也能看到。边界由当前合并后的原料数决定。
function meter(count){
  const title=$('#have',basket);
  if(title)title.textContent='已备 '+checked.size+' / '+count+' 种';
  basket.style.setProperty('--stocked',count?checked.size/count:0);
}
function refreshCart(resized){
  const rows=goods();
  for(const key of checked)if(!rows.some(row=>signature(row)===key))checked.delete(key);
  save();updateRecipe();
  if(!basket.open)return;
  if(!resized){list();return}
  // 调整人数不改变原料顺序。保留原有行、焦点和滚动位置，只同步改变的克数与确认状态。
  const group=$('.chosen [data-id="'+resized+'"]',basket).closest('.chosen');
  writeValue($('output',group),portions[resized]+' 人份');
  const less=$('[data-act=less]',group),more=$('[data-act=more]',group);
  const active=document.activeElement;
  less.disabled=portions[resized]===1;
  more.disabled=portions[resized]===6;
  if(active?.disabled)(active===less?more:less).focus({preventScroll:true});
  $$('.goods input',basket).forEach((input,i)=>{
    const row=rows[i];
    input.value=signature(row);
    input.checked=checked.has(input.value);
    writeValue($('b',input.parentElement),row[1]+' '+row[2]);
  });
  $('textarea',basket).hidden=true;
  $('#list-status').textContent='';
  meter(rows.length);
}
function list(){
  const dishes=recipes.filter(r=>selected.has(r.id));
  const rows=goods(),focus=basket.contains(document.activeElement)?document.activeElement:null;
  const old=basket.scrollTop;
  basket.innerHTML=`<div class="bar"><h2 id="list-title">采购清单</h2><button class="close" data-act="close" aria-label="收起采购清单">${icon('cross')}</button></div>
  <div class="alert" role="status"></div>
  ${!dishes.length?'<p>选一道想做的菜，在备料区加入清单。相同原料会自动合并。</p><button class="action" data-act="choose">选菜 →</button>':`
    ${dishes.map(r=>`<div class="chosen"><b>${r.name}</b>${sizes(r)}<button data-act="remove" data-id="${r.id}" aria-label="移除${r.name}">移除</button></div>`).join('')}
    <h3 id="have" role="status"></h3>
    <div class="goods">${rows.map(row=>`<label><input type="checkbox" value="${signature(row)}" ${checked.has(signature(row))?'checked':''}><span>${row[0]}</span><b>${row[1]} ${row[2]}</b></label>`).join('')}</div>
    <p class="note">不计家中用水。总量变化的品项需重新确认。清单${local?'保存在当前浏览器':'无法持久保存，关闭页面前请复制'}。</p>
    <button class="action" data-act="copy">复制未备清单</button>
    <div role="status" id="list-status"></div><textarea aria-label="可手动复制的采购清单" readonly hidden></textarea>`}
  `;
  meter(rows.length);
  if(!basket.open)basket.showModal();
  if(focus?.dataset?.act){
    const match=$$('button',basket).find(b=>b.dataset.act===focus.dataset.act&&b.dataset.id===focus.dataset.id&&!b.disabled);
    (match||$('.close',basket)).focus({preventScroll:true});
  }
  basket.scrollTop=old;
}
basket.addEventListener('change',e=>{
  const node=e.target;
  if(node.type!=='checkbox')return;
  if(node.checked)checked.add(node.value);else checked.delete(node.value);
  meter(goods().length);
  $('textarea',basket).hidden=true;
  save();
});
async function copy(){
  const rows=goods().filter(r=>!checked.has(signature(r)));
  if(!rows.length)return notify('材料已备齐。');
  const text=rows.map(([name,value,unit])=>name+'　'+value+' '+unit).join('\n');
  try{await navigator.clipboard.writeText(text);if(basket.open)notify('已复制 '+rows.length+' 项')}
  catch{if(!basket.open)return;const field=$('textarea',basket);field.hidden=false;field.value=text;field.select();notify('请复制已选文字。')}
}

// 计时器跟随菜和步骤，使用绝对截止时刻；标签页从后台回来立即重算。
// 时间到只提示观察，熟度和安全仍须由使用者确认。离开页面不创建后台任务。
const clocks=new Map();
const secondsText=s=>ordinal(Math.floor(s/60))+':'+ordinal(s%60);
const clockId=(r,i)=>r.id+'-'+i;
function tick(){
  const expired=[];
  for(const [id,value] of clocks){
    if(value.end)value.left=Math.max(0,Math.ceil((value.end-Date.now())/1000));
    if(!value.left)expired.push([id,value]);
  }
  const dest=stove.open?$('.alert',stove):basket.open?$('.alert',basket):$('.reminder');
  if(dest){
    const key=expired.map(([id])=>id).join(' ');
    if(dest.dataset.items!==key){
      dest.dataset.items=key;
      dest.innerHTML=expired.map(([id,t])=>`<button data-act="dismiss" data-id="${id}">${t.name}　${t.label}　×</button>`).join('');
    }
  }
  if(!stove.open)return;
  const now=clocks.get(clockId(stepRecipe,step)),[,,,,,duration]=stepRecipe.steps[step];
  if(!duration)return;
  const dial=$('.timer',stove);
  dial.style.setProperty('--remaining',String((now?.left??duration)/duration));
  dial.classList.toggle('active',!!now?.end&&now.left>0);
  const readout=$('.readout',stove),v=secondsText(now?now.left:duration);
  if(readout.textContent!==v)readout.textContent=v;
  const run=$('[data-act=timer]',stove),mode=now?(now.left?(now.end?'暂停':'继续'):'重新开始'):'开始计时';
  if(run.textContent!==mode)run.textContent=mode;
}
function timer(){
  const id=clockId(stepRecipe,step),[,,,,,duration,label]=stepRecipe.steps[step];
  const old=clocks.get(id),left=old?.left||duration;
  clocks.set(id,{left,name:stepRecipe.name,label,end:old?.end&&old.left?0:Date.now()+1000*left});
  tick();
}
setInterval(()=>{if(clocks.size)tick()},500);
document.addEventListener('visibilitychange',tick);
stove.addEventListener('close',tick);
basket.addEventListener('close',()=>{
  tick();
  // 只替换按钮文本，关闭抽屉时让焦点自然回到原按钮。
  for(const btn of $$('[data-act=fridge-add]')){
    const rows=pantry.browse(recipes,fridge.stock,fridge.people,fridge.minutes).items;
    const item=rows.find(x=>x.r.id===btn.dataset.id);
    if(item)btn.textContent=selected.has(item.r.id)?'更新采购单':item.need.length?'加入采购单':'核对用量';
  }
});
function cook(i){
  const previous=step;
  stepRecipe=current;step=i;
  const r=stepRecipe,[title,heat,time,detail,cue,duration,label]=r.steps[i];
  const was=stove.open;
  stove.innerHTML=`<div class="cook-top"><b>${r.name}　·　${portions[r.id]} 人份</b><span>${ordinal(i+1)} / ${ordinal(r.steps.length)}</span><button class="close" data-act="close" aria-label="退出跟做">${icon('cross')}</button></div>
  <div class="progress"><i style="width:${100*(i+1)/r.steps.length}%"></i></div>
  <div class="cook-body" tabindex="0"><div class="process">
    <div class="crop">${photo(r,i+1,'eager')}</div>
    <div class="frames" role="group" aria-label="跳到对应步骤">
      ${r.steps.map(([name],n)=>`<button data-act="cook" data-start="${n}" aria-label="第 ${n+1} 步，${name}" aria-pressed="${n===i}">${photo(r,n+1,'eager')}<span>${ordinal(n+1)}</span></button>`).join('')}
    </div></div><div>
    <h2>${title}</h2><b class="red">${heat}　·　${time}</b>
    ${i===0?'<p class="first-task">'+r.lesson.ready+'</p>':''}
    <p>${format(r,detail)}</p>
    <p class="cue"><b>看这里</b>　${cue}</p>
    ${duration?`<p class="note">${r.lesson.start[i]}后开始计时，到点提醒你${label}。仅页面提示，保持前台。${r.diet==='plant'?'':'熟度以测温为准。'}</p>
    <div class="timer"><b class="readout"></b><button data-act="timer">开始计时</button><button data-act="reset">复位</button></div>`:`<p class="note">本步无需倒计时。按实际状态决定何时继续。</p>`}
    ${decision(r,i)}
    <details><summary>全菜用量与安全提示</summary>${checklist(r,[...r.main,...r.seasoning])}<p>生熟分开。${r.diet==='plant'?'':'最厚处 75°C 以上维持至少 30 秒。'}${r.caution}</p></details>
    ${i===r.steps.length-1?'<p class="note">'+r.lesson.reflect+'</p>':''}
  </div></div><div class="alert" role="status"></div>
  <div class="cook-bottom"><button data-act="back" ${i===0?'disabled':''}>← 上一步</button>
    ${i===r.steps.length-1&&$('.debrief .rv-proof')?'<button class="note-result" data-act="log-meal">记实践</button>':''}
    <button class="action" data-act="forward">${i===r.steps.length-1?'结束跟做':'下一步 →'}</button></div>`;
  if(!was)stove.showModal();
  else $('.cook-body',stove).focus({preventScroll:true});
  if(!quiet.matches){
    const picture=$('.cook-body .crop',stove);
    const begin=was&&i<previous?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
    picture.animate?.([{clipPath:begin},{clipPath:'inset(0)'}],{duration:430,easing:'cubic-bezier(.22,1,.36,1)'});
    if(was)$('.progress i',stove).animate?.([{width:100*(previous+1)/r.steps.length+'%'},{width:100*(i+1)/r.steps.length+'%'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
    motion($('.cook-body h2',stove));
  }
  tick();
}
stove.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'&&step>0)cook(step-1);
  if(e.key==='ArrowRight'&&step<stepRecipe.steps.length-1)cook(step+1);
});

document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]');if(!btn)return;
  const {act,id,start}=btn.dataset;
  switch(act){
    case 'prev':case 'next':rotate(act==='next'?1:-1);break;
    case 'frame':stillFrame(Number(id));break;
    case 'filters':openFilters();break;
    case 'clear':$('.collection input').value='';$$('#filters select').forEach(s=>s.selectedIndex=0);filter(e);break;
    case 'prep':$('.prep').scrollIntoView({block:'start',behavior:quiet.matches?'instant':'smooth'});break;
    case 'less':case 'more':
      portions[id]=Math.min(6,Math.max(1,portions[id]+(act==='less'?-1:1)));refreshCart(id);break;
    case 'basket':list();break;
    case 'fridge-clear':
      fridge.stock.clear();$$('.pantry-tags input').forEach(n=>n.checked=false);suggest();break;
    case 'fridge-add':useFridge(lookup(id),true);break;
    case 'all-time':
      fridge.minutes=Infinity;$('.when select[name=minutes]').value='Infinity';suggest();
      $('#matches-title').scrollIntoView({block:'nearest'});break;
    case 'choose':basket.close();if(location.hash==='#recipes')route();else location.hash='recipes';break;
    case 'add':selected.add(current.id);refreshCart();list();break;
    case 'remove':selected.delete(id);refreshCart();break;
    case 'copy':copy();break;
    case 'close':btn.closest('dialog').close();break;
    case 'cook':cook(Number(start||0));break;
    case 'observe':{
      const panel=btn.closest('.decision');
      for(const choice of $$('button',panel))choice.setAttribute('aria-pressed',String(choice===btn));
      const reply=$('.response',panel);
      $('.pot-study',panel).innerHTML=potGuide.show(current.id,Number(id),true);
      reply.textContent=current.lesson.choices[Number(id)][1];
      motion(reply);
      if(reply.getBoundingClientRect().bottom>(stove.open?$('.cook-bottom').getBoundingClientRect().top:innerHeight))
        reply.scrollIntoView({block:'nearest',behavior:quiet.matches?'instant':'smooth'});
      break;
    }
    case 'log-meal':{
      // 复用已有实践编辑器。没按保存前，保留草稿、原有问题和自评。
      stove.close();
      const proof=$('.debrief .rv-proof');
      if(proof?.getAttribute('aria-expanded')!=='true')proof?.click();
      $('.debrief').scrollIntoView({block:'start'});
      break;
    }
    case 'guess':{
      const right=Number(id)===current.test[2];
      for(const option of $$('.checkpoint button'))option.setAttribute('aria-pressed',String(btn===option));
      const text=$('.checkpoint p');
      text.textContent=(right?'判断正确。':'再看一眼。')+current.test[3];
      $('.checkpoint').classList.toggle('correct',right);
      motion(text);
      break;
    }
    case 'back':cook(step-1);break;
    case 'forward':if(step===stepRecipe.steps.length-1)stove.close();else cook(step+1);break;
    case 'timer':timer();break;
    case 'reset':clocks.delete(clockId(stepRecipe,step));tick();break;
    case 'dismiss':clocks.delete(id);tick();break;
  }
});
// 从菜谱列表进入时记住被点中的菜和它在视口的高度。返回后重新量位置，
// 避免不同推荐图高度、筛选条件或屏幕转向把原来选中的那道菜推离视野。
let bookmark;
function route(){
  if(stove.open)stove.close();if(basket.open)basket.close();
  const id=location.hash.slice(1);
  if(id!==fromFridge)fromFridge='';
  current=lookup(id);
  if(id==='fridge'){
    fridgePage();
    document.title='冰箱选菜 · 烟火厨房';
  }else if(current){
    recipe(current);
    document.title=current.name+' · 烟火厨房';
  }else{
    if(id==='home'||!id)featured=daily();
    if(!$('.spot')||id==='home'||!id)home();
    document.title='烟火厨房 · RIVER';
  }
  for(const link of $$('nav a'))if(link.hash===(location.hash||'#home'))link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  main.focus({preventScroll:true});
  const back=!current&&bookmark&&(id==='recipes'||location.hash===bookmark.hash)
    ?$('.card[href="'+bookmark.dish+'"]'):null;
  if(back&&!back.closest('[hidden]')){
    const top=Math.max(16,Math.min(bookmark.top,innerHeight-back.offsetHeight-16));
    window.scrollBy(0,back.getBoundingClientRect().top-top);
    back.focus({preventScroll:true});
    if(!quiet.matches)back.animate?.([{outline:'2px solid #9b2c1977',outlineOffset:'6px'},{outline:'2px solid #9b2c1900',outlineOffset:'9px'}],{duration:620});
  }else if(id==='skills'||id==='recipes')$(id==='skills'?'.skills':'.collection').scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
  if(!current)bookmark=null;
  document.dispatchEvent(new Event('learning-topic-change'));
  motion(current?$('.front h1'):$('.lead'));
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a?.classList.contains('skip')){e.preventDefault();main.focus();return}
  if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(a.dataset.serve)useFridge(lookup(a.dataset.serve),false);
  if(a.matches('.card'))bookmark={dish:a.hash,hash:location.hash,top:a.getBoundingClientRect().top};
  else if(a.matches('nav a,.word,footer a'))bookmark=null;
  if(a?.getAttribute('href')===location.hash&&['#home','#skills','#recipes','#fridge'].includes(location.hash)){e.preventDefault();route()}
});
refreshCart();route();
})();
