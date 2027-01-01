import type { Unit } from '@/package/core/class/card';
import { Delta } from '@/package/core/class/delta';
import { isDiscarded } from './_utils';

export function effectDeath(target: Unit, count: number) {
  // 解決までに捨札・消滅領域へ移動していた場合は付与しない
  if (isDiscarded(target)) return;

  const deathCounter = target.delta.find(delta => delta.effect.type === 'death');
  if (deathCounter) {
    deathCounter.count = count;
  } else {
    target.delta.push(
      new Delta({ type: 'death' }, { event: 'turnEnd', count, onlyForOwnersTurn: true })
    );
  }
}
