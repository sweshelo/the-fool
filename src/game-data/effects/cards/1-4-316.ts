import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-316 イナバハンター
export const effects: CardEffects = {
  // 【セレクトハック】
  // （対戦相手がユニットを選択する時、可能ならばこのユニットを選ばなければならない。）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'セレクトハック', 'このユニットを選ばなければならない');
    Effect.keyword(stack, self, self, 'セレクトハック');
  },
};
