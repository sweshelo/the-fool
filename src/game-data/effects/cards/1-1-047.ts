import type { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onBlockSelf: EffectTemplate.wait,

  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'グロウアップ', '基本BP+3000');
    Effect.modifyBP(stack, stack.processing, stack.processing, 3000, { isBaseBP: true });
  },
};
