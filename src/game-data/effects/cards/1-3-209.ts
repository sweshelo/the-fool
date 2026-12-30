import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-209 アークウイング
export const effects: CardEffects = {
  // ■黄金騎士の威光
  // このユニットがフィールドに出た時、対戦相手のフィールドに行動済ユニットがいる場合、対戦相手のコスト2以下のユニットを1体選ぶ。それを消滅させる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    const filter = (unit: Unit) =>
      unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 2;
    if (
      !owner.opponent.field.some(unit => !unit.active && !unit.leaving) ||
      !EffectHelper.isUnitSelectable(stack.core, filter, owner)
    )
      return;

    await System.show(stack, '黄金騎士の威光', 'コスト2以下のユニットを消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, stack.processing, target);
  },
};
