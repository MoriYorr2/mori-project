// Список объектов — работай внутри этой функции-обёртки.
(() => {
  let platformCounter = 0

  function nextPlatformId() {
    let id
    do {
      platformCounter++
      id = 'platform' + platformCounter
    } while (S.objects.some(o => o.id === id))
    return id
  }

  function addPlatform() {
    S.objects.push(box(nextPlatformId(), 'platform', 10, 300, 60, 16, '#85e3b8'))
    refresh()
  }

  function removeObject(id) {
    S.objects = S.objects.filter(o => o.id !== id)
    if (S.selected === id) S.selected = 'Hero'
    refresh()
  }

  function rowFor(name) {
    const wrap = document.createElement('div')
    wrap.style.display = 'flex'
    wrap.style.alignItems = 'center'
    wrap.style.gap = '4px'
    const btn = document.createElement('button')
    btn.textContent = name
    btn.style.flex = '1'
    btn.style.minWidth = '0'
    btn.style.whiteSpace = 'nowrap'
    wrap.appendChild(btn)
    return { wrap, btn }
  }

  hooks.editor = root => {
    root.textContent = ''
    for (const o of S.objects) {
      const { wrap, btn } = rowFor(o.name + ' · ' + o.type)
      if (o.id === S.selected) { btn.style.outline = '2px solid #ffcb72'; btn.style.background = '#c9f5df' }
      btn.onclick = () => { if (S.playing) return; S.selected = o.id; refresh() }
      wrap.appendChild(btn)
      if (o.type !== 'player' && !S.playing && o.id !== 'Hero') {
        const del = document.createElement('button')
        del.textContent = '✕'
        del.title = 'Удалить ' + o.name
        del.onclick = () => { if (S.playing) return; removeObject(o.id) }
        wrap.appendChild(del)
      }
      root.appendChild(wrap)
    }
    if (!S.playing) {
      const add = document.createElement('button')
      add.textContent = '+ платформа'
      add.onclick = addPlatform
      root.appendChild(add)
    }
    if (S.objects.length === 0 && !S.playing) {
      const hint = document.createElement('div')
      hint.textContent = 'Нет объектов.'
      hint.style.color = '#abbbd7'
      root.appendChild(hint)
    }
  }
})()
