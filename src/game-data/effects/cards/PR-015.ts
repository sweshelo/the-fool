import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-015 紫電龍
export const effects: CardEffects = {
  // ■デリート
  // このユニットがフィールドに出た時、対戦相手のBP6000以上のユニットを1体選ぶ。それを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      unit.owner === owner.opponent && !unit.leaving && unit.currentBP >= 6000;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'デリート', 'BP6000以上のユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
