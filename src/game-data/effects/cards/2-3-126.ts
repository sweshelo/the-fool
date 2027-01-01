import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '山分ケノ時間ダ', 'ランダムな味方1体の基本BP+2000\n5回繰り返す');
    EffectHelper.repeat(5, () => {
      const [target] = EffectHelper.random(self.owner.field);
      if (target) Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
    });
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '強イ奴ガ一番ツヨイ',
      condition: () => self.currentBP >= 10000,
      effect: (_, source) => {
        Effect.keyword(stack, self, self, '不屈', { source });
        Effect.keyword(stack, self, self, '貫通', { source });
      },
    });
  },
};
