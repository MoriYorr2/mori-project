// Управление — работай внутри этой функции-обёртки.
(() => {
  let jumpLocked = false;

  hooks.control = dt => {
    const player = S.objects.find(o => o.type === 'player');
    if (!player) return;

    const left = S.keys.has('ArrowLeft');
    const right = S.keys.has('ArrowRight');
    player.vx = left === right ? 0 : left ? -180 : 180;

    if (!S.keys.has('Space')) {
      jumpLocked = false;
    } else if (player.grounded && !jumpLocked) {
      player.vy = -390;
      player.grounded = false;
      jumpLocked = true;
    }
  };
})();
