import type { Unit } from '@/package/core/class/card';
import { EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const machines = stack.processing.owner.field.filter(unit =>
      unit.catalog.species?.includes('機械')
    );
    if (machines.length >= 3) await EffectTemplate.wait(stack);
  },

  onPlayerAttackSelf: (stack: StackWithCard<Unit>) => EffectTemplate.damageBreak(stack, 2000),
};
