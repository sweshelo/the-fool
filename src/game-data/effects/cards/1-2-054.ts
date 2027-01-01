import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onTurnStart(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source.id !== owner.id) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '戦場の配給', '基本BP+2000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '基本BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
  },
};
