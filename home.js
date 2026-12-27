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
#pdfRepoSummary{display:none}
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
document.head.insertAdjacentHTML('beforeend','<style>.ic{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;flex:none}.ic.fill{fill:currentColor}#pdfRepoListContainer>div:not([onclick]){display:none}@media (min-width:768px){#pdfReaderOverlay:has(#pdfFrameSection.hidden)>div:first-child{display:flex!important;justify-content:flex-start;background:none!important;border:0!important;padding:12px 16px}#pdfReaderOverlay:has(#pdfFrameSection.hidden)>div:first-child>:not(:first-child){display:none}#pdfReaderOverlay>div:first-child>button:first-child{background:var(--soft)!important;color:var(--ink)!important;border:0!important}}</style>');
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
