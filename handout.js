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
/* 没有纸质讲义的书，用题库按同样的表格排版 */
function table(items){
  const out=[];let mod,last,t;
  items.forEach(i=>{
    const cut=i.title.indexOf('：'),top=cut>0?i.title.slice(0,cut):i.title,label=cut>0?i.title.slice(cut+1):'要点';
    if(i.module!==mod){mod=i.module;last=null;out.push({p:mod||'未分类',k:'h1'})}
    if(top!==last){last=top;out.push({p:top,k:'h2'});t={w:[1,4],rows:[]};out.push(t)}
    t.rows.push([{t:label,c:1},{t:i.standardAnswer,c:1,id:i.id}]);
  });
  return out;
}
const pick=(d,s)=>knowledgeBase.filter(i=>getItemDiscipline(i)===d&&i.subject===s).sort((a,b)=>String(a.module).localeCompare(String(b.module),'zh'));
let cur=null;
async function openBook(b){
  cur=b;
  if(b.file){
    await show(b.file);
    if(view.style.display!=='flex')return;
    const have=new Set();doc.forEach(x=>(x.rows||[]).forEach(r=>r.forEach(c=>{have.add(c.id);(c.terms||[]).forEach(y=>have.add(y[1]))})));
    const extra=pick(b.d,b.s).filter(i=>i.inHandout&&!have.has(i.id));
    if(extra.length){doc=docs[b.file].concat({p:'新增知识点',k:'h1'},table(extra));render()}
  }else{
    if(file!==b.d+b.s){file=b.d+b.s;shown.clear()}
    doc=table(pick(b.d,b.s).filter(i=>i.inHandout!==false));
    if(!doc.length)return alert('这本书还没有知识点');
    view.style.display='flex';render();body.scrollTop=0;
  }
}
function books(d){
  const list=getSubjectsOf(d).map(s=>({d,s,name:subjectLabel(s)}));
  if(d==='政治')list.forEach(b=>{if(b.s==='必修二')b.file='handout'});
  if(d==='历史')list.unshift({d,s:'纲要上',file:'handout-history',name:'纲要上·一至三单元背诵清单'});
  return list;
}
document.head.insertAdjacentHTML('beforeend',`<style>
#bookAcc{flex:1;overflow:auto;padding:16px;width:100%;max-width:672px;margin:0 auto}
#bookAcc h1{font-size:28px;font-weight:700;margin-bottom:12px}
.ba{background:var(--soft);border-radius:18px;padding:16px;margin-bottom:12px}
.ba>button{display:flex;width:100%;align-items:center;justify-content:space-between;text-align:left;font-size:19px;font-weight:700}
.ba>button i{width:44px;height:44px;border-radius:14px;background:var(--line);display:grid;place-items:center;font-style:normal}
.ba>button i::after{content:'';width:8px;height:8px;border:solid var(--brand);border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}
.ba>button[aria-expanded=true] i::after{transform:translateY(2px) rotate(225deg)}
.ba-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.ba-grid button{min-height:76px;text-align:left;padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--bg);font-weight:700}
.ba-pdf{margin-top:10px}.ba-pdf #pdfListSection{padding:0;overflow:visible}
#pdfReaderOverlay:has(#pdfFrameSection:not(.hidden)) #bookAcc{display:none}
</style>`);
const list=document.getElementById('pdfListSection');
list.insertAdjacentHTML('beforebegin','<div id="bookAcc"><h1>背书</h1>'+['政治','历史','地理','PDF背书'].map(d=>`<section class="ba"><button aria-expanded="false" data-d="${d}">${d}<i></i></button><div hidden></div></section>`).join('')+'</div>');
const acc=document.getElementById('bookAcc'),pdfBox=acc.querySelector('[data-d="PDF背书"]').nextElementSibling;
pdfBox.className='ba-pdf';pdfBox.appendChild(list);
acc.addEventListener('click',e=>{
  const head=e.target.closest('.ba>button');
  if(head){
    const box=head.nextElementSibling,on=box.hidden;box.hidden=!on;head.setAttribute('aria-expanded',on);
    if(on&&head.dataset.d!=='PDF背书'){box.className='ba-grid';box.innerHTML=books(head.dataset.d).map((b,i)=>`<button data-i="${i}">${esc(b.name)}</button>`).join('')}
    if(!on)box.className='';
    return;
  }
  const t=e.target.closest('.ba-grid [data-i]');
  if(t)openBook(books(t.closest('.ba').firstElementChild.dataset.d)[t.dataset.i]);
});
/* 打印当前这本：直接用讲义表格 */
document.getElementById('handoutClose').insertAdjacentHTML('beforebegin','<button id="handoutPrint">打印</button>');
document.head.insertAdjacentHTML('beforeend','<style>#printSheetContainer h2,#printSheetContainer h3{font-weight:700;margin:10px 0 4px}#printSheetContainer h2{text-align:center;font-size:17px}@media print{#printSheetContainer .ho-wrap{overflow:visible}#printSheetContainer .ho-wrap table{min-width:0!important;font-size:12.5px}#printSheetContainer tr{break-inside:avoid}}</style>');
document.getElementById('handoutPrint').onclick=()=>{document.getElementById('printSheetContainer').innerHTML=body.innerHTML;window.print()};
/* 编辑时先退出背书页，否则编辑界面被挡住 */
const edit=window.editKnowledge;
window.editKnowledge=id=>{if(view.style.display==='flex'){view.style.display='none';closePdfReader()}edit(id)};
/* 卡片里改完、删完关掉后刷新讲义 */
const close=window.closeBigCard;
window.closeBigCard=()=>{close();if(view.style.display==='flex'){if(cur&&!cur.file){doc=table(pick(cur.d,cur.s).filter(i=>i.inHandout!==false));render()}else render()}};
})();
