import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-143 華麗なる残像
export const effects: CardEffects = {
  // ■華麗なる残像
  // （このインターセプトカードは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、それに【スピードムーブ】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '華麗なる残像', '【スピードムーブ】を与える');
    Effect.speedMove(stack, stack.target);
  },
};
