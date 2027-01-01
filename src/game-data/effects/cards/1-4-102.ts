import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source.id !== owner.id ||
      stack.core.round % 2 === 0 ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '慈悲の炎霞', '6000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '6000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 6000);
  },
};
