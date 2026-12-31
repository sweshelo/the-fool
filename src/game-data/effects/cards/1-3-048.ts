import { Intercept } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-048 インターセプト・コネクト
export const effects: CardEffects = {
  // ■インターセプト・コネクト
  // あなたのインターセプトカードが発動した時、その発動したインターセプトカードを捨札から手札に加える。
  checkIntercept: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Intercept &&
      owner.trash.includes(stack.target) &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onIntercept: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Intercept)) return;
    await System.show(stack, 'インターセプト・コネクト', '発動したインターセプトカードを回収');
    Effect.move(stack, self, stack.target, 'hand');
  },
};
