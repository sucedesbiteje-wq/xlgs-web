;(() => {
  const gallery = document.querySelector('.gallery')
  if (!gallery) return
  const frames = [...gallery.querySelectorAll('.frame')]
  const tabs = [...gallery.querySelectorAll('.ticks button')]
  const reel = gallery.querySelector('.reel')
  const toggle = gallery.querySelector('[data-toggle]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const period = 7500
  let active = 0, requested = 0, timer, sequence = 0
  let paused = reduced.matches || Boolean(navigator.connection && navigator.connection.saveData)
  let visible = true
  const images = frames.map(frame => frame.querySelector('img'))
  const loads = []
  const next = i => (i + frames.length) % frames.length

  // Fetch the next photo after the current one is usable, keeping the cover visible on slow connections.
  function load(i) {
    if (loads[i]) return loads[i]
    const image = images[i]
    loads[i] = new Promise(resolve => {
      const done = () => resolve(image.naturalWidth > 0)
      image.onload = image.onerror = done
      if (!image.hasAttribute('src')) {
        const source = frames[i].querySelector('source')
        source.srcset = source.dataset.srcset
        image.src = image.dataset.src
      }
      if (image.complete) done()
    })
    return loads[i]
  }

  function schedule() {
    clearTimeout(timer)
    gallery.classList.remove('playing')
    gallery.classList.toggle('paused', paused)
    toggle.setAttribute('aria-label', paused ? '播放轮播' : '暂停轮播')
    if (drag || paused || document.hidden || !visible || reel.hidden) return
    void reel.offsetWidth
    gallery.classList.add('playing')
    timer = setTimeout(() => show(active + 1), period)
    load(next(active + 1))
  }

  async function show(index, manual = false, direction = 1) {
    const token = ++sequence
    clearTimeout(timer)
    if (manual) {
      paused = true
      schedule()
    }
    for (let attempt = 0; attempt < frames.length; attempt++) {
      const target = next(index + attempt * direction)
      requested = target
      const ready = await load(target)
      if (token !== sequence) return
      if (!ready) continue
      const prior = active
      if (target !== prior) gallery.classList.add('switched')
      active = target
      frames.forEach((frame, i) => {
        frame.classList.toggle('previous', i === prior && prior !== active)
        frame.classList.toggle('current', i === active)
        frame.setAttribute('aria-hidden', String(i !== active))
        if (i === active) tabs[i].setAttribute('aria-current', 'true')
        else tabs[i].removeAttribute('aria-current')
      })
      gallery.querySelector('.count').textContent = String(active + 1).padStart(2, '0')
      if (manual) gallery.querySelector('.announcement').textContent = tabs[active].getAttribute('aria-label')
      reel.hidden = false
      schedule()
      return
    }
    reel.hidden = true
  }

  function move(step) { show(requested + step, true, step) }
  tabs.forEach((button, i) => button.addEventListener('click', () => show(i, true)))
  gallery.querySelector('[data-next]').addEventListener('click', () => move(1))
  gallery.querySelector('[data-prev]').addEventListener('click', () => move(-1))
  toggle.addEventListener('click', () => {
    if (!paused) { sequence++; requested = active }
    paused = !paused
    schedule()
  })
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  })
  // Follow the finger by blending the two photographs, without moving the layout.
  let drag
  function finishDrag(commit=false) {
    if (!drag) return
    const {step,amount,preview} = drag
    drag = null
    if (preview) {
      preview.style.removeProperty('opacity')
      preview.style.removeProperty('z-index')
      if (commit) {
        gallery.style.setProperty('--blend',String(amount))
      } else if (!reduced.matches && preview.animate) {
        preview.animate([{opacity:amount,zIndex:2},{opacity:0,zIndex:2}],
          {duration:300,easing:'ease-out'})
      }
    }
    if(commit) move(step)
    else schedule()
  }
  gallery.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('button') || reel.hidden)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,step:0,amount:0}
    gallery.setPointerCapture(e.pointerId)
    clearTimeout(timer)
  })
  gallery.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.step && (Math.abs(dx)<5 || Math.abs(dx)<1.4*Math.abs(dy)))return
    if(!drag.step){sequence++;requested=active}
    const step=dx<0?1:-1
    const index=next(active+step)
    if(drag.step!==step){
      if(drag.preview)drag.preview.removeAttribute('style')
      drag.preview=null
      drag.step=step
      load(index)
    }
    drag.amount=Math.min(1,Math.abs(dx)/gallery.clientWidth)
    if(reduced.matches||!images[index].naturalWidth)return
    drag.preview=frames[index]
    drag.preview.classList.remove('previous')
    drag.preview.style.zIndex=2
    drag.preview.style.opacity=drag.amount
  })
  gallery.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    finishDrag(drag.step!==0 && Math.abs(e.clientX-drag.x)>Math.min(48,gallery.clientWidth*.12))
  })
  for(const event of ['pointercancel','lostpointercapture']){
    gallery.addEventListener(event,e=>{if(drag && drag.id===e.pointerId)finishDrag()})
  }
  gallery.addEventListener('animationend',e=>{
    if(e.animationName==='dissolve')gallery.style.removeProperty('--blend')
  })
  document.addEventListener('visibilitychange', schedule)
  window.addEventListener('pagehide', () => clearTimeout(timer))
  window.addEventListener('pageshow', schedule)
  if (reduced.addEventListener) reduced.addEventListener('change', e => {
    if (e.matches) { paused = true; schedule() }
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    }).observe(gallery)
  }
  gallery.style.setProperty('--period', period + 'ms')
  show(0)
})()
