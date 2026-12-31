import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-029 鎮静剤
export const effects: CardEffects = {
  // ■鎮静剤
  // あなたのユニットがフィールドに出た時、ユニット1体を選ぶ。それのレベルを-1する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'all', owner);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '鎮静剤', 'レベル-1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'all',
      'レベルを下げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, -1);
  },
};
