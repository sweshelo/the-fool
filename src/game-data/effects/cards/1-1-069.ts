import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-069 ソウル・シックル
export const effects: CardEffects = {
  // ■ソウル・シックル
  // あなたのユニットが破壊された時、対戦相手のユニットを2体まで選ぶ。それらを破壊する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === owner.opponent && !unit.leaving,
        owner
      )
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ソウル・シックル', '敵2体までを破壊');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '破壊するユニットを選択してください',
      2
    );
    targets.forEach(unit => Effect.break(stack, self, unit));
  },
};
