import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-023 氷刃の侍
export const effects: CardEffects = {
  // ■孤高の侍
  // あなたのフィールドにいるユニットが1体の時、このユニットのBPを+3000し、【不屈】を持つ。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '孤高の侍', '味方が自身のみの場合BP+3000\n【不屈】を得る');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '孤高の侍',
      condition: () => self.owner.field.length === 1,
      effect: (_, source) => {
        Effect.modifyBP(stack, self, self, 3000, { source });
        Effect.keyword(stack, self, self, '不屈', { source });
      },
    });
  },
};
