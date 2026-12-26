;(() => {
const survey=document.getElementById('survey')
if(survey){
 const params=new URLSearchParams(location.search)
 const pick=(list,key)=>{
  const id=params.get(key)
  return /^[1-9][0-9]*$/.test(id)?list[Number(id)-1]||'':''
 }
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
const cardDialog=document.querySelector('.connect dialog')
if(cardDialog){
 document.querySelectorAll('.qr,.zoom').forEach(link=>link.addEventListener('click',event=>{
  if(typeof cardDialog.showModal!=='function'||event.metaKey||event.ctrlKey||event.shiftKey)return
  cardDialog.showModal()
  event.preventDefault()
 }))
 cardDialog.querySelector('button').onclick=()=>cardDialog.close()
 cardDialog.onclick=e=>{if(e.target===cardDialog)cardDialog.close()}

}
})()
