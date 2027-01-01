/* 添加知识点页：粘贴 JSON → 生成 LEX9 同步码 / 一键加入背书卡片 */
(function(){
const F='w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm';
const B='w-full py-3 text-white font-medium rounded-xl text-sm ';
document.getElementById('editModeBanner').insertAdjacentHTML('beforebegin',`<details id="jsonBox" class="p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
<summary class="text-sm font-bold text-blue-800 dark:text-blue-200">📦 JSON 批量导入</summary>
<div class="space-y-2" style="margin-top:10px">
<p class="text-xs text-slate-500 dark:text-slate-400" style="line-height:1.7">也可直接贴“第一段：小标题”加换行正文的纯文字（学科、模块、总标题用下面表单里的）。JSON 规则：一对 {} 是一条。必填 subject（政治/历史/地理）、title、content；选填 book、topic、tags。多条用 [ ] 包起来。同学科同标题会覆盖。正文换行写成 \\n，正文里的引号用中文“”。</p>
<button type="button" id="jsonTpl" class="text-xs underline text-blue-800 dark:text-blue-200">填入模板</button>
<textarea id="jsonInput" rows="6" class="${F}" placeholder="粘贴一条、多条或数组形式的 JSON"></textarea>
<label class="text-xs text-slate-700 dark:text-slate-300" style="display:block"><input type="checkbox" id="jsonSplit" checked> 按“一、二、”大标题自动拆成多张卡</label>
<button type="button" id="jsonAdd" class="${B}bg-emerald-600">一键添加到背书卡片</button>
<button type="button" id="jsonCode" class="${B}bg-blue-600">生成并复制同步码</button>
<textarea id="jsonOut" rows="3" readonly class="${F} hidden"></textarea>
</div></details>`);
const $=id=>document.getElementById(id);

/* 支持数组、连续多个对象、带 ``` 代码框或多余逗号分隔 */
function parse(text){
  const out=[];let depth=0,start=0,str=false,esc=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(str){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')str=false;continue}
    if(c==='"'&&depth)str=true;
    else if(c==='{'){if(!depth++)start=i}
    else if(c==='}'&&depth&&!--depth){
      try{out.push(JSON.parse(text.slice(start,i+1)))}
      catch(e){throw new Error(`第 ${out.length+1} 条 JSON 格式有误：${e.message}`)}
    }
  }
  if(depth)throw new Error('JSON 不完整，缺少右括号 }');
  const list=out.flatMap(o=>Array.isArray(o.items)?o.items:[o]);
  if(!list.length)throw new Error('没有找到 JSON 对象');
  return list;
}

/* 专题二 → 专题02，和现有地理分类一致 */
const norm=s=>s.replace(/^专题\s*([一二三四五六七八九十]|\d+)$/,(m,n)=>'专题'+String('一二三四五六七八九十'.indexOf(n)+1||n).padStart(2,'0'));

/* 正文里有两个以上“一、二、”大标题时，一个标题一张卡；“：”后面是背书表格的左栏 */
function split(o){
  const parts=String(o.content??'').split(/\n(?=[ \t]*[一二三四五六七八九十]+、)/);
  const head=/^\s*[一二三四五六七八九十]+、\s*(.+)/;
  const intro=head.test(parts[0])?'':parts.shift();
  if(parts.length<2)return [o];
  return parts.map((p,i)=>{
    const [first,...rest]=p.trim().split('\n');
    return {...o,title:`${o.title}：${first.match(head)[1].trim()}`,content:[i?'':intro,rest.join('\n').trim()||first].filter(Boolean).join('\n')};
  });
}

/* 纯文字：按“第一段：小标题”分条；学科、模块取下面表单里选的，“考点标题”框当总标题 */
function plain(text){
  const parts=text.replace(/\$?\\text\{CO\}_2\$?/g,'CO₂').split(/^\s*第[一二三四五六七八九十\d]+段\s*[：:]/m).slice(1);
  const total=$('newTitle').value.trim();
  return parts.map(p=>{
    const [head,...rest]=p.trim().split('\n');
    const name=head.replace(/[（(][^（）()]*模板[）)]\s*$/,'').trim();
    const content=rest.join('\n').trim();
    if(!content)throw new Error(`“${name}”下面没有正文`);
    return {subject:$('newDiscipline').value,topic:$('newSubject').value,title:total?`${total}：${name}`:name,content};
  });
}

function convert(raw){
  const used=new Map();
  const isText=!raw.includes('{"')&&!/^\s*[\[{`]/.test(raw)&&/^\s*第.{1,3}段\s*[：:]/m.test(raw);
  const list=isText?plain(raw):parse(raw);
  return ($('jsonSplit').checked&&!isText?list.flatMap(split):list).map((o,n)=>{
    const t=k=>String(o[k]??'').trim();
    const discipline=t('subject'),title=t('title'),standardAnswer=t('content'),book=t('book'),topic=t('topic');
    if(!['政治','历史','地理'].includes(discipline)||!title||!standardAnswer)
      throw new Error(`第 ${n+1} 条缺少 title / content，或 subject 不是政治、历史、地理`);
    const subject=discipline!=='地理'&&getSubjectsOf(discipline).includes(book)?book:norm(topic||book)||discipline+'补充';
    const tags=(Array.isArray(o.tags)?o.tags:[]).map(String).filter(k=>k&&![book,topic,'答题模板'].includes(k));
    const key=discipline+'|'+title;
    const old=knowledgeBase.find(i=>getItemDiscipline(i)===discipline&&i.title===title);
    const item={starred:false,stars:0,category:'',...old,
      id:used.get(key)??old?.id??Date.now()+n,
      discipline,subject,module:[book,topic].filter(Boolean).join(' · ')||subject,
      title,keywords:tags.length?tags:smartTokenizeQuery(title),standardAnswer,inHandout:true};
    used.set(key,item.id);
    return item;
  });
}
/* 同一批里标题重复时，以后面那条为准 */
const unique=list=>[...new Map(list.map(i=>[i.id,i])).values()];

$('jsonTpl').onclick=()=>{
  if($('jsonInput').value.trim()&&!confirm('用模板覆盖当前输入框内容？'))return;
  $('jsonInput').value=JSON.stringify([{subject:'地理',book:'必修一',topic:'专题二',title:'知识点标题',content:'一、第一个大标题\n1. 要点\n\n二、第二个大标题\n- 要点',tags:['关键词1','关键词2']}],null,2);
};

$('jsonCode').onclick=async()=>{
  try{
    const uk=unique(convert($('jsonInput').value));
    const packed=typeof CompressionStream!=='undefined';
    const code=(packed?'LEX9D:':'LEX9DR:')+await compressSyncString(JSON.stringify({v:9,mode:'delta',uk,su:[],dk:[],ut:[],dt:[]}));
    const out=$('jsonOut');out.value=code;out.classList.remove('hidden');
    try{await navigator.clipboard.writeText(code);alert(`✅ 已复制同步码（${uk.length} 条）`)}
    catch(e){out.select();alert('同步码已生成，请长按全选复制')}
  }catch(e){alert('❌ '+e.message)}
};

$('jsonAdd').onclick=()=>{
  try{
    const list=unique(convert($('jsonInput').value));
    const has=new Set(knowledgeBase.map(i=>i.id));
    const lines=list.map(i=>`${has.has(i.id)?'覆盖':'新增'}｜${i.discipline}/${i.subject}｜${i.title}`);
    if(!confirm(`将写入 ${list.length} 条：\n${lines.join('\n')}`))return;
    list.forEach(item=>{
      const at=knowledgeBase.findIndex(i=>i.id===item.id);
      if(at<0)knowledgeBase.unshift(item);else knowledgeBase[at]=item;
    });
    saveToStorage();
    list.forEach(i=>recordStudyHistory('edit',i,has.has(i.id)?'修改考点':'新增考点'));
    refreshAppData();
    $('jsonInput').value='';
    showActionModal(`已添加 ${list.length} 条到背书卡片`);
  }catch(e){alert('❌ '+e.message)}
};
})();
