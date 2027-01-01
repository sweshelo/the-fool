import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-029 残光の騎士
export const effects: CardEffects = {
  // ■栄光の時代
  // このユニットのBPは、あなたのフィールドのこのユニット以外のユニット1体につき+2000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '栄光の時代', 'BP+[自身以外の味方の数×2000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '栄光の時代',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target => target.owner.field.filter(unit => unit !== target).length * 2000,
          { source }
        ),
    });
  },
};
