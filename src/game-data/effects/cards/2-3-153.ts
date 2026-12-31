import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-153 死のカウントダウン
export const effects: CardEffects = {
  // ■死のカウントダウン
  // 対戦相手のユニットがフィールドに出た時、そのユニットにデスカウンター［1］を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '死のカウントダウン', 'デスカウンター[1]を与える');
    Effect.death(stack, stack.processing, stack.target, 1);
  },
};
