// Свойства — работай внутри этой функции-обёртки.
(() => {
  hooks.inspector = (root) => {
    root.textContent = ''
    const addBtn = document.createElement('button')
    addBtn.textContent = 'Добавить объект'
    addBtn.onclick = () => {
      if (S.playing) return
      const n = S.objects.length + 1
      const obj = box('Obj' + n, 'player', 60 + n * 10, 60 + n * 10, 30, 30, '#a5efcf')
      S.objects.push(obj)
      S.selected = obj.id
      refresh()
    }
    root.appendChild(addBtn)
    const obj = selected()
    if (!obj) {
      const msg = document.createElement('p')
      msg.textContent = 'Ничего не выбрано.'
      root.appendChild(msg)
      return
    }
    const show = (label, value) => {
      const p = document.createElement('p')
      p.textContent = label + ': ' + value
      root.appendChild(p)
    }
    show('Имя', obj.name)
    show('X', obj.x)
    show('Y', obj.y)
  }
})();