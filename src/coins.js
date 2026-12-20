// Монетки и победа — работай внутри этой функции-обёртки.
(() => {
  hooks.coins = dt => {
    if (!S.playing) return
    const hero = selected()
    if (!hero) return
    const toRemove = []
    let coinsLeft = 0
    for (const o of S.objects) {
      if (o.type !== 'coin') continue
      coinsLeft++
      if (hero.x < o.x + o.w && hero.x + hero.w > o.x &&
          hero.y < o.y + o.h && hero.y + hero.h > o.y) {
        toRemove.push(o)
        S.score++
      }
    }
    for (const c of toRemove) {
      S.objects = S.objects.filter(o => o !== c)
    }
    coinsLeft -= toRemove.length
    let hud = 'Счёт: ' + S.score + ' · Монет: ' + coinsLeft
    if (coinsLeft === 0 && S.score > 0) hud += ' · Победа!'
    $('hud').textContent = hud
  }
})();