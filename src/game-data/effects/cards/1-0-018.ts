import type { Unit } from '@/package/core/class/card';
import { EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: (stack: StackWithCard<Unit>) => EffectTemplate.damageBreak(stack, 4000),
};
