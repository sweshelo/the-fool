import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-015 ケルビム
export const effects: CardEffects = {
  // ■エンジェル・ドライブ
  // このユニットがフィールドに出た時、対戦相手のフィールドに行動済ユニットがいる場合、あなたのユニットを1体選ぶ。それに【加護】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner && !unit.leaving;
    if (
      !owner.opponent.field.some(unit => !unit.active && !unit.leaving) ||
      !EffectHelper.isUnitSelectable(stack.core, filter, owner)
    )
      return;

    await System.show(stack, 'エンジェル・ドライブ', '【加護】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【加護】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '加護');
  },
};
