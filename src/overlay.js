// Мышь и сцена — работай внутри этой функции-обёртки.
(() => {
  const canvas = document.querySelector('canvas')
  const onCanvas = (type, fn) => canvas.addEventListener(type, fn)
  let dragId = null
  let dragOffX = 0
  let dragOffY = 0
  let scene = S.objects

  const pick = (px, py) => {
    for (let i = scene.length - 1; i >= 0; i--) {
      const o = scene[i]
      if (px >= o.x && px <= o.x + o.w && py >= o.y && py <= o.y + o.h) return o
    }
    return null
  }

  onCanvas('pointerdown', (e) => {
    if (S.playing) return
    const r = canvas.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top
    const target = pick(px, py)
    if (target) {
      S.selected = target.id
      dragId = target.id
      dragOffX = px - target.x
      dragOffY = py - target.y
      canvas.setPointerCapture(e.pointerId)
      refresh()
    }
  })

  onCanvas('pointermove', (e) => {
    if (S.playing || dragId === null) return
    const o = scene.find((s) => s.id === dragId)
    if (!o) return
    const r = canvas.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top
    o.x = Math.max(0, Math.min(640 - o.w, px - dragOffX))
    o.y = Math.max(0, Math.min(360 - o.h, py - dragOffY))
  })

  const endDrag = (e) => {
    if (dragId === null) return
    dragId = null
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
  }

  onCanvas('pointerup', endDrag)
  onCanvas('pointercancel', endDrag)

  hooks.overlay = (ctx) => {
    ctx.save()
    if (selected()) {
      const o = selected()
      ctx.strokeStyle = '#ff5555'
      ctx.lineWidth = 2
      ctx.strokeRect(o.x - 1, o.y - 1, o.w + 2, o.h + 2)
    }
    ctx.restore()
  }
})();