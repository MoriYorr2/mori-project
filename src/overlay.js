// Мышь и сцена — работай внутри этой функции-обёртки.
(() => {
  const canvas = document.querySelector('canvas')
  const onCanvas = (type, fn) => canvas.addEventListener(type, fn)
  let dragId = null
  let dragOffX = 0
  let dragOffY = 0

  const toScene = e => {
    const r = canvas.getBoundingClientRect()
    return {
      x: (e.clientX - r.left) * 640 / r.width,
      y: (e.clientY - r.top) * 360 / r.height
    }
  }

  const pick = (px, py) => {
    for (let i = S.objects.length - 1; i >= 0; i--) {
      const o = S.objects[i]
      if (px >= o.x && px <= o.x + o.w && py >= o.y && py <= o.y + o.h) return o
    }
    return null
  }

  onCanvas('pointerdown', (e) => {
    if (S.playing) return
    const p = toScene(e)
    const target = pick(p.x, p.y)
    if (target) {
      S.selected = target.id
      dragId = target.id
      dragOffX = p.x - target.x
      dragOffY = p.y - target.y
      canvas.setPointerCapture(e.pointerId)
      refresh()
    }
  })

  onCanvas('pointermove', (e) => {
    if (S.playing) return
    if (dragId === null) {
      const p = toScene(e)
      canvas.style.cursor = pick(p.x, p.y) ? 'grab' : 'default'
      return
    }
    const o = S.objects.find((s) => s.id === dragId)
    if (!o) return
    const p = toScene(e)
    o.x = Math.max(0, Math.min(640 - o.w, p.x - dragOffX))
    o.y = Math.max(0, Math.min(360 - o.h, p.y - dragOffY))
    hooks.inspector?.($('inspector'))
  })

  const endDrag = (e) => {
    if (dragId === null) return
    dragId = null
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    refresh()
  }

  onCanvas('pointerup', endDrag)
  onCanvas('pointercancel', endDrag)

  hooks.overlay = (ctx) => {
    ctx.save()
    if (selected()) {
      const o = selected()
      ctx.strokeStyle = '#ffd166'
      ctx.lineWidth = 2
      ctx.lineJoin = 'round'
      ctx.shadowColor = 'rgba(255, 209, 102, 0.55)'
      ctx.shadowBlur = 10
      ctx.strokeRect(o.x - 2, o.y - 2, o.w + 4, o.h + 4)
    }
    ctx.restore()
  }
})();
