/* 考点与技巧共用的搜索排序 */
(function(){
const SYN=[['喀斯特','岩溶'],['洋流','海流'],['受热过程','保温作用'],['井田制','井田'],['百家争鸣','诸子百家']];
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]+/gu,' ');
const pack=s=>norm(s).replace(/\s+/g,'');
const grams=s=>s.length<2?[s]:[...new Set(Array.from({length:s.length-1},(_,i)=>s.slice(i,i+2)))];
const variants=w=>{const out=[w];SYN.forEach(g=>g.forEach(a=>{if(w.includes(a))g.forEach(b=>{if(a!==b)out.push(w.replace(a,b))})}));return out};
window.lexRank=function(query,items,fields){
  const words=norm(query).split(/\s+/).filter(Boolean);
  if(!words.length)return items;
  const W=[100,70,35,20];
  const ranked=items.map(item=>{
    const f=fields(item).map(pack),all=f.join('|');
    let score=0,hit=0;
    for(const word of words){
      const vs=variants(word);
      let best=0;
      f.forEach((text,i)=>{if(vs.some(v=>text.includes(v)))best+=W[i]});
      if(!best){
        /* 整词没命中：按相邻两字匹配，至少命中六成（语序不同、少打字也能找到） */
        const g=grams(word),cover=i=>g.filter(x=>(i<0?all:f[i]).includes(x)).length/g.length;
        if(word.length>2&&cover(-1)>=0.6)best=cover(-1)*20+cover(0)*40+cover(1)*20;
      }
      if(best){score+=best;hit++}
    }
    return {item,score:hit===words.length?score+500:score*hit/words.length};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  /* 有全部命中的结果时，不再混入只沾一个词的 */
  const full=ranked.length&&ranked[0].score>=500;
  return ranked.filter(r=>!full||r.score>=500).map(r=>r.item);
};
})();
