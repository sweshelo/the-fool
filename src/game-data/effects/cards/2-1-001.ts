import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-001 ポクポ仮面
export const effects: CardEffects = {
  // ■ジャスティスランス
  // このユニットがフィールドに出た時、このユニットのレベルによって以下の効果が発動する。
  // 【レベル1】
  // 対戦相手のユニットを1体選ぶ。それに2000ダメージを与える。
  // 【レベル2以上】
  // 対戦相手のユニットを1体選ぶ。それに5000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const filter = (unit: Unit) => unit.owner === self.owner.opponent && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, self.owner)) return;

    const damage = self.lv === 1 ? 2000 : 5000;
    await System.show(stack, 'ジャスティスランス', `${damage}ダメージ`);
    const [target] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      filter,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, damage);
  },
};
