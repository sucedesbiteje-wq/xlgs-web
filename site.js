;(() => {
const menu=document.querySelector('.menu'),nav=document.querySelector('nav')
function toggle(open){
 if(nav.classList.contains('open')===open)return
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'关闭':'菜单'
}
if (!menu || !nav) return
menu.closest('header').classList.add('interactive')
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{
 if(nav.classList.contains('open')&&!e.target.closest('header'))toggle(false)
})
window.addEventListener('pageshow',()=>toggle(false))
window.addEventListener('pagehide',()=>toggle(false))
// One moving rule. Keep the links as native document navigation.
{
 const wide=matchMedia('(min-width:851px)')
 const active=nav.querySelector('[aria-current]')
 const links=[...nav.querySelectorAll('a')]
 links.forEach((el,i)=>el.style.setProperty('--order',i))
 function point(link){
  if(!wide.matches||!link)return
  const rect=link.getBoundingClientRect()
  nav.style.setProperty('--offset',(rect.left-nav.getBoundingClientRect().left)+'px')
  nav.style.setProperty('--span',rect.width+'px')
  nav.classList.add('tracked')
 }
 function resetRule(){
  point(links.includes(document.activeElement)?document.activeElement:active)
 }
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
 const changeLayout=()=>{toggle(false);resetRule()}
 if(wide.addEventListener)wide.addEventListener('change',changeLayout)
 else if(wide.addListener)wide.addListener(changeLayout)
 if(window.ResizeObserver)new ResizeObserver(resetRule).observe(nav)
 else window.addEventListener('resize',resetRule)
 window.addEventListener('pageshow',resetRule)
 resetRule()
}
})()
