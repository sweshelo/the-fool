import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-251 撹乱戦術
export const effects: CardEffects = {
  // ■撹乱戦術
  // 対戦相手のユニットがフィールドに出た時、それに【防御禁止】（ブロックすることができない）を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '撹乱戦術', '【防御禁止】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '防御禁止');
  },
};
