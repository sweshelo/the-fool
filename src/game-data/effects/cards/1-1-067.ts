import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function canSelect(unit: Unit, owner: Player) {
  return !unit.leaving && unit.owner === owner.opponent && !unit.active;
}

// 1-1-067 魂砕き
export const effects: CardEffects = {
  // ■魂砕き
  // あなたのユニットがフィールドに出た時、対戦相手の行動済ユニットを1体選ぶ。それを消滅させる。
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
    await System.show(stack, '魂砕き', '行動済ユニットを消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => canSelect(unit, owner),
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, self, target);
  },
};
