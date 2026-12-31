import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
}

// 1-0-089 ムーンセイヴァー
export const effects: CardEffects = {
  // ■ムーンセイヴァー
  // あなたのユニットがアタックした時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, unit => canSelect(unit, owner), owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ムーンセイヴァー', 'レベル2以上を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
