import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-141 挫けぬ信念
export const effects: CardEffects = {
  // ■挫けぬ信念
  // あなたのユニットがフィールドに出た時、それに【加護】と【無我の境地】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '挫けぬ信念', '【加護】と【無我の境地】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '加護');
    Effect.keyword(stack, stack.processing, stack.target, '無我の境地');
  },
};
