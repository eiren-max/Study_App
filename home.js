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
mark();
})();
