// يمنع اللاعب من دخول المباني أو الخروج من حدود الحارة
export function collide(p, colliders, radius = 0.45, limit = 28) {
  for (const c of colliders) {
    const ox = c.hw + radius - Math.abs(p.x - c.x);
    const oz = c.hd + radius - Math.abs(p.z - c.z);
    if (ox > 0 && oz > 0) {
      if (ox < oz) p.x += ox * (Math.sign(p.x - c.x) || 1);
      else p.z += oz * (Math.sign(p.z - c.z) || 1);
    }
  }
  p.x = Math.max(-limit, Math.min(limit, p.x));
  p.z = Math.max(-limit, Math.min(limit, p.z));
}
