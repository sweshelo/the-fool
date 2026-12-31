import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent && !unit.active;
}

// 1-0-083 フォトン
export const effects: CardEffects = {
  // ■フォトン
  // あなたのユニットがフィールドに出た時、対戦相手の行動済ユニットを1体選ぶ。それに3000ダメージを与える。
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
    await System.show(stack, 'フォトン', '行動済ユニットに3000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },
};
