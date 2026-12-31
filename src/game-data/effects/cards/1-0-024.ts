import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-024 雷龍
export const effects: CardEffects = {
  // ■サンダーボルト
  // このユニットがフィールドに出た時、対戦相手の行動済ユニットを1体選ぶ。それに7000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && !unit.active;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'サンダーボルト', '行動済ユニットに7000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 7000);
  },
};
