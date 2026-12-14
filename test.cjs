// 运行 node test.cjs。校验每一道菜的外部入口、图文对应、采购计量和从数据生成的字段。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const recipes = require('./recipes.js');
const updates = require('./updates.json');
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
      const scaled = n*guests/2;
      assert(scaled>0 && Number.isFinite(scaled));
      if(unit==='只') assert(Number.isInteger(scaled));
    }
  }
  assert.equal(r.steps.length,4);
  for(const [title,heat,duration,detail,signal,seconds,label] of r.steps) {
    assert(title && heat && duration && detail && signal);
    assert(Number.isInteger(seconds) && seconds>=0 && (!seconds || label));
    for(const [,name] of detail.matchAll(/\{([^}]+)\}/g)) assert(rows.find(row=>row[0]===name),r.id+' '+name);
  }
  assert(r.steps.some(row=>row[3].includes('75°C')));
  assert(r.test[1][r.test[2]] && r.test[3]);
  for(let i=0;i<=r.steps.length;i++) {
    const filename=r.id+(i?'-'+i:'')+'.webp';
    const file=fs.readFileSync(path.join(__dirname,'assets',filename));
    assert.equal(file.toString('ascii',8,12),'WEBP',filename);
    assert.equal(file.readUInt32LE(4)+8,file.length,filename);
    photos++;
  }
}
assert.equal(recipes.length,updates.length);
console.log('通过 '+recipes.length+' 道菜、'+photos+' 张配图、人数折算、步骤引用、小测及站内链接检查。');
