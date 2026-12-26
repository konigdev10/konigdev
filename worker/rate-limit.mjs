/**
 * Limiteur de débit à fenêtre glissante (en mémoire d'isolate Worker).
 *
 * Limite connue : cet état n'est pas partagé entre les différents PoPs
 * Cloudflare ni après un redémarrage d'isolate. Pour une protection
 * distribuée stricte en production, ajoutez une règle WAF Rate Limiting
 * dans le tableau de bord Cloudflare.
 */

const buckets = new Map();

export function checkRateLimit(key, limit, windowMs, now = Date.now()) {
  const cutoff = now - windowMs;
  const existing = buckets.get(key) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= limit) {
    const oldest = active[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, active);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  active.push(now);
  buckets.set(key, active);

  // Nettoyage léger pour éviter une croissance mémoire infinie
  if (buckets.size > 2000) {
    for (const [k, list] of buckets.entries()) {
      const pruned = list.filter((ts) => ts > cutoff);
      if (pruned.length === 0) buckets.delete(k);
      else buckets.set(k, pruned);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - active.length),
    retryAfterSec: 0,
  };
}

export function resetRateLimits() {
  buckets.clear();
}
