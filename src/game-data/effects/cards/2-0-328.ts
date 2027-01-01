import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Color } from '@/submodule/suit/constant/color';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.field.filter(unit => unit.catalog.color === Color.PURPLE).length;
    if (count < 3 || !owner.opponent.field.length) return;
    await System.show(stack, '異端のエレメント', '敵全体に2000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, 2000);
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;
    if (count < 5 || !EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '異端のエレメント', '敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
