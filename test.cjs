// 运行 node test.cjs。校验每一道菜的外部入口、图文对应、采购计量和从数据生成的字段。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const recipes = require('./recipes.js');
const updates = require('./updates.json');
const pantry = require('./pantry.js');
const potGuide = require('./pot-guide.js');
const unique = new Set();
let photos = 0;
for (const r of recipes) {
  assert(!unique.has(r.id) && /^[a-z0-9-]+$/.test(r.id));
  unique.add(r.id);
  const link=updates.find(item=>item.id===r.id);
  assert.equal(link?.href,'#'+r.id);
  for(const key of ['bite','flavor','nutrition','pairing']){
    assert(r[key]?.trim(),r.id+' 缺少 '+key);
  }
  assert(link.title.includes(r.name) && /^\d{4}-\d{2}-\d{2}$/.test(link.date));
  for(const field of ['name','taste','level','method','group','scene','skill','clue','intro','kit','mass','why','swap','store','caution']) {
    assert(r[field]?.trim(),r.id+' 缺少 '+field);
  }
  assert(r.prep>0 && r.cook>0 && r.main.length && r.seasoning.length && r.fixes.length>=2);
  const rows=[...r.main,...r.seasoning];
  assert.equal(new Set(rows.map(x=>x[0])).size,rows.length);
  for(const [name,n,unit] of rows) {
    assert(n>0 && name && unit);
    for(let guests=1;guests<=6;guests++) {
      const scaled = pantry.amount([name,n,unit],guests);
      assert.equal(scaled,n*guests/2);
      assert(scaled>0 && Number.isFinite(scaled));
      if(['只','个'].includes(unit)) assert(Number.isInteger(scaled));
    }
  }
  assert.equal(r.steps.length,4);
  const guide=r.lesson;
  assert(guide.ready && guide.explain && guide.reflect && guide.start.length===4);
  assert(r.steps[guide.focus] && guide.choices.length===3 && guide.choices.every(([what,how])=>what && how));
  // 哪怕同一种油被拆到几个步骤里，取用量合计也得与采购量相符。
  const {note,groups}=potGuide.prep[r.id];
  assert(note&&groups.length===3&&groups.every(([title,...list])=>title&&list.length));
  for(let n=1;n<=6;n++){
    const format=(recipe,text)=>pantry.instruction(recipe,text,n);
    assert.doesNotMatch(potGuide.arrange(r,format),/[{}]|NaN|undefined/);
    const totals=new Map();
    for(const key of groups.flatMap(group=>group.slice(1))){
      const name=key.split(':')[0];
      totals.set(name,(totals.get(name)||0)+parseFloat(format(r,'{'+key+'}')));
    }
    for(const row of rows)assert.equal(totals.get(row[0]),pantry.amount(row,n),r.id+' '+row[0]);
  }
  const scenes=guide.choices.map((_,j)=>{
    const svg=potGuide.show(r.id,j,true).split('</svg>')[0];
    assert.match(svg,/^<svg /);
    assert.doesNotMatch(svg,/undefined|NaN/);
    return svg;
  });
  assert.equal(new Set(scenes).size,3,r.id+' 锅况图应各有差别');
  for(const [i,[title,heat,duration,detail,signal,seconds,label]] of r.steps.entries()) {
    assert(title && heat && duration && detail && signal);
    assert(!/[{}]/.test(signal),'提示段不解析用量，标记应写在操作正文中');
    assert(Number.isInteger(seconds) && seconds>=0 && (!seconds || label));
    assert.equal(Boolean(guide.start[i]),seconds>0,r.id+' 计时起点 '+i);
    for(let n=1;n<=6;n++){
      const words=pantry.instruction(r,detail,n);
      assert.doesNotMatch(words,/[{}]|NaN|undefined/,r.id+' 第 '+(i+1)+' 步 '+n+' 人');
      if(r.id==='lamb'&&i===2)assert(words.includes((n*120)+' 克羊肉至少分 '+n+' 批'));
      if(r.id==='tomato'&&[1,2].includes(i))assert(words.includes((n*(i===1?4:2))+' 毫升'));
    }
  }
  if(!r.diet)assert(r.steps.some(row=>row[3].includes('75°C')));
  if(r.diet==='egg')assert(r.steps.some(row=>row[3].includes('凝固')));
  assert(recipes.some(x=>x.id===r.practice.next)&&recipes.some(x=>x.id===r.practice.other));
  assert(r.test[1][r.test[2]] && r.test[3]);
  for(let i=0;i<=r.steps.length;i++) {
    const filename=r.id+(i?'-'+i:'')+'.webp';
    const file=fs.readFileSync(path.join(__dirname,'assets',filename));
    assert.equal(file.toString('ascii',8,12),'WEBP',filename);
    assert.equal(file.readUInt32LE(4)+8,file.length,filename);
    photos++;
  }
}
assert.equal(recipes.length+1,updates.length);
assert(updates.some(x=>x.href==='#fridge')&&updates.every(x=>x.context));
for(const r of recipes){
  const stock=new Set([...r.main,...r.seasoning].map(row=>row[0]));
  const t=r.prep+r.cook;
  assert.equal(pantry.browse(recipes,stock,3,t).items[0].r.id,r.id);
  assert(!pantry.browse(recipes,stock,3,t).items[0].need.length);
  assert(!pantry.browse(recipes,stock,3,t-1).items.some(x=>x.r===r));
}
const result=pantry.browse(recipes,new Set(['土豆','青椒','鸡蛋']),3,30);
assert.deepEqual(result.items.map(x=>x.r.id),['potato','tomato']);
assert(result.items[1].need.some(row=>row[0]==='番茄'&&row[1]===450));
assert(!result.items[0].need.some(row=>row[0]==='青椒'));
assert(pantry.browse(recipes,new Set(),1,Infinity).items.every(x=>x.need.length));
console.log('通过 '+recipes.length+' 道菜、'+photos+' 张配图、人数折算、步骤引用、小测及站内链接检查。');
