// Гравитация — работай внутри этой функции-обёртки.
(() => {
  const GRAVITY = 900;
  const MAX_STEP = 1 / 120;
  const RESTITUTION = 0.18;
  const BOUNCE_MIN = 70;
  const WALL_RESTITUTION = 0.16;
  const JELLY_SPRING = 240;
  const JELLY_DAMP = 11;
  const PLATFORM_SPRING = 300;
  const PLATFORM_DAMP = 9;
  const jelly = new WeakMap();

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const overlapsX = (a, p) => a.x + a.w > p.x && a.x < p.x + p.w;
  const overlapsY = (a, p) => a.y + a.h > p.y && a.y < p.y + p.h;

  const getJelly = player => {
    let s = jelly.get(player);
    if (!s) {
      s = { sx: 1, sy: 1, vx: 0, vy: 0 };
      jelly.set(player, s);
      player.sx = 1;
      player.sy = 1;
    }
    return s;
  };

  const kickJelly = (s, impact) => {
    const power = clamp(impact / 1100, 0, 0.65);
    s.vy -= power * 5.4;
    s.vx += power * 3.8;
  };

  const kickWall = (s, impact, dir) => {
    const power = clamp(impact / 600, 0, 0.35);
    s.vx -= dir * power * 4.2;
    s.vy += power * 1.8;
  };

  const nudgePlatform = (p, impact) => {
    const power = clamp(impact / 1400, 0, 0.5);
    p._jigV = (p._jigV || 0) - power * 5.5;
  };

  const relaxJelly = (s, h) => {
    s.vx += (-JELLY_SPRING * (s.sx - 1) - JELLY_DAMP * s.vx) * h;
    s.vy += (-JELLY_SPRING * (s.sy - 1) - JELLY_DAMP * s.vy) * h;
    s.sx = clamp(s.sx + s.vx * h, 0.72, 1.28);
    s.sy = clamp(s.sy + s.vy * h, 0.72, 1.28);
    if (Math.abs(s.sx - 1) < 0.0005 && Math.abs(s.vx) < 0.005) { s.sx = 1; s.vx = 0; }
    if (Math.abs(s.sy - 1) < 0.0005 && Math.abs(s.vy) < 0.005) { s.sy = 1; s.vy = 0; }
  };

  const relaxPlatforms = h => {
    for (const p of S.objects) {
      if (p.type !== 'platform') continue;
      const jig = p._jig || 0;
      const v = p._jigV || 0;
      if (jig === 0 && v === 0) continue;
      const nv = v + (-PLATFORM_SPRING * jig - PLATFORM_DAMP * v) * h;
      const nj = jig + nv * h;
      if (Math.abs(nj) < 0.0004 && Math.abs(nv) < 0.004) {
        p._jig = 0;
        p._jigV = 0;
      } else {
        p._jig = nj;
        p._jigV = nv;
      }
    }
  };

  const step = (player, s, h) => {
    let vx = player.vx;
    let vy = player.vy + GRAVITY * h;

    const oldX = player.x;
    player.x += vx * h;
    const newX = player.x;

    for (const p of S.objects) {
      if (p.type !== 'platform' || !overlapsY(player, p)) continue;
      if (vx > 0 && oldX + player.w <= p.x + 0.001 && newX + player.w > p.x) {
        player.x = p.x - player.w;
        const impact = Math.abs(vx);
        vx = impact > 60 ? -impact * WALL_RESTITUTION : 0;
        if (impact > 130) kickWall(s, impact, 1);
      } else if (vx < 0 && oldX >= p.x + p.w - 0.001 && newX < p.x + p.w) {
        player.x = p.x + p.w;
        const impact = Math.abs(vx);
        vx = impact > 60 ? impact * WALL_RESTITUTION : 0;
        if (impact > 130) kickWall(s, impact, -1);
      }
    }

    const oldTop = player.y;
    const oldBottom = player.y + player.h;
    player.y += vy * h;
    const newTop = player.y;
    const newBottom = player.y + player.h;

    let landed = null;
    let bump = null;

    if (vy > 0) {
      for (const p of S.objects) {
        if (p.type !== 'platform' || !overlapsX(player, p)) continue;
        if (oldBottom <= p.y && newBottom >= p.y && (!landed || p.y < landed.y)) landed = p;
      }
    } else if (vy < 0) {
      for (const p of S.objects) {
        if (p.type !== 'platform' || !overlapsX(player, p)) continue;
        const bottom = p.y + p.h;
        if (oldTop >= bottom && newTop <= bottom && (!bump || bottom > bump.y + bump.h)) bump = p;
      }
    }

    if (landed) {
      const impact = vy;
      player.y = landed.y - player.h;
      if (impact > BOUNCE_MIN) {
        vy = -impact * RESTITUTION;
        player.grounded = false;
      } else {
        vy = 0;
        player.grounded = true;
      }
      if (impact > 60) {
        kickJelly(s, impact);
        nudgePlatform(landed, impact);
      }
    } else if (bump) {
      const impact = -vy;
      player.y = bump.y + bump.h;
      vy = impact > BOUNCE_MIN ? impact * RESTITUTION : 0;
      player.grounded = false;
      if (impact > 80) {
        kickJelly(s, impact * 0.7);
        nudgePlatform(bump, impact);
      }
    } else {
      player.grounded = false;
    }

    player.vx = vx;
    player.vy = vy;
    relaxJelly(s, h);
  };

  hooks.physics = dt => {
    const player = S.objects.find(o => o.type === 'player');
    if (!player) return;
    if (!(dt > 0)) return;

    const s = getJelly(player);
    const steps = Math.max(1, Math.ceil(dt / MAX_STEP));
    const h = dt / steps;

    for (let i = 0; i < steps; i++) {
      step(player, s, h);
      relaxPlatforms(h);
    }

    player.sx = s.sx;
    player.sy = s.sy;
  };
})();
