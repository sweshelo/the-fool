import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const targets = self.owner.field.filter(unit => !unit.catalog.ability && !unit.leaving);
    if (!targets.length) return;

    await System.show(stack, 'オールドプログラム', '効果を持たない味方の基本BP+2000');
    for (const unit of targets) {
      Effect.modifyBP(stack, self, unit, 2000, { isBaseBP: true });
    }
  },
};
