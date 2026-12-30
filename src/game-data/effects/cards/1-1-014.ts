import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onTurnStart(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source.id !== owner.id) return;
    const filter = (unit: Unit) => !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'マジック・クロック', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },
};
