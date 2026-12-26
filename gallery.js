;(() => {
  const gallery = document.querySelector('.gallery')
  if (!gallery) return
  const frames = [...gallery.querySelectorAll('.frame')]
  const tabs = [...gallery.querySelectorAll('.ticks button')]
  const reel = gallery.querySelector('.reel')
  const toggle = gallery.querySelector('[data-toggle]')
  const retry = gallery.querySelector('.retry')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const period = 7500
  let active = 0, requested = 0, timer, sequence = 0
  let paused = reduced.matches || Boolean(navigator.connection && navigator.connection.saveData)
  let visible = true
  const images = frames.map(frame => frame.querySelector('img'))
  const pending = new Map()
  const next = i => (i + frames.length) % frames.length
  const cached = image => image.complete && image.naturalWidth > 0

  // Only share in-flight work. A failed request must be retryable on the next visit.
  function load(i) {
    const image = images[i]
    if (cached(image)) return Promise.resolve(true)
    if (pending.has(i)) return pending.get(i)
    const source = frames[i].querySelector('source')
    const request = new Promise(resolve => {
      const done = () => {
        clearTimeout(timeout)
        image.removeEventListener('load', done)
        image.removeEventListener('error', done)
        resolve(cached(image))
      }
      const timeout = setTimeout(done, 8500)
      image.addEventListener('load', done)
      image.addEventListener('error', done)
      if (!image.hasAttribute('src')) {
        if (source && source.dataset.srcset) source.srcset = source.dataset.srcset
        image.src = image.dataset.src
      } else if (image.complete) {
        // Reassign the same URL so the browser retries the current picture candidate.
        image.src = image.getAttribute('src')
      }
      if (cached(image)) done()
    }).then(ready => {
      pending.delete(i)
      return ready
    })
    pending.set(i, request)
    return request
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
    if (!retry.hidden) {
      retry.disabled = true
      retry.textContent = '正在加载…'
    }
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
      gallery.classList.remove('unavailable')
      retry.hidden = true
      reel.hidden = false
      schedule()
      return
    }
    requested = active
    gallery.classList.remove('playing')
    gallery.classList.add('unavailable')
    retry.textContent = '重新加载图片'
    retry.disabled = false
    retry.hidden = false
    reel.hidden = true
    if (!document.hidden && visible && navigator.onLine !== false) {
      timer = setTimeout(() => show(active), 30000)
    }
  }

  retry.addEventListener('click', () => show(active))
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
    if (gallery.setPointerCapture) gallery.setPointerCapture(e.pointerId)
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
  function resume() {
    if (document.hidden || !visible) {
      clearTimeout(timer)
      gallery.classList.remove('playing')
      return
    }
    if (reel.hidden || !cached(images[active])) show(active)
    else schedule()
  }
  window.addEventListener('online', resume)
  document.addEventListener('visibilitychange', resume)
  window.addEventListener('pagehide', () => {
    sequence++
    requested = active
    if (drag) finishDrag()
    clearTimeout(timer)
  })
  window.addEventListener('pageshow', e => { if (e.persisted) resume() })
  if (reduced.addEventListener) reduced.addEventListener('change', e => {
    if (e.matches) { paused = true; schedule() }
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return
      visible = entry.isIntersecting
      resume()
    }).observe(gallery)
  }
  gallery.style.setProperty('--period', period + 'ms')
  images.forEach((image,i) => {
    image.addEventListener('load', () => {
      if (reel.hidden && !pending.size && !document.hidden && visible) show(i)
    })
  })
  show(0)
})()
