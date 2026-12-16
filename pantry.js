/* 冰箱只记录用户点选的种类，不假定某种食材有几克。
 * 每道菜按同一份量规则计算单独烹调的需求。合并采购时由 UI 再核对共享原料。 */
const pantry=(()=>{
  'use strict';
  const countsAsFood=name=>name!=='热水'&&name!=='凉开水';
  const amount=(row,people)=>Number((row[1]*people/2).toFixed(2));
  // 菜谱声明的是配方总量，步骤可以只取其中一部分。只允许固定比例，
  // 不把模板文字当成表达式执行。分批下肉时按锅底容量估算最少批次。
  const shares={'0.25':1/4,'0.5':1/2,'1/3':1/3,'2/3':2/3};
  function instruction(recipe,text,people){
    const ingredients=[...recipe.main,...recipe.seasoning];
    return text.replace(/\{([^}]+)\}/g,(_,token)=>{
      if(token==='分批'){
        const grams=amount(ingredients.find(row=>row[0]==='羊腿肉'),people);
        return grams+' 克羊肉至少分 '+Math.ceil(grams/120)+' 批，每批不超过 120 克。';
      }
      const [name,share]=token.split(':');
      const ingredient=ingredients.find(row=>row[0]===name);
      if(!ingredient||share&&!Object.hasOwn(shares,share))throw Error(recipe.id+' 未识别的用量 '+token);
      return Number((amount(ingredient,people)*(share?shares[share]:1)).toFixed(2))+' '+ingredient[2];
    });
  }
  const group=(recipes,key)=>[...new Set(recipes.flatMap(r=>r[key].map(row=>row[0])).filter(countsAsFood))];

  // 仅返回与已选主料有交集且在时间内的菜。未选主料时可按时间浏览，
  // 此时所有未点选的原料仍是缺项，不能把浏览建议标成“食材齐”。
  function browse(recipes,stock,people,minutes){
    const hasMain=group(recipes,'main').some(name=>stock.has(name));
    const matches=[];
    for(const r of recipes){
      const time=r.prep+r.cook;
      const matched=r.main.filter(row=>stock.has(row[0])).length;
      if(hasMain&&!matched)continue;
      const missing=r.main.length-matched;
      const need=[],have=[];
      for(const row of [...r.main,...r.seasoning]){
        if(countsAsFood(row[0]))(stock.has(row[0])?have:need).push([row[0],amount(row,people),row[2]]);
      }
      matches.push({r,have,need,missing,time});
    }
    const items=matches.filter(m=>m.time<=minutes);
    items.sort((a,b)=>hasMain
      ?a.missing-b.missing||a.need.length-b.need.length||a.time-b.time
      :a.time-b.time);
    return {hasMain,items,soonest:Math.min(...matches.map(m=>m.time))};
  }
  return {amount,countsAsFood,group,browse,instruction};
})();
if(typeof module!=='undefined') module.exports=pantry;
