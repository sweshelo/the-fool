import { System } from '@/game-data/effects/engine/system';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect } from '@/game-data/effects/engine/effect';

// 2-1-033 若返りの秘薬
export const effects: CardEffects = {
  // ■若返りの秘薬
  // 対戦相手のユニットがフィールドに出た時、全てのユニットのレベルを1にする。
  checkDrive: (stack: StackWithCard) => {
    return (
      stack.processing.owner.id !== stack.source.id &&
      (stack.processing.owner.field.length > 0 || stack.processing.owner.opponent.field.length > 0)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '若返りの秘薬', '全てのユニットのレベルを1にする');
    [...stack.processing.owner.field, ...stack.processing.owner.opponent.field].forEach(unit =>
      Effect.clock(stack, stack.processing, unit, -2)
    );
  },
};
