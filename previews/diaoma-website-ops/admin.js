'use strict'
const $=s=>document.querySelector(s),site=new URL('../diaoma-rentals-website/',location.href).href,K='dm.ops.3',D=K+'.data',L=K+'.live',pop=$('#pop'),box=$('#confirmBox')
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const btn=(act,t,cls='')=>`<button type="button" class="${cls}" data-do="${esc(act)}">${t}</button>`
const icon=i=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 10L12 3l9 7v11H3zM9 21v-8h6v8','M3 4h18v13H3zM12 17v4m-4 0h8','M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5','M4 9v12h16V9M2 9l3-6h14l3 6q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0M9 21v-6h6v6','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0','M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6','M3 19V5h18v14zM4 17l6-6 4 4 3-3 4 4M15 8h1','M3 20h18M6 16v-4m6 4V5m6 11V9'][i]+'"/></svg>'
const modules={
 banner:['Banner 管理','/','tag title desc img mobile cta path second other'],carousel:['轮播设置','/','autoplay seconds'],category:['商品分类','/','title img'],pick:['精选商品','/','sku badge'],benefit:['服务优势','/','title desc img anchor'],partner:['合作伙伴','/','title img'],
 mode:['租赁类型','/solution','title desc icon img'],scene:['租赁场景','/solution','mode title desc product img'],guide:['服务流程','/service','title body'],faq:['常见问题','/faq','title desc'],
 news:['雕马快报','/news','title cat date img desc body source url top product seo deadline place'],channel:['新闻分类','/news','title'],about:['品牌介绍','/about','title desc body img'],profile:['业务与网点','/about','title desc body img'],culture:['品牌文化','/about','title value mission vision'],legal:['版权与小程序','/','title police icp fastCode flashCode'],honor:['荣誉资质','/about','title desc img'],case:['客户案例','/case','title desc img path cta'],
 recruit:['招商首页','/join','title desc img cta path'],support:['经营支持','/join','title desc icon img'],stage:['入驻流程','/join','title desc body'],policy:['招商政策与问答','/join','title desc'],
 topic:['联系服务卡片','/contact','title desc icon img cta path second other'],nav:['顶部导航','/','title path'],footer:['页脚导航','/','title column path'],contact:['联系方式','/contact','phone email hours qr'],seo:['SEO 配置','/','path title desc keywords img']
}
const groups=[['首页装修','banner category pick benefit partner'],['租赁服务','mode scene guide faq'],['品宣内容','news channel about profile culture honor case media'],['商家招商','recruit support stage policy merchant'],['客资管理','leads follow'],['网站配置','nav footer legal contact topic seo'],['系统管理','review team log']]
const names={home:'运营工作台',review:'审核发布',leads:'租赁咨询',merchant:'商家入驻意向',follow:'跟进记录',team:'账号与角色',media:'素材中心',log:'操作日志',stats:'数据概览',...Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,v[0]]))}
const labels={autoplay:'自动轮播',fastCode:"雕马快租小程序码",flashCode:"雕马闪租小程序码",column:'页脚分组',value:'价值',mission:'使命',vision:'愿景',police:'公安备案',icp:'ICP备案',title:'标题',desc:'内容说明',body:'详细内容',tag:'眉题',img:'展示图片',mobile:'手机端图片',cta:'按钮文字',path:'跳转地址',second:'第二按钮',other:'第二按钮链接',seconds:'切换间隔（秒）',sku:'关联商城商品',badge:'推荐标签',anchor:'关联指南章节',icon:'图标',product:'关联产品类型',mode:'租赁类型',cat:'新闻分类',date:'发布日期',source:'内容来源',url:'来源链接',top:'置顶推荐',seo:'搜索标题',deadline:'报名截止日期',place:'活动地点',phone:'咨询热线',email:'客服邮箱',hours:'工作时间',qr:'商务微信二维码',keywords:'搜索关键词',sort:'排序值（小的靠前）',start:'定时上线',end:'定时下线'}
const fixed=['topic','profile','culture','legal','carousel','contact','mode','guide','about','recruit','category','channel','seo']
const roles=['超级管理员','官网运营','品宣编辑','内容审核员','招商运营','客服人员'],modes=['个人短租','个人长租','企业短租','企业长租']
let role=0,actor=0,seed,db,cur='home',opened=new Set([0]),q='',status='',page=1,limit=10,working=null,device=false,delay,feedback,filtered=[],group=0
const active=r=>r.draft||r.live||r.old||{},kind=id=>id.split('-')[0],now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16),uid=()=>crypto.randomUUID().slice(0,10)
const person=()=>db.users[actor].name
const editOK=k=>role===0||role===1&&(k==='carousel'||[0,1,5].includes(groups.findIndex(g=>g[1].split(' ').includes(k))))||role===2&&groups[2][1].split(' ').includes(k)||role===4&&groups[3][1].split(' ').includes(k)
const canReview=()=>role===0||role===3
const rows=k=>Object.values(db.records).filter(r=>!k||kind(r.id)===k).sort((a,b)=>active(a).sort-active(b).sort)
const state=r=>r.stage==='待审核'?'待审核':!r.live&&!r.old?'未发布':r.live?r.start&&Date.parse(r.start)>Date.now()?'待生效':r.end&&Date.parse(r.end)<=Date.now()?'已下架':'已发布':'已下架'
const tag=s=>'<span class="tag '+({'已发布':'ok','已完成':'ok','待审核':'warn','待生效':'blue','跟进中':'blue'}[s]||'')+'">'+esc(s)+'</span>'
const name=d=>d.sku?seed.products.find(x=>x[0]===d.sku)?.[1]:d.title
const image=d=>{const key=d.sku?seed.products.find(x=>x[0]===d.sku)?.[2]:d.img||d.qr;return seed.art[key]||({'mac-air':seed.art.mall11,'iphone':seed.art.mall23})[key]||db.assets[key]?.src||(/^data:image\//.test(key)?key:'')}
const select=(items,value)=>items.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(k)+'" '+(String(k)===String(value)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
function notify(t){clearTimeout(feedback);const el=$('#toast');(box.open?box:pop.open?pop:document.body).append(el);el.className='show';el.textContent=t;feedback=setTimeout(()=>el.className='',3000)}
function modal(el,title,content,foot='',cls=''){
 document.body.append($('#toast'))
 el.className=cls;el.innerHTML=`<div class="popHead"><h2>${esc(title)}</h2>${btn(el===box?'back':'close','×')}</div><div class="content">${content}</div>${foot?'<div class="popFoot">'+foot+'</div>':''}`
 modalReview(el,title,cls)
 if(!el.open)el.showModal()
}
function closeAll(){clearTimeout(delay);document.body.append($('#toast'));box.close();pop.close();sessionStorage.removeItem(K+'.preview');pop.innerHTML='';working=null}
function confirmAction(t,desc,yes,reason=false){
 modal(box,t,'<p>'+esc(desc)+'</p>'+(reason?'<br><label class="field">退回原因<textarea required maxlength="250" id="reason" rows="4"></textarea></label>':''),btn('back','取消','plain')+btn('yes',t,'primary'),'small')
 box.querySelector('[data-do=yes]').onclick=()=>{const msg=$('#reason')?.value.trim();if(reason&&!msg)return notify('请填写退回原因');box.close();try{yes(msg)}catch(e){notify(e.message)}}
}
function load(){
 const raw=localStorage.getItem(D)
 if(raw){
  const data=JSON.parse(raw)
  for(const record of Object.values(data.records))if(record.stage!=='待审核')delete record.stage
  for(const k of ['profile','culture','legal','footer','guide','topic'])for(const v of seed.defaults[k]){
   const r=data.records[v.id]??={id:v.id,live:v,history:[]}
   if(k==='guide')for(const d of [r.live,r.draft,r.old,...r.history.map(h=>h.value)])if(d&&!d.buttons){d.buttons=v.buttons;if(d.body===v.legacy){d.body=v.body;d.steps=v.steps}}
   if(k==='footer')for(const d of [r.live,r.draft,r.old])if(d)d.column??=v.column
  }
  return data
 }
 const records={}
 Object.values(seed.defaults).flat().forEach(v=>records[v.id]={id:v.id,live:v,history:[]})
 return {records,assets:{},log:[],follow:{},users:roles.map((_,i)=>({name:['管理员','小林','小文','审核组','小周','小陈'][i],role:i})),rev:0}
}
function bundle(candidate){
 const items={}
 for(const r of rows())if(r.changed||candidate?.id===r.id)items[r.id]={value:r.live||null,start:r.start,end:r.end,before:r.before}
 if(candidate)items[candidate.id]={value:candidate}
 for(const x of Object.values(items))for(const field of ['value','before']){
  const v=x[field]
  if(v)for(const key of ['img','qr','mobile','fastCode','flashCode'])if(db.assets[v[key]])x[field]={...x[field],[key]:db.assets[v[key]].src}
 }
 return {items,rev:db.rev}
}
function persist(action,title,live=false){
 const last=localStorage.getItem(D)
 if((last?JSON.parse(last).rev:0)!==db.rev){db=load();closeAll();render();throw Error('配置已在另一窗口更新，请重新操作')}
 db.rev++;db.log.unshift({action,title,who:person(),time:now()});db.log.length=Math.min(db.log.length,250)
 try{localStorage.setItem(D,JSON.stringify(db));if(live)localStorage.setItem(L,JSON.stringify(bundle()))}
 catch(e){if(last)localStorage.setItem(D,last);else localStorage.removeItem(D);db=load();throw Error('浏览器空间不足，请缩小图片或清理未使用素材')}
 closeAll();render();notify(action+'成功'+(live?'，官网已同步':''))
}
function go(k){
 if(k==='carousel')k='banner'
 if(!names[k])return
 cur=k;page=1;q=status='';group=groups.findIndex(g=>g[1].split(' ').includes(k));if(group>=0)opened.add(group)
 if(innerWidth<=800)document.body.classList.add('collapsed')
 history.replaceState(null,'','#'+cur);render();scrollTo(0,0)
}
function shell(){
 const link=k=>btn('go:'+k,names[k], 'sidebtn sub '+(k===cur?'on':''))
 const roleControl=$('#role')
 $('#side').innerHTML='<div id="roleDock"><small>评审角色</small></div>'+btn('go:home',icon(0)+'运营工作台','sidebtn '+(cur==='home'?'on':''))+groups.map(([t,keys],i)=>btn('group:'+i,icon(i+1)+t+'<i>'+(opened.has(i)?'⌃':'⌄')+'</i>','sidebtn')+(opened.has(i)?keys.split(' ').map(link).join(''):'')).join('')+btn('go:stats',icon(9)+'数据概览','sidebtn '+(cur==='stats'?'on':''))+'<div class="roleNote">原型演示 · 本机数据<br>左上角可切换角色</div>'
 $('#roleDock').append(roleControl)
 $('#crumb').innerHTML=btn('toggle','☰')+'官网运营　/　'+(groups[group]?groups[group][0]+'　/　':'')+names[cur]+'<div class="grow"></div>'+btn('export','导出已发布官网','plain')
 $('#bell').innerHTML='待审核 <span class="count">'+rows().filter(r=>r.stage==='待审核').length+'</span>'
 $('#role').innerHTML=select(db.users.map((u,i)=>[i,u.name+' · '+roles[u.role]]),actor)
}
function leads(){
 const data=JSON.parse(localStorage.getItem('dm-site-review-v1')||'{}').leads||[]
 return data.map((x,i)=>({id:data.length-i,...x,...db.follow[data.length-i]}))
}
function home(){
 const all=rows(),pending=all.filter(r=>state(r)==='待审核'),recent=db.log.slice(0,5)
 return `<div class="hero"><div><h1>你好，${esc(person())}</h1><p>今天是 ${now().slice(0,10)}　·　${roles[role]}　·　雕马快租官网</p></div><div class="row">${btn('go:review','审核中心','secondary')}${btn('go:banner','装修首页 →','primary')}</div></div>
 <div class="metrics">${[['已发布内容',all.filter(r=>state(r)==='已发布').length,3,'review','已发布'],['待审核',pending.length,7,'review','待审核'],['待生效',all.filter(r=>state(r)==='待生效').length,8,'review','待生效'],['待跟进客资',leads().filter(l=>!l.state||l.state==='待跟进').length,5,'follow','']].map(([t,n,i,k,filter])=>btn('metric:'+k+':'+filter,t+'<span>'+icon(i)+'</span><strong>'+n+'</strong><small>查看明细 ›</small>')).join('')}</div>
 <section class="panel"><h2>常用功能</h2><div class="quick">${[['banner',8],['pick',2],['scene',0],['news',3],['recruit',4],['contact',5]].map(([k,i])=>btn('go:'+k,'<i>'+icon(i)+'</i>'+names[k])).join('')}</div></section>
 <div class="dash"><section class="panel"><div class="flex"><h2>待办事项</h2>${btn('go:review','查看全部 →')}</div>
 ${pending.slice(0,5).map(r=>'<div class="listRow">'+tag(state(r))+'<div class="grow">'+esc(name(active(r)))+'</div>'+btn('preview:'+r.id,'查看详情')+'</div>').join('')||'<div class="empty">当前没有待审核内容</div>'}
 <div class="hint">建议从「Banner 管理」开始。修改后预览，提交审核，再到审核中心通过并发布。已打开的官网会同步更新。</div></section>
 <section class="panel"><div class="flex"><h2>最近操作</h2>${btn('go:log','全部日志 →')}</div>${recent.map(l=>'<div class="listRow"><div>'+esc(l.title)+'<small>'+esc(l.who)+' · '+l.action+'</small></div><small>'+l.time+'</small></div>').join('')||'<div class="empty">保存或发布内容后，操作记录会显示在这里。</div>'}</section></div>
 <div class="hint">本页为独立演示空间。配置与权限模拟保存在当前浏览器，其他访客看不到你的改动。跨设备展示可导出已发布官网。请勿填写真实客户资料。</div>`
}
function table(cols,lines){return '<div class="scroll"><table><thead><tr>'+cols.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+lines.map(c=>'<tr>'+c.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(!lines.length?'<div class="empty">暂无匹配记录</div>':'')}
function actions(r){
 const k=kind(r.id),id=r.id,pending=state(r)==='待审核'
 return btn('preview:'+id,'预览')+(pending?(canReview()?btn('approve:'+id,'通过并发布')+btn('reject:'+id,'退回','danger'):'')+(editOK(k)?btn('withdraw:'+id,'撤回'):''):editOK(k)?btn('edit:'+id,'编辑')+(r.draft?btn('submit:'+id,'提交审核')+btn('discard:'+id,'放弃修改','danger'):''):'')+(r.history.length?btn('history:'+id,'版本'):'')+(r.live&&!pending&&(!fixed.includes(k)||k==='category')&&canReview()?btn('hide:'+id,'下架','danger'):'')
}
function rotationPanel(){
 const r=db.records['carousel-0'],v=r.live
 return '<div class="rotationPanel"><div><b>轮播设置</b>　'+tag(state(r))+'<small>当前'+(v.autoplay===false?'手动切换':'每 '+v.seconds+' 秒切换')+(r.draft?'　·　修改后 '+(r.draft.autoplay===false?'手动切换':r.draft.seconds+' 秒'):'')+'</small>'+(r.reason?'<small>审核意见 · '+esc(r.reason)+'</small>':'')+'</div><div class="buttons">'+actions(r)+'</div></div>'
}
function listing(){
 let review=cur==='review',all=rows(review?null:cur)
 if(review)all.sort((a,b)=>(b.time||'').localeCompare(a.time||''))
 const opts=['全部','待审核',...(all.some(r=>state(r)==='未发布')?['未发布']:[]),...(!fixed.includes(cur)||review?['待生效']:[]),'已发布',...(!fixed.includes(cur)||cur==='category'||review?['已下架']:[])]
 filtered=all.filter(r=>(!status||status==='全部'||(state(r)===status))&&[name(active(r)),active(r).desc,names[kind(r.id)],r.id,modes[active(r).mode]].join(' ').toLowerCase().includes(q.toLowerCase()))
 const max=Math.max(1,Math.ceil(filtered.length/limit));page=Math.min(page,max)
 return `<section class="panel"><div class="flex"><div><h2>${names[cur]}</h2><p class="headHint">${review?'审核通过后发布，退回时请注明修改要求。':'修改后可预览，提交审核并通过后更新官网。'}</p></div>${!review&&editOK(cur)&&!fixed.includes(cur)?btn('add','＋ 新增'+names[cur].replace(' 管理',''),'primary'):''}</div>
 ${cur==="banner"?rotationPanel():""}
 <form class="tools" id="query">关键词 <input name="q" placeholder="搜索标题、编号或说明" value="${esc(q)}"><button class="primary">查询</button>${btn('reset','重置','plain')}</form>
 <div class="tabs">${opts.map(s=>btn('filter:'+s,s+(s==='待审核'?' ('+all.filter(r=>state(r)===s).length+')':''),s===(status||'全部')?'on':'')).join('')}</div>
 ${table([review?'所属模块':'排序',cur==='benefit'?'图标 / 服务说明':'内容名称 / 说明','发布状态','最近操作人','最近修改时间','操作'],filtered.slice((page-1)*limit,page*limit).map(r=>{
 const d=active(r),img=image(d)||defaultIcon(d)
 return [review?names[kind(r.id)]:esc(d.sort),'<div class="itemTitle">'+(img?'<img alt="" src="'+esc(img)+'">':'')+'<div><b>'+esc(name(d))+'</b><small>'+esc((d.mode!=null?modes[d.mode]+' · ':'')+(d.desc||d.phone||d.path||d.badge||r.id).slice(0,42))+'</small></div></div>',tag(state(r))+(r.draft?'<small>'+(r.stage==='待审核'?(r.live?'原版在线':''):'修改待提交')+'</small>':'')+(r.reason?'<div class="danger">审核意见 · '+esc(r.reason)+'</div>':''),esc(r.by||'系统初始化'),'<span class="stamp">'+esc(r.time||'—')+'</span>','<div class="buttons">'+actions(r)+'</div>']
 }))}<div class="pager">共 ${filtered.length} 条<select id="limit">${select([10,20,50],limit)}</select>${page>1?btn('page:'+(page-1),'‹'):''}<b>${page} / ${max}</b>${page<max?btn('page:'+(page+1),'›'):''}</div></section>`
}
const fieldList=k=>[...modules[k][2].split(' '),...(!fixed.includes(k)?['sort','start','end']:k==='category'?['sort']:[])]
const iconModules=['benefit','category','topic','support','mode']
function defaultIcon(d){return kind(d.id)==='benefit'?seed.art['benefitIcon'+(+d.id.split('-')[1]||0)]:''}
function field(k,key,v){
 if(key==='sku')return skuField(v)
 if(k==='guide'&&key==='body')return '<label class="field"><em>* </em>详细内容<textarea name="body" required rows="6" maxlength="15000">'+esc(v)+'</textarea></label>'+stepFields(working.data.steps)+buttonFields(working.data.buttons)
 if(k==='guide'&&key==='title'&&working.data.anchor==='bottom')return '<input name="title" type="hidden" value="页底操作区">'
 if(key==='autoplay')return '<label class="field"><input type="checkbox" name="autoplay" '+(v===false?'':'checked')+'> 自动轮播</label>'
 const iconField=iconModules.includes(k)&&key==='img'
 if(iconField&&k==='benefit'&&!v)v=defaultIcon(working.data)?'benefitIcon'+(+working.data.id.split('-')[1]||0):''

 if(k==="profile"&&working?.data?.id==="profile-3"&&key==="img")return ""
 const optional=iconField||['fastCode','flashCode','mobile','second','other','start','end','qr','seo','keywords','badge','url','deadline','place','top'].includes(key)&&!(k==='topic'&&['second','other'].includes(key))||k==='seo'&&['desc','img'].includes(key)
 const choices={column:['关于我们','租赁指南','售后服务','资质公示'],mode:modes.map((n,i)=>[i,n]),icon:['person','home','pin','renew','box','category','desktop','notebook','cameraBag','live','mobile','tablet','printer','robot','desk','game','bag','cart','doc','search','chat','edit','phone','check','shield','panel'],sku:seed.products,product:seed.goods.map((t,i)=>[i,t]),cat:rows('channel').map(r=>[r.live.code,r.live.title]),anchor:rows('guide').filter(r=>r.live.anchor!=='bottom').map(r=>[r.live.anchor,r.live.title])}
 const attr='name="'+key+'" '+(optional?'':'required')
 const type=({start:'datetime-local',end:'datetime-local',date:'date',deadline:'date',seconds:'number',sort:'number',email:'email',url:'url'})[key]||'text'
 let ctrl
 if(['img','qr','mobile','fastCode','flashCode'].includes(key)){
 const imgs=Object.entries(db.assets).map(([id,a])=>[id,a.title]).concat([['hero','设备合影'],['office','办公空间'],['camera','相机'],['event','会场'],['laptop','笔记本'],['tower','城市建筑'],['phone','手机'],['drone','航拍'],['gimbal','云台'],...seed.products.map(([id,t,p])=>[p,t]),...seed.defaults.partner.map(p=>[p.img,p.title])])
 if(iconField){imgs.splice(Object.keys(db.assets).length);if(k==='benefit')imgs.push(...seed.defaults.benefit.map((x,i)=>['benefitIcon'+i,x.title]))}
 if(k==='legal')imgs.splice(Object.keys(db.assets).length)
 if(k==='banner')imgs.unshift(['mac-air','动态笔记本'],['iphone','动态手机'])
 if(v&&!imgs.some(([id])=>id===v))imgs.push([v,v])
 ctrl='<select '+attr+'>'+select([['',iconField?'使用默认图标':k==='legal'?'未上传时展示官网预览码':'选择素材或上传'],...imgs],v)+'</select><img data-pic="'+key+'" alt="" '+(image({img:v})?'src="'+esc(image({img:v}))+'"':'hidden')+'><input data-file="'+key+'" type="file" accept="image/jpeg,image/png,image/webp">'
 }else if(choices[key])ctrl='<select '+attr+'>'+select(choices[key],v)+'</select>'
 else if(key==='top')ctrl='<input type="checkbox" name="top" '+(v?'checked':'')+'>'
 else if(['desc','body'].includes(key)||key==='title'&&['banner','recruit'].includes(k))ctrl='<textarea '+attr+' rows="'+(key==='body'?8:3)+'" maxlength="'+(key==='body'?15000:key==='desc'?320:50)+'">'+esc(v)+'</textarea>'
 else ctrl='<input '+attr+' type="'+type+'" '+(key==='path'||key==='other'?'list="destinations" placeholder="选择站内页面或输入 HTTPS 网址"':'')+(type==='number'?(key==='seconds'?'min="2" max="60" step="0.1"':'min="0" max="9999" step="any"'):'')+' value="'+esc(v)+'">'
 const title=k==='topic'&&key==='cta'?'主按钮文字':iconField?'上传图标（建议透明 PNG，96 × 96）':(k==='profile'&&working?.data?.id==='profile-3'&&key==='body')?'覆盖城市（用顿号分隔）':(k==='legal'&&key==='title')?'版权信息':(k==='culture'&&key==='title')?'品牌口号':(k==='seo'&&key==='path')?'页面路径':key==='title'&&k==='banner'?'主标题（可换行）':key==='title'&&k==='mode'?'租赁类型':labels[key]
 return '<label class="field">'+(optional?'':'<em>* </em>')+title+ctrl+'</label>'
}
function getDraft(){
 const f=$('#editor'),d={...working.data}
 for(const key of fieldList(working.k)){
  const e=f.elements[key]
  if(!e)continue
  d[key]=['top','autoplay'].includes(key)?e.checked:['seconds','product','sort','cat','mode'].includes(key)?Number(e.value):e.value.trim()
 }
 if(working.k==='guide'){
  d.buttons=readButtons()
  d.steps=[...f.querySelectorAll('.stepFields')].map(el=>[el.querySelector('input').value.trim(),el.querySelector('textarea').value.trim()])
 }
 return d
}
function check(d,k){
 if(k==='pick'&&!seed.items.some(p=>p.id===d.sku))throw Error('请先选择商品')
 if(k==='guide'&&d.steps?.some(a=>a.some(v=>!v)))throw Error('请补全每一步的标题和说明')
 if(k==='guide')for(const b of d.buttons||[]){
  if(!b.label)throw Error('请填写按钮文字')
  if(b.type==='page'&&!/^\/(?![\/\\])[^\s]*$/.test(b.target))throw Error('请选择站内页面')
  if(b.type==='web'&&!/^https:\/\/[^\s]+$/.test(b.target))throw Error('请填写 HTTPS 链接')
  if(b.type==='phone'&&!/^[0-9 -]{6,22}$/.test(b.target))throw Error('请填写联系电话')
 }
 if(k==='topic'&&(!d.second||!d.other))throw Error('请补充第二按钮文字和链接')
 if(k==='carousel'&&(!Number.isFinite(d.seconds)||d.seconds<2||d.seconds>60))throw Error('切换间隔请填写 2 至 60 秒')
 for(const key of ['path','other','url'])if(d[key]&&!(k==='topic'&&/^(tel:[0-9-]+|mailto:[^\s<>]+)$/.test(d[key]))&&!/^(\/[^\\/]|\/$|https:\/\/[^\s]+)/.test(d[key]))throw Error('请使用站内路径或 HTTPS 链接')
 if(k==='seo'&&!seed.paths.includes(d.path))throw Error('请选择已有页面的站内路径')
 if(d.second&&!d.other)throw Error('请填写第二按钮链接')
 if(d.phone&&!/^[0-9 -]{6,22}$/.test(d.phone))throw Error('请核对热线号码')
 if(d.start&&d.end&&d.end<=d.start)throw Error('下线时间必须晚于上线时间')
 if(d.end&&Date.parse(d.end)<=Date.now())throw Error('请设置未来的下线时间')
 if(k==='news'&&d.cat===4&&(!d.place||!d.deadline))throw Error('活动需填写报名截止日期和活动地点')
 if(k==='scene'&&!seed.goods[d.product])throw Error('请选择关联产品类型')
}
function routeOf(d,k){
 return k==='news'?'/news/'+(d.slug||d.id):k==='seo'?d.path:k==='contact'?'/contact':modules[k][1]
}
function stage(){return '<div class="stage"><div class="row">'+btn('desktop','电脑预览',device?'plain':'primary')+btn('mobile','手机预览',device?'primary':'plain')+btn('reload','刷新预览','plain')+btn('expand','放大预览','plain')+'<span id="previewNote" class="metaNote"></span></div><div class="screen '+(device?'phone':'')+'"><iframe id="frame" title="官网实时预览"></iframe></div></div>'}
function preview(){
 if(!working||!$('#frame'))return
 const d=$('#editor')?getDraft():working.data,k=working.k
 try{
  if(k==='pick'&&!d.sku)throw Error('请选择关联商品')
  if(!d.title&&!d.sku)throw Error('请先补充标题或商品')
  if(k==='news'&&(!d.body||!d.date))throw Error('请补充正文和日期')
  check({...d,end:''},k)
  sessionStorage.setItem(K+'.preview',JSON.stringify(bundle(d)));sessionStorage.setItem(K+'.focus',d.id)
  $('#frame').src=site+'?studio=preview&v='+Date.now()+'#'+routeOf(d,k)
  $('#previewNote').textContent='仅预览 · 未改变官网'
 }catch(e){$('#previewNote').textContent=e.message}
}
function editor(r,view=false,version=null){
 const k=kind(r.id),d=version||active(r)
 working={data:{...d,id:r.id},k,r}
 const footer=version?btn('close','关闭','plain'):view?btn('close','关闭','plain')+(state(r)==='待审核'&&canReview()?btn('reject:'+r.id,'退回修改','plain')+btn('approve:'+r.id,'通过并发布','primary'):editOK(k)&&state(r)!=='待审核'?btn('edit:'+r.id,'编辑','primary'):''):btn('close','取消','plain')+btn('draft','暂存修改','secondary')+btn('send','提交审核','primary')
 const summary=(k==='guide'?(d.buttons||[]).map(b=>'<p>'+esc(b.label)+' · '+esc(types[b.type])+' · '+esc(b.target)+'</p>').join(''):'')+fieldList(k).filter(a=>d[a]!==''&&d[a]!=null).map(a=>'<div class="field"><small>'+labels[a]+'</small><div style="overflow-wrap:anywhere;white-space:pre-line">'+esc(({product:seed.goods[d.product],mode:modes[d.mode],sku:name(d),autoplay:d.autoplay===false?'关闭':'开启',top:d.top?'是':'否'})[a]??d[a])+'</div></div>').join('')
 modal(pop,(version?'历史版本':view?'内容预览':db.records[r.id]?'编辑':'新增')+' · '+names[k],'<div class="layout">'+(view?'<div class="editor">'+tag(state(r))+'<div class="hint">'+esc(name(d)||'')+'</div>'+summary+'</div>':'<form id="editor" class="editor">'+(r.reason?'<div class="hint">'+esc(r.reason)+'</div>':'')+fieldList(k).map(key=>field(k,key,d[key])).join('')+'<datalist id="destinations">'+seed.paths.map(p=>'<option value="'+esc(p)+'">').join('')+'</datalist></form>')+stage()+'</div>',footer,'big')
 preview()
}
function saveDraft(send){
 const {r,k}=working,f=$('#editor'),d=getDraft()
 if(!editOK(k))return
 if(send&&f.querySelector('details :invalid'))f.querySelector('details').open=true
 if(send&&!f.reportValidity())return
 if(k==='pick'&&!d.sku)throw Error('请选择关联商品')
  if(!d.title&&!d.sku)throw Error('请填写标题或选择商品')
 if(send){
  for(const e of f.elements)if(e.required&&!e.value.trim()){e.focus();throw Error('请完整填写必填项')}
  check(d,k)
 }
 r.draft=d;r.stage=send?'待审核':'';r.reason='';r.time=now();r.by=person();db.records[r.id]=r
 persist(send?'提交审核':'暂存修改',name(d))
}
function publish(r,hide){
 if(!canReview())return
 const k=kind(r.id),d=hide?r.live:r.draft
 if(!hide){if(state(r)!=='待审核')throw Error('请先提交审核');check(d,k)}
 if(hide&&['category','banner','scene','news','nav','pick'].includes(k)&&rows(k).filter(x=>x.live&&(k!=='scene'||x.live.mode==d.mode)).length<=1)throw Error('请保留至少一项已发布内容')
 if(r.live){r.history.unshift({value:r.live,time:now(),by:person()});r.history=r.history.slice(0,10)}
 r.old=r.live||r.old;r.before=!hide&&Date.parse(d.start)>Date.now()?r.live:null;r.live=hide?null:d;r.changed=true
 r.start=hide?'':d.start;r.end=hide?'':d.end
 if(!hide){delete r.draft;delete r.reason;delete r.stage}
 r.time=now();r.by=person()
 persist(hide?'下架':r.before?'定时发布':'审核发布',name(d),true)
}
function fresh(){
 const id=cur+'-'+uid(),data={id,title:'',sort:10+Math.max(0,...rows(cur).map(r=>+active(r).sort||0)),date:now().slice(0,10),cat:1,mode:0,product:0,img:iconModules.includes(cur)?'':'hero',source:'雕马快租',path:'/catalog',icon:'chat',anchor:'flow',sku:cur==='pick'?'':undefined}
 if(cur==='news')data.slug=id
 editor({id,history:[],draft:data,stage:''})
}
function media(){
 return '<section class="panel"><div class="flex"><h2>素材中心</h2>'+(editOK('media')||editOK('banner')||editOK('recruit')?'<input type="file" data-file="lib" accept="image/png,image/webp,image/jpeg">':'')+'</div><p class="hint">上传图片后，可在各模块的素材选择框中复用。仅使用有权展示的图片，单张不超过 5 MB。</p><div class="library">'+[...Object.entries(db.assets).map(([id,a])=>[id,a.title,a.src,true]),...Object.entries(seed.art).filter(([id])=>!id.startsWith('ops')&&!id.startsWith('item')).map(([id,v])=>[id,seed.products.find(p=>p[2]===id)?.[1]||id,v])].map(([id,t,v,user])=>'<article><img loading="lazy" alt="" src="'+esc(v)+'"><p>'+esc(t)+'</p>'+(user&&role===0?btn('remove:'+id,'删除','danger'):'')+'</article>').join('')+'</div></section>'
}
async function upload(el){
 const file=el.files[0],key=el.dataset.file
 if(!file)return
 if(file.size>5242880||!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error('请选择 5 MB 以内的 JPG、WebP 或 PNG 图片')
 const bmp=await createImageBitmap(file),c=document.createElement('canvas')
 const scale=Math.min(1,1400/Math.max(bmp.width,bmp.height))
 c.width=bmp.width*scale;c.height=bmp.height*scale;c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close()
 const id='asset'+uid(),src=c.toDataURL('image/webp',.82)
 if(src.length>500000)throw Error('图片较大，请压缩后上传')
 if(!el.isConnected)return
 db.assets[id]={title:file.name,src}
 if(key==='lib')return persist('上传素材',file.name)
 const sel=$('#editor').elements[key];sel.add(new Option(file.name,id));sel.value=id;sel.dispatchEvent(new Event('input',{bubbles:true}))
}
function opsRecords(){
 if(cur==='team')return '<section class="panel"><div class="flex"><h2>账号与角色</h2>'+(role===0?btn('account:new','新增体验账号','primary'):'')+'</div><p class="hint">左上角可切换体验身份。此处仅模拟菜单及操作权限，不创建真实账号。</p>'+table(['成员','角色','可执行操作','管理'],db.users.map((u,i)=>[esc(u.name),roles[u.role],['全部模块与审核','首页、租赁与网站设置','内容编辑与素材管理','审核、发布与历史版本','招商内容与入驻意向','询盘处理与跟进'][u.role],role===0&&i?btn('account:'+i,'修改角色'):'—']))+'</section>'
 if(cur==='stats'){
 const s=JSON.parse(localStorage.getItem(K+'.stats')||'{}')
 return '<section class="panel"><h2>本机访问概览</h2><div class="hint">仅统计本浏览器访问官网页面的次数，后台预览不计入。共 '+Object.values(s).reduce((a,b)=>a+b,0)+' 次访问，'+leads().length+' 条体验询盘。</div>'+table(['页面','浏览次数'],Object.entries(s).sort((a,b)=>b[1]-a[1]).map(([p,n])=>[esc(p),n]))+'</section>'
 }
 if(cur==='log')return '<section class="panel"><h2>操作日志</h2>'+table(['操作时间','操作人','动作','内容'],db.log.map(l=>[l.time,esc(l.who),esc(l.action),esc(l.title)]))+'</section>'
 if(![0,5].includes(role)&&!(role===4&&cur==='merchant'))return '<div class="panel">当前角色无客资查看权限，请切换到客服人员或管理员。</div>'
 const data=leads().filter(x=>cur==='follow'||(x.kind==='商家入驻')===(cur==='merchant')).filter(x=>[x.note,x.phone,x.owner,x.kind].join(' ').includes(q)&&(!status||x.state===status||!x.state&&status==='待跟进'))
 return '<section class="panel"><h2>'+names[cur]+'</h2><div class="hint">开启本机客资演示后，请重新打开官网填写测试资料。租赁和招商表单将记录在本机，不发送邮件。'+btn('demo',localStorage.getItem(K+'.demo')?'关闭客资演示':'开启客资演示')+'</div><form class="tools" id="query"><input name="q" value="'+esc(q)+'" placeholder="电话、需求或负责人"><select name="filter">'+select([['','全部状态'],'待跟进','跟进中','已完成'],status)+'</select><button class="primary">查询</button>'+btn('reset','重置','plain')+'</form>'+table(['日期','类型 / 来源','电话','需求','负责人','进度','操作'],data.map(x=>[x.date,esc(x.kind)+'<br>'+esc(x.ref),esc(x.phone),esc(x.kind==='商家入驻'?x.note:(seed.goods[x.product]||'')+' '+(x.plan||'')+' '+x.note),esc(x.owner||'未分配'),tag(x.state||'待跟进'),btn('track:'+x.id,'分配 / 跟进')]))+'</section>'
}
function reorder(id,target,after){
 if(!db.records[id]||id===target||kind(id)!==cur||kind(target)!==cur||!editOK(cur))return
 const r=db.records[id]
 if(!r||r.stage==='待审核')return notify('请先撤回待审核内容')
 const rest=rows(cur).filter(x=>x.id!==id)
 const pos=rest.findIndex(x=>x.id===target)+(after?1:0)
 const lo=pos?active(rest[pos-1]).sort:0,hi=pos<rest.length?active(rest[pos]).sort:lo+20
 if(hi-lo<0.001)return notify('相邻排序值过近，请编辑排序值')
 r.draft={...active(r),sort:+((lo+hi)/2).toFixed(4)};r.stage='';r.by=person();r.time=now();persist('调整排序并暂存修改',name(r.draft))
}
function render(){
 shell()
 $('#page').innerHTML=cur==='home'?home():cur==='review'||modules[cur]?listing():cur==='media'?media():opsRecords()
 pageReview()
 if(modules[cur]&&fieldList(cur).includes('sort')&&editOK(cur)){
  document.querySelectorAll('tbody tr').forEach((el,i)=>{
   const r=filtered[(page-1)*limit+i]
   el.draggable=true;el.cells[0].prepend('⠿ ');el.cells[0].style.cursor='grab';el.title='拖动调整顺序，发布后生效'
   el.ondragstart=e=>e.dataTransfer.setData('text/plain',r.id)
   el.ondragover=e=>e.preventDefault()
   el.ondrop=e=>{e.preventDefault();const b=el.getBoundingClientRect();reorder(e.dataTransfer.getData('text/plain'),r.id,e.clientY>b.top+b.height/2)}
  })
 }
}
function follow(id){
 const x=leads().find(a=>a.id==id)
 modal(pop,'客资跟进','<p class="hint">'+esc(x.note)+'</p><form id="tracking"><label class="field">负责人<select name="owner">'+select(db.users.map(u=>u.name),x.owner||person())+'</select></label><label class="field">状态<select name="state">'+select(['待跟进','跟进中','已完成'],x.state)+'</select></label><label class="field">本次跟进<textarea name="note" rows="3" maxlength="200" required></textarea></label></form><div class="history">'+(x.history||[]).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>',btn('close','取消','plain')+btn('saveTrack:'+id,'保存跟进','primary'))
}
async function exportSite(){
 const res=await fetch(site+'index.html')
 if(!res.ok)throw Error('官网加载失败')
 const source=await res.text()
 if(!source.includes('const archiveConfig=null'))throw Error('官网版本尚未同步，请稍后重试')
 const str=JSON.stringify(bundle()).replaceAll('<','\\u003c')
 const html=source.replace('const archiveConfig=null',()=> 'const archiveConfig='+str)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='雕马快租官网-'+now().slice(0,10)+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 notify('已导出官网，不包含未发布修改或询盘')
}
function act(action){
 const [op,id,n]=action.split(':'),r=db.records[id],k=kind(id||''),d=r&&active(r)
 switch(op){
 case 'chooseSku':openPicker();break
 case 'takeSku':$('#skuBox').outerHTML=skuField(id);box.close();preview();break
 case 'skuPage':showGoods(+id);break
 case 'skuReset':$('#skuSearch').reset();showGoods(1);break
 case 'guideAdd':case 'guideRemove':case 'guideUp':updateButtons(op,+id);break
 case 'toggle':document.body.classList.toggle('collapsed');break
 case 'group':opened.has(+id)?opened.delete(+id):opened.add(+id);shell();break
 case 'go':go(id);break
 case 'metric':go(id);status=n;render();break
 case 'filter':status=id;page=1;render();break
 case 'page':page=+id;render();break
 case 'reset':go(cur);break
 case 'close':closeAll();break
 case 'back':box.close();break
 case 'add':fresh();break
 case 'edit':editor(r);break
 case 'preview':editor(r,true);break
 case 'mobile':case 'desktop':device=op==='mobile';$('.stage').outerHTML=stage();if($('.expanded'))$('[data-do=expand]').textContent='返回编辑';preview();break
 case 'expand':{const panel=$('.big .content');panel.classList.toggle('expanded');$('[data-do=expand]').textContent=panel.classList.contains('expanded')?'返回编辑':'放大预览';break}
 case 'reload':preview();break
 case 'draft':saveDraft(false);break
 case 'send':saveDraft(true);break
 case 'submit':editor(r);saveDraft(true);break
 case 'approve':confirmAction('通过并发布',name(d)+' 将按设置的生效时间更新官网。',()=>publish(r,false));break
 case 'hide':confirmAction('确认下架','下架后官网将不再展示「'+name(r.live)+'」，可在版本记录恢复。',()=>publish(r,true));break
 case 'reject':confirmAction('退回修改',name(d),reason=>{r.reason=reason;r.stage='';r.by=person();r.time=now();persist('退回修改',name(d))},true);break
 case 'withdraw':r.stage='';r.by=person();r.time=now();persist('撤回审核',name(d));break
 case 'discard':confirmAction('放弃修改','原已发布版本将继续展示。',()=>{delete r.draft;delete r.reason;delete r.stage;if(!r.live&&!r.history.length)delete db.records[id];persist('放弃修改',name(d))});break
 case 'history':modal(pop,'历史版本 · '+name(d),'<p class="hint">保留最近 10 个旧版本。恢复后可继续编辑，审核发布后才会替换当前内容。</p>'+r.history.map((h,i)=>'<div class="listRow"><div class="grow">'+esc(name(h.value))+'<small>'+esc(h.time+' · '+h.by)+'</small></div>'+btn('old:'+id+':'+i,'预览')+(editOK(k)&&!r.draft?btn('restore:'+id+':'+i,'恢复为待提交版本'):'')+'</div>').join(''));break
 case 'old':editor(r,true,r.history[n].value);break
 case 'restore':r.draft={...r.history[n].value,start:'',end:''};r.by=person();r.time=now();r.stage='';persist('恢复为待提交版本',name(r.draft));break
 case 'export':return exportSite()
 case 'demo':if(localStorage.getItem(K+'.demo'))localStorage.removeItem(K+'.demo');else localStorage.setItem(K+'.demo','1');render();break
 case 'track':follow(id);break
 case 'saveTrack':{
 const f=$('#tracking');if(!f.reportValidity())return
 const {note,owner,state}=Object.fromEntries(new FormData(f))
 db.follow[id]={owner,state,history:[now()+' '+person()+' · '+state+' · '+note,...db.follow[id]?.history||[]]}
 persist('保存跟进','询盘 '+id);break}
 case 'account':{
 const u=db.users[id]
 modal(pop,u?'编辑成员':'新增体验账号','<form id="userForm"><label class="field">成员名称<input name="who" required maxlength="18" value="'+esc(u?.name)+'"></label><label class="field">角色<select name="level">'+select(roles.map((t,i)=>[i,t]),u?.role??1)+'</select></label></form>',btn('close','取消','plain')+btn('saveUser:'+id,'保存','primary'),'small');break}
 case 'saveUser':{
 const f=$('#userForm');if(!f.reportValidity())return
 const u={name:f.elements.who.value.trim(),role:Number(f.elements.level.value)}
 if(!u.name||db.users.some((x,i)=>i!=id&&u.name===x.name))throw Error('请填写未使用的成员名称')
 if(id==='new')db.users.push(u);else db.users[id]=u
 role=db.users[actor].role
 persist('保存成员',u.name);break}
 case 'remove':if(JSON.stringify(db.records).includes(id))return notify('素材正在使用，无法删除')
 confirmAction('删除素材','删除后无法恢复。',()=>{delete db.assets[id];persist('删除素材',id)});break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)try{Promise.resolve(act(b.dataset.do)).catch(e=>notify(e.message))}catch(e){notify(e.message)}})
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='skuSearch')showGoods(1);if(e.target.id==='query'){q=e.target.elements.q.value.trim();status=e.target.elements.filter?.value??status;page=1;render()}})
document.addEventListener('input',e=>{
 if(!e.target.closest('#editor')||e.target.type==='file')return
 const t=e.target,pic=document.querySelector('[data-pic="'+t.name+'"]')
 if(pic){const src=image({img:t.value});pic.hidden=!src;if(src)pic.src=src}
 clearTimeout(delay);delay=setTimeout(preview,420)
})
document.addEventListener('change',e=>{
 if(e.target.id==='role'){actor=Number(e.target.value);role=db.users[actor].role;render();notify('已切换至'+roles[role])}
 if(e.target.id==='skuSize'){skuSize=+e.target.value;showGoods(1)}
 if(e.target.matches('[data-type]'))updateButtons('type',+e.target.dataset.type)
 if(e.target.id==='limit'){limit=Number(e.target.value);page=1;render()}
 if(e.target.dataset.file)upload(e.target).catch(e=>notify(e.message))
})
pop.addEventListener('cancel',e=>{e.preventDefault();closeAll()})
window.addEventListener('storage',e=>{if(!seed||pop.open||document.activeElement?.matches('input,textarea'))return;if(e.key===D){db=load();role=db.users[actor]?.role??0;render()}if(e.key==='dm-site-review-v1'&&['home','leads','merchant','follow'].includes(cur))render()})
$('#visit').href=site
$('#source').onload=()=>{
 try{
 seed=$('#source').contentWindow.dmBridge
 if(!seed)throw Error()
 db=load();$('#logo').src=seed.art.logo
 go(names[location.hash.slice(1)]?location.hash.slice(1):'home')
 }catch(e){$('#page').innerHTML='<div class="panel">官网配置尚未加载，请刷新页面重试。</div>';console.error(e)}
}
$('#source').src=site+'?studio=seed'
function stepFields(steps=[]){
 return steps.length?'<details class="stepsEditor"><summary>编辑租赁步骤（'+steps.length+' 步）</summary>'+steps.map(([t,p],i)=>'<section class="stepFields buttonConfig"><label>第 '+(i+1)+' 步<input required value="'+esc(t)+'"></label><label>步骤说明<textarea rows="3" required>'+esc(p)+'</textarea></label></section>').join('')+'</details>':''
}
const types={page:'站内页面',register:'注册弹窗',login:'登录弹窗',phone:'拨打电话',web:'外部网址'}
function buttonFields(list=[]){
 return '<div id="guideControls"><div class="flex"><b>操作按钮 '+marker(false)+'</b>'+(list.length<4?btn('guideAdd','＋ 添加按钮','secondary'):'')+'</div>'+list.map((b,i)=>{
 const target=b.type==='page'?'<select required data-target>'+select([...new Set([...seed.paths.filter(p=>p.startsWith('/')),b.target].filter(Boolean))].map(p=>[p,(seed.defaults.nav.concat(seed.defaults.footer).find(n=>n.path===p)?.title||seed.items.find(n=>'/product/'+n.id===p)?.title||'')+' '+p]),b.target)+'</select>':['web','phone'].includes(b.type)?'<input required data-target value="'+esc(b.target)+'" placeholder="'+(b.type==='phone'?'联系电话':'https://')+'">':''
 return '<section class="buttonConfig"><div class="flex"><b>按钮 '+(i+1)+'</b><span>'+(i?btn('guideUp:'+i,'上移'):'')+btn('guideRemove:'+i,'删除','danger')+'</span></div><label>按钮文字<input data-label maxlength="24" required value="'+esc(b.label)+'"></label><div class="pair"><label>样式<select data-style>'+select([['primary','实心按钮'],['secondary','描边按钮'],['green','文字链接']],b.style)+'</select></label><label>点击动作<select data-type="'+i+'">'+select(Object.entries(types),b.type)+'</select></label></div>'+(target?'<label>跳转目标'+target+'</label>':'')+'</section>'
 }).join('')+'</div>'
}
function readButtons(){
 return [...document.querySelectorAll('#guideControls section')].map(s=>({label:s.querySelector('[data-label]').value.trim(),style:s.querySelector('[data-style]').value,type:s.querySelector('[data-type]').value,target:s.querySelector('[data-target]')?.value.trim()||''}))
}
function updateButtons(op,i){
 const a=readButtons()
 if(op==='guideAdd'&&a.length<4)a.push({label:'',type:'page',target:'/catalog',style:'primary'})
 if(op==='guideRemove')a.splice(i,1)
 if(op==='guideUp')[a[i-1],a[i]]=[a[i],a[i-1]]
 if(op==='type')a[i].target=a[i].type==='page'?'/catalog':a[i].type==='phone'?seed.defaults.contact[0].phone:''
 $('#guideControls').outerHTML=buttonFields(a)
 if(op==='guideAdd')$('#guideControls section:last-child input').focus()
 preview()
}
let skuSize=5
function skuInfo(p){
 return '<div class="itemTitle"><img alt="" src="'+esc(seed.art[p.img])+'"><div><b>'+esc(p.title)+'</b><small>商品 ID　'+esc(p.num)+'</small><small>店铺　'+esc(p.store)+'</small></div></div>'
}
function skuField(id){
 const p=seed.items.find(x=>x.id===id)
 return '<div id="skuBox" class="field"><em>* </em>关联商城商品<input type="hidden" name="sku" value="'+esc(id)+'">'+(p?skuInfo(p):'')+btn('chooseSku',(p?'更换商品':'＋ 选择商品')+marker(false),'secondary')+'</div>'
}
function openPicker(){
 modal(box,'选择商品','<form id="skuSearch" class="tools"><label>商品名称<input name="title" placeholder="输入商品名称"></label><label>商品 ID<input name="num" placeholder="输入商品 ID"></label><label>店铺名称<input name="store" placeholder="输入店铺名称"></label><label>品类<select name="cat">'+select([['','全部品类'],...new Set(seed.items.map(p=>p.cat))],'')+'</select></label><label>首页推荐<select name="used"><option value="">全部</option><option>已推荐</option><option>未推荐</option></select></label><button class="primary">查询</button>'+btn('skuReset','重置','plain')+'</form><div id="skuResults"></div>','<small>官网商品快照，成色、库存与商城上下架状态暂未接入。</small>'+btn('back','取消','plain'),'picker')
 showGoods(1)
}
function showGoods(pg){
 const f=Object.fromEntries(new FormData($('#skuSearch')))
 const used=new Set(rows('pick').filter(r=>r.live&&state(r)!=='已下架').map(r=>r.live.sku))
 const status=p=>used.has(p.id)?'已推荐':'未推荐'
 const data=seed.items.filter(p=>['title','num','store'].every(k=>p[k].toLowerCase().includes(f[k].trim().toLowerCase()))&&(!f.cat||f.cat===p.cat)&&(!f.used||status(p)===f.used))
 const pages=Math.ceil(data.length/skuSize)||1
 pg=Math.min(pages,Math.max(1,pg))
 $('#skuResults').innerHTML=table(['商品信息','品类','参考日租金','商品押金','首页推荐','操作'],data.slice((pg-1)*skuSize,pg*skuSize).map(p=>[skuInfo(p),esc(p.cat),esc(p.rate),esc(p.deposit),tag(status(p)),p.id===$('#editor').elements.sku.value?'已选中':btn('takeSku:'+p.id,'选择')]))+'<div class="pager">共 '+data.length+' 条<select id="skuSize">'+select([5,10,20].map(n=>[n,n+' 条/页']),skuSize)+'</select>'+(pg>1?btn('skuPage:'+(pg-1),'上一页'):'')+Array.from({length:pages},(_,j)=>j+1).filter(n=>Math.abs(n-pg)<3||n===1||n===pages).map((n,i,a)=>(i&&n-a[i-1]>1?'…':'')+btn('skuPage:'+n,n,n===pg?'primary':'plain')).join('')+(pg<pages?btn('skuPage:'+(pg+1),'下一页'):'')+'</div>'
}

const marker=adjust=>'<span class="change-tag'+(adjust?' adjusted':'')+'">'+(adjust?'本次调整':'本次新增')+'</span>'
const red=s=>'<strong class="prd-key">'+s+'</strong>'
const prSection=(t,...lines)=>'<h3>'+t+'</h3>'+lines.filter(Boolean).map(x=>'<p>'+x+'</p>').join('')
const fieldNotes=entries=>Object.entries(entries).map(([k,v])=>'<p><b>'+esc(k)+'</b>'+v+'</p>').join('')
const focusHelp={
banner:'维护首页主视觉、按钮和设备图。轮播开关及间隔在列表顶部单独提交，适用于全部 Banner。',
carousel:'从 Banner 管理顶部进入。保存后只更新首页播放策略，访客仍可手动切换。',
category:'调整首页一级分类名称、图标与顺序。商城分类编码和商品归属不变。',
pick:'从「新增精选商品」或「编辑」进入。点击'+red('选择商品 / 更换商品')+'打开商城商品选择器。选定后回填图片和店铺，预览自动定位到推荐卡。',
benefit:'维护首页服务优势。点击服务卡片进入关联的服务流程章节。',
partner:'维护首页合作伙伴双排轮播。商标与合作关系须在正式展示前确认。',
mode:'配置个人短租、个人长租、企业短租及企业长租的选项。选择后切换对应场景。',
scene:'场景卡片的咨询报价会带入租赁类型与产品类型。切换分类后核对图片与报价表单。',
guide:'点击对应章节的编辑，分别维护正文、流程步骤和'+red('操作按钮')+'。页底操作区独立配置。保存正文时保留按钮。',
faq:'维护常见问题折叠列表，标题为问题，说明为展开后显示的答案。',
news:'发布品牌动态、媒体报道、行业洞察、市场活动及荣誉资质。检查列表、文章详情及关联咨询入口。',
channel:'修改雕马快报栏目展示名称，保留原栏目编号和文章归属。',
about:'配置关于雕马首屏。公司简介及网点信息在业务与网点维护。',
profile:'维护公司、个人闪租、企业快租和服务网点四个区块。城市名称匹配后显示地图标记。',
culture:'配置品牌理念区的口号与三项文化说明。',
legal:'维护页脚版权、备案和两张小程序码。上传后请使用手机核对实际目的地。',
honor:'在品牌页展示荣誉图片与说明。证书主体和有效期限须由运营核验。',
case:'维护客户案例图文卡片及详情跳转，公开前确认客户授权。',
recruit:'配置商家入驻页首屏和商家平台入口，注册与审核在商家平台完成。',
support:'编辑招商页经营支持卡片，图片优先于内置图标。',
stage:'调整商家入驻流程的展示次序和各步材料说明。',
policy:'配置招商政策问答，展开问题可查看说明。',
topic:'维护联系我们的服务卡片。分别配置主要操作和辅助入口，可使用电话或邮件。',
nav:'控制官网主导航显示文字、顺序和目的页面。修改名称不改变页面地址。',
footer:'配置全站页脚的分组与跳转，资质公示可链接到证书原图。',
contact:'统一维护客服热线、邮箱、服务时间和首页商务咨询二维码。',
seo:'按站内路径配置页面元数据。浏览器原型验证标题和标签，实际收录及排名待上线验证。'}
const tips={
title:'运营录入的显示名称，必填。更名不修改记录编号。',desc:'卡片或区块说明，最多 320 字。',body:'编辑正文，保留换行，最多 15000 字。正文不解析 HTML。',
tag:'首页主标题上方的短文案。',img:'从素材库选取或上传，预览检查比例。',mobile:'可选。屏宽不超过 640 像素时优先使用，留空沿用桌面图片。',
cta:'用户可见的主操作名称。',path:'选择站内路径或输入 HTTPS 地址。',second:'辅助操作的文字。Banner 留空时隐藏入口。',other:'辅助操作的落地地址。填写第二按钮时必填。',
autoplay:'开启后按间隔切换。系统减少动态效果时默认暂停。',seconds:'按秒填写，范围 2 至 60，精确到 0.1 秒。',
sku:'从商品快照单选。以内部商品键绑定推荐位，商品 ID 用于查询核对。',badge:'选填，留空使用商品原品类标签。',anchor:'选择服务流程章节，点击后定位该章节。',icon:'内置图标名称。清除自定义图片后恢复。',
product:'来自官网产品类型清单，用于选租与咨询表单。',mode:'从四种租赁类型中选择，决定场景所在页签。',
cat:'文章所属栏目，来源为新闻分类。',date:'文章显示日期，按日期倒序展示，与实际生效时间分开。',source:'填写报道媒体或原创单位。',url:'原文链接，可留空。外部来源使用 HTTPS。',top:'勾选后参与重点内容展示，默认为未选。',seo:'文章浏览器标题，可选，未填沿用页面标题。',deadline:'市场活动必填，记录报名结束日期。',place:'市场活动必填，填写会场或线上参与方式。',
phone:'热线号码，6 至 22 位数字、空格或短横线。拨号时移除分隔符。',email:'客服收件邮箱，检查邮箱格式。',hours:'按实际工作日和接听时段填写。',qr:'未上传时使用原咨询入口，避免上传个人收款码。',
column:'选择关于我们、租赁指南、售后服务或资质公示。',keywords:'搜索关键词，可选，留空输出空值。',
fastCode:'雕马快租正式码。未上传时展示企业官网预览码。',flashCode:'雕马闪租正式码。未上传时展示个人官网预览码。',value:'品牌希望为用户带来的价值。',mission:'品牌服务使命文案。',vision:'品牌长期愿景。',police:'公安备案展示文字，提取数字用于查询链接。',icp:'ICP备案号，关联工信部备案查询。',
sort:'0 至 9999，数值小的排在前面。拖动按相邻值中点暂存，发布后生效。',start:'可选，按浏览器本地时间精确到分钟。留空则审核通过后立即生效。',end:'可选，不填长期展示。须晚于当前时间与上线时间，到期后停止展示。'}
function moduleFields(k,d){
 const info={...tips}
 if(['benefit','mode','category','topic','support'].includes(k))info.img='建议 96 × 96 透明 PNG。选填，留空使用默认图标。'
 if(k==='profile'&&d?.anchor!=='bottom')info.body='业务介绍填段落。服务网点用顿号分隔城市，无法匹配坐标时仅列出文字。'
 if(k==='legal')info.title='版权年份及主体名称，显示于全站页脚。'
 if(k==='culture')info.title='品牌口号，显示在理念区顶部。'
 if(k==='news')info.title='文章标题，必填，展示于新闻列表及详情。'
 if(k==='topic')info.path=info.other='站内页面、HTTPS、tel 或 mailto 地址，两个入口均必填。'
 if(k==='seo'){info.path='从已有站内路径选择，被配置的目标页面。';info.desc='可选的页面摘要。';info.img='可选的分享预览图。'}
 const keys=fieldList(k).filter(f=>!(f==='title'&&d?.anchor==='bottom'||f==='img'&&d?.id==='profile-3'))
 return prSection('字段说明')+fieldNotes(Object.fromEntries(keys.map(f=>[f==='img'&&info.img.includes('96')?'自定义图标':labels[f],info[f]])))
}
function guideSpec(d){
 return ((!d||d.anchor==='flow')?prSection('租赁步骤','展开「编辑租赁步骤」修改四步的标题与说明。编号由顺序生成，'+red('标题及说明均不可为空')+'。'):'')+
 prSection('操作按钮','每区最多'+red(' 4 个按钮')+'。点击添加后填写文字，删除立即移除该项，上移与前一项交换。移除全部按钮后隐藏操作区。')+
 fieldNotes({'按钮文字':'必填，最多 24 字，显示在官网操作入口。','样式':'实心、描边或文字链接，只改变外观。','点击动作':'可打开登录或注册弹窗、前往站内页面、拨打电话或打开外部网址。','跳转目标':'站内选择路径，外部需 HTTPS，电话填 6 至 22 位。弹窗无需目标。切换动作后重新核对默认值。'})
}
function pickerSpec(){
 return prSection('选品路径','首页装修 / 精选商品 / 新增或编辑。'+red('选择一件商品')+'后关闭选择器，回填编辑表单并定位预览卡片。取消保留原选择。')+
 prSection('查询条件','条件同时生效。查询回到第 1 页，重置清空条件。每页可选 5、10、20 条。无结果时提示暂无匹配记录。')+
 fieldNotes({'商品名称':'按名称片段匹配，忽略英文大小写。','商品 ID':'按商城商品编号片段查询，非规格编号。','店铺名称':'匹配商品所属店铺名称。','品类':'按一级分类精确筛选，默认全部。','首页推荐':'按推荐位已有版本判断，未发布的选择不计入。'})+
 prSection('商品信息与金额','每个商品一行。主图、标题、编号和店铺来自商城快照，金额单位为人民币元。')+
 fieldNotes({'参考日租金':red('全部配置及租期的最低至最高日租金')+'，分转元保留两位，单位元 / 天。','商品押金':'按同一商品所有报价取最小与最大单件押金，分转元保留两位。相同金额只显示一次，缺失显示 —。','操作':'当前商品显示已选中。选择其他商品只修改本次编辑，不会直接发布。'})+
 prSection('待确认',red('实时库存、成色、上下架接口及重复推荐限制')+'尚未接入。当前原型使用 '+seed.items.length+' 件商品快照。')
}
const listSpec=()=>prSection('查询与列表','关键词匹配标题、编号、说明、模块或租赁类型。可叠加状态筛选。查询回到第一页，重置清空条件。关闭弹窗保留原筛选和页码。')+fieldNotes({'排序 / 所属模块':'业务列表按排序值升序，审核列表按最近修改时间倒序。','内容名称 / 说明':'显示本次编辑的名称与摘要，缺少说明时显示关联内容或编号。','发布状态':'按审核、上线和下线时间判断。'+red('修改待提交不覆盖线上版本')+'，退回意见附在原记录。','最近操作人':'读取最近一次操作身份，初始为系统初始化。','最近修改时间':'操作发生的本地时间，精确到分钟，暂无记录显示 —。','操作':'预览核对效果，编辑后暂存或送审。审核人可通过、退回或下架，已有旧版可查看历史。'})
function exportSpec(){return '<details><summary>导出已发布官网</summary>'+prSection('文件与范围','点击面包屑右侧导出，下载'+red('一份独立官网 HTML')+'。包含全部模块，不受当前分页和筛选影响。')+fieldNotes({'内容键':'按模块和记录编号定位，未修改项使用内置官网数据。','发布值':'每项写入已审批版本、展示顺序及引用图片。已下架项为空。','生效区间':'写入起止时间和生效前版本，按打开时间判断。'+red('含已审批的定时内容')+'，分享前核对。','金额':'沿用商品快照，按规格和租期展示，不合并求和。','排除项':'不导出未提交修改、后台账号、客资、订单和版本日志。读取失败时检查官网版本并重试。'})+'</details>'}
function extraPage(k){
 const other={
 home:{'已发布内容':'当前已生效的配置条数，点击进入审核发布列表。','待审核':'统计已提交且未处理的记录。可从待办查看详情。','待生效':'审批通过且未到开始时间的条数。','待跟进客资':'当前浏览器未处理的体验咨询。','常用功能':'进入对应业务模块，最近操作按时间倒序显示。'},
 team:{'成员名称':'最多 18 字，去除首尾空格后不可为空或重复。','角色':'管理员、官网运营、品宣编辑、审核员、招商运营或客服。单选，保存后按角色刷新可用操作。','权限范围':'管理员维护体验成员。'+red('仅作权限演示')+'，正式登录和授权机制待确认。'},
 log:{'操作时间':'记录提交时间，按最近操作倒序，保留 250 条。','操作人':'本次操作选中的体验成员。','动作':'保存、审核、发布或下架等操作类型。','内容':'操作对象名称，供核查变更。'},
 stats:{'页面':'当前浏览器访问过的官网路径，不含后台预览。','浏览次数':'按路径累计访问次数，按次数降序展示。合计为各路径求和，非独立访客数。','体验询盘':'按本机询盘记录条数累计，不代表正式业务数据。'},
 media:{'图片':'支持 JPG、PNG 和 WebP，单张不超过 5 MB。上传后按比例压缩，失败时提示重新上传。','名称':'源文件名，选取后在编辑区预览。','删除':'被配置或版本引用的素材无法删除。确认删除后从素材库移除。'}}
 return fieldNotes(other[k]||{'日期':'官网表单提交日期。开启客资演示后使用测试信息填写。','类型 / 来源':'区分租赁和招商，展示提交来源路径。','电话':'测试联系电话，可按号码片段搜索。','需求':'租赁品类、方案与备注，招商显示入驻意向。','负责人':'从体验成员单选，未指派显示未分配。','进度':'待跟进、跟进中或已完成。查询可组合负责人、电话、需求和状态。','本次跟进':'必填，最多 200 字。保存后更新负责人、进度并追加历史。'+red('仅限体验数据')+'。'})
}
function reviewText(title='',cls=''){
 const modalView=!!title,editing=cls==='big',k=editing?working.k:cur,d=editing?working.data:null
 let body=''
 if(cls==='picker')body=pickerSpec()
 else if(modalView&&!editing){
 const desc={'通过并发布':'确认后写入审批版本，生效时间到达后官网刷新。旧版本进入历史。','退回修改':'填写退回原因后确认，未填写会提示补充。原版仍在线，编辑人可修改后重提。','确认下架':'确认后停止展示，受保护的末项不能下架。历史版本可恢复并重新送审。','放弃修改':'清除本次暂存内容，保留已发布版本。尚未发布且无历史的新记录将移除。','删除素材':'确认后移除未被使用的素材。'}
 body=title==='客资跟进'?extraPage('follow'):title.includes('成员')||title.includes('账号')?extraPage('team'):title.startsWith('历史版本')?prSection('版本记录','每项保留'+red('最近 10 个旧版本')+'。按替换时间倒序查看操作人、时间和内容。恢复后生成待提交版本，'+red('重新审核后生效')+'。'):prSection('确认操作',red(desc[title]||title),'取消或关闭返回原操作，不更改数据。')
 }else if(k==='review'||modules[k]){
 body=prSection('入口与结果',focusHelp[k]||'汇总各模块记录。筛选待审核后打开预览，确认内容和生效时间。')
 if(k==='guide')body+=guideSpec(d)
 if(k==='pick')body+=prSection('选品校验','商品 ID、店铺、品类及价格在弹窗核对。'+red('未选商品不能送审')+'。实时库存和上架状态待确认。')
 if(!editing)body+=listSpec()
 if(modules[k])body+=moduleFields(k,d)
 body+=prSection('预览与发布','电脑和手机预览只展示当前修改。必填缺失或格式错误时按提示修正。暂存不影响官网，'+red('提交后由管理员或审核员发布')+'。可撤回或附意见退回。','已发布记录被替换时保留历史版本。公开预览仅在同一浏览器内联动，正式多人权限与发布接口待确认。')
 }else body=prSection('业务说明')+extraPage(k)
 if(!modalView)body+=exportSpec()
 body+=prSection('原型操作','红色「本次新增」标明新入口或新弹窗，橙色「本次调整」标明已有功能变动。标记仅供评审。',modalView?'关闭后返回上一步。顶部可隐藏或展开说明。':'在左侧切换体验角色。拖动分隔条或用方向键调宽度，双击或按 0 恢复。窄屏说明位于正文下方。')
 return '<div class="prdTop"><b>需求说明 · PRD</b><button type="button" data-review="fold">收起</button></div><div class="prdBody"><div class="context">'+esc(modalView?'弹窗说明':(groups[group]?.[0]||'官网运营')+' / '+roles[role])+'</div><h2>'+esc(title||names[k])+'</h2>'+body+'</div>'
}
function pageReview(){
 const head=$('#page h2')
 if(head&&['pick','guide'].includes(cur))head.insertAdjacentHTML('beforeend',marker(true))
 const doc=$('#pageNotes'),offset=doc.dataset.page===cur?doc.scrollTop:0
 doc.dataset.page=cur;doc.innerHTML=reviewText();doc.scrollTop=offset
 $('#crumb').insertAdjacentHTML('beforeend','<button id="openNotes" data-review="open" class="plain">展开 PRD</button>')
}
function modalReview(el,title,cls){
 el.classList.add('reviewed')
 const card=document.createElement('div');card.className='reviewCard';card.append(...el.childNodes);el.append(card)
 if(cls==='picker')card.querySelector('h2').insertAdjacentHTML('beforeend',marker(false))
 const toggle=document.createElement('button');toggle.type='button';toggle.className='reviewToggle';toggle.dataset.review='fold';toggle.textContent='收起说明'
 card.querySelector('.popHead button').before(toggle)
 el.insertAdjacentHTML('beforeend','<section class="modal-context-prd">'+reviewText(title,cls)+'</section>')
 el.scrollTop=0
}
const split=$('#splitPRD')
function sizeNotes(n){
 const limit=Math.max(280,Math.min(630,innerWidth-720))
 const w=Math.round(Math.max(280,Math.min(n||innerWidth*.24,limit)))
 document.body.style.setProperty('--notes',w+'px')
 split.setAttribute('aria-valuenow',w);split.setAttribute('aria-valuemax',limit)
}
function setNotes(n){localStorage.setItem(K+'.width',n);sizeNotes(n)}
function restoreNotes(){sizeNotes(+localStorage.getItem(K+'.width'))}
restoreNotes();window.addEventListener('resize',restoreNotes)
split.onpointerdown=e=>{split.setPointerCapture(e.pointerId);document.body.classList.add('resizing')}
split.onpointermove=e=>{if(split.hasPointerCapture(e.pointerId))setNotes(innerWidth-e.clientX)}
split.onlostpointercapture=()=>document.body.classList.remove('resizing')
split.ondblclick=()=>setNotes(0)
split.onkeydown=e=>{if(['ArrowLeft','ArrowRight','0','Home'].includes(e.key)){e.preventDefault();setNotes(e.key.startsWith('Arrow')?+split.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?16:-16):0)}}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-review]');if(!b)return
 const dlg=b.closest('dialog')
 if(dlg){const hide=dlg.classList.toggle('prdOff');dlg.querySelector('.reviewToggle').textContent=hide?'展开说明':'收起说明'}
 else{document.body.classList.toggle('fold',b.dataset.review==='fold');if(innerWidth<=1000)(b.dataset.review==='open'?$('#pageNotes'):$('#crumb')).scrollIntoView()}
})
