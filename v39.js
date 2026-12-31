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
})();
