import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner && unit.catalog.species?.includes('珍獣') === true;
}

// 1-1-030 威嚇のオーラ
export const effects: CardEffects = {
  // ■威嚇のオーラ
  // あなたのユニットがフィールドに出た時、あなたの【珍獣】ユニットを1体選ぶ。それのレベルを+1する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(stack.core, unit => canSelect(unit, owner), owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '威嚇のオーラ', '味方の【珍獣】のレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },
};
