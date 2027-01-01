/* V3.9：增量云同步、删除确认、新增考点加入背书卡片 */
(function(){
const K='v39_pending',D='v39_deleted',J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let pending=J(K,{kb:{},tips:{}}),deleted=J(D,[]),muted=true,snap,timer,busy=false;
const lists=()=>({kb:knowledgeBase,tips:answeringTips});
const clean=it=>{const c={...it};delete c._ts;return JSON.stringify(c)};
const shot=()=>{const s={};for(const [n,l] of Object.entries(lists()))s[n]=new Map(l.map(i=>[String(i.id),clean(i)]));return s};
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>push(),1500)};

const save=window.saveToStorage;
window.saveToStorage=function(){
  if(!muted){
    const now=Date.now(),gone=[];
    for(const [n,l] of Object.entries(lists())){
      const ids=new Set();
      l.forEach(i=>{const id=String(i.id);ids.add(id);if(snap[n].get(id)!==clean(i)){i._ts=now;pending[n][id]=i;deleted=deleted.filter(x=>x!==id)}});
      snap[n].forEach((v,id)=>{if(!ids.has(id))gone.push([n,id])});
    }
    if(gone.length<2||confirm(`安全确认：云端也将删除这 ${gone.length} 条内容，确定吗？\n点“取消”则只删本机。`))
      gone.forEach(([n,id])=>{pending[n][id]=null;deleted.push(id)});
    snap=shot();put(K,pending);put(D,deleted);later();
  }
  save();
};

/* 写云端排队进行：GitHub 不允许同一分支同时提交，否则返回 409 */
const write=window.ghWriteJsonFile;let queue=Promise.resolve();
window.ghWriteJsonFile=(...a)=>{const run=queue.then(()=>write(...a));queue=run.catch(()=>{});return run};

async function push(tries=0){
  if(busy)return later();
  if(!Object.keys(pending.kb).length&&!Object.keys(pending.tips).length)return;
  if(!(GH_SYNC_CFG.token||'').trim()){showCloudToastBanner('改动已存本机；在 ⚙️ 填入 GitHub Token 后自动上传','');return}
  busy=true;const sent=JSON.stringify(pending),batch=JSON.parse(sent);
  try{
    setCloudStageUI('syncing','正在上传改动...','');
    const r=await ghReadJsonFile(GH_SYNC_CFG.path);
    if(!r.data||!Array.isArray(r.data.kb))throw new Error('云端题库格式异常，已停止写入');
    const data=r.data;
    for(const n of ['kb','tips']){
      const m=new Map((data[n]||[]).map(i=>[String(i.id),i]));
      const fresh=[];
      for(const [id,it] of Object.entries(batch[n])){if(!it)m.delete(id);else if(m.has(id))m.set(id,it);else fresh.push(it)}
      data[n]=fresh.concat([...m.values()]);
    }
    const back=new Set(Object.values(batch.kb).concat(Object.values(batch.tips)).filter(Boolean).map(i=>String(i.id)));
    data.deleted=[...new Set([...(data.deleted||[]),...deleted])].filter(id=>!back.has(id));
    const code=formatSyncCodeYYMMDDHHMM(new Date());data.syncCode=code;data.updatedAt=nowDateTimeLabel().slice(0,10);
    await ghWriteJsonFile(GH_SYNC_CFG.path,data,`Sync knowledge.json [${code}]`,r.sha);
    for(const n of ['kb','tips'])for(const id in batch[n])if(JSON.stringify(pending[n][id])===JSON.stringify(batch[n][id]))delete pending[n][id];
    put(K,pending);setCloudStageUI('done','已上传云端',code);showCloudToastBanner('已上传云端',code);
  }catch(e){
    if(/409/.test(e.message)&&tries<3){setTimeout(()=>push(tries+1),1500*(tries+1));return}
    setCloudStageUI('error','上传失败，改动保留在本机：'+e.message,'')}
  finally{busy=false}
}
window.checkAndSyncKnowledgeJsonToGithub=async()=>{later();return{synced:false,queued:true}};
addEventListener('online',later);

/* 读取云端后：应用删除记录、较新的修改、历史单元拆分 */
const load=window.loadExternalKnowledgeJson;
window.loadExternalKnowledgeJson=async function(){
  muted=true;window.__remote=null;
  await load();
  const rem=window.__remote;
  if(rem){
    const dead=new Set([...(rem.deleted||[]),...deleted]);
    const merge=(local,remote,n)=>{
      const m=new Map((remote||[]).map(i=>[String(i.id),i]));
      return local.filter(i=>!dead.has(String(i.id))).map(i=>{
        const id=String(i.id),r=m.get(id);
        if(pending[n][id])return pending[n][id];
        if(!r)return i;
        if((r._ts||0)>(i._ts||0))return{...r,starred:i.starred,stars:i.stars,category:n==='kb'?i.category:r.category};
        if(/^重点背诵清单/.test(i.module||''))return{...i,module:r.module};
        return i;
      });
    };
    knowledgeBase=merge(knowledgeBase,rem.kb,'kb');answeringTips=merge(answeringTips,rem.tips,'tips');
  }
  let old=J('lexicon_tip_stars',[]);
  snap=shot();muted=false;save();
  if(old.length){answeringTips.forEach(t=>{if(old.includes(t.id))t.starred=true});localStorage.removeItem('lexicon_tip_stars');saveToStorage()}
  refreshAppData();later();
};

/* 新增考点后询问是否加入背书卡片 */
const add=window.saveNewKnowledge,modal=window.showActionModal;
window.saveNewKnowledge=function(){
  const editing=document.getElementById('editingItemId').value,before=new Set(knowledgeBase.map(i=>i.id));
  let msg=null;window.showActionModal=m=>{msg=m};
  try{add()}finally{window.showActionModal=modal}
  const item=!editing&&knowledgeBase.find(i=>!before.has(i.id));
  if(item){item.inHandout=confirm(`是否把「${item.title}」加入背书里的知识卡片？`);saveToStorage()}
  if(msg)modal(msg);
};

/* 技巧：浏览、增改进历史足迹 */
const openTip=window.openBigCardTip;
window.openBigCardTip=id=>{openTip(id);const t=answeringTips.find(x=>x.id===id);if(t)recordStudyHistory('view',t,'浏览技巧')};
const saveTip=window.saveTipItem;
window.saveTipItem=function(){
  const before=new Map(answeringTips.map(t=>[t.id,JSON.stringify(t)]));
  saveTip();
  const t=answeringTips.find(x=>before.get(x.id)!==JSON.stringify(x));
  if(t)recordStudyHistory('edit',t,'增改技巧');
};
const jumpTo=window.jumpFromHistory;
window.jumpFromHistory=id=>{const t=answeringTips.find(x=>String(x.id)===String(id));if(t){switchTab('tips');openBigCardTip(t.id)}else jumpTo(id)};

/* 技巧收藏：和考点走同一个星级面板、同一个收藏夹 */
const isTip=id=>answeringTips.find(t=>String(t.id)===String(id));
for(const [fn,tipFn] of [['openBigCard','openBigCardTip'],['handleCardClick','openBigCardTip'],['editKnowledge','editTipItem'],['deleteKnowledge','deleteTipItem']]){
  const old=window[fn];
  window[fn]=(id,fav)=>{const t=isTip(id);if(!t)return old(id,fav);
    if(fn==='editKnowledge')switchTab('tips');
    window[tipFn](t.id);if(fn==='openBigCard'&&fav)toggleBigCardFavPanel()};
}
const ok=window.confirmFavoriteBigCard;
window.confirmFavoriteBigCard=function(){
  const t=activeBigCardMode==='tip'&&favItem();ok();
  if(t){recordStudyHistory('fav',t,`收藏技巧 ${t.stars} 星`);renderTips();renderBigCardContent()}
};
const refresh=window.refreshAppData;
window.refreshAppData=function(){
  refresh();
  const badge=document.getElementById('favCountBadge');
  if(badge)badge.textContent=knowledgeBase.concat(answeringTips).filter(i=>i.starred).length;
  if(window.renderTips)renderTips();
};

/* 主屏幕独立模式打印：优先调用原生 window.print()（iOS 27.3+ 已修复支持一键系统打印）；仅在系统静默拦截时自动降级为生成 PDF 并通过分享菜单打印 */
if(navigator.standalone){
  const nativePrint=window.print.bind(window);
  const lib=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/'+src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('组件下载失败，请检查网络'))};document.head.appendChild(s)});
  const runPdfFallback=()=>{
    const src=document.getElementById('printSheetContainer');
    const box=document.createElement('div'),stage=document.createElement('div');
    box.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;color:#111;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;padding:24px;text-align:center';
    box.innerHTML='<p style="font-size:15px;font-weight:600;margin:0">当前 iOS 主屏幕模式未响应系统打印，正在生成 PDF...</p><p style="font-size:12px;color:#64748b;margin:0;max-width:300px">提示：将 iPhone 更新至 iOS 27.3 及以上，或在 Safari 中打开即可一键调出系统打印。</p><button style="padding:10px 24px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#111;font-size:14px">关闭</button>';
    const msg=box.children[0],tip=box.children[1],close=box.children[2];let stop=false,blobUrl='';
    const abort=()=>{stop=true;if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=''}box.remove();stage.remove()};
    close.onclick=abort;
    document.body.append(box);
    (async()=>{
      try{
        if(!window.html2canvas)await lib('html2canvas/1.4.1/html2canvas.min.js');
        if(!window.jspdf)await lib('jspdf/2.5.1/jspdf.umd.min.js');
        if(stop)return;
        stage.id='pdfStage';
        stage.innerHTML='<style>#pdfStage{position:fixed;left:-9999px;top:0;width:794px}#pdfStage .pg{width:794px;min-height:1123px;box-sizing:border-box;padding:45px;background:#fff;font-family:"Songti SC",STSong,serif;display:flow-root}#pdfStage .pg *{color:#000!important;background:transparent!important;border-color:#000!important}#pdfStage h2,#pdfStage h3{font-weight:700;margin:10px 0 4px}#pdfStage table{width:100%!important;min-width:0!important;border-collapse:collapse;table-layout:fixed;font-size:13px}#pdfStage td{border:1px solid #000;padding:4px 7px;white-space:pre-wrap}</style>';
        document.body.append(stage);
        const pages=[];let page;
        const fresh=()=>{page=document.createElement('div');page.className='pg';stage.append(page);pages.push(page)};
        const full=()=>page.offsetHeight>1125;
        const put=el=>{page.append(el);if(full()&&page.children.length>1){el.remove();fresh();page.append(el)}};
        fresh();
        for(const node of src.children){
          const table=node.matches('table')?node:node.querySelector('table');
          if(!table){put(node.cloneNode(true));continue}
          /* 按合并单元格分组换页，不把一组拆开 */
          const groups=[];let left=0;
          for(const row of table.rows){
            if(left<1)groups.push([]);
            groups[groups.length-1].push(row);
            left=Math.max(left,...[...row.cells].map(c=>c.rowSpan))-1;
          }
          let t;
          const start=()=>{t=table.cloneNode(false);const cg=table.querySelector('colgroup');if(cg)t.append(cg.cloneNode(true));t.append(document.createElement('tbody'));page.append(t)};
          start();
          for(const g of groups){
            const rows=g.map(r=>r.cloneNode(true));t.tBodies[0].append(...rows);
            if(full()&&(t.rows.length>rows.length||page.children.length>1)){
              rows.forEach(r=>r.remove());if(!t.rows.length)t.remove();
              fresh();start();t.tBodies[0].append(...rows);
            }
          }
        }
        const pdf=new jspdf.jsPDF({unit:'px',format:[794,1123],compress:true});
        for(let i=0;i<pages.length;i++){
          if(stop)return;
          msg.textContent=`正在生成 PDF：${i+1} / ${pages.length} 页`;
          const c=await html2canvas(pages[i],{scale:1.5,backgroundColor:'#fff'});
          const k=Math.min(1,1123/(c.height/1.5));
          if(i)pdf.addPage();
          pdf.addImage(c.toDataURL('image/jpeg',.8),'JPEG',0,0,794*k,c.height/1.5*k);
          pdf.text(String(i+1),397,1105,{align:'center'});
          c.width=c.height=0;
        }
        stage.remove();
        if(stop)return;
        const blob=pdf.output('blob');
        const file=new File([blob],'背诵单.pdf',{type:'application/pdf'});
        msg.textContent=`PDF 已生成（共 ${pages.length} 页），点下方按钮后在菜单中选“打印”。`;
        const go=document.createElement('button');
        go.textContent='分享 / 打印';
        go.style.cssText='padding:14px 32px;background:#1f5c4a;color:#fff;border:none;border-radius:12px;font-weight:700;font-size:15px';
        go.onclick=()=>{
          if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
            navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')msg.textContent='分享失败：'+e.message});
          }else{
            blobUrl=URL.createObjectURL(blob);
            window.open(blobUrl,'_blank');
          }
        };
        tip.before(go);
      }catch(e){stage.remove();if(!stop)msg.textContent='生成失败：'+e.message}
    })();
    return abort;
  };
  window.print=function(){
    let triggered=false,abortFallback=null;
    const mql=window.matchMedia&&window.matchMedia('print');
    const onMql=e=>{if(e.matches)mark()};
    const cleanup=()=>{
      window.removeEventListener('beforeprint',mark);
      window.removeEventListener('afterprint',mark);
      if(mql){if(mql.removeEventListener)mql.removeEventListener('change',onMql);else if(mql.removeListener)mql.removeListener(onMql)}
    };
    const mark=()=>{
      triggered=true;
      clearTimeout(fallbackTimer);
      cleanup();
      if(abortFallback){abortFallback();abortFallback=null}
    };
    window.addEventListener('beforeprint',mark,{once:true});
    window.addEventListener('afterprint',mark,{once:true});
    if(mql){if(mql.addEventListener)mql.addEventListener('change',onMql);else if(mql.addListener)mql.addListener(onMql)}
    try{nativePrint()}catch(e){}
    const fallbackTimer=setTimeout(()=>{
      if(triggered)return;
      abortFallback=runPdfFallback();
      setTimeout(cleanup,3000);
    },700);
  };
}

/* 收藏与历史：按时间合并（取消和清空也能同步），回到前台自动拉取 */
let loaded;const ready=new Promise(r=>loaded=r);
const load2=window.loadExternalKnowledgeJson;
window.loadExternalKnowledgeJson=async function(){try{await load2()}finally{loaded()}};
const token=()=>(GH_SYNC_CFG.token||'').trim();
let chain=Promise.resolve();
const serial=job=>()=>{chain=chain.then(async()=>{
  await ready;if(!token())return;
  for(let i=0;i<3;i++){try{return await job()}catch(e){if(!/409/.test(e.message)){setCloudStageUI('error','收藏/历史同步失败：'+e.message,'');return}await new Promise(r=>setTimeout(r,1500*(i+1)))}}
  setCloudStageUI('error','收藏/历史同步冲突，请稍后再点一次上传','');
});return chain};
const stamp=()=>formatSyncCodeYYMMDDHHMM(new Date());

const favSync=serial(async()=>{
  const remote=await ghReadJsonFile('favorites.json'),items={...(remote.data?.items||{})};
  const base=J('v39_fav',{}),all=knowledgeBase.concat(answeringTips),key=i=>answeringTips.includes(i)?'favCategory':'category';
  let dirty=false,local=false;
  all.forEach(i=>{
    const id=String(i.id),b=base[id],now={starred:!!i.starred,stars:i.starred?Number(i.stars||1):0,category:i.starred?i[key(i)]||'':''};
    const changed=b?(b.starred!==now.starred||b.stars!==now.stars||b.category!==now.category):now.starred;
    const t=changed?(b?Date.now():i.starredAt||1):(b?.t||0);
    let r=items[id];
    if(changed&&(!r||t>(r.t||0))){items[id]=r={...now,t};dirty=true}
    if(r&&(!!r.starred!==now.starred||(r.starred&&(r.stars!==now.stars||(r.category||'')!==now.category)))){
      i.starred=!!r.starred;i.stars=r.stars||0;i[key(i)]=r.category||'';if(r.starred&&!i.starredAt)i.starredAt=r.t||Date.now();local=true;
    }
    if(r)base[id]={starred:!!r.starred,stars:r.starred?r.stars||1:0,category:r.starred?r.category||'':'',t:r.t||0};
  });
  if(dirty){const code=stamp();await ghWriteJsonFile('favorites.json',{updatedAt:nowDateTimeLabel(),syncCode:code,items},`Sync favorites.json [${code}]`,remote.sha)}
  put('v39_fav',base);
  if(local){saveToStorage();refreshAppData();if(currentTab==='favorites')renderFavorites()}
});
window.syncFavoritesWithGithub=favSync;

let clearing=0;
const histSync=serial(async()=>{
  const remote=await ghReadJsonFile('history.json'),list=remote.data?.records||[];
  const cut=Math.max(clearing,remote.data?.clearedAt||0,J('v39_cleared',0));
  studyHistory=mergeHistoryRecords(studyHistory,list).filter(h=>!(parseInt(h.id)<=cut));
  saveHistoryLocal();if(currentTab==='history')renderHistory();
  const sig=a=>a.map(h=>h.id+h.time).join();
  if(sig(studyHistory)!==sig(list)||cut!==(remote.data?.clearedAt||0)){const code=stamp();await ghWriteJsonFile('history.json',{updatedAt:nowDateTimeLabel(),syncCode:code,clearedAt:cut,records:studyHistory},`Sync history.json [${code}]`,remote.sha)}
});
window.syncHistoryWithGithub=merge=>{if(merge===false){clearing=Date.now();put('v39_cleared',clearing)}return histSync()};

let last=0;
const pull=()=>{if(Date.now()-last<5000)return;last=Date.now();favSync();histSync();later()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});
addEventListener('pageshow',e=>{if(e.persisted)pull()});
document.addEventListener('click',e=>{if(e.target.closest('[onclick*="avorites"],[onclick*="istory"]'))pull()},true);

/* 手动点击「上传至云端」：永远可点击、不禁用、立即响应并反馈实时状态 */
let manualSeq=0;
window.triggerManualCloudSync=async function(ev){
  if(ev&&ev.stopPropagation)ev.stopPropagation();
  const seq=++manualSeq;
  const btn=document.getElementById('manualCloudSyncBtn');
  if(btn){btn.disabled=false;btn.textContent='⏳ 同步中...'}
  const restore=()=>{if(btn&&seq===manualSeq){btn.disabled=false;btn.textContent='☁️ 上传至云端'}};
  if(!token()){
    setCloudStageUI('error','未填写 GitHub Token，请点右上角 ⚙️ 填写后再上传','');
    restore();
    return;
  }
  clearTimeout(timer);
  setCloudStageUI('checking','正在连接云端校对题库、收藏与历史...','');
  try{
    const hasPending=Boolean(Object.keys(pending.kb).length||Object.keys(pending.tips).length);
    let uploaded=false;
    if(hasPending){
      if(busy){
        setCloudStageUI('syncing','上一轮上传进行中，已排队紧接着同步...','');
        await new Promise(r=>setTimeout(r,800));
      }
      await push(0);
      uploaded=true;
    }
    await Promise.allSettled([favSync(),histSync()]);
    if(seq!==manualSeq)return;
    const statusText=document.getElementById('cloudPopoverStatusLine')?.textContent||'';
    if(!/失败|冲突|异常/.test(statusText)){
      const code=stamp();
      const hhmm=new Date().toTimeString().slice(0,5);
      setCloudStageUI('done',uploaded?`已上传至云端（${hhmm}）`:`已是最新，已与云端完成校对（${hhmm}）`,code);
    }
  }catch(e){
    if(seq===manualSeq)setCloudStageUI('error','手动同步失败：'+(e?.message||e),'');
  }finally{
    restore();
  }
};
})();
