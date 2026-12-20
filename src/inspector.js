// Свойства — работай внутри этой функции-обёртки.
(() => {
  const fmt = v => typeof v === 'number'
    ? (Number.isInteger(v) ? String(v) : v.toFixed(1))
    : String(v)

  hooks.inspector = root => {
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
      msg.className = 'inspector-empty'
      msg.textContent = 'Ничего не выбрано.'
      root.appendChild(msg)
      return
    }

    const list = document.createElement('div')
    list.className = 'prop-list'

    const show = (label, value) => {
      const row = document.createElement('div')
      row.className = 'prop-row'
      const l = document.createElement('span')
      l.className = 'prop-label'
      l.textContent = label + ': '
      const v = document.createElement('strong')
      v.className = 'prop-value'
      v.textContent = fmt(value)
      row.appendChild(l)
      row.appendChild(v)
      list.appendChild(row)
    }

    show('Имя', obj.name)
    show('Тип', obj.type)
    show('X', obj.x)
    show('Y', obj.y)
    show('Ширина', obj.w)
    show('Высота', obj.h)
    show('Скорость X', obj.vx)
    show('Скорость Y', obj.vy)
    show('На опоре', obj.grounded ? 'да' : 'нет')

    root.appendChild(list)
  }
})();
