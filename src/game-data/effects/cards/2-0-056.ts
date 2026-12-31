import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-056 パラレルワールド
export const effects: CardEffects = {
  // ■パラレルワールド
  // あなたのユニットがフィールドに出た時、あなたのフィールドにユニットが4体以下の場合、対戦相手のユニットを1体選ぶ。それをあなたのフィールドに【複製】する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'パラレルワールド', '相手ユニットを複製');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '複製するユニットを選択してください'
    );
    await Effect.clone(stack, self, target, owner);
  },
};
