import { Unit } from '@/package/core/class/card';
import { EffectHelper } from '../..';
import type { StackWithCard } from '../../schema/types';

// 戦闘では常に source が攻撃側、target が防御側。効果の所有者から見た組に直す。
export function battleUnits(stack: StackWithCard) {
  const { source, target, processing } = stack;
  if (
    !(source instanceof Unit) ||
    !(target instanceof Unit) ||
    EffectHelper.presence(stack, source) !== 'present' ||
    EffectHelper.presence(stack, target) !== 'present'
  )
    return;

  switch (processing.owner) {
    case source.owner:
      return { ally: source, enemy: target };
    case target.owner:
      return { ally: target, enemy: source };
  }
}
