import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-100 ブレイブソウル
export const effects: CardEffects = {
  // ■ブレイブソウル
  // あなたのユニットがフィールドに出た時、それに【不屈】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'ブレイブソウル', '【不屈】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '不屈');
  },
};
