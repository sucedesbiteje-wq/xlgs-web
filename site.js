const menu=document.querySelector('.menu'),nav=document.querySelector('nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'关闭':'菜单'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
window.addEventListener('pagehide',()=>toggle(false))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
for(const selector of ['nav a','.directory a','.subjects button']){
 document.querySelectorAll(selector).forEach((el,i)=>el.style.setProperty('--order',i))
}
const rail=document.querySelector('.subjects')
if(rail){
 const library=rail.closest('.library'), filters=rail.parentElement
 const expand=filters.querySelector('.expand-index')
 const buttons=[...rail.querySelectorAll('button')]
 const articles=[...library.querySelectorAll('article')]
 const output=filters.querySelector('output')
 const mobile=matchMedia('(max-width:850px)')
 const marker=rail.querySelector('i')
 function edgeFade(){
  rail.classList.toggle('fade-start',rail.scrollLeft>2)
  rail.classList.toggle('fade-end',rail.scrollWidth-rail.clientWidth-rail.scrollLeft>2)
 }
 rail.addEventListener('scroll',edgeFade,{passive:true})
 let current=buttons[0]
 let animations=[]
 function position(scroll=false){
  if(filters.classList.contains('expanded')) return
  const horizontal=mobile.matches
  const extent=horizontal?current.offsetWidth:current.offsetHeight-24
  const start=horizontal?current.offsetLeft:current.offsetTop+12
  marker.style.setProperty('--extent',extent+'px')
  marker.style.setProperty('--pos',start+'px')
  edgeFade()
  if(horizontal&&scroll){
   const left=start-(rail.clientWidth-extent)/2
   if(rail.scrollTo)rail.scrollTo({left,behavior:motion.matches?'auto':'smooth'})
   else rail.scrollLeft=left
  }
 }
 function disclosure(open){
  filters.classList.toggle('expanded',open)
  expand.setAttribute('aria-expanded',String(open))
  expand.textContent=open?'收起分类':'展开分类'
  if(!open)position(true)
 }
 function layoutIndex(){
  rail.classList.remove('ready')
  expand.hidden=!mobile.matches
  disclosure(false)
  requestAnimationFrame(()=>rail.classList.add('ready'))
 }
 expand.onclick=()=>disclosure(!filters.classList.contains('expanded'))
 filters.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&filters.classList.contains('expanded')){
   disclosure(false)
   expand.focus()
  }
 })
 function show(btn){
  const changed=current!==btn
  current=btn
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===btn)))
  disclosure(false)
  if(!changed)return
  animations.forEach(a=>a.cancel())
  animations=[]
  const visible=articles.filter(article=>{
   article.hidden=btn!==buttons[0]&&article.dataset.cat!==btn.textContent
   return !article.hidden
  })
  output.textContent=visible.length+(filters.classList.contains('topic')?' 个问题':' 篇')
  if(library.getBoundingClientRect().top<0)library.scrollIntoView({block:'start'})
  if(motion.matches||!marker.animate)return
  const axis=mobile.matches?'scaleX':'scaleY'
  animations.push(marker.animate([1,.95,1.06,1].map((v,i)=>({transformOrigin:'center',offset:[0,.15,.7,1][i],opacity:[.9,.75,1,1][i],transform:axis+'('+v+')'})),{duration:300,composite:'add',easing:'ease-out'}))
  animations.push(output.animate([{opacity:.25},{opacity:1}],{duration:300,delay:50,fill:'backwards'}))
  visible.slice(0,7).forEach((row,i)=>{
   animations.push(row.animate([
    {opacity:.38,transform:'translateY(8px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:750,delay:40*i,easing:'cubic-bezier(.16,.82,.22,1)',fill:'backwards'}))
  })
 }
 buttons.forEach((btn,i)=>{
  btn.onclick=()=>show(btn)
  btn.onkeydown=e=>{
   const key=e.key
   if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(key))return
   e.preventDefault()
   const step=key==='ArrowRight'||key==='ArrowDown'?1:-1
   const dest=key==='Home'?buttons[0]:key==='End'?buttons[buttons.length-1]:buttons[(i+step+buttons.length)%buttons.length]
   dest.focus({preventScroll:true})
   show(dest)
  }
 })
 const target=articles.find(c=>c.id&&'#'+c.id===location.hash)
 if(target&&target.querySelector('details'))target.querySelector('details').open=true
 if(mobile.addEventListener)mobile.addEventListener('change',layoutIndex)
 else mobile.addListener(layoutIndex)
 if(window.ResizeObserver)new ResizeObserver(()=>position()).observe(rail)
 else window.addEventListener('resize',()=>position())
 layoutIndex()
}
const survey=document.getElementById('survey')
if(survey){
 const params=new URLSearchParams(location.search)
 const pick=(list,key)=>list[Number(params.get(key))-1] || ''
 const problem=pick(["销量涨了，利润为什么反而降了？", "货已经装柜，算不算在途？", "一件样衣改了版，谁还在用旧表？", "客户催报价，成本还要等几个人核对？", "订单转到下一部门，谁来接手？", "周会上，为什么各部门的数字对不上？", "样品寄出后，谁负责跟进签收、返样和内容发布？", "亚马逊和沃尔玛同时上新，采购、仓储和财务如何同步？", "供应商还有货，海外仓却快缺货了，应该先看哪组数据？", "样衣确认后，跟单人员怎样追踪大货交期？", "从询价到海外派送，货代团队怎样找到卡住的环节？", "一笔出口销售，怎样对上采购单和合同收款节点？", "新品进度怎么看，主图上线后又怎样评估效果？", "同一款商品要适配多个平台，图片和视频怎样批量制作？", "达人收到样品后，商务和投手怎样接力跟进？", "刀身钢材、手柄、包装都不同，怎样让报价和打样对得上？", "哪篇种草内容值得再投一次？", "一笔样品费怎样从采购申请追到银行流水？", "样品改了几轮，最终依据哪一版投产？", "店长、客服、仓库如何按各自岗位考核并反馈异议？"],'problem')
 const project=pick(["达人建联与寄样管理", "跨境家居的多平台业务管理", "智能家居出海与库存管理", "广州外贸服装 OEM 全流程管理", "国际物流与海运业务管理", "外贸销售与采购一体化", "美妆电商设计与新品开发", "电商 AI 视觉内容生产", "商务 BD、达人合作与千川投流", "外贸刀具跨境电商管理", "新媒体种草内容与投流管理", "亚马逊电商财务与目标管理", "新品开发与项目进度管理", "员工绩效考核与合同管理"],'case')
 const partner=new Map([['mwdc','铭文鼎成'],['danyuan','丹元智能'],['duchi','渡赤 AI'],['wechat-article','渡赤 AI']]).get(params.get('partner'))
 const service=partner?'合作洽谈':pick(['AI 落地诊断','单场景 AI 落地','全公司 AI 落地','合作洽谈'],'service')
 const subject=problem||(project?'想了解「'+project+'」的做法。':partner?'想咨询与「'+partner+'」相关的合作。':'')
 const url=new URL(survey.href)
 if(subject)url.searchParams.set('prefill_业务需求',subject)
 if(service)url.searchParams.set('prefill_意向服务',service)
 survey.href=url.href.replace(/\+/g,'%20')
 if(subject||service){
  const note=document.getElementById('subject')
  note.textContent=subject||service
  note.hidden=false
 }
 if(service==='合作洽谈')document.querySelector('.lead h1').textContent='聊聊你想开展的合作'
}
for(const detail of document.querySelectorAll('details')){
 const label=detail.querySelector('summary')
 if(document.body.classList.contains('cases')){
  const update=()=>label.textContent=detail.open?'收起摘要':'查看摘要'
  detail.addEventListener('toggle',update)
  update()
 }
}

const cardDialog=document.querySelector('.connect dialog')
if(cardDialog){
 document.querySelectorAll('.qr,.zoom').forEach(button=>button.onclick=()=>{if(cardDialog.showModal) cardDialog.showModal()
 else location.href=cardDialog.querySelector('img').src})
 cardDialog.querySelector('button').onclick=()=>cardDialog.close()
 cardDialog.onclick=e=>{if(e.target===cardDialog)cardDialog.close()}

}
const network=document.querySelector('#network')
if(network){
 for(const person of window.partners||[]){
  if(!person.name)continue
  const block=document.createElement('div')
  if(person.logo){
   const img=document.createElement('img')
   img.src=person.logo
   img.alt=''
   block.append(img)
  }
  for(const [tag,value] of [['small',person.role],['h3',person.name],['p',person.intro]]){
   if(value){const el=document.createElement(tag);el.textContent=value;block.append(el)}
  }
  if(/^https?:\/\//i.test(person.url)){
   const link=document.createElement('a')
   link.href=person.url
   link.textContent='了解更多 ↗'
   block.append(link)
  }
  network.querySelector('.roles').append(block)
  network.hidden=false
 }
}

// One moving rule. Keep the links as native document navigation.
{
 const wide=matchMedia('(min-width:851px)')
 const active=nav.querySelector('[aria-current]')
 const links=[...nav.querySelectorAll('a')]
 function point(link){
  if(!wide.matches||!link)return
  const rect=link.getBoundingClientRect()
  nav.style.setProperty('--offset',(rect.left-nav.getBoundingClientRect().left)+'px')
  nav.style.setProperty('--span',rect.width+'px')
  nav.classList.add('tracked')
 }
 function resetRule(){point(nav.querySelector('a:focus-visible')||active)}
 for(const link of links){
  link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')point(link)})
  link.addEventListener('focus',()=>point(link))
  link.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   if(link.href===location.href&&link===active){
    e.preventDefault()
    toggle(false)
    window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
    resetRule()
   }
  })
 }
 nav.addEventListener('pointerleave',resetRule)
 nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))point(active)})
 if(wide.addEventListener)wide.addEventListener('change',()=>{toggle(false);resetRule()})
 if(window.ResizeObserver)new ResizeObserver(resetRule).observe(nav)
 window.addEventListener('pageshow',resetRule)
 resetRule()
}
