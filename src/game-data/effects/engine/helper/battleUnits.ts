import { Unit } from '@/package/core/class/card';
import type { StackWithCard } from '../../schema/types';
import { helperPresence } from './presence';

export function helperBattleUnits(stack: StackWithCard) {
  const { source, target, processing } = stack;
  if (
    stack.type !== 'battle' ||
    !(source instanceof Unit) ||
    !(target instanceof Unit) ||
    helperPresence(stack, source) !== 'present' ||
    helperPresence(stack, target) !== 'present'
  )
    return;

  // 戦闘スタックでは source が攻撃側、target が防御側。
  switch (processing.owner) {
    case source.owner:
      return { own: source, opponent: target };
    case target.owner:
      return { own: target, opponent: source };
  }
}
