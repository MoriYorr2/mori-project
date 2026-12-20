// Гравитация — работай внутри этой функции-обёртки.
(() => {
  const GRAVITY = 900;

  hooks.physics = dt => {
    const player = S.objects.find(o => o.type === 'player');
    if (!player) return;

    const prevBottom = player.y + player.h;

    player.vy += GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    const nextBottom = player.y + player.h;
    let surface = null;

    if (player.vy > 0) {
      for (const p of S.objects) {
        if (p.type !== 'platform') continue;
        const overlapX = player.x + player.w > p.x && player.x < p.x + p.w;
        const crossedTop = prevBottom <= p.y && nextBottom >= p.y;
        if (overlapX && crossedTop && (!surface || p.y < surface.y)) surface = p;
      }
    }

    if (surface) {
      player.y = surface.y - player.h;
      player.vy = 0;
      player.grounded = true;
    } else {
      player.grounded = false;
    }
  };
})();
