import { type Unit } from '@/package/core/class/card';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-051 エリゴール
export const effects: CardEffects = {
  // ■闘士／不死
  // このユニットのBPは、あなたのフィールドの【不死】ユニット1体につき+2000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '闘士／不死', 'BP+[味方の【不死】×2000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闘士／不死',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(unit => unit.catalog.species?.includes('不死')).length * 2000,
          { source }
        ),
    });
  },
};
