import { AsyncLocalStorage } from 'node:async_hooks';
import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { helperShuffle } from './shuffle';

// 並行する対戦や入れ子の効果ごとに、ランダム抽選を行う側を区別する。
export const effectOwner = new AsyncLocalStorage<Player>();

export function helperRandom<T>(targets: T[], number = 1): T[] {
  if (!Array.isArray(targets) || targets.length === 0 || number <= 0) return [];

  const player = effectOwner.getStore();
  const shuffled = helperShuffle(targets);
  if (!player) return shuffled.slice(0, number);
  const normal: T[] = [];
  const hidden: T[] = [];
  for (const target of shuffled) {
    if (
      target instanceof Unit &&
      target.owner !== player &&
      target.hasKeyword('隠密') &&
      target.owner.field.includes(target)
    )
      hidden.push(target);
    else normal.push(target);
    if (normal.length >= number) break;
  }
  return normal.concat(hidden).slice(0, number);
}
