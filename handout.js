/* 背书页：按讲义表格排版，点格子弹知识卡片 */
(function(){
const css=`#bigCardModal{z-index:9700}#actionModal{z-index:9800}
#handoutView{position:fixed;inset:0;z-index:9650;background:#fff;color:#111;display:none;flex-direction:column;font-family:"Songti SC",STSong,SimSun,serif;padding-top:env(safe-area-inset-top)}
#handoutView header{display:flex;gap:8px;padding:8px 12px;border-bottom:1px solid #111}
#handoutView header select{flex:1;min-width:0;font-size:16px;background:#fff;color:#111;border:1px solid #999;border-radius:6px;padding:4px}
#handoutView header button{padding:4px 12px;border:1px solid #111;border-radius:6px}
#handoutBody{flex:1;overflow:auto;padding:12px 10px 60px;-webkit-overflow-scrolling:touch}
#handoutBody>*{max-width:820px;margin-left:auto;margin-right:auto}
#handoutBody h2{font-size:19px;font-weight:700;text-align:center;margin-top:20px;margin-bottom:8px}
#handoutBody h3{font-size:16px;font-weight:700;margin-top:12px;margin-bottom:4px}
.ho-wrap{overflow-x:auto;margin-bottom:10px}
.ho-wrap table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15px;line-height:1.65}
.ho-wrap td{border:1px solid #111;padding:5px 7px;white-space:pre-wrap;vertical-align:middle;overflow-wrap:anywhere}
.ho-wrap td.lab{text-align:center}
#handoutView.hide td.ans:not(.show){color:transparent;background:#e8e8e8;-webkit-user-select:none;user-select:none}
#handoutHide[aria-pressed=true]{background:#111;color:#fff}
#handoutBody h2{text-wrap:balance}
#handoutBody [data-id]{cursor:pointer;-webkit-tap-highlight-color:transparent}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<div id="handoutView"><header><select id="handoutJump" aria-label="跳转"></select><button id="handoutHide" aria-pressed="false">遮住</button><button id="handoutClose">返回</button></header><div id="handoutBody"></div></div>');
const view=document.getElementById('handoutView'),body=document.getElementById('handoutBody'),jump=document.getElementById('handoutJump');
let doc=null,order=[],file='handout';const docs={},shown=new Set(),pos=()=>file+'_pos';
const card=id=>knowledgeBase.find(i=>i.id===id);
const esc=s=>escapeHTML(String(s));
const tag=id=>id&&card(id)?` data-id="${id}" tabindex="0"`:'';
const text=(id,t)=>{const c=id&&card(id);return c?c.standardAnswer:t};
function render(){
  const top=body.scrollTop;order=[];let n=0;const heads=[];
  body.innerHTML=doc.map(b=>{
    if(b.p){
      if(b.id)order.push(b.id);
      if(b.k==='h1'){heads.push(`<option value="ho${n}">　${esc(b.p)}</option>`);return `<h2 id="ho${n++}">${esc(b.p)}</h2>`}
      return b.id?`<h3${tag(b.id)}>${esc(text(b.id,b.p))}</h3>`:`<h3>${esc(b.p)}</h3>`;
    }
    const sum=b.w.reduce((a,x)=>a+x,0),cols=b.w.length;
    let anchor='';
    if(b.rows[0][0].t.startsWith('必修2')&&b.rows[0][1]){heads.push(`<option value="ho${n}">${esc(b.rows[0][1].t)}</option>`);anchor=` id="ho${n++}"`}
    return `<div class="ho-wrap"${anchor}><table style="min-width:${cols>3?cols*125:0}px"><colgroup>${narrow(b)?'<col style="width:5.2em">'+'<col>'.repeat(cols-1):b.w.map(x=>`<col style="width:${x/sum*100}%">`).join('')}</colgroup>`+
    b.rows.map(row=>{
      const first=(row.find(x=>x.id)||{}).id;
      return '<tr>'+row.map((x,i)=>{
        const span=`colspan="${x.c}" rowspan="${x.r||1}"`;
        if(x.terms){x.terms.forEach(t=>t[1]&&order.push(t[1]));return `<td ${span}><b>名词点击</b>\n`+x.terms.map(([l,id])=>`<div${tag(id)}>${esc(l)}</div>`).join('')+'</td>'}
        if(x.id){order.push(x.id);const c=card(x.id);const pre=x.t.includes('\n')&&c&&x.t.endsWith(c.standardAnswer)&&x.t!==c.standardAnswer?x.t.slice(0,-c.standardAnswer.length):'';return `<td class="ans${shown.has(x.id)?' show':''}" ${span}${tag(x.id)}>${esc(pre+text(x.id,x.t))}</td>`}
        return `<td ${span} class="lab"${i===0?tag(first):''}>${esc(x.t)}</td>`;
      }).join('')+'</tr>';
    }).join('')+'</table></div>';
  }).join('');
  jump.innerHTML=heads.join('');body.scrollTop=top;
}
/* 左列是短标签时收窄，把地方让给正文（和纸质讲义一样） */
function narrow(t){
  const f=t.rows[0][0].t;
  return t.w.length>1&&!f.startsWith('必修2')&&!f.startsWith('材料里')&&t.rows.every(r=>r[0].t.length<=20);
}
function open(e){
  const t=e.target.closest('[data-id]');if(!t)return;
  /* 遮住模式：第一下看答案，第二下开卡片 */
  if(view.classList.contains('hide')&&t.matches('td.ans:not(.show)')){t.classList.add('show');shown.add(Number(t.dataset.id));return}
  currentRenderedList=order.map(card).filter(Boolean);
  openBigCard(Number(t.dataset.id));
}
body.addEventListener('click',open);
body.addEventListener('keydown',e=>{if(e.key==='Enter')open(e)});
document.getElementById('handoutHide').onclick=e=>{
  const on=view.classList.toggle('hide');shown.clear();render();
  e.target.setAttribute('aria-pressed',on);e.target.textContent=on?'显示':'遮住';
};
body.addEventListener('scroll',()=>{if(view.style.display==='flex')try{localStorage.setItem(pos(),body.scrollTop)}catch(e){}},{passive:true});
jump.onchange=()=>document.getElementById(jump.value).scrollIntoView();
document.getElementById('handoutClose').onclick=()=>view.style.display='none';
async function show(name){
  if(name!==file){file=name;shown.clear()}
  try{
    if(!docs[name]){const r=await fetch('./'+name+'.json',{cache:'no-cache'});if(!r.ok)throw 0;docs[name]=await r.json()}
    doc=docs[name];
    view.style.display='flex';render();
    try{body.scrollTop=Number(localStorage.getItem(pos()))||0}catch(e){}
  }catch(e){alert('讲义加载失败：请确认 '+name+'.json 已上传')}
}
const btn='flex:1;padding:14px 8px;border-radius:12px;background:#fff;color:#111;font-weight:700';
document.getElementById('pdfListSection').insertAdjacentHTML('beforebegin',`<div style="display:flex;gap:10px;margin:12px 16px 0"><button id="handoutOpen" style="${btn}">📕 政治讲义</button><button id="handoutOpenHis" style="${btn}">📜 历史清单</button></div>`);
document.getElementById('handoutOpen').onclick=()=>show('handout');
document.getElementById('handoutOpenHis').onclick=()=>show('handout-history');
/* 编辑时先退出背书页，否则编辑界面被挡住 */
const edit=window.editKnowledge;
window.editKnowledge=id=>{if(view.style.display==='flex'){view.style.display='none';closePdfReader()}edit(id)};
/* 卡片里改完、删完关掉后刷新讲义 */
const close=window.closeBigCard;
window.closeBigCard=()=>{close();if(view.style.display==='flex')render()};
})();
