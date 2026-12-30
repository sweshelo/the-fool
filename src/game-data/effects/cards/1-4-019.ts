import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onTurnEnd(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source.id !== owner.id) return;
    if (stack.core.round % 2 !== 0) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '神速の暗殺術', 'レベル2以上のユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
