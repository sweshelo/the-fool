import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canCopy = (owner: Player) => (unit: Unit) =>
  !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;

// PR-212 精神操作
export const effects: CardEffects = {
  // ■精神操作
  // あなたのユニットがフィールドに出た時、対戦相手のレベル2以上のユニットを1体選ぶ。それをあなたのフィールドに【複製】し、破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      EffectHelper.isUnitSelectable(stack.core, canCopy(owner), owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '精神操作', 'レベル2以上のユニットを複製して破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      canCopy(owner),
      '複製するユニットを選択してください'
    );
    if (await Effect.clone(stack, self, target, owner)) Effect.break(stack, self, target);
  },
};
