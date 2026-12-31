import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canCopy = (owner: Player) => (unit: Unit) =>
  !unit.leaving && unit.owner === owner.opponent && !unit.active;

// 2-0-351 シャドー・ピープル
export const effects: CardEffects = {
  // ■シャドー・ピープル
  // 対戦相手のターン終了時、あなたのフィールドのユニットが4体以下の場合、対戦相手の行動済ユニットを1体選ぶ。それをあなたのフィールドに【複製】する。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      EffectHelper.isUnitSelectable(stack.core, canCopy(owner), owner)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'シャドー・ピープル', '相手の行動済ユニットを複製');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      canCopy(owner),
      '複製するユニットを選択してください'
    );
    await Effect.clone(stack, self, target, owner);
  },
};
