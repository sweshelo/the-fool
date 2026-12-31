import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-031 ポイズンビルダー
export const effects: CardEffects = {
  // ■ハイパーマッスル
  // 対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、それに【不屈】と【貫通】を与える。
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに【強制防御】（可能ならばブロックしなければならない）を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.field.length <= owner.field.length) return;

    await System.show(stack, 'ハイパーマッスル', '【不屈】と【貫通】を得る');
    Effect.keyword(stack, self, self, '不屈');
    Effect.keyword(stack, self, self, '貫通');
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      owner.opponent.field.length <= owner.field.length ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, 'ハイパーマッスル', '【強制防御】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【強制防御】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '強制防御');
  },
};
