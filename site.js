;(() => {
  const menu = document.querySelector('.menu')
  const nav = document.getElementById('nav')
  const bar = menu && menu.closest('header')
  if (!bar || !nav) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = matchMedia('(min-width:851px)')
  const dimmer = document.createElement('div')
  dimmer.className = 'dimmer'
  dimmer.setAttribute('aria-hidden','true')
  bar.after(dimmer)

  function toggle(open) {
    nav.classList.toggle('open', open)
    bar.classList.toggle('expanded', open)
    menu.setAttribute('aria-expanded',String(open))
    menu.textContent = open ? '关闭菜单' : '菜单'
  }
  nav.querySelectorAll('a').forEach((link,i)=>link.style.setProperty('--order',i))
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')))
  dimmer.addEventListener('click',()=>toggle(false))
  nav.addEventListener('click',e=>{
    const link = e.target.closest('a')
    if (!link || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    toggle(false)
    if (link.href === location.href) {
      e.preventDefault()
      window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'})
    }
  })
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {
      toggle(false)
      menu.focus()
    }
  })
  document.addEventListener('focusin',e=>{
    if (!bar.contains(e.target) && nav.classList.contains('open')) toggle(false)
  })
  if (desktop.addEventListener) desktop.addEventListener('change',()=>toggle(false))
  else if (desktop.addListener) desktop.addListener(()=>toggle(false))
  window.addEventListener('pagehide',()=>toggle(false))
  bar.classList.add('interactive')

  // One passive scroll listener and at most one update per painted frame.
  let hero, photo, request=0, last=-1
  function paint() {
    request=0
    const y=Math.max(0,window.scrollY)
    const height=hero && !reduced.matches ? hero.offsetHeight : 0
    const progress=height ? Math.min(1,y/height) : 0
    bar.classList.toggle('scrolled',y>2)
    if (!photo || last===progress) return
    last=progress
    photo.style.setProperty('--lift',(progress*5).toFixed(2)+'%')
    photo.style.setProperty('--zoom',(1+progress*.13).toFixed(3))
  }
  function update() {
    if (!request) request=requestAnimationFrame(paint)
  }
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  window.addEventListener('pageshow',update)

  function init() {
    hero=document.querySelector('.hero')
    photo=document.querySelector('.gallery')
    update()
    if(!window.IntersectionObserver || !Element.prototype.animate) return
    const easing='cubic-bezier(.16,.82,.22,1)'
    const active=new Set()
    const observer=new IntersectionObserver(entries=>{
      let order=0
      for(const {target,isIntersecting,boundingClientRect} of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (reduced.matches || boundingClientRect.top<64 || target.matches(':target') || target.contains(document.activeElement)) continue
        const animation=target.animate(
          [{opacity:.1,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
          {easing,duration:750,delay:Math.min(order++,4)*45,fill:'backwards'})
        active.add(animation)
        animation.onfinish=animation.oncancel=()=>active.delete(animation)
      }
    },{rootMargin:'0px 0px 24px 0px'})
    for (const el of document.querySelectorAll('.explore>h2,.directory a,.service,.stages article,.roles>div,.team>h2,.profile,.partnership,.inquiry,.connect,.partner .services>div,.partner .faq')) {
      if (el.getBoundingClientRect().top>=innerHeight*.88) observer.observe(el)
    }
    if (reduced.addEventListener) reduced.addEventListener('change',()=>{
      update()
      if (reduced.matches) active.forEach(a=>a.cancel())
    })
    window.addEventListener('pagehide',()=>active.forEach(a=>a.cancel()))
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true})
  else init()
})()
