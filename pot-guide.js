/* 开火前的备料顺序与火候示意共用菜谱 ID。每组只引用配方里的食材，
 * 固定比例按 pantry.instruction 折算，不在第二处保存一份克数。 */
const potGuide=(()=>{
  'use strict';
  const prep={
    wings:{
      note:'鸡翅还在盘里时，先把姜切片、可乐和生抽量好，再逐只按干鸡皮，煎的时候更容易上色。',
      groups:[
        ['先用 · 平铺煎翅','食用油','鸡中翅'],
        ['再下 · 炒香姜片','姜'],
        ['收尾 · 焖煮收汁','含糖可乐','生抽']
      ]
    },
    ribs:{
      note:'先把土豆切成约 4 厘米的块，泡在清水里等排骨炖软些再下，免得肉还咬不动，土豆已经散了。',
      groups:[
        ['先用 · 焯后煎香','猪肋排','食用油','姜'],
        ['再下 · 调味慢炖','生抽','老抽','热水','冰糖'],
        ['收尾 · 土豆吸汁','土豆']
      ]
    },
    chicken:{
      note:'灶边放姜片和大葱段，蒜末和香葱圈各装一个干净小碗，留到鸡肉切好装盘时再用。',
      groups:[
        ['先用 · 葱姜煮鸡','姜','大葱','去骨带皮鸡腿'],
        ['再用 · 调红油汁','蒜','生抽','香醋','白糖','凉开水','辣椒油','花椒油'],
        ['收尾 · 撒香料','香葱','熟白芝麻','熟花生碎']
      ]
    },
    lamb:{
      note:'羊肉下锅后翻炒很快，先把油按 1∶2∶1 分成三份，分别留给拌肉、分批炒肉和煸葱。',
      groups:[
        ['先用 · 拌肉上浆','羊腿肉','生抽','玉米淀粉','食用油:0.25'],
        ['再用 · 分批炒肉','食用油:0.5'],
        ['收尾 · 煸葱合炒','食用油:0.25','大葱','孜然粉','香醋']
      ]
    },
    tomato:{
      note:'先切番茄、另碗打散鸡蛋，灶边再放一个干净盘子，方便先盛出炒好的蛋，让番茄单独出汁。',
      groups:[
        ['先备 · 打散蛋液','鸡蛋'],
        ['先炒 · 推成蛋块','食用油:2/3'],
        ['再炒 · 压出红汁','食用油:1/3','番茄','盐']
      ]
    },
    potato:{
      note:'土豆丝洗去浮粉后先放进漏篮沥水，趁这会儿切青椒、量好盐和醋，青椒单放到最后炒。',
      groups:[
        ['先用 · 炒透土豆','食用油','土豆'],
        ['再下 · 青椒合炒','青椒','盐'],
        ['收尾 · 锅边淋醋','香醋']
      ]
    },
    noodles:{
      note:'先把擦干的小葱切段，葱白和绿叶分两堆，葱白先煸到边缘微黄再下绿叶，让薄叶少受一会儿热。',
      groups:[
        ['先用 · 小火煸葱','食用油','小葱'],
        ['再用 · 另锅煮面','挂面'],
        ['收尾 · 碗里调味','生抽']
      ]
    }
  };
  function arrange(r,format){
    const {note,groups}=prep[r.id];
    const order=groups.map(([title,...foods])=>{
      const items=foods.map(key=>key.split(':')[0]+' '+format(r,'{'+key+'}'));
      return '<li><b>'+title+'</b><span>'+items.join('、')+'</span></li>';
    });
    return '<h3>灶边怎么摆</h3><p>'+note+'</p><ol>'+order.join('')+'</ol>';
  }
  // 每组按对应菜谱的三个选择排列。图下说明静止时能看到的差异，调整火力的建议仍由菜谱给出。
  const captions={
    wings:['铲痕很快消失，两侧的汁像水一样涌回。','划出一条缝，数一拍，两边的汁重新接上。','汁黏在两侧，锅底留下宽缝。'],
    tomato:['番茄块浮在水里，铲子刚过就看不到锅底。','果肉聚在铲痕两边，红汁慢慢连起来。','番茄块之间已露出大片锅底。'],
    ribs:['筷子刚碰到表面就停住。','筷尖进到肉里，靠近骨边才感觉到阻力。','筷子轻松探到骨边，肉沿着纹理分开。'],
    chicken:['水面平静，锅边也看不到小泡。','锅沿冒细泡，鸡腿留在原位。','大泡在锅中间冒出，水浪把鸡腿顶起来。'],
    noodles:['葱白仍饱满，边缘泛黄，周围的泡很密。','葱段变窄，边缘金黄，油泡明显减少。','葱段缩成深褐色，边缘有黑斑。'],
    potato:['从最粗处切开，能看到一块白芯。','提起一根，土豆丝能自然垂下，切面没有白芯。','一挑就带起一团，单根很难分开。'],
    lamb:['肉片间能看到锅底，边缘只有零星油泡。','肉片挤在一起，汁水连成了一片。','肉边发黑时检查锅底，表面颜色不能说明中心熟度。']
  };
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const ellipse=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
  const path=(d,fill,stroke='none',width=1.5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const place=(x,y,deg,body)=>`<g transform="translate(${x} ${y}) rotate(${deg})">${body}</g>`;
  // 锅沿与液面分开，便于观察火力改变带来的泡径和食材位置差异。
  const pan=`
    <path d="M53 91H28Q13 97 26 111H61M327 91H352Q367 97 354 111H319" stroke="#9f6639" stroke-width="7"/>
    <path d="M40 76Q48 150 190 150T340 76" fill="#783f2d"/>
    <ellipse cx="190" cy="77" rx="150" ry="60" fill="#332922" stroke="#be8257" stroke-width="5"/>
    <path d="M71 93C87 122 252 143 310 96" stroke="#54443a" stroke-width="2"/>`;
  function bubbles(n,size,rx=107,ry=40){
    return repeat(n,i=>{
      const a=i*2.4,r=size*(0.64+(i%4)*.19);
      const x=190+Math.cos(a)*(rx-i%3*7), y=78+Math.sin(a)*(ry-i%3*4);
      return `<circle class="boil" style="animation-delay:${-(i%5)*.12}s" cx="${x}" cy="${y}" r="${r}" fill="#fffae846" stroke="#fff4cd" stroke-width="1.2"/>`;
    });
  }
  function sauce(id,j){
    const red=id==='tomato';
    const food=red
      ?path('M-27 -2Q-8 34 27 0Q5 -23 -27 -2','#ea5030','#fe9467',3)+path('M-10 3L-6 5M7 4L11 1','none','#ffe09b',3)
      :path('M-30 1Q-32 -18 1 -14Q32 -13 29 1Q28 18 -3 16T-30 1','#bc5821','#813410',3)+path('M-22 -3Q-8 -12 9 -8M14 -7L17 -6','none','#ffc471',3);
    const gap=[3,17,37][j];
    return ellipse(190,77,j===2?110:128,j===2?39:50,red?'#b72e18':'#79310e')+
      bubbles(j===2?0:12,3+j*1.5)+
      [[114,63,-23],[130,94,13],[242,56,9],[268,88,-21]].map(pos=>place(...pos,food)).join('')+
      `<g class="trail" style="--close:${[.15,1,1][j]}s;--end:${j===2?1:0};--wide:${[9,2,1][j]}">`+
      path(`M${190-gap} 30Q${173-gap} 80 ${190-gap} 128H${190+gap}Q${173+gap} 82 ${190+gap} 30`,'#332922')+
      '</g><g class="spoon">'+path('M158 54V41Q188 30 222 41V54Q192 59 158 54','#d59454','#e8b779',2)+
      path('M187 36L216 -16','none','#bb6b37',12)+'</g>';
  }
  function ribs(j){
    return ellipse(190,80,125,44,'#84411b')+
      path('M109 90Q92 52 147 42Q212 31 264 55Q301 94 238 111Q155 129 109 90','#bc6942','#693822',4)+
      path('M138 92L236 82','none','#f1d29d',17)+ellipse(237,82,15,11,'#f9deb7')+ellipse(237,82,8,6,'#b36f41')+
      path('M116 69Q131 48 157 49 M122 78L148 65 M214 56L250 66','none','#efab6e',4)+
      (j===2?path('M177 42L168 62L178 78 M190 43L191 60L181 78','none','#71371f',4):'')+
      `<g class="probe" style="--push:${[4,30,37][j]}px">`+
      path('M179 39L203 -42','none','#ffdda6',7)+path('M183 39L216 -41','none','#d39a64',5)+'</g>';
  }
  function chicken(j){
    const leg=path('M-47 13Q-60 -12 -23 -23Q12 -25 47 -7Q59 16 33 20Q-38 32 -47 13','#eabe86','#fcdfa6',4)+
      path('M-34 -6Q-4 -28 32 -5M-32 6Q-24 0 -12 2','none','#ffefd4',3);
    return ellipse(190,77,130,51,'#9e8660')+
      `<g class="${j===2?'rolling':''}">`+place(136,77,-16,leg)+place(242,j===2?62:79,15,leg)+'</g>'+
      bubbles([0,21,18][j],j===1?3:8)+(j===2?bubbles(5,10,28,23)+ellipse(189,82,8,7,'#fff1cfaa'):'');
  }
  function noodles(j){
    const colors=[['#f9e499','#798338'],['#ea9e33','#776526'],['#5b3417','#34200d']][j];
    return ellipse(190,77,128,49,'#bd7933')+'<g class="scallions">'+
      repeat(12,i=>place(119+(i%4)*48+(i%2?5:-4),51+Math.floor(i/4)*25,(-1)**i*(13+i),
        path('M-22 1Q5 6 21 -2','none',colors[i%2],[11,8,6][j])+path('M-20 0L9 0','none',j===2?'#24140d':'#ffeb9980',2)))+
      '</g>'+bubbles([40,9,2][j],2.9);
  }
  function potato(j){
    const strip=(d,i)=>path(d,'none',i%2?'#e2a942':'#fce290',6);
    const held=['M102 56L223 52','M124 78Q176 -8 204 79','M133 64Q148 13 208 73'][j];
    return repeat(7,i=>place(100+i*11,83+i%3*12,i*4-18,strip('M0 0Q44 -6 91 1',i)))+
      '<g class="pick">'+path('M170 42L95 -12 M172 40L112 -17','none','#bb7653',6)+
      (j===2?repeat(6,i=>place(172,42,i*7-20,strip('M-40 27Q0 -25 45 27',i))):'')+
      strip(held,0)+'</g>'+
      // 右边放大切面，保留硬芯和透亮的截面对照。
      ellipse(267,63,36,36,'#fff5d6')+
      '<rect x="247" y="43" width="40" height="40" rx="5" fill="#e8b849"/>'+
      (j===0?'<rect x="255" y="51" width="24" height="24" rx="2" fill="white"/>':'');
  }
  function lamb(j){
    const meat=path('M-28 -4Q-19 -15 23 -8L26 6Q12 14 -25 11Z','#b96943',j===2?'#3c190a':'#e8986e',3)+
      path('M-16 6Q-5 -4 11 -4','none',j===2?'#4f250b':'#ffd196',3);
    return (j===1?ellipse(190,77,129,49,'#b38451'):'')+
      '<g class="sizzle">'+repeat(j===1?12:7,i=>place(190+(i%3-1)*(j===1?37:72),j===1?54+Math.floor(i/3)*15:i===6?103:58+Math.floor(i/3)*25,i===6?0:i*59%45-23,meat))+'</g>'+
      bubbles([14,21,5][j],j===1?5:1.9);
  }
  const draw={wings:j=>sauce('wings',j),tomato:j=>sauce('tomato',j),ribs,chicken,noodles,potato,lamb};
  // 初次进入给静态对照，读者点选才播放。使用同一段标记供菜谱和逐步跟做调用。
  function show(id,j,replay=false){
    return `<svg viewBox="0 0 380 156" class="${replay?'play':''}" aria-hidden="true">${pan}${draw[id](j)}</svg>
      <figcaption><b>锅况示意</b>${captions[id][j]}</figcaption>`;
  }
  return {prep,arrange,show};
})();
if(typeof module!=='undefined')module.exports=potGuide;
