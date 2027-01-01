import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      !unit.leaving && unit.owner === owner && unit.catalog.species?.includes('魔導士');
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'フォローマジック', '【秩序の盾】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【秩序の盾】を付与するユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '秩序の盾');
  },
};
