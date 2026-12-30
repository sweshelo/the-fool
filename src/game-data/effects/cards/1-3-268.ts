import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-268 桃源郷の果実
export const effects: CardEffects = {
  // ■桃源郷の果実
  // あなたのユニットがフィールドに出た時、それに【秩序の盾】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '桃源郷の果実', '【秩序の盾】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '秩序の盾');
  },
};
