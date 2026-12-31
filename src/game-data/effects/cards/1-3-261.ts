import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-261 デッドリバイバル
export const effects: CardEffects = {
  // ■デッドリバイバル
  // あなたのユニットが破壊された時、対戦相手に1ライフダメージを与える。
  checkBreak: stack =>
    stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onBreak: async (stack: StackWithCard) => {
    await System.show(stack, 'デッドリバイバル', '1ライフダメージ');
    Effect.modifyLife(stack, stack.processing, stack.processing.owner.opponent, -1);
  },
};
