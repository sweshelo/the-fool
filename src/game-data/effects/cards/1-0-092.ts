import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent;
}

// 1-0-092 エクトプラズム
export const effects: CardEffects = {
  // ■エクトプラズム
  // あなたのユニットが破壊された時、対戦相手のユニットを1体選ぶ。それを破壊する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(stack.core, unit => canSelect(unit, owner), owner)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'エクトプラズム', '敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
