import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDrive(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner.opponent) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '貴方に飴を、私に鞭を', '基本BP+2000\n自身の基本BP-1000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '基本BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
    Effect.modifyBP(stack, self, self, -1000, { isBaseBP: true });
  },
};
