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
    if (S.playing) return
    S.objects.push(box(nextPlatformId(), 'platform', 10, 300, 60, 16, '#85e3b8'))
    refresh()
  }

  function removeObject(id) {
    if (S.playing) return
    S.objects = S.objects.filter(o => o.id !== id)
    if (S.selected === id) S.selected = 'Hero'
    refresh()
  }

  hooks.editor = root => {
    root.textContent = ''
    const list = document.createElement('div')
    list.className = 'obj-list'

    for (const o of S.objects) {
      const row = document.createElement('div')
      row.className = 'obj-row'

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'obj-btn' + (o.id === S.selected ? ' is-selected' : '')
      btn.dataset.type = o.type
      btn.textContent = o.name + ' · ' + o.type
      btn.disabled = S.playing
      btn.onclick = () => {
        if (S.playing) return
        S.selected = o.id
        refresh()
      }
      row.appendChild(btn)

      if (o.type !== 'player' && !S.playing && o.id !== 'Hero') {
        const del = document.createElement('button')
        del.type = 'button'
        del.className = 'obj-del'
        del.textContent = '✕'
        del.title = 'Удалить ' + o.name
        del.onclick = () => removeObject(o.id)
        row.appendChild(del)
      }

      list.appendChild(row)
    }

    root.appendChild(list)

    if (!S.playing) {
      const add = document.createElement('button')
      add.type = 'button'
      add.className = 'add-btn'
      add.textContent = '+ Добавить платформу'
      add.onclick = addPlatform
      root.appendChild(add)
    }

    if (S.objects.length === 0 && !S.playing) {
      const hint = document.createElement('div')
      hint.className = 'empty-hint'
      hint.textContent = 'Нет объектов.'
      root.appendChild(hint)
    }
  }
})();
