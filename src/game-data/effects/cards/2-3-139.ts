import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkBreak: (stack: StackWithCard) => {
    // 破壊スタックの解決中、対象は離脱予定 ('leaving') の状態にある
    return (
      stack.target instanceof Unit &&
      stack.target.owner.id === stack.processing.owner.id &&
      EffectHelper.presence(stack, stack.target) !== 'gone'
    );
  },

  // 実際の効果本体
  // 関数名に self は付かない
  onBreak: async (stack: StackWithCard): Promise<void> => {
    switch (stack.processing.lv) {
      case 1:
      case 2: {
        await System.show(stack, '戦場の業火', 'お互いに1ライフダメージ');
        Effect.modifyLife(stack, stack.processing, stack.processing.owner, -1);
        Effect.modifyLife(stack, stack.processing, stack.processing.owner.opponent, -1);
        break;
      }
      case 3: {
        await System.show(stack, '戦場の業火', '1ライフダメージ');
        Effect.modifyLife(stack, stack.processing, stack.processing.owner.opponent, -1);
        break;
      }
    }
  },
};
