import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■諸刃のドーピング
  // あなたのユニットがフィールドに出た時、あなたの全てのユニットの基本BPを+5000し、デスカウンター［1］を与える。
  checkDrive: (stack: StackWithCard): boolean =>
    stack.target instanceof Unit && stack.target.owner.id === stack.processing.owner.id,

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    await System.show(
      stack,
      '諸刃のドーピング',
      '味方全体の基本BP+5000\nデスカウンター[1]を与える'
    );
    self.owner.field.forEach(unit => {
      Effect.modifyBP(stack, self, unit, 5000, { isBaseBP: true });
      Effect.death(stack, self, unit, 1);
    });
  },
};
