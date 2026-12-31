import type { Player } from '@/package/core/class/Player';
import { Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
}

// 1-1-036 ミスチーフ
export const effects: CardEffects = {
  // ■ミスチーフ
  // あなたの効果によって対戦相手が手札を捨てた時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkHandes: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Card &&
      stack.source.owner === owner &&
      stack.target instanceof Card &&
      stack.target.owner === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, unit => canSelect(unit, owner), owner)
    );
  },
  onHandes: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ミスチーフ', 'レベル2以上を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
