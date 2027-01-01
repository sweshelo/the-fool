import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const amount = self.lv === 1 ? 1000 : 2000;
    await System.show(stack, '勇気の福音', `味方全体の基本BP+${amount}`);
    for (const unit of owner.field) Effect.modifyBP(stack, self, unit, amount, { isBaseBP: true });
  },
};
