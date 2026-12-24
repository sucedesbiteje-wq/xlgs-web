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
const form=document.querySelector('form')
if(form){
 const params=new URLSearchParams(location.search)
 for(const select of form.querySelectorAll('select')){
  const n=Number(params.get(select.name))
  if(select.options[n])select.selectedIndex=n
 }
 const result=document.querySelector('#result'),message=result.querySelector('textarea'),statusText=result.querySelector('p')
 form.oninput=()=>result.hidden=true
 form.onsubmit=e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(form))
  message.value='您好，我是'+d.company+'的'+d.who+'。\n意向服务　'+d.service+'\n需求场景　'+d.scene+'\n'+d.issue
  result.hidden=false
  statusText.textContent=''
  message.focus()
 }
 result.querySelector('button').onclick=async()=>{
  try{await navigator.clipboard.writeText(message.value);statusText.textContent='已复制，可粘贴给顾问。'}
  catch{message.select();statusText.textContent='请手动复制选中的内容。'}
 }
}
const filters=document.querySelectorAll('.filters button')
const cards=[...document.querySelectorAll('.archive article')]
filters.forEach((btn,i)=>btn.onclick=()=>{
 if(btn.getAttribute('aria-pressed')==='true') return
 filters.forEach(b=>b.setAttribute('aria-pressed',b===btn))
 cards.forEach(card=>card.hidden=!!i&&card.dataset.cat!==btn.textContent)
 const library=btn.closest('.library')
 if(library.getBoundingClientRect().top<0)library.scrollIntoView({block:'start'})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const panel=library.querySelector('.archive')
  if(panel.getAnimations)panel.getAnimations().forEach(animation=>animation.cancel())
  if(panel.animate)panel.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:215,easing:'ease-out'})
 }
 document.querySelector('output').textContent=cards.filter(c=>!c.hidden).length+(btn.closest('.topic')?' 个问题':' 篇')
})
const target=cards.find(c=>'#'+c.id===location.hash)
if(target?.querySelector('details')) target.querySelector('details').open=true
if(form){
 const title=["达人建联与寄样管理", "跨境家居的多平台业务管理", "智能家居出海与库存管理", "广州外贸服装 OEM 全流程管理", "国际物流与海运业务管理", "外贸销售与采购一体化", "美妆电商设计与新品开发", "电商 AI 视觉内容生产", "商务 BD、达人合作与千川投流", "外贸刀具跨境电商管理", "新媒体种草内容与投流管理", "亚马逊电商财务与目标管理", "新品开发与项目进度管理", "员工绩效考核与合同管理"][Number(new URLSearchParams(location.search).get('case'))-1]
 if(title&&!form.elements.issue.value)form.elements.issue.value='想了解「'+title+'」的做法。我们目前的情况是'
}
if(form){
 const questions=["销量涨了，利润为什么反而降了？", "货已经装柜，算不算在途？", "一件样衣改了版，谁还在用旧表？", "客户催报价，成本还要等几个人核对？", "订单转到下一部门，谁来接手？", "周会上，为什么各部门的数字对不上？", "样品寄出后，谁负责跟进签收、返样和内容发布？", "亚马逊和沃尔玛同时上新，采购、仓储和财务如何同步？", "供应商还有货，海外仓却快缺货了，应该先看哪组数据？", "样衣确认后，跟单人员怎样追踪大货交期？", "从询价到海外派送，货代团队怎样找到卡住的环节？", "一笔出口销售，怎样对上采购单和合同收款节点？", "新品进度怎么看，主图上线后又怎样评估效果？", "同一款商品要适配多个平台，图片和视频怎样批量制作？", "达人收到样品后，商务和投手怎样接力跟进？", "刀身钢材、手柄、包装都不同，怎样让报价和打样对得上？", "哪篇种草内容值得再投一次？", "一笔样品费怎样从采购申请追到银行流水？", "样品改了几轮，最终依据哪一版投产？", "店长、客服、仓库如何按各自岗位考核并反馈异议？"]
 const problem=questions[Number(new URLSearchParams(location.search).get('problem'))-1]
 if(problem&&!form.elements.issue.value) form.elements.issue.value=problem+'\n'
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
 if(form.elements.service.value==='合作洽谈'){
  document.querySelector('.lead h1').textContent='聊聊你想开展的合作'
  form.elements.issue.placeholder='请介绍你的专长、合作方向和希望一起做的项目。'
 }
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
