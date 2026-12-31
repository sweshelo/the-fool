import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-084 フォトン・ソード
export const effects: CardEffects = {
  // ■フォトン・ソード
  // あなたのユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それの行動権を回復する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'owns', owner);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'フォトン・ソード', '行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, self, target, true);
  },
};
