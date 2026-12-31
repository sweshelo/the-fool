import { type Unit } from '@/package/core/class/card';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-046 光冠の騎士
export const effects: CardEffects = {
  // ■闘士／精霊・天使
  // このユニットのBPは、あなたのフィールドの【精霊】と【天使】1体につき+2000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '闘士／精霊・天使', 'BP+[味方の【精霊】・【天使】×2000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闘士／精霊・天使',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(
              unit =>
                unit.catalog.species?.includes('精霊') || unit.catalog.species?.includes('天使')
            ).length * 2000,
          { source }
        ),
    });
  },
};
