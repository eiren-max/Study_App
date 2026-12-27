/* 全站新版外观：列表式、留白多；背书独立成页 */
(function(){
const css=`:root{--bg:#fff;--ink:#17201d;--mute:#6b746f;--line:#e4e8e5;--soft:#f3f5f3;--brand:#1f5c4a;--on:#fff;--nav:calc(62px + env(safe-area-inset-bottom))}
.dark{--bg:#101412;--ink:#e9eeeb;--mute:#97a19c;--line:#29312d;--soft:#1a201d;--brand:#7fc8ae;--on:#0d1210}
html,body,#appMainContainer{background:var(--bg)!important}
#appMainContainer{border:0!important;box-shadow:none!important;border-radius:0!important}
#appMainContainer button,#appMainContainer input,#appMainContainer select,#appMainContainer textarea{border-radius:10px!important;box-shadow:none!important}
#appMainContainer input,#appMainContainer select,#appMainContainer textarea{background:var(--soft)!important;border:1px solid transparent!important;color:var(--ink)!important;font-size:16px!important}
#appMainContainer [id^=panel-]{margin-top:8px}
.app-brand{margin-bottom:8px!important}
.app-brand h1{font-size:22px!important;color:var(--ink)!important}
.app-brand p,#searchTip>span:first-child{display:none!important}
.app-action-group button{width:36px!important;height:36px!important;min-width:0!important;border:0!important;background:var(--soft)!important}
#subModuleBar button{background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:var(--mute)!important;padding:8px 2px!important;margin-right:14px}
#subModuleBar button[data-active="1"]{color:var(--ink)!important;border-bottom-color:var(--brand)!important;font-weight:700}
#searchResults .kc{background:transparent!important;border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;padding:18px 0!important;margin:0!important}
#searchResults .kc::before{display:none!important}
#quickAddBtn{background:var(--brand)!important;color:var(--on)!important}
#pdfReaderOverlay{background:var(--bg)!important;color:var(--ink)!important}
#pdfReaderOverlay:has(#pdfFrameSection.hidden)>div:first-child{display:none!important}
div:has(>#handoutOpen){flex-wrap:wrap;margin:0!important;padding:calc(20px + env(safe-area-inset-top)) 16px 8px}
div:has(>#handoutOpen)::before{content:"背书";width:100%;font-size:28px;font-weight:700}
#handoutOpen,#handoutOpenHis{min-height:150px;text-align:left;vertical-align:bottom;padding:16px!important;font-size:20px;background:#8f2f35!important;color:#fff!important;border-radius:6px 14px 14px 6px!important;box-shadow:inset 8px 0 rgba(0,0,0,.22)}
#handoutOpenHis{background:#7d5a1e!important}
#handoutOpen::after,#handoutOpenHis::after{display:block;margin-top:8px;font-size:13px;font-weight:400;opacity:.85}
#handoutOpen::after{content:"必修二"}#handoutOpenHis::after{content:"纲要上 一至三单元"}
@media (max-width:767px){
 body{padding-bottom:var(--nav)!important}
 #pdfReaderOverlay{bottom:var(--nav)!important}
 .app-main-nav{position:fixed!important;left:0;right:0;bottom:0;height:var(--nav);z-index:30;display:grid!important;grid-template-columns:repeat(4,1fr);margin:0!important;padding:6px 8px env(safe-area-inset-bottom)!important;background:var(--bg)!important;border:0!important;border-top:1px solid var(--line)!important;border-radius:0!important}
 .app-main-nav button{border:0!important;background:transparent!important;box-shadow:none!important;color:var(--mute)!important;font-size:15px!important}
 .app-main-nav button.on{color:var(--brand)!important;font-weight:700}
}
/* 压过旧主题（它的选择器优先级更高） */
html body,html.dark body{background:var(--bg)!important}
.app-main-nav.app-main-nav button[id]{background:none!important;box-shadow:none!important;color:var(--mute)!important;transform:none!important}
.app-main-nav.app-main-nav button[id].on{color:var(--brand)!important;font-weight:700;box-shadow:inset 0 3px var(--brand)!important;border-radius:0!important}
#searchResults .kc{padding:12px 0!important}
#searchResults .kc-tags{display:none!important}
#searchResults .kc-star{border:0!important;background:none!important}
#pdfRepoListContainer>*{background:var(--soft)!important;border:0!important;border-radius:10px!important}
#pdfRepoListContainer *{color:var(--ink)!important}
@media (max-width:767px){
 :root{--nav:calc(54px + env(safe-area-inset-bottom))}
 #appMainContainer{margin:0!important;max-width:none!important;width:100%!important;padding-left:16px!important;padding-right:16px!important}
 div:has(>#handoutOpen){padding-top:16px!important}
}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const $=id=>document.getElementById(id);
const title=document.querySelector('.app-brand h1');if(title)title.textContent='政史地背诵';
const nav=document.querySelector('.app-main-nav'),pdf=$('pdfReaderOverlay');
const names={'tab-search':'搜索','tab-tips':'技巧','tab-pdf':'背书','tab-correct':'默写'};
for(const id in names){const b=$(id);b.textContent=names[id];nav.appendChild(b)}
function mark(){
  const reading=pdf.classList.contains('active');
  for(const id in names){const b=$(id);b.classList.toggle('on',reading?id==='tab-pdf':b.classList.contains('bg-white'))}
}
nav.addEventListener('click',e=>{if(e.target.id!=='tab-pdf'&&pdf.classList.contains('active'))closePdfReader();setTimeout(mark)});
new MutationObserver(mark).observe(pdf,{attributes:true,attributeFilter:['class']});
if(matchMedia('(max-width:767px)').matches)document.body.appendChild(nav);
pdf.querySelector('button').textContent='← 返回';
mark();
})();

/* 统一线条图标：把界面里的 emoji 换成 SVG（不动考点正文、讲义和打印内容） */
(function(){
const P={
star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
cloud:'<path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 10a4 4 0 0 1-.5 8z"/>',
print:'<path d="M7 9V3h10v6M7 18H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>',
gear:'<path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h11m4 0h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z"/>',
book:'<path d="M5 19.5V5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0 0 4h12v-4"/>',
open:'<path d="M12 6c-2-1.5-5-2-9-1v14c4-1 7-.5 9 1 2-1.5 5-2 9-1V5c-4-1-7-.5-9 1zv14"/>',
scroll:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M3 3l18 18M10 5.2Q11 5 12 5c6.500 0 10 7 10 7a17 17 0 0 1-3 3.800M6 6.500C3.500 8.500 2 12 2 12s3.500 7 10 7q2 0 3.800-.8"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
tag:'<path d="M3 12V4h8l10 10-7 7z"/><circle cx="7.5" cy="8.500" r="1"/>',
bulb:'<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.800-1 1.500-1 2H9c0-.5-.2-1.200-1-2z"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'};
const M={'⭐':'star','★':'star','☆':'star','🕒':'clock','☁':'cloud','🖨':'print','⚙':'gear','🌐':'globe','📕':'book','📖':'open','📚':'book','📜':'scroll','📄':'scroll','🌍':'map','👁':'eye','🙈':'eyeoff','✏':'pen','✍':'pen','📝':'pen','🗑':'trash','🏷':'tag','💡':'bulb','🔍':'search'};
const re=new RegExp('('+Object.keys(M).join('|')+')\\uFE0F?','u');
const skip='script,style,textarea,option,svg,#handoutBody,#printSheetContainer,.kc-title,.kc-answer,.dp-answer';
document.head.insertAdjacentHTML('beforeend','<style>.ic{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;flex:none}.ic.fill{fill:currentColor}@media (min-width:768px){#pdfReaderOverlay:has(#pdfFrameSection.hidden)>div:first-child{display:flex!important;justify-content:flex-start;background:none!important;border:0!important;padding:12px 16px}#pdfReaderOverlay:has(#pdfFrameSection.hidden)>div:first-child>:not(:first-child){display:none}#pdfReaderOverlay>div:first-child>button:first-child{background:var(--soft)!important;color:var(--ink)!important;border:0!important}}</style>');
function swap(node){
  if(!node.parentElement||node.parentElement.closest(skip))return;
  let m;
  while(node&&(m=re.exec(node.data))){
    const hit=node.splitText(m.index),rest=hit.splitText(m[0].length);
    const t=document.createElement('template');
    t.innerHTML=`<svg class="ic${m[1]==='★'?' fill':''}" viewBox="0 0 24 24" aria-hidden="true">${P[M[m[1]]]}</svg>`;
    hit.replaceWith(t.content);node=rest;
  }
}
function scan(root){
  if(root.nodeType===3)return swap(root);
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];
  while(w.nextNode())list.push(w.currentNode);
  list.forEach(swap);
}
scan(document.body);
new MutationObserver(ms=>ms.forEach(m=>m.type==='characterData'?swap(m.target):m.addedNodes.forEach(scan)))
  .observe(document.body,{childList:true,subtree:true,characterData:true});
})();

/* 打印时只输出背诵单（底部导航、讲义层等一律不进纸面） */
document.head.insertAdjacentHTML('beforeend','<style>@media print{html body>*:not(#printSheetContainer){display:none!important}html body{padding:0!important;background:#fff!important}}</style>');

/* 背书页：PDF 列表为空或读取失败时说清楚原因 */
(function(){
const draw=window.renderRepoPdfList,load=window.loadRepoPdfFiles,sum=document.getElementById('pdfRepoSummary'),box=document.getElementById('pdfRepoListContainer');
const repo=()=>GH_SYNC_CFG.owner+'/'+GH_SYNC_CFG.repo;
const actions=()=>`<div style="display:flex;gap:16px;justify-content:center;margin-top:10px"><button onclick="loadRepoPdfFiles(true)" style="color:var(--brand);font-weight:700">刷新列表</button><a href="https://github.com/${encodeURI(repo())}/upload/${encodeURIComponent(GH_SYNC_CFG.branch)}" target="_blank" rel="noopener" style="color:var(--brand)!important;font-weight:700">去上传 PDF</a></div>`;
const note=t=>{box.innerHTML=`<div style="padding:20px;text-align:center;font-size:13px">${t}${actions()}</div>`};
window.renderRepoPdfList=function(){
  draw();
  if(!cachedRepoPdfs.length)note(`仓库 ${escapeHTML(repo())} 的 ${escapeHTML(GH_SYNC_CFG.branch)} 分支里目前没有 PDF 文件。`);
};
window.loadRepoPdfFiles=async function(force){
  await load(force);
  const t=sum.textContent;
  if(t.includes('失败'))note(escapeHTML(t)+(/403|429/.test(t)?'<br>GitHub 访问次数超限，稍后再试，或在设置里填入 Token。':/401/.test(t)?'<br>设置里的 Token 已失效，请更换或清空。':''));
};
})();

/* 技巧、默写：和搜索页同一套版式 */
(function(){
const $=id=>document.getElementById(id),wide=matchMedia('(min-width:768px)'),E=s=>escapeHTML(String(s==null?'':s));
document.head.insertAdjacentHTML('beforeend',`<style>
#panel-tips,#panel-correct{max-width:none!important}
html.dark #tips-disc-pol:not(.text-white){background: rgba(225, 29, 72, 0.14); border-color: rgba(244, 63, 94, 0.28) !important; color: #fda4af;}html.dark #tips-disc-hist:not(.text-white){background: rgba(217, 119, 6, 0.14); border-color: rgba(245, 158, 11, 0.28) !important; color: #fcd34d;}html.dark #tips-disc-geo:not(.text-white){background: rgba(13, 148, 136, 0.14); border-color: rgba(45, 212, 191, 0.28) !important; color: #5eead4;}.disc-pills > button.bg-purple-600{background: var(--accent-blue-grad) !important; border-color: rgba(96, 165, 250, 0.55) !important; box-shadow: 0 4px 14px -2px rgba(37, 99, 235, 0.5);}.disc-pills > button.bg-rose-600{background: linear-gradient(135deg, #be123c, #e11d48) !important; border-color: rgba(251, 113, 133, 0.5) !important; box-shadow: 0 4px 14px -2px rgba(225, 29, 72, 0.45);}.disc-pills > button.bg-amber-600{background: linear-gradient(135deg, #b45309, #d97706) !important; border-color: rgba(251, 191, 36, 0.5) !important; box-shadow: 0 4px 14px -2px rgba(217, 119, 6, 0.45);}.disc-pills > button.bg-teal-600{background: linear-gradient(135deg, #0f766e, #0d9488) !important; border-color: rgba(45, 212, 191, 0.5) !important; box-shadow: 0 4px 14px -2px rgba(13, 148, 136, 0.45);}
#panel-tips.split-layout>.split-right{margin:0!important}
#tipsResults,#dictList{max-height:none}
#tipsResults .kc,#dictList .kc{background:transparent!important;border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;padding:12px 0!important;margin:0!important;cursor:pointer}
#tipsResults .kc::before,#dictList .kc::before{display:none}
#tipsResults .kc-star{border:0!important;background:none!important}
#tipCatBar button{white-space:nowrap;padding:8px 2px;margin-right:14px;border-bottom:2px solid transparent;color:var(--mute)}
#tipCatBar button[data-on="1"]{border-bottom-color:var(--brand);color:var(--ink);font-weight:700}
#dictList{display:none}
#dictPane{display:flex;flex-direction:column;gap:12px}
#dictPane textarea{width:100%;padding:12px;min-height:180px}
@media (min-width:768px){
 #panel-correct:not(.hidden){display:grid;grid-template-columns:minmax(370px,42%) minmax(0,58%);gap:22px;align-items:start}
 #panel-correct>*{margin:0!important;min-width:0}
 #dictList{display:block;max-height:calc(100vh - 400px);overflow-y:auto;padding-right:6px}
 #dictSelectRow{display:none}
 #dictPane{border:1px solid var(--line);border-radius:24px;padding:24px;background:var(--soft);min-height:calc(100vh - 190px)}
 #dictPane textarea{background:var(--bg)!important;min-height:240px}
 #tipsResults{max-height:calc(100vh - 340px)!important}
}
</style>`);

/* ---------- 技巧 ---------- */
const KEY='lexicon_tip_stars';
let stars=new Set();try{stars=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}
let cat='all',mask=false,sel=null,reveal=true,lastDisc='';
const panel=$('panel-tips'),left=document.createElement('div');
left.className='split-left space-y-3';while(panel.firstChild)left.appendChild(panel.firstChild);
panel.classList.remove('space-y-3');panel.classList.add('split-layout');panel.appendChild(left);
panel.insertAdjacentHTML('beforeend','<aside id="tipDetailPane" class="split-right" aria-label="技巧详情"></aside>');
left.firstElementChild.classList.add('disc-pills');
left.firstElementChild.insertAdjacentHTML('afterend','<div id="tipCatBar" class="flex overflow-x-auto text-xs no-scrollbar"></div>');
const row=$('tipsSearchInput').parentElement.parentElement;
row.lastElementChild.insertAdjacentHTML('beforebegin','<button type="button" id="tipMask" class="px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap" style="background:var(--soft)">👁️ 遮罩</button>');
const add=row.lastElementChild;add.textContent='＋';add.title='录入技巧';add.style.cssText='background:var(--brand);color:var(--on)';
$('tipsCountInfo').previousElementSibling.textContent='';
const list=$('tipsResults');list.className='kc-list';
const find=id=>answeringTips.find(t=>String(t.id)===String(id));
const starBtn=t=>stars.has(t.id)?'★ 已收藏':'☆ 收藏';

function pane(){
  const el=$('tipDetailPane'),items=currentRenderedTipsList;
  if(!items.length){el.innerHTML='<div class="dp-empty"><div class="text-sm font-semibold">暂无可预览的技巧</div></div>';return}
  let t=items.find(x=>String(x.id)===String(sel));
  if(!t){t=items[0];sel=t.id;reveal=!mask}
  list.querySelectorAll('.kc').forEach(c=>c.classList.toggle('is-selected',c.dataset.id===String(sel)));
  el.setAttribute('data-d',t.discipline);
  el.innerHTML=`<div class="dp-head"><span class="dp-meta">${E(t.discipline)} · ${E(t.category||'解题通法')}</span><span class="dp-badge${stars.has(t.id)?' is-star':''}">${stars.has(t.id)?'已收藏':'答题技巧'}</span></div>
  <h2 class="dp-title">${E(t.title)}</h2>
  <div class="dp-scroll"><div class="dp-box"><div class="dp-box-label">【解题步骤与答题模板】</div>${reveal?`<div class="dp-answer">${E(t.content)}</div>`:'<div class="dp-mask-box" data-a="mask" style="cursor:pointer">内容已隐藏，点击显示</div>'}</div>
  ${(t.keywords||[]).length?`<div class="dp-tags-wrap"><span class="dp-tags-label">🏷️ 触发关键词：</span><div class="dp-tags">${t.keywords.map(k=>`<span class="dp-tag">#${E(k)}</span>`).join('')}</div></div>`:''}</div>
  <div class="dp-foot"><div class="dp-foot-left"><button class="dp-btn" data-a="star">${starBtn(t)}</button><button class="dp-btn" data-a="edit">✏️ 编辑</button><button class="dp-btn" data-a="mask">${reveal?'👁️ 遮罩背诵':'🙈 显示答案'}</button><button class="dp-btn dp-btn-danger" data-a="del" title="删除">🗑️</button></div>
  <div class="dp-foot-right"><button class="dp-btn" data-a="prev">← 上一个</button><span class="dp-pos">${items.indexOf(t)+1} / ${items.length}</span><button class="dp-btn" data-a="next">下一个 →</button></div></div>`;
}
window.renderTips=function(){
  const q=$('tipsSearchInput').value.trim().toLowerCase(),tok=q?smartTokenizeQuery(q):[];
  $('clearTipsSearchBtn').classList.toggle('hidden',!q);
  if(lastDisc!==currentTipsDiscipline){lastDisc=currentTipsDiscipline;cat='all'}
  const inDisc=answeringTips.filter(t=>currentTipsDiscipline==='all'||t.discipline===currentTipsDiscipline);
  const cats=[...new Set(inDisc.map(t=>t.category).filter(Boolean))];
  if(cat!=='all'&&cat!=='fav'&&!cats.includes(cat))cat='all';
  $('tipCatBar').innerHTML=[['all','全部技巧'],['fav','已收藏'],...cats.map(c=>[c,c])].map(([v,l])=>`<button data-c="${E(v).replace(/"/g,'&quot;')}" data-on="${v===cat?1:0}">${E(l)}</button>`).join('');
  const items=inDisc.filter(t=>(cat==='all'||(cat==='fav'?stars.has(t.id):t.category===cat))&&(!q||[q,...tok].some(k=>`${t.title} ${t.category} ${(t.keywords||[]).join(' ')} ${t.content}`.toLowerCase().includes(k))));
  currentRenderedTipsList=items;
  $('tipsCountInfo').textContent=`共 ${items.length} 条`;
  const hl=s=>tok.length?highlightMatches(s,tok):E(s);
  list.innerHTML=items.length?items.map(t=>`<div class="kc" data-d="${E(t.discipline)}" data-id="${E(t.id)}" tabindex="0">
    <div class="kc-meta"><span class="kc-meta-text">${E(t.discipline)} · ${E(t.category||'解题通法')}</span><button class="kc-star${stars.has(t.id)?' is-on':''}" data-a="star">${starBtn(t)}</button></div>
    <h3 class="kc-title">${hl(t.title)}</h3>${mask?'<div class="kc-mask">内容已隐藏（点击查看）</div>':`<p class="kc-answer">${hl(t.content)}</p>`}
    <div class="kc-foot"><div></div><div class="kc-tools"><button data-a="edit" title="编辑">✏️</button><button data-a="del" title="删除">🗑️</button></div></div></div>`).join(''):'<div class="dp-empty" style="padding:32px 0;text-align:center;font-size:13px">这里还没有技巧，点右上的 ＋ 录入</div>';
  pane();
};
function act(a,t){
  if(a==='star'){stars.has(t.id)?stars.delete(t.id):stars.add(t.id);try{localStorage.setItem(KEY,JSON.stringify([...stars]))}catch(e){}renderTips()}
  else if(a==='edit'){editTipItem(t.id);$('tipEditorBox').scrollIntoView({block:'nearest'})}
  else if(a==='del')deleteTipItem(t.id);
}
function openCard(id){openBigCardTip(id);if(mask){bigCardRevealAnswer=false;renderBigCardContent()}}
list.addEventListener('click',e=>{
  const c=e.target.closest('.kc');if(!c)return;const t=find(c.dataset.id),b=e.target.closest('[data-a]');
  if(b)return act(b.dataset.a,t);
  if(wide.matches){sel=t.id;reveal=!mask;pane()}else openCard(t.id);
});
list.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('kc'))e.target.click()});
list.addEventListener('dblclick',e=>{const c=e.target.closest('.kc');if(c&&!e.target.closest('[data-a]'))openCard(find(c.dataset.id).id)});
$('tipDetailPane').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,items=currentRenderedTipsList;
  if(a==='mask'){reveal=!reveal;return pane()}
  if(a==='prev'||a==='next'){const i=items.findIndex(x=>String(x.id)===String(sel));sel=items[(i+(a==='next'?1:-1)+items.length)%items.length].id;reveal=!mask;pane();list.querySelector('.is-selected')?.scrollIntoView({block:'nearest'});return}
  act(a,find(sel));
});
$('tipCatBar').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){cat=b.dataset.c;renderTips()}});
$('tipMask').onclick=()=>{mask=!mask;reveal=!mask;$('tipMask').textContent=mask?'🙈 显示':'👁️ 遮罩';renderTips()};
/* 手机大图卡片里也支持遮罩 */
const card=window.renderBigCardContent;
window.renderBigCardContent=function(){
  card();
  if(activeBigCardMode!=='tip'||bigCardRevealAnswer)return;
  const body=$('bigCardContainer').querySelector('.leading-7');
  if(body){body.textContent='内容已隐藏，点击显示';body.style.cursor='pointer';body.onclick=()=>{bigCardRevealAnswer=true;renderBigCardContent()}}
};

/* ---------- 默写 ---------- */
const dp=$('panel-correct'),sl=document.createElement('div'),sr=document.createElement('div');
const scope=dp.children[0],input=dp.children[1],submit=dp.children[2],result=$('correctionResult'),select=$('correctTargetSelect');
sl.className='space-y-3';sr.id='dictPane';
const rowBox=document.createElement('div');rowBox.id='dictSelectRow';rowBox.append(select.previousElementSibling,select);scope.appendChild(rowBox);
sl.append(scope);sl.insertAdjacentHTML('beforeend','<div id="dictList" class="kc-list"></div>');
sr.insertAdjacentHTML('beforeend','<div id="dictHead"></div>');sr.append(input,submit,result);dp.append(sl,sr);
submit.style.cssText='background:var(--brand);color:var(--on)';result.classList.remove('mt-4');
let limit=60,shownId=null;
const items=()=>[...select.options].filter(o=>o.value).map(o=>knowledgeBase.find(i=>String(i.id)===o.value)).filter(Boolean);
function head(){
  const t=knowledgeBase.find(i=>String(i.id)===select.value);
  if(select.value!==shownId){if(shownId!==null){$('userInput').value='';result.innerHTML=''}shownId=select.value}
  $('dictHead').innerHTML=t?`<div class="kc-meta-text" style="font-size:12px;color:var(--mute)">${E(getItemDiscipline(t))} · ${E(t.module||t.subject)}</div><h2 style="font-size:22px;font-weight:700;margin-top:8px">${E(t.title)}</h2>`:'<div style="color:var(--mute)">当前范围内暂无考点</div>';
  $('dictList').querySelectorAll('.kc').forEach(c=>c.classList.toggle('is-selected',c.dataset.id===select.value));
}
function draw(){
  const all=items();
  $('dictList').innerHTML=all.slice(0,limit).map(t=>`<div class="kc" data-d="${E(getItemDiscipline(t))}" data-id="${E(t.id)}" tabindex="0"><div class="kc-meta"><span class="kc-meta-text">${E(getItemDiscipline(t))} · ${E(t.module||t.subject)}</span></div><h3 class="kc-title">${E(t.title)}</h3></div>`).join('')+(all.length>limit?'<button type="button" class="kc-load-more" data-more>加载更多</button>':'');
  head();
}
const fill=window.populateSelect;
window.populateSelect=function(){const keep=select.value;fill();if([...select.options].some(o=>o.value===keep))select.value=keep;draw()};
$('dictList').addEventListener('click',e=>{
  if(e.target.closest('[data-more]')){limit+=60;return draw()}
  const c=e.target.closest('.kc');if(c){select.value=c.dataset.id;head()}
});
$('dictList').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('kc'))e.target.click()});
select.addEventListener('change',head);
const sw=window.switchTab;
window.switchTab=function(tab){sw(tab);if(tab==='correct')populateSelect()};
populateSelect();
})();
