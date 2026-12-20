// Управление — работай внутри этой функции-обёртки.
(() => {
  const MAX_SPEED = 190;
  const ACCEL = 1800;
  const FRICTION = 2200;
  let jumpLocked = false;

  const moveToward = (value, target, delta) => {
    if (value < target) return Math.min(target, value + delta);
    if (value > target) return Math.max(target, value - delta);
    return target;
  };

  hooks.control = dt => {
    const player = S.objects.find(o => o.type === 'player');
    if (!player) return;

    const left = S.keys.has('ArrowLeft');
    const right = S.keys.has('ArrowRight');
    const dir = left === right ? 0 : left ? -1 : 1;

    if (dir !== 0) {
      player.vx = moveToward(player.vx, dir * MAX_SPEED, ACCEL * dt);
    } else {
      player.vx = moveToward(player.vx, 0, FRICTION * dt);
    }

    if (!S.keys.has('Space')) {
      jumpLocked = false;
    } else if (player.grounded && !jumpLocked) {
      player.vy = -390;
      player.grounded = false;
      jumpLocked = true;
    }
  };
})();
