import { type Unit } from '@/package/core/class/card';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-056 ディオーネ
export const effects: CardEffects = {
  // ■闘士／戦士
  // このユニットのBPは、あなたのフィールドの【戦士】ユニット1体につき+2000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '闘士／戦士', 'BP+[味方の【戦士】×2000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闘士／戦士',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(unit => unit.catalog.species?.includes('戦士')).length * 2000,
          { source }
        ),
    });
  },
};
