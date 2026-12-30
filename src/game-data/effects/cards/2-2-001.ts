import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-001 バーニングロイド
export const effects: CardEffects = {
  // ■ファイヤーダンス
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【オーバーヒート】（効果によって受けるダメージが2倍になる）を与え、1000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const filter = (unit: Unit) => unit.owner === self.owner.opponent && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, self.owner)) return;

    await System.show(stack, 'ファイヤーダンス', '【オーバーヒート】を与える\n1000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      filter,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, 'オーバーヒート');
    Effect.damage(stack, self, target, 1000);
  },
};
