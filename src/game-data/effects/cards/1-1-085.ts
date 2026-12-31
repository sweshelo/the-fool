import { type Unit } from '@/package/core/class/card';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-085 チャイレン
export const effects: CardEffects = {
  // ■珍獣の闘仙術
  // このユニットのBPは、あなたのフィールドの【珍獣】1体につき+1000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '珍獣の闘仙術', 'BP+[味方の【珍獣】×1000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '珍獣の闘仙術',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(unit => unit.catalog.species?.includes('珍獣')).length * 1000,
          { source }
        ),
    });
  },
};
