import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (stack.source.id !== self.owner.id) return;

    await System.show(stack, '沈黙の海', '自身を破壊');
    Effect.break(stack, self, self);
  },
};
