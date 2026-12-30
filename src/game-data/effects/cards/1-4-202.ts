import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-202 フォックスバンデット
export const effects: CardEffects = {
  // ■地走りの早業
  // あなたのターン開始時、ラウンド数が奇数の場合、対戦相手のユニットを1体選ぶ。それに［対戦相手の手札の枚数×2000］ダメージを与える。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || stack.core.round % 2 === 0 || !owner.opponent.hand.length) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '地走りの早業', '[対戦相手の手札×2000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, owner.opponent.hand.length * 2000);
  },
};
