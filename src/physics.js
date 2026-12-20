// Гравитация — работай внутри этой функции-обёртки.
(() => {
  const GRAVITY = 900;
  const FLOOR_Y = 360;

  hooks.physics = dt => {
    const player = S.objects.find(o => o.type === 'player');
    if (!player) return;

    player.vy += GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    if (player.y + player.h >= FLOOR_Y) {
      player.y = FLOOR_Y - player.h;
      player.vy = 0;
      player.grounded = true;
    } else {
      player.grounded = false;
    }
  };
})();
