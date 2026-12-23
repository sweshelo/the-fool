import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const [amount] = EffectHelper.random([1000, 3000, 4000]);
    if (amount === undefined) return;

    await System.show(stack, 'くっつきパワー', `ターン終了時までBP+[1000／3000／4000]`);
    Effect.modifyBP(stack, stack.processing, stack.processing, amount, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
