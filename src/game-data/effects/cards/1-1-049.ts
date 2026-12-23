import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／機械', '味方の【機械】のBP+2000');
  },

  fieldEffect: stack => {
    PermanentEffect.mount(stack.processing, {
      targets: ['owns'],
      effectCode: 'サポーター／機械',
      condition: unit => unit.catalog.species?.includes('機械'),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, stack.processing, unit, 2000, { source });
      },
    });
  },
};
