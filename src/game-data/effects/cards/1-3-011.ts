import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-011 マルドゥーク
export const effects: CardEffects = {
  // ■聖印の拘束
  // このユニットがフィールドに出た時、対戦相手のフィールドに行動済ユニットがいる場合、対戦相手のユニットを1体選ぶ。それに【呪縛】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;
    if (
      !owner.opponent.field.some(unit => !unit.active && !unit.leaving) ||
      !EffectHelper.isUnitSelectable(stack.core, filter, owner)
    )
      return;

    await System.show(stack, '聖印の拘束', '【呪縛】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【呪縛】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '呪縛');
  },
};
