import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-001 執行官アーテー
export const effects: CardEffects = {
  // 【スピードムーブ】
  // （このユニットはフィールドに出たターンの行動制限の影響を受けない）
  // ■執行官の裁き
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに4000ダメージを与える。
  // このユニットが破壊された時、あなたのユニットを1体選ぶ。それに【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, 'スピードムーブ', '行動制限の影響を受けない');
    Effect.speedMove(stack, self);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '執行官の裁き', '4000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '4000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 4000);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '執行官の裁き', '味方1体に【スピードムーブ】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【スピードムーブ】を与えるユニットを選択してください'
    );
    Effect.speedMove(stack, target);
  },
};
