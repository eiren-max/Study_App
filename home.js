/* 首页改版：顶部标题、讲义直达卡、手机底部导航 */
(function(){
const css=`:root{--ink:#1b2440;--paper:#f3f4f7;--card:#fff;--line:#d9dce5;--red:#b4232f}
.dark{--ink:#e8ebf5;--paper:#10131c;--card:#1a1f2d;--line:#2e364a;--red:#ff7a84}
body{background:var(--paper)!important}
.app-brand h1{font-family:"Songti SC",STSong,serif;font-size:28px!important;color:var(--ink)!important}
.app-brand p{font-size:13px!important}
#homeHandout{display:block;width:100%;text-align:left;background:var(--card);color:var(--ink);border:1px solid var(--line);border-left:6px solid var(--red);border-radius:6px 14px 14px 6px;padding:16px}
#homeHandout b{display:block;font:700 20px "Songti SC",STSong,serif}
#homeHandout span{font-size:13px;opacity:.7}
#searchInput{min-height:46px;font-size:16px!important}
@media (max-width:767px){
 body{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}
 .app-main-nav{position:fixed!important;left:0;right:0;bottom:0;z-index:30;margin:0!important;border-radius:0!important;background:var(--card)!important;border-top:1px solid var(--line);padding:6px 8px calc(6px + env(safe-area-inset-bottom))!important}
 .app-main-nav button{min-height:46px;font-size:14px!important;color:var(--ink)!important;background:transparent!important;box-shadow:none!important}
 .app-main-nav button.bg-white{background:var(--ink)!important;color:var(--card)!important}
}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const title=document.querySelector('.app-brand h1'),sub=document.querySelector('.app-brand p'),count=document.getElementById('totalCountBadge');
if(title)title.textContent='政史地背诵';
if(sub&&count)sub.innerHTML='题库共 <span id="totalCountBadge">'+count.textContent+'</span> 条';
const names={'tab-search':'搜索','tab-correct':'默写','tab-tips':'技巧','tab-pdf':'背书'};
for(const id in names){const b=document.getElementById(id);if(b)b.textContent=names[id]}
const left=document.querySelector('#panel-search .split-left');
if(left){
  left.insertAdjacentHTML('afterbegin','<button id="homeHandout"><b>政治必修二 讲义</b><span>接着上次的位置背</span></button>');
  document.getElementById('homeHandout').onclick=()=>{const b=document.getElementById('handoutOpen');if(b)b.click()};
}
})();
