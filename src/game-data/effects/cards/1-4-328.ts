import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canCopy = (owner: Player) => (unit: Unit) =>
  unit.owner === owner.opponent && unit.catalog.cost <= 3;

// 1-4-328 古びた日記帳
export const effects: CardEffects = {
  // ■古びた日記帳
  // あなたのユニットが破壊された時、あなたのフィールドにユニットが4体以下の場合、対戦相手のコスト3以下のユニットを1体選ぶ。それをあなたのフィールドに【複製】（フィールドにいるユニットを参照し、同じものを【特殊召喚】する）する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      EffectHelper.isUnitSelectable(stack.core, canCopy(owner), owner, 1, { excludeLeaving: false })
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '古びた日記帳', 'コスト3以下を【複製】');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      canCopy(owner),
      '複製するユニットを選択してください',
      1,
      { excludeLeaving: false }
    );
    await Effect.clone(stack, self, target, owner);
  },
};
