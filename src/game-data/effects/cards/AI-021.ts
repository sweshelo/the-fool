import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';

// AI-021 氷硝子の白鳥
// 【氷結】
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '氷結', 'BPが一時的に変動する効果を受けない');
    Effect.keyword(stack, self, self, '氷結');
  },
};
