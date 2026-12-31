import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent && unit.lv >= 3;
}

// 1-0-135 ダーク・スラッシュ
export const effects: CardEffects = {
  // ■ダーク・スラッシュ
  // あなたのユニットがアタックした時、対戦相手のレベル3以上のユニットを1体選ぶ。それを破壊する。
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
    await System.show(stack, 'ダーク・スラッシュ', 'レベル3以上を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
