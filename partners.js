// 在数组内按以下格式添加公开资料，每行一位伙伴。logo 和 url 可省略。
// {name:"个人或机构名称", role:"合作方向", intro:"参与的业务和分工", logo:"partner-logo.png", url:"https://example.com"},
window.partners = [
]

;(() => {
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
})()
